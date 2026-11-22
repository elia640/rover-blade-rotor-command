import { useEffect, useState } from "react";
import { X, RotateCcw, Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { assign, DEFAULT_MAPPING, loadMapping, PLATFORM_ACTIONS, saveMapping, XBOX_INPUTS, type XboxInput, type XboxMapping } from "./xboxMapping";

type Live = { pressed: Set<XboxInput>; ls: [number, number]; rs: [number, number]; lt: number; rt: number; connected: string | null };
const EMPTY: Live = { pressed: new Set(), ls: [0, 0], rs: [0, 0], lt: 0, rt: 0, connected: null };

function useGamepad(): Live {
  const [live, setLive] = useState<Live>(EMPTY);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      const gp = navigator.getGamepads?.().find((g) => g) ?? null;
      if (gp) {
        const pressed = new Set<XboxInput>();
        for (const i of XBOX_INPUTS) if (typeof i.gamepad === "number" && gp.buttons[i.gamepad]?.pressed) pressed.add(i.id);
        const a = (n: number) => { const v = gp.axes[n] ?? 0; return Math.abs(v) < 0.12 ? 0 : v; };
        const ls: [number, number] = [a(0), a(1)], rs: [number, number] = [a(2), a(3)];
        if (ls[0] || ls[1]) pressed.add("LS");
        if (rs[0] || rs[1]) pressed.add("RS");
        setLive({ pressed, ls, rs, lt: gp.buttons[6]?.value ?? 0, rt: gp.buttons[7]?.value ?? 0, connected: gp.id });
      } else setLive((l) => (l.connected ? EMPTY : l));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  return live;
}

export function XboxController({ onClose }: { onClose: () => void }) {
  const [mapping, setMapping] = useState<XboxMapping>(DEFAULT_MAPPING);
  const [sel, setSel] = useState<XboxInput>("LS");
  const live = useGamepad();
  useEffect(() => setMapping(loadMapping()), []);
  const update = (m: XboxMapping) => { setMapping(m); saveMapping(m); };

  const part = (id: XboxInput) => ({
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); setSel(id); },
    className: cn("cursor-pointer transition-colors", live.pressed.has(id) ? "fill-[var(--active)]" : sel === id ? "fill-primary/40" : "fill-[var(--header2)] hover:fill-primary/25"),
    stroke: sel === id ? "var(--primary)" : "currentColor", strokeWidth: sel === id ? 3 : 1.5,
    role: "button", "aria-label": XBOX_INPUTS.find((i) => i.id === id)?.label,
  });
  const txt = (x: number, y: number, t: string, s = 16) => <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={s} fontWeight={700} fill="currentColor" pointerEvents="none">{t}</text>;
  const selInfo = XBOX_INPUTS.find((i) => i.id === sel)!;

  return (
    <div className="w-[640px] rounded-lg border-2 border-header1 bg-panel p-3 text-foreground shadow-2xl">
      <div className="mb-2 flex items-center gap-2 cursor-move">
        <Gamepad2 className="h-6 w-6 text-primary" />
        <b className="text-base">Xbox controller</b>
        <span className={cn("ml-2 rounded px-2 py-0.5 text-xs", live.connected ? "bg-[var(--active)]" : "bg-header2 text-muted-foreground")}>{live.connected ? "Connected" : "Not connected"}</span>
        <button type="button" onClick={() => update({ ...DEFAULT_MAPPING })} className="ml-auto flex h-11 items-center gap-1 rounded bg-header2 px-3 text-sm"><RotateCcw className="h-4 w-4" />Defaults</button>
        <button type="button" aria-label="Close" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded bg-header2"><X className="h-5 w-5" /></button>
      </div>
      <svg viewBox="0 0 600 340" className="w-full text-foreground">
        {/* Bumpers & triggers */}
        <path d="M110 40 h90 v26 h-110 z" {...part("LT")} /><path d="M400 40 h90 l20 26 h-110 z" {...part("RT")} />
        {txt(150, 53, `LT${live.lt ? ` ${Math.round(live.lt * 100)}%` : ""}`, 13)}{txt(450, 53, `RT${live.rt ? ` ${Math.round(live.rt * 100)}%` : ""}`, 13)}
        <path d="M80 72 h140 v18 h-150 z" {...part("LB")} /><path d="M380 72 h140 l10 18 h-150 z" {...part("RB")} />
        {txt(150, 81, "LB", 12)}{txt(450, 81, "RB", 12)}
        {/* Body */}
        <path d="M120 95 C40 95 20 200 30 270 C40 330 100 330 130 290 L180 235 H420 L470 290 C500 330 560 330 570 270 C580 200 560 95 480 95 Z" fill="var(--header1)" stroke="currentColor" strokeWidth={2} />
        {/* Left stick */}
        <circle cx={150} cy={160} r={38} {...part("LS")} />
        <circle cx={150 + live.ls[0] * 18} cy={160 + live.ls[1] * 18} r={22} {...part("L3")} />{txt(150 + live.ls[0] * 18, 160 + live.ls[1] * 18, "L3", 11)}
        {/* Right stick */}
        <circle cx={380} cy={230} r={36} {...part("RS")} />
        <circle cx={380 + live.rs[0] * 18} cy={230 + live.rs[1] * 18} r={21} {...part("R3")} />{txt(380 + live.rs[0] * 18, 230 + live.rs[1] * 18, "R3", 11)}
        {/* D-pad */}
        <rect x={207} y={190} width={26} height={30} rx={4} {...part("UP")} /><rect x={207} y={246} width={26} height={30} rx={4} {...part("DOWN")} />
        <rect x={175} y={220} width={32} height={26} rx={4} {...part("LEFT")} /><rect x={233} y={220} width={32} height={26} rx={4} {...part("RIGHT")} />
        {txt(220, 205, "▲", 11)}{txt(220, 261, "▼", 11)}{txt(191, 233, "◀", 11)}{txt(249, 233, "▶", 11)}
        {/* Face buttons */}
        <circle cx={450} cy={125} r={18} {...part("Y")} />{txt(450, 125, "Y")}
        <circle cx={415} cy={160} r={18} {...part("X")} />{txt(415, 160, "X")}
        <circle cx={485} cy={160} r={18} {...part("B")} />{txt(485, 160, "B")}
        <circle cx={450} cy={195} r={18} {...part("A")} />{txt(450, 195, "A")}
        {/* Center */}
        <circle cx={300} cy={118} r={20} {...part("XBOX")} />{txt(300, 118, "⊗", 18)}
        <circle cx={255} cy={160} r={12} {...part("VIEW")} />{txt(255, 160, "⧉", 11)}
        <circle cx={345} cy={160} r={12} {...part("MENU")} />{txt(345, 160, "≡", 13)}
        <rect x={290} y={170} width={20} height={12} rx={4} {...part("SHARE")} />
      </svg>
      <div className="mt-2 grid grid-cols-[1fr_1.3fr] gap-3">
        <div className="max-h-[230px] overflow-y-auto rounded border border-header2">
          {XBOX_INPUTS.map((i) => (
            <button key={i.id} type="button" onClick={() => setSel(i.id)}
              className={cn("flex min-h-[36px] w-full items-center justify-between gap-2 border-b border-header2 px-2 text-left text-xs", sel === i.id && "bg-primary/20", live.pressed.has(i.id) && "bg-[var(--active)]")}>
              <span className="font-bold">{i.label}</span><span className={cn("truncate", !mapping[i.id] && "text-muted-foreground")}>{mapping[i.id] ?? "—"}</span>
            </button>
          ))}
        </div>
        <div className="rounded border border-header2 p-2">
          <div className="mb-1 text-sm">Role for <b className="text-primary">{selInfo.label}</b></div>
          <div className="max-h-[200px] overflow-y-auto">
            <button type="button" onClick={() => update(assign(mapping, sel, ""))} className={cn("mb-1 h-9 w-full rounded px-2 text-left text-xs", !mapping[sel] ? "bg-[var(--active)]" : "bg-header2")}>No role</button>
            {PLATFORM_ACTIONS.map((g) => (
              <div key={g.group} className="mb-1">
                <div className="text-[11px] uppercase text-muted-foreground">{g.group}</div>
                <div className="grid grid-cols-2 gap-1">
                  {g.items.map((a) => (
                    <button key={a} type="button" onClick={() => update(assign(mapping, sel, a))}
                      className={cn("min-h-9 rounded px-2 text-left text-xs", mapping[sel] === a ? "bg-[var(--active)]" : "bg-header2")}>{a}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
