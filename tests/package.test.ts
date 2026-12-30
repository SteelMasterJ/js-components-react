import { describe, expect, it } from "vitest";
import pkg from "../package.json";
import * as lib from "../src/index";

const EXPECTED_COMPONENTS = [
  "JsIcon",
  "JsMarkdown",
  "JsAlert",
  "JsToast",
  "JsModal",
  "JsTabs",
  "JsNavItem",
  "JsNavItemActions",
  "JsNavItemIcon",
  "JsNavItemLabels",
  "JsNavItemNotify",
  "JsNavItemTags",
  "JsPanelNavItem",
  "JsBtnSplit",
  "JsNavList",
  "JsDrop",
  "JsPanel",
  "JsAccordion",
  "JsPanelNav",
  "JsTitleBar",
  "JsTable",
  "JsInput",
  "JsInputCheckbox",
  "JsInputRadio",
  "JsForm",
] as const;

describe("Package Contract & Exports", () => {
  it("exports all 25 components plus provider and toast APIs", () => {
    expect(EXPECTED_COMPONENTS).toHaveLength(25);
    for (const name of EXPECTED_COMPONENTS) {
      expect(lib[name], `Missing export ${name}`).toBeDefined();
    }
    expect(lib.JsProvider).toBeDefined();
    expect(lib.useJsConfig).toBeDefined();
    expect(lib.JsToastProvider).toBeDefined();
    expect(lib.useToast).toBeDefined();
    expect(lib.JsPanelScrollContext).toBeDefined();
    expect(lib.useJsPanelRefreshScroll).toBeDefined();
    expect(lib.toast).toBeDefined();
    expect(typeof lib.toast.success).toBe("function");
  });

  it("configures package.json exports and React peerDependencies cleanly", () => {
    expect(pkg.name).toBe("@steelmasterj/js-components-react");
    expect(pkg.exports["."].import.types).toBe("./dist/index.d.ts");
    expect(pkg.exports["."].require.types).toBe("./dist/index.d.cts");
    expect(pkg.exports["./style.css"]).toBe("./dist/style.css");
    expect(pkg.exports["./styles/tokens.css"]).toBe("./dist/styles/tokens.css");
    expect(pkg.exports["./styles/base.css"]).toBe("./dist/styles/base.css");
    expect(pkg.peerDependencies.react).toBe(">=18.0.0");
    expect(pkg.peerDependencies["react-dom"]).toBe(">=18.0.0");
  });
});
