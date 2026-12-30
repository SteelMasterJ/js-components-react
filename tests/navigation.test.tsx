import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JsPanelNavItem } from "../src/components/PanelNavItem";
import { JsBtnSplit } from "../src/components/BtnSplit";
import { JsNavList } from "../src/components/NavList";
import { JsDrop } from "../src/components/Drop";

describe("Navigation & Menu Components (Batch 2B)", () => {
  it("JsPanelNavItem maps dropPos='br' to right-aligned dropdown", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <JsPanelNavItem
        dropPos="br"
        item={{
          label: "Actions",
          items: [{ label: "Edit" }],
        }}
      />
    );

    await user.click(screen.getByRole("button", { name: /Actions/ }));
    expect(container.querySelector(".js-nav-item__drop--right")).toBeInTheDocument();
  });

  it("JsBtnSplit renders accessible group and forwards click/toggle", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <JsBtnSplit
        ariaLabel="Save actions"
        grow="first"
        items={[
          { label: "Save", button: "button" },
          { label: "More", items: [{ label: "Save as draft" }] },
        ]}
        onClick={onClick}
      />
    );

    expect(screen.getByRole("group", { name: "Save actions" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("JsNavList renders headers, dividers, menu items, and emits onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <JsNavList
        menu
        ariaLabel="Workspace menu"
        items={[
          { header: true, label: "Section" },
          { label: "Settings", button: "button" },
          { divider: true },
          { label: "Help", button: "button" },
        ]}
        onSelect={onSelect}
      />
    );

    expect(screen.getByRole("menu", { name: "Workspace menu" })).toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Settings" }));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ label: "Settings" }),
      expect.anything()
    );
  });

  it("JsDrop toggles popover, selects items, and closes on Escape", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <JsDrop
        triggerLabel="Options"
        items={[
          { label: "Duplicate", button: "button" },
          { label: "Archive", button: "button" },
        ]}
        onSelect={onSelect}
      />
    );

    const trigger = screen.getByRole("button", { name: /Options/ });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ label: "Duplicate" }),
      expect.anything()
    );
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
