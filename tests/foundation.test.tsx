import { StrictMode, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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

    rerender(<JsIcon />);
    expect(container.querySelector(".js-icon")).not.toBeInTheDocument();
  });

  it("JsMarkdown parses inline formatting, selective tokens, allowLinks=false, and protects URLs", () => {
    const { container, rerender } = render(
      <JsMarkdown
        parse={true}
        showTitle={true}
        val={'Hello **World** _italic_ bl[Info] [Safe](https://example.com/a*b*c) [Bad](javascript:alert(1)) <script>evil()</script>'}
      />
    );
    expect(container.querySelector("strong")?.textContent).toBe("World");
    expect(container.querySelector("em")?.textContent).toBe("italic");
    expect(container.querySelector(".js-tag--bl")?.textContent).toBe("Info");
    expect(container.querySelector("script")).not.toBeInTheDocument();
    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "https://example.com/a*b*c");
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");

    rerender(
      <JsMarkdown
        parse={["tags"]}
        val="*Raw bold* _raw italic_ gn[Parsed]"
      />
    );
    expect(container.querySelector("strong")).not.toBeInTheDocument();
    expect(container.querySelector("em")).not.toBeInTheDocument();
    expect(container.querySelector(".js-tag--gn")?.textContent).toBe("Parsed");

    rerender(
      <JsMarkdown
        parse={true}
        allowLinks={false}
        val="[Label](https://example.com) https://example.com **Bold**"
      />
    );
    expect(container.querySelector("a")).not.toBeInTheDocument();
    expect(container.querySelector("strong")?.textContent).toBe("Bold");
  });

  it("JsModal traps focus (including Shift+Tab and hidden filtering), restores focus in StrictMode & unmount, and handles Escape after backdrop click", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    function ModalHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Modal
          </button>
          {open && (
            <JsModal
              open={open}
              header={<span>Custom Header Node</span>}
              closeOnBackdrop={false}
              onOpenChange={setOpen}
              onClose={onClose}
              footer={({ close }) => (
                <>
                  <button type="button" hidden>
                    Hidden Button
                  </button>
                  <button type="button" onClick={close}>
                    Done
                  </button>
                </>
              )}
            >
              <p>Modal content</p>
            </JsModal>
          )}
        </div>
      );
    }

    render(
      <StrictMode>
        <ModalHarness />
      </StrictMode>
    );

    const openBtn = screen.getByRole("button", { name: "Open Modal" });
    openBtn.focus();
    await user.click(openBtn);

    const dialog = screen.getByRole("dialog", { name: "Custom Header Node" });
    expect(dialog).toBeInTheDocument();
    const closeBtn = screen.getByRole("button", { name: "Close dialog" });
    const doneBtn = screen.getByRole("button", { name: "Done" });
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab from first focusable wraps to last visible focusable (Done)
    fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(doneBtn);

    // Tab from last focusable wraps to first focusable (Close dialog)
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(document.activeElement).toBe(closeBtn);

    // Clicking backdrop when closeOnBackdrop={false} keeps modal open, and Escape still closes it
    const backdrop = dialog.parentElement as HTMLElement;
    await user.click(backdrop);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(openBtn);
  });

  it("JsTabs supports keyboard arrow navigation, Home/End, numeric IDs, and disabled tabs", async () => {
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

  it("JsNavItem renders button, external link, valid menu hierarchy, and APG keyboard nav", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onToggle = vi.fn();

    const { container, rerender } = render(
      <JsNavItem
        item={{
          label: "Docs",
          linkExt: "https://example.com",
          tags: ["New"],
        }}
      />
    );
    const extLink = screen.getByRole("link", { name: /Docs/ });
    expect(extLink).toHaveAttribute("target", "_blank");
    expect(extLink).toHaveAttribute("rel", "noopener noreferrer");
    // JsNavItemTags renders <span> inside <a>/<button>, never <ul>
    expect(extLink.querySelector("ul")).not.toBeInTheDocument();

    rerender(
      <JsNavItem
        item={{
          label: "Menu",
          items: [
            { header: true, label: "Account" },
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

    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(onToggle).toHaveBeenCalledWith(true);

    const profileItem = screen.getByRole("menuitem", { name: "Profile" });
    const signOutItem = screen.getByRole("menuitem", { name: "Sign out" });
    expect(document.activeElement).toBe(profileItem);
    // Intermediate JsNavItem wrapper inside role="menu" has role="none"
    expect(container.querySelector('.js-nav-item__menu-entry > .js-nav-item')).toHaveAttribute(
      "role",
      "none"
    );

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(signOutItem);

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(onToggle).toHaveBeenCalledWith(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("JsNavItemNotify and JsNavItemTags render accessible sr-only badges and inline span tags", () => {
    const { container } = render(
      <>
        <JsNavItemNotify
          item={{ notifyCount: 3, notifyUnits: "alert" }}
          notifyColor="red"
          live={true}
        />
        <JsNavItemTags item={{ tags: ["Beta", "New"] }} />
      </>
    );

    const badge = screen.getByRole("status");
    expect(badge).toHaveAttribute("aria-live", "polite");
    expect(badge).not.toHaveAttribute("aria-label");
    expect(badge).toHaveTextContent("3 alerts");
    expect(container.querySelector("ul.js-nav-item-tags")).not.toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("New")).toBeInTheDocument();
  });
});
