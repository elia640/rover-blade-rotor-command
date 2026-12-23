import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { TaskBehavior } from "@/components/teleop/TaskBehavior";
import type { ClearingTask } from "@/lib/planning";
import { PlanningRouteTask } from "@/components/teleop/PlanningRouteTask";
import { DEFAULT_AUTO } from "@/components/teleop/autoDrive";

vi.mock("@/components/teleop/AutoControls", () => ({ Flyout: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
const task: ClearingTask = { id: "clearing", name: "Clearing", route: { points: [], complete: true, drawing: false }, bladeHeight: -30, direction: "Left" };

function PlanningEditor() {
  const [height, setHeight] = useState(-10);
  return <PlanningRouteTask kind="clearing" route={task.route} auto={DEFAULT_AUTO} onAuto={vi.fn()} name="Clearing" height={height} onHeight={setHeight} direction="Left" onDirection={vi.fn()} onName={vi.fn()} onDraw={vi.fn()} onClear={vi.fn()} onSave={vi.fn()} onBack={vi.fn()} />;
}

describe("Planning clearing height", () => {
  it("changes the numeric height by 10 cm between -40 and -10", () => {
    render(<PlanningEditor />);
    const value = screen.getByLabelText("Blade height", { selector: "output" });
    const minus = screen.getByRole("button", { name: "Decrease blade height" });
    const plus = screen.getByRole("button", { name: "Increase blade height" });
    expect(value).toHaveTextContent("-10cm");
    expect(plus).toBeDisabled();
    for (const height of [-20, -30, -40]) {
      fireEvent.click(minus);
      expect(value).toHaveTextContent(`${height}cm`);
    }
    expect(minus).toBeDisabled();
    fireEvent.click(minus);
    expect(value).toHaveTextContent("-40cm");
    for (const height of [-30, -20, -10]) {
      fireEvent.click(plus);
      expect(value).toHaveTextContent(`${height}cm`);
    }
    expect(plus).toBeDisabled();
    expect(screen.queryByRole("slider", { name: "Blade height" })).toBeNull();
  });
});

describe("Clearing AUTO controls", () => {
  it("offers exactly the ZZ, XX, CC, BB height buttons", () => {
    const onChange = vi.fn();
    render(<TaskBehavior task={task} onChange={onChange} />);
    ["ZZ", "XX", "CC", "BB"].forEach((h) => expect(screen.getByRole("button", { name: `Blade height ${h}` })).toHaveTextContent(h));
    expect(screen.queryByRole("slider")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Blade height XX" }));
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
