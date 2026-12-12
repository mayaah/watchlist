import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMovie, removeMovie, updateMovie } from "../services/movies";
import { clearTmdbCache } from "../services/tmdb";
import type { Movie } from "../types";
import AsMember from "../test/AsMember";
import AddFilm from "./AddFilm";
import EditFilm from "./EditFilm";

const kane: Movie = { key: "kane", type: "movie", title: "Citizen Kane", genres: [9648, 18], language: "en", runtime: 119 };
const severance: Movie = { key: "sev", type: "tv", title: "Severance", genres: [10765], language: "en", runtime: 55 };
// Added 1 Jul 2023, going by its push key.
const obscure: Movie = { key: "-NZHaKM2QOSqJ5-sweG9", type: "movie", title: "Obscure Film", year: "2001" };
const alien: Movie = { key: "alien", type: "movie", title: "Alien", year: "1979", watchedDate: new Date(2026, 11, 9, 12).getTime() };
const heat: Movie = { key: "heat", type: "movie", title: "Heat", year: "1995", watchingSince: new Date(2026, 11, 8, 12).getTime() };
const byKey: Record<string, Movie> = { kane, sev: severance };

vi.mock("../services/movies", () => ({
  subscribeOne: (key: string, onChange: (movie: Movie | null) => void) => {
    onChange(byKey[key] ?? null);
    return () => {};
  },
  subscribeAll: (onChange: (movies: Movie[]) => void) => {
    onChange([kane, severance, obscure, alien, heat]);
    return () => {};
  },
  createMovie: vi.fn(() => Promise.resolve("new-key")),
  updateMovie: vi.fn(() => Promise.resolve()),
  removeMovie: vi.fn(() => Promise.resolve()),
}));

// A small fake TMDB.
const replies: Record<string, unknown> = {
  "/3/configuration": { images: { secure_base_url: "https://image.tmdb.org/t/p/" } },
  "/3/configuration/languages": [
    { iso_639_1: "fr", english_name: "French" },
    { iso_639_1: "en", english_name: "English" },
  ],
  "/3/genre/movie/list": { genres: [{ id: 18, name: "Drama" }, { id: 28, name: "Action" }, { id: 9648, name: "Mystery" }] },
  "/3/genre/tv/list": { genres: [{ id: 18, name: "Drama" }, { id: 10765, name: "Sci-Fi & Fantasy" }] },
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
  vi.mocked(createMovie).mockClear();
  vi.mocked(updateMovie).mockClear();
  vi.mocked(removeMovie).mockClear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL) => {
      const path = new URL(String(input)).pathname;
      if (!(path in replies)) return { ok: false, status: 404, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => replies[path] };
    }),
  );
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Where() {
  const { pathname, search, state } = useLocation();
  return <div data-testid="where">{pathname + search + (state ? ` from ${state.from}` : "")}</div>;
}

