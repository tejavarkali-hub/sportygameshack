import { Competitor } from "@/types/player";
import { ChaosModifierType, SportType } from "@/types/round";
import { clamp, seededRandom } from "@/lib/utils";

export interface AIRuntime {
  id: string;
  score: number;
  scoreBank: number;
  pace: number;
  burstTimer: number;
  reaction: number;
  aggression: number;
  consistency: number;
  rng: () => number;
}

const SPORT_WEIGHTS: Record<SportType, { accuracy: number; reaction: number; aggression: number; consistency: number }> = {
  basketball: { accuracy: 0.46, reaction: 0.2, aggression: 0.18, consistency: 0.16 },
  soccer: { accuracy: 0.44, reaction: 0.22, aggression: 0.2, consistency: 0.14 },
  tennis: { accuracy: 0.26, reaction: 0.44, aggression: 0.1, consistency: 0.2 },
  dodgeball: { accuracy: 0.18, reaction: 0.38, aggression: 0.25, consistency: 0.19 }
};

function modifierAffinity(archetype: Competitor["archetype"], modifier: ChaosModifierType) {
  if (archetype === "chaos-lover") {
    return 0.12;
  }

  if (archetype === "sprinter" && (modifier === "turbo-mode" || modifier === "sudden-death-timer")) {
    return 0.08;
  }

  if (archetype === "sharpshooter" && modifier === "tiny-target") {
    return 0.06;
  }

  if (archetype === "clutch-bot" && modifier === "reverse-controls") {
    return 0.05;
  }

  return 0;
}

function sportArchetypeBonus(archetype: Competitor["archetype"], sport: SportType) {
  if (archetype === "sharpshooter" && (sport === "basketball" || sport === "soccer")) {
    return 0.08;
  }

  if (archetype === "sprinter" && (sport === "dodgeball" || sport === "tennis")) {
    return 0.08;
  }

  if (archetype === "clutch-bot" && sport === "tennis") {
    return 0.05;
  }

  return 0;
}

export function buildAIRuntime(
  aiPlayers: Competitor[],
  options: {
    roundNumber: number;
    sport: SportType;
    modifier: ChaosModifierType;
    clutchMode: boolean;
    seed: number;
  }
): AIRuntime[] {
  const weight = SPORT_WEIGHTS[options.sport];

  return aiPlayers.map((competitor, index) => {
    const rng = seededRandom(options.seed + (index + 1) * 997 + options.roundNumber * 113);

    const weightedSkill =
      competitor.skill.accuracy * weight.accuracy +
      competitor.skill.reaction * weight.reaction +
      competitor.skill.aggression * weight.aggression +
      competitor.skill.consistency * weight.consistency;

    const perkBoost = competitor.perks.length * 0.02;
    const comebackBoost = competitor.comebackBoost * 0.35;
    const clutchBonus = options.clutchMode && competitor.archetype === "clutch-bot" ? 0.09 : 0;
    const paceSkill =
      weightedSkill +
      sportArchetypeBonus(competitor.archetype, options.sport) +
      modifierAffinity(competitor.archetype, options.modifier) +
      perkBoost +
      comebackBoost +
      clutchBonus;

    const volatility = 0.88 + rng() * 0.22;
    const roundRamp = 1 + options.roundNumber * 0.035;
    const pace = clamp(2.15 + paceSkill * 4.3, 1.8, 8.9) * volatility * roundRamp;

    return {
      id: competitor.id,
      score: 0,
      scoreBank: 0,
      pace,
      burstTimer: 0.8 + rng() * 1.2,
      reaction: competitor.skill.reaction,
      aggression: competitor.skill.aggression,
      consistency: competitor.skill.consistency,
      rng
    };
  });
}

export function updateAIRuntime(
  runtime: AIRuntime[],
  dt: number,
  pushEvent: (payload: {
    type: "score" | "miss" | "save" | "hit" | "bonus" | "status";
    text: string;
    actorId?: string;
    value?: number;
    impact: number;
  }) => void
) {
  runtime.forEach((bot) => {
    const consistencyNoise = 0.9 + bot.rng() * (0.18 + (1 - bot.consistency) * 0.12);
    bot.scoreBank += bot.pace * dt * consistencyNoise;

    if (bot.scoreBank >= 1) {
      const gained = Math.floor(bot.scoreBank);
      bot.score += gained;
      bot.scoreBank -= gained;
    }

    bot.burstTimer -= dt;

    if (bot.burstTimer <= 0) {
      const burstChance = clamp(0.44 + bot.reaction * 0.24 + bot.aggression * 0.1, 0.25, 0.9);

      if (bot.rng() <= burstChance) {
        const points = 2 + Math.floor(bot.rng() * 3);
        bot.score += points;

        pushEvent({
          type: points >= 4 ? "bonus" : "score",
          actorId: bot.id,
          text: points >= 4 ? "AI highlight play" : "AI scoring burst",
          value: points,
          impact: points >= 4 ? 0.76 : 0.61
        });
      }

      bot.burstTimer = 0.75 + bot.rng() * 1.3;
    }
  });
}

export function collectAIScores(runtime: AIRuntime[]): Record<string, number> {
  const scores: Record<string, number> = {};

  runtime.forEach((bot) => {
    scores[bot.id] = Math.max(0, Math.round(bot.score));
  });

  return scores;
}
