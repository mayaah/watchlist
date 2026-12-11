import { describe, expect, it } from "vitest";
import { formatRuntime, formatWatchedDate } from "./format";

describe("formatRuntime", () => {
  it("formats hours and minutes", () => {
    expect(formatRuntime(119)).toBe("1h 59m");
    expect(formatRuntime(45)).toBe("45m");
    expect(formatRuntime(120)).toBe("2h");
    expect(formatRuntime(55.4)).toBe("55m");
  });

  it("returns undefined for unknown runtimes instead of '0h 0m'", () => {
    expect(formatRuntime(undefined)).toBeUndefined();
    expect(formatRuntime(0)).toBeUndefined();
    expect(formatRuntime(Number.NaN)).toBeUndefined();
  });
});

describe("formatWatchedDate", () => {
  it("shows the stored date, not today's (B2)", () => {
    // 2023-04-15 midday UTC, so the date is the same in every time zone
    expect(formatWatchedDate(Date.UTC(2023, 3, 15, 12), "en-US")).toBe("April 15, 2023");
  });
});
