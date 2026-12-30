import {
  forwardRef,
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { JsIcon } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { JsBtnSplit } from "./BtnSplit";
import { JsNavItem } from "./NavItem";
import { useJsPanelRefreshScroll } from "../context/JsPanelScrollContext";
import { findInObject } from "../utils/search";
import type {
  JsBtnSplitGrow,
  JsCompactSize,
  JsDropSize,
  JsLinkComponent,
  JsNavItemData,
  JsNavItemTheme,
  JsPanelNavConfig,
  JsPanelNavLayout,
  JsPanelNavMenuConfigItem,
  JsParseMarkdown,
  JsSize,
  JsTheme,
} from "../types";
import "./PanelNav.css";

const DEFAULT_MENU_CONFIG: JsPanelNavMenuConfigItem[] = [
  {
    button: { icon: "list-ul", tip: "List View", ariaLabel: "List View" },
    layout: "cols-1",
  },
  {
    button: { icon: "table-cells", tip: "Grid View", ariaLabel: "Grid View" },
    layout: "cols-auto",
    style: "thumb",
  },
];

const DEFAULT_SEARCHABLE_PROPS = [
  "route",
  "link",
  "linkExt",
  "label",
  "subLabel",
  "tip",
  "tags",
  "icon",
  "notifyLabel",
  "notifyTip",
  "notifyIcon",
  "notifyUnits",
];

interface IndexedNavItem {
  item: JsNavItemData;
  origIdx: number;
}

export interface JsPanelNavProps
  extends Omit<HTMLAttributes<HTMLElement>, "onClick" | "onSelect"> {
  ariaLabel?: string;
  menu?: boolean;
  menuConfig?: JsPanelNavMenuConfigItem[];
  grouped?: boolean;
  search?: boolean;
  searchMinCount?: number;
  searchableProperties?: string[];
  columns?: string;
  itemUnits?: string;
  items?: JsNavItemData[];
  itemsLimit?: number | null;
  loadAllLabel?: string;
  parseMarkdown?: JsParseMarkdown;
  groupBy?: string;
  groupLabelsHidden?: boolean;
  groupLabelsLeft?: boolean;
  groupLabelShowCount?: boolean;
  grid?: boolean;
  layout?: JsPanelNavLayout;
  layoutGap?: JsCompactSize;
  emptySize?: JsCompactSize;
  layoutRight?: boolean;
  layoutCompact?: boolean;
  size?: JsSize;
  theme?: JsNavItemTheme | "";
  circle?: boolean;
  thumb?: boolean;
  splitGrow?: JsBtnSplitGrow;
  dropRight?: boolean;
  dropTabs?: boolean;
  dropSize?: JsDropSize;
  dropTheme?: JsTheme;
  empty?: ReactNode;
  linkComponent?: JsLinkComponent;
  onClick?: (event: ReactMouseEvent<HTMLElement>, item: JsNavItemData) => void;
  onSelect?: (item: JsNavItemData, event: ReactMouseEvent<HTMLElement>) => void;
  onSearch?: (query: string) => void;
  onConfigChange?: (config: JsPanelNavConfig) => void;
  className?: string;
}

export const JsPanelNav = forwardRef<HTMLElement, JsPanelNavProps>(
  function JsPanelNav(
    {
      ariaLabel = "Navigation",
      menu = false,
      menuConfig = DEFAULT_MENU_CONFIG,
      grouped = false,
      search = false,
      searchMinCount = 2,
      searchableProperties = DEFAULT_SEARCHABLE_PROPS,
      columns = "all",
      itemUnits = "items",
      items = [],
      itemsLimit = null,
      loadAllLabel = "Load All",
      parseMarkdown = "",
      groupBy = "group",
      groupLabelsHidden = false,
      groupLabelsLeft = false,
      groupLabelShowCount = false,
      grid = true,
      layout = "cols-auto",
      layoutGap = "md",
      emptySize = "md",
      layoutRight = false,
      layoutCompact = false,
      size = "md",
      theme = "",
      circle = false,
      thumb = false,
      splitGrow = "none",
      dropRight = false,
      dropTabs = false,
      dropSize = "auto",
      dropTheme = "dark",
      empty,
      linkComponent,
      onClick,
      onSelect,
      onSearch,
      onConfigChange,
      className = "",
      ...rest
    },
    ref
  ) {
    const reactId = useId();
    const searchId = `js-nav-q-${reactId}`;
    const filterRef = useRef<HTMLInputElement | null>(null);
    const searchTriggerRef = useRef<HTMLButtonElement | null>(null);
    const refreshPanelScroll = useJsPanelRefreshScroll();

    const [query, setQuery] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);
    const [ignoreItemsLimit, setIgnoreItemsLimit] = useState(false);
    const [activeLayout, setActiveLayout] = useState<JsPanelNavLayout>(layout);
    const [activeCircle, setActiveCircle] = useState(circle);
    const [activeThumb, setActiveThumb] = useState(thumb);
    const [activeConfigIndex, setActiveConfigIndex] = useState(-1);

    useEffect(() => {
      setActiveLayout(layout);
    }, [layout]);

    useEffect(() => {
      setActiveCircle(circle);
    }, [circle]);

    useEffect(() => {
      setActiveThumb(thumb);
    }, [thumb]);

    const total = items.length;
    const trimmedQuery = query.trim();
    const showSearch =
      search && (total >= searchMinCount || trimmedQuery.length > 0);

    const filteredList = useMemo<IndexedNavItem[]>(() => {
      let list: IndexedNavItem[] = items.map((item, origIdx) => ({
        item,
        origIdx,
      }));
      const q = trimmedQuery.toLowerCase();
      if (q.length > 0) {
        list = list.filter(({ item }) =>
          findInObject(item, q, searchableProperties)
        );
      }
      if (!ignoreItemsLimit && itemsLimit) {
        list = list.slice(0, itemsLimit);
      }
      return list;
    }, [
      items,
      trimmedQuery,
      searchableProperties,
      ignoreItemsLimit,
      itemsLimit,
    ]);

    const groupedItems = useMemo(() => {
      if (!grouped) return null;
      return filteredList.reduce<Record<string, IndexedNavItem[]>>(
        (acc, entry) => {
          const rawKey = entry.item[groupBy];
          const groupKey = rawKey != null ? String(rawKey) : "";
          if (!acc[groupKey]) acc[groupKey] = [];
          acc[groupKey].push(entry);
          return acc;
        },
        {}
      );
    }, [grouped, filteredList, groupBy]);

    const count = filteredList.length;

    useEffect(() => {
      refreshPanelScroll?.();
    }, [count, refreshPanelScroll]);

    const supportsDivider = [
      "cols-1",
      "row",
      "rows",
      "space-first",
      "space-last",
    ].includes(activeLayout);

    const isVerticalDivider = [
      "row",
      "rows",
      "space-first",
      "space-last",
    ].includes(activeLayout);

    const isGridLayout =
      grid &&
      ["cols-auto", "cols-1", "cols-2", "cols-3", "cols-4", "cols-5"].includes(
        activeLayout
      );

    const layoutClasses = [
      "js-panel-nav__layout",
      `js-panel-nav__layout--${activeLayout}`,
      `js-panel-nav__gap--${layoutGap}`,
      layoutCompact ? "js-panel-nav__layout--compact" : "",
      columns !== "all" ? `js-panel-nav__layout--cols-${columns}` : "",
      !grid ? "js-panel-nav__layout--rows" : "",
      layoutRight ? "js-panel-nav__layout--rows-right" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const shouldParse = (section: string): boolean => {
      if (typeof parseMarkdown === "boolean") return parseMarkdown;
      const pm = String(parseMarkdown || "");
      return pm === "*" || pm.includes(section);
    };

    const handleConfigChange = (
      _event: ReactMouseEvent<HTMLElement>,
      item: JsNavItemData
    ) => {
      const cfg = item.config;
      if (!cfg) return;
      setActiveConfigIndex(cfg.index);
      setActiveLayout(cfg.layout);
      setActiveCircle(cfg.style === "circle");
      setActiveThumb(cfg.style === "thumb");
      onConfigChange?.(cfg);
    };

    const menuConfigButtons: JsNavItemData[] = menuConfig.map((mC, idx) => ({
      ...mC.button,
      button: "button",
      active: activeConfigIndex === idx,
      ariaPressed: activeConfigIndex === idx,
      config: {
        index: idx,
        layout: mC.layout || "cols-auto",
        style: mC.style || "",
      },
      onClick: handleConfigChange,
    }));

    const handleOpenSearch = () => {
      setSearchOpen(true);
      requestAnimationFrame(() => filterRef.current?.focus());
    };

    const handleClearSearch = () => {
      if (query.length > 0) {
        setQuery("");
        onSearch?.("");
        filterRef.current?.focus();
      } else {
        setSearchOpen(false);
        requestAnimationFrame(() => searchTriggerRef.current?.focus());
      }
    };

    const handleItemClick = (
      event: ReactMouseEvent<HTMLElement>,
      item: JsNavItemData
    ) => {
      onClick?.(event, item);
      onSelect?.(item, event);
    };

    const renderEntry = (item: JsNavItemData, origIdx: number) => {
      const key = item.id != null ? String(item.id) : String(origIdx);
      if (item.header) {
        return (
          <div key={key} className="js-panel-nav__hdr">
            <JsMarkdown parse={shouldParse("header")} val={item.label || ""} />
          </div>
        );
      }
      if (item.divider) {
        if (!supportsDivider) return null;
        return (
          <hr
            key={key}
            className={[
              "js-panel-nav__divider",
              isVerticalDivider ? "js-panel-nav__divider--vertical" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          />
        );
      }
      if (item.split && Array.isArray(item.items)) {
        const splitSize = (item.size || size || "md") as
          | "xs"
          | "sm"
          | "md"
          | "lg";
        return (
          <JsBtnSplit
            key={key}
            items={item.items}
            theme={item.theme || (theme || "light")}
            circle={Boolean(item.circle || activeCircle)}
            thumb={Boolean(item.thumb || activeThumb)}
            size={splitSize}
            grow={item.splitGrow || splitGrow || "none"}
            dropRight={
              item.dropRight !== undefined ? item.dropRight : dropRight
            }
            dropSize={item.dropSize || dropSize || "auto"}
            dropTheme={item.dropTheme || dropTheme || "dark"}
            parseMarkdown={item.parseMarkdown || parseMarkdown}
            spaced={Boolean(item.spaced)}
            linkComponent={linkComponent}
            onClick={handleItemClick}
          />
        );
      }

      return (
        <JsNavItem
          key={key}
          item={item}
          block={isGridLayout}
          theme={item.theme || (theme || "light")}
          circle={Boolean(item.circle || activeCircle)}
          thumb={Boolean(item.thumb || activeThumb)}
          size={item.size || size || "md"}
          dropRight={item.dropRight !== undefined ? item.dropRight : dropRight}
          dropTabs={Boolean(item.dropTabs || dropTabs)}
          dropTabSelected={item.dropTabSelected ?? 0}
          dropSize={item.dropSize || dropSize || "auto"}
          dropTheme={item.dropTheme || dropTheme || "dark"}
          parseMarkdown={item.parseMarkdown || parseMarkdown}
          linkComponent={linkComponent}
          onClick={handleItemClick}
        />
      );
    };

    return (
      <nav
        {...rest}
        ref={ref}
        className={[
          "js-panel-nav",
          `js-panel-nav--${theme || "notheme"}`,
          size ? `js-panel-nav--${size}` : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label={rest["aria-label"] ?? ariaLabel}
      >
        {(menu || showSearch) && (
          <div className="js-panel-nav__toolbar">
            {menu && (
              <JsBtnSplit
                size="sm"
                ariaLabel="View layout options"
                items={menuConfigButtons}
              />
            )}

            {showSearch && (
              <div
                className="js-panel-nav__search"
                role="search"
                aria-label={`Search ${itemUnits} in ${ariaLabel}`}
              >
                {searchOpen ? (
                  <div className="js-panel-nav__search-box">
                    <JsIcon
                      name="search"
                      className="js-panel-nav__search-icon"
                    />
                    <input
                      id={searchId}
                      ref={filterRef}
                      value={query}
                      type="search"
                      className="js-panel-nav__search-input"
                      placeholder={`Search ${itemUnits}`}
                      aria-label={`Search ${itemUnits}`}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        onSearch?.(e.target.value);
                      }}
                    />
                    {trimmedQuery.length > 0 && (
                      <output
                        htmlFor={searchId}
                        aria-live="polite"
                        className={[
                          "js-panel-nav__search-count",
                          count === 0
                            ? "js-panel-nav__search-count--empty"
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        {count}
                        <span className="js-sr-only"> {itemUnits} found</span>
                      </output>
                    )}
                    <button
                      type="button"
                      className="js-panel-nav__search-clear"
                      aria-label={
                        query.length ? "Clear search query" : "Close search"
                      }
                      onClick={handleClearSearch}
                    >
                      <JsIcon name="close" />
                    </button>
                  </div>
                ) : (
                  <button
                    ref={searchTriggerRef}
                    type="button"
                    className="js-panel-nav__search-trigger"
                    onClick={handleOpenSearch}
                  >
                    <JsIcon name="search" />
                    <span>Search {itemUnits}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {count > 0 ? (
          <div className="js-panel-nav__items">
            {grouped && groupedItems ? (
              <div className="js-panel-nav__grouped">
                {Object.entries(groupedItems).map(([groupKey, group], gIdx) => {
                  const groupLabelId =
                    groupKey.length > 0
                      ? `js-panel-nav-${reactId}-grp-${gIdx}`
                      : undefined;
                  return (
                    <section
                      key={groupKey}
                      aria-labelledby={groupLabelId}
                      className={[
                        "js-panel-nav__group",
                        groupLabelsLeft
                          ? "js-panel-nav__group--labels-left"
                          : "",
                        groupLabelsHidden
                          ? "js-panel-nav__group--labels-hidden"
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {groupKey.length > 0 && (
                        <div
                          id={groupLabelId}
                          className="js-panel-nav__group-label"
                        >
                          <JsMarkdown
                            parse={shouldParse("group")}
                            val={
                              groupLabelShowCount && group.length > 1
                                ? `${groupKey} (${group.length})`
                                : groupKey
                            }
                          />
                        </div>
                      )}
                      <div className={layoutClasses}>
                        {group.map(({ item, origIdx }) => (
                          <Fragment
                            key={
                              item.id != null
                                ? String(item.id)
                                : String(origIdx)
                            }
                          >
                            {renderEntry(item, origIdx)}
                          </Fragment>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className={layoutClasses}>
                {filteredList.map(({ item, origIdx }) => (
                  <Fragment
                    key={item.id != null ? String(item.id) : String(origIdx)}
                  >
                    {renderEntry(item, origIdx)}
                  </Fragment>
                ))}
              </div>
            )}
          </div>
        ) : search || total === 0 ? (
          <p
            className={`js-panel-nav__empty js-panel-nav__empty--${emptySize}`}
            role="status"
          >
            {empty != null ? empty : `No ${itemUnits}`}
          </p>
        ) : null}

        {!ignoreItemsLimit && itemsLimit != null && total > itemsLimit && (
          <div className="js-panel-nav__limited">
            <JsNavItem
              item={{
                label: loadAllLabel,
                button: "button",
                onClick: () => setIgnoreItemsLimit(true),
              }}
              theme="lightblue"
              size="sm"
            />
          </div>
        )}
      </nav>
    );
  }
);
