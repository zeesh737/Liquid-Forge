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
  code.replace(/{% # (?:forge \w+ \w+|endforge) %}/g, "");
