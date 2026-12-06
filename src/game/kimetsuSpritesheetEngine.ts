import playerMaleSheetUrl from '../assets/images/kimetsu_player_male_sheet_1796423003097.jpg';
import playerFemaleSheetUrl from '../assets/images/kimetsu_player_female_sheet_1796423005476.jpg';
import enemyRoninSheetUrl from '../assets/images/kimetsu_enemy_ronin_sheet_1796423009291.jpg';
import enemyAssassinSheetUrl from '../assets/images/kimetsu_enemy_assassin_sheet_1796423009506.jpg';
import enemySamuraiSheetUrl from '../assets/images/kimetsu_enemy_samurai_sheet_1796423011856.jpg';
import enemyKunoichiSheetUrl from '../assets/images/kimetsu_enemy_kunoichi_sheet_1796423012526.jpg';
import type {
  AppearanceConfig,
  BackVisualStyle,
  ElementType,
  WeaponVisualStyle,
} from './types';

/**
 * ============================================================================
 * KIMETSU NO YAIBA (UFOTABLE ANIME) FULL SPRITESHEET ENGINE & EQUIPMENT FORGE
 * ============================================================================
 * - 6 curated 4x6 full-body ufotable Kimetsu anime spritesheets:
 *   Row 0: Idle | Row 1: Run | Row 2: Attack | Row 3: Cast | Row 4: Hit | Row 5: Win
 * - Adaptive white-gutter slicer + border-seeded BFS background removal
 *   (preserves white eyes, leg wraps, and white butterfly haori inside sumi ink).
 * - Foot-baseline normalization across all 24 frames (0px vertical/horizontal jitter).
 * - Automatic Equipment Forge: whenever the player equips new gear, forges a
 *   custom 24-frame Kimetsu spritesheet with ink-safe haori recoloring, traditional
 *   patterns, elemental breathing rim-light, Nichirin slash VFX, and back items,
 *   then caches the complete atlas in IndexedDB keyed by loadoutSignature.
 */

export type KimetsuArchetypeId =
  | 'player_male'
  | 'player_female'
  | 'enemy_ronin'
  | 'enemy_assassin'
  | 'enemy_samurai'
  | 'enemy_kunoichi';

export type KimetsuCoreRowAction = 'idle' | 'run' | 'attack' | 'cast' | 'hit' | 'win';

export type KimetsuSheetAction = KimetsuCoreRowAction | 'dodge' | 'dead';

export const KIMETSU_GRID_COLS = 4;
export const KIMETSU_GRID_ROWS = 6;
export const KIMETSU_CELL_W = 256;
export const KIMETSU_CELL_H = 256;

export const KIMETSU_ROW_ORDER: readonly KimetsuCoreRowAction[] = [
  'idle',
  'run',
  'attack',
  'cast',
  'hit',
  'win',
] as const;

export const KIMETSU_ARCHETYPE_URLS: Record<KimetsuArchetypeId, string> = {
  player_male: playerMaleSheetUrl,
  player_female: playerFemaleSheetUrl,
  enemy_ronin: enemyRoninSheetUrl,
  enemy_assassin: enemyAssassinSheetUrl,
  enemy_samurai: enemySamuraiSheetUrl,
  enemy_kunoichi: enemyKunoichiSheetUrl,
};

export const KIMETSU_ARCHETYPE_LABELS: Record<KimetsuArchetypeId, string> = {
  player_male: 'Pemburu Pria (Haori Ichimatsu)',
  player_female: 'Kunoichi Wanita (Haori Kupu-Kupu)',
  enemy_ronin: 'Ronin Bara (Haori Api)',
  enemy_assassin: 'Assassin Bayangan (Jubah Anbu)',
  enemy_samurai: 'Samurai Merah (Zirah Elit)',
  enemy_kunoichi: 'Kunoichi Bulan (Kimono Kabut)',
};

export interface KimetsuForgeSpec {
  appearance: AppearanceConfig;
  outfitPrimary?: string;
  outfitAccent?: string;
  outfitAuraColor?: string;
  weaponId?: string;
  weaponStyle?: WeaponVisualStyle;
  weaponPrimaryColor?: string;
  weaponAccentColor?: string;
  weaponAuraColor?: string;
  backStyle?: BackVisualStyle;
  backPrimaryColor?: string;
  backAccentColor?: string;
  backAuraColor?: string;
  element?: ElementType;
  bloodlineColor?: string;
  reincarnationCount?: number;
  archetypeOverride?: KimetsuArchetypeId;
  variantSeed?: number;
  labelHint?: string;
}

export interface ForgedKimetsuAtlas {
  signature: string;
  archetype: KimetsuArchetypeId;
  fullSheetDataUrl: string; // 1024 x 1536 (4 cols x 6 rows of 256x256)
  actionStrips: Record<KimetsuSheetAction, string>;
  label: string;
  equipmentSummary: string;
  variantSeed: number;
  createdAt: number;
  fromCache: boolean;
}

export interface CachedKimetsuSheetSummary {
  signature: string;
  archetype: KimetsuArchetypeId;
  previewDataUrl: string;
  fullSheetDataUrl: string;
  label: string;
  equipmentSummary: string;
  variantSeed: number;
  createdAt: number;
}

export interface KimetsuForgeStatusEvent {
  status: 'idle' | 'forging' | 'ready' | 'cache_hit';
  signature: string;
  label: string;
  archetype: KimetsuArchetypeId;
  timestamp: number;
}

const ELEMENT_COLORS: Record<ElementType, { primary: string; glow: string; secondary: string }> = {
  api: { primary: '#EF4444', glow: '#FB923C', secondary: '#FEF08A' },
  air: { primary: '#0EA5E9', glow: '#38BDF8', secondary: '#E0F2FE' },
  petir: { primary: '#EAB308', glow: '#FACC15', secondary: '#FEF9C3' },
  angin: { primary: '#10B981', glow: '#34D399', secondary: '#D1FAE5' },
  tanah: { primary: '#D97706', glow: '#F59E0B', secondary: '#FDE68A' },
};

const IDB_NAME = 'ninja_pemburu_kimetsu_atlas_v2';
const IDB_STORE = 'forged_sheets';
const MAX_IDB_SHEETS = 24;
const MAX_MEM_ATLASES = 18;
const FORGE_SCHEMA_VERSION = 'km_v2';

// Runtime caches
const baseSheetPromiseCache = new Map<KimetsuArchetypeId, Promise<HTMLCanvasElement>>();
const forgedMemoryCache = new Map<string, ForgedKimetsuAtlas>();
const inFlightForgeMap = new Map<string, Promise<ForgedKimetsuAtlas>>();
const variantSeedByBaseSig = new Map<string, number>();
const forgeListeners = new Set<(ev: KimetsuForgeStatusEvent) => void>();

