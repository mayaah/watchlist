import type { ListView, MediaType, Movie } from "../types";

export interface MonthGroup {
  /** e.g. "DECEMBER 2026" */
  label: string;
  movies: Movie[];
}

const monthLabel = (time: number) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(time).toUpperCase();

/** Watched titles sorted by date watched and grouped by month (local time). */
export function groupByMonth(watched: Movie[], newestFirst: boolean): MonthGroup[] {
  const sorted = [...watched].sort((a, b) =>
    newestFirst ? (b.watchedDate ?? 0) - (a.watchedDate ?? 0) : (a.watchedDate ?? 0) - (b.watchedDate ?? 0),
  );
  const groups: MonthGroup[] = [];
  for (const movie of sorted) {
    const label = monthLabel(movie.watchedDate ?? 0);
    const last = groups.at(-1);
    if (last?.label === label) last.movies.push(movie);
    else groups.push({ label, movies: [movie] });
  }
  return groups;
}

/** Day of the month and short weekday for a watched row, e.g. { day: "6", weekday: "SUN" }. */
export function dayAndWeekday(time: number): { day: string; weekday: string } {
  const date = new Date(time);
  return {
    day: String(date.getDate()),
    weekday: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date).toUpperCase(),
  };
}

/** "1 FILM", "5 FILMS", "2 SHOWS". */
const countLabel = (n: number, type: MediaType) =>
  `${n} ${type === "tv" ? "SHOW" : "FILM"}${n === 1 ? "" : "S"}`;

/**
 * "4 FILMS · 7H 54M WATCHED TOGETHER". With TV only the count: a show's
 * runtime is one episode, so adding them up would be misleading.
 */
export function watchedSummary(watched: Movie[], view: ListView): string {
  if (view === "all") {
    const shows = watched.filter((movie) => movie.type === "tv").length;
    return `${countLabel(watched.length - shows, "movie")} · ${countLabel(shows, "tv")}`;
  }
  const count = countLabel(watched.length, view);
  if (view === "tv") return count;

  const minutes = watched.reduce((sum, movie) => sum + (movie.runtime ?? 0), 0);
  const hours = Math.floor(minutes / 60);
  const time = hours > 0 ? `${hours}H ${minutes % 60}M` : `${minutes}M`;
  return `${count} · ${time} WATCHED TOGETHER`;
}
