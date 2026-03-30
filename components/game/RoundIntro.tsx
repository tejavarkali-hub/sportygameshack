import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { RoundConfig } from "@/types/round";
import { MODIFIER_META, SPORTS_META } from "@/lib/gameConfig";
import { Button } from "@/components/ui/button";

interface RoundIntroProps {
  round: RoundConfig;
  clutchMode: boolean;
  onBegin: () => void;
}

export function RoundIntro({ round, clutchMode, onBegin }: RoundIntroProps) {
  const startedRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!startedRef.current) {
        startedRef.current = true;
        onBegin();
      }
    }, 2300);

    return () => window.clearTimeout(timer);
  }, [onBegin]);

  const sport = SPORTS_META[round.sport];
  const modifier = MODIFIER_META[round.modifier];

  return (
    <motion.div
      className="mx-auto max-w-5xl rounded-2xl border border-slate-600/55 bg-slate-900/86 p-8 text-center sm:p-10"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.36 }}
    >
      <p className="text-base uppercase tracking-[0.22em] text-slate-300">Round {round.roundNumber}</p>
      <h2 className="mt-3 text-5xl font-semibold text-white sm:text-6xl">{sport.name}</h2>

      <div className="mx-auto mt-5 max-w-2xl rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-5 text-left">
        <p className="text-sm uppercase tracking-[0.16em] text-cyan-200">Modifier: {modifier.name}</p>
        <p className="mt-1 text-base font-medium text-slate-100">{modifier.description}</p>
        <p className="text-sm text-slate-300">{modifier.flavor}</p>
      </div>

      <div className="mx-auto mt-4 max-w-2xl rounded-xl border border-slate-700 bg-slate-800/60 p-5 text-left">
        <p className="text-sm uppercase tracking-[0.16em] text-slate-400">Controls</p>
        <p className="text-base text-slate-100">{sport.controls}</p>
        <p className="mt-1 text-base text-slate-300">{sport.tutorial[0]} {sport.tutorial[1]}</p>
      </div>

      {clutchMode ? (
        <p className="mt-5 text-base font-semibold uppercase tracking-[0.18em] text-rose-200 animate-pulse">
          Clutch pressure is active
        </p>
      ) : null}

      <div className="mt-6">
        <Button
          size="lg"
          onClick={() => {
            if (!startedRef.current) {
              startedRef.current = true;
              onBegin();
            }
          }}
        >
          Start Round
        </Button>
      </div>
    </motion.div>
  );
}
