import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearTmdbCache } from "../services/tmdb";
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
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL) => {
      const path = new URL(String(input)).pathname;
      if (!(path in routes)) return { ok: false, status: 404, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => routes[path] };
    }),
  );
});

afterEach(() => vi.unstubAllGlobals());

const renderForm = (props: Record<string, unknown> = { isNew: true }) =>
  render(
    <MemoryRouter>
      <EditMovie {...props} />
    </MemoryRouter>,
  );

const field = (id: string) => document.getElementById(id) as HTMLInputElement;

describe("EditMovie search boxes", () => {
  it("fills the form from a TMDB search result", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByPlaceholderText("Search for a movie"), "alien");
    await user.click(await screen.findByRole("option", { name: "Alien (1979)" }));

    await waitFor(() => expect(field("title").value).toBe("Alien"));
    await waitFor(() => expect(field("runtime").value).toBe("117"));
    expect(field("year").value).toBe("1979");
    expect(field("posterUrl").value).toBe("https://image.tmdb.org/t/p/w500/alien.jpg");
    expect(field("trailerUrl").value).toBe("https://www.youtube.com/embed/trailer348");
    await waitFor(() => expect(field("genres").value).toBe("Action"));
    await waitFor(() => expect(field("language").value).toBe("English"));
  });

  it("still fills the form when TMDB has no trailer or poster", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByPlaceholderText("Search for a movie"), "obscure");
    await user.click(await screen.findByRole("option", { name: "Obscure Film (2001)" }));

    await waitFor(() => expect(field("title").value).toBe("Obscure Film"));
    await waitFor(() => expect(field("runtime").value).toBe("90"));
    expect(field("trailerUrl").value).toBe("");
    expect(field("posterUrl").value).toBe("");
  });

  it("shows an existing title's genres and language by name, and lets you add a genre", async () => {
    const user = userEvent.setup();
    renderForm({
      isNew: false,
      movie: { key: "k", type: "movie", title: "Citizen Kane", genres: [9648, 18], language: "fr" },
    });

    await waitFor(() => expect(field("genres").value).toBe("Mystery, Drama"));
    await waitFor(() => expect(field("language").value).toBe("French"));

    await user.click(field("genres"));
    await user.click(await screen.findByRole("option", { name: /Action/ }));
    await user.click(document.body); // close the list
    await waitFor(() => expect(field("genres").value).toBe("Mystery, Drama, Action"));
  });

  it("replaces an existing language when you type, instead of appending to it", async () => {
    const user = userEvent.setup();
    renderForm({ isNew: false, movie: { key: "k", type: "movie", title: "X", language: "en" } });
    await waitFor(() => expect(field("language").value).toBe("English"));

    await user.click(field("language"));
    await user.keyboard("fre");
    await user.click(await screen.findByRole("option", { name: /French/ }));
    expect(field("language").value).toBe("French");
  });

  it("lists languages alphabetically", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(field("language"));
    const options = await screen.findAllByRole("option");
    expect(options.map((o) => o.textContent?.replace("✓", "").trim())).toEqual(["English", "French"]);
  });
});
