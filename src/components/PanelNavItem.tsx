import { forwardRef } from "react";
import { JsNavItem, type JsNavItemProps } from "./NavItem";
import type { JsDropPos } from "../types";

export interface JsPanelNavItemProps extends JsNavItemProps {
  dropPos?: JsDropPos;
}

export const JsPanelNavItem = forwardRef<HTMLElement, JsPanelNavItemProps>(
  function JsPanelNavItem({ dropPos = "bl", dropRight = false, item, ...rest }, ref) {
    const pos = item.dropPos || dropPos;
    const resolvedDropRight = Boolean(
      item.dropRight || dropRight || pos === "br" || pos === "tr"
    );

    return (
      <JsNavItem
        ref={ref}
        item={item}
        dropRight={resolvedDropRight}
        {...rest}
      />
    );
  }
);
