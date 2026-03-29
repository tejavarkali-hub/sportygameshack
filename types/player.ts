export type CompetitorArchetype =
  | "human"
  | "sharpshooter"
  | "sprinter"
  | "clutch-bot"
  | "chaos-lover"
  | "balanced";

export type PerkType =
  | "quick-release"
  | "steady-aim"
  | "sprint-boost"
  | "wider-catch"
  | "clutch-focus";

export interface SkillProfile {
  accuracy: number;
  reaction: number;
  aggression: number;
  consistency: number;
}

export interface Competitor {
  id: string;
  name: string;
  color: string;
  isHuman: boolean;
  archetype: CompetitorArchetype;
  skill: SkillProfile;
  totalScore: number;
  lastRoundScore: number;
  rank: number;
  eliminated: boolean;
  eliminationRound?: number;
  perks: PerkType[];
  comebackBoost: number;
}
