import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent as ReactFormEvent,
  type FormHTMLAttributes,
} from "react";
import { JsAlert } from "./Alert";
import { renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { JsNavItem } from "./NavItem";
import { JsPanelNav } from "./PanelNav";
import { JsInput } from "./Input";
import { JsInputCheckbox, type JsCheckboxValue } from "./InputCheckbox";
import { JsInputRadio, type JsRadioValue } from "./InputRadio";
import { useControllableState } from "../hooks/useControllableState";
import type {
  JsCheckboxOption,
  JsControlSize,
  JsFormField,
  JsFormFieldChangeDetail,
  JsFormSchema,
  JsFormStatus,
  JsFormSubmitEntry,
  JsHeadingLevel,
  JsInputOption,
  JsParseMarkdown,
  JsRadioOption,
  JsTheme,
} from "../types";
import "./Form.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormValidationError {
  fieldId: string;
  name: string;
  label: string;
  error: string;
}

interface FieldDefaultSnapshot {
  value: unknown;
  hide: boolean | undefined;
}

const EMPTY_SCHEMA: JsFormSchema = { steps: [], items: [] };

export interface JsFormProps
  extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "onReset"> {
  schema?: JsFormSchema;
  defaultSchema?: JsFormSchema;
  onSchemaChange?: (schema: JsFormSchema) => void;
  onSubmit?: (payload: JsFormSubmitEntry[]) => void;
  onReset?: () => void;
  onStepChange?: (stepIndex: number) => void;
  onFieldChange?: (detail: JsFormFieldChangeDetail) => void;
  onDismissStatus?: () => void;
  headingLevel?: JsHeadingLevel;
  buttonsSticky?: boolean;
  size?: JsControlSize;
  submitButtonLabel?: string;
  nextButtonLabel?: string;
  backButtonLabel?: string;
  resetButtonLabel?: string;
  resetButton?: boolean;
  resetOnSubmit?: boolean;
  novalidate?: boolean;
  theme?: JsTheme;
  parseMarkdown?: JsParseMarkdown;
  status?: JsFormStatus | null;
  submitting?: boolean;
  className?: string;
}

function captureFieldDefaults(items: JsFormField[]): FieldDefaultSnapshot[] {
  return items.map((item) => {
    if (item.header || item.type === "alert") {
      return { value: undefined, hide: item.hide };
    }
    return {
      value: Array.isArray(item.value) ? [...item.value] : item.value,
      hide: item.hide,
    };
  });
}

function resolveResetValue(
  item: JsFormField,
  def: unknown
): unknown {
  if (def !== undefined) {
    return Array.isArray(def) ? [...def] : def;
  }
  if (item.type === "checkbox") {
    return Array.isArray(item.items) && item.items.length > 0 ? [] : false;
  }
  return "";
}

function applyActionsToItems(
  items: JsFormField[],
  sourceItem: JsFormField
): JsFormField[] {
  if (!Array.isArray(sourceItem.actions) || sourceItem.actions.length === 0) {
    return items;
  }
  const updates = new Map<string, boolean>();
  for (const act of sourceItem.actions) {
    if (act.action === "show") {
      updates.set(act.name, act.value !== sourceItem.value);
    } else if (act.action === "hide") {
      updates.set(act.name, act.value === sourceItem.value);
    }
  }
  if (updates.size === 0) return items;
  return items.map((it) =>
    it.name && updates.has(it.name) ? { ...it, hide: updates.get(it.name) } : it
  );
}

