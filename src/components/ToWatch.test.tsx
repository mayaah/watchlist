import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { updateMovie } from "../services/movies";
import { clearTmdbCache } from "../services/tmdb";
import type { Movie } from "../types";
import AsMember from "../test/AsMember";
import { pickServices } from "../test/fakeServices";
import ToWatch from "./ToWatch";

vi.mock("../services/auth", () => ({ signInWithGoogle: vi.fn(), signOut: vi.fn() }));

// Push keys, so titles have a date added: Kane is the newest, Good Morning the oldest.
const KANE = "-NZHaKM2QOSqJ5-sweG9";
const JEANNE = "-NT0Ujcs4aVLgWIFWCOi";
const MORNING = "-NT067fwdggg-Ow7Gx_T";

const initial: Movie[] = [
  { key: KANE, type: "movie", title: "Citizen Kane", year: "1941", runtime: 119, genres: [18, 9648], mayaHasSeen: true },
  { key: JEANNE, type: "movie", title: "Jeanne Dielman", year: "1975", runtime: 202, genres: [18] },
  { key: MORNING, type: "movie", title: "Good Morning", year: "1959", runtime: 94, genres: [35], samHasSeen: true },
  { key: "seen", type: "movie", title: "Already Seen", year: "2000", watchedDate: 1_700_000_000_000 },
  { key: "flea", type: "tv", title: "Fleabag", year: "2016", runtime: 26, genres: [35] },
];

let movies = initial;
const heat: Movie = { key: "heat", type: "movie", title: "Heat", year: "1995", runtime: 170, watchingSince: new Date(2023, 3, 16).getTime() };
const horses: Movie = { key: "horses", type: "tv", title: "Slow Horses", year: "2022", watchingSince: new Date(2023, 3, 15).getTime() };

vi.mock("../services/movies", () => ({
  subscribeAll: (onChange: (list: Movie[]) => void) => {
    onChange(movies);
    return () => {};
  },
  updateMovie: vi.fn(() => Promise.resolve()),
}));

// Kane is on iPlayer, Good Morning on Netflix; Jeanne Dielman can only be rented.
const provider = (provider_id: number) => [{ provider_id, provider_name: `Service ${provider_id}` }];
const genreLists: Record<string, unknown> = {
  "/3/search/movie": {
    results: [
      { id: 1, title: "Citizen Kane", release_date: "1941-04-17" },
      { id: 2, title: "Jeanne Dielman", release_date: "1975-05-14" },
      { id: 3, title: "Good Morning", release_date: "1959-05-12" },
    ],
  },
  "/3/movie/1/watch/providers": { results: { GB: { free: provider(38) } } },
  "/3/movie/2/watch/providers": { results: { GB: { rent: provider(38) } } },
  "/3/movie/3/watch/providers": { results: { GB: { flatrate: provider(8) } } },
  "/3/genre/movie/list": { genres: [{ id: 18, name: "Drama" }, { id: 35, name: "Comedy" }, { id: 9648, name: "Mystery" }] },
  "/3/genre/tv/list": { genres: [{ id: 35, name: "Comedy" }] },
};

beforeEach(() => {
  localStorage.setItem("watchlist.view", "movie");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL) => {
      const body = genreLists[new URL(String(input)).pathname];
      return body ? { ok: true, status: 200, json: async () => body } : { ok: false, status: 404, json: async () => ({}) };
    }),
  );
});

