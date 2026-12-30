import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JsPanelNavItem } from "../src/components/PanelNavItem";
import { JsNavItem } from "../src/components/NavItem";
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

  it("JsNavList renders headers, dividers, menu items, omits role=menu for renderItem, and emits onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    const { rerender } = render(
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

    rerender(
      <JsNavList
        menu
        ariaLabel="Custom list"
        items={[{ label: "Custom" }]}
        renderItem={({ item }) => <span>{item.label}</span>}
      />
    );
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("JsDrop toggles popover, supports Arrow/Escape keyboard nav, and selects items", async () => {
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
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");

    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const duplicate = screen.getByRole("menuitem", { name: "Duplicate" });
    const archive = screen.getByRole("menuitem", { name: "Archive" });
    expect(document.activeElement).toBe(duplicate);

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(archive);

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);

    await user.click(trigger);
    await user.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ label: "Duplicate" }),
      expect.anything()
    );
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("JsNavItem with itemRole='menuitem' closes submenu on ArrowLeft from inside the submenu", async () => {
    const user = userEvent.setup();

    render(
      <div role="menu" aria-label="Parent menu">
        <JsNavItem
          itemRole="menuitem"
          item={{
            label: "More",
            items: [{ label: "Sub action", button: "button" }],
          }}
        />
      </div>
    );

    const trigger = screen.getByRole("menuitem", { name: /More/ });
    trigger.focus();
    await user.keyboard("{ArrowRight}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const subItem = screen.getByRole("menuitem", { name: "Sub action" });
    expect(document.activeElement).toBe(subItem);

    await user.keyboard("{ArrowLeft}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(trigger);
  });
});
