import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent as ReactChangeEvent,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { JsIcon, renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { JsNavItemNotify } from "./NavItem/NavItemNotify";
import { useControllableState } from "../hooks/useControllableState";
import { findInObject } from "../utils/search";
import { computeDropdownPlacement } from "../utils/position";
import type {
  JsControlSize,
  JsIconProp,
  JsInputOption,
  JsNotifyColor,
  JsParseMarkdown,
  JsTheme,
} from "../types";
import "./Input.css";

type NativeInputPassthrough = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "value" | "defaultValue" | "prefix" | "onSelect" | "onFocus" | "onBlur" | "onChange" | "type" | "onKeyDown"
>;

export interface JsInputProps extends NativeInputPassthrough {
  uid?: number | string;
  value?: string | number;
  defaultValue?: string | number;
  onValueChange?: (value: string | number) => void;
  onChange?: (event: ReactChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectOption?: (item: JsInputOption) => void;
  onFocus?: (event: ReactFocusEvent<HTMLElement>) => void;
  onBlur?: (event: ReactFocusEvent<HTMLElement>) => void;
  onKeyDown?: (event: ReactKeyboardEvent<HTMLElement>) => void;
  type?: string;
  step?: string | number;
  rows?: number;
  items?: JsInputOption[];
  id?: string;
  label?: string;
  labelTop?: boolean;
  labelPlaceholder?: boolean;
  placeholder?: string;
  icon?: JsIconProp;
  iconColor?: string;
  actionIcon?: string | boolean;
  action?: ReactNode | ((ctx: { action: string }) => ReactNode);
  prefix?: ReactNode;
  suffix?: ReactNode;
  img?: string;
  imgAlt?: string;
  imgSize?: "md" | "lg";
  hint?: string;
  tip?: string;
  invalid?: boolean;
  error?: string;
  errorIcon?: JsIconProp;
  size?: JsControlSize;
  disabled?: boolean;
  autoFocus?: boolean;
  labelWrap?: boolean;
  theme?: JsTheme;
  parseMarkdown?: JsParseMarkdown;
  dropRight?: boolean;
  dropSize?: "auto" | "sm" | "md" | "lg";
  dropTheme?: "" | JsTheme;
  notifyCount?: number;
  notifyTip?: string;
  notifyLabel?: string;
  notifyIcon?: JsIconProp;
  notifyUnits?: string;
  notifyColor?: JsNotifyColor;
  searchableProperties?: string[];
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_SEARCH_PROPS = ["label", "subLabel"];

function pickCommonControlAttrs(
  attrs: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (
      k.startsWith("aria-") ||
      k.startsWith("data-") ||
      k === "title" ||
      k === "tabIndex"
    ) {
      out[k] = v;
    }
  }
  return out;
}

export const JsInput = forwardRef<
  HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement,
  JsInputProps
>(function JsInput(
  {
    value: valueProp,
    defaultValue = "",
    onValueChange,
    onChange,
    onSelectOption,
    onFocus,
    onBlur,
    onKeyDown,
    type = "text",
    step = "1",
    rows = 3,
    items = [],
    id,
    label = "",
    labelTop = true,
    labelPlaceholder = false,
    placeholder = "",
    icon = "",
    iconColor = "",
    actionIcon,
    action,
    prefix,
    suffix,
    img = "",
    imgAlt = "",
    imgSize = "md",
    hint = "",
    tip = "",
    invalid = false,
    error = "",
    errorIcon = "alert",
    size = "md",
    disabled = false,
    autoFocus = false,
    labelWrap = false,
    theme = "light",
    parseMarkdown = "",
    dropRight = false,
    dropSize = "auto",
    dropTheme = "",
    notifyCount = 0,
    notifyTip = "",
    notifyLabel = "",
    notifyIcon = "",
    notifyUnits = "item",
    notifyColor = "orange",
    searchableProperties = DEFAULT_SEARCH_PROPS,
    className = "",
    style,
    name,
    uid: _uid,
    "aria-describedby": userDescribedBy,
    "aria-invalid": userAriaInvalid,
    ...restAttrs
  },
  forwardedRef
) {
  const [currentValue, setCurrentValue] = useControllableState<string | number>(
    {
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    }
  );

  const reactId = useId();
  const baseId = `js-in-${reactId}`;
  const fieldId = id || baseId;
  const errorId = `${baseId}-err`;
  const hintId = `${baseId}-hint`;
  const listboxId = `${baseId}-list`;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const controlBoxRef = useRef<HTMLDivElement | null>(null);
  const dropRef = useRef<HTMLDivElement | null>(null);
  const suppressFocusOpenRef = useRef(false);
  const inputElRef = useRef<
    HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement | null
  >(null);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeOptionIndex, setActiveOptionIndex] = useState(-1);
  const [dropOpenAbove, setDropOpenAbove] = useState(false);
  const [dropAlignRight, setDropAlignRight] = useState(Boolean(dropRight));
  const [dropShiftX, setDropShiftX] = useState(0);

  const setControlRef = useCallback(
    (
      el: HTMLInputElement | HTMLTextAreaElement | HTMLButtonElement | null
    ) => {
      inputElRef.current = el;
      if (typeof forwardedRef === "function") {
        forwardedRef(el);
      } else if (forwardedRef) {
        forwardedRef.current = el;
      }
    },
    [forwardedRef]
  );

  const isSelect = type === "select";
  const resolvedDropTheme: JsTheme = dropTheme || theme;
  const hasValue =
    currentValue !== null &&
    currentValue !== undefined &&
    String(currentValue).length > 0;
  const isInvalid = Boolean(invalid || error);
  const internalDescribedBy = error ? errorId : hint || tip ? hintId : "";
  const mergedDescribedBy =
    [internalDescribedBy, userDescribedBy].filter(Boolean).join(" ") ||
    undefined;
  const resolvedAriaInvalid =
    userAriaInvalid ?? (isInvalid ? "true" : undefined);

  const resolvedPlaceholder =
    placeholder || (label && labelPlaceholder ? label : "");
  const selectPlaceholderText =
    placeholder || (labelPlaceholder && label ? `Choose ${label}...` : "");

  const shouldParseLabel =
    typeof parseMarkdown === "boolean"
      ? parseMarkdown
      : String(parseMarkdown || "") === "*" ||
        String(parseMarkdown || "").includes("label");

  const hasAutocomplete = type === "text" && items.length > 0;
  const hasDropdown = isSelect || hasAutocomplete;

  const optionValue = useCallback((item: JsInputOption): string | number => {
    return item.value !== undefined ? item.value : item.label;
  }, []);

  const isOptionSelected = useCallback(
    (item: JsInputOption): boolean => {
      const optVal = optionValue(item);
      if (!hasValue && optVal !== "") return false;
      return String(optVal) === String(currentValue);
    },
    [hasValue, optionValue, currentValue]
  );

  const filteredItems = useMemo(() => {
    const q = String(currentValue ?? "").trim();
    if (!q.length) return items;
    return items.filter((item) => findInObject(item, q, searchableProperties));
  }, [items, currentValue, searchableProperties]);

  const dropdownItems = isSelect ? items : filteredItems;
  const isListboxVisible =
    hasDropdown && dropdownOpen && dropdownItems.length > 0;

  const selectedOption = useMemo(() => {
    if (!isSelect) return null;
    return items.find((item) => isOptionSelected(item)) || null;
  }, [isSelect, items, isOptionSelected]);

  const optionId = useCallback(
    (index: number) => `${listboxId}-opt-${index}`,
    [listboxId]
  );

  const activeOptionId =
    isListboxVisible &&
    activeOptionIndex >= 0 &&
    activeOptionIndex < dropdownItems.length
      ? optionId(activeOptionIndex)
      : "";

  useEffect(() => {
    if (!activeOptionId || typeof document === "undefined") return;
    const activeEl = document.getElementById(activeOptionId);
    if (activeEl && typeof activeEl.scrollIntoView === "function") {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [activeOptionId]);

  const hasNotify = Boolean(notifyCount > 0 || notifyLabel || notifyIcon);
  const notifyItem = {
    notifyCount,
    notifyTip,
    notifyLabel,
    notifyIcon,
    notifyUnits,
    notifyColor,
  };

  const resolvedAction: JsIconProp = error
    ? errorIcon
    : actionIcon === false
      ? ""
      : typeof actionIcon === "string"
        ? actionIcon
        : hasAutocomplete
          ? "caret-down"
          : "";

  const updatePlacement = useCallback(() => {
    if (!controlBoxRef.current || !dropRef.current) return;
    const { openAbove, alignRight, shiftX } = computeDropdownPlacement(
      controlBoxRef.current,
      dropRef.current,
      { preferRight: Boolean(dropRight) }
    );
    setDropOpenAbove(openAbove);
    setDropAlignRight(alignRight);
    setDropShiftX(shiftX);
  }, [dropRight]);

  useEffect(() => {
    if (!isListboxVisible || typeof window === "undefined") {
      if (!dropdownOpen) {
        setActiveOptionIndex(-1);
      }
      setDropOpenAbove(false);
      setDropShiftX(0);
      return;
    }

    const raf = requestAnimationFrame(() => updatePlacement());
    const onDocClick = (event: MouseEvent) => {
      if (
        rootRef.current &&
        event.target instanceof Node &&
        !rootRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("click", onDocClick);
    window.addEventListener("resize", updatePlacement, { passive: true });
    window.addEventListener("scroll", updatePlacement, {
      passive: true,
      capture: true,
    });

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onDocClick);
      window.removeEventListener("resize", updatePlacement);
      window.removeEventListener("scroll", updatePlacement, { capture: true });
    };
  }, [isListboxVisible, dropdownOpen, updatePlacement]);

  const findFirstEnabledIndex = () =>
    dropdownItems.findIndex((item) => !item?.disabled);

  const findLastEnabledIndex = () => {
    for (let i = dropdownItems.length - 1; i >= 0; i -= 1) {
      if (!dropdownItems[i]?.disabled) return i;
    }
    return -1;
  };

  const findNextEnabledIndex = (startIndex: number, stepDir: 1 | -1) => {
    const len = dropdownItems.length;
    if (!len) return -1;
    for (let i = 0; i < len; i += 1) {
      const next = (startIndex + stepDir * (i + 1) + len * 2) % len;
      if (!dropdownItems[next]?.disabled) return next;
    }
    return -1;
  };

  const selectOption = (item: JsInputOption) => {
    if (!item || item.disabled) return;
    const nextVal = optionValue(item);
    setCurrentValue(nextVal);
    onSelectOption?.(item);
    setDropdownOpen(false);
    suppressFocusOpenRef.current = true;
    inputElRef.current?.focus();
    queueMicrotask(() => {
      suppressFocusOpenRef.current = false;
    });
  };

  const handleNativeChange = (
    event: ReactChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const raw = event.target.value;
    const val = type === "number" && raw !== "" ? Number(raw) : raw;
    setCurrentValue(val);
    onChange?.(event);
    if (hasAutocomplete) {
      setDropdownOpen(true);
      setActiveOptionIndex(-1);
    }
  };

  const openSelectDropdown = () => {
    if (disabled || items.length === 0) return;
    const selectedIdx = items.findIndex(
      (item) => !item?.disabled && isOptionSelected(item)
    );
    setDropdownOpen(true);
    setActiveOptionIndex(
      selectedIdx >= 0 ? selectedIdx : findFirstEnabledIndex()
    );
  };

  const handleSelectKeydown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || dropdownItems.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!dropdownOpen) {
        openSelectDropdown();
      } else {
        setActiveOptionIndex(findNextEnabledIndex(activeOptionIndex, 1));
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!dropdownOpen) {
        openSelectDropdown();
      } else {
        const base = activeOptionIndex < 0 ? 0 : activeOptionIndex;
        setActiveOptionIndex(findNextEnabledIndex(base, -1));
      }
    } else if (event.key === "Home") {
      event.preventDefault();
      if (!dropdownOpen) setDropdownOpen(true);
      setActiveOptionIndex(findFirstEnabledIndex());
    } else if (event.key === "End") {
      event.preventDefault();
      if (!dropdownOpen) setDropdownOpen(true);
      setActiveOptionIndex(findLastEnabledIndex());
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!dropdownOpen) {
        openSelectDropdown();
      } else if (
        activeOptionIndex >= 0 &&
        dropdownItems[activeOptionIndex] &&
        !dropdownItems[activeOptionIndex].disabled
      ) {
        selectOption(dropdownItems[activeOptionIndex]);
      }
    } else if (event.key === "Tab" && dropdownOpen) {
      setDropdownOpen(false);
    } else if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const ch = event.key.toLowerCase();
      const start = activeOptionIndex >= 0 ? activeOptionIndex : -1;
      for (let i = 1; i <= dropdownItems.length; i += 1) {
        const idx = (start + i) % dropdownItems.length;
        const item = dropdownItems[idx];
        if (
          item &&
          !item.disabled &&
          String(item.label || "")
            .toLowerCase()
            .startsWith(ch)
        ) {
          if (!dropdownOpen) setDropdownOpen(true);
          setActiveOptionIndex(idx);
          break;
        }
      }
    }
  };

  const handleInputKeydown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !hasAutocomplete || disabled) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!dropdownOpen) {
        if (dropdownItems.length > 0) {
          setDropdownOpen(true);
          setActiveOptionIndex(findFirstEnabledIndex());
        }
      } else if (dropdownItems.length > 0) {
        setActiveOptionIndex(findNextEnabledIndex(activeOptionIndex, 1));
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (dropdownItems.length === 0) return;
      if (!dropdownOpen) {
        setDropdownOpen(true);
        setActiveOptionIndex(findLastEnabledIndex());
      } else {
        const base = activeOptionIndex < 0 ? 0 : activeOptionIndex;
        setActiveOptionIndex(findNextEnabledIndex(base, -1));
      }
    } else if (
      event.key === "Enter" &&
      isListboxVisible &&
      activeOptionIndex >= 0 &&
      dropdownItems[activeOptionIndex] &&
      !dropdownItems[activeOptionIndex].disabled
    ) {
      event.preventDefault();
      selectOption(dropdownItems[activeOptionIndex]);
    } else if (event.key === "Tab" && dropdownOpen) {
      setDropdownOpen(false);
    }
  };

  const handleRootKeydown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && dropdownOpen) {
      setDropdownOpen(false);
      if (isListboxVisible) {
        event.preventDefault();
        event.stopPropagation();
        suppressFocusOpenRef.current = true;
        inputElRef.current?.focus();
        queueMicrotask(() => {
          suppressFocusOpenRef.current = false;
        });
      }
    }
  };

  const renderedAction =
    typeof action === "function"
      ? action({
          action: typeof resolvedAction === "string" ? resolvedAction : "",
        })
      : action != null
        ? action
        : renderIconProp(resolvedAction);

  const selectPassthrough = pickCommonControlAttrs(
    restAttrs as Record<string, unknown>
  );

  const textareaPassthrough = restAttrs as unknown as TextareaHTMLAttributes<HTMLTextAreaElement>;

  return (
    <div
      ref={rootRef}
      className={[
        "js-input",
        `js-input--${size}`,
        `js-input--${theme}`,
        disabled ? "js-input--disabled" : "",
        labelTop ? "js-input--label-top" : "",
        isInvalid ? "js-input--invalid" : "",
        labelPlaceholder ? "js-input--label-placeholder" : "",
        hasValue ? "js-input--has-value" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      onKeyDown={handleRootKeydown}
    >
      {label && (
        <label
          htmlFor={fieldId}
          className={[
            "js-input__label",
            labelWrap ? "js-input__label--wrap" : "",
            hasValue ? "js-input__label--visible" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <JsMarkdown parse={shouldParseLabel} val={label} />
        </label>
      )}

      <div className="js-input__field-wrap">
        <div className="js-input__anchor">
          <div
            ref={controlBoxRef}
            className={[
              "js-input__box",
              type === "textarea" ? "js-input__box--multiline" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {icon ? (
              <span
                className="js-input__icon"
                style={iconColor ? { color: iconColor } : undefined}
              >
                {renderIconProp(icon)}
              </span>
            ) : img ? (
              <span
                className={[
                  "js-input__thumb",
                  imgSize === "lg" ? "js-input__thumb--lg" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <img src={img} alt={imgAlt || ""} loading="lazy" />
              </span>
            ) : null}

            {prefix}

            <div className="js-input__control">
              {isSelect ? (
                <div className="js-input__select-wrap">
                  {name && (
                    <input
                      type="hidden"
                      name={name}
                      value={String(currentValue ?? "")}
                      disabled={disabled}
                    />
                  )}
                  <button
                    {...selectPassthrough}
                    id={fieldId}
                    ref={setControlRef}
                    type="button"
                    className="js-input__native js-input__select-trigger"
                    role="combobox"
                    aria-haspopup="listbox"
                    aria-expanded={isListboxVisible}
                    aria-controls={isListboxVisible ? listboxId : undefined}
                    aria-activedescendant={activeOptionId || undefined}
                    aria-invalid={resolvedAriaInvalid}
                    aria-describedby={mergedDescribedBy}
                    disabled={disabled}
                    onClick={() => {
                      if (disabled) return;
                      if (dropdownOpen) setDropdownOpen(false);
                      else openSelectDropdown();
                    }}
                    onKeyDown={handleSelectKeydown}
                    onFocus={(e) => onFocus?.(e)}
                    onBlur={(e) => onBlur?.(e)}
                  >
                    <span
                      className={[
                        "js-input__select-value",
                        !selectedOption ? "js-input__select-placeholder" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {selectedOption
                        ? selectedOption.label
                        : selectPlaceholderText || "\u00A0"}
                    </span>
                    <JsIcon
                      name="caret-down"
                      className={[
                        "js-input__caret",
                        isListboxVisible ? "js-input__caret--open" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    />
                  </button>
                </div>
              ) : type === "textarea" ? (
                <textarea
                  {...textareaPassthrough}
                  id={fieldId}
                  ref={setControlRef}
                  name={name}
                  className="js-input__native js-input__textarea"
                  value={String(currentValue ?? "")}
                  disabled={disabled}
                  placeholder={resolvedPlaceholder}
                  rows={rows}
                  autoFocus={autoFocus}
                  aria-invalid={resolvedAriaInvalid}
                  aria-describedby={mergedDescribedBy}
                  onChange={handleNativeChange}
                  onKeyDown={(e) => onKeyDown?.(e)}
                  onFocus={(e) => onFocus?.(e)}
                  onBlur={(e) => onBlur?.(e)}
                />
              ) : (
                <input
                  {...restAttrs}
                  id={fieldId}
                  ref={setControlRef}
                  name={name}
                  className="js-input__native"
                  type={type}
                  step={type === "number" ? step : undefined}
                  value={String(currentValue ?? "")}
                  disabled={disabled}
                  placeholder={resolvedPlaceholder}
                  autoFocus={autoFocus}
                  role={hasAutocomplete ? "combobox" : restAttrs.role}
                  aria-autocomplete={hasAutocomplete ? "list" : undefined}
                  aria-expanded={
                    hasAutocomplete ? isListboxVisible : undefined
                  }
                  aria-controls={
                    hasAutocomplete && isListboxVisible ? listboxId : undefined
                  }
                  aria-activedescendant={activeOptionId || undefined}
                  aria-invalid={resolvedAriaInvalid}
                  aria-describedby={mergedDescribedBy}
                  onChange={handleNativeChange}
                  onFocus={(e) => {
                    if (
                      hasAutocomplete &&
                      !disabled &&
                      !suppressFocusOpenRef.current
                    ) {
                      setDropdownOpen(true);
                    }
                    suppressFocusOpenRef.current = false;
                    onFocus?.(e);
                  }}
                  onBlur={(e) => onBlur?.(e)}
                  onKeyDown={handleInputKeydown}
                />
              )}
            </div>

            {suffix}

            {hasNotify && (
              <JsNavItemNotify
                item={notifyItem}
                notifyColor={notifyColor}
                className="js-input__notify"
              />
            )}

            {renderedAction != null && (
              <span className="js-input__action">{renderedAction}</span>
            )}
          </div>

          {isListboxVisible && (
            <div
              id={listboxId}
              ref={dropRef}
              role="listbox"
              aria-label={label ? `${label} options` : "Options"}
              className={[
                "js-input__drop",
                `js-input__drop--${dropSize}`,
                `js-input__drop--${resolvedDropTheme}`,
                dropAlignRight ? "js-input__drop--right" : "",
                dropOpenAbove ? "js-input__drop--above" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={
                dropShiftX
                  ? { transform: `translateX(${dropShiftX}px)` }
                  : undefined
              }
            >
              {dropdownItems.map((item, idx) => {
                const selected = isSelect && isOptionSelected(item);
                const key =
                  item.id != null
                    ? String(item.id)
                    : item.value != null
                      ? String(item.value)
                      : String(idx);
                return (
                  <button
                    key={key}
                    id={optionId(idx)}
                    type="button"
                    role="option"
                    tabIndex={-1}
                    disabled={Boolean(item.disabled)}
                    aria-disabled={item.disabled ? "true" : undefined}
                    aria-selected={
                      isSelect ? selected : idx === activeOptionIndex
                    }
                    className={[
                      "js-input__option",
                      idx === activeOptionIndex
                        ? "js-input__option--active"
                        : "",
                      selected ? "js-input__option--selected" : "",
                      item.disabled ? "js-input__option--disabled" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onMouseDown={(e) => {
                      e.preventDefault();
                    }}
                    onClick={() => selectOption(item)}
                    onMouseEnter={() => {
                      if (!item.disabled) setActiveOptionIndex(idx);
                    }}
                  >
                    <span className="js-input__option-text">
                      <span className="js-input__option-label">
                        <JsMarkdown
                          parse={shouldParseLabel}
                          allowLinks={false}
                          val={item.label}
                        />
                      </span>
                      {item.subLabel && (
                        <span className="js-input__option-sub">
                          {item.subLabel}
                        </span>
                      )}
                    </span>
                    {selected && (
                      <JsIcon name="check" className="js-input__option-check" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {error ? (
          <p id={errorId} className="js-input__error" role="alert">
            {renderIconProp(errorIcon, { className: "js-input__error-icon" })}
            <span>{error}</span>
          </p>
        ) : hint || tip ? (
          <p id={hintId} className="js-input__hint">
            {hint || tip}
          </p>
        ) : null}
      </div>
    </div>
  );
});
