import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  type ComponentType,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { JsIcon } from "./Icon";
import { useControllableState } from "../hooks/useControllableState";
import { useIsomorphicLayoutEffect } from "../hooks/useIsomorphicLayoutEffect";
import type { JsHeadingLevel, JsModalSize } from "../types";
import "./Modal.css";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

// Module-level ref-counted body scroll lock so nested/overlapping modals never clobber overflow
let openModalCount = 0;
let savedBodyOverflow = "";

function lockBodyScroll(): void {
  if (typeof document === "undefined") return;
  if (openModalCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  openModalCount += 1;
}

function unlockBodyScroll(): void {
  if (typeof document === "undefined") return;
  openModalCount = Math.max(0, openModalCount - 1);
  if (openModalCount === 0) {
    document.body.style.overflow = savedBodyOverflow || "";
    savedBodyOverflow = "";
  }
}

function isFocusableVisible(el: HTMLElement, root: HTMLElement): boolean {
  if (el.closest("[hidden],[inert]")) return false;
  const hasLayout = root.getClientRects().length > 0;
  if (hasLayout && el.getClientRects().length === 0) return false;
  if (typeof window !== "undefined") {
    let node: HTMLElement | null = el;
    while (node && node !== root.parentElement) {
      const style = window.getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden") {
        return false;
      }
      node = node.parentElement;
    }
  }
  return true;
}

export interface JsModalProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onOpen?: () => void;
  onClose?: () => void;
  title?: string;
  ariaLabel?: string;
  headingLevel?: JsHeadingLevel;
  size?: JsModalSize;
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  hideClose?: boolean;
  closeLabel?: string;
  header?: ReactNode | ((ctx: { titleId: string }) => ReactNode);
  footer?: ReactNode | ((ctx: { close: () => void }) => ReactNode);
  closeIcon?: ReactNode;
  component?: ComponentType<Record<string, unknown>> | null;
  componentProps?: Record<string, unknown>;
  teleportTo?: string | HTMLElement;
  disableTeleport?: boolean;
  className?: string;
  children?: ReactNode;
}

