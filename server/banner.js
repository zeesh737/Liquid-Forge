import { marked } from "../src/markers.js";
import { addImageControls, typographyStyles } from "./controls.js";
import { root } from "./styles.js";

// A banner is an editable block in this section, so a revision keeps existing presets.
export function bannerEdit(code, data, schema, request) {
  const match = request.match(
    /^(?:please\s+)?(?:add|insert|place|put|create)\s+(?:(?:a|an|new|promo|promotional|announcement|image)\s+)*banner(?:\s+(?:at\s+)?(?:the\s+)?(above|before|top|below|after|bottom|under|underneath)(?:\s+of)?(?:\s+(?:this|the|my))?(?:\s+section)?)?(?:\s+(?:with (?:the )?(?:text|message)|saying|reading)\s+"([^"]{1,200})")?[.!]?$/i,
  );
  if (!match) return null;
  const above = /^(above|before|top)$/i.test(match[1]);
  const position = above ? "above" : "below";
  const type = "lf_banner_" + position;
  const text = match[2];
  if (text?.includes("{%")) return null;
  data.presets ??= [];
  const preset = (data.presets[0] ??= { name: data.name });
  const blocks = (preset.blocks ??= []);
  const definitions = (data.blocks ??= []);
  const existing = blocks.find((b) => b.type === type);
  if (!existing && blocks.length >= Math.min(data.max_blocks ?? 50, 50))
    return null;
  const instance = existing || { type, settings: {} };
  if (text) (instance.settings ??= {}).heading = text;
  if (!existing) {
    if (above) blocks.unshift(instance);
    else blocks.push(instance);
  }
  if (!definitions.some((b) => b.type === type)) {
    const block = {
      type,
      name: "Banner " + position,
      limit: 1,
      settings: [
        {
          type: "text",
          id: "heading",
          label: "Heading",
          default: "Discover our latest arrivals",
        },
        { type: "textarea", id: "description", label: "Description" },
        { type: "url", id: "link", label: "Link" },
        {
          type: "text",
          id: "link_text",
          label: "Link text",
          default: "Shop now",
        },
        { type: "image_picker", id: "image", label: "Image" },
        { type: "text", id: "image_alt", label: "Image alt" },
        {
          type: "color",
          id: "background",
          label: "Banner background",
          default: "#30254f",
        },
        {
          type: "color",
          id: "color",
          label: "Banner text color",
          default: "#ffffff",
        },
        {
          type: "range",
          id: "padding",
          label: "Banner padding (all sides)",
          min: 0,
          max: 100,
          step: 1,
          unit: "px",
          default: 32,
        },
      ],
    };
    definitions.push(block);
    const images = addImageControls({ settings: [], blocks: [block] });
    const typography = typographyStyles(
      block,
      new Set(["heading", "description", "link"]),
    );
    const markup = `{% for block in section.blocks %}
{% if block.type == '${type}' %}
<div class="lf-promo" {{ block.shopify_attributes }} style="background:{{ block.settings.background }};color:{{ block.settings.color }};padding:{{ block.settings.padding }}px">
  {% if block.settings.image != blank %}
    {% capture banner_attrs %}<img data-section-image="{{ block.id }}-image"{% endcapture %}
    {{ block.settings.image | image_url: width: 2400 | image_tag: widths: '390, 750, 1280, 1920, 2400', alt: block.settings.image_alt | replace_first: '<img', banner_attrs }}
  {% endif %}
  {% if block.settings.heading != blank %}<h2 data-section-type="{{ block.id }}-heading">{{ block.settings.heading | escape }}</h2>{% endif %}
  {% if block.settings.description != blank %}<p data-section-type="{{ block.id }}-description">{{ block.settings.description | escape | newline_to_br }}</p>{% endif %}
  {% if block.settings.link != blank and block.settings.link_text != blank %}<a data-section-type="{{ block.id }}-link" href="{{ block.settings.link | escape }}">{{ block.settings.link_text | escape }}</a>{% endif %}
</div>
{% endif %}
{% endfor %}`;
    const style = `<style>
${root} .lf-promo {text-align:center;box-sizing:border-box}
${root} .lf-promo > * {color:inherit;margin:0}
${root} .lf-promo > * + * {margin-top:12px}
${root} .lf-promo img {max-width:100%;height:auto}
${root} .lf-promo a {display:inline-block;text-decoration:underline}
${typography}
</style>
${images}`;
    const banner = marked("banner", type, markup);
    if (above) code = banner + "\n" + code;
    code = code.replace(
      /{%-?\s*schema\s*-?%}/,
      (tag) => (above ? "" : banner + "\n") + style + "\n" + tag,
    );
  }
  return code.replace(schema, () => JSON.stringify(data, null, 2));
}
