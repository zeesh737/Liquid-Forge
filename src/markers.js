// Non-rendering Liquid comments locate complete elements, including their guards.
export function marked(kind, type, body) {
  return (
    "{% # forge " +
    kind +
    " " +
    (type || "source") +
    " %}" +
    body +
    "{% # endforge %}"
  );
}
export const cleanLiquid = (code) =>
  code
    .replace(/{% # (?:forge \w+ \w+|endforge) %}/g, "")
    .replace(/<!-- liquidforge-base:(?:start|end) -->/g, "")
    .replace(/<!-- liquidforge-base:removed -->/g, "")
    .replace(/<!-- liquidforge-added-section:[\w-]+:(?:start|end) -->/g, "")
    .replace(/\sdata-lf-section-settings\b/g, "")
    .replace(/\sdata-lf-section-(?:key|item)="[^"]*"/g, "");

const sectionMarkers = {
  base: /<!-- liquidforge-base:start -->[\s\S]*?<!-- liquidforge-base:end -->/,
  slider: /<!-- liquidforge-section-slider:start -->[\s\S]*?<!-- liquidforge-section-slider:end -->/,
  "banner-above": /\{% # forge banner section_banner_above %\}[\s\S]*?\{% # endforge %\}/,
  "banner-below": /\{% # forge banner section_banner_below %\}[\s\S]*?\{% # endforge %\}/,
};

function addedSectionMarker(key) {
  if (!/^lf_s_[a-z]+_\d+$/.test(key)) return null;
  return new RegExp(
    `<!-- liquidforge-added-section:${key}:start -->[\\s\\S]*?<!-- liquidforge-added-section:${key}:end -->`,
  );
}

function sectionChunks(code) {
  const chunks = new Map();
  const ranges = [];
  for (const [key, marker] of Object.entries(sectionMarkers)) {
    const match = marker.exec(code);
    if (!match) continue;
    chunks.set(key, match[0]);
    ranges.push({ start: match.index, end: match.index + match[0].length });
  }
  const addedMarker = /<!-- liquidforge-added-section:([\w-]+):start -->[\s\S]*?<!-- liquidforge-added-section:\1:end -->/g;
  for (const match of code.matchAll(addedMarker)) {
    const key = match[1];
    chunks.set(key, match[0]);
    ranges.push({ start: match.index, end: match.index + match[0].length });
  }
  return { chunks, ranges };
}

export function removeSectionMarkup(code, key) {
  const marker = sectionMarkers[key] || addedSectionMarker(key);
  if (!marker) return code;
  return code.replace(marker, key === "base" ? "<!-- liquidforge-base:removed -->" : "");
}

export function reorderSectionMarkup(code, order) {
  const { chunks, ranges } = sectionChunks(code);
  if (ranges.length < 2) return code;
  ranges.sort((a, b) => a.start - b.start);
  const first = ranges[0].start;
  let remainder = code;
  for (const range of ranges.slice().reverse()) {
    remainder = remainder.slice(0, range.start) + remainder.slice(range.end);
  }
  const ordered = order.map((key) => chunks.get(key)).filter(Boolean);
  return remainder.slice(0, first) + ordered.join("\n\n") + "\n\n" + remainder.slice(first);
}
