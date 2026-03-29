import { ChaosBadge } from "@/components/game/ChaosBadge";
import { Progress } from "@/components/ui/progress";
import { SPORTS_META } from "@/lib/gameConfig";
import { formatTime } from "@/lib/utils";
import { RoundTickSnapshot } from "@/types/game";
import { RoundConfig } from "@/types/round";

interface HUDProps {
  round: RoundConfig;
  tick?: RoundTickSnapshot;
  aliveCount: number;
  clutchMode: boolean;
}

export function HUD({ round, tick, aliveCount, clutchMode }: HUDProps) {
  const sportMeta = SPORTS_META[round.sport];
  const timeLeft = tick?.timeLeft ?? round.duration;
  const duration = tick?.duration ?? round.duration;
  const progress = duration > 0 ? (timeLeft / duration) * 100 : 0;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-700/65 bg-slate-900/75 p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Round {round.roundNumber}</p>
            {clutchMode ? (
              <span className="animate-pulse rounded-full border border-rose-400/60 bg-rose-400/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-100">
                CLUTCH MODE
              </span>
            ) : null}
          </div>
          <h3 className="text-lg font-semibold text-slate-50">{sportMeta.name}</h3>
          <p className="text-sm text-slate-300">{sportMeta.objective}</p>
        </div>

        <ChaosBadge modifier={round.modifier} compact />
      </div>

      <div className="rounded-xl border border-slate-700/65 bg-slate-900/75 p-3">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-200">Time {formatTime(timeLeft)}</span>
          <span className="text-slate-400">Remaining Players: {aliveCount}</span>
        </div>
        <Progress
          value={progress}
          indicatorClassName={clutchMode ? "bg-rose-300" : "bg-cyan-300"}
        />
      </div>
    </div>
  );
}
