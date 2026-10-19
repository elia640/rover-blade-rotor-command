import { Minus, Maximize2, Lock, Waves } from "lucide-react";

function FloatBadge() {
  return (
    <span className="flex items-center gap-0.5 rounded-sm bg-success/25 px-1 text-[9px] font-bold uppercase text-success">
      <Waves className="h-2.5 w-2.5" /> Float
    </span>
  );
}
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BladeIcon } from "./icons";
import { CommandIcon } from "./CommandIcon";
import type { BladeCommand } from "./implements";
import { bladeLowestEdge, bladeTiltBelow, bladeHeightBelow, type ImplementMode, type ImplementState, type VehicleAttitude, vehicleProfileTransform, pitchExceeded, rollExceeded } from "./implements";

interface Props {
  state: ImplementState;
  mode: ImplementMode;
  locked: boolean;
  minimized: boolean;
  onToggleMinimize: () => void;
  attitude: VehicleAttitude;
  bladeFloat: boolean;
  command: BladeCommand;
}

const fmtAngle = (a: number) => `${a > 0 ? "+" : ""}${a}°`;

/** Front view of the blade: right tilt = right edge down. */
function BladeFront({ state, active }: { state: ImplementState; active: boolean }) {
  const below = bladeLowestEdge(state) < 0;
  return (
    <svg viewBox="0 0 44 14" className="mt-1 h-3.5 w-11" aria-hidden>
      <line x1="0" y1="11" x2="44" y2="11" className="stroke-muted-foreground" strokeWidth="0.8" strokeDasharray="2 2" />
      <g transform={`rotate(${state.bladeAngle} 22 6)`} style={{ transition: "transform 150ms" }}>
        <rect x="4" y="4" width="36" height="4" rx="1" className={below ? "fill-destructive" : active ? "fill-active" : "fill-primary/70"} />
      </g>
    </svg>
  );
}

/** Rear view of the vehicle tilting left/right with roll. */
function VehicleRear({ roll }: { roll: number }) {
  const bad = rollExceeded(roll);
  return (
    <svg viewBox="0 0 44 24" className="ml-auto mt-1 h-5 w-11" aria-label="Vehicle roll view">
      <line x1="0" y1="20" x2="44" y2="20" className="stroke-muted-foreground" strokeWidth="0.8" strokeDasharray="2 2" />
      <g transform={`rotate(${roll} 22 20)`} className={bad ? "fill-destructive" : "fill-muted-foreground"} style={{ transition: "transform 200ms" }}>
        <rect x="6" y="15" width="8" height="5" rx="1" /><rect x="30" y="15" width="8" height="5" rx="1" />
        <rect x="9" y="10" width="26" height="5" rx="1" /><rect x="15" y="3" width="14" height="7" rx="1" opacity="0.8" />
      </g>
    </svg>
  );
}

