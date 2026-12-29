import { Liquid } from "liquidjs";

const engine = new Liquid({
  ownPropertyOnly: true,
  strictFilters: true,
  parseLimit: 2_000_000,
  memoryLimit: 5_000_000,
  renderLimit: 1200,
  templateLimit: 50000,
});
// A standalone section has no theme files. Never resolve includes or layouts.
for (const tag of ["include", "render", "layout"]) delete engine.tags[tag];
engine.registerFilter(
  "placeholder_svg_tag",
  () =>
    '<svg viewBox="0 0 400 240" width="100%" role="img" aria-label="Image placeholder"><rect width="400" height="240" fill="#edf0f6"/><path d="M0 240L145 75L230 160L300 100L400 240" fill="#cbd2df"/><circle cx="250" cy="55" r="23" fill="#cbd2df"/></svg>',
);
engine.registerFilter("image_url", (v) => v?.src || v || "");
const attribute = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
engine.registerFilter("image_tag", (v, ...args) => {
  const alt = args.find((arg) => Array.isArray(arg) && arg[0] === "alt")?.[1];
  return '<img src="' + attribute(v) + '" alt="' + attribute(alt) + '">';
});

function isolateBaseRegion(code) {
  if (code.includes("<!-- liquidforge-base:start -->")) return code;
  if (code.includes("<!-- liquidforge-base:removed -->"))
    return code.replace("<!-- liquidforge-base:removed -->", "");
  const schemaIndex = code.search(/{%-?\s*schema\s*-?%}/);
  const endOfLiquid = schemaIndex < 0 ? code.length : schemaIndex;
  let start = 0;
  const leadingBanner = code.match(/^\s*{% # forge banner section_banner_above %}/);
  if (leadingBanner) {
    const endMarker = code.indexOf("{% # endforge %}", leadingBanner[0].length);
    if (endMarker >= 0) start = endMarker + "{% # endforge %}".length;
  }
  const componentStarts = [
    code.indexOf("<!-- liquidforge-section-slider:start -->", start),
    code.indexOf("{% # forge banner section_banner_below %}", start),
  ].filter((index) => index >= start && index < endOfLiquid);
  const end = componentStarts.length ? Math.min(...componentStarts) : endOfLiquid;
  if (end <= start) return code;
  return (
    code.slice(0, start) +
    "<!-- liquidforge-base:start -->" +
    code.slice(start, end) +
    "<!-- liquidforge-base:end -->" +
    code.slice(end)
  );
}

function settings(definition, values) {
  const defaults = Object.fromEntries(
    (definition?.settings || [])
      .filter((s) => s.id && s.default !== undefined)
      .map((s) => [s.id, s.default]),
  );
  return { ...defaults, ...values };
}
self.onmessage = async ({ data: { code, schema } }) => {
  try {
    const data = JSON.parse(schema);
    const preset = data.presets?.[0] || {};
    const blocks = (preset.blocks || []).map((b, i) => ({
      id: "preview-" + i,
      type: b.type,
      shopify_attributes: `data-lf-block="${i}"`,
      settings: settings(
        data.blocks?.find((def) => def.type === b.type),
        b.settings,
      ),
    }));
    const section = {
      id: "preview",
      settings: settings(data, preset.settings),
      blocks,
    };
    const template = isolateBaseRegion(code)
      .replace(/{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}/, "")
      .replace(/{%-?\s*(?:style|stylesheet)\s*-?%}/g, "<style>")
      .replace(/{%-?\s*end(?:style|stylesheet)\s*-?%}/g, "</style>")
      .replace(
        /{%-?\s*javascript\s*-?%}[\s\S]*?{%-?\s*endjavascript\s*-?%}/g,
        "",
      )
      .replace(
        /<!-- liquidforge-base:start -->/g,
        '<div data-lf-section-settings data-lf-section-key="base" tabindex="0" aria-label="Main section">',
      )
      .replace(/<!-- liquidforge-base:end -->/g, "</div>");
    const html = await engine.parseAndRender(template, { section });
    self.postMessage({ html });
  } catch (e) {
    self.postMessage({
      error: "Preview unavailable. " + e.message.split("\n")[0].slice(0, 150),
    });
  }
};
