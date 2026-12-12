import { TMDB_API_BASE, TMDB_API_KEY } from "../config";
import type { MediaType, Movie } from "../types";
import { fold } from "../utils/listFilters";
import { type PaidOffers, type RawOffers, type RawProvider, toPaidOffers, toWatchOffers, type WatchOffer } from "../utils/watchOffers";

/** A movie or TV search result, with TMDB's movie/TV field names unified. */
export interface TmdbSearchResult {
  id: number;
  title: string;
  /** Four-digit release (or first-air) year, if TMDB has a date. */
  year?: string;
  overview: string;
  genreIds: number[];
  /** ISO 639-1 code of the original language, e.g. "en". */
  language: string;
  posterPath: string | null;
}

export interface WhereToWatch {
  /** Free, or included in a subscription. */
  offers: WatchOffer[];
  paid?: PaidOffers;
  /** TMDB's page with links to each service. */
  link?: string;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbLanguage {
  iso_639_1: string;
  english_name: string;
}

// --- Raw TMDB response shapes (only the fields we use) ---------------------

interface RawSearchResult {
  id: number;
  title?: string; // movies
  name?: string; // TV
  release_date?: string; // movies
  first_air_date?: string; // TV
  overview?: string;
  genre_ids?: number[];
  original_language?: string;
  poster_path?: string | null;
}

interface RawMovieDetails {
  runtime?: number | null;
}

interface RawTvDetails {
  episode_run_time?: number[];
  last_episode_to_air?: { runtime?: number | null } | null;
  next_episode_to_air?: { runtime?: number | null } | null;
}

interface RawVideo {
  key: string;
  site: string;
  type: string;
  official?: boolean;
}

// --- Fetching ---------------------------------------------------------------

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<T> {
  const url = new URL(`${TMDB_API_BASE}${path}`);
  // URLSearchParams encodes values, so queries like "Tom & Jerry" are safe.
  url.search = new URLSearchParams({
    api_key: TMDB_API_KEY,
    language: "en-US",
    ...params,
  }).toString();

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`TMDB request failed: ${response.status} ${path}`);
  }
  return (await response.json()) as T;
}

/**
 * Cache a promise per key so data that never changes (genres, languages,
 * image config) is fetched once per visit. Failed requests aren't cached.
 */
const cache = new Map<string, Promise<unknown>>();

function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  let promise = cache.get(key) as Promise<T> | undefined;
  if (!promise) {
    promise = load();
    cache.set(key, promise);
    promise.catch(() => cache.delete(key));
  }
  return promise;
}

/** Only for tests. */
export function clearTmdbCache(): void {
  cache.clear();
}

// --- Public API ---------------------------------------------------------------

function yearOf(date: string | undefined): string | undefined {
  return date && /^\d{4}/.test(date) ? date.slice(0, 4) : undefined;
}

export async function searchTitles(
  type: MediaType,
  query: string,
  year?: string,
): Promise<TmdbSearchResult[]> {
  if (!query.trim()) return [];

  const data = await tmdbFetch<{ results?: RawSearchResult[] }>(
    `/search/${type}`,
    { query, page: "1", ...(year && { [type === "movie" ? "primary_release_year" : "first_air_date_year"]: year }) },
  );
  return (data.results ?? []).map((r) => ({
    id: r.id,
    title: (type === "movie" ? r.title : r.name) ?? "",
    year: yearOf(type === "movie" ? r.release_date : r.first_air_date),
    overview: r.overview ?? "",
    genreIds: r.genre_ids ?? [],
    language: r.original_language ?? "",
    posterPath: r.poster_path ?? null,
  }));
}

/** The TMDB ID for an exact title and year, or undefined if there's no match. */
export function findTitleId(type: MediaType, title: string, year: string | undefined): Promise<number | undefined> {
  if (!year) return Promise.resolve(undefined);
  return cached(`id:${type}:${year}:${title}`, async () => {
    const results = await searchTitles(type, title, year);
    // If several match, the first is the best known one.
    return results.find((r) => r.year === year && fold(r.title) === fold(title))?.id;
  });
}

