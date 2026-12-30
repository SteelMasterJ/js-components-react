// @vitest-environment node
import { describe, expect, it } from "vitest";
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
} from "../src/index";

describe("True Node SSR Smoke (no window/document)", () => {
  it("renders all 25 components via renderToString with real portal SSR guards", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");

    const html = renderToString(
      <JsProvider>
        <JsToastProvider>
          <JsIcon name="check" />
          <JsMarkdown parse={true} val="**Hello** gn[SSR]" />
          <JsAlert title="Notice" message="SSR ready" />
          <JsToast />
          <JsModal open title="SSR Dialog">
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
