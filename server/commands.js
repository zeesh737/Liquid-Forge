import { regions } from "./elements.js";
import { component } from "./components.js";
import { valueError } from "../src/values.js";
import { addSectionSlider } from "./sectionSlider.js";
import { addStandaloneComponent } from "./standalone.js";

const counts = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];
const quantity = (s) =>
  s ? (/^\d+$/.test(s) ? Number(s) : counts.indexOf(s.toLowerCase())) : 1;
const kinds = {
  subtitle: "subheading",
  title: "heading",
  headline: "heading",
  photo: "image",
  picture: "image",
  cta: "button",
  carousel: "slider",
  slideshow: "slider",
  paragraph: "description",
};
const location =
  /\b(?:at\s+)?(?:the\s+)?(above|below|before|after|top|bottom|underneath|under|end|start)(?:\s+of)?(?:\s+(?:the|this|my))?(?:\s+section)?$/i;
const number = "(\\d+|" + counts.join("|") + ")";
const pattern = new RegExp(
  "^(?:add|insert|create|place|put|include|append|prepend|make|give me)\\s+(?:(?:a|an|another|new|extra|more|the|additional)\\s+)*(?:" +
    number +
    "\\s+(?:(?:more|new|extra|additional)\\s+)?)?(?:image\\s+(?=slider|carousel|slideshow))?(?:call[- ]to[- ]action\\s+)?(sub[ -]?heading|subtitle|heading|headline|title|button|cta|image|photo|picture|slider|carousel|slideshow|slide|card|description|paragraph|block)s?(?:\\s+blocks?)?(?:\\s+(.*))?$",
  "i",
);