export const JsForm = forwardRef<HTMLFormElement, JsFormProps>(function JsForm(
  {
    schema: schemaProp,
    defaultSchema = EMPTY_SCHEMA,
    onSchemaChange,
    onSubmit,
    onReset,
    onStepChange,
    onFieldChange,
    onDismissStatus,
    headingLevel = 3,
    buttonsSticky = false,
    size = "md",
    submitButtonLabel = "Submit",
    nextButtonLabel = "Next",
    backButtonLabel = "Back",
    resetButtonLabel = "Reset",
    resetButton = true,
    resetOnSubmit = false,
    novalidate = false,
    noValidate = false,
    theme = "light",
    parseMarkdown = "",
    status = null,
    submitting = false,
    className = "",
    ...rest
  },
  ref
) {
  const skipValidation = Boolean(novalidate || noValidate);
  const [currentSchema, setCurrentSchema] = useControllableState<JsFormSchema>({
    value: schemaProp,
    defaultValue: defaultSchema,
    onChange: onSchemaChange,
  });

  const reactId = useId();
  const formUid = `js-form-${reactId}`;
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  const items = useMemo(
    () => (Array.isArray(currentSchema?.items) ? currentSchema.items : []),
    [currentSchema]
  );

  const [initialDefaults, setInitialDefaults] = useState<FieldDefaultSnapshot[]>(
    () => captureFieldDefaults(items)
  );

  useEffect(() => {
    if (initialDefaults.length === 0 && items.length > 0) {
      setInitialDefaults(captureFieldDefaults(items));
    }
  }, [initialDefaults.length, items]);

  const [errors, setErrors] = useState<FormValidationError[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [internalSubmitting, setInternalSubmitting] = useState(false);

  const isSubmitting = Boolean(submitting || internalSubmitting);

  const normalizedSteps = useMemo(() => {
    if (
      Array.isArray(currentSchema?.steps) &&
      currentSchema.steps.length > 0
    ) {
      return currentSchema.steps;
    }
    return [{ label: "" }];
  }, [currentSchema]);

  const totalSteps = normalizedSteps.length;
  const safeStep = Math.min(currentStep, Math.max(0, totalSteps - 1));

  useEffect(() => {
    if (currentStep > totalSteps - 1) {
      setCurrentStep(Math.max(0, totalSteps - 1));
    }
  }, [currentStep, totalSteps]);

  const stepBuckets = useMemo(() => {
    const buckets: number[][] = [];
    let prevEnd = 0;
    for (const step of normalizedSteps) {
      const start = prevEnd;
      const end = step.end ? step.end - 1 : items.length - 1;
      const indices: number[] = [];
      for (let i = start; i <= end && i < items.length; i += 1) {
        indices.push(i);
      }
      buckets.push(indices);
      prevEnd = step.end || items.length;
    }
    return buckets;
  }, [normalizedSteps, items.length]);

  const activeStepMeta = normalizedSteps[safeStep] || null;
  const activeStepItemIndices = stepBuckets[safeStep] || [];

  const fieldDomId = useCallback(
    (idx: number) => {
      const item = items[idx];
      if (item && item.id) return item.id;
      return `${formUid}-f-${idx}`;
    },
    [items, formUid]
  );

  const focusField = (domId: string) => {
    if (typeof document === "undefined") return;
    const el = document.getElementById(domId);
    if (!el) return;
    if (
      ["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(el.tagName) &&
      !el.hasAttribute("disabled")
    ) {
      el.focus();
    } else {
      const input = el.querySelector<HTMLElement>(
        "input:not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled)"
      );
      input?.focus();
    }
  };

  const updateFieldValue = (idx: number, val: unknown) => {
    const target = items[idx];
    if (!target) return;
    const updatedItem: JsFormField = {
      ...target,
      value: val,
      invalid: false,
      error: "",
    };
    let nextItems = items.map((it, i) => (i === idx ? updatedItem : it));
    nextItems = applyActionsToItems(nextItems, updatedItem);
    const nextSchema: JsFormSchema = { ...currentSchema, items: nextItems };
    setCurrentSchema(nextSchema);
    onFieldChange?.({
      index: idx,
      name: updatedItem.name,
      value: val,
      item: updatedItem,
    });
  };

  const dismissInlineAlert = (idx: number) => {
    const nextItems = items.map((it, i) =>
      i === idx ? { ...it, hide: true } : it
    );
    setCurrentSchema({ ...currentSchema, items: nextItems });
  };

  const validateStep = (stepIndex: number): boolean => {
    const indices = stepBuckets[stepIndex] || [];
    const nextErrors: FormValidationError[] = [];
    const nextItems = items.map((it) => ({ ...it }));

    const recordError = (idx: number, item: JsFormField, message: string) => {
      item.invalid = true;
      item.error = message;
      nextErrors.push({
        fieldId: fieldDomId(idx),
        name: item.name || `Field ${idx + 1}`,
        label: item.label || item.name || `Field ${idx + 1}`,
        error: message,
      });
    };

    for (const idx of indices) {
      const item = nextItems[idx];
      if (
        !item ||
        item.header ||
        item.type === "alert" ||
        item.hide ||
        item.disabled
      ) {
        continue;
      }

      item.invalid = false;
      item.error = "";

      const raw = item.value;
      const val = typeof raw === "string" ? raw.trim() : raw;
      const isEmpty =
        val === undefined ||
        val === null ||
        val === "" ||
        (Array.isArray(val) && val.length === 0) ||
        (item.type === "checkbox" &&
          !Array.isArray(val) &&
          val === false &&
          !item.optional);

      if (isEmpty) {
        if (!item.optional) {
          recordError(idx, item, "Required");
        }
        continue;
      }

      if (
        item.type === "email" &&
        typeof val === "string" &&
        !EMAIL_RE.test(val)
      ) {
        recordError(idx, item, "Enter a valid email address");
        continue;
      }

      if (Array.isArray(item.validation)) {
        for (const rule of item.validation) {
          if (
            rule.min !== undefined &&
            typeof val === "string" &&
            val.length < rule.min
          ) {
            recordError(
              idx,
              item,
              rule.message || `At least ${rule.min} characters required`
            );
            break;
          }
          if (
            rule.max !== undefined &&
            typeof val === "string" &&
            val.length > rule.max
          ) {
            recordError(
              idx,
              item,
              rule.message || `At most ${rule.max} characters allowed`
            );
            break;
          }
          const pat = rule.pat ?? rule.pattern;
          if (pat !== undefined && typeof val === "string") {
            let regex: RegExp | null = null;
            try {
              regex = pat instanceof RegExp ? pat : new RegExp(pat);
            } catch {
              regex = null;
            }
            if (regex && !regex.test(val)) {
              recordError(idx, item, rule.message || "Invalid format");
              break;
            }
          }
        }
      }

      if (!item.invalid && typeof item.validator === "function") {
        const msg = item.validator(val, item);
        if (typeof msg === "string" && msg.length > 0) {
          recordError(idx, item, msg);
        }
      }
    }

    setCurrentSchema({ ...currentSchema, items: nextItems });
    setErrors(nextErrors);

    if (nextErrors.length > 0) {
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
    }

    return nextErrors.length === 0;
  };

  const handleNext = () => {
    if (!skipValidation && !validateStep(safeStep)) return;
    if (safeStep < totalSteps - 1) {
      const nextStep = safeStep + 1;
      setCurrentStep(nextStep);
      setErrors([]);
      onStepChange?.(nextStep);
    }
  };

  const handleBack = () => {
    if (safeStep > 0) {
      const prevStep = safeStep - 1;
      setCurrentStep(prevStep);
      setErrors([]);
      onStepChange?.(prevStep);
    }
  };

  const handleReset = () => {
    const nextItems = items.map((item, idx) => {
      const snap = initialDefaults[idx];
      if (item.header || item.type === "alert") {
        return snap !== undefined ? { ...item, hide: snap.hide } : item;
      }
      return {
        ...item,
        invalid: false,
        error: "",
        hide: snap !== undefined ? snap.hide : item.hide,
        value: resolveResetValue(item, snap?.value),
      };
    });
    const prevStep = safeStep;
    setErrors([]);
    setCurrentStep(0);
    setInternalSubmitting(false);
    setCurrentSchema({ ...currentSchema, items: nextItems });
    if (prevStep !== 0) {
      onStepChange?.(0);
    }
    onReset?.();
  };

  const handleSubmit = (event: ReactFormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (safeStep < totalSteps - 1) {
      handleNext();
      return;
    }
    if (!skipValidation && !validateStep(safeStep)) return;

    setInternalSubmitting(true);
    const payload: JsFormSubmitEntry[] = items
      .filter((item) => !item.header && item.type !== "alert")
      .map((item) => ({
        name: item.name,
        value: item.value,
      }));
    onSubmit?.(payload);
    if (resetOnSubmit) {
      handleReset();
    } else {
      setInternalSubmitting(false);
    }
  };

  const clampedStepLevel = Math.min(6, Math.max(1, headingLevel));
  const StepHeadingTag = `h${clampedStepLevel}` as
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6";
  const SectionHeadingTag = `h${Math.min(6, clampedStepLevel + 1)}` as
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6";

  return (
    <form
      {...rest}
      ref={ref}
      className={["js-form", `js-form--${theme}`, className]
        .filter(Boolean)
        .join(" ")}
      noValidate={true}
      aria-busy={isSubmitting ? "true" : undefined}
      onSubmit={handleSubmit}
    >
      {status && (
        <JsAlert
          className="js-form__status"
          type={status.type || "info"}
          variant={status.variant || "soft"}
          theme={theme}
          title={status.title || ""}
          message={status.message || ""}
          icon={status.icon ?? ""}
          dismissible={Boolean(status.dismissible)}
          parseMarkdown={parseMarkdown}
          onDismiss={() => onDismissStatus?.()}
        />
      )}

      {errors.length > 0 && (
        <JsAlert
          ref={errorSummaryRef}
          className="js-form__errors"
          type="danger"
          theme={theme}
          title={`Please fix the following ${
            errors.length === 1 ? "issue" : "issues"
          }:`}
          tabIndex={-1}
        >
          <ul className="js-form__errors-list">
            {errors.map((err, idx) => (
              <li key={err.fieldId || idx}>
                <a
                  href={`#${err.fieldId}`}
                  className="js-form__error-link"
                  onClick={(e) => {
                    e.preventDefault();
                    focusField(err.fieldId);
                  }}
                >
                  {err.label || err.name}: {err.error}
                </a>
              </li>
            ))}
          </ul>
        </JsAlert>
      )}

      {activeStepMeta && (activeStepMeta.label || totalSteps > 1) && (
        <header className="js-form__header">
          <div className="js-form__step-bar">
            {activeStepMeta.label && (
              <StepHeadingTag className="js-form__step-title">
                {activeStepMeta.label}
              </StepHeadingTag>
            )}
            {totalSteps > 1 && (
              <ol className="js-form__steps" aria-label="Form steps">
                {normalizedSteps.map((stepMeta, sIdx) => (
                  <li
                    key={sIdx}
                    className={[
                      "js-form__step-dot",
                      sIdx === safeStep ? "js-form__step-dot--active" : "",
                      sIdx < safeStep ? "js-form__step-dot--done" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-current={sIdx === safeStep ? "step" : undefined}
                    title={stepMeta.label || `Step ${sIdx + 1}`}
                  >
                    <span className="js-sr-only">
                      Step {sIdx + 1}
                      {stepMeta.label ? `: ${stepMeta.label}` : ""}
                      {sIdx === safeStep
                        ? " (current)"
                        : sIdx < safeStep
                          ? " (completed)"
                          : ""}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {activeStepMeta.subLabel && (
            <div className="js-form__step-details">
              {renderIconProp(activeStepMeta.icon, {
                className: "js-form__step-icon",
              })}
              <p className="js-form__step-sub">{activeStepMeta.subLabel}</p>
            </div>
          )}
        </header>
      )}

      {activeStepItemIndices.length > 0 && (
        <fieldset className="js-form__fieldset">
          <legend className="js-sr-only">
            {(activeStepMeta && activeStepMeta.label) || "Form fields"}
          </legend>

          <div className="js-form__grid">
            {activeStepItemIndices.map((idx) => {
              const item = items[idx];
              if (!item || item.hide) return null;
              const domId = fieldDomId(idx);
              const CustomFieldComp = item.component;
              const fieldStyle: CSSProperties & { "--js-form-span"?: string } = {
                "--js-form-span": item.span || "1 / -1",
              };

              return (
                <div
                  key={item.name || idx}
                  className="js-form__field"
                  style={fieldStyle}
                >
                  {item.header ? (
                    <SectionHeadingTag className="js-form__section-header">
                      <JsMarkdown
                        val={item.label || ""}
                        parse={Boolean(item.parseMarkdown || parseMarkdown)}
                      />
                    </SectionHeadingTag>
                  ) : item.type === "alert" ? (
                    <JsAlert
                      type={item.alertType || item.status || "info"}
                      variant={item.variant || "soft"}
                      theme={item.theme || theme}
                      size={item.size === "sm" ? "sm" : "md"}
                      title={item.title || ""}
                      message={item.message || item.label || ""}
                      icon={item.icon ?? ""}
                      hideIcon={Boolean(item.hideIcon)}
                      dismissible={Boolean(item.dismissible)}
                      parseMarkdown={item.parseMarkdown || parseMarkdown}
                      onDismiss={() => dismissInlineAlert(idx)}
                    />
                  ) : item.type === "custom" && CustomFieldComp ? (
                    <CustomFieldComp
                      id={domId}
                      uid={idx}
                      value={item.value}
                      onValueChange={(val: unknown) =>
                        updateFieldValue(idx, val)
                      }
                      {...(item.props || {})}
                    />
                  ) : item.type === "checkbox" ? (
                    <JsInputCheckbox
                      id={domId}
                      uid={idx}
                      name={item.name}
                      size={item.size || size}
                      theme={item.theme || theme}
                      value={
                        (item.value as JsCheckboxValue) ??
                        (item.items?.length ? [] : false)
                      }
                      label={item.label || ""}
                      items={(item.items as JsCheckboxOption[]) || []}
                      layout={item.layout || "cols-auto"}
                      hint={item.hint || item.tip || ""}
                      invalid={Boolean(item.invalid)}
                      error={item.error || ""}
                      disabled={Boolean(item.disabled)}
                      parseMarkdown={item.parseMarkdown || parseMarkdown}
                      onValueChange={(val) => updateFieldValue(idx, val)}
                    />
                  ) : item.type === "radio" ? (
                    <JsInputRadio
                      id={domId}
                      uid={idx}
                      name={item.name}
                      size={item.size || size}
                      theme={item.theme || theme}
                      value={(item.value as JsRadioValue) ?? ""}
                      label={item.label || ""}
                      items={(item.items as JsRadioOption[]) || []}
                      dots={Boolean(item.dots)}
                      hint={item.hint || item.tip || ""}
                      invalid={Boolean(item.invalid)}
                      error={item.error || ""}
                      disabled={Boolean(item.disabled)}
                      parseMarkdown={item.parseMarkdown || parseMarkdown}
                      onValueChange={(val) => updateFieldValue(idx, val)}
                    />
                  ) : (
                    <JsInput
                      id={domId}
                      uid={idx}
                      name={item.name}
                      size={item.size || size}
                      theme={item.theme || theme}
                      type={item.type || "text"}
                      value={
                        item.value != null
                          ? (item.value as string | number)
                          : ""
                      }
                      label={item.label || ""}
                      labelTop={
                        item.labelTop !== undefined ? item.labelTop : true
                      }
                      labelPlaceholder={Boolean(item.labelPlaceholder)}
                      placeholder={item.placeholder || ""}
                      items={(item.items as JsInputOption[]) || []}
                      icon={item.icon ?? ""}
                      step={item.step || "1"}
                      rows={item.rows || 3}
                      hint={item.hint || item.tip || ""}
                      invalid={Boolean(item.invalid)}
                      error={item.error || ""}
                      disabled={Boolean(item.disabled)}
                      parseMarkdown={item.parseMarkdown || parseMarkdown}
                      onValueChange={(val) => updateFieldValue(idx, val)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      )}

      <div
        className={[
          "js-form__actions",
          buttonsSticky ? "js-form__actions--sticky" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {currentSchema?.buttons && (
          <JsPanelNav
            className="js-form__custom-actions"
            ariaLabel="Custom form actions"
            layout={currentSchema.buttons.layout || "row"}
            items={currentSchema.buttons.items}
            size={currentSchema.buttons.size}
            theme={currentSchema.buttons.theme}
          />
        )}

        <div className="js-form__nav-actions">
          {resetButton && (
            <JsNavItem
              theme="light"
              size="sm"
              disabled={isSubmitting}
              item={{
                label: resetButtonLabel,
                button: "button",
                onClick: handleReset,
              }}
            />
          )}
          <span className="js-form__spacer" aria-hidden="true" />
          {safeStep > 0 && (
            <JsNavItem
              theme="light"
              size="sm"
              disabled={isSubmitting}
              item={{
                label: backButtonLabel,
                button: "button",
                onClick: handleBack,
              }}
            />
          )}
          {safeStep < totalSteps - 1 ? (
            <JsNavItem
              theme="blue"
              size="sm"
              disabled={isSubmitting}
              item={{
                label: nextButtonLabel,
                button: "button",
                onClick: handleNext,
              }}
            />
          ) : (
            <JsNavItem
              theme="blue"
              size="sm"
              disabled={isSubmitting}
              item={{
                label: submitButtonLabel,
                button: "submit",
                wait: isSubmitting,
              }}
            />
          )}
        </div>
      </div>
    </form>
  );
});
