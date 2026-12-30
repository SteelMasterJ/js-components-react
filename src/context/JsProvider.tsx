import { createContext, useContext, useMemo, type ReactNode } from "react";
import { isSafeUrl } from "../utils/sanitize";
import type { JsLinkComponent } from "../types";

export interface JsProviderValue {
  linkComponent?: JsLinkComponent;
}

const JsConfigContext = createContext<JsProviderValue>({});

export interface JsProviderProps {
  linkComponent?: JsLinkComponent;
  children?: ReactNode;
}

export function JsProvider({ linkComponent, children }: JsProviderProps) {
  const value = useMemo<JsProviderValue>(
    () => ({ linkComponent }),
    [linkComponent]
  );

  return (
    <JsConfigContext.Provider value={value}>
      {children}
    </JsConfigContext.Provider>
  );
}

export function useJsConfig(): JsProviderValue {
  return useContext(JsConfigContext);
}

export function resolveSafeHref(
  dest: string | Record<string, unknown> | undefined
): string | null {
  if (!dest) return null;
  const raw =
    typeof dest === "string"
      ? dest
      : typeof dest.path === "string"
        ? dest.path
        : typeof dest.pathname === "string"
          ? dest.pathname
          : "";
  return raw && isSafeUrl(raw) ? raw.trim() : null;
}

export function resolveHref(
  dest: string | Record<string, unknown> | undefined
): string {
  return resolveSafeHref(dest) ?? "#";
}
