import { useState } from "react";

/**
 * Like useState, but remembered on this device. Storage can be unavailable
 * (e.g. blocked by browser settings); it then still works, just isn't
 * remembered.
 */
export function useStored<T extends string>(
  key: string,
  isValid: (value: unknown) => value is T,
  initial: T,
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return isValid(saved) ? saved : initial;
    } catch {
      return initial;
    }
  });

  const change = (next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Not remembered; see above.
    }
  };

  return [value, change];
}
