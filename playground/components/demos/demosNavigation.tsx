import { useState, type ComponentType } from "react";
import {
  JsBtnSplit,
  JsDrop,
  JsIcon,
  JsMarkdown,
  JsNavItem,
  JsNavItemActions,
  JsNavItemIcon,
  JsNavItemLabels,
  JsNavItemNotify,
  JsNavItemTags,
  JsNavList,
  JsPanel,
  JsPanelNavItem,
  type JsNavItemData,
  type JsNavItemTheme,
  type JsSize,
} from "@steelmasterj/js-components-react";
import { demoThumb } from "../../data/demoAssets";

const LIGHT_BG_THEMES: JsNavItemTheme[] = [
  "light",
  "dark",
  "dark-text",
  "lightblue",
  "blue",
  "blue-text",
  "darkblue",
  "darkblue-text",
  "green",
  "green-text",
  "orange",
  "orange-text",
  "lightorange",
  "purple",
  "purple-text",
  "heading",
  "light-xray",
];

const DARK_BG_THEMES: JsNavItemTheme[] = [
  "light-text",
  "headingdark",
  "dark-xray",
];

const NAV_SIZES: JsSize[] = ["xs", "sm", "md", "lg", "xl", "xxl"];

const NAV_DROPDOWN_SIMPLE: JsNavItemData = {
  label: "Dark Dropdown",
  icon: "list-ul",
  items: [
    { header: true, label: "Quick Actions" },
    { label: "Profile", icon: "check", onClick: () => {} },
    { label: "Notifications", icon: "bell", notifyCount: 4 },
    { divider: true },
    {
      label: "More Options",
      items: [
        { label: "Nested Action A", onClick: () => {} },
        { label: "External Guide", linkExt: "https://react.dev" },
      ],
    },
  ],
};

const NAV_DROPDOWN_LIGHT: JsNavItemData = {
  label: "Light Menu",
  icon: "ellipsis-vertical",
  items: [
    { label: "Edit", icon: "check" },
    { label: "Duplicate" },
    { divider: true },
    { label: "Disabled Option", disabled: true },
  ],
};

const NAV_DROPDOWN_TABBED: JsNavItemData = {
  label: "Tabbed Dropdown",
  icon: "table-cells",
  items: [
    {
      id: "recent",
      label: "Recent",
      items: [
        { label: "*Project Alpha* gn[Active]", subLabel: "Updated 2m ago" },
        { label: "Design Tokens", subLabel: "Updated 1h ago" },
      ],
    },
    {
      id: "starred",
      label: "Starred",
      items: [
        { label: "Component Guide bl[Docs]", linkExt: "https://react.dev" },
        { label: "Accessibility Checklist", icon: "check" },
      ],
    },
  ],
};

