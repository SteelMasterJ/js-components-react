import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { JsAlert } from "./Alert";
import { JsNavItem } from "./NavItem";
import { useJsToastStore } from "../context/JsToastContext";
import { useIsomorphicLayoutEffect } from "../hooks/useIsomorphicLayoutEffect";
import { createUid } from "../utils/uid";
import type {
  JsAlertType,
  JsAlertVariant,
  JsIconProp,
  JsParseMarkdown,
  JsTheme,
  JsToastItem,
  JsToastPosition,
} from "../types";
import "./Toast.css";

const SINGLE_TOAST_ID = "js-toast-single";

interface TimerRecord {
  item: JsToastItem;
  timeoutId: number | null;
  startedAt: number;
  remaining: number;
  total: number;
  hovered: boolean;
  focused: boolean;
}

export interface JsToastProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "title"> {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  items?: JsToastItem[] | null;
  onItemsChange?: (items: JsToastItem[]) => void;
  onDismiss?: (item: JsToastItem) => void;
  onAction?: (item: JsToastItem) => void;
  type?: JsAlertType;
  title?: string;
  message?: string;
  variant?: JsAlertVariant;
  icon?: JsIconProp;
  hideIcon?: boolean;
  actionLabel?: string;
  parseMarkdown?: JsParseMarkdown;
  position?: JsToastPosition;
  duration?: number;
  autoDismiss?: boolean;
  dismissible?: boolean;
  pauseOnHover?: boolean;
  showProgress?: boolean;
  maxVisible?: number;
  theme?: JsTheme;
  ariaLabel?: string;
  closeLabel?: string;
  teleportTo?: string | HTMLElement;
  disableTeleport?: boolean;
  renderActions?: (ctx: {
    item: JsToastItem;
    dismiss: () => void;
  }) => ReactNode;
  className?: string;
  children?: ReactNode | ((ctx: { item: JsToastItem; dismiss: () => void }) => ReactNode);
}

const fallbackItemIdMap = new WeakMap<JsToastItem, string>();

function getStableToastId(item: JsToastItem): string {
  if (item.id) return item.id;
  let assigned = fallbackItemIdMap.get(item);
  if (!assigned) {
    assigned = createUid("js-toast-item");
    fallbackItemIdMap.set(item, assigned);
  }
  return assigned;
}

