import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { JsMarkdown } from "./Markdown";
import { JsTabs } from "./Tabs";
import { JsNavItemTags } from "./NavItem/NavItemTags";
import { JsNavItemIcon } from "./NavItem/NavItemIcon";
import { JsNavItemLabels } from "./NavItem/NavItemLabels";
import { JsNavItemNotify } from "./NavItem/NavItemNotify";
import { JsNavItemActions } from "./NavItem/NavItemActions";
import { resolveHref, useJsConfig } from "../context/JsProvider";
import { computeDropdownPlacement } from "../utils/position";
import type {
  JsDropSize,
  JsLinkComponent,
  JsNavItemData,
  JsNavItemTheme,
  JsNotifyColor,
  JsParseMarkdown,
  JsSize,
  JsTabItem,
  JsTheme,
} from "../types";
import "./NavItem.css";

const VALID_BUTTON_TYPES = new Set(["button", "submit", "reset"]);

export interface JsNavItemProps {
  item: JsNavItemData;
  size?: JsSize;
  active?: boolean;
  child?: boolean;
  itemRole?: string;
  disabled?: boolean;
  block?: boolean;
  wrap?: boolean;
  wrapLabel?: boolean;
  wrapSubLabel?: boolean;
  inset?: boolean;
  circle?: boolean;
  thumb?: boolean;
  theme?: JsNavItemTheme;
  parseMarkdown?: JsParseMarkdown;
  dropRight?: boolean;
  dropTabs?: boolean;
  dropTabSelected?: number;
  dropSize?: JsDropSize;
  dropTheme?: JsTheme;
  notifyColor?: JsNotifyColor;
  linkComponent?: JsLinkComponent;
  onClick?: (event: ReactMouseEvent<HTMLElement>, item: JsNavItemData) => void;
  onToggle?: (open: boolean) => void;
  tags?: ReactNode;
  icon?: ReactNode;
  notifyIcon?: ReactNode;
  action?: ReactNode | ((ctx: { item: JsNavItemData; action: string }) => ReactNode);
  renderDropdown?: (ctx: {
    items: JsNavItemData[];
    close: (opts?: { restoreFocus?: boolean }) => void;
  }) => ReactNode;
  className?: string;
  children?: ReactNode;
}

