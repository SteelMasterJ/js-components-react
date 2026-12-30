import { useCallback, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

export interface UseControllableStateOptions<T> {
  value?: T;
  defaultValue: T;
  onChange?: (next: T) => void;
}

/**
 * Supports both controlled (`value !== undefined`) and uncontrolled (`defaultValue`)
 * React component state while always invoking `onChange` when updated.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): readonly [T, (next: T | ((prev: T) => T)) => void] {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;

  const currentRef = useRef(current);
  const onChangeRef = useRef(onChange);

  useIsomorphicLayoutEffect(() => {
    currentRef.current = current;
  }, [current]);

  useIsomorphicLayoutEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = currentRef.current;
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(prev)
          : next;

      if (!isControlled) {
        currentRef.current = resolved;
        setUncontrolled(resolved);
      }
      if (!Object.is(resolved, prev)) {
        onChangeRef.current?.(resolved);
      }
    },
    [isControlled]
  );

  return [current, setValue] as const;
}
