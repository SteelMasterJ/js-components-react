import {
  forwardRef,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { JsIcon, renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { useJsPanelRefreshScroll } from "../context/JsPanelScrollContext";
import type {
  JsAccordionChangeDetail,
  JsAccordionItem,
  JsAccordionToggleDetail,
  JsAccordionVariant,
  JsChevronPosition,
  JsCompactSize,
  JsHeadingLevel,
  JsParseMarkdown,
  JsTheme,
} from "../types";
import "./Accordion.css";

export type JsAccordionValue =
  | string
  | number
  | Array<string | number>
  | null;

export interface JsAccordionProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onToggle" | "defaultValue"> {
  items?: JsAccordionItem[];
  value?: JsAccordionValue;
  defaultValue?: JsAccordionValue;
  onValueChange?: (value: JsAccordionValue) => void;
  onAccordionChange?: (detail: JsAccordionChangeDetail) => void;
  onToggle?: (detail: JsAccordionToggleDetail) => void;
  onOpen?: (detail: Omit<JsAccordionToggleDetail, "open">) => void;
  onClose?: (detail: Omit<JsAccordionToggleDetail, "open">) => void;
  multiple?: boolean;
  collapsible?: boolean;
  headingLevel?: JsHeadingLevel;
  variant?: JsAccordionVariant;
  size?: JsCompactSize;
  theme?: JsTheme;
  chevronPosition?: JsChevronPosition;
  parseMarkdown?: JsParseMarkdown;
  ariaLabel?: string;
  renderItemIcon?: (ctx: {
    item: JsAccordionItem;
    index: number;
    open: boolean;
  }) => ReactNode;
  renderItemLabel?: (ctx: {
    item: JsAccordionItem;
    index: number;
    open: boolean;
  }) => ReactNode;
  renderChevron?: (ctx: {
    item: JsAccordionItem;
    index: number;
    open: boolean;
  }) => ReactNode;
  renderPanel?: (ctx: {
    item: JsAccordionItem;
    index: number;
    open: boolean;
    toggle: () => void;
  }) => ReactNode;
  panels?: Record<string, ReactNode>;
  className?: string;
}

export const JsAccordion = forwardRef<HTMLDivElement, JsAccordionProps>(
  function JsAccordion(
    {
      items = [],
      value: valueProp,
      defaultValue,
      onValueChange,
      onAccordionChange,
      onToggle,
      onOpen,
      onClose,
      multiple = false,
      collapsible = true,
      headingLevel = 3,
      variant = "bordered",
      size = "md",
      theme = "light",
      chevronPosition = "right",
      parseMarkdown = false,
      ariaLabel = "",
      renderItemIcon,
      renderItemLabel,
      renderChevron,
      renderPanel,
      panels,
      className = "",
      ...rest
    },
    ref
  ) {
    const uid = useId();
    const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const refreshPanelScroll = useJsPanelRefreshScroll();

    const itemKey = useCallback(
      (item: JsAccordionItem | undefined, index: number): string | number =>
        item && item.id != null ? item.id : index,
      []
    );

    const resolveItemIndex = useCallback(
      (entry: unknown): number => {
        if (typeof entry === "number") {
          const byId = items.findIndex((item) => item && item.id === entry);
          if (byId !== -1) return byId;
          if (items[entry]) return entry;
          return -1;
        }
        if (typeof entry === "string") {
          return items.findIndex((item) => item && String(item.id) === entry);
        }
        return -1;
      },
      [items]
    );

    const normalizeValue = useCallback(
      (val: JsAccordionValue | undefined): Array<string | number> => {
        if (val === null || val === undefined || val === "") return [];
        const rawList = Array.isArray(val) ? val : [val];
        const resolved: Array<string | number> = [];
        for (const entry of rawList) {
          const idx = resolveItemIndex(entry);
          if (idx !== -1 && !items[idx]?.disabled) {
            const key = itemKey(items[idx], idx);
            if (!resolved.includes(key)) {
              resolved.push(key);
            }
          }
        }
        return resolved;
      },
      [items, itemKey, resolveItemIndex]
    );

    const [internalOpenKeys, setInternalOpenKeys] = useState<
      Array<string | number>
    >(() => {
      if (defaultValue !== undefined) {
        return normalizeValue(defaultValue);
      }
      const openKeys: Array<string | number> = [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item && item.open && !item.disabled) {
          openKeys.push(itemKey(item, i));
          if (!multiple) break;
        }
      }
      if (!openKeys.length && !collapsible && !multiple) {
        const firstEnabled = items.findIndex((item) => item && !item.disabled);
        if (firstEnabled !== -1) {
          openKeys.push(itemKey(items[firstEnabled], firstEnabled));
        }
      }
      return openKeys;
    });

    const isControlled = valueProp !== undefined;

    const openKeySet = useMemo(() => {
      const keys = isControlled ? normalizeValue(valueProp) : internalOpenKeys;
      if (!multiple && keys.length > 1) {
        return new Set<string | number>([keys[0]]);
      }
      return new Set<string | number>(keys);
    }, [isControlled, normalizeValue, valueProp, internalOpenKeys, multiple]);

    const isItemOpen = (item: JsAccordionItem, index: number): boolean => {
      if (!item || item.disabled) return false;
      return openKeySet.has(itemKey(item, index));
    };

    const toggleItem = (item: JsAccordionItem, index: number) => {
      if (!item || item.disabled) return;
      const key = itemKey(item, index);
      const currentlyOpen = isItemOpen(item, index);

      let nextKeys: Array<string | number>;
      if (multiple) {
        const currentList = Array.from(openKeySet);
        if (currentlyOpen) {
          if (!collapsible && currentList.length <= 1) return;
          nextKeys = currentList.filter((k) => k !== key);
        } else {
          nextKeys = [...currentList, key];
        }
      } else if (currentlyOpen) {
        if (!collapsible) return;
        nextKeys = [];
      } else {
        nextKeys = [key];
      }

      const nextOpen = !currentlyOpen;
      const nextValue: JsAccordionValue = multiple
        ? nextKeys
        : nextKeys.length > 0
          ? nextKeys[0]
          : null;

      if (!isControlled) {
        setInternalOpenKeys(nextKeys);
      }

      onValueChange?.(nextValue);
      onAccordionChange?.({ value: nextValue, openKeys: nextKeys });
      onToggle?.({ item, index, open: nextOpen, value: nextValue });
      if (nextOpen) {
        onOpen?.({ item, index, value: nextValue });
      } else {
        onClose?.({ item, index, value: nextValue });
      }
      refreshPanelScroll?.();
    };

    const findNextEnabledIndex = (startIndex: number, direction: 1 | -1) => {
      const len = items.length;
      if (len === 0) return -1;
      for (let step = 1; step <= len; step += 1) {
        const idx = (startIndex + direction * step + len) % len;
        if (items[idx] && !items[idx].disabled) return idx;
      }
      return startIndex;
    };

    const handleKeydown = (
      event: ReactKeyboardEvent<HTMLButtonElement>,
      currentIndex: number
    ) => {
      if (!items.length) return;
      let targetIndex: number | null = null;

      if (event.key === "ArrowDown") {
        targetIndex = findNextEnabledIndex(currentIndex, 1);
      } else if (event.key === "ArrowUp") {
        targetIndex = findNextEnabledIndex(currentIndex, -1);
      } else if (event.key === "Home") {
        targetIndex = items.findIndex((item) => item && !item.disabled);
      } else if (event.key === "End") {
        for (let i = items.length - 1; i >= 0; i -= 1) {
          if (items[i] && !items[i].disabled) {
            targetIndex = i;
            break;
          }
        }
      }

      if (targetIndex !== null && targetIndex >= 0) {
        event.preventDefault();
        triggerRefs.current[targetIndex]?.focus();
      }
    };

    const HeadingTag = `h${Math.min(6, Math.max(1, headingLevel))}` as
      | "h1"
      | "h2"
      | "h3"
      | "h4"
      | "h5"
      | "h6";

    const triggerId = (index: number) => `js-accordion-${uid}-trigger-${index}`;
    const panelId = (index: number) => `js-accordion-${uid}-panel-${index}`;
    const resolvedLabel = rest["aria-label"] ?? (ariaLabel || undefined);

    return (
      <div
        {...rest}
        ref={ref}
        className={[
          "js-accordion",
          `js-accordion--${variant}`,
          `js-accordion--${size}`,
          `js-accordion--${theme}`,
          `js-accordion--chevron-${chevronPosition}`,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        role={rest.role ?? (resolvedLabel ? "region" : undefined)}
        aria-label={resolvedLabel}
      >
        {items.map((item, i) => {
          const open = isItemOpen(item, i);
          const key = String(itemKey(item, i));
          const namedById =
            item.id != null && panels && panels[String(item.id)] !== undefined
              ? panels[String(item.id)]
              : item.id != null &&
                  panels &&
                  panels[`item-${item.id}`] !== undefined
                ? panels[`item-${item.id}`]
                : undefined;
          const namedByIndex =
            panels && panels[`item${i}`] !== undefined
              ? panels[`item${i}`]
              : undefined;

          const chevronEl = (
            <span
              className={[
                "js-accordion__chevron",
                open ? "js-accordion__chevron--open" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-hidden="true"
            >
              {renderChevron ? (
                renderChevron({ item, index: i, open })
              ) : (
                <JsIcon name="chevron-down" />
              )}
            </span>
          );

          return (
            <div
              key={key}
              className={[
                "js-accordion__item",
                open ? "js-accordion__item--open" : "",
                item.disabled ? "js-accordion__item--disabled" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <HeadingTag className="js-accordion__heading">
                <button
                  ref={(el) => {
                    triggerRefs.current[i] = el;
                  }}
                  type="button"
                  id={triggerId(i)}
                  aria-expanded={open ? "true" : "false"}
                  aria-controls={panelId(i)}
                  disabled={Boolean(item.disabled)}
                  className={[
                    "js-accordion__trigger",
                    open ? "js-accordion__trigger--open" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => toggleItem(item, i)}
                  onKeyDown={(e) => handleKeydown(e, i)}
                >
                  {chevronPosition === "left" && chevronEl}

                  {(renderItemIcon || item.icon) && (
                    <span className="js-accordion__icon">
                      {renderItemIcon
                        ? renderItemIcon({ item, index: i, open })
                        : renderIconProp(item.icon)}
                    </span>
                  )}

                  <span className="js-accordion__label-group">
                    <span className="js-accordion__label">
                      {renderItemLabel ? (
                        renderItemLabel({ item, index: i, open })
                      ) : (
                        <JsMarkdown
                          parse={parseMarkdown}
                          allowLinks={false}
                          val={item.label}
                        />
                      )}
                    </span>
                    {item.subLabel && (
                      <span className="js-accordion__sub-label">
                        <JsMarkdown
                          parse={parseMarkdown}
                          allowLinks={false}
                          val={item.subLabel}
                        />
                      </span>
                    )}
                  </span>

                  {item.badge != null && item.badge !== "" && (
                    <span className="js-accordion__badge">{item.badge}</span>
                  )}

                  {chevronPosition !== "left" && chevronEl}
                </button>
              </HeadingTag>

              <div
                role="region"
                id={panelId(i)}
                aria-labelledby={triggerId(i)}
                hidden={!open}
                className="js-accordion__panel"
              >
                <div className="js-accordion__body">
                  {namedById !== undefined ? (
                    namedById
                  ) : namedByIndex !== undefined ? (
                    namedByIndex
                  ) : renderPanel ? (
                    renderPanel({
                      item,
                      index: i,
                      open,
                      toggle: () => toggleItem(item, i),
                    })
                  ) : item.content != null && item.content !== "" ? (
                    <JsMarkdown
                      parse={parseMarkdown}
                      val={String(item.content)}
                    />
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
