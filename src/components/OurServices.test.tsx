import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { clearTmdbCache } from "../services/tmdb";
import { pickServices, setService } from "../test/fakeServices";
import OurServices from "./OurServices";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ results: [] }) })));
});
afterEach(() => {
  clearTmdbCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const open = () =>
  render(
    <MemoryRouter initialEntries={[{ pathname: "/services", state: { from: "/watched" } }]}>
      <OurServices />
    </MemoryRouter>,
  );

it("ticks and unticks services, saving each right away", async () => {
  const user = userEvent.setup();
  pickServices(38);
  open();
  expect(screen.getAllByRole("checkbox")).toHaveLength(12);
  expect(screen.getByRole("checkbox", { name: "BBC iPlayer" })).toBeChecked();
  expect(screen.getByText("1 PICKED")).toBeInTheDocument();

  await user.click(screen.getByRole("checkbox", { name: "Netflix" }));
  expect(setService).toHaveBeenLastCalledWith(8, true);
  expect(screen.getByText("2 PICKED")).toBeInTheDocument();

  await user.click(screen.getByRole("checkbox", { name: "BBC iPlayer" }));
  expect(setService).toHaveBeenLastCalledWith(38, false);
  expect(screen.getByRole("checkbox", { name: "BBC iPlayer" })).not.toBeChecked();
});

it("goes back to the list it was opened from", () => {
  open();
  expect(screen.getByRole("link", { name: "Watched" })).toHaveAttribute("href", "/watched");
  expect(screen.getByRole("link", { name: "Done" })).toHaveAttribute("href", "/watched");
});

it("says so when a tick couldn't be saved", async () => {
  const user = userEvent.setup();
  vi.spyOn(console, "error").mockImplementation(() => {});
  setService.mockRejectedValueOnce(new Error("offline"));
  open();
  await user.click(screen.getByRole("checkbox", { name: "MUBI" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save");
  expect(screen.getByRole("checkbox", { name: "MUBI" })).not.toBeChecked();
});
