import { Link, Route, Routes } from "react-router-dom";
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

  return (
    <div className="site-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className="site-main" tabIndex={-1}>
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
