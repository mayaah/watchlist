import type { DataSnapshot } from "firebase/database";
import { describe, expect, it } from "vitest";
import { toMovie } from "./movies";

/** Just enough of a DataSnapshot for toMovie. */
function snapshot(key: string, val: unknown): DataSnapshot {
  return { key, val: () => val } as unknown as DataSnapshot;
}

describe("toMovie", () => {
  it("maps a complete record", () => {
    const movie = toMovie(
      snapshot("k1", {
        type: "tv",
        title: "Severance",
        description: "Office drama",
        genres: [18, 9648],
        language: "en",
        year: "2022",
        runtime: 55,
        fullPosterUrl: "https://image.tmdb.org/p.jpg",
        trailerUrl: "https://www.youtube.com/embed/x",
        notes: "S2!",
        addedBy: "maya",
        samHasSeen: true,
        mayaHasSeen: false,
        watchedDate: 1700000000000,
      }),
    );
    expect(movie).toEqual({
      key: "k1",
      type: "tv",
      title: "Severance",
      description: "Office drama",
      genres: [18, 9648],
      language: "en",
      year: "2022",
      runtime: 55,
      fullPosterUrl: "https://image.tmdb.org/p.jpg",
      trailerUrl: "https://www.youtube.com/embed/x",
      notes: "S2!",
      addedBy: "maya",
      samHasSeen: true,
      mayaHasSeen: false,
      watchedDate: 1700000000000,
    });
  });

  it("leaves missing fields undefined (Firebase drops empty arrays)", () => {
    const movie = toMovie(snapshot("k2", { title: "Alien" }));
    expect(movie.type).toBe("movie");
    expect(movie.genres).toBeUndefined();
    expect(movie.watchedDate).toBeUndefined();
    expect(movie.runtime).toBeUndefined();
    expect(movie.samHasSeen).toBe(false);
  });

  it("reads ratings, leaving out whoever hasn't rated", () => {
    expect(toMovie(snapshot("k4", { title: "X", ratings: { sam: 4.5 } })).ratings).toEqual({ sam: 4.5 });
    expect(toMovie(snapshot("k5", { title: "X" })).ratings).toBeUndefined();
  });

  it("converts numbers that were saved as strings from the form", () => {
    const movie = toMovie(snapshot("k3", { title: "X", runtime: "117", year: 1979 }));
    expect(movie.runtime).toBe(117);
    expect(movie.year).toBe("1979");
  });

  it("treats an empty or invalid runtime as unknown", () => {
    expect(toMovie(snapshot("k4", { runtime: "" })).runtime).toBeUndefined();
    expect(toMovie(snapshot("k5", { runtime: [] })).runtime).toBeUndefined();
  });
});
