import { Competitor, PerkType } from "@/types/player";
import { SportType } from "@/types/round";
import { clamp } from "@/lib/utils";

const PERK_POOL: PerkType[] = [
  "quick-release",
  "steady-aim",
  "sprint-boost",
  "wider-catch",
  "clutch-focus"
];

function perkScoreBonus(perk: PerkType, sport: SportType, clutchMode: boolean) {
  switch (perk) {
    case "quick-release":
      return sport === "basketball" || sport === "soccer" ? 0.05 : 0.02;
    case "steady-aim":
      return sport === "basketball" || sport === "soccer" || sport === "tennis" ? 0.04 : 0.02;
    case "sprint-boost":
      return sport === "dodgeball" || sport === "tennis" ? 0.05 : 0.02;
    case "wider-catch":
      return sport === "dodgeball" || sport === "tennis" ? 0.04 : 0.015;
    case "clutch-focus":
      return clutchMode ? 0.07 : 0.02;
    default:
      return 0;
  }
}

function adjustedScore(
  competitor: Competitor,
  rawScore: number,
  options: { sport: SportType; clutchMode: boolean }
) {
  const perkBonus = competitor.perks.reduce(
    (total, perk) => total + perkScoreBonus(perk, options.sport, options.clutchMode),
    0
  );

  const comebackBonus = competitor.comebackBoost * 0.3;
  const humanMomentumBonus = competitor.isHuman ? (options.clutchMode ? 0.03 : 0.08) : 0;
  const humanUnderdogBonus = competitor.isHuman && competitor.rank >= 5 ? 0.04 : 0;
  const multiplier = 1 + perkBonus + comebackBonus + humanMomentumBonus + humanUnderdogBonus;

  return Math.max(0, Math.round(rawScore * multiplier));
}

export function applyRoundScores(
  competitors: Competitor[],
  rawScores: Record<string, number>,
  options: { sport: SportType; clutchMode: boolean }
) {
  const next = competitors.map((competitor) => {
    if (competitor.eliminated) {
      return competitor;
    }

    const raw = rawScores[competitor.id] ?? 0;
    const roundScore = adjustedScore(competitor, raw, options);

    return {
      ...competitor,
      lastRoundScore: roundScore,
      totalScore: competitor.totalScore + roundScore
    };
  });

  return rankCompetitors(next);
}

export function rankCompetitors(competitors: Competitor[]) {
  const ranked = [...competitors].sort((a, b) => {
    if (a.totalScore !== b.totalScore) {
      return b.totalScore - a.totalScore;
    }

    if (a.lastRoundScore !== b.lastRoundScore) {
      return b.lastRoundScore - a.lastRoundScore;
    }

    return a.name.localeCompare(b.name);
  });

  return ranked.map((competitor, index) => ({
    ...competitor,
    rank: index + 1
  }));
}

export function eliminateLowest(
  competitors: Competitor[],
  eliminateCount: number,
  roundNumber: number
): { competitors: Competitor[]; eliminated: Competitor[] } {
  if (eliminateCount <= 0) {
    return {
      competitors,
      eliminated: []
    };
  }

  const alive = competitors
    .filter((competitor) => !competitor.eliminated)
    .sort((a, b) => {
      if (a.totalScore !== b.totalScore) {
        return a.totalScore - b.totalScore;
      }

      if (a.lastRoundScore !== b.lastRoundScore) {
        return a.lastRoundScore - b.lastRoundScore;
      }

      return a.name.localeCompare(b.name);
    });

  const eliminatedIds = new Set(alive.slice(0, eliminateCount).map((competitor) => competitor.id));

  const next = competitors.map((competitor) => {
    if (!eliminatedIds.has(competitor.id)) {
      return competitor;
    }

    return {
      ...competitor,
      eliminated: true,
      eliminationRound: roundNumber
    };
  });

  const eliminated = next.filter((competitor) => eliminatedIds.has(competitor.id));

  return {
    competitors: rankCompetitors(next),
    eliminated
  };
}

function pickPerk(competitor: Competitor) {
  const options = PERK_POOL.filter((perk) => !competitor.perks.includes(perk));
  if (options.length === 0) {
    return undefined;
  }

  const hash = Math.abs((competitor.totalScore + competitor.rank * 13 + competitor.name.length * 29) % options.length);
  return options[hash];
}

export function applyPerksAndComebacks(competitors: Competitor[]) {
  const alive = competitors.filter((competitor) => !competitor.eliminated);
  if (alive.length <= 1) {
    return competitors;
  }

  const byRound = [...alive].sort((a, b) => b.lastRoundScore - a.lastRoundScore);
  const topIds = new Set(byRound.slice(0, Math.min(2, byRound.length)).map((player) => player.id));

  const byTotalAscending = [...alive].sort((a, b) => a.totalScore - b.totalScore);
  const dangerIds = new Set(byTotalAscending.slice(0, Math.min(2, byTotalAscending.length)).map((player) => player.id));

  return competitors.map((competitor) => {
    if (competitor.eliminated) {
      return competitor;
    }

    let perks = competitor.perks;
    let comebackBoost = competitor.comebackBoost * 0.55;

    if (topIds.has(competitor.id)) {
      const perk = pickPerk(competitor);
      if (perk && !perks.includes(perk) && perks.length < 3) {
        perks = [...perks, perk];
      }
    }

    if (dangerIds.has(competitor.id)) {
      comebackBoost = clamp(comebackBoost + 0.12, 0, 0.35);
    }

    return {
      ...competitor,
      perks,
      comebackBoost
    };
  });
}
