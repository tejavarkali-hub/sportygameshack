import { buildInitialCompetitors } from "@/lib/constants";
import { buildRounds } from "@/lib/gameConfig";
import { TournamentState } from "@/types/game";
import { Competitor } from "@/types/player";

export function createInitialTournamentState(seed: number): TournamentState {
  return {
    seed,
    phase: "landing",
    competitors: buildInitialCompetitors(),
    rounds: buildRounds(seed),
    currentRoundIndex: 0,
    lastEliminated: [],
    showHowToPlay: false
  };
}

export function getAliveCompetitors(competitors: Competitor[]) {
  return competitors.filter((competitor) => !competitor.eliminated);
}

export function shouldEnterClutchMode(aliveCount: number, roundIndex: number, totalRounds: number) {
  const beforeFinalRound = roundIndex < totalRounds - 1;
  return aliveCount <= 3 && beforeFinalRound;
}

export function resolveChampion(competitors: Competitor[]) {
  const alive = competitors.filter((competitor) => !competitor.eliminated);

  if (alive.length === 0) {
    return competitors[0]?.id;
  }

  return [...alive].sort((a, b) => b.totalScore - a.totalScore)[0].id;
}