afterEach(() => {
  movies = initial;
  vi.mocked(updateMovie).mockClear();
  vi.useRealTimers();
  localStorage.clear();
  clearTmdbCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function Where() {
  const location = useLocation();
  return <div data-testid="where">{location.pathname + location.search}</div>;
}

const renderAt = (url = "/movies", wrapper: typeof AsMember | undefined = AsMember) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/movies" element={<><ToWatch /><Where /></>} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
    { wrapper },
  );

const titles = () =>
  within(screen.getByRole("main")).queryAllByRole("link").map((row) => row.querySelector("div div")?.textContent);

describe("To watch", () => {
  it("shows unwatched films with their details, tags and live counts", async () => {
    renderAt();
    expect(titles()).toEqual(["Citizen Kane", "Jeanne Dielman", "Good Morning"]);
    expect(screen.getByRole("heading", { name: "UP NEXT · 3" })).toBeInTheDocument();
    expect(screen.queryByText(/WATCHING NOW/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "To watch 3" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Watched 1" })).toBeInTheDocument();
    expect(await screen.findByText("1941 · 1h 59m · Drama")).toBeInTheDocument();

    const kane = screen.getByRole("link", { name: /Citizen Kane/ });
    expect(kane).toHaveAttribute("href", `/movie/${KANE}`);
    expect(within(kane).getByText("Maya's seen it")).toBeInTheDocument();
    expect(within(screen.getByRole("link", { name: /Jeanne/ })).getByText("New to both")).toBeInTheDocument();
  });

  it("starts with films and TV together, marking the TV titles", async () => {
    localStorage.clear();
    renderAt();
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    expect(titles()).toEqual(["Citizen Kane", "Jeanne Dielman", "Good Morning", "Fleabag"]);
    expect(screen.getByRole("link", { name: "To watch 4" })).toBeInTheDocument();
    expect(within(screen.getByRole("link", { name: /Fleabag/ })).getByText("TV")).toBeInTheDocument();
    expect(within(screen.getByRole("link", { name: /Citizen Kane/ })).queryByText("FILM")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Add a film or TV show" })).toHaveAttribute("href", "/add");
    expect(screen.getByRole("button", { name: "Pick a random title" })).toBeEnabled();
    expect(await screen.findByText("2016 · 26m · Comedy")).toBeInTheDocument();
  });

  it("switches between films and TV, and remembers the choice", async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt();
    await user.click(screen.getByRole("button", { name: "TV" }));

    expect(screen.getByRole("button", { name: "TV" })).toHaveAttribute("aria-pressed", "true");
    expect(titles()).toEqual(["Fleabag"]);
    expect(within(screen.getByRole("main")).queryByText("TV")).not.toBeInTheDocument(); // no label needed
    expect(screen.getByRole("link", { name: "To watch 1" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Watched 0" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Add a TV show" })).toHaveAttribute("href", "/add?type=tv");

    unmount();
    renderAt();
    expect(titles()).toEqual(["Fleabag"]);
  });

  it("keeps the filter when switching, except for a genre", async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(screen.getByRole("button", { name: "Under 2 hours" }));
    await user.click(screen.getByRole("button", { name: "All" }));
    expect(titles()).toEqual(["Citizen Kane", "Good Morning", "Fleabag"]);

    await screen.findByText("2016 · 26m · Comedy");
    await user.click(screen.getByRole("button", { name: "Genre ▾" }));
    await user.click(screen.getByRole("menuitem", { name: "Comedy" }));
    expect(titles()).toEqual(["Good Morning", "Fleabag"]);
    await user.click(screen.getByRole("button", { name: "Films" }));
    expect(titles()).toHaveLength(3);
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

  it("filters to what's on our services, checking only when tapped; shuffle respects it", async () => {
    const user = userEvent.setup();
    pickServices(38);
    renderAt();
    const lookups = () => vi.mocked(fetch).mock.calls.filter(([url]) => String(url).includes("/watch/providers")).length;
    expect(lookups()).toBe(0);

    await user.click(screen.getByRole("button", { name: "On our services" }));
    const chip = await screen.findByRole("button", { name: "On our services · 1" });
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(titles()).toEqual(["Citizen Kane"]); // renting doesn't count
    expect(lookups()).toBe(3);

    pickServices(38, 8); // ticked on the other phone
    expect(titles()).toEqual(["Citizen Kane", "Good Morning"]);

    await user.click(screen.getByRole("button", { name: "On our services · 2" }));
    expect(titles()).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "On our services" }));
    expect(lookups()).toBe(3); // remembered
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    await user.click(screen.getByRole("button", { name: "Pick a random film" }));
    expect(screen.getByTestId("where")).toHaveTextContent(`/movie/${MORNING}`);
  });

  it("keeps the whole list while checking services", async () => {
    const user = userEvent.setup();
    pickServices(38);
    vi.mocked(fetch).mockImplementation(() => new Promise(() => {})); // never answers
    renderAt();
    await user.click(screen.getByRole("button", { name: "On our services" }));
    expect(screen.getByRole("button", { name: "Checking services…" })).toBeDisabled();
    expect(titles()).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Under 2 hours" }));
    expect(titles()).toEqual(["Citizen Kane", "Good Morning"]);
    expect(screen.getByRole("button", { name: "On our services" })).toBeEnabled();
  });

  it("says so when the services couldn't be checked", async () => {
    const user = userEvent.setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    pickServices(38);
    vi.mocked(fetch).mockRejectedValue(new Error("offline"));
    renderAt();
    await user.click(screen.getByRole("button", { name: "On our services" }));
    expect(await screen.findByText(/^Couldn't check your services/)).toBeInTheDocument();
  });

  it("leads to picking services when there are none yet", () => {
    renderAt("/movies");
    expect(screen.getByRole("link", { name: "On our services · Set up" })).toHaveAttribute("href", "/services");
  });

  describe("Watching now", () => {
    beforeEach(() => localStorage.setItem("watchlist.view", "all"));
    const section = () => within(screen.getByRole("region", { name: "WATCHING NOW · 2" }));

    it("lists films and shows being watched, first started first, and not under Up next", () => {
      movies = [...initial, heat, horses];
      renderAt();
      const cards = section().getAllByRole("listitem");
      expect(cards).toHaveLength(2);
      expect(cards[0]).toHaveTextContent("Slow HorsesTV2022Since 15 Apr 2023");
      expect(cards[1]).toHaveTextContent("HeatFILM1995 · 2h 50mSince 16 Apr 2023");
      expect(screen.getByRole("heading", { name: "UP NEXT · 4" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "To watch 6" })).toBeInTheDocument();
    });

    it("follows the All / Films / TV switch", async () => {
      const user = userEvent.setup();
      movies = [...initial, heat];
      renderAt();
      await user.click(screen.getByRole("button", { name: "Films" }));
      const card = screen.getByRole("region", { name: "WATCHING NOW · 1" });
      expect(card).toHaveTextContent("Heat1995"); // no FILM label
      await user.click(screen.getByRole("button", { name: "TV" }));
      expect(screen.queryByText(/WATCHING NOW/)).not.toBeInTheDocument();
    });

    it("is narrowed by the search, but not by the filters", async () => {
      const user = userEvent.setup();
      movies = [...initial, heat, horses];
      renderAt();
      await user.click(screen.getByRole("button", { name: "Under 2 hours" }));
      expect(section().getAllByRole("listitem")).toHaveLength(2);
      await user.type(screen.getByRole("searchbox"), "heat");
      expect(screen.getByRole("region", { name: "WATCHING NOW · 1" })).toHaveTextContent("Heat");
      expect(screen.queryByText("Nothing matches that filter.")).not.toBeInTheDocument();
    });

    it("marks as watched with Done; Undo puts everything back", async () => {
      const user = userEvent.setup();
      movies = [...initial, heat, horses];
      renderAt();
      await user.click(screen.getByRole("button", { name: "Mark Slow Horses as watched" }));
      expect(updateMovie).toHaveBeenLastCalledWith("horses", { watchedDate: expect.any(Number) });
      expect(screen.getByRole("status")).toHaveTextContent("Slow Horses marked as watched");

      await user.click(screen.getByRole("button", { name: "Undo" }));
      expect(updateMovie).toHaveBeenLastCalledWith("horses", { watchingSince: horses.watchingSince, watchedDate: null });
      expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("hides the message after five seconds", () => {
      vi.useFakeTimers();
      movies = [...initial, heat];
      renderAt();
      fireEvent.click(screen.getByRole("button", { name: "Mark Heat as watched" }));
      act(() => vi.advanceTimersByTime(4900));
      expect(screen.getByRole("status")).not.toBeEmptyDOMElement();
      act(() => vi.advanceTimersByTime(200));
      expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("says so when saving fails", async () => {
      const user = userEvent.setup();
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.mocked(updateMovie).mockRejectedValueOnce(new Error("offline"));
      movies = [...initial, heat];
      renderAt();
      await user.click(screen.getByRole("button", { name: "Mark Heat as watched" }));
      expect(await screen.findByText("Couldn't save. Try again.")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
    });

    it("moves titles from the long-press menu, with Undo", async () => {
      const user = userEvent.setup();
      movies = [...initial, heat];
      renderAt();
      const choose = async (title: string, action: string) => {
        fireEvent.contextMenu(screen.getByRole("link", { name: new RegExp(title) }));
        await user.click(within(await screen.findByRole("dialog", { name: title })).getByRole("button", { name: action }));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      };

      await choose("Citizen Kane", "Watching");
      expect(updateMovie).toHaveBeenLastCalledWith(KANE, { watchingSince: expect.any(Number) });
      expect(screen.getByRole("status")).toHaveTextContent("Moved to Watching");
      await user.click(screen.getByRole("button", { name: "Undo" }));
      expect(updateMovie).toHaveBeenLastCalledWith(KANE, { watchingSince: null, watchedDate: null });

      await choose("Heat", "Stop");
      expect(updateMovie).toHaveBeenLastCalledWith("heat", { watchingSince: null });
      expect(screen.getByRole("status")).toHaveTextContent("Moved back to To watch");
      await user.click(screen.getByRole("button", { name: "Undo" }));
      expect(updateMovie).toHaveBeenLastCalledWith("heat", { watchingSince: heat.watchingSince, watchedDate: null });
    });

    it("has no shortcuts for visitors", () => {
      renderAt("/movies", ({ children }) => <>{children}</>);
      expect(fireEvent.contextMenu(screen.getByRole("link", { name: /Citizen Kane/ }))).toBe(true); // the browser's own menu
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("has no Done button for visitors", () => {
      movies = [...initial, heat, horses];
      renderAt("/movies", ({ children }) => <>{children}</>);
      expect(section().getAllByRole("link")).toHaveLength(2);
      expect(section().queryByRole("button")).not.toBeInTheDocument();
    });
  });
});
