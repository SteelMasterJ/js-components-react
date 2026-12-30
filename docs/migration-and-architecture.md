# Migration & Architecture Record: `@steelmasterj/js-components-react`

This document records the creation of **`@steelmasterj/js-components-react`**, a React 18 & 19 1:1 parity counterpart to [`@steelmasterj/js-components`](https://github.com/SteelMasterJ/js-components) (Vue 3) and [`@steelmasterj/js-components-angular`](https://github.com/SteelMasterJ/js-components-angular) (Angular 21+).

For the side-by-side API mapping, see [vue-react-parity.md](./vue-react-parity.md).

---

## 1. Architectural Decisions Locked During `/grill-me`

| # | Area | Decision | Rationale |
| :-: | :--- | :--- | :--- |
| **1** | **Language & React Baseline** | Strict **TypeScript** with `.d.ts` declarations (`vite-plugin-dts`), supporting **React 18 & 19** (`forwardRef` + `"use client"` bundle banner). | Full type safety for TS/JS apps, compatibility across React 18 and 19, and zero-friction Next.js App Router RSC support. |
| **2** | **Router Integration** | Router-agnostic **`<JsProvider linkComponent={...}>`** + per-component `linkComponent` override, falling back to native `<a>`. | Works identically with React Router, Next.js `next/link`, TanStack Router, or static sites with zero router peer dependencies. |
| **3** | **State & Form Controls** | Shared `useControllableState` supporting both controlled & uncontrolled modes (`value`/`defaultValue`, `open`/`defaultOpen`) with semantic callbacks (`onValueChange`, `onOpenChange`) + `forwardRef` and native HTML prop forwarding. | Idiomatic React ergonomics while staying 100% compatible with React Hook Form (`{...register(...)}`) and native `<form>` submission. |
| **4** | **Programmatic Toasts** | Dual API: SSR-safe `<JsToastProvider>` + `useToast()` hook **and** standalone imperative `toast.success(...)` backed by `useSyncExternalStore`. | Supports strict per-request SSR isolation in frameworks like Next.js while preserving Vue-like drop-in simplicity for SPAs. |
| **5** | **Slots & Icons** | Idiomatic JSX & render props: `icon` accepts `string \| ReactNode`, static slots use `ReactNode` props, scoped/dynamic slots use typed `render*` props. | Eliminates boilerplate for inline custom SVGs and keeps JSX templates concise and strongly typed. |
| **6** | **Styling & Zero Lock-In** | Pure vanilla BEM `.js-*` CSS consuming `--js-*` tokens, compiled into a single `./style.css` (plus `./styles/tokens.css` and `./styles/base.css` subpath exports). Zero Sass, Tailwind, CSS-in-JS, FontAwesome, or `!important`. | Identical visual & theming contract across Vue, Angular, and React with zero runtime styling cost. |
| **7** | **Full Deliverables** | All 25 components, interactive living-docs playground (`playground/`), Vitest + Testing Library test suites, parity & architecture docs, `README.md`, `LICENSE`, and GitHub Actions npm publish workflow. | Consistent DX and automated release pipeline from day one. |

---

## 2. React-Specific Engineering Highlights

1. **Synchronous Modal Focus Management**: `JsModal` focuses the first focusable descendant (or dialog root) synchronously inside its commit `useEffect`, locks body scroll with cleanup restoration, traps `Tab`/`Shift+Tab`, and restores focus to `previouslyFocused` on close.
2. **Immutable Schema Updates in `JsForm`**: Unlike Vue's reactive object mutation, `JsForm` clones updated field/schema records immutably on input updates, conditional `show`/`hide` actions, validation, and reset so controlled React parent state re-renders predictably.
3. **Zero Custom-Element Host Wrappers**: Because React components render their root elements directly (like Vue), cross-component selectors in `base.css` (such as `JsBtnSplit` connected segments and `JsPanel` cover-link overlays) match cleanly without host-wrapper hacks.
4. **Hero `JsPanel` & Thumbnail Parity**: Carries forward all responsive visual polish established in the Angular port (centered `primaryAction` inside `.js-panel__content-wrap` with `min-height: 9.5rem`, full-bleed `width: 11rem; max-width: 100%` thumbnail cards).

---

## 3. Verified Quality Gates

- **TypeScript (`npm run typecheck`)**: 0 errors under `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
- **Unit, SSR & Playground Tests (`npm test`)**: 35/35 tests across 10 spec files (including a true Node `renderToString` SSR suite and rendering all 25 living-docs routes with zero console errors).
- **Library Build (`npm run build`)**: ESM (`dist/js-components-react.js`), CJS (`dist/js-components-react.cjs`), `.d.ts` declarations, self-contained `dist/style.css`, and `dist/styles/{tokens,base}.css` with `"use client";` banners.
- **Playground Build (`npm run build:playground`)**: Clean production bundle in `dist-playground/`.
- **Clean-Code Hygiene**: 0 occurrences of `!important`, Sass, Tailwind, Bootstrap, FontAwesome, or CSS-in-JS in `src/`.
