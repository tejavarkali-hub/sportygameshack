import { getPhysicsTuning } from "@/engine/modifiers";
import { buildAIRuntime, collectAIScores, updateAIRuntime } from "@/engine/ai";
import { pickHighlight } from "@/engine/replay";
import { getSportModule } from "@/games";
import { SPORTS_META } from "@/lib/gameConfig";
import { AudioManager } from "@/lib/audio";
import { GameEvent, InputState, RoundPlayResult, RoundTickSnapshot } from "@/types/game";
import { Competitor } from "@/types/player";
import { RoundConfig, SportDefinition } from "@/types/round";
import { clamp } from "@/lib/utils";

interface GameLoopOptions {
  canvas: HTMLCanvasElement;
  round: RoundConfig;
  player: Competitor;
  aiPlayers: Competitor[];
  clutchMode: boolean;
  seed: number;
  audio?: AudioManager;
  onTick: (snapshot: RoundTickSnapshot) => void;
  onEnd: (result: RoundPlayResult) => void;
}

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;

export class GameLoop {
  private readonly options: GameLoopOptions;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly tuning;
  private readonly sport: SportDefinition<any>;
  private readonly sportState: any;
  private readonly aiRuntime;
  private readonly duration: number;

  private readonly input: InputState = {
    left: false,
    right: false,
    action: false,
    actionPressed: false,
    actionReleased: false
  };

  private rafId = 0;
  private running = false;
  private elapsed = 0;
  private lastFrame = 0;
  private pulse = 0;
  private eventCounter = 0;
  private playerScore = 0;
  private events: GameEvent[] = [];
  private lastTickPublish = 0;

  private readonly keyDownHandler = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();

    if (key === "a" || key === "arrowleft") {
      this.input.left = true;
      event.preventDefault();
      return;
    }

    if (key === "d" || key === "arrowright") {
      this.input.right = true;
      event.preventDefault();
      return;
    }

