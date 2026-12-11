import petFullInumaruUrl from '../assets/images/pet_full_inumaru_1796574492018.jpg';
import petFullKitsuneUrl from '../assets/images/pet_full_kitsune_1796574492777.jpg';
import petFullGenbuUrl from '../assets/images/pet_full_genbu_1796574493567.jpg';
import petFullTakaUrl from '../assets/images/pet_full_taka_1796574495943.jpg';
import petFullKuroUrl from '../assets/images/pet_full_kuro_1796574494955.jpg';
import type { PetVisualType } from './types';

export type PetLocomotionKind = 'quadruped' | 'avian' | 'heavy_quadruped' | 'feline' | 'biped_beast';

export type PetRigAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'backhop'
  | 'attack'
  | 'cast'
  | 'hit'
  | 'dodge'
  | 'win'
  | 'dead';

export interface PetBoneDef {
  id: string;
  parentId: string | null;
  /** Bind-pose start point in normalized cropped-image space [0..1] (canonical facing RIGHT) */
  x0: number;
  y0: number;
  /** Bind-pose tip point in normalized cropped-image space [0..1] (canonical facing RIGHT) */
  x1: number;
  y1: number;
  /** Capsule influence radius in normalized [0..1] space */
  radius: number;
  weightGain?: number;
}

export interface PetRigProfile {
  key: string;
  locomotion: PetLocomotionKind;
  /** If true, performs edge-seeded #FFFFFF white background removal; if false, preserves PNG alpha */
  removeWhiteBg: boolean;
  /** Native facing direction in raw source artwork */
  nativeFacing: 'right' | 'left';
  /** Vertical ground offset ratio (avian pets hover higher above shadow) */
  hoverLiftPx: number;
  bones: PetBoneDef[];
}

export interface CompiledPetMesh {
  cacheKey: string;
  profile: PetRigProfile;
  textureCanvas: HTMLCanvasElement;
  texW: number;
  texH: number;
  stageScale: number;
  stageOffsetX: number;
  stageOffsetY: number;
  stageBones: {
    id: string;
    parentId: string | null;
    parentIdx: number;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    restLen: number;
    restAngle: number;
  }[];
  vertices: {
    bx: number;
    by: number;
    u: number;
    v: number;
    b0: number;
    b1: number;
    b2: number;
    b3: number;
    w0: number;
    w1: number;
    w2: number;
    w3: number;
  }[];
  indices: Uint16Array;
}

export interface SolvedPetBone {
  id: string;
  bindX0: number;
  bindY0: number;
  worldX0: number;
  worldY0: number;
  deltaRad: number;
  scaleX: number;
  scaleY: number;
}

export const PET_FULL_ART_URLS = {
  pet_inumaru: petFullInumaruUrl,
  pet_kitsune: petFullKitsuneUrl,
  pet_genbu: petFullGenbuUrl,
  pet_taka: petFullTakaUrl,
  pet_kuro: petFullKuroUrl,
} as const;

// Canonical stage space is 240x240 with ground line at y = 218
export const PET_STAGE_DIM = 240;
export const PET_GROUND_Y = 218;

/**
 * Tailored anatomical multi-bone skeletons in canonical RIGHT-facing normalized [0..1] cropped space.
 * Mirrors Original Village Monsters (MonsterVectorRig) for organic rib breathing, leg stride,
 * wing flapping, head alert bob, and continuous tail whip waves!
 */
const QUADRUPED_HOUND_BONES: PetBoneDef[] = [
  { id: 'spineMid', parentId: null, x0: 0.45, y0: 0.50, x1: 0.58, y1: 0.44, radius: 0.16, weightGain: 1.15 },
  { id: 'chest', parentId: 'spineMid', x0: 0.58, y0: 0.44, x1: 0.70, y1: 0.38, radius: 0.16, weightGain: 1.2 },
  { id: 'neck', parentId: 'chest', x0: 0.70, y0: 0.38, x1: 0.77, y1: 0.28, radius: 0.12, weightGain: 1.2 },
  { id: 'head', parentId: 'neck', x0: 0.77, y0: 0.28, x1: 0.93, y1: 0.26, radius: 0.16, weightGain: 1.5 },
  { id: 'spineBase', parentId: 'spineMid', x0: 0.43, y0: 0.51, x1: 0.28, y1: 0.54, radius: 0.15, weightGain: 1.1 },
  { id: 'tail1', parentId: 'spineBase', x0: 0.27, y0: 0.50, x1: 0.15, y1: 0.36, radius: 0.12, weightGain: 1.45 },
  { id: 'tail2', parentId: 'tail1', x0: 0.15, y0: 0.36, x1: 0.08, y1: 0.18, radius: 0.12, weightGain: 1.6 },
  { id: 'frontLegNear', parentId: 'chest', x0: 0.64, y0: 0.54, x1: 0.66, y1: 0.74, radius: 0.095, weightGain: 1.35 },
  { id: 'frontLegNearLower', parentId: 'frontLegNear', x0: 0.66, y0: 0.74, x1: 0.70, y1: 0.94, radius: 0.09, weightGain: 1.5 },
  { id: 'frontLegFar', parentId: 'chest', x0: 0.74, y0: 0.52, x1: 0.79, y1: 0.72, radius: 0.09, weightGain: 1.3 },
  { id: 'frontLegFarLower', parentId: 'frontLegFar', x0: 0.79, y0: 0.72, x1: 0.85, y1: 0.90, radius: 0.085, weightGain: 1.45 },
  { id: 'hindLegNear', parentId: 'spineBase', x0: 0.30, y0: 0.58, x1: 0.25, y1: 0.76, radius: 0.095, weightGain: 1.35 },
  { id: 'hindLegNearLower', parentId: 'hindLegNear', x0: 0.25, y0: 0.76, x1: 0.28, y1: 0.95, radius: 0.09, weightGain: 1.5 },
  { id: 'hindLegFar', parentId: 'spineBase', x0: 0.40, y0: 0.60, x1: 0.38, y1: 0.78, radius: 0.085, weightGain: 1.3 },
  { id: 'hindLegFarLower', parentId: 'hindLegFar', x0: 0.38, y0: 0.78, x1: 0.42, y1: 0.92, radius: 0.08, weightGain: 1.45 },
];

const KITSUNE_FOX_BONES: PetBoneDef[] = [
  { id: 'spineMid', parentId: null, x0: 0.48, y0: 0.54, x1: 0.60, y1: 0.48, radius: 0.15, weightGain: 1.1 },
  { id: 'chest', parentId: 'spineMid', x0: 0.60, y0: 0.48, x1: 0.72, y1: 0.42, radius: 0.15, weightGain: 1.15 },
  { id: 'neck', parentId: 'chest', x0: 0.72, y0: 0.42, x1: 0.78, y1: 0.30, radius: 0.11, weightGain: 1.2 },
  { id: 'head', parentId: 'neck', x0: 0.78, y0: 0.30, x1: 0.94, y1: 0.28, radius: 0.16, weightGain: 1.5 },
  { id: 'spineBase', parentId: 'spineMid', x0: 0.46, y0: 0.55, x1: 0.33, y1: 0.58, radius: 0.14, weightGain: 1.1 },
  { id: 'tail1', parentId: 'spineBase', x0: 0.32, y0: 0.54, x1: 0.18, y1: 0.36, radius: 0.15, weightGain: 1.45 },
  { id: 'tail2', parentId: 'tail1', x0: 0.18, y0: 0.36, x1: 0.10, y1: 0.14, radius: 0.16, weightGain: 1.65 },
  { id: 'frontLegNear', parentId: 'chest', x0: 0.65, y0: 0.58, x1: 0.67, y1: 0.76, radius: 0.085, weightGain: 1.35 },
  { id: 'frontLegNearLower', parentId: 'frontLegNear', x0: 0.67, y0: 0.76, x1: 0.70, y1: 0.94, radius: 0.08, weightGain: 1.5 },
  { id: 'frontLegFar', parentId: 'chest', x0: 0.74, y0: 0.56, x1: 0.79, y1: 0.75, radius: 0.08, weightGain: 1.3 },
  { id: 'frontLegFarLower', parentId: 'frontLegFar', x0: 0.79, y0: 0.75, x1: 0.84, y1: 0.92, radius: 0.08, weightGain: 1.45 },
  { id: 'hindLegNear', parentId: 'spineBase', x0: 0.34, y0: 0.62, x1: 0.30, y1: 0.79, radius: 0.09, weightGain: 1.35 },
  { id: 'hindLegNearLower', parentId: 'hindLegNear', x0: 0.30, y0: 0.79, x1: 0.33, y1: 0.95, radius: 0.08, weightGain: 1.5 },
];

