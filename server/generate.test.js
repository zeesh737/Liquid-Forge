import { test } from "node:test";
import assert from "node:assert/strict";
import { generate } from "./generate.js";

const input = { html: "<section><h2>Offers</h2></section>", notes: "" };

test("streams a complete section and revises it without HTTP", () => {
  const events = [...generate(input)];
  assert.deepEqual(events.at(-1), { done: true });
  assert.ok(events.filter((event) => event.text).length > 1);
  const previous = events.map((event) => event.text).join("");
  const edit = [...generate({ ...input, previous, change: "Add subheading" })];
  assert.match(edit.map((event) => event.text).join(""), /New subheading/);
  assert.deepEqual(edit.at(-1), { done: true });
  const failed = [
    ...generate({ ...input, previous, change: "unknown instruction" }),
  ];
  assert.match(failed[0].error, /Local rules/);
  assert.equal(failed.length, 1);
});

test("unsupported notes preserve output and invalid CSS reports a line", () => {
  const events = [...generate({ ...input, notes: "unknown instruction" })];
  assert.ok(events[0].notice);
  assert.ok(events.at(-1).done);
  const [failure] = generate({ ...input, css: ".bad {" });
  assert.match(failure.error, /CSS line 1/);
});
