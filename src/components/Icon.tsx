import { isValidElement, type CSSProperties, type ReactNode } from "react";
import { getBuiltinIconPath } from "../utils/icons";
import type { JsIconProp } from "../types";
import "./Icon.css";

export interface JsIconProps {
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
}: JsIconProps) {
  const builtinPath = getBuiltinIconPath(name);
  const mergedStyle: CSSProperties | undefined =
    color || style ? { ...(color ? { color } : undefined), ...style } : undefined;
  const classes = [
    "js-icon",
    spin ? "js-icon--spin" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      className={classes}
      style={mergedStyle}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : "true"}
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
      ) : iconClass ? (
        <span className={iconClass} aria-hidden="true" />
      ) : null}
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
  if (isValidElement(icon) && icon.type === JsIcon) {
    return icon;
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
