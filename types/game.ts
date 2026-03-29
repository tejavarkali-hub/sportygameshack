import { Competitor } from "@/types/player";
import { ChaosModifierType, RoundConfig, SportType } from "@/types/round";

export type GamePhase =
  | "landing"
  | "tutorial"
  | "round-intro"
  | "playing"
  | "round-results"
  | "elimination"
  | "clutch-intro"
  | "final-showdown"
  | "finished";

export interface InputState {
  left: boolean;
  right: boolean;
  action: boolean;
  actionPressed: boolean;
  actionReleased: boolean;
}

export interface PhysicsTuning {
  gravity: number;
  speedMultiplier: number;
  controlInversion: number;
  ballScale: number;
  targetScale: number;
  invisibilityFlicker: boolean;
  floorGrip: number;
  roundDurationMultiplier: number;
}

export interface HighlightMoment {
  title: string;
  description: string;
  actorId?: string;
  impact: number;
}

export interface GameEvent {
  id: string;
  timestamp: number;
  type: "score" | "miss" | "save" | "hit" | "bonus" | "status";
  text: string;
  actorId?: string;
  value?: number;
  impact: number;
}

export interface RoundTickSnapshot {
  timeLeft: number;
  duration: number;
  sport: SportType;
  modifier: ChaosModifierType;
  playerScore: number;
  aiScores: Record<string, number>;
  events: GameEvent[];
  clutchMode: boolean;
  pulse: number;
}

export interface RoundPlayResult {
  config: RoundConfig;
  playerScore: number;
  aiScores: Record<string, number>;
  events: GameEvent[];
  highlight: HighlightMoment;
}

export interface TournamentState {
  seed: number;
  phase: GamePhase;
  competitors: Competitor[];
  rounds: RoundConfig[];
  currentRoundIndex: number;
  latestTick?: RoundTickSnapshot;
  latestResult?: RoundPlayResult;
  lastEliminated: Competitor[];
  showHowToPlay: boolean;
  championId?: string;
}