export function DemoJsNavItem() {
  const [lastNavClick, setLastNavClick] = useState("");

  const onNavClick = (_event: unknown, item: JsNavItemData) => {
    setLastNavClick(item?.label || "(unnamed)");
  };

  return (
    <div className="pg-stack">
      {lastNavClick && (
        <p className="pg-hint" role="status" aria-live="polite">
          Last clicked item: <strong>{lastNavClick}</strong>
        </p>
      )}

      <div className="pg-card">
        <h3>Interactive Types &amp; States</h3>
        <div className="pg-row">
          <JsNavItem
            item={{ label: "Action Button", icon: "check", button: "button" }}
            theme="blue"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{
              label: "Active Item",
              icon: "bell",
              active: true,
              notifyCount: 3,
              notifyUnits: "alert",
            }}
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{
              label: "React Docs",
              linkExt: "https://react.dev",
              tip: "Opens in new tab",
              tipPos: "t",
            }}
            theme="lightblue"
          />
          <JsNavItem
            item={{
              label: "Internal Route",
              route: "#sec-js-nav-item",
              arrow: true,
            }}
            theme="light"
          />
          <JsNavItem
            item={{ label: "Loading...", wait: true, disabled: true }}
            theme="blue"
          />
          <JsNavItem
            item={{
              label: "*Composed* Item",
              subLabel: "Tags + Icon + Notify + Action",
              tags: "gn[New] bl[v19]",
              icon: "search",
              notifyCount: 7,
              notifyColor: "red",
              arrow: true,
              tip: "Hover or keyboard focus me!",
              tipPos: "tr",
            }}
            parseMarkdown={true}
            theme="light"
            onClick={onNavClick}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Dropdown Menus (Nested Submenu, Light Right-Aligned &amp; Tabbed &mdash; Auto-Flips Near Viewport Edges)
        </h3>
        <div className="pg-row">
          <JsNavItem
            item={NAV_DROPDOWN_SIMPLE}
            theme="dark"
            dropTheme="dark"
            dropSize="md"
            onClick={onNavClick}
          />
          <JsNavItem
            item={NAV_DROPDOWN_LIGHT}
            theme="light"
            dropTheme="light"
            dropSize="sm"
            dropRight={true}
            onClick={onNavClick}
          />
          <JsNavItem
            item={NAV_DROPDOWN_TABBED}
            theme="blue"
            dropTabs={true}
            dropTheme="dark"
            dropSize="lg"
            parseMarkdown={true}
            onClick={onNavClick}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>Color Themes (Solid, Soft &amp; Text Variants)</h3>
        <div className="pg-row">
          {LIGHT_BG_THEMES.map((t) => (
            <JsNavItem
              key={t}
              item={{ label: t, button: "button" }}
              theme={t}
              size="sm"
              onClick={onNavClick}
            />
          ))}
        </div>
        <div className="pg-row pg-dark-strip">
          {DARK_BG_THEMES.map((t) => (
            <JsNavItem
              key={t}
              item={{ label: t, button: "button" }}
              theme={t}
              size="sm"
              onClick={onNavClick}
            />
          ))}
        </div>
      </div>

      <div className="pg-card">
        <h3>Sizes (xs, sm, md, lg, xl, xxl)</h3>
        <div className="pg-row">
          {NAV_SIZES.map((s) => (
            <JsNavItem
              key={s}
              item={{ label: s.toUpperCase(), icon: "check", button: "button" }}
              size={s}
              theme="lightblue"
              onClick={onNavClick}
            />
          ))}
        </div>
      </div>

      <div className="pg-card">
        <h3>Shapes (Circle, Thumbnail Card &amp; Inset)</h3>
        <div className="pg-row">
          <JsNavItem
            item={{ label: "Profile", icon: "bell", button: "button" }}
            theme="blue"
            circle={true}
            onClick={onNavClick}
          />
          <JsNavItem
            item={{
              label: "Thumbnail Card",
              subLabel: "Responsive image card",
              img: demoThumb,
              imgAlt: "Geometric card preview",
              tags: ["Featured"],
              notifyCount: 2,
              button: "button",
            }}
            theme="light"
            thumb={true}
            onClick={onNavClick}
          />
          <JsNavItem
            item={{ label: "Inset Style", icon: "check", button: "button" }}
            theme="lightblue"
            inset={true}
            onClick={onNavClick}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>Sub-Item: NavItemIcon (Built-in Icon, Custom SVG, Number &amp; Thumbnail)</h3>
        <div className="pg-row">
          <JsNavItem
            item={{ label: "Built-in Icon", icon: "bell", iconColor: "#1d6f90", button: "button" }}
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{ label: "Custom SVG Prop", subLabel: "Zero FontAwesome", button: "button" }}
            theme="purple"
            onClick={onNavClick}
            icon={
              <JsIcon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </JsIcon>
            }
          />
          <JsNavItem
            item={{ label: "Active Users", subLabel: "Number media", number: 42, button: "button" }}
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{
              label: "Avatar Thumbnail",
              subLabel: "Inline image",
              img: demoThumb,
              imgAlt: "Sample geometric avatar",
              button: "button",
            }}
            theme="light"
            onClick={onNavClick}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>Sub-Item: NavItemLabels (Truncated vs Wrapped &amp; Markdown)</h3>
        <div className="pg-grid-2">
          <JsNavItem
            block={true}
            theme="light"
            item={{
              label: "Single Line Truncated Label That Is Very Long For Testing Overflow",
              subLabel: "Compact truncated subtitle",
              button: "button",
            }}
            onClick={onNavClick}
          />
          <JsNavItem
            block={true}
            theme="light"
            parseMarkdown={true}
            wrap={true}
            item={{
              label: "*Formatted* Label gn[New]",
              subLabel: "Wrapped _subtitle_ that flows cleanly across narrow viewports.",
              button: "button",
            }}
            onClick={onNavClick}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>Sub-Item: NavItemNotify (All WCAG AA Badge Colors, Counts, Labels &amp; Icons)</h3>
        <div className="pg-row">
          <JsNavItem
            item={{ label: "Messages", notifyCount: 3, notifyUnits: "message", button: "button" }}
            notifyColor="orange"
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{ label: "Alerts", notifyCount: 12, notifyUnits: "alert", button: "button" }}
            notifyColor="red"
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{ label: "Status", notifyLabel: "Online", notifyIcon: "check", button: "button" }}
            notifyColor="green"
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{ label: "Updates", notifyCount: 5, notifyIcon: "bell", button: "button" }}
            notifyColor="blue"
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{ label: "Archived", notifyLabel: "Muted", button: "button" }}
            notifyColor="grey"
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{ label: "Light Badge", notifyLabel: "Info", button: "button" }}
            notifyColor="light"
            theme="dark"
            onClick={onNavClick}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>Sub-Item: NavItemTags (Array Tags &amp; Colored Markdown Tags)</h3>
        <div className="pg-row pg-row--spacious">
          <JsNavItem
            item={{
              label: "Array Tags",
              subLabel: "Semantic tag list overlay",
              tags: ["React", "WCAG AA"],
              button: "button",
            }}
            theme="light"
            onClick={onNavClick}
          />
          <JsNavItem
            item={{
              label: "Markdown Tags",
              subLabel: "Color-coded status tags",
              tags: "bl[Info] gn[Stable] or[Beta]",
              button: "button",
            }}
            theme="light"
            onClick={onNavClick}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Sub-Item: NavItemActions (External, Spinner, Check, Arrow, Dropdown, Kabob &amp; Custom Action)
        </h3>
        <div className="pg-row">
          <JsNavItem item={{ label: "External", linkExt: "https://react.dev" }} theme="light" />
          <JsNavItem item={{ label: "Working", wait: true, button: "button" }} theme="light" onClick={onNavClick} />
          <JsNavItem item={{ label: "Saved", check: true, button: "button" }} theme="light" onClick={onNavClick} />
          <JsNavItem item={{ label: "Continue", arrow: true, button: "button" }} theme="light" onClick={onNavClick} />
          <JsNavItem item={{ label: "Options", kabob: true, button: "button" }} theme="light" onClick={onNavClick} />
          <JsNavItem
            item={{ label: "Custom Action SVG", button: "button" }}
            theme="lightblue"
            onClick={onNavClick}
            action={
              <JsIcon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M5 12h14M12 5l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth={2}
                    fill="none"
                  />
                </svg>
              </JsIcon>
            }
          />
        </div>
      </div>
    </div>
  );
}

