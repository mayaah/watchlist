import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMovie, removeMovie, updateMovie } from "../services/movies";
import { clearTmdbCache } from "../services/tmdb";
import type { Movie } from "../types";
import AddMovie from "./AddMovie";
import EditMovie from "./EditMovie";

vi.mock("../services/movies", () => ({
  createMovie: vi.fn(() => Promise.resolve("new-key")),
  updateMovie: vi.fn(() => Promise.resolve()),
  removeMovie: vi.fn(() => Promise.resolve()),
}));

// A small fake TMDB.
const routes: Record<string, unknown> = {
  "/3/configuration": { images: { secure_base_url: "https://image.tmdb.org/t/p/" } },
  "/3/configuration/languages": [
    { iso_639_1: "fr", english_name: "French" },
    { iso_639_1: "en", english_name: "English" },
  ],
  "/3/genre/movie/list": {
    genres: [
      { id: 18, name: "Drama" },
      { id: 28, name: "Action" },
      { id: 9648, name: "Mystery" },
    ],
  },
  "/3/genre/tv/list": {
    genres: [
      { id: 18, name: "Drama" },
      { id: 10765, name: "Sci-Fi & Fantasy" },
    ],
  },
  "/3/search/movie": {
    results: [
      { id: 348, title: "Alien", release_date: "1979-05-25", genre_ids: [28], original_language: "en", poster_path: "/alien.jpg", overview: "In space…" },
      { id: 999, title: "Obscure Film", release_date: "2001-01-01", genre_ids: [18], original_language: "fr", poster_path: null, overview: "" },
    ],
  },
  "/3/movie/348": { runtime: 117 },
  "/3/movie/348/videos": { results: [{ key: "trailer348", site: "YouTube", type: "Trailer", official: true }] },
  "/3/movie/999": { runtime: 90 },
  "/3/movie/999/videos": { results: [] },
};

beforeEach(() => {
  clearTmdbCache();
  vi.clearAllMocks();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL) => {
      const path = new URL(String(input)).pathname;
      if (!(path in routes)) return { ok: false, status: 404, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => routes[path] };
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const inRouter = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);
const field = (id: string) => document.getElementById(id) as HTMLInputElement;
const kane: Movie = { key: "kane", type: "movie", title: "Citizen Kane", genres: [9648, 18], language: "fr", runtime: 119 };
const severance: Movie = { key: "sev", type: "tv", title: "Severance", genres: [10765], language: "en", runtime: 55 };

describe("Add form", () => {
  it("fills the form from a TMDB search result and saves it", async () => {
    const user = userEvent.setup();
    inRouter(<AddMovie />);

    await user.type(screen.getByPlaceholderText("Search for a movie"), "alien");
    await user.click(await screen.findByRole("option", { name: "Alien (1979)" }));

    await waitFor(() => expect(field("runtime").value).toBe("117"));
    expect(field("title").value).toBe("Alien");
    expect(field("year").value).toBe("1979");
    expect(field("posterUrl").value).toBe("https://image.tmdb.org/t/p/w500/alien.jpg");
    expect(field("trailerUrl").value).toBe("https://www.youtube.com/embed/trailer348");
    await waitFor(() => expect(field("genres").value).toBe("Action"));
    await waitFor(() => expect(field("language").value).toBe("English"));

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(createMovie).toHaveBeenCalledWith({
      type: "movie",
      title: "Alien",
      year: "1979",
      description: "In space…",
      genres: [28],
      language: "en",
      runtime: 117, // a number, not "117"
      samHasSeen: false,
      mayaHasSeen: false,
      fullPosterUrl: "https://image.tmdb.org/t/p/w500/alien.jpg",
      trailerUrl: "https://www.youtube.com/embed/trailer348",
    });
    expect(await screen.findByText("You submitted successfully!")).toBeInTheDocument();
  });

  it("still fills the form when TMDB has no trailer or poster", async () => {
    const user = userEvent.setup();
    inRouter(<AddMovie />);

    await user.type(screen.getByPlaceholderText("Search for a movie"), "obscure");
    await user.click(await screen.findByRole("option", { name: "Obscure Film (2001)" }));

    await waitFor(() => expect(field("runtime").value).toBe("90"));
    expect(field("title").value).toBe("Obscure Film");
    expect(field("trailerUrl").value).toBe("");
    expect(field("posterUrl").value).toBe("");
  });

  it("can't be submitted without a title", () => {
    inRouter(<AddMovie />);
    expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
  });

  it("lists languages alphabetically", async () => {
    const user = userEvent.setup();
    inRouter(<AddMovie />);
    await user.click(field("language"));
    const options = await screen.findAllByRole("option");
    expect(options.map((o) => o.textContent?.replace("✓", "").trim())).toEqual(["English", "French"]);
  });
});

describe("Edit form", () => {
  it("shows an existing title's genres and language by name, and lets you add a genre", async () => {
    const user = userEvent.setup();
    inRouter(<EditMovie movie={kane} />);

    await waitFor(() => expect(field("genres").value).toBe("Mystery, Drama"));
    await waitFor(() => expect(field("language").value).toBe("French"));

    await user.click(field("genres"));
    await user.click(await screen.findByRole("option", { name: /Action/ }));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(field("genres").value).toBe("Mystery, Drama, Action"));
  });

  it("replaces an existing language when you type, instead of appending to it", async () => {
    const user = userEvent.setup();
    inRouter(<EditMovie movie={{ ...kane, language: "en" }} />);
    await waitFor(() => expect(field("language").value).toBe("English"));

    await user.click(field("language"));
    await user.keyboard("fre");
    await user.click(await screen.findByRole("option", { name: /French/ }));
    expect(field("language").value).toBe("French");
  });

  it("keeps a TV show as TV, with TV genres and the episode runtime label (B5, B6)", async () => {
    inRouter(<EditMovie movie={severance} />);

    expect(screen.getByRole("radio", { name: "TV" })).toBeChecked();
    expect(screen.getByPlaceholderText("Search for a TV show")).toBeInTheDocument();
    expect(screen.getByLabelText("Average Episode Run Time")).toHaveValue(55);
    // 10765 only exists in TMDB's TV genre list
    await waitFor(() => expect(field("genres").value).toBe("Sci-Fi & Fantasy"));
  });

  it("saves the type it was edited as", async () => {
    const user = userEvent.setup();
    inRouter(<EditMovie movie={severance} />);
    await user.click(screen.getByRole("button", { name: "Update" }));
    expect(updateMovie).toHaveBeenCalledWith("sev", expect.objectContaining({ type: "tv", title: "Severance" }));
  });

  it("removes a runtime that was cleared, instead of keeping the old one", async () => {
    const user = userEvent.setup();
    inRouter(<EditMovie movie={kane} />);
    await user.clear(field("runtime"));
    await user.click(screen.getByRole("button", { name: "Update" }));
    expect(updateMovie).toHaveBeenCalledWith("kane", expect.objectContaining({ runtime: null }));
  });

  it("asks before deleting, and does nothing if you cancel", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    inRouter(<EditMovie movie={kane} />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(confirm).toHaveBeenCalledWith('Delete "Citizen Kane" from the watchlist?');
    expect(removeMovie).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(removeMovie).toHaveBeenCalledWith("kane");
  });
});
