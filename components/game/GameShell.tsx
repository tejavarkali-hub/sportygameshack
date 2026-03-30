"use client";

import { useCallback, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trophy, Skull, Swords, Gauge } from "lucide-react";
import { GameCanvas } from "@/components/game/GameCanvas";
import { HUD } from "@/components/game/HUD";
import { Leaderboard } from "@/components/game/Leaderboard";
import { RoundIntro } from "@/components/game/RoundIntro";
import { RoundResults } from "@/components/game/RoundResults";
import { EliminationScene } from "@/components/game/EliminationScene";
import { FinalShowdown } from "@/components/game/FinalShowdown";
import { TutorialOverlay } from "@/components/game/TutorialOverlay";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createAudioManager } from "@/lib/audio";
import { GAME_SUBTITLE, GAME_TITLE, HUMAN_COMPETITOR_ID, PERK_LABELS } from "@/lib/constants";
import { applyPerksAndComebacks, applyRoundScores, eliminateLowest } from "@/engine/scoring";
import { getAliveCompetitors, resolveChampion, shouldEnterClutchMode } from "@/engine/roundManager";
import { useGameStore } from "@/store/useGameStore";
import { RoundPlayResult, RoundTickSnapshot } from "@/types/game";

const audioManager = createAudioManager();

export function GameShell() {
  const {
    phase,
    competitors,
    rounds,
    currentRoundIndex,
    latestTick,
    latestResult,
    lastEliminated,
    showHowToPlay,
    championId,
    seed,
    resetTournament,
    setPhase,
    setHowToPlay,
    setLatestTick,
    setLatestResult,
    setCompetitors,
    setCurrentRoundIndex,
    setLastEliminated,
    setChampionId
  } = useGameStore();

  const currentRound = rounds[currentRoundIndex];
  const aliveCompetitors = useMemo(() => getAliveCompetitors(competitors), [competitors]);
  const player = useMemo(() => competitors.find((competitor) => competitor.id === HUMAN_COMPETITOR_ID), [competitors]);
  const aiPlayers = useMemo(
    () => aliveCompetitors.filter((competitor) => !competitor.isHuman),
    [aliveCompetitors]
  );

  const clutchMode = aliveCompetitors.length <= 3;

  const startTournament = useCallback(() => {
    resetTournament();
    setPhase("round-intro");
    setHowToPlay(false);
  }, [resetTournament, setHowToPlay, setPhase]);

  const beginRound = useCallback(() => {
    setLatestTick(undefined);
    setPhase("playing");
  }, [setLatestTick, setPhase]);

  const finishTournament = useCallback(() => {
    const champion = resolveChampion(competitors);
    setChampionId(champion);
    setPhase("finished");
  }, [competitors, setChampionId, setPhase]);

  const advanceRound = useCallback(() => {
    if (!currentRound) {
      finishTournament();
      return;
    }

    if (currentRound.isFinal || currentRoundIndex >= rounds.length - 1) {
      finishTournament();
      return;
    }

    const nextRoundIndex = currentRoundIndex + 1;
    setCurrentRoundIndex(nextRoundIndex);
    setLatestResult(undefined);
    setLatestTick(undefined);
    setLastEliminated([]);

    const aliveCount = getAliveCompetitors(competitors).length;

    if (shouldEnterClutchMode(aliveCount, nextRoundIndex, rounds.length)) {
      setPhase("clutch-intro");
      audioManager.play("clutch");
      return;
    }

    if (rounds[nextRoundIndex]?.isFinal) {
      setPhase("final-showdown");
      return;
    }

    setPhase("round-intro");
  }, [
    competitors,
    currentRound,
    currentRoundIndex,
    finishTournament,
    rounds,
    setCurrentRoundIndex,
    setLastEliminated,
    setLatestResult,
    setLatestTick,
    setPhase
  ]);

  const onTick = useCallback(
    (tick: RoundTickSnapshot) => {
      setLatestTick(tick);
    },
    [setLatestTick]
  );

  const onRoundEnd = useCallback(
    (result: RoundPlayResult) => {
      const rawScores: Record<string, number> = {
        [HUMAN_COMPETITOR_ID]: result.playerScore,
        ...result.aiScores
      };

      let updated = applyRoundScores(competitors, rawScores, {
        sport: result.config.sport,
        clutchMode
      });

      const eliminationOutcome = eliminateLowest(
        updated,
        result.config.eliminations,
        result.config.roundNumber
      );

      updated = applyPerksAndComebacks(eliminationOutcome.competitors);

      setCompetitors(updated);
      setLastEliminated(eliminationOutcome.eliminated);
      setLatestResult(result);
      setLatestTick(undefined);
      setPhase("round-results");

      if (eliminationOutcome.eliminated.length > 0) {
        audioManager.play("elimination");
      }
    },
    [clutchMode, competitors, setCompetitors, setLastEliminated, setLatestResult, setLatestTick, setPhase]
  );

  const continueAfterResults = useCallback(() => {
    if (!latestResult) {
      return;
    }

    if (latestResult.config.isFinal) {
      finishTournament();
      return;
    }

    if (lastEliminated.length > 0) {
      setPhase("elimination");
      return;
    }

    advanceRound();
  }, [advanceRound, finishTournament, lastEliminated.length, latestResult, setPhase]);

  useEffect(() => {
    if (phase === "landing") {
      setCurrentRoundIndex(0);
      setLatestTick(undefined);
      setLatestResult(undefined);
      setLastEliminated([]);
      setChampionId(undefined);
    }
  }, [phase, setChampionId, setCurrentRoundIndex, setLastEliminated, setLatestResult, setLatestTick]);

  const champion = competitors.find((competitor) => competitor.id === championId);
  const playerPlacement = player?.rank ?? competitors.length;
  const tick = latestTick;

  return (
    <main
      className={
        phase === "landing"
          ? "flex min-h-screen items-center justify-center px-4 sm:px-6 lg:px-10"
          : "min-h-screen px-4 py-6 sm:px-6 lg:px-10"
      }
    >
      <div className="mx-auto w-full max-w-7xl">
        <AnimatePresence mode="wait">
          {phase === "landing" ? (
            <motion.section
              key="landing"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="relative mx-auto flex min-h-[74vh] w-full max-w-6xl flex-col justify-center overflow-hidden rounded-3xl border border-slate-600/60 bg-slate-900/70 p-10 text-center sm:min-h-[78vh] sm:p-14 lg:p-16"
            >
              <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
              <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />

              <p className="text-sm uppercase tracking-[0.22em] text-cyan-200 sm:text-base">Hackathon Tournament Game</p>
              <h1 className="mx-auto mt-3 max-w-4xl text-6xl font-semibold leading-tight text-white sm:text-7xl">
                {GAME_TITLE}
              </h1>
              <p className="mx-auto mt-5 max-w-3xl text-xl text-slate-200">{GAME_SUBTITLE}</p>

              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Button size="lg" onClick={startTournament}>
                  Start Tournament
                </Button>
                <Button size="lg" variant="secondary" onClick={() => setHowToPlay(!showHowToPlay)}>
                  How to Play
                </Button>
              </div>

              <div className="mx-auto mt-12 grid max-w-5xl gap-3 sm:grid-cols-3">
                <Card className="bg-slate-900/75">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Swords className="h-4 w-4 text-cyan-300" /> 4 Sports
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-300">Basketball, Soccer, Tennis, Dodgeball</CardContent>
                </Card>
                <Card className="bg-slate-900/75">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Skull className="h-4 w-4 text-rose-300" /> Elimination Pressure
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-300">9 competitors enter. One champion exits.</CardContent>
                </Card>
                <Card className="bg-slate-900/75">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Gauge className="h-4 w-4 text-amber-300" /> Chaos Modifiers
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-300">Round-changing twists every match.</CardContent>
                </Card>
              </div>

              {showHowToPlay ? (
                <div className="mt-8">
                  <TutorialOverlay onContinue={() => setHowToPlay(false)} />
                </div>
              ) : null}
            </motion.section>
          ) : null}

          {phase === "tutorial" ? (
            <motion.section key="tutorial" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <TutorialOverlay onContinue={() => setPhase("round-intro")} />
            </motion.section>
          ) : null}

          {phase === "clutch-intro" ? (
            <motion.section
              key="clutch"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mx-auto max-w-3xl rounded-2xl border border-rose-300/45 bg-slate-900/92 p-8 text-center clutch-overlay"
            >
              <p className="text-sm uppercase tracking-[0.2em] text-rose-200">Tournament Shift</p>
              <h2 className="mt-2 text-5xl font-semibold text-rose-50">CLUTCH MODE</h2>
              <p className="mt-3 text-slate-200">Only three contenders remain. Every action now is career-defining.</p>
              <div className="mt-6">
                <Button onClick={() => setPhase("round-intro")}>Bring The Pressure</Button>
              </div>
            </motion.section>
          ) : null}

          {phase === "final-showdown" ? (
            <motion.section key="final-showdown" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <FinalShowdown onContinue={() => setPhase("round-intro")} />
            </motion.section>
          ) : null}

          {phase === "round-intro" && currentRound ? (
            <motion.section key="round-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <RoundIntro round={currentRound} clutchMode={clutchMode} onBegin={beginRound} />
            </motion.section>
          ) : null}

          {phase === "playing" && currentRound && player ? (
            <motion.section key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
                <div className="space-y-4">
                  <HUD
                    round={currentRound}
                    tick={tick}
                    aliveCount={aliveCompetitors.length}
                    clutchMode={clutchMode}
                  />

                  <GameCanvas
                    round={currentRound}
                    player={player}
                    aiPlayers={aiPlayers}
                    clutchMode={clutchMode}
                    seed={seed + currentRound.roundNumber}
                    audio={audioManager}
                    onTick={onTick}
                    onEnd={onRoundEnd}
                  />
                </div>

                <div className="space-y-3">
                  <Card className="bg-slate-900/75">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Live Round</CardTitle>
                      <CardDescription>
                        Your score: <span className="font-semibold text-cyan-200">{tick?.playerScore ?? 0}</span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs text-slate-300">
                      {(tick?.events ?? []).slice().reverse().map((event) => (
                        <p key={event.id}>• {event.text}</p>
                      ))}
                    </CardContent>
                  </Card>

                  <Leaderboard
                    competitors={competitors}
                    title="Tournament Standings"
                    highlightId={HUMAN_COMPETITOR_ID}
                    compact
                  />
                </div>
              </div>
            </motion.section>
          ) : null}

          {phase === "round-results" && latestResult ? (
            <motion.section
              key="round-results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-[74vh] items-center justify-center"
            >
              <RoundResults
                result={latestResult}
                competitors={competitors}
                eliminated={lastEliminated}
                onContinue={continueAfterResults}
              />
            </motion.section>
          ) : null}

          {phase === "elimination" ? (
            <motion.section
              key="elimination"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-[74vh] items-center justify-center"
            >
              <EliminationScene players={lastEliminated} onContinue={advanceRound} />
            </motion.section>
          ) : null}

          {phase === "finished" ? (
            <motion.section
              key="finished"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto flex min-h-[74vh] w-full max-w-5xl flex-col justify-center space-y-5 rounded-3xl border border-amber-400/35 bg-slate-900/84 p-9 text-center"
            >
              <p className="text-base uppercase tracking-[0.2em] text-amber-200">Tournament Complete</p>
              <h2 className="text-5xl font-semibold text-white sm:text-6xl">{champion?.name ?? "Champion"} wins the Chaos Cup</h2>

              <div className="grid gap-3 sm:grid-cols-3">
                <Card className="bg-slate-900/70">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Trophy className="h-4 w-4 text-amber-300" /> Your Placement
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-200">#{playerPlacement}</CardContent>
                </Card>
                <Card className="bg-slate-900/70">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Total Score</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-200">{player?.totalScore ?? 0}</CardContent>
                </Card>
                <Card className="bg-slate-900/70">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Perks Earned</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-slate-200">
                    {player?.perks.length
                      ? player.perks.map((perk) => PERK_LABELS[perk]).join(", ")
                      : "None"}
                  </CardContent>
                </Card>
              </div>

              <Leaderboard competitors={competitors} title="Final Standings" highlightId={championId} />

              <div className="flex justify-center gap-3">
                <Button onClick={startTournament}>Play Again</Button>
                <Button variant="secondary" onClick={() => setPhase("landing")}>Back to Landing</Button>
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>
      </div>
    </main>
  );
}
