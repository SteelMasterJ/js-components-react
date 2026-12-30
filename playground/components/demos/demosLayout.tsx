import { useState } from "react";
import {
  JsAccordion,
  JsIcon,
  JsNavItem,
  JsPanel,
  JsPanelNav,
  JsTable,
  JsTitleBar,
  type JsAccordionValue,
  type JsNavItemData,
  type JsTableRow,
} from "@steelmasterj/js-components-react";
import { demoHeroBg, demoThumb } from "../../data/demoAssets";

export function DemoJsPanel() {
  const [lastAction, setLastAction] = useState("");
  const onAction = (_e: unknown, item: JsNavItemData) => {
    setLastAction(item?.label || "(panel action)");
  };

  return (
    <div className="pg-stack">
      {lastAction && (
        <p className="pg-hint" role="status" aria-live="polite">
          Panel action clicked: <strong>{lastAction}</strong>
        </p>
      )}

      <div className="pg-grid-2">
        <JsPanel
          title="Scrollable *Panel* bl[Live]"
          headingLevel={3}
          parseMarkdown={true}
          icon="list-ul"
          height="sm"
          scrollHint={true}
          footer={{
            label: "View all activity",
            linkExt: "https://react.dev",
            icon: "external",
          }}
          headerRight={
            <JsNavItem
              size="xs"
              theme="lightblue"
              item={{ label: "Refresh", button: "button" }}
              onClick={onAction}
            />
          }
        >
          {Array.from({ length: 8 }, (_, idx) => (
            <p key={idx} className="pg-panel-line">
              Activity entry #{idx + 1} &mdash; scroll or click the accessible chevron nudge
              buttons.
            </p>
          ))}
        </JsPanel>

        <JsPanel
          as="article"
          title="Compact Card with Above Note"
          headingLevel={3}
          aboveNote="Featured gn[New]"
          parseMarkdown={true}
          compact={true}
          height="auto"
          scroll={false}
          img={demoThumb}
          imgAlt="Geometric emblem"
          banner="Updated today"
          bannerDark={false}
          notify="2 updates"
          notifyDark={false}
          footerContent={
            <JsNavItem
              size="sm"
              theme="blue"
              item={{ label: "Open Details", arrow: true, button: "button" }}
              onClick={onAction}
            />
          }
        >
          <p className="pg-panel-line">
            Uses semantic <code>&lt;article&gt;</code>, <code>&lt;header&gt;</code>, and{" "}
            <code>&lt;footer&gt;</code> with zero rigid <code>min-width</code> locks.
          </p>
        </JsPanel>

        <JsPanel
          title="Hero Background Panel"
          headingLevel={3}
          titleBackgroundTransparent={true}
          backgroundImage={demoHeroBg}
          backgroundImageShadeTop={true}
          backgroundImageZoom={true}
          height="md"
          scroll={false}
          primaryAction={{
            label: "Explore",
            icon: "search",
            button: "button",
            circle: true,
          }}
          caption={{
            label: "Hover to zoom background",
            link: "#sec-js-panel",
            dark: true,
          }}
          onActionClick={onAction}
          icon={
            <JsIcon color="#ffffff">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </JsIcon>
          }
        />

        <JsPanel
          as="aside"
          title="Dark Title & SubActions Slot"
          headingLevel={3}
          titleDark={true}
          titleSize="lg"
          backgroundColor="#25282c"
          height="auto"
          scroll={false}
          subActions={
            <div className="pg-row" style={{ padding: "0.35rem 0" }}>
              <JsNavItem
                size="xs"
                theme="dark-text"
                item={{ label: "Filter", icon: "search", button: "button" }}
                onClick={onAction}
              />
              <JsNavItem
                size="xs"
                theme="dark-text"
                item={{ label: "Alerts", icon: "bell", button: "button" }}
                onClick={onAction}
              />
            </div>
          }
        >
          <p className="pg-panel-line" style={{ color: "var(--js-color-text-inverse)" }}>
            Demonstrates <code>as=&quot;aside&quot;</code>, <code>titleDark</code>,{" "}
            <code>titleSize=&quot;lg&quot;</code>, <code>backgroundColor</code>, and the{" "}
            <code>subActions</code> prop.
          </p>
        </JsPanel>
      </div>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    id: "shipping",
    label: "How does keyboard navigation work?",
    subLabel: "WAI-ARIA Accordion pattern",
    icon: "info-circle",
    badge: "WCAG AA",
  },
  {
    id: "theming",
    label: "Can I customize colors and spacing?",
    subLabel: "Uses --js-* CSS custom properties",
    icon: "check-circle",
  },
  {
    id: "disabled",
    label: "Archived policy section (Disabled)",
    disabled: true,
    content: "Unavailable content.",
  },
  {
    id: "ssr",
    label: "Is JsAccordion safe for SSR / Next.js?",
    icon: "bell",
    badge: 2,
  },
];

