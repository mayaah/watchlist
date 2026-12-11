import { MEDIA_TYPES, type Movie } from "../types";

export interface MovieGroups {
  /** Unwatched movies. */
  movies: Movie[];
  /** Unwatched TV shows. */
  tvShows: Movie[];
  /** Everything marked as watched, movies and TV. */
  watched: Movie[];
}

/**
 * Split the watchlist into the sections shown on the list page.
 * With `underTwoHours`, only titles with a known runtime under 120 minutes
 * are kept (for TV, the episode length).
 */
export function groupMovies(
  all: Movie[],
  { underTwoHours = false }: { underTwoHours?: boolean } = {},
): MovieGroups {
  const shown = underTwoHours
    ? all.filter((movie) => movie.runtime !== undefined && movie.runtime < 120)
    : all;
  const unwatched = shown.filter((movie) => movie.watchedDate === undefined);

  return {
    movies: unwatched.filter((movie) => movie.type === MEDIA_TYPES.MOVIE),
    tvShows: unwatched.filter((movie) => movie.type === MEDIA_TYPES.TV),
    watched: shown.filter((movie) => movie.watchedDate !== undefined),
  };
}
