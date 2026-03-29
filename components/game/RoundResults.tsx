import { motion } from "framer-motion";
import { ReplayPanel } from "@/components/game/ReplayPanel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RoundPlayResult } from "@/types/game";
import { Competitor } from "@/types/player";

interface RoundResultsProps {
  result: RoundPlayResult;
  competitors: Competitor[];
  eliminated: Competitor[];
  onContinue: () => void;
}

export function RoundResults({ result, competitors, eliminated, onContinue }: RoundResultsProps) {
  const roundScores: Record<string, number> = {
    you: result.playerScore,
    ...result.aiScores
  };

  const sortedByRound = [...competitors]
    .filter((competitor) => !competitor.eliminated || eliminated.some((p) => p.id === competitor.id))
    .sort((a, b) => (roundScores[b.id] ?? 0) - (roundScores[a.id] ?? 0));

  const highlightActor = competitors.find((competitor) => competitor.id === result.highlight.actorId)?.name;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-5xl space-y-4"
    >
      <Card className="border-cyan-400/30 bg-slate-900/82">
        <CardHeader>
          <CardTitle className="text-2xl text-white">Round {result.config.roundNumber} Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
            <div className="space-y-2">
              {sortedByRound.slice(0, 5).map((competitor, index) => (
                <div
                  key={competitor.id}
                  className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-xs text-slate-400">#{index + 1}</span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: competitor.color }}
                    />
                    <span className="text-sm text-slate-100">{competitor.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-cyan-200">{roundScores[competitor.id] ?? 0}</span>
                </div>
              ))}

              <div className="rounded-lg border border-rose-300/35 bg-rose-500/10 p-3">
                {eliminated.length > 0 ? (
                  <p className="text-sm text-rose-100">
                    Eliminated: {eliminated.map((player) => player.name).join(", ")}
                  </p>
                ) : (
                  <p className="text-sm text-slate-300">No eliminations this round.</p>
                )}
              </div>
            </div>

            <ReplayPanel
              highlight={result.highlight}
              events={result.events}
              actorName={highlightActor}
            />
          </div>

          <div className="mt-5 flex justify-end">
            <Button onClick={onContinue}>Continue</Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
