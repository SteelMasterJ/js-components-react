import type { ReactNode } from "react";
import { renderIconProp } from "../Icon";
import { pluralize } from "../../utils/search";
import type { JsNavItemData, JsNotifyColor } from "../../types";
import "./NavItemNotify.css";

const VALID_COLORS = new Set<JsNotifyColor>([
  "grey",
  "gray",
  "blue",
  "green",
  "red",
  "orange",
  "light",
  "white",
]);

export interface JsNavItemNotifyProps {
  item: JsNavItemData;
  notifyColor?: JsNotifyColor;
  live?: boolean;
  icon?: ReactNode;
  className?: string;
}

export function JsNavItemNotify({
  item,
  notifyColor = "orange",
  live = false,
  icon,
  className = "",
}: JsNavItemNotifyProps) {
  const count = item.notifyCount ?? 0;
  const hasNotify = Boolean(
    count > 0 || item.notifyLabel || item.notifyIcon || icon != null
  );

  if (!hasNotify) return null;

  const isCountOnly = Boolean(
    count > 0 && !item.notifyLabel && !item.notifyIcon && icon == null
  );

  const rawColor = item.notifyColor || notifyColor || "orange";
  const resolvedColor = VALID_COLORS.has(rawColor) ? rawColor : "orange";

  const tipText = item.notifyTip
    ? item.notifyTip
    : count > 0
      ? item.notifyLabel && !item.notifyUnits
        ? `${count} ${item.notifyLabel}`
        : pluralize(count, item.notifyUnits)
      : "";

  const accessibleLabel = tipText || item.notifyLabel || "";
  const needsSrLabel = Boolean(
    accessibleLabel &&
      (count > 0 || !item.notifyLabel || accessibleLabel !== item.notifyLabel)
  );
  const labelAlreadyAnnounced = Boolean(
    needsSrLabel &&
      item.notifyLabel &&
      accessibleLabel.toLowerCase().includes(item.notifyLabel.toLowerCase())
  );

  return (
    <span
      className={[
        "js-nav-item-notify",
        `js-nav-item-notify--${resolvedColor}`,
        isCountOnly ? "js-nav-item-notify--count-only" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      title={tipText || undefined}
      role={live ? "status" : undefined}
      aria-live={live ? "polite" : undefined}
    >
      {needsSrLabel && <span className="js-sr-only">{accessibleLabel}</span>}
      {count > 0 && (
        <span
          className="js-nav-item-notify__count"
          aria-hidden={needsSrLabel ? "true" : undefined}
        >
          {count}
        </span>
      )}
      {item.notifyLabel && (
        <span
          className="js-nav-item-notify__label"
          aria-hidden={labelAlreadyAnnounced ? "true" : undefined}
        >
          {item.notifyLabel}
        </span>
      )}
      {icon != null
        ? icon
        : item.notifyIcon
          ? renderIconProp(item.notifyIcon)
          : null}
    </span>
  );
}
