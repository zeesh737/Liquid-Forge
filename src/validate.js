import { valueError } from "./values.js";
export function validate(code) {
  const errors = [];
  const matches = [
    ...code.matchAll(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/g),
  ];
  const schema = matches[0]?.[1].trim() || "";
  if (matches.length !== 1)
    return {
      schema,
      errors: ["Expected one complete schema. The response may be cut off."],
    };
  let data;
  try {
    data = JSON.parse(schema);
  } catch (e) {
    return { schema, errors: ["Invalid schema JSON. " + e.message] };
  }
  function check(scope, label) {
    if (!scope || typeof scope !== "object" || Array.isArray(scope))
      return errors.push(label + " must be an object.");
    if (scope.settings === undefined) return;
    if (!Array.isArray(scope.settings))
      return errors.push(label + " settings must be an array.");
    const ids = new Set();
    scope.settings.forEach((s, i) => {
      if (["paragraph", "header"].includes(s?.type) && s.id === undefined)
        return;
      if (typeof s?.id !== "string" || !s.id.trim())
        errors.push(label + " setting " + (i + 1) + " needs an ID.");
      else if (ids.has(s.id))
        errors.push(label + ' has duplicate ID "' + s.id + '".');
      else ids.add(s.id);
      if (s?.type !== "range") return;
      const { min, max, step, default: d } = s;
      const count = (max - min) / step,
        offset = (d - min) / step;
      const aligned = (x) =>
        Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-8;
      if (
        ![min, max, step, d].every(Number.isFinite) ||
        min >= max ||
        step <= 0 ||
        d < min ||
        d > max ||
        !aligned(count) ||
        Math.round(count) > 100 ||
        Math.round(count) < 1 ||
        !aligned(offset)
      )
        errors.push(
          label +
            ' range "' +
            s.id +
            '" needs numeric min < max, positive step dividing the span, at most 101 values and an in-range default on a step.',
        );
    });
  }
  check(data, "Section");
  if (data?.blocks !== undefined) {
    if (!Array.isArray(data.blocks)) errors.push("Blocks must be an array.");
    else data.blocks.forEach((b, i) => check(b, "Block " + (b?.type || i + 1)));
  }
  if (
    data?.presets !== undefined &&
    (!Array.isArray(data.presets) ||
      data.presets.some(
        (p) =>
          !p ||
          typeof p !== "object" ||
          (p.blocks !== undefined &&
            (!Array.isArray(p.blocks) ||
              p.blocks.some((b) => !b || typeof b !== "object"))),
      ))
  )
    errors.push("Invalid preset or block list.");
  const editable = errors.length === 0;
  if (editable) {
    function checkValues(def, values, label) {
      for (const setting of def.settings || []) {
        if (!setting.id) continue;
        const msg = valueError(
          setting,
          values ? values[setting.id] : setting.default,
        );
        if (msg)
          errors.push(
            label + " · " + (setting.label || setting.id) + " — " + msg,
          );
      }
    }
    checkValues(data, null, "Section default");
    for (const b of data.blocks || [])
      checkValues(b, null, "Block " + b.type + " default");
    for (const [i, p] of (data.presets || []).entries()) {
      const name = "Preset " + (i + 1);
      checkValues(data, p.settings || {}, name);
      for (const [j, b] of (p.blocks || []).entries()) {
        const def = data.blocks?.find((t) => t.type === b.type);
        if (def)
          checkValues(def, b.settings || {}, name + " · Block " + (j + 1));
      }
    }
  }
  return { schema, errors, editable };
}
