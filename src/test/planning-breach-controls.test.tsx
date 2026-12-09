import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlanningRouteTask } from "@/components/teleop/PlanningRouteTask";
import { DEFAULT_BREACH } from "@/lib/planning";
import { DEFAULT_AUTO } from "@/components/teleop/autoDrive";

function Editor() {
  const [breach, setBreach] = useState(DEFAULT_BREACH);
  const [route] = useState({ points: [{ lat: 32, lng: 34 }, { lat: 32, lng: 34.001 }], drawing: false, complete: true });
  return <PlanningRouteTask breach={breach} onBreach={setBreach} route={route} kind="breach" auto={DEFAULT_AUTO} onAuto={vi.fn()} name="Breach" height={-10} direction="Right" onName={vi.fn()} onHeight={vi.fn()} onDirection={vi.fn()} onDraw={vi.fn()} onClear={vi.fn()} onSave={vi.fn()} onBack={vi.fn()} />;
}

describe("Breach numeric touch editing", () => {
  it.each([ ["before", "80", "81"], ["after", "30", "31"] ])("changes %s distance with plus, minus and slider", (key, initial, increased) => {
    render(<Editor />);
    const slider = screen.getByRole("slider", { name: `Distance ${key} belt` });
    expect(slider).toHaveValue(initial);
    fireEvent.click(screen.getByRole("button", { name: `Increase distance ${key} belt` }));
    expect(slider).toHaveValue(increased);
    fireEvent.click(screen.getByRole("button", { name: `Decrease distance ${key} belt` }));
    expect(slider).toHaveValue(initial);
    fireEvent.change(slider, { target: { value: "0" } });
    expect(slider).toHaveValue("0");
    expect(screen.getByRole("button", { name: `Decrease distance ${key} belt` })).toBeDisabled();
  });
  it("rotation lives on the orthophoto, not in the menu", () => {
    render(<Editor />);
    expect(screen.queryByRole("slider", { name: "Belt rotation" })).toBeNull();
    expect(screen.queryByRole("button", { name: "רכב 2" })).toBeNull();
  });
});