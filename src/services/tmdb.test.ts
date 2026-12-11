import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearTmdbCache,
  getGenres,
  getPosterUrl,
  getRuntime,
  getTrailerUrl,
  searchTitles,
} from "./tmdb";

/** Stub fetch with a handler that maps a request path to a JSON body. */
function stubTmdb(handler: (url: URL) => unknown) {
  const fetchMock = vi.fn(async (input: string | URL) => {
    const url = new URL(String(input));
    return { ok: true, status: 200, json: async () => handler(url) };
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => clearTmdbCache());
afterEach(() => vi.unstubAllGlobals());

describe("searchTitles", () => {
  it("URL-encodes the query and unifies movie fields", async () => {
    const fetchMock = stubTmdb(() => ({
      results: [
        { id: 1, title: "Tom & Jerry", release_date: "2021-02-11", genre_ids: [16], original_language: "en", poster_path: "/p.jpg" },
      ],
    }));

    const results = await searchTitles("movie", "Tom & Jerry #1");

    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.pathname).toBe("/3/search/movie");
    expect(url.searchParams.get("query")).toBe("Tom & Jerry #1");
    expect(results).toEqual([
      { id: 1, title: "Tom & Jerry", year: "2021", overview: "", genreIds: [16], language: "en", posterPath: "/p.jpg" },
    ]);
  });

  it("uses TV field names for TV results", async () => {
    stubTmdb(() => ({ results: [{ id: 2, name: "Severance", first_air_date: "2022-02-17" }] }));
    const [result] = await searchTitles("tv", "severance");
    expect(result.title).toBe("Severance");
    expect(result.year).toBe("2022");
  });

  it("doesn't call TMDB for an empty query", async () => {
    const fetchMock = stubTmdb(() => ({ results: [] }));
    expect(await searchTitles("movie", "  ")).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("getRuntime", () => {
  it("averages TV episode run times", async () => {
    stubTmdb(() => ({ episode_run_time: [50, 60] }));
    expect(await getRuntime("tv", 1)).toBe(55);
  });

  it("falls back to the last episode when episode_run_time is empty", async () => {
    stubTmdb(() => ({ episode_run_time: [], last_episode_to_air: { runtime: 42 } }));
    expect(await getRuntime("tv", 1)).toBe(42);
  });

  it("returns undefined when TMDB has no runtime at all", async () => {
    stubTmdb(() => ({ episode_run_time: [], last_episode_to_air: null }));
    expect(await getRuntime("tv", 1)).toBeUndefined();
  });
});

describe("getTrailerUrl", () => {
  it("prefers an official YouTube trailer", async () => {
    stubTmdb(() => ({
      results: [
        { key: "teaser", site: "YouTube", type: "Teaser" },
        { key: "vimeo", site: "Vimeo", type: "Trailer", official: true },
        { key: "fan", site: "YouTube", type: "Trailer", official: false },
        { key: "official", site: "YouTube", type: "Trailer", official: true },
      ],
    }));
    expect(await getTrailerUrl("movie", 1)).toBe("https://www.youtube.com/embed/official");
  });

  it("returns undefined when there are no YouTube videos", async () => {
    stubTmdb(() => ({ results: [{ key: "v", site: "Vimeo", type: "Trailer" }] }));
    expect(await getTrailerUrl("movie", 1)).toBeUndefined();
  });
});

describe("caching", () => {
  it("fetches genres once per media type", async () => {
    const fetchMock = stubTmdb(() => ({ genres: [{ id: 28, name: "Action" }] }));
    await getGenres("movie");
    await getGenres("movie");
    await getGenres("tv");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("builds poster URLs from the HTTPS image base", async () => {
    stubTmdb(() => ({ images: { secure_base_url: "https://image.tmdb.org/t/p/" } }));
    expect(await getPosterUrl("/p.jpg")).toBe("https://image.tmdb.org/t/p/w500/p.jpg");
    expect(await getPosterUrl(null)).toBeUndefined();
  });
});
