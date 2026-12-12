export const MEDIA_TYPES = {
  MOVIE: "movie",
  TV: "tv",
} as const;

export type MediaType = (typeof MEDIA_TYPES)[keyof typeof MEDIA_TYPES];

/** The two members; also their keys in the database. */
export type Person = "sam" | "maya";

export const PERSON_NAMES: Record<Person, string> = { sam: "Sam", maya: "Maya" };

export const isPerson = (value: unknown): value is Person => value === "sam" || value === "maya";

/**
 * A title on the watchlist, as stored under /movies/<key> in Firebase.
 *
 * Optional fields really can be missing: Firebase drops empty arrays and
 * empty values, and older entries were saved before some fields existed.
 */
export interface Movie {
  /** Firebase push key; not stored in the record itself. */
  key: string;
  type: MediaType;
  title: string;
  description?: string;
  /** TMDB genre IDs (the movie and TV genre lists use different IDs). */
  genres?: number[];
  /** ISO 639-1 language code, e.g. "en". */
  language?: string;
  year?: string;
  /** Minutes; for TV, the average episode length. */
  runtime?: number;
  fullPosterUrl?: string;
  trailerUrl?: string;
  notes?: string;
  /** Who added it; missing on titles from before sign-in. */
  addedBy?: Person;
  samHasSeen?: boolean;
  mayaHasSeen?: boolean;
  /** When it was marked as watched, in milliseconds since the epoch. */
  watchedDate?: number;
}

/** The fields written to Firebase when creating or updating a title. */
export type MovieInput = Omit<Movie, "key">;
