import { parseDocument } from "htmlparser2";

const textOf = (node) => node?.type === "text"
  ? node.data
  : (node?.children || []).map(textOf).join("");

export function pickSourceElement(html, cursor) {
  const document = parseDocument(html, { withStartIndices: true, withEndIndices: true });
  let found = null;
  function visit(node) {
    if (node.type === "tag" && node.startIndex <= cursor && node.endIndex >= cursor) {
      found = node;
      for (const child of node.children || []) visit(child);
    }
  }
  for (const node of document.children) visit(node);
  if (!found) return null;
  const tag = found.name.toLowerCase();
  const field = tag === "img" || tag === "picture" ? "image"
    : tag === "a" ? "link_text"
      : /^h[1-6]$/.test(tag) ? "heading"
        : tag === "p" ? "description" : null;
  let wrapper = found;
  while (wrapper && !["article", "li", "details"].includes(wrapper.name)) wrapper = wrapper.parent;
  const wrappers = [];
  if (wrapper) {
    const walk = (node) => {
      if (node.type === "tag") {
        if (node.name === wrapper.name && node.attribs?.class === wrapper.attribs?.class)
          wrappers.push(node);
        for (const child of node.children || []) walk(child);
      }
    };
    for (const node of document.children) walk(node);
  }
  return {
    field,
    ordinal: wrapper ? wrappers.indexOf(wrapper) : -1,
    text: wrapper ? textOf(wrapper).trim().replace(/\s+/g, " ") : "",
    token: Date.now(),
  };
}