export function DemoJsNavItemActions() {
  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>
          Standalone <code>JsNavItemActions</code> Priority &amp; States
        </h3>
        <div className="pg-row">
          <span className="pg-chip"><JsNavItemActions item={{ linkExt: "https://react.dev" }} /> linkExt</span>
          <span className="pg-chip"><JsNavItemActions item={{ wait: true }} /> wait (spinner)</span>
          <span className="pg-chip"><JsNavItemActions item={{ check: true }} /> check</span>
          <span className="pg-chip"><JsNavItemActions item={{ arrow: true }} /> arrow</span>
          <span className="pg-chip"><JsNavItemActions item={{ items: [{ label: "A" }] }} /> items (caret-down)</span>
          <span className="pg-chip"><JsNavItemActions item={{ kabob: true }} /> kabob</span>
          <span className="pg-chip"><JsNavItemActions item={{ actionIcon: "search", actionIconColor: "#1d6f90" }} /> actionIcon override</span>
          <span className="pg-chip">
            <JsNavItemActions item={{ arrow: true }}>
              <JsIcon color="#a64b00">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth={2} fill="none" />
                </svg>
              </JsIcon>
            </JsNavItemActions>
            Custom SVG children
          </span>
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Composed Inside <code>JsNavItem</code> (Including <code>actionIcon: false</code> Suppression)
        </h3>
        <div className="pg-row">
          <JsNavItem theme="light" item={{ label: "External", linkExt: "https://react.dev" }} />
          <JsNavItem theme="light" item={{ label: "External (No Icon)", linkExt: "https://react.dev", actionIcon: false }} />
          <JsNavItem theme="light" item={{ label: "Working", wait: true, button: "button" }} />
          <JsNavItem theme="light" item={{ label: "Saved", check: true, button: "button" }} />
          <JsNavItem theme="light" item={{ label: "Continue", arrow: true, button: "button" }} />
          <JsNavItem theme="light" item={{ label: "Options", kabob: true, button: "button" }} />
        </div>
      </div>
    </div>
  );
}

