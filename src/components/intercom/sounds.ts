/** Simulated audio cues (Web Audio) — ringtone for incoming calls and the vehicle horn. */
let ctx: AudioContext | null = null;
function audio() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Repeating two-tone ring; returns a stop function. */
export function startRingtone(): () => void {
  const ac = audio();
  if (!ac) return () => {};
  const ring = () => {
    const t0 = ac.currentTime;
    for (let i = 0; i < 2; i++) {
      const o = ac.createOscillator(); const g = ac.createGain();
      o.frequency.value = i ? 480 : 440; o.type = "sine";
      g.gain.setValueAtTime(0, t0 + i * 0.5);
      g.gain.linearRampToValueAtTime(0.18, t0 + i * 0.5 + 0.02);
      g.gain.setValueAtTime(0.18, t0 + i * 0.5 + 0.4);
      g.gain.linearRampToValueAtTime(0, t0 + i * 0.5 + 0.45);
      o.connect(g).connect(ac.destination);
      o.start(t0 + i * 0.5); o.stop(t0 + i * 0.5 + 0.5);
    }
  };
  ring();
  const id = window.setInterval(ring, 2500);
  return () => window.clearInterval(id);
}

/** Continuous horn tone while held; returns a stop function. */
export function startHornTone(): () => void {
  const ac = audio();
  if (!ac) return () => {};
  const g = ac.createGain(); g.gain.value = 0.15; g.connect(ac.destination);
  const oscs = [350, 440].map((f) => { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(g); o.start(); return o; });
  return () => { g.gain.setTargetAtTime(0, ac.currentTime, 0.03); oscs.forEach((o) => o.stop(ac.currentTime + 0.2)); };
}
