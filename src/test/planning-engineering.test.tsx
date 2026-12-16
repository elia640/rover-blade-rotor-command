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
  it("shows four icon-only tabs and opens each type's creation screen from the plus", () => {
    const handlers = { Navigation: vi.fn(), "Route clearing": vi.fn(), "Belt breach": vi.fn(), "Belt construction": vi.fn() };
    render(<PlanningPhase name="Test" onBack={vi.fn()} onNavigation={handlers.Navigation} onRouteClearing={handlers["Route clearing"]} onBreach={handlers["Belt breach"]} onConstruction={handlers["Belt construction"]} />);
    expect(screen.getAllByRole("tab")).toHaveLength(4);
    expect(screen.queryByRole("tab", { name: "ENGINEERING" })).toBeNull();
    for (const [label, handler] of Object.entries(handlers)) {
      const tab = screen.getByRole("tab", { name: label });
      expect(tab).toHaveTextContent("");
      fireEvent.click(tab);
      expect(tab).toHaveAttribute("aria-selected", "true");
      expect(handler).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: `Add ${label} task` }));
      expect(handler).toHaveBeenCalledOnce();
    }
  });
});
