import prettier from "prettier/standalone";
import htmlPlugin from "prettier/plugins/html";
import cssPlugin from "prettier/plugins/postcss";
import babelPlugin from "prettier/plugins/babel";
import estreePlugin from "prettier/plugins/estree";

const options = {
  tabWidth: 2,
  useTabs: false,
  printWidth: 84,
  html: { parser: "html", plugins: [htmlPlugin] },
  css: { parser: "css", plugins: [cssPlugin] },
  js: { parser: "babel", plugins: [babelPlugin, estreePlugin] },
};

export async function formatStarter(form) {
  const entries = await Promise.all(["html", "css", "js"].map(async (key) => {
    const source = form[key] || "";
    if (!source.trim()) return [key, source];
    try {
      return [key, await prettier.format(source, options[key])];
    } catch {
      return [key, source];
    }
  }));
  return { ...form, ...Object.fromEntries(entries) };
}
