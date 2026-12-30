import type { ReactNode } from "react";
import { JsIcon } from "../Icon";
import type { JsNavItemData } from "../../types";
import "./NavItemActions.css";

export interface JsNavItemActionsProps {
  item: JsNavItemData;
  className?: string;
  children?: ReactNode | ((ctx: { action: string }) => ReactNode);
}

export function resolveNavItemAction(item: JsNavItemData): string {
  const act = item.actionIcon;
  if (act === false) return "";
  if (typeof act === "string" && act.length > 0) return act;
  if (item.linkExt) return "external";
  if (item.wait) return "spinner";
  if (item.check) return "check";
  if (item.arrow) return "chevron-right";
  if (item.items && item.items.length > 0) return "caret-down";
  if (item.kabob) return "ellipsis-vertical";
  return "";
}

export function JsNavItemActions({
  item,
  className = "",
  children,
}: JsNavItemActionsProps) {
  const resolvedAction = resolveNavItemAction(item);
  if (children == null && !resolvedAction) return null;

  const content =
    typeof children === "function"
      ? children({ action: resolvedAction })
      : children != null
        ? children
        : (
          <JsIcon
            name={resolvedAction}
            color={item.actionIconColor || ""}
            spin={resolvedAction === "spinner"}
          />
        );

  return (
    <span className={["js-nav-item-action", className].filter(Boolean).join(" ")}>
      {content}
    </span>
  );
}