let lastForgeEvent: KimetsuForgeStatusEvent = {
  status: 'idle',
  signature: '',
  label: '',
  archetype: 'player_male',
  timestamp: 0,
};

export function subscribeKimetsuForgeStatus(
  listener: (ev: KimetsuForgeStatusEvent) => void
): () => void {
  forgeListeners.add(listener);
  return () => {
    forgeListeners.delete(listener);
  };
}

export function getLastKimetsuForgeStatus(): KimetsuForgeStatusEvent {
  return lastForgeEvent;
}

function emitForgeStatus(ev: Omit<KimetsuForgeStatusEvent, 'timestamp'>): void {
  lastForgeEvent = { ...ev, timestamp: Date.now() };
  forgeListeners.forEach((fn) => {
    try {
      fn(lastForgeEvent);
    } catch {
      // Ignore subscriber errors
    }
  });
}

// ============================================================================
// COLOR UTILITIES (INK-SAFE HSL CONVERSION)
// ============================================================================

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number; // 0..360
  s: number; // 0..1
  l: number; // 0..1
}

function hexToRgb(hex: string | undefined, fallback: RGB): RGB {
  if (!hex || typeof hex !== 'string') return fallback;
  const cleaned = hex.trim().replace(/^#/, '');
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return { r, g, b };
  }
  if (cleaned.length >= 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return { r, g, b };
  }
  return fallback;
}

function rgbToHsl(r: number, g: number, b: number): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const hn = ((h % 360) + 360) % 360 / 360;
  if (s <= 0.0001) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return {
    r: Math.round(hue2rgb(hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(hn) * 255),
    b: Math.round(hue2rgb(hn - 1 / 3) * 255),
  };
}

function isWarmSkinPixel(hsl: HSL, r: number, g: number, b: number): boolean {
  // Anime skin tones: warm peach/tan/amber with R > G > B and medium-high lightness
  if (r < 120 || r < g || g < b) return false;
  if (hsl.l < 0.48 || hsl.l > 0.94) return false;
  return hsl.h >= 6 && hsl.h <= 42 && hsl.s >= 0.14 && hsl.s <= 0.68;
}

// ============================================================================
// ARCHETYPE SELECTION & SIGNATURE BUILDER
// ============================================================================

export function resolveKimetsuArchetype(spec: KimetsuForgeSpec): KimetsuArchetypeId {
  if (spec.archetypeOverride) return spec.archetypeOverride;

  const isFemale = spec.appearance?.gender === 'wanita';
  const headgear = spec.appearance?.headgear;
  const armorStyle = spec.appearance?.armorStyle;
  const costumeId = spec.appearance?.ninjaSagaCostumeId ?? '';

  // Allow equipment headgear/armor archetypes to unlock fitting Kimetsu silhouettes
  if (
    headgear === 'helm_samurai' ||
    armorStyle === 'zirah_samurai' ||
    armorStyle === 'zirah_tenno' ||
    costumeId.includes('samurai')
  ) {
    return isFemale ? 'enemy_kunoichi' : 'enemy_samurai';
  }
  if (
    headgear === 'topeng_anbu' ||
    headgear === 'tudung_bayangan' ||
    armorStyle === 'jubah_anbu' ||
    costumeId.includes('anbu')
  ) {
    return isFemale ? 'enemy_kunoichi' : 'enemy_assassin';
  }
  if (headgear === 'topi_ronin' || armorStyle === 'jubah_kage') {
    return isFemale ? 'player_female' : 'enemy_ronin';
  }

  return isFemale ? 'player_female' : 'player_male';
}

export function buildKimetsuBaseSignature(spec: KimetsuForgeSpec): string {
  const archetype = resolveKimetsuArchetype(spec);
  return [
    FORGE_SCHEMA_VERSION,
    archetype,
    spec.appearance?.gender ?? 'pria',
    spec.appearance?.hairColor ?? '',
    spec.appearance?.eyeColor ?? '',
    spec.appearance?.headgear ?? 'tidak_ada',
    spec.appearance?.armorStyle ?? 'tunik_genin',
    spec.appearance?.ninjaSagaCostumeId ?? '',
    spec.outfitPrimary ?? spec.appearance?.outfitPrimaryColor ?? '',
    spec.outfitAccent ?? spec.appearance?.outfitAccentColor ?? '',
    spec.outfitAuraColor ?? '',
    spec.weaponId ?? '',
    spec.weaponStyle ?? 'katana',
    spec.weaponPrimaryColor ?? '',
    spec.weaponAccentColor ?? '',
    spec.weaponAuraColor ?? '',
    spec.backStyle ?? 'tidak_ada',
    spec.backPrimaryColor ?? '',
    spec.backAccentColor ?? '',
    spec.backAuraColor ?? '',
    spec.element ?? 'api',
    spec.bloodlineColor ?? '',
    spec.reincarnationCount ?? 0,
  ].join('|');
}

export function buildKimetsuFullSignature(spec: KimetsuForgeSpec): string {
  const baseSig = buildKimetsuBaseSignature(spec);
  const seed = spec.variantSeed ?? variantSeedByBaseSig.get(baseSig) ?? 0;
  return `${baseSig}|v${seed}`;
}

export function bumpKimetsuVariantSeed(spec: KimetsuForgeSpec): number {
  const baseSig = buildKimetsuBaseSignature(spec);
  const next = (variantSeedByBaseSig.get(baseSig) ?? 0) + 1;
  variantSeedByBaseSig.set(baseSig, next);
  return next;
}

function buildEquipmentSummary(spec: KimetsuForgeSpec, archetype: KimetsuArchetypeId): string {
  const parts: string[] = [];
  if (spec.weaponStyle) parts.push(`Senjata: ${spec.weaponStyle.replace(/_/g, ' ')}`);
  if (spec.outfitPrimary) parts.push(`Haori: ${spec.outfitPrimary.toUpperCase()}`);
  if (spec.backStyle && spec.backStyle !== 'tidak_ada') {
    parts.push(`Punggung: ${spec.backStyle.replace(/_/g, ' ')}`);
  }
  if (spec.element) parts.push(`Elemen: ${spec.element.toUpperCase()}`);
  if (parts.length === 0) return KIMETSU_ARCHETYPE_LABELS[archetype];
  return parts.join(' · ');
}

// ============================================================================
// IMAGE LOADING & ADAPTIVE 4x6 SLICING + BORDER-SEEDED BFS CHROMA REMOVAL
// ============================================================================

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function isNearWhiteBg(r: number, g: number, b: number): boolean {
  const max = r > g ? (r > b ? r : b) : g > b ? g : b;
  const min = r < g ? (r < b ? r : b) : g < b ? g : b;
  return min >= 224 && max - min <= 26;
}

