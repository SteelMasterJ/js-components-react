import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import {
  JsAccordion,
  JsAlert,
  JsBtnSplit,
  JsDrop,
  JsForm,
  JsIcon,
  JsInput,
  JsInputCheckbox,
  JsInputRadio,
  JsMarkdown,
  JsModal,
  JsNavItem,
  JsNavItemActions,
  JsNavItemIcon,
  JsNavItemLabels,
  JsNavItemNotify,
  JsNavItemTags,
  JsNavList,
  JsPanel,
  JsPanelNav,
  JsPanelNavItem,
  JsProvider,
  JsTable,
  JsTabs,
  JsTitleBar,
  JsToast,
  JsToastProvider,
  getBuiltinIconPath,
} from "../src/index";
import { resolveHref } from "../src/context/JsProvider";
import { sanitizeCssUrl } from "../src/utils/sanitize";
import { findInObject } from "../src/utils/search";

describe("Security, Utility Edge Cases & SSR Smoke", () => {
  it("blocks javascript:/data: URLs and CSS url() injection across components", () => {
    expect(resolveHref("javascript:alert(1)")).toBe("#");
    expect(resolveHref("data:text/html,<script>alert(1)</script>")).toBe("#");
    expect(resolveHref("/safe/path")).toBe("/safe/path");
    expect(sanitizeCssUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeCssUrl('https://cdn.example.com/a"\\b.png')).toBe(
      'url("https://cdn.example.com/a\\"\\\\b.png")'
    );

    const { container } = render(
      <div>
        <JsNavItem item={{ label: "Evil", linkExt: "javascript:alert(1)" }} />
        <JsTitleBar
          title="Safe"
          crumbs={[
            { label: "Bad", link: "javascript:alert(1)" },
            { label: "Current" },
          ]}
        />
        <JsPanel
          title="Bg"
          backgroundImage="javascript:alert(1)"
          caption={{ label: "Cap", linkExt: "javascript:alert(1)" }}
          footer={{ label: "Foot", linkExt: "javascript:alert(1)" }}
        >
          Body
        </JsPanel>
        <JsTable
          rows={[
            ["Link"],
            [{ label: "XSS", linkExt: "javascript:alert(1)" }],
          ]}
        />
        <JsInputRadio
          label="Swatches"
          dots
          items={[{ label: "Bad", value: "b", img: "javascript:alert(1)" }]}
        />
      </div>
    );

    expect(container.querySelector('a[href^="javascript:"]')).not.toBeInTheDocument();
    expect(container.querySelector(".js-panel__bg")).not.toBeInTheDocument();
  });

  it("handles circular references, searchableProperties filtering, numbers, and prototype keys safely", () => {
    const circular: Record<string, unknown> = {
      label: "Alpha",
      count: 42,
      secret: { label: "top-secret" },
    };
    circular.self = circular;

    expect(findInObject(circular, "missing")).toBe(false);
    expect(findInObject(circular, "top-secret", ["label"])).toBe(false);
    expect(findInObject(circular, "42", ["count"])).toBe(true);
    expect(getBuiltinIconPath("toString")).toBeNull();
    expect(getBuiltinIconPath("constructor")).toBeNull();
    expect(getBuiltinIconPath("check")).toBeTruthy();
  });

  it("renders all 25 components via react-dom/server renderToString without throwing", () => {
    const html = renderToString(
      <JsProvider>
        <JsToastProvider>
          <JsIcon name="check" />
          <JsMarkdown parse={true} val="**Hello** gn[SSR]" />
          <JsAlert title="Notice" message="SSR ready" />
          <JsToast disableTeleport />
          <JsModal open disableTeleport title="SSR Dialog">
            <p>Modal body</p>
          </JsModal>
          <JsTabs items={[{ id: "a", label: "Tab A", content: "Body A" }]} />
          <JsNavItem item={{ label: "Home", link: "/" }} />
          <JsNavItemActions item={{ arrow: true }} />
          <JsNavItemIcon item={{ icon: "bell" }} />
          <JsNavItemLabels item={{ label: "Label", subLabel: "Sub" }} />
          <JsNavItemNotify item={{ notifyCount: 2 }} />
          <JsNavItemTags item={{ tags: ["SSR"] }} />
          <JsPanelNavItem item={{ label: "Panel Action", button: "button" }} />
          <JsBtnSplit items={[{ label: "One", button: "button" }]} />
          <JsNavList items={[{ label: "List Item", link: "/item" }]} />
          <JsDrop triggerLabel="Menu" items={[{ label: "Action", button: "button" }]} />
          <JsPanel title="Panel">Panel body</JsPanel>
          <JsAccordion items={[{ id: "1", label: "Item", content: "Content" }]} />
          <JsPanelNav items={[{ label: "Link", link: "/l" }]} />
          <JsTitleBar title="SSR Page" />
          <JsTable rows={[["Col"], ["Val"]]} />
          <JsInput label="Name" defaultValue="Ada" />
          <JsInputCheckbox label="Check" defaultValue={true} />
          <JsInputRadio
            label="Choice"
            defaultValue="a"
            items={[{ label: "A", value: "a" }]}
          />
          <JsForm defaultSchema={{ items: [{ name: "x", label: "X", value: "" }] }} />
        </JsToastProvider>
      </JsProvider>
    );

    expect(html).toContain("SSR Page");
    expect(html).toContain("SSR Dialog");
    expect(html).toContain("js-toast-region");
  });
});
