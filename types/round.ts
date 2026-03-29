import { PhysicsTuning, InputState } from "@/types/game";

export type SportType = "basketball" | "soccer" | "tennis" | "dodgeball";

export type ChaosModifierType =
  | "low-gravity"
  | "turbo-mode"
  | "reverse-controls"
  | "giant-ball"
  | "tiny-target"
  | "invisible-ball-flicker"
  | "slippery-floor"
  | "sudden-death-timer";

export interface RoundConfig {
  id: string;
  roundNumber: number;
  sport: SportType;
  modifier: ChaosModifierType;
  eliminations: number;
  duration: number;
  isFinal: boolean;
}

export interface SportMeta {
  id: SportType;
  name: string;
  shortName: string;
  tutorial: string[];
  controls: string;
  objective: string;
  accent: string;
  background: [string, string];
}

export interface ModifierMeta {
  id: ChaosModifierType;
  name: string;
  description: string;
  flavor: string;
}

export interface SportInput {
  dt: number;
  elapsed: number;
  timeLeft: number;
  width: number;
  height: number;
  tuning: PhysicsTuning;
  input: InputState;
  pushEvent: (event: {
    type: "score" | "miss" | "save" | "hit" | "bonus" | "status";
    text: string;
    actorId?: string;
    value?: number;
    impact: number;
  }) => void;
}

export interface SportOutput {
  scoreDelta: number;
  pulse: number;
}

export interface SportRenderInput {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  elapsed: number;
  timeLeft: number;
  tuning: PhysicsTuning;
  clutchMode: boolean;
}

export interface SportDefinition<TState> {
  id: SportType;
  createInitialState: (width: number, height: number, tuning: PhysicsTuning) => TState;
  update: (state: TState, input: SportInput) => SportOutput;
  render: (state: TState, input: SportRenderInput) => void;
}
