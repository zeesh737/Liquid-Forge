// Plain-language preview for the deterministic rule engine's common commands.
// Anything outside these patterns is deliberately described as a review request.
export function interpretCommand(request, code = "") {
  const text = request.trim().replace(/[“”]/g, '"');
  if (!text) return null;
  const device = /\bmobile\b/i.test(text)
    ? "Mobile"
    : /\bdesktop\b/i.test(text)
      ? "Desktop"
      : "Desktop and mobile";
  const px = text.match(/\b(\d{1,4})\s*(?:px|pixels?)\b/i);
  const color = text.match(
    /\b(?:to|as)\s+(red|blue|green|black|white|navy|purple|orange|#[\da-f]{3,8})\b/i,
  );
  const position = text.match(/\b(first|last|\d+(?:st|nd|rd|th))\b/i)?.[1];
  const target = (text.match(/\b(sliders?|carousels?|slideshows?)\b/i) || text.match(
      /\b(buttons?|cards?|slides?|images?|sub[ -]?headings?|subtitles?|headings?|blocks?|paragraphs?|descriptions?)\b/i,
    ))?.[1]
    ?.toLowerCase();
  const hasSlider = /(?:data-lf-carousel|lf_section_slider_slide|\b(?:slider|carousel|slideshow)\b)/i.test(code);
  if (/\b(padding|margin|spacing)\b/i.test(text) && px) {
    const edges = ["top", "right", "bottom", "left"].filter((edge) =>
      new RegExp(`\\b${edge}\\b`, "i").test(text),
    );
    const scope = edges.length ? edges.join(" and ") : "all sides";
    return `${text} → Section ${device.toLowerCase()} ${text.match(/\b(margin|spacing)\b/i) ? "spacing" : "padding"} (${scope}, ${px[1]}px)`;
  }
  if (target && /\bcolou?r\b/i.test(text) && color)
    return `${text} → ${position ? position[0].toUpperCase() + position.slice(1) + " " : ""}${target.replace(/s$/, "")} color (${color[1]})`;
  if (/\b(background|text)\s+colou?r\b/i.test(text) && color)
    return `${text} → Section ${/background/i.test(text) ? "background" : "text"} color (${color[1]})`;
  if (/\b(duplicate|copy|clone)\b/i.test(text) && target)
    return `${text} → Duplicate ${position || "selected"} ${target.replace(/s$/, "")}`;
  if (/\b(remove|delete)\b/i.test(text) && target)
    return `${text} → Remove ${position || "selected"} ${target.replace(/s$/, "")}`;
  if (/\b(move|place)\b/i.test(text) && target) {
    const destination = text.match(
      /\b(?:above|before|after|below|under)\s+(?:the\s+)?(button|card|slide|slider|image|heading|block)s?\b/i,
    )?.[1];
    return `${text} → Reposition ${position || "selected"} ${target.replace(/s$/, "")}${destination ? ` ${/above|before/i.test(text) ? "before" : "after"} ${destination}` : ""}`;
  }
  if (/\b(add|insert|create|place|put|include|append|prepend|make)\b/i.test(text) && target) {
    const item = ({ carousel: "slider", slideshow: "slider", paragraph: "description", subtitle: "subheading" })[target.replace(/s$/, "")] || target.replace(/s$/, "");
    if (item === "slide")
      return hasSlider
        ? `${text} → Add slide as a block in the existing slider section`
        : `${text} → Add a standalone slider section with an editable slide`;
    const related =
      /\b(?:in|inside|within|to|for|on)\s+(?:(?:the|this|my|current|existing)\s+)?(?:(?:first|second|third|last|\d+(?:st|nd|rd|th)?)\s+)?(?:section|card|block|slide)\b/i.test(text) ||
      ["card", "block"].includes(item);
    if (item === "slider" && related && /\bslides?\b/i.test(text))
      return `${text} → Add slide to the existing slider section`;
    if (item === "slider" || /\b(?:slider|carousel|slideshow)\s+section\b/i.test(text))
      return `${text} → Add a standalone ${item} section`;
    if (related) return `${text} → Add ${item} as a block in the related section`;
    return `${text} → Add a standalone ${item} section`;
  }
  if (/\b(replace|change)\s+"[^\"]+"\s+(?:with|to)\s+"[^\"]+"/i.test(text))
    return `${text} → Replace matching text in section settings`;
  if (/\b(center|centre|align)\b/i.test(text))
    return `${text} → Section or text alignment`;
  return `${text} → Rule engine will review this wording; unsupported requests leave the current section unchanged.`;
}
