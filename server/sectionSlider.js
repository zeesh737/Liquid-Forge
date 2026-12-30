import { root } from "./styles.js";
import { carouselSource } from "#assets";
import { marked } from "../src/markers.js";

const slideLimit = 5;
const slideType = "lf_section_slider_slide";

function slideDefinition() {
  return {
    type: slideType,
    name: "Slider slide",
    limit: slideLimit,
    settings: [
      { type: "image_picker", id: "image", label: "Slide image" },
      { type: "text", id: "original_image_url", label: "Fallback image URL" },
      { type: "text", id: "image_alt", label: "Image alt text" },
      { type: "text", id: "heading", label: "Slide heading", default: "Slide" },
      { type: "textarea", id: "description", label: "Slide description" },
      { type: "url", id: "link", label: "Slide link" },
      { type: "text", id: "link_text", label: "Slide link text", default: "Learn more" },
    ],
  };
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
  return rules.join("\n");
}

function addSliderImageControls(data) {
  const options = ["original", "left", "center", "right"].map((value) => ({
    value,
    label: value === "original" ? "Use source style" : value[0].toUpperCase() + value.slice(1),
  }));
  for (const device of ["desktop", "mobile"]) {
    const prefix = `lf_slider_${device}_`;
    const title = device === "desktop" ? "Desktop" : "Mobile";
    data.settings.push(
      { type: "header", content: `${title} slider image sizing` },
      { type: "number", id: prefix + "width", label: "Image width (px)" },
      { type: "number", id: prefix + "height", label: "Image height (px)" },
      { type: "select", id: prefix + "align", label: "Image alignment", options, default: "original" },
      { type: "number", id: prefix + "radius", label: "Image corner radius (px)" },
    );
  }
}

function ensureSliderSettings(data, preset) {
  data.settings ??= [];
  preset.settings ??= {};
  if (!data.settings.some((setting) => setting.content === "Image slider"))
    data.settings.push({ type: "header", content: "Image slider" });
  const hasImageControls = data.settings.some((setting) => setting.id === "lf_slider_desktop_width");
  if (!hasImageControls) addSliderImageControls(data);
}

function ensureSlideDefinition(data) {
  data.blocks ??= [];
  let definition = data.blocks.find((block) => block.type === slideType);
  if (!definition) {
    definition = slideDefinition();
    data.blocks.push(definition);
  }
  return definition;
}

// Migrate early LiquidForge slider output, where every slide lived in section.settings.
function migrateLegacySlides(data, preset) {
  const obsoleteEnabled = (data.settings || []).find((setting) => setting.id === "lf_section_slider_enabled");
  if (obsoleteEnabled) {
    data.settings = data.settings.filter((setting) => setting !== obsoleteEnabled);
    delete preset.settings?.lf_section_slider_enabled;
  }
  const legacy = (data.settings || []).filter((setting) => /^lf_slider_slide_\d+_(?:image|image_alt|heading|description|link|link_text)$/.test(setting.id || ""));
  if (!legacy.length) return;
  const numbers = [...new Set(legacy.map((setting) => Number(setting.id.match(/^lf_slider_slide_(\d+)_/)[1])))].sort((a, b) => a - b);
  const definition = ensureSlideDefinition(data);
  for (const number of numbers) {
    const values = {};
    for (const setting of legacy.filter((item) => item.id.startsWith(`lf_slider_slide_${number}_`))) {
      const field = setting.id.slice(`lf_slider_slide_${number}_`.length);
      const value = preset.settings?.[setting.id] ?? setting.default;
      if (value !== undefined) values[field] = value;
    }
    preset.blocks ??= [];
    preset.blocks.push({ type: definition.type, settings: values });
  }
  data.settings = data.settings.filter((setting) => !legacy.includes(setting));
  for (const setting of legacy) delete preset.settings?.[setting.id];
}

function sliderStyles() {
  return `<style>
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
${sliderImageControlsMarkup()}
</style>`;
}

