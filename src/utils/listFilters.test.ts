import { describe, expect, it } from "vitest";
import type { Movie } from "../types";
import {
  genreIdsIn,
  matchesFilter,
  matchesSearch,
  pickRandom,
  toWatchOf,
  watchedOf,
} from "./listFilters";

const m = (over: Partial<Movie>): Movie => ({ key: over.title ?? "k", type: "movie", title: "T", ...over });

const kane = m({ title: "Citizen Kane", runtime: 119, genres: [18, 9648], mayaHasSeen: true });
const jeanne = m({ title: "Jeanne Dielman", runtime: 202, genres: [18] });
const amelie = m({ title: "Amélie", runtime: 122, genres: [35], samHasSeen: true });
const twoHours = m({ title: "Exactly Two", runtime: 120 });
const unknown = m({ title: "No Runtime" });
const watched = m({ title: "Seen", watchedDate: 1 });
const show = m({ title: "Fleabag", type: "tv", runtime: 26 });

describe("list filters", () => {
  it("splits by type and watched state, keeping database order", () => {
    const all = [kane, watched, show, jeanne];
    expect(toWatchOf(all, "movie")).toEqual([kane, jeanne]);
    expect(toWatchOf(all, "tv")).toEqual([show]);
    expect(watchedOf(all, "movie")).toEqual([watched]);
  });

  it("searches titles ignoring case and accents", () => {
    expect(matchesSearch(amelie, "amelie")).toBe(true);
    expect(matchesSearch(amelie, "  AMÉ ")).toBe(true);
    expect(matchesSearch(kane, "kane")).toBe(true);
    expect(matchesSearch(kane, "jeanne")).toBe(false);
    expect(matchesSearch(kane, "")).toBe(true);
  });

  it("under 2 hours: a known runtime below 120 minutes", () => {
    const f = { kind: "underTwoHours" } as const;
    expect([kane, jeanne, twoHours, unknown].filter((x) => matchesFilter(x, f))).toEqual([kane]);
  });

  it("seen-by filters", () => {
    const all = [kane, jeanne, amelie];
    expect(all.filter((x) => matchesFilter(x, { kind: "newToBoth" }))).toEqual([jeanne]);
    expect(all.filter((x) => matchesFilter(x, { kind: "samNotSeen" }))).toEqual([kane, jeanne]);
    expect(all.filter((x) => matchesFilter(x, { kind: "mayaNotSeen" }))).toEqual([jeanne, amelie]);
  });

  it("genre filter and the genres on offer", () => {
    const all = [kane, jeanne, amelie, unknown];
    expect(all.filter((x) => matchesFilter(x, { kind: "genre", genreId: 18 }))).toEqual([kane, jeanne]);
    expect(genreIdsIn(all).sort()).toEqual([18, 35, 9648]);
    expect(all.filter((x) => matchesFilter(x, null))).toEqual(all);
  });

  it("pickRandom", () => {
    expect(pickRandom([], () => 0.5)).toBeUndefined();
    expect(pickRandom(["a", "b", "c"], () => 0.99)).toBe("c");
    expect(pickRandom(["a", "b", "c"], () => 0)).toBe("a");
  });
});
