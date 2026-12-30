import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { JsIcon, renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { useControllableState } from "../hooks/useControllableState";
import type {
  JsAlertRole,
  JsAlertType,
  JsAlertVariant,
  JsAriaLive,
  JsIconProp,
  JsParseMarkdown,
  JsTheme,
} from "../types";
import "./Alert.css";

const TYPE_ICONS: Record<JsAlertType, string> = {
  info: "info-circle",
  success: "check-circle",
  warning: "triangle-exclamation",
  danger: "danger-circle",
};

export interface JsAlertProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "role" | "children"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onDismiss?: () => void;
  type?: JsAlertType;
  variant?: JsAlertVariant;
  theme?: JsTheme;
  size?: "sm" | "md";
  title?: string;
  titleContent?: ReactNode;
  message?: string;
  icon?: JsIconProp;
  hideIcon?: boolean;
  dismissible?: boolean;
  closeLabel?: string;
  closeIcon?: ReactNode;
  parseMarkdown?: JsParseMarkdown;
  role?: JsAlertRole;
  ariaLive?: JsAriaLive;
  tabIndex?: number;
  actions?: ReactNode | ((ctx: { dismiss: () => void }) => ReactNode);
  className?: string;
  children?: ReactNode;
}

export const JsAlert = forwardRef<HTMLDivElement, JsAlertProps>(
  function JsAlert(
    {
      open: openProp,
      defaultOpen = true,
      onOpenChange,
      onDismiss,
      type = "info",
      variant = "soft",
      theme = "light",
      size = "md",
      title = "",
      titleContent,
      message = "",
      icon = "",
      hideIcon = false,
      dismissible = false,
      closeLabel = "Dismiss alert",
      closeIcon,
      parseMarkdown = "",
      role = "",
      ariaLive = "",
      tabIndex,
      actions,
      className = "",
      children,
      ...rest
    },
    ref
  ) {
    const [isOpen, setIsOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });

    if (!isOpen) return null;

    const resolvedIcon: JsIconProp = icon || TYPE_ICONS[type] || "info-circle";
    const resolvedRole =
      role || (type === "danger" || type === "warning" ? "alert" : "status");
    const resolvedAriaLive =
      ariaLive ||
      (resolvedRole === "alert"
        ? "assertive"
        : resolvedRole === "status"
          ? "polite"
          : undefined);

    const shouldParse = (section: string): boolean => {
      if (typeof parseMarkdown === "boolean") return parseMarkdown;
      if (Array.isArray(parseMarkdown)) {
        return parseMarkdown.includes("*") || parseMarkdown.includes(section);
      }
      const pm = String(parseMarkdown || "");
      return pm === "*" || pm.includes(section);
    };

    const dismiss = () => {
      setIsOpen(false);
      onDismiss?.();
    };

    const renderedActions =
      typeof actions === "function" ? actions({ dismiss }) : actions;

    return (
      <div
        {...rest}
        ref={ref}
        className={[
          "js-alert",
          `js-alert--${type}`,
          `js-alert--${variant}`,
          `js-alert--${theme}`,
          `js-alert--${size}`,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        role={resolvedRole || undefined}
        aria-live={resolvedAriaLive || undefined}
        tabIndex={tabIndex}
      >
        {!hideIcon && (
          <span className="js-alert__icon">{renderIconProp(resolvedIcon)}</span>
        )}

        <div className="js-alert__body">
          {(title || titleContent != null) && (
            <div className="js-alert__title">
              {titleContent != null ? (
                titleContent
              ) : (
                <JsMarkdown parse={shouldParse("title")} val={title} />
              )}
            </div>
          )}

          {(message || children != null) && (
            <div className="js-alert__content">
              {children != null ? (
                children
              ) : (
                <JsMarkdown parse={shouldParse("message")} val={message} />
              )}
            </div>
          )}

          {renderedActions != null && (
            <div className="js-alert__actions">{renderedActions}</div>
          )}
        </div>

        {dismissible && (
          <button
            type="button"
            className="js-alert__close"
            aria-label={closeLabel}
            onClick={dismiss}
          >
            {closeIcon ?? <JsIcon name="close" />}
          </button>
        )}
      </div>
    );
  }
);
