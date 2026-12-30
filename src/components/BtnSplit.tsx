import {
  forwardRef,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { JsNavItem } from "./NavItem";
import type {
  JsBtnSplitGrow,
  JsDropSize,
  JsLinkComponent,
  JsNavItemData,
  JsNavItemTheme,
  JsParseMarkdown,
  JsTheme,
} from "../types";
import "./BtnSplit.css";

export interface JsBtnSplitProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onClick" | "onToggle"> {
  items?: JsNavItemData[];
  ariaLabel?: string;
  size?: "xs" | "sm" | "md" | "lg";
  grow?: JsBtnSplitGrow;
  parseMarkdown?: JsParseMarkdown;
  circle?: boolean;
  thumb?: boolean;
  spaced?: boolean;
  theme?: JsNavItemTheme;
  dropSize?: JsDropSize;
  dropTheme?: JsTheme;
  dropRight?: boolean;
  linkComponent?: JsLinkComponent;
  onClick?: (event: ReactMouseEvent<HTMLElement>, item: JsNavItemData) => void;
  onToggle?: (open: boolean, item: JsNavItemData) => void;
  className?: string;
}

export const JsBtnSplit = forwardRef<HTMLDivElement, JsBtnSplitProps>(
  function JsBtnSplit(
    {
      items = [],
      ariaLabel = "",
      size = "md",
      grow = "none",
      parseMarkdown = "",
      circle = false,
      thumb = false,
      spaced = false,
      theme = "light",
      dropSize = "auto",
      dropTheme = "dark",
      dropRight = true,
      linkComponent,
      onClick,
      onToggle,
      className = "",
      ...rest
    },
    ref
  ) {
    const resolvedAriaLabel =
      ariaLabel || `${items.length} ${items.length === 1 ? "action" : "actions"}`;

    return (
      <div
        {...rest}
        ref={ref}
        className={[
          "js-btn-split",
          `js-btn-split--grow-${grow}`,
          spaced ? "js-btn-split--spaced" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        role={rest.role ?? "group"}
        aria-label={rest["aria-label"] ?? resolvedAriaLabel}
      >
        {items.map((item, i) => (
          <JsNavItem
            key={item.id != null ? String(item.id) : String(i)}
            className="js-btn-split__item"
            item={item}
            theme={item.theme || theme}
            circle={Boolean(item.circle || circle)}
            thumb={Boolean(item.thumb || thumb)}
            size={item.size || size}
            dropRight={item.dropRight !== undefined ? item.dropRight : dropRight}
            dropTabs={Boolean(item.dropTabs)}
            dropTabSelected={item.dropTabSelected ?? 0}
            dropSize={item.dropSize || dropSize}
            dropTheme={item.dropTheme || dropTheme}
            parseMarkdown={item.parseMarkdown || parseMarkdown}
            linkComponent={linkComponent}
            onClick={(event, payload) => onClick?.(event, payload)}
            onToggle={(open) => onToggle?.(open, item)}
          />
        ))}
      </div>
    );
  }
);
