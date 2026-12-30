import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { JsIcon } from "./Icon";
import { useControllableState } from "../hooks/useControllableState";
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

export interface JsModalProps {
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

export function JsModal({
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
}: JsModalProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const reactId = useId();
  const titleId = `js-modal-title-${reactId}`;
  const dialogRef = useRef<HTMLElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const originalBodyOverflowRef = useRef<string>("");
  const wasOpenRef = useRef<boolean>(false);

  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const hasHeader = Boolean(title || header || !hideClose);

  const close = useCallback(() => {
    if (!isOpen) return;
    setIsOpen(false);
    onCloseRef.current?.();
  }, [isOpen, setIsOpen]);

  const getFocusableElements = useCallback((): HTMLElement[] => {
    const dialog = dialogRef.current;
    if (!dialog) return [];
    return Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    if (isOpen) {
      previouslyFocusedRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      originalBodyOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      if (!wasOpenRef.current) {
        onOpenRef.current?.();
      }
      wasOpenRef.current = true;

      const focusable = getFocusableElements();
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        dialogRef.current?.focus();
      }

      return () => {
        document.body.style.overflow = originalBodyOverflowRef.current || "";
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      document.body.style.overflow = originalBodyOverflowRef.current || "";
      if (
        previouslyFocusedRef.current &&
        typeof previouslyFocusedRef.current.focus === "function"
      ) {
        previouslyFocusedRef.current.focus();
      }
      previouslyFocusedRef.current = null;
    }
  }, [isOpen, getFocusableElements]);

  const handleBackdropClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && closeOnBackdrop) {
      close();
    }
  };

  const handleKeydown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && closeOnEsc) {
      event.stopPropagation();
      close();
      return;
    }

    if (event.key === "Tab") {
      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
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

  const renderedHeader =
    typeof header === "function"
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
    <div className="js-modal-backdrop" onClick={handleBackdropClick}>
      <section
        ref={dialogRef}
        className={["js-modal", `js-modal--${size}`, className]
          .filter(Boolean)
          .join(" ")}
        role="dialog"
        aria-modal="true"
        aria-labelledby={hasHeader && (title || header) ? titleId : undefined}
        aria-label={!hasHeader || (!title && !header) ? ariaLabel : undefined}
        tabIndex={-1}
        onKeyDown={handleKeydown}
      >
        {hasHeader && (
          <header className="js-modal__header">
            <div className="js-modal__title-wrap">{renderedHeader}</div>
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

        <div className="js-modal__body">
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
}
