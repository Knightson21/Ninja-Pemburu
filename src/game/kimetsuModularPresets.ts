import bodyMaleUrl from '../assets/images/kimetsu_mod_body_male_1796424126904.jpg';
import bodyFemaleUrl from '../assets/images/kimetsu_mod_body_female_1796424128958.jpg';
import hairMaleSheetUrl from '../assets/images/kimetsu_mod_hair_male_1796424130431.jpg';
import hairFemaleSheetUrl from '../assets/images/kimetsu_mod_hair_female_1796424132426.jpg';
import haoriSheetUrl from '../assets/images/kimetsu_mod_haori_sheet_1796424134342.jpg';
import weaponsBackSheetUrl from '../assets/images/kimetsu_mod_weapons_back_1796424134517.jpg';
import type {
  AppearanceConfig,
  ArmorStyleType,
  BackVisualStyle,
  ElementType,
  Gender,
  WeaponVisualStyle,
} from './types';

/**
 * ============================================================================
 * 100% OFFLINE MODULAR KIMETSU NO YAIBA PRESET & SEAMLESS COMPOSITOR ENGINE
 * ============================================================================
 * Zero online API calls, zero server dependency — 100% bundled offline assets:
 *  - Classic 3/4 right-facing anime RPG standing base bodies (Male & Female)
 *  - 12 original ufotable Kimetsu hair presets (6 Male + 6 Female) with
 *    automatic face-cutout detection & sub-pixel head alignment
 *  - 6 modular Kimetsu haori / armor coats with ink-safe live color dyeing
 *  - 7 modular anime weapons + 5 modular back accessories
 *  - Seamless 8-action spritesheet composer starting from the 3/4 standing pose
 */

export const MODULAR_CELL_W = 256;
export const MODULAR_CELL_H = 256;
export const MODULAR_FRAME_COUNT = 4;

export type KimetsuHairPresetId =
  | 'km_m0'
  | 'km_m1'
  | 'km_m2'
  | 'km_m3'
  | 'km_m4'
  | 'km_m5'
  | 'km_f0'
  | 'km_f1'
  | 'km_f2'
  | 'km_f3'
  | 'km_f4'
  | 'km_f5';

export type KimetsuHaoriPresetId =
  | 'ichimatsu'
  | 'kupu_kupu'
  | 'api_ronin'
  | 'anbu_bayangan'
  | 'zirah_samurai'
  | 'kimono_kage';

export interface KimetsuHairPresetDef {
  id: KimetsuHairPresetId;
  gender: Gender;
  index: number; // 0..5 inside the 3x2 sheet
  code: string;
  name: string;
  subtitle: string;
  /** Fine manual calibration tweaks (fraction of head width/height) */
  offsetXRatio?: number;
  offsetYRatio?: number;
  scaleBias?: number;
}

export interface KimetsuHaoriPresetDef {
  id: KimetsuHaoriPresetId;
  index: number; // 0..5 inside the 3x2 sheet
  name: string;
  subtitle: string;
  openCenterChest: boolean;
  scaleX: number;
  scaleY: number;
  offsetX: number;
  offsetY: number;
}

export const KIMETSU_MALE_HAIR_PRESETS: readonly KimetsuHairPresetDef[] = [
  {
    id: 'km_m0',
    gender: 'pria',
    index: 0,
    code: 'KP1',
    name: 'Puncak Bara',
    subtitle: 'Runcing berlapis tersapu belakang ala pemburu api',
    offsetXRatio: -0.04,
    offsetYRatio: -0.04,
    scaleBias: 1.04,
  },
  {
    id: 'km_m1',
    gender: 'pria',
    index: 1,
    code: 'KP2',
    name: 'Kuncir Ronin',
    subtitle: 'Ikat tinggi samurai dengan helaian poni tajam',
    offsetXRatio: -0.05,
    offsetYRatio: -0.05,
    scaleBias: 1.05,
  },
  {
    id: 'km_m2',
    gender: 'pria',
    index: 2,
    code: 'KP3',
    name: 'Tirai Kabut',
    subtitle: 'Rambut sedang-panjang tenang membingkai wajah',
    offsetXRatio: -0.03,
    offsetYRatio: -0.02,
    scaleBias: 1.04,
  },
  {
    id: 'km_m3',
    gender: 'pria',
    index: 3,
    code: 'KP4',
    name: 'Kilat Tajam',
    subtitle: 'Potongan bersudut dengan poni bergerigi',
    offsetXRatio: -0.04,
    offsetYRatio: -0.03,
    scaleBias: 1.05,
  },
  {
    id: 'km_m4',
    gender: 'pria',
    index: 4,
    code: 'KP5',
    name: 'Serigala Angin',
    subtitle: 'Wolf-cut liar berujung runcing tertiup angin',
    offsetXRatio: -0.04,
    offsetYRatio: -0.04,
    scaleBias: 1.06,
  },
  {
    id: 'km_m5',
    gender: 'pria',
    index: 5,
    code: 'KP6',
    name: 'Elit Arus',
    subtitle: 'Rambut sapu belakang rapi dengan ikatan rendah',
    offsetXRatio: -0.02,
    offsetYRatio: -0.02,
    scaleBias: 1.02,
  },
] as const;

export const KIMETSU_FEMALE_HAIR_PRESETS: readonly KimetsuHairPresetDef[] = [
  {
    id: 'km_f0',
    gender: 'wanita',
    index: 0,
    code: 'KW1',
    name: 'Sanggul Kupu-Kupu',
    subtitle: 'Poni belah anggun dengan sanggul jepit kupu-kupu',
    offsetXRatio: -0.04,
    offsetYRatio: -0.02,
    scaleBias: 1.05,
  },
  {
    id: 'km_f1',
    gender: 'wanita',
    index: 1,
    code: 'KW2',
    name: 'Hime Bulan',
    subtitle: 'Poni rata klasik dengan kunci pipi dan rambut tergerai',
    offsetXRatio: -0.03,
    offsetYRatio: -0.03,
    scaleBias: 1.05,
  },
  {
    id: 'km_f2',
    gender: 'wanita',
    index: 2,
    code: 'KW3',
    name: 'Kuncir Kuda Lincah',
    subtitle: 'Kuncir tinggi melambai dengan pita kain kunoichi',
    offsetXRatio: -0.04,
    offsetYRatio: -0.04,
    scaleBias: 1.05,
  },
  {
    id: 'km_f3',
    gender: 'wanita',
    index: 3,
    code: 'KW4',
    name: 'Kepang Sakura',
    subtitle: 'Kepang tebal berlayer menjuntai di bahu',
    offsetXRatio: -0.04,
    offsetYRatio: -0.02,
    scaleBias: 1.04,
  },
  {
    id: 'km_f4',
    gender: 'wanita',
    index: 4,
    code: 'KW5',
    name: 'Bob Kabut',
    subtitle: 'Potongan bob berlapis lembut dengan poni tipis',
    offsetXRatio: -0.03,
    offsetYRatio: -0.03,
    scaleBias: 1.05,
  },
  {
    id: 'km_f5',
    gender: 'wanita',
    index: 5,
    code: 'KW6',
    name: 'Kuncir Kembar Angin',
    subtitle: 'Twin-tails lincah berpita khas kunoichi',
    offsetXRatio: -0.03,
    offsetYRatio: -0.03,
    scaleBias: 1.06,
  },
] as const;

