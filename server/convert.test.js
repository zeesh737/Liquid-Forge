import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { convert } from "./convert.js";
import { revise } from "./revise.js";

import { validate } from "../src/validate.js";
import { starters } from "../src/starters.js";
const html = readFileSync("samples/features.html", "utf8");
function schema(code) {
  const report = validate(code);
  assert.deepEqual(report.errors, []);
  return JSON.parse(report.schema);
}
test("sample retains both cards and URL presets", () => {
  const code = convert({ html });
  const data = schema(code);
  assert.equal(data.blocks.length, 1);
  assert.equal(data.presets[0].blocks[1].settings.link, "/pages/returns");
  assert.match(code, /block.shopify_attributes/);
  assert.match(code, /class="card"/);
});
test("images, styles, inline text, JS and distinct layouts", () => {
  const code = convert({
    html: '<div style="margin: 2px">Hello <strong>there</strong></div><div><img class="hero" src="/example.jpg"></div>',
    css: "@media (min-width:800px){ .one,.two {background:#ace; padding:48px 6%;display:grid} }",
    js: 'document.addEventListener("DOMContentLoaded", () => { root.focus() });',
  });
  const data = schema(code);
  assert.equal(data.blocks, undefined);
  assert.equal(data.presets[0].settings.original_image_url, "/example.jpg");
  assert.equal(data.presets[0].settings.background, "#aaccee");
  assert.equal(data.presets[0].settings.padding, 48);
  assert.match(code, /image_url:.*image_tag:/);
  assert.match(code, /shopify:section:load/);
  assert.match(code, /section.id }} .two/);
});
test("multiple repeated groups stay separate", () => {
  const data = schema(
    convert({
      html: "<ul><li>A</li><li>B</li></ul><div><details><summary>Q</summary></details><details><summary>Q2</summary></details></div>",
    }),
  );
  assert.equal(data.blocks.length, 2);
  assert.equal(data.presets[0].blocks.length, 4);
});
test("carousel starters expose editable navigation modes and slide blocks", () => {
  for (const [name, count] of [["Full-width carousel", 3], ["Two-up carousel", 4]]) {
    const starter = starters.find((item) => item.name === name);
    const code = convert(starter.form);
    const data = schema(code);
    const navigation = data.settings.find((setting) => setting.id === "carousel_navigation");
    assert.equal(navigation?.type, "select");
    assert.deepEqual(navigation.options.map((option) => option.value), ["arrows", "pages", "dots"]);
    assert.equal(data.presets[0].blocks.length, count);
    assert.match(code, /data-lf-nav="{{ section.settings.carousel_navigation \| escape }}"/);
    assert.match(code, /data-slide-dots/);
    assert.match(code, /shopify:section:load/);
  }
});
test("revisions preserve earlier edits and decline unsupported commands", () => {
  const text = revise(
    convert({ html }),
    'replace "Easy returns" with "Returns"',
  );
  const code = revise(
    revise(text, "set padding to 24px"),
    "set padding to 40px",
  );
  assert.equal(schema(code).presets[0].blocks[1].settings.heading, "Returns");
  assert.equal(schema(code).presets[0].settings.lf_desktop_padding_top, 40);
  assert.equal(revise(code, "unknown instruction"), null);
});
test("automatic controls preserve defaults and support the original request", () => {
  const code = convert({ html });
  const controls = schema(code).settings.filter((s) => s.id?.startsWith("lf_"));
  assert.equal(controls.length, 21);
  assert.equal(
    controls.filter((s) => s.type === "number" && s.default === undefined)
      .length,
    17,
  );
  assert.match(code, /min-width: 750px/);
  assert.match(code, /max-width: 749.98px/);
  for (const s of controls)
    assert.ok(code.includes("section.settings." + s.id), s.id);
  assert.equal(revise(code, "Add margin and padding dynamic as well"), code);
  const old =
    '<section></section>{% schema %}{"name":"Old","settings":[]}{% endschema %}';
  const updated = revise(
    old,
    "Please make margin and padding editable for desktop and mobile",
  );
  assert.equal(schema(updated).settings.filter((s) => s.id).length, 21);
  assert.equal(revise(updated, "add dynamic spacing"), updated);
});
test("local edits combine device, side, axis and appearance controls", () => {
  let code = convert({ html });
  for (const request of [
    "Set desktop padding to 40px and mobile to 16px",
    "set mobile top margin to -12px and bottom padding to 0px on mobile",
    "set the background color to navy and text color to white",
    "Set container width to 1200px and center it",
    "align text right",
    "set desktop horizontal margin to 20px",
  ]) {
    code = revise(code, request);
    assert.ok(code, request);
  }
  const d = schema(code).presets[0].settings;
  assert.equal(d.lf_desktop_padding_bottom, 40);
  assert.equal(d.lf_mobile_padding_bottom, 0);
  assert.equal(d.lf_mobile_padding_left, 16);
  assert.equal(d.lf_mobile_margin_top, -12);
  assert.equal(d.lf_desktop_margin_left, 20);
  assert.equal(d.lf_desktop_margin_top, undefined);
  assert.equal(d.lf_align, "center");
  assert.equal(d.lf_width, 1200);
  assert.equal(d.lf_text_align, "right");
  assert.equal(d.lf_color, "#ffffff");
  assert.equal(d.lf_background, "#000080");
  assert.equal(revise(code, "set padding to -5px"), null);
  assert.equal(revise(code, "set padding to 4px and add a cart"), null);
});
test("each image gets independent desktop and mobile settings", () => {
  const code = convert({
    html: '<img src="/first.jpg"><div><img src="/second.jpg"></div><article><img src="/a.jpg"></article><article><img src="/b.jpg"></article>',
  });
  const data = schema(code);
  for (const [scope, images] of [
    [data, ["image", "image_2"]],
    [data.blocks[0], ["image"]],
  ]) {
    for (const image of images)
      for (const device of ["desktop", "mobile"])
        for (const prop of ["width", "height", "align", "radius"]) {
          const id = [image, device, prop].join("_");
          assert.ok(
            scope.settings.some((s) => s.id === id),
            id,
          );
          assert.ok(
            code.includes(
              (scope === data ? "section" : "block") + ".settings." + id,
            ),
          );
        }
  }
});
test("responsive typography only targets roles present in each scope", () => {
  const code = convert({ html });
  const data = schema(code);
  assert.ok(!data.settings.some((s) => s.id?.startsWith("type_link_")));
  for (const device of ["desktop", "mobile"]) {
    for (const key of ["size", "weight", "color", "line_height", "align"]) {
      const id = "type_heading_" + device + "_" + key;
      assert.ok(data.settings.some((s) => s.id === id));
      for (const role of ["heading", "description", "link"]) {
        const id = "type_" + role + "_" + device + "_" + key;
        assert.ok(data.blocks[0].settings.some((s) => s.id === id));
        assert.ok(code.includes("block.settings." + id));
      }
    }
  }
});
test("labels identify CSS targets and shorthand directions without renaming saved IDs", () => {
  const data = schema(
    convert({
      html: '<div class="tile" style="margin: 5px"></div>',
      css: ".card h3{margin:10px 0}.card p{margin:8px 0 4px}.icon{padding:1px 2px 3px 4px}@media (max-width: 749px){.icon{display:block}}",
    }),
  );
  const labels = Object.fromEntries(data.settings.map((s) => [s.id, s.label]));
  assert.equal(labels.margin, "Tile · Margin (all sides)");
  assert.equal(labels.margin_2, "Card heading · Margin (top and bottom)");
  assert.equal(labels.margin_3, "Card heading · Margin (left and right)");
  assert.equal(labels.margin_4, "Card description · Margin (top)");
  assert.equal(labels.margin_5, "Card description · Margin (left and right)");
  assert.equal(labels.margin_6, "Card description · Margin (bottom)");
  assert.equal(labels.padding_4, "Icon · Padding (left)");
  assert.equal(labels.display, "Icon · Up to 749px · Layout mode");
  assert.equal(data.presets[0].settings.margin_4, 8);
});
test("banner commands support both positions and preserve edited cards", () => {
  const original = revise(
    convert({ html }),
    'replace "Easy returns" with "Returns"',
  );
  const command = "Add a banner below the section";
  const below = revise(original, command);
  assert.ok(below.indexOf('class="lf-promo lf-promo-below"') > below.indexOf("</section>"));
  assert.equal((below.match(/<style\b/gi) || []).length, 1);
  assert.equal(revise(below, command), below);
  const both = revise(
    below,
    'Add a banner above the section with text "Summer sale"',
  );
  const data = schema(both);
  assert.ok(both.indexOf('class="lf-promo lf-promo-above"') < both.indexOf("<section"));
  assert.equal(data.presets[0].blocks.length, schema(original).presets[0].blocks.length);
  assert.equal(
    data.presets[0].blocks.find((block) => block.settings.heading === "Returns")?.settings.heading,
    "Returns",
  );
  assert.equal(data.presets[0].settings.lf_section_banner_above_heading, "Summer sale");
  assert.equal(data.presets[0].settings.lf_section_banner_above_enabled, true);
  assert.equal(data.presets[0].settings.lf_section_banner_below_enabled, true);
  assert.equal(revise(original, "add a banner and do something unknown"), null);
});
test("natural component instructions preserve quoted text and keep settings editable", () => {
  const code = convert({ html });
  const result = revise(
    code,
    'Could you add a heading "New arrivals" above the section?\nAdd a "Shop now" button linking to /collections/new; insert an image from https://example.org/hero.jpg with alt text "New look"',
  );
  const data = schema(result);
  assert.equal(data.presets[0].settings.lf_s_head_1_head, "New arrivals");
  assert.equal(data.presets[0].settings.lf_s_btn_1_url, "/collections/new");
  assert.equal(data.presets[0].settings.lf_s_img_1_alt, "New look");
  assert.ok(data.settings.some((s) => s.id === "lf_s_img_1_img" && s.type === "image_picker"));
  assert.equal(revise(code, "add a button linking to javascript:bad"), null);
  assert.equal(
    revise(code, 'Add a heading "Welcome" and add an unknown thing'),
    null,
  );
  assert.equal(revise(code, "add 99 slides"), null);
  assert.ok(revise(code, 'add a button below the section with text "Buy now"'));
});
test("additional cards, generic blocks and slides use independent preset values", () => {
  let code = revise(
    convert({ html }),
    'Add two more cards and create a new block called "Our story"',
  );
  assert.equal(
    schema(code).presets[0].blocks.filter((b) => b.type === "card_1").length,
    4,
  );
  code = revise(code, "Please create an image carousel with three slides");
  code = revise(code, 'add another slide titled "Last chance"');
  const data = schema(code);
  assert.equal(data.presets[0].blocks.at(-1).settings.heading, "Last chance");
  const sliderType = data.blocks.find((block) => block.type === "lf_section_slider_slide");
  assert.equal(
    data.presets[0].blocks.filter((b) => b.type === sliderType.type).length,
    4,
  );
  assert.equal(
    data.blocks.filter((b) => b.type === "lf_section_slider_slide").length,
    1,
  );
  assert.ok(code.includes("shopify:section:load"));
  assert.ok(code.includes("scroll-snap-type"));
  assert.match(code, /block\.shopify_attributes/);
  assert.equal(data.settings.filter((setting) => setting.id).length, 40);
  assert.ok(!data.settings.some((setting) => setting.id === "lf_section_slider_enabled"));
});
test("one add verb can introduce a list without splitting quoted copy", () => {
  const code = revise(
    convert({ html }),
    'Add a heading "Tea, coffee and cake", a button and an image',
  );
  const data = schema(code);
  assert.equal(data.presets[0].settings.lf_s_head_1_head, "Tea, coffee and cake");
  assert.equal(data.presets[0].settings.lf_s_btn_1_label, "Shop now");
  assert.equal(data.settings.filter((setting) => /^lf_s_(?:head|btn|img)_/.test(setting.id)).length, 9);
  assert.equal(data.presets[0].blocks.filter((block) => block.type === "card_1").length, 2);
});
test("targeted buttons from source and commands preserve separate colors and labels", () => {
  for (const code of [
    convert({ html: "<button>A</button><button>B</button>" }),
    revise(convert({ html }), "add two buttons"),
  ]) {
    const updated = revise(
      code,
      "change the first button color to red; change the second button text to Buy now",
    );
    const data = schema(updated);
    const buttons = data.presets[0].blocks.filter((block) => /button/i.test(block.type));
    if (buttons.length) {
      assert.equal(buttons[0].settings.button_background, "#ff0000");
      assert.equal(buttons[1].settings.button_label, "Buy now");
    } else {
      assert.equal(data.presets[0].settings.lf_s_btn_1_bg, "#ff0000");
      assert.equal(data.presets[0].settings.lf_s_btn_2_label, "Buy now");
    }
    assert.equal(revise(updated, "remove the ninth button"), null);
    assert.equal(
      revise(updated, "change the first button color to garbage"),
      null,
    );
  }
});
test("move a complete slider, edit and duplicate slides and remove an element", () => {
  const code = revise(
    convert({ html }),
    'add a slider with three slides; move the slider above the heading; duplicate the second slide; change the third slide heading to "Third"; remove the first slide',
  );
  assert.ok(
    code.indexOf("data-lf-carousel") <
      code.indexOf('<h2 data-section-type="heading"'),
  );
  const slides = schema(code).presets[0].blocks.filter(
    (b) => b.type === "lf_section_slider_slide",
  );
  assert.deepEqual(
    slides.map((b) => b.settings.heading),
    ["Slide 2", "Third", "Slide 3"],
  );
  const removed = revise(code, "remove the slider");
  assert.ok(!removed.includes("data-lf-carousel"));
  assert.equal(schema(removed).presets[0].blocks.length, 2);
  assert.ok(!schema(removed).blocks.some((block) => block.type === "lf_section_slider_slide"));
});
test("a slide command creates a proper slider section when no slider exists", () => {
  const code = revise(convert({ html }), 'Add a slide titled "Spring offer"');
  const data = schema(code);
  const slideType = data.blocks.find((block) => block.type === "lf_section_slider_slide");
  assert.ok(code.includes("<!-- liquidforge-section-slider:start -->"));
  assert.equal(data.presets[0].blocks.filter((block) => block.type === slideType.type).length, 1);
  assert.equal(data.presets[0].blocks.find((block) => block.type === slideType.type).settings.heading, "Spring offer");
  assert.ok(code.includes("{{ block.shopify_attributes }}"));
});
test("duplicate and move native elements independently", () => {
  const code = revise(
    convert({ html: "<h2>Old</h2><button>First</button>" }),
    'duplicate the button; change the second button text to "New"; move the second button above the heading; delete the last button',
  );
  assert.equal(schema(code).presets[0].settings.button_label_2, "New");
  assert.ok(code.indexOf("<button") < code.indexOf("<h2"));
  assert.equal((code.match(/<button/g) || []).length, 1);
});
test("moving one repeated button leaves its siblings and settings in place", () => {
  const code = revise(
    convert({
      html: "<h2>Welcome</h2><button>One</button><button>Two</button>",
    }),
    "change the second button color to red; move the second button above the heading",
  );
  const preset = schema(code).presets[0];
  assert.equal(preset.blocks[0].settings.button_label, "Two");
  assert.equal(preset.blocks[0].settings.button_background, "#ff0000");
  assert.equal(preset.blocks[1].settings.button_label, "One");
  assert.ok(code.indexOf("<button") < code.indexOf("<h2"));
  assert.ok(code.lastIndexOf("<button") > code.indexOf("</h2>"));
});

test("Add subheading inserts an editable block below the sample heading", () => {
  const code = revise(convert({ html }), "Add subheading");
  const block = schema(code).blocks.find(b => b.type.startsWith("lf_subheading"));
  assert.equal(block.settings[0].default, "New subheading");
  const start = code.indexOf("forge subheading");
  assert.ok(start > code.indexOf("</h2>") && start < code.indexOf('class="cards"'));
  assert.ok(code.slice(start).includes("<h3 "));
  assert.ok(!revise(code, "remove the subheading").includes("forge subheading"));
  const custom = revise(convert({html:"<p>Hello</p>"}), 'Add a sub-heading "Summer deals"');
  assert.equal(schema(custom).presets[0].settings.lf_s_sub_1_head, "Summer deals");
});
