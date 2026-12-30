import {
  cloneElement,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { getBuiltinIconPath } from "../utils/icons";
import type { JsIconProp } from "../types";
import "./Icon.css";

export interface JsIconProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  name?: string;
  iconClass?: string;
  color?: string;
  label?: string;
  spin?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function JsIcon({
  name = "",
  iconClass = "",
  color = "",
  label = "",
  spin = false,
  className = "",
  style,
  children,
  ...rest
}: JsIconProps) {
  const builtinPath = getBuiltinIconPath(name);
  if (children == null && !builtinPath && !iconClass) {
    return null;
  }

  const mergedStyle: CSSProperties | undefined =
    color || style ? { ...(color ? { color } : undefined), ...style } : undefined;
  const classes = [
    "js-icon",
    spin ? "js-icon--spin" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const hasAccessibleName = Boolean(
    label || rest["aria-label"] || rest["aria-labelledby"]
  );
  const resolvedAriaHidden =
    rest["aria-hidden"] !== undefined
      ? rest["aria-hidden"]
      : hasAccessibleName
        ? undefined
        : "true";

  return (
    <span
      {...rest}
      className={classes}
      style={mergedStyle}
      role={
        rest.role ??
        (hasAccessibleName &&
        resolvedAriaHidden !== "true" &&
        resolvedAriaHidden !== true
          ? "img"
          : undefined)
      }
      aria-label={label || rest["aria-label"]}
      aria-hidden={resolvedAriaHidden}
    >
      {children != null ? (
        children
      ) : builtinPath ? (
        <svg
          className="js-icon__svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
          aria-hidden="true"
        >
          <path d={builtinPath} />
        </svg>
      ) : (
        <span className={iconClass} aria-hidden="true" />
      )}
    </span>
  );
}

/**
 * Helper to render either a built-in icon name (string) or a custom ReactNode
 * with consistent `.js-icon` sizing and accessibility attributes.
 */
export function renderIconProp(
  icon: JsIconProp | undefined,
  opts: { color?: string; label?: string; spin?: boolean; className?: string } = {}
): ReactNode {
  if (icon == null || icon === "" || icon === false) return null;
  if (typeof icon === "string") {
    return (
      <JsIcon
        name={icon}
        color={opts.color}
        label={opts.label}
        spin={opts.spin}
        className={opts.className}
      />
    );
  }
  if (isValidElement<JsIconProps>(icon) && icon.type === JsIcon) {
    const existingProps = icon.props;
    const mergedClassName = [existingProps.className, opts.className]
      .filter(Boolean)
      .join(" ");
    return cloneElement(icon, {
      color: existingProps.color ?? opts.color,
      label: existingProps.label ?? opts.label,
      spin: existingProps.spin ?? opts.spin,
      className: mergedClassName || undefined,
    });
  }
  return (
    <JsIcon
      color={opts.color}
      label={opts.label}
      spin={opts.spin}
      className={opts.className}
    >
      {icon}
    </JsIcon>
  );
}