    if (key === " " || key === "spacebar") {
      if (!this.input.action) {
        this.input.actionPressed = true;
      }
      this.input.action = true;
      event.preventDefault();
    }
  };

  private readonly keyUpHandler = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();

    if (key === "a" || key === "arrowleft") {
      this.input.left = false;
      event.preventDefault();
      return;
    }

    if (key === "d" || key === "arrowright") {
      this.input.right = false;
      event.preventDefault();
      return;
    }

    if (key === " " || key === "spacebar") {
      if (this.input.action) {
        this.input.actionReleased = true;
      }
      this.input.action = false;
      event.preventDefault();
    }
  };

  constructor(options: GameLoopOptions) {
    this.options = options;

    const ctx = options.canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is required");
    }

    this.ctx = ctx;
    this.options.canvas.width = CANVAS_WIDTH;
    this.options.canvas.height = CANVAS_HEIGHT;

    this.tuning = getPhysicsTuning(options.round.modifier);
    this.duration = options.round.duration * this.tuning.roundDurationMultiplier;

    this.sport = getSportModule(options.round.sport);
    this.sportState = this.sport.createInitialState(CANVAS_WIDTH, CANVAS_HEIGHT, this.tuning);

    this.aiRuntime = buildAIRuntime(options.aiPlayers, {
      roundNumber: options.round.roundNumber,
      sport: options.round.sport,
      modifier: options.round.modifier,
      clutchMode: options.clutchMode,
      seed: options.seed
    });
  }

  start() {
    if (this.running) {
      return;
    }

    this.running = true;
    this.lastFrame = performance.now();
    this.lastTickPublish = this.lastFrame;
    window.addEventListener("keydown", this.keyDownHandler);
    window.addEventListener("keyup", this.keyUpHandler);

    this.options.audio?.play("round-intro");
    this.rafId = window.requestAnimationFrame(this.frame);
  }

  stop() {
    if (!this.running) {
      return;
    }

    this.running = false;
    window.removeEventListener("keydown", this.keyDownHandler);
    window.removeEventListener("keyup", this.keyUpHandler);

    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private pushEvent(payload: Omit<GameEvent, "id" | "timestamp">) {
    const event: GameEvent = {
      id: "ev-" + String(++this.eventCounter),
      timestamp: this.elapsed,
      ...payload
    };

    this.events.push(event);

    if (this.events.length > 120) {
      this.events.shift();
    }

    if (event.type === "score" || event.type === "bonus") {
      this.options.audio?.play("score");
    }

    if (event.type === "miss" || event.type === "hit") {
      this.options.audio?.play("miss");
    }
  }

  private publishTick(now: number) {
    const tick: RoundTickSnapshot = {
      timeLeft: Math.max(0, this.duration - this.elapsed),
      duration: this.duration,
      sport: this.options.round.sport,
      modifier: this.options.round.modifier,
      playerScore: this.playerScore,
      aiScores: collectAIScores(this.aiRuntime),
      events: this.events.slice(-8),
      clutchMode: this.options.clutchMode,
      pulse: this.pulse
    };

    if (now - this.lastTickPublish >= 66) {
      this.options.onTick(tick);
      this.lastTickPublish = now;
    }
  }

  private finish() {
    const result: RoundPlayResult = {
      config: this.options.round,
      playerScore: Math.max(0, Math.round(this.playerScore)),
      aiScores: collectAIScores(this.aiRuntime),
      events: [...this.events],
      highlight: pickHighlight(this.events)
    };

    this.options.onEnd(result);
    this.stop();
  }

  private drawBackground() {
    const meta = SPORTS_META[this.options.round.sport];
    const gradient = this.ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    gradient.addColorStop(0, meta.background[0]);
    gradient.addColorStop(1, meta.background[1]);

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const scanOffset = (this.elapsed * 42) % 32;
    this.ctx.strokeStyle = "rgba(148, 163, 184, 0.09)";
    this.ctx.lineWidth = 1;

    for (let y = -32; y < CANVAS_HEIGHT + 32; y += 32) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y + scanOffset);
      this.ctx.lineTo(CANVAS_WIDTH, y + scanOffset - 22);
      this.ctx.stroke();
    }

    if (this.options.clutchMode) {
      const alpha = 0.2 + Math.sin(this.elapsed * 4.8) * 0.08;
      this.ctx.fillStyle = "rgba(2, 6, 23, " + alpha.toFixed(3) + ")";
      this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    if (this.pulse > 0.1) {
      this.ctx.fillStyle = "rgba(56, 189, 248, " + (this.pulse * 0.14).toFixed(3) + ")";
      this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }

  private resetInputEdgeFlags() {
    this.input.actionPressed = false;
    this.input.actionReleased = false;
  }

  private readonly frame = (now: number) => {
    if (!this.running) {
      return;
    }

    const dt = clamp((now - this.lastFrame) / 1000, 0, 1 / 30);
    this.lastFrame = now;
    this.elapsed += dt;

    const timeLeft = Math.max(0, this.duration - this.elapsed);

    updateAIRuntime(this.aiRuntime, dt, (payload) => {
      this.pushEvent(payload);
    });

    const sportOutput = this.sport.update(this.sportState, {
      dt,
      elapsed: this.elapsed,
      timeLeft,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      tuning: this.tuning,
      input: this.input,
      pushEvent: (payload) => this.pushEvent(payload)
    });

    this.playerScore = Math.max(0, this.playerScore + sportOutput.scoreDelta);
    this.pulse = Math.max(this.pulse, sportOutput.pulse);
    this.pulse = Math.max(0, this.pulse - dt * 1.35);

    this.drawBackground();

    this.sport.render(this.sportState, {
      ctx: this.ctx,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      elapsed: this.elapsed,
      timeLeft,
      tuning: this.tuning,
      clutchMode: this.options.clutchMode
    });

    this.publishTick(now);
    this.resetInputEdgeFlags();

    if (timeLeft <= 0) {
      this.finish();
      return;
    }

    this.rafId = window.requestAnimationFrame(this.frame);
  };
}
