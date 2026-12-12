import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { updateMovie } from "../services/movies";
import { clearTmdbCache } from "../services/tmdb";
import type { Movie } from "../types";
import FilmPage from "./FilmPage";

const cuckoo: Movie = {
  key: "cuckoo",
  type: "movie",
  title: "One Flew Over the Cuckoo's Nest",
  year: "1975",
  runtime: 133,
  genres: [18, 35],
  language: "en",
  description: "A petty criminal fakes insanity…",
  trailerUrl: "https://www.youtube.com/embed/abc",
  notes: "Dad recommended it",
  samHasSeen: true,
};
const watched: Movie = { key: "kane", type: "movie", title: "Citizen Kane", watchedDate: new Date(2026, 11, 11, 20).getTime() };
const bare: Movie = { key: "bare", type: "movie", title: "Bare" };
const byKey: Record<string, Movie> = { cuckoo, kane: watched, bare };

vi.mock("../services/movies", () => ({
  subscribeOne: (key: string, onChange: (movie: Movie | null) => void) => {
    onChange(byKey[key] ?? null);
    return () => {};
  },
  updateMovie: vi.fn(() => Promise.resolve()),
}));

const replies: Record<string, unknown> = {
  "/3/genre/movie/list": { genres: [{ id: 18, name: "Drama" }, { id: 35, name: "Comedy" }] },
  "/3/configuration/languages": [{ iso_639_1: "en", english_name: "English" }],
};

beforeEach(() => {
  vi.mocked(updateMovie).mockClear();
  vi.setSystemTime(new Date(2026, 11, 12, 10));
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL) => {
      const body = replies[new URL(String(input)).pathname];
      return body ? { ok: true, status: 200, json: async () => body } : { ok: false, status: 404, json: async () => ({}) };
    }),
  );
});

afterEach(() => {
  vi.useRealTimers();
  clearTmdbCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const open = (path: string, state?: unknown) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: path, state }]}>
      <Routes>
        <Route path="/movie/:id" element={<FilmPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe("Film page", () => {
  it("shows the facts, description, notes and links", async () => {
    open("/movie/cuckoo");
    expect(screen.getByRole("heading", { level: 1, name: cuckoo.title })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Drama, Comedy")).toBeInTheDocument());
    const facts = [...document.querySelectorAll("dl > div")].map((row) => row.textContent);
    expect(facts).toEqual(["YEAR1975", "TIME2h 13m", "GENREDrama, Comedy", "LANGEnglish"]);
    expect(screen.getByText(cuckoo.description!)).toBeInTheDocument();
    expect(screen.getByText("Dad recommended it")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/movie/cuckoo/edit");
    expect(screen.getByRole("link", { name: "Watchlist" })).toHaveAttribute("href", "/movies");
  });

  it("goes back to the list it was opened from", () => {
    open("/movie/cuckoo", { from: "/watched?type=tv" });
    expect(screen.getByRole("link", { name: "Watchlist" })).toHaveAttribute("href", "/watched?type=tv");
  });

  it("leaves out unknown facts, the description and the trailer", () => {
    open("/movie/bare");
    expect(document.querySelectorAll("dl > div")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Play trailer" })).not.toBeInTheDocument();
    expect(screen.getByText("No notes yet")).toBeInTheDocument();
  });

  it("marks as watched with today's date", async () => {
    const user = userEvent.setup();
    open("/movie/cuckoo");
    await user.click(screen.getByRole("button", { name: "Mark as watched" }));
    expect(updateMovie).toHaveBeenCalledWith("cuckoo", { watchedDate: expect.any(Number) });
    const { watchedDate } = vi.mocked(updateMovie).mock.calls[0][1];
    expect(new Date(watchedDate!).toDateString()).toBe("Sat Dec 12 2026");
  });

  it("shows when it was watched; Undo removes the date", async () => {
    const user = userEvent.setup();
    open("/movie/kane");
    expect(screen.getByText(/Watched · Fri 11 Dec$/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mark as watched" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(updateMovie).toHaveBeenCalledWith("kane", { watchedDate: null });
  });

  it("toggles who has seen it", async () => {
    const user = userEvent.setup();
    open("/movie/cuckoo");
    const sam = screen.getByRole("button", { name: "Sam" });
    expect(sam).toHaveAttribute("aria-pressed", "true");
    await user.click(sam);
    expect(updateMovie).toHaveBeenLastCalledWith("cuckoo", { samHasSeen: false });
    await user.click(screen.getByRole("button", { name: "Maya" }));
    expect(updateMovie).toHaveBeenLastCalledWith("cuckoo", { mayaHasSeen: true });
  });

  it("tells you when saving fails", async () => {
    const user = userEvent.setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(updateMovie).mockRejectedValueOnce(new Error("offline"));
    open("/movie/cuckoo");
    await user.click(screen.getByRole("button", { name: "Mark as watched" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save");
  });

  it("loads the trailer only after Play is pressed", async () => {
    const user = userEvent.setup();
    open("/movie/cuckoo");
    expect(document.querySelector("iframe")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Play trailer" }));
    const frame = screen.getByTitle(`${cuckoo.title} trailer`);
    expect(frame).toHaveAttribute("src", "https://www.youtube.com/embed/abc?autoplay=1");
  });

  it("says so when the title doesn't exist", () => {
    open("/movie/nope");
    expect(screen.getByText(/isn't on the watchlist/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
  });
});
