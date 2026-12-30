import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { JsIcon, renderIconProp } from "./Icon";
import { JsNavList } from "./NavList";
import { JsTabs } from "./Tabs";
import { useControllableState } from "../hooks/useControllableState";
import { computeDropdownPlacement } from "../utils/position";
import type {
  JsIconProp,
  JsLinkComponent,
  JsNavItemData,
  JsParseMarkdown,
  JsTabChangeDetail,
  JsTabItem,
  JsTheme,
} from "../types";
import "./Drop.css";

export interface JsDropProps {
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
  size?: "auto" | "sm" | "md" | "lg";
  theme?: JsTheme;
  parseMarkdown?: JsParseMarkdown;
  closeOnSelect?: boolean;
  ariaLabel?: string;
  linkComponent?: JsLinkComponent;
  renderTrigger?: (ctx: {
    open: boolean;
    toggle: () => void;
    panelId: string;
  }) => ReactNode;
  children?: ReactNode | ((ctx: { close: (opts?: { restoreFocus?: boolean }) => void }) => ReactNode);
  className?: string;
}

export function JsDrop({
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
}: JsDropProps) {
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

  const [activeTab, setActiveTab] = useState<number | string>(tabSelected);
  const [panelOpenAbove, setPanelOpenAbove] = useState(false);
  const [panelAlignRight, setPanelAlignRight] = useState(Boolean(right));

  useEffect(() => {
    setActiveTab(tabSelected);
  }, [tabSelected]);

  useEffect(() => {
    if (!isOpen) {
      setPanelAlignRight(Boolean(right));
    }
  }, [right, isOpen]);

  const hasTrigger = Boolean(triggerLabel || renderTrigger);
  const panelVisible = hasTrigger ? isOpen : true;

  const updatePlacement = useCallback(() => {
    if (!hasTrigger || !isOpen) return;
    const { openAbove, alignRight } = computeDropdownPlacement(
      triggerWrapRef.current,
      panelRef.current,
      { preferRight: Boolean(right) }
    );
    setPanelOpenAbove(openAbove);
    setPanelAlignRight(alignRight);
  }, [hasTrigger, isOpen, right]);

  const openPanel = useCallback(() => {
    if (isOpen) return;
    setPanelOpenAbove(false);
    setPanelAlignRight(Boolean(right));
    setIsOpen(true);
    onOpen?.();
  }, [isOpen, right, setIsOpen, onOpen]);

  const closePanel = useCallback(
    ({ restoreFocus = false }: { restoreFocus?: boolean } = {}) => {
      if (!isOpen) return;
      setIsOpen(false);
      onClose?.();
      if (restoreFocus) {
        const btn =
          triggerBtnRef.current ||
          triggerWrapRef.current?.querySelector<HTMLElement>(
            'button, a[href], [tabindex]:not([tabindex="-1"])'
          );
        btn?.focus();
      }
    },
    [isOpen, setIsOpen, onClose]
  );

  const toggle = useCallback(() => {
    if (isOpen) {
      closePanel();
    } else {
      openPanel();
    }
  }, [isOpen, closePanel, openPanel]);

  useEffect(() => {
    if (!hasTrigger || !isOpen || typeof window === "undefined") {
      setPanelOpenAbove(false);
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

  const handleKeydown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && hasTrigger && isOpen) {
      event.stopPropagation();
      closePanel({ restoreFocus: true });
    }
  };

  const handleListSelect = (
    item: JsNavItemData,
    event: ReactMouseEvent<HTMLElement>
  ) => {
    onSelect?.(item, event);
    const hasSubItems = Array.isArray(item?.items) && item.items.length > 0;
    if (hasTrigger && closeOnSelect && !hasSubItems) {
      closePanel();
    }
  };

  const renderedChildren =
    typeof children === "function" ? children({ close: closePanel }) : children;

  return (
    <div
      ref={rootRef}
      className={[
        "js-drop",
        hasTrigger ? "js-drop--triggered" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onKeyDown={handleKeydown}
    >
      {hasTrigger && (
        <div ref={triggerWrapRef} className="js-drop__trigger-wrap">
          {renderTrigger ? (
            renderTrigger({ open: isOpen, toggle, panelId })
          ) : (
            <button
              ref={triggerBtnRef}
              type="button"
              className="js-drop__trigger"
              aria-expanded={isOpen}
              aria-haspopup="true"
              aria-controls={panelId}
              onClick={toggle}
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
          role={hasTrigger ? "region" : undefined}
          aria-label={ariaLabel}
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
              parseMarkdown={Boolean(parseMarkdown)}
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
              linkComponent={linkComponent}
              onSelect={handleListSelect}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
