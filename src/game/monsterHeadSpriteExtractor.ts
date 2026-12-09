import { useEffect, useState } from 'react';
import { MONSTER_FULL_BODY_URLS } from './skinnedMonsterMesh';
import type { MonsterRigSpecies } from './types';

interface HeadCropBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  /** Direction toward body/neck where a soft organic fade detaches the head cleanly */
  neckSide: 'right' | 'bottom-right' | 'bottom';
}

/**
 * Pixel-verified normalized [0..1] head crop windows for all 14 full-body white-bg monster illustrations.
 * All 14 illustrations face LEFT, keeping horns, antlers, crests, ears, snouts, and beaks completely intact.
 */
const RIG_SPECIES_HEAD_BOXES: Record<MonsterRigSpecies, HeadCropBox> = {
  magnamaru: { minX: 0.02, minY: 0.16, maxX: 0.34, maxY: 0.48, neckSide: 'bottom-right' },
  gosu_haraga: { minX: 0.07, minY: 0.04, maxX: 0.47, maxY: 0.41, neckSide: 'bottom' },
  raijinga: { minX: 0.02, minY: 0.27, maxX: 0.33, maxY: 0.60, neckSide: 'right' },
  serigala_petir: { minX: 0.02, minY: 0.27, maxX: 0.32, maxY: 0.61, neckSide: 'right' },
  izuchi_bara: { minX: 0.01, minY: 0.15, maxX: 0.31, maxY: 0.46, neckSide: 'bottom-right' },
  tengu_kecil: { minX: 0.03, minY: 0.34, maxX: 0.31, maxY: 0.62, neckSide: 'right' },
  tengu_bishaten: { minX: 0.09, minY: 0.26, maxX: 0.35, maxY: 0.55, neckSide: 'bottom-right' },
  tamamitsune: { minX: 0.02, minY: 0.16, maxX: 0.32, maxY: 0.48, neckSide: 'bottom-right' },
  naga_merah: { minX: 0.02, minY: 0.20, maxX: 0.33, maxY: 0.52, neckSide: 'bottom-right' },
  myth_kagutsuchi: { minX: 0.04, minY: 0.17, maxX: 0.34, maxY: 0.48, neckSide: 'bottom-right' },
  myth_suijin: { minX: 0.03, minY: 0.06, maxX: 0.39, maxY: 0.43, neckSide: 'bottom-right' },
  myth_nue: { minX: 0.01, minY: 0.28, maxX: 0.31, maxY: 0.62, neckSide: 'right' },
  myth_kamaitachi: { minX: 0.04, minY: 0.09, maxX: 0.35, maxY: 0.41, neckSide: 'bottom-right' },
  myth_genbu: { minX: 0.01, minY: 0.34, maxX: 0.29, maxY: 0.64, neckSide: 'right' },
  myth_daitengu: { minX: 0.34, minY: 0.19, maxX: 0.58, maxY: 0.40, neckSide: 'bottom' },
  myth_shuten: { minX: 0.19, minY: 0.04, maxX: 0.46, maxY: 0.37, neckSide: 'bottom-right' },
  elder_yamata: { minX: 0.18, minY: 0.07, maxX: 0.47, maxY: 0.43, neckSide: 'bottom' },
  elder_amatsu: { minX: 0.10, minY: 0.07, maxX: 0.44, maxY: 0.41, neckSide: 'bottom-right' },
};

const headSpriteUrlCache = new Map<string, string>();
const headSpritePendingCache = new Map<string, Promise<string>>();

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

/**
 * Strips pure white background from the 4 outer edges using BFS flood-fill
 * so interior white fur, teeth, horns, and pearlescent scales remain 100% opaque.
 */