export const KIMETSU_HAORI_PRESETS: readonly KimetsuHaoriPresetDef[] = [
  {
    id: 'ichimatsu',
    index: 0,
    name: 'Haori Ichimatsu',
    subtitle: 'Motif kotak-kotak pemburu klasik',
    openCenterChest: true,
    scaleX: 1.06,
    scaleY: 1.04,
    offsetX: -2,
    offsetY: -2,
  },
  {
    id: 'kupu_kupu',
    index: 1,
    name: 'Haori Kupu-Kupu',
    subtitle: 'Sayap kupu-kupu berkibar anggun',
    openCenterChest: true,
    scaleX: 1.1,
    scaleY: 1.04,
    offsetX: -2,
    offsetY: -2,
  },
  {
    id: 'api_ronin',
    index: 2,
    name: 'Haori Lidah Api',
    subtitle: 'Mantel ronin berujung nyala api',
    openCenterChest: true,
    scaleX: 1.08,
    scaleY: 1.05,
    offsetX: -2,
    offsetY: -2,
  },
  {
    id: 'anbu_bayangan',
    index: 3,
    name: 'Jubah Bayangan Anbu',
    subtitle: 'Mantel taktis bertudung lincah',
    openCenterChest: false,
    scaleX: 1.04,
    scaleY: 1.08,
    offsetX: -3,
    offsetY: -10,
  },
  {
    id: 'zirah_samurai',
    index: 4,
    name: 'Zirah Samurai',
    subtitle: 'Pelindung bahu & mantel perang',
    openCenterChest: true,
    scaleX: 1.12,
    scaleY: 1.06,
    offsetX: -2,
    offsetY: -3,
  },
  {
    id: 'kimono_kage',
    index: 5,
    name: 'Kimono Kage',
    subtitle: 'Kimono seremonial berlengan lebar',
    openCenterChest: false,
    scaleX: 1.1,
    scaleY: 1.06,
    offsetX: -2,
    offsetY: -2,
  },
] as const;

export function getKimetsuHairPresetsForGender(gender: Gender): readonly KimetsuHairPresetDef[] {
  return gender === 'wanita' ? KIMETSU_FEMALE_HAIR_PRESETS : KIMETSU_MALE_HAIR_PRESETS;
}

export function resolveKimetsuHairPreset(gender: Gender, hairStyleIndex: number): KimetsuHairPresetDef {
  const list = getKimetsuHairPresetsForGender(gender);
  const safeIdx = Math.abs(Math.floor(hairStyleIndex || 0)) % list.length;
  return list[safeIdx] ?? list[0];
}

export function resolveKimetsuHaoriPreset(
  armorStyle: ArmorStyleType | undefined,
  gender: Gender,
  costumeId?: string
): KimetsuHaoriPresetDef {
  const cid = (costumeId ?? '').toLowerCase();
  if (armorStyle === 'zirah_samurai' || armorStyle === 'zirah_tenno' || cid.includes('samurai') || cid.includes('shogun')) {
    return KIMETSU_HAORI_PRESETS[4];
  }
  if (armorStyle === 'jubah_anbu' || cid.includes('anbu') || cid.includes('bayangan') || cid.includes('shadow')) {
    return KIMETSU_HAORI_PRESETS[3];
  }
  if (armorStyle === 'jubah_kage' || cid.includes('kage') || cid.includes('raja') || cid.includes('kimono')) {
    return KIMETSU_HAORI_PRESETS[5];
  }
  if (cid.includes('api') || cid.includes('flame') || cid.includes('ronin') || armorStyle === 'rompi_jounin') {
    return gender === 'wanita' ? KIMETSU_HAORI_PRESETS[1] : KIMETSU_HAORI_PRESETS[2];
  }
  return gender === 'wanita' ? KIMETSU_HAORI_PRESETS[1] : KIMETSU_HAORI_PRESETS[0];
}

// ============================================================================
// COLOR HELPERS (INK-SAFE HSL TINTING)
// ============================================================================

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

const ELEMENT_PALETTE: Record<ElementType, { main: string; glow: string; bright: string }> = {
  api: { main: '#EF4444', glow: '#FB923C', bright: '#FEF08A' },
  air: { main: '#0EA5E9', glow: '#38BDF8', bright: '#E0F2FE' },
  petir: { main: '#EAB308', glow: '#FACC15', bright: '#FEF9C3' },
  angin: { main: '#10B981', glow: '#34D399', bright: '#D1FAE5' },
  tanah: { main: '#D97706', glow: '#F59E0B', bright: '#FDE68A' },
};

function hexToRgb(hex: string | undefined, fallback: RGB): RGB {
  if (!hex) return fallback;
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return { r, g, b };
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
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
  const hn = (((h % 360) + 360) % 360) / 360;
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

// ============================================================================
// OFFLINE IMAGE DECODING & CHROMA-KEY EXTRACTION
// ============================================================================

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function isBgWhite(r: number, g: number, b: number, strict = false): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return strict ? min >= 238 && max - min <= 14 : min >= 224 && max - min <= 24;
}

function stripOuterWhiteBFS(imageData: ImageData, alsoClearInteriorWhite = false): Uint8Array {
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
    if (isBgWhite(data[p], data[p + 1], data[p + 2], true)) {
      visited[idx] = 1;
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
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
      if (isBgWhite(data[np], data[np + 1], data[np + 2], false)) {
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

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (bgMask[i]) {
      data[p + 3] = 0;
    } else if (alsoClearInteriorWhite && isBgWhite(data[p], data[p + 1], data[p + 2], true)) {
      data[p + 3] = 0;
      bgMask[i] = 1;
    }
  }

  // 1px JPEG halo defringe
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (bgMask[idx]) continue;
      if (bgMask[idx - 1] || bgMask[idx + 1] || bgMask[idx - width] || bgMask[idx + width]) {
        const p = idx * 4;
        const luma = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
        const sat = Math.max(data[p], data[p + 1], data[p + 2]) - Math.min(data[p], data[p + 1], data[p + 2]);
        if (luma > 208 && sat < 28) {
          data[p + 3] = Math.round(Math.max(0, (245 - luma) * 3.4));
        }
      }
    }
  }

  return bgMask;
}

export interface ExtractedSprite {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
}

export interface ExtractedHairPiece extends ExtractedSprite {
  /** Exact detected hollow face bounding box inside the wig sprite (for sub-pixel head lock) */
  faceCenterX: number;
  faceCenterY: number;
  faceWidth: number;
  faceHeight: number;
}

export interface ExtractedBaseBody extends ExtractedSprite {
  /** Normalized anatomical anchors on 256x256 standing canvas */
  headCenterX: number;
  headCenterY: number;
  headWidth: number;
  headHeight: number;
  collarX: number;
  collarY: number;
  torsoWidth: number;
  torsoHeight: number;
  handX: number;
  handY: number;
  backX: number;
  backY: number;
  groundY: number;
}

function cropOpaqueBounds(canvas: HTMLCanvasElement): ExtractedSprite {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { canvas, w: canvas.width, h: canvas.height };
  const { width, height, data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;
  let found = false;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 32) {
        found = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (!found) return { canvas, w: canvas.width, h: canvas.height };
  const pad = 2;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);
  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const octx = out.getContext('2d');
  if (octx) octx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
  return { canvas: out, w: sw, h: sh };
}

