import { expect, it } from "vitest";
import { fromDateInput, toDateInput } from "./dateInput";

it("converts between timestamps and date input values, in local time", () => {
  expect(toDateInput(new Date(2026, 0, 5, 23, 59).getTime())).toBe("2026-01-05");
  expect(fromDateInput("2026-01-05")).toBe(new Date(2026, 0, 5, 12).getTime());
});
