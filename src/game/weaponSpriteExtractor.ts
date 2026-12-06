import atlas1Url from '../assets/images/ns_weapons_atlas_1_1796357876815.jpg';
import atlas2Url from '../assets/images/ns_weapons_atlas_2_1796357880722.jpg';
import atlas3Url from '../assets/images/ns_weapons_atlas_3_1796357882675.jpg';
import atlas4Url from '../assets/images/ns_weapons_atlas_4_1796357884975.jpg';
import atlas5Url from '../assets/images/ns_weapons_atlas_5_1796357884690.jpg';
import type { WeaponVisualStyle } from './types';

/**
 * ============================================================================
 * CLASSIC NINJA SAGA WEAPON ATLAS EXTRACTOR (ALL 19 UNIQUE CATALOG WEAPONS)
 * ============================================================================
 * Slices the 5 generated 2x2 Flash cel-shaded weapon atlas sheets into:
 *  1) Crisp transparent diagonal Icon PNG (`iconDataUrl`) for slot frames
 *  2) Upright grip-aligned Hand PNG (`handImg` + `gripRatioY` + `handLengthPx`)
 *     for direct compositing into the Shinobi's hand across all 8 animations.
 */

export interface WeaponAtlasEntry {
  atlasUrl: string;
  col: 0 | 1;
  row: 0 | 1;
  /** Degrees clockwise to rotate the extracted weapon so its tip points UP and grip points DOWN */
  handRotateDeg: number;
  /** Normalized Y (0 = top tip, 1 = bottom pommel) where the Shinobi's hand grips the weapon */
  gripRatioY: number;
  /** Target visual length (px) of the weapon inside the 280x280 Shinobi spritesheet cell */
  handLengthPx: number;
  /** Optional horizontal flip for icon normalization (tip toward top-left or top-right) */
  iconRotateDeg?: number;
}

