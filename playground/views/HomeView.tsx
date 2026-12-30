import type { ComponentType } from "react";
import {
  JsNavItem,
  JsPanel,
  JsPanelNav,
  JsTitleBar,
} from "@steelmasterj/js-components-react";
import { COMPONENT_DOCS } from "../data/componentRegistry";
import {
  DemoJsAlert,
  DemoJsIcon,
  DemoJsMarkdown,
  DemoJsModal,
  DemoJsTabs,
  DemoJsToast,
} from "../components/demos/demosFoundation";
import {
  DemoJsBtnSplit,
  DemoJsDrop,
  DemoJsNavItem,
  DemoJsNavList,
  DemoJsPanelNavItem,
} from "../components/demos/demosNavigation";
import {
  DemoJsAccordion,
  DemoJsPanel,
  DemoJsPanelNav,
  DemoJsTable,
  DemoJsTitleBar,
} from "../components/demos/demosLayout";
import {
  DemoJsForm,
  DemoJsInput,
  DemoJsInputCheckbox,
  DemoJsInputRadio,
} from "../components/demos/demosForms";

interface HomeSection {
  id: string;
  title: string;
  slug: string;
  demo: ComponentType<Record<string, unknown>>;
  props?: Record<string, unknown>;
}

const SECTIONS: HomeSection[] = [
  {
    id: "sec-js-nav-item",
    title: "1. JsNavItem (Core Component & Composed Sub-Items)",
    slug: "js-nav-item",
    demo: DemoJsNavItem,
  },
  {
    id: "sec-js-btn-split",
    title:
      "2. JsBtnSplit (Split Button Groups — Grow Modes, Spaced Pills, Sizes & Dropdowns)",
    slug: "js-btn-split",
    demo: DemoJsBtnSplit,
  },
  {
    id: "sec-js-nav-list",
    title:
      "3. JsNavList (Headers, Semantic Dividers, Nested Submenus, Embedded Split & Custom Component)",
    slug: "js-nav-list",
    demo: DemoJsNavList,
  },
  {
    id: "sec-js-drop",
    title:
      "4. JsDrop (Triggered Popovers w/ Viewport Flip, Tabbed Menus, Dynamic component & Inline Panels)",
    slug: "js-drop",
    demo: DemoJsDrop,
  },
  {
    id: "sec-js-panel-nav-item",
    title:
      "5. JsPanelNavItem (Thin Wrapper Delegating to JsNavItem + dropPos & Prop Forwarding)",
    slug: "js-panel-nav-item",
    demo: DemoJsPanelNavItem,
  },
  {
    id: "sec-js-title-bar",
    title:
      "6. JsTitleBar (Breadcrumbs, Configurable Heading Level, Docked Banner, Dropdown Header & Dark Theme)",
    slug: "js-title-bar",
    demo: DemoJsTitleBar,
  },
  {
    id: "sec-js-panel",
    title:
      "7. JsPanel (Semantic Landmarks, Header/Footer Slots, Scroll Nudges, Compact & Background Card)",
    slug: "js-panel",
    demo: DemoJsPanel,
  },
  {
    id: "sec-js-panel-nav",
    title:
      "8. JsPanelNav (Live Search + <output> Count, View Switcher, Grouping, Limit & Responsive Grids)",
    slug: "js-panel-nav",
    demo: DemoJsPanelNav,
  },
  {
    id: "sec-js-table",
    title:
      "9. JsTable (Semantic Caption & Scope Headers, Sticky Column, Themes, Actions & Dark Mode)",
    slug: "js-table",
    demo: DemoJsTable,
  },
  {
    id: "sec-js-input",
    title:
      "10. JsInput (Text, Select, Textarea, Autocomplete Combobox, Floating Label, Native Attrs, Validation & Dark Theme)",
    slug: "js-input",
    demo: DemoJsInput,
  },
  {
    id: "sec-js-input-checkbox",
    title:
      "11. JsInputCheckbox (Semantic <fieldset>/<legend> Groups, Single Boolean Mode & Responsive Grids)",
    slug: "js-input-checkbox",
    demo: DemoJsInputCheckbox,
  },
  {
    id: "sec-js-input-radio",
    title:
      "12. JsInputRadio (Semantic <fieldset>/<legend>, Accessible Color Swatch Dots & Dark Theme)",
    slug: "js-input-radio",
    demo: DemoJsInputRadio,
  },
  {
    id: "sec-js-form",
    title:
      "13. JsForm (Multi-Step Wizard, Validation Summary Links, Conditional Show/Hide & Responsive Grid)",
    slug: "js-form",
    demo: DemoJsForm as ComponentType<Record<string, unknown>>,
    props: { full: false },
  },
  {
    id: "sec-js-modal",
    title: "14. JsModal (Sizes, Header/Footer Props, Dynamic Component, Focus Trap & Escape)",
    slug: "js-modal",
    demo: DemoJsModal,
  },
  {
    id: "sec-js-markdown",
    title: "15. JsMarkdown (Inline Formatting, Accessible Tags & XSS Safety)",
    slug: "js-markdown",
    demo: DemoJsMarkdown,
  },
  {
    id: "sec-js-tabs",
    title: "16. JsTabs (Themes, Sizes, Alignments, Keyboard Arrows & Disabled)",
    slug: "js-tabs",
    demo: DemoJsTabs,
  },
  {
    id: "sec-js-icon",
    title: "17. JsIcon (Built-in Chrome & Custom Inline SVGs)",
    slug: "js-icon",
    demo: DemoJsIcon,
  },
  {
    id: "sec-js-alert",
    title: "18. JsAlert (Semantic States, Distinct SVG Icons, Variants & Dismissible)",
    slug: "js-alert",
    demo: DemoJsAlert,
  },
  {
    id: "sec-js-toast",
    title: "19. JsToast (Programmatic & Declarative Snackbar Composing JsAlert)",
    slug: "js-toast",
    demo: DemoJsToast,
  },
  {
    id: "sec-js-accordion",
    title:
      "20. JsAccordion (Bordered, Separated & Flush Variants, Multi-Expand, Keyboard Nav & Dark Theme)",
    slug: "js-accordion",
    demo: DemoJsAccordion,
  },
];

