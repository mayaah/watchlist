import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setRating, updateMovie } from "../services/movies";
import { clearTmdbCache } from "../services/tmdb";
import type { Movie } from "../types";
import AsMember from "../test/AsMember";
import { pickServices } from "../test/fakeServices";
import FilmPage from "./FilmPage";

vi.mock("../services/auth", () => ({ signInWithGoogle: vi.fn(), signOut: vi.fn() }));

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
  ratings: { sam: 4.5, maya: 3 },
};
const watched: Movie = { key: "kane", type: "movie", title: "Citizen Kane", watchedDate: new Date(2026, 11, 11, 20).getTime() };
const bare: Movie = { key: "bare", type: "movie", title: "Bare" };
const ALIEN = "-NZHaKM2QOSqJ5-sweG9"; // a real push key: added 1 Jul 2023
const heat: Movie = { key: "heat", type: "movie", title: "Heat", watchingSince: new Date(2026, 11, 8, 20).getTime() };
const byKey: Record<string, Movie> = {
  heat,
  both: { ...heat, key: "both", watchedDate: new Date(2026, 11, 10, 20).getTime() },
  cuckoo,
  kane: watched,
  bare,
  [ALIEN]: { key: ALIEN, type: "movie", title: "Alien", tmdbId: 348, addedBy: "sam" },
};

vi.mock("../services/movies", () => ({
  subscribeOne: (key: string, onChange: (movie: Movie | null) => void) => {
    onChange(byKey[key] ?? null);
    return () => {};
  },
  updateMovie: vi.fn(() => Promise.resolve()),
  setRating: vi.fn(() => Promise.resolve()),
}));

const replies: Record<string, unknown> = {
  "/3/genre/movie/list": { genres: [{ id: 18, name: "Drama" }, { id: 35, name: "Comedy" }] },
  "/3/search/movie": { results: [{ id: 510, title: "One Flew Over the Cuckoo's Nest", release_date: "1975-11-19" }] },
  "/3/movie/510/watch/providers": {
    results: { GB: { link: "https://www.themoviedb.org/movie/510/watch", free: [{ provider_id: 73, provider_name: "Tubi TV" }], flatrate: [{ provider_id: 11, provider_name: "MUBI" }], buy: [{ provider_id: 2, provider_name: "Sky Store" }] } },
  },
  "/3/movie/348/watch/providers": { results: {} },
  "/3/configuration/languages": [{ iso_639_1: "en", english_name: "English" }],
};

