import { createContext, useContext } from "react";

export type JsPanelRefreshScrollFn = () => void;

export const JsPanelScrollContext =
  createContext<JsPanelRefreshScrollFn | null>(null);

export function useJsPanelRefreshScroll(): JsPanelRefreshScrollFn | null {
  return useContext(JsPanelScrollContext);
}
