import { useCallback, useEffect, useRef, useState } from "react";
import { startRingtone } from "./sounds";

/** Internal Communication System — synced with the PANDA project; every label exists in Hebrew and English. */
export type Lang = "he" | "en";
export type Role = "driver" | "gunner" | "commander" | "comms" | "external";
type Names = { en: string; he: string };

export const ROLE_LABEL: Record<Role, Names> = {
  driver: { en: "Driver", he: "נהג" },
  gunner: { en: "Gunner", he: "מקלען" },
  commander: { en: "Commander", he: "מפקד" },
  comms: { en: "Comms", he: "איש קשר" },
  external: { en: "Viewer", he: "צופה" },
};

export type User = { id: string; name: string; role: Role; online: boolean };
export type Room = { id: string; name: string; allowedRoles: Role[]; members: string[] };
type RawUser = Omit<User, "name"> & { names: Names };
type RawRoom = Omit<Room, "name"> & { name?: string; names?: Names };

const INITIAL_USERS: RawUser[] = [
  { id: "me", names: { en: "Me", he: "אני" }, role: "commander", online: true },
  { id: "u1", names: { en: "Yossi", he: "יוסי" }, role: "driver", online: true },
  { id: "u2", names: { en: "Danny", he: "דני" }, role: "driver", online: true },
  { id: "u3", names: { en: "Ron", he: "רון" }, role: "gunner", online: true },
  { id: "u4", names: { en: "Michal", he: "מיכל" }, role: "comms", online: true },
  { id: "u5", names: { en: "Avi", he: "אבי" }, role: "gunner", online: true },
  { id: "u6", names: { en: "Shira", he: "שירה" }, role: "external", online: true },
];

const INITIAL_ROOMS: RawRoom[] = [
  { id: "r1", names: { en: "Force 100", he: "כוח 100" }, allowedRoles: ["driver", "gunner", "commander", "comms", "external"], members: ["me", "u1", "u3"] },
  { id: "r2", names: { en: "Force 200", he: "כוח 200" }, allowedRoles: ["driver", "gunner", "commander", "comms"], members: ["u5"] },
  { id: "r3", names: { en: "Drivers", he: "נהגים" }, allowedRoles: ["driver", "commander"], members: ["u2"] },
  { id: "r4", names: { en: "Gunners", he: "מקלענים" }, allowedRoles: ["gunner", "commander"], members: [] },
  { id: "r5", names: { en: "Comms & techs", he: "קשר וטכנאים" }, allowedRoles: ["comms", "external", "commander"], members: ["u4", "u6"] },
];

const DISPATCH: Names = { en: "Dispatch", he: "מוקד" };

