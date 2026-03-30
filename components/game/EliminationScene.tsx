import { motion } from "framer-motion";
import { Competitor } from "@/types/player";
import { Button } from "@/components/ui/button";

interface EliminationSceneProps {
  players: Competitor[];
  onContinue: () => void;
}

export function EliminationScene({ players, onContinue }: EliminationSceneProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-4xl rounded-2xl border border-rose-400/30 bg-rose-950/25 p-8 text-center"
    >
      <p className="text-base uppercase tracking-[0.2em] text-rose-200">Elimination</p>
      <h2 className="mt-2 text-4xl font-semibold text-rose-50 sm:text-5xl">Chaos Cup Cuts</h2>
      <p className="mt-2 text-lg text-rose-100/80">These competitors are out of the tournament.</p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {players.map((player) => (
          <div
            key={player.id}
            className="rounded-full border border-rose-300/45 bg-rose-400/20 px-4 py-1.5 text-base text-rose-100"
          >
            {player.name}
          </div>
        ))}
      </div>

      <div className="mt-6">
        <Button variant="secondary" onClick={onContinue}>
          Next Round
        </Button>
      </div>
    </motion.div>
  );
}
