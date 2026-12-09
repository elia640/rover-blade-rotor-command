import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { TaskBehavior } from "@/components/teleop/TaskBehavior";
import type { ClearingTask } from "@/lib/planning";

vi.mock("@/components/teleop/AutoControls", () => ({ Flyout: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
const task: ClearingTask = { id: "clearing", name: "Clearing", route: { points: [], complete: true, drawing: false }, bladeHeight: -30, direction: "Left" };

describe("Clearing AUTO controls", () => {
  it("offers exactly -10, -20, -30, -40 cm height buttons", () => {
    const onChange = vi.fn();
    render(<TaskBehavior task={task} onChange={onChange} />);
    [-10, -20, -30, -40].forEach((h) => expect(screen.getByRole("button", { name: `Blade height ${h} cm` })).toBeInTheDocument());
    expect(screen.queryByRole("slider")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Blade height -20 cm" }));
    expect(onChange).toHaveBeenLastCalledWith({ bladeHeight: -20 });
  });
  it("lets the operator change material clearing to automatic or none", () => {
    const onChange = vi.fn();
    render(<TaskBehavior task={task} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Material clearing Automatic" }));
    expect(onChange).toHaveBeenLastCalledWith({ direction: "Auto" });
    fireEvent.click(screen.getByRole("button", { name: "Material clearing No clearing" }));
    expect(onChange).toHaveBeenLastCalledWith({ direction: "None" });
  });
});
