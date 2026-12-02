import { useEffect, useState } from "react";
import { X, RotateCcw, Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { assignProfile, comboKey, keyLabel, defaultProfiles, loadProfiles, PLATFORM_ACTIONS, resetProfile, saveProfiles, XBOX_INPUTS, type XboxInput, type XboxMode, type XboxProfiles } from "./xboxMapping";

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
        const dir = (p: "LS" | "RS", [x, y]: [number, number]) => {
          if (y < -0.5) pressed.add(`${p}_UP`); if (y > 0.5) pressed.add(`${p}_DOWN`);
          if (x < -0.5) pressed.add(`${p}_LEFT`); if (x > 0.5) pressed.add(`${p}_RIGHT`);
        };
        dir("LS", ls); dir("RS", rs);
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
  const [profiles, setProfiles] = useState<XboxProfiles>(defaultProfiles);
  const [mode, setMode] = useState<XboxMode>("TO");
  const mapping = profiles[mode];
  const [sel, setSel] = useState<string>("LS");
  const [comboSize, setComboSize] = useState<2 | 3 | null>(null);
  const [pending, setPending] = useState<XboxInput[]>([]);
  const pick = (id: XboxInput) => {
    if (!comboSize) return setSel(id);
    if (pending.includes(id)) return;
    const next = [...pending, id];
    const [a, b, c] = next;
    if (!a) return;
    setSel(b ? comboKey(a, b, c) : a);
    if (next.length === comboSize) { setPending([]); setComboSize(null); }
    else setPending(next);
  };
  const startCombo = (size: 2 | 3) => { setPending([]); setComboSize(comboSize === size ? null : size); };
  const selParts = sel.split("+");
  const live = useGamepad();
  useEffect(() => setProfiles(loadProfiles()), []);
  const update = (next: XboxProfiles) => { setProfiles(next); saveProfiles(next); };

  const part = (id: XboxInput) => ({
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); pick(id); },
    className: cn("cursor-pointer transition-colors hover:brightness-150", live.pressed.has(id) ? "!fill-[var(--active)]" : selParts.includes(id) && "!fill-primary/40"),
    fill: "var(--xbox-part)",
    stroke: selParts.includes(id) ? "var(--primary)" : "var(--xbox-shell-hi)", strokeWidth: selParts.includes(id) ? 3 : 1.5,
    role: "button", "aria-label": XBOX_INPUTS.find((i) => i.id === id)?.label,
  });
  const txt = (x: number, y: number, t: string, s = 16) => <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={s} fontWeight={700} fill="currentColor" pointerEvents="none">{t}</text>;
  const combos = Object.keys(mapping).filter((k) => k.includes("+"));

  return (
    <div className="max-h-[calc(100dvh/var(--ui-zoom)-2rem)] w-[640px] overflow-y-auto rounded-lg border-2 border-header1 bg-panel p-3 text-foreground shadow-2xl">
      <div className="mb-2 flex items-center gap-2 cursor-move">
        <Gamepad2 className="h-6 w-6 text-primary" />
        <b className="text-base">Xbox controller</b>
        <span className={cn("ml-2 rounded px-2 py-0.5 text-xs", live.connected ? "bg-[var(--active)]" : "bg-header2 text-muted-foreground")}>{live.connected ? "Connected" : "Not connected"}</span>
        <Button type="button" variant="secondary" onClick={() => update(resetProfile(profiles, mode))} className="ml-auto h-11 gap-1 bg-header2 px-3 text-sm"><RotateCcw className="h-4 w-4" />Defaults</Button>
        <button type="button" aria-label="Close" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded bg-header2"><X className="h-5 w-5" /></button>
      </div>
      <div role="group" aria-label="Xbox control mode" className="mb-2 flex items-center gap-2">
        {(["TO", "AUTO"] as const).map((value) => (
          <Button key={value} type="button" aria-pressed={mode === value} variant="secondary"
            onClick={() => { setMode(value); setPending([]); setComboSize(null); }}
            className={cn("h-11 min-w-20", mode === value ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-header2")}>
            {value}
          </Button>
        ))}
      </div>
      <div className="mb-2 flex items-center gap-2">
        {([2, 3] as const).map((size) => (
          <Button key={size} type="button" variant="secondary" aria-pressed={comboSize === size} onClick={() => startCombo(size)} className={cn("h-11 px-3", comboSize === size ? "bg-primary text-primary-foreground" : "bg-header2")}>
            Combine {size} buttons
          </Button>
        ))}
        {comboSize && <span role="status" className="text-sm text-primary">Pick {pending.length + 1} of {comboSize}</span>}
      </div>
      <svg viewBox="0 0 600 380" className="w-full text-foreground">
        <defs>
          <radialGradient id="xb-shell" cx="50%" cy="25%" r="80%"><stop offset="0" stopColor="var(--xbox-shell-hi)" /><stop offset="1" stopColor="var(--xbox-shell)" /></radialGradient>
          <radialGradient id="xb-part" cx="40%" cy="30%" r="70%"><stop offset="0" stopColor="var(--xbox-part-hi)" /><stop offset="1" stopColor="var(--xbox-part)" /></radialGradient>
        </defs>
        {/* Triggers & bumpers peeking above the shell */}
        <path d="M118 62 Q130 30 190 30 Q215 30 222 58 Z" {...part("LT")} />
        <path d="M482 62 Q470 30 410 30 Q385 30 378 58 Z" {...part("RT")} />
        {txt(170, 46, `LT${live.lt ? ` ${Math.round(live.lt * 100)}%` : ""}`, 12)}{txt(430, 46, `RT${live.rt ? ` ${Math.round(live.rt * 100)}%` : ""}`, 12)}
        <path d="M92 92 Q110 58 190 56 Q232 56 246 74 L240 86 Q190 74 120 98 Z" {...part("LB")} />
        <path d="M508 92 Q490 58 410 56 Q368 56 354 74 L360 86 Q410 74 480 98 Z" {...part("RB")} />
        {txt(150, 68, "LB", 11)}{txt(450, 68, "RB", 11)}
        {/* Shell */}
        <path d="M300 80 C360 80 400 72 450 76 C520 82 548 120 562 190 C578 270 588 330 548 350 C510 368 478 330 452 296 C436 276 420 268 396 268 L204 268 C180 268 164 276 148 296 C122 330 90 368 52 350 C12 330 22 270 38 190 C52 120 80 82 150 76 C200 72 240 80 300 80 Z"
          fill="url(#xb-shell)" stroke="var(--xbox-shell-hi)" strokeWidth={2} pointerEvents="none" />
        {/* Xbox button */}
        <circle cx={300} cy={112} r={20} {...part("XBOX")} fill="url(#xb-part)" />
        <g pointerEvents="none" stroke="currentColor" strokeWidth={3} fill="none" strokeLinecap="round"><circle cx={300} cy={112} r={10} /><path d="M293 105 L307 119 M307 105 L293 119" /></g>
        {/* View / Menu / Share */}
        <circle cx={262} cy={160} r={11} {...part("VIEW")} fill="url(#xb-part)" />{txt(262, 160, "⧉", 10)}
        <circle cx={338} cy={160} r={11} {...part("MENU")} fill="url(#xb-part)" />{txt(338, 160, "≡", 12)}
        <rect x={288} y={184} width={24} height={14} rx={6} {...part("SHARE")} fill="url(#xb-part)" />{txt(300, 191, "⇪", 9)}
        {/* Left stick */}
        <circle cx={168} cy={155} r={42} fill="var(--xbox-part)" stroke="var(--xbox-shell-hi)" />
        <circle cx={168} cy={155} r={36} {...part("LS")} fill="url(#xb-part)" />
        <circle cx={168 + live.ls[0] * 16} cy={155 + live.ls[1] * 16} r={24} {...part("L3")} fill="var(--xbox-part)" />{txt(168 + live.ls[0] * 16, 155 + live.ls[1] * 16, "L3", 10)}
        {([["LS", 168, 155, 50], ["RS", 372, 238, 48]] as const).map(([st, cx, cy, r]) => (
          <g key={st}>
            {([["UP", 0, -1, "▲"], ["DOWN", 0, 1, "▼"], ["LEFT", -1, 0, "◀"], ["RIGHT", 1, 0, "▶"]] as const).map(([d, dx, dy, t]) => (
              <g key={d}><circle cx={cx + dx * r} cy={cy + dy * r} r={9} {...part(`${st}_${d}` as XboxInput)} />{txt(cx + dx * r, cy + dy * r, t, 8)}</g>
            ))}
          </g>
        ))}
        {/* D-pad */}
        <circle cx={228} cy={238} r={40} fill="var(--xbox-part)" stroke="var(--xbox-shell-hi)" />
        <rect x={216} y={204} width={24} height={26} rx={3} {...part("UP")} fill="url(#xb-part)" />
        <rect x={216} y={246} width={24} height={26} rx={3} {...part("DOWN")} fill="url(#xb-part)" />
        <rect x={194} y={226} width={26} height={24} rx={3} {...part("LEFT")} fill="url(#xb-part)" />
        <rect x={236} y={226} width={26} height={24} rx={3} {...part("RIGHT")} fill="url(#xb-part)" />
        {txt(228, 216, "▲", 9)}{txt(228, 260, "▼", 9)}{txt(206, 238, "◀", 9)}{txt(250, 238, "▶", 9)}
        <circle cx={228} cy={238} r={7} {...part("CENTER")} fill="url(#xb-part)"><title>D-pad center (simulated)</title></circle>
        {/* Right stick */}
        <circle cx={372} cy={238} r={40} fill="var(--xbox-part)" stroke="var(--xbox-shell-hi)" />
        <circle cx={372} cy={238} r={34} {...part("RS")} fill="url(#xb-part)" />
        <circle cx={372 + live.rs[0] * 16} cy={238 + live.rs[1] * 16} r={23} {...part("R3")} fill="var(--xbox-part)" />{txt(372 + live.rs[0] * 16, 238 + live.rs[1] * 16, "R3", 10)}
        {/* Face buttons with Xbox colors */}
        {([["Y", 432, 118, "--xbox-y"], ["X", 398, 152, "--xbox-x"], ["B", 466, 152, "--xbox-b"], ["A", 432, 186, "--xbox-a"]] as const).map(([id, x, y, c]) => (
          <g key={id}>
            <circle cx={x} cy={y} r={18} {...part(id)} fill="url(#xb-part)" />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={19} fontWeight={800} fill={`var(${c})`} pointerEvents="none">{id}</text>
          </g>
        ))}
      </svg>
      <div className="mt-2 grid grid-cols-[1fr_1.3fr] gap-3">
        <div className="max-h-[230px] overflow-y-auto rounded border border-header2">
          {XBOX_INPUTS.map((i) => (
            <button key={i.id} type="button" onClick={() => pick(i.id)}
              className={cn("flex min-h-[36px] w-full items-center justify-between gap-2 border-b border-header2 px-2 text-left text-xs", sel === i.id && "bg-primary/20", live.pressed.has(i.id) && "bg-[var(--active)]")}>
              <span className="font-bold">{i.label}</span><span className={cn("truncate", !mapping[i.id] && "text-muted-foreground")}>{mapping[i.id] ?? "—"}</span>
            </button>
          ))}
          {combos.map((k) => (
            <button key={k} type="button" onClick={() => setSel(k)}
              className={cn("flex min-h-[36px] w-full items-center justify-between gap-2 border-b border-header2 px-2 text-left text-xs", sel === k && "bg-primary/20")}>
              <span className="font-bold">{keyLabel(k)}</span><span className="truncate">{mapping[k]}</span>
            </button>
          ))}
        </div>
        <div className="rounded border border-header2 p-2">
          <div className="mb-1 text-sm">{mode} · Role for <b className="text-primary">{keyLabel(sel)}</b></div>
          <div className="max-h-[200px] overflow-y-auto">
            <button type="button" disabled={comboSize !== null} onClick={() => update(assignProfile(profiles, mode, sel, ""))} className={cn("mb-1 h-9 w-full rounded px-2 text-left text-xs disabled:opacity-50", !mapping[sel] ? "bg-[var(--active)]" : "bg-header2")}>No role</button>
            {PLATFORM_ACTIONS.map((g) => (
              <div key={g.group} className="mb-1">
                <div className="text-[11px] uppercase text-muted-foreground">{g.group}</div>
                <div className="grid grid-cols-2 gap-1">
                  {g.items.map((a) => (
                    <button key={a} type="button" disabled={comboSize !== null} onClick={() => update(assignProfile(profiles, mode, sel, a))}
                      className={cn("min-h-9 rounded px-2 text-left text-xs disabled:opacity-50", mapping[sel] === a ? "bg-[var(--active)]" : "bg-header2")}>{a}</button>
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
