import { useParams } from "react-router-dom";
import {
  JsNavItem,
  JsPanel,
  JsTitleBar,
  useToast,
} from "@steelmasterj/js-components-react";
import { ApiReferenceSection } from "../components/ApiReferenceSection";
import { NotFoundView } from "./NotFoundView";
import { getAdjacentDocs, getComponentDoc } from "../data/componentRegistry";

const SUB_COMPONENT_LINKS = [
  { label: "JsNavItemIcon", slug: "js-nav-item-icon" },
  { label: "JsNavItemLabels", slug: "js-nav-item-labels" },
  { label: "JsNavItemNotify", slug: "js-nav-item-notify" },
  { label: "JsNavItemTags", slug: "js-nav-item-tags" },
  { label: "JsNavItemActions", slug: "js-nav-item-actions" },
];

export function ComponentDocView() {
  const { slug = "" } = useParams();
  const toast = useToast();
  const doc = getComponentDoc(slug);
  const adjacent = getAdjacentDocs(slug);

  if (!doc) {
    return <NotFoundView />;
  }

  const fullSnippet = `${doc.importSnippet}\n\n${doc.usageSnippet}`;
  const Demo = doc.demoComponent;

  const copySnippet = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullSnippet);
        toast.success(`Copied ${doc.name} snippet.`, { title: "Copied" });
      } else {
        toast.info("Select and copy the snippet below.", {
          title: "Clipboard Unavailable",
        });
      }
    } catch {
      toast.info("Select and copy the snippet below.", { title: "Clipboard" });
    }
  };

  return (
    <div className="site-container pg-doc">
      <JsTitleBar
        headingLevel={1}
        title={doc.name}
        subTitle={doc.summary}
        description={doc.description}
        icon={doc.icon}
        background="#ffffff"
        crumbs={[
          { label: "Playground", link: "/" },
          { label: doc.categoryLabel, link: "/#directory" },
          { label: doc.name },
        ]}
        buttons={[
          {
            label: "All-in-One Playground",
            icon: "table-cells",
            theme: "light",
            link: "/",
          },
          {
            label: "Copy Usage",
            icon: "check",
            theme: "blue",
            button: "button",
            onClick: () => {
              void copySnippet();
            },
          },
        ]}
      />

      <JsPanel
        as="section"
        headingLevel={2}
        title="Overview, Quick Start & Accessibility"
        icon="info-circle"
        scroll={false}
        height="auto"
      >
        <div className="pg-doc__overview">
          <div className="pg-stack">
            <h3 className="pg-doc__subhead">Quick Start</h3>
            <pre
              className="pg-code-block"
              tabIndex={0}
              role="region"
              aria-label={`${doc.name} usage code`}
            >
              <code>{fullSnippet}</code>
            </pre>
          </div>

          <div className="pg-stack">
            <h3 className="pg-doc__subhead">WCAG 2.1 AA &amp; Semantics</h3>
            <ul className="pg-doc__a11y">
              {doc.accessibilityNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </div>

        {doc.slug === "js-nav-item" && (
          <div className="pg-doc__related">
            <h3 className="pg-doc__subhead">Composed Sub-Components</h3>
            <div className="pg-row">
              {SUB_COMPONENT_LINKS.map((sub) => (
                <JsNavItem
                  key={sub.slug}
                  size="sm"
                  theme="lightblue"
                  item={{
                    label: sub.label,
                    arrow: true,
                    link: `/components/${sub.slug}`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {doc.slug.startsWith("js-nav-item-") && (
          <div className="pg-doc__related">
            <h3 className="pg-doc__subhead">Parent Component</h3>
            <div className="pg-row">
              <JsNavItem
                size="sm"
                theme="lightblue"
                item={{
                  label: "Back to JsNavItem",
                  icon: "chevron-left",
                  link: "/components/js-nav-item",
                }}
              />
            </div>
          </div>
        )}
      </JsPanel>

      <ApiReferenceSection doc={doc} />

      <JsPanel
        as="section"
        headingLevel={2}
        title={`${doc.name} Variations Suite`}
        icon="table-cells"
        scroll={false}
        height="auto"
      >
        <Demo />
      </JsPanel>

      <nav aria-label="Adjacent components" className="pg-doc__pager">
        <div className="pg-doc__pager-prev">
          {adjacent.prev && (
            <JsNavItem
              size="sm"
              theme="light"
              item={{
                label: adjacent.prev.name,
                subLabel: "Previous component",
                icon: "chevron-left",
                link: `/components/${adjacent.prev.slug}`,
              }}
            />
          )}
        </div>
        <div className="pg-doc__pager-next">
          {adjacent.next && (
            <JsNavItem
              size="sm"
              theme="light"
              item={{
                label: adjacent.next.name,
                subLabel: "Next component",
                arrow: true,
                link: `/components/${adjacent.next.slug}`,
              }}
            />
          )}
        </div>
      </nav>
    </div>
  );
}
