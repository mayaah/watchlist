import type { MovieUpdate } from "../../services/movies";
import type { MediaType, Movie, MovieInput } from "../../types";
import { toEmbedUrl } from "../../utils/youtube";

/** What the form edits: every text input is a string, so "" means empty. */
export interface MovieFormValues {
  type: MediaType;
  title: string;
  /** The search result it was filled in from, if any. */
  tmdbId: number | null;
  year: string;
  description: string;
  genres: number[];
  language: string;
  runtime: string;
  samHasSeen: boolean;
  mayaHasSeen: boolean;
  fullPosterUrl: string;
  trailerUrl: string;
  notes: string;
}

/** Values for editing a title, or a blank form of the given type. */
export function toFormValues(movie?: Movie, type: MediaType = "movie"): MovieFormValues {
  return {
    type: movie?.type ?? type,
    title: movie?.title ?? "",
    tmdbId: movie?.tmdbId ?? null,
    year: movie?.year ?? "",
    description: movie?.description ?? "",
    genres: movie?.genres ?? [],
    language: movie?.language ?? "",
    runtime: movie?.runtime === undefined ? "" : String(movie.runtime),
    samHasSeen: movie?.samHasSeen ?? false,
    mayaHasSeen: movie?.mayaHasSeen ?? false,
    fullPosterUrl: movie?.fullPosterUrl ?? "",
    trailerUrl: movie?.trailerUrl ?? "",
    notes: movie?.notes ?? "",
  };
}

const textOrNull = (value: string) => (value.trim() === "" ? null : value.trim());

/**
 * The database write for the form's values. Empty fields become null, which
 * removes them on update (and is simply left out on create), so clearing a
 * field in the form really clears it.
 */
export function toMovieWrite(values: MovieFormValues): MovieUpdate & Pick<MovieInput, "type" | "title"> {
  const runtime = Number(values.runtime);
  return {
    type: values.type,
    title: values.title.trim(),
    tmdbId: values.tmdbId,
    year: textOrNull(values.year),
    description: textOrNull(values.description),
    genres: values.genres.length > 0 ? values.genres : null,
    language: textOrNull(values.language),
    runtime: values.runtime.trim() !== "" && Number.isFinite(runtime) && runtime > 0 ? runtime : null,
    samHasSeen: values.samHasSeen,
    mayaHasSeen: values.mayaHasSeen,
    fullPosterUrl: textOrNull(values.fullPosterUrl),
    trailerUrl: textOrNull(toEmbedUrl(values.trailerUrl)),
    notes: textOrNull(values.notes),
  };
}

/** For creating a title: drop the nulls (there's nothing to remove yet). */
export function toMovieInput(values: MovieFormValues): MovieInput {
  return Object.fromEntries(
    Object.entries(toMovieWrite(values)).filter(([, value]) => value !== null),
  ) as unknown as MovieInput;
}
