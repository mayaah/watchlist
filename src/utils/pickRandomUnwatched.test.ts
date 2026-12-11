import { describe, expect, it } from "vitest";
import type { Movie } from "../types";
import { pickRandomUnwatched } from "./pickRandomUnwatched";

const movie = (key: string, watchedDate?: number): Movie => ({
  key,
  type: "movie",
  title: key,
  watchedDate,
});

describe("pickRandomUnwatched", () => {
  const list = [movie("a"), movie("seen", 1700000000000), movie("b"), movie("c")];

  it("only ever picks unwatched titles", () => {
    // random() values spanning the whole [0, 1) range
    for (const r of [0, 0.2, 0.34, 0.5, 0.67, 0.99]) {
      expect(pickRandomUnwatched(list, () => r)?.key).not.toBe("seen");
    }
  });

  it("can pick every unwatched title", () => {
    const picks = [0, 0.4, 0.8].map((r) => pickRandomUnwatched(list, () => r)?.key);
    expect(picks).toEqual(["a", "b", "c"]);
  });

  it("returns undefined when everything has been watched", () => {
    expect(pickRandomUnwatched([movie("seen", 1)])).toBeUndefined();
    expect(pickRandomUnwatched([])).toBeUndefined();
  });
});