export const JsModal = forwardRef<HTMLElement, JsModalProps>(function JsModal(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onOpen,
    onClose,
    title = "",
    ariaLabel = "Dialog",
    headingLevel = 2,
    size = "md",
    closeOnBackdrop = true,
    closeOnEsc = true,
    hideClose = false,
    closeLabel = "Close dialog",
    header,
    footer,
    closeIcon,
    component: DynamicComponent = null,
    componentProps,
    teleportTo = "body",
    disableTeleport = false,
    className = "",
    children,
    onKeyDown,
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
  const titleId = `js-modal-title-${reactId}`;
  const dialogRef = useRef<HTMLElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const backdropMouseDownRef = useRef<boolean>(false);
  const hasFiredOpenRef = useRef<boolean>(false);

  const onOpenRef = useRef(onOpen);
  const onCloseRef = useRef(onClose);
  useIsomorphicLayoutEffect(() => {
    onOpenRef.current = onOpen;
    onCloseRef.current = onClose;
  }, [onOpen, onClose]);

  const setCombinedRef = useCallback(
    (el: HTMLElement | null) => {
      dialogRef.current = el;
      if (typeof forwardedRef === "function") {
        forwardedRef(el);
      } else if (forwardedRef) {
        forwardedRef.current = el;
      }
    },
    [forwardedRef]
  );

  const hasHeader = Boolean(title || header != null || !hideClose);
  const hasAccessibleHeading = Boolean(title || header != null);

  const close = useCallback(() => {
    if (!isOpen) return;
    setIsOpen(false);
    onCloseRef.current?.();
  }, [isOpen, setIsOpen]);

  const closeRef = useRef(close);
  useIsomorphicLayoutEffect(() => {
    closeRef.current = close;
  }, [close]);

  const getFocusableElements = useCallback((): HTMLElement[] => {
    const dialog = dialogRef.current;
    if (!dialog) return [];
    return Array.from(
      dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    ).filter((el) => isFocusableVisible(el, dialog));
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    if (!isOpen) {
      hasFiredOpenRef.current = false;
      return;
    }

    const active = document.activeElement;
    if (
      !previouslyFocusedRef.current &&
      active instanceof HTMLElement &&
      !dialogRef.current?.contains(active)
    ) {
      previouslyFocusedRef.current = active;
    }

    lockBodyScroll();

    if (!hasFiredOpenRef.current) {
      hasFiredOpenRef.current = true;
      onOpenRef.current?.();
    }

    const focusable = getFocusableElements();
    if (focusable.length > 0) {
      focusable[0].focus();
    } else {
      dialogRef.current?.focus();
    }

    return () => {
      unlockBodyScroll();
      const prev = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (prev && prev.isConnected && typeof prev.focus === "function") {
        prev.focus();
      }
    };
  }, [isOpen, getFocusableElements]);

  // Document-level Escape binding so Escape still works after clicking backdrop when closeOnBackdrop={false}
  useEffect(() => {
    if (!isOpen || !closeOnEsc || typeof document === "undefined") return;
    const onDocKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeRef.current();
      }
    };
    document.addEventListener("keydown", onDocKeyDown);
    return () => {
      document.removeEventListener("keydown", onDocKeyDown);
    };
  }, [isOpen, closeOnEsc]);

  const handleBackdropMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    backdropMouseDownRef.current = event.target === event.currentTarget;
  };

  const handleBackdropClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const startedOnBackdrop = backdropMouseDownRef.current;
    backdropMouseDownRef.current = false;
    if (
      startedOnBackdrop &&
      event.target === event.currentTarget &&
      closeOnBackdrop
    ) {
      close();
    }
  };

  const handleKeydown = (event: ReactKeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    if (event.key === "Escape" && closeOnEsc) {
      event.stopPropagation();
      close();
      return;
    }

    if (event.key === "Tab") {
      const dialog = dialogRef.current;
      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const isOutsideOrDialog =
        !dialog || active === dialog || !dialog.contains(active);

      if (event.shiftKey) {
        if (active === first || isOutsideOrDialog) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || isOutsideOrDialog) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  if (!isOpen) return null;

  const HeadingTag = `h${Math.min(6, Math.max(1, headingLevel))}` as
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6";

  const isCustomHeaderFn = typeof header === "function";
  const renderedHeader = isCustomHeaderFn
    ? header({ titleId })
    : header != null
      ? header
      : title
        ? (
          <HeadingTag id={titleId} className="js-modal__title">
            {title}
          </HeadingTag>
        )
        : null;

  const renderedFooter =
    typeof footer === "function" ? footer({ close }) : footer;

  const modalNode = (
    <div
      className="js-modal-backdrop"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <section
        {...rest}
        ref={setCombinedRef}
        className={["js-modal", `js-modal--${size}`, className]
          .filter(Boolean)
          .join(" ")}
        role="dialog"
        aria-modal="true"
        aria-labelledby={
          rest["aria-labelledby"] ??
          (hasAccessibleHeading ? titleId : undefined)
        }
        aria-label={
          rest["aria-label"] ??
          (!hasAccessibleHeading ? ariaLabel : undefined)
        }
        tabIndex={-1}
        onKeyDown={handleKeydown}
      >
        {hasHeader && (
          <header className="js-modal__header">
            <div
              id={!isCustomHeaderFn && header != null ? titleId : undefined}
              className="js-modal__title-wrap"
            >
              {renderedHeader}
            </div>
            {!hideClose && (
              <button
                type="button"
                className="js-modal__close"
                aria-label={closeLabel}
                onClick={close}
              >
                {closeIcon ?? <JsIcon name="close" />}
              </button>
            )}
          </header>
        )}

        <div className="js-modal__body" tabIndex={0}>
          {children != null
            ? children
            : DynamicComponent
              ? <DynamicComponent {...(componentProps || {})} />
              : null}
        </div>

        {renderedFooter != null && (
          <footer className="js-modal__footer">{renderedFooter}</footer>
        )}
      </section>
    </div>
  );

  if (disableTeleport || typeof document === "undefined") {
    return modalNode;
  }

  const target =
    typeof teleportTo === "string"
      ? document.querySelector(teleportTo) || document.body
      : teleportTo || document.body;

  return createPortal(modalNode, target);
});
