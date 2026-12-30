import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JsPanel } from "../src/components/Panel";
import { JsAccordion } from "../src/components/Accordion";
import { JsPanelNav } from "../src/components/PanelNav";
import { JsTitleBar } from "../src/components/TitleBar";
import { JsTable } from "../src/components/Table";

describe("Layout & Data Display Components (Batch 2C)", () => {
  it("JsPanel renders semantic landmark, safe banner defaults, non-link caption div, and CSS span token", async () => {
    const user = userEvent.setup();
    const onActionClick = vi.fn();

    const { container, rerender } = render(
      <JsPanel
        as="article"
        headingLevel={3}
        title="Release Notes"
        banner="Status notice"
        notify="Updated"
        span={2}
        caption={{ label: "Static caption" }}
        primaryAction={{ label: "Explore", circle: true, button: "button" }}
        footer={{ label: "View archive", link: "/archive" }}
        onActionClick={onActionClick}
      >
        <p>Body text</p>
      </JsPanel>
    );

    expect(screen.getByRole("heading", { level: 3, name: "Release Notes" })).toBeInTheDocument();
    expect(container.querySelector(".js-panel")).toHaveStyle("--js-panel-span: span 2");
    expect(container.querySelector(".js-panel__banner--dark")).not.toBeInTheDocument();
    expect(container.querySelector(".js-panel__notify--dark")).not.toBeInTheDocument();
    expect(container.querySelector("div.js-panel__caption")).toBeInTheDocument();
    expect(container.querySelector("a.js-panel__caption")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Explore" }));
    expect(onActionClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "View archive" })).toHaveAttribute("href", "/archive");

    rerender(
      <JsPanel as="div" title="Generic Box" scroll={false}>
        <p>Content</p>
      </JsPanel>
    );
    expect(container.querySelector("div.js-panel")).not.toHaveAttribute("aria-labelledby");
  });

  it("JsAccordion toggles items, respects multiple/collapsible, numeric IDs, and Arrow keys", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();

    const { rerender } = render(
      <JsAccordion
        ariaLabel="FAQ"
        multiple={true}
        collapsible={false}
        defaultValue={[2]}
        items={[
          { id: 2, label: "First Question", content: "Answer 1" },
          { id: 0, label: "Second Question", content: "Answer 2" },
        ]}
        onToggle={onToggle}
      />
    );

    expect(screen.getByRole("region", { name: "FAQ" })).toBeInTheDocument();
    const btn1 = screen.getByRole("button", { name: "First Question" });
    const btn2 = screen.getByRole("button", { name: "Second Question" });

    // Numeric ID 2 matched first item, not index 2
    expect(btn1).toHaveAttribute("aria-expanded", "true");
    expect(btn2).toHaveAttribute("aria-expanded", "false");

    // collapsible=false prevents closing the only open panel
    await user.click(btn1);
    expect(btn1).toHaveAttribute("aria-expanded", "true");

    // multiple=true allows opening second without closing first
    await user.click(btn2);
    expect(btn1).toHaveAttribute("aria-expanded", "true");
    expect(btn2).toHaveAttribute("aria-expanded", "true");
    expect(onToggle).toHaveBeenCalledWith(expect.objectContaining({ open: true }));

    btn1.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(btn2);

    rerender(
      <JsAccordion
        collapsible={true}
        items={[{ id: "only", label: "Only", content: "Body", open: true }]}
      />
    );
    expect(screen.getByRole("button", { name: "Only" })).toBeInTheDocument();
  });

  it("JsPanelNav filters items via search, exposes aria-pressed, and expands via Load All", async () => {
    const user = userEvent.setup();

    render(
      <JsPanelNav
        ariaLabel="Quick links"
        menu
        search
        itemsLimit={2}
        items={[
          { label: "Alpha", button: "button" },
          { label: "Beta", button: "button" },
          { label: "Gamma", button: "button" },
        ]}
      />
    );

    const listViewBtn = screen.getByRole("button", { name: "List View" });
    expect(listViewBtn).toHaveAttribute("aria-pressed", "false");
    await user.click(listViewBtn);
    expect(listViewBtn).toHaveAttribute("aria-pressed", "true");

    expect(screen.getByRole("button", { name: "Alpha" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Gamma" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Load All" }));
    expect(screen.getByRole("button", { name: "Gamma" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Search items/ }));
    const searchInput = screen.getByRole("searchbox", { name: "Search items" });
    await user.type(searchInput, "Gam");
    expect(screen.getByRole("button", { name: "Gamma" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Alpha" })).not.toBeInTheDocument();
    expect(screen.getByText(/items found/i)).toBeInTheDocument();
  });

  it("JsTitleBar renders semantic header, breadcrumb nav, heading, and non-nested dropdown", () => {
    const { container } = render(
      <JsTitleBar
        headingLevel={1}
        title="Projects"
        subTitle="Workspace overview"
        crumbs={[
          { label: "Home", link: "/" },
          { label: "Projects" },
        ]}
        drop={[{ label: "Project A", link: "/a" }]}
        bannerLabel="Maintenance scheduled"
      />
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    const h1 = screen.getByRole("heading", { level: 1, name: /Projects/ });
    expect(h1).toBeInTheDocument();
    // No block elements (div/ul) nested inside <h1>
    expect(h1.querySelector("div")).not.toBeInTheDocument();
    expect(container.querySelector(".js-title-bar__heading--drop")).toBeInTheDocument();
    expect(screen.getByText("Maintenance scheduled")).toBeInTheDocument();
  });

  it("JsTable renders caption, spanning scopes, scroll region, icon-only accessible cell, and clickable cells", async () => {
    const user = userEvent.setup();
    const onCellClick = vi.fn();

    const { container, rerender } = render(
      <JsTable
        caption="Team Members"
        headerColCount={1}
        rows={[
          [{ label: "Name" }, { label: "Details", span: 2 }],
          [
            { label: "Alice", rowspan: 2 },
            { label: "Inspect", button: true },
            { icon: "bell", button: true },
          ],
        ]}
        onCellClick={onCellClick}
      />
    );

    const region = screen.getByRole("region", { name: "Team Members" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(container.querySelector('th[scope="colgroup"]')).toBeInTheDocument();
    expect(container.querySelector('th[scope="rowgroup"]')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "bell" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Inspect" }));
    expect(onCellClick).toHaveBeenCalledWith(
      expect.objectContaining({ rowIndex: 0, colIndex: 1 })
    );

    rerender(
      <JsTable
        scroll={false}
        ariaLabel="Compact metrics"
        rows={[["Metric", "Value"], ["Latency", "12ms"]]}
      />
    );
    expect(screen.getByRole("table", { name: "Compact metrics" })).toBeInTheDocument();
  });
});
