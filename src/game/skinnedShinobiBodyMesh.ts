import {
  getCasTorsoSpriteByPlateSync,
  getCasTorsoSpriteSync,
  preloadCasEquipmentAtlases,
  resolveCasShopTorsoEntry,
  type CasSpriteSliceSpec,
} from './casEquipmentAtlas';
import type {
  AttachmentDebugNode,
  BoneDebugNode,
  CharacterFacing,
  ComponentBoundsDebug,
  DynamicRenderLayerId,
  RigDebugSnapshot,
} from '../character/core/ModularCharacterFramework';
import { getWeaponGripConfig } from '../character/core/ModularCharacterFramework';
import type { ArmorStyleType, Gender, WeaponVisualStyle } from './types';

/**
 * ============================================================================
 * PURE TORSO-CORE + SPLIT-LIMB SUMI-E SHINOBI SKELETAL ENGINE (6.5-HEAD)
 * ============================================================================
 * Powered by 6 dedicated pure sleeveless/armless/legless/headless sumi-e torso
 * plates (ZERO painted arms, ZERO ghost hands, ZERO static legs!) paired with
 * mathematically calibrated 6.5-head athletic 2-bone articulated limbs:
 *
 *  - Exact 3/4 Right-Facing Anatomical Polarity:
 *      · Arm_Near (Camera-facing): LEFT armhole (`u ~ 0.25–0.30`), Z above torso
 *      · Arm_Far (Opponent-facing): RIGHT armhole (`u ~ 0.70–0.76`), Z behind torso
 *      · Leg_Near (Front-depth): LEFT hip (`u ~ 0.35–0.38`)
 *      · Leg_Far (Far-depth): RIGHT hip (`u ~ 0.62–0.66`)
 *  - Unified Neck-Aligned Scaling (`NECK_STAGE_Y = 66`):
 *      Every template aligns Neck (`y=66`), Shoulders (`y=82–86`), Hips (`y=134`),
 *      and Sandal Soles (`y=240`) identically across all 6 silhouettes!
 *  - Outputs full `RigDebugSnapshot` (formal bone hierarchy + attachment sockets
 *    + bounding boxes) for the Interactive Rig Debugger & Combat Prototype.
 */

export type ShinobiBodyTemplateId =
  | 'genin_tactical'
  | 'haori_coat'
  | 'anbu_stealth'
  | 'samurai_armor'
  | 'akatsuki_cloak'
  | 'kunoichi_tactical';

export type FootLockMode = 'grounded' | 'sprint' | 'airborne';

export interface ShinobiBodyBoneDef {
  id: string;
  parentId: string | null;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  radius: number;
  weightGain?: number;
}

export interface ShinobiBodyTemplateProfile {
  id: ShinobiBodyTemplateId;
  /** Mirrors raw source plate horizontally so canonical torso ALWAYS faces 3/4 RIGHT */
  mirrorToRight: boolean;
  /** Rendered height of the pure torso plate in 256x256 canonical stage space */
  torsoDrawHeight: number;
  /** Fine horizontal proportion multiplier to keep torso crisp and athletic (never oversized) */
  torsoWidthScale?: number;
  /** Normalized [0..1] cropped-space anchor for head/neck socket (aligned to SHINOBI_NECK_STAGE_Y) */
  neckAnchor: { x: number; y: number };
  /** Normalized [0..1] cropped-space anchor for upper spine back-item socket */
  backAnchor: { x: number; y: number };
  /**
   * 3/4 Right-Facing Shoulder & Hip Sockets in normalized [0..1] cropped torso space:
   *  - frontShoulder = NEAR (camera-facing) armhole on the LEFT side of the torso!
   *  - rearShoulder  = FAR (opponent-facing) armhole on the RIGHT side of the torso!
   *  - frontHip      = NEAR hip on LEFT (`u ~ 0.35–0.38`)
   *  - rearHip       = FAR hip on RIGHT (`u ~ 0.62–0.66`)
   */
  frontShoulderAnchor: { x: number; y: number };
  rearShoulderAnchor: { x: number; y: number };
  frontHipAnchor: { x: number; y: number };
  rearHipAnchor: { x: number; y: number };
  stageBiasX: number;
  weaponScale: number;
  /** Sleeve silhouette type for harmonized sumi-e athletic split arms */
  sleeveStyle: 'fitted' | 'haori_wide' | 'cloak_wide' | 'armored' | 'tactical';
  /** Trouser silhouette type for harmonized sumi-e split legs */
  trouserStyle: 'shinobi' | 'hakama' | 'armored' | 'stealth';
  /** True when the pure torso plate already has high-detail chest armor / vest pockets painted */
  hasDetailedPaintedChest: boolean;
  /** True for coats/cloaks/tunics whose lower hem naturally drapes over upper thighs */
  isLongGarment: boolean;
  /** 5 torso/cloth bones driving the pure torso LBS mesh */
  bones: ShinobiBodyBoneDef[];
}

