import { clamp, lerp } from './math';

export interface ArcSlotState {
  dx: number;
  dy: number;
  h: number;
  rz: number;
  ry: number;
  z: number;
  op: number;
}

const ARC_TABLE = [
  { dx: 0, dy: 0, h: 430, rz: 0, ry: 0 },
  { dx: 245, dy: 24, h: 330, rz: 4, ry: 16 },
  { dx: 452, dy: 44, h: 312, rz: 8, ry: 26 },
  { dx: 660, dy: 80, h: 296, rz: 12, ry: 34 },
  { dx: 860, dy: 118, h: 280, rz: 15, ry: 40 },
] as const;

/**
 * Compute a cup's arc layout at fractional offset k from centre,
 * matching STRIDE's exact slot table and interpolation rules.
 */
export function computeArcSlot(k: number, u: number, spread = 1): ArcSlotState {
  const absK = Math.min(Math.abs(k), 4);
  const sign = k < 0 ? -1 : k > 0 ? 1 : 0;

  const lo = Math.floor(absK);
  const hi = Math.min(lo + 1, 4);
  const frac = absK - lo;

  const a = ARC_TABLE[lo];
  const b = ARC_TABLE[hi];

  const dx = lerp(a.dx, b.dx, frac) * sign * u * spread;
  const dy = lerp(a.dy, b.dy, frac) * u;
  const h = lerp(a.h, b.h, frac) * u;
  const rz = lerp(a.rz, b.rz, frac) * sign;
  const ry = lerp(a.ry, b.ry, frac) * sign;
  const z = -absK * 34 * u;

  let op = 1;
  if (absK > 3.3) {
    op = 1 - clamp((absK - 3.3) / 0.6);
  }

  return { dx, dy, h, rz, ry, z, op };
}