export const JsNavItem = forwardRef<HTMLElement, JsNavItemProps>(
  function JsNavItemInner(
    {
      item,
      size = "md",
      active = false,
      child = false,
      itemRole = "",
      disabled = false,
      block = false,
      wrap = false,
      wrapLabel = false,
      wrapSubLabel = false,
      inset = false,
      circle = false,
      thumb = false,
      theme = "light",
      parseMarkdown = "",
      dropRight = false,
      dropTabs = false,
      dropTabSelected = 0,
      dropSize = "auto",
      dropTheme = "dark",
      notifyColor = "orange",
      linkComponent: linkComponentProp,
      onClick,
      onToggle,
      tags,
      icon,
      notifyIcon,
      action,
      renderDropdown,
      className = "",
      children,
    },
    forwardedRef
  ) {
    const config = useJsConfig();
    const LinkComp = linkComponentProp ?? config.linkComponent;

    const reactId = useId();
    const dropdownId = `js-nav-drop-${reactId}`;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLElement | null>(null);
    const dropRef = useRef<HTMLDivElement | null>(null);

    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [dropOpenAbove, setDropOpenAbove] = useState(false);
    const [dropAlignRight, setDropAlignRight] = useState(
      Boolean(item.dropRight || dropRight)
    );
    const [activeDropTab, setActiveDropTab] = useState<number | string>(
      item.dropTabSelected ?? dropTabSelected ?? 0
    );

    const isDisabled = Boolean(item.disabled || disabled);
    const isActive = Boolean(item.active || active);
    const isCircle = Boolean(item.circle || circle);
    const isThumb = Boolean(item.thumb || thumb);
    const resolvedSize = item.size || size || "md";
    const resolvedTheme = item.theme || theme || "light";
    const hasDropdown = Boolean(
      Array.isArray(item.items) && item.items.length > 0
    );
    const hasNestedDropdowns =
      hasDropdown &&
      (item.items || []).some(
        (sub) => Array.isArray(sub.items) && sub.items.length > 0
      );
    const isDropTabs = Boolean(item.dropTabs || dropTabs);
    const resolvedDropSize = item.dropSize || dropSize || "auto";
    const resolvedDropTheme = item.dropTheme || dropTheme || "dark";
    const isExternal = Boolean(item.linkExt);
    const externalHref = item.linkExt || "";
    const resolvedTo = item.link || item.route || "";

    const isForcedButton = Boolean(item.button || item.onClick || hasDropdown);
    const resolvedTag: "button" | "a" | "link" = isForcedButton
      ? "button"
      : externalHref
        ? "a"
        : resolvedTo
          ? LinkComp
            ? "link"
            : "a"
          : "button";

    const resolvedButtonType: "button" | "submit" | "reset" =
      typeof item.button === "string" && VALID_BUTTON_TYPES.has(item.button)
        ? (item.button as "button" | "submit" | "reset")
        : "button";

    const hasTags = Boolean(
      tags != null ||
        (typeof item.tags === "string" && item.tags.length > 0) ||
        (Array.isArray(item.tags) && item.tags.length > 0)
    );

    const hasIconOrMedia = Boolean(
      icon != null || item.icon || item.img || item.number != null
    );

    const hasNotify = Boolean(
      notifyIcon != null ||
        (item.notifyCount ?? 0) > 0 ||
        item.notifyLabel ||
        item.notifyIcon
    );

    const hasAction =
      action != null
        ? true
        : item.actionIcon === false
          ? false
          : Boolean(
              item.actionIcon ||
                item.linkExt ||
                item.wait ||
                item.check ||
                item.arrow ||
                hasDropdown ||
                item.kabob
            );

    const updateDropdownPlacement = useCallback(() => {
      if (!triggerRef.current || !dropRef.current) return;
      const { openAbove, alignRight } = computeDropdownPlacement(
        triggerRef.current,
        dropRef.current,
        { preferRight: Boolean(item.dropRight || dropRight) }
      );
      setDropOpenAbove(openAbove);
      setDropAlignRight(alignRight);
    }, [item.dropRight, dropRight]);

    const closeDropdown = useCallback(
      ({ restoreFocus = false }: { restoreFocus?: boolean } = {}) => {
        setDropdownOpen((prev) => {
          if (!prev) return prev;
          onToggle?.(false);
          return false;
        });
        setDropOpenAbove(false);
        if (restoreFocus && triggerRef.current) {
          triggerRef.current.focus();
        }
      },
      [onToggle]
    );

    const openDropdown = useCallback(() => {
      if (!hasDropdown || isDisabled) return;
      setDropOpenAbove(false);
      setDropAlignRight(Boolean(item.dropRight || dropRight));
      setDropdownOpen(true);
      onToggle?.(true);
    }, [hasDropdown, isDisabled, item.dropRight, dropRight, onToggle]);

    const toggleDropdown = useCallback(() => {
      if (dropdownOpen) {
        closeDropdown();
      } else {
        openDropdown();
      }
    }, [dropdownOpen, closeDropdown, openDropdown]);

    useEffect(() => {
      if (!dropdownOpen) {
        setDropAlignRight(Boolean(item.dropRight || dropRight));
      }
    }, [item.dropRight, dropRight, dropdownOpen]);

    useEffect(() => {
      if (!dropdownOpen || typeof window === "undefined") return;
      const raf = requestAnimationFrame(() => updateDropdownPlacement());
      window.addEventListener("resize", updateDropdownPlacement, {
        passive: true,
      });
      window.addEventListener("scroll", updateDropdownPlacement, {
        passive: true,
        capture: true,
      });

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", updateDropdownPlacement);
        window.removeEventListener("scroll", updateDropdownPlacement, {
          capture: true,
        });
      };
    }, [dropdownOpen, activeDropTab, updateDropdownPlacement]);

    useEffect(() => {
      if (!dropdownOpen || typeof document === "undefined") return;
      const onDocClick = (event: MouseEvent) => {
        if (
          rootRef.current &&
          event.target instanceof Node &&
          !rootRef.current.contains(event.target)
        ) {
          closeDropdown();
        }
      };
      document.addEventListener("click", onDocClick);
      return () => {
        document.removeEventListener("click", onDocClick);
      };
    }, [dropdownOpen, closeDropdown]);

    const handleTriggerClick = (event: ReactMouseEvent<HTMLElement>) => {
      if (isDisabled) {
        event.preventDefault();
        return;
      }
      if (hasDropdown) {
        event.preventDefault();
        toggleDropdown();
      }
      if (typeof item.onClick === "function") {
        if (resolvedTag === "button" && resolvedButtonType === "button") {
          event.preventDefault();
        }
        item.onClick(event, item);
      }
      onClick?.(event, item);
    };

    const handleChildClick = (
      _event: ReactMouseEvent<HTMLElement>,
      subItem: JsNavItemData
    ) => {
      if (!subItem || !subItem.items || subItem.items.length === 0) {
        closeDropdown();
      }
    };

    const handleRootKeydown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape" && dropdownOpen) {
        event.stopPropagation();
        closeDropdown({ restoreFocus: true });
      }
    };

    const setCombinedTriggerRef = (el: HTMLElement | null) => {
      triggerRef.current = el;
      if (typeof forwardedRef === "function") {
        forwardedRef(el);
      } else if (forwardedRef) {
        forwardedRef.current = el;
      }
    };

    const childItemProps = (sub: JsNavItemData): JsNavItemData => {
      if (sub.items && sub.items.length > 0 && sub.actionIcon === undefined) {
        return { ...sub, actionIcon: "caret-right" };
      }
      return sub;
    };

    const triggerClasses = [
      "js-nav-item__trigger",
      isActive ? "js-nav-item__trigger--active" : "",
      item.tip ? "js-nav-item__trigger--tip" : "",
      item.tip ? `js-nav-item__trigger--tip-${item.tipPos || "tr"}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const triggerInner = (
      <>
        {hasTags && (
          <span className="js-nav-item__tags">
            {tags != null ? tags : <JsNavItemTags item={item} />}
          </span>
        )}

        {hasIconOrMedia && (
          <JsNavItemIcon
            item={item}
            circle={isCircle}
            thumb={isThumb}
            className="js-nav-item__media"
          >
            {icon}
          </JsNavItemIcon>
        )}

        {children}

        {(item.label || item.subLabel) && (
          <JsNavItemLabels
            item={item}
            parseMarkdown={parseMarkdown}
            wrap={wrap}
            wrapLabel={wrapLabel}
            wrapSubLabel={wrapSubLabel}
            className="js-nav-item__labels"
          />
        )}

        {hasNotify && (
          <JsNavItemNotify
            item={item}
            notifyColor={item.notifyColor || notifyColor}
            icon={notifyIcon}
            className="js-nav-item__notify"
          />
        )}

        {hasAction && (
          <JsNavItemActions item={item} className="js-nav-item__action">
            {typeof action === "function"
              ? ({ action: resolvedAct }) => action({ item, action: resolvedAct })
              : action}
          </JsNavItemActions>
        )}
      </>
    );

    const commonTriggerProps = {
      id: item.id != null ? String(item.id) : undefined,
      className: triggerClasses,
      "data-test-id": item.dataTestId || undefined,
      "data-tip": item.tip || undefined,
      title: item.tip || undefined,
      role: itemRole || undefined,
      "aria-haspopup": hasDropdown
        ? ((isDropTabs ? "true" : "menu") as "true" | "menu")
        : undefined,
      "aria-expanded": hasDropdown ? dropdownOpen : undefined,
      "aria-controls": hasDropdown ? dropdownId : undefined,
      onClick: handleTriggerClick,
    };

    const renderTrigger = () => {
      if (resolvedTag === "button") {
        return (
          <button
            {...commonTriggerProps}
            ref={setCombinedTriggerRef as (el: HTMLButtonElement | null) => void}
            type={resolvedButtonType}
            disabled={isDisabled}
          >
            {triggerInner}
          </button>
        );
      }

      if (resolvedTag === "link" && LinkComp && !isDisabled) {
        const hrefStr = resolveHref(resolvedTo);
        return (
          <LinkComp
            {...commonTriggerProps}
            to={resolvedTo}
            href={hrefStr}
            aria-current={isActive ? "page" : undefined}
          >
            {triggerInner}
          </LinkComp>
        );
      }

      const hrefVal = isDisabled
        ? undefined
        : externalHref || (resolvedTo ? resolveHref(resolvedTo) : undefined);

      return (
        <a
          {...commonTriggerProps}
          ref={setCombinedTriggerRef as (el: HTMLAnchorElement | null) => void}
          href={hrefVal}
          aria-disabled={isDisabled ? "true" : undefined}
          tabIndex={isDisabled ? -1 : undefined}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          aria-current={isActive ? "page" : undefined}
        >
          {triggerInner}
        </a>
      );
    };

    const renderMenuList = (
      listItems: JsNavItemData[],
      menuLabel: string
    ) => (
      <ul
        className="js-nav-item__menu-list"
        role="menu"
        aria-label={menuLabel}
      >
        {listItems.map((sub, idx) => (
          <li
            key={sub.id != null ? String(sub.id) : String(idx)}
            role={sub.header ? "presentation" : "none"}
            className="js-nav-item__menu-entry"
          >
            {sub.header ? (
              <span className="js-nav-item__menu-header">
                <JsMarkdown
                  parse={Boolean(item.parseMarkdown || parseMarkdown)}
                  val={sub.label || ""}
                />
              </span>
            ) : sub.divider ? (
              <hr className="js-nav-item__menu-divider" />
            ) : (
              <JsNavItem
                item={childItemProps(sub)}
                itemRole="menuitem"
                child={true}
                block={true}
                size={sub.size || "sm"}
                theme={
                  resolvedDropTheme === "dark" ? "light-text" : "dark-text"
                }
                dropTheme={resolvedDropTheme}
                dropSize={resolvedDropSize}
                parseMarkdown={
                  sub.parseMarkdown || item.parseMarkdown || parseMarkdown
                }
                linkComponent={linkComponentProp}
                onClick={handleChildClick}
              />
            )}
          </li>
        ))}
      </ul>
    );

    const rootClasses = [
      "js-nav-item",
      `js-nav-item--${resolvedSize}`,
      `js-nav-item--${isDisabled ? "disabled" : resolvedTheme}`,
      Boolean(item.inset || inset) ? "js-nav-item--inset" : "",
      isCircle ? "js-nav-item--circle" : "",
      isThumb ? "js-nav-item--thumb" : "",
      Boolean(item.block || block) ? "js-nav-item--block" : "",
      dropdownOpen ? "js-nav-item--open" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div ref={rootRef} className={rootClasses} onKeyDown={handleRootKeydown}>
        {renderTrigger()}

        {hasDropdown && dropdownOpen && (
          <div
            id={dropdownId}
            ref={dropRef}
            className={[
              "js-nav-item__drop",
              `js-nav-item__drop--${resolvedDropSize}`,
              `js-nav-item__drop--${resolvedDropTheme}`,
              dropAlignRight ? "js-nav-item__drop--right" : "",
              dropOpenAbove ? "js-nav-item__drop--above" : "",
              !hasNestedDropdowns ? "js-nav-item__drop--scrollable" : "",
              child ? "js-nav-item__drop--child" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            role={isDropTabs ? "region" : undefined}
            aria-label={
              isDropTabs
                ? item.label
                  ? `${item.label} menu`
                  : "Submenu"
                : undefined
            }
          >
            {renderDropdown ? (
              renderDropdown({
                items: item.items || [],
                close: closeDropdown,
              })
            ) : isDropTabs ? (
              <JsTabs
                value={activeDropTab}
                onValueChange={setActiveDropTab}
                items={(item.items || []) as unknown as JsTabItem[]}
                theme={resolvedDropTheme}
                size="sm"
                parseMarkdown={Boolean(item.parseMarkdown || parseMarkdown)}
                ariaLabel={item.label ? `${item.label} tabs` : "Menu tabs"}
                renderPanel={({ item: tab }) =>
                  renderMenuList(
                    tab.items || [],
                    tab.label ? `${tab.label} menu` : "Submenu"
                  )
                }
              />
            ) : (
              renderMenuList(
                item.items || [],
                item.label ? `${item.label} menu` : "Submenu"
              )
            )}
          </div>
        )}
      </div>
    );
  }
);

JsNavItem.displayName = "JsNavItem";