/**
 * Extracts a bald 3/4 standing base body onto a clean 256x256 canvas
 * and detects exact anatomical anchors (head oval, collar, torso, hand, back).
 */
async function loadBaseBody(gender: Gender): Promise<ExtractedBaseBody> {
  const img = await loadImage(gender === 'wanita' ? bodyFemaleUrl : bodyMaleUrl);
  const raw = document.createElement('canvas');
  raw.width = img.naturalWidth || img.width;
  raw.height = img.naturalHeight || img.height;
  const rctx = raw.getContext('2d', { willReadFrequently: true });
  if (rctx) {
    rctx.drawImage(img, 0, 0);
    const id = rctx.getImageData(0, 0, raw.width, raw.height);
    stripOuterWhiteBFS(id, false);
    rctx.putImageData(id, 0, 0);
  }
  const cropped = cropOpaqueBounds(raw);

  // Normalize onto 256x256 grounded at y=244 with crisp standing height 218px
  const norm = document.createElement('canvas');
  norm.width = MODULAR_CELL_W;
  norm.height = MODULAR_CELL_H;
  const nctx = norm.getContext('2d', { willReadFrequently: true });
  const targetH = 216;
  const scale = Math.min(targetH / Math.max(1, cropped.h), 192 / Math.max(1, cropped.w));
  const dw = cropped.w * scale;
  const dh = cropped.h * scale;
  const groundY = 244;
  const dx = (MODULAR_CELL_W - dw) * 0.5;
  const dy = groundY - dh;

  if (nctx) {
    nctx.imageSmoothingEnabled = true;
    nctx.imageSmoothingQuality = 'high';
    nctx.drawImage(cropped.canvas, 0, 0, cropped.w, cropped.h, dx, dy, dw, dh);
  }

  // Detect exact bald head bounding box (warm skin pixels inside top 25% of standing body)
  let hMinX = MODULAR_CELL_W;
  let hMaxX = 0;
  let hMinY = MODULAR_CELL_H;
  let hMaxY = 0;
  if (nctx) {
    const id = nctx.getImageData(0, 0, MODULAR_CELL_W, MODULAR_CELL_H);
    const topLimit = Math.floor(dy + dh * 0.25);
    for (let y = Math.floor(dy); y < topLimit; y++) {
      for (let x = 0; x < MODULAR_CELL_W; x++) {
        const p = (y * MODULAR_CELL_W + x) * 4;
        if (id.data[p + 3] < 80) continue;
        const r = id.data[p];
        const g = id.data[p + 1];
        const b = id.data[p + 2];
        if (r > 165 && r > g && g > b && r - b > 18) {
          if (x < hMinX) hMinX = x;
          if (x > hMaxX) hMaxX = x;
          if (y < hMinY) hMinY = y;
          if (y > hMaxY) hMaxY = y;
        }
      }
    }
  }

  const headValid = hMaxX > hMinX + 12 && hMaxY > hMinY + 14;
  const headWidth = headValid ? hMaxX - hMinX + 1 : 38;
  const headHeight = headValid ? hMaxY - hMinY + 1 : 44;
  const headCenterX = headValid ? (hMinX + hMaxX) * 0.5 : MODULAR_CELL_W * 0.51;
  const headCenterY = headValid ? (hMinY + hMaxY) * 0.5 : dy + 24;

  // Derived collar, torso, hand, and back anchor points in 256x256 space
  const isFemale = gender === 'wanita';
  return {
    canvas: norm,
    w: MODULAR_CELL_W,
    h: MODULAR_CELL_H,
    headCenterX,
    headCenterY,
    headWidth,
    headHeight,
    collarX: headCenterX - (isFemale ? 2 : 3),
    collarY: hMaxY > 0 ? hMaxY + 2 : dy + 48,
    torsoWidth: isFemale ? 92 : 96,
    torsoHeight: isFemale ? 94 : 98,
    handX: isFemale ? headCenterX + 26 : headCenterX + 34,
    handY: isFemale ? dy + dh * 0.34 : dy + dh * 0.42,
    backX: headCenterX - 10,
    backY: dy + dh * 0.36,
    groundY,
  };
}

/**
 * Extracts all 6 hair wigs from a 3x2 sheet, measuring each wig's enclosed
 * hollow white face cutout BEFORE clearing it so hair aligns mathematically to the base skull!
 */
