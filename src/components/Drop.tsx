import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { JsIcon, renderIconProp } from "./Icon";
import { JsNavList } from "./NavList";
import { JsTabs } from "./Tabs";
import { useControllableState } from "../hooks/useControllableState";
import { useIsomorphicLayoutEffect } from "../hooks/useIsomorphicLayoutEffect";
import { computeDropdownPlacement } from "../utils/position";
import type {
  JsDropSize,
  JsIconProp,
  JsLinkComponent,
  JsNavItemData,
  JsParseMarkdown,
  JsTabChangeDetail,
  JsTabItem,
  JsTheme,
} from "../types";
import "./Drop.css";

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

export interface JsDropTriggerProps {
  "aria-expanded": boolean;
  "aria-haspopup"?: "menu";
  "aria-controls": string;
  onClick: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
}

export interface JsDropProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {
  items?: JsNavItemData[];
  component?: ComponentType<Record<string, unknown>> | null;
  componentProps?: Record<string, unknown>;
  triggerLabel?: string;
  triggerIcon?: JsIconProp;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onSelect?: (item: JsNavItemData, event: ReactMouseEvent<HTMLElement>) => void;
  onTabChange?: (detail: JsTabChangeDetail) => void;
  right?: boolean;
  tabs?: boolean;
  tabSelected?: number;
  size?: JsDropSize;
  theme?: JsTheme;
  parseMarkdown?: JsParseMarkdown;
  closeOnSelect?: boolean;
  ariaLabel?: string;
  linkComponent?: JsLinkComponent;
  renderTrigger?: (ctx: {
    open: boolean;
    toggle: () => void;
    panelId: string;
    triggerProps: JsDropTriggerProps;
  }) => ReactNode;
  children?: ReactNode | ((ctx: { close: (opts?: { restoreFocus?: boolean }) => void }) => ReactNode);
  className?: string;
}

