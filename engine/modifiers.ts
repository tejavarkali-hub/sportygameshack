import { ChaosModifierType } from "@/types/round";
import { PhysicsTuning } from "@/types/game";

const BASE_TUNING: PhysicsTuning = {
  gravity: 980,
  speedMultiplier: 0.88,
  controlInversion: 1,
  ballScale: 1,
  targetScale: 1,
  invisibilityFlicker: false,
  floorGrip: 0.84,
  roundDurationMultiplier: 1
};

export function getPhysicsTuning(modifier: ChaosModifierType): PhysicsTuning {
  const tuning = { ...BASE_TUNING };

  switch (modifier) {
    case "low-gravity":
      tuning.gravity *= 0.58;
      break;
    case "turbo-mode":
      tuning.speedMultiplier = 1.12;
      break;
    case "reverse-controls":
      // Keep controls consistent: A/Left always left, D/Right always right.
      tuning.controlInversion = 1;
      break;
    case "giant-ball":
      tuning.ballScale = 1.6;
      break;
    case "tiny-target":
      tuning.targetScale = 0.7;
      break;
    case "invisible-ball-flicker":
      tuning.invisibilityFlicker = true;
      break;
    case "slippery-floor":
      tuning.floorGrip = 0.92;
      break;
    case "sudden-death-timer":
      tuning.roundDurationMultiplier = 0.8;
      break;
    default:
      break;
  }

  return tuning;
}
