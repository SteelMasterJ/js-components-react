import type { ReactNode } from "react";
import { renderIconProp } from "../Icon";
import type { JsNavItemData } from "../../types";
import "./NavItemIcon.css";

export interface JsNavItemIconProps {
  item: JsNavItemData;
  circle?: boolean;
  thumb?: boolean;
  className?: string;
  children?: ReactNode;
}

export function JsNavItemIcon({
  item,
  circle = false,
  thumb = false,
  className = "",
  children,
}: JsNavItemIconProps) {
  const isCircle = Boolean(circle || item.circle);
  const isThumb = Boolean(thumb || item.thumb);
  const isLargeIcon = Boolean(
    item.subLabel && item.label && !isCircle && !isThumb
  );

  if (children != null || item.icon) {
    return (
      <span
        className={[
          "js-nav-item-icon",
          isLargeIcon ? "js-nav-item-icon--lg" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        style={item.iconColor ? { color: item.iconColor } : undefined}
      >
        {children != null
          ? children
          : renderIconProp(item.icon, { label: item.iconLabel || "" })}
      </span>
    );
  }

  if (item.img) {
    const resolvedAlt =
      typeof item.imgAlt === "string"
        ? item.imgAlt
        : item.label
          ? ""
          : "Item thumbnail";

    return (
      <span
        className={[
          "js-nav-item-thumb",
          Boolean(item.subLabel) || item.imgSize === "lg"
            ? "js-nav-item-thumb--lg"
            : "",
          isThumb ? "js-nav-item-thumb--full" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <img src={item.img} alt={resolvedAlt} loading="lazy" />
      </span>
    );
  }

  if (item.number != null) {
    return (
      <span
        className={[
          "js-nav-item-number",
          Boolean(item.subLabel) || item.numberSize === "lg"
            ? "js-nav-item-number--lg"
            : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {item.number}
      </span>
    );
  }

  return null;
}
