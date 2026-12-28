import { marked } from "../src/markers.js";
import { addImageControls, typographyStyles } from "./controls.js";
import { root } from "./styles.js";
import { setupCarousel } from "../src/carousel.js";

const names = {
  heading: "Heading",
  subheading: "Subheading",
  image: "Image",
  button: "Button",
  slide: "Slide",
  card: "Card",
  block: "Content",
  description: "Description",
};
const image = `{% if block.settings.image != blank %}
  {% capture image_attrs %}<img data-section-image="{{ block.id }}-image"{% endcapture %}
  {{ block.settings.image | image_url: width: 2400 | image_tag: widths: '390, 750, 1280, 1920, 2400', alt: block.settings.image_alt | replace_first: '<img', image_attrs }}
{% elsif block.settings.original_image_url != blank %}
  <img data-section-image="{{ block.id }}-image" src="{{ block.settings.original_image_url | escape }}" alt="{{ block.settings.image_alt | escape }}" loading="lazy">
{% else %}
  {{ 'image' | placeholder_svg_tag }}
{% endif %}`;
const heading = `{% if block.settings.heading != blank %}<h2 data-section-type="{{ block.id }}-heading">{{ block.settings.heading | escape }}</h2>{% endif %}`;
const description = `{% if block.settings.description != blank %}<p data-section-type="{{ block.id }}-description">{{ block.settings.description | escape | newline_to_br }}</p>{% endif %}`;
const button = `{% if block.settings.link_text != blank and block.settings.link != blank %}<a data-section-type="{{ block.id }}-link" href="{{ block.settings.link | escape }}" style="background:{{ block.settings.background }};color:{{ block.settings.color }};border-radius:{{ block.settings.radius }}px">{{ block.settings.link_text | escape }}</a>{% endif %}`;

function slider(type, body) {
  const id = "carousel-{{ section.id }}-" + type;
  return `<div id="${id}" role="region" aria-label="Slideshow" aria-roledescription="carousel" data-lf-carousel>
 <div data-slide-track tabindex="0">${body}</div>
 <div data-slide-controls>
  <button type="button" data-slide-step="-1" aria-label="Previous slide">←</button>
  <span data-slide-status aria-live="polite"></span>
  <button type="button" data-slide-step="1" aria-label="Next slide">→</button>
 </div>
</div>
<style>
#${id} {max-width:100%;min-width:0}
#${id} [data-slide-track] {display:flex;overflow-x:auto;scroll-snap-type:x mandatory;position:relative;scrollbar-width:none}
#${id} [data-slide-track] > * {flex:0 0 100%;min-width:0;scroll-snap-align:start}
#${id} [data-slide-controls]:not([hidden]) {display:flex;gap:16px;justify-content:center;align-items:center;padding:12px}
#${id} button {background:#f0ebff;color:#492aaf;border:0;border-radius:50%;width:40px;height:40px;cursor:pointer;font-size:22px}
</style>
<script>
(()=>{
 ${setupCarousel.toString()}
 const init=()=>{const el=document.getElementById('${id}');if(el)setupCarousel(el)};
 init();
 document.addEventListener('shopify:section:load',init);
})();
</script>`;
}

export function component(kind, type, position) {
  const composite = ["block", "slide", "card"].includes(kind);
  const block = { type, name: names[kind] + " " + position, settings: [] };
  const fields = block.settings,
    roles = new Set(),
    parts = [];
  if (composite || kind === "image") {
    fields.push(
      { type: "image_picker", id: "image", label: "Image" },
      { type: "text", id: "image_alt", label: "Image alt" },
      { type: "text", id: "original_image_url", label: "Original image URL" },
    );
    parts.push(
      composite && kind !== "slide"
        ? "{% if block.settings.image != blank or block.settings.original_image_url != blank %}" +
            image +
            "{% endif %}"
        : image,
    );
  }
  if (composite || kind === "heading" || kind === "subheading") {
    fields.push({
      type: "text",
      id: "heading",
      label: kind === "subheading" ? "Subheading" : "Heading",
      default: "New " + names[kind].toLowerCase(),
    });
    roles.add("heading");
    parts.push(kind === "subheading" ? heading.replaceAll("h2", "h3") : heading);
  }
  if (composite || kind === "description") {
    fields.push({
      type: "textarea",
      id: "description",
      label: "Description",
      ...(composite ? {} : { default: "Add your description here." }),
    });
    roles.add("description");
    parts.push(description);
  }
  if (composite || kind === "button") {
    fields.push(
      {
        type: "text",
        id: "link_text",
        label: "Button label",
        default: "Shop now",
      },
      { type: "url", id: "link", label: "Link" },
      {
        type: "color",
        id: "background",
        label: "Button background",
        default: "#5635ce",
      },
      {
        type: "color",
        id: "color",
        label: "Button text color",
        default: "#ffffff",
      },
      {
        type: "range",
        id: "radius",
        label: "Button corner radius",
        min: 0,
        max: 100,
        step: 1,
        default: 8,
        unit: "px",
      },
    );
    if (kind === "button" && type.startsWith("lf_button_")) roles.add("link");
    parts.push(button);
  }
  const images = addImageControls({ settings: [], blocks: [block] });
  const typography = typographyStyles(block, roles);
  const selector = root + " ." + type;
  const loop = `{% for block in section.blocks %}{% if block.type == '${type}' %}
<div class="${type}" {{ block.shopify_attributes }}>
${parts.join("\n")}
</div>
{% endif %}{% endfor %}`;
  const markup =
    (kind === "slide" ? slider(type, loop) : loop) +
    `
<style>
${selector} {padding:16px;text-align:center;box-sizing:border-box}
${selector} > img, ${selector} > svg {max-width:100%;max-height:420px;height:auto}
${selector} > svg {width:min(100%,640px)}
${selector} > a {display:inline-block;padding:12px 22px;text-decoration:none}
${selector} > * {margin:0}
${selector} > * + * {margin-top:12px}
${typography}
</style>
${images}`;
  return {
    block,
    markup: marked(kind === "slide" ? "slider" : kind, type, markup),
  };
}