function addSliderMarkup(code, imageStyles) {
  const id = "lf-section-slider-{{ section.id }}";
  const body = `<!-- liquidforge-section-slider:start -->
{% assign lf_slider_slides = section.blocks | where: 'type', '${slideType}' %}
<div id="${id}" class="lf-section-slider" data-lf-carousel data-lf-section-settings data-lf-section-key="slider" tabindex="0" role="region" aria-label="Image slider">
  {% if lf_slider_slides.size > 0 %}
  <div data-slide-track>
    {% for block in lf_slider_slides %}
    <article class="lf-section-slider-slide" {{ block.shopify_attributes }} tabindex="0">
      {% if block.settings.image != blank %}
        {% capture slide_image_attrs %}<img data-section-image="image"{% endcapture %}
        {{ block.settings.image | image_url: width: 2400 | image_tag: widths: '390, 750, 1280, 1920, 2400', alt: block.settings.image_alt | replace_first: '<img', slide_image_attrs }}
      {% elsif block.settings.original_image_url != blank %}
        <img data-section-image="original_image_url" src="{{ block.settings.original_image_url | escape }}" alt="{{ block.settings.image_alt | escape }}" loading="lazy">
      {% else %}
        {{ 'image' | placeholder_svg_tag }}
      {% endif %}
      {% if block.settings.heading != blank %}<h3 data-section-type="heading">{{ block.settings.heading | escape }}</h3>{% endif %}
      {% if block.settings.description != blank %}<p data-section-type="description">{{ block.settings.description | escape | newline_to_br }}</p>{% endif %}
      {% if block.settings.link != blank and block.settings.link_text != blank %}<a data-section-type="link_text" href="{{ block.settings.link | escape }}">{{ block.settings.link_text | escape }}</a>{% endif %}
    </article>
    {% endfor %}
  </div>
  <div data-slide-controls>
    <button type="button" data-slide-step="-1" aria-label="Previous slide">←</button>
    <span data-slide-status aria-live="polite"></span>
    <button type="button" data-slide-step="1" aria-label="Next slide">→</button>
  </div>
  {% endif %}
</div>
${imageStyles}
<script>(()=>{${carouselSource};const id='${id}';const init=()=>{const el=document.getElementById(id);if(el)setupCarousel(el)};init();document.addEventListener('shopify:section:load',event=>{if(event.target?.id===id)init()})})();</script>
<!-- liquidforge-section-slider:end -->`;
  const markedBody = marked("slider", "section_slider", body);
  const marker = /<!-- liquidforge-section-slider:start -->[\s\S]*?<!-- liquidforge-section-slider:end -->/;
  return marker.test(code)
    ? code.replace(marker, markedBody)
    : code.replace(/{%-?\s*schema/, markedBody + "\n$&");
}

export function addSectionSlider(code, data, count, { append = false, settings = {} } = {}) {
  const existing = code.includes("<!-- liquidforge-section-slider:start -->");
  if (existing && !append) return null;
  if (append && !existing) return null;

  data.presets ??= [];
  const preset = (data.presets[0] ??= { name: data.name || "Custom section" });
  preset.blocks ??= [];
  ensureSliderSettings(data, preset);
  migrateLegacySlides(data, preset);
  const definition = ensureSlideDefinition(data);
  data.max_blocks = Math.min(50, data.max_blocks || 50);
  const currentCount = preset.blocks.filter((block) => block.type === slideType).length;
  const nextCount = currentCount + count;
  if (count < 1 || nextCount > slideLimit || preset.blocks.length + count > data.max_blocks) return null;

  for (let index = 0; index < count; index++) {
    const number = currentCount + index + 1;
    const values = { ...settings };
    values.heading ??= `Slide ${number}`;
    values.link_text ??= "Learn more";
    if (values.original_image_url) values.original_image_url = String(values.original_image_url);
    if (Object.keys(values).some((key) => !definition.settings.some((setting) => setting.id === key))) return null;
    preset.blocks.push({ type: slideType, settings: values });
  }

  const withSlider = addSliderMarkup(code, sliderStyles());
  return withSlider.replace(
    /{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}/,
    () => "{% schema %}\n" + JSON.stringify(data, null, 2) + "\n{% endschema %}",
  );
}
