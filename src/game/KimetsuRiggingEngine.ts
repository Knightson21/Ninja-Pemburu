import {
  RIG_ACTION_DURATIONS,
  RIG_BONE_KEYFRAMES,
  blendRigBonePoses,
  evaluateRigBonePose,
  renderArticulatedShinobiCell,
  renderArticulatedShinobiLive,
  sampleRigBoneFrame,
  type RigAction,
  type RigBonePose,
  type RigCharacterSpec,
  type RigExpression,
} from './KimetsuRig2DEngine';
import {
  prewarmShinobiBodyTemplates,
  subscribeShinobiBodyReady,
} from './skinnedShinobiBodyMesh';
import type { Gender } from './types';

/**
 * ============================================================================
 * KIMETSU RIGGING ENGINE v5 — 6.5-HEAD PAINTED SUMI-E LBS + 2D SKELETAL RIG
 * ============================================================================
 * 100% offline unified painted sumi-e LBS body + calligraphic shounen head rig.
 *
 * Powers BOTH:
 *  1. Direct 60 FPS hierarchical bone & LBS mesh rendering via `KimetsuRig2DEngine.ts`
 *     (used across Battle, Village Hub, Character Create, Rumah Studio, Shop,
 *     Blacksmith, Bust-Up Portraits, Sensei Shin, NPCs & all 38 Humanoid Enemies).
 *  2. Synchronous 6x6 offline spritesheet atlas & action-strip baking for the
 *     Spritesheet Inspector & Sakuga Gallery.
 */

export type KimetsuRigCoreAction = 'idle' | 'run' | 'attack' | 'cast' | 'hit' | 'win';
export type KimetsuRigAction = RigAction;
export type KimetsuRigSpec = RigCharacterSpec;
export type { RigBonePose, RigCharacterSpec, RigExpression };

export {
  RIG_ACTION_DURATIONS,
  RIG_BONE_KEYFRAMES,
  blendRigBonePoses,
  evaluateRigBonePose,
  renderArticulatedShinobiCell,
  renderArticulatedShinobiLive,
  sampleRigBoneFrame,
};

export const KIMETSU_RIG_CORE_ROWS: readonly KimetsuRigCoreAction[] = [
  'idle',
  'run',
  'attack',
  'cast',
  'hit',
  'win',
] as const;

export const KIMETSU_RIG_ALL_ACTIONS: readonly KimetsuRigAction[] = [
  'idle',
  'run',
  'attack',
  'cast',
  'hit',
  'dodge',
  'win',
  'dead',
] as const;

export const KIMETSU_RIG_COLS = 6;

export const KIMETSU_RIG_GRID = {
  cols: KIMETSU_RIG_COLS,
  rows: 6,
  cellW: 256,
  cellH: 256,
  sheetW: 256 * KIMETSU_RIG_COLS,
  sheetH: 256 * 6,
  canonicalFacing: 'right' as const,
  groundBaselineY: 240,
} as const;

export interface KimetsuRigCellRect {
  row: number;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface KimetsuRiggedGridAtlas {
  signature: string;
  facing: 'right';
  rows: number;
  cols: number;
  cellW: number;
  cellH: number;
  fullGridDataUrl: string;
  actionStrips: Record<KimetsuRigAction, string>;
}

export function getKimetsuRigCellRect(
  action: KimetsuRigCoreAction,
  frameIdx: number
): KimetsuRigCellRect {
  const row = Math.max(0, KIMETSU_RIG_CORE_ROWS.indexOf(action));
  const col = Math.max(0, Math.min(KIMETSU_RIG_GRID.cols - 1, Math.floor(frameIdx)));
  return {
    row,
    col,
    x: col * KIMETSU_RIG_GRID.cellW,
    y: row * KIMETSU_RIG_GRID.cellH,
    w: KIMETSU_RIG_GRID.cellW,
    h: KIMETSU_RIG_GRID.cellH,
  };
}

/**
 * Deterministic signature covering EVERY customizable Head attribute plus
 * Body Full outfit, Hand Weapon, Back Item, Element, and Reincarnation tier.
 */
export function buildKimetsuRigSignature(spec: KimetsuRigSpec): string {
  const app = spec.appearance;
  const gender: Gender = app?.gender === 'wanita' ? 'wanita' : 'pria';
  return [
    'ns_gear_v14_shop_visual_parity',
    KIMETSU_RIG_GRID.canonicalFacing,
    // Slot 1: Head (Full Customization)
    gender,
    app?.skinColor ?? '#F7D3B0',
    app?.faceStyle ?? 0,
    app?.eyeColor ?? '#1E293B',
    app?.faceAccessory ?? 'tidak_ada',
    app?.hairStyle ?? 0,
    app?.hairColor ?? '#1B1119',
    app?.hairTipColor ?? '',
    app?.headbandStyle ?? 'dahi',
    app?.headbandColor ?? '#C82318',
    app?.headgear ?? 'tidak_ada',
    // Slot 2: Body Full & Dynamic Zirah Layers (Equip-Only)
    spec.bodyEquipmentId ?? '',
    app?.armorStyle ?? 'standar',
    app?.ninjaSagaCostumeId ?? '',
    spec.outfitPrimary ?? '',
    spec.outfitAccent ?? '',
    spec.outfitAuraColor ?? '',
    spec.vambraceStyle ?? '',
    spec.vambracePrimaryColor ?? '',
    spec.vambraceAccentColor ?? '',
    spec.greavesStyle ?? '',
    spec.greavesPrimaryColor ?? '',
    spec.greavesAccentColor ?? '',
    // Slot 3: Hand Weapon (Equip-Only)
    spec.weaponId ?? '',
    spec.weaponStyle ?? 'katana',
    spec.weaponPrimaryColor ?? '',
    spec.weaponAccentColor ?? '',
    spec.weaponAuraColor ?? '',
    // Slot 4: Back Item (Buy-Only)
    spec.backStyle ?? 'tidak_ada',
    spec.backPrimaryColor ?? '',
    spec.backAccentColor ?? '',
    spec.backAuraColor ?? '',
    // Element & Prestige
    spec.element ?? 'angin',
    spec.reincarnationCount ?? 0,
  ].join('|');
}

// ============================================================================
// SYNCHRONOUS 6x6 OFFLINE SPRITESHEET BAKER (LRU CACHED)
// ============================================================================

const rigAtlasCache = new Map<string, KimetsuRiggedGridAtlas>();
const MAX_ATLAS_CACHE = 24;

if (typeof window !== 'undefined') {
  subscribeShinobiBodyReady(() => {
    rigAtlasCache.clear();
  });
}

function putAtlasCache(atlas: KimetsuRiggedGridAtlas): KimetsuRiggedGridAtlas {
  if (rigAtlasCache.has(atlas.signature)) {
    rigAtlasCache.delete(atlas.signature);
  } else if (rigAtlasCache.size >= MAX_ATLAS_CACHE) {
    const oldest = rigAtlasCache.keys().next().value;
    if (oldest) rigAtlasCache.delete(oldest);
  }
  rigAtlasCache.set(atlas.signature, atlas);
  return atlas;
}

function renderActionStripDataUrl(spec: KimetsuRigSpec, action: KimetsuRigAction): string {
  const { cols, cellW, cellH } = KIMETSU_RIG_GRID;
  const stripCanvas = document.createElement('canvas');
  stripCanvas.width = cellW * cols;
  stripCanvas.height = cellH;
  const ctx = stripCanvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    for (let col = 0; col < cols; col++) {
      const pose = sampleRigBoneFrame(action, col);
      renderArticulatedShinobiCell(ctx, col * cellW, 0, spec, pose, { drawGroundShadow: true });
    }
  }
  return stripCanvas.toDataURL('image/png');
}

