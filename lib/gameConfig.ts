import { ChaosModifierType, ModifierMeta, RoundConfig, SportMeta, SportType } from "@/types/round";

export const TOURNAMENT_COMPETITOR_COUNT = 9;
export const ELIMINATION_PLAN = [2, 2, 1, 1, 1, 0] as const;

export const SPORTS_ORDER: SportType[] = [
  "basketball",
  "soccer",
  "tennis",
  "dodgeball",
  "basketball",
  "tennis"
];

export const MODIFIER_ROTATION: ChaosModifierType[] = [
  "turbo-mode",
  "low-gravity",
  "tiny-target",
  "invisible-ball-flicker",
  "slippery-floor",
  "reverse-controls",
  "giant-ball",
  "sudden-death-timer"
];

export const SPORTS_META: Record<SportType, SportMeta> = {
  basketball: {
    id: "basketball",
    name: "Basketball Shootout",
    shortName: "Basketball",
    tutorial: ["Move laterally and line up your shot.", "Hold Space for power, release to arc the shot."],
    controls: "A/D or Arrow keys to move, Hold + Release Space to shoot",
    objective: "Drain as many shots as possible and stack streak bonuses.",
    accent: "#fb923c",
    background: ["#172554", "#7c2d12"]
  },
  soccer: {
    id: "soccer",
    name: "Soccer Penalty Clash",
    shortName: "Soccer",
    tutorial: ["Aim by moving before the strike.", "Hold Space to charge, release to fire past the keeper."],
    controls: "A/D or Arrow keys to aim lane, Hold + Release Space to kick",
    objective: "Pick corners, beat keeper reactions, and chain goals.",
    accent: "#22c55e",
    background: ["#052e16", "#064e3b"]
  },
  tennis: {
    id: "tennis",
    name: "Tennis Return Rush",
    shortName: "Tennis",
    tutorial: ["Track incoming balls and stay centered.", "Time Space near contact for perfect returns."],
    controls: "A/D or Arrow keys to move, Tap Space at impact to return",
    objective: "Survive the rally and build a return multiplier.",
    accent: "#fde047",
    background: ["#1e293b", "#3f6212"]
  },
  dodgeball: {
    id: "dodgeball",
    name: "Dodgeball Dash",
    shortName: "Dodgeball",
    tutorial: ["Stay moving and read projectile paths.", "Tap Space to dash through danger and catch for bonuses."],
    controls: "A/D or Arrow keys to move, Tap Space to dash/catch",
    objective: "Survive the barrage, dodge cleanly, and punish mistakes.",
    accent: "#f43f5e",
    background: ["#3f0d23", "#172554"]
  }
};

export const MODIFIER_META: Record<ChaosModifierType, ModifierMeta> = {
  "low-gravity": {
    id: "low-gravity",
    name: "Low Gravity",
    description: "Balls float longer and arcs become exaggerated.",
    flavor: "Hang-time heaven. Recalibrate your timing."
  },
  "turbo-mode": {
    id: "turbo-mode",
    name: "Turbo Mode",
    description: "Everything moves faster. React quickly.",
    flavor: "Blink and you lose the play."
  },
  "reverse-controls": {
    id: "reverse-controls",
    name: "Reverse Controls",
    description: "Left and right controls are inverted for everyone.",
    flavor: "Muscle memory becomes a trap."
  },
  "giant-ball": {
    id: "giant-ball",
    name: "Giant Ball",
    description: "Ball size grows massively, changing collisions.",
    flavor: "Bigger target, bigger chaos."
  },
  "tiny-target": {
    id: "tiny-target",
    name: "Tiny Goal / Target",
    description: "Scoring zones shrink. Precision is mandatory.",
    flavor: "Every inch matters now."
  },
  "invisible-ball-flicker": {
    id: "invisible-ball-flicker",
    name: "Invisible Ball Flicker",
    description: "The ball flickers on and off briefly.",
    flavor: "Trust rhythm more than vision."
  },
  "slippery-floor": {
    id: "slippery-floor",
    name: "Slippery Floor",
    description: "Momentum is high and stopping power drops.",
    flavor: "Control the slide or crash out."
  },
  "sudden-death-timer": {
    id: "sudden-death-timer",
    name: "Sudden Death Timer",
    description: "Round is shorter with urgency turned up.",
    flavor: "No slow starts."
  }
};

export const BASE_ROUND_DURATION = 24;

export function buildRounds(seed: number): RoundConfig[] {
  const rounds = ELIMINATION_PLAN.map((eliminations, index) => {
    const sport = SPORTS_ORDER[index % SPORTS_ORDER.length];
    const modifier = MODIFIER_ROTATION[(seed + index) % MODIFIER_ROTATION.length];
    return {
      id: `round-${index + 1}`,
      roundNumber: index + 1,
      sport,
      modifier,
      eliminations,
      duration: BASE_ROUND_DURATION,
      isFinal: index === ELIMINATION_PLAN.length - 1
    };
  });

  return rounds;
}
