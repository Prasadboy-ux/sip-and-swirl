import type { IngredientKind } from '../data/drinks';

const spriteCache = new Map<IngredientKind, string>();

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Generate a transparent PNG data URL for a drink's floating ingredient sprite.
 * Cached per IngredientKind so it is drawn only once.
 */
export function getIngredientSpriteUrl(kind: IngredientKind): string {
  const existing = spriteCache.get(kind);
  if (existing) return existing;

  if (typeof document === 'undefined') return '';
  const size = 180;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.clearRect(0, 0, size, size);

  switch (kind) {
    case 'caramel': {
      // Glossy salted caramel cube + coffee bean
      ctx.save();
      ctx.translate(76, 86);
      ctx.rotate(-0.22);
      const grad = ctx.createLinearGradient(-36, -36, 36, 36);
      grad.addColorStop(0, '#f3b352');
      grad.addColorStop(0.55, '#cf741d');
      grad.addColorStop(1, '#8c440d');
      ctx.fillStyle = grad;
      drawRoundedRect(ctx, -34, -34, 68, 68, 14);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,244,214,0.45)';
      drawRoundedRect(ctx, -26, -26, 26, 12, 6);
      ctx.fill();
      ctx.restore();

      // Roasted espresso bean beside it
      ctx.save();
      ctx.translate(126, 118);
      ctx.rotate(0.45);
      ctx.fillStyle = '#472816';
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#241209';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.bezierCurveTo(-5, -5, 5, 5, 14, 0);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'coffee': {
      // Two roasted espresso beans + crystal ice shard
      ctx.save();
      ctx.translate(64, 96);
      ctx.rotate(-0.4);
      ctx.fillStyle = '#4d2b18';
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#231107';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.bezierCurveTo(-7, -7, 7, 7, 20, 0);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(116, 74);
      ctx.rotate(0.35);
      const iceGrad = ctx.createLinearGradient(-24, -24, 24, 24);
      iceGrad.addColorStop(0, 'rgba(255,255,255,0.9)');
      iceGrad.addColorStop(1, 'rgba(216,232,240,0.45)');
      ctx.fillStyle = iceGrad;
      drawRoundedRect(ctx, -24, -24, 48, 48, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'matcha': {
      // Ceremonial matcha leaves & whisked droplet
      ctx.save();
      ctx.translate(82, 92);
      ctx.rotate(-0.35);
      const leafGrad = ctx.createLinearGradient(-40, -20, 40, 20);
      leafGrad.addColorStop(0, '#84b743');
      leafGrad.addColorStop(1, '#3e6e18');
      ctx.fillStyle = leafGrad;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.quadraticCurveTo(0, -34, 42, 0);
      ctx.quadraticCurveTo(0, 34, -42, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(240,250,218,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(32, 0);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(126, 62);
      ctx.fillStyle = '#6da12e';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-5, -5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'strawberry': {
      // Fresh half strawberry + leaf cap
      ctx.save();
      ctx.translate(90, 96);
      ctx.rotate(-0.18);
      const berryGrad = ctx.createRadialGradient(-8, -10, 8, 0, 10, 56);
      berryGrad.addColorStop(0, '#ff687d');
      berryGrad.addColorStop(0.65, '#d62d47');
      berryGrad.addColorStop(1, '#8c1428');
      ctx.fillStyle = berryGrad;
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.bezierCurveTo(-44, 24, -46, -24, -18, -36);
      ctx.quadraticCurveTo(0, -40, 18, -36);
      ctx.bezierCurveTo(46, -24, 44, 24, 0, 48);
      ctx.fill();

      // Seeds
      ctx.fillStyle = 'rgba(255,232,179,0.75)';
      const seeds = [
        [-14, -10],
        [14, -10],
        [0, 2],
        [-16, 12],
        [16, 12],
        [0, 26],
      ];
      for (const [sx, sy] of seeds) {
        ctx.beginPath();
        ctx.ellipse(sx, sy, 2.2, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Leaf cap
      ctx.fillStyle = '#4e8a2c';
      ctx.beginPath();
      ctx.moveTo(-22, -34);
      ctx.quadraticCurveTo(0, -52, 22, -34);
      ctx.quadraticCurveTo(0, -24, -22, -34);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'chocolate': {
      // Dark chocolate chunk + cocoa nib
      ctx.save();
      ctx.translate(82, 92);
      ctx.rotate(0.24);
      const chocoGrad = ctx.createLinearGradient(-36, -30, 36, 30);
      chocoGrad.addColorStop(0, '#5a3222');
      chocoGrad.addColorStop(1, '#2a150d');
      ctx.fillStyle = chocoGrad;
      drawRoundedRect(ctx, -36, -28, 72, 56, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,228,204,0.22)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, -26, -18, 52, 36, 4);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(132, 64);
      ctx.rotate(-0.4);
      ctx.fillStyle = '#3f2115';
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(14, 6);
      ctx.lineTo(-10, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }
  }

  const url = canvas.toDataURL('image/png');
  spriteCache.set(kind, url);
  return url;
}
