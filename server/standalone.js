import { marked } from "../src/markers.js";
import { root } from "./styles.js";

const labels = {
  heading: "Heading",
  subheading: "Subheading",
  description: "Description",
  image: "Image",
  button: "Button",
  slide: "Slide",
};
const kindKeys = { heading: "head", subheading: "sub", description: "desc", image: "img", button: "btn", slide: "slide" };
const fieldKeys = { heading: "head", description: "desc", link_text: "label", link: "url", background: "bg", color: "color", radius: "radius", image: "img", original_image_url: "src", image_alt: "alt" };

function settingId(key, field) {
  return `${key}_${fieldKeys[field] || field}`;
}

function sectionBody(kind, key) {
  const id = (field) => `section.settings.${settingId(key, field)}`;
  const attrs = (field) => `data-section-type="${settingId(key, field)}"`;
  const prefix = `lf-added-${kind}`;
  const content = {
    heading: `{% if ${id("heading")} != blank %}<h2 ${attrs("heading")}>{{ ${id("heading")} | escape }}</h2>{% endif %}`,
    subheading: `{% if ${id("heading")} != blank %}<h3 ${attrs("heading")}>{{ ${id("heading")} | escape }}</h3>{% endif %}`,
    description: `{% if ${id("description")} != blank %}<p ${attrs("description")}>{{ ${id("description")} | escape | newline_to_br }}</p>{% endif %}`,
    image: `{% if ${id("image")} != blank %}
  {% capture added_image_attrs %}<img data-section-image="${settingId(key, "image")}"{% endcapture %}
  {{ ${id("image")} | image_url: width: 2400 | image_tag: widths: '390, 750, 1280, 1920, 2400', alt: ${id("image_alt")} | replace_first: '<img', added_image_attrs }}
{% elsif ${id("original_image_url")} != blank %}
  <img data-section-image="${settingId(key, "image")}" src="{{ ${id("original_image_url")} | escape }}" alt="{{ ${id("image_alt")} | escape }}" loading="lazy">
{% else %}
  {{ 'image' | placeholder_svg_tag }}
{% endif %}`,
    button: `{% if ${id("link_text")} != blank and ${id("link")} != blank %}<a ${attrs("link_text")} href="{{ ${id("link")} | escape }}" style="background:{{ ${id("background")} }};color:{{ ${id("color")} }};border-radius:{{ ${id("radius")} }}px">{{ ${id("link_text")} | escape }}</a>{% endif %}`,
    slide: `{% if ${id("image")} != blank %}
  {% capture added_image_attrs %}<img data-section-image="${settingId(key, "image")}"{% endcapture %}
  {{ ${id("image")} | image_url: width: 2400 | image_tag: widths: '390, 750, 1280, 1920, 2400', alt: ${id("image_alt")} | replace_first: '<img', added_image_attrs }}
{% elsif ${id("original_image_url")} != blank %}
  <img data-section-image="${settingId(key, "image")}" src="{{ ${id("original_image_url")} | escape }}" alt="{{ ${id("image_alt")} | escape }}" loading="lazy">
{% endif %}
{% if ${id("heading")} != blank %}<h2 ${attrs("heading")}>{{ ${id("heading")} | escape }}</h2>{% endif %}
{% if ${id("description")} != blank %}<p ${attrs("description")}>{{ ${id("description")} | escape | newline_to_br }}</p>{% endif %}
{% if ${id("link")} != blank and ${id("link_text")} != blank %}<a ${attrs("link_text")} href="{{ ${id("link")} | escape }}">{{ ${id("link_text")} | escape }}</a>{% endif %}`,
  }[kind];
  const styles = `
<style>
${root} .${prefix} {box-sizing:border-box;max-width:100%;padding:24px;text-align:center}
${root} .${prefix} > * {margin:0}
${root} .${prefix} > * + * {margin-top:12px}
${root} .${prefix} img, ${root} .${prefix} svg {display:block;width:auto;height:auto;max-width:100%;max-height:420px;margin-left:auto;margin-right:auto;object-fit:cover}
${root} .${prefix} a {display:inline-block;padding:12px 22px;text-decoration:none}
</style>`;
  return `<div class="${prefix}" data-lf-section-settings data-lf-section-key="${key}" tabindex="0" aria-label="${labels[kind]} section">
${content}
</div>
${styles}`;
}

