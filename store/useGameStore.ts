import { create } from "zustand";
import { createInitialTournamentState } from "@/engine/roundManager";
import { GamePhase, RoundPlayResult, RoundTickSnapshot, TournamentState } from "@/types/game";
import { Competitor } from "@/types/player";

interface GameStore extends TournamentState {
  resetTournament: () => void;
  setPhase: (phase: GamePhase) => void;
  setHowToPlay: (visible: boolean) => void;
  setLatestTick: (tick?: RoundTickSnapshot) => void;
  setLatestResult: (result?: RoundPlayResult) => void;
  setCompetitors: (competitors: Competitor[]) => void;
  setCurrentRoundIndex: (roundIndex: number) => void;
  setLastEliminated: (players: Competitor[]) => void;
  setChampionId: (championId?: string) => void;
}

function buildFreshState(): TournamentState {
  const seed = Math.floor(Date.now() % 1000000);
  return createInitialTournamentState(seed);
}

export const useGameStore = create<GameStore>((set) => ({
  ...buildFreshState(),

  resetTournament() {
    set(() => buildFreshState());
  },

  setPhase(phase) {
    set(() => ({ phase }));
  },

  setHowToPlay(visible) {
    set(() => ({ showHowToPlay: visible }));
  },

  setLatestTick(tick) {
    set(() => ({ latestTick: tick }));
  },

  setLatestResult(result) {
    set(() => ({ latestResult: result }));
  },

  setCompetitors(competitors) {
    set(() => ({ competitors }));
  },

  setCurrentRoundIndex(roundIndex) {
    set(() => ({ currentRoundIndex: roundIndex }));
  },

  setLastEliminated(players) {
    set(() => ({ lastEliminated: players }));
  },

  setChampionId(championId) {
    set(() => ({ championId }));
  }
}));
