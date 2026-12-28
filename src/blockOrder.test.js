import { test } from "node:test";
import assert from "node:assert/strict";
import { moveBlock } from "./blockOrder.js";
test("drag inserts within a group and preserves unrelated slots", () => {
  const blocks = ["card", "slide", "card", "card"].map((type, id) => ({
    id,
    type,
  }));
  assert.equal(moveBlock(blocks, 0, 1), false);
  assert.equal(moveBlock(blocks, 0, 3), true);
  assert.deepEqual(
    blocks.map((b) => b.id),
    [2, 1, 3, 0],
  );
  moveBlock(blocks, 3, 0);
  assert.deepEqual(
    blocks.map((b) => b.id),
    [0, 1, 2, 3],
  );
});
