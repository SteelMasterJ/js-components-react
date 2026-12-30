import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import {
  JsInputRadio,
  JsNavItem,
  JsPanel,
  JsProvider,
  JsTable,
  JsTitleBar,
  getBuiltinIconPath,
  type JsLinkComponentProps,
} from "../src/index";
import { resolveHref } from "../src/context/JsProvider";
import { sanitizeCssUrl } from "../src/utils/sanitize";
import { findInObject } from "../src/utils/search";

function DummyLink({ to, children, ...rest }: JsLinkComponentProps) {
  return (
    <a href={typeof to === "string" ? to : "#"} data-router-link="1" {...rest}>
      {children}
    </a>
  );
}

describe("Security & Utility Edge Cases", () => {
  it("blocks javascript:/data: URLs, unsafe object links, and CSS url() injection across components", () => {
    expect(resolveHref("javascript:alert(1)")).toBe("#");
    expect(resolveHref("data:text/html,<script>alert(1)</script>")).toBe("#");
    expect(resolveHref("/safe/path")).toBe("/safe/path");
    expect(sanitizeCssUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeCssUrl('https://cdn.example.com/a"\\b.png')).toBe(
      'url("https://cdn.example.com/a\\"\\\\b.png")'
    );

    const { container } = render(
      <JsProvider linkComponent={DummyLink}>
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
          caption={{ label: "Cap", link: { path: "javascript:alert(1)" } }}
          footer={{ label: "Foot", link: { pathname: "javascript:alert(1)" } }}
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
      </JsProvider>
    );

    expect(container.querySelector('a[href^="javascript:"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-router-link="1"]')).not.toBeInTheDocument();
    expect(container.querySelector(".js-panel__bg")).not.toBeInTheDocument();
    const swatchInput = container.querySelector(
      ".js-input-radio__native--dot"
    ) as HTMLInputElement;
    expect(swatchInput.style.backgroundImage).toBe("");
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
});
