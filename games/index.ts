import { SportType } from "@/types/round";
import { basketballGame } from "@/games/basketball";
import { soccerGame } from "@/games/soccer";
import { tennisGame } from "@/games/tennis";
import { dodgeballGame } from "@/games/dodgeball";

export const SPORT_MODULES = {
  basketball: basketballGame,
  soccer: soccerGame,
  tennis: tennisGame,
  dodgeball: dodgeballGame
};

export function getSportModule(sport: SportType) {
  return SPORT_MODULES[sport];
}
