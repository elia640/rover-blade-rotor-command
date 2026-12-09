import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SCREENS, ScreenMenu } from "@/components/teleop/ScreenMenu";

describe("Planning screen entry", () => {
  it("allows Planning in the shared screen menu", () => {
    expect(SCREENS.find((item) => item.id === "planning")?.ready).toBe(true);
    const onChange = vi.fn();
    render(<ScreenMenu screen="vehicle" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Screen: Vehicle" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Planning" }));
    expect(onChange).toHaveBeenCalledWith("planning");
  });
});