const open = (url: string, state?: unknown) => {
  const [pathname, search = ""] = url.split("?");
  return render(
    <MemoryRouter initialEntries={[{ pathname, search: search && `?${search}`, state }]}>
      <Routes>
        <Route path="/add" element={<AddFilm />} />
        <Route path="/movie/:id/edit" element={<EditFilm />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
    { wrapper: AsMember },
  );
};

const value = (label: string) => (screen.getByLabelText(label) as HTMLInputElement).value;
const genres = () =>
  within(screen.getByRole("group", { name: "GENRES" }))
    .queryAllByRole("button", { name: /^Remove / })
    .map((b) => b.getAttribute("aria-label")!.replace("Remove ", ""));

describe("Add", () => {
  it("fills everything in from a search result and saves it", async () => {
    const user = userEvent.setup();
    open("/add");

    await user.type(screen.getByPlaceholderText("Search for a film"), "alien");
    await user.click(await screen.findByRole("option", { name: "Alien (1979)" }));

    expect(await screen.findByText("Filled in")).toBeInTheDocument();
    expect(await screen.findByText("1979 · 1h 57m · Action")).toBeInTheDocument();
    expect(value("TITLE")).toBe("Alien");
    expect(value("YEAR")).toBe("1979");
    expect(value("RUNTIME (MINS)")).toBe("117");
    expect(value("POSTER URL")).toBe("https://image.tmdb.org/t/p/w500/alien.jpg");
    expect(value("TRAILER URL")).toBe("https://www.youtube.com/embed/trailer348");
    expect(genres()).toEqual(["Action"]);
    await waitFor(() => expect(value("LANGUAGE")).toBe("English"));

    await user.click(screen.getByRole("button", { name: /^Maya/ }));
    await user.type(screen.getByLabelText("Notes"), "Sam suggested it");
    await user.click(screen.getByRole("button", { name: "Add to watchlist" }));

    expect(createMovie).toHaveBeenCalledWith({
      type: "movie",
      title: "Alien",
      tmdbId: 348,
      year: "1979",
      description: "In space…",
      genres: [28],
      language: "en",
      runtime: 117, // a number, not "117"
      samHasSeen: false,
      mayaHasSeen: true,
      fullPosterUrl: "https://image.tmdb.org/t/p/w500/alien.jpg",
      trailerUrl: "https://www.youtube.com/embed/trailer348",
      notes: "Sam suggested it",
      addedBy: "maya", // who's signed in
    });
    expect(await screen.findByTestId("where")).toHaveTextContent("/movies");
  });

  it("still fills in the rest when TMDB has no trailer or poster", async () => {
    const user = userEvent.setup();
    open("/add");
    await user.type(screen.getByPlaceholderText("Search for a film"), "obscure");
    await user.click(await screen.findByRole("option", { name: "Obscure Film (2001)" }));
    await waitFor(() => expect(value("RUNTIME (MINS)")).toBe("90"));
    expect(value("TITLE")).toBe("Obscure Film");
    expect(value("TRAILER URL")).toBe("");
    expect(value("POSTER URL")).toBe("");
  });

  it("warns about a title already on To watch, but still adds it", async () => {
    const user = userEvent.setup();
    open("/add");
    await user.type(screen.getByPlaceholderText("Search for a film"), "obscure");
    await user.click(await screen.findByRole("option", { name: "Obscure Film (2001)" }));
    expect(await screen.findByText("Already on To watch")).toBeInTheDocument();
    expect(screen.getByText("Added 1 Jul 2023. You can still add it again.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Obscure Film" })).toHaveAttribute("href", `/movie/${obscure.key}`);

    await user.click(screen.getByRole("button", { name: "Add to watchlist" }));
    expect(createMovie).toHaveBeenCalledWith(expect.objectContaining({ title: "Obscure Film", tmdbId: 999 }));
  });

  it("warns about a watched title typed in by hand, for films only", async () => {
    const user = userEvent.setup();
    open("/add");
    await user.type(screen.getByLabelText("TITLE"), "alien");
    expect(screen.queryByText(/^Already/)).not.toBeInTheDocument(); // it could be a remake
    await user.type(screen.getByLabelText("YEAR"), "1979");
    expect(screen.getByText("Already watched · 9 Dec")).toBeInTheDocument();
    expect(screen.getByText("Watched 9 Dec 2026. You can still add it again.")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "TV" }));
    expect(screen.queryByText(/^Already/)).not.toBeInTheDocument();
  });

  it("warns about a title that's being watched", async () => {
    const user = userEvent.setup();
    open("/add");
    await user.type(screen.getByLabelText("TITLE"), "Heat");
    await user.type(screen.getByLabelText("YEAR"), "1995");
    expect(screen.getByText("Already watching")).toBeInTheDocument();
    expect(screen.getByText("Started 8 Dec 2026. You can still add it again.")).toBeInTheDocument();
  });

  it("forgets the search result when the title is changed by hand", async () => {
    const user = userEvent.setup();
    open("/add");
    await user.type(screen.getByPlaceholderText("Search for a film"), "alien");
    await user.click(await screen.findByRole("option", { name: "Alien (1979)" }));
    await screen.findByText("Filled in");
    await user.type(screen.getByLabelText("TITLE"), "s");
    // Waits: the search dropdown hides the rest of the page until it has closed.
    await user.click(await screen.findByRole("button", { name: "Add to watchlist" }));
    expect(vi.mocked(createMovie).mock.calls[0][0]).not.toHaveProperty("tmdbId");
  });

  it("needs a title, and only accepts digits for year and runtime", async () => {
    const user = userEvent.setup();
    open("/add");
    const save = screen.getByRole("button", { name: "Add to watchlist" });
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText("TITLE"), "Home movie");
    await user.type(screen.getByLabelText("YEAR"), "20x24");
    await user.type(screen.getByLabelText("RUNTIME (MINS)"), "1h30");
    expect(value("YEAR")).toBe("2024");
    expect(value("RUNTIME (MINS)")).toBe("130");
    expect(save).toBeEnabled();
  });

  it("turns a pasted YouTube link into one that plays in the page", async () => {
    const user = userEvent.setup();
    open("/add");
    await user.type(screen.getByLabelText("TITLE"), "X");
    await user.type(screen.getByLabelText("TRAILER URL"), "https://youtu.be/abc");
    await user.click(screen.getByRole("button", { name: "Add to watchlist" }));
    expect(createMovie).toHaveBeenCalledWith(expect.objectContaining({ trailerUrl: "https://www.youtube.com/embed/abc" }));
  });

  it("opens on TV from the TV list", async () => {
    const user = userEvent.setup();
    open("/add?type=tv");
    expect(screen.getByRole("radio", { name: "TV" })).toBeChecked();
    expect(screen.getByPlaceholderText("Search for a TV show")).toBeInTheDocument();
    expect(screen.getByLabelText("EPISODE (MINS)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cancel" })).toHaveAttribute("href", "/movies");
    await user.type(screen.getByLabelText("TITLE"), "Show");
    await user.click(screen.getByRole("button", { name: "Add to watchlist" }));
    expect(await screen.findByTestId("where")).toHaveTextContent("/movies");
  });

  it.each([
    ["movie", "tv"], // switches, so the new show is on screen
    ["all", "all"],
  ])("after adding a show, a list set to %s is set to %s", async (before, after) => {
    const user = userEvent.setup();
    localStorage.setItem("watchlist.view", before);
    open("/add?type=tv");
    await user.type(screen.getByLabelText("TITLE"), "Show");
    await user.click(screen.getByRole("button", { name: "Add to watchlist" }));
    await screen.findByTestId("where");
    expect(localStorage.getItem("watchlist.view")).toBe(after);
  });

  it("adds and removes genres, keeping film and TV genres apart", async () => {
    const user = userEvent.setup();
    open("/add");
    const add = async (name: string) => {
      await user.click(screen.getByRole("button", { name: "+ Add genre" }));
      await user.click(await screen.findByRole("menuitem", { name }));
    };
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    await add("Drama");
    await add("Action");
    expect(genres()).toEqual(["Drama", "Action"]);
    await user.click(screen.getByRole("button", { name: "Remove Drama" }));
    expect(genres()).toEqual(["Action"]);

    await user.click(screen.getByRole("radio", { name: "TV" }));
    expect(genres()).toEqual([]);
    await add("Sci-Fi & Fantasy");
    await user.click(screen.getByRole("radio", { name: "Film" }));
    await waitFor(() => expect(genres()).toEqual(["Action"]));
  });

  it("keeps the form and says so when saving fails", async () => {
    const user = userEvent.setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(createMovie).mockRejectedValueOnce(new Error("offline"));
    open("/add");
    await user.type(screen.getByLabelText("TITLE"), "X");
    await user.click(screen.getByRole("button", { name: "Add to watchlist" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save");
    expect(value("TITLE")).toBe("X");
    expect(screen.getByRole("button", { name: "Add to watchlist" })).toBeEnabled();
  });
});

describe("Edit", () => {
  const from = { from: "/watched" };

  it("shows the saved title and goes back to its page after saving", async () => {
    const user = userEvent.setup();
    open("/movie/kane/edit", from);
    expect(screen.getByRole("heading", { name: "Edit film" })).toBeInTheDocument();
    expect(value("TITLE")).toBe("Citizen Kane");
    await waitFor(() => expect(genres()).toEqual(["Mystery", "Drama"]));
    await waitFor(() => expect(value("LANGUAGE")).toBe("English"));
    expect(screen.getByRole("link", { name: "Cancel" })).toHaveAttribute("href", "/movie/kane");

    await user.clear(screen.getByLabelText("RUNTIME (MINS)"));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    // A cleared field is removed, not left at its old value.
    expect(updateMovie).toHaveBeenCalledWith("kane", expect.objectContaining({ title: "Citizen Kane", runtime: null, genres: [9648, 18] }));
    expect(await screen.findByTestId("where")).toHaveTextContent("/movie/kane from /watched");
  });

  it("keeps a TV show as TV, with TV genres (B5, B6)", async () => {
    const user = userEvent.setup();
    open("/movie/sev/edit");
    expect(screen.getByRole("heading", { name: "Edit show" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "TV" })).toBeChecked();
    expect(value("EPISODE (MINS)")).toBe("55");
    await waitFor(() => expect(genres()).toEqual(["Sci-Fi & Fantasy"])); // only in TMDB's TV list
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(updateMovie).toHaveBeenCalledWith("sev", expect.objectContaining({ type: "tv", title: "Severance" }));
  });

  it("replaces the language when you type; the list is alphabetical", async () => {
    const user = userEvent.setup();
    open("/movie/kane/edit");
    await waitFor(() => expect(value("LANGUAGE")).toBe("English"));
    await user.click(screen.getByLabelText("LANGUAGE"));
    expect((await screen.findAllByRole("option")).map((o) => o.textContent?.replace("✓", "").trim())).toEqual(["English", "French"]);
    await user.keyboard("fre");
    await user.click(await screen.findByRole("option", { name: /French/ }));
    expect(value("LANGUAGE")).toBe("French");
  });

  it("asks before deleting; then returns to the list it came from", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    open("/movie/kane/edit", from);

    await user.click(screen.getByRole("button", { name: "Delete from watchlist" }));
    expect(confirm).toHaveBeenCalledWith('Delete "Citizen Kane" from the watchlist?');
    expect(removeMovie).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Delete from watchlist" }));
    expect(removeMovie).toHaveBeenCalledWith("kane");
    expect(await screen.findByTestId("where")).toHaveTextContent("/watched");
  });
});
