import { root } from "./styles.js";
export const devices = ["desktop", "mobile"];
export const sides = ["top", "right", "bottom", "left"];
const options = ["original", "left", "center", "right"].map((value) => ({
  value,
  label:
    value === "original"
      ? "Use source style"
      : value[0].toUpperCase() + value.slice(1),
}));
const layout = [
  { type: "header", content: "Section appearance" },
  { type: "color", id: "lf_background", label: "Background color" },
  { type: "color", id: "lf_color", label: "Text color" },
  {
    type: "number",
    id: "lf_width",
    label: "Container max width (px)",
    info: "Leave blank for source width. Use 0 for full width.",
  },
  {
    type: "select",
    id: "lf_align",
    label: "Container alignment",
    options,
    default: "original",
  },
  {
    type: "select",
    id: "lf_text_align",
    label: "Text alignment",
    options,
    default: "original",
  },
];
for (const device of devices) {
  layout.push({
    type: "header",
    content:
      device === "desktop"
        ? "Desktop spacing (750px and up)"
        : "Mobile spacing (below 750px)",
  });
  for (const prop of ["padding", "margin"])
    for (const side of sides) {
      layout.push({
        type: "number",
        id: "lf_" + [device, prop, side].join("_"),
        label: prop[0].toUpperCase() + prop.slice(1) + " " + side + " (px)",
        ...(side === "top"
          ? { info: "Blank keeps the source style. Enter 0 to remove spacing." }
          : {}),
      });
    }
}
export function addControls(data) {
  data.settings ??= [];
  if (data.settings.some((s) => s.id === "lf_desktop_padding_top"))
    return false;
  data.settings.push(...structuredClone(layout));
  return true;
}
function declaration(id, prop, unit = "") {
  const ref = "section.settings.lf_" + id;
  const value = prop.startsWith("padding")
    ? "max(0px, {{ " + ref + " }}px)"
    : "{{ " + ref + " }}" + unit;
  return (
    "  {% if " +
    ref +
    " != blank %}" +
    prop +
    ": " +
    value +
    " !important;{% endif %}"
  );
}
export function controlStyles(single = true) {
  const selector = single
    ? root + " > :not(style, script, link, template)"
    : root;
  const rules = [
    declaration("background", "background-color"),
    declaration("color", "color"),
    `  {% if section.settings.lf_width != blank %}
    box-sizing: border-box;
    width: 100% !important;
    max-width: {% if section.settings.lf_width == 0 %}none{% else %}{{ section.settings.lf_width }}px{% endif %} !important;
  {% endif %}
  {% case section.settings.lf_align %}
    {% when 'center' %}margin-left: auto !important; margin-right: auto !important;
    {% when 'left' %}margin-left: 0 !important; margin-right: auto !important;
    {% when 'right' %}margin-left: auto !important; margin-right: 0 !important;
  {% endcase %}
  {% if section.settings.lf_text_align != 'original' and section.settings.lf_text_align != blank %}
    text-align: {{ section.settings.lf_text_align }} !important;
  {% endif %}`,
  ];
  const css = [selector + " {\n" + rules.join("\n") + "\n}"];
  for (const device of devices) {
    const lines = [];
    for (const prop of ["padding", "margin"])
      for (const side of sides)
        lines.push(
          declaration([device, prop, side].join("_"), prop + "-" + side, "px"),
        );
    const query =
      device === "desktop" ? "min-width: 750px" : "max-width: 749.98px";
    css.push(
      "@media (" +
        query +
        ") {\n" +
        selector +
        " {\n" +
        lines.join("\n") +
        "\n}\n}",
    );
  }
  return "<style>\n" + css.join("\n") + "\n</style>";
}