/** Where a title can be watched in the UK. The data comes from JustWatch, which must be credited. */
export function getWhereToWatch(type: MediaType, id: number): Promise<WhereToWatch> {
  return cached(`watch:${type}:${id}`, async () => {
    const data = await tmdbFetch<{ results?: Record<string, RawOffers & { link?: string }> }>(`/${type}/${id}/watch/providers`);
    const uk = data.results?.GB ?? {};
    return { offers: toWatchOffers(uk), paid: toPaidOffers(uk), link: uk.link };
  });
}

/**
 * Where to watch a title on our list, or null if it isn't found on TMDB.
 * Titles from before IDs were saved are looked up by title and year.
 */
export async function lookUpWhereToWatch({
  type,
  title,
  year,
  tmdbId,
}: Pick<Movie, "type" | "title" | "year" | "tmdbId">): Promise<WhereToWatch | null> {
  const id = tmdbId ?? (await findTitleId(type, title, year));
  return id === undefined ? null : getWhereToWatch(type, id);
}

/** UK streaming services: provider ID -> logo path. */
export function getServiceLogos(): Promise<Record<number, string | null>> {
  return cached("serviceLogos", async () => {
    const data = await tmdbFetch<{ results?: RawProvider[] }>("/watch/providers/movie", { watch_region: "GB" });
    return Object.fromEntries((data.results ?? []).map((p) => [p.provider_id, p.logo_path ?? null]));
  });
}

/**
 * Runtime in minutes. For TV, the average episode length; TMDB often leaves
 * episode_run_time empty, so fall back to the latest/next episode's runtime.
 */
export async function getRuntime(
  type: MediaType,
  id: number,
): Promise<number | undefined> {
  if (type === "movie") {
    const movie = await tmdbFetch<RawMovieDetails>(`/movie/${id}`);
    return movie.runtime ?? undefined;
  }

  const tv = await tmdbFetch<RawTvDetails>(`/tv/${id}`);
  const runTimes = tv.episode_run_time ?? [];
  if (runTimes.length > 0) {
    return Math.round(runTimes.reduce((a, b) => a + b, 0) / runTimes.length);
  }
  return (
    tv.last_episode_to_air?.runtime ?? tv.next_episode_to_air?.runtime ?? undefined
  );
}

/** YouTube embed URL for the best trailer, or undefined if there is none. */
export async function getTrailerUrl(
  type: MediaType,
  id: number,
): Promise<string | undefined> {
  const data = await tmdbFetch<{ results?: RawVideo[] }>(`/${type}/${id}/videos`);
  const youtube = (data.results ?? []).filter((v) => v.site === "YouTube");
  const best =
    youtube.find((v) => v.type === "Trailer" && v.official) ??
    youtube.find((v) => v.type === "Trailer") ??
    youtube[0];
  return best ? `https://www.youtube.com/embed/${best.key}` : undefined;
}

export function getGenres(type: MediaType): Promise<TmdbGenre[]> {
  return cached(`genres:${type}`, async () => {
    const data = await tmdbFetch<{ genres?: TmdbGenre[] }>(`/genre/${type}/list`);
    return data.genres ?? [];
  });
}

/** Genre ID -> name, e.g. { 28: "Action" }. */
export async function getGenreNames(
  type: MediaType,
): Promise<Record<number, string>> {
  const genres = await getGenres(type);
  return Object.fromEntries(genres.map((g) => [g.id, g.name]));
}

export function getLanguages(): Promise<TmdbLanguage[]> {
  return cached("languages", () =>
    tmdbFetch<TmdbLanguage[]>("/configuration/languages"),
  );
}

/** ISO 639-1 code -> English name, e.g. { en: "English" }. */
export async function getLanguageNames(): Promise<Record<string, string>> {
  const languages = await getLanguages();
  return Object.fromEntries(languages.map((l) => [l.iso_639_1, l.english_name]));
}

function getImageBaseUrl(): Promise<string> {
  return cached("imageBaseUrl", async () => {
    const config = await tmdbFetch<{ images: { secure_base_url: string } }>(
      "/configuration",
    );
    return config.images.secure_base_url;
  });
}

/** Full poster URL for a TMDB poster path, or undefined if there's no poster. */
export async function getPosterUrl(
  posterPath: string | null,
  size = "w500",
): Promise<string | undefined> {
  if (!posterPath) return undefined;
  return `${await getImageBaseUrl()}${size}${posterPath}`;
}
