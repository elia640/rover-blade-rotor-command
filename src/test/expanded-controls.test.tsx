import { cleanup, fireEvent, render, screen, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImplementControl } from "@/components/teleop/ImplementControl";
import { LightsMenu } from "@/components/teleop/LightsMenu";
import { ALL_LIGHTS_OFF } from "@/components/teleop/vehicleSignals";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Expanded control safety", () => {
  it.each(["Blade", "Riper"])("double-clicking %s presents without selecting or unlocking", (label) => {
    vi.useFakeTimers();
    const onModeChange = vi.fn();
    const onLockChange = vi.fn();
    render(<ImplementControl mode={null} locked command={null} onModeChange={onModeChange} onLockChange={onLockChange} onCommand={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: `${label} control` });
    fireEvent.click(trigger, { detail: 1 });
    fireEvent.click(trigger, { detail: 2 });
    fireEvent.doubleClick(trigger);
    act(() => { vi.advanceTimersByTime(1000); });
    fireEvent.click(screen.getByRole("button", { name: `Close expanded ${label} controls` }));
    expect(onModeChange).not.toHaveBeenCalled();
    expect(onLockChange).not.toHaveBeenCalled();
  });

  it("single-clicking Blade still requests Blade selection", () => {
    vi.useFakeTimers();
    const onModeChange = vi.fn();
    render(<ImplementControl mode={null} locked={false} command={null} onModeChange={onModeChange} onLockChange={vi.fn()} onCommand={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Blade control" }), { detail: 1 });
    act(() => { vi.advanceTimersByTime(350); });
    expect(onModeChange).toHaveBeenCalledWith("blade");
  });

  it("expanded lights cannot switch on during quiet mode", () => {
    const onAll = vi.fn();
    const onToggle = vi.fn();
    render(<LightsMenu lights={ALL_LIGHTS_OFF} quiet onAll={onAll} onToggle={onToggle} />);
    fireEvent.doubleClick(screen.getByRole("button", { name: "Vehicle lights" }));
    fireEvent.click(screen.getByRole("button", { name: "All on", exact: true }));
    fireEvent.click(screen.getByRole("button", { name: "Front lights off" }));
    expect(onAll).not.toHaveBeenCalled();
    expect(onToggle).not.toHaveBeenCalled();
  });
});