const HEAVY_GENBU_BONES: PetBoneDef[] = [
  { id: 'spineMid', parentId: null, x0: 0.44, y0: 0.44, x1: 0.58, y1: 0.46, radius: 0.24, weightGain: 1.3 },
  { id: 'chest', parentId: 'spineMid', x0: 0.58, y0: 0.46, x1: 0.72, y1: 0.50, radius: 0.18, weightGain: 1.2 },
  { id: 'neck', parentId: 'chest', x0: 0.72, y0: 0.50, x1: 0.80, y1: 0.44, radius: 0.12, weightGain: 1.25 },
  { id: 'head', parentId: 'neck', x0: 0.80, y0: 0.44, x1: 0.95, y1: 0.46, radius: 0.15, weightGain: 1.55 },
  { id: 'spineBase', parentId: 'spineMid', x0: 0.42, y0: 0.46, x1: 0.24, y1: 0.52, radius: 0.20, weightGain: 1.15 },
  { id: 'tail1', parentId: 'spineBase', x0: 0.23, y0: 0.56, x1: 0.08, y1: 0.50, radius: 0.11, weightGain: 1.5 },
  { id: 'frontLegNear', parentId: 'chest', x0: 0.63, y0: 0.64, x1: 0.66, y1: 0.82, radius: 0.11, weightGain: 1.4 },
  { id: 'frontLegNearLower', parentId: 'frontLegNear', x0: 0.66, y0: 0.82, x1: 0.71, y1: 0.95, radius: 0.10, weightGain: 1.55 },
  { id: 'frontLegFar', parentId: 'chest', x0: 0.75, y0: 0.65, x1: 0.80, y1: 0.88, radius: 0.095, weightGain: 1.35 },
  { id: 'hindLegNear', parentId: 'spineBase', x0: 0.29, y0: 0.66, x1: 0.27, y1: 0.83, radius: 0.11, weightGain: 1.4 },
  { id: 'hindLegNearLower', parentId: 'hindLegNear', x0: 0.27, y0: 0.83, x1: 0.30, y1: 0.95, radius: 0.10, weightGain: 1.55 },
];

const AVIAN_FALCON_BONES: PetBoneDef[] = [
  { id: 'spineMid', parentId: null, x0: 0.48, y0: 0.52, x1: 0.60, y1: 0.46, radius: 0.15, weightGain: 1.15 },
  { id: 'chest', parentId: 'spineMid', x0: 0.60, y0: 0.46, x1: 0.70, y1: 0.40, radius: 0.14, weightGain: 1.2 },
  { id: 'neck', parentId: 'chest', x0: 0.70, y0: 0.40, x1: 0.77, y1: 0.34, radius: 0.10, weightGain: 1.25 },
  { id: 'head', parentId: 'neck', x0: 0.77, y0: 0.34, x1: 0.92, y1: 0.34, radius: 0.14, weightGain: 1.55 },
  { id: 'spineBase', parentId: 'spineMid', x0: 0.45, y0: 0.55, x1: 0.32, y1: 0.64, radius: 0.13, weightGain: 1.1 },
  { id: 'tail1', parentId: 'spineBase', x0: 0.32, y0: 0.64, x1: 0.10, y1: 0.72, radius: 0.15, weightGain: 1.5 },
  { id: 'wingNear', parentId: 'chest', x0: 0.52, y0: 0.44, x1: 0.34, y1: 0.28, radius: 0.17, weightGain: 1.4 },
  { id: 'wingNearOuter', parentId: 'wingNear', x0: 0.34, y0: 0.28, x1: 0.10, y1: 0.14, radius: 0.19, weightGain: 1.65 },
  { id: 'wingFar', parentId: 'chest', x0: 0.62, y0: 0.38, x1: 0.64, y1: 0.20, radius: 0.15, weightGain: 1.35 },
  { id: 'wingFarOuter', parentId: 'wingFar', x0: 0.64, y0: 0.20, x1: 0.52, y1: 0.06, radius: 0.17, weightGain: 1.55 },
  { id: 'hindLegNear', parentId: 'spineBase', x0: 0.54, y0: 0.66, x1: 0.58, y1: 0.88, radius: 0.10, weightGain: 1.4 },
];

const FELINE_PANTHER_BONES: PetBoneDef[] = [
  { id: 'spineMid', parentId: null, x0: 0.46, y0: 0.52, x1: 0.60, y1: 0.50, radius: 0.14, weightGain: 1.1 },
  { id: 'chest', parentId: 'spineMid', x0: 0.60, y0: 0.50, x1: 0.73, y1: 0.46, radius: 0.14, weightGain: 1.15 },
  { id: 'neck', parentId: 'chest', x0: 0.73, y0: 0.46, x1: 0.80, y1: 0.39, radius: 0.10, weightGain: 1.2 },
  { id: 'head', parentId: 'neck', x0: 0.80, y0: 0.39, x1: 0.94, y1: 0.40, radius: 0.15, weightGain: 1.5 },
  { id: 'spineBase', parentId: 'spineMid', x0: 0.44, y0: 0.52, x1: 0.29, y1: 0.53, radius: 0.13, weightGain: 1.1 },
  { id: 'tail1', parentId: 'spineBase', x0: 0.28, y0: 0.49, x1: 0.14, y1: 0.36, radius: 0.11, weightGain: 1.45 },
  { id: 'tail2', parentId: 'tail1', x0: 0.14, y0: 0.36, x1: 0.10, y1: 0.18, radius: 0.12, weightGain: 1.65 },
  { id: 'frontLegNear', parentId: 'chest', x0: 0.64, y0: 0.56, x1: 0.66, y1: 0.74, radius: 0.085, weightGain: 1.35 },
  { id: 'frontLegNearLower', parentId: 'frontLegNear', x0: 0.66, y0: 0.74, x1: 0.73, y1: 0.92, radius: 0.08, weightGain: 1.5 },
  { id: 'frontLegFar', parentId: 'chest', x0: 0.75, y0: 0.56, x1: 0.82, y1: 0.76, radius: 0.08, weightGain: 1.35 },
  { id: 'hindLegNear', parentId: 'spineBase', x0: 0.31, y0: 0.58, x1: 0.25, y1: 0.76, radius: 0.09, weightGain: 1.35 },
  { id: 'hindLegNearLower', parentId: 'hindLegNear', x0: 0.25, y0: 0.76, x1: 0.30, y1: 0.94, radius: 0.085, weightGain: 1.5 },
];

const CLASSIC_BIPED_BEAST_BONES: PetBoneDef[] = [
  { id: 'spineMid', parentId: null, x0: 0.48, y0: 0.58, x1: 0.50, y1: 0.44, radius: 0.18, weightGain: 1.15 },
  { id: 'chest', parentId: 'spineMid', x0: 0.50, y0: 0.44, x1: 0.54, y1: 0.32, radius: 0.16, weightGain: 1.2 },
  { id: 'head', parentId: 'chest', x0: 0.54, y0: 0.32, x1: 0.60, y1: 0.12, radius: 0.20, weightGain: 1.55 },
  { id: 'tail1', parentId: 'spineMid', x0: 0.40, y0: 0.62, x1: 0.14, y1: 0.44, radius: 0.17, weightGain: 1.5 },
  { id: 'frontLegNear', parentId: 'chest', x0: 0.58, y0: 0.46, x1: 0.78, y1: 0.56, radius: 0.13, weightGain: 1.4 },
  { id: 'frontLegFar', parentId: 'chest', x0: 0.42, y0: 0.46, x1: 0.26, y1: 0.56, radius: 0.13, weightGain: 1.35 },
  { id: 'hindLegNear', parentId: 'spineMid', x0: 0.56, y0: 0.68, x1: 0.60, y1: 0.94, radius: 0.12, weightGain: 1.45 },
  { id: 'hindLegFar', parentId: 'spineMid', x0: 0.40, y0: 0.68, x1: 0.36, y1: 0.94, radius: 0.12, weightGain: 1.45 },
];

