import { color } from "./styles.js";
import { valueError } from "../src/values.js";
import { validate } from "../src/validate.js";

const ordinal = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
];
const aliases = {
  carousel: "slider",
  slideshow: "slider",
  subtitle: "subheading",
  title: "heading",
  headline: "heading",
  paragraph: "description",
  picture: "image",
  photo: "image",
  cta: "button",
};

// Locate the generated Liquid as a unit, including empty guards and slider scripts.
export function regions(body) {
  const items = [],
    stack = [];
  for (const m of body.matchAll(/{% # (?:forge (\w+) (\w+)|endforge) %}/g)) {
    if (m[1]) {
      const item = { kind: m[1], type: m[2], start: m.index };
      stack.push(item);
      items.push(item);
    } else {
      const item = stack.pop();
      if (!item) return [];
      item.end = m.index + m[0].length;
      item.markup = body.slice(item.start, item.end);
    }
  }
  return stack.length ? [] : items;
}

function resolve(words, items, data) {
  const spec = words
    .toLowerCase()
    .trim()
    .replace(/^(?:the|my) /, "")
    .replace(/['’]s$/, "");
  const parts = spec.replace(/sub[ -]heading/g, "subheading").split(/\s+/);
  let index = 0;
  const position = parts.find(
    (w) =>
      ordinal.includes(w) || w === "last" || /^#?\d+(?:st|nd|rd|th)?$/.test(w),
  );
  if (position) {
    index =
      position === "last"
        ? -1
        : ordinal.includes(position)
          ? ordinal.indexOf(position)
          : parseInt(position.replace("#", "")) - 1;
    if (index < 0 && position !== "last") return;
    parts.splice(parts.indexOf(position), 1);
  }
  const kind = parts.includes("slide")
    ? "slide"
    : parts.length === 1
      ? aliases[parts[0]] || parts[0]
      : null;
  if (!kind) return;
  const blocks = data.presets?.[0]?.blocks || [];
  const sliderType = data.blocks?.find((block) => block.type === "lf_section_slider_slide")?.type;
  const sliderGroup = sliderType ? blocks.filter((block) => block.type === sliderType) : [];
  const found = [];
  for (const item of items) {
    const group = blocks.filter((b) => b.type === item.type);
    if (item.type === "source") {
      if (item.kind === kind) found.push({ ...item, group });
    } else if (item.kind === "slider" && sliderType) {
      if (kind === "slider") found.push({ ...item, group: sliderGroup, isSliderSection: true });
      else if (kind === "slide")
        for (const instance of sliderGroup)
          found.push({ ...item, kind: "slide", type: sliderType, group: sliderGroup, instance, isSliderSlide: true });
    } else if (kind === "slider" && item.kind === "slider") {
      found.push({ ...item, group });
    } else if (
      kind === "block" ||
      (item.kind === "slider" ? kind === "slide" : item.kind === kind)
    ) {
      for (const instance of group) found.push({ ...item, group, instance });
    }
  }
  return found.at(index);
}
function refs(markup) {
  return [
    ...new Set(
      Array.from(markup.matchAll(/section\.settings\.(\w+)/g), (m) => m[1]),
    ),
  ];
}
function change(item, property, value, data, preset) {
  const native = item.type === "source";
  const def = native ? data : data.blocks.find((b) => b.type === item.type);
  const target = native ? preset : item.instance;
  if (!target || !def) return false;
  const settings = def.settings || [];
  const ids = native ? refs(item.markup) : settings.map((s) => s.id);
  const text = value.replace(/^"([\s\S]*)"$/, "$1");
  if (!text || text.includes("{%")) return false;
  const settingAliases = {
    heading: "head",
    description: "desc",
    link_text: "label",
    link: "url",
    background: "bg",
    image: "img",
    original_image_url: "src",
    image_alt: "alt",
  };
  const find = (key) =>
    ids.find(
      (id) =>
        id &&
        (id === key ||
          id.endsWith("_" + key) ||
          id.endsWith("_" + (settingAliases[key] || key)) ||
          new RegExp("^" + key + "(?:_\\d+)?$").test(id)),
    );
  let key,
    next = text;
  if (/colou?r$|^background$/.test(property)) {
    const background =
      property.startsWith("background") ||
      (property === "color" && item.kind === "button");
    key = background
      ? find("button_background") || find("background")
      : find("button_text_color") || find("color");
    next = color(text.toLowerCase());
    if (!next) return false;
    if (
      !key &&
      !background &&
      ["heading", "description", "link"].includes(item.kind)
    ) {
      const role = item.kind;
      if (native) {
        // A section may have multiple headings with shared typography. Give this one its own color.
        const attr = "data-element-color";
        let id = item.markup.match(
          /data-element-color="(element_color_\d+)"/,
        )?.[1];
        if (!id) {
          let n = 1;
          while (settings.some((s) => s.id === "element_color_" + n)) n++;
          id = "element_color_" + n;
          settings.push({
            id,
            type: "color",
            label:
              role.charAt(0).toUpperCase() +
              role.slice(1) +
              " color override " +
              n,
          });
          item.replacement =
            item.markup.replace(
              /<(h[1-6]|a|p|span|div)\b/i,
              (tag) => tag + " " + attr + '="' + id + '"',
            ) + "";
          item.replacement = item.replacement.replace(
            /{% # endforge %}$/,
            () =>
              "<style>#shopify-section-{{ section.id }} [" +
              attr +
              '="' +
              id +
              '"]{color:{{ section.settings.' +
              id +
              " }} !important}</style>{% # endforge %}",
          );
        }
        key = id;
      } else {
        const colors = ["desktop", "mobile"].map(
          (device) => "type_" + role + "_" + device + "_color",
        );
        if (!colors.every((id) => ids.includes(id))) return false;
        for (const id of colors) (target.settings ??= {})[id] = next;
        return true;
      }
    }
  } else if (["url", "link", "href", "src", "source"].includes(property)) {
    key = find(item.kind === "image" ? "original_image_url" : "link");
  } else if (property === "alt text") key = find("image_alt");
  else if (property === "description") key = find("description");
  else if (property === "font size") {
    key = find("type_heading_desktop_size");
    if (!/^\d+(?:px)?$/i.test(text)) return false;
    next = parseInt(text);
  } else {
    key = ["button", "link"].includes(item.kind)
      ? find("button_label") || find("link_text")
      : find("heading") || find("description") || find("text");
  }
  const setting = settings.find((s) => s.id === key && key);
  if (!setting || valueError(setting, next)) return false;
  (target.settings ??= {})[key] = next;
  if (native && setting.type !== "url") setting.default = next;
  if (item.kind === "image" && key.startsWith("original_image_url"))
    delete target.settings[key.replace("original_image_url", "image")];
  return true;
}
function duplicateSource(item, data, preset) {
  const ids = new Set(data.settings.map((s) => s.id));
  const map = new Map();
  for (const id of refs(item.markup)) {
    const setting = data.settings.find((s) => s.id === id);
    if (!setting) continue;
    let i = 2;
    while (ids.has(id + "_" + i)) i++;
    const copy = id + "_" + i;
    ids.add(copy);
    map.set(id, copy);
    data.settings.push({
      ...setting,
      id: copy,
      label: setting.label + " (copy " + i + ")",
    });
    if (Object.hasOwn(preset.settings || {}, id))
      preset.settings[copy] = preset.settings[id];
  }
  return item.markup
    .replace(/section\.settings\.(\w+)/g, (match, id) =>
      map.has(id) ? "section.settings." + map.get(id) : match,
    )
    .replace(/data-element-color="(element_color_\d+)"/g, (m, id) =>
      map.has(id) ? 'data-element-color="' + map.get(id) + '"' : m,
    )
    .replace(/\sid="[^"]*"/g, "");
}
function reorderPreset(body, blocks) {
  const order = regions(body).map((item) => item.type);
  blocks.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
}
export function elementEdit(code, data, schema, text) {
  const cut = code.search(/{%-?\s*schema\s*-?%}/);
  let body = code.slice(0, cut);
  const items = regions(body);
  const preset = data.presets?.[0];
  if (!preset) return null;
  const blocks = preset.blocks || [];
  const resolveTarget = (words) => resolve(words, items, data);
  const edit =
    text.match(
      /^(?:edit|change|set|update|rename|make) (.+?) (?:to|as|is|into) (.+)$/i,
    ) ||
    text.match(
      /^(?:edit|change|set|update|rename|make) (.+?) ("[^"]+"|[^ ]+)$/i,
    );
  const move = text.match(
    /^(?:move|put|place) (.+?) (above|before|after|below|under|to the top|to the bottom)(?: (.+))?$/i,
  );
  const action = text.match(/^(remove|delete|duplicate|copy|clone) (.+)$/i);
  if (edit) {
    const fields = edit[1]
      .toLowerCase()
      .replace(/colour/g, "color")
      .match(
        /^(.+?) (background color|text color|font color|background|color|text|label|title|heading|description|font size|link|url|href|src|source|alt text)$/,
      );
    const item =
      resolveTarget(fields?.[1] || edit[1]) || resolveTarget(edit[1]);
    if (
      !item ||
      !change(
        item,
        fields && resolveTarget(fields[1]) ? fields[2] : "text",
        edit[2],
        data,
        preset,
      )
    )
      return null;
    if (item.replacement)
      body =
        body.slice(0, item.start) + item.replacement + body.slice(item.end);
  } else if (move) {
    const item = resolveTarget(move[1]);
    const dest = move[3] ? resolveTarget(move[3]) : null;
    const before = /^(above|before|to the top)$/i.test(move[2]);
    if (!item || (!dest && !/^to the /i.test(move[2]))) return null;
    if (!dest && item.instance && item.group.length > 1) {
      const other = before ? item.group[0] : item.group.at(-1);
      if (item.instance === other) return code;
      blocks.splice(blocks.indexOf(item.instance), 1);
      blocks.splice(blocks.indexOf(other) + (before ? 0 : 1), 0, item.instance);
    } else if (item.instance && dest?.instance && item.type === dest.type) {
      if (item.instance === dest.instance) return null;
      blocks.splice(blocks.indexOf(item.instance), 1);
      blocks.splice(
        blocks.indexOf(dest.instance) + (before ? 0 : 1),
        0,
        item.instance,
      );
    } else {
      const at = dest
        ? before
          ? dest.start
          : dest.end
        : before
          ? 0
          : body.length;
      if (dest && item.start < dest.end && dest.start < item.end) return null;
      if (item.instance && item.group.length > 1) {
        // Split out only the selected instance. Its siblings keep their original loop.
        if (!["button", "link", "heading", "description"].includes(item.kind))
          return null;
        const def = data.blocks.find((b) => b.type === item.type);
        if (!def) return null;
        let n = 1;
        while (
          data.blocks.some((b) => b.type === "moved_" + item.kind + "_" + n)
        )
          n++;
        const type = "moved_" + item.kind + "_" + n;
        data.blocks.push({
          ...structuredClone(def),
          type,
          name: "Moved " + item.kind + " " + n,
        });
        item.instance.type = type;
        const isolated = item.markup.replaceAll(item.type, type);
        body = body.slice(0, at) + isolated + body.slice(at);
      } else {
        const rest = body.slice(0, item.start) + body.slice(item.end);
        const offset = at >= item.end ? at - item.markup.length : at;
        body = rest.slice(0, offset) + item.markup + rest.slice(offset);
      }
      reorderPreset(body, blocks);
    }
  } else if (action) {
    const item = resolveTarget(action[2]);
    if (!item) return null;
    const remove = /^(remove|delete)$/i.test(action[1]);
    const def = data.blocks?.find((b) => b.type === item.type);
    if (remove) {
      if (item.instance) blocks.splice(blocks.indexOf(item.instance), 1);
      if (item.isSliderSlide) {
        // Slider slides are section blocks. Removing the final slide leaves an
        // empty slider section that can be repopulated from the settings tree.
      } else if (!item.instance || item.group.length === 1) {
        body = body.slice(0, item.start) + body.slice(item.end);
        if (item.isSliderSection) {
          data.blocks = (data.blocks || []).filter((block) => block.type !== "lf_section_slider_slide");
          preset.blocks = blocks.filter((block) => block.type !== "lf_section_slider_slide");
          const unused = (data.settings || []).filter((setting) =>
            /^lf_slider_(?:desktop|mobile)_/.test(setting.id || "") ||
            ["Image slider", "Desktop slider image sizing", "Mobile slider image sizing"].includes(setting.content),
          );
          data.settings = data.settings.filter((setting) => !unused.includes(setting));
          for (const setting of unused) if (setting.id) delete preset.settings?.[setting.id];
        } else if (def) {
          preset.blocks = blocks.filter((b) => b.type !== item.type);
          data.blocks = data.blocks.filter((b) => b !== def);
        } else {
          const unused = refs(item.markup).filter(
            (id) =>
              !new RegExp("section\\.settings\\." + id + "\\b").test(body),
          );
          data.settings = data.settings.filter((s) => !unused.includes(s.id));
          for (const key of unused)
            if (preset.settings) delete preset.settings[key];
        }
      }
    } else if (item.instance) {
      if (
        blocks.length >= Math.min(50, data.max_blocks ?? 50) ||
        item.group.length >= (def?.limit ?? 50)
      )
        return null;
      const copy = structuredClone(item.instance);
      delete copy.id;
      blocks.splice(blocks.indexOf(item.instance) + 1, 0, copy);
    } else {
      let copy;
      if (item.kind === "slider") {
        if (
          !def ||
          blocks.length + item.group.length >
            Math.min(50, data.max_blocks ?? 50)
        )
          return null;
        let i = 2;
        while (data.blocks.some((b) => b.type === "lf_carousel_" + i)) i++;
        const type = "lf_carousel_" + i;
        data.blocks.push({
          ...structuredClone(def),
          type,
          name: "Slide copy " + i,
        });
        for (const b of item.group)
          blocks.push({ type, settings: structuredClone(b.settings || {}) });
        copy = item.markup.replaceAll(item.type, type);
      } else copy = duplicateSource(item, data, preset);
      body = body.slice(0, item.end) + copy + body.slice(item.end);
      reorderPreset(body, blocks);
    }
  } else return null;
  if (body.length > 850000) return null;
  const result =
    body + code.slice(cut).replace(schema, () => JSON.stringify(data, null, 2));
  return result.length > 950000 || validate(result).errors.length
    ? null
    : result;
}
