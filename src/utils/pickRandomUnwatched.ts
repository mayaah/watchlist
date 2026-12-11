import type { Movie } from "../types";

/**
 * A random title that hasn't been marked as watched, or undefined if there
 * are none. `random` is injectable for tests.
 */
export function pickRandomUnwatched(
  movies: Movie[],
  random: () => number = Math.random,
): Movie | undefined {
  const unwatched = movies.filter((movie) => movie.watchedDate === undefined);
  if (unwatched.length === 0) return undefined;
  return unwatched[Math.floor(random() * unwatched.length)];
}
