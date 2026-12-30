import type { ComponentType } from "react";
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
  DemoJsNavItemActions,
  DemoJsNavItemIcon,
  DemoJsNavItemLabels,
  DemoJsNavItemNotify,
  DemoJsNavItemTags,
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

export interface DocPropRow {
  name: string;
  type: string;
  defaultVal: string;
  desc: string;
}

export interface DocCallbackRow {
  name: string;
  signature: string;
  desc: string;
}

export interface DocSlotRow {
  name: string;
  type: string;
  desc: string;
}

export interface ComponentDocEntry {
  slug: string;
  name: string;
  category: "foundation" | "navigation" | "layout" | "forms";
  categoryLabel: string;
  icon: string;
  summary: string;
  description: string;
  importSnippet: string;
  usageSnippet: string;
  accessibilityNotes: string[];
  props: DocPropRow[];
  callbacks: DocCallbackRow[];
  slots: DocSlotRow[];
  demoComponent: ComponentType;
}

export const COMPONENT_CATEGORIES = [
  {
    id: "foundation" as const,
    label: "Foundation & Feedback",
    shortLabel: "Core",
    icon: "info-circle",
    description:
      "Icons, safe inline markdown, alerts, toasts, modals, and tabs.",
  },
  {
    id: "navigation" as const,
    label: "Navigation & Menus",
    shortLabel: "Nav",
    icon: "list-ul",
    description:
      "Buttons, links, split groups, vertical lists, popovers, and NavItem sub-primitives.",
  },
  {
    id: "layout" as const,
    label: "Layout & Data",
    shortLabel: "Layout",
    icon: "table-cells",
    description:
      "Semantic panels, collapsible accordions, searchable directories, page headers, and data tables.",
  },
  {
    id: "forms" as const,
    label: "Forms & Inputs",
    shortLabel: "Forms",
    icon: "check-circle",
    description:
      "Unified inputs, combobox/select, checkboxes, radios, and multi-step wizards.",
  },
];

