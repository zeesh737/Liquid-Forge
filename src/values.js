// Shopify links can point within the store, so a browser URL input alone is too strict.
function validAddress(value, image) {
  if (
    typeof value !== "string" ||
    /[\s\x00-\x1f\x7f<>"\\]/.test(value) ||
    /%(?![\da-f]{2})/i.test(value)
  )
    return false;
  if (/^\/(?!\/)/.test(value)) return true;
  if (!image) {
    if (/^(?:#|\?.+)/.test(value)) return true;
    if (/^mailto:[^@?]+@[^@?]+\.[^@?]+(?:\?.*)?$/i.test(value)) return true;
    if (/^tel:\+?[\d().-]+$/i.test(value))
      return value.replace(/\D/g, "").length >= 3;
    if (/^shopify:\/\/[\w-]+\/[^/].*/i.test(value)) return true;
  }
  if (!/^(?:https?:)?\/\/[^/?#]/i.test(value)) return false;
  try {
    const u = new URL(value, "https://example.org");
    const host = u.hostname;
    if (u.username || u.password) return false;
    if (host === "localhost" || host.startsWith("[")) return true;
    return (
      host.includes(".") &&
      host
        .split(".")
        .every((part) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part))
    );
  } catch {
    return false;
  }
}
export function valueError(s, v) {
  if (v === undefined) return "";
  if (
    v === "" &&
    [
      "url",
      "text",
      "textarea",
      "richtext",
      "inline_richtext",
      "color",
      "html",
    ].includes(s.type)
  )
    return "";
  if (s.type === "url" && !validAddress(v, false))
    return "Enter a link like https://example.com or /pages/shipping. Anchors, mailto: and tel: also work.";
  if (
    s.type === "text" &&
    /^original_image_url(?:_\d+)?$/.test(s.id) &&
    !validAddress(v, true)
  )
    return "Enter an image URL like https://example.com/photo.jpg or a path starting with /.";
  if (
    s.type === "color" &&
    (typeof v !== "string" || !/^#[\da-f]{6}$/i.test(v))
  )
    return "Use a six-digit hex color such as #7041ef.";
  if (s.type === "checkbox" && typeof v !== "boolean")
    return "Choose on or off.";
  if (
    ["select", "radio"].includes(s.type) &&
    !s.options?.some((o) => o.value === v)
  )
    return "Choose one of the listed options.";
  if (["number", "range"].includes(s.type)) {
    if (!Number.isFinite(v)) return "Enter a valid number.";
    if (
      /^type_(heading|description|link)_(desktop|mobile)_(size|line_height)$/.test(
        s.id,
      ) &&
      (v <= 0 || v > 1000)
    )
      return "Enter a pixel value above 0 and up to 1000, or clear this field.";
    if (
      /^image(?:_\d+)?_(?:desktop|mobile)_(?:width|height|radius)$/.test(s.id)
    ) {
      const min = s.id.endsWith("_radius") ? 0 : 1;
      if (!Number.isInteger(v) || v < min || v > 9999)
        return (
          "Enter whole pixels from " + min + " to 9999 or clear the field."
        );
    }
    if (/^lf_(?:mobile|desktop)_(?:padding|margin)_/.test(s.id)) {
      const min = s.id.includes("_margin_") ? -1000 : 0;
      if (!Number.isInteger(v) || v < min || v > 1000)
        return "Enter whole pixels from " + min + " to 1000.";
    }
    if (s.id === "lf_width" && (!Number.isInteger(v) || v < 0 || v > 9999))
      return "Enter a whole width from 0 to 9999 px.";
    if (
      /^(?:padding|width|height|gap|font_size|border_radius)(?:_|$)/.test(
        s.id,
      ) &&
      v < 0
    )
      return "This measurement cannot be negative.";
    if (v < s.min || v > s.max)
      return "Choose a value from " + s.min + " to " + s.max + ".";
    const n = (v - (s.min ?? 0)) / s.step;
    if (s.step && Math.abs(n - Math.round(n)) > 1e-8)
      return "Use increments of " + s.step + ".";
  }
  if (
    ["text", "textarea", "inline_richtext", "richtext", "html"].includes(
      s.type,
    ) &&
    typeof v !== "string"
  )
    return "Enter text.";
  if (
    s.type === "richtext" &&
    !/^<(p|ul)\b[^>]*>[\s\S]*<\/\1>$/i.test(v.trim())
  )
    return "Wrap rich text in <p> or <ul> tags.";
  if (s.type === "text" && typeof CSS !== "undefined") {
    const prop = s.id.replace(/_\d+$/, "").replaceAll("_", "-");
    if (
      /^(?:padding|margin|gap|row-gap|column-gap|border-radius|font-size|width|height|max-width|min-height|grid-template-columns)(?:-(?:top|bottom|left|right))?$/.test(
        prop,
      ) &&
      !CSS.supports(prop, v)
    )
      return "Enter a valid CSS value for " + prop + ".";
  }
  return "";
}
