import { act } from "@testing-library/react";
import { vi } from "vitest";

// Stands in for services/settings in every test (see setupTests.ts).
let picked: ReadonlySet<number> = new Set();
const listeners = new Set<(ids: ReadonlySet<number>) => void>();

/** Which streaming services are ticked, e.g. `pickServices(38)` for iPlayer. */
export function pickServices(...ids: number[]) {
  picked = new Set(ids);
  act(() => listeners.forEach((listener) => listener(picked)));
}

export const setService = vi.fn((id: number, on: boolean) => {
  pickServices(...(on ? [...picked, id] : [...picked].filter((other) => other !== id)));
  return Promise.resolve();
});

export const settingsMock = {
  subscribeServices: (onChange: (ids: ReadonlySet<number>) => void) => {
    listeners.add(onChange);
    onChange(picked);
    return () => listeners.delete(onChange);
  },
  setService,
};

export function resetServices() {
  listeners.clear();
  picked = new Set();
  setService.mockClear();
}
