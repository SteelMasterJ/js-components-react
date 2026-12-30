import { JsNavItem } from "@steelmasterj/js-components-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container site-footer__inner">
        <div className="site-footer__meta">
          <strong>@steelmasterj/js-components-react v0.1.0</strong>
          <span>
            React 18 &amp; 19 TypeScript library &bull; Pure vanilla CSS &bull;
            WCAG 2.1 AA accessible &bull; 320px+ responsive
          </span>
        </div>
        <nav aria-label="Footer navigation" className="site-footer__links">
          <ul className="site-footer__links-list">
            <li>
              <JsNavItem
                size="xs"
                theme="light"
                item={{
                  label: "All-in-One Playground",
                  icon: "table-cells",
                  link: "/",
                }}
              />
            </li>
            <li>
              <JsNavItem
                size="xs"
                theme="light"
                item={{
                  label: "GitHub Repository",
                  linkExt: "https://github.com/SteelMasterJ/js-components-react",
                }}
              />
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
