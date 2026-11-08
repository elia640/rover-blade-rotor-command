import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useIntercom, type Role } from "@/components/intercom/useIntercom";

afterEach(cleanup);

describe("Intercom role controls", () => {
  it.each<Role>(["commander", "driver", "gunner", "comms", "external"])("vehicle telephony status is available only to gunner: %s", (role) => {
    const { result } = renderHook(useIntercom);
    act(() => result.current.setMyRole(role));
    expect(result.current.hasVehicleTelephonyStatus).toBe(role === "gunner");
  });

  it("telephony link health changes independently of audio and room membership", () => {
    const { result } = renderHook(useIntercom);
    act(() => result.current.setMyRole("gunner"));
    act(() => { result.current.setVehicleAudio(false); result.current.leaveRoom(); });
    expect(result.current.vehicleTelephonyConnected).toBe(true);
    act(() => result.current.setVehicleTelephonyConnected(false));
    expect(result.current.vehicleTelephonyConnected).toBe(false);
    act(() => result.current.setVehicleTelephonyConnected(true));
    expect(result.current.vehicleTelephonyConnected).toBe(true);
    expect(result.current.vehicleAudio).toBe(false);
    expect(result.current.currentRoom).toBe(null);
  });

  it("commander has broadcast instead of vehicle horn, audio or PA", () => {
    const { result } = renderHook(useIntercom);
    expect(result.current.hasVehicleControls).toBe(true);
    expect(result.current.hasHorn).toBe(false);
    expect(result.current.hasVehicleAudio).toBe(false);
    expect(result.current.hasVehiclePA).toBe(false);
    act(() => result.current.startHorn());
    expect(result.current.horn).toBe(false);
    act(() => result.current.startBroadcast());
    expect(result.current.broadcasting).toBe(true);
  });

  it("gunner has vehicle audio only", () => {
    const { result } = renderHook(useIntercom);
    act(() => result.current.setMyRole("gunner"));
    expect(result.current.hasVehicleAudio).toBe(true);
    expect(result.current.hasVehiclePA).toBe(false);
    expect(result.current.hasHorn).toBe(false);
    act(() => { result.current.startHorn(); result.current.setVehiclePA(true); });
    expect(result.current.horn).toBe(false);
    expect(result.current.vehiclePA).toBe(false);
  });

  it.each<Role>(["external", "comms"])("%s cannot use vehicle controls or initiate all-rooms broadcast", (role) => {
    const { result } = renderHook(useIntercom);
    act(() => result.current.setMyRole(role));
    expect(result.current.hasVehicleControls).toBe(false);
    expect(result.current.hasVehicleAudio).toBe(false);
    expect(result.current.hasVehiclePA).toBe(false);
    expect(result.current.hasHorn).toBe(false);
    act(() => { result.current.startHorn(); result.current.setVehiclePA(true); result.current.startBroadcast(); });
    expect(result.current.horn).toBe(false);
    expect(result.current.vehiclePA).toBe(false);
    expect(result.current.broadcasting).toBe(false);
  });

  it("clears driver horn and PA when changing to Viewer", () => {
    const { result } = renderHook(useIntercom);
    act(() => result.current.setMyRole("driver"));
    act(() => { result.current.startHorn(); result.current.setVehiclePA(true); });
    expect(result.current.horn).toBe(true);
    expect(result.current.vehiclePA).toBe(true);
    act(() => result.current.setMyRole("external"));
    expect(result.current.horn).toBe(false);
    expect(result.current.vehiclePA).toBe(false);
    expect(result.current.micMuted).toBe(false);
  });
});