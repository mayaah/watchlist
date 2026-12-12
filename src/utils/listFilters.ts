import type { ListView, Movie } from "../types";

/** The filter chips on the To watch list; only one can be active. */
export type ListFilter =
  | { kind: "onOurServices" }
  | { kind: "underTwoHours" }
  | { kind: "newToBoth" }
  | { kind: "samNotSeen" }
  | { kind: "mayaNotSeen" }
  | { kind: "genre"; genreId: number };

export const isWatched = (movie: Movie) => movie.watchedDate !== undefined;

/** Started, but not marked as watched yet. */
export const isWatching = (movie: Movie) => !isWatched(movie) && movie.watchingSince !== undefined;

const isIn = (view: ListView, movie: Movie) => view === "all" || movie.type === view;

/** Titles being watched, the one started first at the top. */
export const watchingOf = (movies: Movie[], view: ListView) =>
  movies.filter((movie) => isIn(view, movie) && isWatching(movie)).sort((a, b) => (a.watchingSince ?? 0) - (b.watchingSince ?? 0));

/** Unwatched titles (including those being watched), in database order. */
export const toWatchOf = (movies: Movie[], view: ListView) =>
  movies.filter((movie) => isIn(view, movie) && !isWatched(movie));

/** Watched titles, in database order. */
export const watchedOf = (movies: Movie[], view: ListView) =>
  movies.filter((movie) => isIn(view, movie) && isWatched(movie));

/** Lowercase without accents, so "amelie" finds "Amélie" (and "..." equals "…"). */
export const fold = (text: string) =>
  text.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export function matchesSearch(movie: Movie, query: string): boolean {
  const q = fold(query);
  return q === "" || fold(movie.title).includes(q);
}

/** `onOurServices`: the keys of the titles that are; see `useOnOurServices`. */
export function matchesFilter(movie: Movie, filter: ListFilter | null, onOurServices?: ReadonlySet<string>): boolean {
  if (!filter) return true;
  switch (filter.kind) {
    case "onOurServices":
      return onOurServices?.has(movie.key) ?? false;
    case "underTwoHours":
      // For TV, the runtime is one episode.
      return movie.runtime !== undefined && movie.runtime < 120;
    case "newToBoth":
      return !movie.samHasSeen && !movie.mayaHasSeen;
    case "samNotSeen":
      return !movie.samHasSeen;
    case "mayaNotSeen":
      return !movie.mayaHasSeen;
    case "genre":
      return (movie.genres ?? []).includes(filter.genreId);
  }
}

/** Every genre ID used by these titles (for the Genre menu). */
export function genreIdsIn(movies: Movie[]): number[] {
  return [...new Set(movies.flatMap((movie) => movie.genres ?? []))];
}

/** A random item, or undefined for an empty list. `random` is injectable for tests. */
export function pickRandom<T>(items: T[], random: () => number = Math.random): T | undefined {
  return items.length === 0 ? undefined : items[Math.floor(random() * items.length)];
}