const DARK_ACCORDION_ITEMS = [
  {
    id: "tokens",
    label: "**Design Tokens** bl[CSS]",
    content:
      "Overrides --js-color-surface-dark, --js-color-primary-soft, and --js-transition-fast cleanly.",
  },
  {
    id: "a11y",
    label: "**Accessibility** gn[Verified]",
    content:
      'Semantic headings (headingLevel), aria-expanded, aria-controls, and role="region" panels.',
  },
  {
    id: "motion",
    label: "_Reduced Motion_ Support",
    content:
      "Chevron rotation and hover transitions disable automatically under prefers-reduced-motion: reduce.",
  },
];

const FLUSH_ACCORDION_ITEMS = [
  {
    label: "Step 1: Install the package",
    content: "Run npm install @steelmasterj/js-components-react in your React app.",
  },
  {
    label: "Step 2: Import the stylesheet",
    content: "Import @steelmasterj/js-components-react/style.css once in src/main.tsx.",
  },
  {
    label: "Step 3: Compose with props",
    content: "Use panels or renderPanel props for rich custom content.",
  },
];

export function DemoJsAccordion() {
  const [singleOpen, setSingleOpen] = useState<JsAccordionValue>("shipping");
  const [multiOpen, setMultiOpen] = useState<JsAccordionValue>(["tokens", "a11y"]);

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>
          Light Theme, Bordered (default), Single-Expand, Icons, Badges &amp; Disabled (value=
          {String(singleOpen ?? "null")})
        </h3>
        <JsAccordion
          value={singleOpen}
          onValueChange={setSingleOpen}
          items={FAQ_ITEMS}
          headingLevel={4}
          ariaLabel="Frequently asked questions"
          panels={{
            "item-shipping": (
              <p>
                Focus any accordion header button and press <strong>ArrowDown</strong>,{" "}
                <strong>ArrowUp</strong>, <strong>Home</strong>, or <strong>End</strong> to move
                across enabled headers (automatically skipping Disabled). Press{" "}
                <strong>Enter</strong> or <strong>Space</strong> to toggle.
              </p>
            ),
            "item-theming": (
              <p>
                Override <code>--js-color-primary</code>, <code>--js-color-primary-soft</code>,
                and <code>--js-radius-md</code> in your host stylesheet to match your brand while
                preserving WCAG 2.1 AA contrast.
              </p>
            ),
            "item-ssr": (
              <p>
                Yes! Deterministic IDs are generated via React <code>useId()</code> with zero
                unguarded <code>window</code> or <code>document</code> access.
              </p>
            ),
          }}
        />
      </div>

      <div className="pg-card">
        <h3>
          Dark Theme, Separated Cards, Multiple Open, Small Size &amp; Markdown (value=
          {JSON.stringify(multiOpen)})
        </h3>
        <JsAccordion
          value={multiOpen}
          onValueChange={setMultiOpen}
          items={DARK_ACCORDION_ITEMS}
          multiple={true}
          headingLevel={4}
          variant="separated"
          theme="dark"
          size="sm"
          parseMarkdown={true}
          ariaLabel="Dark multi-expand accordion"
          renderItemIcon={({ index }) =>
            index === 0 ? (
              <JsIcon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </JsIcon>
            ) : null
          }
        />
      </div>

      <div className="pg-card">
        <h3>Flush Variant, Left Chevron, Non-Collapsible (Always One Open) &amp; Large Size</h3>
        <JsAccordion
          items={FLUSH_ACCORDION_ITEMS}
          collapsible={false}
          headingLevel={4}
          variant="flush"
          chevronPosition="left"
          size="lg"
          ariaLabel="Quick start steps"
          renderPanel={({ item, index }) => (
            <p>
              <strong>Panel {index + 1}:</strong> {item.content}
            </p>
          )}
        />
      </div>
    </div>
  );
}

const PANEL_NAV_ITEMS: JsNavItemData[] = [
  { label: "NavItem", subLabel: "Core interactive pill", icon: "check", img: demoThumb, notifyCount: 3, button: "button" },
  { label: "Modal", subLabel: "Accessible dialog", icon: "bell", img: demoThumb, button: "button" },
  { label: "Tabs", subLabel: "WAI-ARIA tablist", icon: "table-cells", img: demoThumb, button: "button" },
  { label: "Table", subLabel: "Semantic data grid", icon: "list-ul", img: demoThumb, button: "button" },
  { label: "Panel", subLabel: "Scrollable landmark", icon: "search", img: demoThumb, button: "button" },
  { label: "TitleBar", subLabel: "Header & breadcrumbs", icon: "external", img: demoThumb, button: "button" },
];