export const CLASSIC_WEAPON_ATLAS_MAP: Record<string, WeaponAtlasEntry> = {
  // ── Sheet 1: Starter & Early Chunin ──
  w_kunai_dasar: {
    atlasUrl: atlas1Url,
    col: 0,
    row: 0,
    handRotateDeg: 135,
    gripRatioY: 0.77,
    handLengthPx: 58,
    iconRotateDeg: 180,
  },
  w_kunai_kayu: {
    atlasUrl: atlas1Url,
    col: 1,
    row: 0,
    handRotateDeg: 135,
    gripRatioY: 0.77,
    handLengthPx: 58,
    iconRotateDeg: 180,
  },
  w_katana_daun: {
    atlasUrl: atlas1Url,
    col: 0,
    row: 1,
    handRotateDeg: 135,
    gripRatioY: 0.84,
    handLengthPx: 100,
    iconRotateDeg: 180,
  },
  w_belati_bayangan: {
    atlasUrl: atlas1Url,
    col: 1,
    row: 1,
    handRotateDeg: 135,
    gripRatioY: 0.80,
    handLengthPx: 74,
    iconRotateDeg: 180,
  },

  // ── Sheet 2: Elemental & Early Jounin ──
  w_pedang_bara_emas: {
    atlasUrl: atlas2Url,
    col: 0,
    row: 0,
    handRotateDeg: 0,
    gripRatioY: 0.82,
    handLengthPx: 104,
  },
  w_kipas_topan: {
    atlasUrl: atlas2Url,
    col: 1,
    row: 0,
    handRotateDeg: 45,
    gripRatioY: 0.87,
    handLengthPx: 92,
  },
  w_sabit_merah: {
    atlasUrl: atlas2Url,
    col: 0,
    row: 1,
    handRotateDeg: 45,
    gripRatioY: 0.76,
    handLengthPx: 106,
  },
  w_pedang_baja_jounin: {
    atlasUrl: atlas2Url,
    col: 1,
    row: 1,
    handRotateDeg: -45,
    gripRatioY: 0.84,
    handLengthPx: 108,
  },

  // ── Sheet 3: Elite Jounin & Kage ──
  w_pedang_kilat_surga: {
    atlasUrl: atlas3Url,
    col: 0,
    row: 0,
    handRotateDeg: -45,
    gripRatioY: 0.82,
    handLengthPx: 106,
  },
  w_tombak_baja_kage: {
    atlasUrl: atlas3Url,
    col: 1,
    row: 0,
    handRotateDeg: -45,
    gripRatioY: 0.68,
    handLengthPx: 122,
  },
  w_belati_bisa_viper: {
    atlasUrl: atlas3Url,
    col: 0,
    row: 1,
    handRotateDeg: -45,
    gripRatioY: 0.81,
    handLengthPx: 80,
  },
  w_kipas_dewa_angin: {
    atlasUrl: atlas3Url,
    col: 1,
    row: 1,
    handRotateDeg: -45,
    gripRatioY: 0.86,
    handLengthPx: 96,
  },

  // ── Sheet 4: Pinnacle & Monster Hunt Bosses ──
  w_tombak_kage_abadi: {
    atlasUrl: atlas4Url,
    col: 0,
    row: 0,
    handRotateDeg: -45,
    gripRatioY: 0.68,
    handLengthPx: 126,
  },
  w_small_belati_izuchi: {
    atlasUrl: atlas4Url,
    col: 1,
    row: 0,
    handRotateDeg: -45,
    gripRatioY: 0.79,
    handLengthPx: 82,
  },
  w_boss_pedang_ginkotsu: {
    atlasUrl: atlas4Url,
    col: 0,
    row: 1,
    handRotateDeg: -45,
    gripRatioY: 0.84,
    handLengthPx: 112,
  },
  w_boss_bara_kitsune: {
    atlasUrl: atlas4Url,
    col: 1,
    row: 1,
    handRotateDeg: -45,
    gripRatioY: 0.84,
    handLengthPx: 108,
  },

  // ── Sheet 5: Legendary Bosses, Arena & Classic Fuma Shuriken ──
  w_boss_pedang_orochi: {
    atlasUrl: atlas5Url,
    col: 0,
    row: 0,
    handRotateDeg: -45,
    gripRatioY: 0.83,
    handLengthPx: 114,
  },
  w_boss_tombak_shogun: {
    atlasUrl: atlas5Url,
    col: 1,
    row: 0,
    handRotateDeg: -45,
    gripRatioY: 0.68,
    handLengthPx: 126,
  },
  w_arena_katana_juara: {
    atlasUrl: atlas5Url,
    col: 0,
    row: 1,
    handRotateDeg: -45,
    gripRatioY: 0.83,
    handLengthPx: 110,
  },
  w_fuma_shuriken: {
    atlasUrl: atlas5Url,
    col: 1,
    row: 1,
    handRotateDeg: 0,
    gripRatioY: 0.5,
    handLengthPx: 72,
  },
};

const REMASTERED_VECTOR_WEAPON_STYLES = new Set<WeaponVisualStyle>([
  'pedang_besar',
  'tongkat_bo',
  'shuriken_fuma',
  'cakar_besi',
  'kusarigama',
  'naginata',
  'katana_ganda',
  'palu_petir',
]);

export function isRemasteredVectorWeaponStyle(
  weaponStyle?: WeaponVisualStyle
): boolean {
  return weaponStyle !== undefined && REMASTERED_VECTOR_WEAPON_STYLES.has(weaponStyle);
}

const STYLE_DEFAULT_WEAPON_ID: Record<WeaponVisualStyle, string> = {
  kunai: 'w_kunai_dasar',
  belati_ganda: 'w_belati_bayangan',
  katana: 'w_katana_daun',
  kipas_raksasa: 'w_kipas_topan',
  sabit_gelap: 'w_sabit_merah',
  pedang_petir: 'w_pedang_kilat_surga',
  pedang_api: 'w_pedang_bara_emas',
  tombak_naga: 'w_tombak_kage_abadi',
  pedang_besar: 'w_pedang_bara_emas',
  tongkat_bo: 'w_tombak_kage_abadi',
  shuriken_fuma: 'w_fuma_shuriken',
  cakar_besi: 'w_belati_bayangan',
  kusarigama: 'w_sabit_merah',
  naginata: 'w_tombak_kage_abadi',
  katana_ganda: 'w_katana_daun',
  palu_petir: 'w_pedang_kilat_surga',
};