async function loadHairSheet(gender: Gender): Promise<ExtractedHairPiece[]> {
  const img = await loadImage(gender === 'wanita' ? hairFemaleSheetUrl : hairMaleSheetUrl);
  const cols = 3;
  const rows = 2;
  const cellW = Math.floor((img.naturalWidth || img.width) / cols);
  const cellH = Math.floor((img.naturalHeight || img.height) / rows);
  const pieces: ExtractedHairPiece[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement('canvas');
      cell.width = cellW;
      cell.height = cellH;
      const ctx = cell.getContext('2d', { willReadFrequently: true });
      if (!ctx) continue;
      ctx.drawImage(img, c * cellW, r * cellH, cellW, cellH, 0, 0, cellW, cellH);

      const id = ctx.getImageData(0, 0, cellW, cellH);
      // Step 1: Identify OUTER white background via border BFS (leaves interior hollow face untouched!)
      const outerBg = stripOuterWhiteBFS(id, false);

      // Step 2: Measure the largest interior enclosed white region = the exact face oval!
      let fMinX = cellW;
      let fMaxX = 0;
      let fMinY = cellH;
      let fMaxY = 0;
      let fCount = 0;

      for (let y = 2; y < cellH - 2; y++) {
        for (let x = 2; x < cellW - 2; x++) {
          const idx = y * cellW + x;
          if (outerBg[idx]) continue;
          const p = idx * 4;
          if (isBgWhite(id.data[p], id.data[p + 1], id.data[p + 2], true)) {
            if (x < fMinX) fMinX = x;
            if (x > fMaxX) fMaxX = x;
            if (y < fMinY) fMinY = y;
            if (y > fMaxY) fMaxY = y;
            fCount++;
            // Clear the face hole so the base character's real anime eyes & face show through!
            id.data[p + 3] = 0;
          }
        }
      }

      // Also clean 1px white fringe around the cleared face cutout
      for (let y = 1; y < cellH - 1; y++) {
        for (let x = 1; x < cellW - 1; x++) {
          const p = (y * cellW + x) * 4;
          if (id.data[p + 3] === 0) continue;
          const luma = 0.299 * id.data[p] + 0.587 * id.data[p + 1] + 0.114 * id.data[p + 2];
          if (luma > 228) id.data[p + 3] = 0;
        }
      }

      ctx.putImageData(id, 0, 0);

      // Crop tight bounds and translate detected face coordinates into cropped local space
      let minX = cellW;
      let maxX = 0;
      let minY = cellH;
      let maxY = 0;
      for (let y = 0; y < cellH; y++) {
        for (let x = 0; x < cellW; x++) {
          if (id.data[(y * cellW + x) * 4 + 3] > 32) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      const sx = Math.max(0, minX - 2);
      const sy = Math.max(0, minY - 2);
      const sw = Math.max(1, Math.min(cellW - sx, maxX - minX + 5));
      const sh = Math.max(1, Math.min(cellH - sy, maxY - minY + 5));
      const out = document.createElement('canvas');
      out.width = sw;
      out.height = sh;
      const octx = out.getContext('2d');
      if (octx) octx.drawImage(cell, sx, sy, sw, sh, 0, 0, sw, sh);

      const hasFace = fCount > 120 && fMaxX > fMinX + 10 && fMaxY > fMinY + 10;
      pieces.push({
        canvas: out,
        w: sw,
        h: sh,
        faceCenterX: hasFace ? (fMinX + fMaxX) * 0.5 - sx : sw * 0.55,
        faceCenterY: hasFace ? (fMinY + fMaxY) * 0.5 - sy : sh * 0.56,
        faceWidth: hasFace ? fMaxX - fMinX : sw * 0.48,
        faceHeight: hasFace ? fMaxY - fMinY : sh * 0.52,
      });
    }
  }

  return pieces;
}

/**
 * Extracts all 6 modular haori/armor coats from the 3x2 haori sheet.
 * For open-front coats (ichimatsu, kupu-kupu, api, samurai), cleanly opens the dark
 * inner lining panel so the character's slayer uniform buttons & white belt remain visible!
 */
async function loadHaoriSheet(): Promise<ExtractedSprite[]> {
  const img = await loadImage(haoriSheetUrl);
  const cols = 3;
  const rows = 2;
  const cellW = Math.floor((img.naturalWidth || img.width) / cols);
  const cellH = Math.floor((img.naturalHeight || img.height) / rows);
  const coats: ExtractedSprite[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const def = KIMETSU_HAORI_PRESETS[idx];
      const cell = document.createElement('canvas');
      cell.width = cellW;
      cell.height = cellH;
      const ctx = cell.getContext('2d', { willReadFrequently: true });
      if (!ctx) continue;
      ctx.drawImage(img, c * cellW, r * cellH, cellW, cellH, 0, 0, cellW, cellH);

      const id = ctx.getImageData(0, 0, cellW, cellH);
      stripOuterWhiteBFS(id, false);

      // For open-front coats, open the flat dark-teal interior chest lining so base uniform shows through
      if (def?.openCenterChest) {
        const d = id.data;
        const centerXMin = Math.floor(cellW * 0.34);
        const centerXMax = Math.floor(cellW * 0.62);
        const centerYMin = Math.floor(cellH * 0.14);
        const centerYMax = Math.floor(cellH * 0.84);
        for (let y = centerYMin; y < centerYMax; y++) {
          for (let x = centerXMin; x < centerXMax; x++) {
            const p = (y * cellW + x) * 4;
            if (d[p + 3] < 40) continue;
            const rr = d[p];
            const gg = d[p + 1];
            const bb = d[p + 2];
            const luma = 0.299 * rr + 0.587 * gg + 0.114 * bb;
            // Flat dark inner lining teal (darker than exterior bright emerald, lighter than black ink)
            if (luma > 34 && luma < 118 && gg > rr + 16 && bb > rr) {
              d[p + 3] = 0;
            }
          }
        }
      }

      ctx.putImageData(id, 0, 0);
      coats.push(cropOpaqueBounds(cell));
    }
  }

  return coats;
}

/**
 * Extracts all 12 weapons & back accessories from the 4x3 grid sheet.
 */
async function loadWeaponsBackSheet(): Promise<ExtractedSprite[]> {
  const img = await loadImage(weaponsBackSheetUrl);
  const cols = 4;
  const rows = 3;
  const cellW = Math.floor((img.naturalWidth || img.width) / cols);
  const cellH = Math.floor((img.naturalHeight || img.height) / rows);
  const items: ExtractedSprite[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = document.createElement('canvas');
      cell.width = cellW;
      cell.height = cellH;
      const ctx = cell.getContext('2d', { willReadFrequently: true });
      if (!ctx) continue;
      ctx.drawImage(img, c * cellW, r * cellH, cellW, cellH, 0, 0, cellW, cellH);
      const id = ctx.getImageData(0, 0, cellW, cellH);
      stripOuterWhiteBFS(id, false);
      ctx.putImageData(id, 0, 0);
      items.push(cropOpaqueBounds(cell));
    }
  }

  return items;
}

export interface ModularAssetBundle {
  bodyMale: ExtractedBaseBody;
  bodyFemale: ExtractedBaseBody;
  hairMale: ExtractedHairPiece[];
  hairFemale: ExtractedHairPiece[];
  haoris: ExtractedSprite[];
  weaponsBack: ExtractedSprite[];
}

let bundlePromise: Promise<ModularAssetBundle> | null = null;
let resolvedBundleSync: ModularAssetBundle | null = null;

export function getModularKimetsuBundleSync(): ModularAssetBundle | null {
  return resolvedBundleSync;
}

export function loadModularKimetsuBundle(): Promise<ModularAssetBundle> {
  if (bundlePromise) return bundlePromise;
  bundlePromise = Promise.all([
    loadBaseBody('pria'),
    loadBaseBody('wanita'),
    loadHairSheet('pria'),
    loadHairSheet('wanita'),
    loadHaoriSheet(),
    loadWeaponsBackSheet(),
  ]).then(([bodyMale, bodyFemale, hairMale, hairFemale, haoris, weaponsBack]) => {
    resolvedBundleSync = {
      bodyMale,
      bodyFemale,
      hairMale,
      hairFemale,
      haoris,
      weaponsBack,
    };
    return resolvedBundleSync;
  });
  return bundlePromise;
}

export function prewarmModularKimetsuAssets(): void {
  if (typeof window === 'undefined') return;
  void loadModularKimetsuBundle();
}

// ============================================================================
// INK-SAFE LAYER RECOLORING (HAIR, HAORI, SKIN & EYES)
// ============================================================================

const tintedCanvasCache = new Map<string, HTMLCanvasElement>();
const MAX_TINT_CACHE = 96;

function putTintCache(key: string, canvas: HTMLCanvasElement): HTMLCanvasElement {
  if (tintedCanvasCache.size >= MAX_TINT_CACHE) {
    const oldest = tintedCanvasCache.keys().next().value;
    if (oldest) tintedCanvasCache.delete(oldest);
  }
  tintedCanvasCache.set(key, canvas);
  return canvas;
}

/**
 * Ink-safe recoloring for the neutral silver-grey Kimetsu hair wigs.
 * Preserves crisp black sumi-ink outlines & cel-shading depth across all 12 hair colors.
 */
export function getTintedHairCanvas(
  keyPrefix: string,
  hair: ExtractedHairPiece,
  hairColorHex: string
): HTMLCanvasElement {
  const key = `hair|${keyPrefix}|${hairColorHex}`;
  const hit = tintedCanvasCache.get(key);
  if (hit) return hit;

  const targetRgb = hexToRgb(hairColorHex, { r: 30, g: 34, b: 56 });
  const targetHsl = rgbToHsl(targetRgb.r, targetRgb.g, targetRgb.b);

  const out = document.createElement('canvas');
  out.width = hair.w;
  out.height = hair.h;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return hair.canvas;

  ctx.drawImage(hair.canvas, 0, 0);
  const id = ctx.getImageData(0, 0, out.width, out.height);
  const d = id.data;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 24) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // Protect deep black sumi-ink hair lines
    if (luma < 0.22) continue;

    // Map silver-grey cel-shading (0.45..0.88) cleanly onto target hair color lightness
    const relTone = Math.max(0, Math.min(1, (luma - 0.34) / 0.52));
    const shadedL = Math.max(
      0.08,
      Math.min(0.92, targetHsl.l * (0.58 + relTone * 0.68) + (relTone > 0.82 ? 0.08 : 0))
    );
    const mapped = hslToRgb(targetHsl.h, targetHsl.s, shadedL);
    d[i] = mapped.r;
    d[i + 1] = mapped.g;
    d[i + 2] = mapped.b;
  }

  ctx.putImageData(id, 0, 0);
  return putTintCache(key, out);
}

