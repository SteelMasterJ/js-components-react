import type { JsToastItem, JsToastOptions } from "../types";
import { createUid } from "./uid";

type Listener = () => void;

export interface JsToastController {
  show: (input: string | JsToastOptions, overrides?: JsToastOptions) => string;
  info: (input: string | JsToastOptions, opts?: JsToastOptions) => string;
  success: (input: string | JsToastOptions, opts?: JsToastOptions) => string;
  warning: (input: string | JsToastOptions, opts?: JsToastOptions) => string;
  danger: (input: string | JsToastOptions, opts?: JsToastOptions) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

export interface JsToastStore extends JsToastController {
  subscribe: (listener: Listener) => () => void;
  getSnapshot: () => readonly JsToastItem[];
}

export function normalizeToast(
  input: string | JsToastOptions,
  overrides: JsToastOptions = {}
): JsToastItem {
  const base: JsToastOptions =
    typeof input === "string" ? { message: input } : input || {};
  const opts: JsToastOptions = { ...base, ...overrides };

  return {
    id: opts.id || createUid("js-toast"),
    type: opts.type || "info",
    title: opts.title || "",
    message: opts.message || "",
    duration: opts.duration,
    dismissible: opts.dismissible,
    variant: opts.variant,
    theme: opts.theme,
    icon: opts.icon ?? "",
    hideIcon: Boolean(opts.hideIcon),
    actionLabel: opts.actionLabel || "",
    onAction: typeof opts.onAction === "function" ? opts.onAction : null,
    parseMarkdown: opts.parseMarkdown ?? "",
  };
}

export function createToastStore(): JsToastStore {
  let items: JsToastItem[] = [];
  const listeners = new Set<Listener>();

  const emit = () => {
    listeners.forEach((listener) => listener());
  };

  const show = (
    input: string | JsToastOptions,
    overrides: JsToastOptions = {}
  ): string => {
    const entry = normalizeToast(input, overrides);
    const existingIdx = items.findIndex((item) => item.id === entry.id);
    items =
      existingIdx >= 0
        ? items.map((item, idx) => (idx === existingIdx ? entry : item))
        : [...items, entry];
    emit();
    return entry.id;
  };

  const dismiss = (id: string): void => {
    const next = items.filter((item) => item.id !== id);
    if (next.length !== items.length) {
      items = next;
      emit();
    }
  };

  const clear = (): void => {
    if (items.length > 0) {
      items = [];
      emit();
    }
  };

  return {
    show,
    info: (input, opts = {}) => show(input, { ...opts, type: "info" }),
    success: (input, opts = {}) => show(input, { ...opts, type: "success" }),
    warning: (input, opts = {}) => show(input, { ...opts, type: "warning" }),
    danger: (input, opts = {}) => show(input, { ...opts, type: "danger" }),
    dismiss,
    clear,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => items,
  };
}

export const defaultToastStore = createToastStore();

export const toast: JsToastController = {
  show: defaultToastStore.show,
  info: defaultToastStore.info,
  success: defaultToastStore.success,
  warning: defaultToastStore.warning,
  danger: defaultToastStore.danger,
  dismiss: defaultToastStore.dismiss,
  clear: defaultToastStore.clear,
};
