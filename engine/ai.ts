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

const SPORT_BASE_PACE: Record<SportType, number> = {
  basketball: 0.86,
  soccer: 0.78,
  tennis: 0.93,
  dodgeball: 0.72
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
  const sportBasePace = SPORT_BASE_PACE[options.sport];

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

    const volatility = 0.9 + rng() * 0.16;
    const roundRamp = 1 + options.roundNumber * 0.015;
    const difficultyCurve =
      options.roundNumber <= 2 ? 0.84 : options.roundNumber <= 4 ? 0.92 : 1;
    const clutchPressure = options.clutchMode ? 1.06 : 1;
    const paceFromSkill = sportBasePace * (0.74 + paceSkill * 0.62);
    const pace =
      clamp(paceFromSkill, 0.42, 1.45) *
      volatility *
      roundRamp *
      difficultyCurve *
      clutchPressure;

    return {
      id: competitor.id,
      score: 0,
      scoreBank: 0,
      pace,
      burstTimer: 1.9 + rng() * 2.3,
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
    const consistencyNoise = 0.92 + bot.rng() * (0.12 + (1 - bot.consistency) * 0.08);
    bot.scoreBank += bot.pace * dt * consistencyNoise;

    if (bot.scoreBank >= 1) {
      const gained = Math.floor(bot.scoreBank);
      bot.score += gained;
      bot.scoreBank -= gained;
    }

    bot.burstTimer -= dt;

    if (bot.burstTimer <= 0) {
      const burstChance = clamp(0.22 + bot.reaction * 0.14 + bot.aggression * 0.06, 0.15, 0.52);

      if (bot.rng() <= burstChance) {
        const points = 1 + Math.floor(bot.rng() * 2) + (bot.rng() < 0.18 ? 1 : 0);
        bot.score += points;

        pushEvent({
          type: points >= 3 ? "bonus" : "score",
          actorId: bot.id,
          text: points >= 3 ? "AI highlight play" : "AI scoring run",
          value: points,
          impact: points >= 3 ? 0.72 : 0.58
        });
      }

      bot.burstTimer = 1.9 + bot.rng() * 2.5;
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
