import {
  KIMETSU_RIG_GRID,
  buildKimetsuRigSignature,
  composeKimetsuRiggedGrid,
  composeKimetsuRiggedGridSync,
  prewarmKimetsuRigEngine,
  type KimetsuRigSpec,
} from './KimetsuRiggingEngine';
import {
  KIMETSU_CELL_H,
  KIMETSU_CELL_W,
  KIMETSU_GRID_COLS,
  buildKimetsuFullSignature,
  getCachedKimetsuAtlasSync,
  getOrForgeKimetsuAtlas,
  prewarmKimetsuBaseSheets,
  type KimetsuArchetypeId,
  type KimetsuForgeSpec,
} from './kimetsuSpritesheetEngine';
import type {
  AppearanceConfig,
  BackVisualStyle,
  ElementType,
  GreavesVisualStyle,
  VambraceVisualStyle,
  WeaponVisualStyle,
} from './types';

/**
 * ============================================================================
 * 100% OFFLINE SHINOBI SPRITESHEET & RIG ADAPTER
 * ============================================================================
 * - Player characters: Powered directly by the 3.7-head articulated 2D skeleton
 *   (`KimetsuRig2DEngine.ts` via `KimetsuRiggingEngine.ts`), rendering live at
 *   60 FPS with 0ms startup latency and baking 6x6 offline strips on demand.
 * - Main Shinobi Enemies: 4 curated offline full 6-action Kimetsu enemy sheets
 *   (Ronin, Assassin, Samurai, Kunoichi) with faction dye & rim lighting.
 */

export type ShinobiSheetAction =
  | 'idle'
  | 'run'
  | 'attack'
  | 'cast'
  | 'hit'
  | 'dodge'
  | 'win'
  | 'dead';

export const ALL_SHINOBI_SHEET_ACTIONS: readonly ShinobiSheetAction[] = [
  'idle',
  'run',
  'attack',
  'cast',
  'hit',
  'dodge',
  'win',
  'dead',
] as const;

export const SHINOBI_ACTION_META: Record<
  ShinobiSheetAction,
  {
    label: string;
    frameCount: number;
    fps: number;
    loop: boolean;
    holdLast: boolean;
    /** Relative anime hold weights for 4-frame enemy sheet playback */
    enemyFrameWeights: readonly [number, number, number, number];
  }
> = {
  idle: {
    label: 'Berdiri (Idle)',
    frameCount: KIMETSU_RIG_GRID.cols,
    fps: 7,
    loop: true,
    holdLast: false,
    enemyFrameWeights: [1.35, 0.9, 1.25, 0.9],
  },
  run: {
    label: 'Lari (Run)',
    frameCount: KIMETSU_RIG_GRID.cols,
    fps: 12,
    loop: true,
    holdLast: false,
    enemyFrameWeights: [1.0, 0.85, 1.0, 0.85],
  },
  attack: {
    label: 'Serang (Attack)',
    frameCount: KIMETSU_RIG_GRID.cols,
    fps: 12,
    loop: false,
    holdLast: false,
    enemyFrameWeights: [1.3, 0.65, 1.35, 0.95],
  },
  cast: {
    label: 'Jurus (Cast)',
    frameCount: KIMETSU_RIG_GRID.cols,
    fps: 10,
    loop: false,
    holdLast: false,
    enemyFrameWeights: [1.1, 0.9, 1.25, 0.95],
  },
  hit: {
    label: 'Kena (Hit)',
    frameCount: KIMETSU_RIG_GRID.cols,
    fps: 12,
    loop: false,
    holdLast: false,
    enemyFrameWeights: [0.7, 1.35, 1.0, 0.95],
  },
  dodge: {
    label: 'Hindar (Dodge)',
    frameCount: KIMETSU_RIG_GRID.cols,
    fps: 14,
    loop: false,
    holdLast: false,
    enemyFrameWeights: [0.75, 1.15, 1.05, 0.85],
  },
  win: {
    label: 'Menang (Win)',
    frameCount: KIMETSU_RIG_GRID.cols,
    fps: 8,
    loop: false,
    holdLast: true,
    enemyFrameWeights: [0.95, 1.0, 1.25, 1.2],
  },
  dead: {
    label: 'Tumbang (Dead)',
    frameCount: KIMETSU_RIG_GRID.cols,
    fps: 9,
    loop: false,
    holdLast: true,
    enemyFrameWeights: [0.85, 0.9, 1.1, 1.4],
  },
};

