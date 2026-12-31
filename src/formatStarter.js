let formatterPromise;

async function loadFormatter() {
  if (!formatterPromise) {
    formatterPromise = Promise.all([
      import("prettier/standalone"),
      import("prettier/plugins/html"),
      import("prettier/plugins/postcss"),
      import("prettier/plugins/babel"),
      import("prettier/plugins/estree"),
    ]).then(([prettier, html, css, babel, estree]) => {
      const pick = (module) => module.default || module;
      const plugins = {
        html: pick(html),
        css: pick(css),
        babel: pick(babel),
        estree: pick(estree),
      };
      return {
        prettier: pick(prettier),
        options: {
          tabWidth: 2,
          useTabs: false,
          printWidth: 84,
          html: { parser: "html", plugins: [plugins.html] },
          css: { parser: "css", plugins: [plugins.css] },
          js: { parser: "babel", plugins: [plugins.babel, plugins.estree] },
        },
      };
    });
  }
  return formatterPromise;
}

export async function formatStarter(form) {
  const { prettier, options } = await loadFormatter();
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
