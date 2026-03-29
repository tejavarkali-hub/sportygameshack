import { Competitor, CompetitorArchetype, SkillProfile } from "@/types/player";

export const GAME_TITLE = "Sports Royale: Chaos Cup";
export const GAME_SUBTITLE = "Survive the chaos. Master every sport. Outlast every rival.";

export const HUMAN_COMPETITOR_ID = "you";

export const COMPETITOR_NAMES = ["Nova", "Blitz", "Echo", "Viper", "Jett", "Apex", "Pixel", "Onyx"];

export const COMPETITOR_COLORS = [
  "#22d3ee",
  "#f97316",
  "#a3e635",
  "#f43f5e",
  "#60a5fa",
  "#f59e0b",
  "#14b8a6",
  "#c084fc"
];

export const AI_ARCHETYPES: Array<Exclude<CompetitorArchetype, "human">> = [
  "sharpshooter",
  "sprinter",
  "clutch-bot",
  "chaos-lover",
  "balanced",
  "sprinter",
  "balanced",
  "sharpshooter"
];

const ARCHETYPE_BASELINE: Record<Exclude<CompetitorArchetype, "human">, SkillProfile> = {
  sharpshooter: { accuracy: 0.88, reaction: 0.62, aggression: 0.6, consistency: 0.84 },
  sprinter: { accuracy: 0.64, reaction: 0.88, aggression: 0.8, consistency: 0.65 },
  "clutch-bot": { accuracy: 0.73, reaction: 0.7, aggression: 0.72, consistency: 0.77 },
  "chaos-lover": { accuracy: 0.69, reaction: 0.73, aggression: 0.78, consistency: 0.66 },
  balanced: { accuracy: 0.73, reaction: 0.74, aggression: 0.7, consistency: 0.73 }
};

export function buildInitialCompetitors(): Competitor[] {
  const human: Competitor = {
    id: HUMAN_COMPETITOR_ID,
    name: "You",
    color: "#f8fafc",
    isHuman: true,
    archetype: "human",
    skill: { accuracy: 0.75, reaction: 0.75, aggression: 0.7, consistency: 0.72 },
    totalScore: 0,
    lastRoundScore: 0,
    rank: 1,
    eliminated: false,
    perks: [],
    comebackBoost: 0
  };

  const ais = COMPETITOR_NAMES.map((name, index) => {
    const archetype = AI_ARCHETYPES[index];
    const baseline = ARCHETYPE_BASELINE[archetype];
    return {
      id: `ai-${index + 1}`,
      name,
      color: COMPETITOR_COLORS[index],
      isHuman: false,
      archetype,
      skill: {
        accuracy: baseline.accuracy + (index % 2 === 0 ? 0.02 : -0.01),
        reaction: baseline.reaction + (index % 3 === 0 ? 0.03 : -0.02),
        aggression: baseline.aggression + (index % 2 === 1 ? 0.02 : -0.01),
        consistency: baseline.consistency + (index % 4 === 0 ? 0.02 : -0.02)
      },
      totalScore: 0,
      lastRoundScore: 0,
      rank: index + 2,
      eliminated: false,
      perks: [],
      comebackBoost: 0
    };
  });

  return [human, ...ais];
}

export const PERK_LABELS = {
  "quick-release": "Quick Release",
  "steady-aim": "Steady Aim",
  "sprint-boost": "Sprint Boost",
  "wider-catch": "Wider Catch Window",
  "clutch-focus": "Clutch Focus"
} as const;

export const HOW_TO_PLAY_BULLETS = [
  "Compete through wild sports mini-games",
  "Every round adds a chaos modifier",
  "Score high to avoid elimination",
  "Outlast every rival to win the Chaos Cup"
];

export const CONTROL_HINTS = [
  "Move: A/D or Arrow Keys",
  "Action: Hold + Release Space",
  "Dodge/Catch (Dodgeball): Tap Space"
];