/**
 * Ink-safe recoloring for the 6 emerald-teal + gold trim modular haori coats.
 */
export function getTintedHaoriCanvas(
  haoriId: KimetsuHaoriPresetId,
  haori: ExtractedSprite,
  primaryHex: string,
  accentHex: string
): HTMLCanvasElement {
  const key = `haori|${haoriId}|${primaryHex}|${accentHex}`;
  const hit = tintedCanvasCache.get(key);
  if (hit) return hit;

  const pRgb = hexToRgb(primaryHex, { r: 22, g: 163, b: 74 });
  const aRgb = hexToRgb(accentHex, { r: 234, g: 179, b: 8 });
  const pHsl = rgbToHsl(pRgb.r, pRgb.g, pRgb.b);
  const aHsl = rgbToHsl(aRgb.r, aRgb.g, aRgb.b);

  const out = document.createElement('canvas');
  out.width = haori.w;
  out.height = haori.h;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return haori.canvas;

  ctx.drawImage(haori.canvas, 0, 0);
  const id = ctx.getImageData(0, 0, out.width, out.height);
  const d = id.data;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 24) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    if (luma < 36) continue; // Keep black sumi-ink outlines intact

    const hsl = rgbToHsl(r, g, b);
    const isGoldTrim = hsl.h >= 24 && hsl.h <= 72 && hsl.s >= 0.28;
    const isTealCloth = hsl.h >= 95 && hsl.h <= 205 && hsl.s >= 0.16;

    if (!isGoldTrim && !isTealCloth) continue;

    const target = isGoldTrim ? aHsl : pHsl;
    const nextS = Math.min(0.92, Math.max(0.14, target.s * 0.84 + hsl.s * 0.16));
    const nextL = Math.max(0.1, Math.min(0.88, hsl.l * 0.72 + target.l * 0.28));
    const mapped = hslToRgb(target.h, nextS, nextL);
    d[i] = mapped.r;
    d[i + 1] = mapped.g;
    d[i + 2] = mapped.b;
  }

  ctx.putImageData(id, 0, 0);
  return putTintCache(key, out);
}

/**
 * Generates a crisp standalone thumbnail preview dataUrl for any of the 12 original
 * Kimetsu hair presets dyed with the player's chosen hair color (used in Customizer & Studio).
 */
const hairThumbCache = new Map<string, string>();

export async function getKimetsuHairThumbDataUrl(
  gender: Gender,
  hairStyleIndex: number,
  hairColor: string
): Promise<string> {
  const preset = resolveKimetsuHairPreset(gender, hairStyleIndex);
  const key = `${preset.id}|${hairColor}`;
  const hit = hairThumbCache.get(key);
  if (hit) return hit;

  const bundle = await loadModularKimetsuBundle();
  const list = gender === 'wanita' ? bundle.hairFemale : bundle.hairMale;
  const piece = list[preset.index] ?? list[0];
  const tinted = getTintedHairCanvas(preset.id, piece, hairColor);

  const thumb = document.createElement('canvas');
  thumb.width = 96;
  thumb.height = 96;
  const ctx = thumb.getContext('2d');
  if (ctx) {
    const sc = Math.min(82 / Math.max(1, tinted.width), 82 / Math.max(1, tinted.height));
    const dw = tinted.width * sc;
    const dh = tinted.height * sc;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tinted, (96 - dw) * 0.5, (96 - dh) * 0.5, dw, dh);
  }
  const url = thumb.toDataURL('image/png');
  hairThumbCache.set(key, url);
  return url;
}

// ============================================================================
// WEAPON & BACK ACCESSORY SPRITE MAPPING
// ============================================================================

export function resolveWeaponSpriteIndex(weaponStyle?: WeaponVisualStyle): number {
  switch (weaponStyle) {
    case 'kunai':
    case 'belati_ganda':
      return 1;
    case 'pedang_api':
      return 2;
    case 'pedang_petir':
      return 3;
    case 'tombak_naga':
      return 4;
    case 'kipas_raksasa':
      return 5;
    case 'sabit_gelap':
      return 6;
    case 'katana':
    default:
      return 0;
  }
}

export function resolveBackSpriteIndex(backStyle?: BackVisualStyle): number | null {
  if (!backStyle || backStyle === 'tidak_ada') return null;
  switch (backStyle) {
    case 'gulungan':
    case 'panji_shogun':
      return 7;
    case 'pedang_punggung':
    case 'kipas_perang':
      return 8;
    case 'labu_pasir':
    case 'perisai_genbu':
      return 9;
    case 'sayap_api':
    case 'sayap_gagak':
    case 'ekor_kitsune':
    case 'jubah_angin':
      return 10;
    case 'cincin_petir':
    case 'rantai_jiwa':
      return 11;
    default:
      return 7;
  }
}

// ============================================================================
// SEAMLESS 8-ACTION STANDING-TO-MOTION COMPOSITOR (100% OFFLINE)
// ============================================================================

export type ModularActionName =
  | 'idle'
  | 'run'
  | 'attack'
  | 'cast'
  | 'hit'
  | 'dodge'
  | 'win'
  | 'dead';

export interface ModularComposeSpec {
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
}

export interface BakedModularKimetsuAtlas {
  signature: string;
  fullSheetDataUrl: string;
  actionStrips: Record<ModularActionName, string>;
}

interface FramePose {
  bodyDx: number;
  bodyDy: number;
  bodyRotDeg: number;
  bodyScaleX: number;
  bodyScaleY: number;
  haoriSwingDeg: number;
  hairBreezeDeg: number;
  weaponDx: number;
  weaponDy: number;
  weaponRotDeg: number;
  backLagDeg: number;
  alpha: number;
  slashArc: number; // 0..1
  castAura: number; // 0..1
  hitSpark: number; // 0..1
  ghostTrail: boolean;
  winSparkle: number; // 0..1
}