export function resolveClassicWeaponKey(
  weaponId?: string,
  weaponStyle?: WeaponVisualStyle
): string {
  if (weaponId && CLASSIC_WEAPON_ATLAS_MAP[weaponId]) {
    return weaponId;
  }
  return STYLE_DEFAULT_WEAPON_ID[weaponStyle ?? 'kunai'] ?? 'w_kunai_dasar';
}

export interface ExtractedClassicWeapon {
  key: string;
  iconDataUrl: string;
  handDataUrl: string;
  handImg: HTMLImageElement;
  handWidth: number;
  handHeight: number;
  gripRatioY: number;
  handLengthPx: number;
}

const loadedSheetCache = new Map<string, Promise<HTMLImageElement>>();
const extractedWeaponCache = new Map<string, Promise<ExtractedClassicWeapon>>();
const extractedWeaponSyncMap = new Map<string, ExtractedClassicWeapon>();

function loadSheetImage(url: string): Promise<HTMLImageElement> {
  const existing = loadedSheetCache.get(url);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = url;
  });
  loadedSheetCache.set(url, p);
  return p;
}

function decodeImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = dataUrl;
  });
}

/**
 * Flood-fills pure/near-white background pixels starting from all 4 quadrant borders,
 * with gentle feathering on semi-white anti-aliased rim pixels so outlines stay razor-sharp.
 */
function cutoutWhiteBackground(
  canvas: HTMLCanvasElement
): { minX: number; minY: number; maxX: number; maxY: number } {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const w = canvas.width;
  const h = canvas.height;
  if (!ctx) return { minX: 0, minY: 0, maxX: w - 1, maxY: h - 1 };

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isNearWhiteBg = (idx: number): boolean => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    return minC >= 224 && maxC - minC <= 26;
  };

  const enqueue = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    if (!isNearWhiteBg(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) enqueue(x - 1, y);
    if (x + 1 < w) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y + 1 < h) enqueue(x, y + 1);
  }

  // Soften 1px bright anti-aliased fringe adjacent to cleared background
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      const o = idx * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const lum = (r + g + b) / 3;
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum > 205 && chroma < 24) {
        if (
          visited[idx - 1] ||
          visited[idx + 1] ||
          visited[idx - w] ||
          visited[idx + w]
        ) {
          data[o + 3] = Math.round(Math.max(0, (242 - lum) / 38) * 255);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Compute tight alpha bounding box
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 18) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { minX: 0, minY: 0, maxX: w - 1, maxY: h - 1 };
  }
  return { minX, minY, maxX, maxY };
}

function trimTransparentCanvas(canvas: HTMLCanvasElement, pad = 2): HTMLCanvasElement {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;
  const w = canvas.width;
  const h = canvas.height;
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return canvas;
  const tw = Math.max(1, maxX - minX + 1 + pad * 2);
  const th = Math.max(1, maxY - minY + 1 + pad * 2);
  const out = document.createElement('canvas');
  out.width = tw;
  out.height = th;
  const octx = out.getContext('2d');
  if (octx) {
    octx.drawImage(
      canvas,
      minX,
      minY,
      maxX - minX + 1,
      maxY - minY + 1,
      pad,
      pad,
      maxX - minX + 1,
      maxY - minY + 1
    );
  }
  return out;
}

export function getCachedClassicWeaponSync(
  weaponId?: string,
  weaponStyle?: WeaponVisualStyle
): ExtractedClassicWeapon | null {
  const key = resolveClassicWeaponKey(weaponId, weaponStyle);
  return extractedWeaponSyncMap.get(key) ?? null;
}

