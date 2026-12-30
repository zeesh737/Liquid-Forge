import { test } from "node:test";
import assert from "node:assert/strict";
import { createZip } from "./zip.js";

test("multiple section exports produce a readable ZIP container", async () => {
  const archive = createZip([
    { name: "store-benefits.liquid", content: "<section>Benefits</section>" },
    { name: "image-slider.liquid", content: "<section>Slides</section>" },
  ]);
  assert.equal(archive.type, "application/zip");
  const bytes = new Uint8Array(await archive.arrayBuffer());
  const text = new TextDecoder().decode(bytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  assert.ok(text.includes("store-benefits.liquid"));
  assert.ok(text.includes("image-slider.liquid"));
  assert.ok(text.includes("<section>Slides</section>"));
  assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50);
});
