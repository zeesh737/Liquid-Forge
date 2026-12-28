import test from "node:test";
import assert from "node:assert/strict";
import { validate } from "./validate.js";
const check = (data) =>
  validate("{% schema %}" + JSON.stringify(data) + "{% endschema %}").errors;
test("reject malformed or truncated schema", () => {
  for (const code of [
    "",
    "{% schema %}{% endschema %}",
    "{% schema %}{oops}{% endschema %}",
  ])
    assert.ok(validate(code).errors.length);
});
test("scope IDs to each section and block", () => {
  const s = { type: "text", id: "title" };
  const data = {
    settings: [s],
    blocks: [{ settings: [s] }, { settings: [s] }],
  };
  assert.deepEqual(check(data), []);
  data.settings.push(s);
  data.blocks[1].settings.push(s);
  assert.equal(check(data).length, 2);
});
test("range bounds, alignment, defaults and count", () => {
  const range = {
    type: "range",
    id: "size",
    min: 0,
    max: 10,
    step: 0.1,
    default: 0.3,
  };
  const errors = (overrides) =>
    check({ settings: [{ ...range, ...overrides }] });
  assert.deepEqual(errors({}), []);
  for (const overrides of [
    { max: 10.1 },
    { min: 11 },
    { step: 0 },
    { step: 3 },
    { default: 0.25 },
    { default: 11 },
    { default: undefined },
    { step: "1" },
  ])
    assert.ok(errors(overrides).length);
});
import { valueError } from "./values.js";
test("link destinations accept store paths and reject plain text and malformed schemes", () => {
  const s = { type: "url", id: "link" };
  for (const url of [
    "",
    "/pages/shipping",
    "/#reviews",
    "#faq",
    "https://example.com/a?q=1",
    "mailto:a@example.com",
    "tel:+1234567",
    "shopify://pages/shipping",
  ])
    assert.equal(valueError(s, url), "", url);
  for (const url of [
    "this is link",
    "hello",
    "https://",
    "javascript:alert(1)",
    "https://example .com",
    "https://text",
    "mailto:bad",
    "tel:hi",
    "/bad path",
  ])
    assert.ok(valueError(s, url), url);
});
test("checks preset and block values and allows negative margins", () => {
  const settings = [{ type: "url", id: "link" }];
  const blocks = [{ type: "card", settings }];
  assert.equal(
    check({
      settings,
      blocks,
      presets: [
        {
          settings: { link: "oops" },
          blocks: [{ type: "card", settings: { link: "this is link" } }],
        },
      ],
    }).length,
    2,
  );
  for (const [type, id, v] of [
    ["text", "original_image_url", "oops"],
    ["color", "color", "blue"],
    ["number", "lf_mobile_padding_left", -1],
    ["number", "lf_width", -2],
    ["checkbox", "enabled", "yes"],
    ["richtext", "body", "plain text"],
  ])
    assert.ok(valueError({ type, id }, v));
  assert.equal(
    valueError({ type: "number", id: "lf_mobile_margin_right" }, -10),
    "",
  );
  assert.ok(valueError({ type: "range", min: 0, max: 10, step: 2 }, 3));
});
