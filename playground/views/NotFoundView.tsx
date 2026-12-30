import { JsAlert, JsNavItem, JsTitleBar } from "@steelmasterj/js-components-react";

export function NotFoundView() {
  return (
    <div className="site-container pg-doc">
      <JsTitleBar
        headingLevel={1}
        title="Page Not Found"
        subTitle="The requested component documentation page does not exist."
        background="#ffffff"
      />
      <JsAlert
        type="warning"
        title="Unknown route"
        message="Return to the main playground to browse all 25 components."
        actions={
          <JsNavItem
            size="sm"
            theme="blue"
            item={{ label: "Back to Playground", link: "/" }}
          />
        }
      />
    </div>
  );
}
