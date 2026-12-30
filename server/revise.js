import { elementEdit } from "./elements.js";
import { addComponent, polite } from "./commands.js";
import { bannerEdit } from "./banner.js";
import { addControls, controlStyles, devices, sides } from "./controls.js";
import { validate } from "../src/validate.js";
import { root, color, mergeStyleTags } from "./styles.js";

// Keep local edits narrow so unsupported requests never overwrite previous work.
function simpleEdit(code, request) {
  const { schema, errors } = validate(code);
  if (errors.length) return null;
  const data = JSON.parse(schema);
  const match = request
    .trim()
    .match(/^(?:replace|change)\s+"([^"]+)"\s+(?:with|to)\s+"([^"]+)"\.?$/i);
  if (match) {
    let found = false;
    function replace(obj, key) {
      if (typeof obj?.[key] === "string" && obj[key].includes(match[1])) {
        obj[key] = obj[key].replaceAll(match[1], () => match[2]);
        found = true;
      }
    }
    for (const scope of [data, ...(data.blocks || [])]) {
      for (const s of scope.settings || []) {
        if (
          !["text", "textarea", "richtext", "inline_richtext"].includes(s.type)
        )
          continue;
        replace(s, "default");
        for (const preset of data.presets || []) {
          if (scope === data) replace(preset.settings, s.id);
          else
            for (const block of preset.blocks || [])
              if (block.type === scope.type) replace(block.settings, s.id);
        }
      }
    }
    return found
      ? code.replace(schema, () => JSON.stringify(data, null, 2))
      : null;
  }
  const style = request.match(/^(gap|border radius|font size) (\d{1,3})$/);
  if (!style || Number(style[2]) > 100) return null;
  const prop = style[1].replace(" ", "-");
  const id = "custom_" + prop.replace("-", "_");
  const unit = "px";
  const setting = {
    id,
    label: style[1],
    type: "range",
    unit,
    min: 0,
    max: 100,
    step: 1,
    default: Number(style[2]),
  };
  data.settings ??= [];
  const index = data.settings.findIndex((s) => s.id === id);
  if (index >= 0) data.settings[index] = setting;
  else data.settings.push(setting);
  for (const preset of data.presets || [])
    (preset.settings ??= {})[id] = setting.default;
  const updated = code.replace(schema, () => JSON.stringify(data, null, 2));
  if (index >= 0) return updated;
  const rule =
    "<style>" +
    root +
    " > :not(style, script, link) { " +
    prop +
    ": {{ section.settings." +
    id +
    " }}" +
    unit +
    " !important; }</style>\n";
  return updated.replace(/{%-?\s*schema/, (m) => rule + m);
}

// Translate common wording to a small vocabulary before applying an edit.
// Reject leftover words rather than accidentally targeting the entire section.
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/([a-z])-([a-z])/g, "$1 $2")
    .replace(/&/g, " and ")
    .replace(
      /\b(top,? bottom,? left,? (?:and )?right|left,? right,? top,? (?:and )?bottom)\b/g,
      " ",
    )
    .replace(/\b(?:mobile|desktop)\s*\/\s*(?:mobile|desktop)\b/g, " ")
    .replace(/\b(?:remove|no) (padding|margin|spacing)\b/g, "$1 0")
    .replace(/\b(?:center|centre) it\b/g, "container center")
    .replace(/\b(?:inner spacing|outer spacing)\b/g, (m) =>
      m.startsWith("inner") ? "padding" : "margin",
    )
    .replace(
      /\b(?:dynamically|customisable|customize|control|different|values?|able|want|need|have|support|feature|should|added|allow|create|update|some|more|around|each|side|sides|size of|devices?)\b/g,
      " ",
    )
    .replace(/colours?/g, "color")
    .replace(/\bcolors\b/g, "color")
    .replace(
      /\b(?:as well|can you|could you|i want|i need|for me|on all sides|all sides|both devices)\b/g,
      " ",
    )
    .replace(
      /\b(?:i|please|also|the|a|an|my|this|section|add|make|set|change|give|me|enable|include|provide|allow|apply|with|of|to|for|on|in|is|and also|dynamic|editable|adjustable|customizable|responsive|separate|individual|independent|settings?|options?|controls?|sliders?|shopify|theme|editor|as|well|both|all|too|should|be|from)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .replace(/\b(?:phone|phones|smartphone|mobiles)\b/g, "mobile")
    .replace(/\b(?:laptop|desktops)\b/g, "desktop")
    .replace(/\b(?:bg|background color)\b/g, "background")
    .replace(/\b(?:font|text) color\b/g, "color")
    .replace(/\b(?:margin|padding)s\b/g, (m) => m.slice(0, -1))
    .replace(/\b(?:max(?:imum)? )?width\b/g, "width")
    .replace(/\balignment\b/g, "align")
    .replace(/\bcentre\b/g, "center")
    .replace(/(\d)\s*(?:px|pixels?)\b/g, "$1")
    .replace(/[:=.!?]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function apply(data, part) {
  const words = part.split(" ");
  const has = (w) => words.includes(w);
  const value = words.find((w) => /^-?\d{1,4}$/.test(w));
  const set = (key, val) => {
    const id = "lf_" + key;
    const setting = data.settings.find((s) => s.id === id);
    if (!setting) return false;
    if (val !== undefined) {
      setting.default = val;
      for (const preset of data.presets || [])
        (preset.settings ??= {})[id] = val;
    }
    return true;
  };
  const props = ["padding", "margin"].filter(has);
  if (words.filter((w) => /^-?\d+$/.test(w)).length > 1) return false;
  if (has("spacing")) props.push("padding", "margin");
  if (props.length) {
    const allowed = [
      ...devices,
      ...sides,
      "spacing",
      "padding",
      "margin",
      "vertical",
      "horizontal",
      "container",
      value,
    ];
    if (words.some((w) => !allowed.includes(w))) return false;
    const targets = devices.filter(has);
    const edges = sides.filter(
      (side) =>
        has(side) ||
        has(["top", "bottom"].includes(side) ? "vertical" : "horizontal"),
    );
    const n = value === undefined ? undefined : Number(value);
    if (n > 1000 || n < -1000 || (n < 0 && props.includes("padding")))
      return false;
    for (const device of targets.length ? targets : devices)
      for (const prop of props)
        for (const side of edges.length ? edges : sides)
          if (!set([device, prop, side].join("_"), n)) return false;
    return true;
  }
  if (/^(?:container )?(?:width|full width)(?: \d{1,4})?$/.test(part))
    return set(
      "width",
      has("full") ? 0 : value === undefined ? undefined : Number(value),
    );
  const appearance = part.match(
    /^(background|color)(?: (#[a-f0-9]+|[a-z]+))?$/,
  );
  if (appearance) {
    const v = appearance[2] && color(appearance[2]);
    return (!appearance[2] || !!v) && set(appearance[1], v);
  }
  if (
    words.every((w) =>
      [
        "text",
        "container",
        "align",
        "center",
        "left",
        "right",
        "content",
      ].includes(w),
    ) &&
    (has("align") || has("center") || has("left") || has("right"))
  ) {
    const alignment = words.filter((w) =>
      ["left", "right", "center"].includes(w),
    );
    return (
      alignment.length <= 1 &&
      set(has("container") ? "align" : "text_align", alignment[0])
    );
  }
  return false;
}

// Split only outside quoted copy. A failed clause leaves the entire original untouched.
export function revise(code, request) {
  if (request.length > 2000) return null;
  // Preserve apostrophes and punctuation in titles and URLs.
  const parts = [];
  let start = 0;
  for (const m of request.matchAll(
    /"[^"]*"|“[^”]*”|'[^']*'|[;\n]+|(?:,?\s+(?:and(?:\s+then)?|then)\s+|,\s*)(?=(?:add|insert|create|place|put|include|append|prepend|make|set|replace|change|edit|remove|delete|move|duplicate|copy|clone|update)\s|(?:(?:an?|new|another|\d+)\s+)*(?:button|cta|heading|sub[ -]?heading|subtitle|image|photo|slider|carousel|slide|paragraph|block|card|banner)s?\b)/gi,
  )) {
    if (/^["'“]/.test(m[0])) continue;
    const part = request.slice(start, m.index).trim();
    if (part) parts.push(part);
    start = m.index + m[0].length;
  }
  const tail = request.slice(start).trim();
  if (tail) parts.push(tail);
  if (!parts.length || parts.length > 12) return null;
  let adding = false;
  for (const part of parts) {
    const implied =
      adding &&
      /^(?:(?:an?|new|another|\d+)\s+)*(?:button|cta|heading|sub[ -]?heading|subtitle|image|photo|slider|carousel|slide|paragraph|block|card|banner)s?\b/i.test(
        part,
      );
    const command = implied ? "Add " + part : part;
    adding =
      /^(?:add|insert|create|place|put|include|append|prepend|make)\s/i.test(
        polite(command),
      );
    const previous = code;
    code = singleEdit(code, command);
    if (!code) return null;
    if (code !== previous) code = mergeStyleTags(code);
  }
  return code;
}
function singleEdit(code, request) {
  const text = request.trim().replace(/[“”]/g, '"');
  if (/^(replace|change)\s+"/i.test(text)) return simpleEdit(code, text);
  const { schema, errors } = validate(code);
  if (errors.length || text.length > 2000) return null;
  const data = JSON.parse(schema);
  const action = polite(text);
  if (
    /^(edit|change|set|update|rename|make|move|place|put|duplicate|copy|clone|remove|delete) /i.test(
      action,
    )
  ) {
    const updated = elementEdit(code, data, schema, action);
    if (updated) return updated;
  }
  const component = addComponent(code, data, schema, text);
  if (component) return component;
  const banner = bannerEdit(code, data, schema, polite(text));
  if (banner) return banner;
  const added = addControls(data);
  const normalized = normalize(text)
    .replace(/(?<!\S)(-?\d+) (desktop|mobile)\b/g, "$2 $1")
    .replace(
      /\b(red|blue|white|black|green|#[a-f0-9]+) (background|color)\b/g,
      "$2 $1",
    )
    .replace(/\b(?:desktop and mobile|mobile and desktop)\b/g, "")
    .replace(/\b(?:top and bottom|bottom and top)\b/g, "vertical")
    .replace(/\b(?:left and right|right and left)\b/g, "horizontal")
    .replace(/\b(?:padding and margin|margin and padding)\b/g, "spacing")
    .replace(
      /\b(container )?width (\d+) (center|left|right)\b/g,
      "width $2 and container $3",
    )
    .replace(/\bbackground and (?:text )?color\b/g, "background and color")
    .replace(/\s+/g, " ")
    .trim();
  if (/^(?:gap|border radius|font size) \d+$/.test(normalized))
    return simpleEdit(code, normalized);
  const parts = normalized.split(/\s*(?:,|;|&|\band\b)\s*/).filter(Boolean);
  if (!parts.length || parts.length > 30) return null;
  let lastProp;
  for (let part of parts) {
    const prop = part.match(/\b(padding|margin|spacing)\b/)?.[1];
    if (prop) lastProp = prop;
    else if (
      lastProp &&
      /^(?:(?:mobile|desktop|top|bottom|left|right|horizontal|vertical) )+-?\d+$/.test(
        part,
      )
    )
      part = lastProp + " " + part;
    else lastProp = undefined;
    if (!apply(data, part)) return null;
  }
  const updated = code.replace(schema, () => JSON.stringify(data, null, 2));
  return added
    ? updated.replace(/{%-?\s*schema/, (m) => controlStyles() + "\n" + m)
    : updated;
}
