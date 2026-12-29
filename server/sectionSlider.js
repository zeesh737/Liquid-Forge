import { root } from "./styles.js";
import { carouselSource } from "#assets";
import { marked } from "../src/markers.js";

const slideLimit = 5;

function slideMarkup(index) {
  const prefix = `lf_slider_slide_${index}`;
  const image = `${prefix}_image`;
  const imageAlt = `${prefix}_image_alt`;
  const heading = `${prefix}_heading`;
  const description = `${prefix}_description`;
  const link = `${prefix}_link`;
  const linkText = `${prefix}_link_text`;
  return `<article class="lf-section-slider-slide" data-lf-section-item="${index}" tabindex="0">
{% if section.settings.${image} != blank %}
  {% capture slide_image_attrs %}<img data-section-image="${image}"{% endcapture %}
  {{ section.settings.${image} | image_url: width: 2400 | image_tag: widths: '390, 750, 1280, 1920, 2400', alt: section.settings.${imageAlt} | replace_first: '<img', slide_image_attrs }}
{% else %}
  {{ 'image' | placeholder_svg_tag }}
{% endif %}
{% if section.settings.${heading} != blank %}<h3 data-section-type="${heading}">{{ section.settings.${heading} | escape }}</h3>{% endif %}
{% if section.settings.${description} != blank %}<p data-section-type="${description}">{{ section.settings.${description} | escape | newline_to_br }}</p>{% endif %}
{% if section.settings.${link} != blank and section.settings.${linkText} != blank %}<a data-section-type="${linkText}" href="{{ section.settings.${link} | escape }}">{{ section.settings.${linkText} | escape }}</a>{% endif %}
</article>`;
}

function addSlideSettings(data, index) {
  const prefix = `lf_slider_slide_${index}`;
  const added = [
    { type: "header", content: `Slider slide ${index}` },
    { type: "image_picker", id: `${prefix}_image`, label: "Slide image" },
    { type: "text", id: `${prefix}_image_alt`, label: "Image alt text" },
    {
      type: "text",
      id: `${prefix}_heading`,
      label: "Slide heading",
      default: `Slide ${index}`,
    },
    {
      type: "textarea",
      id: `${prefix}_description`,
      label: "Slide description",
    },
    { type: "url", id: `${prefix}_link`, label: "Slide link" },
    {
      type: "text",
      id: `${prefix}_link_text`,
      label: "Slide link text",
      default: "Learn more",
    },
  ];
  data.settings.push(...added);
}

function sliderImageControlsMarkup() {
  const rules = [];
  for (const device of ["desktop", "mobile"]) {
    const prefix = `lf_slider_${device}_`;
    const query = device === "desktop" ? "min-width:750px" : "max-width:749.98px";
    rules.push(`@media (${query}) {
${root} .lf-section-slider-slide > img {
  {% if section.settings.${prefix}width != blank %}width:{{ section.settings.${prefix}width }}px !important;max-width:100% !important;{% endif %}
  {% if section.settings.${prefix}height != blank %}height:{{ section.settings.${prefix}height }}px !important;object-fit:cover !important;{% else %}height:auto !important;{% endif %}
  {% if section.settings.${prefix}radius != blank %}border-radius:{{ section.settings.${prefix}radius }}px !important;{% endif %}
  {% case section.settings.${prefix}align %}{% when 'left' %}display:block !important;margin-left:0 !important;margin-right:auto !important;{% when 'center' %}display:block !important;margin-left:auto !important;margin-right:auto !important;{% when 'right' %}display:block !important;margin-left:auto !important;margin-right:0 !important;{% endcase %}
}`);
  }
  return `<style>\n${rules.join("\n")}\n</style>`;
}

function addSliderImageControls(data) {
  const options = ["original", "left", "center", "right"].map((value) => ({
    value,
    label: value === "original" ? "Use source style" : value[0].toUpperCase() + value.slice(1),
  }));
  for (const device of ["desktop", "mobile"]) {
    const prefix = `lf_slider_${device}_`;
    const deviceLabel = device === "desktop" ? "Desktop" : "Mobile";
    data.settings.push(
      { type: "header", content: `${deviceLabel} slider image sizing` },
      { type: "number", id: prefix + "width", label: "Image width (px)" },
      { type: "number", id: prefix + "height", label: "Image height (px)" },
      { type: "select", id: prefix + "align", label: "Image alignment", options, default: "original" },
      { type: "number", id: prefix + "radius", label: "Image corner radius (px)" },
    );
  }
  return sliderImageControlsMarkup();
}