export function polite(text) {
  return text
    .replace(
      /^(?:please\s+)?(?:(?:can|could|would) (?:you|we) |i (?:want|need) (?:you to |to )?)?(?:please\s+)?/i,
      "",
    )
    .replace(/(?:\s+please)?[.!?]?$/i, "")
    .trim();
}
function parse(code, request) {
  let text = polite(request)
    .replace(/^(an?|another|new|more|\d+)\s/i, "add $1 ")
    .replace(
      /^(add|insert|create|place|put) (?:a )?("[^"]+"|shop now|buy now|learn more|contact us) button\b/i,
      (_, verb, label) =>
        verb +
        " a button labeled " +
        (label.startsWith('"') ? label : '"' + label + '"'),
    )
    .replace(
      /^(.*?\b(?:button|image|sub[ -]?heading|subtitle|heading|title|slider|block|card)) ((?:above|below|after|before|under) (?:the |this )?section) (with |saying |called |titled |from |linking to |labeled |")(.+)$/i,
      "$1 $3$4 $2",
    )
    .replace(
      /^(add|insert|create) (?:an? )?([\d]+)[ -]slide (?:image )?(?:carousel|slider)$/i,
      "$1 a slider with $2 slides",
    )
    .replace(
      /^(add|insert|create|make)\s+(?:a|an|new|separate|standalone)\s+section\s+(?:with|containing|featuring)\s+(?:a|an)\s+(heading|sub[ -]?heading|subtitle|title|headline|button|cta|image|photo|picture|description|paragraph)\b/i,
      "$1 a $2 section",
    );
  let targetedExisting = false;
  text = text.replace(
    /\s+(?:in|inside|within|to|for|on)\s+(?:(?:the|this|my|current|existing)\s+)?(?:(?:first|second|third|fourth|fifth|last|\d+(?:st|nd|rd|th)?)\s+)?(section|card|block|slide|slider|carousel|slideshow)\b(?:\s+(?:section|card|block|slide|slider|carousel|slideshow))?/gi,
    () => {
      targetedExisting = true;
      return "";
    },
  );
  const explicitSection =
    /\b(?:new|separate|standalone)\s+section\b|\b(?:heading|sub[ -]?heading|subtitle|title|headline|button|cta|image|photo|picture|description|paragraph|slider|carousel|slideshow)\s+section\b/i.test(
      text,
    );
  let above = /^prepend /i.test(text);
  let placed = false;
  const pos = text.match(location);
  if (pos && !/\S$/.test(text.slice(0, pos.index))) {
    placed = true;
    above = /^(above|before|top|start)$/i.test(pos[1]);
    text = text.slice(0, pos.index).trim();
  }
  const match = pattern.exec(
    text.replace(/^(.*?\b(?:sub[ -]?heading|subtitle|heading|title|button|description)):\s*/i, "$1 : "),
  );
  if (!match) return null;
  const [, amount, word, tail = ""] = match;
  let kind = kinds[word.toLowerCase()] || word.toLowerCase().replace(/[ -]/g, "");
  const isSlider = kind === "slider";
  let count = quantity(amount);
  let rest = tail.replace(/^section(?:\s+|$)/i, "");
  const settings = {};
  if (kind === "slider") {
    const slides = rest.match(
      new RegExp(
        "^(?:with|of|containing) " +
          number +
          " (?:image )?(?:slides?|images?|pictures?)$",
        "i",
      ),
    );
    if (rest && !slides) return null;
    count = slides ? quantity(slides[1]) : amount ? count : 3;
    kind = "slide";
    rest = "";
  }
  if (count < 1 || count > 50) return null;
  if (["button", "block", "card", "slide"].includes(kind)) {
    const link = rest.match(
      /(?:^|\s)(?:(?:and )?(?:that )?(?:link(?:ing|s)? to|linked to|pointing to|with (?:a )?(?:link|url)(?: to)?|to) )?["']?((?:https?:\/\/|\/|#|mailto:|tel:|shopify:\/\/)[^\s"']+)["']?$/i,
    );
    if (link) {
      if (valueError({ type: "url" }, link[1])) return null;
      settings.link = link[1];
      rest = rest.slice(0, link.index).trim();
    }
    if (kind === "button") {
      settings.link ??= "/collections/all";
      settings.link_text = "Shop now";
    }
  }
  if (kind === "image") {
    const src = rest.match(
      /^(?:(?:from|using|with url|with source|with src) )?["']?((?:https?:\/\/|\/)[^\s"']+)["']?(?: with alt(?: text)? "([^"]+)")?$/i,
    );
    if (src) {
      if (valueError({ id: "original_image_url", type: "text" }, src[1]))
        return null;
      settings.original_image_url = src[1];
      if (src[2]) settings.image_alt = src[2];
      rest = "";
    }
  }
  if (rest) {
    const label = rest.match(
      /^(?:(?:with (?:the )?(?:text|title|label|heading|alt text)|that says|saying|reading|called|named|titled|labelled|labeled)\s+|:\s*)(.+)$/i,
    );
    const phrase = (label?.[1] || rest).trim();
    const quoted = phrase.match(/^(["'])(.+)\1$/);
    if (!quoted && !label) return null;
    const value = quoted?.[2] || phrase;
    if (!value.trim() || value.length > 240 || value.includes("{%"))
      return null;
    const key =
      { image: "image_alt", description: "description", button: "link_text" }[
        kind
      ] || "heading";
    settings[key] = value;
  }
  const schemaIndex = code.search(/{%-?\s*schema\s*-?%}/);
  const hasSourceHeading = regions(code.slice(0, schemaIndex < 0 ? code.length : schemaIndex)).some(
    (item) => item.kind === "heading" && item.type === "source",
  );
  const standalone =
    explicitSection ||
    placed ||
    (!targetedExisting &&
      ["heading", "description", "image", "button"].includes(kind)) ||
    (kind === "subheading" && !hasSourceHeading && !targetedExisting);
  return {
    kind,
    count,
    settings,
    above,
    placed,
    targetedExisting,
    standalone,
    sectionSlider: isSlider,
  };
}

export function addComponent(code, data, schema, request) {
  const command = parse(code, request);
  if (!command) return null;
  const {
    kind,
    count,
    settings,
    above,
    placed,
    targetedExisting,
    standalone,
    sectionSlider,
  } = command;
  if (sectionSlider) return addSectionSlider(code, data, count);
  if (kind === "slide" && code.includes("<!-- liquidforge-section-slider:start -->"))
    return addSectionSlider(code, data, count, { append: true, settings });
  if (kind === "slide" && !data.blocks?.some((block) => /slide/i.test(block.type)))
    return addSectionSlider(code, data, count, { settings });
  if (standalone && !targetedExisting && kind !== "slide")
    return addStandaloneComponent(code, data, schema, kind, count, settings, above);
  const anchor = kind === "subheading" && !placed && !above
    ? regions(code.split(schema)[0]).find(item => item.kind === "heading" && item.type === "source")
    : null;
  const position = anchor ? "under title" : above ? "above" : "below";
  let type = "lf_" + kind + "_" + position.replaceAll(" ", "_");
  const definitions = (data.blocks ??= []);
  data.presets ??= [];
  const preset = (data.presets[0] ??= { name: data.name });
  const blocks = (preset.blocks ??= []);
  if (blocks.length + count > Math.min(50, data.max_blocks ?? 50)) return null;
  // "Another card" should reuse the source card's loop and editable fields.
  if (!placed && kind === "card") {
    const cards = definitions.filter((b) =>
      /(?:^|_)cards?(?:_|$)/.test(b.type),
    );
    if (cards.length === 1) type = cards[0].type;
  }
  if (
    !placed &&
    kind === "slide" &&
    !definitions.some((b) => b.type === type) &&
    definitions.some((b) => b.type === "lf_slide_above") &&
    /\bslides?\b/i.test(request) &&
    !/slider|carousel|slideshow/i.test(request)
  )
    type = "lf_slide_above";
  let def = definitions.find((b) => b.type === type);
  if (!def) {
    const { block, markup } = component(kind, type, position);
    def = block;
    definitions.push(def);
    if (anchor) {
      code = code.slice(0, anchor.end) + "\n" + markup + code.slice(anchor.end);
    } else code = above
      ? markup + "\n" + code
      : code.replace(/{%-?\s*schema\s*-?%}/, (tag) => markup + "\n" + tag);
  }
  const group = blocks.filter((b) => b.type === type);
  if (def.limit && group.length + count > def.limit) return null;
  for (const key of Object.keys(settings))
    if (!def.settings.some((s) => s.id === key)) return null;
  const index = blocks.findLastIndex((b) => b.type === type);
  const added = Array.from({ length: count }, (_, i) => {
    const values = { ...settings };
    if (kind === "slide") values.heading ??= "Slide " + (group.length + i + 1);
    return { type, settings: values };
  });
  blocks.splice(
    index >= 0 ? index + 1 : above ? 0 : blocks.length,
    0,
    ...added,
  );
  return code.replace(schema, () => JSON.stringify(data, null, 2));
}
