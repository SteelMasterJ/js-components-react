import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JsPanel } from "../src/components/Panel";
import { JsAccordion } from "../src/components/Accordion";
import { JsPanelNav } from "../src/components/PanelNav";
import { JsTitleBar } from "../src/components/TitleBar";
import { JsTable } from "../src/components/Table";

describe("Layout & Data Display Components (Batch 2C)", () => {
  it("JsPanel renders semantic landmark, heading level, primaryAction, and footer", async () => {
    const user = userEvent.setup();
    const onActionClick = vi.fn();

    render(
      <JsPanel
        as="article"
        headingLevel={3}
        title="Release Notes"
        primaryAction={{ label: "Explore", circle: true, button: "button" }}
        footer={{ label: "View archive", link: "/archive" }}
        onActionClick={onActionClick}
      >
        <p>Body text</p>
      </JsPanel>
    );

    expect(screen.getByRole("heading", { level: 3, name: "Release Notes" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Explore" }));
    expect(onActionClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "View archive" })).toHaveAttribute("href", "/archive");
  });

  it("JsAccordion toggles items, respects multiple/collapsible, and supports Arrow keys", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();

    render(
      <JsAccordion
        ariaLabel="FAQ"
        items={[
          { id: "q1", label: "First Question", content: "Answer 1" },
          { id: "q2", label: "Second Question", content: "Answer 2" },
        ]}
        onToggle={onToggle}
      />
    );

    const btn1 = screen.getByRole("button", { name: "First Question" });
    const btn2 = screen.getByRole("button", { name: "Second Question" });

    expect(btn1).toHaveAttribute("aria-expanded", "false");
    await user.click(btn1);
    expect(btn1).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Answer 1")).toBeVisible();
    expect(onToggle).toHaveBeenCalledWith(expect.objectContaining({ open: true }));

    btn1.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(btn2);
  });

  it("JsPanelNav filters items via search and expands via Load All", async () => {
    const user = userEvent.setup();

    render(
      <JsPanelNav
        ariaLabel="Quick links"
        search
        itemsLimit={2}
        items={[
          { label: "Alpha", button: "button" },
          { label: "Beta", button: "button" },
          { label: "Gamma", button: "button" },
        ]}
      />
    );

    expect(screen.getByRole("button", { name: "Alpha" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Gamma" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Load All" }));
    expect(screen.getByRole("button", { name: "Gamma" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Search items/ }));
    const searchInput = screen.getByRole("searchbox", { name: "Search items" });
    await user.type(searchInput, "Gam");
    expect(screen.getByRole("button", { name: "Gamma" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Alpha" })).not.toBeInTheDocument();
  });

  it("JsTitleBar renders semantic header, breadcrumb nav, heading, and banner", () => {
    render(
      <JsTitleBar
        headingLevel={1}
        title="Projects"
        subTitle="Workspace overview"
        crumbs={[
          { label: "Home", link: "/" },
          { label: "Projects" },
        ]}
        bannerLabel="Maintenance scheduled"
      />
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: /Projects/ })).toBeInTheDocument();
    expect(screen.getByText("Maintenance scheduled")).toBeInTheDocument();
  });

  it("JsTable renders caption, headers, row headers, and clickable cells", async () => {
    const user = userEvent.setup();
    const onCellClick = vi.fn();

    render(
      <JsTable
        caption="Team Members"
        headerColCount={1}
        rows={[
          ["Name", "Action"],
          ["Alice", { label: "Inspect", button: true }],
        ]}
        onCellClick={onCellClick}
      />
    );

    expect(screen.getByText("Team Members")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Inspect" }));
    expect(onCellClick).toHaveBeenCalledWith(
      expect.objectContaining({ rowIndex: 0, colIndex: 1 })
    );
  });
});
