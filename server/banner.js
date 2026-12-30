import { marked } from "../src/markers.js";
import { root } from "./styles.js";

function bannerSettings(data, text, bannerKey) {
  const position = bannerKey.endsWith("_above") ? "above" : "below";
  const settings = [
    { type: "header", content: `Announcement banner · ${position}` },
    {
      type: "checkbox",
      id: `${bannerKey}_enabled`,
      label: "Show announcement banner",
      default: true,
    },
    {
      type: "text",
      id: `${bannerKey}_heading`,
      label: "Banner heading",
      default: text || "Discover our latest arrivals",
    },
    { type: "textarea", id: `${bannerKey}_description`, label: "Banner description" },
    { type: "image_picker", id: `${bannerKey}_image`, label: "Banner image" },
    { type: "text", id: `${bannerKey}_image_alt`, label: "Banner image alt text" },
    { type: "url", id: `${bannerKey}_link`, label: "Banner link" },
    {
      type: "text",
      id: `${bannerKey}_link_text`,
      label: "Banner link text",
      default: "Shop now",
    },
    {
      type: "color",
      id: `${bannerKey}_background`,
      label: "Banner background color",
      default: "#30254f",
    },
    {
      type: "color",
      id: `${bannerKey}_color`,
      label: "Banner text color",
      default: "#ffffff",
    },
    {
      type: "range",
      id: `${bannerKey}_padding`,
      label: "Banner padding",
      min: 0,
      max: 100,
      step: 1,
      unit: "px",
      default: 32,
    },
  ];
  const alignOptions = ["original", "left", "center", "right"].map((value) => ({
    value,
    label: value === "original" ? "Use source style" : value[0].toUpperCase() + value.slice(1),
  }));
  for (const device of ["desktop", "mobile"]) {
    const title = device === "desktop" ? "Desktop" : "Mobile";
    const prefix = `${bannerKey}_image_${device}_`;
    settings.push(
      { type: "header", content: `${title} banner image · ${position}` },
      { type: "number", id: `${prefix}width`, label: "Image width (px)" },
      { type: "number", id: `${prefix}height`, label: "Image height (px)" },
      {
        type: "select",
        id: `${prefix}align`,
        label: "Image alignment",
        options: alignOptions,
        default: "original",
      },
      { type: "number", id: `${prefix}radius`, label: "Image corner radius (px)" },
    );
  }
  data.settings.push(...settings);
  return settings;
}

function bannerMarkup(bannerKey, position) {
  const image = `${bannerKey}_image`;
  const heading = `${bannerKey}_heading`;
  const description = `${bannerKey}_description`;
  const link = `${bannerKey}_link`;
  const linkText = `${bannerKey}_link_text`;
  const imageRules = ["desktop", "mobile"].map((device) => {
    const prefix = `${bannerKey}_image_${device}_`;
    const media = device === "desktop" ? "min-width:750px" : "max-width:749.98px";
    return `@media (${media}) {
  ${root} .lf-promo > img {
    {% if section.settings.${prefix}width != blank %}width:{{ section.settings.${prefix}width }}px !important;max-width:100% !important;{% endif %}
    {% if section.settings.${prefix}height != blank %}height:{{ section.settings.${prefix}height }}px !important;object-fit:cover !important;{% endif %}
    {% if section.settings.${prefix}radius != blank %}border-radius:{{ section.settings.${prefix}radius }}px !important;{% endif %}
    {% case section.settings.${prefix}align %}{% when 'left' %}display:block !important;margin-left:0 !important;margin-right:auto !important;{% when 'center' %}display:block !important;margin-left:auto !important;margin-right:auto !important;{% when 'right' %}display:block !important;margin-left:auto !important;margin-right:0 !important;{% endcase %}
  }
}`;
  }).join("\n");

  const body = `
{% if section.settings.${bannerKey}_enabled %}
<aside class="lf-promo lf-promo-${position}" data-lf-section-settings data-lf-section-key="banner-${position}" tabindex="0" aria-label="Announcement">
  {% if section.settings.${image} != blank %}
    {% capture banner_image_attrs %}<img data-section-image="${image}"{% endcapture %}
    {{ section.settings.${image} | image_url: width: 2400 | image_tag: widths: '390, 750, 1280, 1920, 2400', alt: section.settings.${bannerKey}_image_alt | replace_first: '<img', banner_image_attrs }}
  {% endif %}
  {% if section.settings.${heading} != blank %}<h2 data-section-type="${heading}">{{ section.settings.${heading} | escape }}</h2>{% endif %}
  {% if section.settings.${description} != blank %}<p data-section-type="${description}">{{ section.settings.${description} | escape | newline_to_br }}</p>{% endif %}
  {% if section.settings.${link} != blank and section.settings.${linkText} != blank %}<a data-section-type="${linkText}" href="{{ section.settings.${link} | escape }}">{{ section.settings.${linkText} | escape }}</a>{% endif %}
</aside>
{% endif %}
<style>
${root} .lf-promo {box-sizing:border-box;display:grid;justify-items:center;gap:12px;max-width:100%;padding:{{ section.settings.${bannerKey}_padding }}px;background:{{ section.settings.${bannerKey}_background }};color:{{ section.settings.${bannerKey}_color }};text-align:center}
${root} .lf-promo > * {color:inherit;margin:0}
${root} .lf-promo > img {display:block;width:auto;height:auto;max-width:100%;object-fit:cover}
${root} .lf-promo a {text-decoration:underline}
${imageRules}
</style>
`;
  return marked("banner", `section_banner_${position}`, body);
}

export function bannerEdit(code, data, schema, request) {
  const match = request.match(
    /^(?:please\s+)?(?:add|insert|place|put|create)\s+(?:(?:a|an|new|promo|promotional|announcement|image)\s+)*banner(?:\s+section)?(?:\s+(?:at\s+)?(?:the\s+)?(above|before|top|below|after|bottom|under|underneath)(?:\s+of)?(?:\s+(?:this|the|my))?(?:\s+section)?)?(?:\s+(?:with (?:the )?(?:text|message)|saying|reading)\s+["“]([^"”]{1,200})["”])?[.!]?$/i,
  );
  if (!match) return null;
  const above = /^(above|before|top)$/i.test(match[1]);
  const position = above ? "above" : "below";
  const bannerKey = `lf_section_banner_${position}`;
  if (data.settings?.some((setting) => setting.id === `${bannerKey}_enabled`)) return code;
  const text = match[2];
  if (text?.includes("{%")) return null;

  data.settings ??= [];
  data.presets ??= [];
  const preset = (data.presets[0] ??= { name: data.name });
  preset.settings ??= {};
  const settings = bannerSettings(data, text, bannerKey);
  for (const setting of settings) {
    if (setting.default !== undefined) preset.settings[setting.id] = setting.default;
  }

  const banner = bannerMarkup(bannerKey, position);
  const schemaTag = /{%-?\s*schema\s*-?%}/;
  if (above) code = banner + "\n" + code;
  else code = code.replace(schemaTag, (tag) => banner + "\n" + tag);
  return code.replace(schema, () => JSON.stringify(data, null, 2));
}
