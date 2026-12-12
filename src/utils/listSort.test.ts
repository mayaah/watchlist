import { expect, it } from "vitest";
import type { Movie } from "../types";
import { isListSort, sortMovies } from "./listSort";

const movie = (key: string, title: string, year?: string, runtime?: number): Movie => ({ key, type: "movie", title, year, runtime });
// Real push keys: Apr 2023, Jul 2023; and one that isn't a push key.
const kane = movie("-NT0Ujcs4aVLgWIFWCOi", "Citizen Kane", "1941", 119);
const amour = movie("-NZHaKM2QOSqJ5-sweG9", "Vive L'Amour", "1994", 118);
const alien = movie("not-a-push-key", "Alien");
const list = [kane, alien, amour];

it.each([
  ["newest", [amour, kane, alien]],
  ["oldest", [kane, amour, alien]],
  ["shortest", [amour, kane, alien]],
  ["year", [kane, amour, alien]],
  ["title", [alien, kane, amour]],
] as const)("sorts by %s, with unknown values last", (sort, expected) => {
  expect(sortMovies(list, sort)).toEqual(expected);
  expect(list).toEqual([kane, alien, amour]); // not changed in place
});

it("sorts ties by title", () => {
  const b = movie("b", "B", "2000");
  const a = movie("a", "A", "2000");
  expect(sortMovies([b, a], "year")).toEqual([a, b]);
});

it("recognizes saved sort values", () => {
  expect(isListSort("year")).toBe(true);
  expect(isListSort("loudest")).toBe(false);
  expect(isListSort(null)).toBe(false);
});