export function DemoJsNavItemIcon() {
  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>
          Standalone <code>JsNavItemIcon</code> Modes (Icon, Colored, Large w/ subLabel, Number, Thumbnail, Children)
        </h3>
        <div className="pg-row pg-row--spacious">
          <span className="pg-chip"><JsNavItemIcon item={{ icon: "bell" }} /> Built-in Icon</span>
          <span className="pg-chip"><JsNavItemIcon item={{ icon: "check-circle", iconColor: "#1e7e34" }} /> Colored Icon</span>
          <span className="pg-chip"><JsNavItemIcon item={{ icon: "search", label: "Search", subLabel: "Scales up" }} /> Large Icon (label + subLabel)</span>
          <span className="pg-chip"><JsNavItemIcon item={{ number: 42 }} /> Number (42)</span>
          <span className="pg-chip"><JsNavItemIcon item={{ number: 7, subLabel: "Alerts" }} /> Large Number</span>
          <span className="pg-chip"><JsNavItemIcon item={{ img: demoThumb, imgAlt: "User avatar" }} /> Thumbnail Image</span>
          <span className="pg-chip">
            <JsNavItemIcon item={{ iconColor: "#7b3896" }}>
              <JsIcon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </JsIcon>
            </JsNavItemIcon>
            Custom SVG Children
          </span>
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Composed Inside <code>JsNavItem</code> (Default, Circle, Thumb)
        </h3>
        <div className="pg-row">
          <JsNavItem theme="light" item={{ label: "Number Media", subLabel: "Active users", number: 128, button: "button" }} />
          <JsNavItem theme="blue" circle={true} item={{ label: "Circle", icon: "bell", button: "button" }} />
          <JsNavItem theme="light" thumb={true} item={{ label: "Thumb Card", subLabel: "Lazy image", img: demoThumb, imgAlt: "Preview", button: "button" }} />
        </div>
      </div>
    </div>
  );
}

