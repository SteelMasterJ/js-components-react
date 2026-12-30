import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const srcStylesDir = resolve(rootDir, "src", "styles");
const distDir = resolve(rootDir, "dist");
const distStylesDir = resolve(distDir, "styles");

mkdirSync(distStylesDir, { recursive: true });
copyFileSync(
  resolve(srcStylesDir, "tokens.css"),
  resolve(distStylesDir, "tokens.css")
);
copyFileSync(
  resolve(srcStylesDir, "base.css"),
  resolve(distStylesDir, "base.css")
);

const dtsPath = resolve(distDir, "index.d.ts");
if (!existsSync(dtsPath)) {
  throw new Error(
    `Expected bundled declaration file at ${dtsPath} before generating index.d.cts`
  );
}
copyFileSync(dtsPath, resolve(distDir, "index.d.cts"));