function addSliderMarkup(code, count, imageStyles) {
  const id = "lf-section-slider-{{ section.id }}";
  const slides = Array.from({ length: count }, (_, i) => slideMarkup(i + 1)).join("\n");
  const markup = marked("slider", "section_slider", `<!-- liquidforge-section-slider:start -->
{% if section.settings.lf_section_slider_enabled %}
<div id="${id}" class="lf-section-slider" data-lf-carousel data-lf-section-settings data-lf-section-key="slider" tabindex="0" role="region" aria-label="Image slider">
  <div data-slide-track>${slides}</div>
  <div data-slide-controls>
    <button type="button" data-slide-step="-1" aria-label="Previous slide">←</button>
    <span data-slide-status aria-live="polite"></span>
    <button type="button" data-slide-step="1" aria-label="Next slide">→</button>
  </div>
</div>
{% endif %}
<style>
${root} .lf-section-slider { box-sizing:border-box;max-width:100%;min-width:0;padding:16px;text-align:center }
${root} .lf-section-slider [data-slide-track] { display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none }
${root} .lf-section-slider [data-slide-track]::-webkit-scrollbar { display:none }
${root} .lf-section-slider-slide { box-sizing:border-box;flex:0 0 100%;min-width:0;padding:12px;scroll-snap-align:start }
${root} .lf-section-slider-slide > img, ${root} .lf-section-slider-slide > svg { display:block;width:min(100%,640px);max-width:100%;max-height:420px;height:auto;margin:0 auto 12px;object-fit:cover }
${root} .lf-section-slider-slide h3, ${root} .lf-section-slider-slide p { margin:0 }
${root} .lf-section-slider-slide p { margin-top:8px }
${root} .lf-section-slider-slide a { display:inline-block;margin-top:10px;text-decoration:underline }
${root} .lf-section-slider [data-slide-controls]:not([hidden]) { display:flex;gap:16px;justify-content:center;align-items:center;padding:12px }
${root} .lf-section-slider [data-slide-step] { display:grid;place-items:center;width:38px;height:38px;border:0;border-radius:50%;background:#f0ebff;color:#492aaf;cursor:pointer;font-size:20px }
</style>
${imageStyles}
<script>(()=>{${carouselSource};const init=()=>{const el=document.getElementById('${id}');if(el)setupCarousel(el)};init();document.addEventListener('shopify:section:load',init)})();</script>
<!-- liquidforge-section-slider:end -->`);
  const marker = /<!-- liquidforge-section-slider:start -->[\s\S]*?<!-- liquidforge-section-slider:end -->/;
  return marker.test(code)
    ? code.replace(marker, markup)
    : code.replace(/{%-?\s*schema/, markup + "\n$&");
}

export function addSectionSlider(code, data, count, { append = false } = {}) {
  const enabledId = "lf_section_slider_enabled";
  const existing = data.settings?.some((setting) => setting.id === enabledId);
  if (existing && !append) return null;
  if (append && !existing) return null;
  const currentCount = data.settings?.reduce((max, setting) => {
    const match = setting.id?.match(/^lf_slider_slide_(\d+)_heading$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0) || 0;
  const nextCount = append ? currentCount + count : count;
  if (nextCount < 1 || nextCount > slideLimit) return null;

  data.settings ??= [];
  data.presets ??= [];
  const preset = (data.presets[0] ??= { name: data.name });
  preset.settings ??= {};
  let imageStyles;
  if (!existing) {
    data.settings.push(
      { type: "header", content: "Image slider" },
      {
        type: "checkbox",
        id: enabledId,
        label: "Show image slider",
        default: true,
      },
    );
    preset.settings[enabledId] = true;
    imageStyles = addSliderImageControls(data);
  } else imageStyles = sliderImageControlsMarkup();
  for (let index = currentCount + 1; index <= nextCount; index++) {
    addSlideSettings(data, index);
    preset.settings[`lf_slider_slide_${index}_heading`] = `Slide ${index}`;
    preset.settings[`lf_slider_slide_${index}_link_text`] = "Learn more";
  }
  const withSlider = addSliderMarkup(code, nextCount, imageStyles);
  return withSlider.replace(
    /{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}/,
    () => "{% schema %}\n" + JSON.stringify(data, null, 2) + "\n{% endschema %}",
  );
}
