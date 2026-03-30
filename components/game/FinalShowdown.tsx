import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface FinalShowdownProps {
  onContinue: () => void;
}

export function FinalShowdown({ onContinue }: FinalShowdownProps) {
  return (
    <motion.div
      className="mx-auto max-w-4xl rounded-2xl border border-amber-300/40 bg-slate-900/88 p-9 text-center"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.38 }}
    >
      <p className="text-base uppercase tracking-[0.2em] text-amber-200">Final Showdown</p>
      <h2 className="mt-3 text-5xl font-semibold text-white sm:text-6xl">Chaos Cup Championship</h2>
      <p className="mt-3 text-lg text-slate-300">
        Two contenders remain. One final round decides the champion.
      </p>

      <div className="mt-7">
        <Button size="lg" onClick={onContinue}>
          Enter Final Round
        </Button>
      </div>
    </motion.div>
  );
}