export const SHINOBI_CELL_W = KIMETSU_RIG_GRID.cellW;
export const SHINOBI_CELL_H = KIMETSU_RIG_GRID.cellH;

export type ShinobiAnimState =
  | ShinobiSheetAction
  | 'static_fullbody'
  | 'stand'
  | 'walk'
  | 'anticipation'
  | 'backhop'
  | 'spin_kick'
  | 'throw_burst'
  | 'sky_summon'
  | 'palm_slam'
  | 'guard_seal'
  | 'crouch_charge'
  | 'surge_coil'
  | 'aerial_leap'
  | 'ground_slam'
  | 'ragdoll_combo'
  | 'stunned';

export function mapAnimStateToSheetAction(state?: string): ShinobiSheetAction {
  switch (state) {
    case 'run':
    case 'walk':
      return 'run';
    case 'attack':
    case 'spin_kick':
    case 'throw_burst':
    case 'aerial_leap':
    case 'ground_slam':
    case 'ragdoll_combo':
      return 'attack';
    case 'cast':
    case 'sky_summon':
    case 'palm_slam':
    case 'guard_seal':
    case 'crouch_charge':
    case 'surge_coil':
    case 'anticipation':
      return 'cast';
    case 'hit':
    case 'stunned':
      return 'hit';
    case 'dodge':
    case 'backhop':
      return 'dodge';
    case 'win':
      return 'win';
    case 'dead':
      return 'dead';
    case 'idle':
    case 'stand':
    case 'static_fullbody':
    default:
      return 'idle';
  }
}

export interface ShinobiSheetBuildSpec {
  appearance: AppearanceConfig;
  bodyEquipmentId?: string;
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
  vambraceStyle?: VambraceVisualStyle;
  vambracePrimaryColor?: string;
  vambraceAccentColor?: string;
  vambraceAuraColor?: string;
  greavesStyle?: GreavesVisualStyle;
  greavesPrimaryColor?: string;
  greavesAccentColor?: string;
  greavesAuraColor?: string;
  element?: ElementType;
  bloodlineColor?: string;
  reincarnationCount?: number;
  kimetsuArchetype?: KimetsuArchetypeId;
  variantSeed?: number;
  labelHint?: string;
}

export interface BakedSpritesheetStrip {
  action: ShinobiSheetAction;
  dataUrl: string;
  fullSheetDataUrl?: string;
  archetype?: KimetsuArchetypeId;
  frameCount: number;
  cellW: number;
  cellH: number;
  fps: number;
  loop: boolean;
  holdLast: boolean;
}

export type ShinobiSpritesheetAtlas = Record<ShinobiSheetAction, BakedSpritesheetStrip>;

export function isEnemyKimetsuSpec(spec: ShinobiSheetBuildSpec): boolean {
  return Boolean(spec.kimetsuArchetype && spec.kimetsuArchetype.startsWith('enemy_'));
}

export function toKimetsuRigSpec(spec: ShinobiSheetBuildSpec): KimetsuRigSpec {
  return {
    appearance: spec.appearance,
    bodyEquipmentId: spec.bodyEquipmentId,
    outfitPrimary: spec.outfitPrimary,
    outfitAccent: spec.outfitAccent,
    outfitAuraColor: spec.outfitAuraColor,
    weaponId: spec.weaponId,
    weaponStyle: spec.weaponStyle,
    weaponPrimaryColor: spec.weaponPrimaryColor,
    weaponAccentColor: spec.weaponAccentColor,
    weaponAuraColor: spec.weaponAuraColor,
    backStyle: spec.backStyle,
    backPrimaryColor: spec.backPrimaryColor,
    backAccentColor: spec.backAccentColor,
    backAuraColor: spec.backAuraColor,
    vambraceStyle: spec.vambraceStyle,
    vambracePrimaryColor: spec.vambracePrimaryColor,
    vambraceAccentColor: spec.vambraceAccentColor,
    vambraceAuraColor: spec.vambraceAuraColor,
    greavesStyle: spec.greavesStyle,
    greavesPrimaryColor: spec.greavesPrimaryColor,
    greavesAccentColor: spec.greavesAccentColor,
    greavesAuraColor: spec.greavesAuraColor,
    element: spec.element,
    bloodlineColor: spec.bloodlineColor,
    reincarnationCount: spec.reincarnationCount,
  };
}

