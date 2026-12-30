import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ command, mode }) => {
  const isLibBuild = command === "build" && mode !== "playground";
  const isPlaygroundBuild = command === "build" && mode === "playground";

  const alias = isLibBuild
    ? [{ find: "@", replacement: resolve(__dirname, "src") }]
    : [
        { find: "@", replacement: resolve(__dirname, "src") },
        {
          find: "@steelmasterj/js-components-react/style.css",
          replacement: resolve(__dirname, "src/styles/index.css"),
        },
        {
          find: "@steelmasterj/js-components-react",
          replacement: resolve(__dirname, "src/index.ts"),
        },
      ];

  return {
    plugins: [
      react(),
      ...(isLibBuild
        ? [
            dts({
              tsconfigPath: resolve(__dirname, "tsconfig.build.json"),
              entryRoot: resolve(__dirname, "src"),
              outDir: resolve(__dirname, "dist"),
              rollupTypes: true,
            }),
          ]
        : []),
    ],
    root: isLibBuild ? __dirname : resolve(__dirname, "playground"),
    resolve: { alias },
    build: isPlaygroundBuild
      ? {
          outDir: resolve(__dirname, "dist-playground"),
          emptyOutDir: true,
        }
      : {
          outDir: resolve(__dirname, "dist"),
          emptyOutDir: true,
          cssCodeSplit: false,
          lib: {
            entry: resolve(__dirname, "src/index.ts"),
            name: "JsComponentsReact",
            formats: ["es", "cjs"],
            fileName: (format) =>
              format === "es"
                ? "js-components-react.js"
                : "js-components-react.cjs",
          },
          rollupOptions: {
            external: [
              "react",
              "react-dom",
              "react/jsx-runtime",
              "react/jsx-dev-runtime",
            ],
            output: {
              banner: '"use client";\n',
              exports: "named",
              globals: {
                react: "React",
                "react-dom": "ReactDOM",
                "react/jsx-runtime": "ReactJSXRuntime",
              },
              assetFileNames: (assetInfo) => {
                if (assetInfo.name && assetInfo.name.endsWith(".css")) {
                  return "style.css";
                }
                return "[name][extname]";
              },
            },
          },
        },
    test: {
      root: __dirname,
      environment: "jsdom",
      globals: true,
      setupFiles: [resolve(__dirname, "tests/setup.ts")],
      include: ["tests/**/*.test.{ts,tsx}"],
    },
  };
});
