import * as THREE from 'three';
import type { Drink } from '../data/drinks';
import { hexToRgba, mixWithInk } from '../utils/math';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
  }
}

/**
 * Create the wrap-around liquid + swirl + condensation texture for the inside of the 3D cup.
 */
export function createDrinkBodyTexture(drink: Drink, maxAnisotropy = 8): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base vertical gradient (milk base -> primary drink layer)
  const grad = ctx.createLinearGradient(0, h, 0, 0);
  if (drink.ingredientKind === 'strawberry') {
    // Strawberry purée at bottom -> creamy milk -> matcha top
    grad.addColorStop(0, drink.visual.baseHex);
    grad.addColorStop(0.28, '#f4ebe2');
    grad.addColorStop(0.58, '#e8dfd5');
    grad.addColorStop(0.76, drink.visual.topHex);
    grad.addColorStop(1, '#3b6417');
  } else {
    grad.addColorStop(0, drink.visual.baseHex);
    grad.addColorStop(0.32, drink.visual.baseHex);
    grad.addColorStop(0.72, drink.visual.topHex);
    grad.addColorStop(1, drink.visual.topHex);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Organic swirl waves & drips
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const x = (i / 9) * w;
    const dripDepth = 150 + ((i * 73) % 190);
    const waveGrad = ctx.createLinearGradient(x, 0, x, dripDepth);
    waveGrad.addColorStop(0, hexToRgba(drink.visual.swirlHex, 0.92));
    waveGrad.addColorStop(0.7, hexToRgba(drink.visual.swirlHex, 0.45));
    waveGrad.addColorStop(1, hexToRgba(drink.visual.swirlHex, 0));
    ctx.fillStyle = waveGrad;
    ctx.beginPath();
    ctx.moveTo(x - 28, 0);
    ctx.bezierCurveTo(
      x - 16,
      dripDepth * 0.45,
      x + 22,
      dripDepth * 0.7,
      x + 8,
      dripDepth
    );
    ctx.bezierCurveTo(
      x + 36,
      dripDepth * 0.65,
      x + 42,
      dripDepth * 0.25,
      x + 56,
      0
    );
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Subtle marbled milk ribbons
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.strokeStyle = '#fff9f2';
  ctx.lineWidth = 14;
  for (let i = 0; i < 4; i++) {
    const y0 = 210 + i * 52;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(w * 0.3, y0 - 38, w * 0.65, y0 + 44, w, y0 - 12);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle condensation droplets
  ctx.save();
  for (let i = 0; i < 160; i++) {
    const dx = ((i * 97 + 31) % w);
    const dy = ((i * 151 + 17) % (h - 40)) + 20;
    const r = 1.2 + ((i * 19) % 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Create the front sleeve emblem texture (minimalist SIP & SWIRL stamp on the cup front).
 */
export function createFrontSleeveTexture(drink: Drink, maxAnisotropy = 8): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const ink = mixWithInk(drink.color, 0.82);

  // Subtle translucent frosted cup badge
  ctx.save();
  ctx.fillStyle = 'rgba(251, 247, 242, 0.88)';
  ctx.beginPath();
  ctx.roundRect(76, 86, w - 152, h - 172, 28);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(drink.visual.labelAccent, 0.25);
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '800 18px Inter, sans-serif';
  ctx.fillText('SIP & SWIRL', w / 2, 134);

  ctx.font = '400 32px "Archivo Black", sans-serif';
  ctx.fillText(drink.lines[0], w / 2, 188);
  ctx.fillText(drink.lines[1], w / 2, 224);

  ctx.font = '500 15px "DM Mono", monospace';
  ctx.fillStyle = hexToRgba('#1c1a1f', 0.65);
  ctx.fillText(`${drink.counter} · 16 OZ ICED`, w / 2, 264);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Create the back-side Drink Info panel texture (revealed when the cup flips 180° in Section 2).
 */
export function createBackLabelTexture(drink: Drink, maxAnisotropy = 8): THREE.CanvasTexture {
  const W = 520;
  const H = 680;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const ink = mixWithInk(drink.color, 0.78);

  // Rounded label sleeve silhouette
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(14, 14, W - 28, H - 28, 36);
  ctx.clip();

  // Base flavour colour fill
  ctx.fillStyle = drink.color;
  ctx.fillRect(0, 0, W, H);

  // Horizontal sheen gradient
  const sheen = ctx.createLinearGradient(0, 0, W, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.10)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.8, 'rgba(0,0,0,0.04)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  // Brand header
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 ${Math.round(0.082 * W)}px "Archivo Black", sans-serif`;
  ctx.fillText('SIP & SWIRL', W / 2, 0.11 * H);

  ctx.font = `500 ${Math.round(0.036 * W)}px "DM Mono", monospace`;
  ctx.fillText(`${drink.name.toUpperCase()} · 16 OZ`, W / 2, 0.162 * H);

  // White rounded Drink Info panel
  const px = 0.11 * W;
  const py = 0.2 * H;
  const pw = 0.78 * W;
  const ph = 0.375 * H;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 0.032 * W);
  ctx.fill();

  const padX = px + 0.045 * W;
  const rightX = px + pw - 0.045 * W;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1c1a1f';
  ctx.font = `400 ${Math.round(0.056 * W)}px "Archivo Black", sans-serif`;
  ctx.fillText('DRINK INFO', padX, py + 0.045 * H);

  ctx.font = `400 ${Math.round(0.029 * W)}px "DM Mono", monospace`;
  ctx.fillStyle = 'rgba(28, 26, 31, 0.72)';
  ctx.fillText(`Serving size ${drink.servingSize}`, padX, py + 0.082 * H);

  // Solid rule
  ctx.fillStyle = '#1c1a1f';
  ctx.fillRect(padX, py + 0.104 * H, rightX - padX, 2.5);

  const rows: [string, string, boolean][] = [
    ['Base', drink.baseNote, true],
    ['Prep', drink.prepNote, true],
    ['Profile', drink.sweetness, false],
    ['Ice', 'Filtered crystal cubes', false],
    ['Served', 'Chilled with straw', false],
    ['Sample', `$${drink.samplePrice.toFixed(2)} (demo)`, false],
  ];

  rows.forEach(([label, val, bold], idx) => {
    const ry = py + (0.142 + idx * 0.038) * H;
    ctx.font = `${bold ? 500 : 400} ${Math.round(0.028 * W)}px "DM Mono", monospace`;
    ctx.fillStyle = '#1c1a1f';
    ctx.textAlign = 'left';
    ctx.fillText(label, padX, ry);
    ctx.textAlign = 'right';
    ctx.fillText(val, rightX, ry);

    ctx.fillStyle = 'rgba(28, 26, 31, 0.16)';
    ctx.fillRect(padX, ry + 0.017 * H, rightX - padX, 1);
  });

  // Ingredients
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = `500 ${Math.round(0.034 * W)}px "DM Mono", monospace`;
  ctx.fillText('INGREDIENTS', 0.11 * W, 0.625 * H);

  ctx.font = `400 ${Math.round(0.031 * W)}px "DM Mono", monospace`;
  wrapText(ctx, drink.ingredients, 0.11 * W, 0.662 * H, 0.78 * W, 0.032 * H);

  // Barcode card
  const bx = 0.24 * W;
  const by = 0.755 * H;
  const bw = 0.52 * W;
  const bh = 0.095 * H;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 0.02 * W);
  ctx.fill();

  let curX = bx + 18;
  let seed = drink.name.charCodeAt(0) * 17 + 5;
  ctx.fillStyle = '#1c1a1f';
  while (curX < bx + bw - 20) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const barW = 2 + (seed % 5);
    const gap = 2 + ((seed >> 4) % 4);
    if (curX + barW < bx + bw - 18) {
      ctx.fillRect(curX, by + 10, barW, bh - 28);
    }
    curX += barW + gap;
  }
  ctx.textAlign = 'center';
  ctx.font = `400 ${Math.round(0.022 * W)}px "DM Mono", monospace`;
  ctx.fillText(`0 84920 00${drink.counter} 7`, W / 2, by + bh - 9);

  // Footer
  ctx.fillStyle = ink;
  ctx.font = `500 ${Math.round(0.035 * W)}px "DM Mono", monospace`;
  ctx.fillText('CRAFTED FRESH TO ORDER', W / 2, 0.905 * H);

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial contact shadow texture matching STRIDE's shadow spec.
 */
export function createShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(30, 18, 40, 0.55)');
  grad.addColorStop(0.55, 'rgba(30, 18, 40, 0.22)');
  grad.addColorStop(1, 'rgba(30, 18, 40, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
