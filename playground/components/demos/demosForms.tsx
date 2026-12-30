import { useState } from "react";
import {
  JsForm,
  JsIcon,
  JsInput,
  JsInputCheckbox,
  JsInputRadio,
  JsNavItem,
  useToast,
  type JsCheckboxValue,
  type JsFormSchema,
  type JsFormStatus,
  type JsFormSubmitEntry,
  type JsRadioValue,
} from "@steelmasterj/js-components-react";

const COMBO_ITEMS = [
  { label: "React 19", subLabel: "Hooks & Server Components ready" },
  { label: "Vite", subLabel: "Fast library bundler" },
  { label: "Vitest", subLabel: "Unit test runner" },
  { label: "Vanilla CSS", subLabel: "Custom properties, zero Sass" },
];

export function DemoJsInput() {
  const [demoText, setDemoText] = useState<string | number>("");
  const [demoCombo, setDemoCombo] = useState<string | number>("");
  const [demoSelect, setDemoSelect] = useState<string | number>("");
  const [demoTextarea, setDemoTextarea] = useState<string | number>("");
  const [demoInvalid, setDemoInvalid] = useState<string | number>("not-an-email");
  const [demoFloat, setDemoFloat] = useState<string | number>("Floating active");
  const [demoDarkInput, setDemoDarkInput] = useState<string | number>("");

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>Text, Autocomplete Combobox (Arrow/Enter/Esc + Viewport Flip), Select &amp; Textarea</h3>
        <div className="pg-grid-2">
          <JsInput
            value={demoText}
            onValueChange={setDemoText}
            label="Full Name"
            placeholder="Jane Doe"
            icon="search"
            hint="Native HTML attributes like maxLength=40 are forwarded directly."
            maxLength={40}
            autoComplete="name"
          />
          <JsInput
            value={demoCombo}
            onValueChange={setDemoCombo}
            label="Framework (Autocomplete)"
            placeholder="Type or focus to search..."
            items={COMBO_ITEMS}
            dropTheme="light"
            hint="Use ArrowDown/ArrowUp, Enter, or Escape."
          />
          <JsInput
            value={demoSelect}
            onValueChange={setDemoSelect}
            type="select"
            label="Role"
            placeholder="Select a role..."
            items={[
              { label: "Frontend Engineer", value: "fe" },
              { label: "Accessibility Lead", value: "a11y" },
              { label: "Design Systems", value: "ds" },
            ]}
          />
          <JsInput
            value={demoTextarea}
            onValueChange={setDemoTextarea}
            type="textarea"
            label="Bio"
            rows={3}
            placeholder="Write a short summary..."
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>
          States &amp; Variants (Error + role=&quot;alert&quot;, Floating Label, Custom SVG icon, Notify, Disabled &amp; Dark)
        </h3>
        <div className="pg-grid-2">
          <JsInput
            value={demoInvalid}
            onValueChange={setDemoInvalid}
            type="email"
            label="Work Email"
            placeholder="name@company.com"
            invalid={true}
            error="Please enter a valid work email address."
          />
          <JsInput
            value={demoFloat}
            onValueChange={setDemoFloat}
            label="Floating Label"
            labelPlaceholder={true}
            notifyCount={3}
            notifyColor="blue"
            icon={
              <JsIcon color="#1d6f90">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </JsIcon>
            }
          />
          <JsInput
            value="Read-only value"
            label="Disabled Input"
            disabled={true}
            size="sm"
          />
          <div className="pg-dark-strip pg-dark-strip--flush">
            <JsInput
              value={demoDarkInput}
              onValueChange={setDemoDarkInput}
              label="Dark Theme Input"
              theme="dark"
              placeholder="Type in dark mode..."
              icon="bell"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DemoJsInputCheckbox() {
  const [demoChecks, setDemoChecks] = useState<JsCheckboxValue>(["kb", "contrast"]);
  const [demoSingleCheck, setDemoSingleCheck] = useState<JsCheckboxValue>(true);
  const [demoDarkChecks, setDemoDarkChecks] = useState<JsCheckboxValue>(["email"]);

  const selectedLabel = Array.isArray(demoChecks) && demoChecks.length
    ? demoChecks.join(", ")
    : "none";

  return (
    <div className="pg-grid-2">
      <div className="pg-card">
        <h3>Checkbox Group (layout=&quot;cols-2&quot;, selected: {selectedLabel})</h3>
        <JsInputCheckbox
          value={demoChecks}
          onValueChange={setDemoChecks}
          label="Enabled Features"
          icon="check"
          layout="cols-2"
          items={[
            { label: "Keyboard Nav", value: "kb" },
            { label: "WCAG AA Contrast", value: "contrast" },
            { label: "Vanilla CSS", value: "css" },
            { label: "SSR Safe (disabled)", value: "ssr", disabled: true },
          ]}
          hint="Multi-column layouts collapse cleanly to 1 column on mobile."
        />
      </div>

      <div className="pg-card">
        <h3>Single Boolean Checkbox &amp; Error State (checked={String(demoSingleCheck)})</h3>
        <div className="pg-stack">
          <JsInputCheckbox
            value={demoSingleCheck}
            onValueChange={setDemoSingleCheck}
            label="I agree to the *terms* and privacy policy"
            parseMarkdown={true}
            error={demoSingleCheck ? "" : "Acceptance is required to continue."}
          />
          <div className="pg-dark-strip pg-dark-strip--flush">
            <JsInputCheckbox
              value={demoDarkChecks}
              onValueChange={setDemoDarkChecks}
              label="Dark Theme Options"
              theme="dark"
              layout="rows"
              items={[
                { label: "Email", value: "email" },
                { label: "SMS", value: "sms" },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DemoJsInputRadio() {
  const [demoRadio, setDemoRadio] = useState<JsRadioValue>("comfortable");
  const [demoDotColor, setDemoDotColor] = useState<JsRadioValue>("#1d6f90");

  return (
    <div className="pg-grid-2">
      <div className="pg-card">
        <h3>Standard Radio Group (selected={String(demoRadio)})</h3>
        <JsInputRadio
          value={demoRadio}
          onValueChange={setDemoRadio}
          label="Preferred Density"
          items={[
            { label: "Compact", value: "compact" },
            { label: "Comfortable", value: "comfortable" },
            { label: "Spacious", value: "spacious" },
          ]}
          hint="Use Arrow keys to move between radio options."
        />
      </div>

      <div className="pg-card">
        <h3>
          Color Swatch Dots Mode (dots=true + .js-sr-only labels, selected={String(demoDotColor)})
        </h3>
        <JsInputRadio
          value={demoDotColor}
          onValueChange={setDemoDotColor}
          label="Accent Color"
          dots={true}
          items={[
            { label: "Ocean Blue", value: "#1d6f90", color: "#1d6f90" },
            { label: "Forest Green", value: "#1e7e34", color: "#1e7e34" },
            { label: "Burnt Orange", value: "#a64b00", color: "#a64b00" },
            { label: "Royal Purple", value: "#7b3896", color: "#7b3896" },
            { label: "Crimson Red", value: "#c5221f", color: "#c5221f" },
          ]}
        />
      </div>
    </div>
  );
}

const INITIAL_DEMO_FORM: JsFormSchema = {
  steps: [
    {
      label: "Step 1: Project Basics",
      subLabel:
        "Try clicking Next with empty required fields to see the accessible error summary links.",
      icon: "list-ul",
      end: 4,
    },
    {
      label: "Step 2: Configuration",
      subLabel: "Choose deployment options and confirm settings.",
      icon: "check",
    },
  ],
  items: [
    {
      name: "projectName",
      label: "Project Name",
      placeholder: "e.g. my-app",
      value: "",
      span: "1 / 7",
      validation: [{ min: 3 }],
    },
    {
      name: "ownerEmail",
      type: "email",
      label: "Owner Email",
      placeholder: "you@example.com",
      value: "",
      span: "7 / 13",
    },
    {
      name: "visibility",
      type: "select",
      label: "Visibility",
      placeholder: "Choose visibility...",
      value: "public",
      span: "1 / 7",
      items: [
        { label: "Public", value: "public" },
        { label: "Private", value: "private" },
      ],
      actions: [{ name: "accessCode", action: "show", value: "private" }],
    },
    {
      name: "accessCode",
      label: "Private Access Code",
      placeholder: "Shown only when Private is selected",
      value: "",
      span: "7 / 13",
      hide: true,
    },
    {
      name: "features",
      type: "checkbox",
      label: "Included Capabilities",
      layout: "cols-2",
      value: ["a11y"],
      items: [
        { label: "WCAG 2.1 AA", value: "a11y" },
        { label: "Tree-shaking", value: "tree" },
        { label: "Dark Theme", value: "dark" },
        { label: "SSR Ready", value: "ssr" },
      ],
    },
    {
      name: "accent",
      type: "radio",
      label: "Brand Accent",
      dots: true,
      value: "#1d6f90",
      items: [
        { label: "Ocean Blue", value: "#1d6f90", color: "#1d6f90" },
        { label: "Forest Green", value: "#1e7e34", color: "#1e7e34" },
        { label: "Royal Purple", value: "#7b3896", color: "#7b3896" },
      ],
    },
    {
      name: "notes",
      type: "textarea",
      label: "Release Notes (Optional)",
      optional: true,
      placeholder: "Optional details...",
      value: "",
    },
    {
      type: "alert",
      alertType: "info",
      title: "Inline Form Alert",
      message:
        "Schema items with **type: 'alert'** render JsAlert directly inside a step without affecting submission data.",
      parseMarkdown: true,
    },
  ],
};

const INITIAL_DARK_FORM: JsFormSchema = {
  items: [
    {
      name: "workspace",
      label: "Workspace Name",
      placeholder: "acme-design",
      value: "acme-design",
      span: "1 / 7",
    },
    {
      name: "region",
      type: "select",
      label: "Region",
      value: "us-east",
      span: "7 / 13",
      items: [
        { label: "US East", value: "us-east" },
        { label: "EU West", value: "eu-west" },
      ],
    },
  ],
};

export interface DemoJsFormProps {
  full?: boolean;
}

export function DemoJsForm({ full = true }: DemoJsFormProps) {
  const toast = useToast();
  const [formSubmittedPayload, setFormSubmittedPayload] = useState<
    JsFormSubmitEntry[] | null
  >(null);
  const [demoFormModel, setDemoFormModel] =
    useState<JsFormSchema>(INITIAL_DEMO_FORM);
  const [darkFormModel, setDarkFormModel] =
    useState<JsFormSchema>(INITIAL_DARK_FORM);
  const [darkFormStatus, setDarkFormStatus] = useState<JsFormStatus | null>({
    type: "info",
    title: "Draft Mode",
    message: "Toggle status banner type above or dismiss it.",
    dismissible: true,
  });

  const onFormSubmit = (payload: JsFormSubmitEntry[]) => {
    setFormSubmittedPayload(payload);
    toast.success("Form payload captured successfully.", {
      title: "Form Submitted",
    });
  };

  const setDarkStatus = (type: "info" | "success" | "danger") => {
    const titles = {
      info: "Draft Mode",
      success: "Saved Successfully",
      danger: "Sync Error",
    };
    setDarkFormStatus({
      type,
      title: titles[type],
      message: `Form status banner set to type="${type}".`,
      dismissible: true,
    });
  };

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>Multi-Step Wizard (Conditional Fields, Validation Summary &amp; Inline Alert)</h3>
        <JsForm
          schema={demoFormModel}
          onSchemaChange={setDemoFormModel}
          submitButtonLabel="Create Project"
          parseMarkdown={true}
          onSubmit={onFormSubmit}
          onReset={() => setFormSubmittedPayload(null)}
        />
        {formSubmittedPayload && (
          <div className="pg-submit-result" role="status" aria-live="polite">
            <strong>Submitted payload:</strong>
            <pre
              tabIndex={0}
              role="region"
              aria-label="Submitted form payload"
            >
              {JSON.stringify(formSubmittedPayload, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {full && (
        <div className="pg-card pg-dark-card">
          <h3>
            Dark Theme Single-Step Form with Dismissible <code>status</code> Banner
          </h3>
          <div className="pg-row" style={{ marginBottom: "0.75rem" }}>
            <JsNavItem
              size="xs"
              theme="blue"
              item={{ label: "Info Status", button: "button" }}
              onClick={() => setDarkStatus("info")}
            />
            <JsNavItem
              size="xs"
              theme="green"
              item={{ label: "Success Status", button: "button" }}
              onClick={() => setDarkStatus("success")}
            />
            <JsNavItem
              size="xs"
              theme="purple"
              item={{ label: "Danger Status", button: "button" }}
              onClick={() => setDarkStatus("danger")}
            />
          </div>
          <JsForm
            schema={darkFormModel}
            onSchemaChange={setDarkFormModel}
            theme="dark"
            size="sm"
            status={darkFormStatus}
            submitButtonLabel="Save Workspace"
            onDismissStatus={() => setDarkFormStatus(null)}
            onSubmit={onFormSubmit}
          />
        </div>
      )}
    </div>
  );
}
