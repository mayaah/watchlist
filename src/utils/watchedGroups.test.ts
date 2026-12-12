import { describe, expect, it } from "vitest";
import type { Movie } from "../types";
import { dayAndWeekday, groupByMonth, watchedSummary } from "./watchedGroups";

// Local-time dates, so the tests pass in any timezone.
const at = (y: number, month: number, d: number, h = 20) => new Date(y, month - 1, d, h).getTime();
const w = (title: string, watchedDate: number, runtime?: number): Movie => ({ key: title, type: "movie", title, watchedDate, runtime });

const cuckoo = w("Cuckoo", at(2026, 12, 6), 133);
const field = w("Field", at(2026, 11, 22), 107);
const hardDay = w("Hard Day", at(2026, 11, 8), 87);
const apocalypse = w("Apocalypse", at(2026, 10, 19), 147);
const all = [field, apocalypse, cuckoo, hardDay];

describe("watched groups", () => {
  it("groups by month, newest first", () => {
    const groups = groupByMonth(all, true);
    expect(groups.map((g) => [g.label, g.movies.map((m) => m.title)])).toEqual([
      ["DECEMBER 2026", ["Cuckoo"]],
      ["NOVEMBER 2026", ["Field", "Hard Day"]],
      ["OCTOBER 2026", ["Apocalypse"]],
    ]);
  });

  it("flips to oldest first", () => {
    expect(groupByMonth(all, false).map((g) => g.movies.map((m) => m.title))).toEqual([
      ["Apocalypse"],
      ["Hard Day", "Field"],
      ["Cuckoo"],
    ]);
  });

  it("puts the same month in different years in separate groups", () => {
    const groups = groupByMonth([w("A", at(2025, 12, 1)), w("B", at(2026, 12, 1))], true);
    expect(groups.map((g) => g.label)).toEqual(["DECEMBER 2026", "DECEMBER 2025"]);
  });

  it("day number and weekday", () => {
    expect(dayAndWeekday(at(2026, 12, 6))).toEqual({ day: "6", weekday: "SUN" });
    expect(dayAndWeekday(at(2026, 12, 11))).toEqual({ day: "11", weekday: "FRI" });
  });

  it("summary for films adds up runtimes", () => {
    expect(watchedSummary(all, "movie")).toBe("4 FILMS · 7H 54M WATCHED TOGETHER");
    expect(watchedSummary([w("Short", 1, 45)], "movie")).toBe("1 FILM · 45M WATCHED TOGETHER");
    expect(watchedSummary([w("Unknown", 1)], "movie")).toBe("1 FILM · 0M WATCHED TOGETHER");
  });

  it("summary for both is how many of each", () => {
    expect(watchedSummary([...all, { ...w("Fleabag", 1, 26), type: "tv" }], "all")).toBe("4 FILMS · 1 SHOW");
  });

  it("summary for TV is only the count", () => {
    expect(watchedSummary([w("Fleabag", 1, 26), w("The Bear", 2, 30)], "tv")).toBe("2 SHOWS");
    expect(watchedSummary([w("Fleabag", 1, 26)], "tv")).toBe("1 SHOW");
  });
});
