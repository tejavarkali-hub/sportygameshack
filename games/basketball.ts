import { SportDefinition, SportInput, SportOutput, SportRenderInput } from "@/types/round";
import { BallState, integrateBall, updateHorizontalMotion } from "@/engine/physics";
import { clamp } from "@/lib/utils";

interface Shot extends BallState {
  radius: number;
  resolved: boolean;
}

interface BasketballState {
  playerX: number;
  playerVX: number;
  charge: number;
  hoopX: number;
  hoopDir: number;
  shots: Shot[];
  streak: number;
  pulse: number;
}

function createShot(
  playerX: number,
  hoopX: number,
  charge: number,
  tuningScale: number,
  height: number
): Shot {
  const originY = height * 0.82;
  const horizontalBias = clamp((hoopX - playerX) * (0.95 + charge * 0.35), -360, 360);
  const speedModifier = 0.95 + (tuningScale - 1) * 0.4;
  const speed = (860 + 280 * charge) * speedModifier;

  return {
    x: playerX,
    y: originY,
    vx: horizontalBias,
    vy: -speed,
    radius: 11 * (0.95 + charge * 0.12),
    resolved: false
  };
}

export const basketballGame: SportDefinition<BasketballState> = {
  id: "basketball",
  createInitialState(width, height) {
    return {
      playerX: width * 0.5,
      playerVX: 0,
      charge: 0,
      hoopX: width * 0.5,
      hoopDir: 1,
      shots: [],
      streak: 0,
      pulse: 0
    };
  },
  update(state, input: SportInput): SportOutput {
    let scoreDelta = 0;
    let pulse = 0;

    const movement =
      (input.input.right ? 1 : 0) -
      (input.input.left ? 1 : 0);

    const nextMovement = updateHorizontalMotion({
      x: state.playerX,
      vx: state.playerVX,
      direction: movement * input.tuning.controlInversion,
      dt: input.dt,
      minX: 80,
      maxX: input.width - 80,
      maxSpeed: 420 * input.tuning.speedMultiplier,
      acceleration: 1580 * input.tuning.speedMultiplier,
      floorGrip: input.tuning.floorGrip
    });

    state.playerX = nextMovement.x;
    state.playerVX = nextMovement.vx;

    if (input.input.action) {
      state.charge = clamp(state.charge + input.dt * 1.45, 0, 1);
    }

    if (input.input.actionReleased) {
      state.shots.push(
        createShot(
          state.playerX,
          state.hoopX,
          state.charge,
          input.tuning.speedMultiplier,
          input.height
        )
      );
      state.charge = 0;
    }

    const hoopY = input.height * 0.25;
    state.hoopX += state.hoopDir * 120 * input.dt * input.tuning.speedMultiplier;

    if (state.hoopX > input.width - 120) {
      state.hoopX = input.width - 120;
      state.hoopDir = -1;
    }

    if (state.hoopX < 120) {
      state.hoopX = 120;
      state.hoopDir = 1;
    }

    const rimHalf = 44 * input.tuning.targetScale;

    state.shots.forEach((shot) => {
      integrateBall(shot, input.dt, input.tuning.gravity);

      if (!shot.resolved && shot.y <= hoopY + 6 && shot.vy > 0) {
        shot.resolved = true;

        if (Math.abs(shot.x - state.hoopX) <= rimHalf) {
          state.streak += 1;
          let points = 3;

          if (state.streak >= 2) {
            points += 1;
          }

          if (Math.abs(shot.x - state.hoopX) <= rimHalf * 0.35) {
            points += 1;
            input.pushEvent({
              type: "bonus",
              text: "Swish bonus",
              value: 1,
              impact: 0.8
            });
          }

          if (input.timeLeft < 4) {
            points += 1;
            input.pushEvent({
              type: "bonus",
              text: "Buzzer beater",
              value: 1,
              impact: 0.85
            });
          }

          scoreDelta += points;
          pulse = Math.max(pulse, 0.8);
          input.pushEvent({
            type: "score",
            text: state.streak > 2 ? "Heat check bucket" : "Bucket",
            value: points,
            impact: 0.74
          });
        } else {
          state.streak = 0;
          input.pushEvent({
            type: "miss",
            text: "Rim out",
            impact: 0.3
          });
        }
      }
    });

    state.shots = state.shots.filter((shot) => shot.y < input.height + 60 && shot.x > -80 && shot.x < input.width + 80);

    state.pulse = Math.max(0, state.pulse - input.dt * 2.4);

    return { scoreDelta, pulse: Math.max(pulse, state.pulse) };
  },
  render(state, input: SportRenderInput) {
    const { ctx, width, height, elapsed, tuning } = input;
    const hoopY = height * 0.25;
    const flicker = !tuning.invisibilityFlicker || Math.floor(elapsed * 7) % 2 === 0;

    ctx.fillStyle = "rgba(15, 23, 42, 0.58)";
    ctx.fillRect(20, height * 0.72, width - 40, height * 0.22);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, height * 0.72);
    ctx.lineTo(width - 20, height * 0.72);
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(state.hoopX - 4, hoopY - 65, 8, 80);

    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(state.hoopX - 44 * tuning.targetScale, hoopY);
    ctx.lineTo(state.hoopX + 44 * tuning.targetScale, hoopY);
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(state.playerX, height * 0.82, 20, 0, Math.PI * 2);
    ctx.fill();

    state.shots.forEach((shot) => {
      if (!flicker) {
        return;
      }

      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.radius * tuning.ballScale, 0, Math.PI * 2);
      ctx.fill();
    });

    if (state.charge > 0.02) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
      ctx.fillRect(state.playerX - 36, height * 0.88, 72, 8);
      ctx.fillStyle = "#22d3ee";
      ctx.fillRect(state.playerX - 36, height * 0.88, 72 * state.charge, 8);
    }

    if (state.streak >= 2) {
      ctx.fillStyle = "rgba(251, 146, 60, 0.9)";
      ctx.font = "600 22px var(--font-heading)";
      ctx.textAlign = "left";
      ctx.fillText("STREAK x" + String(state.streak), 34, 42);
    }
  }
};
