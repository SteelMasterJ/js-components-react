import { useState } from "react";
import {
  JsAlert,
  JsIcon,
  JsInput,
  JsInputCheckbox,
  JsMarkdown,
  JsModal,
  JsNavItem,
  JsTabs,
  JsToast,
  useToast,
  type JsModalSize,
  type JsToastPosition,
} from "@steelmasterj/js-components-react";
import { useToastConfig } from "../../context/ToastConfigContext";

const DIRECTIONAL_ICONS = [
  "chevron-down",
  "chevron-up",
  "chevron-left",
  "chevron-right",
  "angle-down",
  "angle-up",
  "angle-left",
  "angle-right",
  "caret-down",
  "caret-right",
];

const ACTION_ICONS = [
  "search",
  "check",
  "close",
  "times",
  "external",
  "external-link-square-alt",
  "ellipsis-vertical",
  "spinner",
];

const STATUS_ICONS = [
  "info-circle",
  "check-circle",
  "warning-triangle",
  "triangle-exclamation",
  "alert",
  "danger-circle",
  "x-circle",
  "bell",
  "list-ul",
  "table-cells",
];

const ICON_OPTIONS = [
  ...DIRECTIONAL_ICONS,
  ...ACTION_ICONS,
  ...STATUS_ICONS,
].map((name) => ({ label: name, value: name }));

const COLOR_OPTIONS = [
  { label: "Ocean Blue (#1d6f90)", value: "#1d6f90" },
  { label: "Forest Green (#1e7e34)", value: "#1e7e34" },
  { label: "Burnt Orange (#a64b00)", value: "#a64b00" },
  { label: "Crimson Red (#c5221f)", value: "#c5221f" },
  { label: "Royal Purple (#7b3896)", value: "#7b3896" },
  { label: "Inherit (empty)", value: "" },
];

