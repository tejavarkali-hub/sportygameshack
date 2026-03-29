import { SportDefinition, SportInput, SportOutput, SportRenderInput } from "@/types/round";
import { BallState, integrateBall, updateHorizontalMotion } from "@/engine/physics";
import { circleHitsCircle } from "@/engine/collision";
import { clamp } from "@/lib/utils";

interface TennisBall extends BallState {
  radius: number;
}

interface TennisState {
  playerX: number;
  playerVX: number;
  balls: TennisBall[];
  spawnTimer: number;
  streak: number;
  multiplier: number;
  swingPulse: number;
}

function spawnBall(width: number, elapsed: number, speedMultiplier: number): TennisBall {
  const lane = 80 + Math.random() * (width - 160);
  const speed = (280 + elapsed * 7) * speedMultiplier;

  return {
    x: lane,
    y: -16,
    vx: (Math.random() - 0.5) * 120,
    vy: speed,
    radius: 10
  };
}

export const tennisGame: SportDefinition<TennisState> = {
  id: "tennis",
  createInitialState(width) {
    return {
      playerX: width * 0.5,
      playerVX: 0,
      balls: [],
      spawnTimer: 0,
      streak: 0,
      multiplier: 1,
      swingPulse: 0
    };
  },
  update(state, input: SportInput): SportOutput {
    let scoreDelta = 0;
    let pulse = 0;

    const direction =
      ((input.input.right ? 1 : 0) - (input.input.left ? 1 : 0)) *
      input.tuning.controlInversion;

    const motion = updateHorizontalMotion({
      x: state.playerX,
      vx: state.playerVX,
      direction,
      dt: input.dt,
      minX: 80,
      maxX: input.width - 80,
      maxSpeed: 470 * input.tuning.speedMultiplier,
      acceleration: 1680 * input.tuning.speedMultiplier,
      floorGrip: input.tuning.floorGrip
    });

    state.playerX = motion.x;
    state.playerVX = motion.vx;

    const spawnInterval = clamp(1.08 - input.elapsed * 0.014 * input.tuning.speedMultiplier, 0.42, 1.08);
    state.spawnTimer -= input.dt;

    if (state.spawnTimer <= 0) {
      state.spawnTimer = spawnInterval;
      state.balls.push(spawnBall(input.width, input.elapsed, input.tuning.speedMultiplier));
    }

    const racketY = input.height * 0.82;

    if (input.input.actionPressed) {
      let bestIndex = -1;
      let bestDistance = Number.POSITIVE_INFINITY;

      state.balls.forEach((ball, index) => {
        const distance = Math.abs(ball.y - racketY) + Math.abs(ball.x - state.playerX) * 0.55;
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      });

      const ball = bestIndex >= 0 ? state.balls[bestIndex] : undefined;

      if (
        ball &&
        circleHitsCircle(ball.x, ball.y, ball.radius * input.tuning.ballScale, state.playerX, racketY, 58)
      ) {
        const timingError = Math.abs(ball.y - racketY);
        const perfect = timingError <= 16;
        state.streak += 1;
        state.multiplier = 1 + Math.min(3, Math.floor(state.streak / 4)) * 0.25;

        let points = perfect ? 3 : 2;
        points = Math.round(points * state.multiplier);
        scoreDelta += points;
        pulse = Math.max(pulse, perfect ? 0.84 : 0.66);

        input.pushEvent({
          type: perfect ? "bonus" : "score",
          text: perfect ? "Perfect return" : "Return",
          value: points,
          impact: perfect ? 0.82 : 0.68
        });

        state.balls.splice(bestIndex, 1);
      } else {
        state.streak = 0;
        state.multiplier = 1;
        input.pushEvent({
          type: "miss",
          text: "Missed timing",
          impact: 0.35
        });
      }

      state.swingPulse = 0.3;
    }

    state.balls.forEach((ball) => {
      integrateBall(ball, input.dt, input.tuning.gravity * 0.05);
      ball.vx *= 0.998;
    });

    const before = state.balls.length;
    state.balls = state.balls.filter((ball) => ball.y < input.height + 40);
    const dropped = before - state.balls.length;

    if (dropped > 0) {
      state.streak = 0;
      state.multiplier = 1;
      input.pushEvent({
        type: "miss",
        text: dropped > 1 ? "Rally broke" : "Ball lost",
        impact: 0.34
      });
    }

    state.swingPulse = Math.max(0, state.swingPulse - input.dt * 2.2);

    return { scoreDelta, pulse: Math.max(pulse, state.swingPulse) };
  },
  render(state, input: SportRenderInput) {
    const { ctx, width, height, elapsed, tuning } = input;
    const flicker = !tuning.invisibilityFlicker || Math.floor(elapsed * 8) % 2 === 0;

    ctx.fillStyle = "rgba(30, 64, 175, 0.24)";
    ctx.fillRect(20, height * 0.18, width - 40, height * 0.75);

    ctx.strokeStyle = "rgba(226, 232, 240, 0.44)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, height * 0.18, width - 40, height * 0.75);

    ctx.strokeStyle = "rgba(226, 232, 240, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, height * 0.52);
    ctx.lineTo(width - 20, height * 0.52);
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(state.playerX - 40, height * 0.81, 80, 16);
    ctx.fillRect(state.playerX - 8, height * 0.79, 16, 28);

    state.balls.forEach((ball) => {
      if (!flicker) {
        return;
      }

      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius * tuning.ballScale, 0, Math.PI * 2);
      ctx.fill();
    });

    if (state.streak >= 3) {
      ctx.fillStyle = "rgba(253, 224, 71, 0.92)";
      ctx.font = "600 22px var(--font-heading)";
      ctx.fillText("RALLY x" + String(state.streak), 34, 42);
      ctx.fillText("MULT " + state.multiplier.toFixed(2) + "x", 34, 66);
    }
  }
};
