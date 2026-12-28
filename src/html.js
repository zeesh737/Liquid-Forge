import { Parser } from "htmlparser2";

const optional = new Set(
  "html head body p li dt dd rt rp optgroup option colgroup thead tbody tfoot tr td th".split(
    " ",
  ),
);
const empty = new Set(
  "area base br col embed hr img input link meta param source track wbr".split(
    " ",
  ),
);

// Use the same fragment parser as the converter. Report common silent repairs.
export function htmlError(html) {
  if (!html?.trim()) return "Paste HTML before generating a section.";
  let error = "",
    found = false,
    end = 0;
  const stack = [];
  function fail(message, at) {
    if (!error)
      error =
        "HTML line " + html.slice(0, at).split("\n").length + " — " + message;
  }
  function consume() {
    if (parser.startIndex > end) {
      const gap = html.slice(end, parser.startIndex);
      if (/<\/?[a-z]/i.test(gap)) fail("Unexpected or incomplete tag.", end);
    }
    end = Math.max(end, parser.endIndex + 1);
  }
  const parser = new Parser(
    {
      onopentag(tag, attrs, implied) {
        consume();
        if (implied)
          fail("Unexpected closing tag for <" + tag + ">.", parser.startIndex);
        if (
          ![
            "script",
            "style",
            "meta",
            "link",
            "title",
            "head",
            "base",
          ].includes(tag)
        )
          found = true;
        if (!empty.has(tag))
          stack.push({
            tag,
            at: parser.startIndex,
            selfClosed: html[parser.endIndex - 1] === "/",
          });
        if (stack.length > 256) fail("Nesting is too deep.", parser.startIndex);
      },
      onclosetag(tag, implied) {
        if (!implied) consume();
        if (empty.has(tag)) return;
        const opening = stack.pop();
        if (implied && !optional.has(tag) && !opening?.selfClosed)
          fail(
            "Missing or misplaced </" + tag + "> for <" + tag + ">.",
            opening?.at ?? parser.startIndex,
          );
      },
      ontext: consume,
      oncomment() {
        consume();
        if (
          html.startsWith("<!--", parser.startIndex) &&
          !html.slice(parser.startIndex, end).endsWith("-->")
        )
          fail("Unclosed HTML comment.", parser.startIndex);
      },
      onprocessinginstruction: consume,
    },
    { recognizeSelfClosing: true, decodeEntities: false },
  );
  parser.end(html);
  if (!error && /<\/?[a-z]/i.test(html.slice(end)))
    fail("Unexpected or incomplete tag.", end);
  return (
    error ||
    (!found
      ? "Enter at least one HTML element, for example <p>Hello</p>. Plain text alone cannot be converted."
      : "")
  );
}
