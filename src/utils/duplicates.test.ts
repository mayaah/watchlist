import { describe, expect, it } from "vitest";
import type { Movie } from "../types";
import { findDuplicate } from "./duplicates";

const movie = (key: string, rest: Partial<Movie> = {}): Movie => ({ key, type: "movie", title: "Amélie", year: "2001", ...rest });
const amelie = { type: "movie", title: "Amélie", year: "2001", tmdbId: 194 } as const;

describe("findDuplicate", () => {
  it("matches title and year, ignoring case, accents and spaces around it", () => {
    expect(findDuplicate([movie("a")], { ...amelie, title: " amelie ", tmdbId: null })?.key).toBe("a");
    expect(findDuplicate([movie("a")], { ...amelie, year: "2020" })).toBeUndefined();
    expect(findDuplicate([movie("a")], { ...amelie, title: "Amélie 2" })).toBeUndefined();
  });

  it("keeps films and shows apart", () => {
    expect(findDuplicate([movie("a", { type: "tv", tmdbId: 194 })], amelie)).toBeUndefined();
  });

  it("goes by TMDB ID when both are known", () => {
    expect(findDuplicate([movie("a", { tmdbId: 194, title: "Le Fabuleux Destin" })], amelie)?.key).toBe("a");
    expect(findDuplicate([movie("a", { tmdbId: 7 })], amelie)).toBeUndefined();
  });

  it("finds nothing for an empty form", () => {
    expect(findDuplicate([movie("a", { title: "", year: undefined })], { type: "movie", title: "", year: "", tmdbId: null })).toBeUndefined();
  });

  it("prefers one still to watch, then the last one watched", () => {
    const watched = [movie("old", { watchedDate: 1 }), movie("new", { watchedDate: 9 })];
    expect(findDuplicate(watched, amelie)?.key).toBe("new");
    expect(findDuplicate([...watched, movie("todo")], amelie)?.key).toBe("todo");
  });
});