/** Side profile of the D9: blade (front, left) and rotor (rear, right) move with their heights. */
function D9Profile({ state, mode, attitude }: { state: ImplementState; mode: ImplementMode; attitude: VehicleAttitude }) {
  const G = 66; // ground line
  const k = 0.16; // px per cm
  const bY = G - state.bladeHeight * k;
  const rY = G - 8; // rotor height is intentionally not visualized
  const tone = (below: boolean, active: boolean) =>
    below ? "fill-destructive stroke-destructive" : active ? "fill-active stroke-active" : "fill-primary/70 stroke-primary/70";
  const bladeCls = tone(bladeLowestEdge(state) < 0, mode === "blade");
  const rotorCls = tone(false, mode === "rotor");
  const t = { transition: "all 200ms" };
  const danger = pitchExceeded(attitude.pitch) || rollExceeded(attitude.roll);
  return (
    <svg viewBox="8 6 150 70" className="h-[96px] w-[150px] shrink-0" style={{ transform: `perspective(220px) rotateX(${-attitude.roll}deg)`, transition: "transform 200ms" }} aria-hidden strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id="d9-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--muted-foreground)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--muted)" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <g transform={vehicleProfileTransform(attitude)} className="motion-safe:transition-transform motion-safe:duration-200">
      <line x1="-60" y1={G} x2="230" y2={G} className="stroke-muted-foreground" strokeWidth="0.8" strokeDasharray="2 3" />
      {/* far side (3D depth), revealed by roll */}
      {attitude.roll !== 0 && <g transform={`translate(${Math.abs(attitude.roll) * 0.12} ${-attitude.roll * 0.22})`} opacity="0.55" style={t}>
        <rect x="44" y={G - 13} width="84" height="13" rx="6.5" className="fill-muted stroke-muted-foreground" strokeWidth="0.8" />
        <path d={`M48 ${G - 13} V${G - 31} H98 V${G - 50} H124 L127 ${G - 30} V${G - 13} Z`} className="fill-muted-foreground/50" />
      </g>}
      {/* tracks */}
      <rect x="44" y={G - 13} width="84" height="13" rx="6.5" className="fill-background" stroke={danger ? "var(--destructive)" : "var(--muted-foreground)"} strokeWidth={danger ? 2.4 : 1.2} />
      {[51, 63, 75, 87, 99, 111, 121].map((x) => <circle key={x} cx={x} cy={G - 6.5} r="3.6" className="fill-muted stroke-muted-foreground" strokeWidth="0.8" />)}
      <path d={`M50 ${G - 13} L72 ${G - 22} H104 L122 ${G - 13} Z`} className="fill-muted-foreground/60" />
      {/* engine hood + cab */}
      <path d={`M48 ${G - 13} V${G - 28} Q48 ${G - 31} 52 ${G - 31} H98 V${G - 13} Z`} fill="url(#d9-body)" stroke={danger ? "var(--destructive)" : "none"} strokeWidth="2.4" />
      <rect x="56" y={G - 38} width="3" height="8" rx="1" className="fill-muted-foreground" />
      {[60, 68, 76, 84].map((x) => <line key={x} x1={x} y1={G - 28} x2={x} y2={G - 16} className="stroke-background/60" strokeWidth="1" />)}
      <path d={`M96 ${G - 13} V${G - 50} H124 L127 ${G - 30} V${G - 13} Z`} fill="url(#d9-body)" stroke={danger ? "var(--destructive)" : "none"} strokeWidth="2.4" />
      <path d={`M100 ${G - 46} H121 L123 ${G - 33} H100 Z`} className="fill-info/30 stroke-background/70" strokeWidth="0.8" />
      <line x1="94" y1={G - 51} x2="127" y2={G - 51} className="stroke-muted-foreground" strokeWidth="2" />
      {/* blade: push arm + moldboard rotated by tilt */}
      <g className={bladeCls} style={t}>
        <path d={`M50 ${G - 9} L30 ${bY - 5}`} strokeWidth="3" fill="none" />
        <path d={`M52 ${G - 24} L30 ${bY - 16}`} strokeWidth="1.6" fill="none" />
        <g transform={`rotate(${state.bladePitch ?? 0} 28 ${bY - 12})`}>
          <path d={`M32 ${bY - 25} Q18 ${bY - 14} 22 ${bY} H33 Q26 ${bY - 12} 35 ${bY - 22} Z`} strokeWidth="0.8" />
        </g>
      </g>
      {/* rotor / ripper */}
      <g className={rotorCls} style={t}>
        <path d={`M127 ${G - 10} L146 ${rY - 20}`} strokeWidth="3" fill="none" />
        <path d={`M127 ${G - 22} L146 ${rY - 28}`} strokeWidth="2" fill="none" />
        <path d={`M144 ${rY - 31} H149 V${rY - 3} L141 ${rY} L144 ${rY - 5} Z`} strokeWidth="0.6" />
      </g>
      </g>
    </svg>
  );
}

