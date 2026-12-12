import type { MediaType, Movie } from "../types";
import { fold, isWatched } from "./listFilters";

interface Candidate {
  type: MediaType;
  title: string;
  year: string;
  /** Known when it was filled in from search. */
  tmdbId: number | null;
}

function isSame(movie: Movie, { type, title, year, tmdbId }: Candidate): boolean {
  if (movie.type !== type) return false;
  // Two known IDs settle it. Older titles have none, so compare title and year.
  if (movie.tmdbId !== undefined && tmdbId !== null) return movie.tmdbId === tmdbId;
  return title.trim() !== "" && year !== "" && movie.year === year && fold(movie.title) === fold(title);
}

/**
 * The title already on the list that `candidate` would duplicate. If there
 * are several: one still to watch, otherwise the last one watched.
 */
export function findDuplicate(movies: Movie[], candidate: Candidate): Movie | undefined {
  const same = movies.filter((movie) => isSame(movie, candidate));
  return (
    same.find((movie) => !isWatched(movie)) ??
    same.sort((a, b) => (b.watchedDate ?? 0) - (a.watchedDate ?? 0))[0]
  );
}
