import { useEffect, useRef } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import {
  JsProvider,
  JsToast,
  JsToastProvider,
  type JsLinkComponentProps,
} from "@steelmasterj/js-components-react";
import {
  ToastConfigProvider,
  useToastConfig,
} from "./context/ToastConfigContext";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { HomeView } from "./views/HomeView";
import { ComponentDocView } from "./views/ComponentDocView";
import { NotFoundView } from "./views/NotFoundView";
import { getComponentDoc } from "./data/componentRegistry";

function RouterLinkAdapter({
  to,
  href: _href,
  children,
  ...rest
}: JsLinkComponentProps) {
  const target = typeof to === "string" ? to : "#";
  if (target.startsWith("#")) {
    return (
      <a href={target} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={target} {...rest}>
      {children}
    </Link>
  );
}

function AppShell() {
  const { toastPosition } = useToastConfig();
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const normalizedPath = location.pathname.replace(/\/+$/, "") || "/";
  const routeKey = `${normalizedPath}${location.hash}`;
  const prevRouteRef = useRef(routeKey);

  useEffect(() => {
    if (normalizedPath === "/") {
      document.title = "@steelmasterj/js-components-react — Playground";
    } else if (normalizedPath.startsWith("/components/")) {
      const slug = normalizedPath.slice("/components/".length);
      const doc = getComponentDoc(slug);
      document.title = doc
        ? `${doc.name} — @steelmasterj/js-components-react`
        : "Component Not Found — @steelmasterj/js-components-react";
    } else {
      document.title = "Page Not Found — @steelmasterj/js-components-react";
    }

    const didRouteChange = prevRouteRef.current !== routeKey;
    prevRouteRef.current = routeKey;
    if (!didRouteChange) return;

    if (location.hash) {
      const targetId = location.hash.slice(1);
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        if (typeof targetEl.scrollIntoView === "function") {
          targetEl.scrollIntoView();
        }
        targetEl.focus({ preventScroll: true });
      } else {
        mainRef.current?.focus({ preventScroll: true });
      }
      return;
    }

    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [normalizedPath, location.hash, routeKey]);

  return (
    <div className="site-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" ref={mainRef} className="site-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomeView />} />
          <Route path="/components/:slug" element={<ComponentDocView />} />
          <Route path="*" element={<NotFoundView />} />
        </Routes>
      </main>
      <SiteFooter />
      <JsToast position={toastPosition} />
    </div>
  );
}

export function App() {
  return (
    <JsProvider linkComponent={RouterLinkAdapter}>
      <JsToastProvider>
        <ToastConfigProvider>
          <AppShell />
        </ToastConfigProvider>
      </JsToastProvider>
    </JsProvider>
  );
}