// Keep each image's controls next to its picker, scoped to its section or block.
export function addImageControls(schema) {
  const css = [];
  for (const scope of [schema, ...(schema.blocks || [])]) {
    const block = scope !== schema;
    const rules = [];
    scope.settings = scope.settings.flatMap((setting) => {
      if (setting.type !== "image_picker") return [setting];
      const fields = [setting];
      const key = setting.id;
      const target = block ? "{{ block.id }}-" + key : key;
      for (const device of devices) {
        const prefix = key + "_" + device + "_";
        const ref = (block ? "block" : "section") + ".settings." + prefix;
        const label = device === "mobile" ? "Mobile" : "Desktop";
        fields.push(
          { type: "header", content: setting.label + " · " + label },
          { type: "number", id: prefix + "width", label: "Width (px)" },
          {
            type: "number",
            id: prefix + "height",
            label: "Height (px)",
            info: "Set one dimension to preserve proportions. Set both to crop to fit.",
          },
          {
            type: "select",
            id: prefix + "align",
            label: "Image alignment",
            options,
            default: "original",
          },
          {
            type: "number",
            id: prefix + "radius",
            label: "Border radius (px)",
          },
        );
        const query =
          device === "mobile" ? "max-width: 749.98px" : "min-width: 750px";
        rules.push(`@media (${query}) {
  ${root} img[data-section-image="${target}"] {
    {% if ${ref}width != blank or ${ref}height != blank %}
      width: {% if ${ref}width != blank %}{{ ${ref}width }}px{% else %}auto{% endif %} !important;
      height: {% if ${ref}height != blank %}{{ ${ref}height }}px{% else %}auto{% endif %} !important;
      max-width: 100% !important;
      object-fit: cover !important;
    {% endif %}
    {% if ${ref}radius != blank %}border-radius: {{ ${ref}radius }}px !important;{% endif %}
    {% case ${ref}align %}
      {% when 'left' %}display: block !important; margin-left: 0 !important; margin-right: auto !important;
      {% when 'center' %}display: block !important; margin-left: auto !important; margin-right: auto !important;
      {% when 'right' %}display: block !important; margin-left: auto !important; margin-right: 0 !important;
    {% endcase %}
  }
}`);
      }
      return fields;
    });
    if (rules.length) {
      const body = rules.join("\n");
      css.push(
        block
          ? `{% for block in section.blocks %}{% if block.type == '${scope.type}' %}\n${body}\n{% endif %}{% endfor %}`
          : body,
      );
    }
  }
  return css.length ? "<style>\n" + css.join("\n") + "\n</style>" : "";
}

const weights = [
  { value: "original", label: "Use source style" },
  ...[
    "Thin",
    "Extra light",
    "Light",
    "Regular",
    "Medium",
    "Semi bold",
    "Bold",
    "Extra bold",
    "Black",
  ].map((label, i) => {
    const value = String((i + 1) * 100);
    return { value, label: value + " · " + label };
  }),
];

// A block's instance ID keeps typography overrides local to one card.
export function typographyStyles(scope, roles) {
  if (!roles.size) return "";
  const block = Boolean(scope.type);
  const rules = [];
  for (const role of roles) {
    const name = role[0].toUpperCase() + role.slice(1);
    const target = block ? "{{ block.id }}-" + role : role;
    for (const device of devices) {
      const prefix = "type_" + role + "_" + device + "_";
      const ref = (block ? "block" : "section") + ".settings." + prefix;
      scope.settings.push(
        {
          type: "header",
          content:
            name +
            " typography · " +
            (device === "mobile" ? "Mobile" : "Desktop"),
        },
        { type: "number", id: prefix + "size", label: "Font size (px)" },
        {
          type: "select",
          id: prefix + "weight",
          label: "Font weight",
          options: weights,
          default: "original",
        },
        { type: "color", id: prefix + "color", label: "Text color" },
        {
          type: "number",
          id: prefix + "line_height",
          label: "Line height (px)",
        },
        {
          type: "select",
          id: prefix + "align",
          label: "Alignment",
          options,
          default: "original",
        },
      );
      const query =
        device === "mobile" ? "max-width: 749.98px" : "min-width: 750px";
      rules.push(`@media (${query}) {
  ${root} [data-section-type="${target}"] {
    {% if ${ref}size != blank %}font-size: {{ ${ref}size }}px !important;{% endif %}
    {% if ${ref}weight != blank and ${ref}weight != 'original' %}font-weight: {{ ${ref}weight }} !important;{% endif %}
    {% if ${ref}color != blank %}color: {{ ${ref}color }} !important;{% endif %}
    {% if ${ref}line_height != blank %}line-height: {{ ${ref}line_height }}px !important;{% endif %}
    {% if ${ref}align != blank and ${ref}align != 'original' %}
      ${role === "link" ? "display: block !important; width: 100% !important; box-sizing: border-box;" : ""}
      text-align: {{ ${ref}align }} !important;
    {% endif %}
  }
}`);
    }
  }
  const body = rules.join("\n");
  return block
    ? `{% for block in section.blocks %}{% if block.type == '${scope.type}' %}\n${body}\n{% endif %}{% endfor %}`
    : body;
}
