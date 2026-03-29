import { Competitor } from "@/types/player";
import { cn } from "@/lib/utils";

interface LeaderboardProps {
  competitors: Competitor[];
  title?: string;
  highlightId?: string;
  compact?: boolean;
}

export function Leaderboard({
  competitors,
  title = "Leaderboard",
  highlightId,
  compact = false
}: LeaderboardProps) {
  const sorted = [...competitors].sort((a, b) => a.rank - b.rank);

  return (
    <div className="rounded-xl border border-slate-700/65 bg-slate-900/70 p-3">
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-300">{title}</h3>
      <div className="space-y-1.5">
        {sorted.map((competitor) => (
          <div
            key={competitor.id}
            className={cn(
              "flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors",
              competitor.eliminated ? "bg-rose-950/35 text-rose-200/80" : "bg-slate-800/70 text-slate-100",
              highlightId === competitor.id && "ring-1 ring-cyan-300/70"
            )}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="w-4 text-xs text-slate-400">{competitor.rank}</span>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: competitor.color }}
                aria-hidden
              />
              <span className="truncate">{competitor.name}</span>
              {competitor.isHuman ? <span className="text-[10px] text-cyan-200">YOU</span> : null}
            </div>
            <div className="flex items-center gap-2">
              {!compact ? (
                <span className="text-xs text-slate-400">R{competitor.lastRoundScore}</span>
              ) : null}
              <span className="font-semibold text-slate-100">{competitor.totalScore}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
