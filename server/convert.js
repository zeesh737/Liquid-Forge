import { marked } from "../src/markers.js";
import { demoIcons } from "#assets";
import {
  typographyStyles,
  addControls,
  controlStyles,
  addImageControls,
} from "./controls.js";
import { parseDocument } from "htmlparser2";
import serialize from "dom-serializer";
import { styles } from "./styles.js";
function imageSource(key, urls) {
  const paths = [...new Set(urls)].filter((url) => demoIcons.has(url));
  if (!paths.length) return output(key);
  return (
    "{% case " +
    key +
    " %}" +
    paths
      .map((url) => "{% when '" + url + "' %}" + demoIcons.get(url))
      .join("") +
    "{% else %}" +
    output(key) +
    "{% endcase %}"
  );
}
const voidTags = new Set(
  "area base br col embed hr img input link meta param source track wbr".split(
    " ",
  ),
);
const escape = (v) =>
  v.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 20) || "item";
const children = (n) =>
  n.children.filter((c) => c.type !== "text" || c.data.trim());
const output = (key) => "{{ " + key + " | escape }}";
const condition = (key, body) =>
  "{% if " + key + " != blank %}" + body + "{% endif %}";
const tagLabel = {
  h1: "Heading",
  h2: "Heading",
  h3: "Heading",
  h4: "Heading",
  h5: "Heading",
  h6: "Heading",
  a: "Link text",
  button: "Button label",
  p: "Description",
  summary: "Question",
};

