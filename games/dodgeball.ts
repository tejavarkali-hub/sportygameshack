import { SportDefinition, SportInput, SportOutput, SportRenderInput } from "@/types/round";
import { circleHitsCircle } from "@/engine/collision";
import { updateHorizontalMotion } from "@/engine/physics";
import { clamp } from "@/lib/utils";

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  nearPlayer: boolean;
}

interface DodgeballState {
  playerX: number;
  playerVX: number;
  projectiles: Projectile[];
  spawnTimer: number;
  dashCooldown: number;
  dashTime: number;
  survivalBank: number;
  dodgeChain: number;
  flash: number;
}

function spawnProjectile(width: number, targetX: number, elapsed: number, speed: number): Projectile {
  const x = 40 + Math.random() * (width - 80);
  const vy = (250 + elapsed * 8) * speed;
  const vx = (targetX - x) * 0.72;

  return {
    x,
    y: -20,
    vx,
    vy,
    radius: 13,
    nearPlayer: false
  };
}

export const dodgeballGame: SportDefinition<DodgeballState> = {
  id: "dodgeball",
  createInitialState(width) {
    return {
      playerX: width * 0.5,
      playerVX: 0,
      projectiles: [],
      spawnTimer: 0.2,
      dashCooldown: 0,
      dashTime: 0,
      survivalBank: 0,
      dodgeChain: 0,
      flash: 0
    };
  },
  update(state, input: SportInput): SportOutput {
    let scoreDelta = 0;
    let pulse = 0;

    const direction =
      ((input.input.right ? 1 : 0) - (input.input.left ? 1 : 0)) *
      input.tuning.controlInversion;

    const inDash = state.dashTime > 0;
    const maxSpeed = inDash
      ? 880 * input.tuning.speedMultiplier
      : 510 * input.tuning.speedMultiplier;

    const movement = updateHorizontalMotion({
      x: state.playerX,
      vx: state.playerVX,
      direction,
      dt: input.dt,
      minX: 70,
      maxX: input.width - 70,
      maxSpeed,
      acceleration: 1760 * input.tuning.speedMultiplier,
      floorGrip: input.tuning.floorGrip
    });

    state.playerX = movement.x;
    state.playerVX = movement.vx;

    state.dashCooldown = Math.max(0, state.dashCooldown - input.dt);
    state.dashTime = Math.max(0, state.dashTime - input.dt);

    if (input.input.actionPressed) {
      const catchIndex = state.projectiles.findIndex((projectile) =>
        circleHitsCircle(projectile.x, projectile.y, projectile.radius * input.tuning.ballScale, state.playerX, input.height * 0.82, 54)
      );

      if (catchIndex >= 0) {
        state.projectiles.splice(catchIndex, 1);
        scoreDelta += 3;
        pulse = Math.max(pulse, 0.74);
        input.pushEvent({
          type: "bonus",
          text: "Clean catch",
          value: 3,
          impact: 0.76
        });
      } else if (state.dashCooldown <= 0) {
        state.dashTime = 0.24;
        state.dashCooldown = 1.05;
        input.pushEvent({
          type: "status",
          text: "Dash activated",
          impact: 0.45
        });
      }
    }

    const spawnInterval = clamp(0.85 - input.elapsed * 0.015 * input.tuning.speedMultiplier, 0.28, 0.85);
    state.spawnTimer -= input.dt;

    if (state.spawnTimer <= 0) {
      state.spawnTimer = spawnInterval;
      state.projectiles.push(
        spawnProjectile(
          input.width,
          state.playerX + state.playerVX * 0.06,
          input.elapsed,
          input.tuning.speedMultiplier
        )
      );
    }

    const playerY = input.height * 0.82;

    state.projectiles.forEach((projectile) => {
      projectile.x += projectile.vx * input.dt;
      projectile.y += projectile.vy * input.dt;

      if (Math.abs(projectile.x - state.playerX) < 130 && projectile.y > playerY - 150 && projectile.y < playerY + 20) {
        projectile.nearPlayer = true;
      }

      const hit = circleHitsCircle(
        projectile.x,
        projectile.y,
        projectile.radius * input.tuning.ballScale,
        state.playerX,
        playerY,
        inDash ? 18 : 28
      );

      if (hit && !inDash) {
        scoreDelta -= 2;
        pulse = Math.max(pulse, 0.88);
        state.flash = 0.22;
        state.dodgeChain = 0;
        projectile.y = input.height + 60;
        input.pushEvent({
          type: "hit",
          text: "Direct hit",
          value: -2,
          impact: 0.86
        });
      }

      if (projectile.y > input.height + 20 && projectile.nearPlayer) {
        state.dodgeChain += 1;
        const dodgePoints = state.dodgeChain % 4 === 0 ? 2 : 1;
        scoreDelta += dodgePoints;
        input.pushEvent({
          type: "score",
          text: dodgePoints > 1 ? "Chain dodge" : "Dodge",
          value: dodgePoints,
          impact: 0.62
        });
      }
    });

    state.projectiles = state.projectiles.filter(
      (projectile) => projectile.y < input.height + 40 && projectile.x > -40 && projectile.x < input.width + 40
    );

    state.survivalBank += input.dt;
    while (state.survivalBank >= 1) {
      state.survivalBank -= 1;
      scoreDelta += 1;
    }

    state.flash = Math.max(0, state.flash - input.dt * 3.2);

    return { scoreDelta, pulse: Math.max(pulse, state.flash) };
  },
  render(state, input: SportRenderInput) {
    const { ctx, width, height, elapsed, tuning } = input;
    const flicker = !tuning.invisibilityFlicker || Math.floor(elapsed * 8) % 2 === 0;

    ctx.fillStyle = "rgba(51, 65, 85, 0.4)";
    ctx.fillRect(20, height * 0.18, width - 40, height * 0.76);

    ctx.strokeStyle = "rgba(248, 113, 113, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, height * 0.18, width - 40, height * 0.76);

    if (state.flash > 0) {
      ctx.fillStyle = "rgba(248, 113, 113, " + (0.3 * state.flash).toFixed(3) + ")";
      ctx.fillRect(20, height * 0.18, width - 40, height * 0.76);
    }

    state.projectiles.forEach((projectile) => {
      if (!flicker) {
        return;
      }

      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, projectile.radius * tuning.ballScale, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = state.dashTime > 0 ? "#22d3ee" : "#f8fafc";
    ctx.beginPath();
    ctx.arc(state.playerX, height * 0.82, state.dashTime > 0 ? 24 : 20, 0, Math.PI * 2);
    ctx.fill();

    const cdRatio = state.dashCooldown > 0 ? state.dashCooldown / 1.05 : 0;
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.fillRect(state.playerX - 36, height * 0.88, 72, 8);
    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(state.playerX - 36, height * 0.88, 72 * (1 - cdRatio), 8);

    if (state.dodgeChain >= 3) {
      ctx.fillStyle = "rgba(244, 63, 94, 0.95)";
      ctx.font = "600 22px var(--font-heading)";
      ctx.fillText("DODGE CHAIN x" + String(state.dodgeChain), 34, 42);
    }
  }
};
