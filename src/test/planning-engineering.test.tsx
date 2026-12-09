import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlanningPhase } from "@/components/teleop/PlanningPhase";

describe("Engineering task choices", () => {
  it("readies the operation through the Phase1 header", () => {
    const onSave = vi.fn();
    render(<PlanningPhase name="Operation" onBack={vi.fn()} onSave={onSave} tasks={[{ id: "one", name: "Route", route: { points: [{ lat: 32, lng: 34 }, { lat: 33, lng: 34 }], complete: true, drawing: false }, bladeHeight: -20, direction: "Right" }]} />);
    fireEvent.click(screen.getByRole("button", { name: /^READY$/ }));
    expect(onSave).toHaveBeenCalledOnce();
  });
  it("starts navigation from its tab plus", () => {
    const onNavigation = vi.fn();
    render(<PlanningPhase name="Test" onBack={vi.fn()} onNavigation={onNavigation} />);
    fireEvent.click(screen.getByRole("tab", { name: "NAVIGATION" }));
    fireEvent.click(screen.getByRole("button", { name: "Add navigation task" }));
    expect(onNavigation).toHaveBeenCalledOnce();
  });
  it("opens the three requested options from the Engineering plus", () => {
    render(<PlanningPhase name="Test operation" onBack={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Add engineering task" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "ENGINEERING" }));
    expect(screen.getByRole("tab", { name: "ENGINEERING" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("button", { name: "Add engineering task" }));
    for (const option of ["Route clearing", "BELT BREACH", "BELT CONSTRUCTION"]) {
      expect(screen.getByText(option, { exact: true })).toBeVisible();
    }
  });
});