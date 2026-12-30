import { createContext, useContext, useMemo, type ReactNode } from "react";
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

export function resolveHref(
  dest: string | Record<string, unknown> | undefined
): string {
  if (!dest) return "#";
  if (typeof dest === "string") return dest;
  if (typeof dest.path === "string") return dest.path;
  if (typeof dest.pathname === "string") return dest.pathname;
  return "#";
}