export const COMPONENT_DOCS: ComponentDocEntry[] = [
  // Foundation & Feedback (6)
  {
    slug: "js-icon",
    name: "JsIcon",
    category: "foundation",
    categoryLabel: "Foundation & Feedback",
    icon: "info-circle",
    summary: "Inline SVG icon primitive with optional role='img' label and spin.",
    description:
      "Zero-dependency stroke SVG icon renderer with 28 built-in chrome icons and custom SVG children support.",
    importSnippet: 'import { JsIcon } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsIcon name="check-circle" label="Verified" />',
    accessibilityNotes: [
      "Decorative icons automatically receive aria-hidden='true'.",
      "Providing label sets role='img' and aria-label for screen readers.",
      "Spin animation respects prefers-reduced-motion: reduce.",
    ],
    props: [
      { name: "name", type: "string", defaultVal: '""', desc: "Built-in chrome SVG icon name." },
      { name: "iconClass", type: "string", defaultVal: '""', desc: "Optional fallback CSS icon class." },
      { name: "color", type: "string", defaultVal: '""', desc: "Inline CSS color override." },
      { name: "label", type: "string", defaultVal: '""', desc: "Accessible label (switches to role='img')." },
      { name: "spin", type: "boolean", defaultVal: "false", desc: "Enables continuous rotation animation." },
    ],
    callbacks: [],
    slots: [{ name: "children", type: "ReactNode", desc: "Custom inline <svg> overriding built-in icon." }],
    demoComponent: DemoJsIcon,
  },
  {
    slug: "js-markdown",
    name: "JsMarkdown",
    category: "foundation",
    categoryLabel: "Foundation & Feedback",
    icon: "info-circle",
    summary: "XSS-safe inline formatting, safe links, and WCAG AA tag pills.",
    description:
      "Escapes raw HTML before parsing **bold**, _italic_, safe [links](url), and color-coded tag pills.",
    importSnippet: 'import { JsMarkdown } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsMarkdown parse val="**Ready** bl[v0.1] [Docs](https://react.dev)" />',
    accessibilityNotes: [
      "Escapes all HTML entities prior to inline formatting to prevent XSS.",
      "Blocks unsafe protocols (javascript:, data:, vbscript:) and adds rel='noopener noreferrer'.",
    ],
    props: [
      { name: "val", type: "string", defaultVal: '""', desc: "Source text or inline markdown string." },
      { name: "parse", type: "boolean | string | string[]", defaultVal: "false", desc: "Enables markdown parsing." },
      { name: "allowLinks", type: "boolean", defaultVal: "true", desc: "Controls whether markdown and bare URLs render as anchor elements." },
      { name: "showTitle", type: "boolean", defaultVal: "false", desc: "Sets stripped plain text as title attribute." },
      { name: "textTestId", type: "string", defaultVal: '""', desc: "Optional data-test-id attribute." },
    ],
    callbacks: [],
    slots: [],
    demoComponent: DemoJsMarkdown,
  },
  {
    slug: "js-alert",
    name: "JsAlert",
    category: "foundation",
    categoryLabel: "Foundation & Feedback",
    icon: "alert",
    summary: "Semantic feedback banner with soft/solid/outline variants and themes.",
    description:
      "Inline feedback component for info, success, warning, and danger states with optional dismiss button and ref forwarding.",
    importSnippet: 'import { JsAlert } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsAlert type="success" title="Saved" message="Settings updated." dismissible />',
    accessibilityNotes: [
      "Defaults to role='alert' + aria-live='assertive' for danger/warning and role='status' + aria-live='polite' for info/success.",
      "Dismiss button enforces --js-touch-min target size and visible :focus-visible outline.",
    ],
    props: [
      { name: "open / defaultOpen", type: "boolean", defaultVal: "true", desc: "Controlled or uncontrolled visibility." },
      { name: "type", type: '"info" | "success" | "warning" | "danger"', defaultVal: '"info"', desc: "Semantic intent and default icon." },
      { name: "variant", type: '"soft" | "solid" | "outline"', defaultVal: '"soft"', desc: "Visual surface style." },
      { name: "theme", type: '"light" | "dark"', defaultVal: '"light"', desc: "Light or dark surface palette." },
      { name: "dismissible", type: "boolean", defaultVal: "false", desc: "Shows accessible close button." },
    ],
    callbacks: [
      { name: "onOpenChange", signature: "(open: boolean) => void", desc: "Fired when visibility changes." },
      { name: "onDismiss", signature: "() => void", desc: "Fired when dismissed." },
    ],
    slots: [
      { name: "children", type: "ReactNode", desc: "Custom alert body content." },
      { name: "actions", type: "ReactNode | ({ dismiss }) => ReactNode", desc: "Optional action controls." },
    ],
    demoComponent: DemoJsAlert,
  },
  {
    slug: "js-toast",
    name: "JsToast",
    category: "foundation",
    categoryLabel: "Foundation & Feedback",
    icon: "bell",
    summary: "Portaled toast queue with JsToastProvider/useToast() and imperative toast.*.",
    description:
      "Composes JsAlert into a portaled toast stack with hover/focus pause, Escape dismissal, progress indicator, and SSR-safe store support.",
    importSnippet: 'import { JsToast, JsToastProvider, useToast, toast } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsToastProvider>\n  <JsToast position="top-right" />\n</JsToastProvider>',
    accessibilityNotes: [
      "Pauses auto-dismiss countdown on both mouse hover and keyboard focus.",
      "Pressing Escape dismisses the focused toast; progress animation hides under prefers-reduced-motion.",
    ],
    props: [
      { name: "open / items", type: "boolean | JsToastItem[]", defaultVal: "store", desc: "Single-toast, declarative queue, or store mode." },
      { name: "position", type: "JsToastPosition", defaultVal: '"bottom-center"', desc: "Viewport anchor position." },
      { name: "duration", type: "number", defaultVal: "5000", desc: "Auto-dismiss milliseconds (0 for persistent)." },
      { name: "maxVisible", type: "number", defaultVal: "5", desc: "Maximum simultaneously displayed toasts." },
    ],
    callbacks: [
      { name: "onDismiss", signature: "(item: JsToastItem) => void", desc: "Fired when a toast closes." },
      { name: "onAction", signature: "(item: JsToastItem) => void", desc: "Fired when a toast action button is clicked." },
    ],
    slots: [
      { name: "renderActions", type: "({ item, dismiss }) => ReactNode", desc: "Custom action bar per toast." },
    ],
    demoComponent: DemoJsToast,
  },
  {
    slug: "js-modal",
    name: "JsModal",
    category: "foundation",
    categoryLabel: "Foundation & Feedback",
    icon: "table-cells",
    summary: "Portaled WAI-ARIA dialog with focus trap, focus restoration, and Escape.",
    description:
      "Accessible modal dialog with configurable heading level, backdrop dismissal, body scroll lock, and dynamic component support.",
    importSnippet: 'import { JsModal } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsModal open={open} onOpenChange={setOpen} title="Confirm">\n  <p>Proceed?</p>\n</JsModal>',
    accessibilityNotes: [
      "Uses role='dialog', aria-modal='true', and aria-labelledby tied to the heading.",
      "Traps Tab/Shift+Tab inside the dialog and restores focus to the trigger element on close.",
    ],
    props: [
      { name: "open / defaultOpen", type: "boolean", defaultVal: "false", desc: "Controlled or uncontrolled open state." },
      { name: "title", type: "string", defaultVal: '""', desc: "Dialog heading text." },
      { name: "size", type: '"sm" | "md" | "lg" | "full"', defaultVal: '"md"', desc: "Responsive dialog width." },
      { name: "closeOnBackdrop / closeOnEsc", type: "boolean", defaultVal: "true", desc: "Dismiss triggers." },
    ],
    callbacks: [
      { name: "onOpenChange", signature: "(open: boolean) => void", desc: "Fired on open/close state transitions." },
      { name: "onOpen / onClose", signature: "() => void", desc: "Lifecycle callbacks." },
    ],
    slots: [
      { name: "header / footer", type: "ReactNode | (ctx) => ReactNode", desc: "Custom dialog header or footer with close helper." },
    ],
    demoComponent: DemoJsModal,
  },
  {
    slug: "js-tabs",
    name: "JsTabs",
    category: "foundation",
    categoryLabel: "Foundation & Feedback",
    icon: "list-ul",
    summary: "WAI-ARIA tablist with roving tabindex and Arrow/Home/End keyboard nav.",
    description:
      "Accessible tabs supporting light/dark themes, sm/md/lg sizes, badges, disabled states, and controlled/uncontrolled selection.",
    importSnippet: 'import { JsTabs } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsTabs items={[{ label: "Tab 1", content: "Hello" }]} />',
    accessibilityNotes: [
      "Implements WAI-ARIA tablist/tab/tabpanel roles with linked aria-controls and aria-labelledby.",
      "Supports ArrowLeft, ArrowRight, Home, and End skipping disabled tabs.",
    ],
    props: [
      { name: "items", type: "JsTabItem[]", defaultVal: "[]", desc: "Tab descriptors." },
      { name: "value / defaultValue", type: "number | string | null", defaultVal: "null", desc: "Active tab index or id." },
      { name: "theme / size / align", type: "string", defaultVal: '"light" / "md" / "stretch"', desc: "Appearance controls." },
    ],
    callbacks: [
      { name: "onValueChange", signature: "(value: number | string) => void", desc: "Controlled selection setter." },
      { name: "onTabChange", signature: "(detail: JsTabChangeDetail) => void", desc: "Emits { item, index, value }." },
    ],
    slots: [
      { name: "renderPanel / panels", type: "Render prop | Record<string, ReactNode>", desc: "Custom panel rendering." },
    ],
    demoComponent: DemoJsTabs,
  },

  // Navigation & Menus (10)
  {
    slug: "js-nav-item",
    name: "JsNavItem",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "list-ul",
    summary: "Primary button, router/external link, or viewport-aware dropdown trigger.",
    description:
      "Core interactive primitive supporting 20 WCAG AA themes, circle/thumb shapes, nested/tabbed dropdowns, badges, and JsProvider linkComponent integration.",
    importSnippet: 'import { JsNavItem } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsNavItem theme="blue" item={{ label: "Create", icon: "check", button: "button" }} />',
    accessibilityNotes: [
      "Renders semantic <button>, router link, or <a> with automatic rel='noopener noreferrer' on linkExt.",
      "Dropdowns expose aria-haspopup, aria-expanded, aria-controls, outside-click close, and Escape focus restoration.",
    ],
    props: [
      { name: "item", type: "JsNavItemData", defaultVal: "required", desc: "Item descriptor (label, icon, link, linkExt, items, etc.)." },
      { name: "theme", type: "JsNavItemTheme", defaultVal: '"light"', desc: "20 accessible color/surface themes." },
      { name: "size", type: "JsSize", defaultVal: '"md"', desc: "xs through xxl sizing." },
      { name: "circle / thumb / block", type: "boolean", defaultVal: "false", desc: "Layout shape variants." },
    ],
    callbacks: [
      { name: "onClick", signature: "(event, item) => void", desc: "Fired when activated." },
      { name: "onToggle", signature: "(open: boolean) => void", desc: "Fired when dropdown opens or closes." },
    ],
    slots: [
      { name: "icon / tags / notifyIcon / action / renderDropdown", type: "ReactNode / Render prop", desc: "Slot customization overrides." },
    ],
    demoComponent: DemoJsNavItem,
  },
  {
    slug: "js-nav-item-actions",
    name: "JsNavItemActions",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "chevron-right",
    summary: "Trailing action icon renderer for JsNavItem.",
    description: "Resolves external link, spinner, check, chevron, caret, or kebab trailing indicators.",
    importSnippet: 'import { JsNavItemActions } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsNavItemActions item={{ arrow: true }} />',
    accessibilityNotes: ["Icons are decorative aria-hidden chrome inside the parent interactive trigger."],
    props: [{ name: "item", type: "JsNavItemData", defaultVal: "required", desc: "Nav item descriptor." }],
    callbacks: [],
    slots: [{ name: "children", type: "ReactNode | ({ action }) => ReactNode", desc: "Custom action override." }],
    demoComponent: DemoJsNavItemActions,
  },
  {
    slug: "js-nav-item-icon",
    name: "JsNavItemIcon",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "bell",
    summary: "Leading icon, lazy thumbnail, or numeric badge primitive.",
    description: "Renders leading visual media for JsNavItem with decorative alt defaults when paired with labels.",
    importSnippet: 'import { JsNavItemIcon } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsNavItemIcon item={{ icon: "bell" }} />',
    accessibilityNotes: ["Automatically sets alt='' on thumbnails when a visible label accompanies the image."],
    props: [
      { name: "item", type: "JsNavItemData", defaultVal: "required", desc: "Nav item descriptor." },
      { name: "circle / thumb", type: "boolean", defaultVal: "false", desc: "Parent shape flags." },
    ],
    callbacks: [],
    slots: [{ name: "children", type: "ReactNode", desc: "Custom leading icon override." }],
    demoComponent: DemoJsNavItemIcon,
  },
  {
    slug: "js-nav-item-labels",
    name: "JsNavItemLabels",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "info-circle",
    summary: "Primary label and subLabel stack with guarded markdown support.",
    description: "Handles ellipsis truncation or multi-line wrapping for JsNavItem text stacks.",
    importSnippet: 'import { JsNavItemLabels } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsNavItemLabels item={{ label: "Docs", subLabel: "v0.1" }} />',
    accessibilityNotes: ["Preserves readable contrast and text overflow wrapping at 320px viewports."],
    props: [
      { name: "item", type: "JsNavItemData", defaultVal: "required", desc: "Nav item descriptor." },
      { name: "wrap / wrapLabel / wrapSubLabel", type: "boolean", defaultVal: "false", desc: "Allow text wrapping." },
    ],
    callbacks: [],
    slots: [],
    demoComponent: DemoJsNavItemLabels,
  },
  {
    slug: "js-nav-item-notify",
    name: "JsNavItemNotify",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "bell",
    summary: "Optically centered count/status pill badge with optional aria-live.",
    description: "Displays pluralized tooltips and screen-reader labels for unread counts and status pills.",
    importSnippet: 'import { JsNavItemNotify } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsNavItemNotify item={{ notifyCount: 3, notifyUnits: "alert" }} notifyColor="red" live />',
    accessibilityNotes: ["Uses a visually hidden screen-reader label (e.g. '3 alerts') with role='status' and aria-live='polite' when live={true}, avoiding aria-label on generic <span> elements."],
    props: [
      { name: "item", type: "JsNavItemData", defaultVal: "required", desc: "Item with notifyCount/notifyLabel/notifyIcon." },
      { name: "notifyColor", type: "JsNotifyColor", defaultVal: '"orange"', desc: "Badge color palette." },
      { name: "live", type: "boolean", defaultVal: "false", desc: "Enables aria-live='polite'." },
    ],
    callbacks: [],
    slots: [{ name: "icon", type: "ReactNode", desc: "Custom icon inside pill." }],
    demoComponent: DemoJsNavItemNotify,
  },
  {
    slug: "js-nav-item-tags",
    name: "JsNavItemTags",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "info-circle",
    summary: "Tag pill renderer supporting markdown strings or string arrays.",
    description: "Renders accessible tag lists with WCAG AA color tokens.",
    importSnippet: 'import { JsNavItemTags } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsNavItemTags item={{ tags: ["Beta", "AA"] }} />',
    accessibilityNotes: ["Uses inline <span> elements so tag lists remain valid HTML5 phrasing content inside <button> and <a> triggers."],
    props: [{ name: "item", type: "JsNavItemData", defaultVal: "required", desc: "Item with tags string or string[]." }],
    callbacks: [],
    slots: [],
    demoComponent: DemoJsNavItemTags,
  },
  {
    slug: "js-panel-nav-item",
    name: "JsPanelNavItem",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "chevron-down",
    summary: "Panel-friendly JsNavItem wrapper adding dropPos alignment.",
    description: "Maps panel corner dropPos values (bl, br, tl, tr, l, r) to JsNavItem dropdown alignment.",
    importSnippet: 'import { JsPanelNavItem } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsPanelNavItem dropPos="br" item={{ label: "Menu", items: [{ label: "Edit" }] }} />',
    accessibilityNotes: ["Inherits all JsNavItem keyboard, ARIA, and router behaviors."],
    props: [{ name: "dropPos", type: '"bl" | "br" | "tl" | "tr" | "l" | "r"', defaultVal: '"bl"', desc: "Convenience dropdown alignment." }],
    callbacks: [{ name: "onClick / onToggle", signature: "Same as JsNavItem", desc: "Forwarded events." }],
    slots: [{ name: "All JsNavItem slot props", type: "ReactNode", desc: "Forwarded cleanly." }],
    demoComponent: DemoJsPanelNavItem,
  },
  {
    slug: "js-btn-split",
    name: "JsBtnSplit",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "list-ul",
    summary: "Split/segmented button group composing JsNavItem with connected radii.",
    description: "Accessible role='group' control supporting grow modes, spaced pills, and responsive wrapping.",
    importSnippet: 'import { JsBtnSplit } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsBtnSplit theme="blue" items={[{ label: "Save", button: "button" }, { items: [{ label: "Draft" }] }]} />',
    accessibilityNotes: ["Exposes role='group' with descriptive aria-label and wraps cleanly below 480px."],
    props: [
      { name: "items", type: "JsNavItemData[]", defaultVal: "[]", desc: "Segmented button items." },
      { name: "grow", type: "JsBtnSplitGrow", defaultVal: '"none"', desc: "Segment flex growth mode." },
      { name: "spaced", type: "boolean", defaultVal: "false", desc: "Separates pills with gap instead of connected edges." },
    ],
    callbacks: [
      { name: "onClick", signature: "(event, item) => void", desc: "Fired when any segment is clicked." },
      { name: "onToggle", signature: "(open, item) => void", desc: "Fired when a segment dropdown toggles." },
    ],
    slots: [],
    demoComponent: DemoJsBtnSplit,
  },
  {
    slug: "js-nav-list",
    name: "JsNavList",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "list-ul",
    summary: "Structured menu/list supporting headers, dividers, submenus & splits.",
    description: "Vertical navigation list with optional ARIA menu roles, scrollable container, and custom component rows.",
    importSnippet: 'import { JsNavList } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsNavList theme="light" menu items={[{ header: true, label: "Views" }, { label: "Home", link: "/" }]} />',
    accessibilityNotes: ["Automatically downgrades role='menu' when non-menu widgets (split groups/custom components) are present."],
    props: [
      { name: "items", type: "JsNavItemData[]", defaultVal: "[]", desc: "Entries (items, headers, dividers, split groups)." },
      { name: "theme", type: '"light" | "dark"', defaultVal: '"dark"', desc: "List palette." },
      { name: "menu", type: "boolean", defaultVal: "false", desc: "Enables ARIA menu/menuitem semantics." },
    ],
    callbacks: [{ name: "onSelect / onClick", signature: "(item, event) => void", desc: "Item activation callbacks." }],
    slots: [{ name: "renderItem", type: "({ item, index }) => ReactNode", desc: "Custom item row renderer." }],
    demoComponent: DemoJsNavList,
  },
  {
    slug: "js-drop",
    name: "JsDrop",
    category: "navigation",
    categoryLabel: "Navigation & Menus",
    icon: "chevron-down",
    summary: "Standalone panel or triggered popover dropdown with viewport flip.",
    description: "Supports controlled/uncontrolled open state, tabbed menus, dynamic components, and Escape focus restore.",
    importSnippet: 'import { JsDrop } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsDrop triggerLabel="Options" items={[{ label: "Edit", button: "button" }]} />',
    accessibilityNotes: ["Links trigger aria-controls to panel id, closes on outside click or Escape, and restores trigger focus."],
    props: [
      { name: "triggerLabel", type: "string", defaultVal: '""', desc: "Renders built-in trigger button when set." },
      { name: "open / defaultOpen", type: "boolean", defaultVal: "false", desc: "Popover visibility state." },
      { name: "tabs / items / component", type: "mixed", defaultVal: "—", desc: "Panel content modes." },
    ],
    callbacks: [
      { name: "onOpenChange", signature: "(open: boolean) => void", desc: "Visibility change callback." },
      { name: "onSelect", signature: "(item, event) => void", desc: "Menu item selection callback." },
    ],
    slots: [
      { name: "renderTrigger", type: "({ open, toggle, panelId, triggerProps }) => ReactNode", desc: "Custom trigger element." },
      { name: "children", type: "ReactNode | ({ close }) => ReactNode", desc: "Custom panel body." },
    ],
    demoComponent: DemoJsDrop,
  },

  // Layout & Data Display (5)
  {
    slug: "js-panel",
    name: "JsPanel",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "table-cells",
    summary: "Semantic container card with scroll nudges, hero media, and slots.",
    description: "Configurable landmark card (<section>/<article>/<aside>/<div>) with scroll-hint context, primary overlay action, caption, and footer.",
    importSnippet: 'import { JsPanel } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsPanel title="Overview" headingLevel={2}>\n  <p>Panel content</p>\n</JsPanel>',
    accessibilityNotes: [
      "Scrollable content regions receive tabindex='0', role='region', and accessible scroll-nudge buttons.",
      "Heading links to the root landmark via aria-labelledby.",
    ],
    props: [
      { name: "as", type: '"section" | "article" | "div" | "aside"', defaultVal: '"section"', desc: "Semantic wrapper element." },
      { name: "headingLevel", type: "1..6", defaultVal: "2", desc: "Heading tag level." },
      { name: "height / scroll / scrollHint", type: "mixed", defaultVal: '"md" / true / true', desc: "Scroll behavior & hints." },
      { name: "backgroundImage / primaryAction", type: "mixed", defaultVal: "—", desc: "Hero card features." },
    ],
    callbacks: [{ name: "onActionClick", signature: "(event, item) => void", desc: "Fired when primaryAction is clicked." }],
    slots: [{ name: "above / header / headerLeft / headerRight / subActions / footerContent / children", type: "ReactNode", desc: "Panel regions." }],
    demoComponent: DemoJsPanel,
  },
  {
    slug: "js-accordion",
    name: "JsAccordion",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "chevron-down",
    summary: "WAI-ARIA disclosure accordion with keyboard nav and 3 variants.",
    description: "Supports single/multiple expansion, bordered/separated/flush styles, light/dark themes, and JsPanel scroll refresh.",
    importSnippet: 'import { JsAccordion } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsAccordion items={[{ id: "a", label: "Details", content: "Body" }]} />',
    accessibilityNotes: [
      "Each trigger sits inside a configurable heading element (<h1..h6>) with aria-expanded and aria-controls.",
      "Supports ArrowUp, ArrowDown, Home, and End navigation across enabled headers.",
    ],
    props: [
      { name: "items", type: "JsAccordionItem[]", defaultVal: "[]", desc: "Accordion sections." },
      { name: "value / defaultValue", type: "JsAccordionValue", defaultVal: "undefined", desc: "Open key or keys." },
      { name: "multiple / collapsible", type: "boolean", defaultVal: "false / true", desc: "Expansion rules." },
      { name: "variant / theme / chevronPosition", type: "string", defaultVal: '"bordered" / "light" / "right"', desc: "Visual styles." },
    ],
    callbacks: [
      { name: "onValueChange / onToggle", signature: "(val / detail) => void", desc: "Expansion state callbacks." },
    ],
    slots: [{ name: "renderPanel / panels / renderChevron", type: "Render prop", desc: "Custom item rendering." }],
    demoComponent: DemoJsAccordion,
  },
  {
    slug: "js-panel-nav",
    name: "JsPanelNav",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "search",
    summary: "Searchable, groupable navigation grid/list with live <output> count.",
    description: "Full directory navigation widget with search filtering, layout view switcher, grouping, and Load All pagination.",
    importSnippet: 'import { JsPanelNav } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsPanelNav search grouped groupBy="group" items={items} />',
    accessibilityNotes: [
      "Wraps items in <nav aria-label> and search bar in role='search'.",
      "Announces live match count with <output aria-live='polite'>.",
    ],
    props: [
      { name: "items", type: "JsNavItemData[]", defaultVal: "[]", desc: "Navigation items." },
      { name: "search / menu / grouped", type: "boolean", defaultVal: "false", desc: "Toolbar & grouping features." },
      { name: "layout / itemsLimit", type: "string / number", defaultVal: '"cols-auto" / null', desc: "Grid columns & pagination." },
    ],
    callbacks: [
      { name: "onSelect / onSearch / onConfigChange", signature: "Callbacks", desc: "Interaction notifications." },
    ],
    slots: [{ name: "empty", type: "ReactNode", desc: "Custom empty state content." }],
    demoComponent: DemoJsPanelNav,
  },
  {
    slug: "js-title-bar",
    name: "JsTitleBar",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "info-circle",
    summary: "Semantic page header with breadcrumbs, actions, switcher, and banner.",
    description: "Composable page header landmark with configurable heading level, optional dropdown title switcher, and docked status banner.",
    importSnippet: 'import { JsTitleBar } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsTitleBar title="Projects" crumbs={[{ label: "Home", link: "/" }, { label: "Projects" }]} />',
    accessibilityNotes: ["Renders <header> and <nav aria-label='Breadcrumb'><ol> with aria-current='page' on the final crumb."],
    props: [
      { name: "headingLevel", type: "1..6", defaultVal: "1", desc: "Page heading level." },
      { name: "title / subTitle / description", type: "string", defaultVal: '""', desc: "Header copy." },
      { name: "crumbs / buttons / bannerLabel / drop", type: "mixed", defaultVal: "—", desc: "Navigation and status slots." },
    ],
    callbacks: [],
    slots: [{ name: "actions / children", type: "ReactNode", desc: "Custom actions or extra header content." }],
    demoComponent: DemoJsTitleBar,
  },
  {
    slug: "js-table",
    name: "JsTable",
    category: "layout",
    categoryLabel: "Layout & Data",
    icon: "table-cells",
    summary: "Semantic table with caption, scope headers, sticky columns, and themes.",
    description: "Responsive horizontally scrollable data table with interactive button/link cells, cell themes, and dark mode.",
    importSnippet: 'import { JsTable } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsTable caption="Users" striped hover rows={[["Name", "Role"], ["Ada", "Admin"]]} />',
    accessibilityNotes: [
      "Scroll container is keyboard focusable (tabIndex=0, role='region', aria-label).",
      "Uses <caption>, <th scope='col'>, and <th scope='row'> when headerColCount > 0.",
    ],
    props: [
      { name: "rows", type: "JsTableRow[]", defaultVal: "[]", desc: "2D array of primitives or JsTableCellObject." },
      { name: "caption / striped / hover / dark", type: "mixed", defaultVal: "—", desc: "Table presentation options." },
      { name: "leftColSticky / rightColSticky", type: "boolean", defaultVal: "false", desc: "Sticky edge columns." },
    ],
    callbacks: [{ name: "onCellClick", signature: "(detail: JsTableCellClickDetail) => void", desc: "Fired on button/onClick cells." }],
    slots: [{ name: "renderHeaderCell / renderCell", type: "Render prop", desc: "Custom cell templates." }],
    demoComponent: DemoJsTable,
  },

  // Forms & Inputs (4)
  {
    slug: "js-input",
    name: "JsInput",
    category: "forms",
    categoryLabel: "Forms & Inputs",
    icon: "check-circle",
    summary: "Unified text, email, number, textarea, autocomplete & WAI-ARIA select.",
    description:
      "Forward-ref form control supporting controlled & uncontrolled modes, native attribute forwarding (React Hook Form ready), floating labels, and custom accessible select combobox.",
    importSnippet: 'import { JsInput } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsInput label="Email" type="email" placeholder="dev@example.com" />',
    accessibilityNotes: [
      "Connects <label htmlFor>, aria-invalid, aria-describedby, and role='alert' error messages automatically.",
      "type='select' implements WAI-ARIA Select-Only Combobox with Arrow/Home/End/Escape/type-ahead.",
    ],
    props: [
      { name: "value / defaultValue", type: "string | number", defaultVal: '""', desc: "Controlled or uncontrolled value." },
      { name: "type", type: "string", defaultVal: '"text"', desc: "Native input type, 'textarea', or 'select'." },
      { name: "items", type: "JsInputOption[]", defaultVal: "[]", desc: "Options for select or text autocomplete." },
      { name: "error / hint / theme / size", type: "mixed", defaultVal: "—", desc: "Validation and visual styles." },
    ],
    callbacks: [
      { name: "onValueChange", signature: "(value: string | number) => void", desc: "Semantic value change callback." },
      { name: "onChange / onSelectOption", signature: "Native / Option callbacks", desc: "Compatible with React Hook Form." },
    ],
    slots: [{ name: "icon / prefix / suffix / action", type: "ReactNode", desc: "Leading/trailing adornments." }],
    demoComponent: DemoJsInput,
  },
  {
    slug: "js-input-checkbox",
    name: "JsInputCheckbox",
    category: "forms",
    categoryLabel: "Forms & Inputs",
    icon: "check-circle",
    summary: "Semantic <fieldset>/<legend> multi-checkbox group or single boolean.",
    description: "Accessible checkbox control supporting responsive grid layouts, dark theme, and ref forwarding.",
    importSnippet: 'import { JsInputCheckbox } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsInputCheckbox label="Accept terms" defaultValue={false} />',
    accessibilityNotes: ["Uses <fieldset>/<legend> for multi-checkbox groups and explicit <label htmlFor> for single checkboxes."],
    props: [
      { name: "value / defaultValue", type: "boolean | Array<string | number>", defaultVal: "false / []", desc: "Checked state." },
      { name: "items", type: "JsCheckboxOption[]", defaultVal: "[]", desc: "Populated for group mode; empty for boolean mode." },
      { name: "layout", type: "JsCheckboxLayout", defaultVal: '"cols-auto"', desc: "Responsive option layout." },
    ],
    callbacks: [{ name: "onValueChange / onChange", signature: "Value / native event", desc: "Change callbacks." }],
    slots: [{ name: "icon", type: "JsIconProp", desc: "Leading icon in group box." }],
    demoComponent: DemoJsInputCheckbox,
  },
  {
    slug: "js-input-radio",
    name: "JsInputRadio",
    category: "forms",
    categoryLabel: "Forms & Inputs",
    icon: "check-circle",
    summary: "Semantic <fieldset>/<legend> radio group plus swatch dots mode.",
    description: "Accessible radio group with standard labels or color/image swatch dots keeping screen-reader text intact.",
    importSnippet: 'import { JsInputRadio } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsInputRadio label="Plan" items={[{ label: "Pro", value: "pro" }]} />',
    accessibilityNotes: ["Swatch dots retain visible focus rings and .js-sr-only labels for assistive technology."],
    props: [
      { name: "value / defaultValue", type: "string | number | boolean", defaultVal: '""', desc: "Selected option value." },
      { name: "items", type: "JsRadioOption[]", defaultVal: "[]", desc: "Radio options (supports color/img for dots)." },
      { name: "dots", type: "boolean", defaultVal: "false", desc: "Enables circular swatch mode." },
    ],
    callbacks: [{ name: "onValueChange / onChange", signature: "Value / native event", desc: "Selection callbacks." }],
    slots: [],
    demoComponent: DemoJsInputRadio,
  },
  {
    slug: "js-form",
    name: "JsForm",
    category: "forms",
    categoryLabel: "Forms & Inputs",
    icon: "check-circle",
    summary: "Schema-driven single or multi-step form wizard with validation summary.",
    description:
      "Declarative form engine with step indicator, clickable JsAlert error summary, inline alert items, conditional show/hide rules, 12-column responsive grid, and reset.",
    importSnippet: 'import { JsForm } from "@steelmasterj/js-components-react";',
    usageSnippet: '<JsForm defaultSchema={{ items: [{ name: "email", type: "email", label: "Email" }] }} onSubmit={console.log} />',
    accessibilityNotes: [
      "Focuses the validation summary JsAlert on error and provides clickable links that focus each invalid control.",
      "Marks the active step with aria-current='step' and screen-reader status text.",
    ],
    props: [
      { name: "schema / defaultSchema", type: "JsFormSchema", defaultVal: "{ steps: [], items: [] }", desc: "Form definition." },
      { name: "status / submitting / buttonsSticky", type: "mixed", defaultVal: "—", desc: "Banner & submission state." },
    ],
    callbacks: [
      { name: "onSubmit", signature: "(payload: JsFormSubmitEntry[]) => void", desc: "Emits validated field entries." },
      { name: "onStepChange / onFieldChange / onReset", signature: "Callbacks", desc: "Wizard lifecycle events." },
    ],
    slots: [],
    demoComponent: DemoJsForm,
  },
];

const DOCS_BY_SLUG = new Map(COMPONENT_DOCS.map((doc) => [doc.slug, doc]));

export function getComponentDoc(slug: string): ComponentDocEntry | null {
  return DOCS_BY_SLUG.get(String(slug || "")) || null;
}

export function getAdjacentDocs(slug: string) {
  const index = COMPONENT_DOCS.findIndex((doc) => doc.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? COMPONENT_DOCS[index - 1] : null,
    next: index < COMPONENT_DOCS.length - 1 ? COMPONENT_DOCS[index + 1] : null,
  };
}

export function getComponentsByCategory() {
  return COMPONENT_CATEGORIES.map((cat) => ({
    ...cat,
    items: COMPONENT_DOCS.filter((doc) => doc.category === cat.id),
  }));
}
