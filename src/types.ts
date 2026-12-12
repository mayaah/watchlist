export const MEDIA_TYPES = {
  MOVIE: "movie",
  TV: "tv",
} as const;

export type MediaType = (typeof MEDIA_TYPES)[keyof typeof MEDIA_TYPES];

/** What the lists show: both films and TV, or one of them. */
export type ListView = "all" | MediaType;

/** The two members; also their keys in the database. */
export type Person = "sam" | "maya";

/** In the order they are always shown. */
export const PEOPLE: Person[] = ["sam", "maya"];

export const PERSON_NAMES: Record<Person, string> = { sam: "Sam", maya: "Maya" };

export const isPerson = (value: unknown): value is Person => value === "sam" || value === "maya";

/** Stars from 0.5 to 5, in halves. Someone who hasn't rated is missing. */
export type Ratings = Partial<Record<Person, number>>;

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
  /** Set when it was filled in from search; missing on older titles. */
  tmdbId?: number;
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
  /** Missing when nobody has rated it. Changed with `setRating`. */
  ratings?: Ratings;
  /**
   * When they started watching it, in milliseconds since the epoch. Kept once
   * it's watched, so undoing that puts it back under Watching.
   */
  watchingSince?: number;
  /** When it was marked as watched, in milliseconds since the epoch. */
  watchedDate?: number;
}

/** The fields written to Firebase when creating or updating a title. */
export type MovieInput = Omit<Movie, "key">;
