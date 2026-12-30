import { JsPanel, JsTable } from "@steelmasterj/js-components-react";
import type { ComponentDocEntry } from "../data/componentRegistry";

export interface ApiReferenceSectionProps {
  doc: ComponentDocEntry;
}

export function ApiReferenceSection({ doc }: ApiReferenceSectionProps) {
  return (
    <JsPanel
      as="section"
      headingLevel={2}
      title="API Reference"
      icon="list-ul"
      scroll={false}
      height="auto"
    >
      <div className="pg-stack">
        {doc.props.length > 0 && (
          <JsTable
            caption="Props"
            striped
            hover
            rows={[
              ["Prop", "Type", "Default", "Description"],
              ...doc.props.map((p) => [p.name, p.type, p.defaultVal, p.desc]),
            ]}
          />
        )}

        {doc.callbacks.length > 0 && (
          <JsTable
            caption="Callbacks & Events"
            striped
            hover
            rows={[
              ["Callback", "Signature", "Description"],
              ...doc.callbacks.map((c) => [c.name, c.signature, c.desc]),
            ]}
          />
        )}

        {doc.slots.length > 0 && (
          <JsTable
            caption="Children, JSX & Render Props"
            striped
            hover
            rows={[
              ["Prop", "Type", "Description"],
              ...doc.slots.map((s) => [s.name, s.type, s.desc]),
            ]}
          />
        )}
      </div>
    </JsPanel>
  );
}
