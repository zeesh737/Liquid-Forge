import { convert } from "./convert.js";
import { revise } from "./revise.js";
import { mergeStyleTags } from "./styles.js";
export function* generate(input) {
  const edit = input.previous && input.change.trim();
  const instruction = edit || input.notes.trim();
  let notice = "";
  try {
    let code = edit ? input.previous : convert(input);
    if (instruction) {
      const revised = revise(code, instruction);
      if (revised) code = revised;
      else {
        const hint =
          "Local rules could not apply that wording. Check the element type and position. Try “Duplicate the first card” or “Change the first button color to red”.";
        if (edit) return yield { error: hint };
        notice = "Generated the section without the notes. " + hint;
      }
    }
    if (notice) yield { notice };
    code = mergeStyleTags(code);
    for (let i = 0; i < code.length; i += 2048) {
      yield { text: code.slice(i, i + 2048) };
    }
    yield { done: true };
  } catch (e) {
    yield {
      error:
        e.name === "CssSyntaxError"
          ? "CSS line " + e.line + ": " + e.reason
          : "Conversion failed. Check HTML and CSS syntax or try a smaller section.",
    };
  }
}
