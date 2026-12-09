import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SCREENS, ScreenMenu } from "@/components/teleop/ScreenMenu";
import { PlanningPanel } from "@/components/teleop/PlanningPanel";

describe("Planning screen entry", () => {
  it("keeps draft fields when folding the menu and returns through its back button", () => {
    const onBack = vi.fn();
    render(<PlanningPanel onBack={onBack} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Operation Alpha" } });
    fireEvent.click(screen.getByRole("button", { name: "Collapse Planning menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Expand Planning menu" }));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Operation Alpha");
    fireEvent.click(screen.getByRole("button", { name: "Back to Vehicle" }));
    expect(onBack).toHaveBeenCalledOnce();
  });
  it("allows Planning in the shared screen menu", () => {
    expect(SCREENS.find((item) => item.id === "planning")?.ready).toBe(true);
    const onChange = vi.fn();
    render(<ScreenMenu screen="vehicle" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Screen: Vehicle" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Planning" }));
    expect(onChange).toHaveBeenCalledWith("planning");
  });
});