function getSeamlessActionPoses(action: ModularActionName): readonly FramePose[] {
  // Frame 0 of idle is the pure classic 3/4 upright standing pose (0° tilt, 0px drift)
  const base: FramePose = {
    bodyDx: 0,
    bodyDy: 0,
    bodyRotDeg: 0,
    bodyScaleX: 1,
    bodyScaleY: 1,
    haoriSwingDeg: 0,
    hairBreezeDeg: 0,
    weaponDx: 0,
    weaponDy: 0,
    weaponRotDeg: 0,
    backLagDeg: 0,
    alpha: 1,
    slashArc: 0,
    castAura: 0,
    hitSpark: 0,
    ghostTrail: false,
    winSparkle: 0,
  };

  switch (action) {
    case 'idle':
      return [
        { ...base },
        { ...base, bodyDy: -1.5, bodyScaleY: 1.012, haoriSwingDeg: 1.4, hairBreezeDeg: 1.5, weaponDy: -1.5, weaponRotDeg: 1.5 },
        { ...base, bodyDy: -2.4, bodyScaleY: 1.018, haoriSwingDeg: 2.2, hairBreezeDeg: 2.4, weaponDy: -2.2, weaponRotDeg: 2.5 },
        { ...base, bodyDy: -1.0, bodyScaleY: 1.008, haoriSwingDeg: 0.8, hairBreezeDeg: 1.0, weaponDy: -1.0, weaponRotDeg: 1.0 },
      ];
    case 'run':
      return [
        { ...base, bodyDx: 4, bodyDy: -4, bodyRotDeg: 11, haoriSwingDeg: -12, hairBreezeDeg: -9, weaponDx: -6, weaponDy: 6, weaponRotDeg: 38, backLagDeg: -10 },
        { ...base, bodyDx: 10, bodyDy: -9, bodyRotDeg: 14, haoriSwingDeg: -16, hairBreezeDeg: -12, weaponDx: -8, weaponDy: 4, weaponRotDeg: 46, backLagDeg: -14 },
        { ...base, bodyDx: 6, bodyDy: -3, bodyRotDeg: 12, haoriSwingDeg: -13, hairBreezeDeg: -10, weaponDx: -5, weaponDy: 7, weaponRotDeg: 40, backLagDeg: -11 },
        { ...base, bodyDx: 12, bodyDy: -8, bodyRotDeg: 15, haoriSwingDeg: -17, hairBreezeDeg: -13, weaponDx: -9, weaponDy: 3, weaponRotDeg: 48, backLagDeg: -15 },
      ];
    case 'attack':
      return [
        // F1: Windup coiled back
        { ...base, bodyDx: -10, bodyDy: 3, bodyRotDeg: -9, bodyScaleY: 0.97, haoriSwingDeg: 10, hairBreezeDeg: 7, weaponDx: -18, weaponDy: -18, weaponRotDeg: -68, backLagDeg: 8 },
        // F2: Explosive forward slash lunge
        { ...base, bodyDx: 16, bodyDy: -3, bodyRotDeg: 13, bodyScaleX: 1.04, haoriSwingDeg: -15, hairBreezeDeg: -11, weaponDx: 26, weaponDy: -6, weaponRotDeg: 42, backLagDeg: -14, slashArc: 0.9 },
        // F3: Peak follow-through with breathing crescent
        { ...base, bodyDx: 20, bodyDy: 1, bodyRotDeg: 15, bodyScaleX: 1.03, haoriSwingDeg: -18, hairBreezeDeg: -13, weaponDx: 30, weaponDy: 14, weaponRotDeg: 78, backLagDeg: -16, slashArc: 1.0 },
        // F4: Crisp recovery back toward 3/4 stance
        { ...base, bodyDx: 6, bodyDy: 0, bodyRotDeg: 4, haoriSwingDeg: -5, hairBreezeDeg: -4, weaponDx: 8, weaponDy: 4, weaponRotDeg: 18, backLagDeg: -4, slashArc: 0.35 },
      ];
    case 'cast':
      return [
        { ...base, bodyDy: 2, bodyScaleY: 0.98, haoriSwingDeg: 4, hairBreezeDeg: 4, weaponDx: -8, weaponDy: -10, weaponRotDeg: -26, castAura: 0.55 },
        { ...base, bodyDy: -3, bodyScaleY: 1.02, haoriSwingDeg: -6, hairBreezeDeg: -6, weaponDx: -6, weaponDy: -18, weaponRotDeg: -38, castAura: 0.85 },
        { ...base, bodyDy: -5, bodyScaleY: 1.03, haoriSwingDeg: -9, hairBreezeDeg: -8, weaponDx: -4, weaponDy: -22, weaponRotDeg: -45, castAura: 1.0 },
        { ...base, bodyDy: -2, bodyScaleY: 1.01, haoriSwingDeg: -4, hairBreezeDeg: -3, weaponDx: -6, weaponDy: -14, weaponRotDeg: -28, castAura: 0.72 },
      ];
    case 'hit':
      return [
        { ...base, bodyDx: -14, bodyDy: -3, bodyRotDeg: -14, haoriSwingDeg: 14, hairBreezeDeg: 12, weaponDx: -10, weaponDy: 8, weaponRotDeg: -24, hitSpark: 1.0 },
        { ...base, bodyDx: -20, bodyDy: 2, bodyRotDeg: -19, haoriSwingDeg: 18, hairBreezeDeg: 15, weaponDx: -12, weaponDy: 12, weaponRotDeg: -32, hitSpark: 0.7 },
        { ...base, bodyDx: -12, bodyDy: 3, bodyRotDeg: -10, haoriSwingDeg: 10, hairBreezeDeg: 8, weaponDx: -6, weaponDy: 8, weaponRotDeg: -16, hitSpark: 0.25 },
        { ...base, bodyDx: -4, bodyDy: 1, bodyRotDeg: -3, haoriSwingDeg: 3, hairBreezeDeg: 3, weaponDx: -2, weaponDy: 2, weaponRotDeg: -5 },
      ];
    case 'dodge':
      return [
        { ...base, bodyDx: -10, bodyDy: -6, bodyRotDeg: -10, haoriSwingDeg: 12, hairBreezeDeg: 10, weaponRotDeg: -22, alpha: 0.88, ghostTrail: true },
        { ...base, bodyDx: -22, bodyDy: -12, bodyRotDeg: -14, haoriSwingDeg: 16, hairBreezeDeg: 14, weaponRotDeg: -30, alpha: 0.78, ghostTrail: true },
        { ...base, bodyDx: -14, bodyDy: -7, bodyRotDeg: -8, haoriSwingDeg: 10, hairBreezeDeg: 8, weaponRotDeg: -18, alpha: 0.9, ghostTrail: true },
        { ...base, bodyDx: -4, bodyDy: -2, bodyRotDeg: -2, haoriSwingDeg: 3, hairBreezeDeg: 3, weaponRotDeg: -5, alpha: 1, ghostTrail: false },
      ];
    case 'win':
      return [
        { ...base, bodyDy: -2, weaponDx: 4, weaponDy: -8, weaponRotDeg: -18, winSparkle: 0.45 },
        { ...base, bodyDy: -5, bodyScaleY: 1.02, haoriSwingDeg: -5, hairBreezeDeg: -4, weaponDx: 8, weaponDy: -18, weaponRotDeg: -34, winSparkle: 0.85 },
        { ...base, bodyDy: -4, bodyScaleY: 1.015, haoriSwingDeg: -4, hairBreezeDeg: -3, weaponDx: 10, weaponDy: -20, weaponRotDeg: -38, winSparkle: 1.0 },
        { ...base, bodyDy: -3, bodyScaleY: 1.01, haoriSwingDeg: -3, hairBreezeDeg: -2, weaponDx: 8, weaponDy: -18, weaponRotDeg: -35, winSparkle: 0.9 },
      ];
    case 'dead':
      return [
        { ...base, bodyDx: -10, bodyDy: 4, bodyRotDeg: -22, haoriSwingDeg: 18, hairBreezeDeg: 14, alpha: 0.96 },
        { ...base, bodyDx: -18, bodyDy: 14, bodyRotDeg: -48, haoriSwingDeg: 26, hairBreezeDeg: 20, alpha: 0.92 },
        { ...base, bodyDx: -24, bodyDy: 24, bodyRotDeg: -74, haoriSwingDeg: 32, hairBreezeDeg: 24, alpha: 0.86 },
        { ...base, bodyDx: -28, bodyDy: 30, bodyRotDeg: -84, haoriSwingDeg: 34, hairBreezeDeg: 25, alpha: 0.8 },
      ];
  }
}

