import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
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
import {
  resolveHref,
  resolveSafeHref,
  useJsConfig,
} from "../context/JsProvider";
import { useIsomorphicLayoutEffect } from "../hooks/useIsomorphicLayoutEffect";
import { computeDropdownPlacement } from "../utils/position";
import { isSafeUrl } from "../utils/sanitize";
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

function getEnabledMenuItems(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const menuEl = container.matches('[role="menu"]')
    ? container
    : container.querySelector<HTMLElement>('[role="menu"]');
  if (!menuEl) return [];
  return Array.from(
    menuEl.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])'
    )
  ).filter((el) => el.closest('[role="menu"]') === menuEl);
}

interface MenuSection {
  header?: JsNavItemData;
  headerIndex?: number;
  entries: Array<{ sub: JsNavItemData; idx: number }>;
}

function groupMenuSections(listItems: JsNavItemData[]): MenuSection[] {
  const sections: MenuSection[] = [];
  let current: MenuSection | null = null;
  listItems.forEach((sub, idx) => {
    if (sub.header) {
      current = { header: sub, headerIndex: idx, entries: [] };
      sections.push(current);
    } else if (sub.divider) {
      current = null;
      sections.push({ entries: [{ sub, idx }] });
    } else {
      if (!current) {
        current = { entries: [] };
        sections.push(current);
      }
      current.entries.push({ sub, idx });
    }
  });
  return sections;
}

