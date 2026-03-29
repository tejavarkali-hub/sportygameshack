import { GameEvent, HighlightMoment } from "@/types/game";

export function pickHighlight(events: GameEvent[]): HighlightMoment {
  if (events.length === 0) {
    return {
      title: "Steady Start",
      description: "No standout clip this round, but pressure keeps climbing.",
      impact: 0.2
    };
  }

  const top = [...events].sort((a, b) => b.impact - a.impact)[0];

  return {
    title: "Top Play",
    description: top.text,
    actorId: top.actorId,
    impact: top.impact
  };
}

export function buildReplayMoments(events: GameEvent[]) {
  const interesting = events
    .filter((event) => event.impact >= 0.6)
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 3);

  if (interesting.length === 0) {
    return ["No major swings this round, consistency won out."];
  }

  return interesting.map((event, index) => {
    const prefix = index === 0 ? "Momentum Shift" : index === 1 ? "Crowd Roar" : "Closing Beat";
    return prefix + ": " + event.text;
  });
}
