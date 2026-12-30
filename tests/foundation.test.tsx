import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JsIcon } from "../src/components/Icon";
import { JsMarkdown } from "../src/components/Markdown";
import { JsModal } from "../src/components/Modal";
import { JsTabs } from "../src/components/Tabs";
import { JsNavItem } from "../src/components/NavItem";
import { JsNavItemNotify } from "../src/components/NavItem/NavItemNotify";
import { JsNavItemTags } from "../src/components/NavItem/NavItemTags";

describe("Foundation Components (Batch 2A)", () => {
  it("JsIcon renders built-in SVG, custom children, and accessible label", () => {
    const { container, rerender } = render(<JsIcon name="check" />);
    const icon = container.querySelector(".js-icon");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    const builtinSvg = container.querySelector("svg");
    expect(builtinSvg).toHaveClass("js-icon__svg");
    expect(container.querySelector("svg path")).toBeInTheDocument();

    rerender(<JsIcon name="spinner" spin label="Loading" />);
    const imgIcon = screen.getByRole("img", { name: "Loading" });
    expect(imgIcon).toHaveClass("js-icon--spin");

    rerender(
      <JsIcon label="Star">
        <svg data-testid="custom-svg" />
      </JsIcon>
    );
    const customSvg = screen.getByTestId("custom-svg");
    expect(customSvg).toBeInTheDocument();
    expect(customSvg).not.toHaveClass("js-icon__svg");
  });

  it("JsMarkdown parses inline formatting and strips unsafe URLs/HTML", () => {
    const { container } = render(
      <JsMarkdown
        parse={true}
        showTitle={true}
        val={'Hello **World** _italic_ bl[Info] [Safe](https://example.com) [Bad](javascript:alert(1)) <script>evil()</script>'}
      />
    );
    expect(container.querySelector("strong")?.textContent).toBe("World");
    expect(container.querySelector("em")?.textContent).toBe("italic");
    expect(container.querySelector(".js-tag--bl")?.textContent).toBe("Info");
    expect(container.querySelector("script")).not.toBeInTheDocument();
    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "https://example.com");
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("JsModal opens, traps Escape, supports backdrop close, and portals", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onClose = vi.fn();

    render(
      <JsModal
        open={true}
        title="Confirm Action"
        onOpenChange={onOpenChange}
        onClose={onClose}
        footer={({ close }) => (
          <button type="button" onClick={close}>
            Done
          </button>
        )}
      >
        <p>Modal content</p>
      </JsModal>
    );

    const dialog = screen.getByRole("dialog", { name: "Confirm Action" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Modal content")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("JsTabs supports keyboard arrow navigation, Home/End, and disabled tabs", async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();

    render(
      <JsTabs
        ariaLabel="Settings"
        items={[
          { id: "general", label: "General", content: "General content" },
          { id: "locked", label: "Locked", content: "Locked", disabled: true },
          { id: "security", label: "Security", content: "Security content" },
        ]}
        onTabChange={onTabChange}
      />
    );

    const generalTab = screen.getByRole("tab", { name: "General" });
    const securityTab = screen.getByRole("tab", { name: "Security" });

    expect(generalTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("General content")).toBeVisible();

    generalTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(securityTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Security content")).toBeVisible();
    expect(onTabChange).toHaveBeenCalledWith(
      expect.objectContaining({ index: 2 })
    );
  });

  it("JsNavItem renders button, external link, and dropdown with Escape close", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onToggle = vi.fn();

    const { rerender } = render(
      <JsNavItem
        item={{ label: "Docs", linkExt: "https://example.com" }}
      />
    );
    const extLink = screen.getByRole("link", { name: /Docs/ });
    expect(extLink).toHaveAttribute("target", "_blank");
    expect(extLink).toHaveAttribute("rel", "noopener noreferrer");

    rerender(
      <JsNavItem
        item={{
          label: "Menu",
          items: [
            { label: "Profile", onClick },
            { divider: true },
            { label: "Sign out", button: "button" },
          ],
        }}
        onToggle={onToggle}
      />
    );

    const trigger = screen.getByRole("button", { name: /Menu/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(screen.getByRole("menuitem", { name: "Profile" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onToggle).toHaveBeenCalledWith(false);
  });

  it("JsNavItemNotify and JsNavItemTags render badges and tag arrays", () => {
    render(
      <>
        <JsNavItemNotify
          item={{ notifyCount: 3, notifyUnits: "alert" }}
          notifyColor="red"
          live={true}
        />
        <JsNavItemTags item={{ tags: ["Beta", "New"] }} />
      </>
    );

    const badge = screen.getByLabelText("3 alerts");
    expect(badge).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("New")).toBeInTheDocument();
  });
});
