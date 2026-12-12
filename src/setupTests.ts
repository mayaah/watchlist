import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { resetServices } from "./test/fakeServices";

// Never talk to the real Firebase database from tests.
vi.mock("./services/settings", async () => (await import("./test/fakeServices")).settingsMock);

afterEach(() => {
  cleanup();
  resetServices();
});

// jsdom has no ResizeObserver; Headless UI's Combobox uses it to size its
// options list. A no-op stand-in is enough for tests (browsers have the real one).
if (!("ResizeObserver" in globalThis)) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}
