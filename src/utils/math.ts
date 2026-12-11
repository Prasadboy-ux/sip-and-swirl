export function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * clamp(t)) - 1) / 2;
}

/**
 * Evaluate cubic-bezier(x1, y1, x2, y2) at time t in [0, 1].
 * Used to match STRIDE's exact glide curve cubic-bezier(.25,.75,.2,1) and entrance (.16,1,.3,1).
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const sampleX = (u: number) => {
    const inv = 1 - u;
    return 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
  };
  const sampleDX = (u: number) => {
    const inv = 1 - u;
    return 3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);
  };
  const sampleY = (u: number) => {
    const inv = 1 - u;
    return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
  };

  return (t: number) => {
    const x = clamp(t);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - x;
      const dx = sampleDX(u);
      if (Math.abs(err) < 1e-5 || Math.abs(dx) < 1e-6) break;
      u = clamp(u - err / dx);
    }
    return sampleY(u);
  };
}

export const glideEase = cubicBezier(0.25, 0.75, 0.2, 1);
export const entranceEase = cubicBezier(0.16, 1, 0.3, 1);

/**
 * Mix a hex colour toward #1c1a1f by ratio t (0..1).
 */
export function mixWithInk(hex: string, ratio = 0.78): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const ir = 0x1c;
  const ig = 0x1a;
  const ib = 0x1f;
  const mr = Math.round(lerp(r, ir, ratio));
  const mg = Math.round(lerp(g, ig, ratio));
  const mb = Math.round(lerp(b, ib, ratio));
  return `rgb(${mr}, ${mg}, ${mb})`;
}

/**
 * Convert hex colour to rgba string.
 */
export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Positive modulo for cycling 5 flavours cleanly across any integer index.
 */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}
