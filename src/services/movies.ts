import {
  type DataSnapshot,
  type Unsubscribe,
  child,
  onValue,
  push,
  ref,
  remove as removeRef,
  update as updateRef,
} from "firebase/database";
import { database } from "../firebase";
import { isPerson, MEDIA_TYPES, type MediaType, type Movie, type MovieInput, PEOPLE, type Person, type Ratings } from "../types";

const moviesRef = ref(database, "movies");

/** Numbers can be stored as strings (e.g. typed into the form); normalize. */
function toNumber(value: unknown): number | undefined {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function toText(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function toRatings(value: unknown): Ratings | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const ratings: Ratings = {};
  for (const person of PEOPLE) {
    const stars = toNumber((value as Record<string, unknown>)[person]);
    if (stars !== undefined) ratings[person] = stars;
  }
  return ratings;
}

/**
 * Convert a /movies/<key> snapshot into a Movie. This is the one place that
 * deals with what's actually in the database: missing fields stay undefined,
 * and numbers saved as strings are converted.
 */
export function toMovie(snapshot: DataSnapshot): Movie {
  const data = (snapshot.val() ?? {}) as Record<string, unknown>;
  const type: MediaType = data.type === MEDIA_TYPES.TV ? MEDIA_TYPES.TV : MEDIA_TYPES.MOVIE;
  const genres = Array.isArray(data.genres)
    ? data.genres.map(Number).filter(Number.isFinite)
    : undefined;

  return {
    key: snapshot.key ?? "",
    type,
    title: toText(data.title) ?? "",
    tmdbId: toNumber(data.tmdbId),
    description: toText(data.description),
    genres,
    language: toText(data.language),
    year: data.year === undefined || data.year === null ? undefined : String(data.year),
    runtime: toNumber(data.runtime),
    fullPosterUrl: toText(data.fullPosterUrl),
    trailerUrl: toText(data.trailerUrl),
    notes: toText(data.notes),
    addedBy: isPerson(data.addedBy) ? data.addedBy : undefined,
    samHasSeen: data.samHasSeen === true,
    mayaHasSeen: data.mayaHasSeen === true,
    ratings: toRatings(data.ratings),
    watchingSince: toNumber(data.watchingSince),
    watchedDate: toNumber(data.watchedDate),
  };
}

/** Call `onChange` with every title now and whenever the list changes. */
export function subscribeAll(
  onChange: (movies: Movie[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onValue(
    moviesRef,
    (snapshot) => {
      const movies: Movie[] = [];
      snapshot.forEach((childSnapshot) => {
        movies.push(toMovie(childSnapshot));
      });
      onChange(movies);
    },
    onError,
  );
}

/** Call `onChange` with one title (or null if it doesn't exist) and on every change. */
export function subscribeOne(
  key: string,
  onChange: (movie: Movie | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onValue(
    child(moviesRef, key),
    (snapshot) => onChange(snapshot.exists() ? toMovie(snapshot) : null),
    onError,
  );
}

/** Firebase rejects `undefined` values, so drop them before writing. */
function withoutUndefined<T extends object>(data: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}

/** Add a title; resolves to its new key. */
export async function createMovie(data: MovieInput): Promise<string> {
  const newRef = await push(moviesRef, withoutUndefined(data));
  return newRef.key ?? "";
}

/**
 * Fields to change on a title. `null` removes a field (e.g. a runtime that was
 * cleared in the form); `undefined` / missing leaves it unchanged.
 */
export type MovieUpdate = { [K in keyof Omit<MovieInput, "ratings">]?: MovieInput[K] | null };

export function updateMovie(key: string, data: MovieUpdate): Promise<void> {
  return updateRef(child(moviesRef, key), withoutUndefined(data));
}

/**
 * Set one person's rating, or clear it with `null`. Writes only their own
 * value, so it can't overwrite the other rating.
 */
export function setRating(key: string, person: Person, stars: number | null): Promise<void> {
  return updateRef(child(moviesRef, key), { [`ratings/${person}`]: stars });
}

export function removeMovie(key: string): Promise<void> {
  return removeRef(child(moviesRef, key));
}
