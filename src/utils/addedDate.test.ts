import { describe, expect, it } from "vitest";
import { addedAt, addedDay } from "./addedDate";

describe("addedAt", () => {
  it("reads the creation time from a push key", () => {
    expect(new Date(addedAt("-NZHaKM2QOSqJ5-sweG9")!).toISOString()).toMatch(/^2023-07-01T17:56:26/);
  });

  it("ignores keys that aren't push keys", () => {
    expect(addedAt("kane")).toBeUndefined();
    expect(addedAt("")).toBeUndefined();
  });
});

it("addedDay splits the date for the row", () => {
  expect(addedDay(new Date(2023, 6, 1).getTime())).toEqual({ day: "1 Jul", year: "2023" });
});
