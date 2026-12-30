import { createContext, useContext, useState, type ReactNode } from "react";
import type { JsToastPosition } from "@steelmasterj/js-components-react";

export const TOAST_POSITION_OPTIONS = [
  { label: "Top Right", value: "top-right" },
  { label: "Top Center", value: "top-center" },
  { label: "Top Left", value: "top-left" },
  { label: "Bottom Right", value: "bottom-right" },
  { label: "Bottom Center", value: "bottom-center" },
  { label: "Bottom Left", value: "bottom-left" },
];

interface ToastConfigValue {
  toastPosition: JsToastPosition;
  setToastPosition: (pos: JsToastPosition) => void;
  toastPositionOptions: typeof TOAST_POSITION_OPTIONS;
}

const ToastConfigContext = createContext<ToastConfigValue>({
  toastPosition: "bottom-right",
  setToastPosition: () => {},
  toastPositionOptions: TOAST_POSITION_OPTIONS,
});

export function ToastConfigProvider({ children }: { children: ReactNode }) {
  const [toastPosition, setToastPosition] =
    useState<JsToastPosition>("bottom-right");

  return (
    <ToastConfigContext.Provider
      value={{
        toastPosition,
        setToastPosition,
        toastPositionOptions: TOAST_POSITION_OPTIONS,
      }}
    >
      {children}
    </ToastConfigContext.Provider>
  );
}

export function useToastConfig() {
  return useContext(ToastConfigContext);
}