const PANEL_NAV_GROUPED_ITEMS: JsNavItemData[] = [
  { category: "Primitives", label: "JsIcon", icon: "search", button: "button" },
  { category: "Primitives", label: "JsMarkdown", icon: "check", button: "button" },
  { category: "Navigation", label: "JsNavItem", icon: "bell", notifyCount: 2, button: "button" },
  { category: "Navigation", label: "JsBtnSplit", icon: "list-ul", button: "button" },
  { category: "Layout", label: "JsPanel", icon: "table-cells", button: "button" },
  { category: "Layout", label: "JsTitleBar", icon: "external", button: "button" },
];

export function DemoJsPanelNav() {
  const [lastSelect, setLastSelect] = useState("");
  const onSelect = (item: JsNavItemData) => {
    setLastSelect(item?.label || "(item)");
  };

  return (
    <div className="pg-stack">
      {lastSelect && (
        <p className="pg-hint" role="status" aria-live="polite">
          Selected navigation item: <strong>{lastSelect}</strong>
        </p>
      )}

      <div className="pg-card">
        <h3>Searchable + View Switcher (List / Thumb Grid) + Load All Limit (4 of 6 shown initially)</h3>
        <JsPanelNav
          ariaLabel="Library modules"
          menu={true}
          search={true}
          itemUnits="modules"
          layout="cols-3"
          itemsLimit={4}
          parseMarkdown={true}
          items={PANEL_NAV_ITEMS}
          onSelect={onSelect}
        />
      </div>

      <div className="pg-card">
        <h3>Grouped Navigation (groupLabelShowCount + groupLabelsLeft + cols-2)</h3>
        <JsPanelNav
          ariaLabel="Grouped components"
          grouped={true}
          groupBy="category"
          groupLabelShowCount={true}
          groupLabelsLeft={true}
          layout="cols-2"
          items={PANEL_NAV_GROUPED_ITEMS}
          onSelect={onSelect}
        />
      </div>

      <div className="pg-card">
        <h3>
          Circle Icon Mode + Custom <code>empty</code> Prop
        </h3>
        <div className="pg-stack">
          <JsPanelNav
            ariaLabel="Quick circle actions"
            circle={true}
            layout="row"
            theme="lightblue"
            items={[
              { label: "Search", icon: "search", button: "button" },
              { label: "Alerts", icon: "bell", button: "button" },
              { label: "Verified", icon: "check", button: "button" },
            ]}
            onSelect={onSelect}
          />
          <JsPanelNav
            ariaLabel="Empty filter demo"
            items={[]}
            itemUnits="results"
            emptySize="sm"
            empty="No matching results found — try clearing your active filters."
          />
        </div>
      </div>
    </div>
  );
}

export function DemoJsTitleBar() {
  const [lastClick, setLastClick] = useState("");
  const onClick = (_e: unknown, item: JsNavItemData) => {
    setLastClick(item?.label || "(titlebar action)");
  };

  return (
    <div className="pg-stack">
      {lastClick && (
        <p className="pg-hint" role="status" aria-live="polite">
          TitleBar action clicked: <strong>{lastClick}</strong>
        </p>
      )}

      <div className="pg-card">
        <h3>Full TitleBar (Breadcrumbs, Custom SVG Icon, Action Buttons, Docked Banner &amp; Description)</h3>
        <JsTitleBar
          headingLevel={3}
          title="Design *System* gn[v0.1]"
          subTitle="Lightweight, accessible React 18 & 19 primitives"
          parseMarkdown={true}
          background="#e6f3f8"
          crumbs={[
            { label: "Home", route: "/" },
            { label: "Library", route: "#sec-js-title-bar" },
            { label: "Components" },
          ]}
          buttons={[
            { label: "Docs", linkExt: "https://react.dev", theme: "light" },
            { label: "New Release", icon: "check", theme: "blue", button: "button", onClick },
          ]}
          bannerIcon="bell"
          bannerLabel="Zero FontAwesome or Sass required — style SVGs directly from your app."
          bannerBackground="#ffffff"
          bannerButtons={[
            { label: "Dismiss", theme: "dark-text", button: "button", onClick },
          ]}
          description="Semantic <header>, <nav><ol> breadcrumbs, configurable heading levels, and responsive stacking."
          icon={
            <JsIcon color="#1d6f90">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </JsIcon>
          }
        />
      </div>

      <div className="pg-card pg-dark-card">
        <h3>Dark Theme + Dropdown Title Switcher</h3>
        <JsTitleBar
          headingLevel={3}
          dark={true}
          title="Workspace Alpha"
          subTitle="Click heading to switch workspace"
          icon="table-cells"
          background="#1c1f23"
          dropTheme="dark"
          dropSize="md"
          drop={[
            { header: true, label: "Switch Workspace" },
            { label: "Workspace Alpha", active: true, icon: "check", onClick },
            { label: "Workspace Beta", icon: "bell", onClick },
            { divider: true },
            { label: "Create Workspace", icon: "chevron-right", onClick },
          ]}
        />
      </div>

      <div className="pg-card">
        <h3>
          Thumbnail Avatar + Custom <code>actions</code> Prop
        </h3>
        <JsTitleBar
          headingLevel={3}
          title="Release Pipeline"
          subTitle="Automated CI & npm packaging"
          img={demoThumb}
          imgAlt="Pipeline avatar"
          buttonSize="sm"
          actions={
            <JsNavItem
              size="sm"
              theme="green"
              item={{ label: "Run Check", icon: "check", button: "button" }}
              onClick={onClick}
            />
          }
        />
      </div>
    </div>
  );
}