export const JsDrop = forwardRef<HTMLDivElement, JsDropProps>(function JsDrop(
  {
    items = [],
    component: DynamicComponent = null,
    componentProps,
    triggerLabel = "",
    triggerIcon = "",
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onOpen,
    onClose,
    onSelect,
    onTabChange,
    right = false,
    tabs = false,
    tabSelected = 0,
    size = "auto",
    theme = "dark",
    parseMarkdown = "",
    closeOnSelect = true,
    ariaLabel = "Dropdown menu",
    linkComponent,
    renderTrigger,
    children,
    className = "",
    onKeyDown,
    onBlur,
    ...rest
  },
  forwardedRef
) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const reactId = useId();
  const panelId = `js-drop-${reactId}`;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerWrapRef = useRef<HTMLDivElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const pendingFocusEdgeRef = useRef<"first" | "last" | null>(null);

  const [activeTab, setActiveTab] = useState<number | string>(tabSelected);
  const [panelOpenAbove, setPanelOpenAbove] = useState(false);
  const [panelAlignRight, setPanelAlignRight] = useState(Boolean(right));
  const [panelShiftX, setPanelShiftX] = useState(0);

  const isOpenRef = useRef(isOpen);
  const onOpenRef = useRef(onOpen);
  const onCloseRef = useRef(onClose);
  useIsomorphicLayoutEffect(() => {
    isOpenRef.current = isOpen;
    onOpenRef.current = onOpen;
    onCloseRef.current = onClose;
  }, [isOpen, onOpen, onClose]);

  const setCombinedRootRef = useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el;
      if (typeof forwardedRef === "function") {
        forwardedRef(el);
      } else if (forwardedRef) {
        forwardedRef.current = el;
      }
    },
    [forwardedRef]
  );

  useEffect(() => {
    setActiveTab(tabSelected);
  }, [tabSelected]);

  useEffect(() => {
    if (!isOpen) {
      setPanelAlignRight(Boolean(right));
      setPanelShiftX(0);
    }
  }, [right, isOpen]);

  const hasTrigger = Boolean(triggerLabel || renderTrigger);
  const panelVisible = hasTrigger ? isOpen : true;

  const hasNonMenuWidgets = items.some((item) =>
    Boolean((item.split && Array.isArray(item.items)) || item.component)
  );
  const isMenuPanel = Boolean(
    children == null &&
      !DynamicComponent &&
      !tabs &&
      items.length > 0 &&
      !hasNonMenuWidgets
  );

  const updatePlacement = useCallback(() => {
    if (!hasTrigger || !isOpenRef.current) return;
    const { openAbove, alignRight, shiftX } = computeDropdownPlacement(
      triggerWrapRef.current,
      panelRef.current,
      { preferRight: Boolean(right) }
    );
    setPanelOpenAbove(openAbove);
    setPanelAlignRight(alignRight);
    setPanelShiftX(shiftX);
  }, [hasTrigger, right]);

  const openPanel = useCallback(
    (focusEdge: "first" | "last" | null = null) => {
      if (isOpenRef.current) return;
      pendingFocusEdgeRef.current = focusEdge;
      setPanelOpenAbove(false);
      setPanelAlignRight(Boolean(right));
      setPanelShiftX(0);
      setIsOpen(true);
      onOpenRef.current?.();
    },
    [right, setIsOpen]
  );

  const closePanel = useCallback(
    ({ restoreFocus = false }: { restoreFocus?: boolean } = {}) => {
      if (!isOpenRef.current) return;
      setIsOpen(false);
      onCloseRef.current?.();
      if (restoreFocus) {
        const btn =
          triggerBtnRef.current ||
          triggerWrapRef.current?.querySelector<HTMLElement>(
            'button, a[href], [tabindex]:not([tabindex="-1"])'
          );
        btn?.focus();
      }
    },
    [setIsOpen]
  );

  const toggle = useCallback(() => {
    if (isOpenRef.current) {
      closePanel();
    } else {
      openPanel(null);
    }
  }, [closePanel, openPanel]);

  useEffect(() => {
    if (!isOpen || !pendingFocusEdgeRef.current) return;
    const edge = pendingFocusEdgeRef.current;
    pendingFocusEdgeRef.current = null;
    const menuItems = getEnabledMenuItems(panelRef.current);
    if (menuItems.length > 0) {
      (edge === "last" ? menuItems[menuItems.length - 1] : menuItems[0]).focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!hasTrigger || !isOpen || typeof window === "undefined") {
      setPanelOpenAbove(false);
      setPanelShiftX(0);
      return;
    }

    const raf = requestAnimationFrame(() => updatePlacement());

    const onDocClick = (event: MouseEvent) => {
      if (
        rootRef.current &&
        event.target instanceof Node &&
        !rootRef.current.contains(event.target)
      ) {
        closePanel();
      }
    };

    document.addEventListener("click", onDocClick);
    window.addEventListener("resize", updatePlacement, { passive: true });
    window.addEventListener("scroll", updatePlacement, {
      passive: true,
      capture: true,
    });

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onDocClick);
      window.removeEventListener("resize", updatePlacement);
      window.removeEventListener("scroll", updatePlacement, { capture: true });
    };
  }, [hasTrigger, isOpen, activeTab, updatePlacement, closePanel]);

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!isMenuPanel) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpenRef.current) {
        openPanel("first");
      } else {
        const menuItems = getEnabledMenuItems(panelRef.current);
        menuItems[0]?.focus();
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpenRef.current) {
        openPanel("last");
      } else {
        const menuItems = getEnabledMenuItems(panelRef.current);
        menuItems[menuItems.length - 1]?.focus();
      }
    }
  };

  const handleKeydown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "Escape" && hasTrigger && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closePanel({ restoreFocus: true });
    }
  };

  const handleBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    onBlur?.(event);
    if (!hasTrigger || !isOpen) return;
    const next = event.relatedTarget;
    if (
      rootRef.current &&
      next instanceof Node &&
      !rootRef.current.contains(next)
    ) {
      closePanel();
    }
  };

  const handleListSelect = (
    item: JsNavItemData,
    event: ReactMouseEvent<HTMLElement>
  ) => {
    onSelect?.(item, event);
    const hasSubItems = Array.isArray(item?.items) && item.items.length > 0;
    const isNavLink = Boolean(
      !item?.button &&
        !item?.onClick &&
        (item?.link || item?.route || item?.linkExt)
    );
    if (hasTrigger && closeOnSelect && !hasSubItems) {
      closePanel({ restoreFocus: !isNavLink });
    }
  };

  const renderedChildren =
    typeof children === "function" ? children({ close: closePanel }) : children;

  const triggerProps: JsDropTriggerProps = {
    "aria-expanded": isOpen,
    "aria-haspopup": isMenuPanel ? "menu" : undefined,
    "aria-controls": panelId,
    onClick: toggle,
    onKeyDown: handleTriggerKeyDown,
  };

  return (
    <div
      {...rest}
      ref={setCombinedRootRef}
      className={[
        "js-drop",
        hasTrigger ? "js-drop--triggered" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onKeyDown={handleKeydown}
      onBlur={handleBlur}
    >
      {hasTrigger && (
        <div ref={triggerWrapRef} className="js-drop__trigger-wrap">
          {renderTrigger ? (
            renderTrigger({ open: isOpen, toggle, panelId, triggerProps })
          ) : (
            <button
              ref={triggerBtnRef}
              type="button"
              className="js-drop__trigger"
              aria-expanded={isOpen}
              aria-haspopup={isMenuPanel ? "menu" : undefined}
              aria-controls={panelId}
              onClick={toggle}
              onKeyDown={handleTriggerKeyDown}
            >
              {renderIconProp(triggerIcon)}
              <span>{triggerLabel}</span>
              <JsIcon
                name="caret-down"
                className={[
                  "js-drop__caret",
                  isOpen ? "js-drop__caret--open" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              />
            </button>
          )}
        </div>
      )}

      {panelVisible && (
        <div
          id={panelId}
          ref={panelRef}
          className={[
            "js-drop__panel",
            `js-drop__panel--${size}`,
            `js-drop__panel--${theme}`,
            hasTrigger ? "js-drop__panel--floating" : "",
            panelAlignRight ? "js-drop__panel--right" : "",
            panelOpenAbove ? "js-drop__panel--above" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={
            hasTrigger && panelShiftX
              ? { transform: `translateX(${panelShiftX}px)` }
              : undefined
          }
          role={hasTrigger && !isMenuPanel ? "region" : undefined}
          aria-label={hasTrigger && !isMenuPanel ? ariaLabel : undefined}
        >
          {renderedChildren != null ? (
            renderedChildren
          ) : DynamicComponent ? (
            <DynamicComponent {...(componentProps || {})} />
          ) : tabs && items.length > 0 ? (
            <JsTabs
              value={activeTab}
              onValueChange={setActiveTab}
              items={items as unknown as JsTabItem[]}
              theme={theme}
              size="sm"
              parseMarkdown={parseMarkdown}
              ariaLabel={ariaLabel}
              onTabChange={(detail) => onTabChange?.(detail)}
              renderPanel={({ item: tab }) => (
                <JsNavList
                  theme={theme}
                  items={tab.items || []}
                  parseMarkdown={parseMarkdown}
                  menu={true}
                  linkComponent={linkComponent}
                  onSelect={handleListSelect}
                />
              )}
            />
          ) : items.length > 0 ? (
            <JsNavList
              theme={theme}
              items={items}
              parseMarkdown={parseMarkdown}
              menu={true}
              ariaLabel={ariaLabel}
              linkComponent={linkComponent}
              onSelect={handleListSelect}
            />
          ) : null}
        </div>
      )}
    </div>
  );
});