export function HomeView() {
  const directoryItems = COMPONENT_DOCS.map((doc) => ({
    category: doc.categoryLabel,
    label: doc.name,
    subLabel: doc.summary,
    icon: doc.icon,
    arrow: true,
    link: `/components/${doc.slug}`,
  }));

  return (
    <div className="site-container pg-home">
      <JsTitleBar
        headingLevel={1}
        title="js-components-react Playground"
        subTitle="Living Documentation & All-in-One Interactive Showcase (25 Components)"
        description="Explore every @steelmasterj/js-components-react primitive on one page below, or open any dedicated component page for its full prop reference, accessibility notes, and variation suite."
        background="#ffffff"
        buttons={[
          {
            label: "Browse Directory",
            icon: "search",
            theme: "lightblue",
            route: "#directory",
          },
          {
            label: "JsNavItem Docs",
            arrow: true,
            theme: "blue",
            link: "/components/js-nav-item",
          },
        ]}
      />

      <JsPanel
        as="section"
        headingLevel={2}
        title="Component Directory (All 25 Exports)"
        icon="list-ul"
        scroll={false}
        height="auto"
      >
        <div id="directory" tabIndex={-1}>
          <JsPanelNav
            ariaLabel="Component directory"
            search
            grouped
            groupBy="category"
            groupLabelShowCount
            layout="cols-3"
            itemUnits="components"
            items={directoryItems}
          />
        </div>
      </JsPanel>

      {SECTIONS.map((sec) => {
        const Demo = sec.demo;
        return (
          <section
            key={sec.id}
            className="pg-section"
            aria-labelledby={sec.id}
          >
            <div className="pg-section__header">
              <h2 id={sec.id}>{sec.title}</h2>
              <JsNavItem
                size="xs"
                theme="lightblue"
                item={{
                  label: "Props & Full Docs",
                  arrow: true,
                  link: `/components/${sec.slug}`,
                }}
              />
            </div>
            <Demo {...(sec.props || {})} />
          </section>
        );
      })}
    </div>
  );
}