function toEnemyKimetsuSpec(spec: ShinobiSheetBuildSpec): KimetsuForgeSpec {
  return {
    appearance: spec.appearance,
    outfitPrimary: spec.outfitPrimary,
    outfitAccent: spec.outfitAccent,
    outfitAuraColor: spec.outfitAuraColor,
    weaponId: spec.weaponId,
    weaponStyle: spec.weaponStyle,
    weaponPrimaryColor: spec.weaponPrimaryColor,
    weaponAccentColor: spec.weaponAccentColor,
    weaponAuraColor: spec.weaponAuraColor,
    backStyle: spec.backStyle,
    backPrimaryColor: spec.backPrimaryColor,
    backAccentColor: spec.backAccentColor,
    backAuraColor: spec.backAuraColor,
    element: spec.element,
    bloodlineColor: spec.bloodlineColor,
    reincarnationCount: spec.reincarnationCount,
    archetypeOverride: spec.kimetsuArchetype,
  };
}

export function buildShinobiSheetSignature(spec: ShinobiSheetBuildSpec): string {
  if (isEnemyKimetsuSpec(spec)) {
    return buildKimetsuFullSignature(toEnemyKimetsuSpec(spec));
  }
  return buildKimetsuRigSignature(toKimetsuRigSpec(spec));
}

export function bakeShinobiFallbackStrip(
  action: ShinobiSheetAction,
  spec: ShinobiSheetBuildSpec
): BakedSpritesheetStrip | null {
  const meta = SHINOBI_ACTION_META[action];
  if (isEnemyKimetsuSpec(spec)) {
    const cached = getCachedKimetsuAtlasSync(toEnemyKimetsuSpec(spec));
    if (!cached) return null;
    return {
      action,
      dataUrl: cached.actionStrips[action],
      fullSheetDataUrl: cached.fullSheetDataUrl,
      archetype: cached.archetype,
      frameCount: KIMETSU_GRID_COLS,
      cellW: KIMETSU_CELL_W,
      cellH: KIMETSU_CELL_H,
      fps: meta.fps,
      loop: meta.loop,
      holdLast: meta.holdLast,
    };
  }

  const rigged = composeKimetsuRiggedGridSync(toKimetsuRigSpec(spec));
  if (!rigged) return null;
  return {
    action,
    dataUrl: rigged.actionStrips[action],
    fullSheetDataUrl: rigged.fullGridDataUrl,
    frameCount: rigged.cols,
    cellW: rigged.cellW,
    cellH: rigged.cellH,
    fps: meta.fps,
    loop: meta.loop,
    holdLast: meta.holdLast,
  };
}

export async function getOrBakeShinobiStrip(
  action: ShinobiSheetAction,
  spec: ShinobiSheetBuildSpec
): Promise<BakedSpritesheetStrip> {
  const meta = SHINOBI_ACTION_META[action];
  if (isEnemyKimetsuSpec(spec)) {
    const atlas = await getOrForgeKimetsuAtlas(toEnemyKimetsuSpec(spec), { emitToast: false });
    return {
      action,
      dataUrl: atlas.actionStrips[action],
      fullSheetDataUrl: atlas.fullSheetDataUrl,
      archetype: atlas.archetype,
      frameCount: KIMETSU_GRID_COLS,
      cellW: KIMETSU_CELL_W,
      cellH: KIMETSU_CELL_H,
      fps: meta.fps,
      loop: meta.loop,
      holdLast: meta.holdLast,
    };
  }

  const rigged = await composeKimetsuRiggedGrid(toKimetsuRigSpec(spec));
  return {
    action,
    dataUrl: rigged.actionStrips[action],
    fullSheetDataUrl: rigged.fullGridDataUrl,
    frameCount: rigged.cols,
    cellW: rigged.cellW,
    cellH: rigged.cellH,
    fps: meta.fps,
    loop: meta.loop,
    holdLast: meta.holdLast,
  };
}

export function prewarmShinobiStrips(
  spec: ShinobiSheetBuildSpec,
  _actions?: readonly ShinobiSheetAction[]
): void {
  prewarmKimetsuRigEngine(toKimetsuRigSpec(spec));
  prewarmKimetsuBaseSheets();
}
