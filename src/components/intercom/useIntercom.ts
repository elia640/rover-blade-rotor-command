import { useCallback, useEffect, useRef, useState } from "react";

/** Internal Communication System — ported from the NADAV&IZHAKI project (labels translated to English). */
export type Role = "driver" | "gunner" | "commander" | "comms" | "external";

export const ROLE_LABEL: Record<Role, string> = {
  driver: "Driver",
  gunner: "Gunner",
  commander: "Commander",
  comms: "Comms",
  external: "External operator",
};

export type User = { id: string; name: string; role: Role; online: boolean };
export type Room = { id: string; name: string; allowedRoles: Role[]; members: string[] };

const INITIAL_USERS: User[] = [
  { id: "me", name: "Me", role: "commander", online: true },
  { id: "u1", name: "Yossi", role: "driver", online: true },
  { id: "u2", name: "Danny", role: "driver", online: true },
  { id: "u3", name: "Ron", role: "gunner", online: true },
  { id: "u4", name: "Michal", role: "comms", online: true },
  { id: "u5", name: "Avi", role: "gunner", online: true },
  { id: "u6", name: "Shira", role: "external", online: true },
];

const INITIAL_ROOMS: Room[] = [
  { id: "r1", name: "Force 100", allowedRoles: ["driver", "gunner", "commander", "comms", "external"], members: ["me", "u1", "u3"] },
  { id: "r2", name: "Force 200", allowedRoles: ["driver", "gunner", "commander", "comms"], members: ["u5"] },
  { id: "r3", name: "Drivers", allowedRoles: ["driver", "commander"], members: ["u2"] },
  { id: "r4", name: "Gunners", allowedRoles: ["gunner", "commander"], members: [] },
  { id: "r5", name: "Comms & techs", allowedRoles: ["comms", "external", "commander"], members: ["u4", "u6"] },
];

