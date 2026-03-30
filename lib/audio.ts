export type SoundCue = "score" | "miss" | "elimination" | "round-intro" | "clutch";

export interface AudioManager {
  enabled: boolean;
  play: (cue: SoundCue) => void;
}

interface CueConfig {
  frequencies: number[];
  duration: number;
  type: OscillatorType;
  volume: number;
}

function getCueConfig(cue: SoundCue) {
  switch (cue) {
    case "score":
      return {
        frequencies: [620, 760],
        duration: 0.12,
        type: "sine" as OscillatorType,
        volume: 0.024
      } satisfies CueConfig;
    case "miss":
      return {
        frequencies: [280],
        duration: 0.12,
        type: "triangle" as OscillatorType,
        volume: 0.016
      } satisfies CueConfig;
    case "elimination":
      return {
        frequencies: [170, 130],
        duration: 0.24,
        type: "triangle" as OscillatorType,
        volume: 0.022
      } satisfies CueConfig;
    case "round-intro":
      return {
        frequencies: [420, 560],
        duration: 0.18,
        type: "sine" as OscillatorType,
        volume: 0.02
      } satisfies CueConfig;
    case "clutch":
      return {
        frequencies: [110, 140],
        duration: 0.26,
        type: "sine" as OscillatorType,
        volume: 0.024
      } satisfies CueConfig;
    default:
      return {
        frequencies: [440],
        duration: 0.12,
        type: "sine" as OscillatorType,
        volume: 0.018
      } satisfies CueConfig;
  }
}

export function createAudioManager(): AudioManager {
  if (typeof window === "undefined") {
    return { enabled: false, play: () => undefined };
  }

  const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    return { enabled: false, play: () => undefined };
  }

  const ctx = new AudioCtx();
  const lastPlayedAt: Partial<Record<SoundCue, number>> = {};

  return {
    enabled: true,
    play(cue: SoundCue) {
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const nowMs = performance.now();
      const minGapMs = cue === "score" ? 75 : 120;

      if (lastPlayedAt[cue] && nowMs - lastPlayedAt[cue] < minGapMs) {
        return;
      }

      lastPlayedAt[cue] = nowMs;

      const { frequencies, duration, type, volume } = getCueConfig(cue);
      const now = ctx.currentTime;
      const gain = ctx.createGain();

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      gain.connect(ctx.destination);

      frequencies.forEach((frequency, index) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, now + index * 0.03);
        osc.connect(gain);
        osc.start(now + index * 0.03);
        osc.stop(now + duration + 0.03);
      });
    }
  };
}