function isStrictWhiteSeed(r: number, g: number, b: number): boolean {
  const max = r > g ? (r > b ? r : b) : g > b ? g : b;
  const min = r < g ? (r < b ? r : b) : g < b ? g : b;
  return min >= 240 && max - min <= 14;
}

/**
 * Removes solid white studio background strictly via border-seeded flood-fill,
 * preserving crisp white eye sclera, leg wraps, and butterfly haori enclosed by sumi ink.
 */
function removeBackgroundBorderBFS(imageData: ImageData): Uint8Array {
  const { width, height, data } = imageData;
  const total = width * height;
  const visited = new Uint8Array(total);
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (x: number, y: number) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isStrictWhiteSeed(data[p], data[p + 1], data[p + 2])) {
      visited[idx] = 1;
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed along all 4 image edges
  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  // Also seed along natural 4x6 grid gutter centers if pure white (catches enclosed outer loops)
  for (let r = 1; r < KIMETSU_GRID_ROWS; r++) {
    const gy = Math.round((r * height) / KIMETSU_GRID_ROWS);
    for (let x = 0; x < width; x += 3) trySeed(x, gy);
  }
  for (let c = 1; c < KIMETSU_GRID_COLS; c++) {
    const gx = Math.round((c * width) / KIMETSU_GRID_COLS);
    for (let y = 0; y < height; y += 3) trySeed(gx, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % width;
    const cy = (cur - cx) / width;

    const push = (nx: number, ny: number) => {
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) return;
      const nIdx = ny * width + nx;
      if (visited[nIdx]) return;
      const np = nIdx * 4;
      if (isNearWhiteBg(data[np], data[np + 1], data[np + 2])) {
        visited[nIdx] = 1;
        bgMask[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    };

    push(cx + 1, cy);
    push(cx - 1, cy);
    push(cx, cy + 1);
    push(cx, cy - 1);
  }

  // Apply transparency and 1px soft JPEG halo defringe on border pixels adjacent to background
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (bgMask[i]) {
      data[p + 3] = 0;
    }
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (bgMask[idx]) continue;
      if (
        bgMask[idx - 1] ||
        bgMask[idx + 1] ||
        bgMask[idx - width] ||
        bgMask[idx + width]
      ) {
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (luma > 205 && sat < 30) {
          // Soften bright JPEG white fringe without erasing dark sumi-ink outlines
          data[p + 3] = Math.round(Math.max(0, (245 - luma) * 3.5));
        } else if (luma > 160 && sat < 26) {
          // Darken light grey fringe slightly toward ink
          data[p] = Math.round(r * 0.72);
          data[p + 1] = Math.round(g * 0.72);
          data[p + 2] = Math.round(b * 0.72);
        }
      }
    }
  }

  return bgMask;
}

/**
 * Finds clean row/column split cuts near expected uniform divisions by picking
 * the column/row with minimal opaque pixel occupancy within a local window.
 */
function findCleanCuts(
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
  count: number,
  axis: 'y' | 'x',
  bandStart = 0,
  bandEnd = 0
): number[] {
  const cuts: number[] = [0];
  const length = axis === 'y' ? height : width;
  const searchRadius = Math.max(8, Math.floor((length / count) * 0.18));

  for (let i = 1; i < count; i++) {
    const ideal = Math.round((i * length) / count);
    let bestPos = ideal;
    let bestWeight = Number.POSITIVE_INFINITY;

    const minPos = Math.max(cuts[i - 1] + 24, ideal - searchRadius);
    const maxPos = Math.min(length - 24, ideal + searchRadius);

    for (let pos = minPos; pos <= maxPos; pos++) {
      let occ = 0;
      if (axis === 'y') {
        for (let x = 0; x < width; x += 2) {
          if (alpha[(pos * width + x) * 4 + 3] > 28) occ++;
        }
      } else {
        for (let y = bandStart; y < bandEnd; y += 2) {
          if (alpha[(y * width + pos) * 4 + 3] > 28) occ++;
        }
      }
      // Tie-break gently toward ideal grid line
      const score = occ * 10 + Math.abs(pos - ideal) * 0.08;
      if (score < bestWeight) {
        bestWeight = score;
        bestPos = pos;
      }
    }
    cuts.push(bestPos);
  }
  cuts.push(length);
  return cuts;
}

interface CellBounds {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  centerX: number;
  opaqueW: number;
  opaqueH: number;
}

function measureCellBounds(
  data: Uint8ClampedArray,
  imgW: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): CellBounds {
  let minX = x1;
  let maxX = x0;
  let minY = y1;
  let maxY = y0;
  let sumX = 0;
  let count = 0;

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const a = data[(y * imgW + x) * 4 + 3];
      if (a > 36) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        sumX += x;
        count++;
      }
    }
  }

  if (count < 20) {
    return {
      sx: x0,
      sy: y0,
      sw: Math.max(1, x1 - x0),
      sh: Math.max(1, y1 - y0),
      minX: x0,
      maxX: x1 - 1,
      minY: y0,
      maxY: y1 - 1,
      centerX: (x0 + x1) / 2,
      opaqueW: Math.max(1, x1 - x0),
      opaqueH: Math.max(1, y1 - y0),
    };
  }

  return {
    sx: x0,
    sy: y0,
    sw: x1 - x0,
    sh: y1 - y0,
    minX,
    maxX,
    minY,
    maxY,
    centerX: sumX / count,
    opaqueW: Math.max(1, maxX - minX + 1),
    opaqueH: Math.max(1, maxY - minY + 1),
  };
}

/**
 * Loads, slices, removes background, and foot-baseline normalizes one of the 6
 * curated Kimetsu starter spritesheets into a crisp 1024 x 1536 RGBA atlas canvas.
 */