beforeEach(() => {
  vi.mocked(updateMovie).mockClear();
  vi.mocked(setRating).mockClear();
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

const open = (path: string, state?: unknown, options: { visitor?: boolean } = {}) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: path, state }]}>
      <Routes>
        <Route path="/movie/:id" element={<FilmPage />} />
      </Routes>
    </MemoryRouter>,
    { wrapper: options.visitor ? undefined : AsMember },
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
    expect(screen.getByRole("link", { name: "To watch" })).toHaveAttribute("href", "/movies");
  });

  it("goes back to the list it was opened from", () => {
    open("/movie/cuckoo", { from: "/watched?type=tv" });
    expect(screen.getByRole("link", { name: "Watched" })).toHaveAttribute("href", "/watched?type=tv");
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
    await user.click(screen.getByRole("button", { name: "Watched" }));
    expect(updateMovie).toHaveBeenCalledWith("cuckoo", { watchedDate: expect.any(Number) });
    const { watchedDate } = vi.mocked(updateMovie).mock.calls[0][1];
    expect(new Date(watchedDate!).toDateString()).toBe("Sat Dec 12 2026");
  });

  it("shows when it was watched; Undo removes the date", async () => {
    const user = userEvent.setup();
    open("/movie/kane");
    expect(screen.getByText("Fri 11 Dec")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /watch/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(updateMovie).toHaveBeenCalledWith("kane", { watchedDate: null });
  });

  it("starts watching, can change the start date, and stops", async () => {
    const user = userEvent.setup();
    const { unmount } = open("/movie/cuckoo");
    await user.click(screen.getByRole("button", { name: "Start watching" }));
    expect(updateMovie).toHaveBeenLastCalledWith("cuckoo", { watchingSince: expect.any(Number) });
    unmount();

    open("/movie/heat");
    expect(screen.getByText("Tue 8 Dec")).toHaveTextContent("since Tue 8 Dec");
    expect(screen.queryByRole("button", { name: "Start watching" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Change start date"), { target: { value: "2026-12-07" } });
    expect(updateMovie).toHaveBeenLastCalledWith("heat", { watchingSince: new Date(2026, 11, 7, 12).getTime() });
    await user.click(screen.getByRole("button", { name: "Stop" }));
    expect(updateMovie).toHaveBeenLastCalledWith("heat", { watchingSince: null });
  });

  it("keeps the start date once watched, so Undo goes back to Watching", async () => {
    const user = userEvent.setup();
    const { unmount } = open("/movie/heat");
    await user.click(screen.getByRole("button", { name: "Mark as watched" }));
    expect(updateMovie).toHaveBeenLastCalledWith("heat", { watchedDate: expect.any(Number) });
    unmount();

    open("/movie/both");
    expect(screen.getByText("Thu 10 Dec")).toBeInTheDocument();
    expect(screen.queryByText(/since/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(updateMovie).toHaveBeenLastCalledWith("both", { watchedDate: null });
  });

  it("changes the watched date, but not to a future one", () => {
    open("/movie/kane");
    const input = screen.getByLabelText("Change watched date");
    expect(input).toHaveValue("2026-12-11");
    expect(input).toHaveAttribute("max", "2026-12-12"); // today

    fireEvent.change(input, { target: { value: "2026-12-13" } });
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.change(input, { target: { value: "2026-12-11" } }); // the same day
    expect(updateMovie).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "2026-12-09" } });
    expect(updateMovie).toHaveBeenCalledWith("kane", { watchedDate: new Date(2026, 11, 9, 12).getTime() });
  });

  it("shows when a title was added, and by whom", () => {
    open(`/movie/${ALIEN}`);
    expect(screen.getByText("1 Jul 2023 · Sam")).toBeInTheDocument();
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
    await user.click(screen.getByRole("button", { name: "Watched" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save");
  });

  it("shows ratings once watched or seen; you can only change your own", () => {
    const { unmount } = open("/movie/bare");
    expect(screen.queryByRole("region", { name: "Ratings" })).not.toBeInTheDocument();
    unmount();

    open("/movie/cuckoo");
    expect(screen.getByRole("img", { name: "Sam: 4.5 out of 5 stars" })).toBeInTheDocument();
    const mine = screen.getAllByRole("slider");
    expect(mine).toHaveLength(1);
    expect(mine[0]).toHaveAttribute("aria-valuenow", "3");
    fireEvent.keyDown(mine[0], { key: "ArrowRight" });
    expect(setRating).toHaveBeenCalledWith("cuckoo", "maya", 3.5);
  });

  it("invites you to rate, and says when the other hasn't", () => {
    open("/movie/kane");
    expect(screen.getByText("Tap to rate")).toBeInTheDocument();
    expect(screen.getByText("Not rated yet")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear your rating" })).not.toBeInTheDocument();
  });

  it("lists where to watch it, looking up older titles by title and year", async () => {
    open("/movie/cuckoo");
    const card = within(screen.getByRole("region", { name: "Where to watch" }));
    expect(card.getByRole("status", { name: "Loading streaming services" })).toBeInTheDocument();
    const rows = await card.findAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual(["TTubi TVFree", "MMUBISubscription", "£BuySky Store"]);

    pickServices(11); // ours go first
    expect(card.getAllByRole("listitem").map((row) => row.textContent)).toEqual(["MMUBISubscriptionOurs", "TTubi TVFree", "£BuySky Store"]);
    expect(card.getByRole("link", { name: "See all options" })).toHaveAttribute("href", "https://www.themoviedb.org/movie/510/watch");
    expect(card.getByText("JustWatch")).toBeInTheDocument();
    expect(updateMovie).not.toHaveBeenCalled();
  });

  it("says when it isn't streaming here, and hides the card when it can't be looked up", async () => {
    const { unmount } = open(`/movie/${ALIEN}`);
    expect(await screen.findByText("Not streaming in the UK")).toBeInTheDocument();
    unmount();
    open("/movie/bare"); // no year or TMDB ID
    await waitFor(() => expect(screen.queryByRole("region", { name: "Where to watch" })).not.toBeInTheDocument());
  });

  it("loads the trailer only after Play is pressed", async () => {
    const user = userEvent.setup();
    open("/movie/cuckoo");
    expect(document.querySelector("iframe")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Play trailer" }));
    const frame = screen.getByTitle(`${cuckoo.title} trailer`);
    expect(frame).toHaveAttribute("src", "https://www.youtube.com/embed/abc?autoplay=1");
  });

  it("shows visitors the same page without any controls", async () => {
    const user = userEvent.setup();
    const { unmount } = open("/movie/cuckoo", undefined, { visitor: true });
    expect(screen.getByText("Dad recommended it")).toBeInTheDocument();
    expect(screen.getByText("SEEN BEFORE").parentElement).toHaveTextContent(/^SEEN BEFORESam$/); // Maya hasn't
    expect(screen.getByRole("img", { name: "Maya: 3 out of 5 stars" })).toBeInTheDocument();
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual([
      "Sign in to edit",
      "Play trailer",
    ]);
    await user.click(screen.getByRole("button", { name: "Sign in to edit" }));
    expect(await screen.findByRole("dialog", { name: "Sign in" })).toBeInTheDocument();
    unmount();

    open("/movie/kane", undefined, { visitor: true });
    expect(screen.getByText(/Watched · Fri 11 Dec$/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Change watched date")).not.toBeInTheDocument();
    expect(screen.queryByText("SEEN BEFORE")).not.toBeInTheDocument();
    expect(screen.getByText("No notes.")).toBeInTheDocument();
  });

  it("shows visitors that it's being watched", () => {
    open("/movie/heat", undefined, { visitor: true });
    expect(screen.getByText(/Watching · since Tue 8 Dec$/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /watch|stop/i })).not.toBeInTheDocument();
  });

  it("says so when the title doesn't exist", () => {
    open("/movie/nope");
    expect(screen.getByText(/isn't on the watchlist/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
  });
});
