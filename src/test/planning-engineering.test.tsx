import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlanningPhase } from "@/components/teleop/PlanningPhase";

describe("Engineering task choices", () => {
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