import { htmlError } from "../src/html.js";
import "dotenv/config";
import express from "express";
import { convert } from "./convert.js";
import { revise } from "./revise.js";

import { setImmediate as yieldTick } from "node:timers/promises";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.post("/api/generate", async (req, res) => {
  const input = {};
  for (const key of [
    "name",
    "html",
    "css",
    "js",
    "notes",
    "change",
    "previous",
  ]) {
    input[key] = typeof req.body?.[key] === "string" ? req.body[key] : "";
  }
  const problem = htmlError(input.html);
  if (problem) return res.status(400).json({ error: problem });
  const controller = new AbortController();
  res.on("close", () => controller.abort());
  res.set({
    "Content-Type": "application/x-ndjson",
    "Cache-Control": "no-store",
    "X-Accel-Buffering": "no",
  });
  const send = (data) => res.write(JSON.stringify(data) + "\n");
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
        if (edit) return res.end(JSON.stringify({ error: hint }) + "\n");
        notice = "Generated the section without the notes. " + hint;
      }
    }
    if (notice) send({ notice });
    for (let i = 0; i < code.length; i += 2048) {
      if (controller.signal.aborted) return;
      send({ text: code.slice(i, i + 2048) });
      await yieldTick();
    }
    send({ done: true });
  } catch (e) {
    send({
      error:
        e.name === "CssSyntaxError"
          ? "CSS line " + e.line + ": " + e.reason
          : "Conversion failed. Check HTML and CSS syntax or try a smaller section.",
    });
  }
  res.end();
});
app.use(express.static("dist"));
app.use((err, req, res, next) =>
  res.status(err.status || 500).json({
    error:
      err.status === 413
        ? "Input exceeds 1 MB. Reduce the source size."
        : "Invalid request.",
  }),
);
app.listen(process.env.PORT || 3001, "127.0.0.1");
