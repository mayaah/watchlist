import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import RatingInput from "./RatingInput";

// Each star is 44px wide, so x = 170 is the right half of the fourth one.
// (jsdom puts everything at x = 0.)
const setup = (value?: number) => {
  const onChange = vi.fn();
  render(<RatingInput value={value} onChange={onChange} />);
  const slider = screen.getByRole("slider", { name: "Your rating" });
  slider.setPointerCapture = vi.fn(); // jsdom rejects made-up pointers
  const pointer = (type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", clientX = 0) =>
    fireEvent[type](slider, { clientX, button: 0 });
  return { onChange, slider, pointer };
};

it.each([
  [10, 0.5],
  [30, 1],
  [140, 3.5],
  [170, 4],
  [219, 5],
])("a tap at %ipx gives %f stars", (x, stars) => {
  const { onChange, pointer } = setup();
  pointer("pointerDown", x);
  pointer("pointerUp", x);
  expect(onChange.mock.calls).toEqual([[stars]]);
});

it("slides: previews each half and saves once, on release", () => {
  const { onChange, pointer, slider } = setup(2);
  pointer("pointerDown", 10);
  pointer("pointerMove", 140);
  expect(slider).toHaveAttribute("aria-valuenow", "3.5");
  pointer("pointerMove", 500); // past the end
  expect(slider).toHaveAttribute("aria-valuenow", "5");
  expect(onChange).not.toHaveBeenCalled();
  pointer("pointerUp", 500);
  expect(onChange.mock.calls).toEqual([[5]]);
});

it("clears when the current rating is tapped, but not when a slide ends there", () => {
  const { onChange, pointer } = setup(4);
  pointer("pointerDown", 30);
  pointer("pointerMove", 170);
  pointer("pointerUp", 170);
  expect(onChange).not.toHaveBeenCalled();
  pointer("pointerDown", 170);
  pointer("pointerUp", 170);
  expect(onChange.mock.calls).toEqual([[null]]);
});

it("changes nothing when the touch turns into scrolling", () => {
  const { onChange, pointer, slider } = setup(4);
  pointer("pointerDown", 10);
  pointer("pointerCancel");
  expect(slider).toHaveAttribute("aria-valuenow", "4");
  expect(onChange).not.toHaveBeenCalled();
});

it("works with the keyboard and the Clear button", async () => {
  const user = userEvent.setup();
  const { onChange, slider } = setup(0.5);
  slider.focus();
  await user.keyboard("{ArrowRight}{ArrowLeft}{End}");
  expect(onChange.mock.calls).toEqual([[1], [null], [5]]);
  await user.click(screen.getByRole("button", { name: "Clear your rating" }));
  expect(onChange).toHaveBeenLastCalledWith(null);
});