/** Always-on telemetry of both implements, overlaid on the video. */
export function ImplementHud({ state, mode, locked, minimized, onToggleMinimize, attitude, bladeFloat, command }: Props) {
  return (
    <div className="w-fit rounded-lg border border-border bg-hud text-xs text-foreground backdrop-blur-sm">
      <div className="flex items-center justify-between gap-1 p-0.5">
        <Button variant="ghost" onClick={onToggleMinimize} aria-label="Open blade indicator" aria-expanded={!minimized}
          className="h-auto gap-2 rounded-md px-2 py-1 text-xs">
          <BladeIcon className="h-4 w-4 text-primary" />
          <span className="font-bold text-primary">BLADE</span>
          <span className={cn("tabular-nums", bladeHeightBelow(state) ? "text-destructive" : "text-foreground")}>{state.bladeHeight}cm</span>
          <span className={cn("tabular-nums", bladeTiltBelow(state) ? "text-destructive" : "text-muted-foreground")}>{fmtAngle(state.bladeAngle)}</span>
          {bladeFloat && <FloatBadge />}
        </Button>
        <Button variant="ghost" size="icon" onClick={onToggleMinimize} aria-label={minimized ? "Expand" : "Minimize"}
          className="mx-0.5 h-6 w-6 rounded-sm text-muted-foreground">
          {minimized ? <Maximize2 /> : <Minus />}
        </Button>
      </div>
      {!minimized && (
        <div className="border-t border-border p-1.5">
          <div className="flex justify-end px-1.5">
            {locked ? <span className="flex items-center gap-1 text-[10px] text-warning"><Lock className="h-3 w-3" /> LOCKED</span>
              : <span className="text-[10px] text-success">{bladeFloat ? "FLOAT BLADE ACTIVE" : mode ? `${mode.toUpperCase()} ACTIVE` : "READY"}</span>}
          </div>
          <div className="flex h-[136px] items-start justify-between gap-1 px-1 py-0.5">
            <div className="flex w-11 shrink-0 flex-col gap-2 leading-none">
              <span className="text-[9px] uppercase text-muted-foreground">Blade</span>
              <div>
                <div className={cn("text-lg font-bold tabular-nums", bladeHeightBelow(state) ? "text-destructive" : "text-foreground")}>
                  {state.bladeHeight}<span className="ml-0.5 text-xs font-medium text-muted-foreground">cm</span>
                </div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">Height</div>
              </div>
              <div>
                <div className={cn("text-lg font-bold tabular-nums", bladeTiltBelow(state) ? "text-destructive" : "text-foreground")}>{fmtAngle(state.bladeAngle)}</div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">Tilt</div>
                <BladeFront state={state} active={mode === "blade"} />
              </div>
            </div>
            <div className="flex w-[150px] shrink-0 flex-col items-center self-center">
              <D9Profile state={state} mode={mode} attitude={attitude} />
              {command && <div aria-label="Selected blade command" className={cn("flex h-7 items-center gap-1 text-[9px] font-semibold", command === "float" ? "text-success" : "text-primary")}>
                <CommandIcon command={command} className="h-7 w-7" />
                {command === "float" ? "Float Blade Active" : command === "pitch" ? "Blade pitch" : command === "tilt-left" ? "Tilt left" : "Tilt both directions"}
              </div>}
            </div>
            <div className="flex w-11 shrink-0 flex-col gap-3 text-right leading-none">
              <span className="text-[9px] uppercase text-muted-foreground">Vehicle</span>
              <div><div className={cn("text-lg font-bold tabular-nums", pitchExceeded(attitude.pitch) && "text-destructive")}>{fmtAngle(attitude.pitch)}</div><div className="mt-1 text-[10px] text-muted-foreground">Pitch</div></div>
              <div><div className={cn("text-lg font-bold tabular-nums", rollExceeded(attitude.roll) && "text-destructive")}>{fmtAngle(attitude.roll)}</div><div className="mt-1 text-[10px] text-muted-foreground">Roll</div></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