export function resolvePetRigProfile(
  petId?: string,
  visualType?: PetVisualType,
  spriteImageUrl?: string
): PetRigProfile {
  const id = petId ?? '';
  if (id === 'pet_inumaru' || spriteImageUrl === petFullInumaruUrl) {
    return {
      key: 'pet_inumaru',
      locomotion: 'quadruped',
      removeWhiteBg: true,
      nativeFacing: 'right',
      hoverLiftPx: 0,
      bones: QUADRUPED_HOUND_BONES,
    };
  }
  if (id === 'pet_kitsune' || spriteImageUrl === petFullKitsuneUrl) {
    return {
      key: 'pet_kitsune',
      locomotion: 'quadruped',
      removeWhiteBg: true,
      nativeFacing: 'right',
      hoverLiftPx: 0,
      bones: KITSUNE_FOX_BONES,
    };
  }
  if (id === 'pet_genbu' || spriteImageUrl === petFullGenbuUrl) {
    return {
      key: 'pet_genbu',
      locomotion: 'heavy_quadruped',
      removeWhiteBg: true,
      nativeFacing: 'right',
      hoverLiftPx: 0,
      bones: HEAVY_GENBU_BONES,
    };
  }
  if (id === 'pet_taka' || spriteImageUrl === petFullTakaUrl) {
    return {
      key: 'pet_taka',
      locomotion: 'avian',
      removeWhiteBg: true,
      nativeFacing: 'right',
      hoverLiftPx: 14,
      bones: AVIAN_FALCON_BONES,
    };
  }
  if (id === 'pet_kuro' || spriteImageUrl === petFullKuroUrl) {
    return {
      key: 'pet_kuro',
      locomotion: 'feline',
      removeWhiteBg: true,
      nativeFacing: 'right',
      hoverLiftPx: 0,
      bones: FELINE_PANTHER_BONES,
    };
  }
  // 4 Classic Boss-Drop Pets (transparent PNGs natively facing LEFT -> mirrored to canonical RIGHT)
  if (id === 'pet_ns_tengu_scout' || id === 'pet_ns_karasu_monk') {
    return {
      key: id || 'pet_classic_avian',
      locomotion: 'avian',
      removeWhiteBg: false,
      nativeFacing: 'left',
      hoverLiftPx: 10,
      bones: AVIAN_FALCON_BONES,
    };
  }
  if (id === 'pet_ns_miko_kitsune' || id === 'pet_ns_mikan_tanuki') {
    return {
      key: id,
      locomotion: 'biped_beast',
      removeWhiteBg: false,
      nativeFacing: 'left',
      hoverLiftPx: 0,
      bones: CLASSIC_BIPED_BEAST_BONES,
    };
  }

  // Fallback by visualType
  switch (visualType) {
    case 'elang':
      return {
        key: `fallback_${visualType}`,
        locomotion: 'avian',
        removeWhiteBg: false,
        nativeFacing: 'left',
        hoverLiftPx: 10,
        bones: AVIAN_FALCON_BONES,
      };
    case 'kurakura':
      return {
        key: `fallback_${visualType}`,
        locomotion: 'heavy_quadruped',
        removeWhiteBg: false,
        nativeFacing: 'left',
        hoverLiftPx: 0,
        bones: HEAVY_GENBU_BONES,
      };
    case 'kucing':
      return {
        key: `fallback_${visualType}`,
        locomotion: 'feline',
        removeWhiteBg: false,
        nativeFacing: 'left',
        hoverLiftPx: 0,
        bones: FELINE_PANTHER_BONES,
      };
    case 'rubah':
      return {
        key: `fallback_${visualType}`,
        locomotion: 'quadruped',
        removeWhiteBg: false,
        nativeFacing: 'left',
        hoverLiftPx: 0,
        bones: KITSUNE_FOX_BONES,
      };
    default:
      return {
        key: 'fallback_anjing',
        locomotion: 'quadruped',
        removeWhiteBg: false,
        nativeFacing: 'left',
        hoverLiftPx: 0,
        bones: QUADRUPED_HOUND_BONES,
      };
  }
}

// ============================================================================
// EDGE-SEEDED WHITE BACKGROUND REMOVAL + CROPPED RGBA TEXTURE EXTRACTION
// ============================================================================

