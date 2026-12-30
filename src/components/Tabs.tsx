import {
  forwardRef,
  useId,
  useMemo,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { useControllableState } from "../hooks/useControllableState";
import type {
  JsCompactSize,
  JsParseMarkdown,
  JsTabChangeDetail,
  JsTabItem,
  JsTabsAlign,
  JsTheme,
} from "../types";
import "./Tabs.css";

export interface JsTabsProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  items?: JsTabItem[];
  value?: number | string | null;
  defaultValue?: number | string | null;
  onValueChange?: (value: number | string) => void;
  onTabChange?: (detail: JsTabChangeDetail) => void;
  size?: JsCompactSize;
  theme?: JsTheme;
  align?: JsTabsAlign;
  parseMarkdown?: JsParseMarkdown;
  ariaLabel?: string;
  renderTabIcon?: (ctx: { item: JsTabItem; index: number }) => ReactNode;
  renderTabLabel?: (ctx: { item: JsTabItem; index: number }) => ReactNode;
  renderPanel?: (ctx: { item: JsTabItem; index: number }) => ReactNode;
  panels?: Record<string, ReactNode>;
  className?: string;
}

export const JsTabs = forwardRef<HTMLDivElement, JsTabsProps>(function JsTabs(
  {
    items = [],
    value: valueProp,
    defaultValue = null,
    onValueChange,
    onTabChange,
    size = "md",
    theme = "light",
    align = "stretch",
    parseMarkdown = false,
    ariaLabel = "Tabs",
    renderTabIcon,
    renderTabLabel,
    renderPanel,
    panels,
    className = "",
    ...rest
  },
  ref
) {
  const [selectedValue, setSelectedValue] = useControllableState<
    number | string | null
  >({
    value: valueProp,
    defaultValue,
    onChange: (next) => {
      if (next !== null) {
        onValueChange?.(next);
      }
    },
  });

  const uid = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = useMemo(() => {
    if (typeof selectedValue === "number") {
      const byNumericId = items.findIndex(
        (item) => item.id === selectedValue && !item.disabled
      );
      if (byNumericId !== -1) return byNumericId;
      if (items[selectedValue] && !items[selectedValue].disabled) {
        return selectedValue;
      }
    }
    if (typeof selectedValue === "string") {
      const byId = items.findIndex(
        (item) => String(item.id) === selectedValue && !item.disabled
      );
      if (byId !== -1) return byId;
    }
    const preselected = items.findIndex(
      (item) => item.selected && !item.disabled
    );
    if (preselected !== -1) return preselected;

    const firstEnabled = items.findIndex((item) => !item.disabled);
    return firstEnabled !== -1 ? firstEnabled : 0;
  }, [items, selectedValue]);

  const selectTab = (item: JsTabItem, index: number) => {
    if (!item || item.disabled) return;
    const preferStringId =
      typeof selectedValue === "string" ||
      (selectedValue === null && typeof defaultValue === "string");
    const nextValue: number | string =
      preferStringId && item.id != null
        ? String(item.id)
        : typeof item.id === "number"
          ? item.id
          : index;

    setSelectedValue(nextValue);
    onTabChange?.({ item, index, value: nextValue });
  };

  const findNextEnabledIndex = (startIndex: number, direction: 1 | -1) => {
    const len = items.length;
    if (len === 0) return -1;
    for (let step = 1; step <= len; step += 1) {
      const idx = (startIndex + direction * step + len) % len;
      if (!items[idx]?.disabled) return idx;
    }
    return startIndex;
  };

  const handleKeydown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!items.length) return;
    let targetIndex: number | null = null;

    if (event.key === "ArrowRight") {
      targetIndex = findNextEnabledIndex(activeIndex, 1);
    } else if (event.key === "ArrowLeft") {
      targetIndex = findNextEnabledIndex(activeIndex, -1);
    } else if (event.key === "Home") {
      targetIndex = items.findIndex((item) => !item.disabled);
    } else if (event.key === "End") {
      for (let i = items.length - 1; i >= 0; i -= 1) {
        if (!items[i].disabled) {
          targetIndex = i;
          break;
        }
      }
    }

    if (targetIndex !== null && targetIndex >= 0) {
      event.preventDefault();
      selectTab(items[targetIndex], targetIndex);
      tabRefs.current[targetIndex]?.focus();
    }
  };

  const tabId = (index: number) => `js-tabs-${uid}-tab-${index}`;
  const panelId = (index: number) => `js-tabs-${uid}-panel-${index}`;

  return (
    <div
      {...rest}
      ref={ref}
      className={[
        "js-tabs",
        `js-tabs--${size}`,
        `js-tabs--${theme}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className={`js-tabs__list js-tabs__list--${align}`}
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={handleKeydown}
      >
        {items.map((item, i) => {
          const isSelected = i === activeIndex;
          const key = item.id != null ? String(item.id) : String(i);
          return (
            <button
              key={key}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={tabId(i)}
              aria-selected={isSelected ? "true" : "false"}
              aria-controls={panelId(i)}
              tabIndex={isSelected ? 0 : -1}
              disabled={Boolean(item.disabled)}
              className={[
                "js-tabs__tab",
                isSelected ? "js-tabs__tab--active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => selectTab(item, i)}
            >
              {renderTabIcon
                ? renderTabIcon({ item, index: i })
                : renderIconProp(item.icon)}
              <span className="js-tabs__label">
                {renderTabLabel ? (
                  renderTabLabel({ item, index: i })
                ) : (
                  <JsMarkdown
                    parse={parseMarkdown}
                    allowLinks={false}
                    val={item.label}
                  />
                )}
              </span>
              {item.badge != null && item.badge !== "" && (
                <span className="js-tabs__badge">{item.badge}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="js-tabs__panels">
        {items.map((item, i) => {
          const isSelected = i === activeIndex;
          const key = item.id != null ? String(item.id) : String(i);
          const namedById =
            item.id != null && panels && panels[String(item.id)] !== undefined
              ? panels[String(item.id)]
              : item.id != null &&
                  panels &&
                  panels[`tab-${item.id}`] !== undefined
                ? panels[`tab-${item.id}`]
                : undefined;
          const namedByIndex =
            panels && panels[`tab${i}`] !== undefined
              ? panels[`tab${i}`]
              : undefined;

          return (
            <section
              key={key}
              hidden={!isSelected}
              role="tabpanel"
              id={panelId(i)}
              aria-labelledby={tabId(i)}
              tabIndex={isSelected ? 0 : -1}
              className="js-tabs__panel"
            >
              {namedById !== undefined
                ? namedById
                : namedByIndex !== undefined
                  ? namedByIndex
                  : renderPanel
                    ? renderPanel({ item, index: i })
                    : item.content}
            </section>
          );
        })}
      </div>
    </div>
  );
});