function settingsFor(kind, key, values) {
  const id = (field) => settingId(key, field);
  const fields = [];
  const add = (field, type, label, value) => {
    const setting = { type, id: id(field), label };
    if (value !== undefined && !["url", "image_picker"].includes(type))
      setting.default = value;
    fields.push(setting);
  };
  if (kind === "heading" || kind === "subheading") {
    add("heading", "text", labels[kind], values.heading || `New ${kind}`);
  } else if (kind === "description") {
    add("description", "textarea", "Description", values.description || "Add your description here.");
  } else if (kind === "image") {
    add("image", "image_picker", "Image");
    add("original_image_url", "text", "Fallback image URL", values.original_image_url);
    add("image_alt", "text", "Image alt text", values.image_alt);
  } else if (kind === "button") {
    add("link_text", "text", "Button label", values.link_text || "Shop now");
    add("link", "url", "Button link");
    add("background", "color", "Button background", "#5635ce");
    add("color", "color", "Button text color", "#ffffff");
    fields.push({ type: "range", id: id("radius"), label: "Button corner radius", min: 0, max: 64, step: 1, unit: "px", default: 8 });
  } else if (kind === "slide") {
    add("image", "image_picker", "Slide image");
    add("original_image_url", "text", "Fallback image URL", values.original_image_url);
    add("image_alt", "text", "Image alt text", values.image_alt);
    add("heading", "text", "Slide heading", values.heading || "New slide");
    add("description", "textarea", "Slide description", values.description);
    add("link", "url", "Slide link");
    add("link_text", "text", "Slide link text", values.link_text || "Learn more");
  }
  return fields;
}

function positionMarkup(code, markup, above) {
  if (!above) {
    const schemaIndex = code.search(/{%-?\s*schema\s*-?%}/);
    return schemaIndex < 0
      ? code + "\n" + markup
      : code.slice(0, schemaIndex) + markup + "\n" + code.slice(schemaIndex);
  }
  const baseIndex = code.indexOf("<!-- liquidforge-base:start -->");
  const firstSection = [
    code.indexOf("<!-- liquidforge-section-slider:start -->"),
    code.indexOf("{% # forge banner section_banner_above %}"),
    code.indexOf("<!-- liquidforge-added-section:"),
  ].filter((index) => index >= 0);
  const insertion = baseIndex >= 0 ? baseIndex : (firstSection.length ? Math.min(...firstSection) : 0);
  return code.slice(0, insertion) + markup + "\n" + code.slice(insertion);
}

export function addStandaloneComponent(code, data, schema, kind, count, values = {}, above = false) {
  if (!labels[kind] || count < 1 || count > 10) return null;
  data.settings ??= [];
  data.presets ??= [];
  const preset = (data.presets[0] ??= { name: data.name || "Custom section" });
  preset.settings ??= {};
  let nextCode = code;
  for (let copy = 0; copy < count; copy++) {
    let number = 1;
    let key;
    do {
      key = `lf_s_${kindKeys[kind]}_${number++}`;
    } while (nextCode.includes(`<!-- liquidforge-added-section:${key}:start -->`));
    const sectionSettings = settingsFor(kind, key, values);
    for (const setting of sectionSettings) {
      data.settings.push(setting);
      if (setting.id && setting.default !== undefined)
        preset.settings[setting.id] = setting.default;
    }
    if (values.link) preset.settings[settingId(key, "link")] = values.link;
    if (values.original_image_url)
      preset.settings[settingId(key, "original_image_url")] = values.original_image_url;
    const markup = `<!-- liquidforge-added-section:${key}:start -->\n${marked(kind, null, sectionBody(kind, key))}\n<!-- liquidforge-added-section:${key}:end -->`;
    nextCode = positionMarkup(nextCode, markup, above);
  }
  return nextCode.replace(schema, () => JSON.stringify(data, null, 2));
}
