import { act, createEvent, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import RowActions from "./RowActions";

const WIDTH = 350; // a full swipe is past 55%, so 193
const first = vi.fn();
const second = vi.fn();
const opened = vi.fn();

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(WIDTH);
  [first, second, opened].forEach((fn) => fn.mockClear());
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const setup = () => {
  render(
    <RowActions
      title="Heat"
      rowClassName=""
      actions={[
        { label: "Watching", icon: null, className: "", onSelect: first },
        { label: "Watched", icon: null, className: "", onSelect: second },
      ]}
    >
      <button type="button" onClick={opened}>Open</button>
    </RowActions>,
  );
  const target = screen.getByRole("button", { name: "Open" });
  target.parentElement!.setPointerCapture = vi.fn(); // jsdom rejects made-up pointers
  const fire = (type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", x = 0, y = 0, pointerType = "touch") => {
    const event = createEvent[type](target, { clientX: x, clientY: y, pointerType, isPrimary: true });
    fireEvent(target, event);
  };
  const swipe = (...xs: number[]) => {
    fire("pointerDown", 300);
    xs.forEach((dx) => fire("pointerMove", 300 + dx));
    fire("pointerUp", 300 + xs.at(-1)!);
    fireEvent.click(target, { detail: 1 }); // the browser may send one
  };
  return { target, fire, swipe, slid: () => target.parentElement!.style.transform };
};

it("reveals the actions on a swipe left, without opening the title", () => {
  const { swipe, slid } = setup();
  swipe(-20, -90);
  expect(slid()).toBe("translateX(-168px)");
  expect(opened).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Watched" }));
  expect(second).toHaveBeenCalledOnce();
  expect(first).not.toHaveBeenCalled();
  expect(slid()).toBe("");
});

it("goes back after a small swipe, or one to the right", () => {
  const { swipe, slid } = setup();
  swipe(-30);
  expect(slid()).toBe("");
  swipe(80);
  expect(slid()).toBe("");
  expect(first).not.toHaveBeenCalled();
});

it("triggers the first action on a full swipe", () => {
  const { swipe } = setup();
  swipe(-100, -180);
  expect(first).not.toHaveBeenCalled();
  fireEvent.pointerDown(document.body);
  swipe(-100, -200);
  expect(first).toHaveBeenCalledOnce();
  expect(second).not.toHaveBeenCalled();
});

it("closes when tapped, or when anything else is touched", () => {
  const { swipe, fire, target, slid } = setup();
  swipe(-100);
  fire("pointerDown", 100);
  fire("pointerUp", 100);
  fireEvent.click(target, { detail: 1 });
  expect(slid()).toBe("");
  expect(opened).not.toHaveBeenCalled();

  swipe(-100);
  fireEvent.pointerDown(document.body);
  expect(slid()).toBe("");
});

it("leaves taps and scrolling alone", () => {
  const { fire, target, slid } = setup();
  fire("pointerDown", 300, 100);
  fire("pointerMove", 290, 60);
  fire("pointerMove", 100, 0);
  expect(slid()).toBe("");
  fire("pointerCancel");

  fire("pointerDown", 300);
  fire("pointerUp", 300);
  fireEvent.click(target, { detail: 1 });
  expect(opened).toHaveBeenCalledOnce();
});

it("opens the actions as a menu on a long press", async () => {
  vi.useFakeTimers();
  const { fire, target } = setup();
  fire("pointerDown", 300);
  act(() => vi.advanceTimersByTime(499));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  act(() => vi.advanceTimersByTime(1));
  vi.useRealTimers();
  fire("pointerUp", 300);
  fireEvent.click(target, { detail: 1 });
  expect(opened).not.toHaveBeenCalled();

  const menu = within(await screen.findByRole("dialog", { name: "Heat" }));
  // Lifting the finger can land on a button that has just appeared under it.
  fireEvent.click(menu.getByRole("button", { name: "Watching" }), { detail: 1 });
  expect(first).not.toHaveBeenCalled();
  await userEvent.click(menu.getByRole("button", { name: "Watching" }));
  expect(first).toHaveBeenCalledOnce();
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

it("opens the menu on a right-click too", async () => {
  const { target } = setup();
  expect(fireEvent.contextMenu(target)).toBe(false); // no browser menu
  expect(await screen.findByRole("dialog", { name: "Heat" })).toBeInTheDocument();
});