export const JsToast = forwardRef<HTMLDivElement, JsToastProps>(function JsToast(
  {
    open,
    onOpenChange,
    items = null,
    onItemsChange,
    onDismiss,
    onAction,
    type = "info",
    title = "",
    message = "",
    variant = "soft",
    icon = "",
    hideIcon = false,
    actionLabel = "",
    parseMarkdown = "",
    position = "bottom-center",
    duration = 5000,
    autoDismiss = true,
    dismissible = true,
    pauseOnHover = true,
    showProgress = true,
    maxVisible = 5,
    theme = "light",
    ariaLabel = "Notifications",
    closeLabel = "Dismiss notification",
    teleportTo = "body",
    disableTeleport = false,
    renderActions,
    className = "",
    children,
    ...rest
  },
  ref
) {
  const store = useJsToastStore();
  const storeItems = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot
  );

  const [pausedIds, setPausedIds] = useState<Record<string, boolean>>({});
  const timersRef = useRef<Map<string, TimerRecord>>(new Map());

  const isSingleMode = typeof open === "boolean";

  const sourceToasts: JsToastItem[] = useMemo(() => {
    if (isSingleMode) {
      if (!open) return [];
      return [
        {
          id: SINGLE_TOAST_ID,
          type,
          title,
          message,
          variant,
          theme,
          icon,
          hideIcon,
          actionLabel,
          parseMarkdown,
        },
      ];
    }
    if (Array.isArray(items)) {
      return items.map((item) => ({
        ...item,
        id: getStableToastId(item),
      }));
    }
    return [...storeItems];
  }, [
    isSingleMode,
    open,
    type,
    title,
    message,
    variant,
    theme,
    icon,
    hideIcon,
    actionLabel,
    parseMarkdown,
    items,
    storeItems,
  ]);

  const visibleToasts = useMemo(() => {
    const limit = Math.max(1, Number(maxVisible) || 5);
    return sourceToasts.slice(0, limit);
  }, [sourceToasts, maxVisible]);

  const effectiveDuration = useCallback(
    (item: JsToastItem): number => {
      if (!autoDismiss) return 0;
      if (item.duration !== undefined) {
        if (item.duration === null) return 0;
        return Math.max(0, Number(item.duration) || 0);
      }
      return Math.max(0, Number(duration) || 0);
    },
    [autoDismiss, duration]
  );

  const clearTimer = useCallback((id: string) => {
    const entry = timersRef.current.get(id);
    if (entry && entry.timeoutId !== null && typeof window !== "undefined") {
      window.clearTimeout(entry.timeoutId);
    }
    timersRef.current.delete(id);
    setPausedIds((prev) => {
      if (!prev[id]) return prev;
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }, []);

  const dismissToast = useCallback(
    (item: JsToastItem) => {
      clearTimer(item.id);
      onDismiss?.(item);
      if (isSingleMode) {
        onOpenChange?.(false);
        return;
      }
      if (Array.isArray(items)) {
        onItemsChange?.(
          items.filter((it) => getStableToastId(it) !== item.id)
        );
        return;
      }
      store.dismiss(item.id);
    },
    [clearTimer, onDismiss, isSingleMode, onOpenChange, items, onItemsChange, store]
  );

  const dismissRef = useRef(dismissToast);
  useIsomorphicLayoutEffect(() => {
    dismissRef.current = dismissToast;
  }, [dismissToast]);

  const startTimer = useCallback((item: JsToastItem, ms: number) => {
    if (typeof window === "undefined" || ms <= 0) return;
    const record: TimerRecord = {
      item,
      timeoutId: null,
      startedAt: Date.now(),
      remaining: ms,
      total: ms,
      hovered: false,
      focused: false,
    };
    record.timeoutId = window.setTimeout(() => {
      dismissRef.current(record.item);
    }, ms);
    timersRef.current.set(item.id, record);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const timers = timersRef.current;
    const activeIds = new Set(visibleToasts.map((item) => item.id));

    for (const id of Array.from(timers.keys())) {
      if (!activeIds.has(id)) {
        clearTimer(id);
      }
    }

    for (const item of visibleToasts) {
      const ms = effectiveDuration(item);
      const existing = timers.get(item.id);
      if (ms <= 0) {
        if (existing) {
          clearTimer(item.id);
        }
        continue;
      }
      if (!existing) {
        startTimer(item, ms);
      } else {
        existing.item = item;
        if (existing.total !== ms) {
          const wasHovered = existing.hovered;
          const wasFocused = existing.focused;
          clearTimer(item.id);
          startTimer(item, ms);
          const next = timers.get(item.id);
          if (next && (wasHovered || wasFocused)) {
            next.hovered = wasHovered;
            next.focused = wasFocused;
            if (next.timeoutId !== null) {
              window.clearTimeout(next.timeoutId);
              next.timeoutId = null;
            }
            setPausedIds((prev) => ({ ...prev, [item.id]: true }));
          }
        }
      }
    }
  }, [visibleToasts, effectiveDuration, clearTimer, startTimer]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of Array.from(timers.keys())) {
        const entry = timers.get(id);
        if (entry && entry.timeoutId !== null && typeof window !== "undefined") {
          window.clearTimeout(entry.timeoutId);
        }
        timers.delete(id);
      }
    };
  }, []);

  const setPauseReason = (
    item: JsToastItem,
    reason: "hovered" | "focused",
    active: boolean
  ) => {
    const entry = timersRef.current.get(item.id);
    if (!entry) return;
    const wasPaused = entry.hovered || entry.focused;
    entry[reason] = active;
    const isNowPaused = entry.hovered || entry.focused;

    if (!wasPaused && isNowPaused) {
      if (entry.timeoutId !== null && typeof window !== "undefined") {
        window.clearTimeout(entry.timeoutId);
      }
      const elapsed = Date.now() - entry.startedAt;
      entry.remaining = Math.max(0, entry.remaining - elapsed);
      entry.timeoutId = null;
      setPausedIds((prev) => ({ ...prev, [item.id]: true }));
    } else if (wasPaused && !isNowPaused) {
      setPausedIds((prev) => {
        if (!prev[item.id]) return prev;
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
      if (entry.remaining <= 0) {
        dismissToast(entry.item);
        return;
      }
      if (typeof window !== "undefined") {
        entry.startedAt = Date.now();
        entry.timeoutId = window.setTimeout(() => {
          dismissRef.current(entry.item);
        }, entry.remaining);
      }
    }
  };

  const handleFocusOut = (
    item: JsToastItem,
    event: ReactFocusEvent<HTMLDivElement>
  ) => {
    const current = event.currentTarget;
    const next = event.relatedTarget;
    if (current && next instanceof Node && current.contains(next)) {
      return;
    }
    setPauseReason(item, "focused", false);
  };

  const handleKeyDown = (
    item: JsToastItem,
    event: ReactKeyboardEvent<HTMLDivElement>
  ) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dismissToast(item);
    }
  };

  const actionButtonTheme = (item: JsToastItem): "light" | "dark" => {
    const resolvedTheme = item.theme || theme;
    const resolvedVariant = item.variant || variant;
    if (resolvedVariant === "solid" && item.type !== "warning") {
      return "light";
    }
    return resolvedTheme === "dark" ? "light" : "dark";
  };

  const triggerAction = (item: JsToastItem) => {
    if (typeof item.onAction === "function") {
      item.onAction(item);
    }
    onAction?.(item);
  };

  const politeToasts = visibleToasts.filter((item) => {
    const t = item.type || "info";
    return t !== "danger" && t !== "warning";
  });
  const assertiveToasts = visibleToasts.filter((item) => {
    const t = item.type || "info";
    return t === "danger" || t === "warning";
  });

  const renderToastItem = (item: JsToastItem) => {
    const ms = effectiveDuration(item);
    const itemDismiss = () => dismissToast(item);
    const itemDismissible =
      item.dismissible !== undefined
        ? Boolean(item.dismissible)
        : dismissible;
    const resolvedType = item.type || "info";
    const resolvedVariant = item.variant || variant;
    const resolvedTheme = item.theme || theme;

    const renderedContent =
      isSingleMode && children != null
        ? typeof children === "function"
          ? children({ item, dismiss: itemDismiss })
          : children
        : undefined;

    const renderedActions =
      renderActions != null
        ? renderActions({ item, dismiss: itemDismiss })
        : item.actionLabel
          ? (
            <JsNavItem
              size="xs"
              theme={actionButtonTheme(item)}
              item={{ label: item.actionLabel, button: "button" }}
              onClick={() => triggerAction(item)}
            />
          )
          : undefined;

    return (
      <div
        key={item.id}
        className={[
          "js-toast-item",
          `js-toast-item--${resolvedType}`,
          `js-toast-item--${resolvedVariant}`,
          `js-toast-item--${resolvedTheme}`,
          pausedIds[item.id] ? "js-toast-item--paused" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onMouseEnter={() => {
          if (pauseOnHover) setPauseReason(item, "hovered", true);
        }}
        onMouseLeave={() => {
          if (pauseOnHover) setPauseReason(item, "hovered", false);
        }}
        onFocus={() => setPauseReason(item, "focused", true)}
        onBlur={(e) => handleFocusOut(item, e)}
        onKeyDown={(e) => handleKeyDown(item, e)}
      >
        <JsAlert
          className="js-toast-alert"
          open={true}
          type={resolvedType}
          variant={resolvedVariant}
          theme={resolvedTheme}
          role="note"
          ariaLive="off"
          title={item.title || ""}
          message={item.message || ""}
          icon={item.icon ?? ""}
          hideIcon={Boolean(item.hideIcon)}
          dismissible={itemDismissible}
          closeLabel={closeLabel}
          parseMarkdown={item.parseMarkdown ?? parseMarkdown}
          actions={renderedActions}
          onDismiss={itemDismiss}
        >
          {renderedContent}
        </JsAlert>

        {showProgress && ms > 0 && (
          <div
            key={ms}
            className="js-toast-progress"
            style={
              {
                "--js-toast-duration": `${ms}ms`,
              } as CSSProperties
            }
            aria-hidden="true"
          />
        )}
      </div>
    );
  };

  const regionNode = (
    <div
      {...rest}
      ref={ref}
      className={[
        "js-toast-region",
        `js-toast-region--${position}`,
        visibleToasts.length === 0 ? "js-toast-region--empty" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="region"
      aria-label={ariaLabel}
    >
      <div className="js-toast-stack">
        <div
          className="js-toast-live"
          role="status"
          aria-live="polite"
          aria-atomic="false"
        >
          {politeToasts.map(renderToastItem)}
        </div>
        <div
          className="js-toast-live"
          role="alert"
          aria-live="assertive"
          aria-atomic="false"
        >
          {assertiveToasts.map(renderToastItem)}
        </div>
      </div>
    </div>
  );

  if (disableTeleport || typeof document === "undefined") {
    return regionNode;
  }

  const target =
    typeof teleportTo === "string"
      ? document.querySelector(teleportTo) || document.body
      : teleportTo || document.body;

  return createPortal(regionNode, target);
});
