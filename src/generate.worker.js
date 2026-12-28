import { generate } from "../server/generate.js";

self.onmessage = async ({ data }) => {
  for (const event of generate(data)) {
    self.postMessage(event);
    if (event.text) await new Promise((resolve) => setTimeout(resolve, 0));
  }
};
