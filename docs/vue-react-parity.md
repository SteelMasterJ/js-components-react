# Vue (`@steelmasterj/js-components`) ↔ Angular (`@steelmasterj/js-components-angular`) ↔ React (`@steelmasterj/js-components-react`) Parity Guide

This guide documents the 1:1 mapping between all three sibling libraries across all 25 components.

## 1. Architecture & Registration Parity

| Concept | Vue (`@steelmasterj/js-components`) | Angular (`@steelmasterj/js-components-angular`) | React (`@steelmasterj/js-components-react`) |
| :--- | :--- | :--- | :--- |
| **Component Architecture** | Vue 3 Options API SFCs | Standalone `OnPush` Signal components | Strict TypeScript functional components + `forwardRef` (React 18 & 19, `"use client"`) |
| **Styling & Tokens** | `@steelmasterj/js-components/style.css` (`--js-*`, `.js-*`) | `@steelmasterj/js-components-angular/style.css` (`--js-*`, `.js-*`) | `@steelmasterj/js-components-react/style.css` (`--js-*`, `.js-*`) |
| **Component Names** | `JsPanel`, `JsNavItem`, … (25) | `JsPanel` / `JsPanelComponent`, … (25) | `JsPanel`, `JsNavItem`, … (25) |
| **Router Integration** | Optional `vue-router` | Optional `@angular/router` | Router-agnostic `<JsProvider linkComponent={...}>` (works with React Router, Next.js, TanStack Router, or native `<a>`) |
| **Overlay Portals** | Vue `<Teleport>` | SSR-safe internal `JsPortalDirective` | Native React `createPortal` with SSR guards |
| **Programmatic Toasts** | Module `toast.success(...)` | Injectable `JsToastService` | Both `<JsToastProvider>` + `useToast()` (SSR-safe) **and** standalone `toast.success(...)` |
| **Form Controls** | `v-model` + `$attrs` | Signal `[(value)]` + `ControlValueAccessor` | Controlled/uncontrolled (`value`/`defaultValue` + `onValueChange`) + `forwardRef`/HTML attrs (React Hook Form ready) |
| **Panel Scroll Refresh** | `provide/inject` `jsPanelRefreshScroll` | `InjectionToken` `JS_PANEL_REFRESH_SCROLL` | `JsPanelScrollContext` (`useJsPanelRefreshScroll`) |

---

## 2. State & Two-Way Binding Mapping

| Component | Vue `v-model` | Angular `model()` | React Controlled / Uncontrolled |
| :--- | :--- | :--- | :--- |
| `JsAlert` | `v-model` (`boolean`) | `[(open)]` | `open` / `defaultOpen` + `onOpenChange` |
| `JsModal` | `v-model` (`boolean`) | `[(open)]` | `open` / `defaultOpen` + `onOpenChange` |
| `JsDrop` | `v-model` (`boolean`) | `[(open)]` | `open` / `defaultOpen` + `onOpenChange` |
| `JsToast` | `v-model`, `v-model:items` | `[(open)]`, `[(items)]` | `open` + `onOpenChange`, `items` + `onItemsChange` |
| `JsTabs` | `v-model` | `[(value)]` | `value` / `defaultValue` + `onValueChange` |
| `JsAccordion` | `v-model` | `[(value)]` | `value` / `defaultValue` + `onValueChange` |
| `JsInput` | `v-model` | `[(value)]` / CVA | `value` / `defaultValue` + `onValueChange` / `onChange` + `ref` |
| `JsInputCheckbox` | `v-model` | `[(value)]` / CVA | `value` / `defaultValue` + `onValueChange` / `onChange` + `ref` |
| `JsInputRadio` | `v-model` | `[(value)]` / CVA | `value` / `defaultValue` + `onValueChange` / `onChange` + `ref` |
| `JsForm` | `v-model` | `[(schema)]` | `schema` / `defaultSchema` + `onSchemaChange` |

---

## 3. Event Callback Mapping

