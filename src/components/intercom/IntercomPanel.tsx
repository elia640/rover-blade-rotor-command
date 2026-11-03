import { useState } from "react";
import {
  X, Mic, MicOff, Headphones, HeadphoneOff, LogOut, Lock, Plus, Megaphone, Users, Radio, Check, Phone, Trash2, AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLE_LABEL, useHold, type Intercom, type Role, type Room, type User } from "./useIntercom";
import { Button } from "@/components/ui/button";
import { HornIcon } from "@/components/teleop/icons";
import { QuietLock } from "@/components/teleop/QuietLock";

/** Internal Communication System menu — rooms, members, private calls and commander broadcast. */
export function IntercomPanel({ ic, onClose }: { ic: Intercom; onClose: () => void }) {
  const [confirmRoom, setConfirmRoom] = useState<Room | null>(null);
  const [deleteRoom, setDeleteRoom] = useState<Room | null>(null);
  const [creating, setCreating] = useState(false);
  const hornHold = useHold(ic.startHorn, ic.stopHorn, 250);
  const target = ic.users.find((u) => u.id === ic.privateTarget);
  const micBlocked = (ic.broadcasting && !ic.isCommander) || ic.externalActive || ic.vehiclePA;
  const others = ic.rooms.filter((r) => r.id !== ic.currentRoom?.id);
  const allowed = others.filter((r) => ic.canEnter(r));
  const locked = others.filter((r) => !ic.canEnter(r));

  return (
    <aside className="relative isolate flex flex-col bg-panel text-foreground">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-1.5">
        <Radio className="size-5 shrink-0 text-primary" />
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold text-primary">Internal Communication</h2>
        {ic.isCommander && (
          <button type="button" onClick={() => setCreating(true)} title="Create room" aria-label="Create room" className="grid size-10 place-items-center rounded-sm bg-gradient-active text-foreground glow-active">
            <Plus className="size-5" />
          </button>
        )}
        <button type="button" onClick={onClose} title="Close (stays connected)" aria-label="Close intercom" className="grid size-10 place-items-center rounded-sm text-muted-foreground hover:bg-hover hover:text-foreground">
          <X className="size-5" />
        </button>
      </div>

      {/* Identity */}
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-1.5 text-sm">
        <span className="text-muted-foreground">Signed in as: <b className="text-foreground">{ROLE_LABEL[ic.me.role]}</b></span>
        <span className="flex items-center gap-1.5 text-success"><span className="size-2 rounded-full bg-success glow-success" />Connected</span>
      </div>

      {ic.incomingPrivate && (() => {
        const from = ic.users.find((u) => u.id === ic.incomingPrivate);
        return (
          <div className="flex items-start gap-2 border-b border-warning/50 bg-warning/15 px-3 py-2 text-sm">
            <Phone className="mt-0.5 size-4 shrink-0 text-warning animate-broadcast" />
            <div>
              <div className="font-semibold text-warning">Incoming private call</div>
              <div className="text-sm text-muted-foreground"><b className="text-foreground">{from?.name}</b> ({from && ROLE_LABEL[from.role]}) is talking to you directly · only you hear them</div>
            </div>
          </div>
        );
      })()}

      {ic.broadcasting && (
        <div className="flex items-start gap-2 border-b border-destructive/50 bg-destructive/15 px-3 py-2 text-sm">
          <Megaphone className="mt-0.5 size-4 shrink-0 text-destructive animate-broadcast" />
          <div>
            <div className="font-semibold text-destructive">Commander all-rooms broadcast active</div>
            <div className="text-sm text-muted-foreground">{ic.isCommander ? "All rooms are muted — everyone hears you" : "Microphone and room switching are unavailable"}</div>
          </div>
        </div>
      )}

      {target && (
        <div className="pointer-events-none absolute inset-x-3 top-16 z-20 flex flex-col items-center gap-2 rounded-lg border-2 border-warning bg-popover/95 px-4 py-5 text-center shadow-panel animate-in zoom-in-95 duration-150">
          <span className="relative grid size-16 place-items-center rounded-full bg-warning/20">
            <span className="absolute inset-0 animate-ping rounded-full bg-warning/30" />
            <Mic className="relative size-8 text-warning" />
          </span>
          <div className="text-sm font-semibold tracking-wide text-warning">Private call active</div>
          <div className="text-xl font-bold">{target.name}</div>
          <div className="text-sm text-muted-foreground">{ROLE_LABEL[target.role]} · only {target.name} hears you</div>
          <div className="mt-1 rounded-sm bg-warning/15 px-2 py-0.5 text-sm text-warning">Release to return to the room</div>
        </div>
      )}

      {ic.notice && (
        <div className={cn("mx-3 mt-2 rounded-sm border px-3 py-1.5 text-sm", ic.notice.tone === "error" ? "border-destructive/60 bg-destructive/15 text-destructive" : "border-info/50 bg-info/10 text-info")}>
          {ic.notice.text}
        </div>
      )}

      <div className="flex flex-col pb-1">
        <div className="mx-3 mt-2 rounded-lg border border-input bg-card p-1.5">
          <div className="mb-1 px-1 text-sm font-semibold text-muted-foreground">My vehicle</div>
          <div className="flex gap-1.5">
            {ic.hasVehicleAudio && (
              <button type="button" onClick={() => ic.setVehicleAudio(!ic.vehicleAudio)} disabled={ic.externalActive}
                className={cn("flex min-h-11 flex-1 items-center justify-center gap-1 rounded-sm border-2 px-1 text-sm font-semibold leading-tight disabled:opacity-45", ic.vehicleAudio ? "border-primary/60 text-primary" : "border-destructive bg-destructive/15 text-destructive")}>
                {ic.vehicleAudio ? <Headphones className="size-4 shrink-0" /> : <HeadphoneOff className="size-4 shrink-0" />} Audio: {ic.vehicleAudio ? "On" : "Off"}
              </button>
            )}
            {ic.hasVehiclePA && (
              <button type="button" onClick={() => ic.setVehiclePA(!ic.vehiclePA)} disabled={ic.quietMode}
                className={cn("relative flex min-h-11 flex-1 items-center justify-center gap-1 rounded-sm border-2 px-1 text-sm font-semibold leading-tight disabled:opacity-45", ic.vehiclePA ? "border-primary bg-primary/25 text-primary animate-broadcast" : "border-destructive bg-destructive/15 text-destructive")}>
                {ic.vehiclePA ? <Mic className="size-4 shrink-0" /> : <MicOff className="size-4 shrink-0" />} PA: {ic.vehiclePA ? "On" : "Off"}{ic.quietMode && <QuietLock />}
              </button>
            )}
            <button type="button" {...hornHold} disabled={ic.quietMode} aria-pressed={ic.horn} aria-label="Horn (hold)"
              title={ic.quietMode ? "Horn — blocked, quiet mode on" : "Horn — press and hold"}
              className={cn("relative flex min-h-11 flex-1 touch-none select-none items-center justify-center gap-1 rounded-sm border-2 px-1 text-sm font-semibold leading-tight disabled:opacity-45",
                ic.horn ? "border-intercom-headset text-intercom-headset" : "border-input text-foreground")}>
              <HornIcon className="size-5 shrink-0" /> {ic.horn ? "Horn" : "Horn (hold)"}{ic.quietMode && <QuietLock />}
            </button>
          </div>
          {ic.quietMode && <div className="mt-1 px-1 text-xs text-warning">Quiet mode is on — horn, PA and lights are off</div>}
        </div>

        <SectionTitle>My room</SectionTitle>
        {ic.currentRoom ? (
          <div className="mx-3 rounded-lg border-2 border-active bg-active-deep/30 glow-active">
            <div className="flex items-center gap-2 px-2 py-1.5">
              <span className="size-2.5 shrink-0 rounded-full bg-success glow-success" />
              <span className="min-w-0 flex-1 truncate text-base font-bold text-success">{ic.currentRoom.name}</span>
              <span className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground"><Users className="size-3.5" />{ic.currentRoom.members.length}</span>
              <span className="shrink-0 rounded-sm bg-success/20 px-1.5 text-xs text-success">In room</span>
              {ic.isCommander && <DeleteBtn onClick={() => setDeleteRoom(ic.currentRoom)} />}
            </div>
            {!ic.broadcasting && (
              <ul className="flex flex-wrap gap-1 border-t border-border px-2 py-1.5">
                {ic.currentRoom.members.map((id) => <MemberChip key={id} user={ic.users.find((x) => x.id === id)!} ic={ic} />)}
              </ul>
            )}
            <div className="grid grid-cols-3 gap-1.5 border-t border-border p-1.5">
              <CtrlButton active={ic.micMuted || micBlocked} tone="danger" disabled={micBlocked} onClick={() => ic.setMicMuted(!ic.micMuted)}
                icon={ic.micMuted || micBlocked ? <MicOff /> : <Mic />} label={ic.micMuted ? "Mic muted" : "Mute mic"} />
              <CtrlButton active={ic.deafened || ic.externalActive} disabled={ic.externalActive} tone="danger" onClick={() => ic.setDeafened(!ic.deafened)}
                icon={ic.deafened ? <HeadphoneOff /> : <Headphones />} label={ic.deafened ? "Audio muted" : "Mute audio"} />
              <CtrlButton tone="warning" onClick={ic.leaveRoom} icon={<LogOut />} label="Leave room" />
            </div>
          </div>
        ) : (
          <div className="mx-3 rounded-lg border-2 border-dashed border-input px-3 py-3 text-center text-sm text-muted-foreground">You are not in a room. Pick a room from the list.</div>
        )}

        <div className="mx-3 mt-2 border-t border-border" />

        <SectionTitle hint="Long-press a name = private call">Available rooms ({allowed.length})</SectionTitle>
        <div className="grid gap-1 px-3">
          {allowed.map((room) => (
            <div key={room.id} className="flex min-h-11 items-center rounded-lg border border-l-4 border-primary/40 border-l-primary bg-drawer">
              <button type="button" onClick={() => setConfirmRoom(room)} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-l-lg px-2 text-left hover:bg-hover">
                <span className="size-2 shrink-0 rounded-full bg-primary" />
                <span className="min-w-0 flex-1 text-sm font-semibold text-primary">{room.name}</span>
                <span className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground"><Users className="size-3.5" />{room.members.length}</span>
              </button>
              {!ic.broadcasting && room.members.length > 0 && (
                <ul className="flex max-w-[45%] shrink-0 flex-wrap gap-1 px-1 py-1">
                  {room.members.map((id) => <MemberChip key={id} user={ic.users.find((x) => x.id === id)!} ic={ic} compact />)}
                </ul>
              )}
              {ic.isCommander && <DeleteBtn onClick={() => setDeleteRoom(room)} />}
            </div>
          ))}
          {allowed.length === 0 && <div className="text-sm text-text-dim">No other rooms available</div>}
        </div>

        {locked.length > 0 && (
          <>
            <SectionTitle>Restricted rooms ({locked.length})</SectionTitle>
            <div className="grid gap-1 px-3">
              {locked.map((room) => (
                <div key={room.id} title="You don't have permission to enter this room" className="flex min-h-10 cursor-not-allowed items-center gap-2 rounded-lg border border-dashed border-input bg-panel px-2 opacity-70">
                  <Lock className="size-4 shrink-0 text-text-dim" />
                  <span className="min-w-0 flex-1 truncate text-sm text-text-dim">{room.name}</span>
                  <span className="flex shrink-0 items-center gap-1 text-sm text-text-dim"><Users className="size-3.5" />{room.members.length}</span>
                  <span className="shrink-0 rounded-sm bg-muted px-1.5 text-xs text-text-dim">Locked</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {ic.isCommander && (
        <div className="border-t border-border p-1.5">
          <BroadcastButton ic={ic} />
        </div>
      )}

      {deleteRoom && (
        <Modal onClose={() => setDeleteRoom(null)}>
          <div className="mb-2 flex items-center gap-2 text-destructive"><Trash2 className="size-5" /><b>Delete room</b></div>
          <p className="mb-2 text-base">Delete room "<b className="text-primary">{deleteRoom.name}</b>"?</p>
          {deleteRoom.members.filter((m) => m !== "me").length > 0 && (
            <p className="mb-4 rounded-sm border border-warning/50 bg-warning/10 px-2 py-1.5 text-sm text-warning">
              {deleteRoom.members.filter((m) => m !== "me").length} users are in this room. They will be disconnected and notified that the commander deleted it.
            </p>
          )}
          <div className="flex gap-2">
            <button type="button" className="h-11 flex-1 rounded-sm bg-destructive font-semibold text-destructive-foreground glow-danger" onClick={() => { ic.deleteRoom(deleteRoom.id); setDeleteRoom(null); }}>Delete</button>
            <button type="button" className="h-11 flex-1 rounded-sm border border-input hover:bg-hover" onClick={() => setDeleteRoom(null)}>Cancel</button>
          </div>
        </Modal>
      )}
      {ic.deletedNotice && (
        <Modal onClose={() => ic.setDeletedNotice(null)}>
          <div className="mb-2 flex items-center gap-2 text-destructive"><AlertTriangle className="size-5" /><b>Room deleted</b></div>
          <p className="mb-4 text-sm">The commander deleted room "<b>{ic.deletedNotice}</b>". You were disconnected — pick another room from the list.</p>
          <button type="button" className="h-11 w-full rounded-sm bg-gradient-active font-semibold glow-active" onClick={() => ic.setDeletedNotice(null)}>Got it</button>
        </Modal>
      )}
      {confirmRoom && (
        <Modal onClose={() => setConfirmRoom(null)}>
          <p className="mb-4 text-base">Join room "<b className="text-primary">{confirmRoom.name}</b>"?</p>
          <div className="flex gap-2">
            <button type="button" className="h-11 flex-1 rounded-sm bg-gradient-active font-semibold glow-active" onClick={() => { ic.joinRoom(confirmRoom.id); setConfirmRoom(null); }}>Join</button>
            <button type="button" className="h-11 flex-1 rounded-sm border border-input hover:bg-hover" onClick={() => setConfirmRoom(null)}>Cancel</button>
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
      title={isMe ? undefined : "Long-press for a private call"}
      className={cn(
        "flex touch-none select-none items-center gap-1 rounded-sm border px-1.5 py-1 text-xs transition",
        isMe ? "border-active/60 bg-active/15" : "cursor-pointer border-border bg-card hover:bg-hover",
        privateActive && "scale-110 border-2 border-warning bg-warning text-primary-foreground glow-danger",
        speaking && "animate-speak border-success",
      )}
    >
      <span className={cn("size-1.5 rounded-full", speaking ? "bg-success" : "bg-text-dim")} />
      <span className="font-medium">{user.name}</span>
      {!compact && <span className="text-text-dim">· {ROLE_LABEL[user.role]}</span>}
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
        active && tone === "danger" ? "border-destructive bg-destructive/20 text-destructive glow-danger" : "border-input bg-card text-foreground",
        tone === "warning" && "hover:border-warning hover:text-warning",
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export function BroadcastButton({ ic }: { ic: Intercom }) {
  const hold = useHold(ic.startBroadcast, ic.stopBroadcast, 250);
  return (
    <Button variant="ghost"
      {...hold}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        hold.onPointerDown();
      }}
      aria-label="Broadcast to all rooms"
      aria-pressed={ic.broadcasting}
      title="Long-press — broadcast to all rooms"
      className={cn(
        "flex h-14 w-full touch-none select-none items-center justify-center gap-2 whitespace-normal rounded-sm border-2 text-base font-semibold transition",
        ic.broadcasting
          ? "border-destructive bg-destructive text-destructive-foreground glow-danger animate-broadcast hover:bg-destructive"
          : "border-input bg-card text-destructive hover:border-destructive hover:text-destructive",
      )}
    >
      <Megaphone className="size-5" />
      {ic.broadcasting ? "Broadcasting to all rooms..." : "Long-press: broadcast to all rooms"}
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
  const [name, setName] = useState("");
  const [roles, setRoles] = useState<Role[]>(["driver", "gunner"]);
  const all: Role[] = ["driver", "gunner", "comms", "external"];
  const toggle = (r: Role) => setRoles((rs) => (rs.includes(r) ? rs.filter((x) => x !== r) : [...rs, r]));
  return (
    <Modal onClose={onClose}>
      <h3 className="mb-3 text-base font-semibold text-primary">Create new room</h3>
      <label className="mb-1 block text-sm text-muted-foreground" htmlFor="ic-room-name">Room name</label>
      <input id="ic-room-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Force 300" className="mb-3 h-11 w-full select-text rounded-sm border border-input bg-muted px-2 text-sm outline-none focus:border-active" />
      <div className="mb-1 text-sm text-muted-foreground">Permitted roles</div>
      <div className="mb-4 grid grid-cols-2 gap-1.5">
        {all.map((r) => (
          <button type="button" key={r} onClick={() => toggle(r)} className={cn("flex min-h-10 items-center gap-1.5 rounded-sm border px-2 text-sm", roles.includes(r) ? "border-active bg-active/20" : "border-input")}>
            <span className={cn("grid size-4 place-items-center rounded-[2px] border", roles.includes(r) ? "border-active bg-active" : "border-input")}>{roles.includes(r) && <Check className="size-3" />}</span>
            {ROLE_LABEL[r]}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button type="button" disabled={!name.trim()} className="h-11 flex-1 rounded-sm bg-gradient-active font-semibold glow-active disabled:opacity-45" onClick={() => { ic.createRoom(name.trim(), roles); onClose(); }}>Create</button>
        <button type="button" className="h-11 flex-1 rounded-sm border border-input hover:bg-hover" onClick={onClose}>Cancel</button>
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

function DeleteBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} title="Delete room" aria-label="Delete room" className="mx-0.5 grid size-9 shrink-0 place-items-center rounded-sm text-text-dim hover:bg-destructive/20 hover:text-destructive">
      <Trash2 className="size-4" />
    </button>
  );
}
