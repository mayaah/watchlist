import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Movie } from "../types";
import AsMember from "../test/AsMember";
import Watched from "./Watched";

vi.mock("../services/auth", () => ({ signInWithGoogle: vi.fn(), signOut: vi.fn() }));

const at = (y: number, month: number, d: number) => new Date(y, month - 1, d, 20).getTime();

const movies: Movie[] = [
  { key: "field", type: "movie", title: "Field of Dreams", year: "1989", runtime: 107, watchedDate: at(2026, 11, 22), ratings: { sam: 3.5 } },
  { key: "apoc", type: "movie", title: "Apocalypse Now", year: "1979", runtime: 147, watchedDate: at(2026, 10, 19) },
  { key: "cuckoo", type: "movie", title: "One Flew Over the Cuckoo's Nest", year: "1975", runtime: 133, watchedDate: at(2026, 12, 6) },
  { key: "hard", type: "movie", title: "A Hard Day's Night", year: "1964", runtime: 87, watchedDate: at(2026, 11, 8) },
  { key: "kane", type: "movie", title: "Citizen Kane", year: "1941", runtime: 119 },
  { key: "flea", type: "tv", title: "Fleabag", year: "2016", runtime: 26, watchedDate: at(2026, 9, 1) },
];

vi.mock("../services/movies", () => ({
  subscribeAll: (onChange: (list: Movie[]) => void) => {
    onChange(movies);
    return () => {};
  },
}));

beforeEach(() => localStorage.setItem("watchlist.view", "movie"));
afterEach(() => localStorage.clear());

const renderAt = () =>
  render(
    <MemoryRouter initialEntries={["/watched"]}>
      <Watched />
    </MemoryRouter>,
    { wrapper: AsMember },
  );

/** Month headings and row titles, in page order. */
const outline = () =>
  [...within(screen.getByRole("main")).getAllByRole("heading", { level: 2 })].map((heading) => [
    heading.textContent,
    within(heading.parentElement!).getAllByRole("link").map((row) => row.querySelector("div div")?.textContent),
  ]);

describe("Watched", () => {
  it("groups watched films by month, newest first, with the summary and counts", () => {
    renderAt();
    expect(screen.getByRole("link", { name: "Watched 4" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "To watch 1" })).toBeInTheDocument();
    expect(screen.getByText("4 FILMS · 7H 54M WATCHED TOGETHER")).toBeInTheDocument();
    expect(outline()).toEqual([
      ["DECEMBER 2026", ["One Flew Over the Cuckoo's Nest"]],
      ["NOVEMBER 2026", ["Field of Dreams", "A Hard Day's Night"]],
      ["OCTOBER 2026", ["Apocalypse Now"]],
    ]);
  });

  it("shows year · runtime and the day watched", () => {
    renderAt();
    const row = screen.getByRole("link", { name: /Cuckoo/ });
    expect(row).toHaveAttribute("href", "/movie/cuckoo");
    expect(within(row).getByText("1975 · 2h 13m")).toBeInTheDocument();
    expect(within(row).getByText("6")).toBeInTheDocument();
    expect(within(row).getByText("SUN")).toBeInTheDocument();
  });

  it("shows both ratings", () => {
    renderAt();
    const rated = within(screen.getByRole("link", { name: /Field of Dreams/ }));
    expect(rated.getByRole("img", { name: "Sam: 3.5 out of 5 stars" })).toBeInTheDocument();
    expect(rated.getByRole("img", { name: "Maya: not rated" })).toBeInTheDocument();
    expect(within(screen.getByRole("link", { name: /Cuckoo/ })).getByText("Not rated yet")).toBeInTheDocument();
  });

  it("flips between newest and oldest first", async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(screen.getByRole("button", { name: "Sorted newest first. Show oldest first" }));
    expect(screen.getByRole("button", { name: "Sorted oldest first. Show newest first" })).toHaveTextContent("Oldest");
    expect(outline().map(([month]) => month)).toEqual(["OCTOBER 2026", "NOVEMBER 2026", "DECEMBER 2026"]);
    expect(outline()[1][1]).toEqual(["A Hard Day's Night", "Field of Dreams"]);
  });

  it("searches watched titles; the summary still counts them all", async () => {
    const user = userEvent.setup();
    renderAt();
    await user.type(screen.getByRole("searchbox", { name: "Search watched" }), "field");
    expect(outline()).toEqual([["NOVEMBER 2026", ["Field of Dreams"]]]);
    expect(screen.getByText("4 FILMS · 7H 54M WATCHED TOGETHER")).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText("Nothing matches that search.")).toBeInTheDocument();
  });

  it("starts with films and TV together, marking the TV titles", () => {
    localStorage.clear();
    renderAt();
    expect(screen.getByText("4 FILMS · 1 SHOW")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Watched 5" })).toBeInTheDocument();
    expect(within(screen.getByRole("link", { name: /Fleabag/ })).getByText("TV")).toBeInTheDocument();
    expect(within(screen.getByRole("main")).getAllByText("TV")).toHaveLength(1);
  });

  it("shows only the count for TV", () => {
    localStorage.setItem("watchlist.view", "tv");
    renderAt();
    expect(screen.getByText("1 SHOW")).toBeInTheDocument();
    expect(outline()).toEqual([["SEPTEMBER 2026", ["Fleabag"]]]);
  });
});