export function DemoJsIcon() {
  const [selectedIcon, setSelectedIcon] = useState<string | number>("bell");
  const [selectedColor, setSelectedColor] = useState<string | number>("#1d6f90");
  const [spinEnabled, setSpinEnabled] = useState<boolean>(false);

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>Built-in Directional Icons</h3>
        <div className="pg-row">
          {DIRECTIONAL_ICONS.map((iconName) => (
            <span key={iconName} className="pg-chip">
              <JsIcon name={iconName} />
              {iconName}
            </span>
          ))}
        </div>
      </div>

      <div className="pg-card">
        <h3>Built-in Actions &amp; UI Chrome Icons</h3>
        <div className="pg-row">
          {ACTION_ICONS.map((iconName) => (
            <span key={iconName} className="pg-chip">
              <JsIcon name={iconName} spin={iconName === "spinner"} />
              {iconName}
              {iconName === "spinner" ? " (spin)" : ""}
            </span>
          ))}
        </div>
      </div>

      <div className="pg-card">
        <h3>Built-in Status &amp; View Icons (with Semantic Colors)</h3>
        <div className="pg-row">
          <span className="pg-chip"><JsIcon name="info-circle" color="#1d6f90" /> info-circle</span>
          <span className="pg-chip"><JsIcon name="check-circle" color="#1e7e34" /> check-circle</span>
          <span className="pg-chip"><JsIcon name="warning-triangle" color="#a64b00" /> warning-triangle</span>
          <span className="pg-chip"><JsIcon name="triangle-exclamation" color="#a64b00" /> triangle-exclamation</span>
          <span className="pg-chip"><JsIcon name="alert" color="#c5221f" /> alert</span>
          <span className="pg-chip"><JsIcon name="danger-circle" color="#c5221f" /> danger-circle</span>
          <span className="pg-chip"><JsIcon name="x-circle" color="#c5221f" /> x-circle</span>
          <span className="pg-chip"><JsIcon name="bell" /> bell</span>
          <span className="pg-chip"><JsIcon name="list-ul" /> list-ul</span>
          <span className="pg-chip"><JsIcon name="table-cells" /> table-cells</span>
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Accessible Label (<code>role=&quot;img&quot;</code>), Custom SVG Children &amp; Interactive Tester
        </h3>
        <div className="pg-stack">
          <div className="pg-row">
            <span className="pg-chip">
              <JsIcon label="Custom star" color="#a64b00">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </JsIcon>
              Custom SVG children (with label=&quot;Custom star&quot;)
            </span>
            <span className="pg-chip">
              <JsIcon name="check" color="#1e7e34" label="Verified" />
              Standalone meaningful icon (role=&quot;img&quot;)
            </span>
            <span className="pg-chip">
              <JsIcon name="spinner" spin color="#1d6f90" />
              Animated spin (honors prefers-reduced-motion)
            </span>
          </div>

          <div className="pg-grid-2">
            <JsInput
              value={selectedIcon}
              onValueChange={setSelectedIcon}
              type="select"
              label="Icon Name"
              size="sm"
              items={ICON_OPTIONS}
            />
            <JsInput
              value={selectedColor}
              onValueChange={setSelectedColor}
              type="select"
              label="Color Prop"
              size="sm"
              items={COLOR_OPTIONS}
            />
          </div>

          <div className="pg-row">
            <JsInputCheckbox
              value={spinEnabled}
              onValueChange={(val) => setSpinEnabled(Boolean(val))}
              label="Enable spin animation"
              size="sm"
            />
            <span className="pg-chip">
              Preview:
              <JsIcon
                name={String(selectedIcon)}
                color={String(selectedColor)}
                spin={spinEnabled}
                label={`Preview ${selectedIcon}`}
              />
              <code>{String(selectedIcon)}</code>
            </span>
            <JsNavItem
              size="xs"
              theme="light"
              item={{ label: "Reset", button: "button" }}
              onClick={() => {
                setSelectedIcon("bell");
                setSelectedColor("#1d6f90");
                setSpinEnabled(false);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DemoJsMarkdown() {
  const [liveInput, setLiveInput] = useState<string | number>(
    "Try **bold**, _italic_, [React Docs](https://react.dev), and colored tags like gn[Ready] bl[v19] or[Beta]."
  );

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>Plain Text Mode (parse=false)</h3>
        <JsMarkdown val="This *remains* plain _text_ with [unparsed] tags." />
      </div>

      <div className="pg-card">
        <h3>Parsed Rich Text, Safe Links &amp; Tooltip Title (parse=true, showTitle=true)</h3>
        <JsMarkdown
          parse={true}
          showTitle={true}
          val="**Bold**, *also bold*, _semantic em_, [Accessible Link](https://react.dev), and bare URL https://developer.mozilla.org"
        />
      </div>

      <div className="pg-card">
        <h3>All 12 WCAG-Checked Tag Colors</h3>
        <JsMarkdown
          parse={true}
          val="[default] bl[blue] db[dark-blue] lb[light-blue] lt[light] wh[white] dk[dark] yw[yellow] or[orange] pu[purple] gn[green] rd[red]"
        />
      </div>

      <div className="pg-card">
        <h3>Selective Parse Tokens (array) &amp; XSS Sanitization</h3>
        <div className="pg-stack">
          <div>
            <strong>Array <code>[&apos;tags&apos;]</code>:</strong>{" "}
            <JsMarkdown
              parse={["tags"]}
              val="*Not bold* _not italic_ gn[Parsed Tag] bl[Info]"
            />
          </div>
          <div>
            <strong>XSS &amp; Unsafe URL Sanitization:</strong>{" "}
            <JsMarkdown
              parse={true}
              val={'<script>alert("xss")</script> [Blocked JS Link](javascript:alert(1)) & *safe bold*'}
            />
          </div>
        </div>
      </div>

      <div className="pg-card">
        <h3>Live Markdown Preview</h3>
        <div className="pg-stack">
          <JsInput
            value={liveInput}
            onValueChange={setLiveInput}
            type="textarea"
            label="Edit Inline Markdown"
            rows={2}
            size="sm"
          />
          <div
            className="pg-chip"
            style={{ borderRadius: "var(--js-radius-md)", padding: "0.6rem 0.85rem" }}
          >
            <JsMarkdown parse={true} val={String(liveInput)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DemoJsAlert() {
  const [alertDismissibleOpen, setAlertDismissibleOpen] = useState(true);

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>All 4 Semantic States (Soft Default)</h3>
        <div className="pg-stack">
          <JsAlert
            type="info"
            role="note"
            ariaLive="off"
            title="Information"
            message="A new version of **@steelmasterj/js-components-react** is available."
            parseMarkdown={true}
          />
          <JsAlert
            type="success"
            role="note"
            ariaLive="off"
            title="Changes Saved"
            message="Your workspace configuration has been updated."
          />
          <JsAlert
            type="warning"
            role="note"
            ariaLive="off"
            title="Storage Almost Full"
            message="You are using 90% of your allocated quota."
          />
          <JsAlert
            type="danger"
            role="note"
            ariaLive="off"
            title="Deployment Failed"
            message="Unable to reach the build server. Please try again."
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>Solid, Outline &amp; Compact (size=&quot;sm&quot;) Variants + Custom Props</h3>
        <div className="pg-stack">
          <JsAlert
            type="success"
            variant="solid"
            role="note"
            ariaLive="off"
            title="Solid Success Banner"
            message="High-emphasis feedback with accessible contrast."
          />
          <JsAlert
            type="info"
            variant="outline"
            size="sm"
            role="note"
            ariaLive="off"
            hideIcon={true}
            title="Compact Outline (size=sm, hideIcon=true)"
            message="Compact inline notice without a leading icon."
          />
          <JsAlert
            type="warning"
            variant="outline"
            role="note"
            ariaLive="off"
            title="Outline Warning with JsNavItem Action"
            message="Review pending permissions before continuing."
            actions={({ dismiss }) => (
              <JsNavItem
                size="xs"
                theme="orange"
                item={{ label: "Acknowledge", button: "button", onClick: dismiss }}
              />
            )}
          />
          <JsAlert
            open={alertDismissibleOpen}
            onOpenChange={setAlertDismissibleOpen}
            type="info"
            role="note"
            ariaLive="off"
            dismissible={true}
            title="Dismissible Alert (Custom SVG Icon)"
            message="Click the close button to dismiss, or restore below."
            icon={
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            }
          />
          {!alertDismissibleOpen && (
            <div>
              <JsNavItem
                size="sm"
                theme="light"
                item={{
                  label: "Restore Dismissible Alert",
                  button: "button",
                  onClick: () => setAlertDismissibleOpen(true),
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="pg-card pg-dark-card">
        <h3>Dark Theme Alerts</h3>
        <div className="pg-stack">
          <JsAlert
            type="info"
            theme="dark"
            role="note"
            ariaLive="off"
            title="Dark Info"
            message="AA-compliant contrast on dark surfaces."
          />
          <JsAlert
            type="success"
            theme="dark"
            variant="soft"
            role="note"
            ariaLive="off"
            title="Dark Success"
            message="Build artifacts verified cleanly."
          />
          <JsAlert
            type="danger"
            theme="dark"
            variant="outline"
            role="note"
            ariaLive="off"
            title="Dark Outline Danger"
            message="Session expired. Sign in again to continue."
          />
        </div>
      </div>
    </div>
  );
}

export function DemoJsToast() {
  const toast = useToast();
  const { toastPosition, setToastPosition, toastPositionOptions } =
    useToastConfig();
  const [singleSnackbarOpen, setSingleSnackbarOpen] = useState(false);
  const [darkSnackbarOpen, setDarkSnackbarOpen] = useState(false);

  const triggerDemoToast = (type: "info" | "success" | "warning" | "danger") => {
    const copy = {
      info: { title: "Info", message: "Auto-dismisses in 5s (hover or focus to pause)." },
      success: { title: "Success", message: "Profile preferences saved." },
      warning: { title: "Warning", message: "API rate limit is at 85%." },
      danger: { title: "Error", message: "Could not sync changes to remote." },
    };
    toast[type](copy[type].message, { title: copy[type].title });
  };

  const triggerPersistentToast = () => {
    toast.info("This snackbar stays open until manually dismissed.", {
      title: "Manual Dismiss",
      duration: 0,
    });
  };

  const triggerUndoToast = () => {
    const id = toast.warning("Archived 3 items.", {
      title: "Action Required",
      duration: 7000,
      actionLabel: "Undo",
      onAction: () => {
        toast.dismiss(id);
        toast.success("Archive undone!");
      },
    });
  };

  const triggerSolidToast = () => {
    toast.success("Solid variant notification with *markdown* gn[Live].", {
      title: "Published",
      variant: "solid",
      parseMarkdown: true,
    });
  };

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>
          Programmatic Queue (<code>toast.info / success / warning / danger</code>)
        </h3>
        <div className="pg-row" style={{ marginBottom: "0.75rem" }}>
          <JsNavItem
            size="sm"
            theme="blue"
            item={{ label: "Trigger Info", icon: "info-circle", button: "button" }}
            onClick={() => triggerDemoToast("info")}
          />
          <JsNavItem
            size="sm"
            theme="green"
            item={{ label: "Trigger Success", icon: "check-circle", button: "button" }}
            onClick={() => triggerDemoToast("success")}
          />
          <JsNavItem
            size="sm"
            theme="orange"
            item={{ label: "Trigger Warning", icon: "warning-triangle", button: "button" }}
            onClick={() => triggerDemoToast("warning")}
          />
          <JsNavItem
            size="sm"
            theme="purple"
            item={{ label: "Trigger Danger", icon: "danger-circle", button: "button" }}
            onClick={() => triggerDemoToast("danger")}
          />
          <JsNavItem
            size="sm"
            theme="dark"
            item={{ label: "Manual Dismiss Only", button: "button" }}
            onClick={triggerPersistentToast}
          />
          <JsNavItem
            size="sm"
            theme="light"
            item={{ label: "With Undo Action", button: "button" }}
            onClick={triggerUndoToast}
          />
          <JsNavItem
            size="sm"
            theme="lightblue"
            item={{ label: "Solid + Markdown", button: "button" }}
            onClick={triggerSolidToast}
          />
          <JsNavItem
            size="sm"
            theme="light"
            item={{ label: "Clear All", button: "button" }}
            onClick={() => toast.clear()}
          />
        </div>

        <div className="pg-row">
          <JsInput
            value={toastPosition}
            onValueChange={(v) => setToastPosition(String(v) as JsToastPosition)}
            type="select"
            label="Toast Position"
            size="sm"
            items={toastPositionOptions}
          />
        </div>
      </div>

      <div className="pg-card">
        <h3>
          Declarative <code>open</code> Snackbar (Light &amp; Dark)
        </h3>
        <div className="pg-row">
          <JsNavItem
            size="sm"
            theme="lightblue"
            item={{
              label: singleSnackbarOpen ? "Hide Light Snackbar" : "Show Declarative Snackbar",
              button: "button",
            }}
            onClick={() => setSingleSnackbarOpen((o) => !o)}
          />
          <JsNavItem
            size="sm"
            theme="dark"
            item={{
              label: darkSnackbarOpen ? "Hide Dark Snackbar" : "Show Dark Snackbar",
              button: "button",
            }}
            onClick={() => setDarkSnackbarOpen((o) => !o)}
          />
        </div>
      </div>

      <JsToast
        open={singleSnackbarOpen}
        onOpenChange={setSingleSnackbarOpen}
        type="success"
        position="bottom-center"
        autoDismiss={false}
        title="Declarative Snackbar"
        message="Controlled directly with open/onOpenChange and manual dismiss."
      />

      <JsToast
        open={darkSnackbarOpen}
        onOpenChange={setDarkSnackbarOpen}
        type="info"
        theme="dark"
        variant="outline"
        position="top-center"
        autoDismiss={false}
        title="Dark Theme Snackbar"
        message="Rendered with theme='dark' and variant='outline'."
      />
    </div>
  );
}

export function DemoJsModal() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSize, setModalSize] = useState<JsModalSize>("md");
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [dynamicModalOpen, setDynamicModalOpen] = useState(false);
  const [customHeaderModalOpen, setCustomHeaderModalOpen] = useState(false);

  const openModal = (size: JsModalSize) => {
    setModalSize(size);
    setModalOpen(true);
  };

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>Sizes (sm, md, lg, full), Locked Mode, Dynamic component &amp; Custom Header/Footer</h3>
        <div className="pg-row">
          <JsNavItem
            size="sm"
            theme="light"
            item={{ label: "Open Small Modal", button: "button" }}
            onClick={() => openModal("sm")}
          />
          <JsNavItem
            size="sm"
            theme="blue"
            item={{ label: "Open Medium Modal (Header + Footer)", button: "button" }}
            onClick={() => openModal("md")}
          />
          <JsNavItem
            size="sm"
            theme="light"
            item={{ label: "Open Large Modal", button: "button" }}
            onClick={() => openModal("lg")}
          />
          <JsNavItem
            size="sm"
            theme="light"
            item={{ label: "Open Fullscreen Modal", button: "button" }}
            onClick={() => openModal("full")}
          />
          <JsNavItem
            size="sm"
            theme="orange"
            item={{ label: "Open Locked Modal (No Backdrop/ESC)", button: "button" }}
            onClick={() => setLockedModalOpen(true)}
          />
          <JsNavItem
            size="sm"
            theme="lightblue"
            item={{ label: "Open Dynamic component Modal", button: "button" }}
            onClick={() => setDynamicModalOpen(true)}
          />
          <JsNavItem
            size="sm"
            theme="purple"
            item={{ label: "Open Custom header Modal", button: "button" }}
            onClick={() => setCustomHeaderModalOpen(true)}
          />
        </div>
      </div>

      <JsModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        size={modalSize}
        title={`Modal Example (${modalSize.toUpperCase()})`}
        footer={({ close }) => (
          <>
            <JsNavItem size="sm" theme="light" item={{ label: "Cancel", button: "button" }} onClick={close} />
            <JsNavItem size="sm" theme="blue" item={{ label: "Confirm", button: "button" }} onClick={close} />
          </>
        )}
      >
        <p>
          Try pressing <strong>Tab</strong> and <strong>Shift+Tab</strong> to verify focus
          stays trapped inside the modal, or press <strong>Escape</strong> (or click the
          backdrop) to close and restore focus to the trigger button.
        </p>
        <label className="pg-field">
          Sample focusable input
          <input type="text" placeholder="Type something..." />
        </label>
      </JsModal>

      <JsModal
        open={lockedModalOpen}
        onOpenChange={setLockedModalOpen}
        title="Action Required"
        size="sm"
        closeOnBackdrop={false}
        closeOnEsc={false}
        hideClose={true}
        footer={({ close }) => (
          <JsNavItem size="sm" theme="blue" item={{ label: "Acknowledge", button: "button" }} onClick={close} />
        )}
      >
        <p>
          Backdrop clicks and Escape are disabled here. You must explicitly choose an action
          below.
        </p>
      </JsModal>

      <JsModal
        open={dynamicModalOpen}
        onOpenChange={setDynamicModalOpen}
        title="Dynamic component Rendering"
        component={JsMarkdown as unknown as React.ComponentType<Record<string, unknown>>}
        componentProps={{
          val: "Rendered dynamically via **component** + **componentProps** gn[Works!]",
          parse: true,
        }}
        footer={({ close }) => (
          <JsNavItem size="sm" theme="light" item={{ label: "Done", button: "button" }} onClick={close} />
        )}
      />

      <JsModal
        open={customHeaderModalOpen}
        onOpenChange={setCustomHeaderModalOpen}
        size="md"
        ariaLabel="Custom header modal"
        header={({ titleId }) => (
          <div className="pg-row">
            <JsIcon name="check-circle" color="#1e7e34" />
            <h2 id={titleId} style={{ margin: 0, fontSize: "1.1rem" }}>
              Custom Header Prop
            </h2>
          </div>
        )}
        footer={({ close }) => (
          <JsNavItem size="sm" theme="blue" item={{ label: "Close", button: "button" }} onClick={close} />
        )}
      >
        <p>
          Use the <code>header</code> render prop (receiving <code>titleId</code>) to compose
          custom badges, icons, or subheadings.
        </p>
      </JsModal>
    </div>
  );
}

const TAB_ITEMS_1 = [
  { id: "overview", label: "Overview", icon: "search" },
  { id: "notifications", label: "Notifications", icon: "bell", badge: 4 },
  { id: "disabled", label: "Disabled", disabled: true },
  { id: "settings", label: "Settings", icon: "check" },
];

const TAB_ITEMS_2 = [
  { label: "*Featured* gn[New]" },
  { label: "Analytics bl[Pro]" },
  { label: "Exports" },
];

const TAB_ITEMS_3 = [
  { label: "General", content: "Core configuration options." },
  { label: "Security", content: "Password & 2FA controls." },
  { label: "Billing", content: "Invoices and subscription details." },
  { label: "Integrations", content: "Webhooks and API keys." },
  { label: "Audit Log", content: "Recent account activity." },
];

export function DemoJsTabs() {
  const [activeTab1, setActiveTab1] = useState<string | number>("overview");
  const [activeTab2, setActiveTab2] = useState<string | number>(0);

  return (
    <div className="pg-stack">
      <div className="pg-card">
        <h3>
          Light Theme, Stretch (default), Icons, Badges &amp; Disabled Tab (value={String(activeTab1)})
        </h3>
        <JsTabs
          value={activeTab1}
          onValueChange={setActiveTab1}
          items={TAB_ITEMS_1}
          ariaLabel="Account sections"
          panels={{
            "tab-overview": (
              <p>
                Use <strong>ArrowLeft</strong>, <strong>ArrowRight</strong>,{" "}
                <strong>Home</strong>, and <strong>End</strong> while focused on a tab to move
                cleanly across enabled tabs (skipping Disabled).
              </p>
            ),
            "tab-notifications": (
              <p>
                You have 4 unread notifications rendered inside named panel{" "}
                <code>tab-notifications</code>.
              </p>
            ),
            "tab-settings": (
              <p>
                Settings panel content (accessible <code>role=&quot;tabpanel&quot;</code>).
              </p>
            ),
          }}
        />
      </div>

      <div className="pg-card">
        <h3>
          Dark Theme, Small Size, Start-Aligned + Markdown Labels &amp; Custom SVG Icon
        </h3>
        <JsTabs
          value={activeTab2}
          onValueChange={setActiveTab2}
          items={TAB_ITEMS_2}
          theme="dark"
          size="sm"
          align="start"
          parseMarkdown={true}
          ariaLabel="Dark theme tabs"
          renderTabIcon={({ index }) =>
            index === 0 ? (
              <JsIcon>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </JsIcon>
            ) : null
          }
          panels={{
            tab0: (
              <p>
                Rendered via index-based panel <code>tab0</code> with a custom SVG icon.
              </p>
            ),
            tab1: (
              <p>
                Rendered via index-based panel <code>tab1</code>.
              </p>
            ),
            tab2: (
              <p>
                Rendered via index-based panel <code>tab2</code>.
              </p>
            ),
          }}
        />
      </div>

      <div className="pg-card">
        <h3>
          Large Size, Center-Aligned + Fallback <code>renderPanel</code> (5 Tabs &mdash; Responsive Scroll on Mobile)
        </h3>
        <JsTabs
          items={TAB_ITEMS_3}
          size="lg"
          align="center"
          ariaLabel="Large scrollable tabs"
          renderPanel={({ item, index }) => (
            <p>
              Dynamic panel #{index + 1}: <strong>{item.label}</strong> &mdash;{" "}
              {item.content}
            </p>
          )}
        />
      </div>
    </div>
  );
}
