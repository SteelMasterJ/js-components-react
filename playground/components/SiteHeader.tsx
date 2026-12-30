import { useLocation } from "react-router-dom";
import {
  JsDrop,
  JsIcon,
  JsNavItem,
  type JsNavItemData,
} from "@steelmasterj/js-components-react";
import {
  getComponentsByCategory,
  type ComponentDocEntry,
} from "../data/componentRegistry";

export function SiteHeader() {
  const location = useLocation();
  const currentPath = location.pathname.replace(/\/+$/, "") || "/";
  const currentSlug = currentPath.startsWith("/components/")
    ? currentPath.slice("/components/".length).replace(/\/+$/, "")
    : "";

  const categories = getComponentsByCategory();

  const buildCategoryDropdownItems = (cat: {
    id: string;
    label: string;
    items: ComponentDocEntry[];
  }): JsNavItemData[] => {
    if (cat.id !== "navigation") {
      return [
        { header: true, label: cat.label },
        ...cat.items.map((doc) => ({
          label: doc.name,
          subLabel: doc.summary,
          icon: doc.icon,
          link: `/components/${doc.slug}`,
          active: currentSlug === doc.slug,
        })),
      ];
    }

    const primary = cat.items.filter((d) => !d.slug.startsWith("js-nav-item-"));
    const subs = cat.items.filter((d) => d.slug.startsWith("js-nav-item-"));

    return [
      { header: true, label: "Core Navigation" },
      ...primary.map((doc) => ({
        label: doc.name,
        subLabel: doc.summary,
        icon: doc.icon,
        link: `/components/${doc.slug}`,
        active: currentSlug === doc.slug,
      })),
      { divider: true },
      { header: true, label: "NavItem Sub-Components" },
      ...subs.map((doc) => ({
        label: doc.name,
        subLabel: doc.summary,
        icon: doc.icon,
        link: `/components/${doc.slug}`,
        active: currentSlug === doc.slug,
      })),
    ];
  };

  const mobileTabItems: JsNavItemData[] = categories.map((cat, idx) => {
    const entries = buildCategoryDropdownItems(cat);
    const items: JsNavItemData[] =
      idx === 0
        ? [
            {
              label: "All-in-One Playground",
              subLabel: "Home showcase & component directory",
              icon: "table-cells",
              link: "/",
              active: currentPath === "/",
            },
            { divider: true },
            ...entries,
          ]
        : entries;

    return {
      id: cat.id,
      label: cat.shortLabel,
      items,
    };
  });

  return (
    <header className="site-header">
      <div className="site-container site-header__inner">
        <div className="site-header__brand">
          <JsNavItem
            item={{
              label: "js-components-react",
              link: "/",
              active: currentPath === "/",
            }}
            theme="blue"
            size="sm"
            icon={
              <JsIcon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l8 4.5v11L12 22l-8-4.5v-11L12 2zm0 2.3L6 7.7v8.6l6 3.4 6-3.4V7.7l-6-3.4z" />
                </svg>
              </JsIcon>
            }
          />
        </div>

        <nav
          aria-label="Component documentation navigation"
          className="site-nav-desktop"
        >
          <ul className="site-nav-list">
            <li>
              <JsNavItem
                item={{ label: "Playground", icon: "table-cells", link: "/" }}
                active={currentPath === "/"}
                theme="light"
                size="sm"
              />
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <JsNavItem
                  item={{
                    label: cat.label,
                    items: buildCategoryDropdownItems(cat),
                  }}
                  active={cat.items.some((doc) => doc.slug === currentSlug)}
                  theme="light"
                  size="sm"
                  dropTheme="light"
                  dropSize="md"
                  dropRight={cat.id === "forms" || cat.id === "layout"}
                />
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Mobile component navigation" className="site-nav-mobile">
          <JsDrop
            triggerLabel="Components"
            triggerIcon="list-ul"
            tabs={true}
            right={true}
            size="md"
            theme="light"
            ariaLabel="All components menu"
            items={mobileTabItems}
          />
        </nav>
      </div>
    </header>
  );
}