function bakeFullGridAtlas(spec: KimetsuRigSpec): KimetsuRiggedGridAtlas {
  const signature = buildKimetsuRigSignature(spec);
  const { cols, rows, cellW, cellH, sheetW, sheetH } = KIMETSU_RIG_GRID;

  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = sheetW;
  fullCanvas.height = sheetH;
  const fctx = fullCanvas.getContext('2d');

  const actionStrips = {} as Record<KimetsuRigAction, string>;

  for (let row = 0; row < KIMETSU_RIG_CORE_ROWS.length; row++) {
    const action = KIMETSU_RIG_CORE_ROWS[row];
    const stripCanvas = document.createElement('canvas');
    stripCanvas.width = cellW * cols;
    stripCanvas.height = cellH;
    const sctx = stripCanvas.getContext('2d');

    if (sctx) {
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = 'high';
      for (let col = 0; col < cols; col++) {
        const pose = sampleRigBoneFrame(action, col);
        renderArticulatedShinobiCell(sctx, col * cellW, 0, spec, pose, { drawGroundShadow: true });
      }
      if (fctx) {
        fctx.drawImage(stripCanvas, 0, row * cellH);
      }
    }
    actionStrips[action] = stripCanvas.toDataURL('image/png');
  }

  // Extra combat actions (dodge, dead) share the exact same 6-frame articulated pipeline
  actionStrips.dodge = renderActionStripDataUrl(spec, 'dodge');
  actionStrips.dead = renderActionStripDataUrl(spec, 'dead');

  return {
    signature,
    facing: KIMETSU_RIG_GRID.canonicalFacing,
    rows,
    cols,
    cellW,
    cellH,
    fullGridDataUrl: fullCanvas.toDataURL('image/png'),
    actionStrips,
  };
}

/**
 * Synchronously bakes or fetches the 6x6 offline spritesheet grid + 8 action
 * strips directly from the 3.7-head articulated 2D skeleton rig.
 */
export function composeKimetsuRiggedGridSync(
  spec: KimetsuRigSpec
): KimetsuRiggedGridAtlas | null {
  if (typeof document === 'undefined') return null;
  const sig = buildKimetsuRigSignature(spec);
  const cached = rigAtlasCache.get(sig);
  if (cached) return cached;
  return putAtlasCache(bakeFullGridAtlas(spec));
}

export async function composeKimetsuRiggedGrid(
  spec: KimetsuRigSpec
): Promise<KimetsuRiggedGridAtlas> {
  const atlas = composeKimetsuRiggedGridSync(spec);
  if (atlas) return atlas;
  throw new Error('Canvas tidak tersedia untuk menyusun spritesheet offline.');
}

export function prewarmKimetsuRigEngine(_spec?: KimetsuRigSpec): void {
  prewarmShinobiBodyTemplates();
}

export function getKimetsuRigCacheStats(): {
  cachedAtlases: number;
  cachedLayers: number;
  gridSpec: typeof KIMETSU_RIG_GRID;
} {
  return {
    cachedAtlases: rigAtlasCache.size,
    cachedLayers: 0,
    gridSpec: KIMETSU_RIG_GRID,
  };
}