| Component(s) | Vue Event | Angular Output | React Callback Prop |
| :--- | :--- | :--- | :--- |
| `JsNavItem`, `JsPanelNavItem`, `JsBtnSplit` | `@click`, `@toggle` | `(itemClick)`, `(dropdownToggle)` | `onClick`, `onToggle` |
| `JsNavList`, `JsDrop`, `JsPanelNav` | `@select`, `@click` | `(itemSelect)`, `(itemClick)` | `onSelect`, `onClick` |
| `JsModal`, `JsDrop` | `@open`, `@close` | `(opened)`, `(closed)` | `onOpen`, `onClose` |
| `JsTabs`, `JsDrop` | `@change`, `@tab-change` | `(tabChange)` | `onTabChange` |
| `JsAccordion` | `@change`, `@toggle`, `@open`, `@close` | `(accordionChange)`, `(itemToggle)`, `(itemOpen)`, `(itemClose)` | `onAccordionChange`, `onToggle`, `onOpen`, `onClose` |
| `JsPanel` | `@action-click` | `(actionClick)` | `onActionClick` |
| `JsPanelNav` | `@search`, `@config-change` | `(searchChange)`, `(configChange)` | `onSearch`, `onConfigChange` |
| `JsTable` | `@cell-click` | `(cellClick)` | `onCellClick` |
| `JsInput` | `@change`, `@select`, `@focus`, `@blur` | `(inputChange)`, `(optionSelect)`, `(inputFocus)`, `(inputBlur)` | `onValueChange`, `onChange`, `onSelectOption`, `onFocus`, `onBlur` |
| `JsInputCheckbox`, `JsInputRadio` | `@change` | `(checkboxChange)`, `(radioChange)` | `onValueChange`, `onChange`, `onBlur` |
| `JsForm` | `@submit`, `@reset`, `@step-change`, `@change`, `@dismiss-status` | `(formSubmit)`, `(formReset)`, `(stepChange)`, `(fieldChange)`, `(dismissStatus)` | `onSubmit`, `onReset`, `onStepChange`, `onFieldChange`, `onDismissStatus` |
| `JsAlert`, `JsToast` | `@dismiss`, `@action` | `(dismiss)`, `(toastAction)` | `onDismiss`, `onAction` |

---

## 4. Slots → React JSX & Render Props Mapping

- **Icons**: Anywhere a component accepts a built-in icon string (`icon="check"`), it also accepts any `ReactNode` (`icon={<MySvg />}`).
- **Static named slots**: Exposed as typed `ReactNode` props (`header`, `footer`, `actions`, `prefix`, `suffix`, `closeIcon`, `above`, `headerLeft`, `headerRight`, `subActions`, `footerContent`, `empty`, `tags`, `notifyIcon`, `titleContent`).
- **Scoped / dynamic slots**: Exposed as typed render props (`renderTabIcon`, `renderTabLabel`, `renderPanel`, `renderItemIcon`, `renderItemLabel`, `renderChevron`, `renderItem`, `renderCell`, `renderHeaderCell`, `renderTrigger`, `renderDropdown`, `renderActions`) plus named `panels` record maps on `JsTabs` and `JsAccordion`.

---

## 5. Complete 25-Component Inventory

1. `JsIcon`
2. `JsMarkdown`
3. `JsAlert`
4. `JsToast` (+ `JsToastProvider`, `useToast`, `toast`)
5. `JsModal`
6. `JsTabs`
7. `JsNavItem`
8. `JsNavItemActions`
9. `JsNavItemIcon`
10. `JsNavItemLabels`
11. `JsNavItemNotify`
12. `JsNavItemTags`
13. `JsPanelNavItem`
14. `JsBtnSplit`
15. `JsNavList`
16. `JsDrop`
17. `JsPanel`
18. `JsAccordion`
19. `JsPanelNav`
20. `JsTitleBar`
21. `JsTable`
22. `JsInput`
23. `JsInputCheckbox`
24. `JsInputRadio`
25. `JsForm`
