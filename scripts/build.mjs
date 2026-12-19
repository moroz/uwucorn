import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const distDir = resolve(rootDir, "dist");

rmSync(distDir, { recursive: true, force: true });

await Promise.all([
  esbuild.build({
    entryPoints: [resolve(rootDir, "src/index.ts")],
    outfile: resolve(distDir, "index.js"),
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2022",
    sourcemap: true,
  }),
  esbuild.build({
    entryPoints: [resolve(rootDir, "src/element.ts")],
    outfile: resolve(distDir, "element.js"),
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2022",
    sourcemap: true,
  }),
  esbuild.build({
    entryPoints: [resolve(rootDir, "src/global.ts")],
    outfile: resolve(distDir, "uwucorn.global.js"),
    bundle: true,
    minify: true,
    format: "iife",
    globalName: "Uwucorn",
    platform: "browser",
    target: "es2022",
    sourcemap: true,
  }),
]);

const require = createRequire(import.meta.url);
const tscBin = require.resolve("typescript/bin/tsc");
execFileSync(
  process.execPath,
  [tscBin, "-p", resolve(rootDir, "tsconfig.build.json")],
  { cwd: rootDir, stdio: "inherit" },
);
