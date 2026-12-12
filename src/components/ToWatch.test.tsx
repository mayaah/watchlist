import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearTmdbCache } from "../services/tmdb";
import type { Movie } from "../types";
import AsMember from "../test/AsMember";
import ToWatch from "./ToWatch";

vi.mock("../services/auth", () => ({ signInWithGoogle: vi.fn(), signOut: vi.fn() }));

// Push keys, so titles have a date added: Kane is the newest, Good Morning the oldest.
const KANE = "-NZHaKM2QOSqJ5-sweG9";
const JEANNE = "-NT0Ujcs4aVLgWIFWCOi";
const MORNING = "-NT067fwdggg-Ow7Gx_T";

const movies: Movie[] = [
  { key: KANE, type: "movie", title: "Citizen Kane", year: "1941", runtime: 119, genres: [18, 9648], mayaHasSeen: true },
  { key: JEANNE, type: "movie", title: "Jeanne Dielman", year: "1975", runtime: 202, genres: [18] },
  { key: MORNING, type: "movie", title: "Good Morning", year: "1959", runtime: 94, genres: [35], samHasSeen: true },
  { key: "seen", type: "movie", title: "Already Seen", year: "2000", watchedDate: 1_700_000_000_000 },
  { key: "flea", type: "tv", title: "Fleabag", year: "2016", runtime: 26, genres: [35] },
];

vi.mock("../services/movies", () => ({
  subscribeAll: (onChange: (list: Movie[]) => void) => {
    onChange(movies);
    return () => {};
  },
}));

const genreLists: Record<string, unknown> = {
  "/3/genre/movie/list": { genres: [{ id: 18, name: "Drama" }, { id: 35, name: "Comedy" }, { id: 9648, name: "Mystery" }] },
  "/3/genre/tv/list": { genres: [{ id: 35, name: "Comedy" }] },
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL) => {
      const body = genreLists[new URL(String(input)).pathname];
      return body ? { ok: true, status: 200, json: async () => body } : { ok: false, status: 404, json: async () => ({}) };
    }),
  );
});

afterEach(() => {
  localStorage.clear();
  clearTmdbCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Where() {
  const location = useLocation();
  return <div data-testid="where">{location.pathname + location.search}</div>;
}

const renderAt = (url = "/movies") =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/movies" element={<><ToWatch /><Where /></>} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
    { wrapper: AsMember },
  );

const titles = () =>
  within(screen.getByRole("main")).queryAllByRole("link").map((row) => row.querySelector("div div")?.textContent);

describe("To watch", () => {
  it("shows unwatched films with their details, tags and live counts", async () => {
    renderAt();
    expect(titles()).toEqual(["Citizen Kane", "Jeanne Dielman", "Good Morning"]);
    expect(screen.getByText("3 FILMS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "To watch 3" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Watched 1" })).toBeInTheDocument();
    expect(await screen.findByText("1941 · 1h 59m · Drama")).toBeInTheDocument();

    const kane = screen.getByRole("link", { name: /Citizen Kane/ });
    expect(kane).toHaveAttribute("href", `/movie/${KANE}`);
    expect(within(kane).getByText("Maya's seen it")).toBeInTheDocument();
    expect(within(screen.getByRole("link", { name: /Jeanne/ })).getByText("New to both")).toBeInTheDocument();
  });

  it("switches between films and TV, and keeps the choice in the URL and tab links", async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(screen.getByRole("button", { name: "TV" }));

    expect(screen.getByRole("button", { name: "TV" })).toHaveAttribute("aria-pressed", "true");
    expect(titles()).toEqual(["Fleabag"]);
    expect(screen.getByRole("link", { name: "To watch 1" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Watched 0" })).toHaveAttribute("href", "/watched?type=tv");
    expect(screen.getByTestId("where")).toHaveTextContent("/movies?type=tv");
    expect(screen.getByRole("link", { name: "Add a TV show" })).toHaveAttribute("href", "/add?type=tv");
  });

  it("searches titles", async () => {
    const user = userEvent.setup();
    renderAt();
    await user.type(screen.getByRole("searchbox", { name: "Search to watch" }), "jeanne");
    expect(titles()).toEqual(["Jeanne Dielman"]);

    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("Nothing matches that filter.")).toBeInTheDocument();
  });

  it("filters with single-select chips; tapping the active chip clears it", async () => {
    const user = userEvent.setup();
    renderAt();
    const chip = (name: string) => screen.getByRole("button", { name });

    await user.click(chip("Under 2 hours"));
    expect(chip("Under 2 hours")).toHaveAttribute("aria-pressed", "true");
    expect(titles()).toEqual(["Citizen Kane", "Good Morning"]);

    await user.click(chip("New to both")); // replaces the other chip
    expect(chip("Under 2 hours")).toHaveAttribute("aria-pressed", "false");
    expect(titles()).toEqual(["Jeanne Dielman"]);

    await user.click(chip("Sam hasn't seen"));
    expect(titles()).toEqual(["Citizen Kane", "Jeanne Dielman"]);
    await user.click(chip("Maya hasn't seen"));
    expect(titles()).toEqual(["Jeanne Dielman", "Good Morning"]);

    await user.click(chip("Maya hasn't seen"));
    expect(titles()).toHaveLength(3);
  });

  it("filters by a genre picked from the Genre menu", async () => {
    const user = userEvent.setup();
    renderAt();
    await waitFor(() => expect(screen.getByText("1941 · 1h 59m · Drama")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Genre ▾" }));
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["Comedy", "Drama", "Mystery"]);
    await user.click(screen.getByRole("menuitem", { name: "Comedy" }));

    expect(titles()).toEqual(["Good Morning"]);
    await user.click(screen.getByRole("button", { name: "Comedy ▾" }));
    expect(titles()).toHaveLength(3);
  });

  it("sorts from the sheet, and remembers the choice", async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt();
    // Newest first by default, with the date added on each row.
    expect(within(screen.getByRole("link", { name: /Good Morning/ })).getByText("ADDED")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sort: Recently added" }));
    const sheet = await screen.findByRole("dialog", { name: "Sort by" });
    expect(within(sheet).getAllByRole("radio")).toHaveLength(5);
    expect(within(sheet).getByRole("radio", { name: /Recently added/ })).toBeChecked();
    await user.click(within(sheet).getByRole("radio", { name: /Shortest first/ }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(titles()).toEqual(["Good Morning", "Citizen Kane", "Jeanne Dielman"]);
    expect(screen.queryByText("ADDED")).not.toBeInTheDocument();

    unmount();
    renderAt();
    expect(screen.getByRole("button", { name: "Sort: Shortest" })).toBeInTheDocument();
    expect(titles()).toEqual(["Good Morning", "Citizen Kane", "Jeanne Dielman"]);
  });

  it("closes the sort sheet from the backdrop without changing anything", async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(screen.getByRole("button", { name: "Sort: Recently added" }));
    await user.click(await screen.findByRole("button", { name: "Close sort options" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(titles()).toEqual(["Citizen Kane", "Jeanne Dielman", "Good Morning"]);
  });

  it("shuffle picks from the titles currently shown", async () => {
    const user = userEvent.setup();
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    renderAt();
    await user.click(screen.getByRole("button", { name: "New to both" }));
    await user.click(screen.getByRole("button", { name: "Pick a random film" }));
    expect(screen.getByTestId("where")).toHaveTextContent(`/movie/${JEANNE}`);
  });
});
