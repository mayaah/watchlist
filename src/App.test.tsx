import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { clearTmdbCache } from "./services/tmdb";

// Never talk to the real Firebase database from tests: replace the movies
// service with one that immediately reports two titles.
vi.mock("./services/movies", () => {
  const movies = [
    { key: "a", type: "movie", title: "Alien" },
    { key: "b", type: "tv", title: "Severance" },
  ];
  return {
    subscribeAll: (onChange: (list: typeof movies) => void) => {
      onChange(movies);
      return () => {};
    },
    subscribeOne: (key: string, onChange: (movie: unknown) => void) => {
      onChange(movies.find((m) => m.key === key) ?? null);
      return () => {};
    },
    createMovie: vi.fn(),
    updateMovie: vi.fn(),
    removeMovie: vi.fn(),
  };
});

// Fake TMDB responses for the Add page.
async function fakeTmdbFetch(input: string | URL) {
  const url = String(input);
  const body = url.includes("/genre/")
    ? { genres: [{ id: 28, name: "Action" }] }
    : url.includes("/configuration/languages")
      ? [{ iso_639_1: "en", english_name: "English" }]
      : url.includes("/search/movie")
        ? { results: [{ id: 348, title: "Alien", release_date: "1979-05-25" }] }
        : { images: { secure_base_url: "https://image.tmdb.org/t/p/" } };
  return { ok: true, json: async () => body };
}

afterEach(() => {
  clearTmdbCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("App", () => {
  it("opens on the To watch list", async () => {
    vi.stubGlobal("fetch", vi.fn(fakeTmdbFetch));
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Watchlist" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /To watch/ })).toHaveAttribute("aria-current", "page");
    expect(await screen.findByRole("link", { name: /Alien/ })).toBeInTheDocument();
    expect(screen.queryByText("Severance")).not.toBeInTheDocument(); // TV is behind the Films/TV switch
  });

  it("renders the Add page and its TMDB search without looping", async () => {
    // Guards against render loops on the form, which React reports as
    // "Maximum update depth exceeded" (the old search-box library had one on
    // React 19). Throwing from the error log aborts a loop, so the test fails
    // instead of hanging the runner.
    vi.spyOn(console, "error").mockImplementation((message) => {
      if (String(message).includes("Maximum update depth")) {
        throw new Error("Render loop: Maximum update depth exceeded");
      }
    });
    vi.stubGlobal("fetch", vi.fn(fakeTmdbFetch));

    render(
      <MemoryRouter initialEntries={["/add"]}>
        <App />
      </MemoryRouter>,
    );

    const search = screen.getByPlaceholderText("Search for a movie");
    fireEvent.focus(search);
    fireEvent.change(search, { target: { value: "alien" } });
    expect(await screen.findByText("Alien (1979)")).toBeInTheDocument();
  });
});
