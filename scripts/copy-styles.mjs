import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const srcStylesDir = resolve(rootDir, "src", "styles");
const distStylesDir = resolve(rootDir, "dist", "styles");

mkdirSync(distStylesDir, { recursive: true });
copyFileSync(
  resolve(srcStylesDir, "tokens.css"),
  resolve(distStylesDir, "tokens.css")
);
copyFileSync(
  resolve(srcStylesDir, "base.css"),
  resolve(distStylesDir, "base.css")
);