export function useIntercom() {
  /** This console is English only; the Hebrew strings stay so the code matches the source project. */
  const lang = "en" as Lang;
  const setLang = (_l: Lang) => {};
  /** Pick the string for the current language. */
  const t = (en: string, he: string) => (lang === "he" ? he : en);
  const roleLabel = (r: Role) => ROLE_LABEL[r][lang];
  const dir: "rtl" | "ltr" = lang === "he" ? "rtl" : "ltr";

  const [rawUsers, setUsers] = useState(INITIAL_USERS);
  const [rawRooms, setRooms] = useState(INITIAL_ROOMS);
  const users: User[] = rawUsers.map(({ names, ...u }) => ({ ...u, name: names[lang] }));
  const rooms: Room[] = rawRooms.map(({ names, name, ...r }) => ({ ...r, name: names ? names[lang] : name ?? "" }));

  const [micMuted, setMicMuted] = useState(false);
  const [deafened, setDeafened] = useState(false);
  const [privateTarget, setPrivateTarget] = useState<string | null>(null);
  const [broadcasting, setBroadcasting] = useState(false);
  const [speaking, setSpeaking] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState<{ text: string; tone: "error" | "info" } | null>(null);
  const noticeTimer = useRef<number | null>(null);
  const externalActiveRef = useRef(false);

  const me = users.find((u) => u.id === "me") ?? users[0];
  if (!me) throw new Error("Intercom requires a current user");
  const isCommander = me.role === "commander";
  const currentRoom = rooms.find((r) => r.members.includes("me")) ?? null;
  const hasRoom = !!currentRoom;

  const notify = useCallback((text: string, tone: "error" | "info" = "error") => {
    setNotice({ text, tone });
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 3500);
  }, []);

  // Simulated real-time voice activity of other members
  useEffect(() => {
    const t = window.setInterval(() => {
      const next = new Set<string>();
      if (!broadcasting) rawUsers.forEach((u) => u.id !== "me" && Math.random() < 0.22 && next.add(u.id));
      if (!micMuted && hasRoom && !broadcasting && !externalActiveRef.current && Math.random() < 0.4) next.add("me");
      if (broadcasting) next.add("me");
      setSpeaking(next);
    }, 1200);
    return () => window.clearInterval(t);
  }, [rawUsers, micMuted, hasRoom, broadcasting]);

  const canEnter = (room: Room) => isCommander || room.allowedRoles.includes(me.role);

  const joinRoom = (roomId: string) => {
    if (broadcasting) return notify(t("Can't switch rooms during an all-rooms broadcast", "לא ניתן לעבור חדר בזמן כריזה לכלל החדרים"));
    setRooms((rs) =>
      rs.map((r) => ({
        ...r,
        members: r.id === roomId ? [...r.members.filter((m) => m !== "me"), "me"] : r.members.filter((m) => m !== "me"),
      })),
    );
    const name = rooms.find((r) => r.id === roomId)?.name;
    notify(t(`Joined room "${name}"`, `נכנסת לחדר "${name}"`), "info");
  };

  const leaveRoom = () => {
    setRooms((rs) => rs.map((r) => ({ ...r, members: r.members.filter((m) => m !== "me") })));
    setPrivateTarget(null);
  };

  const createRoom = (name: string, allowedRoles: Role[]) => {
    setRooms((rs) => [...rs, { id: `r${Date.now()}`, name, allowedRoles: Array.from(new Set([...allowedRoles, "commander" as Role])), members: [] }]);
    notify(t(`Room "${name}" created and shown to all permitted users`, `החדר "${name}" נוצר והוצג לכל המשתמשים המורשים`), "info");
  };

  const [deletedNotice, setDeletedNotice] = useState<string | null>(null);
  const deleteRoom = (roomId: string) => {
    const room = rooms.find((r) => r.id === roomId);
    if (!room) return;
    const affected = room.members.filter((m) => m !== "me");
    if (room.members.includes("me")) { setPrivateTarget(null); setDeletedNotice(room.name); }
    setRooms((rs) => rs.filter((r) => r.id !== roomId));
    const names = affected.map((id) => users.find((u) => u.id === id)?.name).join(", ");
    notify(
      affected.length
        ? t(`Room "${room.name}" deleted. Notified: ${names}`, `החדר "${room.name}" נמחק. נשלחה הודעה ל: ${names}`)
        : t(`Room "${room.name}" deleted`, `החדר "${room.name}" נמחק`),
      "info",
    );
  };

  // Vehicle audio (driver + gunner) and vehicle PA (driver only)
  const [vehicleAudio, setVehicleAudio] = useState(true);
  const [vehiclePA, setVehiclePAState] = useState(false);
  const micBeforePA = useRef(false);
  // Quiet mode (vehicle-wide): horn and vehicle PA are off and can't be turned on.
  const [quietMode, setQuietModeState] = useState(false);
  const [horn, setHorn] = useState(false);
  const setVehiclePA = (on: boolean) => {
    if (on && me.role !== "driver") return;
    if (on && quietMode) return notify(t("Quiet mode is on — vehicle PA is off", "מצב שקט פעיל — הכריזה לרכב כבויה"));
    if (on === vehiclePA) return;
    if (on) { micBeforePA.current = micMuted; setMicMuted(true); }
    else setMicMuted(micBeforePA.current);
    setVehiclePAState(on);
  };
  /** Horn sounds only while the control is held. */
  const startHorn = () => {
    if (me.role !== "driver") return;
    if (quietMode) return notify(t("Quiet mode is on — horn is off", "מצב שקט פעיל — הצופר כבוי"));
    setHorn(true);
  };
  const stopHorn = () => setHorn(false);
  const setQuietMode = (on: boolean) => {
    if (on) { setHorn(false); if (vehiclePA) setVehiclePA(false); }
    setQuietModeState(on);
  };
  const hasVehicleAudio = me.role === "driver" || me.role === "gunner";
  const hasVehiclePA = me.role === "driver";
  const hasHorn = me.role === "driver";
  const hasVehicleControls = hasVehicleAudio || hasVehiclePA || hasHorn || isCommander;
  const hasVehicleTelephonyStatus = me.role === "gunner";
  // Demo equipment-link health, independent of room membership and audio mute.
  const [vehicleTelephonyConnected, setVehicleTelephonyConnected] = useState(true);

  // External call from dispatch (gunner and commander)
  const canReceiveExternal = me.role === "gunner" || isCommander;
  const [rawExternal, setExternalCall] = useState<{ status: "incoming" | "active"; caller: Names; startedAt?: number } | null>(null);
  const externalCall = rawExternal ? { ...rawExternal, caller: rawExternal.caller[lang] } : null;
  const simulateExternalCall = () => {
    if (!canReceiveExternal) return notify(t("External calls are available to the gunner and commander only", "שיחה חיצונית זמינה למקלען ולמפקד בלבד"));
    setExternalCall({ status: "incoming", caller: DISPATCH });
  };
  const audioBeforeExt = useRef(true);
  const acceptExternal = () => {
    setPrivateTarget(null);
    audioBeforeExt.current = vehicleAudio;
    setVehicleAudio(false);
    setExternalCall((c) => (c ? { ...c, status: "active", startedAt: Date.now() } : c));
  };
  const declineExternal = () => setExternalCall(null);
  const endExternal = () => {
    setExternalCall(null);
    setVehicleAudio(audioBeforeExt.current);
    if (currentRoom) notify(t(`External call ended — back in room "${currentRoom.name}"`, `השיחה החיצונית הסתיימה — חזרת לחדר "${currentRoom.name}"`), "info");
  };
  const externalActive = rawExternal?.status === "active";
  externalActiveRef.current = externalActive;
  const ringing = rawExternal?.status === "incoming";
  useEffect(() => (ringing ? startRingtone() : undefined), [ringing]);


  // Demo: let non-commander roles experience a commander broadcast
  const simulateCommanderBroadcast = (on: boolean) => setBroadcasting(on);

  // Demo: another user long-presses my name and talks to me privately
  const [incomingPrivate, setIncomingPrivate] = useState<string | null>(null);
  const simulateIncomingPrivate = (on: boolean) => {
    if (!on) return setIncomingPrivate(null);
    if (broadcasting) return notify(t("Private calls are blocked during a commander broadcast", "שיחה פרטית חסומה בזמן כריזת מפקד"));
    if (externalActiveRef.current) return notify(t("Can't receive a private call during an external call", "לא ניתן לקבל שיחה פרטית בזמן שיחה חיצונית"));
    const pool = users.filter((u) => u.id !== "me" && (!currentRoom || currentRoom.members.includes(u.id)));
    setIncomingPrivate((pool[0] ?? users.find((u) => u.id !== "me")!).id);
  };

  const startBroadcast = () => {
    if (!isCommander) return notify(t("All-rooms broadcast is available to the commander only", "כריזה לכלל החדרים זמינה למפקד בלבד"));
    if (privateTarget) return notify(t("Can't broadcast during a private call", "לא ניתן להפעיל כריזה במהלך שיחה פרטית"));
    setBroadcasting(true);
  };
  const stopBroadcast = () => setBroadcasting(false);

  const startPrivate = (userId: string) => {
    if (broadcasting) return notify(t("Private calls are blocked during a commander broadcast", "שיחה פרטית חסומה בזמן כריזת מפקד"));
    setPrivateTarget(userId);
  };
  const stopPrivate = () => setPrivateTarget(null);

  const setMyRole = (role: Role) => {
    if (vehiclePA) setVehiclePA(false);
    setHorn(false);
    setQuietModeState(false);
    setUsers((us) => us.map((u) => (u.id === "me" ? { ...u, role } : u)));
    setBroadcasting(false);
    setExternalCall(null);
  };

  return {
    lang, setLang, t, roleLabel, dir,
    users, rooms, me, isCommander, currentRoom, micMuted, deafened, privateTarget, broadcasting, speaking, notice,
    vehicleAudio, setVehicleAudio, vehiclePA, setVehiclePA, hasVehicleAudio, hasVehiclePA, hasHorn, hasVehicleControls,
    hasVehicleTelephonyStatus, vehicleTelephonyConnected, setVehicleTelephonyConnected,
    horn, startHorn, stopHorn, quietMode, setQuietMode,
    setMicMuted, setDeafened, canReceiveExternal, externalCall, externalActive, simulateExternalCall, acceptExternal, declineExternal, endExternal, simulateCommanderBroadcast, deleteRoom, deletedNotice, setDeletedNotice, canEnter, joinRoom, leaveRoom, createRoom,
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
