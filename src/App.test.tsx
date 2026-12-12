import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { type Session, signInWithGoogle, signOut } from "./services/auth";
import { clearTmdbCache } from "./services/tmdb";
import { pickServices } from "./test/fakeServices";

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

// A fake sign-in service: `session` is who's signed in, `become` changes it.
const visitor: Session = { person: null, email: null, loading: false };
const maya: Session = { person: "maya", email: "maya@example.com", loading: false };
const stranger: Session = { person: null, email: "someone@example.com", loading: false };
const fake = vi.hoisted(() => ({ session: null as unknown, listener: (() => {}) as (session: unknown) => void }));
const become = (session: Session) => act(() => fake.listener(session));

vi.mock("./services/auth", () => ({
  subscribeSession: (onChange: (session: unknown) => void) => {
    fake.listener = onChange;
    onChange(fake.session);
    return () => {};
  },
  signInWithGoogle: vi.fn(() => Promise.resolve()),
  signOut: vi.fn(() => Promise.resolve()),
}));

beforeEach(() => {
  fake.session = visitor;
  vi.stubGlobal("fetch", vi.fn(fakeTmdbFetch));
  vi.mocked(signInWithGoogle).mockClear();
  vi.mocked(signOut).mockClear();
});

const open = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );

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
    open("/");

    expect(screen.getByRole("heading", { name: "Watchlist" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /To watch/ })).toHaveAttribute("aria-current", "page");
    expect(await screen.findByRole("link", { name: /Alien/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Severance/ })).toBeInTheDocument();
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
    fake.session = maya;
    open("/add");

    const search = screen.getByPlaceholderText("Search for a film");
    fireEvent.focus(search);
    fireEvent.change(search, { target: { value: "alien" } });
    expect(await screen.findByText("Alien (1979)")).toBeInTheDocument();
  });
});

describe("Signing in", () => {
  it("swaps the + button for Sign in until a member signs in", async () => {
    const user = userEvent.setup();
    open("/");
    expect(screen.getByText("SAM & MAYA")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Add a film or TV show" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await user.click(await screen.findByRole("button", { name: "Continue with Google" }));
    expect(signInWithGoogle).toHaveBeenCalled();

    become(maya);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("link", { name: "Add a film or TV show" })).toHaveAttribute("href", "/add");
    expect(screen.queryByRole("button", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("shows neither while finding out who's signed in", () => {
    fake.session = { ...visitor, loading: true };
    open("/");
    expect(screen.queryByRole("link", { name: "Add a film or TV show" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("asks visitors to sign in before setting up services", async () => {
    const user = userEvent.setup();
    open("/");
    await user.click(screen.getByRole("button", { name: "On our services · Set up" }));
    expect(await screen.findByRole("dialog", { name: "Sign in" })).toBeInTheDocument();
  });

  it("opens our services from the account sheet, which shows the picked ones", async () => {
    const user = userEvent.setup();
    fake.session = maya;
    pickServices(11);
    open("/");
    await user.click(screen.getByRole("button", { name: "Signed in as Maya. Open account" }));
    const row = within(await screen.findByRole("dialog", { name: "Account" })).getByRole("link", { name: /Our streaming services/ });
    expect(row).toHaveTextContent(/MUBI$/);
    await user.click(row);
    expect(await screen.findByRole("heading", { name: "Our streaming services" })).toBeInTheDocument();
  });

  it("signs out from the account sheet", async () => {
    const user = userEvent.setup();
    fake.session = maya;
    open("/");
    await user.click(screen.getByRole("button", { name: "Signed in as Maya. Open account" }));
    await user.click(within(await screen.findByRole("dialog", { name: "Account" })).getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalled();
  });

  it("says so when sign-in is cancelled, and lets you try again", async () => {
    const user = userEvent.setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(signInWithGoogle).mockRejectedValueOnce(new Error("popup closed"));
    open("/");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    await user.click(await screen.findByRole("button", { name: "Continue with Google" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Sign-in didn't finish");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(signInWithGoogle).toHaveBeenCalledTimes(2);
  });

  it("treats other Google accounts as visitors", async () => {
    const user = userEvent.setup();
    fake.session = stranger;
    open("/");
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("signed in as someone@example.com");
    expect(screen.getByRole("button", { name: "Use a different account" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Sign out and keep browsing" }));
    expect(signOut).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it.each(["/add", "/movie/a/edit", "/services"])("asks visitors to sign in at %s; Not now goes to the list", async (url) => {
    const user = userEvent.setup();
    open(url);
    expect(await screen.findByRole("dialog", { name: "Sign in" })).toBeInTheDocument();
    expect(document.querySelector("[inert] form, [inert] main")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Not now" }));
    expect(await screen.findByRole("heading", { name: "Watchlist" })).toBeInTheDocument();
  });

  it("opens the Add form once a member signs in there", async () => {
    open("/add");
    await screen.findByRole("dialog", { name: "Sign in" });
    become(maya);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Add to watchlist" })).toBeInTheDocument();
    expect(document.querySelector("[inert] main")).toBeNull();
  });
});
