import { motion } from "framer-motion";
import { HOW_TO_PLAY_BULLETS, CONTROL_HINTS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

interface TutorialOverlayProps {
  onContinue: () => void;
}

export function TutorialOverlay({ onContinue }: TutorialOverlayProps) {
  return (
    <motion.div
      className="mx-auto max-w-3xl rounded-2xl border border-slate-600/60 bg-slate-900/85 p-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="text-3xl font-semibold text-white">How to Play</h2>
      <p className="mt-1 text-slate-300">Learn it in 20 seconds, then jump straight into the tournament.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-4">
          <p className="mb-2 text-xs uppercase tracking-[0.14em] text-slate-400">Tournament Rules</p>
          <div className="space-y-1.5">
            {HOW_TO_PLAY_BULLETS.map((item) => (
              <p key={item} className="text-sm text-slate-100">
                • {item}
              </p>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-4">
          <p className="mb-2 text-xs uppercase tracking-[0.14em] text-slate-400">Controls</p>
          <div className="space-y-1.5">
            {CONTROL_HINTS.map((item) => (
              <p key={item} className="text-sm text-slate-100">
                • {item}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <Button size="lg" onClick={onContinue}>
          Enter Arena
        </Button>
      </div>
    </motion.div>
  );
}