// Only merge siblings whose static attributes, hooks and child structure agree.
function shape(n) {
  if (n.type === "text") return "text";
  if (n.type !== "tag" || ["svg", "template"].includes(n.name))
    return serialize(n);
  const attrs = Object.entries(n.attribs).filter(
    ([k]) =>
      !["href", "title", "placeholder", "aria-label"].includes(k) &&
      !(n.name === "img" && ["alt", "src", "srcset"].includes(k)),
  );
  return [n.name, attrs, children(n).map(shape)];
}
function scope(settings, values, owner) {
  const counts = new Map();
  return (type, label, items = [], options = {}) => {
    const base = slug(label),
      num = (counts.get(base) || 0) + 1;
    counts.set(base, num);
    const id = base + (num === 1 ? "" : "_" + num);
    const setting = {
      type,
      id,
      label:
        label[0].toUpperCase() + label.slice(1) + (num === 1 ? "" : " " + num),
      ...options,
    };
    const defaults = items.map((v) => v ?? "");
    if (
      !["url", "image_picker"].includes(type) &&
      defaults.length &&
      defaults[0] !== ""
    )
      setting.default = defaults[0];
    settings.push(setting);
    values.forEach((preset, i) => {
      const v = defaults[i] ?? defaults[0];
      if (v !== undefined && v !== "") preset[id] = v;
    });
    return owner + ".settings." + id;
  };
}
function javascript(source) {
  // A common DOM-ready wrapper would never fire during a theme editor reload.
  const ready = source
    .trim()
    .match(
      /^document\.addEventListener\(\s*['"]DOMContentLoaded['"]\s*,\s*(?:function\s*\(\s*\)|\(\s*\)\s*=>)\s*\{([\s\S]*)\}\s*\);?$/,
    );
  if (ready && !ready[1].includes("DOMContentLoaded")) source = ready[1];

  return `<script>
(() => {
  const id = 'shopify-section-{{ section.id }}';
  function initialize(root) {
    if (!root) return;
    ${source}
  }
  const start = () => initialize(document.getElementById(id));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
  document.addEventListener('shopify:section:load', event => {
    if (event.target.id === id) initialize(event.target);
  });
})();
</script>`;
}
export function convert({ html, css = "", js = "", name = "" }) {
  const doc = parseDocument(html, {
    lowerCaseAttributeNames: false,
    recognizeSelfClosing: true,
  });
  const title = (name.trim() || "Custom section").slice(0, 25);
  const preset = { name: title, settings: {}, blocks: [] };
  const schema = { name: title, settings: [], blocks: [], presets: [preset] };
  const sectionField = scope(schema.settings, [preset.settings], "section");
  const typography = new Map([
    [sectionField, { scope: schema, roles: new Set() }],
  ]);
  const signatures = new WeakMap();
  function signature(n) {
    if (
      !n ||
      n.type !== "tag" ||
      ![
        "article",
        "li",
        "div",
        "section",
        "details",
        "figure",
        "blockquote",
        "a",
        "button",
        "tr",
        "img",
        "p",
      ].includes(n.name)
    )
      return null;
    if (!signatures.has(n)) signatures.set(n, JSON.stringify(shape(n)));
    return signatures.get(n);
  }
  function kind(n) {
    if (
      n.name === "button" ||
      (n.name === "a" &&
        (/(?:^|[ _-])(?:btn|button|cta)(?:$|[ _-])/i.test(
          n.attribs.class || "",
        ) ||
          n.attribs.role === "button"))
    )
      return "button";
    if (/^h[1-6]$/.test(n.name) || n.attribs?.role === "heading")
      return "heading";
    if (n.name === "p") return "description";
    if (n.name === "a") return "link";
    if (n.name === "img") return "image";
    if (
      n.name === "article" ||
      /(^|[ _-])card($|[ _-])/i.test(n.attribs?.class || "")
    )
      return "card";
    return null;
  }
  function content(parents, field) {
    const lists = parents.map(children);
    const nodes = lists[0];
    let body = "",
      i = 0,
      skipUntil = 0;
    for (const child of parents[0].children) {
      if (child.type === "text" && !child.data.trim()) {
        body += child.data;
        continue;
      }
      const index = i++;
      if (index < skipUntil) continue;
      const key = field === sectionField && signature(child);
      let end = index + 1;
      while (key && end < nodes.length && signature(nodes[end]) === key) end++;
      if (end === index + 1) {
        const rendered = render(
          lists.map((list) => list[index]),
          field,
        );
        const target = field === sectionField && kind(child);
        body += target ? marked(target, null, rendered) : rendered;
        continue;
      }
      const group = nodes.slice(index, end);
      skipUntil = end;
      const type =
        slug(child.attribs.class?.split(" ")[0] || child.name) +
        "_" +
        (schema.blocks.length + 1);
      const block = {
        type,
        name: type.replaceAll("_", " ").slice(0, 25),
        settings: [],
      };
      schema.blocks.push(block);
      const presets = group.map(() => ({ type, settings: {} }));
      preset.blocks.push(...presets);
      const blockField = scope(
        block.settings,
        presets.map((b) => b.settings),
        "block",
      );
      typography.set(blockField, { scope: block, roles: new Set() });
      body += marked(
        kind(child) || "block",
        type,
        "{% for block in section.blocks %}{% if block.type == '" +
          type +
          "' %}\n" +
          render(group, blockField, true) +
          "\n{% endif %}{% endfor %}",
      );
    }
    return body;
  }
  function render(nodes, field, block = false) {
    const n = nodes[0],
      tag = n.name;
    if (n.type === "text") {
      const id = field(
        "text",
        Object.hasOwn(tagLabel, n.parent.name)
          ? tagLabel[n.parent.name]
          : "Text",
        nodes.map((x) => x.data.trim()),
      );
      return n.data.replace(/\S[\s\S]*\S|\S/, () => condition(id, output(id)));
    }
    if (n.type === "style")
      return (
        "<style>" +
        styles(n.children.map((c) => c.data).join(""), sectionField) +
        "</style>"
      );
    if (
      n.type === "script" &&
      !n.attribs.src &&
      (!n.attribs.type || n.attribs.type === "text/javascript")
    )
      return javascript(n.children.map((c) => c.data).join(""));
    if (n.type !== "tag" || ["svg", "template"].includes(tag))
      return serialize(n);
    const vals = (k) => nodes.map((x) => x.attribs[k] || "");
    let attrs = block ? " {{ block.shopify_attributes }}" : "",
      link;
    const keys = new Set(nodes.flatMap((x) => Object.keys(x.attribs)));
    for (const k of keys) {
      const v = n.attribs[k] || "";
      if (tag === "img" && ["src", "alt", "srcset"].includes(k)) continue;
      if (k === "data-lf-nav" && field === sectionField) {
        const id = field("select", "Carousel navigation", [v], {
          options: [
            { value: "arrows", label: "Arrows" },
            { value: "pages", label: "Page number + arrows" },
            { value: "dots", label: "Dots" },
          ],
        });
        attrs += ' data-lf-nav="' + output(id) + '"';
      } else if (k === "href" || ["title", "placeholder", "aria-label"].includes(k)) {
        const id = field(
          k === "href" ? "url" : "text",
          k === "href" ? "Link" : k,
          vals(k),
        );
        if (k === "href") link = id;
        attrs += condition(id, " " + k + '="' + output(id) + '"');
      } else
        attrs +=
          " " +
          k +
          '="' +
          escape(
            k === "style"
              ? styles(v, field, n.attribs.id || n.attribs.class || tag)
              : v,
          ) +
          '"';
    }
    if (tag === "img") {
      const image = field("image_picker", "Image");
      const imageKey = image.split(".").at(-1);
      attrs +=
        ' data-section-image="' +
        (field === sectionField ? "" : "{{ block.id }}-") +
        imageKey +
        '"';
      const alt = field("text", "Image alt", vals("alt"));
      const src = field("text", "Original image URL", vals("src"));
      const fallback =
        "<img" +
        attrs +
        ' src="' +
        imageSource(src, vals("src")) +
        '" alt="' +
        output(alt) +
        '">';
      const responsive =
        "{{ " +
        image +
        " | image_url: width: 2400 | image_tag: widths: '320, 640, 960, 1440, 1920, 2400', alt: " +
        alt +
        " }}";
      const kept = attrs.replace(/ (width|height|sizes)="[^"]*"/g, "");
      return (
        "{% if " +
        image +
        " != blank %}{% capture responsive_image %}" +
        responsive +
        "{% endcapture %}{% capture image_open %}<img" +
        kept +
        "{% endcapture %}{{ responsive_image | replace_first: '<img', image_open }}{% elsif " +
        src +
        " != blank %}" +
        fallback +
        "{% else %}{{ 'image' | placeholder_svg_tag }}{% endif %}"
      );
    }
    const role =
      tag === "a"
        ? "link"
        : /^h[1-6]$/.test(tag) || n.attribs.role === "heading"
          ? "heading"
          : tag === "p" ||
              (["div", "span"].includes(tag) &&
                /(^|[ _-])(description|desc)([ _-]|$)/i.test(
                  n.attribs.class || "",
                ))
            ? "description"
            : null;
    if (role) {
      typography.get(field).roles.add(role);
      attrs +=
        ' data-section-type="' +
        (field === sectionField ? "" : "{{ block.id }}-") +
        role +
        '"';
    }
    if (kind(n) === "button") {
      const bg = field("color", "Button background");
      const fg = field("color", "Button text color");
      const paint =
        condition(bg, "background-color: {{ " + bg + " }} !important;") +
        condition(fg, "color: {{ " + fg + " }} !important;");
      attrs = attrs.includes(' style="')
        ? attrs.replace(
            / style="([^"]*)"/,
            (_, v) => ' style="' + v + ";" + paint + '"',
          )
        : attrs + ' style="' + paint + '"';
    }
    const open = "<" + tag + attrs + ">";
    if (voidTags.has(tag)) return open;
    const inner = content(nodes, field);
    let element = open + inner + "</" + tag + ">";
    if (children(n).length === 1 && children(n)[0].type === "text") {
      const id = inner.match(/{% if ([\w.]+) != blank %}/)?.[1];
      if (id)
        element = condition(
          id,
          open +
            inner.replace(/{% if [\w.]+ != blank %}|{% endif %}/g, "") +
            "</" +
            tag +
            ">",
        );
    }
    return link ? condition(link, element) : element;
  }
  const body =
    '<!-- liquidforge-base:start -->\n' +
    content([doc], sectionField) +
    '\n<!-- liquidforge-base:end -->';
  const style = css.trim()
    ? "<style>\n" + styles(css, sectionField) + "\n</style>"
    : "";
  if (!schema.blocks.length) {
    delete schema.blocks;
    delete preset.blocks;
  }
  const imageStyles = addImageControls(schema);
  const typeStyles = Array.from(typography.values(), ({ scope, roles }) =>
    typographyStyles(scope, roles),
  )
    .filter(Boolean)
    .join("\n");
  addControls(schema);
  const single =
    children(doc).filter(
      (n) => n.type === "tag" && !["link", "template"].includes(n.name),
    ).length === 1;
  return [
    body,
    style,
    controlStyles(single),
    imageStyles,
    typeStyles ? "<style>\n" + typeStyles + "\n</style>" : "",
    js.trim() ? javascript(js) : "",
    "{% schema %}\n" + JSON.stringify(schema, null, 2) + "\n{% endschema %}",
  ]
    .filter(Boolean)
    .join("\n\n");
}
