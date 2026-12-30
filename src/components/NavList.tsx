import {
  forwardRef,
  useId,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { JsMarkdown } from "./Markdown";
import { JsNavItem } from "./NavItem";
import { JsBtnSplit } from "./BtnSplit";
import type {
  JsControlSize,
  JsDropSize,
  JsLinkComponent,
  JsNavItemData,
  JsParseMarkdown,
  JsTheme,
} from "../types";
import "./NavList.css";

interface NavListSection {
  header?: JsNavItemData;
  headerIndex?: number;
  entries: Array<{ subItem: JsNavItemData; index: number }>;
}

function groupSections(items: JsNavItemData[]): NavListSection[] {
  const sections: NavListSection[] = [];
  let current: NavListSection | null = null;
  items.forEach((subItem, index) => {
    if (subItem.header) {
      current = { header: subItem, headerIndex: index, entries: [] };
      sections.push(current);
    } else if (subItem.divider) {
      current = null;
      sections.push({ entries: [{ subItem, index }] });
    } else {
      if (!current) {
        current = { entries: [] };
        sections.push(current);
      }
      current.entries.push({ subItem, index });
    }
  });
  return sections;
}

export interface JsNavListProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "onClick"> {
  items?: JsNavItemData[];
  size?: JsControlSize;
  dropSize?: JsDropSize;
  parseMarkdown?: JsParseMarkdown;
  theme?: JsTheme;
  menu?: boolean;
  scrollable?: boolean;
  ariaLabel?: string;
  linkComponent?: JsLinkComponent;
  renderItem?: (ctx: { item: JsNavItemData; index: number }) => ReactNode;
  onSelect?: (item: JsNavItemData, event: ReactMouseEvent<HTMLElement>) => void;
  onClick?: (event: ReactMouseEvent<HTMLElement>, item: JsNavItemData) => void;
  className?: string;
}

export const JsNavList = forwardRef<HTMLDivElement, JsNavListProps>(
  function JsNavList(
    {
      items = [],
      size = "md",
      dropSize = "auto",
      parseMarkdown = "",
      theme = "dark",
      menu = false,
      scrollable = true,
      ariaLabel = "",
      linkComponent,
      renderItem,
      onSelect,
      onClick,
      className = "",
      ...rest
    },
    ref
  ) {
    const reactId = useId();
    const hasNonMenuWidgets = items.some((item) =>
      Boolean((item.split && Array.isArray(item.items)) || item.component)
    );
    const isMenuRole = Boolean(menu && !hasNonMenuWidgets && !renderItem);
    const hasNestedItems = items.some(
      (item) => Array.isArray(item.items) && item.items.length > 0 && !item.split
    );
    const shouldScroll = scrollable && !hasNestedItems;

    const shouldParseHeader = (subItem: JsNavItemData): boolean => {
      const pm =
        subItem.parseMarkdown !== undefined
          ? subItem.parseMarkdown
          : parseMarkdown;
      if (typeof pm === "boolean") return pm;
      return Boolean(String(pm || "").match(/header|\*/));
    };

    const normalizeItem = (subItem: JsNavItemData): JsNavItemData => {
      if (
        Array.isArray(subItem.items) &&
        subItem.items.length > 0 &&
        subItem.actionIcon === undefined
      ) {
        return { ...subItem, actionIcon: "caret-right" };
      }
      return subItem;
    };

    const handleSelect = (
      event: ReactMouseEvent<HTMLElement>,
      item: JsNavItemData
    ) => {
      onClick?.(event, item);
      onSelect?.(item, event);
    };

    const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
      if (!isMenuRole) return;
      if (
        event.key !== "ArrowDown" &&
        event.key !== "ArrowUp" &&
        event.key !== "Home" &&
        event.key !== "End"
      ) {
        return;
      }
      const menuItems = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>(
          '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])'
        )
      ).filter((el) => el.closest('[role="menu"]') === event.currentTarget);
      if (menuItems.length === 0) return;
      const activeIdx = menuItems.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      event.stopPropagation();

      if (event.key === "Home") {
        menuItems[0].focus();
      } else if (event.key === "End") {
        menuItems[menuItems.length - 1].focus();
      } else if (event.key === "ArrowDown") {
        menuItems[activeIdx >= 0 ? (activeIdx + 1) % menuItems.length : 0].focus();
      } else if (event.key === "ArrowUp") {
        menuItems[
          activeIdx >= 0
            ? (activeIdx - 1 + menuItems.length) % menuItems.length
            : menuItems.length - 1
        ].focus();
      }
    };

    const renderEntry = (subItem: JsNavItemData, i: number) => {
      const CustomComp = subItem.component;
      return (
        <li
          key={subItem.id != null ? String(subItem.id) : String(i)}
          role={isMenuRole ? "none" : undefined}
          className="js-nav-list__entry"
        >
          {subItem.header ? (
            <div className="js-nav-list__header">
              <JsMarkdown
                parse={shouldParseHeader(subItem)}
                val={subItem.label || ""}
              />
            </div>
          ) : subItem.divider ? (
            <hr
              className="js-nav-list__divider"
              role={isMenuRole ? "separator" : undefined}
            />
          ) : CustomComp ? (
            <div className="js-nav-list__custom">
              <CustomComp {...(subItem.props || {})} />
            </div>
          ) : subItem.split && Array.isArray(subItem.items) ? (
            <JsBtnSplit
              items={subItem.items}
              theme={theme === "dark" ? "light-text" : "dark-text"}
              size={
                (subItem.size as "xs" | "sm" | "md" | "lg") ||
                (size === "xl" ? "lg" : size)
              }
              grow={subItem.grow || "all"}
              spaced={Boolean(subItem.spaced)}
              dropRight={Boolean(subItem.dropRight)}
              dropSize={subItem.dropSize || dropSize || "auto"}
              dropTheme={theme}
              parseMarkdown={subItem.parseMarkdown || parseMarkdown}
              linkComponent={linkComponent}
              onClick={handleSelect}
            />
          ) : renderItem ? (
            renderItem({ item: subItem, index: i })
          ) : (
            <JsNavItem
              className={subItem.thumb ? "js-nav-list__thumb" : ""}
              itemRole={isMenuRole ? "menuitem" : ""}
              child={true}
              block={true}
              size={subItem.size || size}
              dropSize={subItem.dropSize || dropSize || "auto"}
              dropTheme={theme}
              parseMarkdown={subItem.parseMarkdown || parseMarkdown}
              item={normalizeItem(subItem)}
              theme={
                subItem.theme ||
                (theme === "dark" ? "light-text" : "dark-text")
              }
              linkComponent={linkComponent}
              onClick={handleSelect}
            />
          )}
        </li>
      );
    };

    const sections = isMenuRole ? groupSections(items) : null;

    return (
      <div
        {...rest}
        ref={ref}
        className={["js-nav-list", `js-nav-list--${theme}`, className]
          .filter(Boolean)
          .join(" ")}
      >
        <ul
          className={[
            "js-nav-list__items",
            shouldScroll ? "js-nav-list__items--scroll" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          role={isMenuRole ? "menu" : undefined}
          aria-label={ariaLabel || undefined}
          onKeyDown={handleMenuKeyDown}
        >
          {sections
            ? sections.map((section, sIdx) => {
                if (section.header) {
                  const hdrId = `js-nav-list-${reactId}-hdr-${section.headerIndex ?? sIdx}`;
                  return (
                    <li
                      key={
                        section.header.id != null
                          ? String(section.header.id)
                          : `sec-${sIdx}`
                      }
                      role="none"
                      className="js-nav-list__entry"
                    >
                      <div
                        id={hdrId}
                        className="js-nav-list__header"
                        aria-hidden="true"
                      >
                        <JsMarkdown
                          parse={shouldParseHeader(section.header)}
                          allowLinks={false}
                          val={section.header.label || ""}
                        />
                      </div>
                      {section.entries.length > 0 && (
                        <ul
                          className="js-nav-list__items"
                          role="group"
                          aria-labelledby={hdrId}
                        >
                          {section.entries.map(({ subItem, index }) =>
                            renderEntry(subItem, index)
                          )}
                        </ul>
                      )}
                    </li>
                  );
                }
                return section.entries.map(({ subItem, index }) =>
                  renderEntry(subItem, index)
                );
              })
            : items.map((subItem, i) => renderEntry(subItem, i))}
        </ul>
      </div>
    );
  }
);