function buildCroppedPetTexture(
  img: HTMLImageElement,
  removeWhiteBg: boolean,
  mirrorToRight: boolean
): HTMLCanvasElement {
  const maxSrc = 420;
  const scale = Math.min(1, maxSrc / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(32, Math.round((img.naturalWidth || 256) * scale));
  const h = Math.max(32, Math.round((img.naturalHeight || 256) * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) return work;

  ctx.save();
  if (mirrorToRight) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  if (removeWhiteBg) {
    // Edge-seeded BFS flood fill on near-white neutral pixels (preserves internal white fur/eyes!)
    const visited = new Uint8Array(w * h);
    const bgMask = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isWhiteBgPixel = (idx: number): boolean => {
      const o = idx * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      return minC >= 224 && maxC - minC <= 26;
    };

    const trySeed = (x: number, y: number) => {
      const idx = y * w + x;
      if (visited[idx]) return;
      visited[idx] = 1;
      if (isWhiteBgPixel(idx)) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      trySeed(x, 0);
      trySeed(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      trySeed(0, y);
      trySeed(w - 1, y);
    }

    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % w;
      const cy = (cur / w) | 0;
      const neighbors = [
        cx > 0 ? cur - 1 : -1,
        cx < w - 1 ? cur + 1 : -1,
        cy > 0 ? cur - w : -1,
        cy < h - 1 ? cur + w : -1,
      ];
      for (const n of neighbors) {
        if (n < 0 || visited[n]) continue;
        visited[n] = 1;
        if (isWhiteBgPixel(n)) {
          bgMask[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    // Apply alpha removal + gentle 1px anti-fringe feather along silhouette boundary
    for (let i = 0; i < w * h; i++) {
      if (bgMask[i]) {
        data[i * 4 + 3] = 0;
      }
    }
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (bgMask[idx]) continue;
        const touchesBg =
          bgMask[idx - 1] || bgMask[idx + 1] || bgMask[idx - w] || bgMask[idx + w];
        if (!touchesBg) continue;
        const o = idx * 4;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const lum = (r + g + b) / 3;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (lum > 208 && sat < 36) {
          const factor = Math.max(0, Math.min(1, (242 - lum) / 40));
          data[o + 3] = Math.round(data[o + 3] * factor);
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // Tight non-transparent bounding box crop
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return work;
  }

  const pad = 4;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;

  const cropped = document.createElement('canvas');
  cropped.width = cw;
  cropped.height = ch;
  const cctx = cropped.getContext('2d');
  if (cctx) {
    cctx.drawImage(work, minX, minY, cw, ch, 0, 0, cw, ch);
  }
  return cropped;
}

function pointToSegmentDistance(
  px: number,
  py: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return Math.hypot(px - x0, py - y0);
  const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / lenSq));
  return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
}

function compileMeshFromTexture(
  cacheKey: string,
  profile: PetRigProfile,
  textureCanvas: HTMLCanvasElement
): CompiledPetMesh {
  const texW = textureCanvas.width;
  const texH = textureCanvas.height;

  // Fit inside 240x240 stage with comfortable breathing margin & grounded feet at y = 218 - hoverLiftPx
  const maxStageW = 198;
  const maxStageH = 186;
  const stageScale = Math.min(maxStageW / Math.max(1, texW), maxStageH / Math.max(1, texH));
  const drawW = texW * stageScale;
  const drawH = texH * stageScale;
  const stageOffsetX = (PET_STAGE_DIM - drawW) * 0.5;
  const stageOffsetY = PET_GROUND_Y - profile.hoverLiftPx - drawH;

  // Map normalized [0..1] bone coordinates into 240x240 stage space
  const boneIndexMap = new Map<string, number>();
  profile.bones.forEach((b, idx) => boneIndexMap.set(b.id, idx));

  const stageBones = profile.bones.map((b) => {
    const x0 = stageOffsetX + b.x0 * drawW;
    const y0 = stageOffsetY + b.y0 * drawH;
    const x1 = stageOffsetX + b.x1 * drawW;
    const y1 = stageOffsetY + b.y1 * drawH;
    return {
      id: b.id,
      parentId: b.parentId,
      parentIdx: b.parentId ? (boneIndexMap.get(b.parentId) ?? -1) : -1,
      x0,
      y0,
      x1,
      y1,
      restLen: Math.hypot(x1 - x0, y1 - y0),
      restAngle: Math.atan2(y1 - y0, x1 - x0),
    };
  });

  // Sample alpha grid to keep only occupied cells (fast ~240-360 triangles!)
  const GRID_N = 18;
  const ctx = textureCanvas.getContext('2d', { willReadFrequently: true });
  const alphaData = ctx ? ctx.getImageData(0, 0, texW, texH).data : null;

  const cellHasInk = (gx: number, gy: number): boolean => {
    if (!alphaData) return true;
    const sx0 = Math.max(0, Math.floor((gx / GRID_N) * texW));
    const sy0 = Math.max(0, Math.floor((gy / GRID_N) * texH));
    const sx1 = Math.min(texW - 1, Math.ceil(((gx + 1) / GRID_N) * texW));
    const sy1 = Math.min(texH - 1, Math.ceil(((gy + 1) / GRID_N) * texH));
    const stepX = Math.max(1, Math.floor((sx1 - sx0) / 4));
    const stepY = Math.max(1, Math.floor((sy1 - sy0) / 4));
    for (let y = sy0; y <= sy1; y += stepY) {
      for (let x = sx0; x <= sx1; x += stepX) {
        if (alphaData[(y * texW + x) * 4 + 3] > 18) return true;
      }
    }
    return false;
  };

  const vertMap = new Int32Array((GRID_N + 1) * (GRID_N + 1)).fill(-1);
  const vertices: CompiledPetMesh['vertices'] = [];
  const rawIndices: number[] = [];

  const getOrAddVertex = (vx: number, vy: number): number => {
    const slot = vy * (GRID_N + 1) + vx;
    if (vertMap[slot] >= 0) return vertMap[slot];

    const u = vx / GRID_N;
    const v = vy / GRID_N;
    const bx = stageOffsetX + u * drawW;
    const by = stageOffsetY + v * drawH;

    // Top-4 bone Gaussian capsule LBS weights
    const scored: { idx: number; w: number }[] = [];
    for (let bi = 0; bi < profile.bones.length; bi++) {
      const bd = profile.bones[bi];
      const dist = pointToSegmentDistance(u, v, bd.x0, bd.y0, bd.x1, bd.y1);
      const r = Math.max(0.05, bd.radius);
      const gain = bd.weightGain ?? 1;
      const w = gain * Math.exp(-(dist * dist) / (2 * r * r)) + 0.0005;
      scored.push({ idx: bi, w });
    }
    scored.sort((a, b) => b.w - a.w);
    const top = scored.slice(0, 4);
    const wSum = top.reduce((s, item) => s + item.w, 0) || 1;

    const newIdx = vertices.length;
    vertices.push({
      bx,
      by,
      u,
      v,
      b0: top[0]?.idx ?? 0,
      b1: top[1]?.idx ?? 0,
      b2: top[2]?.idx ?? 0,
      b3: top[3]?.idx ?? 0,
      w0: (top[0]?.w ?? 1) / wSum,
      w1: (top[1]?.w ?? 0) / wSum,
      w2: (top[2]?.w ?? 0) / wSum,
      w3: (top[3]?.w ?? 0) / wSum,
    });
    vertMap[slot] = newIdx;
    return newIdx;
  };

  for (let gy = 0; gy < GRID_N; gy++) {
    for (let gx = 0; gx < GRID_N; gx++) {
      if (!cellHasInk(gx, gy)) continue;
      const i00 = getOrAddVertex(gx, gy);
      const i10 = getOrAddVertex(gx + 1, gy);
      const i01 = getOrAddVertex(gx, gy + 1);
      const i11 = getOrAddVertex(gx + 1, gy + 1);
      rawIndices.push(i00, i10, i11, i00, i11, i01);
    }
  }

  return {
    cacheKey,
    profile,
    textureCanvas,
    texW,
    texH,
    stageScale,
    stageOffsetX,
    stageOffsetY,
    stageBones,
    vertices,
    indices: new Uint16Array(rawIndices),
  };
}

// Global cache so every pet image is compiled ONCE and reused across Battle, PetShop, & Dojo!
const petMeshCache = new Map<string, CompiledPetMesh>();
const petMeshPromises = new Map<string, Promise<CompiledPetMesh | null>>();

export function getCachedPetMeshSync(cacheKey: string): CompiledPetMesh | null {
  return petMeshCache.get(cacheKey) ?? null;
}

export function loadCompiledPetMesh(
  imageUrl: string,
  profile: PetRigProfile
): Promise<CompiledPetMesh | null> {
  const cacheKey = `${profile.key}|${imageUrl}|${profile.removeWhiteBg ? 'wbg' : 'png'}`;
  const hit = petMeshCache.get(cacheKey);
  if (hit) return Promise.resolve(hit);

  const pending = petMeshPromises.get(cacheKey);
  if (pending) return pending;

  const task = new Promise<CompiledPetMesh | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      try {
        const tex = buildCroppedPetTexture(
          img,
          profile.removeWhiteBg,
          profile.nativeFacing === 'left'
        );
        const compiled = compileMeshFromTexture(cacheKey, profile, tex);
        petMeshCache.set(cacheKey, compiled);
        resolve(compiled);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });

  petMeshPromises.set(cacheKey, task);
  return task;
}

// ============================================================================
// 60 FPS VILLAGE-MONSTER PROCEDURAL BONE POSE SOLVER
// ============================================================================

const DEG = Math.PI / 180;

export interface PetFramePose {
  solvedBones: SolvedPetBone[];
  shadowScaleX: number;
  shadowOffsetX: number;
  globalAlpha: number;
}

export function solvePetSkeletonPose(
  mesh: CompiledPetMesh,
  animState: PetRigAnimState,
  timeSec: number,
  actionElapsedSec: number
): PetFramePose {
  const loco = mesh.profile.locomotion;
  const isAvian = loco === 'avian';
  const isHeavy = loco === 'heavy_quadruped';
  const isFeline = loco === 'feline';
  const isBiped = loco === 'biped_beast';

  // Root displacement & continuous local joint rotations (radians)
  let rootDx = 0;
  let rootDy = 0;
  let globalAlpha = 1;
  const rotDeg: Record<string, number> = {};
  const stretchX: Record<string, number> = {};
  const stretchY: Record<string, number> = {};

  const breathFreq = isHeavy ? 2.1 : isAvian ? 4.4 : isFeline ? 3.2 : isBiped ? 3.4 : 2.9;
  const breath = Math.sin(timeSec * breathFreq);
  const breathCos = Math.cos(timeSec * breathFreq);
  const tailWaveA = Math.sin(timeSec * (isFeline ? 4.2 : 3.6));
  const tailWaveB = Math.sin(timeSec * (isFeline ? 4.2 : 3.6) - 1.05);

  if (animState === 'dead') {
    rootDy = isAvian ? 18 : 10;
    rotDeg.spineMid = -10;
    rotDeg.chest = 8;
    rotDeg.neck = 14;
    rotDeg.head = 16;
    rotDeg.tail1 = 18;
    rotDeg.tail2 = 14;
    rotDeg.wingNear = 28;
    rotDeg.wingNearOuter = 20;
    rotDeg.wingFar = 22;
    globalAlpha = 0.52;
  } else if (animState === 'walk' || animState === 'run') {
    const isRun = animState === 'run';
    if (isAvian) {
      // AVIAN (Taka, Buru, Karasu Biksu): Sweeping aerodynamic wingbeats + soaring lift
      const freq = isRun ? 13.0 : 8.6;
      const p = timeSec * freq;
      const flap = Math.sin(p);
      const flapLag = Math.sin(p - 0.78);
      const downStroke = Math.max(0, -flap);

      rootDx = isRun ? 7 + flap * 2.5 : 3 + flap * 1.4;
      rootDy = (isRun ? -12 : -7) - flap * (isRun ? 9.5 : 6.2);

      rotDeg.spineMid = (isRun ? 12 : 6) + flap * 4.5;
      rotDeg.chest = (isRun ? 7 : 4) - flap * 3.8;
      rotDeg.neck = -(isRun ? 8 : 4) + flap * 2.5;
      rotDeg.head = -(isRun ? 10 : 6) - flap * 2.8;
      rotDeg.spineBase = (isRun ? 6 : 3) + flapLag * 4;
      rotDeg.tail1 = (isRun ? 14 : 8) + flapLag * 14;

      const wingAmp = isRun ? 42 : 32;
      rotDeg.wingNear = flap * wingAmp - (isRun ? 8 : 4);
      rotDeg.wingNearOuter = flapLag * (wingAmp + 6);
      rotDeg.wingFar = -flap * (wingAmp * 0.84) + (isRun ? 6 : 3);
      rotDeg.wingFarOuter = -flapLag * (wingAmp * 0.9);
      // Tuck talons cleanly under torso while soaring/diving
      rotDeg.hindLegNear = (isRun ? 28 : 18) - downStroke * 10;

      stretchX.chest = 1 + (isRun ? 0.05 : 0.025) + downStroke * 0.03;
      stretchY.chest = 1 - downStroke * 0.025;
    } else if (isHeavy) {
      // HEAVY QUADRUPED (Genbu): Weighty armored march / charging stomp with shell sway
      const freq = isRun ? 9.8 : 6.2;
      const p = timeSec * freq;
      const sA = Math.sin(p);
      const sB = Math.sin(p + Math.PI);
      const stomp = Math.abs(Math.cos(p));
      const amp = isRun ? 1.38 : 1.0;

      rootDx = isRun ? 6 + stomp * 2.5 : 2 + stomp * 1.2;
      rootDy = -stomp * (isRun ? 5.2 : 3.0) + (isRun ? 1.5 : 0.6);

      rotDeg.spineMid = (isRun ? 4 : 1.5) + sA * 3.4 * amp;
      rotDeg.chest = sB * 3.0 * amp;
      rotDeg.neck = (isRun ? 6 : 2.5) - sA * 2.5;
      rotDeg.head = (isRun ? 5 : 2) + Math.sin(p * 2) * 2.8;
      rotDeg.spineBase = -sA * 2.8 * amp;
      rotDeg.tail1 = Math.sin(p - 0.6) * (isRun ? 12 : 8);

      rotDeg.frontLegNear = sA * 22 * amp;
      rotDeg.frontLegNearLower = Math.max(0, -sA) * 22 * amp - Math.max(0, sA) * 8;
      rotDeg.frontLegFar = sB * 20 * amp;
      rotDeg.hindLegNear = sB * 21 * amp;
      rotDeg.hindLegNearLower = Math.max(0, -sB) * 20 * amp;

      stretchX.spineMid = 1 + stomp * 0.028 * amp;
      stretchY.spineMid = 1 - stomp * 0.022 * amp;
    } else if (isFeline) {
      // FELINE (Kuro): Low-slung stalking prowl -> coiled full-stretch panther sprint
      const freq = isRun ? 14.8 : 9.2;
      const p = timeSec * freq;
      const sA = Math.sin(p);
      const sB = Math.sin(p + (isRun ? 0.72 : Math.PI));
      const bound = Math.sin(p * (isRun ? 1 : 2));
      const amp = isRun ? 1.48 : 1.0;

      rootDx = isRun ? 8 + Math.cos(p) * 3.5 : 2.5 + Math.cos(p) * 1.2;
      rootDy = (isRun ? -4 : 2.5) - Math.abs(bound) * (isRun ? 7.8 : 3.2);

      rotDeg.spineMid = (isRun ? 7 : 3) + Math.sin(p - 0.4) * (isRun ? 10 : 5);
      rotDeg.chest = (isRun ? 6 : 2.5) - Math.sin(p) * (isRun ? 8 : 4.5);
      rotDeg.neck = -(isRun ? 9 : 4) + Math.sin(p + 0.5) * 3.5;
      rotDeg.head = -(isRun ? 6 : 3) - Math.sin(p) * 3;
      rotDeg.spineBase = -Math.sin(p - 0.8) * (isRun ? 11 : 5);
      // Expressive S-curve balancing whip tail
      rotDeg.tail1 = (isRun ? -16 : -6) + Math.sin(p - 0.5) * (isRun ? 22 : 16);
      rotDeg.tail2 = (isRun ? -18 : -8) + Math.sin(p - 1.35) * (isRun ? 28 : 20);

      rotDeg.frontLegNear = sA * 29 * amp;
      rotDeg.frontLegNearLower = Math.max(0, sA) * 26 * amp - Math.max(0, -sA) * 10;
      rotDeg.frontLegFar = sB * 27 * amp;
      rotDeg.hindLegNear = -sB * 30 * amp;
      rotDeg.hindLegNearLower = Math.max(0, sB) * 26 * amp;

      stretchX.chest = 1 + (isRun ? 0.065 : 0.025) + Math.cos(p) * (isRun ? 0.035 : 0.015);
      stretchY.chest = 1 - (isRun ? 0.03 : 0.01);
    } else if (isBiped) {
      // BIPED BEAST (Mikan Tanuki, Miko Kitsune): Lively bouncy two-legged ninja hop-trot
      const freq = isRun ? 14.2 : 10.2;
      const p = timeSec * freq;
      const sA = Math.sin(p);
      const sB = Math.sin(p + Math.PI);
      const hop = Math.abs(Math.sin(p));
      const amp = isRun ? 1.36 : 1.0;

      rootDx = isRun ? 6 + hop * 2.5 : 2 + hop * 1.4;
      rootDy = -hop * (isRun ? 11.5 : 7.8);

      rotDeg.spineMid = (isRun ? 10 : 5) + sA * 4.5 * amp;
      rotDeg.chest = (isRun ? 6 : 3) - sA * 4.0 * amp;
      rotDeg.head = -(isRun ? 7 : 3) + Math.sin(p * 2) * 3.8 + sA * 3;
      rotDeg.tail1 = -(isRun ? 14 : 8) + Math.sin(p - 0.6) * (isRun ? 22 : 16);

      // Counter-swinging front arms + bouncy alternating legs
      rotDeg.frontLegNear = sB * 26 * amp - (isRun ? 12 : 4);
      rotDeg.frontLegFar = sA * 24 * amp - (isRun ? 10 : 4);
      rotDeg.hindLegNear = sA * 28 * amp;
      rotDeg.hindLegFar = sB * 28 * amp;

      stretchX.spineMid = 1 + (1 - hop) * 0.04;
      stretchY.spineMid = 1 + hop * 0.055 - (1 - hop) * 0.03;
    } else {
      // QUADRUPED (Inumaru, Kitsune): Diagonal 4-leg trot (walk) / bounding gallop (run)
      const freq = isRun ? 14.4 : 9.6;
      const p = timeSec * freq;
      const sA = Math.sin(p);
      const sB = Math.sin(p + (isRun ? 0.78 : Math.PI));
      const sHindNear = Math.sin(p + (isRun ? Math.PI : Math.PI));
      const sHindFar = Math.sin(p + (isRun ? Math.PI + 0.78 : 0));
      const bounce = isRun ? Math.abs(Math.sin(p)) : Math.abs(Math.sin(p));
      const amp = isRun ? 1.42 : 1.0;

      rootDx = isRun ? 7 + Math.cos(p) * 3 : 2 + Math.cos(p) * 1.2;
      rootDy = -bounce * (isRun ? 9.5 : 5.4);

      rotDeg.spineMid = (isRun ? 6 : 2.5) + Math.sin(p - 0.35) * (isRun ? 9 : 4.5);
      rotDeg.chest = (isRun ? 5 : 2) - Math.sin(p) * (isRun ? 7 : 3.8);
      rotDeg.neck = -(isRun ? 7 : 3) + Math.sin(p + 0.4) * 4;
      rotDeg.head = -(isRun ? 5 : 2) - Math.sin(p) * 3.5;
      rotDeg.spineBase = -Math.sin(p - 0.75) * (isRun ? 9 : 4.5);
      // Streaming tail whip wave
      rotDeg.tail1 = -(isRun ? 16 : 8) + Math.sin(p - 0.5) * (isRun ? 20 : 15);
      rotDeg.tail2 = -(isRun ? 20 : 10) + Math.sin(p - 1.25) * (isRun ? 26 : 19);

      rotDeg.frontLegNear = sA * 27 * amp;
      rotDeg.frontLegNearLower = Math.max(0, sA) * 26 * amp - Math.max(0, -sA) * 10;
      rotDeg.frontLegFar = sB * 25 * amp;
      rotDeg.frontLegFarLower = Math.max(0, sB) * 24 * amp - Math.max(0, -sB) * 10;
      rotDeg.hindLegNear = sHindNear * 28 * amp;
      rotDeg.hindLegNearLower = Math.max(0, -sHindNear) * 24 * amp;
      rotDeg.hindLegFar = sHindFar * 26 * amp;
      rotDeg.hindLegFarLower = Math.max(0, -sHindFar) * 22 * amp;

      stretchX.chest = 1 + (isRun ? 0.055 : 0.025) + Math.cos(p) * 0.025;
      stretchY.chest = 1 - bounce * (isRun ? 0.03 : 0.015);
    }
  } else if (animState === 'backhop') {
    // Crisp aerial parabolic retreat pose tailored by pet locomotion
    const p = Math.min(1, actionElapsedSec / 0.32);
    const arc = Math.sin(p * Math.PI);
    if (isAvian) {
      // Air-brake wing flare back-swoop
      rootDx = -arc * 10;
      rootDy = -arc * 12;
      rotDeg.spineMid = -16 * arc;
      rotDeg.chest = -12 * arc;
      rotDeg.head = 10 * arc;
      rotDeg.tail1 = 22 * arc;
      rotDeg.wingNear = -36 * arc;
      rotDeg.wingNearOuter = -28 * arc;
      rotDeg.wingFar = 30 * arc;
      rotDeg.wingFarOuter = 24 * arc;
      rotDeg.hindLegNear = -18 * arc;
    } else if (isHeavy) {
      rootDx = -arc * 8;
      rootDy = -arc * 6;
      rotDeg.spineMid = -8 * arc;
      rotDeg.head = 6 * arc;
      rotDeg.frontLegNear = 18 * arc;
      rotDeg.hindLegNear = -16 * arc;
    } else {
      rootDx = -arc * 12;
      rootDy = -arc * 11;
      rotDeg.spineMid = -13 * arc;
      rotDeg.chest = -8 * arc;
      rotDeg.head = 12 * arc;
      rotDeg.tail1 = -24 * arc;
      rotDeg.tail2 = -20 * arc;
      rotDeg.frontLegNear = 28 * arc;
      rotDeg.frontLegNearLower = -24 * arc;
      rotDeg.frontLegFar = 22 * arc;
      rotDeg.hindLegNear = -26 * arc;
      rotDeg.hindLegNearLower = 22 * arc;
      rotDeg.hindLegFar = -20 * arc;
    }
  } else if (animState === 'attack') {
    // 0.65s punchy species-tuned attack strike: coil -> explosive strike -> follow-through
    const cycle = (actionElapsedSec % 0.68) / 0.68;
    const coil = cycle < 0.28 ? Math.sin((cycle / 0.28) * Math.PI) : 0;
    const lunge = cycle >= 0.24 && cycle < 0.72 ? Math.sin(((cycle - 0.24) / 0.48) * Math.PI) : 0;

    if (isAvian) {
      // Avian power-dive slash: fold wings tightly -> explosive forward wing & talon cleave!
      rootDx = -coil * 12 + lunge * 30;
      rootDy = -coil * 14 + lunge * 6;
      rotDeg.spineMid = -coil * 14 + lunge * 20;
      rotDeg.chest = -coil * 10 + lunge * 16;
      rotDeg.neck = -coil * 6 + lunge * 14;
      rotDeg.head = -coil * 6 + lunge * 16;
      rotDeg.tail1 = -coil * 14 + lunge * 24;
      rotDeg.wingNear = -coil * 42 + lunge * 48;
      rotDeg.wingNearOuter = -coil * 36 + lunge * 42;
      rotDeg.wingFar = coil * 34 - lunge * 40;
      rotDeg.wingFarOuter = coil * 28 - lunge * 32;
      rotDeg.hindLegNear = coil * 22 - lunge * 38;
      stretchX.chest = 1 + lunge * 0.1;
    } else if (isHeavy) {
      // Armored Genbu shell-ram: lower head & brace -> thunderous shell/head bash!
      rootDx = -coil * 10 + lunge * 24;
      rootDy = coil * 6 - lunge * 4;
      rotDeg.spineMid = -coil * 7 + lunge * 14;
      rotDeg.chest = -coil * 5 + lunge * 12;
      rotDeg.neck = -coil * 4 + lunge * 16;
      rotDeg.head = -coil * 6 + lunge * 18;
      rotDeg.frontLegNear = coil * 24 - lunge * 30;
      rotDeg.frontLegFar = coil * 18 - lunge * 24;
      rotDeg.hindLegNear = -coil * 20 + lunge * 26;
      stretchX.spineMid = 1 - coil * 0.05 + lunge * 0.09;
      stretchY.spineMid = 1 + coil * 0.05 - lunge * 0.06;
    } else if (isBiped) {
      // Biped beast energetic spring-leap strike with swinging arms!
      rootDx = -coil * 12 + lunge * 26;
      rootDy = coil * 8 - lunge * 14;
      rotDeg.spineMid = -coil * 12 + lunge * 18;
      rotDeg.chest = -coil * 10 + lunge * 14;
      rotDeg.head = -coil * 8 + lunge * 12;
      rotDeg.tail1 = -coil * 18 - lunge * 24;
      rotDeg.frontLegNear = coil * 34 - lunge * 48;
      rotDeg.frontLegFar = -coil * 24 + lunge * 32;
      rotDeg.hindLegNear = -coil * 22 + lunge * 28;
      rotDeg.hindLegFar = coil * 18 - lunge * 24;
      stretchX.chest = 1 + lunge * 0.07;
      stretchY.spineMid = 1 - coil * 0.06 + lunge * 0.06;
    } else {
      // Quadruped (Inumaru/Kitsune) & Feline (Kuro) razor fang/claw pounce
      const fBoost = isFeline ? 1.18 : 1.0;
      rootDx = -coil * 14 * fBoost + lunge * 30 * fBoost;
      rootDy = coil * 7 - lunge * (isFeline ? 11 : 9);

      rotDeg.spineMid = -coil * 10 * fBoost + lunge * 12 * fBoost;
      rotDeg.chest = -coil * 8 + lunge * 11 * fBoost;
      rotDeg.neck = -coil * 6 + lunge * 13;
      rotDeg.head = -coil * 5 + lunge * 15;
      rotDeg.spineBase = coil * 8 - lunge * 11;
      rotDeg.tail1 = -coil * 16 - lunge * 24;
      rotDeg.tail2 = -coil * 20 - lunge * 28;

      rotDeg.frontLegNear = coil * 24 - lunge * 40 * fBoost;
      rotDeg.frontLegNearLower = -coil * 18 + lunge * 20;
      rotDeg.frontLegFar = coil * 18 - lunge * 30;
      rotDeg.hindLegNear = -coil * 18 + lunge * 28;
      rotDeg.hindLegNearLower = coil * 16 - lunge * 18;

      stretchX.chest = 1 + lunge * 0.09;
      stretchY.chest = 1 - lunge * 0.04;
    }
  } else if (animState === 'cast') {
    const pulse = Math.sin(timeSec * 9.2);
    const swell = 0.5 + 0.5 * Math.sin(Math.min(1, actionElapsedSec / 0.34) * Math.PI * 0.5);

    if (isAvian) {
      rootDy = -16 * swell + pulse * 3.5;
      rotDeg.spineMid = -12 * swell + pulse * 2.5;
      rotDeg.chest = -10 * swell + pulse * 2.8;
      rotDeg.neck = -14 * swell;
      rotDeg.head = -16 * swell + pulse * 3.5;
      rotDeg.tail1 = 18 * swell + pulse * 10;
      rotDeg.wingNear = -32 * swell + pulse * 18;
      rotDeg.wingNearOuter = -26 * swell + pulse * 16;
      rotDeg.wingFar = 28 * swell - pulse * 16;
      rotDeg.wingFarOuter = 22 * swell - pulse * 14;
    } else if (isHeavy) {
      rootDy = -4 * swell + pulse * 1.6;
      rotDeg.spineMid = -8 * swell + pulse * 2.0;
      rotDeg.chest = -10 * swell;
      rotDeg.neck = -16 * swell;
      rotDeg.head = -18 * swell + pulse * 3.2;
      rotDeg.frontLegNear = -16 * swell;
      rotDeg.frontLegFar = -12 * swell;
      stretchX.spineMid = 1.07 + pulse * 0.03;
      stretchY.spineMid = 1.05 - pulse * 0.02;
    } else if (isBiped) {
      rootDy = -10 * swell + pulse * 3.0;
      rotDeg.spineMid = -10 * swell + pulse * 2.5;
      rotDeg.chest = -8 * swell;
      rotDeg.head = -12 * swell + pulse * 3.5;
      rotDeg.frontLegNear = -38 * swell + pulse * 12;
      rotDeg.frontLegFar = 34 * swell - pulse * 12;
      rotDeg.tail1 = -22 * swell + tailWaveA * 18;
    } else {
      rootDy = -9 * swell + pulse * 2.6;
      rotDeg.spineMid = -12 * swell + pulse * 2.2;
      rotDeg.chest = -11 * swell + pulse * 2.5;
      rotDeg.neck = -14 * swell;
      rotDeg.head = -16 * swell + pulse * 3.2;
      rotDeg.tail1 = -22 * swell + tailWaveA * 16;
      rotDeg.tail2 = -26 * swell + tailWaveB * 20;
      rotDeg.frontLegNear = -24 * swell + pulse * 6;
      rotDeg.frontLegFar = -18 * swell - pulse * 5;
    }
    stretchX.chest = 1.07 + pulse * 0.03;
    stretchY.chest = 1.06 - pulse * 0.02;
  } else if (animState === 'hit') {
    const p = Math.min(1, actionElapsedSec / 0.38);
    const shock = Math.sin(p * Math.PI);
    rootDx = -shock * 18;
    rootDy = -shock * 5;
    rotDeg.spineMid = -shock * 14;
    rotDeg.chest = -shock * 10;
    rotDeg.head = -shock * 16;
    rotDeg.tail1 = shock * 22;
    rotDeg.frontLegNear = -shock * 22;
    rotDeg.wingNear = shock * 26;
  } else if (animState === 'dodge') {
    const p = Math.min(1, actionElapsedSec / 0.42);
    const leap = Math.sin(p * Math.PI);
    rootDx = -leap * 24;
    rootDy = -leap * 12;
    rotDeg.spineMid = -leap * 10;
    rotDeg.head = leap * 8;
    rotDeg.tail1 = -leap * 24;
    rotDeg.frontLegNear = leap * 24;
    rotDeg.hindLegNear = -leap * 22;
    globalAlpha = 0.72;
  } else if (animState === 'win') {
    const hop = Math.abs(Math.sin(timeSec * 5.2));
    rootDy = -hop * 10;
    rotDeg.spineMid = -6 * hop;
    rotDeg.head = -8 * hop + Math.sin(timeSec * 6) * 4;
    rotDeg.tail1 = Math.sin(timeSec * 10) * 20;
    rotDeg.tail2 = Math.sin(timeSec * 10 - 0.8) * 24;
    rotDeg.wingNear = -16 * hop + Math.sin(timeSec * 8) * 14;
    rotDeg.wingFar = 14 * hop - Math.sin(timeSec * 8) * 12;
  } else {
    // IDLE: Living Village-Monster organic idle motion!
    if (isAvian) {
      const flap = Math.sin(timeSec * 5.6);
      const flapLag = Math.sin(timeSec * 5.6 - 0.75);
      rootDy = -flap * 6.5;
      rotDeg.spineMid = flap * 2.5;
      rotDeg.chest = -flap * 2.2;
      rotDeg.neck = flap * 2.5;
      rotDeg.head = -flap * 3.8 + Math.sin(timeSec * 1.9) * 3.5;
      rotDeg.tail1 = flapLag * 10;
      rotDeg.wingNear = flap * 22;
      rotDeg.wingNearOuter = flapLag * 24;
      rotDeg.wingFar = -flap * 18;
      rotDeg.wingFarOuter = -flapLag * 20;
      rotDeg.hindLegNear = -flap * 9;
      stretchY.chest = 1 + breath * 0.03;
    } else if (isBiped) {
      rootDy = breath * 2.8;
      rotDeg.spineMid = breath * 2.4;
      rotDeg.chest = -breath * 2.8;
      rotDeg.head = -breath * 3.4 + Math.sin(timeSec * 1.7) * 4.0;
      rotDeg.tail1 = tailWaveA * 14;
      rotDeg.frontLegNear = -breath * 4.2;
      rotDeg.frontLegFar = breath * 3.6;
      stretchX.chest = 1 + breath * 0.03;
      stretchY.chest = 1 - breath * 0.02;
    } else {
      const amp = isHeavy ? 0.65 : isFeline ? 1.15 : 1.0;
      rootDy = breath * (isHeavy ? 1.8 : 2.6);
      rotDeg.spineMid = breath * 2.2 * amp;
      rotDeg.chest = -breath * 3.2 * amp;
      rotDeg.neck = breathCos * 3.0 * amp;
      rotDeg.head = -breath * 3.6 * amp + Math.sin(timeSec * 1.3) * 3.2;
      rotDeg.spineBase = -breath * 1.8 * amp;
      rotDeg.tail1 = tailWaveA * (isHeavy ? 8 : 14);
      rotDeg.tail2 = tailWaveB * (isHeavy ? 10 : 20);
      // Subtle grounded knee/ankle weight shift (keeps paws planted!)
      rotDeg.frontLegNear = -breath * 3.4 * amp;
      rotDeg.frontLegNearLower = breath * 4.2 * amp;
      rotDeg.frontLegFar = breath * 2.6 * amp;
      rotDeg.hindLegNear = breath * 3.0 * amp;
      rotDeg.hindLegNearLower = -breath * 3.8 * amp;
      stretchX.chest = 1 + breath * 0.032 * amp;
      stretchY.chest = 1 - breath * 0.022 * amp;
      stretchX.spineMid = 1 + breath * 0.024 * amp;
    }
  }

  // Forward Kinematics (FK) chain solve matching compiled bone hierarchy
  const solved: SolvedPetBone[] = new Array(mesh.stageBones.length);
  for (let i = 0; i < mesh.stageBones.length; i++) {
    const b = mesh.stageBones[i];
    const localDelta = (rotDeg[b.id] ?? 0) * DEG;
    const sx = stretchX[b.id] ?? 1;
    const sy = stretchY[b.id] ?? 1;

    if (b.parentIdx < 0) {
      solved[i] = {
        id: b.id,
        bindX0: b.x0,
        bindY0: b.y0,
        worldX0: b.x0 + rootDx,
        worldY0: b.y0 + rootDy,
        deltaRad: localDelta,
        scaleX: sx,
        scaleY: sy,
      };
    } else {
      const parent = solved[b.parentIdx];
      const cosP = Math.cos(parent.deltaRad);
      const sinP = Math.sin(parent.deltaRad);
      const rx = (b.x0 - parent.bindX0) * parent.scaleX;
      const ry = (b.y0 - parent.bindY0) * parent.scaleY;
      const wx0 = parent.worldX0 + rx * cosP - ry * sinP;
      const wy0 = parent.worldY0 + rx * sinP + ry * cosP;
      solved[i] = {
        id: b.id,
        bindX0: b.x0,
        bindY0: b.y0,
        worldX0: wx0,
        worldY0: wy0,
        deltaRad: parent.deltaRad + localDelta,
        scaleX: sx,
        scaleY: sy,
      };
    }
  }

  const lift = Math.max(0, -rootDy + mesh.profile.hoverLiftPx * 0.5);
  return {
    solvedBones: solved,
    shadowScaleX: Math.max(0.72, 1 - lift * 0.008),
    shadowOffsetX: rootDx * 0.85,
    globalAlpha,
  };
}

// ============================================================================
// ZERO-SEAM CANVAS2D LINEAR BLEND SKINNING (LBS) TRIANGLE RENDERER
// ============================================================================

export function renderSkinnedPetCanvas(
  ctx: CanvasRenderingContext2D,
  mesh: CompiledPetMesh,
  pose: PetFramePose,
  pixelW: number,
  pixelH: number,
  options: {
    facing: 'right' | 'left';
    hitFlash?: boolean;
    silhouetteMode?: boolean;
    evolved?: boolean;
    auraColor?: string;
    drawGroundShadow?: boolean;
  }
): void {
  const verts = mesh.vertices;
  const idx = mesh.indices;
  const bones = pose.solvedBones;

  // Precompute bone sin/cos
  const bCos = new Float32Array(bones.length);
  const bSin = new Float32Array(bones.length);
  for (let i = 0; i < bones.length; i++) {
    bCos[i] = Math.cos(bones[i].deltaRad);
    bSin[i] = Math.sin(bones[i].deltaRad);
  }

  // Deform all vertices via Top-4 Bone LBS
  const posX = new Float32Array(verts.length);
  const posY = new Float32Array(verts.length);

  for (let i = 0; i < verts.length; i++) {
    const v = verts[i];
    let ox = 0;
    let oy = 0;

    const addBone = (bi: number, w: number) => {
      if (w <= 0.0001) return;
      const b = bones[bi];
      const dx = (v.bx - b.bindX0) * b.scaleX;
      const dy = (v.by - b.bindY0) * b.scaleY;
      const tx = b.worldX0 + dx * bCos[bi] - dy * bSin[bi];
      const ty = b.worldY0 + dx * bSin[bi] + dy * bCos[bi];
      ox += tx * w;
      oy += ty * w;
    };

    addBone(v.b0, v.w0);
    addBone(v.b1, v.w1);
    addBone(v.b2, v.w2);
    addBone(v.b3, v.w3);

    posX[i] = ox;
    posY[i] = oy;
  }

  const sx = pixelW / PET_STAGE_DIM;
  const sy = pixelH / PET_STAGE_DIM;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, pixelW, pixelH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Mirror horizontally if facing LEFT (canonical mesh faces RIGHT)
  if (options.facing === 'left') {
    ctx.translate(pixelW, 0);
    ctx.scale(-1, 1);
  }

  // Grounded elliptical shadow locked flush under the pet
  if (options.drawGroundShadow !== false) {
    ctx.save();
    ctx.fillStyle = `rgba(12, 10, 18, ${(0.44 * pose.globalAlpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(
      (PET_STAGE_DIM * 0.5 + pose.shadowOffsetX) * sx,
      PET_GROUND_Y * sy,
      68 * pose.shadowScaleX * sx,
      13 * pose.shadowScaleX * sy,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  ctx.globalAlpha = pose.globalAlpha;

  const tex = mesh.textureCanvas;
  const tw = mesh.texW;
  const th = mesh.texH;

  // Render textured affine triangles with 0.65px outward crack-prevention expansion
  for (let t = 0; t < idx.length; t += 3) {
    const i0 = idx[t];
    const i1 = idx[t + 1];
    const i2 = idx[t + 2];

    const x0 = posX[i0] * sx;
    const y0 = posY[i0] * sy;
    const x1 = posX[i1] * sx;
    const y1 = posY[i1] * sy;
    const x2 = posX[i2] * sx;
    const y2 = posY[i2] * sy;

    const u0 = verts[i0].u * tw;
    const v0 = verts[i0].v * th;
    const u1 = verts[i1].u * tw;
    const v1 = verts[i1].v * th;
    const u2 = verts[i2].u * tw;
    const v2 = verts[i2].v * th;

    const det = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1);
    if (Math.abs(det) < 1e-4) continue;

    const cx = (x0 + x1 + x2) / 3;
    const cy = (y0 + y1 + y2) / 3;
    const expand = (px: number, py: number): [number, number] => {
      const dx = px - cx;
      const dy = py - cy;
      const len = Math.hypot(dx, dy) || 1;
      return [px + (dx / len) * 0.7, py + (dy / len) * 0.7];
    };
    const [ex0, ey0] = expand(x0, y0);
    const [ex1, ey1] = expand(x1, y1);
    const [ex2, ey2] = expand(x2, y2);

    const a = (x0 * (v1 - v2) + x1 * (v2 - v0) + x2 * (v0 - v1)) / det;
    const b = (y0 * (v1 - v2) + y1 * (v2 - v0) + y2 * (v0 - v1)) / det;
    const c = (x0 * (u2 - u1) + x1 * (u0 - u2) + x2 * (u1 - u0)) / det;
    const d = (y0 * (u2 - u1) + y1 * (u0 - u2) + y2 * (u1 - u0)) / det;
    const e =
      (x0 * (u1 * v2 - u2 * v1) + x1 * (u2 * v0 - u0 * v2) + x2 * (u0 * v1 - u1 * v0)) / det;
    const f =
      (y0 * (u1 * v2 - u2 * v1) + y1 * (u2 * v0 - u0 * v2) + y2 * (u0 * v1 - u1 * v0)) / det;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex0, ey0);
    ctx.lineTo(ex1, ey1);
    ctx.lineTo(ex2, ey2);
    ctx.closePath();
    ctx.clip();
    // Respect horizontal mirror transform if facing LEFT
    if (options.facing === 'left') {
      ctx.setTransform(-a, b, -c, d, pixelW - e, f);
    } else {
      ctx.setTransform(a, b, c, d, e, f);
    }
    ctx.drawImage(tex, 0, 0);
    ctx.restore();
  }

  // Hit flash / Silhouette overlays clipped strictly to pet pixels
  if (options.silhouetteMode) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(15, 20, 31, 0.94)';
    ctx.fillRect(0, 0, pixelW, pixelH);
  } else if (options.hitFlash) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255, 252, 240, 0.80)';
    ctx.fillRect(0, 0, pixelW, pixelH);
  }

  ctx.restore();
}
