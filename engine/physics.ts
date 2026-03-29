import { clamp } from "@/lib/utils";

export interface HorizontalMotionInput {
  x: number;
  vx: number;
  direction: number;
  dt: number;
  minX: number;
  maxX: number;
  maxSpeed: number;
  acceleration: number;
  floorGrip: number;
}

export function updateHorizontalMotion(input: HorizontalMotionInput) {
  const { direction, dt, maxSpeed, acceleration, floorGrip } = input;
  let { x, vx } = input;

  if (direction !== 0) {
    vx += direction * acceleration * dt;
  } else {
    vx *= 1 - clamp(floorGrip * dt * 2.5, 0, 0.95);
  }

  vx = clamp(vx, -maxSpeed, maxSpeed);
  x += vx * dt;

  if (x < input.minX) {
    x = input.minX;
    vx = 0;
  }

  if (x > input.maxX) {
    x = input.maxX;
    vx = 0;
  }

  return { x, vx };
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function integrateBall(ball: BallState, dt: number, gravity: number) {
  ball.vy += gravity * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
}
