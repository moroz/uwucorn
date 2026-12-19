import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

/**
 * Minifies raw SVG/HTML imports during production builds while keeping source files formatted.
 * @returns {import("vite").Plugin}
 */
function minifyRawMarkup() {
  return {
    name: "uwucorn-minify-raw-markup",
    apply: "build",
    enforce: "pre",
    load(id) {
      if (!id.endsWith(".svg?raw") && !id.endsWith(".html?raw")) return null;
      const filePath = id.slice(0, -4);
      const raw = readFileSync(filePath, "utf8");
      const minified = raw
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/>\s+</g, "><")
        .replace(/\s{2,}/g, " ")
        .trim();
      return `export default ${JSON.stringify(minified)};`;
    },
  };
}

export default defineConfig(({ mode }) => {
  const isGlobal = mode === "global";

  return {
    plugins: [minifyRawMarkup()],
    server: {
      open: "/demo/index.html",
    },
    build: {
      target: "es2022",
      sourcemap: true,
      emptyOutDir: !isGlobal,
      minify: isGlobal ? "esbuild" : false,
      lib: isGlobal
        ? {
            entry: resolve(rootDir, "src/global.ts"),
            name: "Uwucorn",
            formats: ["iife"],
            fileName: () => "uwucorn.global.js",
          }
        : {
            entry: {
              index: resolve(rootDir, "src/index.ts"),
              element: resolve(rootDir, "src/element.ts"),
              palettes: resolve(rootDir, "src/palettes.ts"),
              demo: resolve(rootDir, "src/demo.ts"),
            },
            formats: ["es"],
            fileName: (_format, entryName) => `${entryName}.js`,
          },
    },
  };
});