const TABLE_LIGHT_ROWS: JsTableRow[] = [
  [
    "Component",
    "Batch",
    { label: "Status", align: "c" },
    { label: "WCAG AA", align: "c" },
    { label: "Action", align: "r" },
  ],
  [
    { label: "*JsNavItem*", icon: "check", iconBG: true },
    "2A",
    { label: "Complete", theme: "green", align: "c" },
    { label: "Verified", theme: "blue", align: "c" },
    { label: "Inspect", button: true, align: "r" },
  ],
  [
    { label: "*JsBtnSplit*", icon: "list-ul" },
    "2B",
    { label: "Complete", theme: "green", align: "c" },
    { label: "Verified", theme: "blue", align: "c" },
    { label: "Docs", linkExt: "https://react.dev", align: "r" },
  ],
  [
    { label: "*JsTable*", icon: "table-cells" },
    "2C",
    { label: "In Review", theme: "yellow", align: "c" },
    { label: "Verified", theme: "blue", align: "c" },
    { label: "Inspect", button: true, align: "r" },
  ],
  [
    { label: "*JsForm*", icon: "alert" },
    "2D",
    { label: "Complete", theme: "grey", align: "c" },
    { label: "Verified", theme: "muted", align: "c" },
    { label: "Next", button: true, align: "r" },
  ],
];

const TABLE_DARK_ROWS: JsTableRow[] = [
  [
    "Artifact",
    { label: "Format", align: "c" },
    { label: "Status", align: "c" },
    { label: "Notes", align: "r" },
  ],
  [
    "js-components-react.js",
    { label: "ESM", align: "c" },
    { label: "Tree-shakeable", theme: "green", align: "c" },
    { label: "React 18 & 19 + TS", align: "r" },
  ],
  [
    "style.css",
    { label: "Vanilla CSS", align: "c" },
    { label: "Zero Sass", theme: "blue", align: "c" },
    { label: "--js-* tokens", align: "r" },
  ],
];

export function DemoJsTable() {
  const [lastCell, setLastCell] = useState("");

  return (
    <div className="pg-stack">
      {lastCell && (
        <p className="pg-hint" role="status" aria-live="polite">
          Clicked interactive table cell: <strong>{lastCell}</strong>
        </p>
      )}

      <div className="pg-card">
        <h3>
          Light Table (Striped, Hover, V-Lines, Row Headers, Sticky First Col, Cell Themes &amp; Interactive Cells)
        </h3>
        <JsTable
          caption="Component Readiness Matrix (Batch 2A–2D)"
          rows={TABLE_LIGHT_ROWS}
          headerRowCount={1}
          headerColCount={1}
          leftColSticky={true}
          striped={true}
          hover={true}
          vLines={true}
          parseMarkdown={true}
          onCellClick={({ cell }) => setLastCell(String(cell?.label || "(cell)"))}
        />
      </div>

      <div className="pg-card pg-dark-card">
        <h3>Dark Theme Table (Compact Padding, Right-Aligned Metrics)</h3>
        <JsTable
          caption="Bundle Snapshot (Dark Theme)"
          rows={TABLE_DARK_ROWS}
          dark={true}
          striped={true}
          hover={true}
          padding="sm"
          parseMarkdown={true}
          onCellClick={({ cell }) => setLastCell(String(cell?.label || "(cell)"))}
        />
      </div>
    </div>
  );
}