export function useIntercom() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [micMuted, setMicMuted] = useState(false);
  const [deafened, setDeafened] = useState(false);
  const [privateTarget, setPrivateTarget] = useState<string | null>(null);
  const [broadcasting, setBroadcasting] = useState(false);
  const [speaking, setSpeaking] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState<{ text: string; tone: "error" | "info" } | null>(null);
  const noticeTimer = useRef<number | null>(null);
  const externalActiveRef = useRef(false);

  const me = users.find((u) => u.id === "me")!;
  const isCommander = me.role === "commander";
  const currentRoom = rooms.find((r) => r.members.includes("me")) ?? null;

  const notify = useCallback((text: string, tone: "error" | "info" = "error") => {
    setNotice({ text, tone });
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 3500);
  }, []);

  // Simulated real-time voice activity of other members
  useEffect(() => {
    const t = window.setInterval(() => {
      const others = users.filter((u) => u.id !== "me");
      const next = new Set<string>();
      if (!broadcasting) others.forEach((u) => Math.random() < 0.22 && next.add(u.id));
      if (!micMuted && currentRoom && !broadcasting && !externalActiveRef.current && Math.random() < 0.4) next.add("me");
      if (broadcasting) next.add("me");
      setSpeaking(next);
    }, 1200);
    return () => window.clearInterval(t);
  }, [users, micMuted, currentRoom, broadcasting]);

  const canEnter = (room: Room) => isCommander || room.allowedRoles.includes(me.role);

  const joinRoom = (roomId: string) => {
    if (broadcasting) return notify("Can't switch rooms during an all-rooms broadcast");
    setRooms((rs) =>
      rs.map((r) => ({
        ...r,
        members: r.id === roomId ? [...r.members.filter((m) => m !== "me"), "me"] : r.members.filter((m) => m !== "me"),
      })),
    );
    notify(`Joined room "${rooms.find((r) => r.id === roomId)?.name}"`, "info");
  };

  const leaveRoom = () => {
    setRooms((rs) => rs.map((r) => ({ ...r, members: r.members.filter((m) => m !== "me") })));
    setPrivateTarget(null);
  };

  const createRoom = (name: string, allowedRoles: Role[]) => {
    setRooms((rs) => [...rs, { id: `r${Date.now()}`, name, allowedRoles: Array.from(new Set([...allowedRoles, "commander" as Role])), members: [] }]);
    notify(`Room "${name}" created and shown to all permitted users`, "info");
  };

  const [deletedNotice, setDeletedNotice] = useState<string | null>(null);
  const deleteRoom = (roomId: string) => {
    const room = rooms.find((r) => r.id === roomId);
    if (!room) return;
    const affected = room.members.filter((m) => m !== "me");
    if (room.members.includes("me")) { setPrivateTarget(null); setDeletedNotice(room.name); }
    setRooms((rs) => rs.filter((r) => r.id !== roomId));
    const names = affected.map((id) => users.find((u) => u.id === id)?.name).join(", ");
    notify(affected.length ? `Room "${room.name}" deleted. Notified: ${names}` : `Room "${room.name}" deleted`, "info");
  };

  // Vehicle audio (driver + gunner) and vehicle PA (driver only)
  const [vehicleAudio, setVehicleAudio] = useState(true);
  const [vehiclePA, setVehiclePAState] = useState(false);
  const micBeforePA = useRef(false);
  // Quiet mode (vehicle-wide): horn, vehicle PA and lights are off and can't be turned on.
  const [quietMode, setQuietModeState] = useState(false);
  const [horn, setHorn] = useState(false);
  const setVehiclePA = (on: boolean) => {
    if (on && quietMode) return notify("Quiet mode is on — vehicle PA is off");
    if (on === vehiclePA) return;
    if (on) { micBeforePA.current = micMuted; setMicMuted(true); }
    else setMicMuted(micBeforePA.current);
    setVehiclePAState(on);
  };
  /** Horn sounds only while the control is held. */
  const startHorn = () => {
    if (quietMode) return notify("Quiet mode is on — horn is off");
    setHorn(true);
  };
  const stopHorn = () => setHorn(false);
  const setQuietMode = (on: boolean) => {
    if (on) { setHorn(false); if (vehiclePA) setVehiclePA(false); }
    setQuietModeState(on);
  };
  const hasVehicleAudio = me.role === "driver" || me.role === "gunner";
  const hasVehiclePA = me.role === "driver";

  // External call (gunner only)
  const [externalCall, setExternalCall] = useState<{ status: "incoming" | "active"; caller: string; startedAt?: number } | null>(null);
  const simulateExternalCall = () => {
    if (me.role !== "gunner") return notify("External calls are available to the gunner only");
    setExternalCall({ status: "incoming", caller: "Dispatch" });
  };
  const audioBeforeExt = useRef(true);
  const acceptExternal = () => { setPrivateTarget(null); audioBeforeExt.current = vehicleAudio; setVehicleAudio(false); setExternalCall((c) => (c ? { ...c, status: "active", startedAt: Date.now() } : c)); };
  const declineExternal = () => setExternalCall(null);
  const endExternal = () => {
    setExternalCall(null);
    setVehicleAudio(audioBeforeExt.current);
    if (currentRoom) notify(`External call ended — back in room "${currentRoom.name}"`, "info");
  };
  const externalActive = externalCall?.status === "active";
  externalActiveRef.current = externalActive;

  // Demo: let non-commander roles experience a commander broadcast
  const simulateCommanderBroadcast = (on: boolean) => setBroadcasting(on);

  // Demo: another user long-presses my name and talks to me privately
  const [incomingPrivate, setIncomingPrivate] = useState<string | null>(null);
  const simulateIncomingPrivate = (on: boolean) => {
    if (!on) return setIncomingPrivate(null);
    if (broadcasting) return notify("Private calls are blocked during a commander broadcast");
    if (externalActiveRef.current) return notify("Can't receive a private call during an external call");
    const pool = users.filter((u) => u.id !== "me" && (!currentRoom || currentRoom.members.includes(u.id)));
    setIncomingPrivate((pool[0] ?? users.find((u) => u.id !== "me")!).id);
  };

  const startBroadcast = () => {
    if (!isCommander) return notify("All-rooms broadcast is available to the commander only");
    if (privateTarget) return notify("Can't broadcast during a private call");
    setBroadcasting(true);
  };
  const stopBroadcast = () => setBroadcasting(false);

  const startPrivate = (userId: string) => {
    if (broadcasting) return notify("Private calls are blocked during a commander broadcast");
    setPrivateTarget(userId);
  };
  const stopPrivate = () => setPrivateTarget(null);

  const setMyRole = (role: Role) => {
    if (vehiclePA) setVehiclePA(false);
    setUsers((us) => us.map((u) => (u.id === "me" ? { ...u, role } : u)));
    setBroadcasting(false);
    setExternalCall(null);
  };

  return {
    users, rooms, me, isCommander, currentRoom, micMuted, deafened, privateTarget, broadcasting, speaking, notice,
    vehicleAudio, setVehicleAudio, vehiclePA, setVehiclePA, hasVehicleAudio, hasVehiclePA,
    horn, startHorn, stopHorn, quietMode, setQuietMode,
    setMicMuted, setDeafened, externalCall, externalActive, simulateExternalCall, acceptExternal, declineExternal, endExternal, simulateCommanderBroadcast, deleteRoom, deletedNotice, setDeletedNotice, canEnter, joinRoom, leaveRoom, createRoom,
    startBroadcast, stopBroadcast, startPrivate, stopPrivate, setMyRole, notify, incomingPrivate, simulateIncomingPrivate,
  };
}

export type Intercom = ReturnType<typeof useIntercom>;

/** Press-and-hold helper: fires onStart after `delay`ms, onEnd on release. */
export function useHold(onStart: () => void, onEnd: () => void, delay = 350) {
  const timer = useRef<number | null>(null);
  const active = useRef(false);
  const begin = () => {
    timer.current = window.setTimeout(() => { active.current = true; onStart(); }, delay);
  };
  const end = () => {
    if (timer.current) window.clearTimeout(timer.current);
    if (active.current) { active.current = false; onEnd(); }
  };
  return {
    onPointerDown: begin, onPointerUp: end, onPointerLeave: end, onPointerCancel: end,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
}