export function DemoJsNavItemLabels() {
  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>
          Standalone <code>JsNavItemLabels</code> (Truncated, Wrapped, Selective Wrap &amp; Markdown)
        </h3>
        <div className="pg-grid-2">
          <div className="pg-chip" style={{ borderRadius: "var(--js-radius-md)", padding: "0.65rem 0.85rem" }}>
            <JsNavItemLabels
              item={{
                label: "Single-Line Truncated Primary Label That Overflows Narrow Containers",
                subLabel: "Single-line truncated secondary subtitle as well",
              }}
            />
          </div>
          <div className="pg-chip" style={{ borderRadius: "var(--js-radius-md)", padding: "0.65rem 0.85rem" }}>
            <JsNavItemLabels
              wrap={true}
              parseMarkdown={true}
              item={{
                label: "**Wrapped** *Markdown* Label gn[Ready]",
                subLabel: "Both label and _subLabel_ wrap cleanly across narrow 320px viewports.",
              }}
            />
          </div>
          <div className="pg-chip" style={{ borderRadius: "var(--js-radius-md)", padding: "0.65rem 0.85rem" }}>
            <JsNavItemLabels
              wrapLabel={true}
              item={{
                label: "wrapLabel=true allows the primary heading to wrap onto multiple lines cleanly",
                subLabel: "subLabel stays single-line truncated here for contrast",
              }}
            />
          </div>
          <div className="pg-chip" style={{ borderRadius: "var(--js-radius-md)", padding: "0.65rem 0.85rem" }}>
            <JsNavItemLabels
              wrapSubLabel={true}
              parseMarkdown="subLabel"
              item={{
                label: "Selective Markdown (parseMarkdown=subLabel)",
                subLabel: "Primary *stays raw*, while _subLabel_ parses **markdown** bl[Tag].",
              }}
            />
          </div>
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Composed Inside <code>JsNavItem</code>
        </h3>
        <div className="pg-grid-2">
          <JsNavItem
            block={true}
            theme="light"
            item={{
              label: "Truncated Long Label For Navigation Bars And Dense Toolbars",
              subLabel: "Secondary metadata truncated with ellipsis",
              button: "button",
            }}
          />
          <JsNavItem
            block={true}
            theme="lightblue"
            wrap={true}
            parseMarkdown={true}
            item={{
              label: "*Wrapped* Composed Label gn[v19]",
              subLabel: "Full descriptive subLabel wraps cleanly inside block JsNavItem.",
              button: "button",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function DemoJsNavItemNotify() {
  const [liveCount, setLiveCount] = useState(3);

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>
          All WCAG AA Badge Colors (<code>notifyColor</code>)
        </h3>
        <div className="pg-row">
          <span className="pg-chip">
            <JsNavItemNotify item={{ notifyCount: 3, notifyUnits: "message" }} notifyColor="orange" />
            orange (default)
          </span>
          <span className="pg-chip">
            <JsNavItemNotify item={{ notifyCount: 12, notifyUnits: "alert" }} notifyColor="red" />
            red
          </span>
          <span className="pg-chip">
            <JsNavItemNotify item={{ notifyLabel: "Online", notifyIcon: "check" }} notifyColor="green" />
            green + label + icon
          </span>
          <span className="pg-chip">
            <JsNavItemNotify item={{ notifyCount: 5, notifyIcon: "bell" }} notifyColor="blue" />
            blue + count + icon
          </span>
          <span className="pg-chip">
            <JsNavItemNotify item={{ notifyLabel: "Muted" }} notifyColor="grey" />
            grey / gray
          </span>
          <span className="pg-chip pg-dark-strip pg-dark-strip--flush">
            <JsNavItemNotify item={{ notifyLabel: "Info" }} notifyColor="light" />
            light / white
          </span>
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Live Region (<code>live=true</code>, <code>aria-live=&quot;polite&quot;</code>) &amp; Custom <code>icon</code> Prop
        </h3>
        <div className="pg-row">
          <JsNavItemNotify
            item={{ notifyCount: liveCount, notifyUnits: "unread item" }}
            notifyColor="blue"
            live={true}
          />
          <JsNavItem
            size="xs"
            theme="light"
            item={{ label: "-1", button: "button" }}
            onClick={() => setLiveCount((c) => Math.max(0, c - 1))}
          />
          <JsNavItem
            size="xs"
            theme="blue"
            item={{ label: "+1", button: "button" }}
            onClick={() => setLiveCount((c) => c + 1)}
          />
          <JsNavItemNotify
            item={{ notifyLabel: "Starred" }}
            notifyColor="orange"
            icon={
              <JsIcon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </JsIcon>
            }
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Composed Inside <code>JsNavItem</code>
        </h3>
        <div className="pg-row">
          <JsNavItem
            theme="light"
            notifyColor="red"
            item={{ label: "Inbox", icon: "bell", notifyCount: 9, notifyUnits: "message", button: "button" }}
          />
          <JsNavItem
            theme="dark"
            notifyColor="light"
            item={{ label: "Deployments", notifyLabel: "Synced", notifyIcon: "check", button: "button" }}
          />
        </div>
      </div>
    </div>
  );
}

export function DemoJsNavItemTags() {
  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>
          Standalone <code>JsNavItemTags</code> (Array Tags vs Color-Coded Markdown Tags)
        </h3>
        <div className="pg-stack">
          <div className="pg-row">
            <span>Array <code>tags</code>:</span>
            <JsNavItemTags item={{ tags: ["React 18 & 19", "TypeScript", "WCAG 2.1 AA"] }} />
          </div>
          <div className="pg-row">
            <span>Markdown <code>tags</code>:</span>
            <JsNavItemTags
              item={{
                tags: "[Default] bl[Info] gn[Stable] yw[Review] or[Beta] rd[Breaking] pu[Pro] dk[Dark]",
              }}
            />
          </div>
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Overlay Tag Positioning Inside <code>JsNavItem</code>
        </h3>
        <div className="pg-row pg-row--spacious">
          <JsNavItem
            theme="light"
            item={{
              label: "Array Overlay",
              subLabel: "Positioned at top-start",
              tags: ["New", "v0.1"],
              button: "button",
            }}
          />
          <JsNavItem
            theme="lightblue"
            item={{
              label: "Markdown Overlay",
              subLabel: "Color-coded pills",
              tags: "gn[Stable] bl[Accessible]",
              button: "button",
            }}
          />
        </div>
      </div>
    </div>
  );
}

const DROP_SIMPLE_ITEMS: JsNavItemData[] = [
  { header: true, label: "Actions" },
  { label: "View Details", icon: "search" },
  { label: "Mark Complete", icon: "check" },
  { divider: true },
  { label: "React Docs", linkExt: "https://react.dev" },
];

export function DemoJsPanelNavItem() {
  const [lastClick, setLastClick] = useState("");
  const onClick = (_e: unknown, item: JsNavItemData) => {
    setLastClick(item?.label || "(clicked)");
  };

  return (
    <div className="pg-stack">
      {lastClick && (
        <p className="pg-hint" role="status" aria-live="polite">
          Last clicked: <strong>{lastClick}</strong>
        </p>
      )}

      <div className="pg-card">
        <h3>
          <code>dropPos</code> Variants &amp; Prop Forwarding (<code>icon</code>, <code>tags</code>)
        </h3>
        <div className="pg-row">
          <JsPanelNavItem
            theme="blue"
            dropPos="br"
            item={{
              label: "Panel Item (dropPos=br)",
              icon: "bell",
              notifyCount: 2,
              items: DROP_SIMPLE_ITEMS,
            }}
            onClick={onClick}
          />
          <JsPanelNavItem
            theme="light"
            dropPos="bl"
            item={{
              label: "Panel Item (dropPos=bl)",
              icon: "list-ul",
              items: DROP_SIMPLE_ITEMS,
            }}
            onClick={onClick}
          />
          <JsPanelNavItem
            theme="light"
            item={{
              label: "Forwarded Custom SVG Icon",
              subLabel: "Delegates to JsNavItem",
              button: "button",
            }}
            onClick={onClick}
            icon={
              <JsIcon color="#1e7e34">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </JsIcon>
            }
          />
        </div>
      </div>

      <JsPanel
        as="div"
        headingLevel={3}
        title="Inside JsPanel Header Slot"
        height="auto"
        scroll={false}
        headerRight={
          <JsPanelNavItem
            size="xs"
            theme="lightblue"
            dropPos="br"
            dropTheme="light"
            item={{
              label: "Panel Menu",
              icon: "ellipsis-vertical",
              items: DROP_SIMPLE_ITEMS,
            }}
            onClick={onClick}
          />
        }
      >
        <p className="pg-panel-line">
          <code>JsPanelNavItem</code> wraps <code>JsNavItem</code> with panel-centric{" "}
          <code>dropPos</code> alignment (<code>bl</code>, <code>br</code>, <code>tl</code>,{" "}
          <code>tr</code>, <code>l</code>, <code>r</code>) and forwards all props and events.
        </p>
      </JsPanel>
    </div>
  );
}

const SPLIT_PUBLISH_ITEMS: JsNavItemData[] = [
  { label: "Publish", icon: "check", button: "button" },
  {
    tip: "Publish options",
    items: [
      { label: "Publish Now", icon: "check" },
      { label: "Schedule...", icon: "bell" },
      { divider: true },
      { label: "Save as Draft" },
    ],
  },
];

export function DemoJsBtnSplit() {
  const [lastClick, setLastClick] = useState("");
  const onClick = (_e: unknown, item: JsNavItemData) => {
    setLastClick(item?.label || item?.tip || "(clicked)");
  };

  return (
    <div className="pg-stack">
      {lastClick && (
        <p className="pg-hint" role="status" aria-live="polite">
          Last clicked: <strong>{lastClick}</strong>
        </p>
      )}

      <div className="pg-card">
        <h3>Connected Split Button with Action Dropdown &amp; Sizes (sm, md, lg)</h3>
        <div className="pg-row">
          <JsBtnSplit size="sm" theme="blue" ariaLabel="Publish actions small" items={SPLIT_PUBLISH_ITEMS} onClick={onClick} />
          <JsBtnSplit size="md" theme="lightblue" ariaLabel="Publish actions medium" items={SPLIT_PUBLISH_ITEMS} onClick={onClick} />
          <JsBtnSplit size="lg" theme="green" ariaLabel="Publish actions large" items={SPLIT_PUBLISH_ITEMS} onClick={onClick} />
        </div>
      </div>

      <div className="pg-card">
        <h3>Grow Modes (grow=&quot;first&quot;, grow=&quot;first-hover&quot;, grow=&quot;last&quot;, grow=&quot;all&quot;)</h3>
        <div className="pg-stack">
          <JsBtnSplit
            grow="first"
            theme="light"
            ariaLabel="Grow first group"
            items={[
              { label: "Primary (grow=first)", icon: "check", button: "button" },
              { label: "Edit", button: "button" },
              { icon: "ellipsis-vertical", tip: "More", items: [{ label: "Archive" }, { label: "Delete" }] },
            ]}
            onClick={onClick}
          />
          <JsBtnSplit
            grow="first-hover"
            theme="light"
            ariaLabel="Grow first-hover group"
            items={[
              { label: "Hover me to highlight siblings (grow=first-hover)", button: "button" },
              { label: "Info", button: "button" },
              { label: "Open", arrow: true, button: "button" },
            ]}
            onClick={onClick}
          />
          <JsBtnSplit
            grow="last"
            theme="light"
            ariaLabel="Grow last group"
            items={[
              { icon: "bell", tip: "Alerts", button: "button" },
              { label: "Stretched Trailing Button (grow=last)", button: "button" },
            ]}
            onClick={onClick}
          />
          <JsBtnSplit
            grow="all"
            theme="dark"
            ariaLabel="Equal width segmented buttons"
            items={[
              { label: "Day", active: true, button: "button" },
              { label: "Week", button: "button" },
              { label: "Month", button: "button" },
            ]}
            onClick={onClick}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>Spaced Pill Mode (spaced=true) &amp; Circle Mode (circle=true)</h3>
        <div className="pg-stack">
          <JsBtnSplit
            spaced={true}
            grow="all"
            theme="lightblue"
            ariaLabel="Spaced navigation actions"
            items={[
              { label: "Back", icon: "chevron-left", button: "button" },
              { label: "Save Draft", button: "button" },
              { label: "Next", icon: "chevron-right", button: "button" },
            ]}
            onClick={onClick}
          />
          <JsBtnSplit
            circle={true}
            spaced={true}
            theme="purple"
            ariaLabel="Circle icon actions"
            items={[
              { label: "Alerts", icon: "bell", button: "button" },
              { label: "Find", icon: "search", button: "button" },
            ]}
            onClick={onClick}
          />
        </div>
      </div>
    </div>
  );
}

const NAV_LIST_DEMO_ITEMS: JsNavItemData[] = [
  { header: true, label: "Workspace" },
  { label: "Dashboard", icon: "table-cells", active: true },
  { label: "Notifications", icon: "bell", notifyCount: 6, notifyColor: "red" },
  { divider: true },
  {
    split: true,
    items: [
      { label: "Import", button: "button" },
      { label: "Export", button: "button" },
    ],
  },
  { divider: true },
  {
    label: "Nested Tools",
    items: [
      { label: "Token Inspector" },
      { label: "WCAG Audit", icon: "check" },
    ],
  },
];

const NAV_LIST_LIGHT_ITEMS: JsNavItemData[] = [
  { header: true, label: "Resources *v19*" },
  {
    component: JsMarkdown as unknown as ComponentType<Record<string, unknown>>,
    props: {
      val: "Custom **component** row rendered inside JsNavList bl[Live]",
      parse: true,
    },
  },
  { divider: true },
  { label: "Design System", subLabel: "Tokens & vanilla CSS", icon: "check" },
  { label: "External Guide", linkExt: "https://react.dev" },
];

export function DemoJsNavList() {
  const [lastSelect, setLastSelect] = useState("");
  const onSelect = (item: JsNavItemData) => {
    setLastSelect(item?.label || "(selected)");
  };

  return (
    <div className="pg-stack">
      {lastSelect && (
        <p className="pg-hint" role="status" aria-live="polite">
          Last selected: <strong>{lastSelect}</strong>
        </p>
      )}

      <div className="pg-grid-2">
        <div className="pg-card pg-dark-card">
          <h3>Dark Theme (menu=true, Headers, Dividers, Embedded JsBtnSplit &amp; Nested Submenu)</h3>
          <JsNavList
            theme="dark"
            size="sm"
            menu={true}
            parseMarkdown={true}
            ariaLabel="Dark navigation list"
            items={NAV_LIST_DEMO_ITEMS}
            onSelect={onSelect}
          />
        </div>

        <div className="pg-card">
          <h3>Light Theme (Custom component Entry, Badges &amp; External Link)</h3>
          <JsNavList
            theme="light"
            size="sm"
            parseMarkdown={true}
            ariaLabel="Light navigation list"
            items={NAV_LIST_LIGHT_ITEMS}
            onSelect={onSelect}
          />
        </div>
      </div>
    </div>
  );
}

const TABBED_DROP_ITEMS: JsNavItemData[] = [
  {
    id: "recent",
    label: "Recent",
    items: [
      { label: "*Project Alpha* gn[Active]", subLabel: "Updated 2m ago" },
      { label: "Design Tokens", subLabel: "Updated 1h ago" },
    ],
  },
  {
    id: "starred",
    label: "Starred",
    items: [
      { label: "Component Guide bl[Docs]", linkExt: "https://react.dev" },
      { label: "Accessibility Checklist", icon: "check" },
    ],
  },
];

export function DemoJsDrop() {
  const [controlledDropOpen, setControlledDropOpen] = useState(false);
  const [lastSelect, setLastSelect] = useState("");

  const onSelect = (item: JsNavItemData) => {
    setLastSelect(item?.label || "(selected)");
  };

  return (
    <div className="pg-stack">
      {lastSelect && (
        <p className="pg-hint" role="status" aria-live="polite">
          Last selected: <strong>{lastSelect}</strong>
        </p>
      )}

      <div className="pg-card">
        <h3>Triggered Dropdowns (Auto-Flips Above Near Bottom Edge, Escape &amp; Outside-Click Close)</h3>
        <div className="pg-row">
          <JsDrop
            triggerLabel="Dark Menu (sm)"
            triggerIcon="list-ul"
            theme="dark"
            size="sm"
            items={DROP_SIMPLE_ITEMS}
            onSelect={onSelect}
          />
          <JsDrop
            triggerLabel="Light Tabbed (md, right)"
            triggerIcon="table-cells"
            theme="light"
            size="md"
            tabs={true}
            right={true}
            parseMarkdown={true}
            items={TABBED_DROP_ITEMS}
            onSelect={onSelect}
          />
          <JsDrop
            triggerLabel="Dynamic component (md)"
            theme="light"
            size="md"
            component={JsMarkdown as unknown as ComponentType<Record<string, unknown>>}
            componentProps={{
              val: "Rendered inside **JsDrop** via **component** gn[Live]",
              parse: true,
            }}
          />
          <JsDrop
            open={controlledDropOpen}
            onOpenChange={setControlledDropOpen}
            triggerLabel="Controlled open"
            theme="dark"
            size="sm"
          >
            {({ close }) => (
              <div className="pg-drop-custom">
                <p>Custom children render prop inside <code>JsDrop</code>.</p>
                <JsNavItem
                  size="xs"
                  theme="blue"
                  item={{ label: "Close Programmatically", button: "button" }}
                  onClick={() => close()}
                />
              </div>
            )}
          </JsDrop>
          <JsDrop
            theme="light"
            size="md"
            items={DROP_SIMPLE_ITEMS}
            onSelect={onSelect}
            renderTrigger={({ open, toggle, panelId }) => (
              <JsNavItem
                theme="lightblue"
                size="sm"
                item={{
                  label: open ? "Close Custom Trigger" : "Custom renderTrigger",
                  icon: "bell",
                  button: "button",
                  ariaExpanded: open,
                  ariaControls: panelId,
                }}
                onClick={toggle}
              />
            )}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>Standalone Inline Panels (No Trigger &mdash; Backwards-Compatible Panel Mode)</h3>
        <div className="pg-row pg-row--top">
          <JsDrop
            theme="dark"
            size="sm"
            ariaLabel="Inline dark panel"
            items={DROP_SIMPLE_ITEMS}
            onSelect={onSelect}
          />
          <JsDrop
            theme="light"
            size="md"
            tabs={true}
            parseMarkdown={true}
            ariaLabel="Inline light tabbed panel"
            items={TABBED_DROP_ITEMS}
            onSelect={onSelect}
          />
        </div>
      </div>
    </div>
  );
}
