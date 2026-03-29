import { SportDefinition, SportInput, SportOutput, SportRenderInput } from "@/types/round";
import { BallState, integrateBall, updateHorizontalMotion } from "@/engine/physics";
import { clamp } from "@/lib/utils";

interface KickBall extends BallState {
  radius: number;
  resolved: boolean;
}

interface SoccerState {
  playerX: number;
  playerVX: number;
  charge: number;
  keeperX: number;
  keeperDir: number;
  combo: number;
  shots: KickBall[];
}

function spawnKick(playerX: number, charge: number, width: number, height: number, speedScale: number): KickBall {
  const shotPower = (510 + charge * 290) * speedScale;
  const laneInfluence = (playerX - width * 0.5) * 1.7;

  return {
    x: playerX,
    y: height * 0.82,
    vx: laneInfluence,
    vy: -shotPower,
    radius: 10,
    resolved: false
  };
}

export const soccerGame: SportDefinition<SoccerState> = {
  id: "soccer",
  createInitialState(width) {
    return {
      playerX: width * 0.5,
      playerVX: 0,
      charge: 0,
      keeperX: width * 0.5,
      keeperDir: 1,
      combo: 0,
      shots: []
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
      minX: 90,
      maxX: input.width - 90,
      maxSpeed: 430 * input.tuning.speedMultiplier,
      acceleration: 1420 * input.tuning.speedMultiplier,
      floorGrip: input.tuning.floorGrip
    });

    state.playerX = motion.x;
    state.playerVX = motion.vx;

    if (input.input.action) {
      state.charge = clamp(state.charge + input.dt * 1.3, 0, 1);
    }

    if (input.input.actionReleased) {
      state.shots.push(
        spawnKick(
          state.playerX,
          state.charge,
          input.width,
          input.height,
          input.tuning.speedMultiplier
        )
      );
      state.charge = 0;
    }

    const postWidth = 330 * input.tuning.targetScale;
    const postLeft = input.width * 0.5 - postWidth * 0.5;
    const postRight = input.width * 0.5 + postWidth * 0.5;
    const goalY = input.height * 0.18;

    state.keeperX += state.keeperDir * 220 * input.dt * input.tuning.speedMultiplier;

    if (state.keeperX < postLeft + 30) {
      state.keeperX = postLeft + 30;
      state.keeperDir = 1;
    }

    if (state.keeperX > postRight - 30) {
      state.keeperX = postRight - 30;
      state.keeperDir = -1;
    }

    state.shots.forEach((shot) => {
      integrateBall(shot, input.dt, input.tuning.gravity * 0.22);

      if (!shot.resolved && shot.y <= goalY + 4 && shot.vy < 0) {
        shot.resolved = true;

        const isInsidePosts = shot.x >= postLeft && shot.x <= postRight;
        const keeperRange = 34;
        const keeperSave = Math.abs(shot.x - state.keeperX) <= keeperRange;

        if (isInsidePosts && !keeperSave) {
          state.combo += 1;
          let points = 4;
          const cornerDistance = Math.min(Math.abs(shot.x - postLeft), Math.abs(shot.x - postRight));

          if (cornerDistance < 34) {
            points += 1;
            input.pushEvent({
              type: "bonus",
              text: "Top corner bonus",
              value: 1,
              impact: 0.82
            });
          }

          if (state.combo >= 2) {
            points += 1;
          }

          scoreDelta += points;
          pulse = Math.max(pulse, 0.75);
          input.pushEvent({
            type: "score",
            text: state.combo >= 3 ? "Ice-cold finish" : "Goal",
            value: points,
            impact: 0.77
          });
        } else {
          state.combo = 0;
          input.pushEvent({
            type: keeperSave ? "save" : "miss",
            text: keeperSave ? "Keeper save" : "Missed target",
            impact: 0.36
          });
        }
      }

      if (shot.y < -20) {
        shot.resolved = true;
      }
    });

    state.shots = state.shots.filter((shot) => !shot.resolved || shot.y > -50);

    return { scoreDelta, pulse };
  },
  render(state, input: SportRenderInput) {
    const { ctx, width, height, elapsed, tuning } = input;
    const postWidth = 330 * tuning.targetScale;
    const postLeft = width * 0.5 - postWidth * 0.5;
    const goalY = height * 0.18;
    const flicker = !tuning.invisibilityFlicker || Math.floor(elapsed * 8) % 2 === 0;

    ctx.fillStyle = "rgba(20, 83, 45, 0.45)";
    ctx.fillRect(20, height * 0.56, width - 40, height * 0.38);

    ctx.strokeStyle = "rgba(240, 253, 244, 0.42)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, height * 0.56, width - 40, height * 0.38);

    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 5;
    ctx.strokeRect(postLeft, goalY - 85, postWidth, 95);

    ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
    for (let i = 0; i < 6; i += 1) {
      ctx.fillRect(postLeft + (i * postWidth) / 5 - 1, goalY - 85, 2, 95);
    }

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(state.keeperX - 24, goalY - 22, 48, 24);

    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(state.playerX, height * 0.82, 20, 0, Math.PI * 2);
    ctx.fill();

    state.shots.forEach((shot) => {
      if (!flicker) {
        return;
      }

      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.radius * tuning.ballScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, shot.radius * tuning.ballScale * 0.55, 0, Math.PI * 2);
      ctx.stroke();
    });

    if (state.charge > 0.02) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
      ctx.fillRect(state.playerX - 36, height * 0.88, 72, 8);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(state.playerX - 36, height * 0.88, 72 * state.charge, 8);
    }

    if (state.combo >= 2) {
      ctx.fillStyle = "rgba(34, 197, 94, 0.92)";
      ctx.font = "600 22px var(--font-heading)";
      ctx.fillText("COMBO x" + String(state.combo), 34, 42);
    }
  }
};
