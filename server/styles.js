import postcss from "postcss";
import selectors from "postcss-selector-parser";
import names from "color-name";
export const root = "#shopify-section-{{ section.id }}";

export function mergeStyleTags(source) {
  const rules = [];
  const withoutStyles = source.replace(
    /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi,
    (_, css) => {
      if (css.trim()) rules.push(css.trim());
      return "";
    },
  );
  if (!rules.length) return source;

  const styleTag = "<style>\n" + rules.join("\n\n") + "\n</style>";
  const schemaAt = withoutStyles.search(/{%-?\s*schema\b/);
  if (schemaAt < 0) return withoutStyles.trimEnd() + "\n\n" + styleTag;

  return (
    withoutStyles.slice(0, schemaAt).trimEnd() +
    "\n\n" +
    styleTag +
    "\n\n" +
    withoutStyles.slice(schemaAt).trimStart()
  );
}

export function color(value) {
  const rgb =
    Object.hasOwn(names, value.toLowerCase()) && names[value.toLowerCase()];
  if (rgb)
    return "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join("");
  if (/^#[a-f\d]{6}$/i.test(value)) return value;
  if (/^#[a-f\d]{3}$/i.test(value))
    return (
      "#" +
      value
        .slice(1)
        .split("")
        .map((c) => c + c)
        .join("")
    );
}
const choices = {
  "text-align": ["left", "center", "right", "justify", "start", "end"],
  "flex-direction": ["row", "column", "row-reverse", "column-reverse"],
  "flex-wrap": ["wrap", "nowrap", "wrap-reverse"],
  display: ["grid", "flex", "block", "inline-block", "inline-flex", "none"],
  "justify-content": [
    "center",
    "flex-start",
    "flex-end",
    "space-between",
    "space-evenly",
    "space-around",
  ],
  "align-items": [
    "start",
    "end",
    "stretch",
    "center",
    "flex-start",
    "flex-end",
  ],
};
// CSS shorthand order determines which sides one control changes.
const sides = [
  [],
  ["all sides"],
  ["top and bottom", "left and right"],
  ["top", "left and right", "bottom"],
  ["top", "right", "bottom", "left"],
];
const corners = [
  [],
  ["all corners"],
  ["top left and bottom right", "top right and bottom left"],
  ["top left", "top right and bottom left", "bottom right"],
  ["top left", "top right", "bottom right", "bottom left"],
];
function propertyName(prop, index, count) {
  const name = prop.replaceAll("-", " ");
  if (/^(margin|padding)$/.test(prop) && sides[count])
    return name + " (" + sides[count][index] + ")";
  if (prop === "border-radius" && corners[count])
    return "corner radius (" + corners[count][index] + ")";
  if (prop === "gap" && count === 2)
    return index === 0 ? "row gap" : "column gap";
  if (prop === "gap") return "gap between items";
  if (prop === "display") return "layout mode";
  if (prop === "text-align") return "text alignment";
  if (prop === "color") return "text color";
  if (prop === "background") return "background color";
  if (prop === "grid-template-columns" && count > 1)
    return "column " + (index + 1) + " width";
  return name;
}
function targetName(selector) {
  return selector
    .split(",")
    .map((part) => {
      const name = part
        .trim()
        .replace(/\b(?:h[1-6])\b/g, "heading")
        .replace(/(^|\s)p(?=$|:)/g, "$1description")
        .replace(/(^|\s)a(?=$|:)/g, "$1link")
        .replace(/(^|\s)img(?=$|:)/g, "$1image")
        .replace(/[.#]/g, " ")
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      return name.charAt(0).toUpperCase() + name.slice(1);
    })
    .join(", ");
}
function declarationTarget(d, inline) {
  const parts = [];
  for (let p = d.parent; p; p = p.parent) {
    if (p.type === "rule") parts.unshift(targetName(inline || p.selector));
    if (p.type === "atrule" && p.name === "media") {
      const query = p.params
        .replace(/^\(max-width:\s*(\d+)px\)$/, "Up to $1px")
        .replace(/^\(min-width:\s*(\d+)px\)$/, "From $1px");
      parts.push(query);
    }
  }
  return parts.join(" · ") || "Section";
}
export function styles(input, field, inline = false) {
  if (!input) return "";
  const css = postcss.parse(inline ? "x{" + input + "}" : input);
  const targets = new WeakMap();
  css.walkDecls((d) => targets.set(d, declarationTarget(d, inline)));
  css.walkRules((rule) => {
    for (let p = rule.parent; p; p = p.parent)
      if (p.type === "rule" || /keyframes$/i.test(p.name)) return;
    if (!inline)
      rule.selector = selectors()
        .astSync(rule.selector)
        .nodes.map((sel) => {
          const s = String(sel).trim();
          return /^(?:html|body|:root)(?=\s|$)/.test(s)
            ? s.replace(/^(?:html\s+body|html|body|:root)/, root)
            : root + " " + s;
        })
        .join(", ");
  });
  css.walkDecls((d) => {
    const { prop, value } = d;
    const label = prop.replaceAll("-", " ");
    let index = 0;
    let count = 0;
    const ref = (type, v, opts) => {
      const property = propertyName(prop, index++, count);
      const title =
        targets.get(d) +
        " · " +
        property.charAt(0).toUpperCase() +
        property.slice(1);
      return "{{ " + field(type, label, [v], { ...opts, label: title }) + " }}";
    };
    const hex = color(value);
    if (hex && /(color|background|fill|stroke|border)$/.test(prop))
      d.value = ref("color", hex);
    else if (Object.hasOwn(choices, prop) && choices[prop].includes(value))
      d.value = ref("select", value, {
        options: choices[prop].map((value) => ({ label: value, value })),
      });
    else if (
      /^(padding|margin|gap|row-gap|column-gap|border-radius|font-size|width|height|max-width|min-height|grid-template-columns)(-|$)/.test(
        prop,
      )
    ) {
      if (
        /^(-?\d+px|0|auto|-?[\d.]+(?:%|rem|em|vh|vw))(\s+(-?\d+px|0|auto|-?[\d.]+(?:%|rem|em|vh|vw)))*$/.test(
          value,
        )
      ) {
        const parts = value.split(/\s+/);
        count = parts.length;
        d.value = parts
          .map((part) => {
            if (part !== "0" && !part.endsWith("px")) return ref("text", part);
            const n = parseInt(part),
              min = Math.min(0, n),
              step = Math.max(1, Math.ceil(Math.abs(n) / 100));
            if ((n - min) % step || n < -100) return ref("number", n) + "px";
            return (
              ref("range", n, {
                min,
                max: min + 100 * step,
                step,
                unit: "px",
              }) + "px"
            );
          })
          .join(" ");
      } else d.value = ref("text", value);
    } else if (
      /^(background|border|box-shadow|.*color)$/.test(prop) &&
      !value.includes("url(")
    )
      d.value = value.replace(/#[a-f\d]{3,8}\b/gi, (c) =>
        color(c) ? ref("color", color(c)) : c,
      );
  });
  return inline ? css.toString().slice(2, -1) : css.toString();
}
