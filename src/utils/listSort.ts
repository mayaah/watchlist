import type { Movie } from "../types";
import { addedAt } from "./addedDate";

export const LIST_SORTS = ["newest", "oldest", "shortest", "year", "title"] as const;

/** How the To watch list is ordered. */
export type ListSort = (typeof LIST_SORTS)[number];

export const DEFAULT_SORT: ListSort = "newest";

export const isListSort = (value: unknown): value is ListSort => LIST_SORTS.includes(value as ListSort);

/** The sorts by date added; their rows show that date. */
export const isByDateAdded = (sort: ListSort) => sort === "newest" || sort === "oldest";

const byTitle = (a: Movie, b: Movie) => a.title.localeCompare(b.title, "en", { numeric: true });

/** The number to sort by, low to high; undefined goes last. */
const sortValue: Record<Exclude<ListSort, "title">, (movie: Movie) => number | undefined> = {
  newest: (movie) => {
    const time = addedAt(movie.key);
    return time === undefined ? undefined : -time;
  },
  oldest: (movie) => addedAt(movie.key),
  shortest: (movie) => movie.runtime || undefined, // 0 means TMDB didn't know
  year: (movie) => Number(movie.year) || undefined,
};

/** A sorted copy. Titles missing the value go last, and ties are alphabetical. */
export function sortMovies(movies: Movie[], sort: ListSort): Movie[] {
  if (sort === "title") return [...movies].sort(byTitle);
  const value = sortValue[sort];
  return [...movies].sort((a, b) => {
    const x = value(a) ?? Infinity;
    const y = value(b) ?? Infinity;
    return x === y ? byTitle(a, b) : x - y;
  });
}
