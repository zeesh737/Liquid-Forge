export function generateLocal(input, onEvent) {
  const worker = new Worker(new URL("./generate.worker.js", import.meta.url), {
    type: "module",
  });
  return new Promise((resolve, reject) => {
    const fail = () =>
      reject(Error("Conversion interrupted. Reload the page and try again."));
    worker.onerror = worker.onmessageerror = fail;
    worker.onmessage = ({ data }) => {
      if (data.error) reject(Error(data.error));
      else if (data.done) resolve();
      else onEvent(data);
    };
    worker.postMessage(input);
  }).finally(() => worker.terminate());
}
