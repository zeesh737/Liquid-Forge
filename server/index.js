import { htmlError } from "../src/html.js";
import "dotenv/config";
import express from "express";
import { generate } from "./generate.js";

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
  for (const event of generate(input)) {
    if (controller.signal.aborted) return;
    send(event);
    await yieldTick();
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