function stripWhiteBg(ctx: CanvasRenderingContext2D, size: number): void {
  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;
  const visited = new Uint8Array(size * size);
  const bgMask = new Uint8Array(size * size);
  const queue = new Int32Array(size * size);
  let head = 0;
  let tail = 0;

  const isBgCandidate = (idx: number): boolean => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max - min;
    const lum = (r + g + b) / 3;
    return lum >= 226 && sat <= 36;
  };

  const enqueue = (x: number, y: number) => {
    const idx = y * size + x;
    if (visited[idx] || !isBgCandidate(idx)) return;
    visited[idx] = 1;
    bgMask[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < size; x++) {
    enqueue(x, 0);
    enqueue(x, size - 1);
  }
  for (let y = 0; y < size; y++) {
    enqueue(0, y);
    enqueue(size - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % size;
    const y = (idx - x) / size;
    if (x > 0) enqueue(x - 1, y);
    if (x + 1 < size) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y + 1 < size) enqueue(x, y + 1);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const o = idx * 4;
      if (bgMask[idx]) {
        data[o + 3] = 0;
        continue;
      }
      const touchesBg =
        (x > 0 && bgMask[idx - 1]) ||
        (x + 1 < size && bgMask[idx + 1]) ||
        (y > 0 && bgMask[idx - size]) ||
        (y + 1 < size && bgMask[idx + size]);
      if (touchesBg) {
        const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
        if (lum > 180) {
          const alphaFrac = Math.max(0, Math.min(1, (242 - lum) / 72));
          data[o + 3] = Math.round(alphaFrac * 255);
          data[o] = Math.round(data[o] * 0.74);
          data[o + 1] = Math.round(data[o + 1] * 0.74);
          data[o + 2] = Math.round(data[o + 2] * 0.74);
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Keeps the main head connected component (plus significant attached horn/flame aura pieces)
 * so stray wingtips or shoulder slivers near crop corners never pollute the head sprite.
 */
function pruneStrayCornerFragments(data: Uint8ClampedArray, w: number, h: number): void {
  const labels = new Int32Array(w * h);
  const compSizes: number[] = [0];
  const queue = new Int32Array(w * h);
  let nextLabel = 1;

  for (let i = 0; i < w * h; i++) {
    if (labels[i] !== 0 || data[i * 4 + 3] < 24) continue;
    const label = nextLabel++;
    let head = 0;
    let tail = 0;
    labels[i] = label;
    queue[tail++] = i;
    let count = 0;

    while (head < tail) {
      const idx = queue[head++];
      count++;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) {
        const n = idx - 1;
        if (labels[n] === 0 && data[n * 4 + 3] >= 24) {
          labels[n] = label;
          queue[tail++] = n;
        }
      }
      if (x + 1 < w) {
        const n = idx + 1;
        if (labels[n] === 0 && data[n * 4 + 3] >= 24) {
          labels[n] = label;
          queue[tail++] = n;
        }
      }
      if (y > 0) {
        const n = idx - w;
        if (labels[n] === 0 && data[n * 4 + 3] >= 24) {
          labels[n] = label;
          queue[tail++] = n;
        }
      }
      if (y + 1 < h) {
        const n = idx + w;
        if (labels[n] === 0 && data[n * 4 + 3] >= 24) {
          labels[n] = label;
          queue[tail++] = n;
        }
      }
    }
    compSizes.push(count);
  }

  let maxSize = 0;
  for (let l = 1; l < compSizes.length; l++) {
    if (compSizes[l] > maxSize) maxSize = compSizes[l];
  }
  const keepThreshold = Math.max(40, Math.floor(maxSize * 0.1));

  for (let i = 0; i < w * h; i++) {
    const lbl = labels[i];
    if (lbl > 0 && compSizes[lbl] < keepThreshold) {
      data[i * 4 + 3] = 0;
    }
  }
}

/**
 * Fits a transparent cropped canvas tightly and centered into a square transparent PNG data-URL.
 */
function finalizeCenteredHeadDataUrl(srcCanvas: HTMLCanvasElement, outSize = 144): string {
  const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!sctx) return srcCanvas.toDataURL('image/png');
  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const d = sctx.getImageData(0, 0, w, h).data;

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 22) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return srcCanvas.toDataURL('image/png');
  }

  const trimW = maxX - minX + 1;
  const trimH = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = outSize;
  out.height = outSize;
  const octx = out.getContext('2d');
  if (!octx) return srcCanvas.toDataURL('image/png');

  const pad = 8;
  const scale = Math.min((outSize - pad * 2) / trimW, (outSize - pad * 2) / trimH);
  const drawW = trimW * scale;
  const drawH = trimH * scale;
  const dx = (outSize - drawW) * 0.5;
  const dy = (outSize - drawH) * 0.5;

  octx.clearRect(0, 0, outSize, outSize);
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(srcCanvas, minX, minY, trimW, trimH, dx, dy, drawW, drawH);

  return out.toDataURL('image/png');
}

/**
 * Extracts a crisp frameless Monster Head Sprite from one of the 14 full-body rig illustrations.
 */
