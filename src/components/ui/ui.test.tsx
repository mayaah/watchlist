import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import Button from "./Button";
import Input from "./Input";
import Textarea from "./Textarea";
import Toggle from "./Toggle";

describe("ui primitives", () => {
  it("Button defaults to a non-submitting primary button and passes props through", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick} className="extra">Edit</Button>);
    const button = screen.getByRole("button", { name: "Edit" });
    expect(button).toHaveAttribute("type", "button");
    expect(button.className).toContain("border-white");
    expect(button.className).toContain("extra");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("Button variants and disabled state", async () => {
    const onClick = vi.fn();
    render(
      <>
        <Button variant="danger">Delete</Button>
        <Button variant="success" disabled onClick={onClick}>Update</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Delete" }).className).toContain("bg-red-600/80");
    const update = screen.getByRole("button", { name: "Update" });
    expect(update.className).toContain("bg-green-600/80");
    await userEvent.click(update);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("Input and Textarea work with labels", async () => {
    render(
      <>
        <label htmlFor="t">Title</label>
        <Input id="t" defaultValue="" />
        <label htmlFor="n">Notes</label>
        <Textarea id="n" />
      </>,
    );
    await userEvent.type(screen.getByLabelText("Title"), "Alien");
    expect(screen.getByLabelText("Title")).toHaveValue("Alien");
    expect(screen.getByLabelText("Notes").tagName).toBe("TEXTAREA");
  });

  it("Toggle is a labelled switch that flips on click", async () => {
    function Harness() {
      const [on, setOn] = useState(false);
      return <Toggle checked={on} onChange={setOn} label="Less Than Two Hours" />;
    }
    render(<Harness />);
    const toggle = screen.getByRole("switch", { name: "Less Than Two Hours" });
    expect(toggle).not.toBeChecked();
    await userEvent.click(screen.getByText("Less Than Two Hours"));
    expect(toggle).toBeChecked();
  });
});