async function getNormalizedBaseCanvas(archetype: KimetsuArchetypeId): Promise<HTMLCanvasElement> {
  const existing = baseSheetPromiseCache.get(archetype);
  if (existing) return existing;

  const promise = (async () => {
    const img = await loadHtmlImage(KIMETSU_ARCHETYPE_URLS[archetype]);
    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = img.naturalWidth || img.width;
    rawCanvas.height = img.naturalHeight || img.height;
    const rawCtx = rawCanvas.getContext('2d', { willReadFrequently: true });
    if (!rawCtx) return rawCanvas;

    rawCtx.drawImage(img, 0, 0);
    const imgData = rawCtx.getImageData(0, 0, rawCanvas.width, rawCanvas.height);
    removeBackgroundBorderBFS(imgData);
    rawCtx.putImageData(imgData, 0, 0);

    // Adaptive row & column slicing
    const rowCuts = findCleanCuts(
      imgData.data,
      rawCanvas.width,
      rawCanvas.height,
      KIMETSU_GRID_ROWS,
      'y'
    );

    const cellGrid: CellBounds[][] = [];
    for (let r = 0; r < KIMETSU_GRID_ROWS; r++) {
      const y0 = rowCuts[r];
      const y1 = rowCuts[r + 1];
      const colCuts = findCleanCuts(
        imgData.data,
        rawCanvas.width,
        rawCanvas.height,
        KIMETSU_GRID_COLS,
        'x',
        y0,
        y1
      );
      const rowCells: CellBounds[] = [];
      for (let c = 0; c < KIMETSU_GRID_COLS; c++) {
        rowCells.push(
          measureCellBounds(imgData.data, rawCanvas.width, colCuts[c], y0, colCuts[c + 1], y1)
        );
      }
      cellGrid.push(rowCells);
    }

    // Derive consistent character scale from idle row median height so character size never jumps
    const idleHeights = cellGrid[0].map((b) => b.opaqueH).sort((a, b) => a - b);
    const refIdleH = idleHeights[Math.floor(idleHeights.length / 2)] || rawCanvas.height / 6;
    const targetIdleH = KIMETSU_CELL_H * 0.84; // 215px tall inside 256px cell
    const uniformScale = targetIdleH / Math.max(40, refIdleH);

    // Output normalized 1024 x 1536 transparent atlas
    const outCanvas = document.createElement('canvas');
    outCanvas.width = KIMETSU_CELL_W * KIMETSU_GRID_COLS;
    outCanvas.height = KIMETSU_CELL_H * KIMETSU_GRID_ROWS;
    const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
    if (!outCtx) return outCanvas;
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';

    const groundY = KIMETSU_CELL_H - 12; // Consistent foot baseline at y=244

    for (let r = 0; r < KIMETSU_GRID_ROWS; r++) {
      for (let c = 0; c < KIMETSU_GRID_COLS; c++) {
        const b = cellGrid[r][c];
        // Prevent any unusually wide/tall attack slash from clipping outside 256x256 cell
        const fitScale = Math.min(
          uniformScale,
          (KIMETSU_CELL_W - 14) / Math.max(1, b.opaqueW),
          (KIMETSU_CELL_H - 16) / Math.max(1, b.opaqueH)
        );
        const dw = b.opaqueW * fitScale;
        const dh = b.opaqueH * fitScale;

        // Horizontal alignment blends geometric center and pixel center-of-mass for zero wobble
        const localMassOffset = (b.centerX - b.minX) * fitScale;
        const idealDx = c * KIMETSU_CELL_W + KIMETSU_CELL_W * 0.5 - localMassOffset;
        const minCellDx = c * KIMETSU_CELL_W + 6;
        const maxCellDx = (c + 1) * KIMETSU_CELL_W - 6 - dw;
        const dx = Math.max(minCellDx, Math.min(maxCellDx, idealDx));
        const dy = r * KIMETSU_CELL_H + groundY - dh;

        outCtx.drawImage(
          rawCanvas,
          b.minX,
          b.minY,
          b.opaqueW,
          b.opaqueH,
          dx,
          dy,
          dw,
          dh
        );
      }
    }

    return outCanvas;
  })();

  baseSheetPromiseCache.set(archetype, promise);
  return promise;
}

// ============================================================================
// DYNAMIC EQUIPMENT FORGING PASSES (HAORI DYE, PATTERNS, BACK GEAR, SLASH VFX)
// ============================================================================

/**
 * Pass A: Selective ink-safe haori & clothing recoloring + optional traditional pattern.
 * Protects dark sumi-ink outlines, warm skin tones, and white sclera/leg-wraps.
 */
function applyInkSafeHaoriForge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  spec: KimetsuForgeSpec,
  archetype: KimetsuArchetypeId
): void {
  const primaryHex = spec.outfitPrimary || spec.appearance?.outfitPrimaryColor;
  const accentHex = spec.outfitAccent || spec.appearance?.outfitAccentColor;
  const variantSeed = spec.variantSeed ?? 0;

  if (!primaryHex && !accentHex && variantSeed === 0) return;

  const targetPrimary = rgbToHsl(
    ...Object.values(hexToRgb(primaryHex, { r: 16, g: 185, b: 129 })) as [number, number, number]
  );
  const targetAccent = rgbToHsl(
    ...Object.values(hexToRgb(accentHex, { r: 239, g: 68, b: 68 })) as [number, number, number]
  );

  // Rotate subtle hue offset on manual "Regenerate Varian" clicks
  const seedHueShift = (variantSeed * 37) % 360;
  const primaryHue = (targetPrimary.h + seedHueShift) % 360;
  const accentHue = (targetAccent.h + seedHueShift * 0.5) % 360;

  const imgData = ctx.getImageData(0, 0, width, height);
  const d = imgData.data;

  // Choose subtle traditional Japanese haori micro-pattern based on element + seed
  const patternMode =
    (variantSeed +
      (spec.element === 'api'
        ? 1
        : spec.element === 'air'
        ? 2
        : spec.element === 'petir'
        ? 3
        : spec.element === 'angin'
        ? 4
        : 0)) %
    5;

  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a < 24) continue;

    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;

    // 1. Protect crisp sumi-ink black outlines and deep charcoal uniform folds
    if (luma < 44) continue;

    const hsl = rgbToHsl(r, g, b);

    // 2. Protect warm anime skin tones
    if (isWarmSkinPixel(hsl, r, g, b)) continue;

    // 3. Identify chromatic haori/costume fabric pixels per base archetype
    let isPrimaryCloth = false;
    let isAccentCloth = false;

    if (archetype === 'player_male') {
      // Emerald green checkered haori (hue ~115..185)
      if (hsl.h >= 100 && hsl.h <= 195 && hsl.s >= 0.18) {
        isPrimaryCloth = true;
      } else if ((hsl.h <= 18 || hsl.h >= 335) && hsl.s >= 0.22 && hsl.l < 0.48) {
        // Dark burgundy hair tips / subtle accents
        isAccentCloth = true;
      }
    } else if (archetype === 'player_female') {
      // Butterfly crimson/teal/pink hem & dark navy slayer uniform
      if (hsl.s >= 0.16 && (hsl.h >= 320 || hsl.h <= 25 || (hsl.h >= 120 && hsl.h <= 200))) {
        isPrimaryCloth = true;
      } else if (hsl.h >= 210 && hsl.h <= 275 && hsl.s >= 0.16 && hsl.l > 0.16 && hsl.l < 0.42) {
        isAccentCloth = true;
      }
    } else if (archetype === 'enemy_ronin') {
      if ((hsl.h <= 24 || hsl.h >= 338) && hsl.s >= 0.24) {
        isPrimaryCloth = true;
      } else if (hsl.h >= 30 && hsl.h <= 65 && hsl.s >= 0.35 && hsl.l > 0.42) {
        isAccentCloth = true;
      }
    } else if (archetype === 'enemy_assassin') {
      if (hsl.h >= 185 && hsl.h <= 245 && hsl.s >= 0.12 && hsl.l > 0.22 && hsl.l < 0.65) {
        isPrimaryCloth = true;
      }
    } else if (archetype === 'enemy_samurai') {
      if ((hsl.h <= 22 || hsl.h >= 340) && hsl.s >= 0.25) {
        isPrimaryCloth = true;
      } else if (hsl.h >= 34 && hsl.h <= 62 && hsl.s >= 0.28) {
        isAccentCloth = true;
      }
    } else if (archetype === 'enemy_kunoichi') {
      if (hsl.h >= 270 && hsl.h <= 345 && hsl.s >= 0.14) {
        isPrimaryCloth = true;
      } else if ((hsl.h <= 18 || hsl.h >= 345) && hsl.s >= 0.28) {
        isAccentCloth = true;
      }
    }

    if (!isPrimaryCloth && !isAccentCloth) continue;

    const pxIdx = i >> 2;
    const px = pxIdx % width;
    const py = (pxIdx - px) / width;

    const target = isPrimaryCloth ? targetPrimary : targetAccent;
    const hue = isPrimaryCloth ? primaryHue : accentHue;
    const blendedSat = Math.min(0.88, Math.max(0.22, target.s * 0.78 + hsl.s * 0.22));
    let nextL = hsl.l * 0.76 + target.l * 0.24;

    // Subtle traditional Japanese haori pattern strictly inside recolored haori pixels
    if (isPrimaryCloth) {
      if (patternMode === 1) {
        // Ichimatsu micro-checker weave
        const check = ((px >> 3) + (py >> 3)) & 1;
        nextL *= check ? 1.07 : 0.9;
      } else if (patternMode === 2) {
        // Seigaiha wave shimmer
        const wave = Math.sin(px * 0.28 + Math.sin(py * 0.22) * 1.8);
        nextL *= wave > 0.35 ? 1.08 : 0.96;
      } else if (patternMode === 3) {
        // Diagonal lightning chevron trim
        const chev = ((px + py) % 14) < 3;
        if (chev) nextL = Math.min(0.86, nextL * 1.14);
      } else if (patternMode === 4) {
        // Asanoha diamond sheen
        const dia = Math.abs((px % 12) - 6) + Math.abs((py % 12) - 6);
        if (dia === 5 || dia === 6) nextL *= 1.09;
      }
    }

    const mapped = hslToRgb(hue, blendedSat, Math.max(0.12, Math.min(0.86, nextL)));
    d[i] = mapped.r;
    d[i + 1] = mapped.g;
    d[i + 2] = mapped.b;
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Pass B: Crisp ufotable elemental rim light along the outer 2px character contour
 * (subtler on idle/run, vivid on attack/cast/win & high reincarnation/enhancement).
 */
