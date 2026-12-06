import type { JutsuSpritesheetSpec } from './jutsuSpritesheetAtlas';

export type JutsuPainterFn = (
  ctx: CanvasRenderingContext2D,
  frameIdx: number,
  spec: JutsuSpritesheetSpec
) => void;

export const CX = 96;
export const CY = 96;

/** Deterministic pseudo-random helper so every jutsu atlas is 100% consistent */
export function seededRand(seed: number): () => number {
  let s = Math.abs(Math.floor(seed)) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function drawRadialGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  coreColor: string,
  midColor: string,
  alpha: number
): void {
  if (alpha <= 0 || radius <= 0) return;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, Math.max(2, radius * 0.08), x, y, radius);
  g.addColorStop(0, coreColor);
  g.addColorStop(0.55, midColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  rot = 0
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function drawJaggedBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  jagged: number,
  seed: number,
  segs = 6
): void {
  const rand = seededRand(seed);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const mx = x1 + (x2 - x1) * t + (rand() - 0.5) * jagged;
    const my = y1 + (y2 - y1) * t + (rand() - 0.5) * jagged;
    ctx.lineTo(mx, my);
  }
  ctx.lineTo(x2, y2);
}

export function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  fill: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size * 0.72, size, 0);
  ctx.quadraticCurveTo(0, size * 0.72, -size, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-size * 0.7, 0);
  ctx.lineTo(size * 0.65, 0);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function drawFeather(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  rot: number,
  fill: string,
  highlight: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(-len, 0);
  ctx.quadraticCurveTo(-len * 0.2, -len * 0.42, len, 0);
  ctx.quadraticCurveTo(-len * 0.2, len * 0.42, -len, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = highlight;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-len * 0.75, 0);
  ctx.lineTo(len * 0.75, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawSmokePuff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.arc(-r * 0.68, r * 0.14, r * 0.66, 0, Math.PI * 2);
  ctx.arc(r * 0.68, r * 0.12, r * 0.62, 0, Math.PI * 2);
  ctx.arc(0, -r * 0.56, r * 0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawKanjiBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  kanji: string,
  bg: string,
  fg: string,
  ring: string
): void {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.strokeStyle = ring;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.font = `900 ${Math.round(r * 1.15)}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.fillText(kanji, x, y + 1);
  ctx.restore();
}

export function drawCrystalDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  outer: string,
  core: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.lineTo(w, 0);
  ctx.lineTo(0, h);
  ctx.lineTo(-w, 0);
  ctx.closePath();
  ctx.fillStyle = outer;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.66);
  ctx.lineTo(w * 0.45, 0);
  ctx.lineTo(0, h * 0.66);
  ctx.lineTo(-w * 0.45, 0);
  ctx.closePath();
  ctx.fillStyle = core;
  ctx.fill();
  ctx.restore();
}

export function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  color: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? ink : color;
    ctx.lineWidth = pass === 0 ? 5.2 : 2.6;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const ex = Math.cos(a) * r;
      const ey = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ex, ey);
      const bx = Math.cos(a) * r * 0.62;
      const by = Math.sin(a) * r * 0.62;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a + 0.6) * r * 0.28, by + Math.sin(a + 0.6) * r * 0.28);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a - 0.6) * r * 0.28, by + Math.sin(a - 0.6) * r * 0.28);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawFlameDrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  outer: string,
  core: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.45);
  ctx.bezierCurveTo(r * 1.1, -r * 0.2, r * 0.95, r * 0.95, 0, r);
  ctx.bezierCurveTo(-r * 0.95, r * 0.95, -r * 1.1, -r * 0.2, 0, -r * 1.45);
  ctx.closePath();
  ctx.fillStyle = outer;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, r * 0.28, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = core;
  ctx.fill();
  ctx.restore();
}

export function drawSixPointHex(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rot = 0
): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawSpeedStreaks(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  ys: number[],
  color: string,
  width = 3.2
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  for (const y of ys) {
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRockChunk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  fill: string,
  light: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, -r * 0.2);
  ctx.lineTo(-r * 0.35, -r * 0.95);
  ctx.lineTo(r * 0.6, -r * 0.75);
  ctx.lineTo(r, r * 0.15);
  ctx.lineTo(r * 0.4, r * 0.85);
  ctx.lineTo(-r * 0.55, r * 0.7);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.35, -r * 0.95);
  ctx.lineTo(r * 0.6, -r * 0.75);
  ctx.lineTo(r * 0.15, -r * 0.05);
  ctx.lineTo(-r * 0.55, -r * 0.15);
  ctx.closePath();
  ctx.fillStyle = light;
  ctx.fill();
  ctx.restore();
}
