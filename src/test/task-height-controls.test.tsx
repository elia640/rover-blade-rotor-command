import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { TaskBehavior } from "@/components/teleop/TaskBehavior";
import type { ClearingTask } from "@/lib/planning";

vi.mock("@/components/teleop/AutoControls", () => ({ Flyout: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
const task: ClearingTask = { id: "clearing", name: "Clearing", route: { points: [], complete: true, drawing: false }, bladeHeight: -30, direction: "Left" };

describe("Clearing height touch controls", () => {
  it("changes height by one centimeter using minus and plus", () => {
    const onChange = vi.fn();
    render(<TaskBehavior task={task} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Decrease blade height" }));
    expect(onChange).toHaveBeenLastCalledWith({ bladeHeight: -31 });
    fireEvent.click(screen.getByRole("button", { name: "Increase blade height" }));
    expect(onChange).toHaveBeenLastCalledWith({ bladeHeight: -29 });
  });
  it("disables changes past the minus 40 and minus 10 limits", () => {
    const onChange = vi.fn();
    const { rerender } = render(<TaskBehavior task={{ ...task, bladeHeight: -40 }} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Decrease blade height" })).toBeDisabled();
    rerender(<TaskBehavior task={{ ...task, bladeHeight: -10 }} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Increase blade height" })).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });
});