export interface JsNavItemProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onClick" | "onToggle" | "children"> {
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
      onKeyDown,
      onBlur,
      ...rest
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
    const pendingFocusEdgeRef = useRef<"first" | "last" | null>(null);

    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [dropOpenAbove, setDropOpenAbove] = useState(false);
    const [dropAlignRight, setDropAlignRight] = useState(
      Boolean(item.dropRight || dropRight)
    );
    const [dropShiftX, setDropShiftX] = useState(0);
    const [activeDropTab, setActiveDropTab] = useState<number | string>(
      item.dropTabSelected ?? dropTabSelected ?? 0
    );

    const dropdownOpenRef = useRef(dropdownOpen);
    const onToggleRef = useRef(onToggle);
    useIsomorphicLayoutEffect(() => {
      dropdownOpenRef.current = dropdownOpen;
      onToggleRef.current = onToggle;
    }, [dropdownOpen, onToggle]);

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
    const externalHref = item.linkExt || "";
    const isExternal = Boolean(externalHref);
    const safeExternalHref =
      externalHref && isSafeUrl(externalHref) ? externalHref.trim() : "";
    const resolvedTo = item.link || item.route || "";
    const hasUnsafeExternal = Boolean(externalHref && !safeExternalHref);
    const hasUnsafeInternal = Boolean(
      resolvedTo &&
        ((typeof resolvedTo === "string" && !isSafeUrl(resolvedTo)) ||
          (typeof resolvedTo === "object" &&
            resolvedTo !== null &&
            ((typeof resolvedTo.path === "string" && !isSafeUrl(resolvedTo.path)) ||
              (typeof resolvedTo.pathname === "string" &&
                !isSafeUrl(resolvedTo.pathname)))))
    );

    const isForcedButton = Boolean(item.button || item.onClick || hasDropdown);
    const resolvedTag: "button" | "a" | "link" | "span" = isForcedButton
      ? "button"
      : isExternal
        ? hasUnsafeExternal
          ? "span"
          : "a"
        : resolvedTo
          ? hasUnsafeInternal
            ? "span"
            : LinkComp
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
      if (
        typeof window !== "undefined" &&
        window.getComputedStyle(dropRef.current).position === "static"
      ) {
        setDropOpenAbove(false);
        setDropShiftX(0);
        return;
      }
      const { openAbove, alignRight, shiftX } = computeDropdownPlacement(
        triggerRef.current,
        dropRef.current,
        { preferRight: Boolean(item.dropRight || dropRight) }
      );
      setDropOpenAbove(openAbove);
      setDropAlignRight(alignRight);
      setDropShiftX(shiftX);
    }, [item.dropRight, dropRight]);

    const closeDropdown = useCallback(
      ({ restoreFocus = false }: { restoreFocus?: boolean } = {}) => {
        if (!dropdownOpenRef.current) return;
        dropdownOpenRef.current = false;
        setDropdownOpen(false);
        setDropOpenAbove(false);
        setDropShiftX(0);
        onToggleRef.current?.(false);
        if (restoreFocus && triggerRef.current) {
          triggerRef.current.focus();
        }
      },
      []
    );

    const openDropdown = useCallback(
      (focusEdge: "first" | "last" | null = null) => {
        if (!hasDropdown || isDisabled || dropdownOpenRef.current) return;
        pendingFocusEdgeRef.current = focusEdge;
        dropdownOpenRef.current = true;
        setDropOpenAbove(false);
        setDropAlignRight(Boolean(item.dropRight || dropRight));
        setDropShiftX(0);
        setDropdownOpen(true);
        onToggleRef.current?.(true);
      },
      [hasDropdown, isDisabled, item.dropRight, dropRight]
    );

    const toggleDropdown = useCallback(() => {
      if (dropdownOpenRef.current) {
        closeDropdown();
      } else {
        openDropdown(null);
      }
    }, [closeDropdown, openDropdown]);

    useEffect(() => {
      if (!dropdownOpen) {
        setDropAlignRight(Boolean(item.dropRight || dropRight));
        setDropShiftX(0);
      }
    }, [item.dropRight, dropRight, dropdownOpen]);

    useEffect(() => {
      if (!dropdownOpen || !pendingFocusEdgeRef.current) return;
      const edge = pendingFocusEdgeRef.current;
      pendingFocusEdgeRef.current = null;
      const menuItems = getEnabledMenuItems(dropRef.current);
      if (menuItems.length > 0) {
        (edge === "last" ? menuItems[menuItems.length - 1] : menuItems[0]).focus();
      }
    }, [dropdownOpen]);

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

    const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
      if (!hasDropdown || isDisabled || isDropTabs || renderDropdown) return;
      if (itemRole === "menuitem") {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          event.stopPropagation();
          if (!dropdownOpenRef.current) {
            openDropdown("first");
          } else {
            const menuItems = getEnabledMenuItems(dropRef.current);
            menuItems[0]?.focus();
          }
        } else if (event.key === "ArrowLeft" && dropdownOpenRef.current) {
          event.preventDefault();
          event.stopPropagation();
          closeDropdown({ restoreFocus: true });
        }
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!dropdownOpenRef.current) {
          openDropdown("first");
        } else {
          const menuItems = getEnabledMenuItems(dropRef.current);
          menuItems[0]?.focus();
        }
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!dropdownOpenRef.current) {
          openDropdown("last");
        } else {
          const menuItems = getEnabledMenuItems(dropRef.current);
          menuItems[menuItems.length - 1]?.focus();
        }
      }
    };

    const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
      if (
        event.key === "ArrowLeft" &&
        (child || itemRole === "menuitem") &&
        dropdownOpenRef.current
      ) {
        event.preventDefault();
        event.stopPropagation();
        closeDropdown({ restoreFocus: true });
        return;
      }
      if (
        event.key !== "ArrowDown" &&
        event.key !== "ArrowUp" &&
        event.key !== "Home" &&
        event.key !== "End"
      ) {
        return;
      }
      const menuItems = getEnabledMenuItems(event.currentTarget);
      if (menuItems.length === 0) return;
      const activeIdx = menuItems.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      event.stopPropagation();

      if (event.key === "Home") {
        menuItems[0].focus();
      } else if (event.key === "End") {
        menuItems[menuItems.length - 1].focus();
      } else if (event.key === "ArrowDown") {
        const next = activeIdx >= 0 ? (activeIdx + 1) % menuItems.length : 0;
        menuItems[next].focus();
      } else if (event.key === "ArrowUp") {
        const prev =
          activeIdx >= 0
            ? (activeIdx - 1 + menuItems.length) % menuItems.length
            : menuItems.length - 1;
        menuItems[prev].focus();
      }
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
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === "Escape" && dropdownOpen) {
        event.preventDefault();
        event.stopPropagation();
        closeDropdown({ restoreFocus: true });
      }
    };

    const handleRootBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
      onBlur?.(event);
      if (!dropdownOpen) return;
      const next = event.relatedTarget;
      if (
        rootRef.current &&
        next instanceof Node &&
        !rootRef.current.contains(next)
      ) {
        closeDropdown();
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

    const isMenuDropdown = hasDropdown && !isDropTabs && !renderDropdown;
    const resolvedAriaExpanded = hasDropdown
      ? dropdownOpen
      : item.ariaExpanded;
    const resolvedAriaControls = hasDropdown ? dropdownId : item.ariaControls;
    const hasVisibleLabel = Boolean(
      item.label ||
        item.subLabel ||
        children != null ||
        item.iconLabel ||
        item.number != null
    );
    const resolvedAriaLabel =
      item.ariaLabel || (!hasVisibleLabel && item.tip ? item.tip : undefined);

    const commonTriggerProps = {
      id: item.id != null ? String(item.id) : undefined,
      className: triggerClasses,
      "data-test-id": item.dataTestId || undefined,
      "data-tip": item.tip || undefined,
      title: undefined as string | undefined,
      role: itemRole || undefined,
      "aria-label": resolvedAriaLabel,
      "aria-haspopup": isMenuDropdown ? ("menu" as const) : undefined,
      "aria-expanded": resolvedAriaExpanded,
      "aria-controls": resolvedAriaControls,
      onClick: handleTriggerClick,
      onKeyDown: handleTriggerKeyDown,
    };

    const renderTrigger = () => {
      if (resolvedTag === "span") {
        return (
          <span
            id={commonTriggerProps.id}
            ref={setCombinedTriggerRef as (el: HTMLSpanElement | null) => void}
            className={triggerClasses}
            data-test-id={commonTriggerProps["data-test-id"]}
            aria-disabled="true"
          >
            {triggerInner}
          </span>
        );
      }

      if (resolvedTag === "button") {
        return (
          <button
            {...commonTriggerProps}
            ref={setCombinedTriggerRef as (el: HTMLButtonElement | null) => void}
            type={resolvedButtonType}
            disabled={isDisabled}
            aria-pressed={item.ariaPressed}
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
        : safeExternalHref ||
          (resolvedTo ? resolveSafeHref(resolvedTo) ?? "#" : undefined);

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

    const renderMenuEntry = (sub: JsNavItemData, idx: number) => (
      <li
        key={sub.id != null ? String(sub.id) : String(idx)}
        role="none"
        className="js-nav-item__menu-entry"
      >
        {sub.divider ? (
          <hr className="js-nav-item__menu-divider" role="separator" />
        ) : (
          <JsNavItem
            item={childItemProps(sub)}
            itemRole="menuitem"
            child={true}
            block={true}
            size={sub.size || "sm"}
            theme={resolvedDropTheme === "dark" ? "light-text" : "dark-text"}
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
    );

    const renderMenuList = (
      listItems: JsNavItemData[],
      menuLabel: string
    ) => {
      const sections = groupMenuSections(listItems);
      return (
        <ul
          className="js-nav-item__menu-list"
          role="menu"
          aria-label={menuLabel}
          onKeyDown={handleMenuKeyDown}
        >
          {sections.map((section, sIdx) => {
            if (section.header) {
              const hdrId = `${dropdownId}-hdr-${section.headerIndex ?? sIdx}`;
              return (
                <li
                  key={
                    section.header.id != null
                      ? String(section.header.id)
                      : `sec-${sIdx}`
                  }
                  role="none"
                  className="js-nav-item__menu-entry"
                >
                  <span
                    id={hdrId}
                    className="js-nav-item__menu-header"
                    aria-hidden="true"
                  >
                    <JsMarkdown
                      parse={Boolean(item.parseMarkdown || parseMarkdown)}
                      allowLinks={false}
                      val={section.header.label || ""}
                    />
                  </span>
                  {section.entries.length > 0 && (
                    <ul
                      className="js-nav-item__menu-list"
                      role="group"
                      aria-labelledby={hdrId}
                    >
                      {section.entries.map(({ sub, idx }) =>
                        renderMenuEntry(sub, idx)
                      )}
                    </ul>
                  )}
                </li>
              );
            }
            return section.entries.map(({ sub, idx }) =>
              renderMenuEntry(sub, idx)
            );
          })}
        </ul>
      );
    };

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
      <div
        {...rest}
        ref={rootRef}
        className={rootClasses}
        role={itemRole ? "none" : rest.role}
        onKeyDown={handleRootKeydown}
        onBlur={handleRootBlur}
      >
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
            style={
              dropShiftX
                ? { transform: `translateX(${dropShiftX}px)` }
                : undefined
            }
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
                parseMarkdown={item.parseMarkdown ?? parseMarkdown}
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