export function buildModularKimetsuSignature(spec: ModularComposeSpec): string {
  const gender = spec.appearance?.gender ?? 'pria';
  const hairPreset = resolveKimetsuHairPreset(gender, spec.appearance?.hairStyle ?? 0);
  const haoriPreset = resolveKimetsuHaoriPreset(
    spec.appearance?.armorStyle,
    gender,
    spec.appearance?.ninjaSagaCostumeId
  );
  return [
    'km_mod_v1',
    gender,
    hairPreset.id,
    spec.appearance?.hairColor ?? '#1E2238',
    spec.appearance?.eyeColor ?? '#1E293B',
    spec.appearance?.skinColor ?? '#F7D3B0',
    haoriPreset.id,
    spec.outfitPrimary ?? spec.appearance?.outfitPrimaryColor ?? '#10B981',
    spec.outfitAccent ?? spec.appearance?.outfitAccentColor ?? '#F59E0B',
    spec.outfitAuraColor ?? '',
    spec.weaponId ?? '',
    spec.weaponStyle ?? 'katana',
    spec.weaponPrimaryColor ?? '',
    spec.weaponAccentColor ?? '',
    spec.weaponAuraColor ?? '',
    spec.backStyle ?? 'tidak_ada',
    spec.element ?? 'api',
    spec.reincarnationCount ?? 0,
  ].join('|');
}

