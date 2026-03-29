import { buildReplayMoments } from "@/engine/replay";
import { GameEvent, HighlightMoment } from "@/types/game";

interface ReplayPanelProps {
  highlight: HighlightMoment;
  events: GameEvent[];
  actorName?: string;
}

export function ReplayPanel({ highlight, events, actorName }: ReplayPanelProps) {
  const lines = buildReplayMoments(events);

  return (
    <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/10 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200">Highlight Reel</p>
      <h4 className="mt-1 text-lg font-semibold text-white">{highlight.title}</h4>
      <p className="text-sm text-cyan-50/90">
        {actorName ? actorName + " — " : ""}
        {highlight.description}
      </p>
      <div className="mt-3 space-y-1.5">
        {lines.map((line) => (
          <p key={line} className="text-xs text-slate-200">{line}</p>
        ))}
      </div>
    </div>
  );
}
