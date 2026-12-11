import { describe, expect, it } from 'vitest';
import {
  BUNDLE_SAMPLE_PRICE,
  DRINKS,
  INITIAL_DRINK_INDEX,
  INSIDE_STEPS,
} from '../../data/drinks';
import { computeArcSlot } from '../arcLayout';
import { clamp, entranceEase, glideEase, mod } from '../math';

describe('SIP & SWIRL drink catalog', () => {
  it('defines all five drinks in the expected order with valid demo fields', () => {
    expect(DRINKS).toHaveLength(5);
    expect(DRINKS.map((d) => d.name)).toEqual([
      'Iced Caramel Latte',
      'Iced Coffee',
      'Matcha Latte',
      'Strawberry Matcha',
      'Chocolate Mocha',
    ]);
    expect(DRINKS[INITIAL_DRINK_INDEX].counter).toBe('02');
    expect(BUNDLE_SAMPLE_PRICE).toBeGreaterThan(0);

    for (const d of DRINKS) {
      expect(d.image).toBeTruthy();
      expect(d.samplePrice).toBeGreaterThan(0);
      expect(d.ingredients.length).toBeGreaterThan(10);
    }
  });

  it('defines 4 inside steps with 0 -> 180 -> 360 -> 720 flip angles', () => {
    expect(INSIDE_STEPS.map((s) => s.angleDeg)).toEqual([0, 180, 360, 720]);
  });
});

describe('Hero 3D arc slot interpolation', () => {
  it('places the centre cup at largest height (430u) with 0 offset', () => {
    const centre = computeArcSlot(0, 1);
    expect(centre.dx).toBe(0);
    expect(centre.dy).toBe(0);
    expect(centre.h).toBe(430);
    expect(centre.rz).toBe(0);
    expect(centre.ry).toBe(0);
    expect(centre.op).toBe(1);
  });

  it('mirrors dx, rz, and ry symmetrically for negative offsets and fades past 3.3', () => {
    const right = computeArcSlot(1, 1);
    const left = computeArcSlot(-1, 1);
    expect(left.dx).toBe(-right.dx);
    expect(left.rz).toBe(-right.rz);
    expect(left.ry).toBe(-right.ry);
    expect(left.h).toBe(right.h);

    expect(computeArcSlot(3.3, 1).op).toBe(1);
    expect(computeArcSlot(3.6, 1).op).toBeCloseTo(0.5, 4);
    expect(computeArcSlot(3.9, 1).op).toBe(0);
  });
});

describe('Math & easing utilities', () => {
  it('wraps negative indices with positive modulo', () => {
    expect(mod(-1, 5)).toBe(4);
    expect(mod(6, 5)).toBe(1);
  });

  it('evaluates bezier easing boundaries and monotonicity', () => {
    expect(glideEase(0)).toBe(0);
    expect(glideEase(1)).toBe(1);
    expect(glideEase(0.5)).toBeGreaterThan(0.5);
    expect(entranceEase(0)).toBe(0);
    expect(entranceEase(1)).toBe(1);
    expect(clamp(1.5)).toBe(1);
  });
});
