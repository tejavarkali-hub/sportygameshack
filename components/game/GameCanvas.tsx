"use client";

import { useEffect, useRef } from "react";
import { GameLoop } from "@/engine/gameLoop";
import { RoundPlayResult, RoundTickSnapshot } from "@/types/game";
import { Competitor } from "@/types/player";
import { RoundConfig } from "@/types/round";
import { AudioManager } from "@/lib/audio";

interface GameCanvasProps {
  round: RoundConfig;
  player: Competitor;
  aiPlayers: Competitor[];
  clutchMode: boolean;
  seed: number;
  audio: AudioManager;
  onTick: (tick: RoundTickSnapshot) => void;
  onEnd: (result: RoundPlayResult) => void;
}

export function GameCanvas({
  round,
  player,
  aiPlayers,
  clutchMode,
  seed,
  audio,
  onTick,
  onEnd
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const loop = new GameLoop({
      canvas,
      round,
      player,
      aiPlayers,
      clutchMode,
      seed,
      audio,
      onTick,
      onEnd
    });

    loop.start();

    return () => {
      loop.stop();
    };
  }, [aiPlayers, audio, clutchMode, onEnd, onTick, player, round, seed]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-600/55 bg-slate-900/70 p-3">
      <canvas
        ref={canvasRef}
        width={960}
        height={540}
        className="canvas-glow w-full rounded-xl bg-slate-950"
      />
    </div>
  );
}
