import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { ALL_LIGHTS_OFF, ALL_LIGHTS_ON, setAllLights, toggleLight } from "@/components/teleop/vehicleSignals";
import { useIntercom } from "@/components/intercom/useIntercom";

describe("vehicle lights", () => {
  it("lets several lights be on together", () => {
    let s = toggleLight(ALL_LIGHTS_OFF, "front", false);
    s = toggleLight(s, "riper", false);
    expect(s).toEqual({ front: true, frontCylinders: false, rear: false, riper: true });
  });
  it("all on turns on all four lights, all off turns them off", () => {
    expect(setAllLights(true, false)).toEqual(ALL_LIGHTS_ON);
    expect(setAllLights(false, false)).toEqual(ALL_LIGHTS_OFF);
  });
  it("quiet mode blocks turning lights on", () => {
    expect(toggleLight(ALL_LIGHTS_OFF, "rear", true)).toEqual(ALL_LIGHTS_OFF);
    expect(setAllLights(true, true)).toEqual(ALL_LIGHTS_OFF);
  });
});

describe("horn and quiet mode", () => {
  it("horn sounds only while held", () => {
    const { result } = renderHook(() => useIntercom());
    act(() => result.current.setMyRole("driver"));
    act(() => result.current.startHorn());
    expect(result.current.horn).toBe(true);
    act(() => result.current.stopHorn());
    expect(result.current.horn).toBe(false);
  });
  it("quiet mode stops the horn and blocks it", () => {
    const { result } = renderHook(() => useIntercom());
    act(() => result.current.setMyRole("driver"));
    act(() => result.current.startHorn());
    act(() => result.current.setQuietMode(true));
    expect(result.current.horn).toBe(false);
    act(() => result.current.startHorn());
    expect(result.current.horn).toBe(false);
  });
  it("quiet mode turns off vehicle PA and blocks it", () => {
    const { result } = renderHook(() => useIntercom());
    act(() => result.current.setMyRole("driver"));
    act(() => result.current.setVehiclePA(true));
    expect(result.current.vehiclePA).toBe(true);
    act(() => result.current.setQuietMode(true));
    expect(result.current.vehiclePA).toBe(false);
    act(() => result.current.setVehiclePA(true));
    expect(result.current.vehiclePA).toBe(false);
  });
});