async function extractRigSpeciesHeadSprite(species: MonsterRigSpecies): Promise<string> {
  const url = MONSTER_FULL_BODY_URLS[species];
  const img = await loadImage(url);
  const workSize = 512;
  const work = document.createElement('canvas');
  work.width = workSize;
  work.height = workSize;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  if (!wctx) return url;

  wctx.clearRect(0, 0, workSize, workSize);
  wctx.drawImage(img, 0, 0, workSize, workSize);
  stripWhiteBg(wctx, workSize);

  const box = RIG_SPECIES_HEAD_BOXES[species] ?? RIG_SPECIES_HEAD_BOXES.magnamaru;
  const sx = Math.max(0, Math.floor(box.minX * workSize));
  const sy = Math.max(0, Math.floor(box.minY * workSize));
  const sw = Math.min(workSize - sx, Math.max(32, Math.ceil((box.maxX - box.minX) * workSize)));
  const sh = Math.min(workSize - sy, Math.max(32, Math.ceil((box.maxY - box.minY) * workSize)));

  const crop = document.createElement('canvas');
  crop.width = sw;
  crop.height = sh;
  const cctx = crop.getContext('2d', { willReadFrequently: true });
  if (!cctx) return url;
  cctx.drawImage(work, sx, sy, sw, sh, 0, 0, sw, sh);

  const imgData = cctx.getImageData(0, 0, sw, sh);
  const data = imgData.data;

  // Apply gentle organic feather only on the body-facing neck seam so the silhouette stays crisp
  for (let y = 0; y < sh; y++) {
    const ny = y / Math.max(1, sh - 1);
    for (let x = 0; x < sw; x++) {
      const nx = x / Math.max(1, sw - 1);
      let fade = 1;
      if (box.neckSide === 'right') {
        if (nx > 0.78) fade = Math.min(fade, Math.max(0, (1 - nx) / 0.22));
        if (ny > 0.86) fade = Math.min(fade, Math.max(0, (1 - ny) / 0.14));
      } else if (box.neckSide === 'bottom') {
        if (ny > 0.80) fade = Math.min(fade, Math.max(0, (1 - ny) / 0.20));
      } else {
        // bottom-right diagonal neck join
        const diag = nx * 0.52 + ny * 0.48;
        if (diag > 0.76) fade = Math.min(fade, Math.max(0, (0.98 - diag) / 0.22));
        if (nx > 0.86) fade = Math.min(fade, Math.max(0, (1 - nx) / 0.14));
        if (ny > 0.86) fade = Math.min(fade, Math.max(0, (1 - ny) / 0.14));
      }
      if (fade < 1) {
        const o = (y * sw + x) * 4;
        data[o + 3] = Math.round(data[o + 3] * fade);
      }
    }
  }

  pruneStrayCornerFragments(data, sw, sh);
  cctx.putImageData(imgData, 0, 0);

  return finalizeCenteredHeadDataUrl(crop, 144);
}

/**
 * Extracts a crisp frameless Monster Head Sprite from a transparent PNG Classic Ninja Saga boss.
 */
