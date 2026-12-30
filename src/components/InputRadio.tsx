import {
  forwardRef,
  useId,
  type ChangeEvent as ReactChangeEvent,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
} from "react";
import { renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { useControllableState } from "../hooks/useControllableState";
import type {
  JsControlSize,
  JsIconProp,
  JsParseMarkdown,
  JsRadioOption,
  JsTheme,
} from "../types";
import "./InputRadio.css";

export type JsRadioValue = string | number | boolean;

export interface JsInputRadioProps {
  uid?: number | string;
  value?: JsRadioValue;
  defaultValue?: JsRadioValue;
  onValueChange?: (value: JsRadioValue) => void;
  onChange?: (event: ReactChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: ReactFocusEvent<HTMLInputElement>) => void;
  name?: string;
  dots?: boolean;
  items?: JsRadioOption[];
  id?: string;
  label?: string;
  hint?: string;
  tip?: string;
  invalid?: boolean;
  error?: string;
  errorIcon?: JsIconProp;
  size?: JsControlSize;
  disabled?: boolean;
  labelWrap?: boolean;
  theme?: JsTheme;
  parseMarkdown?: JsParseMarkdown;
  className?: string;
}

export const JsInputRadio = forwardRef<HTMLInputElement, JsInputRadioProps>(
  function JsInputRadio(
    {
      value: valueProp,
      defaultValue = "",
      onValueChange,
      onChange,
      onBlur,
      name = "",
      dots = false,
      items = [],
      id,
      label = "",
      hint = "",
      tip = "",
      invalid = false,
      error = "",
      errorIcon = "alert",
      size = "md",
      disabled = false,
      labelWrap = false,
      theme = "light",
      parseMarkdown = "",
      className = "",
    },
    ref
  ) {
    const [currentValue, setCurrentValue] = useControllableState<JsRadioValue>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });

    const reactId = useId();
    const baseId = `js-radio-${reactId}`;
    const fieldId = id || baseId;
    const errorId = `${baseId}-err`;
    const hintId = `${baseId}-hint`;
    const resolvedName = name || baseId;

    const isInvalid = Boolean(invalid || error);
    const describedBy = error ? errorId : hint || tip ? hintId : "";

    const shouldParseLabel =
      typeof parseMarkdown === "boolean"
        ? parseMarkdown
        : String(parseMarkdown || "") === "*" ||
          String(parseMarkdown || "").includes("label");

    const dotStyle = (radio: JsRadioOption): CSSProperties | undefined => {
      if (!dots) return undefined;
      const style: CSSProperties = {};
      if (radio.color) style.backgroundColor = radio.color;
      if (radio.img) style.backgroundImage = `url("${radio.img}")`;
      return style;
    };

    return (
      <fieldset
        id={fieldId}
        disabled={disabled}
        aria-invalid={isInvalid ? "true" : undefined}
        aria-describedby={describedBy || undefined}
        className={[
          "js-input-radio",
          `js-input-radio--${size}`,
          `js-input-radio--${disabled ? "disabled" : theme}`,
          isInvalid ? "js-input-radio--invalid" : "",
          dots ? "js-input-radio--dots" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {label && (
          <legend
            className={[
              "js-input-radio__legend",
              labelWrap ? "js-input-radio__legend--wrap" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <JsMarkdown parse={shouldParseLabel} val={label} />
          </legend>
        )}

        <div
          className={[
            "js-input-radio__list",
            dots ? "js-input-radio__list--dots" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {items.map((radio, i) => {
            const checked = currentValue === radio.value;
            const optDisabled = Boolean(disabled || radio.disabled);

            return (
              <label
                key={radio.value != null ? String(radio.value) : String(i)}
                className={[
                  "js-input-radio__option",
                  dots ? "js-input-radio__option--dot" : "",
                  checked ? "js-input-radio__option--checked" : "",
                  optDisabled ? "js-input-radio__option--disabled" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                title={dots ? radio.label : undefined}
              >
                <input
                  ref={i === 0 ? ref : undefined}
                  type="radio"
                  className={[
                    "js-input-radio__native",
                    dots ? "js-input-radio__native--dot" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  name={resolvedName}
                  value={String(radio.value)}
                  checked={checked}
                  disabled={optDisabled}
                  style={dotStyle(radio)}
                  onChange={(e) => {
                    setCurrentValue(radio.value);
                    onChange?.(e);
                  }}
                  onBlur={onBlur}
                />
                <span className={dots ? "js-sr-only" : "js-input-radio__text"}>
                  {radio.label}
                </span>
              </label>
            );
          })}
        </div>

        {error ? (
          <p id={errorId} className="js-input-radio__error" role="alert">
            {renderIconProp(errorIcon)}
            <span>{error}</span>
          </p>
        ) : hint || tip ? (
          <p id={hintId} className="js-input-radio__hint">
            {hint || tip}
          </p>
        ) : null}
      </fieldset>
    );
  }
);