export interface CompiledShinobiBodyMesh {
  templateId: ShinobiBodyTemplateId;
  plateKey: string;
  profile: ShinobiBodyTemplateProfile;
  baseCroppedCanvas: HTMLCanvasElement;
  baseImageData: ImageData;
  texW: number;
  texH: number;
  stageScale: number;
  stageOffsetX: number;
  stageOffsetY: number;
  drawW: number;
  drawH: number;
  neckBindX: number;
  neckBindY: number;
  backBindX: number;
  backBindY: number;
  frontShoulderBindX: number;
  frontShoulderBindY: number;
  rearShoulderBindX: number;
  rearShoulderBindY: number;
  frontHipBindX: number;
  frontHipBindY: number;
  rearHipBindX: number;
  rearHipBindY: number;
  stageBones: {
    id: string;
    parentId: string | null;
    parentIdx: number;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  }[];
  boneIdxById: Record<string, number>;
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

export interface SolvedShinobiBodyBone {
  id: string;
  bindX0: number;
  bindY0: number;
  worldX0: number;
  worldY0: number;
  deltaRad: number;
  scaleX: number;
  scaleY: number;
}

export interface DynamicBoneSocket {
  x: number;
  y: number;
  rad: number;
  length: number;
  scale: number;
}

/**
 * Independent 2-bone articulated limb chain in 256x256 canonical stage space.
 * Angles are radians measured clockwise from straight-down (+Y).
 * Positive = backward-left; Negative = forward-right.
 */
export interface SolvedSplitLimb {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  upperRad: number;
  lowerRad: number;
  endRad: number;
  upperLen: number;
  lowerLen: number;
}

export interface SolvedShinobiBodyFrame {
  templateId: ShinobiBodyTemplateId;
  facing: CharacterFacing;
  solvedBones: SolvedShinobiBodyBone[];
  neckX: number;
  neckY: number;
  neckRad: number;
  backX: number;
  backY: number;
  backRad: number;
  frontHandX: number;
  frontHandY: number;
  frontHandRad: number;
  rearHandX: number;
  rearHandY: number;
  rearHandRad: number;
  frontGripBiasRad: number;
  rearGripBiasRad: number;
  weaponScale: number;
  /** Independent 2-bone split limbs with full 180° anime articulation */
  frontLeg: SolvedSplitLimb;
  rearLeg: SolvedSplitLimb;
  frontArm: SolvedSplitLimb;
  rearArm: SolvedSplitLimb;
  /** Dynamic bone-bound attachment sockets for sumi-e zirah, vambraces, greaves & pauldrons */
  chestSocket: DynamicBoneSocket;
  waistSocket: DynamicBoneSocket;
  frontShoulderSocket: DynamicBoneSocket;
  rearShoulderSocket: DynamicBoneSocket;
  frontForearmSocket: DynamicBoneSocket;
  rearForearmSocket: DynamicBoneSocket;
  frontShinSocket: DynamicBoneSocket;
  rearShinSocket: DynamicBoneSocket;
  /** Torso stage bounding box for Rig Debugger */
  torsoBounds: { x: number; y: number; w: number; h: number };
}

export interface RigPoseBodyInput {
  rootDx: number;
  rootDy: number;
  pelvisY: number;
  torsoTilt: number;
  headTilt: number;
  frontHip: number;
  frontKnee: number;
  frontAnkle?: number;
  rearHip: number;
  rearKnee: number;
  rearAnkle?: number;
  frontShoulder: number;
  frontElbow: number;
  frontWrist: number;
  rearShoulder: number;
  rearElbow: number;
  haoriBillow: number;
  backLag: number;
}

export const SHINOBI_STAGE_DIM = 256;
export const SHINOBI_GROUND_Y = 240;
export const SHINOBI_NECK_STAGE_Y = 74;

// Calibrated heroic CAS anime shinobi limb lengths in 256x256 stage space (balanced head-to-torso-to-limb ratio)
const THIGH_LEN = 46;
const SHIN_LEN = 48;
const UPPER_ARM_LEN = 25.5;
const FOREARM_LEN = 24.5;

const BODY_TEMPLATE_PROFILES: Record<ShinobiBodyTemplateId, ShinobiBodyTemplateProfile> = {
  // 1. Fitted Genin / Jounin Tactical Vest (from CAS tactical torso sheet, faces 3/4 RIGHT)
  genin_tactical: {
    id: 'genin_tactical',
    mirrorToRight: false,
    torsoDrawHeight: 78,
    torsoWidthScale: 0.90,
    neckAnchor: { x: 0.50, y: 0.14 },
    backAnchor: { x: 0.34, y: 0.38 },
    frontShoulderAnchor: { x: 0.21, y: 0.31 },
    rearShoulderAnchor: { x: 0.80, y: 0.29 },
    frontHipAnchor: { x: 0.34, y: 0.85 },
    rearHipAnchor: { x: 0.67, y: 0.85 },
    stageBiasX: 0,
    weaponScale: 0.94,
    sleeveStyle: 'tactical',
    trouserStyle: 'shinobi',
    hasDetailedPaintedChest: true,
    isLongGarment: false,
    bones: [
      { id: 'pelvis', parentId: null, x0: 0.50, y0: 0.78, x1: 0.50, y1: 0.54, radius: 0.24, weightGain: 1.25 },
      { id: 'chest', parentId: 'pelvis', x0: 0.50, y0: 0.54, x1: 0.50, y1: 0.22, radius: 0.26, weightGain: 1.35 },
      { id: 'neck', parentId: 'chest', x0: 0.50, y0: 0.22, x1: 0.50, y1: 0.06, radius: 0.14, weightGain: 1.45 },
      { id: 'hemLeft', parentId: 'pelvis', x0: 0.34, y0: 0.80, x1: 0.26, y1: 0.96, radius: 0.14, weightGain: 1.2 },
      { id: 'hemRight', parentId: 'pelvis', x0: 0.66, y0: 0.80, x1: 0.74, y1: 0.96, radius: 0.14, weightGain: 1.2 },
    ],
  },

  // 2. Fitted White Kage Haori Coat (from CAS tactical torso sheet, faces 3/4 RIGHT)
  haori_coat: {
    id: 'haori_coat',
    mirrorToRight: false,
    torsoDrawHeight: 92,
    torsoWidthScale: 0.90,
    neckAnchor: { x: 0.52, y: 0.12 },
    backAnchor: { x: 0.35, y: 0.34 },
    frontShoulderAnchor: { x: 0.22, y: 0.27 },
    rearShoulderAnchor: { x: 0.80, y: 0.25 },
    frontHipAnchor: { x: 0.35, y: 0.69 },
    rearHipAnchor: { x: 0.67, y: 0.69 },
    stageBiasX: 0,
    weaponScale: 0.96,
    sleeveStyle: 'haori_wide',
    trouserStyle: 'hakama',
    hasDetailedPaintedChest: true,
    isLongGarment: true,
    bones: [
      { id: 'pelvis', parentId: null, x0: 0.50, y0: 0.64, x1: 0.50, y1: 0.46, radius: 0.24, weightGain: 1.25 },
      { id: 'chest', parentId: 'pelvis', x0: 0.50, y0: 0.46, x1: 0.52, y1: 0.18, radius: 0.26, weightGain: 1.35 },
      { id: 'neck', parentId: 'chest', x0: 0.52, y0: 0.18, x1: 0.52, y1: 0.05, radius: 0.14, weightGain: 1.45 },
      { id: 'hemLeft', parentId: 'pelvis', x0: 0.34, y0: 0.70, x1: 0.22, y1: 0.96, radius: 0.17, weightGain: 1.3 },
      { id: 'hemRight', parentId: 'pelvis', x0: 0.66, y0: 0.70, x1: 0.78, y1: 0.96, radius: 0.17, weightGain: 1.3 },
    ],
  },

  // 3. Fitted ANBU Stealth Chestplate (from CAS tactical torso sheet, faces 3/4 RIGHT)
  anbu_stealth: {
    id: 'anbu_stealth',
    mirrorToRight: false,
    torsoDrawHeight: 80,
    torsoWidthScale: 0.90,
    neckAnchor: { x: 0.49, y: 0.11 },
    backAnchor: { x: 0.34, y: 0.36 },
    frontShoulderAnchor: { x: 0.21, y: 0.29 },
    rearShoulderAnchor: { x: 0.78, y: 0.27 },
    frontHipAnchor: { x: 0.35, y: 0.81 },
    rearHipAnchor: { x: 0.66, y: 0.81 },
    stageBiasX: 0,
    weaponScale: 0.94,
    sleeveStyle: 'fitted',
    trouserStyle: 'stealth',
    hasDetailedPaintedChest: true,
    isLongGarment: false,
    bones: [
      { id: 'pelvis', parentId: null, x0: 0.50, y0: 0.74, x1: 0.50, y1: 0.52, radius: 0.24, weightGain: 1.25 },
      { id: 'chest', parentId: 'pelvis', x0: 0.50, y0: 0.52, x1: 0.49, y1: 0.20, radius: 0.25, weightGain: 1.35 },
      { id: 'neck', parentId: 'chest', x0: 0.49, y0: 0.20, x1: 0.49, y1: 0.05, radius: 0.13, weightGain: 1.45 },
      { id: 'hemLeft', parentId: 'pelvis', x0: 0.36, y0: 0.78, x1: 0.30, y1: 0.95, radius: 0.13, weightGain: 1.1 },
      { id: 'hemRight', parentId: 'pelvis', x0: 0.64, y0: 0.78, x1: 0.70, y1: 0.95, radius: 0.13, weightGain: 1.1 },
    ],
  },

  // 4. Fitted Crimson Samurai O-Yoroi Cuirass & Tassets (from CAS elite torso sheet, faces 3/4 RIGHT)
  samurai_armor: {
    id: 'samurai_armor',
    mirrorToRight: false,
    torsoDrawHeight: 94,
    torsoWidthScale: 0.88,
    neckAnchor: { x: 0.51, y: 0.12 },
    backAnchor: { x: 0.35, y: 0.34 },
    frontShoulderAnchor: { x: 0.23, y: 0.27 },
    rearShoulderAnchor: { x: 0.77, y: 0.26 },
    frontHipAnchor: { x: 0.35, y: 0.67 },
    rearHipAnchor: { x: 0.66, y: 0.67 },
    stageBiasX: 0,
    weaponScale: 0.98,
    sleeveStyle: 'armored',
    trouserStyle: 'armored',
    hasDetailedPaintedChest: true,
    isLongGarment: true,
    bones: [
      { id: 'pelvis', parentId: null, x0: 0.50, y0: 0.62, x1: 0.50, y1: 0.44, radius: 0.24, weightGain: 1.25 },
      { id: 'chest', parentId: 'pelvis', x0: 0.50, y0: 0.44, x1: 0.51, y1: 0.18, radius: 0.26, weightGain: 1.35 },
      { id: 'neck', parentId: 'chest', x0: 0.51, y0: 0.18, x1: 0.51, y1: 0.05, radius: 0.14, weightGain: 1.45 },
      { id: 'hemLeft', parentId: 'pelvis', x0: 0.34, y0: 0.68, x1: 0.24, y1: 0.95, radius: 0.17, weightGain: 1.25 },
      { id: 'hemRight', parentId: 'pelvis', x0: 0.66, y0: 0.68, x1: 0.76, y1: 0.95, radius: 0.17, weightGain: 1.25 },
    ],
  },

  // 5. Tailored High-Collar Akatsuki Rogue Coat (from CAS elite torso sheet, faces 3/4 RIGHT)
  akatsuki_cloak: {
    id: 'akatsuki_cloak',
    mirrorToRight: false,
    torsoDrawHeight: 114,
    torsoWidthScale: 0.88,
    neckAnchor: { x: 0.54, y: 0.10 },
    backAnchor: { x: 0.36, y: 0.32 },
    frontShoulderAnchor: { x: 0.24, y: 0.24 },
    rearShoulderAnchor: { x: 0.78, y: 0.24 },
    frontHipAnchor: { x: 0.38, y: 0.56 },
    rearHipAnchor: { x: 0.66, y: 0.56 },
    stageBiasX: 0,
    weaponScale: 0.96,
    sleeveStyle: 'cloak_wide',
    trouserStyle: 'hakama',
    hasDetailedPaintedChest: true,
    isLongGarment: true,
    bones: [
      { id: 'pelvis', parentId: null, x0: 0.52, y0: 0.54, x1: 0.52, y1: 0.38, radius: 0.24, weightGain: 1.25 },
      { id: 'chest', parentId: 'pelvis', x0: 0.52, y0: 0.38, x1: 0.54, y1: 0.16, radius: 0.24, weightGain: 1.35 },
      { id: 'neck', parentId: 'chest', x0: 0.54, y0: 0.16, x1: 0.54, y1: 0.04, radius: 0.14, weightGain: 1.45 },
      { id: 'hemLeft', parentId: 'pelvis', x0: 0.36, y0: 0.62, x1: 0.22, y1: 0.96, radius: 0.18, weightGain: 1.35 },
      { id: 'hemRight', parentId: 'pelvis', x0: 0.68, y0: 0.62, x1: 0.80, y1: 0.96, radius: 0.18, weightGain: 1.35 },
    ],
  },

  // 6. Fitted Kunoichi Sleeveless Wrap Tunic (from CAS tactical torso sheet, faces 3/4 RIGHT)
  kunoichi_tactical: {
    id: 'kunoichi_tactical',
    mirrorToRight: false,
    torsoDrawHeight: 88,
    torsoWidthScale: 0.88,
    neckAnchor: { x: 0.50, y: 0.11 },
    backAnchor: { x: 0.35, y: 0.34 },
    frontShoulderAnchor: { x: 0.23, y: 0.27 },
    rearShoulderAnchor: { x: 0.78, y: 0.26 },
    frontHipAnchor: { x: 0.36, y: 0.71 },
    rearHipAnchor: { x: 0.67, y: 0.71 },
    stageBiasX: 0,
    weaponScale: 0.92,
    sleeveStyle: 'fitted',
    trouserStyle: 'stealth',
    hasDetailedPaintedChest: true,
    isLongGarment: true,
    bones: [
      { id: 'pelvis', parentId: null, x0: 0.50, y0: 0.60, x1: 0.50, y1: 0.44, radius: 0.23, weightGain: 1.25 },
      { id: 'chest', parentId: 'pelvis', x0: 0.50, y0: 0.44, x1: 0.50, y1: 0.16, radius: 0.24, weightGain: 1.35 },
      { id: 'neck', parentId: 'chest', x0: 0.50, y0: 0.16, x1: 0.50, y1: 0.05, radius: 0.13, weightGain: 1.45 },
      { id: 'hemLeft', parentId: 'pelvis', x0: 0.35, y0: 0.68, x1: 0.26, y1: 0.95, radius: 0.16, weightGain: 1.25 },
      { id: 'hemRight', parentId: 'pelvis', x0: 0.65, y0: 0.68, x1: 0.74, y1: 0.95, radius: 0.16, weightGain: 1.25 },
    ],
  },
};

export function resolveShinobiBodyTemplateId(
  armorStyle: ArmorStyleType | undefined,
  gender: Gender,
  costumeId?: string
): ShinobiBodyTemplateId {
  const style = armorStyle ?? 'standar';
  const cid = (costumeId ?? '').toLowerCase();

  if (style === 'jubah_akatsuki') return 'akatsuki_cloak';
  if (
    style === 'zirah_samurai' ||
    style === 'zirah_tenno' ||
    style === 'zirah_naga_api' ||
    style === 'zirah_oni_besi' ||
    cid.includes('samurai') ||
    cid.includes('shogun')
  ) {
    return 'samurai_armor';
  }
  if (
    style === 'jubah_anbu' ||
    style === 'baju_bayangan_anbu' ||
    cid.includes('anbu') ||
    cid.includes('shadow')
  ) {
    return 'anbu_stealth';
  }
  if (
    style === 'jubah_kage' ||
    style === 'kimono_kitsune' ||
    style === 'jubah_raijin' ||
    cid.includes('kage') ||
    cid.includes('kimono') ||
    cid.includes('haori')
  ) {
    return 'haori_coat';
  }
  if (gender === 'wanita') {
    return 'kunoichi_tactical';
  }
  return 'genin_tactical';
}

// ============================================================================
// CLEAN WHITE BACKGROUND REMOVAL + TIGHT CROP (PURE TORSO PLATES — NO LIMB CUTTING!)
// ============================================================================

function buildCroppedTorsoCoreCanvas(
  img: HTMLImageElement,
  profile: ShinobiBodyTemplateProfile
): { canvas: HTMLCanvasElement; imageData: ImageData } {
  const maxSrc = 440;
  const scale = Math.min(1, maxSrc / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(32, Math.round((img.naturalWidth || 256) * scale));
  const h = Math.max(32, Math.round((img.naturalHeight || 384) * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { canvas: work, imageData: new ImageData(1, 1) };
  }

  ctx.save();
  if (profile.mirrorToRight) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // 1. Edge-seeded BFS flood fill removes pure studio #FFFFFF while preserving internal white trims
  const visited = new Uint8Array(w * h);
  const bgMask = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBgWhite = (idx: number): boolean => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    return minC >= 224 && maxC - minC <= 26;
  };

  const seed = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isBgWhite(idx)) {
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    seed(x, 0);
    seed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    seed(0, y);
    seed(w - 1, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur / w) | 0;
    if (cx > 0) {
      const n = cur - 1;
      if (!visited[n]) {
        visited[n] = 1;
        if (isBgWhite(n)) {
          bgMask[n] = 1;
          queue[tail++] = n;
        }
      }
    }
    if (cx < w - 1) {
      const n = cur + 1;
      if (!visited[n]) {
        visited[n] = 1;
        if (isBgWhite(n)) {
          bgMask[n] = 1;
          queue[tail++] = n;
        }
      }
    }
    if (cy > 0) {
      const n = cur - w;
      if (!visited[n]) {
        visited[n] = 1;
        if (isBgWhite(n)) {
          bgMask[n] = 1;
          queue[tail++] = n;
        }
      }
    }
    if (cy < h - 1) {
      const n = cur + w;
      if (!visited[n]) {
        visited[n] = 1;
        if (isBgWhite(n)) {
          bgMask[n] = 1;
          queue[tail++] = n;
        }
      }
    }
  }

  for (let i = 0; i < w * h; i++) {
    if (bgMask[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Soft 1px silhouette anti-fringe feather (eliminates white halo on dark arenas)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (bgMask[idx]) continue;
      if (!(bgMask[idx - 1] || bgMask[idx + 1] || bgMask[idx - w] || bgMask[idx + w])) continue;
      const o = idx * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const lum = (r + g + b) / 3;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum > 204 && sat < 38) {
        const factor = Math.max(0, Math.min(1, (240 - lum) / 40));
        data[o + 3] = Math.round(data[o + 3] * factor);
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // 2. Find tight pure-torso bounding box so normalized [0..1] anchors match 100%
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
    return { canvas: work, imageData: imgData };
  }

  const pad = 2;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;

  const cropped = document.createElement('canvas');
  cropped.width = cw;
  cropped.height = ch;
  const cctx = cropped.getContext('2d', { willReadFrequently: true });
  if (!cctx) {
    return { canvas: cropped, imageData: imgData };
  }
  cctx.drawImage(work, minX, minY, cw, ch, 0, 0, cw, ch);
  const croppedData = cctx.getImageData(0, 0, cw, ch);
  return { canvas: cropped, imageData: croppedData };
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

function compileBodyMesh(
  profile: ShinobiBodyTemplateProfile,
  baseCroppedCanvas: HTMLCanvasElement,
  baseImageData: ImageData
): CompiledShinobiBodyMesh {
  const texW = baseCroppedCanvas.width;
  const texH = baseCroppedCanvas.height;

  const stageScale = profile.torsoDrawHeight / Math.max(1, texH);
  const drawW = texW * stageScale * (profile.torsoWidthScale ?? 1);
  const drawH = texH * stageScale;
  const desiredNeckX = 128.5 + profile.stageBiasX;
  const stageOffsetX = desiredNeckX - profile.neckAnchor.x * drawW;
  // Align EVERY pure torso template directly by its neck socket -> calibrated CAS Hybrid Rig proportions!
  const stageOffsetY = SHINOBI_NECK_STAGE_Y - profile.neckAnchor.y * drawH;

  const boneIdxById: Record<string, number> = {};
  profile.bones.forEach((b, idx) => {
    boneIdxById[b.id] = idx;
  });

  const stageBones = profile.bones.map((b) => ({
    id: b.id,
    parentId: b.parentId,
    parentIdx: b.parentId ? (boneIdxById[b.parentId] ?? -1) : -1,
    x0: stageOffsetX + b.x0 * drawW,
    y0: stageOffsetY + b.y0 * drawH,
    x1: stageOffsetX + b.x1 * drawW,
    y1: stageOffsetY + b.y1 * drawH,
  }));

  // 16x16 grid pruned strictly to occupied pure-torso pixels (silky 60fps deformation!)
  const GRID_N = 16;
  const alphaData = baseImageData.data;

  const cellHasInk = (gx: number, gy: number): boolean => {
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
  const vertices: CompiledShinobiBodyMesh['vertices'] = [];
  const rawIndices: number[] = [];

  const getOrAddVertex = (vx: number, vy: number): number => {
    const slot = vy * (GRID_N + 1) + vx;
    if (vertMap[slot] >= 0) return vertMap[slot];

    const u = vx / GRID_N;
    const v = vy / GRID_N;
    const bx = stageOffsetX + u * drawW;
    const by = stageOffsetY + v * drawH;

    const scored: { idx: number; w: number }[] = [];
    for (let bi = 0; bi < profile.bones.length; bi++) {
      const bd = profile.bones[bi];
      const dist = pointToSegmentDistance(u, v, bd.x0, bd.y0, bd.x1, bd.y1);
      const r = Math.max(0.06, bd.radius);
      const gain = bd.weightGain ?? 1;
      const w = gain * Math.exp(-(dist * dist) / (2 * r * r)) + 0.0004;
      scored.push({ idx: bi, w });
    }
    scored.sort((a, b) => b.w - a.w);
    const top = scored.slice(0, 4);
    const wSum = top.reduce((acc, item) => acc + item.w, 0) || 1;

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
    templateId: profile.id,
    plateKey: profile.id,
    profile,
    baseCroppedCanvas,
    baseImageData,
    texW,
    texH,
    stageScale,
    stageOffsetX,
    stageOffsetY,
    drawW,
    drawH,
    neckBindX: stageOffsetX + profile.neckAnchor.x * drawW,
    neckBindY: stageOffsetY + profile.neckAnchor.y * drawH,
    backBindX: stageOffsetX + profile.backAnchor.x * drawW,
    backBindY: stageOffsetY + profile.backAnchor.y * drawH,
    frontShoulderBindX: stageOffsetX + profile.frontShoulderAnchor.x * drawW,
    frontShoulderBindY: stageOffsetY + profile.frontShoulderAnchor.y * drawH,
    rearShoulderBindX: stageOffsetX + profile.rearShoulderAnchor.x * drawW,
    rearShoulderBindY: stageOffsetY + profile.rearShoulderAnchor.y * drawH,
    frontHipBindX: stageOffsetX + profile.frontHipAnchor.x * drawW,
    frontHipBindY: stageOffsetY + profile.frontHipAnchor.y * drawH,
    rearHipBindX: stageOffsetX + profile.rearHipAnchor.x * drawW,
    rearHipBindY: stageOffsetY + profile.rearHipAnchor.y * drawH,
    stageBones,
    boneIdxById,
    vertices,
    indices: new Uint16Array(rawIndices),
  };
}

// ============================================================================
// TEMPLATE PRELOAD CACHE & SUBSCRIPTION
// ============================================================================

const compiledBodyCache = new Map<string, CompiledShinobiBodyMesh>();
const loadingPromises = new Map<string, Promise<CompiledShinobiBodyMesh | null>>();
const readyListeners = new Set<() => void>();

export function subscribeShinobiBodyReady(listener: () => void): () => void {
  readyListeners.add(listener);
  return () => {
    readyListeners.delete(listener);
  };
}

function notifyBodyReady(): void {
  readyListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore listener errors
    }
  });
}

export function getCompiledShinobiBodySync(
  templateId: ShinobiBodyTemplateId
): CompiledShinobiBodyMesh | null {
  const hit = compiledBodyCache.get(templateId);
  if (hit) return hit;
  void loadCompiledShinobiBody(templateId);
  return null;
}

export function getCompiledShinobiBodyForOutfitSync(
  templateId: ShinobiBodyTemplateId,
  bodyEquipmentId?: string,
  ninjaSagaCostumeId?: string
): CompiledShinobiBodyMesh | null {
  const shopEntry = resolveCasShopTorsoEntry(bodyEquipmentId, ninjaSagaCostumeId);
  if (!shopEntry) {
    return getCompiledShinobiBodySync(templateId);
  }
  const cacheKey = shopEntry.plateKey;
  const hit = compiledBodyCache.get(cacheKey);
  if (hit) return hit;

  // Attempt immediate synchronous compile when atlas is already loaded in memory!
  const immediateSprite = getCasTorsoSpriteByPlateSync(
    shopEntry.plateKey,
    shopEntry.baseTemplate,
    shopEntry.slice
  );
  if (immediateSprite) {
    try {
      const cctx = immediateSprite.canvas.getContext('2d', { willReadFrequently: true });
      if (cctx) {
        const imageData = cctx.getImageData(0, 0, immediateSprite.width, immediateSprite.height);
        const profile = BODY_TEMPLATE_PROFILES[shopEntry.baseTemplate];
        const compiled = {
          ...compileBodyMesh(profile, immediateSprite.canvas, imageData),
          plateKey: cacheKey,
        };
        compiledBodyCache.set(cacheKey, compiled);
        return compiled;
      }
    } catch {
      // fall through to async loader
    }
  }

  void loadCompiledShinobiBodyForPlate(cacheKey, shopEntry.baseTemplate, shopEntry.slice);
  return compiledBodyCache.get(shopEntry.baseTemplate) ?? null;
}

export function loadCompiledShinobiBodyForPlate(
  plateKey: string,
  baseTemplate: ShinobiBodyTemplateId,
  sliceOverride?: CasSpriteSliceSpec
): Promise<CompiledShinobiBodyMesh | null> {
  const hit = compiledBodyCache.get(plateKey);
  if (hit) return Promise.resolve(hit);
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }

  const pending = loadingPromises.get(plateKey);
  if (pending) return pending;

  const profile = BODY_TEMPLATE_PROFILES[baseTemplate];
  const task = preloadCasEquipmentAtlases()
    .then(() => {
      try {
        const extracted = getCasTorsoSpriteByPlateSync(plateKey, baseTemplate, sliceOverride);
        if (!extracted) return null;
        const cctx = extracted.canvas.getContext('2d', { willReadFrequently: true });
        if (!cctx) return null;
        const imageData = cctx.getImageData(0, 0, extracted.width, extracted.height);
        const compiled = {
          ...compileBodyMesh(profile, extracted.canvas, imageData),
          plateKey,
        };
        compiledBodyCache.set(plateKey, compiled);
        notifyBodyReady();
        return compiled;
      } catch {
        return null;
      }
    })
    .catch(() => null);

  loadingPromises.set(plateKey, task);
  return task;
}

export function loadCompiledShinobiBody(
  templateId: ShinobiBodyTemplateId
): Promise<CompiledShinobiBodyMesh | null> {
  return loadCompiledShinobiBodyForPlate(templateId, templateId);
}

export function prewarmShinobiBodyTemplates(): void {
  const ids: ShinobiBodyTemplateId[] = [
    'genin_tactical',
    'haori_coat',
    'anbu_stealth',
    'samurai_armor',
    'akatsuki_cloak',
    'kunoichi_tactical',
  ];
  for (const id of ids) {
    void loadCompiledShinobiBody(id);
  }
}

if (typeof window !== 'undefined') {
  prewarmShinobiBodyTemplates();
}

// ============================================================================
// 3-CHANNEL LIVE HSL PALETTE DYEING (LRU CACHED)
// ============================================================================

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function parseHexColor(hex: string | undefined, fallback: string): RgbColor {
  const raw = (hex && /^#?[0-9a-fA-F]{3,6}$/.test(hex.trim()) ? hex.trim() : fallback).replace(
    /^#/,
    ''
  );
  if (raw.length === 3) {
    return {
      r: parseInt(raw[0] + raw[0], 16),
      g: parseInt(raw[1] + raw[1], 16),
      b: parseInt(raw[2] + raw[2], 16),
    };
  }
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) * 0.5;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = (((h % 360) + 360) % 360) / 360;
  if (s <= 0.001) {
    const v = Math.round(Math.max(0, Math.min(1, l)) * 255);
    return [v, v, v];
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
  return [
    Math.round(hue2rgb(hn + 1 / 3) * 255),
    Math.round(hue2rgb(hn) * 255),
    Math.round(hue2rgb(hn - 1 / 3) * 255),
  ];
}

const dyedTextureCache = new Map<string, HTMLCanvasElement>();
const MAX_DYED_CACHE = 72;

export function getDyedShinobiBodyTexture(
  mesh: CompiledShinobiBodyMesh,
  primaryHex: string,
  accentHex: string,
  skinHex: string
): HTMLCanvasElement {
  const pNorm = (primaryHex || '#334155').toUpperCase();
  const aNorm = (accentHex || '#D97706').toUpperCase();
  const sNorm = (skinHex || '#F3C7A4').toUpperCase();
  const key = `pure_torso_v4|${mesh.plateKey}|${pNorm}|${aNorm}|${sNorm}`;

  const hit = dyedTextureCache.get(key);
  if (hit) {
    dyedTextureCache.delete(key);
    dyedTextureCache.set(key, hit);
    return hit;
  }

  const pRgb = parseHexColor(pNorm, '#334155');
  const aRgb = parseHexColor(aNorm, '#D97706');
  const sRgb = parseHexColor(sNorm, '#F3C7A4');
  const [pH, pS, pL] = rgbToHsl(pRgb.r, pRgb.g, pRgb.b);
  const [aH, aS, aL] = rgbToHsl(aRgb.r, aRgb.g, aRgb.b);
  const [sH, sS, sL] = rgbToHsl(sRgb.r, sRgb.g, sRgb.b);

  const src = mesh.baseImageData.data;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = mesh.texW;
  outCanvas.height = mesh.texH;
  const ctx = outCanvas.getContext('2d');
  if (!ctx) return mesh.baseCroppedCanvas;

  const outImg = ctx.createImageData(mesh.texW, mesh.texH);
  const dst = outImg.data;

  for (let i = 0; i < src.length; i += 4) {
    const a = src[i + 3];
    if (a < 8) {
      dst[i + 3] = 0;
      continue;
    }

    const r = src[i];
    const g = src[i + 1];
    const b = src[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    // Preserve bold sumi-e ink linework
    if (lum < 48) {
      dst[i] = r;
      dst[i + 1] = g;
      dst[i + 2] = b;
      dst[i + 3] = a;
      continue;
    }

    const [h, s, l] = rgbToHsl(r, g, b);

    // Preserve crisp parchment highlights / white lining
    if (l > 0.87 && s < 0.14) {
      dst[i] = r;
      dst[i + 1] = g;
      dst[i + 2] = b;
      dst[i + 3] = a;
      continue;
    }

    // Channel 1: Warm ochre / gold obi sash, collar lining, armor trim -> accentHex
    const isOchreAccent = h >= 22 && h <= 58 && s >= 0.22 && l >= 0.2 && l <= 0.82;
    if (isOchreAccent) {
      const accL = Math.max(0.16, Math.min(0.86, aL * (0.48 + l * 0.92)));
      const accS = Math.min(0.95, Math.max(0.16, aS * 0.96));
      const [nr, ng, nb] = hslToRgb(aH, accS, accL);
      dst[i] = nr;
      dst[i + 1] = ng;
      dst[i + 2] = nb;
      dst[i + 3] = a;
      continue;
    }

    // Channel 2: Warm skin neck collar peak (rarely exposed) -> skinHex
    const isWarmSkin =
      r > g &&
      g > b &&
      r - b >= 18 &&
      h >= 6 &&
      h <= 26 &&
      l >= 0.54 &&
      l <= 0.88 &&
      r - g >= (g - b) * 0.48;
    if (isWarmSkin) {
      const skinTargetL = Math.max(0.24, Math.min(0.92, sL + (l - 0.72) * 0.85));
      const [nr, ng, nb] = hslToRgb(sH, Math.max(0.18, sS), skinTargetL);
      dst[i] = nr;
      dst[i + 1] = ng;
      dst[i + 2] = nb;
      dst[i + 3] = a;
      continue;
    }

    // Channel 3: Neutral slate/charcoal garment fabric & armor plates -> primaryHex
    const isUpperCloth = l >= 0.36;
    const blendStrength = isUpperCloth ? 0.82 : 0.48;
    const targetL = isUpperCloth
      ? Math.max(0.14, Math.min(0.88, l * 0.44 + pL * 0.62 + (l - 0.55) * 0.42))
      : Math.max(0.11, Math.min(0.52, l * 0.72 + pL * 0.24));
    const targetS = Math.min(0.88, pS * (isUpperCloth ? 0.94 : 0.62));
    const [dr, dg, db] = hslToRgb(pH, targetS, targetL);

    dst[i] = Math.round(r * (1 - blendStrength) + dr * blendStrength);
    dst[i + 1] = Math.round(g * (1 - blendStrength) + dg * blendStrength);
    dst[i + 2] = Math.round(b * (1 - blendStrength) + db * blendStrength);
    dst[i + 3] = a;
  }

  ctx.putImageData(outImg, 0, 0);

  if (dyedTextureCache.size >= MAX_DYED_CACHE) {
    const oldest = dyedTextureCache.keys().next().value;
    if (oldest) dyedTextureCache.delete(oldest);
  }
  dyedTextureCache.set(key, outCanvas);
  return outCanvas;
}

// ============================================================================
// ANIME SPLIT-LIMB 2-BONE KINEMATICS + PURE TORSO-CORE POSE SOLVER
// ============================================================================

const DEG = Math.PI / 180;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function transformSocketPoint(
  bx: number,
  by: number,
  bone: SolvedShinobiBodyBone
): { x: number; y: number } {
  const cos = Math.cos(bone.deltaRad);
  const sin = Math.sin(bone.deltaRad);
  const dx = (bx - bone.bindX0) * bone.scaleX;
  const dy = (by - bone.bindY0) * bone.scaleY;
  return {
    x: bone.worldX0 + dx * cos - dy * sin,
    y: bone.worldY0 + dx * sin + dy * cos,
  };
}

/**
 * Solves a true 2-bone anime limb from straight-down (+Y) reference angles.
 * Positive angles rotate clockwise (backward-left); negative rotate forward-right!
 */
function solveTwoBoneLimb(
  rootX: number,
  rootY: number,
  upperRad: number,
  lowerRad: number,
  endRad: number,
  upperLen: number,
  lowerLen: number
): SolvedSplitLimb {
  const x1 = rootX - Math.sin(upperRad) * upperLen;
  const y1 = rootY + Math.cos(upperRad) * upperLen;
  const x2 = x1 - Math.sin(lowerRad) * lowerLen;
  const y2 = y1 + Math.cos(lowerRad) * lowerLen;
  return {
    x0: rootX,
    y0: rootY,
    x1,
    y1,
    x2,
    y2,
    upperRad,
    lowerRad,
    endRad,
    upperLen,
    lowerLen,
  };
}

function shiftLimbY(limb: SolvedSplitLimb, dy: number): SolvedSplitLimb {
  if (Math.abs(dy) < 0.001) return limb;
  return {
    ...limb,
    y0: limb.y0 + dy,
    y1: limb.y1 + dy,
    y2: limb.y2 + dy,
  };
}

function limbSegmentSocket(
  limb: SolvedSplitLimb,
  alongT: number,
  refLen: number
): DynamicBoneSocket {
  const dx = limb.x2 - limb.x1;
  const dy = limb.y2 - limb.y1;
  const len = Math.max(8, Math.hypot(dx, dy));
  return {
    x: limb.x1 + dx * alongT,
    y: limb.y1 + dy * alongT,
    rad: Math.atan2(dy, dx),
    length: len,
    scale: clamp(len / Math.max(1, refLen), 0.84, 1.16),
  };
}

/**
 * Solves BOTH the 5-bone pure Torso-Core LBS mesh AND the 4 independent
 * 2-bone anime Split Limbs (front/rear legs & arms) with full 180° freedom!
 */
export function solveShinobiBodyMeshPose(
  mesh: CompiledShinobiBodyMesh,
  pose: RigPoseBodyInput,
  footMode?: FootLockMode,
  facing: CharacterFacing = 'right',
  weaponStyle?: WeaponVisualStyle
): SolvedShinobiBodyFrame {
  const dTorso = pose.torsoTilt - 2;
  const dPelvisRaw = pose.pelvisY - 154;
  const isCollapse = pose.torsoTilt < -45 || pose.pelvisY > 180;
  const isAirborneAuto = pose.pelvisY < 146 || pose.rootDy < -4;
  const resolvedMode: FootLockMode =
    footMode ?? (isCollapse || isAirborneAuto ? 'airborne' : 'grounded');

  // Torso core carries expressive anime forward lean (Naruto-run 35°, Kimetsu lunge 28°)
  const pelvisTiltDeg = isCollapse
    ? clamp(dTorso * 0.85, -88, 42)
    : clamp(dTorso * 0.52, -32, 36);
  const chestTiltDeg = isCollapse
    ? clamp(dTorso * 0.14, -14, 16)
    : clamp(dTorso * 0.44, -22, 24);
  const neckTiltDeg = clamp((pose.headTilt + 1) * 0.36, -18, 16);
  const hemDragDeg = clamp(pose.haoriBillow * 0.72, -28, 28);

  const rootDx = pose.rootDx * 0.96;
  const rootDy =
    (isCollapse
      ? dPelvisRaw * 0.92
      : resolvedMode === 'sprint'
      ? dPelvisRaw * 0.72
      : dPelvisRaw * 0.65) + pose.rootDy;

  const rotDeg: Record<string, number> = {
    pelvis: pelvisTiltDeg,
    chest: chestTiltDeg,
    neck: neckTiltDeg,
    hemLeft: hemDragDeg - pelvisTiltDeg * 0.25,
    hemRight: hemDragDeg * 0.88 - pelvisTiltDeg * 0.25,
  };

  const breathExpand = clamp(-dPelvisRaw * 0.0036, -0.02, 0.024);
  const scaleXMap: Record<string, number> = { chest: 1 + breathExpand };
  const scaleYMap: Record<string, number> = { chest: 1 - breathExpand * 0.45 };

  const solved: SolvedShinobiBodyBone[] = new Array(mesh.stageBones.length);
  for (let i = 0; i < mesh.stageBones.length; i++) {
    const b = mesh.stageBones[i];
    const localDelta = (rotDeg[b.id] ?? 0) * DEG;
    const sx = scaleXMap[b.id] ?? 1;
    const sy = scaleYMap[b.id] ?? 1;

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
      solved[i] = {
        id: b.id,
        bindX0: b.x0,
        bindY0: b.y0,
        worldX0: parent.worldX0 + rx * cosP - ry * sinP,
        worldY0: parent.worldY0 + rx * sinP + ry * cosP,
        deltaRad: parent.deltaRad + localDelta,
        scaleX: sx,
        scaleY: sy,
      };
    }
  }

  const pelvisIdx = mesh.boneIdxById.pelvis ?? 0;
  const chestIdx = mesh.boneIdxById.chest ?? 0;
  const neckIdx = mesh.boneIdxById.neck ?? 0;
  const pelvisBone = solved[pelvisIdx];
  const chestBone = solved[chestIdx];
  const neckBone = solved[neckIdx];

  // Solve 4 anatomical root sockets on the pure torso core (Near = Left, Far = Right!)
  const frontHipPos = transformSocketPoint(mesh.frontHipBindX, mesh.frontHipBindY, pelvisBone);
  const rearHipPos = transformSocketPoint(mesh.rearHipBindX, mesh.rearHipBindY, pelvisBone);
  const frontShPos = transformSocketPoint(mesh.frontShoulderBindX, mesh.frontShoulderBindY, chestBone);
  const rearShPos = transformSocketPoint(mesh.rearShoulderBindX, mesh.rearShoulderBindY, chestBone);

  // TRUE 2-BONE ANIME FORWARD KINEMATICS (FULL 180° FREEDOM — ZERO RUBBER CLAMPING!)
  const fHipRad = pose.frontHip * DEG;
  const fKneeRad = (pose.frontHip + Math.max(0, pose.frontKnee)) * DEG;
  const fAnkleRad = fKneeRad + (pose.frontAnkle ?? 0) * DEG;

  const rHipRad = pose.rearHip * DEG;
  const rKneeRad = (pose.rearHip + Math.max(0, pose.rearKnee)) * DEG;
  const rAnkleRad = rKneeRad + (pose.rearAnkle ?? 0) * DEG;

  const torsoArmCarry = chestBone.deltaRad * 0.35;
  const fShRad = torsoArmCarry + pose.frontShoulder * DEG;
  const fElRad = fShRad + pose.frontElbow * DEG;
  const fWrRad = fElRad + pose.frontWrist * DEG;

  const rShRad = torsoArmCarry + pose.rearShoulder * DEG;
  const rElRad = rShRad + pose.rearElbow * DEG;

  let frontLeg = solveTwoBoneLimb(
    frontHipPos.x,
    frontHipPos.y,
    fHipRad,
    fKneeRad,
    fAnkleRad,
    THIGH_LEN,
    SHIN_LEN
  );
  let rearLeg = solveTwoBoneLimb(
    rearHipPos.x,
    rearHipPos.y,
    rHipRad,
    rKneeRad,
    rAnkleRad,
    THIGH_LEN,
    SHIN_LEN
  );
  let frontArm = solveTwoBoneLimb(
    frontShPos.x,
    frontShPos.y,
    fShRad,
    fElRad,
    fWrRad,
    UPPER_ARM_LEN,
    FOREARM_LEN
  );
  let rearArm = solveTwoBoneLimb(
    rearShPos.x,
    rearShPos.y,
    rShRad,
    rElRad,
    rElRad,
    UPPER_ARM_LEN,
    FOREARM_LEN
  );

  // SMART FOOT-LOCKING PASS (Grounded vs Sprint vs Airborne!)
  const lowestFootY = Math.max(frontLeg.y2, rearLeg.y2) + 5.5;
  let groundDeltaY = 0;
  if (resolvedMode === 'grounded') {
    groundDeltaY = clamp(SHINOBI_GROUND_Y - lowestFootY, -18, 18);
  } else if (resolvedMode === 'sprint') {
    if (lowestFootY > SHINOBI_GROUND_Y) {
      groundDeltaY = SHINOBI_GROUND_Y - lowestFootY;
    } else if (lowestFootY < SHINOBI_GROUND_Y - 12) {
      groundDeltaY = SHINOBI_GROUND_Y - 12 - lowestFootY;
    }
  }

  if (Math.abs(groundDeltaY) > 0.05) {
    for (let i = 0; i < solved.length; i++) {
      solved[i].worldY0 += groundDeltaY;
    }
    frontLeg = shiftLimbY(frontLeg, groundDeltaY);
    rearLeg = shiftLimbY(rearLeg, groundDeltaY);
    frontArm = shiftLimbY(frontArm, groundDeltaY);
    rearArm = shiftLimbY(rearArm, groundDeltaY);
  }

  const neckPos = transformSocketPoint(mesh.neckBindX, mesh.neckBindY, neckBone);
  const backPos = transformSocketPoint(mesh.backBindX, mesh.backBindY, chestBone);

  const chestStage = mesh.stageBones[chestIdx];
  const chestMid = transformSocketPoint(
    (chestStage.x0 + chestStage.x1) * 0.5,
    chestStage.y0 * 0.38 + chestStage.y1 * 0.62,
    chestBone
  );
  const chestLen = Math.max(24, Math.hypot(chestStage.x1 - chestStage.x0, chestStage.y1 - chestStage.y0));
  const chestSocket: DynamicBoneSocket = {
    x: chestMid.x,
    y: chestMid.y,
    rad: chestBone.deltaRad,
    length: chestLen,
    scale: clamp(chestLen / 38, 0.85, 1.15),
  };

  const pelvisStage = mesh.stageBones[pelvisIdx];
  const waistPos = transformSocketPoint(pelvisStage.x0, pelvisStage.y0, pelvisBone);
  const waistSocket: DynamicBoneSocket = {
    x: waistPos.x,
    y: waistPos.y,
    rad: pelvisBone.deltaRad,
    length: chestLen * 0.74,
    scale: chestSocket.scale,
  };

  const frontShoulderSocket: DynamicBoneSocket = {
    x: frontArm.x0,
    y: frontArm.y0,
    rad: chestBone.deltaRad * 0.55 + clamp(frontArm.upperRad * 0.2, -0.42, 0.42),
    length: UPPER_ARM_LEN,
    scale: chestSocket.scale,
  };

  const rearShoulderSocket: DynamicBoneSocket = {
    x: rearArm.x0,
    y: rearArm.y0,
    rad: chestBone.deltaRad * 0.55 + clamp(rearArm.upperRad * 0.2, -0.42, 0.42),
    length: UPPER_ARM_LEN,
    scale: chestSocket.scale,
  };

  const frontForearmSocket = limbSegmentSocket(frontArm, 0.52, FOREARM_LEN);
  const rearForearmSocket = limbSegmentSocket(rearArm, 0.52, FOREARM_LEN);
  const frontShinSocket = limbSegmentSocket(frontLeg, 0.52, SHIN_LEN);
  const rearShinSocket = limbSegmentSocket(rearLeg, 0.52, SHIN_LEN);

  // Weapon-specific grip orientation aligned to forearm tangent + wrist twist!
  const gripCfg = getWeaponGripConfig(weaponStyle);
  const frontWeaponRad = frontArm.lowerRad + Math.PI * 0.5 + pose.frontWrist * DEG + gripCfg.angleOffsetRad;
  const rearWeaponRad = rearArm.lowerRad + Math.PI * 0.5 + gripCfg.angleOffsetRad * 0.92;

  const torsoShiftX = pelvisBone.worldX0 - pelvisBone.bindX0;
  const torsoShiftY = pelvisBone.worldY0 - pelvisBone.bindY0;

  return {
    templateId: mesh.templateId,
    facing,
    solvedBones: solved,
    neckX: neckPos.x,
    neckY: neckPos.y,
    neckRad: neckBone.deltaRad + pose.headTilt * 0.55 * DEG,
    backX: backPos.x,
    backY: backPos.y,
    backRad: chestBone.deltaRad + pose.backLag * DEG,
    frontHandX: frontArm.x2,
    frontHandY: frontArm.y2,
    frontHandRad: frontWeaponRad,
    rearHandX: rearArm.x2,
    rearHandY: rearArm.y2,
    rearHandRad: rearWeaponRad,
    frontGripBiasRad: gripCfg.angleOffsetRad,
    rearGripBiasRad: gripCfg.angleOffsetRad * 0.92,
    weaponScale: mesh.profile.weaponScale * gripCfg.scaleMultiplier,
    frontLeg,
    rearLeg,
    frontArm,
    rearArm,
    chestSocket,
    waistSocket,
    frontShoulderSocket,
    rearShoulderSocket,
    frontForearmSocket,
    rearForearmSocket,
    frontShinSocket,
    rearShinSocket,
    torsoBounds: {
      x: mesh.stageOffsetX + torsoShiftX,
      y: mesh.stageOffsetY + torsoShiftY,
      w: mesh.drawW,
      h: mesh.drawH,
    },
  };
}

/**
 * Extracts the complete formal bone hierarchy, attachment sockets, and
 * component bounding boxes from any solved frame for the Rig Debugger overlay.
 */
export function buildRigDebugSnapshot(
  frame: SolvedShinobiBodyFrame,
  layerOrder: DynamicRenderLayerId[],
  hasBackItem: boolean,
  hasWeapon: boolean,
  hasOffhandWeapon: boolean
): RigDebugSnapshot {
  const spineX = (frame.waistSocket.x + frame.chestSocket.x) * 0.5;
  const spineY = (frame.waistSocket.y + frame.chestSocket.y) * 0.5;
  const headCenterX = frame.neckX + Math.sin(frame.neckRad) * 18;
  const headCenterY = frame.neckY - Math.cos(frame.neckRad) * 22;

  const bones: BoneDebugNode[] = [
    { id: 'ROOT', parentId: null, x: frame.waistSocket.x, y: SHINOBI_GROUND_Y, rotRad: 0, group: 'core' },
    { id: 'Pelvis', parentId: 'ROOT', x: frame.waistSocket.x, y: frame.waistSocket.y, rotRad: frame.waistSocket.rad, group: 'core' },
    { id: 'Spine', parentId: 'Pelvis', x: spineX, y: spineY, rotRad: frame.chestSocket.rad * 0.6, group: 'core' },
    { id: 'Chest', parentId: 'Spine', x: frame.chestSocket.x, y: frame.chestSocket.y, rotRad: frame.chestSocket.rad, group: 'core' },
    { id: 'Neck', parentId: 'Chest', x: frame.neckX, y: frame.neckY, rotRad: frame.neckRad, group: 'head' },
    { id: 'Head', parentId: 'Neck', x: headCenterX, y: headCenterY, rotRad: frame.neckRad, group: 'head' },

    // Near Side (Camera-facing)
    { id: 'Leg_Near', parentId: 'Pelvis', x: frame.frontLeg.x0, y: frame.frontLeg.y0, rotRad: frame.frontLeg.upperRad, group: 'near' },
    { id: 'Knee_Near', parentId: 'Leg_Near', x: frame.frontLeg.x1, y: frame.frontLeg.y1, rotRad: frame.frontLeg.lowerRad, group: 'near' },
    { id: 'Foot_Near', parentId: 'Knee_Near', x: frame.frontLeg.x2, y: frame.frontLeg.y2, rotRad: frame.frontLeg.endRad, group: 'near' },
    { id: 'Arm_Near', parentId: 'Chest', x: frame.frontArm.x0, y: frame.frontArm.y0, rotRad: frame.frontArm.upperRad, group: 'near' },
    { id: 'Elbow_Near', parentId: 'Arm_Near', x: frame.frontArm.x1, y: frame.frontArm.y1, rotRad: frame.frontArm.lowerRad, group: 'near' },
    { id: 'Hand_Near', parentId: 'Elbow_Near', x: frame.frontArm.x2, y: frame.frontArm.y2, rotRad: frame.frontArm.endRad, group: 'near' },

    // Far Side (Opponent-facing)
    { id: 'Leg_Far', parentId: 'Pelvis', x: frame.rearLeg.x0, y: frame.rearLeg.y0, rotRad: frame.rearLeg.upperRad, group: 'far' },
    { id: 'Knee_Far', parentId: 'Leg_Far', x: frame.rearLeg.x1, y: frame.rearLeg.y1, rotRad: frame.rearLeg.lowerRad, group: 'far' },
    { id: 'Foot_Far', parentId: 'Knee_Far', x: frame.rearLeg.x2, y: frame.rearLeg.y2, rotRad: frame.rearLeg.endRad, group: 'far' },
    { id: 'Arm_Far', parentId: 'Chest', x: frame.rearArm.x0, y: frame.rearArm.y0, rotRad: frame.rearArm.upperRad, group: 'far' },
    { id: 'Elbow_Far', parentId: 'Arm_Far', x: frame.rearArm.x1, y: frame.rearArm.y1, rotRad: frame.rearArm.lowerRad, group: 'far' },
    { id: 'Hand_Far', parentId: 'Elbow_Far', x: frame.rearArm.x2, y: frame.rearArm.y2, rotRad: frame.rearArm.endRad, group: 'far' },
  ];

  const attachments: AttachmentDebugNode[] = [
    { id: 'Head_Socket', x: frame.neckX, y: frame.neckY, rotRad: frame.neckRad, active: true },
    { id: 'Weapon_Near', x: frame.frontHandX, y: frame.frontHandY, rotRad: frame.frontHandRad, active: hasWeapon },
    { id: 'Weapon_Far', x: frame.rearHandX, y: frame.rearHandY, rotRad: frame.rearHandRad, active: hasOffhandWeapon },
    { id: 'Back_Item', x: frame.backX, y: frame.backY, rotRad: frame.backRad, active: hasBackItem },
  ];

  const bounds: ComponentBoundsDebug[] = [
    { slot: 'head', x: headCenterX - 24, y: headCenterY - 26, w: 48, h: 52 },
    {
      slot: 'body',
      x: frame.torsoBounds.x,
      y: frame.torsoBounds.y,
      w: frame.torsoBounds.w,
      h: Math.max(frame.torsoBounds.h, SHINOBI_GROUND_Y - frame.torsoBounds.y),
    },
  ];
  if (hasWeapon) {
    bounds.push({
      slot: 'palmWeapon',
      x: frame.frontHandX - 18,
      y: frame.frontHandY - 28,
      w: 58,
      h: 56,
    });
  }
  if (hasBackItem) {
    bounds.push({
      slot: 'backItem',
      x: frame.backX - 30,
      y: frame.backY - 28,
      w: 44,
      h: 58,
    });
  }

  return {
    facing: frame.facing,
    templateId: frame.templateId,
    bones,
    attachments,
    bounds,
    layerOrder,
  };
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngleShortest(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function lerpSocket(a: DynamicBoneSocket, b: DynamicBoneSocket, t: number): DynamicBoneSocket {
  return {
    x: lerpNum(a.x, b.x, t),
    y: lerpNum(a.y, b.y, t),
    rad: lerpAngleShortest(a.rad, b.rad, t),
    length: lerpNum(a.length, b.length, t),
    scale: lerpNum(a.scale, b.scale, t),
  };
}

function lerpSplitLimb(a: SolvedSplitLimb, b: SolvedSplitLimb, t: number): SolvedSplitLimb {
  const x0 = lerpNum(a.x0, b.x0, t);
  const y0 = lerpNum(a.y0, b.y0, t);
  const upperRad = lerpAngleShortest(a.upperRad, b.upperRad, t);
  const lowerRad = lerpAngleShortest(a.lowerRad, b.lowerRad, t);
  const endRad = lerpAngleShortest(a.endRad, b.endRad, t);
  const upperLen = lerpNum(a.upperLen, b.upperLen, t);
  const lowerLen = lerpNum(a.lowerLen, b.lowerLen, t);
  return solveTwoBoneLimb(x0, y0, upperRad, lowerRad, endRad, upperLen, lowerLen);
}

/**
 * Direct Bone-Mesh & Split-Limb Frame Interpolator with shortest-arc radian slerp
 * and smart foot-locking so Idle <-> Run <-> Attack <-> Hit <-> Cast transitions
 * glide seamlessly at 60 FPS with zero snaps or rubber stretching!
 */
export function interpolateSolvedShinobiBodyFrames(
  fromFrame: SolvedShinobiBodyFrame,
  toFrame: SolvedShinobiBodyFrame,
  t: number,
  _targetMesh?: CompiledShinobiBodyMesh,
  footMode: FootLockMode = 'grounded'
): SolvedShinobiBodyFrame {
  const ct = clamp(t, 0, 1);
  if (ct <= 0.0001 && fromFrame.templateId === toFrame.templateId) return fromFrame;
  if (ct >= 0.9999) return toFrame;

  const sameTemplate = fromFrame.templateId === toFrame.templateId;
  const fromById = sameTemplate ? null : new Map(fromFrame.solvedBones.map((b) => [b.id, b]));

  const blendedBones: SolvedShinobiBodyBone[] = toFrame.solvedBones.map((tb, idx) => {
    const fb = sameTemplate ? fromFrame.solvedBones[idx] : fromById?.get(tb.id);
    if (!fb) return tb;
    return {
      id: tb.id,
      bindX0: tb.bindX0,
      bindY0: tb.bindY0,
      worldX0: sameTemplate
        ? lerpNum(fb.worldX0, tb.worldX0, ct)
        : tb.bindX0 + lerpNum(fb.worldX0 - fb.bindX0, tb.worldX0 - tb.bindX0, ct),
      worldY0: sameTemplate
        ? lerpNum(fb.worldY0, tb.worldY0, ct)
        : tb.bindY0 + lerpNum(fb.worldY0 - fb.bindY0, tb.worldY0 - tb.bindY0, ct),
      deltaRad: lerpAngleShortest(fb.deltaRad, tb.deltaRad, ct),
      scaleX: lerpNum(fb.scaleX, tb.scaleX, ct),
      scaleY: lerpNum(fb.scaleY, tb.scaleY, ct),
    };
  });

  let frontLeg = lerpSplitLimb(fromFrame.frontLeg, toFrame.frontLeg, ct);
  let rearLeg = lerpSplitLimb(fromFrame.rearLeg, toFrame.rearLeg, ct);
  let frontArm = lerpSplitLimb(fromFrame.frontArm, toFrame.frontArm, ct);
  let rearArm = lerpSplitLimb(fromFrame.rearArm, toFrame.rearArm, ct);

  let groundShiftY = 0;
  const lowestFootY = Math.max(frontLeg.y2, rearLeg.y2) + 5.5;
  if (footMode === 'grounded') {
    groundShiftY = clamp(SHINOBI_GROUND_Y - lowestFootY, -12, 12);
  } else if (footMode === 'sprint' && lowestFootY > SHINOBI_GROUND_Y) {
    groundShiftY = SHINOBI_GROUND_Y - lowestFootY;
  }

  if (Math.abs(groundShiftY) > 0.05) {
    for (let i = 0; i < blendedBones.length; i++) {
      blendedBones[i].worldY0 += groundShiftY;
    }
    frontLeg = shiftLimbY(frontLeg, groundShiftY);
    rearLeg = shiftLimbY(rearLeg, groundShiftY);
    frontArm = shiftLimbY(frontArm, groundShiftY);
    rearArm = shiftLimbY(rearArm, groundShiftY);
  }

  const shiftSock = (sock: DynamicBoneSocket): DynamicBoneSocket =>
    groundShiftY !== 0 ? { ...sock, y: sock.y + groundShiftY } : sock;

  return {
    templateId: toFrame.templateId,
    facing: toFrame.facing,
    solvedBones: blendedBones,
    neckX: lerpNum(fromFrame.neckX, toFrame.neckX, ct),
    neckY: lerpNum(fromFrame.neckY, toFrame.neckY, ct) + groundShiftY,
    neckRad: lerpAngleShortest(fromFrame.neckRad, toFrame.neckRad, ct),
    backX: lerpNum(fromFrame.backX, toFrame.backX, ct),
    backY: lerpNum(fromFrame.backY, toFrame.backY, ct) + groundShiftY,
    backRad: lerpAngleShortest(fromFrame.backRad, toFrame.backRad, ct),
    frontHandX: frontArm.x2,
    frontHandY: frontArm.y2,
    frontHandRad: lerpAngleShortest(fromFrame.frontHandRad, toFrame.frontHandRad, ct),
    rearHandX: rearArm.x2,
    rearHandY: rearArm.y2,
    rearHandRad: lerpAngleShortest(fromFrame.rearHandRad, toFrame.rearHandRad, ct),
    frontGripBiasRad: lerpNum(fromFrame.frontGripBiasRad, toFrame.frontGripBiasRad, ct),
    rearGripBiasRad: lerpNum(fromFrame.rearGripBiasRad, toFrame.rearGripBiasRad, ct),
    weaponScale: lerpNum(fromFrame.weaponScale, toFrame.weaponScale, ct),
    frontLeg,
    rearLeg,
    frontArm,
    rearArm,
    chestSocket: shiftSock(lerpSocket(fromFrame.chestSocket, toFrame.chestSocket, ct)),
    waistSocket: shiftSock(lerpSocket(fromFrame.waistSocket, toFrame.waistSocket, ct)),
    frontShoulderSocket: {
      ...shiftSock(lerpSocket(fromFrame.frontShoulderSocket, toFrame.frontShoulderSocket, ct)),
      x: frontArm.x0,
      y: frontArm.y0,
    },
    rearShoulderSocket: {
      ...shiftSock(lerpSocket(fromFrame.rearShoulderSocket, toFrame.rearShoulderSocket, ct)),
      x: rearArm.x0,
      y: rearArm.y0,
    },
    frontForearmSocket: limbSegmentSocket(frontArm, 0.52, FOREARM_LEN),
    rearForearmSocket: limbSegmentSocket(rearArm, 0.52, FOREARM_LEN),
    frontShinSocket: limbSegmentSocket(frontLeg, 0.52, SHIN_LEN),
    rearShinSocket: limbSegmentSocket(rearLeg, 0.52, SHIN_LEN),
    torsoBounds: {
      x: lerpNum(fromFrame.torsoBounds.x, toFrame.torsoBounds.x, ct),
      y: lerpNum(fromFrame.torsoBounds.y, toFrame.torsoBounds.y, ct) + groundShiftY,
      w: lerpNum(fromFrame.torsoBounds.w, toFrame.torsoBounds.w, ct),
      h: lerpNum(fromFrame.torsoBounds.h, toFrame.torsoBounds.h, ct),
    },
  };
}

// ============================================================================
// ZERO-SEAM 2D LBS PURE TORSO-CORE TRIANGLE RENDERER
// ============================================================================

export function drawSkinnedShinobiBodyMesh(
  ctx: CanvasRenderingContext2D,
  mesh: CompiledShinobiBodyMesh,
  frame: SolvedShinobiBodyFrame,
  dyedTexture: HTMLCanvasElement
): void {
  const verts = mesh.vertices;
  const idx = mesh.indices;
  const bones = frame.solvedBones;

  const bCos = new Float32Array(bones.length);
  const bSin = new Float32Array(bones.length);
  for (let i = 0; i < bones.length; i++) {
    bCos[i] = Math.cos(bones[i].deltaRad);
    bSin[i] = Math.sin(bones[i].deltaRad);
  }

  const posX = new Float32Array(verts.length);
  const posY = new Float32Array(verts.length);

  for (let i = 0; i < verts.length; i++) {
    const v = verts[i];
    let ox = 0;
    let oy = 0;

    const accum = (bi: number, w: number) => {
      if (w <= 0.0001) return;
      const b = bones[bi];
      const dx = (v.bx - b.bindX0) * b.scaleX;
      const dy = (v.by - b.bindY0) * b.scaleY;
      ox += (b.worldX0 + dx * bCos[bi] - dy * bSin[bi]) * w;
      oy += (b.worldY0 + dx * bSin[bi] + dy * bCos[bi]) * w;
    };

    accum(v.b0, v.w0);
    accum(v.b1, v.w1);
    accum(v.b2, v.w2);
    accum(v.b3, v.w3);

    posX[i] = ox;
    posY[i] = oy;
  }

  const tw = mesh.texW;
  const th = mesh.texH;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  for (let t = 0; t < idx.length; t += 3) {
    const i0 = idx[t];
    const i1 = idx[t + 1];
    const i2 = idx[t + 2];

    const x0 = posX[i0];
    const y0 = posY[i0];
    const x1 = posX[i1];
    const y1 = posY[i1];
    const x2 = posX[i2];
    const y2 = posY[i2];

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
    const exp = (px: number, py: number): [number, number] => {
      const dx = px - cx;
      const dy = py - cy;
      const len = Math.hypot(dx, dy) || 1;
      return [px + (dx / len) * 0.42, py + (dy / len) * 0.42];
    };
    const [ex0, ey0] = exp(x0, y0);
    const [ex1, ey1] = exp(x1, y1);
    const [ex2, ey2] = exp(x2, y2);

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
    ctx.transform(a, b, c, d, e, f);
    ctx.drawImage(dyedTexture, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}