async function extractClassicBossHeadSprite(imageUrl: string): Promise<string> {
  const img = await loadImage(imageUrl);
  const maxDim = 280;
  const scale = Math.min(maxDim / Math.max(1, img.naturalWidth || maxDim), maxDim / Math.max(1, img.naturalHeight || maxDim));
  const w = Math.max(32, Math.round((img.naturalWidth || maxDim) * scale));
  const h = Math.max(32, Math.round((img.naturalHeight || maxDim) * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  if (!wctx) return imageUrl;

  wctx.clearRect(0, 0, w, h);
  wctx.drawImage(img, 0, 0, w, h);

  let data: Uint8ClampedArray;
  try {
    data = wctx.getImageData(0, 0, w, h).data;
  } catch {
    return imageUrl;
  }

  // Locate full visible alpha bounding box
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return imageUrl;

  const visW = maxX - minX + 1;
  const visH = maxY - minY + 1;

  // Scan the upper bust/head band (top 40% of visible height) to find head horizontal centroid
  const headScanEndY = Math.min(maxY, Math.round(minY + visH * 0.40));
  let sumX = 0;
  let sumWeight = 0;
  for (let y = minY; y <= headScanEndY; y++) {
    const rowFrac = (y - minY) / Math.max(1, headScanEndY - minY);
    // Emphasize rows around 15%..75% of the upper band (face/eyes level)
    const rowWeight = 0.55 + Math.sin(rowFrac * Math.PI) * 0.9;
    for (let x = minX; x <= maxX; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 36) {
        sumX += x * rowWeight;
        sumWeight += rowWeight;
      }
    }
  }

  const headCenterX = sumWeight > 0 ? sumX / sumWeight : (minX + maxX) * 0.5;
  const cropH = Math.max(36, Math.round(visH * 0.44));
  const cropW = Math.max(
    cropH,
    Math.min(visW, Math.round(Math.max(cropH * 1.08, visW * 0.54)))
  );

  const sx = Math.max(0, Math.min(w - cropW, Math.round(headCenterX - cropW * 0.5)));
  const sy = Math.max(0, minY - 4);
  const actualW = Math.min(w - sx, cropW);
  const actualH = Math.min(h - sy, cropH + 6);

  const crop = document.createElement('canvas');
  crop.width = actualW;
  crop.height = actualH;
  const cctx = crop.getContext('2d', { willReadFrequently: true });
  if (!cctx) return imageUrl;

  cctx.drawImage(work, sx, sy, actualW, actualH, 0, 0, actualW, actualH);
  const cImgData = cctx.getImageData(0, 0, actualW, actualH);
  const cData = cImgData.data;

  // Softly feather bottom neck cut (~18% of height) so the floating head sprite blends naturally
  for (let y = 0; y < actualH; y++) {
    const ny = y / Math.max(1, actualH - 1);
    if (ny > 0.78) {
      const fadeY = Math.max(0, (1 - ny) / 0.22);
      for (let x = 0; x < actualW; x++) {
        const o = (y * actualW + x) * 4;
        cData[o + 3] = Math.round(cData[o + 3] * fadeY);
      }
    }
  }

  pruneStrayCornerFragments(cData, actualW, actualH);
  cctx.putImageData(cImgData, 0, 0);

  return finalizeCenteredHeadDataUrl(crop, 144);
}

export function getMonsterHeadSpriteUrl(params: {
  id: string;
  rigSpecies?: MonsterRigSpecies;
  classicSpriteUrl?: string;
  fallbackUrl?: string;
}): Promise<string> {
  const cacheKey = params.rigSpecies
    ? `rig:${params.rigSpecies}`
    : `classic:${params.id}:${params.classicSpriteUrl ?? ''}`;

  const cached = headSpriteUrlCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  const pending = headSpritePendingCache.get(cacheKey);
  if (pending) return pending;

  const task = (async () => {
    try {
      const result = params.rigSpecies
        ? await extractRigSpeciesHeadSprite(params.rigSpecies)
        : params.classicSpriteUrl
        ? await extractClassicBossHeadSprite(params.classicSpriteUrl)
        : params.fallbackUrl ?? '';
      if (result) {
        headSpriteUrlCache.set(cacheKey, result);
      }
      return result || params.fallbackUrl || '';
    } catch {
      return params.fallbackUrl ?? params.classicSpriteUrl ?? '';
    } finally {
      headSpritePendingCache.delete(cacheKey);
    }
  })();

  headSpritePendingCache.set(cacheKey, task);
  return task;
}

/**
 * React hook returning the cached transparent frameless Monster Head Sprite data-URL.
 */
export function useMonsterHeadSprite(params: {
  id: string;
  rigSpecies?: MonsterRigSpecies;
  classicSpriteUrl?: string;
  fallbackUrl?: string;
}): { headUrl: string | null; isReady: boolean } {
  const cacheKey = params.rigSpecies
    ? `rig:${params.rigSpecies}`
    : `classic:${params.id}:${params.classicSpriteUrl ?? ''}`;

  const [headUrl, setHeadUrl] = useState<string | null>(
    () => headSpriteUrlCache.get(cacheKey) ?? null
  );

  useEffect(() => {
    let active = true;
    const hit = headSpriteUrlCache.get(cacheKey);
    if (hit) {
      setHeadUrl(hit);
      return;
    }

    getMonsterHeadSpriteUrl(params).then((url) => {
      if (active && url) setHeadUrl(url);
    });

    return () => {
      active = false;
    };
  }, [cacheKey, params.id, params.rigSpecies, params.classicSpriteUrl, params.fallbackUrl]);

  return {
    headUrl,
    isReady: Boolean(headUrl),
  };
}
