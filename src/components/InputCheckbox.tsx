import {
  forwardRef,
  useId,
  type ChangeEvent as ReactChangeEvent,
  type FocusEvent as ReactFocusEvent,
  type InputHTMLAttributes,
} from "react";
import { renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { JsNavItemNotify } from "./NavItem/NavItemNotify";
import { useControllableState } from "../hooks/useControllableState";
import type {
  JsCheckboxLayout,
  JsCheckboxOption,
  JsControlSize,
  JsIconProp,
  JsNotifyColor,
  JsParseMarkdown,
  JsTheme,
} from "../types";
import "./InputCheckbox.css";

export type JsCheckboxValue = boolean | Array<string | number>;

type NativeCheckboxPassthrough = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "value" | "defaultValue" | "onChange" | "onBlur" | "type"
>;

export interface JsInputCheckboxProps extends NativeCheckboxPassthrough {
  uid?: number | string;
  value?: JsCheckboxValue;
  defaultValue?: JsCheckboxValue;
  onValueChange?: (value: JsCheckboxValue) => void;
  onChange?: (event: ReactChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: ReactFocusEvent<HTMLInputElement>) => void;
  name?: string;
  items?: JsCheckboxOption[];
  id?: string;
  label?: string;
  icon?: JsIconProp;
  iconColor?: string;
  hint?: string;
  tip?: string;
  invalid?: boolean;
  error?: string;
  errorIcon?: JsIconProp;
  size?: JsControlSize;
  notifyCount?: number;
  notifyTip?: string;
  notifyLabel?: string;
  notifyIcon?: JsIconProp;
  notifyUnits?: string;
  notifyColor?: JsNotifyColor;
  disabled?: boolean;
  labelWrap?: boolean;
  layout?: JsCheckboxLayout;
  theme?: JsTheme;
  parseMarkdown?: JsParseMarkdown;
  className?: string;
  "data-testid"?: string;
}

export const JsInputCheckbox = forwardRef<
  HTMLInputElement,
  JsInputCheckboxProps
>(function JsInputCheckbox(
  {
    value: valueProp,
    defaultValue,
    onValueChange,
    onChange,
    onBlur,
    name,
    items = [],
    id,
    label = "",
    icon = "",
    iconColor = "",
    hint = "",
    tip = "",
    invalid = false,
    error = "",
    errorIcon = "alert",
    size = "md",
    notifyCount = 0,
    notifyTip = "",
    notifyLabel = "",
    notifyIcon = "",
    notifyUnits = "item",
    notifyColor = "orange",
    disabled = false,
    labelWrap = false,
    layout = "cols-auto",
    theme = "light",
    parseMarkdown = "",
    className = "",
    style,
    uid: _uid,
    required,
    "aria-label": userAriaLabel,
    "aria-labelledby": userAriaLabelledBy,
    "aria-describedby": userDescribedBy,
    "aria-invalid": userAriaInvalid,
    "data-testid": userTestId,
    ...restInputAttrs
  },
  ref
) {
  const isGroup = Array.isArray(items) && items.length > 0;

  const [currentValue, setCurrentValue] = useControllableState<JsCheckboxValue>(
    {
      value: valueProp,
      defaultValue: defaultValue !== undefined ? defaultValue : isGroup ? [] : false,
      onChange: onValueChange,
    }
  );

  const reactId = useId();
  const baseId = `js-cb-${reactId}`;
  const fieldId = id || baseId;
  const errorId = `${baseId}-err`;
  const hintId = `${baseId}-hint`;

  const selectedArray = Array.isArray(currentValue) ? currentValue : [];
  const isInvalid = Boolean(invalid || error);
  const internalDescribedBy = error ? errorId : hint || tip ? hintId : "";
  const mergedDescribedBy =
    [internalDescribedBy, userDescribedBy].filter(Boolean).join(" ") ||
    undefined;
  const resolvedAriaInvalid =
    userAriaInvalid ?? (isInvalid ? "true" : undefined);

  const shouldParseLabel =
    typeof parseMarkdown === "boolean"
      ? parseMarkdown
      : String(parseMarkdown || "") === "*" ||
        String(parseMarkdown || "").includes("label");

  const hasNotify = Boolean(notifyCount > 0 || notifyLabel || notifyIcon);
  const notifyItem = {
    notifyCount,
    notifyTip,
    notifyLabel,
    notifyIcon,
    notifyUnits,
    notifyColor,
  };

  if (isGroup) {
    const displayLabel = `${label}${
      selectedArray.length > 1 ? ` (${selectedArray.length})` : ""
    }`;

    const handleGroupToggle = (
      val: string | number,
      event: ReactChangeEvent<HTMLInputElement>
    ) => {
      const next = [...selectedArray];
      const idx = next.indexOf(val);
      if (event.target.checked && idx === -1) {
        next.push(val);
      } else if (!event.target.checked && idx !== -1) {
        next.splice(idx, 1);
      }
      setCurrentValue(next);
      onChange?.(event);
    };

    return (
      <fieldset
        id={fieldId}
        disabled={disabled}
        aria-label={userAriaLabel}
        aria-labelledby={userAriaLabelledBy}
        aria-describedby={mergedDescribedBy}
        data-testid={userTestId}
        className={[
          "js-input-checkbox",
          `js-input-checkbox--${size}`,
          `js-input-checkbox--${theme}`,
          disabled ? "js-input-checkbox--disabled" : "",
          isInvalid ? "js-input-checkbox--invalid" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        style={style}
      >
        {label && (
          <legend
            className={[
              "js-input-checkbox__legend",
              labelWrap ? "js-input-checkbox__legend--wrap" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <JsMarkdown parse={shouldParseLabel} val={displayLabel} />
          </legend>
        )}

        <div className="js-input-checkbox__box">
          {icon && (
            <span
              className="js-input-checkbox__icon"
              style={iconColor ? { color: iconColor } : undefined}
            >
              {renderIconProp(icon)}
            </span>
          )}

          <div
            className={`js-input-checkbox__layout js-input-checkbox__layout--${layout}`}
          >
            {items.map((cb, i) => {
              const optDisabled = Boolean(disabled || cb.disabled);
              return (
                <label
                  key={cb.value != null ? String(cb.value) : String(i)}
                  className={[
                    "js-input-checkbox__option",
                    optDisabled ? "js-input-checkbox__option--disabled" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <input
                    {...restInputAttrs}
                    ref={i === 0 ? ref : undefined}
                    type="checkbox"
                    name={name}
                    className="js-input-checkbox__native"
                    value={String(cb.value)}
                    checked={selectedArray.includes(cb.value)}
                    disabled={optDisabled}
                    aria-invalid={resolvedAriaInvalid}
                    onChange={(e) => handleGroupToggle(cb.value, e)}
                    onBlur={onBlur}
                  />
                  <span className="js-input-checkbox__text">{cb.label}</span>
                </label>
              );
            })}
          </div>

          {hasNotify && (
            <JsNavItemNotify item={notifyItem} notifyColor={notifyColor} />
          )}
        </div>

        {error ? (
          <p id={errorId} className="js-input-checkbox__error" role="alert">
            {renderIconProp(errorIcon)}
            <span>{error}</span>
          </p>
        ) : hint || tip ? (
          <p id={hintId} className="js-input-checkbox__hint">
            {hint || tip}
          </p>
        ) : null}
      </fieldset>
    );
  }

  return (
    <div
      className={[
        "js-input-checkbox",
        "js-input-checkbox--single",
        `js-input-checkbox--${size}`,
        `js-input-checkbox--${theme}`,
        disabled ? "js-input-checkbox--disabled" : "",
        isInvalid ? "js-input-checkbox--invalid" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      <label
        htmlFor={fieldId}
        className={[
          "js-input-checkbox__option",
          disabled ? "js-input-checkbox__option--disabled" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <input
          {...restInputAttrs}
          ref={ref}
          id={fieldId}
          type="checkbox"
          name={name}
          className="js-input-checkbox__native"
          checked={Boolean(currentValue)}
          disabled={disabled}
          required={required}
          aria-label={userAriaLabel}
          aria-labelledby={userAriaLabelledBy}
          aria-invalid={resolvedAriaInvalid}
          aria-describedby={mergedDescribedBy}
          data-testid={userTestId}
          onChange={(e) => {
            setCurrentValue(Boolean(e.target.checked));
            onChange?.(e);
          }}
          onBlur={onBlur}
        />
        <span className="js-input-checkbox__text">
          <JsMarkdown parse={shouldParseLabel} val={label} />
        </span>
      </label>

      {error ? (
        <p id={errorId} className="js-input-checkbox__error" role="alert">
          {renderIconProp(errorIcon)}
          <span>{error}</span>
        </p>
      ) : hint || tip ? (
        <p id={hintId} className="js-input-checkbox__hint">
          {hint || tip}
        </p>
      ) : null}
    </div>
  );
});
