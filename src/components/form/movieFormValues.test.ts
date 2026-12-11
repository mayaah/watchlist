import { describe, expect, it } from "vitest";
import type { Movie } from "../../types";
import { toFormValues, toMovieInput, toMovieWrite } from "./movieFormValues";

const kane: Movie = {
  key: "k",
  type: "tv",
  title: "Citizen Kane",
  year: "1941",
  genres: [18],
  language: "en",
  runtime: 119,
  samHasSeen: true,
  notes: "",
};

describe("movie form values", () => {
  it("round-trips an existing title, keeping its type (B5)", () => {
    const values = toFormValues(kane);
    expect(values.type).toBe("tv");
    expect(values.runtime).toBe("119");
    expect(toMovieWrite(values)).toMatchObject({ type: "tv", title: "Citizen Kane", runtime: 119, genres: [18] });
  });

  it("turns cleared fields into null so an update removes them", () => {
    const values = { ...toFormValues(kane), runtime: "", year: " ", genres: [], notes: "" };
    const write = toMovieWrite(values);
    expect(write.runtime).toBeNull();
    expect(write.year).toBeNull();
    expect(write.genres).toBeNull();
    expect(write.notes).toBeNull();
  });

  it("drops empty fields entirely when creating", () => {
    const input = toMovieInput({ ...toFormValues(), title: "  Alien ", runtime: "117" });
    expect(input).toEqual({ type: "movie", title: "Alien", runtime: 117, samHasSeen: false, mayaHasSeen: false });
  });

  it("stores the runtime as a number, never as text or []", () => {
    expect(toMovieWrite({ ...toFormValues(), runtime: "abc" }).runtime).toBeNull();
    expect(toMovieWrite({ ...toFormValues(), runtime: "90" }).runtime).toBe(90);
  });
});
