import { describe, expect, it } from "vitest";
import type { Movie } from "../types";
import { groupMovies } from "./groupMovies";

const title = (key: string, extra: Partial<Movie> = {}): Movie => ({
  key,
  type: "movie",
  title: key,
  ...extra,
});

const list: Movie[] = [
  title("short-movie", { runtime: 90 }),
  title("long-movie", { runtime: 150 }),
  title("no-runtime"),
  title("short-tv", { type: "tv", runtime: 30 }),
  title("long-tv", { type: "tv", runtime: 130 }),
  title("watched-short", { runtime: 100, watchedDate: 1 }),
  title("watched-long-tv", { type: "tv", runtime: 125, watchedDate: 2 }),
];

const keys = (movies: Movie[]) => movies.map((movie) => movie.key);

describe("groupMovies", () => {
  it("splits unwatched movies, unwatched TV and everything watched", () => {
    const groups = groupMovies(list);
    expect(keys(groups.movies)).toEqual(["short-movie", "long-movie", "no-runtime"]);
    expect(keys(groups.tvShows)).toEqual(["short-tv", "long-tv"]);
    expect(keys(groups.watched)).toEqual(["watched-short", "watched-long-tv"]);
  });

  it("keeps only titles under two hours when filtering, in every section", () => {
    const groups = groupMovies(list, { underTwoHours: true });
    expect(keys(groups.movies)).toEqual(["short-movie"]);
    expect(keys(groups.tvShows)).toEqual(["short-tv"]);
    expect(keys(groups.watched)).toEqual(["watched-short"]);
  });

  it("treats exactly 120 minutes as not under two hours", () => {
    const groups = groupMovies([title("two-hours", { runtime: 120 })], { underTwoHours: true });
    expect(groups.movies).toEqual([]);
  });
});
