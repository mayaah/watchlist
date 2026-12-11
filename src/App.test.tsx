import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

// Never talk to the real Firebase database from tests: replace the
// service with a fake "movies" ref that immediately reports two titles.
vi.mock("./services/MovieService", () => {
  const items = [
    { key: "a", val: () => ({ title: "Alien", type: "movie" }) },
    { key: "b", val: () => ({ title: "Severance", type: "tv" }) },
  ];
  const ref = {
    on: (_event: string, callback: (snapshot: typeof items) => void) =>
      callback(items),
    off: () => {},
  };
  return { default: { getAll: () => ref, get: () => ref } };
});

describe("App", () => {
  it("renders the watchlist with movies and TV sections", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "WATCHLIST" })).toBeInTheDocument();
    expect(screen.getByText("MOVIES")).toBeInTheDocument();
    expect(screen.getByText("TV")).toBeInTheDocument();
    expect(screen.getByText("Alien")).toBeInTheDocument();
    expect(screen.getByText("Severance")).toBeInTheDocument();
  });
});