export function extractClassicWeaponSprite(
  weaponId?: string,
  weaponStyle?: WeaponVisualStyle
): Promise<ExtractedClassicWeapon> {
  const key = resolveClassicWeaponKey(weaponId, weaponStyle);
  const existing = extractedWeaponCache.get(key);
  if (existing) return existing;

  const entry = CLASSIC_WEAPON_ATLAS_MAP[key] ?? CLASSIC_WEAPON_ATLAS_MAP.w_kunai_dasar;

  const p = (async () => {
    const sheet = await loadSheetImage(entry.atlasUrl);
    const quadW = Math.floor(sheet.naturalWidth / 2);
    const quadH = Math.floor(sheet.naturalHeight / 2);
    // Small inset to avoid bleeding across quadrant seam
    const inset = 6;
    const sx = entry.col * quadW + inset;
    const sy = entry.row * quadH + inset;
    const sw = quadW - inset * 2;
    const sh = quadH - inset * 2;

    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = sw;
    rawCanvas.height = sh;
    const rawCtx = rawCanvas.getContext('2d');
    if (rawCtx) {
      rawCtx.drawImage(sheet, sx, sy, sw, sh, 0, 0, sw, sh);
    }

    const bbox = cutoutWhiteBackground(rawCanvas);
    const bw = Math.max(1, bbox.maxX - bbox.minX + 1);
    const bh = Math.max(1, bbox.maxY - bbox.minY + 1);

    // 1. Build crisp square transparent Icon PNG (140x140)
    const iconSize = 140;
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = iconSize;
    iconCanvas.height = iconSize;
    const iconCtx = iconCanvas.getContext('2d');
    if (iconCtx) {
      iconCtx.imageSmoothingEnabled = true;
      iconCtx.imageSmoothingQuality = 'high';
      const pad = 10;
      const scale = Math.min((iconSize - pad * 2) / bw, (iconSize - pad * 2) / bh);
      const dw = bw * scale;
      const dh = bh * scale;
      iconCtx.save();
      iconCtx.translate(iconSize * 0.5, iconSize * 0.5);
      if (entry.iconRotateDeg) {
        iconCtx.rotate((entry.iconRotateDeg * Math.PI) / 180);
      }
      iconCtx.drawImage(
        rawCanvas,
        bbox.minX,
        bbox.minY,
        bw,
        bh,
        -dw * 0.5,
        -dh * 0.5,
        dw,
        dh
      );
      iconCtx.restore();
    }
    const iconDataUrl = iconCanvas.toDataURL('image/png');

    // 2. Build crisp upright In-Hand PNG (rotated so tip points straight UP, grip straight DOWN)
    const diag = Math.ceil(Math.hypot(bw, bh)) + 16;
    const rotCanvas = document.createElement('canvas');
    rotCanvas.width = diag;
    rotCanvas.height = diag;
    const rotCtx = rotCanvas.getContext('2d');
    if (rotCtx) {
      rotCtx.imageSmoothingEnabled = true;
      rotCtx.imageSmoothingQuality = 'high';
      rotCtx.translate(diag * 0.5, diag * 0.5);
      rotCtx.rotate((entry.handRotateDeg * Math.PI) / 180);
      rotCtx.drawImage(
        rawCanvas,
        bbox.minX,
        bbox.minY,
        bw,
        bh,
        -bw * 0.5,
        -bh * 0.5,
        bw,
        bh
      );
    }
    const trimmedHand = trimTransparentCanvas(rotCanvas, 2);
    const handDataUrl = trimmedHand.toDataURL('image/png');
    const handImg = await decodeImage(handDataUrl);

    const result: ExtractedClassicWeapon = {
      key,
      iconDataUrl,
      handDataUrl,
      handImg,
      handWidth: trimmedHand.width,
      handHeight: trimmedHand.height,
      gripRatioY: entry.gripRatioY,
      handLengthPx: entry.handLengthPx,
    };
    extractedWeaponSyncMap.set(key, result);
    return result;
  })();

  extractedWeaponCache.set(key, p);
  return p;
}

/**
 * Pre-warms all 19 catalog weapons in background so shop/blacksmith/battle icons appear instantly.
 */
export function prewarmClassicWeaponSprites(weaponIds?: string[]): void {
  const keys = weaponIds ?? Object.keys(CLASSIC_WEAPON_ATLAS_MAP);
  for (const k of keys) {
    void extractClassicWeaponSprite(k);
  }
}
