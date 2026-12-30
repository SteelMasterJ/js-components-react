import {
  createContext,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import {
  createToastStore,
  defaultToastStore,
  type JsToastController,
  type JsToastStore,
} from "../utils/toastStore";

const JsToastStoreContext = createContext<JsToastStore | null>(null);

export interface JsToastProviderProps {
  children?: ReactNode;
}

/**
 * Provides an isolated, SSR-safe toast store for a React subtree.
 * Pair with `useToast()` and `<JsToast />` inside the provider.
 */
export function JsToastProvider({ children }: JsToastProviderProps) {
  const storeRef = useRef<JsToastStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = createToastStore();
  }

  return (
    <JsToastStoreContext.Provider value={storeRef.current}>
      {children}
    </JsToastStoreContext.Provider>
  );
}

export function useJsToastStore(): JsToastStore {
  return useContext(JsToastStoreContext) ?? defaultToastStore;
}

export function useToast(): JsToastController {
  const store = useJsToastStore();
  return useMemo<JsToastController>(
    () => ({
      show: store.show,
      info: store.info,
      success: store.success,
      warning: store.warning,
      danger: store.danger,
      dismiss: store.dismiss,
      clear: store.clear,
    }),
    [store]
  );
}
