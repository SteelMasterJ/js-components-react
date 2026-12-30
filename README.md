# `@steelmasterj/js-components-react`

A lightweight, WCAG 2.1 AA accessible, responsive **React 18 & 19** component library built with strict **TypeScript** and pure vanilla CSS — a full 25-component parity counterpart to [`@steelmasterj/js-components`](https://github.com/SteelMasterJ/js-components) (Vue 3) and [`@steelmasterj/js-components-angular`](https://github.com/SteelMasterJ/js-components-angular) (Angular 21+).

## Highlights

- **25 production-ready React components** covering buttons/navigation, dropdowns, modals, tabs, panels, accordions, data tables, feedback alerts/toasts, and multi-step forms.
- **React 18 & 19 + Next.js RSC ready**: strict TypeScript `.d.ts` declarations, `forwardRef` on primary form/interactive controls, and `"use client"` directives built into ESM/CJS outputs.
- **Zero lock-in**: pure vanilla BEM CSS with `--js-*` custom properties (no Sass, Bootstrap, Tailwind, CSS-in-JS runtime, or `!important`), built-in minimal inline SVG chrome icons (no FontAwesome), and zero third-party UI/overlay dependencies (native `createPortal`).
- **Router-agnostic `<JsProvider>`**: plug in React Router `<Link>`, Next.js `<Link>`, TanStack Router, or omit it to fall back cleanly to native `<a>` elements with zero router peer dependencies.
- **Controlled & uncontrolled + React Hook Form ready**: stateful and form controls support both `value`/`defaultValue` (`open`/`defaultOpen`) with semantic callbacks (`onValueChange`, `onOpenChange`) plus native `ref` and HTML attribute forwarding.
- **Dual Toast API**: mount `<JsToast />` inside `<JsToastProvider>` to use the SSR-safe `useToast()` hook, or use the standalone imperative `toast.success(...)` helper directly.
- **Accessible by default (WCAG 2.1 AA) & 320px responsive**: semantic HTML landmarks, keyboard navigation (`Escape`, `Tab` focus traps, roving `tabindex`, arrow keys), ARIA combobox/listbox/dialog/tablist patterns, `--js-touch-min` coarse-pointer targets, and `prefers-reduced-motion` support.

---

## Installation

```bash
npm install @steelmasterj/js-components-react
```

### Peer Dependencies

- `react` `>=18.0.0` (required)
- `react-dom` `>=18.0.0` (required)

> **Tip — Testing locally in another project:** Build the library first (`npm run build`), then install from a sibling directory:
> ```bash
> npm install ../js-components-react
> ```

---

## Quick Start

Import the library stylesheet once in your app entry file (`main.tsx`), then import components as needed.

```tsx
// src/main.tsx
import "@steelmasterj/js-components-react/style.css";
```

*(You can also import `@steelmasterj/js-components-react/styles/tokens.css` or `@steelmasterj/js-components-react/styles/base.css` individually.)*

```tsx
import { useState } from "react";
import { JsPanel, JsNavItem, JsInput } from "@steelmasterj/js-components-react";

export function QuickActions() {
  const [projectName, setProjectName] = useState<string | number>("");

  return (
    <JsPanel title="Quick Actions" headingLevel={2}>
      <JsNavItem
        theme="blue"
        item={{ label: "Create Project", icon: "check", button: "button" }}
        onClick={() => console.log("Creating:", projectName)}
      />
      <JsInput
        value={projectName}
        onValueChange={setProjectName}
        label="Project Name"
        placeholder="Enter a name"
        hint="Visible to team members."
      />
    </JsPanel>
  );
}
```

---

## Router Integration (`<JsProvider>`)

Wrap your app in `<JsProvider linkComponent={...}>` to route internal `link` / `route` props through your router of choice. When omitted, components render native `<a href="...">` tags automatically.

### React Router v6 / v7

```tsx
import { Link } from "react-router-dom";
import { JsProvider, type JsLinkComponentProps } from "@steelmasterj/js-components-react";

function RouterLink({ to, href: _href, ...rest }: JsLinkComponentProps) {
  return <Link to={typeof to === "string" ? to : "#"} {...rest} />;
}

export function App({ children }: { children: React.ReactNode }) {
  return <JsProvider linkComponent={RouterLink}>{children}</JsProvider>;
}
```

### Next.js (`next/link`)

```tsx
import Link from "next/link";
import { JsProvider, type JsLinkComponentProps } from "@steelmasterj/js-components-react";

function NextLink({ href, to: _to, ...rest }: JsLinkComponentProps) {
  return <Link href={href || "#"} {...rest} />;
}
```

---

## Programmatic Toasts (`<JsToastProvider>` + `useToast()` & `toast.*`)

### Option A — SSR-Safe Provider & Hook (Recommended for Next.js / SSR)

```tsx
import { JsToast, JsToastProvider, useToast } from "@steelmasterj/js-components-react";

function SaveButton() {
  const toast = useToast();
  return (
    <button
      type="button"
      onClick={() => toast.success("Changes saved!", { title: "Saved" })}
    >
      Save
    </button>
  );
}

export function App() {
  return (
    <JsToastProvider>
      <SaveButton />
      <JsToast position="top-right" />
    </JsToastProvider>
  );
}
```

### Option B — Standalone Imperative Helper

Mount `<JsToast />` once in your root layout and call `toast.success(...)`, `toast.info(...)`, `toast.warning(...)`, `toast.danger(...)`, `toast.dismiss(id)`, or `toast.clear()` from anywhere. Pass `duration: 0` for a persistent manual-dismiss toast.

---

## React Hook Form & Native Forms

`JsInput`, `JsInputCheckbox`, and `JsInputRadio` forward `ref` and native HTML props (`name`, `required`, `onChange`, `onBlur`, etc.) directly to the underlying control:

```tsx
import { useForm } from "react-hook-form";
import { JsInput } from "@steelmasterj/js-components-react";

export function ProfileForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>();

  return (
    <form onSubmit={handleSubmit(console.log)}>
      <JsInput
        type="email"
        label="Work Email"
        error={errors.email?.message}
        {...register("email", { required: "Email is required" })}
      />
      <button type="submit">Save</button>
    </form>
  );
}
```

---

## Theming with CSS Custom Properties

All components consume `--js-*` design tokens defined in `@steelmasterj/js-components-react/style.css` (`src/styles/tokens.css`). Override any subset after importing the stylesheet:

```css
:root {
  --js-color-primary: #1d6f90;
  --js-color-primary-hover: #14526b;
  --js-color-primary-soft: #e6f3f8;
  --js-color-primary-text: #ffffff;
  --js-color-surface: #ffffff;
  --js-color-surface-alt: #f5f7f9;
  --js-color-surface-dark: #25282c;
  --js-color-text: #1f2933;
  --js-color-focus: #005fcc;
  --js-radius-md: 0.5rem;
  --js-touch-min: 2.25rem;
}
```

---

## Icons & Custom SVGs

`JsIcon` includes 28 built-in stroke-based inline SVG icons. Any component `icon` prop accepts **either** a built-in icon name string (`icon="check"`) **or** any custom React node (`icon={<MySvg />}`):

```tsx
<JsNavItem
  item={{
    label: "Starred",
    button: "button",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01z" />
      </svg>
    ),
  }}
/>
```

---

## Component Reference (25 Components)

> Coming from Vue (`@steelmasterj/js-components`) or Angular (`@steelmasterj/js-components-angular`)? See [docs/vue-react-parity.md](./docs/vue-react-parity.md) for the exact side-by-side mapping.

### Foundation & Feedback

| Component | Purpose | Key Props | Callbacks | Children / Render Props |
| :--- | :--- | :--- | :--- | :--- |
| **`JsIcon`** | Inline SVG icon primitive with optional `role="img"` label and spin. | `name`, `iconClass`, `color`, `label`, `spin` | — | `children` |
| **`JsMarkdown`** | XSS-safe inline rich text (`**bold**`, `_italic_`, safe `[links](url)`, WCAG AA tags). | `val`, `parse`, `allowLinks`, `showTitle`, `textTestId` | — | — |
| **`JsAlert`** | Inline semantic feedback banner (`info`/`success`/`warning`/`danger`), `soft`/`solid`/`outline`, light/dark. | `open`, `defaultOpen`, `type`, `variant`, `theme`, `size`, `title`, `message`, `icon`, `hideIcon`, `dismissible`, `closeLabel`, `parseMarkdown`, `role`, `ariaLive` | `onOpenChange`, `onDismiss` | `children`, `titleContent`, `actions`, `closeIcon` |
| **`JsToast`** | Portaled toast queue composing `JsAlert` with hover/focus pause, Escape dismiss, `JsToastProvider`/`useToast()` and `toast.*`. | `open`, `items`, `type`, `title`, `message`, `variant`, `icon`, `hideIcon`, `actionLabel`, `position`, `duration`, `autoDismiss`, `dismissible`, `pauseOnHover`, `showProgress`, `maxVisible`, `theme`, `teleportTo`, `disableTeleport` | `onOpenChange`, `onItemsChange`, `onDismiss`, `onAction` | `children`, `renderActions` |
| **`JsModal`** | Portaled WAI-ARIA dialog with focus trap, focus restoration, Escape/backdrop close, and scroll lock. | `open`, `defaultOpen`, `title`, `ariaLabel`, `headingLevel`, `size`, `closeOnBackdrop`, `closeOnEsc`, `hideClose`, `closeLabel`, `component`, `componentProps`, `teleportTo`, `disableTeleport` | `onOpenChange`, `onOpen`, `onClose` | `children`, `header`, `footer`, `closeIcon` |
| **`JsTabs`** | WAI-ARIA `tablist`/`tab`/`tabpanel` with roving `tabindex` and Arrow/Home/End keyboard navigation. | `items`, `value`, `defaultValue`, `size`, `theme`, `align`, `parseMarkdown`, `ariaLabel` | `onValueChange`, `onTabChange` | `renderTabIcon`, `renderTabLabel`, `renderPanel`, `panels` |

### Navigation & Menus

| Component | Purpose | Key Props | Callbacks | Children / Render Props |
| :--- | :--- | :--- | :--- | :--- |
| **`JsNavItem`** | Primary button, router/external link, or viewport-aware dropdown/flyout/tabbed menu trigger. | `item`, `size`, `active`, `child`, `itemRole`, `disabled`, `block`, `wrap`, `wrapLabel`, `wrapSubLabel`, `inset`, `circle`, `thumb`, `theme`, `parseMarkdown`, `dropRight`, `dropTabs`, `dropTabSelected`, `dropSize`, `dropTheme`, `notifyColor`, `linkComponent` | `onClick`, `onToggle` | `children`, `tags`, `icon`, `notifyIcon`, `action`, `renderDropdown` |
| **`JsNavItemActions`** | Trailing action icon renderer for `JsNavItem`. | `item` | — | `children` |
| **`JsNavItemIcon`** | Leading icon, lazy thumbnail, or numeric badge primitive. | `item`, `circle`, `thumb` | — | `children` |
| **`JsNavItemLabels`** | Primary `label` and `subLabel` stack with optional wrapping and markdown. | `item`, `parseMarkdown`, `wrap`, `wrapLabel`, `wrapSubLabel` | — | — |
| **`JsNavItemNotify`** | Optically centered count/status pill badge with pluralized tooltips & `aria-live`. | `item`, `notifyColor`, `live` | — | `icon` |
| **`JsNavItemTags`** | Renders tag pills from a markdown tag string or string array. | `item` | — | — |
| **`JsPanelNavItem`** | Panel-friendly `JsNavItem` wrapper adding `dropPos` (`bl`/`br`/`tl`/`tr`/`l`/`r`). | All `JsNavItem` props + `dropPos` | `onClick`, `onToggle` | Same as `JsNavItem` |
| **`JsBtnSplit`** | Accessible split/segmented button group (`role="group"`). | `items`, `ariaLabel`, `size`, `grow`, `parseMarkdown`, `circle`, `thumb`, `spaced`, `theme`, `dropSize`, `dropTheme`, `dropRight` | `onClick`, `onToggle` | — |
| **`JsNavList`** | Structured menu/list supporting section headers, `<hr>` dividers, nested submenus, splits, and dynamic components. | `items`, `size`, `dropSize`, `parseMarkdown`, `theme`, `menu`, `scrollable`, `ariaLabel` | `onSelect`, `onClick` | `renderItem` |
| **`JsDrop`** | Standalone panel or triggered popover dropdown with viewport flip and tabbed menus. | `items`, `component`, `componentProps`, `triggerLabel`, `triggerIcon`, `open`, `defaultOpen`, `right`, `tabs`, `tabSelected`, `size`, `theme`, `parseMarkdown`, `closeOnSelect`, `ariaLabel` | `onOpenChange`, `onOpen`, `onClose`, `onSelect`, `onTabChange` | `children`, `renderTrigger` |

### Layout & Data Display

| Component | Purpose | Key Props | Callbacks | Children / Render Props |
| :--- | :--- | :--- | :--- | :--- |
| **`JsPanel`** | Semantic container card (`section`/`article`/`div`/`aside`) with scroll hints, hero zoom, overlay action, caption, and footer. | `as`, `headingLevel`, `title`, `titleDark`, `titleSize`, `aboveNote`, `banner`, `notify`, `footer`, `icon`, `img`, `height`, `scroll`, `compact`, `scrollbars`, `scrollHint`, `backgroundImage*`, `primaryAction*`, `caption`, `span` | `onActionClick` | `children`, `above`, `header`, `headerLeft`, `headerRight`, `subActions`, `footerContent` |
| **`JsAccordion`** | WAI-ARIA disclosure accordion with configurable `headingLevel`, single/multi expand, Arrow/Home/End keys, and 3 variants. | `items`, `value`, `defaultValue`, `multiple`, `collapsible`, `headingLevel`, `variant`, `size`, `theme`, `chevronPosition`, `parseMarkdown`, `ariaLabel` | `onValueChange`, `onAccordionChange`, `onToggle`, `onOpen`, `onClose` | `renderItemIcon`, `renderItemLabel`, `renderChevron`, `renderPanel`, `panels` |
| **`JsPanelNav`** | Searchable, groupable navigation grid/list with `<output aria-live="polite">` count, view switcher, and `itemsLimit`. | `ariaLabel`, `menu`, `menuConfig`, `grouped`, `search`, `searchMinCount`, `searchableProperties`, `columns`, `itemUnits`, `items`, `itemsLimit`, `loadAllLabel`, `groupBy`, `layout`, `layoutGap`, `size`, `theme`, `circle`, `thumb` | `onClick`, `onSelect`, `onSearch`, `onConfigChange` | `empty` |
| **`JsTitleBar`** | Semantic page `<header>` with `<nav aria-label="Breadcrumb"><ol>`, heading switcher, actions, and status banner. | `headingLevel`, `title`, `subTitle`, `icon`, `description`, `img`, `background`, `buttons`, `bannerLabel`, `bannerButtons`, `bannerIcon`, `crumbs`, `drop`, `dark` | — | `children`, `actions` |
| **`JsTable`** | Semantic `<table>` with `<caption>`, `<th scope>`, keyboard-focusable horizontal scroll, sticky columns, and themes. | `caption`, `ariaLabel`, `rows`, `parseMarkdown`, `padding`, `headerRowCount`, `headerColCount`, `colWidths`, `leftColSticky`, `rightColSticky`, `scroll`, `striped`, `hover`, `hLines`, `vLines`, `dark`, `wrapHeaders` | `onCellClick` | `renderHeaderCell`, `renderCell` |

### Forms & Inputs

| Component | Purpose | Key Props | Callbacks | Children / Render Props |
| :--- | :--- | :--- | :--- | :--- |
| **`JsInput`** | Unified text, email, number, textarea, autocomplete combobox, and WAI-ARIA Select-Only Combobox (`type="select"`) with `forwardRef`. | `value`, `defaultValue`, `type`, `step`, `rows`, `items`, `id`, `name`, `label`, `labelTop`, `labelPlaceholder`, `placeholder`, `icon`, `actionIcon`, `img`, `hint`, `tip`, `invalid`, `error`, `size`, `disabled`, `theme`, `dropSize`, `dropTheme`, `notify*` + native HTML input props | `onValueChange`, `onChange`, `onSelectOption`, `onFocus`, `onBlur` | `icon`, `prefix`, `suffix`, `action` |
| **`JsInputCheckbox`** | Semantic `<fieldset>`/`<legend>` multi-checkbox group or single boolean checkbox with `forwardRef`. | `value`, `defaultValue`, `items`, `id`, `name`, `label`, `icon`, `hint`, `invalid`, `error`, `size`, `disabled`, `layout`, `theme`, `notify*` + native HTML input props | `onValueChange`, `onChange`, `onBlur` | `icon` |
| **`JsInputRadio`** | Semantic `<fieldset>`/`<legend>` radio group (`role="radiogroup"`) plus accessible color/image swatch `dots` mode with `forwardRef`. | `value`, `defaultValue`, `name`, `dots`, `items`, `id`, `label`, `hint`, `invalid`, `error`, `size`, `disabled`, `theme` + native HTML input props | `onValueChange`, `onChange`, `onBlur` | — |
| **`JsForm`** | Single- or multi-step schema-driven wizard with step indicator, clickable `JsAlert` error summary, conditional `show`/`hide`, 12-col grid, and reset. | `schema`, `defaultSchema`, `status`, `submitting`, `headingLevel`, `buttonsSticky`, `size`, `submitButtonLabel`, `nextButtonLabel`, `backButtonLabel`, `resetButtonLabel`, `resetButton`, `resetOnSubmit`, `novalidate` / `noValidate`, `theme`, `parseMarkdown` | `onSchemaChange`, `onSubmit`, `onReset`, `onStepChange`, `onFieldChange`, `onDismissStatus` | — |

---

## Local Development & Testing

```bash
# Install dependencies
npm install

# Start interactive component playground (playground/)
npm run dev

# Typecheck library, tests, and playground
npm run typecheck

# Run full Vitest + React Testing Library suite
npm test

# Build ESM, CJS, .d.ts, and single CSS bundle into dist/
npm run build

# Build production playground into dist-playground/
npm run build:playground

# Inspect exact files included in the published npm tarball
npm run pack:check
```

---

## Publishing to npm

Because `package.json` configures `"publishConfig": { "access": "public" }` and `"prepublishOnly": "npm run typecheck && npm test && npm run build"`, typechecking, tests, and builds run automatically before publishing.

1. Run `npm version patch|minor|major` and push with `git push --follow-tags`.
2. Publish via `npm publish --access public`, or publish a GitHub Release to trigger [`.github/workflows/publish.yml`](./.github/workflows/publish.yml) (requires `NPM_TOKEN` repository secret).

---

## License

[MIT](./LICENSE) © 2026 Joseph Steel
