import test from "node:test";
import assert from "node:assert/strict";
import { htmlError } from "./html.js";
test("rejects plain text, comments, malformed HTML and broken nesting", () => {
  for (const s of [
    "",
    "Ssdsdsd",
    "hello 42",
    "<!-- hello -->",
    "<div",
    "<div><span></div>",
    "<div>",
    "<div></div></span>",
    '<img src="oops>',
    "<style>p{}</style>",
  ])
    assert.ok(htmlError(s), s);
  assert.match(htmlError("<div>\n<span>oops\n</div>"), /line 2.*span/);
});
test("allows HTML fragments, entities, optional end tags, SVG and scripts", () => {
  for (const s of [
    "<ul><li>A<li>B</ul>",
    '<h2>Hello</h2><img src="photo.jpg">',
    "<input disabled>",
    "<shop-card>Hello &amp; bye</shop-card>",
    "<p>5 &lt; 8</p><script>if (x<y) {}</script>",
    '<svg><path d="M1 2"/></svg>',
  ])
    assert.equal(htmlError(s), "", s);
});
