import { getSavedSensoryProfile } from "@/lib/tanami/sensory-engine";

export function triggerFlowTactileCue(kind: "detent" | "combo" | "roulette", comboStep = 1): void {
  if (typeof window === "undefined") return;
  const profile = getSavedSensoryProfile();

  if (typeof navigator !== "undefined" && "vibrate" in navigator && profile !== "silent") {
    try {
      navigator.vibrate(kind === "combo" ? [14, 24, 18] : 12);
    } catch {}
  }

  if (profile === "silent" || profile === "visual-only") return;

  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const gainMax = profile === "subtle" ? 0.045 : 0.11;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === "detent") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1120, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.028);
      gain.gain.setValueAtTime(gainMax, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } else if (kind === "roulette") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(480 + (comboStep % 5) * 90, now);
      gain.gain.setValueAtTime(gainMax * 0.7, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } else {
      const semitoneBoost = Math.pow(1.059463, Math.min(8, Math.max(0, comboStep - 1)));
      const base = 523.25 * semitoneBoost;
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.setValueAtTime(base * 1.25, now + 0.07);
      osc.frequency.setValueAtTime(base * 1.5, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainMax, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch {}
}