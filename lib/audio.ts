export type SoundCue = "score" | "miss" | "elimination" | "round-intro" | "clutch";

export interface AudioManager {
  enabled: boolean;
  play: (cue: SoundCue) => void;
}

function getCueConfig(cue: SoundCue) {
  switch (cue) {
    case "score":
      return { frequency: 660, duration: 0.09, type: "triangle" as OscillatorType };
    case "miss":
      return { frequency: 220, duration: 0.1, type: "sawtooth" as OscillatorType };
    case "elimination":
      return { frequency: 140, duration: 0.25, type: "square" as OscillatorType };
    case "round-intro":
      return { frequency: 540, duration: 0.13, type: "triangle" as OscillatorType };
    case "clutch":
      return { frequency: 90, duration: 0.28, type: "sine" as OscillatorType };
    default:
      return { frequency: 440, duration: 0.12, type: "sine" as OscillatorType };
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

  return {
    enabled: true,
    play(cue: SoundCue) {
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const { frequency, duration, type } = getCueConfig(cue);
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
  };
}
