export function distanceSquared(ax: number, ay: number, bx: number, by: number) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function circleHitsCircle(
  ax: number,
  ay: number,
  ar: number,
  bx: number,
  by: number,
  br: number
) {
  const min = ar + br;
  return distanceSquared(ax, ay, bx, by) <= min * min;
}

export function pointInRange(value: number, min: number, max: number) {
  return value >= min && value <= max;
}
