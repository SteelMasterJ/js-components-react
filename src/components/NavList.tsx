import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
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

export interface JsNavListProps {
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

export function JsNavList({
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
}: JsNavListProps) {
  const hasNonMenuWidgets = items.some((item) =>
    Boolean((item.split && Array.isArray(item.items)) || item.component)
  );
  const isMenuRole = Boolean(menu && !hasNonMenuWidgets);
  const hasNestedItems = items.some(
    (item) => Array.isArray(item.items) && item.items.length > 0 && !item.split
  );
  const shouldScroll = scrollable && !hasNestedItems;

  const shouldParseHeader = (subItem: JsNavItemData): boolean => {
    const pm =
      subItem.parseMarkdown !== undefined ? subItem.parseMarkdown : parseMarkdown;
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

  return (
    <div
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
      >
        {items.map((subItem, i) => {
          const entryRole = !isMenuRole
            ? undefined
            : subItem.header
              ? "presentation"
              : "none";
          const CustomComp = subItem.component;

          return (
            <li
              key={subItem.id != null ? String(subItem.id) : String(i)}
              role={entryRole}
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
                <hr className="js-nav-list__divider" />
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
        })}
      </ul>
    </div>
  );
}