function drawComposedFrame(
  ctx: CanvasRenderingContext2D,
  cellOx: number,
  cellOy: number,
  pose: FramePose,
  frameIdx: number,
  spec: ModularComposeSpec,
  bundle: ModularAssetBundle
): void {
  const gender: Gender = spec.appearance?.gender === 'wanita' ? 'wanita' : 'pria';
  const body = gender === 'wanita' ? bundle.bodyFemale : bundle.bodyMale;
  const hairPreset = resolveKimetsuHairPreset(gender, spec.appearance?.hairStyle ?? 0);
  const hairList = gender === 'wanita' ? bundle.hairFemale : bundle.hairMale;
  const hairPiece = hairList[hairPreset.index] ?? hairList[0];
  const tintedHair = getTintedHairCanvas(
    hairPreset.id,
    hairPiece,
    spec.appearance?.hairColor || '#1E2238'
  );

  const haoriDef = resolveKimetsuHaoriPreset(
    spec.appearance?.armorStyle,
    gender,
    spec.appearance?.ninjaSagaCostumeId
  );
  const haoriRaw = bundle.haoris[haoriDef.index] ?? bundle.haoris[0];
  const primaryColor = spec.outfitPrimary || spec.appearance?.outfitPrimaryColor || '#10B981';
  const accentColor = spec.outfitAccent || spec.appearance?.outfitAccentColor || '#F59E0B';
  const tintedHaori = getTintedHaoriCanvas(haoriDef.id, haoriRaw, primaryColor, accentColor);

  const weaponIdx = resolveWeaponSpriteIndex(spec.weaponStyle);
  const weaponSprite = bundle.weaponsBack[weaponIdx] ?? bundle.weaponsBack[0];
  const backIdx = resolveBackSpriteIndex(spec.backStyle);
  const backSprite = backIdx !== null ? bundle.weaponsBack[backIdx] ?? null : null;

  const elPal = ELEMENT_PALETTE[spec.element ?? 'api'];
  const slashColor = spec.weaponAuraColor || spec.weaponPrimaryColor || elPal.main;
  const glowColor = spec.weaponAccentColor || elPal.glow;

  const pivotX = cellOx + MODULAR_CELL_W * 0.5;
  const pivotY = cellOy + body.groundY;

  // Optional ghost afterimage during Dodge
  if (pose.ghostTrail) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.filter = `drop-shadow(0 0 6px ${elPal.glow}) saturate(1.4)`;
    ctx.translate(pivotX + pose.bodyDx + 18, pivotY + pose.bodyDy);
    ctx.rotate((pose.bodyRotDeg * Math.PI) / 180);
    ctx.drawImage(body.canvas, -MODULAR_CELL_W * 0.5, -body.groundY);
    ctx.restore();
  }

  // Back Cast Aura Ring behind character
  if (pose.castAura > 0.05) {
    const phase = (frameIdx / MODULAR_FRAME_COUNT) * Math.PI * 2;
    ctx.save();
    ctx.translate(pivotX + pose.bodyDx, pivotY - 76);
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = slashColor;
    ctx.lineWidth = 4.5 * pose.castAura;
    ctx.globalAlpha = 0.72 * pose.castAura;
    ctx.beginPath();
    ctx.ellipse(0, 56, 72, 18, 0, phase, phase + Math.PI * 1.4);
    ctx.stroke();
    ctx.strokeStyle = elPal.bright;
    ctx.lineWidth = 2.4 * pose.castAura;
    ctx.beginPath();
    ctx.ellipse(0, 12, 64, 16, -0.15, phase + 1.1, phase + Math.PI * 1.2 + 1.1);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = pose.alpha;
  ctx.translate(pivotX + pose.bodyDx, pivotY + pose.bodyDy);
  ctx.rotate((pose.bodyRotDeg * Math.PI) / 180);
  ctx.scale(pose.bodyScaleX, pose.bodyScaleY);

  // Translate into 256x256 standing-body coordinate space
  ctx.translate(-MODULAR_CELL_W * 0.5, -body.groundY);

  // LAYER 1: Modular Back Accessory (behind shoulders)
  if (backSprite) {
    ctx.save();
    ctx.translate(body.backX, body.backY);
    ctx.rotate((pose.backLagDeg * Math.PI) / 180);
    const maxBack = backIdx === 10 || backIdx === 11 ? 128 : 96;
    const bScale = Math.min(maxBack / Math.max(1, backSprite.w), maxBack / Math.max(1, backSprite.h));
    const bw = backSprite.w * bScale;
    const bh = backSprite.h * bScale;
    ctx.drawImage(backSprite.canvas, -bw * 0.54, -bh * 0.48, bw, bh);
    ctx.restore();
  }

  // LAYER 2: Classic 3/4 Standing Kimetsu Base Body
  ctx.drawImage(body.canvas, 0, 0);

  // LAYER 3: Modular Haori / Armor Coat draped cleanly from collar
  {
    ctx.save();
    ctx.translate(body.collarX + haoriDef.offsetX, body.collarY + haoriDef.offsetY);
    ctx.rotate((pose.haoriSwingDeg * Math.PI) / 180);
    const targetW = body.torsoWidth * haoriDef.scaleX;
    const targetH = body.torsoHeight * haoriDef.scaleY;
    const hScale = Math.min(targetW / Math.max(1, tintedHaori.width), targetH / Math.max(1, tintedHaori.height));
    const hw = tintedHaori.width * hScale;
    const hh = tintedHaori.height * hScale;
    ctx.drawImage(tintedHaori, -hw * 0.52, -4, hw, hh);
    ctx.restore();
  }

  // LAYER 4: Original Kimetsu Hair Preset (mathematically locked to base skull via face cutout!)
  {
    ctx.save();
    const scaleX = body.headWidth / Math.max(12, hairPiece.faceWidth);
    const scaleY = body.headHeight / Math.max(12, hairPiece.faceHeight);
    const hairScale = ((scaleX + scaleY) * 0.5) * (hairPreset.scaleBias ?? 1.04);

    const anchorX = body.headCenterX + body.headWidth * (hairPreset.offsetXRatio ?? -0.03);
    const anchorY = body.headCenterY + body.headHeight * (hairPreset.offsetYRatio ?? -0.03);

    ctx.translate(anchorX, anchorY);
    ctx.rotate((pose.hairBreezeDeg * Math.PI) / 180);

    const drawW = tintedHair.width * hairScale;
    const drawH = tintedHair.height * hairScale;
    const offsetX = -hairPiece.faceCenterX * hairScale;
    const offsetY = -hairPiece.faceCenterY * hairScale;
    ctx.drawImage(tintedHair, offsetX, offsetY, drawW, drawH);
    ctx.restore();
  }

  // LAYER 5: Equipped Modular Weapon anchored to forward hand grip
  {
    ctx.save();
    ctx.translate(body.handX + pose.weaponDx, body.handY + pose.weaponDy);
    ctx.rotate(((pose.weaponRotDeg - 14) * Math.PI) / 180);
    const isPolearm = weaponIdx === 4;
    const isKunai = weaponIdx === 1;
    const isFan = weaponIdx === 5;
    const maxWep = isPolearm ? 132 : isKunai ? 62 : isFan ? 88 : 114;
    const wScale = Math.min(maxWep / Math.max(1, weaponSprite.w), maxWep / Math.max(1, weaponSprite.h));
    const ww = weaponSprite.w * wScale;
    const wh = weaponSprite.h * wScale;
    // Weapons in the sheet angle upward-right (hilt at bottom-left ~18% x, 82% y)
    const hiltX = isFan ? ww * 0.34 : ww * 0.2;
    const hiltY = isFan ? wh * 0.78 : wh * 0.82;
    ctx.drawImage(weaponSprite.canvas, -hiltX, -hiltY, ww, wh);
    ctx.restore();
  }

  ctx.restore();

  // LAYER 6: Foreground ufotable Breathing-Style Slash Arcs, Hit Sparks & Win Glints
  if (pose.slashArc > 0.1) {
    ctx.save();
    ctx.translate(pivotX + 18, pivotY - 118);
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = slashColor;
    ctx.lineWidth = 11 * pose.slashArc;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.88 * pose.slashArc;
    ctx.beginPath();
    ctx.arc(4, 0, 74, -Math.PI * 0.56, Math.PI * 0.32);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = elPal.bright;
    ctx.lineWidth = 4.2 * pose.slashArc;
    ctx.beginPath();
    ctx.arc(6, 0, 72, -Math.PI * 0.5, Math.PI * 0.24);
    ctx.stroke();

    ctx.strokeStyle = '#110C14';
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.75 * pose.slashArc;
    ctx.beginPath();
    ctx.arc(4, 0, 82, -Math.PI * 0.45, Math.PI * 0.2);
    ctx.stroke();
    ctx.restore();
  }

  if (pose.hitSpark > 0.1) {
    ctx.save();
    ctx.translate(pivotX - 4, pivotY - 120);
    ctx.fillStyle = `rgba(255,255,255,${0.48 * pose.hitSpark})`;
    ctx.beginPath();
    ctx.arc(0, 0, 42 * pose.hitSpark, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + 0.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.lineTo(Math.cos(a) * 48 * pose.hitSpark, Math.sin(a) * 48 * pose.hitSpark);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (pose.winSparkle > 0.1) {
    const stars = [
      [pivotX + 58, pivotY - 196, 11 * pose.winSparkle],
      [pivotX - 54, pivotY - 160, 8.5 * pose.winSparkle],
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

// Fast local LRU memory cache (instant 0ms switch when re-selecting any loadout!)
const modularAtlasCache = new Map<string, BakedModularKimetsuAtlas>();
const MAX_MODULAR_CACHE = 32;

function composeSyncWithBundle(
  spec: ModularComposeSpec,
  bundle: ModularAssetBundle
): BakedModularKimetsuAtlas {
  const sig = buildModularKimetsuSignature(spec);
  const existing = modularAtlasCache.get(sig);
  if (existing) return existing;

  const coreRows: readonly ModularActionName[] = [
    'idle',
    'run',
    'attack',
    'cast',
    'hit',
    'win',
  ];
  const allActions: readonly ModularActionName[] = [
    'idle',
    'run',
    'attack',
    'cast',
    'hit',
    'dodge',
    'win',
    'dead',
  ];

  // Compose 6-row full sheet (1024 x 1536) for full-grid inspection
  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = MODULAR_CELL_W * MODULAR_FRAME_COUNT;
  fullCanvas.height = MODULAR_CELL_H * coreRows.length;
  const fullCtx = fullCanvas.getContext('2d');

  const actionStrips = {} as Record<ModularActionName, string>;

  for (const act of allActions) {
    const poses = getSeamlessActionPoses(act);
    const stripCanvas = document.createElement('canvas');
    stripCanvas.width = MODULAR_CELL_W * MODULAR_FRAME_COUNT;
    stripCanvas.height = MODULAR_CELL_H;
    const sctx = stripCanvas.getContext('2d');
    if (sctx) {
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = 'high';
      for (let f = 0; f < MODULAR_FRAME_COUNT; f++) {
        drawComposedFrame(sctx, f * MODULAR_CELL_W, 0, poses[f], f, spec, bundle);
      }
    }
    actionStrips[act] = stripCanvas.toDataURL('image/png');

    const rowIdx = coreRows.indexOf(act);
    if (rowIdx >= 0 && fullCtx) {
      fullCtx.drawImage(stripCanvas, 0, rowIdx * MODULAR_CELL_H);
    }
  }

  const atlas: BakedModularKimetsuAtlas = {
    signature: sig,
    fullSheetDataUrl: fullCanvas.toDataURL('image/png'),
    actionStrips,
  };

  if (modularAtlasCache.size >= MAX_MODULAR_CACHE) {
    const oldest = modularAtlasCache.keys().next().value;
    if (oldest) modularAtlasCache.delete(oldest);
  }
  modularAtlasCache.set(sig, atlas);
  return atlas;
}

export function getModularKimetsuAtlasSync(spec: ModularComposeSpec): BakedModularKimetsuAtlas | null {
  const sig = buildModularKimetsuSignature(spec);
  const hit = modularAtlasCache.get(sig);
  if (hit) return hit;
  if (resolvedBundleSync) {
    return composeSyncWithBundle(spec, resolvedBundleSync);
  }
  return null;
}

export async function getOrComposeModularKimetsuAtlas(
  spec: ModularComposeSpec
): Promise<BakedModularKimetsuAtlas> {
  const sig = buildModularKimetsuSignature(spec);
  const hit = modularAtlasCache.get(sig);
  if (hit) return hit;
  const bundle = await loadModularKimetsuBundle();
  return composeSyncWithBundle(spec, bundle);
}
