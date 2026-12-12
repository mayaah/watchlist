import { describe, expect, it } from "vitest";
import { formatRuntime, formatWatchedDay } from "./format";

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

describe("formatWatchedDay", () => {
  const now = new Date(2026, 11, 12).getTime();

  it("shows the stored date, not today's (B2)", () => {
    expect(formatWatchedDay(new Date(2026, 11, 11, 20).getTime(), now)).toBe("Fri 11 Dec");
  });

  it("shows the year instead of the weekday when it isn't this year, with three-letter months", () => {
    expect(formatWatchedDay(new Date(2023, 3, 15, 20).getTime(), now)).toBe("15 Apr 2023");
    expect(formatWatchedDay(new Date(2026, 8, 28, 20).getTime(), now)).toBe("Mon 28 Sep");
  });
});
