import { test } from "node:test";
import assert from "node:assert/strict";
import { interpretCommand } from "./commandInterpret.js";

test("command preview distinguishes a new slider section from a slide in an existing slider", () => {
  assert.match(interpretCommand("Add a slide titled \"Spring offer\""), /standalone slider section/);
  assert.match(
    interpretCommand("Add another slide titled \"Last chance\"", "<!-- liquidforge-section-slider:start -->"),
    /block in the existing slider section/,
  );
});