function applyElementalRimLight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  spec: KimetsuForgeSpec
): void {
  const el = ELEMENT_COLORS[spec.element ?? 'api'];
  const rimRgb = hexToRgb(spec.outfitAuraColor || spec.weaponAuraColor || el.glow, {
    r: 251,
    g: 146,
    b: 60,
  });

  const imgData = ctx.getImageData(0, 0, width, height);
  const d = imgData.data;
  const boost = (spec.reincarnationCount ?? 0) > 0 ? 0.55 : 0.36;

  for (let y = 2; y < height - 2; y++) {
    const rowIdx = Math.floor(y / KIMETSU_CELL_H);
    // Stronger rim lighting on Attack (row 2), Cast (row 3), and Win (row 5)
    const rowStrength =
      rowIdx === 3 ? boost * 1.45 : rowIdx === 2 || rowIdx === 5 ? boost * 1.15 : boost * 0.72;

    for (let x = 2; x < width - 2; x++) {
      const idx = (y * width + x) * 4;
      const a = d[idx + 3];
      if (a < 180) continue;

      // Top-right key rim light (character faces right)
      const rightEmpty =
        d[(y * width + (x + 2)) * 4 + 3] < 40 || d[((y - 2) * width + x) * 4 + 3] < 40;
      if (!rightEmpty) continue;

      d[idx] = Math.round(d[idx] * (1 - rowStrength) + rimRgb.r * rowStrength);
      d[idx + 1] = Math.round(d[idx + 1] * (1 - rowStrength) + rimRgb.g * rowStrength);
      d[idx + 2] = Math.round(d[idx + 2] * (1 - rowStrength) + rimRgb.b * rowStrength);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Pass C: Renders anime sumi-ink Back Accessories behind the character silhouette
 * across all 24 frames (scrolls, twin scabbards, gourd/box, elemental wings, chakra halo).
 */
function drawBackAccessoryLayer(
  ctx: CanvasRenderingContext2D,
  spec: KimetsuForgeSpec
): void {
  const style = spec.backStyle;
  if (!style || style === 'tidak_ada') return;

  const primary = spec.backPrimaryColor || spec.outfitAccent || '#B91C1C';
  const accent = spec.backAccentColor || '#FACC15';
  const aura = spec.backAuraColor || ELEMENT_COLORS[spec.element ?? 'api'].glow;

  for (let r = 0; r < KIMETSU_GRID_ROWS; r++) {
    for (let c = 0; c < KIMETSU_GRID_COLS; c++) {
      const cx = c * KIMETSU_CELL_W + KIMETSU_CELL_W * 0.44;
      const cy = r * KIMETSU_CELL_H + KIMETSU_CELL_H * 0.48;
      const bob = Math.sin((c / KIMETSU_GRID_COLS) * Math.PI * 2) * (r === 1 ? 5 : 2.5);
      const tilt = r === 1 ? 0.24 : r === 4 ? -0.22 : r === 2 ? 0.12 : 0;

      ctx.save();
      ctx.translate(cx, cy + bob);
      ctx.rotate(tilt);
      ctx.strokeStyle = '#110C14';
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (style === 'gulungan' || style === 'panji_shogun') {
        ctx.rotate(-0.55);
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.roundRect(-48, -14, 96, 28, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(-54, -17, 12, 34, 4);
        ctx.roundRect(42, -17, 12, 34, 4);
        ctx.fill();
        ctx.stroke();
      } else if (style === 'pedang_punggung' || style === 'kipas_perang') {
        for (const ang of [-0.62, 0.58]) {
          ctx.save();
          ctx.rotate(ang);
          ctx.fillStyle = '#1E1B24';
          ctx.beginPath();
          ctx.roundRect(-7, -64, 14, 118, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = accent;
          ctx.fillRect(-11, -42, 22, 6);
          ctx.strokeRect(-11, -42, 22, 6);
          ctx.fillStyle = primary;
          ctx.fillRect(-5, -62, 10, 20);
          ctx.restore();
        }
      } else if (style === 'labu_pasir' || style === 'perisai_genbu') {
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.ellipse(-18, 12, 24, 34, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-22, -24, 15, 18, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.fillRect(-30, -44, 16, 8);
        ctx.strokeRect(-30, -44, 16, 8);
      } else if (style === 'sayap_api' || style === 'sayap_gagak' || style === 'ekor_kitsune') {
        ctx.shadowColor = aura;
        ctx.shadowBlur = 12;
        ctx.fillStyle = primary;
        for (const dir of [-1, 1]) {
          ctx.save();
          ctx.scale(dir, 1);
          ctx.beginPath();
          ctx.moveTo(4, -6);
          ctx.bezierCurveTo(36, -54, 78, -50, 86, -12);
          ctx.bezierCurveTo(64, -4, 52, 8, 66, 22);
          ctx.bezierCurveTo(40, 26, 20, 14, 4, 10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = accent;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.moveTo(12, -4);
          ctx.bezierCurveTo(34, -34, 62, -32, 68, -10);
          ctx.bezierCurveTo(48, 2, 26, 8, 12, 6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (style === 'cincin_petir' || style === 'rantai_jiwa') {
        ctx.strokeStyle = aura;
        ctx.lineWidth = 4.5;
        ctx.shadowColor = aura;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, -10, 56, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + c * 0.25;
          const ox = Math.cos(ang) * 56;
          const oy = -10 + Math.sin(ang) * 56;
          ctx.fillStyle = accent;
          ctx.strokeStyle = '#110C14';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(ox, oy, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else {
        // Jubah / mantel panjang
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.moveTo(-22, -32);
        ctx.quadraticCurveTo(-58, 16, -64 + bob, 66);
        ctx.lineTo(-10, 62);
        ctx.quadraticCurveTo(4, 18, 6, -28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-60 + bob, 58);
        ctx.lineTo(-14, 54);
        ctx.stroke();
      }

      ctx.restore();
    }
  }
}

/**
 * Pass D: Foreground ufotable Breathing-Art Weapon Slash Arcs (Row 2: Attack),
 * Elemental Chakra Ribbons (Row 3: Cast), and Victory Glints (Row 5: Win).
 */
function drawKimetsuActionVfxLayer(
  ctx: CanvasRenderingContext2D,
  spec: KimetsuForgeSpec
): void {
  const el = ELEMENT_COLORS[spec.element ?? 'api'];
  const slashColor = spec.weaponAuraColor || spec.weaponPrimaryColor || el.primary;
  const glowColor = spec.weaponAccentColor || el.glow;
  const secondary = el.secondary;
  const weaponStyle = spec.weaponStyle ?? 'katana';
  const slashWidth =
    weaponStyle === 'pedang_api' || weaponStyle === 'kipas_raksasa' || weaponStyle === 'tombak_naga'
      ? 14
      : 10;

  // Row 2: Attack — ufotable Breathing-Style crescent slash arcs on frames 1..3
  for (let c = 1; c < KIMETSU_GRID_COLS; c++) {
    const ox = c * KIMETSU_CELL_W;
    const oy = 2 * KIMETSU_CELL_H;
    const progress = c / (KIMETSU_GRID_COLS - 1);

    ctx.save();
    ctx.translate(ox + KIMETSU_CELL_W * 0.54, oy + KIMETSU_CELL_H * 0.52);

    // Outer sumi-ink edged breathing crescent
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = slashColor;
    ctx.lineWidth = slashWidth * (1.15 - progress * 0.25);
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.86;
    ctx.beginPath();
    ctx.arc(10, -4, 72 + c * 6, -Math.PI * 0.62 + progress * 0.45, Math.PI * 0.28 + progress * 0.35);
    ctx.stroke();

    // Inner white-hot anime core streak
    ctx.shadowBlur = 0;
    ctx.strokeStyle = secondary;
    ctx.lineWidth = Math.max(3, slashWidth * 0.38);
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(12, -4, 70 + c * 6, -Math.PI * 0.56 + progress * 0.48, Math.PI * 0.2 + progress * 0.32);
    ctx.stroke();

    // Bold sumi-ink dynamic speed wisps
    ctx.strokeStyle = '#110C14';
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(10, -4, 80 + c * 6, -Math.PI * 0.5 + progress * 0.45, Math.PI * 0.14 + progress * 0.35);
    ctx.stroke();
    ctx.restore();
  }

  // Row 3: Cast — Swirling elemental breathing aura around character
  for (let c = 0; c < KIMETSU_GRID_COLS; c++) {
    const ox = c * KIMETSU_CELL_W;
    const oy = 3 * KIMETSU_CELL_H;
    const phase = (c / KIMETSU_GRID_COLS) * Math.PI * 2;

    ctx.save();
    ctx.translate(ox + KIMETSU_CELL_W * 0.5, oy + KIMETSU_CELL_H * 0.66);
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = slashColor;
    ctx.lineWidth = 4.5;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(0, 14, 76, 20, 0, phase, phase + Math.PI * 1.35);
    ctx.stroke();

    ctx.strokeStyle = secondary;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(0, -18, 66, 16, -0.18, phase + 1.2, phase + Math.PI * 1.1 + 1.2);
    ctx.stroke();

    // Floating elemental embers/sparks
    for (let k = 0; k < 4; k++) {
      const ang = phase + k * 1.57;
      const sx = Math.cos(ang) * (54 + k * 6);
      const sy = -24 - ((c * 14 + k * 18) % 68);
      ctx.fillStyle = k % 2 === 0 ? glowColor : secondary;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Row 5: Win — Crisp anime victory star glints
  for (let c = 0; c < KIMETSU_GRID_COLS; c++) {
    const ox = c * KIMETSU_CELL_W;
    const oy = 5 * KIMETSU_CELL_H;
    const pulse = 0.7 + Math.sin((c / KIMETSU_GRID_COLS) * Math.PI) * 0.45;
    const stars = [
      [ox + KIMETSU_CELL_W * 0.76, oy + KIMETSU_CELL_H * 0.22, 11 * pulse],
      [ox + KIMETSU_CELL_W * 0.24, oy + KIMETSU_CELL_H * 0.34, 8 * pulse],
    ];
    for (const [sx, sy, sr] of stars) {
      ctx.save();
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = '#110C14';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.lineTo(sx + sr * 0.26, sy - sr * 0.26);
      ctx.lineTo(sx + sr, sy);
      ctx.lineTo(sx + sr * 0.26, sy + sr * 0.26);
      ctx.lineTo(sx, sy + sr);
      ctx.lineTo(sx - sr * 0.26, sy + sr * 0.26);
      ctx.lineTo(sx - sr, sy);
      ctx.lineTo(sx - sr * 0.26, sy - sr * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

/**
 * Slices a 1024x1536 forged Kimetsu full atlas into 8 fast horizontal strips
 * (6 core rows + synthesized Dodge afterimage strip + Dead KO strip).
 */
function sliceFullAtlasToActionStrips(
  fullCanvas: HTMLCanvasElement,
  element: ElementType = 'api'
): Record<KimetsuSheetAction, string> {
  const strips = {} as Record<KimetsuSheetAction, string>;
  const stripW = KIMETSU_CELL_W * KIMETSU_GRID_COLS;
  const stripH = KIMETSU_CELL_H;

  // 6 Core Rows directly extracted
  for (let r = 0; r < KIMETSU_ROW_ORDER.length; r++) {
    const action = KIMETSU_ROW_ORDER[r];
    const c = document.createElement('canvas');
    c.width = stripW;
    c.height = stripH;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(
        fullCanvas,
        0,
        r * KIMETSU_CELL_H,
        stripW,
        stripH,
        0,
        0,
        stripW,
        stripH
      );
    }
    strips[action] = c.toDataURL('image/png');
  }

  // Dodge strip: Row 1 (Run) frames with crisp translucent anime shadow afterimage
  {
    const c = document.createElement('canvas');
    c.width = stripW;
    c.height = stripH;
    const ctx = c.getContext('2d');
    if (ctx) {
      const elGlow = ELEMENT_COLORS[element].glow;
      for (let f = 0; f < KIMETSU_GRID_COLS; f++) {
        const dx = f * KIMETSU_CELL_W;
        // Ghost trail behind
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.filter = `drop-shadow(0 0 6px ${elGlow}) saturate(1.4)`;
        ctx.drawImage(
          fullCanvas,
          f * KIMETSU_CELL_W,
          1 * KIMETSU_CELL_H,
          KIMETSU_CELL_W,
          KIMETSU_CELL_H,
          dx - 22,
          -4,
          KIMETSU_CELL_W,
          KIMETSU_CELL_H
        );
        ctx.restore();
        // Crisp foreground sprint pose
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.drawImage(
          fullCanvas,
          f * KIMETSU_CELL_W,
          1 * KIMETSU_CELL_H,
          KIMETSU_CELL_W,
          KIMETSU_CELL_H,
          dx + 6,
          0,
          KIMETSU_CELL_W,
          KIMETSU_CELL_H
        );
        ctx.restore();
      }
    }
    strips.dodge = c.toDataURL('image/png');
  }

  // Dead strip: Row 4 (Hit) frames rotating smoothly into fallen KO pose on ground
  {
    const c = document.createElement('canvas');
    c.width = stripW;
    c.height = stripH;
    const ctx = c.getContext('2d');
    if (ctx) {
      const angles = [-0.12, -0.45, -1.05, -1.42];
      const alphas = [1, 0.95, 0.88, 0.8];
      for (let f = 0; f < KIMETSU_GRID_COLS; f++) {
        const dx = f * KIMETSU_CELL_W;
        ctx.save();
        ctx.globalAlpha = alphas[f];
        ctx.translate(dx + KIMETSU_CELL_W * 0.5, KIMETSU_CELL_H - 18);
        ctx.rotate(angles[f]);
        ctx.drawImage(
          fullCanvas,
          f * KIMETSU_CELL_W,
          4 * KIMETSU_CELL_H,
          KIMETSU_CELL_W,
          KIMETSU_CELL_H,
          -KIMETSU_CELL_W * 0.5,
          -(KIMETSU_CELL_H - 18),
          KIMETSU_CELL_W,
          KIMETSU_CELL_H
        );
        ctx.restore();
      }
    }
    strips.dead = c.toDataURL('image/png');
  }

  return strips;
}

// ============================================================================
// PERSISTENT INDEXEDDB SPRITESHEET CACHE (LRU UP TO 24 LOADOUTS)
// ============================================================================

interface StoredIdbSheetRecord {
  signature: string;
  archetype: KimetsuArchetypeId;
  fullSheetDataUrl: string;
  previewDataUrl: string;
  label: string;
  equipmentSummary: string;
  variantSeed: number;
  createdAt: number;
  lastUsedAt: number;
}

function openKimetsuDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          const store = db.createObjectStore(IDB_STORE, { keyPath: 'signature' });
          store.createIndex('lastUsedAt', 'lastUsedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readSheetFromIdb(signature: string): Promise<StoredIdbSheetRecord | null> {
  const db = await openKimetsuDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const getReq = store.get(signature);
      getReq.onsuccess = () => {
        const rec = getReq.result as StoredIdbSheetRecord | undefined;
        if (rec) {
          rec.lastUsedAt = Date.now();
          store.put(rec);
          resolve(rec);
        } else {
          resolve(null);
        }
      };
      getReq.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeSheetToIdb(record: StoredIdbSheetRecord): Promise<void> {
  const db = await openKimetsuDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(record);

      // LRU prune if exceeding MAX_IDB_SHEETS
      const getAllReq = store.getAll();
      getAllReq.onsuccess = () => {
        const all = (getAllReq.result as StoredIdbSheetRecord[]) ?? [];
        if (all.length > MAX_IDB_SHEETS) {
          all.sort((a, b) => a.lastUsedAt - b.lastUsedAt);
          const toDelete = all.slice(0, all.length - MAX_IDB_SHEETS);
          for (const item of toDelete) {
            store.delete(item.signature);
          }
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function listCachedKimetsuSheets(): Promise<CachedKimetsuSheetSummary[]> {
  const db = await openKimetsuDb();
  if (!db) {
    return Array.from(forgedMemoryCache.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((a) => ({
        signature: a.signature,
        archetype: a.archetype,
        previewDataUrl: a.actionStrips.idle,
        fullSheetDataUrl: a.fullSheetDataUrl,
        label: a.label,
        equipmentSummary: a.equipmentSummary,
        variantSeed: a.variantSeed,
        createdAt: a.createdAt,
      }));
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = ((req.result as StoredIdbSheetRecord[]) ?? []).sort(
          (a, b) => b.lastUsedAt - a.lastUsedAt
        );
        resolve(
          rows.map((r) => ({
            signature: r.signature,
            archetype: r.archetype,
            previewDataUrl: r.previewDataUrl,
            fullSheetDataUrl: r.fullSheetDataUrl,
            label: r.label,
            equipmentSummary: r.equipmentSummary,
            variantSeed: r.variantSeed,
            createdAt: r.createdAt,
          }))
        );
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function clearCachedKimetsuSheets(): Promise<void> {
  forgedMemoryCache.clear();
  const db = await openKimetsuDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function storeInMemoryCache(atlas: ForgedKimetsuAtlas): void {
  if (forgedMemoryCache.size >= MAX_MEM_ATLASES) {
    const oldestKey = forgedMemoryCache.keys().next().value;
    if (oldestKey) forgedMemoryCache.delete(oldestKey);
  }
  forgedMemoryCache.set(atlas.signature, atlas);
}

export function getCachedKimetsuAtlasSync(spec: KimetsuForgeSpec): ForgedKimetsuAtlas | null {
  const sig = buildKimetsuFullSignature(spec);
  return forgedMemoryCache.get(sig) ?? null;
}

// ============================================================================
// MAIN AUTO-FORGE ENTRYPOINT
// ============================================================================

/**
 * Automatically returns a cached full 6-action Kimetsu no Yaiba spritesheet atlas
 * for the given equipment loadout, or forges & persists a brand-new atlas on demand.
 */
export async function getOrForgeKimetsuAtlas(
  spec: KimetsuForgeSpec,
  options?: { forceRegenerate?: boolean; emitToast?: boolean }
): Promise<ForgedKimetsuAtlas> {
  const archetype = resolveKimetsuArchetype(spec);
  const seed = options?.forceRegenerate
    ? bumpKimetsuVariantSeed(spec)
    : spec.variantSeed ?? variantSeedByBaseSig.get(buildKimetsuBaseSignature(spec)) ?? 0;

  const resolvedSpec: KimetsuForgeSpec = { ...spec, variantSeed: seed };
  const sig = buildKimetsuFullSignature(resolvedSpec);
  const label = spec.labelHint || KIMETSU_ARCHETYPE_LABELS[archetype];

  // 1. Instant Memory Hit
  if (!options?.forceRegenerate) {
    const mem = forgedMemoryCache.get(sig);
    if (mem) return mem;
  }

  // 2. Deduplicate concurrent forge requests for the same loadout
  const inflight = inFlightForgeMap.get(sig);
  if (inflight) return inflight;

  const task = (async (): Promise<ForgedKimetsuAtlas> => {
    // 3. Check persistent IndexedDB cache first
    if (!options?.forceRegenerate) {
      const idbRec = await readSheetFromIdb(sig);
      if (idbRec) {
        try {
          const cachedImg = await loadHtmlImage(idbRec.fullSheetDataUrl);
          const canvas = document.createElement('canvas');
          canvas.width = KIMETSU_CELL_W * KIMETSU_GRID_COLS;
          canvas.height = KIMETSU_CELL_H * KIMETSU_GRID_ROWS;
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.drawImage(cachedImg, 0, 0);
          const atlas: ForgedKimetsuAtlas = {
            signature: sig,
            archetype: idbRec.archetype,
            fullSheetDataUrl: idbRec.fullSheetDataUrl,
            actionStrips: sliceFullAtlasToActionStrips(canvas, resolvedSpec.element ?? 'api'),
            label: idbRec.label,
            equipmentSummary: idbRec.equipmentSummary,
            variantSeed: idbRec.variantSeed,
            createdAt: idbRec.createdAt,
            fromCache: true,
          };
          storeInMemoryCache(atlas);
          if (options?.emitToast) {
            emitForgeStatus({ status: 'cache_hit', signature: sig, label, archetype });
          }
          return atlas;
        } catch {
          // Corrupt cache entry -> fall through and re-forge cleanly
        }
      }
    }

    // 4. Forge a brand-new full 24-frame Kimetsu spritesheet for this equipment loadout!
    if (options?.emitToast !== false && !spec.archetypeOverride?.startsWith('enemy_')) {
      emitForgeStatus({ status: 'forging', signature: sig, label, archetype });
    }

    const baseCanvas = await getNormalizedBaseCanvas(archetype);
    const forgeCanvas = document.createElement('canvas');
    forgeCanvas.width = baseCanvas.width;
    forgeCanvas.height = baseCanvas.height;
    const ctx = forgeCanvas.getContext('2d', { willReadFrequently: true });

    if (ctx) {
      // Layer 1: Back equipment behind character
      drawBackAccessoryLayer(ctx, resolvedSpec);

      // Layer 2: Character full 6x4 sheet with ink-safe haori & costume dye
      const charLayer = document.createElement('canvas');
      charLayer.width = baseCanvas.width;
      charLayer.height = baseCanvas.height;
      const charCtx = charLayer.getContext('2d', { willReadFrequently: true });
      if (charCtx) {
        charCtx.drawImage(baseCanvas, 0, 0);
        applyInkSafeHaoriForge(charCtx, charLayer.width, charLayer.height, resolvedSpec, archetype);
        applyElementalRimLight(charCtx, charLayer.width, charLayer.height, resolvedSpec);
        ctx.drawImage(charLayer, 0, 0);
      }

      // Layer 3: Foreground Breathing-Style slash arcs, cast chakra ribbons, & win glints
      drawKimetsuActionVfxLayer(ctx, resolvedSpec);
    }

    const fullSheetDataUrl = forgeCanvas.toDataURL('image/png');
    const actionStrips = sliceFullAtlasToActionStrips(forgeCanvas, resolvedSpec.element ?? 'api');
    const equipmentSummary = buildEquipmentSummary(resolvedSpec, archetype);
    const now = Date.now();

    const atlas: ForgedKimetsuAtlas = {
      signature: sig,
      archetype,
      fullSheetDataUrl,
      actionStrips,
      label,
      equipmentSummary,
      variantSeed: seed,
      createdAt: now,
      fromCache: false,
    };

    storeInMemoryCache(atlas);

    // Persist player custom equipment loadouts into IndexedDB for instant future loading
    if (!spec.archetypeOverride?.startsWith('enemy_')) {
      void writeSheetToIdb({
        signature: sig,
        archetype,
        fullSheetDataUrl,
        previewDataUrl: actionStrips.idle,
        label,
        equipmentSummary,
        variantSeed: seed,
        createdAt: now,
        lastUsedAt: now,
      });
      if (options?.emitToast !== false) {
        emitForgeStatus({ status: 'ready', signature: sig, label, archetype });
      }
    }

    return atlas;
  })();

  inFlightForgeMap.set(sig, task);
  try {
    return await task;
  } finally {
    inFlightForgeMap.delete(sig);
  }
}

/**
 * Pre-warms starter player & enemy Kimetsu base sheets in the background
 * so Village Hub, Character Create, and Battle Arena load instantaneously.
 */
export function prewarmKimetsuBaseSheets(): void {
  if (typeof window === 'undefined') return;
  const order: KimetsuArchetypeId[] = [
    'player_male',
    'player_female',
    'enemy_ronin',
    'enemy_assassin',
    'enemy_samurai',
    'enemy_kunoichi',
  ];
  for (const id of order) {
    void getNormalizedBaseCanvas(id);
  }
}
