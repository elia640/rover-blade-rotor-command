import { useState } from "react";
import {
  X, Mic, MicOff, Headphones, HeadphoneOff, LogOut, Lock, Plus, Megaphone, Users, Radio, Check, Phone, Trash2, AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useHold, type Intercom, type Role, type Room, type User } from "./useIntercom";
import { Button } from "@/components/ui/button";
import { HornIcon, QuietLock } from "./icons";
import { LangSwitch } from "./IntercomSimulation";

/** Internal Communication System menu — rooms, members, private calls and commander broadcast. */
export function IntercomPanel({ ic, onClose }: { ic: Intercom; onClose: () => void }) {
  const { t } = ic;
  const [confirmRoom, setConfirmRoom] = useState<Room | null>(null);
  const [deleteRoom, setDeleteRoom] = useState<Room | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [creating, setCreating] = useState(false);
  const hornHold = useHold(ic.startHorn, ic.stopHorn, 0);
  const target = ic.users.find((u) => u.id === ic.privateTarget);
  const micBlocked = (ic.broadcasting && !ic.isCommander) || ic.externalActive || ic.vehiclePA;
  const others = ic.rooms.filter((r) => r.id !== ic.currentRoom?.id);
  const allowed = others.filter((r) => ic.canEnter(r));
  const locked = others.filter((r) => !ic.canEnter(r));
  const othersInDelete = deleteRoom ? deleteRoom.members.filter((m) => m !== "me").length : 0;

  return (
    <aside dir={ic.dir} className="relative isolate flex flex-col bg-panel text-foreground">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-1.5">
        <Radio className="size-5 shrink-0 text-primary" />
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold text-primary">{t("Internal Communication", "מערכת קשר פנימי")}</h2>
        <LangSwitch ic={ic} />
        {ic.isCommander && (
          <button type="button" onClick={() => setCreating(true)} title={t("Create room", "יצירת חדר")} aria-label={t("Create room", "יצירת חדר")} className="grid size-10 place-items-center rounded-sm bg-gradient-active text-foreground glow-active">
            <Plus className="size-5" />
          </button>
        )}
        <button type="button" onClick={onClose} title={t("Close (stays connected)", "סגירה (החיבור נשמר)")} aria-label={t("Close intercom", "סגירת הקשר הפנימי")} className="grid size-10 place-items-center rounded-sm text-muted-foreground hover:bg-hover hover:text-foreground">
          <X className="size-5" />
        </button>
      </div>

      {ic.incomingPrivate && (() => {
        const from = ic.users.find((u) => u.id === ic.incomingPrivate);
        return (
          <div className="flex items-start gap-2 border-b border-warning/50 bg-warning/15 px-3 py-2 text-sm">
            <Phone className="mt-0.5 size-4 shrink-0 text-warning animate-broadcast" />
            <div>
              <div className="font-semibold text-warning">{t("Incoming private call", "שיחה פרטית נכנסת")}</div>
              <div className="text-sm text-muted-foreground">
                <b className="text-foreground">{from?.name}</b> ({from && ic.roleLabel(from.role)}) {t("is talking to you directly · only you hear them", "מדבר אליך ישירות · רק אתה שומע אותו")}
              </div>
            </div>
          </div>
        );
      })()}

      {ic.broadcasting && !ic.isCommander && (
        <div className="flex items-start gap-2 border-b border-destructive/50 bg-destructive/15 px-3 py-2 text-sm">
          <Megaphone className="mt-0.5 size-4 shrink-0 text-destructive animate-broadcast" />
          <div>
            <div className="font-semibold text-destructive">{t("Commander all-rooms broadcast active", "כריזת מפקד לכלל החדרים פעילה")}</div>
            <div className="text-sm text-muted-foreground">{ic.isCommander ? t("All rooms are muted — everyone hears you", "כל החדרים מושתקים — כולם שומעים אותך") : t("Microphone and room switching are unavailable", "אין אפשרות להפעיל מיקרופון / לעבור חדר")}</div>
          </div>
        </div>
      )}

      {target && (
        <div className="pointer-events-none absolute inset-x-3 top-16 z-20 flex flex-col items-center gap-2 rounded-lg border-2 border-warning bg-popover/95 px-4 py-5 text-center shadow-panel animate-in zoom-in-95 duration-150">
          <span className="relative grid size-16 place-items-center rounded-full bg-warning/20">
            <span className="absolute inset-0 animate-ping rounded-full bg-warning/30" />
            <Mic className="relative size-8 text-warning" />
          </span>
          <div className="text-sm font-semibold tracking-wide text-warning">{t("Private call active", "שיחה פרטית פעילה")}</div>
          <div className="text-xl font-bold">{target.name}</div>
          <div className="text-sm text-muted-foreground">{ic.roleLabel(target.role)} · {t(`only ${target.name} hears you`, `רק ${target.name} שומע אותך`)}</div>
          <div className="mt-1 rounded-sm bg-warning/15 px-2 py-0.5 text-sm text-warning">{t("Release to return to the room", "שחרר את הלחיצה לחזרה לחדר")}</div>
        </div>
      )}

      {ic.notice && (
        <div className={cn("mx-3 mt-2 rounded-sm border px-3 py-1.5 text-sm", ic.notice.tone === "error" ? "border-destructive/60 bg-destructive/15 text-destructive" : "border-info/50 bg-info/10 text-info")}>
          {ic.notice.text}
        </div>
      )}

      <div className="flex flex-col pb-1">
        {ic.hasVehicleControls && <div className="mx-3 mt-2 rounded-lg border border-input bg-card p-1.5">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-1 text-sm font-semibold text-muted-foreground">
            <span>{t("My vehicle", "הכלי שלי")}</span>
            {ic.hasVehicleTelephonyStatus && (
              <span role="status" aria-label={t("Vehicle-to-vehicle telephony", "טלפוניה בין הכלים")}
                title={t("Vehicle-to-vehicle telephony", "טלפוניה בין הכלים")}
                className={cn("flex items-center gap-1.5", ic.vehicleTelephonyConnected ? "text-success" : "text-destructive")}>
                <span className={cn("size-2 shrink-0 rounded-full", ic.vehicleTelephonyConnected ? "bg-success glow-success" : "bg-destructive")} />
                {ic.vehicleTelephonyConnected ? t("Connected", "מחובר") : t("Not connected", "לא מחובר")}
              </span>
            )}
          </div>
          <div className="flex gap-1.5">
            {ic.hasVehicleAudio && (
              <button type="button" onClick={() => ic.setVehicleAudio(!ic.vehicleAudio)} disabled={ic.externalActive}
                className={cn("flex min-h-11 flex-1 items-center justify-center gap-1 rounded-sm border-2 px-1 text-sm font-semibold leading-tight disabled:opacity-45", ic.vehicleAudio ? "border-primary/60 text-primary hover:text-primary" : "border-input bg-card text-foreground")}>
                <Headphones className="size-4 shrink-0" /> {t("Audio", "שמע")}: {ic.vehicleAudio ? t("On", "פועל") : t("Off", "כבוי")}
              </button>
            )}
            {ic.hasVehiclePA && (
              <button type="button" onClick={() => ic.setVehiclePA(!ic.vehiclePA)} disabled={ic.quietMode}
                className={cn("relative flex min-h-11 flex-1 items-center justify-center gap-1 rounded-sm border-2 px-1 text-sm font-semibold leading-tight disabled:opacity-45", ic.vehiclePA ? "border-primary bg-primary/25 text-primary animate-broadcast" : "border-input bg-card text-foreground")}>
                <Mic className="size-4 shrink-0" /> {t("PA", "כריזה")}: {ic.vehiclePA ? t("On", "פועלת") : t("Off", "כבויה")}{ic.quietMode && <QuietLock />}
              </button>
            )}
            {ic.isCommander && <BroadcastButton ic={ic} compact />}
            {ic.hasHorn && <Button variant="ghost" type="button" {...hornHold} disabled={ic.quietMode} aria-pressed={ic.horn} aria-label={t("Horn (hold)", "צופר (לחיצה ממושכת)")}
              title={ic.quietMode ? t("Horn — blocked, quiet mode on", "צופר — חסום, מצב שקט פעיל") : t("Horn — press and hold", "צופר — לחיצה ממושכת")}
              className={cn("relative flex min-h-11 flex-1 touch-none select-none items-center justify-center gap-1 rounded-sm border-2 px-1 text-sm font-semibold leading-tight disabled:opacity-45",
                ic.horn ? "border-primary/60 text-primary hover:text-primary" : "border-input text-foreground")}>
              <HornIcon className="size-5 shrink-0" /> {ic.horn ? t("Horn", "צופר") : t("Horn (hold)", "צופר (החזק)")}{ic.quietMode && <QuietLock />}
            </Button>}
          </div>
          {ic.quietMode && <div className="mt-1 px-1 text-xs text-warning">{t("Quiet mode is on — horn, PA and lights are off", "מצב שקט פעיל — צופר, כריזה ותאורה כבויים")}</div>}
        </div>}

        {ic.broadcasting && ic.isCommander && (
          <div role="status" className="flex items-start gap-2 border-b border-warning/50 bg-warning/15 px-3 py-2 text-sm">
            <Megaphone className="mt-0.5 size-4 shrink-0 text-warning animate-broadcast" />
            <div>
              <div className="font-semibold text-warning">{t("Commander all-rooms broadcast active", "כריזת מפקד לכלל החדרים פעילה")}</div>
              <div className="text-sm text-muted-foreground">{t("All rooms are muted — everyone hears you", "כל החדרים מושתקים — כולם שומעים אותך")}</div>
            </div>
          </div>
        )}

        <SectionTitle>{t("My room", "החדר שלי")}</SectionTitle>
        {ic.currentRoom ? (
          <div className="mx-3 rounded-lg border-2 border-active bg-active-deep/30 glow-active">
            <div className="flex items-center gap-2 px-2 py-1.5">
              <span className="size-2.5 shrink-0 rounded-full bg-success glow-success" />
              <span className="min-w-0 flex-1 truncate text-base font-bold text-success">{ic.currentRoom.name}</span>
              <span className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground"><Users className="size-3.5" />{ic.currentRoom.members.length}</span>
              <span className="shrink-0 rounded-sm bg-success/20 px-1.5 text-xs text-success">{t("In room", "בחדר")}</span>
              {ic.isCommander && <DeleteBtn ic={ic} onClick={() => setDeleteRoom(ic.currentRoom)} />}
            </div>
            {!ic.broadcasting && (
              <ul className="flex flex-wrap gap-1 border-t border-border px-2 py-1.5">
                {ic.currentRoom.members.map((id) => <MemberChip key={id} user={ic.users.find((x) => x.id === id)!} ic={ic} />)}
              </ul>
            )}
            <div className="grid grid-cols-3 gap-1.5 border-t border-border p-1.5">
              <CtrlButton active={ic.micMuted || micBlocked} tone="danger" disabled={micBlocked} onClick={() => ic.setMicMuted(!ic.micMuted)}
                icon={<Mic />} label={ic.micMuted ? t("Mic muted", "מיקרופון מושתק") : t("Mute mic", "השתקת מיקרופון")} />
              <CtrlButton active={ic.deafened || ic.externalActive} disabled={ic.externalActive} tone="danger" onClick={() => ic.setDeafened(!ic.deafened)}
                icon={<Headphones />} label={ic.deafened ? t("Audio muted", "שמע מושתק") : t("Mute audio", "השתקת שמע")} />
              <CtrlButton tone="warning" onClick={() => setConfirmLeave(true)} icon={<LogOut />} label={t("Leave room", "יציאה מהחדר")} />
            </div>
          </div>
        ) : (
          <div className="mx-3 rounded-lg border-2 border-dashed border-input px-3 py-3 text-center text-sm text-muted-foreground">{t("You are not in a room. Pick a room from the list.", "אינך נמצא בחדר. בחר חדר מהרשימה.")}</div>
        )}

        <div className="mx-3 mt-2 border-t border-border" />

        <SectionTitle hint={t("Long-press a name = private call", "לחיצה ארוכה על שם = שיחה פרטית")}>{t("Available rooms", "חדרים זמינים")} ({allowed.length})</SectionTitle>
        <div className="grid gap-1 px-3">
          {allowed.map((room) => (
            <div key={room.id} className="flex min-h-11 items-center rounded-lg border border-s-4 border-primary/40 border-s-primary bg-drawer">
              <button type="button" onClick={() => setConfirmRoom(room)} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-s-lg px-2 text-start hover:bg-hover">
                <span className="size-2 shrink-0 rounded-full bg-primary" />
                <span className="min-w-0 flex-1 text-sm font-semibold text-primary">{room.name}</span>
                <span className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground"><Users className="size-3.5" />{room.members.length}</span>
              </button>
              {!ic.broadcasting && room.members.length > 0 && (
                <ul className="flex max-w-[45%] shrink-0 flex-wrap gap-1 px-1 py-1">
                  {room.members.map((id) => <MemberChip key={id} user={ic.users.find((x) => x.id === id)!} ic={ic} compact />)}
                </ul>
              )}
              {ic.isCommander && <DeleteBtn ic={ic} onClick={() => setDeleteRoom(room)} />}
            </div>
          ))}
          {allowed.length === 0 && <div className="text-sm text-text-dim">{t("No other rooms available", "אין חדרים נוספים זמינים")}</div>}
        </div>

        {locked.length > 0 && (
          <>
            <SectionTitle>{t("Restricted rooms", "חדרים ללא הרשאה")} ({locked.length})</SectionTitle>
            <div className="grid gap-1 px-3">
              {locked.map((room) => (
                <div key={room.id} title={t("You don't have permission to enter this room", "אין לך הרשאה להיכנס לחדר זה")} className="flex min-h-10 cursor-not-allowed items-center gap-2 rounded-lg border border-dashed border-input bg-panel px-2 opacity-70">
                  <Lock className="size-4 shrink-0 text-text-dim" />
                  <span className="min-w-0 flex-1 truncate text-sm text-text-dim">{room.name}</span>
                  <span className="flex shrink-0 items-center gap-1 text-sm text-text-dim"><Users className="size-3.5" />{room.members.length}</span>
                  <span className="shrink-0 rounded-sm bg-muted px-1.5 text-xs text-text-dim">{t("Locked", "נעול")}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {confirmLeave && ic.currentRoom && (
        <Modal onClose={() => setConfirmLeave(false)}>
          <div className="mb-2 flex items-center gap-2 text-destructive"><LogOut className="size-5" /><b>{t("Leave room", "יציאה מהחדר")}</b></div>
          <p className="mb-2 text-base">{t("Are you sure you want to leave", "האם אתה בטוח שברצונך לצאת מהחדר")} "<b className="text-primary hover:text-primary">{ic.currentRoom.name}</b>"?</p>
          <div className="flex gap-2">
            <button type="button" className="h-11 flex-1 rounded-sm bg-destructive font-semibold text-destructive-foreground glow-danger" onClick={() => { ic.leaveRoom(); setConfirmLeave(false); }}>{t("Leave", "יציאה")}</button>
            <button type="button" className="h-11 flex-1 rounded-sm border border-input hover:bg-hover" onClick={() => setConfirmLeave(false)}>{t("Cancel", "ביטול")}</button>
          </div>
        </Modal>
      )}
      {deleteRoom && (
        <Modal onClose={() => setDeleteRoom(null)}>
          <div className="mb-2 flex items-center gap-2 text-destructive"><Trash2 className="size-5" /><b>{t("Delete room", "מחיקת חדר")}</b></div>
          <p className="mb-2 text-base">{t("Delete room", "למחוק את החדר")} "<b className="text-primary hover:text-primary">{deleteRoom.name}</b>"?</p>
          {othersInDelete > 0 && (
            <p className="mb-4 rounded-sm border border-warning/50 bg-warning/10 px-2 py-1.5 text-sm text-warning">
              {t(
                `${othersInDelete} users are in this room. They will be disconnected and notified that the commander deleted it.`,
                `בחדר נמצאים ${othersInDelete} משתמשים. הם ינותקו ותוצג להם הודעה שהחדר נמחק על ידי המפקד.`,
              )}
            </p>
          )}
          <div className="flex gap-2">
            <button type="button" className="h-11 flex-1 rounded-sm bg-destructive font-semibold text-destructive-foreground glow-danger" onClick={() => { ic.deleteRoom(deleteRoom.id); setDeleteRoom(null); }}>{t("Delete", "מחיקה")}</button>
            <button type="button" className="h-11 flex-1 rounded-sm border border-input hover:bg-hover" onClick={() => setDeleteRoom(null)}>{t("Cancel", "ביטול")}</button>
          </div>
        </Modal>
      )}
      {ic.deletedNotice && (
        <Modal onClose={() => ic.setDeletedNotice(null)}>
          <div className="mb-2 flex items-center gap-2 text-destructive"><AlertTriangle className="size-5" /><b>{t("Room deleted", "החדר נמחק")}</b></div>
          <p className="mb-4 text-sm">
            {t(`The commander deleted room "${ic.deletedNotice}". You were disconnected — pick another room from the list.`, `החדר "${ic.deletedNotice}" נמחק על ידי המפקד. נותקת מהחדר — בחר חדר אחר מהרשימה.`)}
          </p>
          <button type="button" className="h-11 w-full rounded-sm bg-gradient-active font-semibold glow-active" onClick={() => ic.setDeletedNotice(null)}>{t("Got it", "הבנתי")}</button>
        </Modal>
      )}
      {confirmRoom && (
        <Modal onClose={() => setConfirmRoom(null)}>
          <p className="mb-4 text-base">{t("Join room", "להיכנס לחדר")} "<b className="text-primary hover:text-primary">{confirmRoom.name}</b>"?</p>
          <div className="flex gap-2">
            <button type="button" className="h-11 flex-1 rounded-sm bg-gradient-active font-semibold glow-active" onClick={() => { ic.joinRoom(confirmRoom.id); setConfirmRoom(null); }}>{t("Join", "כניסה")}</button>
            <button type="button" className="h-11 flex-1 rounded-sm border border-input hover:bg-hover" onClick={() => setConfirmRoom(null)}>{t("Cancel", "ביטול")}</button>
          </div>
        </Modal>
      )}
      {creating && <CreateRoom ic={ic} onClose={() => setCreating(false)} />}
    </aside>
  );
}

function MemberChip({ user, ic, compact }: { user: User; ic: Intercom; compact?: boolean }) {
  const isMe = user.id === "me";
  const hold = useHold(() => ic.startPrivate(user.id), ic.stopPrivate);
  const speaking = ic.speaking.has(user.id);
  const privateActive = ic.privateTarget === user.id;
  return (
    <li
      {...(isMe ? {} : hold)}
      title={isMe ? undefined : ic.t("Long-press for a private call", "לחיצה ארוכה לשיחה פרטית")}
      className={cn(
        "flex touch-none select-none items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition",
        isMe ? "border-active/60 bg-active/15" : "cursor-pointer border-border bg-card hover:bg-hover",
        privateActive && "scale-110 border-2 border-warning bg-warning text-primary-foreground glow-danger",
        speaking && "animate-speak border-success",
      )}
    >
      <span className={cn("size-1.5 rounded-full", speaking ? "bg-success" : "bg-text-dim")} />
      <span className="font-medium">{user.name}</span>
      {!compact && <span className="text-text-dim">· {ic.roleLabel(user.role)}</span>}
      {isMe && (ic.micMuted || (ic.broadcasting && !ic.isCommander)) && <MicOff className="size-3 text-destructive" />}
      {isMe && ic.deafened && <HeadphoneOff className="size-3 text-destructive" />}
    </li>
  );
}

function CtrlButton({ icon, label, onClick, active, tone, disabled }: { icon: React.ReactNode; label: string; onClick: () => void; active?: boolean; tone: "danger" | "warning"; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-sm border-2 px-1 py-1 text-[13px] leading-tight transition disabled:cursor-not-allowed disabled:opacity-45 [&>svg]:size-4",
        tone === "danger"
          ? active ? "border-input bg-card text-foreground" : "border-primary/60 bg-card text-primary"
          : "border-input bg-card text-foreground",
        tone === "warning" && "hover:border-warning hover:text-warning",
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function BroadcastButton({ ic, compact = false }: { ic: Intercom; compact?: boolean }) {
  const { t } = ic;
  const hold = useHold(ic.startBroadcast, ic.stopBroadcast, 250);
  return (
    <Button variant="ghost"
      {...hold}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        hold.onPointerDown();
      }}
      aria-label={t("Broadcast to all rooms", "כריזה לכלל החדרים")}
      aria-pressed={ic.broadcasting}
      title={t("Long-press — broadcast to all rooms", "לחיצה ארוכה — כריזה לכלל החדרים")}
      className={cn(
        "flex touch-none select-none items-center justify-center whitespace-normal rounded-sm border-2 font-semibold transition",
        compact ? "min-h-11 min-w-0 flex-1 gap-1 px-1 py-1 text-sm leading-tight" : "h-14 w-full gap-2 text-base",
        ic.broadcasting
          ? "border-warning bg-warning/20 text-warning animate-broadcast hover:bg-warning/20 hover:text-warning"
          : "border-input bg-card text-foreground hover:border-warning hover:text-warning",
      )}
    >
      <Megaphone className="size-5" />
      {compact ? t("All rooms (hold)", "כל החדרים (החזק)") : ic.broadcasting ? t("Broadcasting to all rooms...", "משדר לכלל החדרים...") : t("Long-press: broadcast to all rooms", "לחיצה ארוכה: כריזה לכלל החדרים")}
    </Button>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-background/70 p-3" onClick={onClose}>
      <div className="w-full rounded-lg border border-input bg-popover p-4 shadow-panel" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function CreateRoom({ ic, onClose }: { ic: Intercom; onClose: () => void }) {
  const { t } = ic;
  const [name, setName] = useState("");
  const [roles, setRoles] = useState<Role[]>(["driver", "gunner"]);
  const all: Role[] = ["driver", "gunner", "comms", "external"];
  const toggle = (r: Role) => setRoles((rs) => (rs.includes(r) ? rs.filter((x) => x !== r) : [...rs, r]));
  return (
    <Modal onClose={onClose}>
      <h3 className="mb-3 text-base font-semibold text-primary">{t("Create new room", "יצירת חדר חדש")}</h3>
      <label className="mb-1 block text-sm text-muted-foreground" htmlFor="ic-room-name">{t("Room name", "שם החדר")}</label>
      <input id="ic-room-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={t("e.g. Force 300", "לדוגמה: כוח 300")} className="mb-3 h-11 w-full select-text rounded-sm border border-input bg-muted px-2 text-sm outline-none focus:border-active" />
      <div className="mb-1 text-sm text-muted-foreground">{t("Permitted roles", "תפקידים מורשים")}</div>
      <div className="mb-4 grid grid-cols-2 gap-1.5">
        {all.map((r) => (
          <button type="button" key={r} onClick={() => toggle(r)} className={cn("flex min-h-10 items-center gap-1.5 rounded-sm border px-2 text-sm", roles.includes(r) ? "border-active bg-active/20" : "border-input")}>
            <span className={cn("grid size-4 place-items-center rounded-[2px] border", roles.includes(r) ? "border-active bg-active" : "border-input")}>{roles.includes(r) && <Check className="size-3" />}</span>
            {ic.roleLabel(r)}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button type="button" disabled={!name.trim()} className="h-11 flex-1 rounded-sm bg-gradient-active font-semibold glow-active disabled:opacity-45" onClick={() => { ic.createRoom(name.trim(), roles); onClose(); }}>{t("Create", "יצירה")}</button>
        <button type="button" className="h-11 flex-1 rounded-sm border border-input hover:bg-hover" onClick={onClose}>{t("Cancel", "ביטול")}</button>
      </div>
    </Modal>
  );
}

function SectionTitle({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-center justify-between px-3 pb-1 pt-2 text-sm">
      <span className="font-semibold text-muted-foreground">{children}</span>
      {hint && <span className="text-xs text-text-dim">{hint}</span>}
    </div>
  );
}

function DeleteBtn({ ic, onClick }: { ic: Intercom; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} title={ic.t("Delete room", "מחיקת חדר")} aria-label={ic.t("Delete room", "מחיקת חדר")} className="mx-0.5 grid size-9 shrink-0 place-items-center rounded-sm text-text-dim hover:bg-destructive/20 hover:text-destructive">
      <Trash2 className="size-4" />
    </button>
  );
}
