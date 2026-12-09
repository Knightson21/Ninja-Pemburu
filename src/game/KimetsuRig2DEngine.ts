import {
  buildRigDebugSnapshot,
  getCompiledShinobiBodyForOutfitSync,
  getDyedShinobiBodyTexture,
  resolveShinobiBodyTemplateId,
  solveShinobiBodyMeshPose,
  type SolvedShinobiBodyFrame,
} from './skinnedShinobiBodyMesh';
import {
  getCasBackItemSpriteSync,
  getCasHeadgearSpriteSync,
  getCasWeaponSpriteSync,
  resolveCasShopTorsoEntry,
} from './casEquipmentAtlas';
import { renderSumieLayeredBodyComposite } from './sumieCostumeLayering';
import {
  drawRigDebugOverlay,
  getWeaponGripConfig,
  type CharacterFacing,
  type RigDebugOptions,
  type RigDebugSnapshot,
} from '../character/core/ModularCharacterFramework';
import type {
  AppearanceConfig,
  ArmorStyleType,
  BackVisualStyle,
  ElementType,
  FaceAccessoryType,
  Gender,
  GreavesVisualStyle,
  HeadbandStyle,
  HeadgearType,
  VambraceVisualStyle,
  WeaponVisualStyle,
} from './types';

/**
 * ============================================================================
 * KIMETSU RIG 2D ENGINE — TRUE 3.7-HEAD ARTICULATED ANIME SKELETON (100% OFFLINE)
 * ============================================================================
 * Built completely from scratch with a strict Zero-Frankenstein Seam Contract:
 *  - Proportion: Classic Ninja Saga modern 3.7-head ratio on a 256x256 stage.
 *  - Style: Crisp ufotable Kimetsu sumi-ink outlines (#140E1A), 2-tone cel
 *    shading, unified top-right lighting, and Breathing-Style elemental VFX.
 *  - Strict 4-Slot Architecture:
 *      1. HEAD (full customization: gender, skin, 8 faces, eye color, face acc,
 *         12 split-layer Kimetsu hairs + hat-tuck, headband, headgear).
 *      2. FULL BODY OUTFIT (equip-only cohesive costumes built directly on
 *         ball-socket articulated torso, arms, sleeves, legs & zori — ZERO
 *         pasted stickers, ZERO double arms; neck & hands inherit Head skin).
 *      3. HAND WEAPON (equip-only iconic weapons held inside Sandwich Grip
 *         between rear palm and front wrapped fingers).
 *      4. BACK ITEM (buy-only iconic back gear anchored to upper spine with
 *         secondary spring lag).
 */

export type RigAction = 'idle' | 'run' | 'attack' | 'cast' | 'hit' | 'dodge' | 'win' | 'dead';

export interface RigCharacterSpec {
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
}

export type RigExpression = 'neutral' | 'fierce' | 'wince' | 'proud' | 'ko';

/**
 * True hierarchical 2D skeletal bone pose (all angles in degrees).
 * Positive angles rotate clockwise in canvas space (character faces 3/4 right).
 */
export interface RigBonePose {
  rootDx: number;
  rootDy: number;
  pelvisY: number; // default 154 in 256x256 space
  torsoTilt: number;
  headTilt: number;
  // Legs (0° = straight down; negative = forward right, positive = backward left)
  frontHip: number;
  frontKnee: number; // positive bends lower leg backward (anatomical knee!)
  frontAnkle: number;
  rearHip: number;
  rearKnee: number;
  rearAnkle: number;
  // Arms (0° = straight down; negative = forward/up right, positive = back left)
  frontShoulder: number;
  frontElbow: number; // negative bends forearm forward/up toward right
  frontWrist: number;
  rearShoulder: number;
  rearElbow: number;
  // Secondary spring & 4-channel anime hair physics (degrees / shear)
  hairSway: number;
  hairBackLag: number; // Back hair volume inertia lag
  hairTailMid: number; // Pendulum upper-mid segment (ponytails, braids, twintails)
  hairTailTip: number; // Pendulum tip segment (phase-delayed S-curve whip!)
  hairBangSway: number; // Delicate front bangs & cheek sidelock flutter
  hairAhogeSpring: number; // High-frequency springy ahoge & flyaway bounce
  haoriBillow: number;
  bandWave: number;
  backLag: number;
  // Action VFX & cinematic channels
  alpha: number;
  weaponSmear: number;
  slashArc: number;
  slashProgress: number;
  castAura: number;
  hitSpark: number;
  dustPuff: number;
  ghostTrail: number;
  winSparkle: number;
  expression: RigExpression;
  blink: number; // 0 = open, 1 = closed
  eyeGazeX: number; // -1..1 subtle horizontal pupil glance
  eyeGazeY: number; // -1..1 subtle vertical pupil glance
  irisShimmer: number; // 0..1 living crystalline iris catchlight pulse
  vfxPhase: number;
}

// ============================================================================
// COLOR & UFOTABLE IRO-TORE CEL-SHADING PALETTE (UNIFIED TOP-RIGHT KEY LIGHT)
// ============================================================================

const INK = '#100A16';
const INK_SOFT = '#2B1F3A';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface CelTone {
  base: string;
  shadow: string;
  shadow2: string;
  deep: string;
  light: string;
  rim: string;
  subsurface: string;
  ink: string; // Iro-Tore color-tinted interior lineart!
}

const ELEMENT_PALETTE: Record<
  ElementType,
  { main: string; glow: string; bright: string; deep: string; rim: string }
> = {
  api: { main: '#EF4444', glow: '#FB923C', bright: '#FEF08A', deep: '#7F1D1D', rim: '#FDBA74' },
  air: { main: '#0284C7', glow: '#38BDF8', bright: '#E0F2FE', deep: '#0C4A6E', rim: '#7DD3FC' },
  petir: { main: '#EAB308', glow: '#FDE047', bright: '#FEFCE8', deep: '#713F12', rim: '#FEF08A' },
  angin: { main: '#10B981', glow: '#34D399', bright: '#D1FAE5', deep: '#064E3B', rim: '#6EE7B7' },
  tanah: { main: '#D97706', glow: '#F59E0B', bright: '#FEF3C7', deep: '#78350F', rim: '#FDE68A' },
};

function parseHex(hex: string | undefined, fallback: string): RGB {
  const src = (hex && /^#?[0-9a-fA-F]{3,6}$/.test(hex.trim()) ? hex.trim() : fallback).replace(
    /^#/,
    ''
  );
  if (src.length === 3) {
    return {
      r: parseInt(src[0] + src[0], 16),
      g: parseInt(src[1] + src[1], 16),
      b: parseInt(src[2] + src[2], 16),
    };
  }
  return {
    r: parseInt(src.slice(0, 2), 16),
    g: parseInt(src.slice(2, 4), 16),
    b: parseInt(src.slice(4, 6), 16),
  };
}

function rgbCss(r: number, g: number, b: number, a = 1): string {
  const cr = Math.max(0, Math.min(255, Math.round(r)));
  const cg = Math.max(0, Math.min(255, Math.round(g)));
  const cb = Math.max(0, Math.min(255, Math.round(b)));
  return a >= 0.999 ? `rgb(${cr},${cg},${cb})` : `rgba(${cr},${cg},${cb},${a.toFixed(3)})`;
}

function deriveCelTone(hex: string | undefined, fallback: string, warmSkin = false): CelTone {
  const c = parseHex(hex, fallback);
  if (warmSkin) {
    // ufotable anime skin: warm peach-rose 1-shadow, crimson-umber 2-shadow occlusion,
    // saturated coral subsurface terminator, and warm mahogany Iro-Tore interior lineart!
    return {
      base: rgbCss(c.r, c.g, c.b),
      shadow: rgbCss(c.r * 0.89, c.g * 0.74, c.b * 0.69),
      shadow2: rgbCss(c.r * 0.77, c.g * 0.56, c.b * 0.54),
      deep: rgbCss(c.r * 0.68, c.g * 0.46, c.b * 0.45),
      light: rgbCss(c.r + (255 - c.r) * 0.46, c.g + (255 - c.g) * 0.38, c.b + (255 - c.b) * 0.3),
      rim: rgbCss(c.r + (255 - c.r) * 0.68, c.g + (255 - c.g) * 0.6, c.b + (255 - c.b) * 0.52),
      subsurface: rgbCss(Math.min(255, c.r * 0.98), c.g * 0.62, c.b * 0.56, 0.54),
      ink: rgbCss(c.r * 0.44, c.g * 0.24, c.b * 0.22),
    };
  }
  return {
    base: rgbCss(c.r, c.g, c.b),
    shadow: rgbCss(c.r * 0.72, c.g * 0.68, c.b * 0.82),
    shadow2: rgbCss(c.r * 0.54, c.g * 0.49, c.b * 0.66),
    deep: rgbCss(c.r * 0.42, c.g * 0.39, c.b * 0.56),
    light: rgbCss(c.r + (255 - c.r) * 0.36, c.g + (255 - c.g) * 0.35, c.b + (255 - c.b) * 0.42),
    rim: rgbCss(c.r + (255 - c.r) * 0.62, c.g + (255 - c.g) * 0.62, c.b + (255 - c.b) * 0.68),
    subsurface: rgbCss(c.r * 0.84, c.g * 0.78, c.b * 0.92, 0.38),
    ink: rgbCss(c.r * 0.28, c.g * 0.24, c.b * 0.36),
  };
}

// ============================================================================
// FULL-BODY OUTFIT PRESET RESOLVER (SLOT 2 — EQUIP-ONLY COHESIVE COSTUMES)
// ============================================================================

type BodyOutfitArchetype =
  | 'genin_slayer'
  | 'haori_ichimatsu'
  | 'haori_kupu'
  | 'haori_api'
  | 'anbu_stealth'
  | 'zirah_samurai'
  | 'kimono_kage'
  | 'zirah_tenno'
  | 'jubah_akatsuki'
  | 'zirah_naga_api'
  | 'jubah_raijin'
  | 'zirah_oni_besi'
  | 'kimono_kitsune'
  | 'baju_bayangan_anbu';

interface ResolvedBodyOutfit {
  archetype: BodyOutfitArchetype;
  uniformTone: CelTone;
  haoriPrimary: CelTone;
  haoriAccent: CelTone;
  beltColor: string;
  wrapColor: string;
  hasHaori: boolean;
  hasWideSleeves: boolean;
  hasArmorPlates: boolean;
  hasCheckPattern: boolean;
  hasFlameHem: boolean;
  hasButterflyHem: boolean;
  hasCloudMotif?: boolean;
}

function resolveBodyOutfit(spec: RigCharacterSpec): ResolvedBodyOutfit {
  const gender: Gender = spec.appearance?.gender === 'wanita' ? 'wanita' : 'pria';
  const armorStyle: ArmorStyleType = spec.appearance?.armorStyle ?? 'standar';
  const cid = (spec.appearance?.ninjaSagaCostumeId ?? '').toLowerCase();
  const isStarter =
    armorStyle === 'standar' &&
    (!spec.outfitPrimary || spec.outfitPrimary === '#2C3545' || cid === 'set_01_0' || cid === 'set_02_0');

  let archetype: BodyOutfitArchetype = 'genin_slayer';
  if (armorStyle === 'jubah_akatsuki') {
    archetype = 'jubah_akatsuki';
  } else if (armorStyle === 'zirah_naga_api') {
    archetype = 'zirah_naga_api';
  } else if (armorStyle === 'jubah_raijin') {
    archetype = 'jubah_raijin';
  } else if (armorStyle === 'zirah_oni_besi') {
    archetype = 'zirah_oni_besi';
  } else if (armorStyle === 'kimono_kitsune') {
    archetype = 'kimono_kitsune';
  } else if (armorStyle === 'baju_bayangan_anbu') {
    archetype = 'baju_bayangan_anbu';
  } else if (armorStyle === 'zirah_tenno') {
    archetype = 'zirah_tenno';
  } else if (armorStyle === 'zirah_samurai' || cid.includes('samurai') || cid.includes('shogun')) {
    archetype = 'zirah_samurai';
  } else if (armorStyle === 'jubah_anbu' || cid.includes('anbu') || cid.includes('shadow')) {
    archetype = 'anbu_stealth';
  } else if (armorStyle === 'jubah_kage' || cid.includes('kage') || cid.includes('kimono')) {
    archetype = 'kimono_kage';
  } else if (armorStyle === 'rompi_jounin') {
    archetype = gender === 'wanita' ? 'haori_kupu' : 'haori_ichimatsu';
  } else if (!isStarter) {
    // Purchased/forged non-starter body costumes map cleanly by palette/costume theme
    if (cid.includes('03') || cid.includes('07') || cid.includes('11')) {
      archetype = 'haori_api';
    } else if (cid.includes('04') || cid.includes('08') || cid.includes('12')) {
      archetype = 'haori_kupu';
    } else if (cid.includes('05') || cid.includes('09')) {
      archetype = 'anbu_stealth';
    } else if (cid.includes('06') || cid.includes('10')) {
      archetype = 'zirah_samurai';
    } else {
      archetype = gender === 'wanita' ? 'haori_kupu' : 'haori_ichimatsu';
    }
  }

  // Fixed curated palettes per equipped item (with item's own visual colors when present)
  const itemPrimary = spec.outfitPrimary;
  const itemAccent = spec.outfitAccent;

  switch (archetype) {
    case 'haori_ichimatsu':
      return {
        archetype,
        uniformTone: deriveCelTone('#1E2430', '#1E2430'),
        haoriPrimary: deriveCelTone(itemPrimary || '#10B981', '#10B981'),
        haoriAccent: deriveCelTone(itemAccent || '#111827', '#111827'),
        beltColor: '#F4F1EA',
        wrapColor: '#F4F1EA',
        hasHaori: true,
        hasWideSleeves: true,
        hasArmorPlates: false,
        hasCheckPattern: true,
        hasFlameHem: false,
        hasButterflyHem: false,
      };
    case 'haori_kupu':
      return {
        archetype,
        uniformTone: deriveCelTone('#231F32', '#231F32'),
        haoriPrimary: deriveCelTone(itemPrimary || '#F8FAFC', '#F8FAFC'),
        haoriAccent: deriveCelTone(itemAccent || '#14B8A6', '#14B8A6'),
        beltColor: '#F8FAFC',
        wrapColor: '#E2E8F0',
        hasHaori: true,
        hasWideSleeves: true,
        hasArmorPlates: false,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: true,
      };
    case 'haori_api':
      return {
        archetype,
        uniformTone: deriveCelTone('#241B1E', '#241B1E'),
        haoriPrimary: deriveCelTone(itemPrimary || '#FEF3C7', '#FEF3C7'),
        haoriAccent: deriveCelTone(itemAccent || '#DC2626', '#DC2626'),
        beltColor: '#FDE68A',
        wrapColor: '#FEF3C7',
        hasHaori: true,
        hasWideSleeves: true,
        hasArmorPlates: false,
        hasCheckPattern: false,
        hasFlameHem: true,
        hasButterflyHem: false,
      };
    case 'anbu_stealth':
      return {
        archetype,
        uniformTone: deriveCelTone('#1B202C', '#1B202C'),
        haoriPrimary: deriveCelTone(itemPrimary || '#334155', '#334155'),
        haoriAccent: deriveCelTone(itemAccent || '#DC2626', '#DC2626'),
        beltColor: '#991B1B',
        wrapColor: '#CBD5E1',
        hasHaori: false,
        hasWideSleeves: false,
        hasArmorPlates: true,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: false,
      };
    case 'zirah_samurai':
      return {
        archetype,
        uniformTone: deriveCelTone('#1E1B24', '#1E1B24'),
        haoriPrimary: deriveCelTone(itemPrimary || '#991B1B', '#991B1B'),
        haoriAccent: deriveCelTone(itemAccent || '#D97706', '#D97706'),
        beltColor: '#F59E0B',
        wrapColor: '#374151',
        hasHaori: false,
        hasWideSleeves: false,
        hasArmorPlates: true,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: false,
      };
    case 'kimono_kage':
      return {
        archetype,
        uniformTone: deriveCelTone('#1F2430', '#1F2430'),
        haoriPrimary: deriveCelTone(itemPrimary || '#F8FAFC', '#F8FAFC'),
        haoriAccent: deriveCelTone(itemAccent || '#C82318', '#C82318'),
        beltColor: '#EAB308',
        wrapColor: '#F8FAFC',
        hasHaori: true,
        hasWideSleeves: true,
        hasArmorPlates: false,
        hasCheckPattern: false,
        hasFlameHem: true,
        hasButterflyHem: false,
      };
    case 'zirah_tenno':
      return {
        archetype,
        uniformTone: deriveCelTone('#171923', '#171923'),
        haoriPrimary: deriveCelTone(itemPrimary || '#312E81', '#312E81'),
        haoriAccent: deriveCelTone(itemAccent || '#38BDF8', '#38BDF8'),
        beltColor: '#38BDF8',
        wrapColor: '#1E293B',
        hasHaori: false,
        hasWideSleeves: false,
        hasArmorPlates: true,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: false,
      };
    case 'jubah_akatsuki':
      return {
        archetype,
        uniformTone: deriveCelTone('#111827', '#111827'),
        haoriPrimary: deriveCelTone(itemPrimary || '#18181B', '#18181B'),
        haoriAccent: deriveCelTone(itemAccent || '#DC2626', '#DC2626'),
        beltColor: '#991B1B',
        wrapColor: '#F8FAFC',
        hasHaori: true,
        hasWideSleeves: true,
        hasArmorPlates: false,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: false,
        hasCloudMotif: true,
      };
    case 'zirah_naga_api':
      return {
        archetype,
        uniformTone: deriveCelTone('#271212', '#271212'),
        haoriPrimary: deriveCelTone(itemPrimary || '#991B1B', '#991B1B'),
        haoriAccent: deriveCelTone(itemAccent || '#F59E0B', '#F59E0B'),
        beltColor: '#F59E0B',
        wrapColor: '#FEF3C7',
        hasHaori: false,
        hasWideSleeves: false,
        hasArmorPlates: true,
        hasCheckPattern: false,
        hasFlameHem: true,
        hasButterflyHem: false,
      };
    case 'jubah_raijin':
      return {
        archetype,
        uniformTone: deriveCelTone('#0F172A', '#0F172A'),
        haoriPrimary: deriveCelTone(itemPrimary || '#1E3A8A', '#1E3A8A'),
        haoriAccent: deriveCelTone(itemAccent || '#FACC15', '#FACC15'),
        beltColor: '#38BDF8',
        wrapColor: '#E0F2FE',
        hasHaori: true,
        hasWideSleeves: false,
        hasArmorPlates: true,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: false,
      };
    case 'zirah_oni_besi':
      return {
        archetype,
        uniformTone: deriveCelTone('#18181B', '#18181B'),
        haoriPrimary: deriveCelTone(itemPrimary || '#1F2937', '#1F2937'),
        haoriAccent: deriveCelTone(itemAccent || '#B91C1C', '#B91C1C'),
        beltColor: '#DC2626',
        wrapColor: '#374151',
        hasHaori: false,
        hasWideSleeves: false,
        hasArmorPlates: true,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: false,
      };
    case 'kimono_kitsune':
      return {
        archetype,
        uniformTone: deriveCelTone('#991B1B', '#991B1B'),
        haoriPrimary: deriveCelTone(itemPrimary || '#F8FAFC', '#F8FAFC'),
        haoriAccent: deriveCelTone(itemAccent || '#DC2626', '#DC2626'),
        beltColor: '#FACC15',
        wrapColor: '#FEF2F2',
        hasHaori: true,
        hasWideSleeves: true,
        hasArmorPlates: false,
        hasCheckPattern: false,
        hasFlameHem: true,
        hasButterflyHem: false,
      };
    case 'baju_bayangan_anbu':
      return {
        archetype,
        uniformTone: deriveCelTone('#0F172A', '#0F172A'),
        haoriPrimary: deriveCelTone(itemPrimary || '#1E293B', '#1E293B'),
        haoriAccent: deriveCelTone(itemAccent || '#10B981', '#10B981'),
        beltColor: '#047857',
        wrapColor: '#CBD5E1',
        hasHaori: false,
        hasWideSleeves: false,
        hasArmorPlates: true,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: false,
      };
    case 'genin_slayer':
    default:
      return {
        archetype: 'genin_slayer',
        uniformTone: deriveCelTone('#232A38', '#232A38'),
        haoriPrimary: deriveCelTone('#2E3748', '#2E3748'),
        haoriAccent: deriveCelTone(
          ELEMENT_PALETTE[spec.element ?? 'angin'].main,
          '#C82318'
        ),
        beltColor: '#F3EFE6',
        wrapColor: '#EFECE6',
        hasHaori: false,
        hasWideSleeves: false,
        hasArmorPlates: false,
        hasCheckPattern: false,
        hasFlameHem: false,
        hasButterflyHem: false,
      };
  }
}

// ============================================================================
// 6-FRAME SAKUGA SKELETAL KEYFRAME MATRIX & 60 FPS POSE EVALUATOR
// ============================================================================

const STANDING_POSE: RigBonePose = {
  rootDx: 0,
  rootDy: 0,
  pelvisY: 154,
  torsoTilt: 2,
  headTilt: -1,
  // Heroic classic 3/4 right-facing Ninja Saga stance!
  frontHip: 16,
  frontKnee: 14,
  frontAnkle: -4,
  rearHip: -18,
  rearKnee: 18,
  rearAnkle: 2,
  // Front arm holds weapon poised forward-right; rear arm in balanced guard
  frontShoulder: 16,
  frontElbow: -62,
  frontWrist: -12,
  rearShoulder: -24,
  rearElbow: -38,
  hairSway: 0,
  hairBackLag: 0,
  hairTailMid: 0,
  hairTailTip: 0,
  hairBangSway: 0,
  hairAhogeSpring: 0,
  haoriBillow: 0,
  bandWave: 0,
  backLag: 0,
  alpha: 1,
  weaponSmear: 0,
  slashArc: 0,
  slashProgress: 0,
  castAura: 0,
  hitSpark: 0,
  dustPuff: 0,
  ghostTrail: 0,
  winSparkle: 0,
  expression: 'neutral',
  blink: 0,
  eyeGazeX: 0,
  eyeGazeY: 0,
  irisShimmer: 0.5,
  vfxPhase: 0,
};

type SixBoneTrack = readonly [
  RigBonePose,
  RigBonePose,
  RigBonePose,
  RigBonePose,
  RigBonePose,
  RigBonePose,
];

export const RIG_ACTION_DURATIONS: Record<
  RigAction,
  { duration: number; loop: boolean; holdLast: boolean }
> = {
  idle: { duration: 2.45, loop: true, holdLast: false },
  run: { duration: 0.44, loop: true, holdLast: false },
  attack: { duration: 0.50, loop: false, holdLast: false },
  cast: { duration: 0.82, loop: false, holdLast: false },
  hit: { duration: 0.42, loop: false, holdLast: false },
  dodge: { duration: 0.40, loop: false, holdLast: false },
  win: { duration: 1.32, loop: false, holdLast: true },
  dead: { duration: 0.72, loop: false, holdLast: true },
};

export const RIG_BONE_KEYFRAMES: Record<RigAction, SixBoneTrack> = {
  // IDLE: Grounded, weighted 19yo martial-arts breathing stance (zero cartoon bounce!)
  idle: [
    { ...STANDING_POSE },
    {
      ...STANDING_POSE,
      pelvisY: 153.6,
      torsoTilt: 1.5,
      headTilt: -1.4,
      frontKnee: 13.5,
      rearKnee: 17.5,
      frontShoulder: 15.0,
      frontElbow: -63.5,
      rearShoulder: -25.0,
      hairSway: 1.8,
      haoriBillow: 2.0,
      bandWave: 3.2,
      vfxPhase: 1.05,
    },
    {
      ...STANDING_POSE,
      pelvisY: 153.1,
      torsoTilt: 1.0,
      headTilt: -1.8,
      frontKnee: 12.8,
      rearKnee: 16.8,
      frontShoulder: 14.0,
      frontElbow: -65.0,
      rearShoulder: -26.0,
      hairSway: 3.2,
      haoriBillow: 3.4,
      bandWave: 5.5,
      backLag: 1.2,
      vfxPhase: 2.1,
    },
    {
      ...STANDING_POSE,
      pelvisY: 153.4,
      torsoTilt: 1.3,
      headTilt: -1.3,
      frontShoulder: 14.6,
      frontElbow: -64.0,
      hairSway: 3.4,
      haoriBillow: 3.6,
      bandWave: 6.0,
      backLag: 1.4,
      vfxPhase: 3.15,
    },
    {
      ...STANDING_POSE,
      pelvisY: 153.9,
      torsoTilt: 1.9,
      headTilt: -0.8,
      frontShoulder: 15.6,
      frontElbow: -62.5,
      hairSway: 1.6,
      haoriBillow: 1.8,
      bandWave: 2.6,
      vfxPhase: 4.2,
    },
    {
      ...STANDING_POSE,
      pelvisY: 154.2,
      torsoTilt: 2.2,
      headTilt: -0.6,
      frontKnee: 14.8,
      rearKnee: 18.6,
      frontShoulder: 16.4,
      frontElbow: -61.2,
      hairSway: -0.4,
      haoriBillow: -0.5,
      bandWave: -0.8,
      vfxPhase: 5.25,
    },
  ],

  // RUN: Authentic Low-Leaning Naruto-Run! Steep 34° forward torso lean, eyes locked straight ahead,
  // BOTH arms swept aerodynamically back behind the hips, and full 6-phase scissoring shinobi sprint legs!
  run: [
    // F1: Front foot contact strike (low centre of gravity, rear leg extended back)
    {
      ...STANDING_POSE,
      rootDx: 6,
      pelvisY: 162,
      torsoTilt: 33,
      headTilt: -24,
      frontHip: -48,
      frontKnee: 24,
      rearHip: 44,
      rearKnee: 52,
      frontShoulder: 66,
      frontElbow: -16,
      frontWrist: 28,
      rearShoulder: 74,
      rearElbow: -18,
      hairSway: -26,
      haoriBillow: -30,
      bandWave: -34,
      backLag: -22,
      dustPuff: 0.95,
      expression: 'fierce',
      vfxPhase: 0.0,
    },
    // F2: Front drive-under / passing (rear heel folded sharply up toward hip)
    {
      ...STANDING_POSE,
      rootDx: 10,
      pelvisY: 155,
      torsoTilt: 36,
      headTilt: -27,
      frontHip: -14,
      frontKnee: 56,
      rearHip: 10,
      rearKnee: 84,
      frontShoulder: 72,
      frontElbow: -14,
      frontWrist: 32,
      rearShoulder: 80,
      rearElbow: -16,
      hairSway: -30,
      haoriBillow: -35,
      bandWave: -38,
      backLag: -25,
      dustPuff: 0.35,
      expression: 'fierce',
      vfxPhase: 1.05,
    },
    // F3: Explosive sprint flight push-off (rear knee whipping forward, front leg driving back)
    {
      ...STANDING_POSE,
      rootDx: 13,
      pelvisY: 149,
      torsoTilt: 35,
      headTilt: -26,
      frontHip: 34,
      frontKnee: 46,
      rearHip: -38,
      rearKnee: 36,
      frontShoulder: 70,
      frontElbow: -16,
      frontWrist: 30,
      rearShoulder: 76,
      rearElbow: -18,
      hairSway: -28,
      haoriBillow: -33,
      bandWave: -36,
      backLag: -24,
      dustPuff: 0.1,
      expression: 'fierce',
      vfxPhase: 2.1,
    },
    // F4: Rear foot contact strike (mirror phase of F1 for silky 2-beat cadence)
    {
      ...STANDING_POSE,
      rootDx: 6,
      pelvisY: 162,
      torsoTilt: 33,
      headTilt: -24,
      frontHip: 46,
      frontKnee: 54,
      rearHip: -48,
      rearKnee: 22,
      frontShoulder: 64,
      frontElbow: -18,
      frontWrist: 26,
      rearShoulder: 72,
      rearElbow: -20,
      hairSway: -25,
      haoriBillow: -29,
      bandWave: -33,
      backLag: -21,
      dustPuff: 0.95,
      expression: 'fierce',
      vfxPhase: 3.15,
    },
    // F5: Rear drive-under / passing (front heel kicked high cleanly)
    {
      ...STANDING_POSE,
      rootDx: 10,
      pelvisY: 155,
      torsoTilt: 36,
      headTilt: -27,
      frontHip: 12,
      frontKnee: 86,
      rearHip: -14,
      rearKnee: 56,
      frontShoulder: 74,
      frontElbow: -14,
      frontWrist: 34,
      rearShoulder: 82,
      rearElbow: -16,
      hairSway: -31,
      haoriBillow: -36,
      bandWave: -40,
      backLag: -26,
      dustPuff: 0.35,
      expression: 'fierce',
      vfxPhase: 4.2,
    },
    // F6: Flight reach into next front contact strike
    {
      ...STANDING_POSE,
      rootDx: 12,
      pelvisY: 149,
      torsoTilt: 34,
      headTilt: -25,
      frontHip: -36,
      frontKnee: 38,
      rearHip: 32,
      rearKnee: 48,
      frontShoulder: 68,
      frontElbow: -16,
      frontWrist: 30,
      rearShoulder: 76,
      rearElbow: -18,
      hairSway: -27,
      haoriBillow: -32,
      bandWave: -35,
      backLag: -23,
      dustPuff: 0.1,
      expression: 'fierce',
      vfxPhase: 5.25,
    },
  ],

  // ATTACK: Explosive Kimetsu-Style Breathing Sword Slash!
  // Coiled batto windup -> flash-step whip -> deep grounded cleave -> heavy follow-through -> crisp zanshin recover
  attack: [
    // F1: Coiled windup (low centre of gravity, sword drawn high over rear shoulder)
    {
      ...STANDING_POSE,
      rootDx: -14,
      pelvisY: 165,
      torsoTilt: -16,
      headTilt: 10,
      frontHip: -24,
      frontKnee: 48,
      rearHip: 32,
      rearKnee: 38,
      frontShoulder: 140,
      frontElbow: -58,
      frontWrist: -38,
      rearShoulder: -52,
      rearElbow: -68,
      hairSway: 14,
      haoriBillow: 16,
      bandWave: 18,
      backLag: 14,
      dustPuff: 0.45,
      expression: 'fierce',
      vfxPhase: 0.0,
    },
    // F2: Explosive burst flash-step lunge + initial blade whip
    {
      ...STANDING_POSE,
      rootDx: 12,
      pelvisY: 158,
      torsoTilt: 24,
      headTilt: -16,
      frontHip: -42,
      frontKnee: 40,
      rearHip: 40,
      rearKnee: 16,
      frontShoulder: -102,
      frontElbow: -16,
      frontWrist: -18,
      rearShoulder: 46,
      rearElbow: -38,
      hairSway: -22,
      haoriBillow: -28,
      bandWave: -32,
      backLag: -20,
      weaponSmear: 1.0,
      slashArc: 0.85,
      slashProgress: 0.24,
      dustPuff: 1.0,
      ghostTrail: 0.55,
      expression: 'fierce',
      vfxPhase: 1.1,
    },
    // F3: Peak Kimetsu Breathing-Style slash impact (anchored low lunge, full extension!)
    {
      ...STANDING_POSE,
      rootDx: 26,
      pelvisY: 162,
      torsoTilt: 28,
      headTilt: -20,
      frontHip: -48,
      frontKnee: 46,
      rearHip: 46,
      rearKnee: 12,
      frontShoulder: -38,
      frontElbow: -10,
      frontWrist: 28,
      rearShoulder: 62,
      rearElbow: -26,
      hairSway: -28,
      haoriBillow: -36,
      bandWave: -38,
      backLag: -26,
      weaponSmear: 1.0,
      slashArc: 1.0,
      slashProgress: 0.65,
      dustPuff: 0.7,
      ghostTrail: 0.52,
      expression: 'fierce',
      vfxPhase: 2.2,
    },
    // F4: Deep weighted follow-through lock
    {
      ...STANDING_POSE,
      rootDx: 26,
      pelvisY: 164,
      torsoTilt: 22,
      headTilt: -14,
      frontHip: -44,
      frontKnee: 44,
      rearHip: 42,
      rearKnee: 18,
      frontShoulder: -14,
      frontElbow: -18,
      frontWrist: 46,
      rearShoulder: 52,
      rearElbow: -34,
      hairSway: -20,
      haoriBillow: -26,
      bandWave: -28,
      backLag: -20,
      weaponSmear: 0.42,
      slashArc: 0.72,
      slashProgress: 0.92,
      expression: 'fierce',
      vfxPhase: 3.3,
    },
    // F5: Crisp zanshin pull-back recovery
    {
      ...STANDING_POSE,
      rootDx: 10,
      pelvisY: 157,
      torsoTilt: 8,
      headTilt: -4,
      frontHip: -16,
      frontKnee: 24,
      rearHip: 16,
      rearKnee: 22,
      frontShoulder: 6,
      frontElbow: -52,
      frontWrist: 12,
      rearShoulder: -10,
      rearElbow: -44,
      hairSway: -8,
      haoriBillow: -10,
      bandWave: -10,
      backLag: -8,
      slashArc: 0.2,
      slashProgress: 1.0,
      expression: 'neutral',
      vfxPhase: 4.4,
    },
    // F6: Settle cleanly back into weighted 3/4 battle stance
    {
      ...STANDING_POSE,
      rootDx: 2,
      pelvisY: 154,
      torsoTilt: 3,
      hairSway: 2,
      haoriBillow: 2,
      bandWave: 3,
      vfxPhase: 5.4,
    },
  ],

  // CAST: Crisp Shinobi Mudra Hand-Seal at chest -> Assertive forward jutsu release!
  cast: [
    // F1: Grounded stance, hands snapping cleanly to sternum for Tora seal
    {
      ...STANDING_POSE,
      pelvisY: 162,
      torsoTilt: 6,
      headTilt: -2,
      frontHip: -22,
      frontKnee: 36,
      rearHip: 24,
      rearKnee: 34,
      frontShoulder: -38,
      frontElbow: -96,
      frontWrist: -24,
      rearShoulder: -52,
      rearElbow: -84,
      hairSway: 6,
      haoriBillow: 8,
      bandWave: 10,
      castAura: 0.48,
      dustPuff: 0.35,
      expression: 'fierce',
      vfxPhase: 0.0,
    },
    // F2: Tight chakra compression (Mi -> Tatsu seal, wind rising around cloak)
    {
      ...STANDING_POSE,
      pelvisY: 159,
      torsoTilt: 2,
      headTilt: -4,
      frontHip: -20,
      frontKnee: 30,
      rearHip: 22,
      rearKnee: 30,
      frontShoulder: -48,
      frontElbow: -92,
      frontWrist: -30,
      rearShoulder: -60,
      rearElbow: -82,
      hairSway: -14,
      haoriBillow: -18,
      bandWave: -22,
      backLag: -10,
      castAura: 0.82,
      dustPuff: 0.65,
      expression: 'fierce',
      vfxPhase: 1.05,
    },
    // F3: Assertive forward jutsu release thrust!
    {
      ...STANDING_POSE,
      rootDx: 10,
      pelvisY: 156,
      torsoTilt: 14,
      headTilt: -10,
      frontHip: -32,
      frontKnee: 34,
      rearHip: 34,
      rearKnee: 20,
      frontShoulder: -88,
      frontElbow: -18,
      frontWrist: -12,
      rearShoulder: 42,
      rearElbow: -56,
      hairSway: -24,
      haoriBillow: -28,
      bandWave: -32,
      backLag: -16,
      castAura: 1.0,
      dustPuff: 0.85,
      expression: 'fierce',
      vfxPhase: 2.1,
    },
    // F4: Peak jutsu projection hold
    {
      ...STANDING_POSE,
      rootDx: 12,
      pelvisY: 157,
      torsoTilt: 15,
      headTilt: -11,
      frontHip: -34,
      frontKnee: 36,
      rearHip: 36,
      rearKnee: 18,
      frontShoulder: -92,
      frontElbow: -14,
      frontWrist: -8,
      rearShoulder: 46,
      rearElbow: -52,
      hairSway: -26,
      haoriBillow: -30,
      bandWave: -34,
      backLag: -18,
      castAura: 1.0,
      expression: 'fierce',
      vfxPhase: 3.15,
    },
    // F5: Controlled retraction
    {
      ...STANDING_POSE,
      rootDx: 5,
      pelvisY: 155,
      torsoTilt: 6,
      headTilt: -4,
      frontHip: -18,
      frontKnee: 22,
      rearHip: 20,
      rearKnee: 22,
      frontShoulder: -40,
      frontElbow: -64,
      frontWrist: -18,
      rearShoulder: -14,
      rearElbow: -56,
      hairSway: -10,
      haoriBillow: -12,
      bandWave: -14,
      castAura: 0.55,
      expression: 'fierce',
      vfxPhase: 4.2,
    },
    // F6: Settle back into battle stance
    {
      ...STANDING_POSE,
      pelvisY: 154,
      torsoTilt: 2,
      frontShoulder: 10,
      frontElbow: -62,
      castAura: 0.2,
      vfxPhase: 5.25,
    },
  ],

  // HIT: Crisp martial-arts impact shock -> weighted foot-brace skid -> guard recovery (zero goofy flailing)
  hit: [
    {
      ...STANDING_POSE,
      rootDx: -10,
      pelvisY: 155,
      torsoTilt: -14,
      headTilt: -14,
      frontHip: -22,
      frontKnee: 28,
      rearHip: 20,
      rearKnee: 30,
      frontShoulder: 34,
      frontElbow: -54,
      frontWrist: -14,
      rearShoulder: -38,
      rearElbow: -50,
      hairSway: 16,
      haoriBillow: 20,
      bandWave: 22,
      backLag: 14,
      hitSpark: 1.0,
      dustPuff: 0.85,
      expression: 'wince',
      vfxPhase: 0.0,
    },
    {
      ...STANDING_POSE,
      rootDx: -20,
      pelvisY: 160,
      torsoTilt: -19,
      headTilt: -16,
      frontHip: -28,
      frontKnee: 38,
      rearHip: 26,
      rearKnee: 36,
      frontShoulder: 44,
      frontElbow: -46,
      frontWrist: -20,
      rearShoulder: -48,
      rearElbow: -42,
      hairSway: 22,
      haoriBillow: 26,
      bandWave: 28,
      backLag: 20,
      hitSpark: 0.72,
      dustPuff: 0.95,
      expression: 'wince',
      vfxPhase: 1.1,
    },
    {
      ...STANDING_POSE,
      rootDx: -16,
      pelvisY: 161,
      torsoTilt: -12,
      headTilt: -10,
      frontHip: -22,
      frontKnee: 36,
      rearHip: 22,
      rearKnee: 34,
      frontShoulder: 32,
      frontElbow: -54,
      rearShoulder: -36,
      rearElbow: -46,
      hairSway: 14,
      haoriBillow: 16,
      bandWave: 18,
      backLag: 12,
      hitSpark: 0.28,
      dustPuff: 0.45,
      expression: 'wince',
      vfxPhase: 2.2,
    },
    {
      ...STANDING_POSE,
      rootDx: -8,
      pelvisY: 158,
      torsoTilt: -5,
      headTilt: -4,
      frontHip: -16,
      frontKnee: 24,
      rearHip: 16,
      rearKnee: 26,
      frontShoulder: 22,
      frontElbow: -58,
      rearShoulder: -28,
      rearElbow: -44,
      hairSway: 6,
      haoriBillow: 8,
      bandWave: 8,
      expression: 'wince',
      vfxPhase: 3.3,
    },
    {
      ...STANDING_POSE,
      rootDx: -3,
      pelvisY: 155,
      torsoTilt: -1,
      hairSway: 2,
      haoriBillow: 2,
      vfxPhase: 4.4,
    },
    {
      ...STANDING_POSE,
      vfxPhase: 5.4,
    },
  ],

  // DODGE: Sleek low shinobi back-evasion leap with tucked knees & ink afterimages
  dodge: [
    {
      ...STANDING_POSE,
      rootDx: -6,
      pelvisY: 164,
      torsoTilt: 18,
      headTilt: -12,
      frontHip: -26,
      frontKnee: 46,
      rearHip: 26,
      rearKnee: 46,
      frontShoulder: 38,
      frontElbow: -44,
      rearShoulder: 46,
      rearElbow: -42,
      hairSway: 10,
      haoriBillow: 14,
      bandWave: 14,
      alpha: 0.94,
      dustPuff: 0.9,
      ghostTrail: 0.55,
      vfxPhase: 0.0,
    },
    {
      ...STANDING_POSE,
      rootDx: -20,
      pelvisY: 142,
      torsoTilt: 8,
      headTilt: -6,
      frontHip: -38,
      frontKnee: 78,
      rearHip: -14,
      rearKnee: 84,
      frontShoulder: 54,
      frontElbow: -32,
      rearShoulder: 62,
      rearElbow: -34,
      hairSway: 22,
      haoriBillow: 28,
      bandWave: 30,
      backLag: 18,
      alpha: 0.72,
      ghostTrail: 1.0,
      vfxPhase: 1.2,
    },
    {
      ...STANDING_POSE,
      rootDx: -26,
      pelvisY: 138,
      torsoTilt: 6,
      headTilt: -4,
      frontHip: -42,
      frontKnee: 82,
      rearHip: -18,
      rearKnee: 88,
      frontShoulder: 58,
      frontElbow: -28,
      rearShoulder: 66,
      rearElbow: -30,
      hairSway: 24,
      haoriBillow: 30,
      bandWave: 32,
      backLag: 20,
      alpha: 0.68,
      ghostTrail: 1.0,
      vfxPhase: 2.4,
    },
    {
      ...STANDING_POSE,
      rootDx: -16,
      pelvisY: 148,
      torsoTilt: 10,
      headTilt: -6,
      frontHip: -24,
      frontKnee: 52,
      rearHip: 16,
      rearKnee: 48,
      frontShoulder: 40,
      frontElbow: -46,
      rearShoulder: 44,
      rearElbow: -42,
      hairSway: 14,
      haoriBillow: 18,
      bandWave: 18,
      alpha: 0.86,
      ghostTrail: 0.6,
      vfxPhase: 3.6,
    },
    {
      ...STANDING_POSE,
      rootDx: -5,
      pelvisY: 161,
      torsoTilt: 8,
      frontHip: -22,
      frontKnee: 36,
      rearHip: 22,
      rearKnee: 36,
      hairSway: 6,
      haoriBillow: 8,
      alpha: 0.96,
      dustPuff: 0.6,
      ghostTrail: 0.2,
      vfxPhase: 4.8,
    },
    {
      ...STANDING_POSE,
      vfxPhase: 5.6,
    },
  ],

  // WIN: Proud heroic blade flourish & warm triumphant grin
  win: [
    {
      ...STANDING_POSE,
      pelvisY: 156,
      torsoTilt: 4,
      frontShoulder: 6,
      frontElbow: -74,
      frontWrist: -18,
      winSparkle: 0.25,
      expression: 'proud',
      vfxPhase: 0.0,
    },
    {
      ...STANDING_POSE,
      pelvisY: 152,
      torsoTilt: -4,
      headTilt: -4,
      frontHip: 14,
      frontKnee: 10,
      rearHip: -16,
      rearKnee: 12,
      frontShoulder: -92,
      frontElbow: -32,
      frontWrist: -34,
      rearShoulder: 18,
      rearElbow: -68,
      hairSway: -8,
      haoriBillow: -12,
      bandWave: -14,
      backLag: -6,
      winSparkle: 0.7,
      expression: 'proud',
      vfxPhase: 1.05,
    },
    {
      ...STANDING_POSE,
      pelvisY: 150,
      torsoTilt: -6,
      headTilt: -6,
      frontHip: 14,
      frontKnee: 8,
      rearHip: -16,
      rearKnee: 10,
      frontShoulder: -116,
      frontElbow: -18,
      frontWrist: -26,
      rearShoulder: 22,
      rearElbow: -74,
      hairSway: -11,
      haoriBillow: -15,
      bandWave: -18,
      backLag: -8,
      winSparkle: 1.0,
      expression: 'proud',
      vfxPhase: 2.1,
    },
    {
      ...STANDING_POSE,
      pelvisY: 151,
      torsoTilt: -5,
      headTilt: -5,
      frontHip: 14,
      frontKnee: 10,
      rearHip: -16,
      rearKnee: 12,
      frontShoulder: -110,
      frontElbow: -22,
      frontWrist: -28,
      rearShoulder: 20,
      rearElbow: -72,
      hairSway: -8,
      haoriBillow: -11,
      bandWave: -14,
      winSparkle: 0.92,
      expression: 'proud',
      vfxPhase: 3.15,
    },
    {
      ...STANDING_POSE,
      pelvisY: 151.5,
      torsoTilt: -4.5,
      headTilt: -4,
      frontShoulder: -106,
      frontElbow: -24,
      frontWrist: -30,
      rearShoulder: 18,
      rearElbow: -70,
      hairSway: -6,
      haoriBillow: -9,
      bandWave: -11,
      winSparkle: 0.85,
      expression: 'proud',
      vfxPhase: 4.2,
    },
    {
      ...STANDING_POSE,
      pelvisY: 151.5,
      torsoTilt: -4.5,
      headTilt: -4,
      frontShoulder: -108,
      frontElbow: -22,
      frontWrist: -28,
      rearShoulder: 18,
      rearElbow: -70,
      hairSway: -7,
      haoriBillow: -10,
      bandWave: -12,
      winSparkle: 0.9,
      expression: 'proud',
      vfxPhase: 5.25,
    },
  ],

  // DEAD: Dramatic staggered collapse onto ground holding cleanly in KO pose
  dead: [
    {
      ...STANDING_POSE,
      rootDx: -8,
      pelvisY: 162,
      torsoTilt: -22,
      headTilt: -18,
      frontHip: -16,
      frontKnee: 56,
      rearHip: 10,
      rearKnee: 64,
      frontShoulder: 36,
      frontElbow: -20,
      rearShoulder: -42,
      rearElbow: -16,
      hairSway: 16,
      haoriBillow: 18,
      hitSpark: 0.6,
      alpha: 0.98,
      expression: 'ko',
      vfxPhase: 0.0,
    },
    {
      ...STANDING_POSE,
      rootDx: -16,
      pelvisY: 178,
      torsoTilt: -46,
      headTilt: -22,
      frontHip: -48,
      frontKnee: 74,
      rearHip: -24,
      rearKnee: 84,
      frontShoulder: 54,
      frontElbow: -12,
      rearShoulder: -24,
      rearElbow: -12,
      hairSway: 24,
      haoriBillow: 26,
      alpha: 0.95,
      expression: 'ko',
      vfxPhase: 1.05,
    },
    {
      ...STANDING_POSE,
      rootDx: -22,
      pelvisY: 198,
      torsoTilt: -72,
      headTilt: -18,
      frontHip: -74,
      frontKnee: 46,
      rearHip: -54,
      rearKnee: 58,
      frontShoulder: 72,
      frontElbow: -8,
      rearShoulder: 12,
      rearElbow: -10,
      hairSway: 30,
      haoriBillow: 32,
      alpha: 0.92,
      expression: 'ko',
      vfxPhase: 2.1,
    },
    {
      ...STANDING_POSE,
      rootDx: -26,
      pelvisY: 214,
      torsoTilt: -86,
      headTilt: -10,
      frontHip: -86,
      frontKnee: 24,
      rearHip: -72,
      rearKnee: 32,
      frontShoulder: 84,
      frontElbow: -6,
      rearShoulder: 38,
      rearElbow: -8,
      hairSway: 32,
      haoriBillow: 28,
      dustPuff: 1.0,
      alpha: 0.88,
      expression: 'ko',
      vfxPhase: 3.15,
    },
    {
      ...STANDING_POSE,
      rootDx: -28,
      pelvisY: 218,
      torsoTilt: -90,
      headTilt: -6,
      frontHip: -88,
      frontKnee: 18,
      rearHip: -76,
      rearKnee: 24,
      frontShoulder: 88,
      frontElbow: -6,
      rearShoulder: 46,
      rearElbow: -8,
      hairSway: 26,
      haoriBillow: 20,
      dustPuff: 0.4,
      alpha: 0.84,
      expression: 'ko',
      vfxPhase: 4.2,
    },
    {
      ...STANDING_POSE,
      rootDx: -28,
      pelvisY: 218,
      torsoTilt: -90,
      headTilt: -6,
      frontHip: -88,
      frontKnee: 18,
      rearHip: -76,
      rearKnee: 24,
      frontShoulder: 88,
      frontElbow: -6,
      rearShoulder: 46,
      rearElbow: -8,
      hairSway: 24,
      haoriBillow: 18,
      alpha: 0.82,
      expression: 'ko',
      vfxPhase: 5.25,
    },
  ],
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothEase(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  // Quintic S-curve (smootherstar) eliminates robotic linear starts & rubbery cartoon bounce
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function warpTimeline(action: RigAction, normT: number): number {
  const t = Math.max(0, Math.min(1, normT));
  if (action === 'attack') {
    // Weighted martial-arts timing: deliberate coil -> explosive strike -> heavy follow-through settle
    if (t < 0.24) return smoothEase(t / 0.24) * 0.2;
    if (t < 0.44) return 0.2 + Math.pow((t - 0.24) / 0.2, 0.62) * 0.36;
    if (t < 0.68) return 0.56 + smoothEase((t - 0.44) / 0.24) * 0.16;
    return 0.72 + smoothEase((t - 0.68) / 0.32) * 0.28;
  }
  if (action === 'cast') {
    if (t < 0.28) return smoothEase(t / 0.28) * 0.3;
    if (t < 0.74) return 0.3 + ((t - 0.28) / 0.46) * 0.46;
    return 0.76 + smoothEase((t - 0.74) / 0.26) * 0.24;
  }
  if (action === 'hit') return Math.pow(t, 0.58);
  if (action === 'dodge') return Math.pow(t, 0.72);
  return t;
}

export function blendRigBonePoses(a: RigBonePose, b: RigBonePose, rawT: number): RigBonePose {
  const t = Math.max(0, Math.min(1, rawT));
  return {
    rootDx: lerp(a.rootDx, b.rootDx, t),
    rootDy: lerp(a.rootDy, b.rootDy, t),
    pelvisY: lerp(a.pelvisY, b.pelvisY, t),
    torsoTilt: lerp(a.torsoTilt, b.torsoTilt, t),
    headTilt: lerp(a.headTilt, b.headTilt, t),
    frontHip: lerp(a.frontHip, b.frontHip, t),
    frontKnee: lerp(a.frontKnee, b.frontKnee, t),
    frontAnkle: lerp(a.frontAnkle, b.frontAnkle, t),
    rearHip: lerp(a.rearHip, b.rearHip, t),
    rearKnee: lerp(a.rearKnee, b.rearKnee, t),
    rearAnkle: lerp(a.rearAnkle, b.rearAnkle, t),
    frontShoulder: lerp(a.frontShoulder, b.frontShoulder, t),
    frontElbow: lerp(a.frontElbow, b.frontElbow, t),
    frontWrist: lerp(a.frontWrist, b.frontWrist, t),
    rearShoulder: lerp(a.rearShoulder, b.rearShoulder, t),
    rearElbow: lerp(a.rearElbow, b.rearElbow, t),
    hairSway: lerp(a.hairSway, b.hairSway, t),
    hairBackLag: lerp(a.hairBackLag, b.hairBackLag, t),
    hairTailMid: lerp(a.hairTailMid, b.hairTailMid, t),
    hairTailTip: lerp(a.hairTailTip, b.hairTailTip, t),
    hairBangSway: lerp(a.hairBangSway, b.hairBangSway, t),
    hairAhogeSpring: lerp(a.hairAhogeSpring, b.hairAhogeSpring, t),
    haoriBillow: lerp(a.haoriBillow, b.haoriBillow, t),
    bandWave: lerp(a.bandWave, b.bandWave, t),
    backLag: lerp(a.backLag, b.backLag, t),
    alpha: lerp(a.alpha, b.alpha, t),
    weaponSmear: lerp(a.weaponSmear, b.weaponSmear, t),
    slashArc: lerp(a.slashArc, b.slashArc, t),
    slashProgress: lerp(a.slashProgress, b.slashProgress, t),
    castAura: lerp(a.castAura, b.castAura, t),
    hitSpark: lerp(a.hitSpark, b.hitSpark, t),
    dustPuff: lerp(a.dustPuff, b.dustPuff, t),
    ghostTrail: lerp(a.ghostTrail, b.ghostTrail, t),
    winSparkle: lerp(a.winSparkle, b.winSparkle, t),
    expression: t < 0.5 ? a.expression : b.expression,
    blink: lerp(a.blink, b.blink, t),
    eyeGazeX: lerp(a.eyeGazeX, b.eyeGazeX, t),
    eyeGazeY: lerp(a.eyeGazeY, b.eyeGazeY, t),
    irisShimmer: lerp(a.irisShimmer, b.irisShimmer, t),
    vfxPhase: lerp(a.vfxPhase, b.vfxPhase, t),
  };
}

export function sampleRigBoneFrame(action: RigAction, frameIdx: number): RigBonePose {
  const track = RIG_BONE_KEYFRAMES[action];
  const idx = Math.max(0, Math.min(track.length - 1, Math.floor(frameIdx)));
  return track[idx];
}

function computeNaturalAnimeBlink(lt: number): number {
  // Asymmetric fast-snap shut (~75ms), silky smooth open (~145ms) + occasional double-blink
  const cycleLen = 3.85;
  const cycleIdx = Math.floor(lt / cycleLen);
  const t = lt % cycleLen;

  const evalPulse = (local: number, dur: number): number => {
    if (local < 0 || local > dur) return 0;
    const closeDur = dur * 0.34;
    if (local < closeDur) {
      const p = local / closeDur;
      return p * p;
    }
    const p = (local - closeDur) / (dur - closeDur);
    return Math.pow(1 - p, 1.85);
  };

  let b = evalPulse(t - 3.45, 0.22);
  // Every 3rd cycle perform a natural double-blink
  if (cycleIdx % 3 === 1) {
    b = Math.max(b, evalPulse(t - 3.16, 0.19) * 0.96);
  }
  return Math.max(0, Math.min(1, b));
}

/**
 * Applies dedicated martial-arts jutsu stance kinematics on top of the base rig
 * track so every BattleScreen animState (`guard_seal`, `throw_burst`, `sky_summon`,
 * `aerial_leap`, `palm_slam`, `ground_slam`, `crouch_charge`, `surge_coil`,
 * `spin_kick`, `backhop`, `anticipation`, `stunned`, `ragdoll_combo`) displays a
 * distinct, weighted anime combat posture while preserving 100% of all 40 skill VFX!
 */
function applyCombatStanceKinematics(
  pose: RigBonePose,
  combatStance: string | undefined,
  normT: number,
  lt: number
): void {
  if (!combatStance) return;
  const wave = Math.sin(normT * Math.PI);
  const strike = normT < 0.26
    ? -smoothEase(normT / 0.26)
    : normT < 0.62
    ? Math.sin(((normT - 0.26) / 0.36) * Math.PI)
    : (1 - smoothEase((normT - 0.62) / 0.38)) * 0.3;

  switch (combatStance) {
    case 'guard_seal': {
      // Grounded horse-stance + crisp two-handed chest mudra seal (zero float!)
      const hold = Math.sin(Math.min(1, normT * 1.35) * Math.PI * 0.5);
      pose.rootDx = -2 * hold;
      pose.pelvisY = 154 + 6.5 * hold;
      pose.torsoTilt = 4 * hold;
      pose.headTilt = -3 * hold;
      pose.frontHip = 22 * hold;
      pose.frontKnee = 26 * hold;
      pose.rearHip = -22 * hold;
      pose.rearKnee = 28 * hold;
      pose.frontShoulder = -42 * hold;
      pose.frontElbow = -96 * hold;
      pose.frontWrist = -30 * hold;
      pose.rearShoulder = -52 * hold;
      pose.rearElbow = -86 * hold;
      pose.castAura = Math.max(pose.castAura, 0.85 * hold);
      pose.expression = 'fierce';
      break;
    }
    case 'throw_burst': {
      // Low coiled side-arm kunai / shuriken whip-release stance
      const snap = Math.max(0, strike);
      const coil = Math.max(0, -strike);
      pose.rootDx = -8 * coil + 14 * snap;
      pose.pelvisY = 158 + 4 * coil;
      pose.torsoTilt = -12 * coil + 20 * snap;
      pose.headTilt = 6 * coil - 10 * snap;
      pose.frontShoulder = 68 * coil - 84 * snap;
      pose.frontElbow = -74 * coil - 10 * snap;
      pose.frontWrist = -22 * coil + 28 * snap;
      pose.rearShoulder = -36 * coil + 44 * snap;
      pose.rearElbow = -56 * coil - 26 * snap;
      pose.hairSway = 10 * coil - 18 * snap;
      pose.haoriBillow = 12 * coil - 22 * snap;
      pose.weaponSmear = Math.max(pose.weaponSmear, snap * 0.85);
      pose.expression = 'fierce';
      break;
    }
    case 'sky_summon':
    case 'aerial_leap': {
      // Brief grounded spring-load into sharp athletic airborne strike tuck
      const isCoil = normT < 0.24;
      const air = isCoil ? 0 : Math.sin(((normT - 0.24) / 0.76) * Math.PI);
      const crouch = isCoil ? smoothEase(normT / 0.24) : 0;
      pose.rootDx = 12 * air - 4 * crouch;
      pose.rootDy = -22 * air;
      pose.pelvisY = 154 + 10 * crouch - 14 * air;
      pose.torsoTilt = 14 * crouch - 8 * air;
      pose.headTilt = -6 * crouch + 5 * air;
      pose.frontHip = 24 * crouch - 34 * air;
      pose.frontKnee = 44 * crouch + 72 * air;
      pose.rearHip = -22 * crouch + 18 * air;
      pose.rearKnee = 42 * crouch + 66 * air;
      pose.frontShoulder = -108 * air + 36 * crouch;
      pose.frontElbow = -32 * air - 54 * crouch;
      pose.rearShoulder = -66 * air;
      pose.haoriBillow = -24 * air + 10 * crouch;
      pose.hairSway = -18 * air;
      pose.castAura = Math.max(pose.castAura, 0.72 * air);
      pose.expression = 'fierce';
      break;
    }
    case 'palm_slam':
    case 'ground_slam': {
      // Heavy upward breath load -> crushing forward-downward earth slam!
      const coil = Math.max(0, -strike);
      const slam = Math.max(0, strike);
      pose.rootDx = -10 * coil + 18 * slam;
      pose.pelvisY = 152 - 5 * coil + 14 * slam;
      pose.torsoTilt = -16 * coil + 30 * slam;
      pose.headTilt = 10 * coil - 14 * slam;
      pose.frontHip = 22 * coil - 38 * slam;
      pose.frontKnee = 22 * coil + 48 * slam;
      pose.rearHip = -18 * coil + 36 * slam;
      pose.rearKnee = 20 * coil + 24 * slam;
      pose.frontShoulder = -124 * coil + 42 * slam;
      pose.frontElbow = -44 * coil - 14 * slam;
      pose.frontWrist = -28 * coil + 38 * slam;
      pose.rearShoulder = -68 * coil + 48 * slam;
      pose.dustPuff = Math.max(pose.dustPuff, slam * 0.95);
      pose.haoriBillow = 14 * coil - 26 * slam;
      pose.expression = 'fierce';
      break;
    }
    case 'crouch_charge':
    case 'surge_coil':
    case 'anticipation': {
      // Low rooted martial breath-charge stance with trailing chakra wind drag
      const charge = 0.65 + 0.35 * wave;
      const tremor = Math.sin(lt * 16) * 0.8;
      pose.rootDx = -6 * charge + tremor;
      pose.pelvisY = 163 + 2.5 * charge;
      pose.torsoTilt = 15 * charge;
      pose.headTilt = -10 * charge;
      pose.frontHip = 26 * charge;
      pose.frontKnee = 42 * charge;
      pose.rearHip = -26 * charge;
      pose.rearKnee = 44 * charge;
      pose.frontShoulder = 34 * charge;
      pose.frontElbow = -78 * charge;
      pose.rearShoulder = -44 * charge;
      pose.rearElbow = -64 * charge;
      pose.hairSway = -14 * charge;
      pose.haoriBillow = -20 * charge;
      pose.castAura = Math.max(pose.castAura, 0.78 * charge);
      pose.dustPuff = Math.max(pose.dustPuff, 0.45 * charge);
      pose.expression = 'fierce';
      break;
    }
    case 'spin_kick':
    case 'ragdoll_combo': {
      // Heavy taijutsu / blade combo snap with strong hip-shoulder counter-rotation
      const snap = Math.max(0, strike);
      pose.rootDx = 20 * snap;
      pose.pelvisY = 156 - 6 * snap;
      pose.torsoTilt = 22 * snap;
      pose.headTilt = -12 * snap;
      pose.frontHip = -42 * snap;
      pose.frontKnee = 30 * snap;
      pose.rearHip = 38 * snap;
      pose.rearKnee = 26 * snap;
      pose.frontShoulder = -78 * snap;
      pose.frontElbow = -18 * snap;
      pose.rearShoulder = 54 * snap;
      pose.slashArc = Math.max(pose.slashArc, 0.9 * snap);
      pose.expression = 'fierce';
      break;
    }
    case 'backhop': {
      // Athletic low shinobi evasion slide (grounded weight, zero goofy balloon bounce)
      pose.rootDx = -22 * wave;
      pose.pelvisY = 154 - 8 * wave;
      pose.torsoTilt = -10 * wave;
      pose.headTilt = 6 * wave;
      pose.frontHip = -24 * wave;
      pose.frontKnee = 54 * wave;
      pose.rearHip = -8 * wave;
      pose.rearKnee = 58 * wave;
      pose.ghostTrail = Math.max(pose.ghostTrail, 0.85 * wave);
      pose.alpha = 0.78 + 0.22 * (1 - wave);
      break;
    }
    case 'stunned': {
      // Weighted dazed sway without cartoonish flailing
      const sway = Math.sin(lt * 4.2);
      pose.rootDx = sway * 3.5;
      pose.pelvisY = 158 + Math.abs(sway) * 1.5;
      pose.torsoTilt = -6 + sway * 5;
      pose.headTilt = 8 - sway * 6;
      pose.frontShoulder = 24 + sway * 5;
      pose.frontElbow = -44;
      pose.rearShoulder = -18 - sway * 4;
      pose.expression = 'wince';
      break;
    }
    default:
      break;
  }
}

export function evaluateRigBonePose(
  action: RigAction,
  elapsedSec: number,
  options?: { lowHp?: boolean; liveTimeSec?: number; combatStance?: string }
): RigBonePose {
  const track = RIG_BONE_KEYFRAMES[action];
  const meta = RIG_ACTION_DURATIONS[action];
  const n = track.length;
  const safeElapsed = Math.max(0, elapsedSec);
  const lt = options?.liveTimeSec ?? safeElapsed;

  let normT: number;
  let inRestBeat = false;
  if (meta.loop) {
    normT = (safeElapsed % meta.duration) / meta.duration;
  } else if (meta.holdLast) {
    normT = Math.min(1, safeElapsed / meta.duration);
  } else {
    const restSec = 0.52;
    const cycleSec = meta.duration + restSec;
    const phaseSec = safeElapsed % cycleSec;
    if (phaseSec <= meta.duration) {
      normT = phaseSec / meta.duration;
    } else {
      normT = 1;
      inRestBeat = true;
    }
  }

  const warped = warpTimeline(action, normT);
  const fPos = meta.loop ? warped * n : warped * (n - 1);
  const i0 = Math.floor(fPos) % n;
  const i1 = meta.loop ? (i0 + 1) % n : Math.min(n - 1, i0 + 1);
  const localT = smoothEase(fPos - Math.floor(fPos));

  const pose = blendRigBonePoses(track[i0], track[i1], localT);

  // Apply dedicated martial-arts jutsu stance when BattleScreen specifies a rich combatStance
  if (options?.combatStance && !inRestBeat) {
    applyCombatStanceKinematics(pose, options.combatStance, normT, lt);
  }

  // Living crystalline eye shimmer on every frame
  pose.irisShimmer = 0.5 + 0.5 * Math.sin(lt * 2.5 + 0.4);

  // Natural automatic anime double-blink & subtle eye micro-glance during idle / win / rest
  if (action === 'idle' || action === 'win' || inRestBeat) {
    pose.blink = computeNaturalAnimeBlink(lt);
    const glancePhase = (lt % 6.8) / 6.8;
    if (glancePhase > 0.25 && glancePhase < 0.46) {
      const gp = Math.sin(((glancePhase - 0.25) / 0.21) * Math.PI);
      pose.eyeGazeX = gp * 0.62;
      pose.eyeGazeY = -gp * 0.16;
    } else if (glancePhase > 0.7 && glancePhase < 0.84) {
      const gp = Math.sin(((glancePhase - 0.7) / 0.14) * Math.PI);
      pose.eyeGazeX = -gp * 0.36;
      pose.eyeGazeY = gp * 0.12;
    }

    // Calmer, weighted anime wind ripple (no bouncy cartoon wobble!)
    const breeze = Math.sin(lt * 1.95) * 2.4 + Math.sin(lt * 3.4 + 1.1) * 0.9;
    const lagBreeze = Math.sin(lt * 1.95 - 0.62) * 3.1 + Math.sin(lt * 3.4 + 0.45) * 1.1;
    const tipWave = Math.sin(lt * 1.95 - 1.32) * 4.8 + Math.sin(lt * 4.2 - 0.8) * 1.6;
    const ahogeBounce = Math.sin(lt * 3.1 - 0.35) * 2.8 + Math.sin(lt * 6.0 + 0.9) * 1.0;

    pose.haoriBillow += breeze;
    pose.hairSway += lagBreeze;
    pose.hairBackLag = pose.hairSway * 0.9 + lagBreeze * 0.55 - pose.headTilt * 0.3;
    pose.hairTailMid = pose.hairSway * 1.1 + lagBreeze * 0.75 - pose.torsoTilt * 0.28;
    pose.hairTailTip = pose.hairSway * 1.0 + tipWave * 0.95;
    pose.hairBangSway = Math.sin(lt * 1.95 - 0.25) * 1.5 + pose.headTilt * 0.22;
    pose.hairAhogeSpring = ahogeBounce - pose.headTilt * 0.4;
    pose.bandWave += lagBreeze * 1.15;
    pose.vfxPhase = lt * 2.1;
  } else if (action === 'attack' || action === 'cast') {
    pose.eyeGazeX = 0.78;
    pose.eyeGazeY = -0.14;
    pose.irisShimmer = 0.85 + 0.15 * Math.sin(lt * 11);
    if (action === 'cast') {
      const flutter = Math.sin(lt * 13.5) * 4.0;
      const midFlutter = Math.sin(lt * 13.5 - 0.65) * 6.0;
      const tipFlutter = Math.sin(lt * 15.0 - 1.35) * 8.2;
      pose.haoriBillow += flutter;
      pose.hairSway += Math.sin(lt * 13.5 - 0.55) * 4.2;
      pose.hairBackLag = 8 + midFlutter * 0.75;
      pose.hairTailMid = 12 + midFlutter * 0.95;
      pose.hairTailTip = 15 + tipFlutter;
      pose.hairBangSway = Math.sin(lt * 15 - 0.25) * 3.4 - 2.6;
      pose.hairAhogeSpring = Math.sin(lt * 17) * 6.5 + 4;
      pose.bandWave += Math.sin(lt * 15 - 0.9) * 4.8;
      pose.vfxPhase = lt * 4.8;
    } else {
      const lungeInertia = pose.rootDx * 0.52 + pose.torsoTilt * 0.38;
      pose.hairBackLag = pose.hairSway * 1.0 + lungeInertia * 0.48;
      pose.hairTailMid = pose.hairSway * 1.25 + lungeInertia * 0.72 + Math.sin(lt * 13 - 0.5) * 3.4;
      pose.hairTailTip = pose.hairSway * 1.45 + lungeInertia * 0.88 + Math.sin(lt * 14 - 1.25) * 6.2;
      pose.hairBangSway = pose.hairSway * 0.38 + pose.headTilt * 0.24;
      pose.hairAhogeSpring = -lungeInertia * 0.48 + Math.sin(lt * 16) * 4.8;
    }
  } else if (action === 'run') {
    pose.eyeGazeX = 0.62;
    const stride = Math.sin(lt * 12.8);
    const strideLag = Math.sin(lt * 12.8 - 0.65);
    const strideTip = Math.sin(lt * 12.8 - 1.35);
    const flutter = Math.sin(lt * 15) * 3.8;
    pose.haoriBillow += flutter;
    pose.hairSway += strideLag * 3.6;
    pose.hairBackLag = 10.5 + strideLag * 4.4;
    pose.hairTailMid = 15.0 + strideLag * 6.2;
    pose.hairTailTip = 19.0 + strideTip * 8.5;
    pose.hairBangSway = 3.6 + stride * 2.1;
    pose.hairAhogeSpring = 7.5 + Math.sin(lt * 12.8 - 0.35) * 5.0;
    pose.bandWave += Math.sin(lt * 16 - 0.9) * 5.0;
    pose.vfxPhase = lt * 4.8;
  } else {
    const impactInertia = pose.hairSway + pose.rootDx * 0.32 - pose.headTilt * 0.36;
    pose.hairBackLag = impactInertia * 1.0;
    pose.hairTailMid = impactInertia * 1.2 + Math.sin(lt * 11 - 0.6) * 2.8;
    pose.hairTailTip = impactInertia * 1.38 + Math.sin(lt * 11 - 1.3) * 4.5;
    pose.hairBangSway = pose.hairSway * 0.42 + pose.headTilt * 0.25;
    pose.hairAhogeSpring = -impactInertia * 0.38 + Math.sin(lt * 14) * 3.8;
  }

  // Low-HP fatigued panting during idle (weighted, controlled breathing)
  if (options?.lowHp && action === 'idle') {
    const pant = Math.sin(lt * 4.4);
    pose.pelvisY += 2.2 + pant * 1.1;
    pose.torsoTilt += 5.5 + pant * 1.3;
    pose.headTilt += 3.5;
    pose.frontShoulder += 7 + pant * 1.6;
    pose.hairBangSway += pant * 1.0;
    pose.hairAhogeSpring += pant * 1.8;
  }

  return pose;
}

// ============================================================================
// DRAWING PRIMITIVES (BALL-SOCKET LIMBS, KIMETSU INK & CEL SHADING)
// ============================================================================

const RAD = Math.PI / 180;

/**
 * Draws a sculpted, ball-socket anatomical anime limb segment from (0,0) to (0,length).
 * Fills full overlapping rounded ball caps so joints NEVER tear, while stroking ONLY
 * the outer side contours (+ optional outer cap) so ugly black O-rings NEVER slice
 * across shoulders, elbows, or knees!
 */
function drawCapsuleSegment(
  ctx: CanvasRenderingContext2D,
  length: number,
  topR: number,
  botR: number,
  fill: string,
  shadowFill: string,
  lineWidth = 2.15,
  rimColor?: string,
  options?: { strokeTopCap?: boolean; strokeBottomCap?: boolean }
): void {
  const midY = length * 0.48;
  const midR = (topR + botR) * 0.52;
  const strokeTop = options?.strokeTopCap ?? false;
  const strokeBot = options?.strokeBottomCap ?? false;

  ctx.beginPath();
  ctx.moveTo(-topR, 0);
  ctx.arc(0, 0, topR, Math.PI, 0, false);
  ctx.quadraticCurveTo(midR + 0.7, midY, botR, length);
  ctx.arc(0, length, botR, 0, Math.PI, false);
  ctx.quadraticCurveTo(-midR - 0.6, midY, -topR, 0);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();

  // Left-side 2-tier cel shadow + optional top-right rim light clipped cleanly inside limb
  ctx.save();
  ctx.clip();
  ctx.fillStyle = shadowFill;
  ctx.beginPath();
  ctx.moveTo(-topR - 2, -topR);
  ctx.lineTo(-topR * 0.08, -topR);
  ctx.quadraticCurveTo(-midR * 0.12, midY, -botR * 0.04, length + botR);
  ctx.lineTo(-botR - 2, length + botR);
  ctx.closePath();
  ctx.fill();

  if (rimColor) {
    ctx.strokeStyle = rimColor;
    ctx.globalAlpha = 0.48;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(topR - 0.7, 1.5);
    ctx.quadraticCurveTo(midR - 0.1, midY, botR - 0.7, length - 1.5);
    ctx.stroke();
  }
  ctx.restore();

  // Stroke outer silhouette edges cleanly without drawing harsh black O-rings across joints!
  ctx.strokeStyle = INK;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-topR, 0);
  if (strokeTop) {
    ctx.arc(0, 0, topR, Math.PI, 0, false);
  } else {
    ctx.moveTo(topR, 0);
  }
  ctx.quadraticCurveTo(midR + 0.7, midY, botR, length);
  if (strokeBot) {
    ctx.arc(0, length, botR, 0, Math.PI, false);
  } else {
    ctx.moveTo(-botR, length);
  }
  ctx.quadraticCurveTo(-midR - 0.6, midY, -topR, 0);
  ctx.stroke();
}

// ============================================================================
// SLOT 4: BACK ITEM (MOUNTED TO UPPER SPINE SOCKET — HD ANIME DETAIL)
// ============================================================================

function drawBackItem(
  ctx: CanvasRenderingContext2D,
  style: BackVisualStyle,
  primaryHex: string | undefined,
  accentHex: string | undefined,
  auraHex: string | undefined,
  element: ElementType,
  phase: number
): void {
  if (!style || style === 'tidak_ada') return;

  // Prefer newly generated CAS rigid back-item sprite mounted to Back_Item socket
  const casBack = getCasBackItemSpriteSync(style);
  if (casBack) {
    const { sprite, spec } = casBack;
    ctx.save();
    ctx.translate(spec.offsetX, spec.offsetY);
    ctx.rotate(spec.baseRotateDeg * RAD);
    const scale = spec.rigSizePx / Math.max(1, Math.max(sprite.width, sprite.height));
    const dw = sprite.width * scale;
    const dh = sprite.height * scale;
    ctx.drawImage(sprite.canvas, -spec.anchorX * dw, -spec.anchorY * dh, dw, dh);
    ctx.restore();
    return;
  }

  const elPal = ELEMENT_PALETTE[element];
  const pri = deriveCelTone(primaryHex, '#B91C1C');
  const acc = deriveCelTone(accentHex, '#EAB308');
  const aura = auraHex || elPal.glow;

  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.25;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (style === 'gulungan') {
    ctx.rotate(-0.62);
    // Main lacquered scroll cylinder with gradient shading
    const scGrad = ctx.createLinearGradient(0, -11, 0, 11);
    scGrad.addColorStop(0, pri.light);
    scGrad.addColorStop(0.45, pri.base);
    scGrad.addColorStop(1, pri.deep);
    ctx.fillStyle = scGrad;
    ctx.beginPath();
    ctx.roundRect(-36, -10.5, 72, 21, 7.5);
    ctx.fill();
    ctx.stroke();
    // Specular lacquered highlight streak
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-30, -8, 60, 3);
    // Ornate gold & lacquered end rollers
    ctx.fillStyle = acc.base;
    ctx.beginPath();
    ctx.roundRect(-42, -12.5, 8.5, 25, 3);
    ctx.roundRect(33.5, -12.5, 8.5, 25, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-40, -10.5, 2.5, 21);
    ctx.fillRect(35.5, -10.5, 2.5, 21);
    // Center parchment band + crimson seal emblem + braided cord
    ctx.fillStyle = '#FAF0D7';
    ctx.fillRect(-11, -10.5, 22, 21);
    ctx.strokeRect(-11, -10.5, 22, 21);
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.moveTo(-3, 0);
    ctx.lineTo(3, 0);
    ctx.moveTo(0, -3.5);
    ctx.lineTo(0, 3.5);
    ctx.stroke();
    // Braided hanging cord & tassel
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = acc.base;
    ctx.beginPath();
    ctx.moveTo(-14, 10.5);
    ctx.quadraticCurveTo(-18, 22, -14, 28);
    ctx.lineTo(-10, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (style === 'panji_shogun') {
    // Bamboo-jointed battle banner pole with golden spear finial
    ctx.fillStyle = '#5C371C';
    ctx.fillRect(-10, -70, 5.5, 88);
    ctx.strokeRect(-10, -70, 5.5, 88);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-7.2, -80);
    ctx.lineTo(-11.5, -70);
    ctx.lineTo(-3, -70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const wave = Math.sin(phase * 1.4) * 5.5;
    // Waving silk battle sashimo banner with fold shading
    ctx.fillStyle = pri.base;
    ctx.beginPath();
    ctx.moveTo(-7, -65);
    ctx.lineTo(-44, -63 + wave * 0.4);
    ctx.quadraticCurveTo(-39 + wave, -36, -46 + wave * 0.75, -12);
    ctx.lineTo(-7, -17);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = pri.shadow;
    ctx.beginPath();
    ctx.moveTo(-26, -66);
    ctx.quadraticCurveTo(-19 + wave * 0.4, -38, -28 + wave * 0.5, -10);
    ctx.lineTo(-48, -10);
    ctx.lineTo(-48, -66);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.stroke();
    // Gold border trim + embossed shogun mon crest
    ctx.strokeStyle = acc.base;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, -61);
    ctx.lineTo(-40, -59.5 + wave * 0.35);
    ctx.moveTo(-10, -21);
    ctx.lineTo(-42 + wave * 0.65, -16.5);
    ctx.stroke();
    ctx.fillStyle = acc.base;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(-25 + wave * 0.3, -40, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pri.deep;
    ctx.beginPath();
    ctx.arc(-25 + wave * 0.3, -40, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'pedang_punggung') {
    for (const ang of [-0.66, 0.56]) {
      ctx.save();
      ctx.rotate(ang);
      // Lacquered saya scabbard with gold kojiri tip
      ctx.fillStyle = '#191624';
      ctx.beginPath();
      ctx.roundRect(-4.6, -54, 9.2, 98, 3.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = acc.base;
      ctx.fillRect(-4.4, 34, 8.8, 9);
      ctx.strokeRect(-4.4, 34, 8.8, 9);
      // Sculpted gold tsuba guard
      ctx.fillStyle = acc.base;
      ctx.beginPath();
      ctx.roundRect(-9, -32.5, 18, 4.8, 2.2);
      ctx.fill();
      ctx.stroke();
      // Diamond-laced hilt wrap
      ctx.fillStyle = pri.base;
      ctx.fillRect(-3.6, -52, 7.2, 19.5);
      ctx.strokeRect(-3.6, -52, 7.2, 19.5);
      ctx.strokeStyle = acc.light;
      ctx.lineWidth = 1.1;
      for (let hy = -49; hy <= -35; hy += 4.5) {
        ctx.beginPath();
        ctx.moveTo(-3.2, hy);
        ctx.lineTo(3.2, hy + 2.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (style === 'kipas_perang') {
    ctx.rotate(-0.4);
    const fanGrad = ctx.createLinearGradient(-26, -42, 26, 8);
    fanGrad.addColorStop(0, pri.shadow);
    fanGrad.addColorStop(0.55, pri.base);
    fanGrad.addColorStop(1, pri.light);
    ctx.fillStyle = fanGrad;
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.lineTo(-32, -35);
    ctx.quadraticCurveTo(0, -55, 32, -35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Iron ribs + crimson tomoe emblems
    ctx.strokeStyle = acc.base;
    ctx.lineWidth = 2;
    for (const fx of [-18, -9, 0, 9, 18]) {
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.lineTo(fx, -37 - (18 - Math.abs(fx)) * 0.25);
      ctx.stroke();
    }
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    for (const [cx, cy] of [
      [-12, -26],
      [0, -32],
      [12, -26],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (style === 'labu_pasir') {
    const gTone = deriveCelTone(primaryHex, '#C8A165');
    ctx.fillStyle = gTone.base;
    ctx.beginPath();
    ctx.ellipse(-12, 8, 17.5, 23.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = gTone.shadow;
    ctx.fillRect(-34, -20, 18, 56);
    ctx.fillStyle = gTone.light;
    ctx.beginPath();
    ctx.ellipse(-4, 0, 4.5, 11, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.stroke();
    ctx.fillStyle = gTone.base;
    ctx.beginPath();
    ctx.ellipse(-16, -18, 11.5, 13.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Braided waist cord + cork stopper
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.roundRect(-24, -10, 20, 5.5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#78350F';
    ctx.fillRect(-21.5, -34, 11, 6.5);
    ctx.strokeRect(-21.5, -34, 11, 6.5);
  } else if (style === 'perisai_genbu') {
    const shTone = deriveCelTone(primaryHex, '#065F46');
    ctx.fillStyle = shTone.base;
    ctx.beginPath();
    ctx.ellipse(-8, 2, 25, 31, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = shTone.shadow;
    ctx.fillRect(-36, -32, 24, 68);
    // Etched hexagonal tortoise plates
    ctx.strokeStyle = acc.base;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const hx = -8 + Math.cos(a) * 11;
      const hy = 2 + Math.sin(a) * 13;
      if (k === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    ctx.stroke();
    ctx.strokeStyle = acc.base;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-8, 2, 18.5, 24, -0.08, 0, Math.PI * 2);
    ctx.stroke();
  } else if (style === 'sayap_api' || style === 'sayap_gagak') {
    const flap = Math.sin(phase * 1.5) * 0.1;
    const isFire = style === 'sayap_api';
    const wMain = isFire ? '#DC2626' : '#181E2E';
    const wMid = isFire ? '#F97316' : '#334155';
    const wTip = isFire ? '#FEF08A' : '#64748B';
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.rotate(flap);
      if (isFire) {
        ctx.shadowColor = aura;
        ctx.shadowBlur = 12;
      }
      // Primary layered pinion feathers silhouette
      ctx.fillStyle = wMain;
      ctx.beginPath();
      ctx.moveTo(4, -6);
      ctx.bezierCurveTo(26, -50, 64, -48, 72, -16);
      ctx.lineTo(57, -10);
      ctx.lineTo(66, 0);
      ctx.lineTo(50, 5);
      ctx.lineTo(56, 17);
      ctx.lineTo(39, 15);
      ctx.lineTo(42, 24);
      ctx.bezierCurveTo(24, 21, 12, 11, 4, 8);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Secondary inner wing coverts + luminous feather quills
      ctx.fillStyle = wMid;
      ctx.beginPath();
      ctx.moveTo(8, -4);
      ctx.bezierCurveTo(26, -34, 52, -32, 58, -12);
      ctx.bezierCurveTo(40, 2, 22, 7, 8, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = wTip;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = isFire ? 0.85 : 0.45;
      for (const [fx, fy] of [
        [63, -17],
        [56, -2],
        [48, 12],
      ] as const) {
        ctx.beginPath();
        ctx.moveTo(14, -4);
        ctx.quadraticCurveTo(fx * 0.55, fy - 10, fx, fy);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (style === 'ekor_kitsune') {
    const wag = Math.sin(phase * 1.6) * 0.14;
    for (let k = -1; k <= 1; k++) {
      ctx.save();
      ctx.translate(-8, 20);
      ctx.rotate(-0.55 + k * 0.34 + wag);
      const tGrad = ctx.createLinearGradient(0, 0, -54, -8);
      tGrad.addColorStop(0, pri.shadow);
      tGrad.addColorStop(0.55, pri.light);
      tGrad.addColorStop(1, '#FFF7ED');
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-18, -12, -46, -24, -55, -5);
      ctx.bezierCurveTo(-42, 14, -16, 15, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Spirit-fire crimson tip accent
      ctx.fillStyle = acc.base;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(-47, -4, 7, 4.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (style === 'cincin_petir' || style === 'rantai_jiwa') {
    ctx.save();
    ctx.translate(0, -14);
    ctx.strokeStyle = aura;
    ctx.lineWidth = 3.8;
    ctx.shadowColor = aura;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 43, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 43, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + phase * 0.4;
      const ox = Math.cos(a) * 43;
      const oy = Math.sin(a) * 43;
      ctx.fillStyle = style === 'cincin_petir' ? '#FACC15' : '#A855F7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tomoe comma rune inside each orbiting taiko orb
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ox, oy - 1.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ox + 0.5, oy + 0.6, 3.2, 0, Math.PI * 0.85);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  } else if (style === 'drum_raijin') {
    // Genderang Petir Raijin: Iconic Ninja Saga halo of 6 crimson-gold taiko drums with black tomoe & arcs
    ctx.save();
    ctx.translate(0, -18);
    ctx.strokeStyle = aura;
    ctx.lineWidth = 4.2;
    ctx.shadowColor = aura;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 48, -Math.PI * 0.92, Math.PI * 0.14);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = acc.base;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 45.5, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI * 0.88 + (k / 6) * Math.PI * 2 + Math.sin(phase * 0.9) * 0.05;
      const dx = Math.cos(a) * 48;
      const dy = Math.sin(a) * 48;
      // Outer crimson drum shell + gold rim
      ctx.fillStyle = pri.base;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.25;
      ctx.beginPath();
      ctx.arc(dx, dy, 10.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cream drumhead
      ctx.fillStyle = '#FEF9C3';
      ctx.strokeStyle = acc.base;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dx, dy, 7.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crisp 3-tomoe thunder crest
      ctx.fillStyle = INK;
      for (let t = 0; t < 3; t++) {
        const ta = (t / 3) * Math.PI * 2 + phase * 0.4;
        ctx.beginPath();
        ctx.arc(dx + Math.cos(ta) * 3.1, dy + Math.sin(ta) * 3.1, 1.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Live lightning arcs jumping across upper halo
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.85;
    const zJitter = Math.sin(phase * 3.4) * 4;
    ctx.beginPath();
    ctx.moveTo(-36, -30);
    ctx.lineTo(-16, -44 + zJitter);
    ctx.lineTo(-4, -36);
    ctx.lineTo(18, -48 - zJitter);
    ctx.lineTo(35, -31);
    ctx.stroke();
    ctx.restore();
  } else if (style === 'sayap_naga') {
    // Sayap Naga Zamrud: Sweeping draconic bone spines + 2-tone cel membrane wings that flap smoothly
    const flap = Math.sin(phase * 1.9) * 0.14;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(side * 6, -16);
      ctx.scale(side, 1);
      ctx.rotate(-0.16 + flap);
      // Draconic emerald wing membrane with scalloped lower arches
      ctx.fillStyle = pri.base;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(28, -36, 62, -28);
      ctx.quadraticCurveTo(54, -4, 48, 12);
      ctx.quadraticCurveTo(36, 4, 30, 18);
      ctx.quadraticCurveTo(18, 10, 12, 22);
      ctx.quadraticCurveTo(4, 14, 0, 10);
      ctx.closePath();
      ctx.fill();
      // 2-tone cel shadow inside membrane
      ctx.save();
      ctx.clip();
      ctx.fillStyle = pri.shadow;
      ctx.fillRect(0, -4, 65, 34);
      ctx.fillStyle = acc.base;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(4, -4);
      ctx.quadraticCurveTo(30, -28, 56, -24);
      ctx.lineTo(42, -8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      // Obsidian wing bone spine + sharp wingtip horn + glowing ribs
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(26, -34, 62, -28);
      ctx.stroke();
      ctx.strokeStyle = acc.light;
      ctx.lineWidth = 1.45;
      for (const [rx, ry] of [[48, 10], [30, 16], [14, 19]] as const) {
        ctx.beginPath();
        ctx.moveTo(22, -18);
        ctx.lineTo(rx, ry);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (style === 'aura_pedang_terbang') {
    // Pedang Roh Terbang: 4 luminous chakra katanas hovering symmetrically behind the shoulders
    const angles = [-0.95, -0.42, 0.42, 0.95];
    angles.forEach((ang, idx) => {
      const bob = Math.sin(phase * 2.1 + idx * 1.1) * 4.5;
      ctx.save();
      ctx.translate(Math.sin(ang) * 26, -24 + bob);
      ctx.rotate(ang);
      ctx.shadowColor = aura;
      ctx.shadowBlur = 10;
      // Glowing chakra katana blade
      ctx.fillStyle = acc.base;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.moveTo(-3.2, 8);
      ctx.lineTo(-2.6, -42);
      ctx.lineTo(0, -52);
      ctx.lineTo(3.2, -41);
      ctx.lineTo(3.2, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner electric core line
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -45);
      ctx.stroke();
      // Ornate gold tsuba & dark hilt
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-7, 7, 14, 4.2, 1.8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pri.deep;
      ctx.fillRect(-2.6, 11.2, 5.2, 13);
      ctx.strokeRect(-2.6, 11.2, 5.2, 13);
      ctx.restore();
    });
  } else if (style === 'lentera_roh') {
    // Lentera Jiwa Kitsune: Orbiting yokai spirit lanterns + blue-violet foxfire wisps
    ctx.save();
    ctx.translate(0, -18);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + phase * 0.55;
      const lx = Math.cos(a) * 44;
      const ly = Math.sin(a) * 38;
      const pulse = 1 + Math.sin(phase * 2.8 + k) * 0.08;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.scale(pulse, pulse);
      // Flame tail rising from lantern
      ctx.shadowColor = aura;
      ctx.shadowBlur = 11;
      ctx.fillStyle = acc.base;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(9, -4, 7, 7);
      ctx.quadraticCurveTo(0, 12, -7, 7);
      ctx.quadraticCurveTo(-9, -4, 0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      // Bright spirit core + horizontal lantern ribs
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.ellipse(0, 2, 3.6, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pri.deep;
      ctx.fillRect(-5.2, -7, 10.4, 2.4);
      ctx.fillRect(-4.6, 8, 9.2, 2.4);
      ctx.restore();
    }
    ctx.restore();
  } else if (style === 'shuriken_punggung') {
    // Shuriken Raksasa Punggung: Giant sealed 4-blade Fuma Shuriken strapped across the back
    ctx.save();
    ctx.translate(-2, -16);
    ctx.rotate(0.24 + Math.sin(phase * 0.9) * 0.04);
    for (let b = 0; b < 4; b++) {
      ctx.save();
      ctx.rotate((b * Math.PI) / 2);
      ctx.fillStyle = pri.light;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.35;
      ctx.beginPath();
      ctx.moveTo(6, -6);
      ctx.quadraticCurveTo(22, -18, 46, -6);
      ctx.lineTo(36, 8);
      ctx.quadraticCurveTo(20, 4, 8, 6);
      ctx.closePath();
      ctx.fill();
      // Metallic dark cel bevel
      ctx.fillStyle = pri.shadow;
      ctx.beginPath();
      ctx.moveTo(8, 1);
      ctx.lineTo(44, -5);
      ctx.lineTo(36, 7);
      ctx.lineTo(8, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Center crimson-brass clamping ring
    ctx.fillStyle = acc.base;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (style === 'jubah_api_suci') {
    // Selendang Bara Suci: Celestial flowing fire-silk hagoromo scarf arcing behind shoulders
    const wave = Math.sin(phase * 1.9) * 6;
    ctx.save();
    ctx.shadowColor = aura;
    ctx.shadowBlur = 11;
    // Upper floating arc over shoulders
    ctx.fillStyle = pri.base;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.35;
    ctx.beginPath();
    ctx.moveTo(-46, 20 + wave * 0.5);
    ctx.bezierCurveTo(-58, -24, -30, -58, 0, -54 + wave * 0.25);
    ctx.bezierCurveTo(30, -58, 58, -22, 44, 24 - wave * 0.5);
    ctx.quadraticCurveTo(34, 14, 36, -6);
    ctx.bezierCurveTo(34, -36, 16, -42, 0, -41 + wave * 0.2);
    ctx.bezierCurveTo(-16, -42, -34, -36, -36, -4);
    ctx.quadraticCurveTo(-34, 14, -46, 20 + wave * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bright golden inner fire ribbon stripe
    ctx.shadowBlur = 0;
    ctx.strokeStyle = acc.base;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-41, 10 + wave * 0.4);
    ctx.bezierCurveTo(-48, -24, -22, -48, 0, -47 + wave * 0.22);
    ctx.bezierCurveTo(22, -48, 48, -24, 39, 12 - wave * 0.4);
    ctx.stroke();
    ctx.restore();
  } else if (style === 'kendi_sake_oni') {
    // Kendi Segel Oni: Giant lacquered red-gold Oni jug with braided shimenawa rope & ofuda slips
    ctx.save();
    ctx.translate(-14, -10);
    ctx.rotate(-0.36 + Math.sin(phase * 1.1) * 0.04);
    // Double-bulb gourd jug body
    ctx.fillStyle = pri.base;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8, -32);
    ctx.bezierCurveTo(-20, -24, -18, -6, -10, -2);
    ctx.bezierCurveTo(-24, 6, -24, 30, 0, 34);
    ctx.bezierCurveTo(24, 30, 24, 6, 10, -2);
    ctx.bezierCurveTo(18, -6, 20, -24, 8, -32);
    ctx.closePath();
    ctx.fill();
    // 2-tone cel shading clipped inside jug
    ctx.save();
    ctx.clip();
    ctx.fillStyle = pri.shadow;
    ctx.fillRect(-26, -34, 22, 72);
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.beginPath();
    ctx.ellipse(9, 14, 5, 11, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.stroke();
    // Wooden plug stopper
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.roundRect(-7.5, -40, 15, 9, 2.5);
    ctx.fill();
    ctx.stroke();
    // Thick braided golden shimenawa waist rope + fluttering white ofuda talisman
    ctx.fillStyle = acc.base;
    ctx.beginPath();
    ctx.roundRect(-14, -6, 28, 7.5, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEFCE8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-4, 2, 8.5, 16, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0.2, 5);
    ctx.lineTo(0.2, 15);
    ctx.moveTo(-2.2, 9);
    ctx.lineTo(2.6, 9);
    ctx.stroke();
    ctx.restore();
  } else if (style === 'sayap_kristal') {
    // Sayap Es Kristal: Layered geometric sapphire-and-ice crystal shards with bright white facets
    const shimmer = Math.sin(phase * 2.2) * 0.08;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(side * 8, -18);
      ctx.scale(side, 1);
      ctx.rotate(shimmer);
      const shards: [number, number, number, number][] = [
        [-0.45, 56, 11, -10],
        [-0.12, 48, 10, 0],
        [0.24, 38, 9, 10],
        [0.58, 28, 7.5, 18],
      ];
      for (const [ang, len, wid, oy] of shards) {
        ctx.save();
        ctx.translate(2, oy);
        ctx.rotate(ang);
        ctx.shadowColor = aura;
        ctx.shadowBlur = 8;
        ctx.fillStyle = pri.base;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.15;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(len * 0.65, -wid * 0.65);
        ctx.lineTo(len, 0);
        ctx.lineTo(len * 0.62, wid * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        // Bright crisp white-ice top facet
        ctx.fillStyle = acc.base;
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.lineTo(len * 0.65, -wid * 0.58);
        ctx.lineTo(len - 2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  } else {
    // jubah_angin: billowing layered shinobi mantle with inner dark lining & embroidered hem
    const wave = Math.sin(phase * 1.8) * 7.5;
    ctx.fillStyle = pri.deep;
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    ctx.quadraticCurveTo(-40, 8 + wave * 0.35, -45 + wave * 0.9, 49);
    ctx.lineTo(-14 + wave * 0.45, 44);
    ctx.quadraticCurveTo(-4, 15, 6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pri.base;
    ctx.beginPath();
    ctx.moveTo(-8, -16);
    ctx.quadraticCurveTo(-46, 6 + wave * 0.4, -54 + wave, 46);
    ctx.lineTo(-20 + wave * 0.5, 42);
    ctx.quadraticCurveTo(-6, 14, 4, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp fold crease + embroidered elemental hem
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.quadraticCurveTo(-31 + wave * 0.4, 18, -36 + wave * 0.7, 36);
    ctx.stroke();
    ctx.strokeStyle = acc.base;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-50 + wave, 40);
    ctx.lineTo(-22 + wave * 0.5, 37);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// SLOT 2: ARTICULATED LEGS, TORSO, HAORI & ARMS (SCULPTED ANATOMY + FOLDS)
// ============================================================================

function drawArticulatedLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  hipDeg: number,
  kneeDeg: number,
  ankleDeg: number,
  outfit: ResolvedBodyOutfit,
  skin: CelTone,
  isRear: boolean,
  rimColor: string
): void {
  const thighLen = 49;
  const shinLen = 48;
  const clothTone = isRear ? outfit.uniformTone.shadow : outfit.uniformTone.base;
  const clothShade = isRear ? outfit.uniformTone.deep : outfit.uniformTone.shadow2;
  const isBaggyHakama = outfit.hasHaori || outfit.archetype === 'genin_slayer';

  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(hipDeg * RAD);

  if (isBaggyHakama) {
    // Sleek 19-year-old athletic pleated Kimetsu hakama thigh (tapers cleanly over knee)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-10.6, -3);
    ctx.arc(0, 0, 10.6, Math.PI, 0, false);
    ctx.bezierCurveTo(11.8, thighLen * 0.42, 11.4, thighLen * 0.84, 8.8, thighLen + 2);
    ctx.quadraticCurveTo(0, thighLen + 5.5, -9.2, thighLen + 2);
    ctx.bezierCurveTo(-12.0, thighLen * 0.84, -12.0, thighLen * 0.42, -10.6, -3);
    ctx.closePath();
    ctx.fillStyle = clothTone;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // 1-Shadow + deep occlusion under hips & knee overhang
    ctx.fillStyle = clothShade;
    ctx.fillRect(-14, -12, 12.5, thighLen + 20);
    ctx.fillStyle = outfit.uniformTone.deep;
    ctx.fillRect(-14, -12, 28, 11);
    if (!isRear) {
      ctx.strokeStyle = rimColor;
      ctx.globalAlpha = 0.44;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(10.0, 2);
      ctx.bezierCurveTo(11.2, thighLen * 0.45, 10.8, thighLen * 0.82, 8.2, thighLen);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10.6, 0);
    ctx.bezierCurveTo(-12.0, thighLen * 0.42, -12.0, thighLen * 0.84, -9.2, thighLen + 2);
    ctx.moveTo(10.6, 0);
    ctx.bezierCurveTo(11.8, thighLen * 0.42, 11.4, thighLen * 0.84, 8.8, thighLen + 2);
    ctx.stroke();

    // Crisp Iro-Tore vertical hakama pleats & anime knee tension Y-folds
    ctx.strokeStyle = outfit.uniformTone.ink;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-4.2, 6);
    ctx.quadraticCurveTo(-5.0, thighLen * 0.55, -3.8, thighLen - 2);
    ctx.moveTo(3.2, 8);
    ctx.quadraticCurveTo(3.8, thighLen * 0.55, 2.2, thighLen - 3);
    ctx.moveTo(-5.4, thighLen - 8);
    ctx.lineTo(1.0, thighLen - 3);
    ctx.stroke();
    ctx.restore();
  } else {
    // Sleek sculpted 19-year-old athletic shinobi thigh
    drawCapsuleSegment(ctx, thighLen, 10.0, 7.6, clothTone, clothShade, 2.0, isRear ? undefined : rimColor);
    ctx.strokeStyle = outfit.uniformTone.ink;
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5.2, thighLen - 11);
    ctx.lineTo(1.5, thighLen - 6);
    ctx.moveTo(4.2, thighLen - 13);
    ctx.lineTo(1.5, thighLen - 6);
    ctx.stroke();
  }

  if (!isRear && (outfit.archetype === 'genin_slayer' || outfit.archetype === 'anbu_stealth')) {
    // Classic Ninja Saga thigh bandage + stitched leather kunai pouch
    ctx.fillStyle = '#EFECE6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.roundRect(-11.2, 11, 22.0, 6.8, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-10.2, 14.4);
    ctx.lineTo(10.0, 14.4);
    ctx.stroke();
    ctx.fillStyle = '#3B2518';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.roundRect(7.0, 9.2, 6.4, 10.2, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(8.4, 10.6, 3.6, 1.5);
  }

  // Knee joint & Shin
  ctx.translate(0, thighLen);
  ctx.rotate(kneeDeg * RAD);

  // Sculpted athletic 19-year-old lower shin
  drawCapsuleSegment(ctx, shinLen, 7.3, 5.2, clothTone, clothShade, 2.0, isRear ? undefined : rimColor);

  // Baggy hakama bloused fold overhanging top of kyahan wrap!
  if (isBaggyHakama) {
    ctx.save();
    ctx.fillStyle = clothTone;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-9.0, -2);
    ctx.quadraticCurveTo(-10.2, 7.5, -6.8, 10.2);
    ctx.quadraticCurveTo(0, 12.2, 6.8, 10.0);
    ctx.quadraticCurveTo(9.8, 7.0, 8.5, -2);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = clothShade;
    ctx.fillRect(-11, -3, 10.5, 16);
    ctx.fillStyle = outfit.uniformTone.deep;
    ctx.fillRect(-11, 7.5, 22, 6);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-8.8, 0);
    ctx.quadraticCurveTo(-10.2, 7.5, -6.8, 10.2);
    ctx.quadraticCurveTo(0, 12.2, 6.8, 10.0);
    ctx.quadraticCurveTo(9.8, 7.0, 8.3, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Leg wrap (Kimetsu kyahan) OR multi-plate Samurai/Tenno greaves
  ctx.save();
  if (outfit.hasArmorPlates) {
    const greaveGrad = ctx.createLinearGradient(-6.4, 6, 6.4, 6);
    greaveGrad.addColorStop(0, outfit.haoriPrimary.deep);
    greaveGrad.addColorStop(0.55, outfit.haoriPrimary.base);
    greaveGrad.addColorStop(1, outfit.haoriPrimary.light);
    ctx.fillStyle = greaveGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.roundRect(-6.4, 7, 12.8, shinLen - 8, 3.8);
    ctx.fill();
    ctx.stroke();
    // Specular metallic streak on greave
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(1.8, 10, 2.0, shinLen - 14);
    // Knee cap plate + gold/cyan horizontal armor straps
    ctx.fillStyle = outfit.haoriAccent.base;
    ctx.beginPath();
    ctx.ellipse(0.8, 5.5, 6.0, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = outfit.haoriAccent.base;
    ctx.lineWidth = 1.65;
    for (const gy of [16, 26, 36]) {
      ctx.beginPath();
      ctx.moveTo(-6.0, gy);
      ctx.lineTo(6.0, gy);
      ctx.stroke();
    }
  } else {
    // Authentic Kimetsu criss-cross kyahan shinobi leg wraps with top overhang shadow
    const wrapTone = deriveCelTone(outfit.wrapColor, '#E2E8F0');
    ctx.fillStyle = isRear ? wrapTone.shadow : wrapTone.base;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-6.4, 9.0, 12.8, shinLen - 10.0, 3.5);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = wrapTone.shadow;
    ctx.fillRect(-8, 9, 6.2, shinLen);
    // Cast shadow from overhanging hakama cuff
    ctx.fillStyle = 'rgba(16, 10, 26, 0.24)';
    ctx.fillRect(-8, 9, 16, 3.6);
    ctx.restore();
    ctx.stroke();
    // Crisp Iro-Tore criss-cross binding ties
    ctx.strokeStyle = wrapTone.ink;
    ctx.lineWidth = 1.15;
    for (let y = 13; y < shinLen - 4; y += 6.2) {
      ctx.beginPath();
      ctx.moveTo(-6.3, y);
      ctx.lineTo(6.3, y + 3.4);
      ctx.moveTo(6.3, y);
      ctx.lineTo(-6.3, y + 3.4);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Ankle socket & Zori Shinobi Sandal (pointing 3/4 right)
  ctx.translate(0, shinLen);
  ctx.rotate(ankleDeg * RAD);

  // Split-toe dark tabi sock
  ctx.fillStyle = '#1B1824';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.05;
  ctx.beginPath();
  ctx.moveTo(-7.2, -3);
  ctx.lineTo(8.2, -2);
  ctx.quadraticCurveTo(16.5, 0.8, 15.6, 6.8);
  ctx.lineTo(-8.2, 6.8);
  ctx.quadraticCurveTo(-10.2, 2, -7.2, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Exposed toes / split-toe crease + colored hanao sandal strap
  ctx.fillStyle = skin.base;
  ctx.beginPath();
  ctx.arc(11.6, 2.8, 3.2, -0.8, Math.PI * 0.6);
  ctx.fill();
  ctx.strokeStyle = outfit.haoriAccent.base;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(3.5, -1.2);
  ctx.quadraticCurveTo(7.5, 1.5, 10.6, 4.8);
  ctx.stroke();

  // Woven straw zori sole with underside ground shadow & subtle reed ticks
  ctx.fillStyle = '#E8D8B7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.roundRect(-8.4, 5.8, 24.4, 4.4, 2);
  ctx.fill();
  ctx.fillStyle = '#9C835A';
  ctx.fillRect(-7.4, 8.2, 22.4, 1.6);
  ctx.stroke();

  ctx.restore();
}

/**
 * Helper: Paints authentic curved S-wave ukiyo-e flame tongues (crimson -> amber -> gold outline)
 * clipped cleanly inside haori panels or wide kimono sleeves!
 */
function drawUkiyoeFlamePattern(
  ctx: CanvasRenderingContext2D,
  accentHex: string,
  minX: number,
  maxX: number,
  baseY: number,
  height: number
): void {
  const step = 10.5;
  // Layer 1: Outer bold crimson-vermilion S-curved flame tongues
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(minX - 4, baseY + 6);
  for (let fx = minX; fx <= maxX + step; fx += step) {
    const peakY = baseY - height * (0.78 + ((Math.abs(Math.round(fx)) * 7) % 5) * 0.06);
    ctx.bezierCurveTo(
      fx + step * 0.12,
      baseY - height * 0.42,
      fx + step * 0.24,
      peakY + 4,
      fx + step * 0.45,
      peakY
    );
    ctx.bezierCurveTo(
      fx + step * 0.52,
      peakY + 5,
      fx + step * 0.68,
      baseY - height * 0.26,
      fx + step,
      baseY - height * 0.22
    );
  }
  ctx.lineTo(maxX + step + 4, baseY + 6);
  ctx.closePath();
  ctx.fill();

  // Subtle gold brushwork outline along upper flame crest
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 1.15;
  ctx.stroke();

  // Layer 2: Inner bright golden-amber flame core
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(minX - 4, baseY + 6);
  for (let fx = minX + 1.5; fx <= maxX + step; fx += step) {
    const peakY = baseY - height * (0.48 + ((Math.abs(Math.round(fx)) * 3) % 4) * 0.05);
    ctx.quadraticCurveTo(fx + step * 0.38, peakY, fx + step * 0.85, baseY - height * 0.08);
  }
  ctx.lineTo(maxX + step + 4, baseY + 6);
  ctx.closePath();
  ctx.fill();
}

function drawTorsoAndHaoriBody(
  ctx: CanvasRenderingContext2D,
  isFemale: boolean,
  outfit: ResolvedBodyOutfit,
  haoriBillowDeg: number,
  rimColor: string
): void {
  const shW = isFemale ? 19.5 : 23.2;
  const waistW = isFemale ? 13.4 : 16.2;
  const hipW = isFemale ? 19.5 : 20.2;

  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Rear Haori Tail / Kage Mantle Flaps (billows smoothly behind hips with curved hem!)
  if (outfit.hasHaori) {
    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(haoriBillowDeg * 0.52 * RAD);
    ctx.fillStyle = outfit.haoriPrimary.deep;
    ctx.beginPath();
    ctx.moveTo(-waistW - 5, 0);
    ctx.quadraticCurveTo(-hipW - 12, 18, -hipW - 16 - haoriBillowDeg * 0.25, 36);
    ctx.quadraticCurveTo(-2, 40, hipW + 11 - haoriBillowDeg * 0.15, 34);
    ctx.quadraticCurveTo(hipW + 6, 17, waistW + 4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2. Sculpted Inner Slayer / Shinobi Uniform Torso (athletic V-taper vs graceful kunoichi waist)
  ctx.fillStyle = outfit.uniformTone.base;
  ctx.beginPath();
  ctx.moveTo(-hipW, 4.5);
  ctx.bezierCurveTo(-waistW - 3.5, -10, -waistW - 1.5, -24, -shW, -46);
  ctx.quadraticCurveTo(0, -52.5, shW, -46);
  ctx.bezierCurveTo(waistW + 1.5, -24, waistW + 3.5, -10, hipW, 4.5);
  ctx.quadraticCurveTo(0, 10.5, -hipW, 4.5);
  ctx.closePath();
  ctx.fill();

  // 2-Tier Left Cel Shadow + Cast Shadows from Collar, Haori & Obi clipped inside torso!
  ctx.save();
  ctx.clip();
  ctx.fillStyle = outfit.uniformTone.shadow;
  ctx.fillRect(-shW - 4, -55, shW * 0.94, 70);
  ctx.fillStyle = outfit.uniformTone.shadow2;
  ctx.fillRect(-shW - 4, -55, shW * 0.42, 70);
  // Crisp horizontal cast shadow below obi sash onto hips
  ctx.fillStyle = outfit.uniformTone.deep;
  ctx.fillRect(-shW - 4, -5, shW * 2 + 8, 17);
  // Subtle cast shadow under standing collar onto upper chest
  ctx.fillStyle = 'rgba(12, 8, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(1, -43, 15, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!outfit.hasHaori && !outfit.hasArmorPlates) {
    ctx.strokeStyle = rimColor;
    ctx.globalAlpha = 0.54;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(shW - 1.5, -45);
    ctx.quadraticCurveTo(waistW + 2, -22, hipW - 2, 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.stroke();

  // Sharp anime cloth tension Y-folds in Iro-Tore ink on uniform chest & waist
  ctx.strokeStyle = outfit.uniformTone.ink;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-10, -34);
  ctx.quadraticCurveTo(-4, -27, 2, -25);
  ctx.moveTo(11, -33);
  ctx.quadraticCurveTo(7, -27, 4, -24);
  ctx.moveTo(-9, -17);
  ctx.lineTo(1, -14);
  ctx.stroke();

  // Subtle Slayer chest pocket & folded flap on Genin Slayer uniform
  if (outfit.archetype === 'genin_slayer') {
    ctx.strokeStyle = outfit.uniformTone.ink;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.roundRect(7.5, -35.5, 7.2, 6.2, 1.2);
    ctx.stroke();
    // Subtle elemental trim accent along uniform lapel
    ctx.strokeStyle = outfit.haoriAccent.base;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-6, -45);
    ctx.lineTo(3.5, -38.5);
    ctx.lineTo(10, -45);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Double-layered standing Kimetsu Slayer collar (dark gakuran + crisp white inner juban!)
  ctx.fillStyle = outfit.uniformTone.deep;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(-10.5, -54.5, 22, 10.5, 3);
  ctx.fill();
  ctx.stroke();
  // Crisp white inner kimono V-juban peeking at throat with fold line
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(-6, -46);
  ctx.lineTo(3.5, -39);
  ctx.lineTo(10, -46);
  ctx.lineTo(8, -50);
  ctx.lineTo(3.5, -43.5);
  ctx.lineTo(-4, -50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center uniform placket + shining brass Slayer buttons with specular dot
  ctx.strokeStyle = outfit.uniformTone.ink;
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(4, -39);
  ctx.lineTo(3, -8);
  ctx.stroke();
  for (const by of [-34, -26, -18]) {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(4, by, 1.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEFCE8';
    ctx.beginPath();
    ctx.arc(4.5, by - 0.5, 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Folded Obi Waist Sash + Obijime Cord + Swaying Sash Tails
  const obiTone = deriveCelTone(outfit.beltColor, '#F3EFE6');
  ctx.fillStyle = obiTone.base;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(-waistW - 3.5, -13.5, (waistW + 3.5) * 2, 10.8, 3.2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = obiTone.shadow;
  ctx.fillRect(-waistW - 4, -14, waistW + 2, 12);
  ctx.fillStyle = obiTone.shadow2;
  ctx.fillRect(-waistW - 4, -5.5, (waistW + 4) * 2, 3.5);
  ctx.restore();
  ctx.stroke();

  // Horizontal obijime silk cord across obi + sculpted buckle
  ctx.strokeStyle = outfit.haoriAccent.base;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(-waistW - 2, -8.3);
  ctx.lineTo(waistW + 2, -8.3);
  ctx.stroke();

  ctx.fillStyle = outfit.hasArmorPlates ? '#FACC15' : '#E2E8F0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.roundRect(0.5, -12.2, 7.6, 8.2, 1.8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(5.2, -10.8, 1.4, 5.2);

  // Swaying obi cord tail on front hip
  ctx.save();
  ctx.translate(4, -4);
  ctx.rotate(haoriBillowDeg * 0.45 * RAD);
  ctx.fillStyle = outfit.haoriAccent.base;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.quadraticCurveTo(-5, 10, -8, 17);
  ctx.lineTo(-2, 16);
  ctx.quadraticCurveTo(0, 9, 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. Elevated Iconic Armor Cuirasses (ANBU Stealth / Lamellar Samurai O-Yoroi / Cyber Tenno)
  if (outfit.hasArmorPlates) {
    const plateGrad = ctx.createLinearGradient(-shW, -44, shW, -14);
    plateGrad.addColorStop(0, outfit.haoriPrimary.deep);
    plateGrad.addColorStop(0.5, outfit.haoriPrimary.base);
    plateGrad.addColorStop(0.88, outfit.haoriPrimary.light);
    plateGrad.addColorStop(1, outfit.haoriPrimary.rim);
    ctx.fillStyle = plateGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.15;
    ctx.beginPath();
    ctx.moveTo(-shW + 1.5, -44.5);
    ctx.lineTo(shW - 1.5, -44.5);
    ctx.lineTo(waistW + 1.5, -13);
    ctx.lineTo(-waistW - 1.5, -13);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Diagonal metallic anime specular band across cuirass
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.moveTo(2, -46);
    ctx.lineTo(13, -46);
    ctx.lineTo(4, -12);
    ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.stroke();

    if (outfit.archetype === 'anbu_stealth') {
      // Tactical ANBU chest vest with diagonal leather harness, metal buckles & crimson clan clasp
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(-shW + 4, -42.5);
      ctx.lineTo(waistW, -15);
      ctx.moveTo(shW - 4, -42.5);
      ctx.lineTo(-waistW, -15);
      ctx.stroke();
      ctx.strokeStyle = outfit.haoriAccent.base;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Tactical chest kunai pouches with metallic snaps
      ctx.fillStyle = '#1F2937';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      for (const px of [-11.5, 5.2]) {
        ctx.beginPath();
        ctx.roundRect(px, -27.5, 7.6, 9.6, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(px + 2.4, -24.5, 2.8, 1.4);
        ctx.fillStyle = '#1F2937';
      }
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(1.5, -28.5, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FCA5A5';
      ctx.beginPath();
      ctx.arc(2.4, -29.4, 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.archetype === 'zirah_samurai') {
      // Authentic lamellar O-Yoroi plates with gold silk odoshi lacing + hanging kusazuri tassets!
      for (const ry of [-35, -27, -19.5]) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-waistW - 3, ry);
        ctx.lineTo(waistW + 3, ry);
        ctx.stroke();
        // Vertical golden silk odoshi knots
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.5;
        for (let lx = -waistW + 2; lx <= waistW - 2; lx += 5.2) {
          ctx.beginPath();
          ctx.moveTo(lx, ry - 4.6);
          ctx.lineTo(lx, ry - 1);
          ctx.stroke();
        }
      }
      // Golden Shogun chest mon medallion with inner ring
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(2, -39, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#991B1B';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(2, -39, 2.1, 0, Math.PI * 2);
      ctx.stroke();
      // Hanging lamellar kusazuri armored hip tassets (slight sway with motion!)
      for (const [tx, tw, rot] of [
        [-hipW - 1, 14.5, haoriBillowDeg * 0.25],
        [hipW - 13.5, 14.5, haoriBillowDeg * 0.15],
      ] as const) {
        ctx.save();
        ctx.translate(tx + tw * 0.5, -3);
        ctx.rotate(rot * RAD);
        ctx.fillStyle = outfit.haoriPrimary.base;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.85;
        ctx.beginPath();
        ctx.roundRect(-tw * 0.5, 0, tw, 15.5, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.55;
        ctx.beginPath();
        ctx.moveTo(-tw * 0.5 + 2, 5.5);
        ctx.lineTo(tw * 0.5 - 2, 5.5);
        ctx.moveTo(-tw * 0.5 + 2, 10.5);
        ctx.lineTo(tw * 0.5 - 2, 10.5);
        ctx.stroke();
        ctx.restore();
      }
    } else if (outfit.archetype === 'zirah_naga_api') {
      // Zirah Sisik Naga Api: Layered crimson-gold dragon scales, spiked shoulder pauldrons & flame crest
      for (let row = 0; row < 3; row++) {
        const sy = -38 + row * 8;
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 1.65;
        for (let sx = -waistW + 2; sx <= waistW - 2; sx += 7.5) {
          ctx.beginPath();
          ctx.arc(sx + (row % 2) * 3.5, sy, 3.8, 0.15, Math.PI - 0.15);
          ctx.stroke();
        }
      }
      // Golden dragon-flame V chest insignia
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(1.5, -42);
      ctx.lineTo(10, -34);
      ctx.lineTo(1.5, -24);
      ctx.lineTo(-7, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Spiked crimson-gold dragon shoulder pauldrons
      for (const side of [-1, 1] as const) {
        ctx.fillStyle = outfit.haoriPrimary.base;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.15;
        ctx.beginPath();
        ctx.moveTo(side * (shW - 6), -48);
        ctx.lineTo(side * (shW + 9), -54);
        ctx.lineTo(side * (shW + 6), -37);
        ctx.lineTo(side * (shW - 4), -35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(side * (shW - 3), -44);
        ctx.lineTo(side * (shW + 6), -49);
        ctx.stroke();
      }
    } else if (outfit.archetype === 'zirah_oni_besi') {
      // Zirah Iblis Oni Besi: Heavy obsidian demon plate, crimson odoshi cord X-lacing & horned pauldrons
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.4;
      for (const ry of [-36, -26, -17]) {
        ctx.beginPath();
        ctx.moveTo(-waistW - 1, ry);
        ctx.lineTo(waistW + 1, ry);
        ctx.stroke();
      }
      // Fierce gold-crimson Oni fang buckle at solar plexus
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(1.5, -31, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.moveTo(-2, -33);
      ctx.lineTo(0, -29);
      ctx.lineTo(1.5, -32);
      ctx.lineTo(3, -29);
      ctx.lineTo(5, -33);
      ctx.closePath();
      ctx.fill();
      // Horned obsidian Oni pauldrons
      for (const side of [-1, 1] as const) {
        ctx.fillStyle = '#111827';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.25;
        ctx.beginPath();
        ctx.roundRect(side === -1 ? -shW - 7 : shW - 5, -48, 12, 14, 3);
        ctx.fill();
        ctx.stroke();
        // Curved ivory Oni horn rising from pauldron
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.moveTo(side * (shW + 1), -47);
        ctx.quadraticCurveTo(side * (shW + 9), -55, side * (shW + 5), -60);
        ctx.quadraticCurveTo(side * (shW + 2), -52, side * (shW - 2), -47);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (outfit.archetype === 'baju_bayangan_anbu') {
      // Zirah Elit Bayangan: Sleek stealth chestplate, diagonal kunai bandolier & emerald scarf
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(-shW + 3, -44);
      ctx.lineTo(waistW + 1, -14);
      ctx.stroke();
      ctx.strokeStyle = outfit.haoriAccent.base;
      ctx.lineWidth = 1.75;
      ctx.stroke();
      // 3 tucked silver kunai rings along diagonal bandolier
      for (let k = 0; k < 3; k++) {
        const bx = -10 + k * 7.5;
        const by = -37 + k * 8;
        ctx.fillStyle = '#E2E8F0';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Armored emerald-trimmed neck scarf wrap
      ctx.fillStyle = outfit.haoriAccent.deep;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.roundRect(-14, -49, 29, 8.5, 4);
      ctx.fill();
      ctx.stroke();
    } else if (outfit.archetype === 'jubah_raijin') {
      // Jubah Kilat Raijin: Golden Raijin triple-tomoe chest emblem & storm-blue lightning seams
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.arc(2, -31, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      for (let t = 0; t < 3; t++) {
        const ta = (t / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(2 + Math.cos(ta) * 3.1, -31 + Math.sin(ta) * 3.1, 1.55, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crackling storm-gold shoulder clasps
      for (const side of [-1, 1] as const) {
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(side * (shW - 2), -44, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // zirah_tenno: Futuristic cyber-shinobi armor with chamfered carbon plates & chakra core
      ctx.save();
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 7;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-shW + 5, -40);
      ctx.lineTo(1.5, -29);
      ctx.lineTo(shW - 5, -40);
      ctx.moveTo(1.5, -29);
      ctx.lineTo(1.5, -15);
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(1.5, -29, 3.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.arc(1.5, -29, 4.1, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Top-right metallic armor rim highlight
    ctx.strokeStyle = rimColor;
    ctx.globalAlpha = 0.64;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(shW - 2.5, -43.5);
    ctx.lineTo(waistW + 1, -15);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 5. Open-Front Iconic Kimetsu Haori / Kage Mantle Panels (wagara motifs, cast shadows & rim!)
  if (outfit.hasHaori) {
    const swing = haoriBillowDeg * 0.36;

    // Subtle cast shadow from open haori lapels onto inner chest/obi
    ctx.save();
    ctx.fillStyle = 'rgba(14, 10, 24, 0.24)';
    ctx.beginPath();
    ctx.moveTo(-5, -46);
    ctx.lineTo(-1.2, -46);
    ctx.lineTo(-2 - swing * 0.16, 18);
    ctx.lineTo(-6 - swing * 0.16, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Dramatic upturned ceremonial collar on Kage mantle & Jubah Awan Merah (Akatsuki)
    if (outfit.archetype === 'kimono_kage' || outfit.archetype === 'jubah_akatsuki' || outfit.archetype === 'jubah_raijin') {
      ctx.fillStyle = outfit.haoriPrimary.base;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.25;
      ctx.beginPath();
      ctx.moveTo(-14, -46);
      ctx.lineTo(-20, -61);
      ctx.quadraticCurveTo(0, -66, 20, -59.5);
      ctx.lineTo(14, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle =
        outfit.archetype === 'jubah_raijin'
          ? '#FACC15'
          : outfit.archetype === 'jubah_akatsuki'
          ? '#DC2626'
          : '#C82318';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-16.5, -56);
      ctx.quadraticCurveTo(0, -61, 16.5, -55);
      ctx.stroke();
    }

    const drawHaoriPanel = (side: 'left' | 'right') => {
      ctx.save();
      ctx.beginPath();
      if (side === 'left') {
        ctx.moveTo(-5, -48.5);
        ctx.lineTo(-shW - 2.5, -44);
        ctx.bezierCurveTo(-waistW - 9, -20, -waistW - 11, 2, -hipW - 13.5 - swing * 0.42, 26);
        ctx.quadraticCurveTo(-14 - swing * 0.3, 27.5, -5 - swing * 0.2, 23);
        ctx.quadraticCurveTo(-3, -12, -5, -48.5);
      } else {
        ctx.moveTo(10, -47.5);
        ctx.lineTo(shW + 1.5, -44);
        ctx.bezierCurveTo(waistW + 6.5, -20, waistW + 8, 2, hipW + 8.5 - swing * 0.2, 23.5);
        ctx.quadraticCurveTo(15 - swing * 0.14, 24.5, 9 - swing * 0.1, 21);
        ctx.quadraticCurveTo(10, -12, 10, -47.5);
      }
      ctx.closePath();

      ctx.fillStyle = side === 'left' ? outfit.haoriPrimary.base : outfit.haoriPrimary.light;
      ctx.fill();

      // Authentic Kimetsu high-craft Japanese wagara textile patterns clipped cleanly inside panels!
      ctx.save();
      ctx.clip();
      if (outfit.hasCheckPattern) {
        // Subtle tilted Ichimatsu checkerboard weave (follows drape angle instead of flat screen grid!)
        ctx.save();
        ctx.rotate(side === 'left' ? 0.09 : -0.06);
        ctx.fillStyle = outfit.haoriAccent.base;
        const sq = 7.4;
        for (let py = -56; py < 36; py += sq) {
          for (let px = -46; px < 46; px += sq) {
            if (((Math.floor(px / sq) + Math.floor(py / sq)) & 1) === 0) {
              ctx.fillRect(px, py, sq, sq);
            }
          }
        }
        ctx.restore();
      } else if (outfit.hasFlameHem) {
        // Authentic curved S-wave ukiyo-e flame tongues with gold outline!
        drawUkiyoeFlamePattern(ctx, outfit.haoriAccent.base, -42, 42, 27.5, 22);
      } else if (outfit.hasButterflyHem) {
        // Shinobu-inspired iridescent butterfly wing hem with scalloped border, dark veins & pearl dots
        const grad = ctx.createLinearGradient(0, -10, 0, 27);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.45, outfit.haoriAccent.light);
        grad.addColorStop(0.8, outfit.haoriAccent.base);
        grad.addColorStop(1, '#312E81');
        ctx.fillStyle = grad;
        ctx.fillRect(-42, -12, 84, 42);
        // Dark scalloped wing margin + organic curved wing veins + glowing dots
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        for (const vx of [-28, -19, -11, 13, 21]) {
          ctx.beginPath();
          ctx.moveTo(vx * 0.7, 1);
          ctx.quadraticCurveTo(vx * 0.95, 13, vx * 1.12, 26);
          ctx.stroke();
        }
        ctx.fillStyle = '#F8FAFC';
        for (const [dx, dy] of [
          [-26, 20],
          [-17, 21.5],
          [-10, 19],
          [14, 19.5],
          [21, 18.5],
        ] as const) {
          ctx.beginPath();
          ctx.arc(dx, dy, 1.85, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (outfit.hasCloudMotif) {
        // Iconic Ninja Saga Crimson Cloud motifs clipped cleanly on Akatsuki cloak panels!
        const cloudPos =
          side === 'left'
            ? [[-18, -22, 0.92], [-22, 6, 1.0]]
            : [[17, -14, 0.85], [16, 10, 0.88]];
        for (const [cx, cy, sc] of cloudPos) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(sc, sc);
          ctx.fillStyle = outfit.haoriAccent.base;
          ctx.strokeStyle = '#F8FAFC';
          ctx.lineWidth = 1.35;
          ctx.beginPath();
          ctx.arc(-4.5, 1, 3.6, 0, Math.PI * 2);
          ctx.arc(0, -1.6, 4.5, 0, Math.PI * 2);
          ctx.arc(4.8, 0.8, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      } else if (outfit.archetype === 'jubah_raijin') {
        // Crackling lightning zigzag trim along bottom of Raijin storm haori
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-36, 16);
        ctx.lineTo(-26, 9);
        ctx.lineTo(-18, 17);
        ctx.lineTo(-8, 10);
        ctx.moveTo(8, 10);
        ctx.lineTo(16, 17);
        ctx.lineTo(25, 10);
        ctx.stroke();
      }

      // 2-tier directional cel drape shading on left panel + luminous rim light on right panel
      if (side === 'left') {
        ctx.fillStyle = 'rgba(16, 10, 26, 0.22)';
        ctx.fillRect(-42, -52, 18, 86);
        ctx.fillStyle = 'rgba(16, 10, 26, 0.14)';
        ctx.fillRect(-42, -52, 9, 86);
      } else {
        ctx.strokeStyle = rimColor;
        ctx.globalAlpha = 0.66;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(shW, -43);
        ctx.quadraticCurveTo(waistW + 5.5, -13, hipW + 6.5 - swing * 0.2, 22);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      // Master crisp sumi-ink outer haori silhouette
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.stroke();

      // Vertical fabric drape fold crease in Iro-Tore cloth ink
      ctx.strokeStyle = outfit.haoriPrimary.ink;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      if (side === 'left') {
        ctx.moveTo(-14, -22);
        ctx.quadraticCurveTo(-18 - swing * 0.15, 2, -21 - swing * 0.3, 21);
        ctx.moveTo(-22, -4);
        ctx.quadraticCurveTo(-25 - swing * 0.2, 10, -28 - swing * 0.35, 22);
      } else {
        ctx.moveTo(15, -20);
        ctx.quadraticCurveTo(16 - swing * 0.1, 2, 17 - swing * 0.15, 19);
      }
      ctx.stroke();

      // Crisp inner lapel trim
      ctx.strokeStyle = outfit.haoriAccent.base;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      if (side === 'left') {
        ctx.moveTo(-5, -46);
        ctx.lineTo(-6 - swing * 0.16, 21);
      } else {
        ctx.moveTo(10, -46);
        ctx.lineTo(9 - swing * 0.1, 19);
      }
      ctx.stroke();
      ctx.restore();
    };

    drawHaoriPanel('right');
    drawHaoriPanel('left');

    // Ceremonial gold haori-himo chest cord on Kage mantle & sacred shimenawa bell on Kimono Kitsune
    if (outfit.archetype === 'kimono_kage') {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-5, -31);
      ctx.quadraticCurveTo(2.5, -27, 10, -31);
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(2.5, -28.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.archetype === 'kimono_kitsune') {
      // Sacred braided golden shimenawa obi cord + shrine bell
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-waistW - 2, -10);
      ctx.quadraticCurveTo(2, -5.5, waistW + 2, -10);
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(2.5, -7.2, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-0.5, -7.2);
      ctx.lineTo(5.5, -7.2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Draws an articulated 2-segment Arm whose sleeve/pauldron belongs directly to
 * the equipped Full Body Outfit (ZERO double arms, ZERO black elbow O-ring!),
 * plus sculpted Sandwich-Grip Hand!
 */
function drawArticulatedArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  shoulderDeg: number,
  elbowDeg: number,
  wristDeg: number,
  outfit: ResolvedBodyOutfit,
  skin: CelTone,
  isRear: boolean,
  rimColor: string,
  weaponCfg?: {
    style: WeaponVisualStyle;
    primary?: string;
    accent?: string;
    aura?: string;
    element: ElementType;
    smear: number;
  }
): void {
  const upperLen = 34;
  const foreLen = 32;
  const sleeveTone = outfit.hasHaori ? outfit.haoriPrimary : outfit.uniformTone;
  const sleeveFill = isRear ? sleeveTone.shadow : sleeveTone.base;
  const sleeveShade = isRear ? sleeveTone.deep : sleeveTone.shadow2;

  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(shoulderDeg * RAD);

  // Upper Arm wrapped directly in costume sleeve (sleek 19-year-old athletic proportions)
  drawCapsuleSegment(ctx, upperLen, 7.1, 5.8, sleeveFill, sleeveShade, 1.95, isRear ? undefined : rimColor, {
    strokeTopCap: true,
    strokeBottomCap: false,
  });

  // Layered Sode Lamellar / Tactical Shoulder Pauldron (locks cleanly onto shoulder ball socket!)
  if (outfit.hasArmorPlates) {
    ctx.save();
    const pGrad = ctx.createLinearGradient(-11, -7, 11, 10);
    pGrad.addColorStop(0, outfit.haoriPrimary.deep);
    pGrad.addColorStop(0.55, outfit.haoriPrimary.base);
    pGrad.addColorStop(1, outfit.haoriPrimary.light);
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    for (const [py, pw, ph] of [
      [-7, 21.5, 8.5],
      [-0.5, 22.5, 7.5],
      [5.5, 20.5, 6.5],
    ] as const) {
      ctx.beginPath();
      ctx.roundRect(-pw / 2, py, pw, ph, 3.2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = outfit.haoriAccent.base;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9.5, 1.5);
    ctx.lineTo(9.5, 1.5);
    ctx.moveTo(-8.5, 7.5);
    ctx.lineTo(8.5, 7.5);
    ctx.stroke();
    ctx.restore();
  }

  // Elbow Joint & Forearm
  ctx.translate(0, upperLen);
  ctx.rotate(elbowDeg * RAD);

  if (outfit.hasWideSleeves) {
    // Authentic wide draped Kimetsu haori sleeve with matching wagara motif, inner lining & soft creases!
    ctx.save();
    ctx.fillStyle = sleeveFill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-7.2, -2);
    ctx.lineTo(7.2, -2);
    ctx.quadraticCurveTo(10.8, foreLen * 0.55, 11.2, foreLen - 2.5);
    ctx.lineTo(-13.6, foreLen - 0.5);
    ctx.quadraticCurveTo(-11.4, foreLen * 0.5, -7.2, -2);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (outfit.hasCheckPattern) {
      ctx.save();
      ctx.rotate(0.08);
      ctx.fillStyle = outfit.haoriAccent.base;
      for (let sy = -6; sy < foreLen + 4; sy += 6.4) {
        for (let sx = -18; sx < 18; sx += 6.4) {
          if (((Math.floor(sx / 6.4) + Math.floor(sy / 6.4)) & 1) === 0) {
            ctx.fillRect(sx, sy, 6.4, 6.4);
          }
        }
      }
      ctx.restore();
    } else if (outfit.hasFlameHem) {
      drawUkiyoeFlamePattern(ctx, outfit.haoriAccent.base, -18, 18, foreLen + 1, 13.5);
    } else if (outfit.hasButterflyHem) {
      const sGrad = ctx.createLinearGradient(0, 5, 0, foreLen);
      sGrad.addColorStop(0, 'rgba(255,255,255,0)');
      sGrad.addColorStop(0.55, outfit.haoriAccent.light);
      sGrad.addColorStop(0.88, outfit.haoriAccent.base);
      sGrad.addColorStop(1, '#312E81');
      ctx.fillStyle = sGrad;
      ctx.fillRect(-16, 4, 32, foreLen);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.95;
      for (const vx of [-7, 0, 6]) {
        ctx.beginPath();
        ctx.moveTo(vx * 0.7, 9);
        ctx.lineTo(vx, foreLen - 1);
        ctx.stroke();
      }
    }
    // Left cel shadow on draped sleeve + crisp rim edge on right
    ctx.fillStyle = 'rgba(16, 10, 26, 0.23)';
    ctx.fillRect(-16, -4, 11.5, foreLen + 6);
    if (!isRear) {
      ctx.strokeStyle = rimColor;
      ctx.globalAlpha = 0.58;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(6.8, 0);
      ctx.quadraticCurveTo(10.0, foreLen * 0.55, 10.2, foreLen - 3);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Stroke outer sleeve edges without slicing across elbow!
    ctx.beginPath();
    ctx.moveTo(7.2, -2);
    ctx.quadraticCurveTo(10.8, foreLen * 0.55, 11.2, foreLen - 2.5);
    ctx.lineTo(-13.6, foreLen - 0.5);
    ctx.quadraticCurveTo(-11.4, foreLen * 0.5, -7.2, -2);
    ctx.stroke();

    // Dark inner sleeve cuff cavity + Iro-Tore diagonal fabric drape creases
    ctx.fillStyle = '#120C1A';
    ctx.beginPath();
    ctx.ellipse(-1, foreLen - 1.5, 8.8, 2.7, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = sleeveTone.ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-3.5, 3);
    ctx.quadraticCurveTo(-5.5, foreLen * 0.5, -7.2, foreLen - 6);
    ctx.moveTo(2.2, 6);
    ctx.quadraticCurveTo(3.2, foreLen * 0.6, 2.5, foreLen - 6);
    ctx.stroke();
    ctx.restore();
  } else {
    // Fitted 19-year-old athletic shinobi forearm with elbow crease & armored/wrapped bracer
    drawCapsuleSegment(ctx, foreLen, 5.8, 4.5, sleeveFill, sleeveShade, 1.95, isRear ? undefined : rimColor);
    ctx.fillStyle = outfit.hasArmorPlates ? outfit.haoriPrimary.base : outfit.haoriAccent.base;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-5.2, foreLen - 15.5, 10.4, 12.0, 2.8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = outfit.hasArmorPlates ? outfit.haoriAccent.base : sleeveTone.ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4.5, foreLen - 11.2);
    ctx.lineTo(4.5, foreLen - 11.2);
    ctx.moveTo(-4.5, foreLen - 7.0);
    ctx.lineTo(4.5, foreLen - 7.0);
    ctx.stroke();
  }

  // Wrist Socket & Sculpted Sandwich-Grip Hand!
  ctx.translate(0, foreLen);
  ctx.rotate(wristDeg * RAD);

  // Layer A (Back of Sandwich): Palm base in character's skin tone
  ctx.fillStyle = skin.shadow;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(0, 3, 6.2, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Layer B (Middle of Sandwich): Equipped Hand Weapon locked right into grip!
  if (weaponCfg) {
    drawEquippedWeapon(
      ctx,
      weaponCfg.style,
      weaponCfg.primary,
      weaponCfg.accent,
      weaponCfg.aura,
      weaponCfg.element,
      weaponCfg.smear
    );
  }

  // Layer C (Front of Sandwich): Sculpted wrapped fingers with warm Iro-Tore knuckle divisions + thumb!
  ctx.fillStyle = skin.base;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.roundRect(-4.6, 0.4, 9.6, 6.4, 2.8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = skin.ink;
  ctx.lineWidth = 0.95;
  for (const fx of [-1.4, 1.6]) {
    ctx.beginPath();
    ctx.moveTo(fx, 1.2);
    ctx.lineTo(fx, 6.0);
    ctx.stroke();
  }
  ctx.fillStyle = skin.light;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.ellipse(3.6, 1.5, 3.3, 2.2, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// SLOT 3: ICONIC NICHIRIN WEAPONS (HAMON TEMPER LINE, TSUBA & SANDWICH GRIP)
// ============================================================================

function drawWeaponGeometry(
  ctx: CanvasRenderingContext2D,
  style: WeaponVisualStyle,
  primaryHex: string | undefined,
  accentHex: string | undefined,
  auraHex: string | undefined,
  element: ElementType,
  weaponId?: string
): void {
  const elPal = ELEMENT_PALETTE[element];
  const edgeGlow = auraHex || elPal.glow;
  const wrapColor = primaryHex || '#1E293B';
  const metalAccent = accentHex || '#F59E0B';

  ctx.save();
  // Weapon points forward-up along +X / -Y from hand grip (0, 3)
  ctx.translate(2, 3);
  ctx.rotate(-0.18);

  // Prefer newly generated CAS rigid weapon sprite sandwiched cleanly inside 5-finger grip!
  const casWeapon = getCasWeaponSpriteSync(style, weaponId);
  if (casWeapon) {
    const { sprite, spec } = casWeapon;
    ctx.rotate((90 + spec.handRotateDeg) * RAD);
    const scaleH = spec.rigLengthPx / Math.max(1, sprite.height);
    const scaleW = scaleH * (spec.widthScale ?? 1);
    const dw = sprite.width * scaleW;
    const dh = sprite.height * scaleH;
    ctx.drawImage(sprite.canvas, -spec.gripX * dw, -spec.gripY * dh, dw, dh);
    ctx.restore();
    return;
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.05;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (style === 'pedang_besar') {
    // Pedang Pemenggal Oni: Iconic massive notched executioner greatsword with circular cutout
    ctx.save();
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 8;
    // Bandage-wrapped long hilt + iron pommel ring
    ctx.fillStyle = wrapColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.25;
    ctx.fillRect(-26, -3.5, 32, 7);
    ctx.strokeRect(-26, -3.5, 32, 7);
    ctx.fillStyle = metalAccent;
    ctx.beginPath();
    ctx.roundRect(4, -9.5, 5.5, 19, 2);
    ctx.fill();
    ctx.stroke();
    // Massive wide cleaver blade with iconic semicircular notch + circular hole
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(9.5, -8.5);
    ctx.lineTo(74, -10.5);
    ctx.lineTo(88, 1.5);
    ctx.lineTo(70, 12.5);
    ctx.lineTo(44, 12.5);
    ctx.arc(38, 12.5, 6.2, 0, Math.PI, true);
    ctx.lineTo(9.5, 10.5);
    ctx.closePath();
    ctx.fill();
    // Dark cel steel spine + crimson bevel
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#475569';
    ctx.fillRect(9, -12, 82, 10.5);
    ctx.fillStyle = metalAccent;
    ctx.fillRect(9, -12, 82, 3.2);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fillRect(14, 7.5, 64, 3.5);
    ctx.restore();
    ctx.shadowBlur = 0;
    ctx.stroke();
    // Iconic executioner circular cutout near tip
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(62, -1, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (style === 'tongkat_bo') {
    // Tongkat Bo Naga Suci: Gold-banded ironwood shinobi staff with swirling chakra rings
    ctx.save();
    ctx.fillStyle = wrapColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.25;
    ctx.beginPath();
    ctx.roundRect(-42, -3.4, 120, 6.8, 3);
    ctx.fill();
    ctx.stroke();
    // Ornate golden dragon cap bands along shaft
    ctx.fillStyle = metalAccent;
    for (const bx of [-42, -24, 12, 50, 68]) {
      ctx.beginPath();
      ctx.roundRect(bx, -4.3, 8, 8.6, 1.8);
      ctx.fill();
      ctx.stroke();
    }
    // Luminous chakra energy rings at both ends
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = edgeGlow;
    ctx.lineWidth = 2.5;
    for (const ex of [-40, 74]) {
      ctx.beginPath();
      ctx.ellipse(ex, 0, 5.5, 10.5, 0.25, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (style === 'shuriken_fuma') {
    // Fuma Shuriken Badai: Oversized 4-blade curved folding demon windmill shuriken
    ctx.save();
    ctx.translate(22, 0);
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 9;
    for (let b = 0; b < 4; b++) {
      ctx.save();
      ctx.rotate((b * Math.PI) / 2 + 0.35);
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.25;
      ctx.beginPath();
      ctx.moveTo(6, -5);
      ctx.quadraticCurveTo(18, -14, 34, -4);
      ctx.lineTo(26, 7);
      ctx.quadraticCurveTo(15, 3, 6, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = wrapColor;
      ctx.beginPath();
      ctx.moveTo(6, 0.5);
      ctx.lineTo(32, -3.5);
      ctx.lineTo(25, 6);
      ctx.lineTo(6, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = metalAccent;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(0, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (style === 'cakar_besi') {
    // Cakar Baja Tekko-Kagi: Armored gauntlet mount with 3 curved steel claws + chakra sparks
    ctx.save();
    ctx.fillStyle = wrapColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-8, -7, 16, 14, 3.2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 8;
    for (const cy of [-5.2, 0, 5.2]) {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(6, cy - 2);
      ctx.quadraticCurveTo(22, cy - 4.2, 37, cy + 1.5);
      ctx.quadraticCurveTo(21, cy + 1.8, 6, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = metalAccent;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(16, -6);
    ctx.lineTo(24, 0);
    ctx.lineTo(18, 6);
    ctx.stroke();
    ctx.restore();
  } else if (style === 'kusarigama') {
    // Kusarigama Rantai Roh: Hooked dark-steel kama sickle linked by chain rings to spiked iron weight
    ctx.save();
    ctx.fillStyle = wrapColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-14, -2.8, 36, 5.6, 2);
    ctx.fill();
    ctx.stroke();
    // Curved wicked kama blade
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#F1F5F9';
    ctx.beginPath();
    ctx.moveTo(18, -3);
    ctx.quadraticCurveTo(28, -22, 4, -27);
    ctx.quadraticCurveTo(16, -15, 11, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Linked metallic chain curving backward to spiked iron fundo weight
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2.3;
    ctx.setLineDash([4.5, 2.5]);
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(-28, 12, -36, 22);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = metalAccent;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-38, 24, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (style === 'naginata') {
    // Naginata Shogun Gelap: Long war polearm with wide sweeping curved blade & crimson tassel
    ctx.save();
    ctx.fillStyle = wrapColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-40, -2.6, 76, 5.2, 2);
    ctx.fill();
    ctx.stroke();
    // Gold habaki collar + fluttering crimson silk tassel
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.roundRect(34, -4.4, 7.5, 8.8, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = metalAccent;
    ctx.beginPath();
    ctx.moveTo(36, 4.5);
    ctx.quadraticCurveTo(30, 15, 25, 22);
    ctx.lineTo(35, 19);
    ctx.quadraticCurveTo(38, 12, 39, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Wide curved sweeping naginata blade
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(41, -3.5);
    ctx.quadraticCurveTo(64, -7.5, 86, -12.5);
    ctx.quadraticCurveTo(79, 4.5, 41, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = metalAccent;
    ctx.beginPath();
    ctx.moveTo(42, -3.2);
    ctx.quadraticCurveTo(64, -6.5, 83, -10.8);
    ctx.lineTo(78, -5.5);
    ctx.quadraticCurveTo(60, -2.5, 42, -0.5);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();
  } else if (style === 'katana_ganda') {
    // Katana Kembar Yin-Yang: Twin elemental blades — ember-crimson + frost-sapphire
    const drawMiniKatana = (rotRad: number, spineCol: string, glowCol: string) => {
      ctx.save();
      ctx.rotate(rotRad);
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.05;
      ctx.fillRect(-18, -2.5, 22, 5);
      ctx.strokeRect(-18, -2.5, 22, 5);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.roundRect(3.5, -7, 4.2, 14, 1.6);
      ctx.fill();
      ctx.stroke();
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(8, -3.2);
      ctx.quadraticCurveTo(38, -6.5, 64, -4.5);
      ctx.lineTo(58, 3.2);
      ctx.quadraticCurveTo(36, 2.2, 8, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = spineCol;
      ctx.beginPath();
      ctx.moveTo(8, -3.2);
      ctx.quadraticCurveTo(38, -6.2, 62, -4.4);
      ctx.lineTo(59, -0.8);
      ctx.lineTo(8, -0.6);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.restore();
    };
    drawMiniKatana(-0.08, wrapColor, edgeGlow);
    drawMiniKatana(0.18, metalAccent, metalAccent);
  } else if (style === 'palu_petir') {
    // Palu Guntur Raijin: Heavy storm warhammer with embossed gold tomoe & lightning arcs
    ctx.save();
    ctx.fillStyle = wrapColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.25;
    ctx.beginPath();
    ctx.roundRect(-24, -3.2, 68, 6.4, 2.5);
    ctx.fill();
    ctx.stroke();
    // Heavy octagonal iron-and-gold hammer head
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(38, -19, 26, 38, 4.5);
    ctx.fill();
    ctx.stroke();
    // Gold-plated impact faces & center Raijin seal
    ctx.fillStyle = metalAccent;
    ctx.fillRect(38, -19, 26, 5.5);
    ctx.strokeRect(38, -19, 26, 5.5);
    ctx.fillRect(38, 13.5, 26, 5.5);
    ctx.strokeRect(38, 13.5, 26, 5.5);
    ctx.beginPath();
    ctx.arc(51, 0, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Crackling lightning bolts around hammer head
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(34, -14);
    ctx.lineTo(44, -25);
    ctx.lineTo(56, -21);
    ctx.lineTo(67, -27);
    ctx.moveTo(35, 16);
    ctx.lineTo(49, 25);
    ctx.lineTo(66, 20);
    ctx.stroke();
    ctx.restore();
  } else if (style === 'kunai' || style === 'belati_ganda') {
    const isTwin = style === 'belati_ganda';
    const bladeLen = isTwin ? 47 : 36;
    // Fluttering pommel cloth tag + iron ring
    ctx.fillStyle = edgeGlow;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(-29, 4, -34, 10);
    ctx.lineTo(-27, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-16.5, 0, 4.3, 0, Math.PI * 2);
    ctx.stroke();
    // Bandage-wrapped handle
    ctx.fillStyle = wrapColor;
    ctx.fillRect(-12, -2.7, 16, 5.4);
    ctx.strokeRect(-12, -2.7, 16, 5.4);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.05;
    for (let kx = -10; kx <= 1; kx += 3.8) {
      ctx.beginPath();
      ctx.moveTo(kx, -2.5);
      ctx.lineTo(kx + 1.8, 2.5);
      ctx.stroke();
    }
    // 3D Faceted shinobi kunai blade (bright upper bevel + dark steel lower bevel)
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(4, -3.2);
    ctx.lineTo(13.5, -7.8);
    ctx.lineTo(bladeLen, 0);
    ctx.lineTo(13.5, 7.8);
    ctx.lineTo(4, 3.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(bladeLen, 0);
    ctx.lineTo(13.5, 7.8);
    ctx.lineTo(4, 3.2);
    ctx.closePath();
    ctx.fill();
    // Specular steel glint
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(14, -5.2);
    ctx.lineTo(bladeLen - 6, -0.6);
    ctx.lineTo(15, -1.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.05;
    ctx.beginPath();
    ctx.moveTo(4, -3.2);
    ctx.lineTo(13.5, -7.8);
    ctx.lineTo(bladeLen, 0);
    ctx.lineTo(13.5, 7.8);
    ctx.lineTo(4, 3.2);
    ctx.closePath();
    ctx.stroke();
  } else if (style === 'tombak_naga') {
    // Lacquered dragon naginata polearm with gold bands
    ctx.fillStyle = '#4A2511';
    ctx.fillRect(-48, -2.9, 94, 5.8);
    ctx.strokeRect(-48, -2.9, 94, 5.8);
    ctx.fillStyle = metalAccent;
    ctx.fillRect(-48, -3.4, 7, 6.8);
    ctx.strokeRect(-48, -3.4, 7, 6.8);
    ctx.fillRect(14, -3.2, 6, 6.4);
    ctx.strokeRect(14, -3.2, 6, 6.4);
    // Dragon collar + flowing multi-strand crimson tassel
    ctx.fillRect(42, -6, 7.5, 12);
    ctx.strokeRect(42, -6, 7.5, 12);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(44, 5.5);
    ctx.quadraticCurveTo(37, 18, 30, 24);
    ctx.lineTo(39, 19);
    ctx.lineTo(37, 25);
    ctx.lineTo(45, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Curved polearm glaive blade with wavy hamon temper line
    const gGrad = ctx.createLinearGradient(49, -10, 95, 6);
    gGrad.addColorStop(0, '#CBD5E1');
    gGrad.addColorStop(0.5, '#F8FAFC');
    gGrad.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = gGrad;
    ctx.beginPath();
    ctx.moveTo(49.5, -4.5);
    ctx.quadraticCurveTo(74, -11.5, 96, -3.5);
    ctx.quadraticCurveTo(80, 9, 49.5, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = edgeGlow;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(52, 0.5);
    ctx.quadraticCurveTo(72, 3.5, 90, -2.5);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.05;
    ctx.beginPath();
    ctx.moveTo(49.5, -4.5);
    ctx.quadraticCurveTo(74, -11.5, 96, -3.5);
    ctx.quadraticCurveTo(80, 9, 49.5, 4.5);
    ctx.closePath();
    ctx.stroke();
  } else if (style === 'kipas_raksasa') {
    // Giant iron war tessen fan with metallic folding ribs & tomoe crests
    ctx.fillStyle = '#334155';
    ctx.fillRect(-16, -3.2, 24, 6.4);
    ctx.strokeRect(-16, -3.2, 24, 6.4);
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(48, -31);
    ctx.quadraticCurveTo(67, 0, 48, 31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Folding metal ribs
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.5;
    for (const fy of [-20, -10, 0, 10, 20]) {
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(50, fy);
      ctx.stroke();
    }
    // Crimson war fan crests
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    for (const cy of [-13, 0, 13]) {
      ctx.beginPath();
      ctx.arc(40, cy, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (style === 'sabit_gelap') {
    // Shadow war-scythe with dual-bevel crescent blade & glowing rune edge
    ctx.fillStyle = '#1E1B28';
    ctx.fillRect(-40, -2.9, 86, 5.8);
    ctx.strokeRect(-40, -2.9, 86, 5.8);
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(44, -5);
    ctx.quadraticCurveTo(65, -2.5, 60, 31);
    ctx.quadraticCurveTo(46, 13, 35, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.moveTo(44, -5);
    ctx.quadraticCurveTo(60, -2, 58, 26);
    ctx.quadraticCurveTo(52, 8, 40, 0);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.shadowColor = edgeGlow;
    ctx.shadowBlur = 7;
    ctx.strokeStyle = edgeGlow;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(59, 30);
    ctx.quadraticCurveTo(46, 13, 36, 3.5);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.05;
    ctx.beginPath();
    ctx.moveTo(44, -5);
    ctx.quadraticCurveTo(65, -2.5, 60, 31);
    ctx.quadraticCurveTo(46, 13, 35, 3);
    ctx.closePath();
    ctx.stroke();
  } else {
    // ICONIC NICHIRIN KATANA / PEDANG API / PEDANG PETIR
    const isFlame = style === 'pedang_api';
    const isThunder = style === 'pedang_petir';
    const len = isFlame ? 82 : 76;
    const width = isFlame ? 5.3 : 4.0;

    // Gold kashira pommel cap
    ctx.fillStyle = metalAccent;
    ctx.beginPath();
    ctx.roundRect(-23.5, -3.1, 4, 6.2, 1.5);
    ctx.fill();
    ctx.stroke();

    // Tsuka hilt with ivory samegawa diamonds & laced tsuka-ito wrap
    ctx.fillStyle = wrapColor;
    ctx.fillRect(-20, -2.9, 24.5, 5.8);
    ctx.strokeRect(-20, -2.9, 24.5, 5.8);
    ctx.fillStyle = '#F8FAFC';
    for (let hx = -17.5; hx <= 0.5; hx += 4.8) {
      ctx.beginPath();
      ctx.moveTo(hx + 1.8, -1.8);
      ctx.lineTo(hx + 3.4, 0);
      ctx.lineTo(hx + 1.8, 1.8);
      ctx.lineTo(hx + 0.2, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Ornate Kimetsu-style Sculpted Tsuba Handguard (flame-burst / thunder-hex / lotus-guard)
    ctx.fillStyle = metalAccent;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    if (isFlame) {
      ctx.moveTo(3.5, -9.2);
      ctx.lineTo(8.5, -6.0);
      ctx.lineTo(9.5, 0);
      ctx.lineTo(8.5, 6.0);
      ctx.lineTo(3.5, 9.2);
      ctx.lineTo(2.2, 0);
      ctx.closePath();
    } else {
      ctx.roundRect(3.8, -8.2, 4.8, 16.4, 2.2);
    }
    ctx.fill();
    ctx.stroke();
    // Gold habaki blade collar
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(8.5, -3.3, 4.2, 6.6);
    ctx.strokeRect(8.5, -3.3, 4.2, 6.6);

    // Gracefully curved Nichirin Steel Blade with metallic sheen & wavy hamon!
    const bladeMain = isFlame ? '#FFF1F2' : isThunder ? '#FEFCE8' : '#F8FAFC';
    const bladeSpine = isFlame ? '#B91C1C' : isThunder ? '#CA8A04' : '#1E293B';
    ctx.beginPath();
    ctx.moveTo(12.5, -width);
    ctx.quadraticCurveTo(len * 0.56, -width - 3.8, len, -width - 1.6);
    ctx.lineTo(len - 6.5, width - 1.6);
    ctx.quadraticCurveTo(len * 0.56, width - 1.5, 12.5, width);
    ctx.closePath();
    ctx.fillStyle = bladeMain;
    ctx.fill();

    // Clip inside blade for Nichirin spine, wavy hamon temper line & diagonal anime steel glint!
    ctx.save();
    ctx.clip();
    // Colored Nichirin spine along upper back of blade
    ctx.fillStyle = bladeSpine;
    ctx.beginPath();
    ctx.moveTo(12.5, -width - 1);
    ctx.quadraticCurveTo(len * 0.56, -width - 4.2, len, -width - 2);
    ctx.lineTo(len - 3, -0.8);
    ctx.quadraticCurveTo(len * 0.56, -2.0, 12.5, -0.8);
    ctx.closePath();
    ctx.fill();

    // Wavy hand-forged Hamon temper line (flame waves / thunder zigzags / classic sine)
    ctx.strokeStyle = isFlame ? '#F97316' : isThunder ? '#EAB308' : '#94A3B8';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(13, 0.2);
    for (let bx = 18; bx <= len - 8; bx += 7) {
      const waveY = isThunder ? (bx % 14 === 4 ? -1.4 : 1.6) : Math.sin(bx * 0.35) * 1.4;
      ctx.lineTo(bx, waveY - 0.5);
    }
    ctx.stroke();

    // Crisp diagonal anime metallic specular gleam bands across the blade!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (const gx of [26, 52]) {
      ctx.beginPath();
      ctx.moveTo(gx, -width - 4);
      ctx.lineTo(gx + 8, -width - 4);
      ctx.lineTo(gx + 2, width + 3);
      ctx.lineTo(gx - 5, width + 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Master sumi-ink blade outline + crisp razor edge glow
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.05;
    ctx.beginPath();
    ctx.moveTo(12.5, -width);
    ctx.quadraticCurveTo(len * 0.56, -width - 3.8, len, -width - 1.6);
    ctx.lineTo(len - 6.5, width - 1.6);
    ctx.quadraticCurveTo(len * 0.56, width - 1.5, 12.5, width);
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

function drawEquippedWeapon(
  ctx: CanvasRenderingContext2D,
  style: WeaponVisualStyle,
  primaryHex: string | undefined,
  accentHex: string | undefined,
  auraHex: string | undefined,
  element: ElementType,
  smear: number,
  weaponId?: string
): void {
  if (smear > 0.08) {
    for (const [lagDeg, alpha] of [
      [-32, 0.2],
      [-15, 0.38],
    ] as const) {
      ctx.save();
      ctx.globalAlpha *= alpha * smear;
      ctx.rotate(lagDeg * RAD);
      drawWeaponGeometry(ctx, style, primaryHex, accentHex, auraHex, element, weaponId);
      ctx.restore();
    }
  }
  drawWeaponGeometry(ctx, style, primaryHex, accentHex, auraHex, element, weaponId);
}

// ============================================================================
// SLOT 1: HEAD (FULL CUSTOMIZATION — ZERO DOUBLE CHIN, ZERO DOUBLE EARS!)
// ============================================================================

function hasHatTuck(headgear?: HeadgearType): boolean {
  return (
    headgear === 'topi_ronin' ||
    headgear === 'helm_samurai' ||
    headgear === 'tudung_bayangan' ||
    headgear === 'helm_tenno' ||
    headgear === 'topi_kage'
  );
}

interface HairPhysicsState {
  backLag: number;
  tailMid: number;
  tailTip: number;
  bangSway: number;
  ahogeSpring: number;
}

/**
 * Helper to create a hair gradient supporting optional Kimetsu two-tone ombre tips.
 */
function buildHairFillGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  hair: CelTone,
  hairTip: CelTone | null,
  isBack = false
): CanvasGradient {
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  if (hairTip) {
    grad.addColorStop(0, isBack ? hair.base : hair.base);
    grad.addColorStop(0.46, isBack ? hair.shadow : hair.base);
    grad.addColorStop(0.76, isBack ? hairTip.shadow : hairTip.base);
    grad.addColorStop(1, isBack ? hairTip.base : hairTip.light);
  } else {
    grad.addColorStop(0, isBack ? hair.base : hair.light);
    grad.addColorStop(0.52, isBack ? hair.shadow : hair.base);
    grad.addColorStop(1, isBack ? hair.deep : hair.shadow);
  }
  return grad;
}

/**
 * Draws a lush, elastic 2-segment S-curve pendulum anime hair tail (ponytail, twin-tail,
 * side-tail, or low samurai tail) with real mid-to-tip phase-lag whip physics, ombre tips,
 * specular sheen, and Iro-Tore interior flow lines!
 */
function drawPendulumHairTail(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  opts: {
    length: number;
    width: number;
    dirX: number; // -1 left/back, +1 right/far
    baseAngleDeg: number;
    midLagDeg: number;
    tipLagDeg: number;
    hair: CelTone;
    hairTip: CelTone | null;
    tieStyle?: 'none' | 'cord' | 'ribbon' | 'gold_band' | 'pin';
    tieColor?: string;
  }
): void {
  const { length, width, dirX, baseAngleDeg, midLagDeg, tipLagDeg, hair, hairTip } = opts;
  const bendMid = (midLagDeg * 0.65) * dirX;
  const bendTip = (tipLagDeg * 0.95) * dirX;
  const len1 = length * 0.52;
  const len2 = length;
  const mx = dirX * (width * 0.95) + bendMid * 0.42;
  const my = len1;
  const tx = dirX * (width * 0.72) + bendMid * 0.55 + bendTip * 0.62;
  const ty = len2;

  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate((baseAngleDeg + midLagDeg * 0.42 * dirX) * RAD);

  ctx.beginPath();
  ctx.moveTo(0, -width * 0.25);
  // Outer sweeping S-curve edge down to main split tip
  ctx.bezierCurveTo(
    dirX * width * 1.45 + bendMid * 0.2,
    -width * 0.15,
    mx + dirX * width * 0.85,
    my * 0.82,
    tx + dirX * width * 0.35,
    ty
  );
  // Natural sculpted multi-fork anime ends
  ctx.quadraticCurveTo(tx + dirX * width * 0.05, ty - length * 0.14, tx - dirX * width * 0.08, ty - length * 0.2);
  ctx.quadraticCurveTo(tx - dirX * width * 0.22, ty - length * 0.04, tx - dirX * width * 0.32, ty + length * 0.05);
  ctx.quadraticCurveTo(tx - dirX * width * 0.52, ty - length * 0.12, mx - dirX * width * 0.42, my * 1.15);
  // Inner curve returning cleanly into hair tie
  ctx.bezierCurveTo(
    mx - dirX * width * 0.62,
    my * 0.68,
    dirX * width * 0.15,
    width * 0.45,
    -dirX * width * 0.22,
    width * 0.28
  );
  ctx.closePath();

  ctx.fillStyle = buildHairFillGradient(ctx, 0, 0, tx, ty, hair, hairTip, true);
  ctx.fill();

  // Soft interior cel shadow + highlight streak clipped inside tail
  ctx.save();
  ctx.clip();
  ctx.fillStyle = hairTip ? hairTip.deep : hair.deep;
  ctx.globalAlpha = 0.36;
  ctx.beginPath();
  ctx.moveTo(0, width * 0.1);
  ctx.quadraticCurveTo(mx - dirX * width * 0.35, my, tx - dirX * width * 0.45, ty + 4);
  ctx.lineTo(tx - dirX * width * 1.6, ty + 4);
  ctx.lineTo(-dirX * width * 1.2, 0);
  ctx.closePath();
  ctx.fill();

  // Flowing glossy anime highlight along outer bend
  ctx.globalAlpha = 0.52;
  ctx.strokeStyle = hair.light;
  ctx.lineWidth = Math.max(1.4, width * 0.15);
  ctx.beginPath();
  ctx.moveTo(dirX * width * 0.35, width * 0.05);
  ctx.quadraticCurveTo(mx + dirX * width * 0.38, my * 0.68, tx + dirX * width * 0.12, ty * 0.72);
  ctx.stroke();

  // Delicate Iro-Tore strand grooves
  ctx.globalAlpha = 0.62;
  ctx.strokeStyle = hairTip ? hairTip.ink : hair.ink;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(dirX * width * 0.25, width * 0.25);
  ctx.quadraticCurveTo(mx, my * 0.9, tx - dirX * width * 0.14, ty * 0.85);
  ctx.stroke();
  ctx.restore();

  // Crisp sumi-ink outer silhouette
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.05;
  ctx.stroke();

  // Optional hair tie / ribbon / cord
  if (opts.tieStyle === 'cord') {
    ctx.fillStyle = opts.tieColor || '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.roundRect(-3.8, -5.2, 6.8, 9.2, 2.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2.2, -4.2, 2.2, 7.2);
  } else if (opts.tieStyle === 'ribbon') {
    const col = opts.tieColor || '#F43F5E';
    ctx.fillStyle = col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.75;
    // Fluttering ribbon tail
    ctx.beginPath();
    ctx.moveTo(-1, 2);
    ctx.quadraticCurveTo(dirX * 9 + bendMid * 0.25, 11, dirX * 14 + bendTip * 0.35, 20);
    ctx.lineTo(dirX * 7 + bendTip * 0.28, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Double ribbon bow loops
    ctx.beginPath();
    ctx.ellipse(-2.5, -2.5, 6.2, 3.8, -0.42 * dirX, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(2.2, 0.8, 4.4, 2.9, 0.35 * dirX, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tieStyle === 'gold_band') {
    ctx.fillStyle = '#EAB308';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.roundRect(-3.5, -3.5, 6.5, 7.2, 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.tieStyle === 'pin') {
    ctx.fillStyle = opts.tieColor || '#F472B6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws an interwoven multi-link anime braid with curved S-wave pendulum physics & ombre tips.
 */
function drawPendulumBraid(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  links: number,
  scale: number,
  midLagDeg: number,
  tipLagDeg: number,
  hair: CelTone,
  hairTip: CelTone | null,
  blossomColor = '#FB7185'
): void {
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(midLagDeg * 0.48 * RAD);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;

  let curX = 0;
  let curY = 0;
  for (let b = 0; b < links; b++) {
    const frac = b / Math.max(1, links - 1);
    const waveX = Math.sin(frac * 2.2) * (tipLagDeg * 0.28) - b * 1.2 * scale;
    const rx = (7.4 - b * 0.62) * scale;
    const ry = 5.4 * scale;
    const isTipZone = hairTip && frac >= 0.56;
    const tone = isTipZone ? hairTip : hair;
    ctx.fillStyle = b % 2 === 0 ? tone.base : tone.shadow;
    ctx.beginPath();
    ctx.ellipse(curX + waveX, curY, rx, ry, 0.22 + frac * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Interwoven diagonal plait crease
    ctx.strokeStyle = tone.ink;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(curX + waveX - rx * 0.65, curY - ry * 0.25);
    ctx.lineTo(curX + waveX + rx * 0.65, curY + ry * 0.25);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    curY += 7.6 * scale;
  }

  // Tapered wispy braid tassel + sakura blossom tie
  const endWave = Math.sin(2.2) * (tipLagDeg * 0.34) - links * 1.15 * scale;
  const tipTone = hairTip || hair;
  ctx.fillStyle = tipTone.base;
  ctx.beginPath();
  ctx.moveTo(endWave - 3.6 * scale, curY - 2 * scale);
  ctx.quadraticCurveTo(endWave - 5.2 * scale + tipLagDeg * 0.15, curY + 8 * scale, endWave - 2.2 * scale + tipLagDeg * 0.24, curY + 13 * scale);
  ctx.quadraticCurveTo(endWave + 2.8 * scale + tipLagDeg * 0.15, curY + 6 * scale, endWave + 3.4 * scale, curY - 2 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = blossomColor;
  ctx.beginPath();
  ctx.arc(endWave, curY - 2.4 * scale, 3.8 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(endWave, curY - 2.4 * scale, 1.4 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Hair Back Layer (drawn BEHIND neck, torso collar, and ear — zero chin overlap!)
 * Overhauled for 20 distinct hairstyles (10 Male + 10 Female) with real multi-channel
 * secondary physics, 2-segment S-curve pendulum tails/braids, and Kimetsu ombre tip gradients.
 */
function drawHairBackLayer(
  ctx: CanvasRenderingContext2D,
  gender: Gender,
  hairStyle: number,
  hair: CelTone,
  hairTip: CelTone | null,
  phys: HairPhysicsState,
  tucked: boolean,
  rimColor: string
): void {
  const idx = Math.abs(Math.floor(hairStyle || 0)) % 10;
  const lag = phys.backLag;
  const mid = phys.tailMid;
  const tip = phys.tailTip;

  ctx.save();
  ctx.rotate(lag * 0.38 * RAD);
  ctx.fillStyle = hair.shadow;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const shadeBackHair = (x0: number, y0: number, x1: number, y1: number) => {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = buildHairFillGradient(ctx, x0, y0, x1, y1, hair, hairTip, true);
    ctx.fillRect(-58, -50, 118, 128);
    ctx.restore();
  };

  if (gender === 'pria') {
    if (idx === 0) {
      // KP1 Puncak Bara — dramatic flame-swept Tanjiro nape layers with elastic fluttering ends
      const d1 = mid * 0.25;
      const d2 = tip * 0.32;
      ctx.beginPath();
      ctx.moveTo(-17, -19);
      ctx.quadraticCurveTo(-29 - d1 * 0.4, -24, -40 - d2 * 0.45, -18);
      ctx.quadraticCurveTo(-33, -11, -27, -6);
      ctx.quadraticCurveTo(-36 - d1 * 0.5, -2, -43 - d2 * 0.6, 5);
      ctx.quadraticCurveTo(-33, 10, -25, 11);
      ctx.quadraticCurveTo(-32 - d1 * 0.4, 18, -36 - d2 * 0.55, 25);
      ctx.quadraticCurveTo(-25, 22, -18, 17);
      ctx.quadraticCurveTo(-15 - d1 * 0.25, 23, -11 - d2 * 0.3, 27);
      ctx.quadraticCurveTo(-5, 20, 0, 15);
      ctx.lineTo(13, 12);
      ctx.lineTo(14, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(-8, -22, -38, 26);
      ctx.stroke();
      ctx.strokeStyle = hairTip ? hairTip.ink : hair.ink;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.quadraticCurveTo(-26, -15, -34 - d1 * 0.3, -14);
      ctx.moveTo(-18, 1);
      ctx.quadraticCurveTo(-26, 3, -35 - d2 * 0.35, 5);
      ctx.stroke();
    } else if (idx === 1) {
      // KP2 Kuncir Ronin — sculpted skull + elastic 2-segment high samurai ponytail
      if (!tucked) {
        drawPendulumHairTail(ctx, -18, -16, {
          length: 44,
          width: 11.5,
          dirX: -1,
          baseAngleDeg: 14,
          midLagDeg: mid,
          tipLagDeg: tip,
          hair,
          hairTip,
          tieStyle: 'cord',
          tieColor: '#DC2626',
        });
      }
      ctx.beginPath();
      ctx.arc(-5, -4, 22.2, Math.PI * 0.42, Math.PI * 1.48);
      ctx.fill();
      shadeBackHair(0, -24, -26, 18);
      ctx.stroke();
    } else if (idx === 2) {
      // KP3 Tirai Kabut — luxurious long straight Muichiro mist-curtain hair flowing in breeze
      const swayX = tip * 0.42;
      const midX = mid * 0.26;
      ctx.beginPath();
      ctx.moveTo(-22, -16);
      ctx.bezierCurveTo(-29 - midX * 0.35, 6, -32 - midX * 0.6, 26, -30 - swayX, 46);
      ctx.quadraticCurveTo(-23 - swayX * 0.85, 41, -19 - swayX * 0.72, 36);
      ctx.quadraticCurveTo(-17 - swayX * 0.8, 44, -13 - swayX * 0.85, 49);
      ctx.quadraticCurveTo(-7 - swayX * 0.65, 42, -3 - swayX * 0.55, 37);
      ctx.quadraticCurveTo(1 - swayX * 0.5, 43, 6 - swayX * 0.48, 46);
      ctx.quadraticCurveTo(12 - midX * 0.25, 36, 15, 24);
      ctx.lineTo(15, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -14, -12, 48);
      ctx.stroke();
      ctx.strokeStyle = hairTip ? hairTip.ink : hair.ink;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-20, 4);
      ctx.quadraticCurveTo(-22 - midX * 0.3, 20, -20 - swayX * 0.7, 36);
      ctx.moveTo(-7, 8);
      ctx.quadraticCurveTo(-8 - midX * 0.25, 22, -6 - swayX * 0.55, 37);
      ctx.stroke();
    } else if (idx === 3) {
      // KP4 Kilat Tajam — razor-sharp angled Zenitsu lightning bob wedges
      const d = mid * 0.22;
      ctx.beginPath();
      ctx.moveTo(-20, -15);
      ctx.quadraticCurveTo(-28 - d * 0.3, -9, -35 - d * 0.5, -1);
      ctx.quadraticCurveTo(-28, 2, -24, 5);
      ctx.quadraticCurveTo(-30 - d * 0.4, 13, -34 - tip * 0.3, 21);
      ctx.quadraticCurveTo(-24, 19, -18, 16);
      ctx.quadraticCurveTo(-16, 22, -13 - d * 0.25, 26);
      ctx.quadraticCurveTo(-8, 20, -3, 16);
      ctx.lineTo(11, 15);
      ctx.lineTo(14, -12);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -15, -28, 25);
      ctx.stroke();
    } else if (idx === 4) {
      // KP5 Serigala Angin — wild multi-tiered Sanemi wolf-cut nape whipping in wind
      const d1 = mid * 0.34;
      const d2 = tip * 0.42;
      ctx.beginPath();
      ctx.moveTo(-18, -19);
      ctx.quadraticCurveTo(-31 - d1 * 0.35, -18, -41 - d2 * 0.4, -11);
      ctx.quadraticCurveTo(-33, -6, -27, -1);
      ctx.quadraticCurveTo(-37 - d1 * 0.5, 5, -45 - d2 * 0.6, 14);
      ctx.quadraticCurveTo(-34, 16, -27, 16);
      ctx.quadraticCurveTo(-33 - d1 * 0.45, 25, -38 - d2 * 0.65, 35);
      ctx.quadraticCurveTo(-26, 29, -19, 24);
      ctx.quadraticCurveTo(-16 - d1 * 0.3, 32, -11 - d2 * 0.45, 38);
      ctx.quadraticCurveTo(-5, 30, 0, 24);
      ctx.lineTo(12, 19);
      ctx.lineTo(14, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -18, -36, 36);
      ctx.stroke();
      ctx.strokeStyle = hairTip ? hairTip.ink : hair.ink;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-21, 3);
      ctx.quadraticCurveTo(-28, 7, -36 - d1 * 0.3, 12);
      ctx.moveTo(-17, 16);
      ctx.quadraticCurveTo(-23, 21, -30 - d2 * 0.35, 28);
      ctx.stroke();
    } else if (idx === 5) {
      // KP6 Elit Arus — sleek swept-back nape + long tied low samurai tail with 2-segment whip
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.quadraticCurveTo(-28, 4, -22, 22);
      ctx.quadraticCurveTo(-10, 24, 10, 16);
      ctx.lineTo(13, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -14, -22, 22);
      ctx.stroke();
      drawPendulumHairTail(ctx, -18, 12, {
        length: 36,
        width: 8.5,
        dirX: -1,
        baseAngleDeg: 8,
        midLagDeg: mid * 1.05,
        tipLagDeg: tip * 1.15,
        hair,
        hairTip,
        tieStyle: 'gold_band',
      });
    } else if (idx === 6) {
      // KP7 Belah Tengah — soft layered modern anime curtain-cut nape framing the neck
      const d = tip * 0.24;
      ctx.beginPath();
      ctx.moveTo(-21, -15);
      ctx.bezierCurveTo(-28, 0, -28 - d * 0.2, 14, -24 - d * 0.35, 24);
      ctx.quadraticCurveTo(-17, 21, -13, 19);
      ctx.quadraticCurveTo(-10 - d * 0.2, 24, -5 - d * 0.2, 25);
      ctx.quadraticCurveTo(3, 20, 12, 16);
      ctx.lineTo(14, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(2, -14, -22, 24);
      ctx.stroke();
    } else if (idx === 7) {
      // KP8 Poni Bayangan — asymmetric collar-length shadowy nape with trailing wisp tips
      const d1 = mid * 0.3;
      const d2 = tip * 0.4;
      ctx.beginPath();
      ctx.moveTo(-21, -15);
      ctx.bezierCurveTo(-30, 2, -31 - d1 * 0.35, 18, -28 - d2 * 0.5, 33);
      ctx.quadraticCurveTo(-21 - d2 * 0.3, 28, -17, 24);
      ctx.quadraticCurveTo(-15 - d1 * 0.2, 31, -10 - d2 * 0.4, 35);
      ctx.quadraticCurveTo(-3, 28, 2, 22);
      ctx.quadraticCurveTo(9, 25, 14, 21);
      ctx.lineTo(14, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -14, -24, 34);
      ctx.stroke();
    } else if (idx === 8) {
      // KP9 Surya Megah — blazing Rengoku lion-mane back hair in dramatic layered flame tiers
      const d1 = mid * 0.32;
      const d2 = tip * 0.45;
      ctx.beginPath();
      ctx.moveTo(-18, -20);
      ctx.quadraticCurveTo(-34 - d1 * 0.3, -20, -44 - d2 * 0.4, -8);
      ctx.quadraticCurveTo(-35, -3, -30, 2);
      ctx.quadraticCurveTo(-40 - d1 * 0.4, 10, -46 - d2 * 0.55, 22);
      ctx.quadraticCurveTo(-35, 23, -28, 22);
      ctx.quadraticCurveTo(-34 - d1 * 0.4, 34, -36 - d2 * 0.65, 45);
      ctx.quadraticCurveTo(-25, 38, -19, 32);
      ctx.quadraticCurveTo(-16 - d1 * 0.3, 41, -10 - d2 * 0.5, 46);
      ctx.quadraticCurveTo(-3, 37, 2, 31);
      ctx.quadraticCurveTo(8, 37, 14, 39);
      ctx.quadraticCurveTo(19, 22, 18, 4);
      ctx.quadraticCurveTo(22, -6, 15, -16);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(2, -18, -32, 46);
      ctx.stroke();
      ctx.strokeStyle = hairTip ? hairTip.ink : hair.ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-22, 2);
      ctx.quadraticCurveTo(-30, 9, -38 - d1 * 0.3, 18);
      ctx.moveTo(-16, 18);
      ctx.quadraticCurveTo(-22, 28, -28 - d2 * 0.4, 38);
      ctx.stroke();
    } else {
      // KP10 Taktis ANBU — crisp close-cropped tactical nape with sharp tapered edges
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.quadraticCurveTo(-25, -1, -21, 13);
      ctx.lineTo(-14, 16);
      ctx.lineTo(10, 12);
      ctx.lineTo(13, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -14, -22, 16);
      ctx.stroke();
    }
  } else {
    // FEMALE 10 ORIGINAL KIMETSU BACK HAIR STYLES (OVERHAULED + 2-SEGMENT PHYSICS)
    if (idx === 0) {
      // KW1 Sanggul Kupu — sculpted yakai-maki bun + ornate veined butterfly clip + curled nape
      if (!tucked) {
        ctx.fillStyle = hair.base;
        ctx.beginPath();
        ctx.ellipse(-22, -6, 13.8, 12.2, -0.2, 0, Math.PI * 2);
        ctx.fill();
        shadeBackHair(-14, -18, -33, 8);
        ctx.stroke();
        // Swirl crease inside bun
        ctx.strokeStyle = hair.ink;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(-22, -6, 6.8, 0.25, Math.PI * 1.4);
        ctx.stroke();
        // Ornate Shinobu veined butterfly hairpin
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.75;
        ctx.fillStyle = '#DDD6FE';
        ctx.beginPath();
        ctx.ellipse(-21.5, -17.5, 8.2, 5.0, -0.45, 0, Math.PI * 2);
        ctx.ellipse(-11.2, -14.8, 6.8, 4.3, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2DD4BF';
        ctx.beginPath();
        ctx.arc(-22.5, -17.5, 2.4, 0, Math.PI * 2);
        ctx.arc(-11.2, -14.8, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(-22, -10);
      ctx.quadraticCurveTo(-27, 9, -19, 25);
      ctx.quadraticCurveTo(-12, 22, -8, 20);
      ctx.lineTo(11, 17);
      ctx.lineTo(13, -12);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -12, -20, 25);
      ctx.stroke();
    } else if (idx === 1) {
      // KW2 Hime Bulan — luxurious long flowing Kimetsu princess locks with scalloped ends & wave
      const sway = tip * 0.46;
      const midW = mid * 0.26;
      ctx.beginPath();
      ctx.moveTo(-22, -14);
      ctx.bezierCurveTo(-32 - midW * 0.35, 10, -34 - midW * 0.55, 34, -31 - sway, 55);
      ctx.quadraticCurveTo(-24 - sway * 0.85, 49, -19 - sway * 0.72, 45);
      ctx.quadraticCurveTo(-16 - sway * 0.8, 53, -11 - sway * 0.85, 58);
      ctx.quadraticCurveTo(-5 - sway * 0.65, 50, -1 - sway * 0.55, 46);
      ctx.quadraticCurveTo(4 - sway * 0.5, 52, 9 - sway * 0.45, 54);
      ctx.bezierCurveTo(19 - midW * 0.2, 32, 18, 6, 15, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(6, -12, -16, 56);
      ctx.stroke();
      ctx.strokeStyle = hairTip ? hairTip.ink : hair.ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-19, 12);
      ctx.quadraticCurveTo(-21 - midW * 0.3, 28, -20 - sway * 0.7, 45);
      ctx.moveTo(-2, 14);
      ctx.quadraticCurveTo(-3 - midW * 0.2, 30, -1 - sway * 0.55, 46);
      ctx.stroke();
    } else if (idx === 2) {
      // KW3 Kuncir Kuda — sweeping high kunoichi ponytail with full 2-segment S-curve whip + ribbon
      if (!tucked) {
        drawPendulumHairTail(ctx, -18, -18, {
          length: 56,
          width: 12.8,
          dirX: -1,
          baseAngleDeg: 18,
          midLagDeg: mid * 1.15,
          tipLagDeg: tip * 1.25,
          hair,
          hairTip,
          tieStyle: 'ribbon',
          tieColor: '#F43F5E',
        });
      }
      ctx.beginPath();
      ctx.arc(-5, -4, 21.6, Math.PI * 0.4, Math.PI * 1.46);
      ctx.fill();
      shadeBackHair(0, -24, -24, 18);
      ctx.stroke();
    } else if (idx === 3) {
      // KW4 Kepang Sakura — lush Mitsuri-style twin/triple interwoven braids swaying with S-physics
      ctx.beginPath();
      ctx.arc(-5, -4, 21.8, Math.PI * 0.38, Math.PI * 1.46);
      ctx.fill();
      shadeBackHair(0, -22, -22, 18);
      ctx.stroke();
      // Main back-left thick braid
      drawPendulumBraid(ctx, -18, 5, 6, 1.0, mid * 0.95, tip * 1.15, hair, hairTip, '#FB7185');
      // Secondary rear-right swaying braid
      drawPendulumBraid(ctx, 11, 7, 5, 0.82, mid * 0.78, tip * 0.95, hair, hairTip, '#4ADE80');
    } else if (idx === 4) {
      // KW5 Bob Kabut — voluminous curved anime bob softly hugging the chin & nape
      const d = mid * 0.2;
      ctx.beginPath();
      ctx.moveTo(-22, -13);
      ctx.bezierCurveTo(-31 - d * 0.2, 6, -28 - d * 0.3, 22, -18 - d * 0.25, 29);
      ctx.quadraticCurveTo(-12, 26, -8, 25);
      ctx.quadraticCurveTo(2, 31, 15, 23);
      ctx.bezierCurveTo(18, 12, 18, -2, 15, -13);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(6, -12, -20, 29);
      ctx.stroke();
    } else if (idx === 5) {
      // KW6 Kuncir Kembar — lively twin-tails with independent 2-segment S-curve pendulum physics
      ctx.beginPath();
      ctx.arc(-5, -4, 21.4, Math.PI * 0.4, Math.PI * 1.46);
      ctx.fill();
      shadeBackHair(0, -22, -22, 18);
      ctx.stroke();
      if (!tucked) {
        // Near left twin-tail (full bold swing)
        drawPendulumHairTail(ctx, -21, -11, {
          length: 50,
          width: 10.6,
          dirX: -1,
          baseAngleDeg: 14,
          midLagDeg: mid * 1.15,
          tipLagDeg: tip * 1.3,
          hair,
          hairTip,
          tieStyle: 'ribbon',
          tieColor: '#F59E0B',
        });
        // Far right twin-tail (foreshortened subtle counter-phase swing)
        drawPendulumHairTail(ctx, 14, -12, {
          length: 44,
          width: 8.4,
          dirX: 1,
          baseAngleDeg: -10,
          midLagDeg: -mid * 0.82,
          tipLagDeg: -tip * 0.95,
          hair,
          hairTip,
          tieStyle: 'ribbon',
          tieColor: '#F59E0B',
        });
      }
    } else if (idx === 6) {
      // KW7 Ombak Wisteria — long cascading wavy anime ringlets with undulating S-silhouette
      const sway = tip * 0.44;
      const midW = mid * 0.28;
      ctx.beginPath();
      ctx.moveTo(-22, -14);
      ctx.bezierCurveTo(-34 - midW * 0.2, 2, -24 - midW * 0.35, 16, -34 - midW * 0.5, 30);
      ctx.bezierCurveTo(-38 - sway * 0.7, 40, -28 - sway * 0.9, 48, -26 - sway, 57);
      ctx.quadraticCurveTo(-18 - sway * 0.8, 52, -14 - sway * 0.7, 46);
      ctx.quadraticCurveTo(-10 - sway * 0.75, 55, -3 - sway * 0.7, 58);
      ctx.quadraticCurveTo(4 - sway * 0.5, 50, 7 - sway * 0.45, 45);
      ctx.quadraticCurveTo(13 - sway * 0.4, 51, 16 - sway * 0.35, 50);
      ctx.bezierCurveTo(22 - midW * 0.15, 34, 14, 18, 20, 4);
      ctx.bezierCurveTo(21, -4, 18, -10, 15, -14);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(6, -12, -18, 58);
      ctx.stroke();
      // Soft wavy lock grooves
      ctx.strokeStyle = hairTip ? hairTip.ink : hair.ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-21, 6);
      ctx.bezierCurveTo(-27, 16, -18, 28, -22 - sway * 0.65, 44);
      ctx.moveTo(4, 10);
      ctx.bezierCurveTo(10, 22, 2, 32, 6 - sway * 0.4, 44);
      ctx.stroke();
    } else if (idx === 7) {
      // KW8 Setengah Ikat — half-up ribbon gather + free-flowing graceful veil below
      const sway = tip * 0.4;
      const midW = mid * 0.25;
      // Lower free veil
      ctx.beginPath();
      ctx.moveTo(-22, -12);
      ctx.bezierCurveTo(-31 - midW * 0.3, 12, -32 - midW * 0.5, 32, -28 - sway * 0.95, 50);
      ctx.quadraticCurveTo(-20 - sway * 0.8, 45, -15 - sway * 0.7, 42);
      ctx.quadraticCurveTo(-11 - sway * 0.7, 50, -5 - sway * 0.65, 52);
      ctx.quadraticCurveTo(3 - sway * 0.45, 45, 11 - sway * 0.4, 48);
      ctx.quadraticCurveTo(19, 26, 15, -12);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(6, -10, -16, 52);
      ctx.stroke();
      // Upper gathered half-up bun & elegant crimson bow at back-crown
      if (!tucked) {
        drawPendulumHairTail(ctx, -20, -10, {
          length: 28,
          width: 9.0,
          dirX: -1,
          baseAngleDeg: 12,
          midLagDeg: mid * 0.9,
          tipLagDeg: tip * 1.1,
          hair,
          hairTip,
          tieStyle: 'ribbon',
          tieColor: '#E11D48',
        });
      }
    } else if (idx === 8) {
      // KW9 Kuncir Samping — long side-swept low ponytail gathered behind left ear + floral pin
      ctx.beginPath();
      ctx.moveTo(-21, -13);
      ctx.quadraticCurveTo(-26, 6, -18, 21);
      ctx.lineTo(12, 16);
      ctx.lineTo(14, -13);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -12, -20, 21);
      ctx.stroke();
      drawPendulumHairTail(ctx, -20, 10, {
        length: 48,
        width: 11.4,
        dirX: -1,
        baseAngleDeg: -6,
        midLagDeg: mid * 1.15,
        tipLagDeg: tip * 1.32,
        hair,
        hairTip,
        tieStyle: 'pin',
        tieColor: '#F472B6',
      });
    } else {
      // KW10 Pixie Elit — agile feathered short kunoichi nape with crisp tapered tips
      const d = mid * 0.18;
      ctx.beginPath();
      ctx.moveTo(-21, -14);
      ctx.quadraticCurveTo(-27 - d * 0.2, 2, -24 - d * 0.3, 15);
      ctx.quadraticCurveTo(-18, 13, -15, 12);
      ctx.quadraticCurveTo(-13, 18, -8, 19);
      ctx.quadraticCurveTo(-2, 15, 11, 14);
      ctx.lineTo(14, -13);
      ctx.closePath();
      ctx.fill();
      shadeBackHair(0, -14, -22, 19);
      ctx.stroke();
    }
  }

  // Subtle elemental rim catch on far-right back hair edge
  ctx.save();
  ctx.strokeStyle = rimColor;
  ctx.globalAlpha = 0.36;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(13, -10);
  ctx.quadraticCurveTo(16, 4, 12, 16);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Draws the HD Sculpted 3/4 ufotable Anime Head Base:
 *  - True 3/4 anime facial silhouette (full cranium, subtle temple dip, cheekbone
 *    swell, smooth shonen jaw angle / delicate kunoichi tapered chin)
 *  - Curved 3D facial plane cel shading + subsurface coral terminator + cheek highlight
 *  - Sculpted anatomical anime ear (organic helix, earlobe, shaded concha, Iro-Tore antihelix & tragus)
 */
function drawAnimeHeadBase(
  ctx: CanvasRenderingContext2D,
  isFemale: boolean,
  skin: CelTone,
  rimColor: string
): void {
  // 19-Year-Old Anime Shounen 6.5-Head 3/4 Skull: sharper sculpted jaw, lean cheeks, heroic anime chin
  const rx = isFemale ? 20.4 : 21.0;
  const ry = isFemale ? 22.8 : 23.4;
  const chinX = isFemale ? 5.0 : 4.8;
  const chinY = isFemale ? 25.4 : 26.2;
  const jawX = isFemale ? -14.2 : -15.0;
  const jawY = isFemale ? 14.8 : 15.6;

  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.75;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Sleek Anime Shounen 3/4 head silhouette (zero chibi roundness)
  ctx.fillStyle = skin.base;
  ctx.beginPath();
  ctx.moveTo(-rx, -5.0);
  // Crisp upper cranium dome
  ctx.bezierCurveTo(-rx - 0.3, -ry - 3.6, rx - 1.6, -ry - 3.8, rx - 0.8, -6.4);
  // Sculpted lean anime right cheek sweeping to sharper chin
  ctx.bezierCurveTo(rx + 0.5, 0.8, rx + 0.2, 9.8, rx - 3.2, 16.4);
  ctx.bezierCurveTo(rx - 5.8, 21.6, chinX + 5.6, chinY - 0.8, chinX + 0.8, chinY + 0.3);
  // Defined young-adult anime chin
  ctx.quadraticCurveTo(chinX - 1.6, chinY + 0.4, chinX - 4.0, chinY - 0.8);
  // Crisp angular near jawline up to ear corner
  ctx.bezierCurveTo(
    jawX + 4.8,
    chinY - 2.4,
    jawX + 1.4,
    jawY + 4.6,
    jawX,
    jawY
  );
  // Near cheek edge rising cleanly to left temple
  ctx.bezierCurveTo(-rx + 1.4, 8.8, -rx + 0.2, 2.2, -rx, -5.0);
  ctx.closePath();
  ctx.fill();

  // Sumi-E Painterly 2-Tier Cel-Shading (matches painted Village Monster & Body Template brushwork)
  ctx.save();
  ctx.clip();

  // 1. Broad cool-umber sumi shadow plane along left temple, cheekbone hollow & underside of jaw
  ctx.fillStyle = skin.shadow;
  ctx.beginPath();
  ctx.moveTo(-rx - 4, -ry - 4);
  ctx.lineTo(-rx * 0.36, -ry - 4);
  ctx.bezierCurveTo(-rx * 0.56, -2.0, -rx * 0.62, 10.2, -rx * 0.08, chinY + 3);
  ctx.lineTo(-rx - 4, chinY + 3);
  ctx.closePath();
  ctx.fill();

  // 1b. Deeper sumi-e jaw & temple occlusion step (gives sculpted 19yo anime bone structure)
  ctx.fillStyle = skin.shadow2;
  ctx.globalAlpha = 0.58;
  ctx.beginPath();
  ctx.moveTo(-rx - 3, -ry - 3);
  ctx.lineTo(-rx * 0.68, -ry - 3);
  ctx.bezierCurveTo(-rx * 0.78, 2.0, -rx * 0.74, 13.5, jawX + 3.2, chinY + 2);
  ctx.lineTo(-rx - 3, chinY + 2);
  ctx.closePath();
  ctx.fill();

  // 1c. Warm coral subsurface scattering band along shadow terminator (unifies with painted hands!)
  ctx.strokeStyle = skin.subsurface;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-rx * 0.42, -ry * 0.6);
  ctx.bezierCurveTo(-rx * 0.57, -1.0, -rx * 0.58, 10.6, -rx * 0.14, chinY - 1);
  ctx.stroke();

  // 1d. Subtle brow-ridge & lower-lip painterly cast shadows
  ctx.fillStyle = skin.shadow;
  ctx.globalAlpha = 0.38;
  ctx.beginPath();
  ctx.ellipse(-3.2, -1.8, 6.2, 2.2, 0.06, 0, Math.PI * 2);
  ctx.ellipse(13.6, -2.0, 4.8, 2.0, -0.06, 0, Math.PI * 2);
  ctx.ellipse(6.2, 19.6, 3.6, 1.35, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // 2. Crisp painterly highlight on cheekbone & nose bridge
  ctx.fillStyle = skin.light;
  ctx.globalAlpha = 0.44;
  ctx.beginPath();
  ctx.ellipse(14.6, 8.2, 3.4, 1.7, -0.24, 0, Math.PI * 2);
  ctx.ellipse(chinX + 0.5, chinY - 2.3, 2.0, 0.85, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // 3. Restrained anime cheek warmth (non-chibi 19yo palette)
  if (isFemale) {
    ctx.fillStyle = 'rgba(232, 104, 130, 0.20)';
    ctx.beginPath();
    ctx.ellipse(-5.6, 10.8, 4.4, 1.9, -0.05, 0, Math.PI * 2);
    ctx.ellipse(15.0, 10.1, 3.4, 1.5, 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(210, 110, 94, 0.10)';
    ctx.beginPath();
    ctx.ellipse(-5.6, 11.2, 3.4, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Sumi-e rim highlight along lit far-right cheek
  ctx.strokeStyle = rimColor;
  ctx.globalAlpha = 0.38;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(rx - 0.9, -5.8);
  ctx.bezierCurveTo(rx + 0.6, 2.2, rx - 0.4, 11.0, rx - 4.0, 17.0);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.restore();

  // Master variable-weight calligraphic sumi-e ink head contour
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.65;
  ctx.stroke();

  // Extra bold sumi-ink weight along shadow-side jawline (tapered brush feel matching body templates!)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.25;
  ctx.beginPath();
  ctx.moveTo(chinX + 0.8, chinY + 0.3);
  ctx.quadraticCurveTo(chinX - 1.6, chinY + 0.4, chinX - 4.0, chinY - 0.8);
  ctx.bezierCurveTo(jawX + 4.8, chinY - 2.4, jawX + 1.4, jawY + 4.6, jawX, jawY);
  ctx.stroke();

  // Sculpted Sumi-E Left Ear (tapered ink contour + shaded concha + Iro-Tore antihelix)
  const earX = -rx + 1.2;
  const earY = 4.2;
  ctx.save();
  ctx.fillStyle = skin.base;
  ctx.beginPath();
  ctx.moveTo(earX + 0.6, earY - 5.2);
  ctx.bezierCurveTo(earX - 5.2, earY - 6.4, earX - 6.8, earY - 0.6, earX - 5.2, earY + 3.8);
  ctx.bezierCurveTo(earX - 4.1, earY + 6.8, earX - 1.2, earY + 7.4, earX + 1.4, earY + 5.8);
  ctx.quadraticCurveTo(earX + 2.2, earY + 0.4, earX + 0.6, earY - 5.2);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = skin.shadow;
  ctx.beginPath();
  ctx.ellipse(earX - 1.1, earY + 0.8, 3.2, 4.4, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.45;
  ctx.beginPath();
  ctx.moveTo(earX + 0.3, earY - 5.0);
  ctx.bezierCurveTo(earX - 5.2, earY - 6.4, earX - 6.8, earY - 0.6, earX - 5.2, earY + 3.8);
  ctx.bezierCurveTo(earX - 4.1, earY + 6.8, earX - 1.2, earY + 7.4, earX + 1.2, earY + 5.6);
  ctx.stroke();

  ctx.strokeStyle = skin.ink;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(earX - 0.4, earY - 2.6);
  ctx.quadraticCurveTo(earX - 3.6, earY - 1.0, earX - 1.4, earY + 3.0);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

interface EyeStyleProfile {
  narrow: number;
  slant: number; // positive = sharp upturned outer corner, negative = gentle/languid
  upperFlat: number; // 0 = classic arched Ninja Saga eye, 1 = stoic half-lidded top
  browTilt: number;
  browArch: number;
  browWeight: number;
  lashBold: number;
  wing: number;
  ringStyle: 'crystal' | 'layered' | 'starry' | 'fiery' | 'dual' | 'cat' | 'razor' | 'royal';
  smile: boolean;
  fang: boolean;
  crimsonCorner: boolean;
}

function getEyeStyleProfile(gender: Gender, faceStyle: number): EyeStyleProfile {
  const isFemale = gender === 'wanita';
  const style = Math.abs(Math.floor(faceStyle || 0)) % 8;
  const profiles: ReadonlyArray<EyeStyleProfile> = [
    // 0: Classic Ninja Saga Hero / Bright Kunoichi
    { narrow: isFemale ? 1.08 : 1.0, slant: 0.06, upperFlat: 0.12, browTilt: 0.08, browArch: 1.0, browWeight: 1.05, lashBold: 1.12, wing: 1.6, ringStyle: 'crystal', smile: isFemale, fang: false, crimsonCorner: false },
    // 1: Cool Calm Jounin / Elegant Kunoichi
    { narrow: 0.78, slant: 0.12, upperFlat: 0.74, browTilt: 0.1, browArch: 0.62, browWeight: 1.0, lashBold: 1.08, wing: 2.0, ringStyle: 'layered', smile: false, fang: false, crimsonCorner: false },
    // 2: Cheerful Genin / Sparkly Kunoichi
    { narrow: isFemale ? 1.14 : 1.06, slant: -0.05, upperFlat: 0.0, browTilt: -0.08, browArch: 1.28, browWeight: 0.96, lashBold: 1.06, wing: 1.3, ringStyle: 'starry', smile: true, fang: false, crimsonCorner: false },
    // 3: Fierce Warrior / Sharp Tsundere
    { narrow: 0.94, slant: 0.2, upperFlat: 0.3, browTilt: 0.26, browArch: 1.12, browWeight: 1.3, lashBold: 1.22, wing: 2.1, ringStyle: 'fiery', smile: false, fang: false, crimsonCorner: true },
    // 4: Calm Gentle / Mysterious Kunoichi (with beauty mark)
    { narrow: 0.9, slant: -0.1, upperFlat: 0.34, browTilt: -0.05, browArch: 1.08, browWeight: 0.92, lashBold: 1.15, wing: 2.4, ringStyle: 'dual', smile: isFemale, fang: false, crimsonCorner: false },
    // 5: Cocky Smirk / Playful Cat Fang
    { narrow: 0.84, slant: 0.22, upperFlat: 0.24, browTilt: 0.15, browArch: 1.16, browWeight: 1.08, lashBold: 1.14, wing: 2.2, ringStyle: 'cat', smile: true, fang: true, crimsonCorner: false },
    // 6: Stoic ANBU / Focused Elite
    { narrow: 0.72, slant: 0.18, upperFlat: 0.84, browTilt: 0.22, browArch: 0.5, browWeight: 1.14, lashBold: 1.18, wing: 1.8, ringStyle: 'razor', smile: false, fang: false, crimsonCorner: false },
    // 7: Shadow Veteran / Starry Sakura Spirit
    { narrow: isFemale ? 1.05 : 0.94, slant: 0.2, upperFlat: 0.18, browTilt: 0.16, browArch: 1.2, browWeight: 1.1, lashBold: 1.25, wing: 2.6, ringStyle: 'royal', smile: isFemale, fang: isFemale, crimsonCorner: true },
  ];
  return profiles[style];
}

/**
 * Draws Crisp Ninja Saga Expressive Vector Eyebrows (cleanly positioned in the open
 * brow corridor above the eyes, with subtle translucency pass over bang tips).
 */
function drawAnimeEyebrows(
  ctx: CanvasRenderingContext2D,
  gender: Gender,
  faceStyle: number,
  hair: CelTone,
  expression: RigExpression,
  alpha = 1
): void {
  const isFemale = gender === 'wanita';
  const prof = getEyeStyleProfile(gender, faceStyle);
  const browTilt =
    expression === 'fierce'
      ? Math.max(0.32, prof.browTilt + 0.16)
      : expression === 'wince'
      ? -0.26
      : expression === 'proud'
      ? prof.browTilt - 0.06
      : prof.browTilt;
  const liftY = expression === 'proud' ? -0.9 : expression === 'fierce' ? 0.8 : 0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = alpha < 0.9 ? hair.deep : INK;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.65;
  ctx.lineJoin = 'round';

  const thick = (isFemale ? 1.55 : 2.35) * prof.browWeight;
  const arch = 2.4 * prof.browArch;

  // Near eyebrow (left of nose — calibrated above Near Eye at y = +3.4)
  ctx.beginPath();
  ctx.moveTo(-10.2, -5.0 - browTilt * 3.8 + liftY);
  ctx.quadraticCurveTo(-3.0, -6.6 - arch + liftY, 3.8, -4.3 + browTilt * 4.8 + liftY);
  ctx.quadraticCurveTo(-2.8, -5.2 - arch * 0.5 + liftY + thick, -10.2, -5.0 - browTilt * 3.8 + liftY);
  ctx.closePath();
  ctx.fill();

  // Far eyebrow (right of nose — calibrated above Far Eye at y = +3.0)
  ctx.beginPath();
  ctx.moveTo(8.8, -4.4 + browTilt * 4.8 + liftY);
  ctx.quadraticCurveTo(14.0, -6.2 - arch * 0.9 + liftY, 19.2, -5.2 - browTilt * 3.0 + liftY);
  ctx.quadraticCurveTo(14.2, -5.0 - arch * 0.45 + liftY + thick * 0.9, 8.8, -4.4 + browTilt * 4.8 + liftY);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draws Iconic Ninja Saga Klasik Remastered Eyes & Face:
 * Bold black upper lashes, bright clean sclera, large luminous 2-tone cel iris,
 * bold dark pupil, signature round white specular catchlight + lower crescent reflection,
 * clean mini nose, and expressive Flash-vector Ninja Saga mouths!
 */
function drawAnimeFaceFeatures(
  ctx: CanvasRenderingContext2D,
  gender: Gender,
  faceStyle: number,
  eyeHex: string,
  skin: CelTone,
  hair: CelTone,
  expression: RigExpression,
  blink: number,
  eyeGazeX: number,
  eyeGazeY: number,
  irisShimmer: number,
  hideMouth: boolean
): void {
  const isFemale = gender === 'wanita';
  const style = Math.abs(Math.floor(faceStyle || 0)) % 8;
  const irisTone = deriveCelTone(eyeHex || '#1E293B', '#1E293B');
  const prof = getEyeStyleProfile(gender, style);

  const drawNinjaSagaEye = (cx: number, cy: number, rx: number, ry: number, isFar: boolean) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((isFar ? -prof.slant : prof.slant) * 0.36);

    if (expression === 'ko' || blink > 0.74) {
      // Crisp Ninja Saga closed eye curve + subtle eyelid fold
      ctx.strokeStyle = INK;
      ctx.lineWidth = isFemale ? 2.8 : 2.55;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-rx - (!isFar ? 1.2 : 0.3), 0.6);
      ctx.quadraticCurveTo(0, 4.2, rx + (isFar ? 1.2 : 0.3), -0.2);
      ctx.stroke();
      ctx.strokeStyle = skin.ink;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.5, -1.8);
      ctx.quadraticCurveTo(0, -2.8, rx * 0.5, -1.8);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (expression === 'wince') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.75;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (isFar) {
        ctx.moveTo(rx * 0.82, -3.5);
        ctx.lineTo(-rx * 0.55, 0.5);
        ctx.lineTo(rx * 0.82, 3.8);
      } else {
        ctx.moveTo(-rx * 0.82, -3.5);
        ctx.lineTo(rx * 0.65, 0.5);
        ctx.lineTo(-rx * 0.82, 3.8);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    const openRy = Math.max(1.5, ry * prof.narrow * (1 - blink * 0.86));
    const topArch = openRy + 1.3 * (1 - prof.upperFlat * 0.62);

    // 1. Crisp Bright White Ninja Saga Sclera
    ctx.beginPath();
    ctx.moveTo(-rx, 0.7);
    ctx.bezierCurveTo(-rx * 0.52, -topArch, rx * 0.52, -topArch - 0.2, rx, -0.3);
    ctx.quadraticCurveTo(0, openRy + 1.0, -rx, 0.7);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // 2. Iconic Ninja Saga Remastered Luminous Large Iris
    ctx.save();
    ctx.clip();

    // Clean subtle upper eyelid cast shadow across top of sclera
    ctx.fillStyle = 'rgba(48, 56, 86, 0.16)';
    ctx.fillRect(-rx - 2, -openRy - 3, rx * 2 + 4, openRy * 0.52 + 1.2);

    const irisRx = Math.min(rx * 0.68, ry * 0.86);
    const irisRy = Math.min(ry * 0.96, openRy * 1.12 + 0.9);
    const gazeShiftX = Math.max(-1.15, Math.min(1.15, eyeGazeX * (isFar ? 0.85 : 1.1)));
    const gazeShiftY = Math.max(-0.75, Math.min(0.75, eyeGazeY * 0.7));
    const ix = (isFar ? -0.15 : 0.85) + gazeShiftX;
    const iy = 0.35 + gazeShiftY;

    // Clean 2-tone bright iris fill (dark upper band -> vibrant main iris -> bright lower glow)
    const irisGrad = ctx.createLinearGradient(ix, iy - irisRy, ix, iy + irisRy);
    irisGrad.addColorStop(0, irisTone.deep);
    irisGrad.addColorStop(0.36, irisTone.base);
    irisGrad.addColorStop(0.76, irisTone.light);
    irisGrad.addColorStop(1, irisTone.rim);
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(ix, iy, irisRx, irisRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp lower luminous Ninja Saga crescent inside iris bottom
    ctx.fillStyle = irisTone.rim;
    ctx.globalAlpha = 0.78 + irisShimmer * 0.14;
    ctx.beginPath();
    ctx.ellipse(ix, iy + irisRy * 0.44, irisRx * 0.68, irisRy * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Clean upper shadow arc inside iris (classic Flash cel look)
    ctx.fillStyle = irisTone.deep;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(ix, iy - irisRy * 0.48, irisRx * 0.85, irisRy * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Bold dark central pupil
    ctx.fillStyle = '#0D0E18';
    ctx.beginPath();
    ctx.ellipse(
      ix + gazeShiftX * 0.12,
      iy + 0.15,
      irisRx * (prof.ringStyle === 'cat' ? 0.34 : 0.46),
      irisRy * (prof.ringStyle === 'cat' ? 0.64 : 0.48),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Crisp dark sumi limbal iris border ring
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.ellipse(ix, iy, irisRx, irisRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Painterly Sumi-E Crystalline Specular Highlights (angled anime diamond glint + crisp rim arc!)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(
      ix + irisRx * 0.36,
      iy - irisRy * 0.34,
      Math.max(1.25, irisRx * 0.33 + irisShimmer * 0.1),
      Math.max(0.95, irisRy * 0.24),
      -0.32,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.beginPath();
    ctx.arc(
      ix - irisRx * 0.32,
      iy + irisRy * 0.36,
      Math.max(0.7, irisRx * 0.17),
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();

    // 3. Bold Calligraphic Sumi-E Upper Eyelash Arch (sharp 19yo anime shounen brush stroke)
    ctx.fillStyle = INK;
    const lashW = (isFemale ? 3.1 : 2.75) * prof.lashBold;
    const outerWing = isFemale ? prof.wing * 1.2 : prof.wing * 0.72;
    ctx.beginPath();
    ctx.moveTo(-rx - (!isFar ? outerWing : 0.6), 0.5);
    ctx.bezierCurveTo(
      -rx * 0.55,
      -topArch - lashW * 0.9,
      rx * 0.52,
      -topArch - lashW * 0.95,
      rx + (isFar ? outerWing * 0.95 : 0.7),
      -0.8
    );
    ctx.bezierCurveTo(
      rx * 0.52,
      -topArch + 0.65,
      -rx * 0.48,
      -topArch + 0.75,
      -rx + 0.3,
      1.1
    );
    ctx.closePath();
    ctx.fill();

    // Sharp kunoichi outer sumi lash flicks
    if (isFemale) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      if (!isFar) {
        ctx.beginPath();
        ctx.moveTo(-rx - 0.4, -0.5);
        ctx.lineTo(-rx - 2.6, -2.3);
        ctx.moveTo(-rx + 0.3, -2.2);
        ctx.lineTo(-rx - 1.6, -4.1);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(rx + 0.3, -1.0);
        ctx.lineTo(rx + 2.2, -2.6);
        ctx.stroke();
      }
    }

    // Crisp sumi-e upper eyelid crease line
    ctx.strokeStyle = skin.ink;
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-rx * 0.62, -topArch - 1.5);
    ctx.quadraticCurveTo(0, -topArch - 2.7, rx * 0.62, -topArch - 1.5);
    ctx.stroke();

    // Crisp sumi-e lower eyelid line
    ctx.strokeStyle = INK;
    ctx.lineWidth = isFemale ? 1.55 : 1.35;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.68, openRy * 0.76);
    ctx.quadraticCurveTo(0, openRy * 1.02, rx * 0.68, openRy * 0.64);
    ctx.stroke();

    ctx.restore();
  };

  // Sharp 19-year-old Anime Shounen eye proportions (sleeker height than chibi Flash ovals!)
  const eyeRyNear = isFemale ? 5.3 : 4.85;
  const eyeRyFar = isFemale ? 5.0 : 4.55;
  drawNinjaSagaEye(-3.2, 3.2, 6.7, eyeRyNear, false);
  drawNinjaSagaEye(13.8, 2.8, 5.4, eyeRyFar, true);

  // Crisp full-opacity sumi-e eyebrows underneath bangs
  drawAnimeEyebrows(ctx, gender, style, hair, expression, 1);

  // Sculpted Sumi-E 19yo 3/4 Nose Bridge + Painterly Cast Shadow Triangle
  ctx.fillStyle = skin.shadow;
  ctx.globalAlpha = 0.56;
  ctx.beginPath();
  ctx.moveTo(7.4, 5.2);
  ctx.lineTo(9.8, 10.2);
  ctx.lineTo(6.6, 10.6);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.65;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(8.0, 5.6);
  ctx.lineTo(9.6, 9.9);
  ctx.lineTo(7.7, 10.6);
  ctx.stroke();

  // Beauty mark for style 4 female (Kunoichi Misterius)
  if (isFemale && style === 4) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-5.8, 12.2, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive Clean Vector Ninja Saga Mouth
  if (!hideMouth) {
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.95;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (expression === 'fierce') {
      ctx.fillStyle = '#881337';
      ctx.beginPath();
      ctx.moveTo(0.8, 14.4);
      ctx.quadraticCurveTo(6.2, 12.8, 11.4, 14.1);
      ctx.quadraticCurveTo(10.6, 18.8, 6.0, 19.0);
      ctx.quadraticCurveTo(1.6, 18.8, 0.8, 14.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F87171';
      ctx.beginPath();
      ctx.ellipse(6.1, 17.5, 3.0, 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(2.1, 14.0, 8.2, 2.0);
      ctx.stroke();
    } else if (expression === 'wince') {
      ctx.beginPath();
      ctx.moveTo(1.6, 16.6);
      ctx.quadraticCurveTo(4.0, 14.4, 6.4, 15.6);
      ctx.quadraticCurveTo(8.8, 14.4, 11.2, 16.6);
      ctx.stroke();
    } else if (expression === 'ko') {
      ctx.fillStyle = '#881337';
      ctx.beginPath();
      ctx.ellipse(6.0, 16.2, 2.9, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === 'proud' || prof.smile) {
      if (isFemale && (style === 0 || style === 2 || style === 4 || style === 7)) {
        ctx.fillStyle = 'rgba(244, 114, 144, 0.34)';
        ctx.beginPath();
        ctx.ellipse(6.2, 16.2, 4.0, 1.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(1.4, 14.8);
      ctx.quadraticCurveTo(6.3, 18.4, 11.2, 14.2);
      ctx.stroke();
      if (prof.fang) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(8.8, 15.1);
        ctx.lineTo(9.9, 17.4);
        ctx.lineTo(10.6, 14.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Classic cool Ninja Saga confident smirk / calm line
      ctx.beginPath();
      ctx.moveTo(1.8, 15.6);
      ctx.quadraticCurveTo(6.2, 16.5, 10.6, 14.8);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Draws Detailed Face Accessories cleanly calibrated to Ninja Saga 3/4 head coordinates.
 */
function drawFaceAccessory(
  ctx: CanvasRenderingContext2D,
  acc: FaceAccessoryType
): void {
  if (!acc || acc === 'tidak_ada') return;
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (acc === 'masker') {
    ctx.fillStyle = '#1E2434';
    ctx.beginPath();
    ctx.moveTo(-20.5, 8.2);
    ctx.quadraticCurveTo(6.2, 5.4, 21.8, 7.6);
    ctx.bezierCurveTo(20.6, 16.8, 14.2, 23.6, 4.6, 25.8);
    ctx.bezierCurveTo(-8.8, 25.2, -19.2, 18.6, -20.5, 8.2);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#111622';
    ctx.fillRect(-23, 6, 17, 24);
    ctx.restore();
    ctx.stroke();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(6.5, 6.8);
    ctx.lineTo(6.0, 24.4);
    ctx.moveTo(-10.5, 13.8);
    ctx.quadraticCurveTo(6, 11.4, 18.0, 13.0);
    ctx.moveTo(-8.5, 18.4);
    ctx.quadraticCurveTo(5, 17.2, 15.8, 18.2);
    ctx.stroke();
  } else if (acc === 'menpo_besi') {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(-19.5, 9.2);
    ctx.lineTo(7, 6.8);
    ctx.lineTo(21.2, 8.6);
    ctx.lineTo(15.6, 22.8);
    ctx.lineTo(4.6, 26.2);
    ctx.lineTo(-15.0, 20.6);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-22, 6, 17, 24);
    ctx.fillStyle = 'rgba(248,250,252,0.22)';
    ctx.fillRect(8, 7, 5, 18);
    ctx.restore();
    ctx.stroke();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-6, 16.2);
    ctx.lineTo(1.5, 19.4);
    ctx.lineTo(7.5, 15.6);
    ctx.lineTo(13.8, 18.8);
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(-11.5, 13.2, 1.55, 0, Math.PI * 2);
    ctx.arc(15.8, 13.2, 1.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (acc === 'pelindung_mata') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.9;
    ctx.beginPath();
    ctx.moveTo(-22.2, -3.5);
    ctx.lineTo(17.5, 10.4);
    ctx.stroke();
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.ellipse(-3.2, 3.4, 8.1, 6.8, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#52525B';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.ellipse(-3.2, 3.4, 5.8, 4.6, 0.14, 0, Math.PI * 2);
    ctx.stroke();
  } else if (acc === 'luka_mata') {
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-2.4, -7.8);
    ctx.lineTo(-4.2, 13.4);
    ctx.stroke();
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(-1.5, -6.8);
    ctx.lineTo(-3.3, 12.4);
    ctx.stroke();
  } else if (acc === 'luka_pipi') {
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-12.2, 9.2);
    ctx.lineTo(-4.6, 15.6);
    ctx.moveTo(-4.6, 9.2);
    ctx.lineTo(-12.2, 15.6);
    ctx.stroke();
  } else if (acc === 'tanda_klan') {
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 1.9;
    for (const dy of [9.6, 13.2]) {
      ctx.beginPath();
      ctx.moveTo(-14.2, dy);
      ctx.quadraticCurveTo(-9.8, dy - 1.2, -5.8, dy + 1.1);
      ctx.stroke();
    }
  } else if (acc === 'perban_hidung') {
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(1.2, 6.0, 11.4, 4.5, 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(4.8, 6.8, 4.2, 2.9);
  }

  ctx.restore();
}

/**
 * Draws Forehead Headband (Hitai-ate) with brushed steel engraved plate, rivets & twin fluttering ties.
 */
function drawHeadbandForehead(
  ctx: CanvasRenderingContext2D,
  style: HeadbandStyle,
  colorHex: string,
  bandWaveDeg: number
): void {
  if (style !== 'dahi' && style !== 'miring') return;
  const band = deriveCelTone(colorHex, '#C82318');

  ctx.save();
  if (style === 'miring') {
    ctx.rotate(-0.11);
    ctx.translate(0, -1.2);
  }

  // Twin fluttering Ninja Saga cloth ties streaming behind left temple
  ctx.save();
  ctx.translate(-23.2, -9.8);
  ctx.rotate(bandWaveDeg * 0.45 * RAD);
  ctx.fillStyle = band.deep;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.15;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.quadraticCurveTo(-13, 2, -22, 13);
  ctx.lineTo(-16, 16.5);
  ctx.quadraticCurveTo(-8, 7, 0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = band.base;
  ctx.beginPath();
  ctx.moveTo(0, -2.5);
  ctx.quadraticCurveTo(-15, -5, -27, 6);
  ctx.lineTo(-21, 11.2);
  ctx.quadraticCurveTo(-10, 3, 0, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Bold Ninja Saga cloth strap hugging upper forehead cleanly ABOVE eyebrows (y = -15.6..-7.4)
  ctx.fillStyle = band.base;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.35;
  ctx.beginPath();
  ctx.moveTo(-24.0, -12.2);
  ctx.quadraticCurveTo(2.0, -19.2, 23.2, -12.4);
  ctx.lineTo(23.2, -6.2);
  ctx.quadraticCurveTo(2.0, -12.0, -24.0, -5.8);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = band.shadow;
  ctx.fillRect(-26, -21, 19, 18);
  ctx.restore();
  ctx.stroke();

  // Gleaming brushed-steel Ninja Saga forehead plate with crisp dark ink outline
  const metalGrad = ctx.createLinearGradient(-2.4, -17.2, 18.2, -9.0);
  metalGrad.addColorStop(0, '#94A3B8');
  metalGrad.addColorStop(0.45, '#F8FAFC');
  metalGrad.addColorStop(0.68, '#CBD5E1');
  metalGrad.addColorStop(1, '#E2E8F0');
  ctx.fillStyle = metalGrad;
  ctx.beginPath();
  ctx.roundRect(-2.4, -17.0, 20.4, 8.2, 2.4);
  ctx.fill();
  ctx.stroke();

  // Crisp engraved shinobi village spiral crest + 4 metallic rivets
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.arc(7.8, -12.9, 2.35, 0.2, Math.PI * 1.82);
  ctx.lineTo(11.1, -14.2);
  ctx.stroke();

  ctx.fillStyle = INK;
  for (const [rx, ry] of [
    [0.0, -14.8],
    [0.0, -11.1],
    [15.6, -14.8],
    [15.6, -11.1],
  ] as const) {
    ctx.beginPath();
    ctx.arc(rx, ry, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws Neck Headband (when `headbandStyle === 'leher'`) locked directly onto the Collar Socket!
 */
function drawHeadbandNeck(ctx: CanvasRenderingContext2D, colorHex: string): void {
  const band = deriveCelTone(colorHex, '#C82318');
  ctx.save();
  ctx.fillStyle = band.base;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-12.5, -52.5, 25, 8.5, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(-3, -51.2, 13.5, 6, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-1, -50.2, 8, 1.5);
  ctx.restore();
}

/**
 * Draws crisp Ninja Saga springy top ahoge tufts & decorative kunoichi hairpins
 * (strictly outside the eye window so the face stays 100% clean!).
 */
function drawHairFlyawaysAndAhoge(
  ctx: CanvasRenderingContext2D,
  gender: Gender,
  idx: number,
  hair: CelTone,
  hairTip: CelTone | null,
  phys: HairPhysicsState,
  tucked: boolean
): void {
  const sp = phys.ahogeSpring;
  const bs = Math.max(-1.6, Math.min(1.6, phys.bangSway * 0.14));
  const tipInk = hairTip ? hairTip.ink : hair.ink;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Expressive spring-driven top Ahoge / loose crown tuft (hidden under hats)
  const hasAhoge =
    !tucked &&
    (gender === 'pria'
      ? idx === 0 || idx === 3 || idx === 4 || idx === 6 || idx === 8
      : idx === 1 || idx === 2 || idx === 4 || idx === 5 || idx === 8);

  if (hasAhoge) {
    ctx.save();
    ctx.translate(gender === 'pria' ? -2.0 : -1.2, -29.2);
    ctx.rotate(sp * 1.1 * RAD);
    ctx.fillStyle = hair.base;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.05;

    if (gender === 'pria' && (idx === 0 || idx === 4 || idx === 8)) {
      // Bold spiky Ninja Saga male ahoge tuft
      ctx.beginPath();
      ctx.moveTo(-2.8, 2.0);
      ctx.bezierCurveTo(-5.8, -5.8, 2.0, -12.0, 9.8 + sp * 0.16, -9.5);
      ctx.bezierCurveTo(3.8, -7.2, 1.0, -2.8, 2.6, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Classic curved Ninja Saga anime ahoge strand
      ctx.beginPath();
      ctx.moveTo(-2.0, 2.0);
      ctx.bezierCurveTo(-5.0, -6.2, 3.4, -12.5, 10.6 + sp * 0.2, -7.6);
      ctx.bezierCurveTo(4.4, -8.5, 0.6, -3.5, 1.8, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Subtle outer cheek flyaway wisps strictly outside face outline
  ctx.strokeStyle = tipInk;
  ctx.lineWidth = 1.15;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.moveTo(-21.0, 7.5);
  ctx.quadraticCurveTo(-24.8 + bs * 0.5, 13.5, -22.2 + bs * 0.85, 19.5);
  if (!tucked) {
    ctx.moveTo(-13.5, -28.0);
    ctx.quadraticCurveTo(-20.5 + sp * 0.12, -31.2, -25.2 + sp * 0.2, -26.4);
  }
  ctx.stroke();

  // 3. Signature floral hair clip on W9 (Kuncir Samping)
  if (gender === 'wanita' && idx === 8 && !tucked) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.roundRect(-19.5, -13.2, 8.6, 3.4, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(-17.8, -11.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Helper: Renders a single sculpted Sumi-E Painterly anime hair lock clump
 * (bold calligraphic sumi-ink outline, 2-tier cel shadow wash, subtle painterly sheen,
 * optional ombre tip, and dual calligraphic interior ink strand strokes).
 */
function drawNinjaSagaLockClump(
  ctx: CanvasRenderingContext2D,
  tracePath: () => void,
  hair: CelTone,
  hairTip: CelTone | null,
  gradY0: number,
  gradY1: number,
  shadedSide: 'left' | 'none' | 'right' = 'none',
  groove?: [number, number, number, number, number, number]
): void {
  tracePath();
  ctx.fillStyle = buildHairFillGradient(ctx, -4, gradY0, 4, gradY1, hair, hairTip, false);
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Rich 2-tier sumi-e painterly shadow wash
  if (shadedSide === 'left') {
    ctx.fillStyle = hair.shadow;
    ctx.globalAlpha = hairTip ? 0.56 : 0.9;
    ctx.fillRect(-36, gradY0 - 6, 23, gradY1 - gradY0 + 18);
    ctx.fillStyle = hair.deep;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(-36, gradY0 - 6, 13, gradY1 - gradY0 + 18);
    ctx.globalAlpha = 1;
  } else if (shadedSide === 'right') {
    ctx.fillStyle = hair.shadow;
    ctx.globalAlpha = hairTip ? 0.45 : 0.76;
    ctx.fillRect(14, gradY0 - 6, 18, gradY1 - gradY0 + 18);
    ctx.globalAlpha = 1;
  }
  // Subtle painterly hair sheen ribbon across upper-mid clump
  const sheenY = gradY0 + (gradY1 - gradY0) * 0.32;
  ctx.fillStyle = hair.light;
  ctx.globalAlpha = 0.26;
  ctx.fillRect(-34, sheenY - 2.2, 68, 3.6);
  ctx.globalAlpha = 1;

  if (hairTip) {
    const tipWash = ctx.createLinearGradient(0, gradY0 + (gradY1 - gradY0) * 0.42, 0, gradY1 + 2);
    tipWash.addColorStop(0, 'rgba(0,0,0,0)');
    tipWash.addColorStop(0.62, hairTip.base);
    tipWash.addColorStop(1, hairTip.light);
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = tipWash;
    ctx.fillRect(-38, gradY0, 76, gradY1 - gradY0 + 12);
    ctx.globalAlpha = 1;
  }
  if (groove) {
    // Primary calligraphic sumi-e interior strand stroke + companion hair highlight line
    ctx.strokeStyle = INK;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(groove[0], groove[1]);
    ctx.quadraticCurveTo(groove[2], groove[3], groove[4], groove[5]);
    ctx.stroke();

    ctx.strokeStyle = hair.light;
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(groove[0] + 1.5, groove[1] + 0.5);
    ctx.quadraticCurveTo(groove[2] + 1.4, groove[3], groove[4] + 0.8, groove[5] - 1.2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

/**
 * Hair Front STAGE A — Ninja Saga Klasik Remastered Cranial Crown Dome + Outer Side-Locks (Yoko-gami).
 * Drawn BEFORE the Forehead Headband so the Hitai-ate wraps cleanly over the cranial hairline & side-locks!
 * Strictly leaves BOTH Eye Windows (x in [-10.2, +3.8] and [+8.2, +19.4], y >= -3.5) 100% OPEN!
 */
function drawHairFrontBaseLayer(
  ctx: CanvasRenderingContext2D,
  gender: Gender,
  hairStyle: number,
  hair: CelTone,
  hairTip: CelTone | null,
  phys: HairPhysicsState,
  tucked: boolean,
  hasForeheadBand: boolean,
  rimColor: string
): void {
  const idx = Math.abs(Math.floor(hairStyle || 0)) % 10;
  const crownTopY = tucked ? -22.2 : -31.4;
  const bs = Math.max(-1.6, Math.min(1.6, phys.bangSway * 0.14));
  const sp = phys.ahogeSpring * 0.13;

  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.45;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Cranial Crown Mass (distinct Ninja Saga top silhouette per hairstyle, ending cleanly at upper forehead y ≈ -12..-14)
  const traceCrownPath = () => {
    ctx.beginPath();
    if (gender === 'pria' && !tucked && (idx === 0 || idx === 3 || idx === 4 || idx === 8)) {
      if (idx === 0) {
        // P1 Runcing Genin — iconic classic Ninja Saga protagonist multi-spike crown!
        ctx.moveTo(-24.8, -5.8);
        ctx.bezierCurveTo(-28.0, -16.0, -26.5, -24.0, -32.8 - sp * 0.25, -31.5);
        ctx.quadraticCurveTo(-21.0, -29.8, -14.2, -27.2);
        ctx.quadraticCurveTo(-11.5, -36.5, -3.5 - sp * 0.2, -40.2);
        ctx.quadraticCurveTo(3.2, -33.8, 8.2, -28.0);
        ctx.quadraticCurveTo(15.6, -34.2, 23.2 + sp * 0.2, -34.6);
        ctx.bezierCurveTo(24.6, -24.5, 25.8, -15.5, 23.8, -8.0);
      } else if (idx === 3) {
        // P4 Kilat Jounin — sharp radiating lightning spikes!
        ctx.moveTo(-24.8, -6.0);
        ctx.lineTo(-34.0 - sp * 0.25, -25.5);
        ctx.lineTo(-21.2, -25.8);
        ctx.lineTo(-22.5 - sp * 0.2, -39.5);
        ctx.lineTo(-8.0, -28.8);
        ctx.lineTo(1.5 - sp * 0.15, -42.0);
        ctx.lineTo(10.8, -28.8);
        ctx.lineTo(24.8 + sp * 0.22, -35.8);
        ctx.lineTo(21.4, -22.2);
        ctx.lineTo(27.8 + sp * 0.18, -16.5);
        ctx.lineTo(23.8, -8.2);
      } else if (idx === 4) {
        // P5 Serigala Liar — wild windswept spiky wolf crown
        ctx.moveTo(-25.0, -5.5);
        ctx.bezierCurveTo(-28.2, -15.0, -27.2, -23.0, -35.2 - sp * 0.3, -29.2);
        ctx.quadraticCurveTo(-22.8, -29.2, -13.4, -26.8);
        ctx.quadraticCurveTo(-9.0, -36.5, -1.6 - sp * 0.2, -40.5);
        ctx.quadraticCurveTo(6.0, -33.5, 11.4, -27.0);
        ctx.quadraticCurveTo(20.0, -31.8, 28.0 + sp * 0.25, -29.8);
        ctx.bezierCurveTo(25.8, -20.5, 25.4, -12.5, 23.8, -7.8);
      } else {
        // P9 Surya Kage — majestic thick layered Kage flame-lion mane crown!
        ctx.moveTo(-25.2, -5.8);
        ctx.bezierCurveTo(-29.5, -15.5, -29.2, -25.5, -36.5 - sp * 0.3, -33.2);
        ctx.quadraticCurveTo(-23.0, -31.8, -14.2, -28.2);
        ctx.quadraticCurveTo(-9.8, -38.8, -1.8 - sp * 0.2, -42.2);
        ctx.quadraticCurveTo(6.4, -34.8, 12.2, -28.0);
        ctx.quadraticCurveTo(20.8, -34.2, 29.0 + sp * 0.25, -32.2);
        ctx.bezierCurveTo(27.2, -21.5, 26.8, -13.0, 24.4, -7.6);
      }
    } else if (gender === 'pria' && idx === 9 && !tucked) {
      // P10 Cepak ANBU — crisp close-cropped jagged tactical crown
      ctx.moveTo(-23.8, -6.2);
      ctx.lineTo(-27.2, -16.8);
      ctx.lineTo(-21.8, -21.0);
      ctx.lineTo(-17.8, -30.5);
      ctx.lineTo(-9.2, -27.2);
      ctx.lineTo(-1.0, -33.0);
      ctx.lineTo(7.4, -27.6);
      ctx.lineTo(15.6, -30.8);
      ctx.lineTo(20.5, -21.2);
      ctx.lineTo(25.2, -16.0);
      ctx.lineTo(23.4, -8.5);
    } else {
      // Lush classic rounded Ninja Saga Flash-vector crown dome (for all female + sleek male styles)
      const domeTop = tucked ? -22.5 : gender === 'wanita' ? -32.0 : -31.2;
      ctx.moveTo(-24.6, -5.8);
      ctx.bezierCurveTo(-27.6, domeTop + 1.8, 19.6, domeTop - 2.2, 24.0, -8.6);
    }
    // Smooth cranial hairline underside sweeping safely across upper forehead (y ≈ -11..-13)
    ctx.quadraticCurveTo(11.0, -14.8, -1.5, -13.6);
    ctx.quadraticCurveTo(-13.5, -12.4, -24.6, -5.8);
    ctx.closePath();
  };

  traceCrownPath();
  ctx.fillStyle = buildHairFillGradient(ctx, -6, crownTopY, 4, -8, hair, null, false);
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Clean 2-tone Flash cel shadow on left hemisphere of crown
  ctx.fillStyle = hair.shadow;
  ctx.beginPath();
  ctx.moveTo(-40, -48);
  ctx.lineTo(-11, -48);
  ctx.quadraticCurveTo(-16, -22, -11, -2);
  ctx.lineTo(-40, -2);
  ctx.closePath();
  ctx.fill();

  // Layered Sumi-E Painterly Crown Luster (organic ukiyo-e hair sheen, zero plastic Flash stickers!)
  if (!tucked) {
    // Deep sumi root crown shadow
    ctx.fillStyle = hair.deep;
    ctx.globalAlpha = 0.34;
    ctx.beginPath();
    ctx.ellipse(-2, crownTopY + 3.5, 16, 4.5, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Soft feathered painterly sheen band
    ctx.fillStyle = hair.light;
    ctx.globalAlpha = 0.56;
    ctx.beginPath();
    ctx.moveTo(-16.5, -19.5);
    ctx.quadraticCurveTo(-1.0, -26.2, 16.5, -20.2);
    ctx.lineTo(17.8, -17.4);
    ctx.quadraticCurveTo(10.5, -20.4, 5.2, -18.8);
    ctx.lineTo(2.4, -21.4);
    ctx.lineTo(-2.5, -19.0);
    ctx.lineTo(-6.2, -20.8);
    ctx.quadraticCurveTo(-11.4, -19.0, -15.6, -16.8);
    ctx.closePath();
    ctx.fill();

    // Crisp broken calligraphic ink hair-part strokes cutting across the sheen
    ctx.strokeStyle = INK;
    ctx.globalAlpha = 0.36;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-6.5, -25.5);
    ctx.quadraticCurveTo(-5.0, -20.5, -7.2, -15.2);
    ctx.moveTo(4.2, -26.0);
    ctx.quadraticCurveTo(6.2, -21.0, 5.6, -15.6);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.ellipse(6.2, -21.8, 3.8, 1.0, -0.1, 0, Math.PI * 2);
    ctx.ellipse(-7.8, -20.4, 2.1, 0.85, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Crisp subtle top-right studio rim highlight
  ctx.strokeStyle = rimColor;
  ctx.globalAlpha = 0.56;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(4, crownTopY + 1.8);
  ctx.bezierCurveTo(18, crownTopY + 5.2, 23.8, -18, 23.6, -8.5);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.75;
  ctx.stroke();

  // 2. Outer Face-Framing Side-Locks (Yoko-gami) — STRICTLY OUTSIDE BOTH EYE WINDOWS!
  // Left lock stays <= -11.4 (hugs left temple/ear/cheek); Right lock stays >= +19.2 (far cheek edge)
  const leftSideLen =
    gender === 'pria'
      ? idx === 2
        ? 25.5
        : idx === 4 || idx === 8
        ? 21.0
        : idx === 1 || idx === 6 || idx === 7
        ? 17.5
        : idx === 9
        ? 9.5
        : 14.5
      : idx === 1
      ? 26.8
      : idx === 6 || idx === 8
      ? 26.2
      : idx === 0 || idx === 4 || idx === 7
      ? 24.0
      : idx === 9
      ? 14.0
      : 20.5;

  const isHimeCut = gender === 'wanita' && idx === 1;
  const isBobCup = gender === 'wanita' && idx === 4;
  const isWavy = gender === 'wanita' && idx === 6;

  // Left Cheek Side-Lock (anchored cleanly at x = -24.4..-12.6, curves gracefully beside ear & cheek)
  drawNinjaSagaLockClump(
    ctx,
    () => {
      ctx.beginPath();
      ctx.moveTo(-24.4, -10.0);
      ctx.lineTo(-13.2, -10.8);
      if (isHimeCut) {
        // Royal straight blunt Hime cheek lock (strictly outside eye!)
        ctx.quadraticCurveTo(-13.4 + bs * 0.4, 8.0, -14.2 + bs, leftSideLen);
        ctx.lineTo(-22.4 + bs, leftSideLen + 1.4);
        ctx.bezierCurveTo(-24.8 + bs * 0.35, 13.0, -25.4, 2.0, -24.4, -10.0);
      } else if (isBobCup) {
        // Voluminous inward-cupping Ninja Saga bob framing the jaw
        ctx.quadraticCurveTo(-13.2 + bs * 0.35, 10.0, -13.6 + bs, leftSideLen);
        ctx.bezierCurveTo(-21.8 + bs * 0.45, leftSideLen - 2.0, -26.2, 10.5, -24.4, -10.0);
      } else if (isWavy) {
        // Graceful S-wave cheek tendril
        ctx.bezierCurveTo(-12.2 + bs * 0.35, 6.0, -17.6 + bs * 0.65, 15.0, -15.4 + bs, leftSideLen);
        ctx.bezierCurveTo(-22.5 + bs * 0.4, 18.0, -25.6, 5.0, -24.4, -10.0);
      } else {
        // Tapered Ninja Saga side-lock framing cheek cleanly
        ctx.quadraticCurveTo(-14.2 + bs * 0.4, leftSideLen * 0.42, -16.8 + bs, leftSideLen);
        ctx.bezierCurveTo(-22.6 + bs * 0.35, leftSideLen * 0.58, -25.4, 2.0, -24.4, -10.0);
      }
      ctx.closePath();
    },
    hair,
    hairTip,
    -11,
    leftSideLen,
    'left',
    [-19.2, -4, -20.0, leftSideLen * 0.4, -18.0 + bs * 0.6, leftSideLen * 0.78]
  );

  // Far-Right Cheek Side-Lock (only for styles with right cheek framing, strictly at x >= +19.2 outside far eye!)
  const hasLongRightLock =
    (gender === 'pria' && (idx === 2 || idx === 6 || idx === 7 || idx === 8)) ||
    (gender === 'wanita' && idx !== 9);

  if (hasLongRightLock) {
    const rightLen =
      isHimeCut
        ? 21.5
        : isWavy
        ? 22.0
        : gender === 'pria' && idx === 2
        ? 20.5
        : gender === 'pria' && idx === 7
        ? 18.5
        : gender === 'wanita' && (idx === 0 || idx === 4 || idx === 7)
        ? 19.5
        : 14.5;

    drawNinjaSagaLockClump(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(19.6, -10.6);
        ctx.lineTo(24.0, -9.2);
        if (isHimeCut) {
          ctx.bezierCurveTo(25.6, 1.5, 25.0 + bs * 0.4, 11.5, 24.0 + bs, rightLen);
          ctx.lineTo(19.6 + bs, rightLen + 1.2);
          ctx.quadraticCurveTo(20.2, 6.0, 19.6, -10.6);
        } else {
          ctx.bezierCurveTo(25.8, 0.5, 25.2 + bs * 0.45, rightLen * 0.62, 20.6 + bs, rightLen);
          ctx.quadraticCurveTo(21.2, rightLen * 0.45, 19.6, -10.6);
        }
        ctx.closePath();
      },
      hair,
      hairTip,
      -11,
      rightLen,
      'none'
    );
  }

  // 3. Soft Forehead Cast Shadow (strictly clipped above y = -4.8 so eyeballs stay 100% bright & clear!)
  if (!hasForeheadBand) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-24, -22, 48, 17.2); // hard bottom clip at y = -4.8 (well above upper lashes!)
    ctx.clip();
    ctx.fillStyle = 'rgba(34, 20, 44, 0.16)';
    ctx.beginPath();
    ctx.moveTo(-22, -12);
    ctx.quadraticCurveTo(2, -3.5, 22, -11.5);
    ctx.lineTo(22, -18);
    ctx.lineTo(-22, -18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Hair Front STAGE B — Sculpted Layered Ninja Saga Bang Clumps (Big -> Medium -> Fine).
 * Drawn AFTER Forehead Headband so 3-4 crisp tapered bang tips drape naturally IN FRONT
 * of the Hitai-ate strap/plate edges while enforcing the 100% OPEN EYE-WINDOW INVARIANT:
 *  - Across Near Eye (x in [-10.0, +3.8]) & Far Eye (x in [+8.2, +19.4]): ALL tips stop at y <= -4.4!
 *  - Only a slender, pointed center nose-bridge accent (x in [+4.8, +7.6]) may dip to y = -1.6..+0.4!
 */
function drawHairFrontBangsLayer(
  ctx: CanvasRenderingContext2D,
  gender: Gender,
  hairStyle: number,
  hair: CelTone,
  hairTip: CelTone | null,
  phys: HairPhysicsState,
  tucked: boolean,
  hasForeheadBand: boolean
): void {
  const idx = Math.abs(Math.floor(hairStyle || 0)) % 10;
  // Strictly bounded gentle horizontal sway so bangs NEVER drift onto pupils during run/attack!
  const bs = Math.max(-1.6, Math.min(1.6, phys.bangSway * 0.14));

  ctx.save();

  // Helper to draw a crisp tapered Ninja Saga bang clump radiating from the upper hairline/part
  const drawBangClump = (
    xL: number,
    xR: number,
    rootY: number,
    tipX: number,
    tipY: number,
    curveBias: number,
    shaded: 'left' | 'none' | 'right' = 'none'
  ) => {
    const midX = (xL + xR) * 0.5;
    drawNinjaSagaLockClump(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(xL, rootY);
        ctx.quadraticCurveTo(midX, rootY - 2.6, xR, rootY);
        ctx.quadraticCurveTo(
          xR + curveBias + bs * 0.45,
          (rootY + tipY) * 0.54,
          tipX + bs,
          tipY
        );
        ctx.quadraticCurveTo(
          xL + curveBias * 0.72 + bs * 0.35,
          (rootY + tipY) * 0.54,
          xL,
          rootY
        );
        ctx.closePath();
      },
      hair,
      hairTip,
      rootY - 3,
      tipY + 1,
      shaded,
      [midX, rootY + 1.0, midX + curveBias * 0.55, (rootY + tipY) * 0.52, tipX + bs * 0.75, tipY - 2.2]
    );
  };

  // When forehead headband is worn, raise roots neatly above the top band edge (y = -18.5)
  // and keep the central metal emblem cleanly legible while draping sharp side/center bangs in front!
  const rY = hasForeheadBand ? -18.2 : -17.4;

  if (gender === 'pria') {
    if (idx === 0) {
      // P1 Runcing Genin — iconic Ninja Saga heroic 4-clump spiky bangs + slender center miken tip
      drawBangClump(-16.2, -6.2, rY + 2.0, -10.8, -4.6, -2.4, 'left');
      drawBangClump(10.8, 21.0, rY + 1.5, 17.6, -4.8, 2.2, 'none');
      if (!hasForeheadBand) {
        drawBangClump(-7.6, 2.8, rY - 0.6, -2.8, -5.2, -1.2, 'none');
        drawBangClump(5.0, 14.8, rY - 0.4, 11.4, -5.2, 1.4, 'none');
      } else {
        // Framed bangs parting slightly around the gleaming metal emblem!
        drawBangClump(-8.6, 0.2, rY - 0.4, -4.8, -5.6, -1.0, 'none');
        drawBangClump(11.4, 19.6, rY + 0.4, 15.8, -5.8, 1.2, 'none');
      }
      // Signature slender center inter-eye nose-bridge lock (strictly in safe gap x ≈ 6.0!)
      drawBangClump(1.6, 8.6, rY - 0.8, 5.8, -0.6, 0.8, 'none');
    } else if (idx === 1) {
      // P2 Kuncir Samurai — sleek pulled-back forehead with 2 sharp samurai framing wisps
      drawBangClump(-17.0, -8.8, rY + 2.2, -12.6, -4.4, -2.0, 'left');
      drawBangClump(13.8, 21.4, rY + 1.8, 19.0, -4.8, 1.8, 'none');
      drawBangClump(2.8, 8.2, rY - 0.6, 6.2, -1.4, 0.6, 'none');
    } else if (idx === 2) {
      // P3 Tersapu Angin — calm parted curtain bangs curving cleanly above both brows
      drawBangClump(-16.8, -5.8, rY + 1.4, -11.4, -4.4, -2.6, 'left');
      drawBangClump(10.4, 21.0, rY + 1.2, 17.8, -4.6, 2.5, 'none');
      drawBangClump(-6.4, 3.2, rY - 0.6, -2.2, -5.0, -1.6, 'none');
      if (!hasForeheadBand) {
        drawBangClump(4.8, 13.8, rY - 0.6, 11.2, -5.0, 1.8, 'none');
      }
      drawBangClump(3.2, 7.6, rY - 0.8, 6.0, -1.0, 0.4, 'none');
    } else if (idx === 3) {
      // P4 Kilat Jounin — bold jagged Ninja Saga lightning spikes above brow line
      drawBangClump(-17.0, -6.5, rY + 1.6, -11.6, -4.2, -2.5, 'left');
      drawBangClump(11.6, 21.8, rY + 1.4, 18.8, -4.4, 2.4, 'none');
      drawBangClump(-7.2, 1.8, rY - 0.6, -2.8, -4.8, -0.8, 'none');
      if (!hasForeheadBand) {
        drawBangClump(6.8, 15.2, rY - 0.2, 12.6, -4.8, 1.4, 'none');
      }
      drawBangClump(2.0, 8.8, rY - 0.8, 6.0, 0.2, 0.6, 'none');
    } else if (idx === 4) {
      // P5 Serigala Liar — energetic wide swept spikes + open expressive brow zone
      drawBangClump(-17.4, -6.4, rY + 1.8, -12.2, -4.2, -3.0, 'left');
      drawBangClump(11.2, 21.8, rY + 1.4, 18.6, -4.4, 2.8, 'none');
      if (!hasForeheadBand) {
        drawBangClump(-7.4, 2.4, rY - 0.5, -3.4, -5.0, -1.5, 'none');
        drawBangClump(6.0, 14.8, rY - 0.4, 12.2, -5.0, 1.8, 'none');
      }
      drawBangClump(2.2, 8.8, rY - 0.8, 6.1, -0.2, 0.7, 'none');
    } else if (idx === 5) {
      // P6 Belah Rapi Elit — aristocratic open forehead with 1 sleek center-right drop strand
      drawBangClump(-16.6, -8.2, rY + 2.0, -12.4, -4.8, -2.0, 'left');
      drawBangClump(13.0, 21.2, rY + 1.8, 18.6, -5.2, 1.8, 'none');
      drawBangClump(2.8, 8.6, rY - 0.8, 6.2, -0.4, 0.9, 'none');
    } else if (idx === 6) {
      // P7 Jambul Tengah — clean modern Ninja Saga center-parted curtain locks framing temples
      drawBangClump(-16.8, -5.6, rY + 1.6, -11.6, -4.2, -2.8, 'left');
      drawBangClump(10.6, 21.2, rY + 1.4, 18.2, -4.2, 2.8, 'none');
      drawBangClump(-6.6, 2.6, rY - 0.5, -3.6, -5.2, -2.2, 'none');
      drawBangClump(5.2, 14.4, rY - 0.5, 13.0, -5.2, 2.4, 'none');
    } else if (idx === 7) {
      // P8 Sapu Bayangan — dramatic asymmetrical sweep curving cleanly AROUND outer right eye!
      drawBangClump(-16.8, -6.2, rY + 1.8, -11.4, -4.4, -2.0, 'left');
      drawBangClump(-7.6, 3.6, rY - 0.6, -1.6, -5.0, 2.2, 'none');
      // Long sweeping shadow lock curving gracefully across upper brow into far-right temple (x = 19.8, 100% clear of right pupil!)
      drawBangClump(2.6, 15.8, rY - 0.6, 19.6, -3.6, 4.6, 'none');
      drawBangClump(3.2, 8.2, rY - 0.6, 6.3, -0.4, 1.2, 'none');
    } else if (idx === 8) {
      // P9 Surya Kage — bold heroic Kage swept flame bangs crowning open brow
      drawBangClump(-17.4, -6.2, rY + 1.6, -12.0, -4.4, -2.8, 'left');
      drawBangClump(11.4, 22.0, rY + 1.4, 19.0, -4.4, 2.8, 'none');
      if (!hasForeheadBand) {
        drawBangClump(-7.2, 2.8, rY - 0.6, -3.0, -5.2, -1.4, 'none');
        drawBangClump(6.0, 15.2, rY - 0.5, 12.6, -5.2, 1.8, 'none');
      }
      drawBangClump(2.0, 8.8, rY - 0.9, 6.0, -0.4, 0.6, 'none');
    } else {
      // P10 Cepak ANBU — crisp short tactical saw-tufts high on forehead
      drawBangClump(-15.8, -7.2, rY + 2.4, -11.4, -6.8, -1.2, 'left');
      drawBangClump(-7.8, 0.8, rY + 0.8, -3.6, -7.2, -0.4, 'none');
      if (!hasForeheadBand) {
        drawBangClump(0.2, 8.6, rY + 0.4, 4.8, -6.8, 0.4, 'none');
        drawBangClump(8.0, 16.4, rY + 0.8, 12.6, -7.0, 0.8, 'none');
      } else {
        drawBangClump(1.8, 7.6, rY + 0.6, 5.4, -6.4, 0.4, 'none');
      }
      drawBangClump(13.8, 21.0, rY + 2.0, 18.2, -6.8, 1.2, 'none');
    }
  } else {
    // 10 ICONIC NINJA SAGA FEMALE HAIRSTYLES (100% OPEN EYES, SOFT FEATHERED VECTOR BANGS)
    if (idx === 1) {
      // W2 Hime Klasik — crisp feathered straight Hime bangs stopping cleanly ABOVE upper lashes (y = -5.4)!
      drawNinjaSagaLockClump(
        ctx,
        () => {
          ctx.beginPath();
          ctx.moveTo(-16.2, rY + 1.2);
          ctx.quadraticCurveTo(2.0, rY - 3.0, 20.6, rY + 0.8);
          ctx.lineTo(19.6 + bs * 0.5, -5.4);
          ctx.quadraticCurveTo(13.5, -5.0, 8.4 + bs * 0.4, -5.2);
          ctx.lineTo(6.2 + bs * 0.5, -9.2); // classic soft anime forehead breath-notch!
          ctx.lineTo(3.8 + bs * 0.4, -5.2);
          ctx.quadraticCurveTo(-4.0, -5.0, -11.6 + bs * 0.5, -5.0);
          ctx.quadraticCurveTo(-14.6, -9.5, -16.2, rY + 1.2);
          ctx.closePath();
        },
        hair,
        hairTip,
        rY - 2,
        -4.5,
        'left',
        [-3.5, rY + 2.0, -3.8, -10.5, -3.4 + bs * 0.4, -6.2]
      );
      if (hasForeheadBand) {
        // Light thin wisps framing either side of the metal plate cleanly
        drawBangClump(-16.0, -9.6, rY + 1.8, -12.4, -4.6, -1.6, 'left');
        drawBangClump(13.8, 20.6, rY + 1.6, 18.4, -4.8, 1.4, 'none');
      }
    } else if (idx === 0 || idx === 7) {
      // W1 Sanggul Kunoichi & W8 Setengah Ikat — graceful parted kunoichi bangs + delicate center tip
      drawBangClump(-16.6, -6.0, rY + 1.6, -11.6, -4.5, -2.6, 'left');
      drawBangClump(10.8, 21.0, rY + 1.4, 18.2, -4.6, 2.4, 'none');
      if (!hasForeheadBand) {
        drawBangClump(-6.8, 2.8, rY - 0.6, -3.0, -5.4, -1.8, 'none');
        drawBangClump(5.4, 14.4, rY - 0.6, 12.2, -5.4, 1.8, 'none');
      }
      drawBangClump(2.6, 8.2, rY - 0.8, 6.0, -1.2, 0.5, 'none');
    } else if (idx === 2 || idx === 5) {
      // W3 Kuncir Kuda & W6 Kuncir Kembar — bouncy energetic Ninja Saga bangs!
      drawBangClump(-16.8, -6.2, rY + 1.6, -11.6, -4.4, -2.4, 'left');
      drawBangClump(11.0, 21.0, rY + 1.4, 18.2, -4.6, 2.2, 'none');
      if (!hasForeheadBand) {
        drawBangClump(-7.0, 2.4, rY - 0.6, -2.6, -5.0, -1.2, 'none');
        drawBangClump(5.6, 14.6, rY - 0.5, 12.0, -5.0, 1.4, 'none');
      } else {
        drawBangClump(-8.4, -0.4, rY - 0.4, -4.4, -5.5, -1.0, 'none');
        drawBangClump(11.8, 19.6, rY + 0.2, 16.0, -5.6, 1.2, 'none');
      }
      drawBangClump(2.4, 8.4, rY - 0.8, 5.9, -0.4, 0.6, 'none');
    } else if (idx === 3) {
      // W4 Kepang Sakura — sweet lush curved bangs framing open sparkling eyes
      drawBangClump(-16.8, -6.2, rY + 1.4, -11.8, -4.5, -2.4, 'left');
      drawBangClump(10.8, 21.0, rY + 1.2, 18.0, -4.6, 2.4, 'none');
      if (!hasForeheadBand) {
        drawBangClump(-6.8, 2.4, rY - 0.6, -2.8, -5.0, -1.4, 'none');
        drawBangClump(5.4, 14.4, rY - 0.6, 11.8, -5.0, 1.6, 'none');
      }
      drawBangClump(2.4, 8.4, rY - 0.8, 6.0, -0.8, 0.4, 'none');
    } else if (idx === 4) {
      // W5 Bob Kunoichi — clean rounded Ninja Saga bob fringe right above brows
      drawBangClump(-16.6, -6.4, rY + 1.6, -11.6, -4.8, -2.2, 'left');
      drawBangClump(11.0, 20.8, rY + 1.4, 18.0, -5.0, 2.0, 'none');
      if (!hasForeheadBand) {
        drawBangClump(-6.8, 2.6, rY - 0.6, -2.4, -5.4, -1.0, 'none');
        drawBangClump(5.0, 14.2, rY - 0.6, 11.4, -5.4, 1.2, 'none');
      }
      drawBangClump(2.8, 8.0, rY - 0.8, 5.8, -1.6, 0.3, 'none');
    } else if (idx === 6 || idx === 8) {
      // W7 Ombak Panjang & W9 Kuncir Samping — elegant side-swept diagonal fringe curving cleanly above eyes
      drawBangClump(-16.6, -5.4, rY + 1.6, -11.8, -4.4, -2.8, 'left');
      drawBangClump(-6.6, 4.4, rY - 0.6, -2.4, -5.2, -2.4, 'none');
      drawBangClump(4.0, 15.6, rY - 0.6, 14.6, -5.2, 3.2, 'none');
      drawBangClump(13.0, 21.0, rY + 1.4, 18.8, -4.6, 2.2, 'none');
      drawBangClump(2.8, 8.0, rY - 0.8, 6.1, -1.2, 0.8, 'none');
    } else {
      // W10 Pixie Kunoichi — agile feathered short pixie fringe high and crisp
      drawBangClump(-16.2, -6.8, rY + 2.0, -11.6, -5.4, -1.8, 'left');
      drawBangClump(-7.4, 1.8, rY + 0.2, -3.0, -5.8, -0.8, 'none');
      if (!hasForeheadBand) {
        drawBangClump(5.4, 14.4, rY + 0.2, 11.8, -5.8, 1.2, 'none');
      }
      drawBangClump(12.2, 20.8, rY + 1.8, 18.4, -5.4, 1.8, 'none');
      drawBangClump(2.2, 8.2, rY - 0.4, 5.9, -1.4, 0.6, 'none');
    }
  }

  // Springy Ninja Saga top Ahoge, outer cheek flyaways & W9 floral pin
  drawHairFlyawaysAndAhoge(ctx, gender, idx, hair, hairTip, phys, tucked);

  ctx.restore();
}

/**
 * Draws HD Headgear (Topi Ronin, Topeng ANBU, Helm Samurai, Tudung, Tanduk Oni, Helm Tenno, Topi Kage).
 */
function drawHeadgearLayer(
  ctx: CanvasRenderingContext2D,
  headgear: HeadgearType,
  rimColor: string
): void {
  if (!headgear || headgear === 'tidak_ada') return;

  // Prefer newly generated 3/4 CAS rigid headgear sprite mounted to Head_Socket
  const casHeadgear = getCasHeadgearSpriteSync(headgear);
  if (casHeadgear) {
    const { sprite, spec } = casHeadgear;
    ctx.save();
    ctx.translate(spec.offsetX, spec.offsetY);
    if (spec.baseRotateDeg) {
      ctx.rotate(spec.baseRotateDeg * RAD);
    }
    const scale = spec.rigWidthPx / Math.max(1, sprite.width);
    const dw = sprite.width * scale;
    const dh = sprite.height * scale;
    ctx.drawImage(sprite.canvas, -spec.anchorX * dw, -spec.anchorY * dh, dw, dh);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.25;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (headgear === 'topi_ronin') {
    // Inner shadowed underside of woven kasa hat
    ctx.fillStyle = '#5C3A1B';
    ctx.beginPath();
    ctx.ellipse(1, -10, 42, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Conical bamboo kasa dome with gradient & weave rings
    const hatGrad = ctx.createLinearGradient(-34, -22, 30, -10);
    hatGrad.addColorStop(0, '#B08543');
    hatGrad.addColorStop(0.6, '#DFB974');
    hatGrad.addColorStop(1, '#F3D8A0');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.moveTo(-43, -10);
    ctx.quadraticCurveTo(0, -42, 45, -10);
    ctx.quadraticCurveTo(2, -3, -43, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Woven bamboo ribs + crimson chin cord
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.45;
    for (const ry of [-15, -21, -27]) {
      const span = ry === -15 ? 29 : ry === -21 ? 19 : 9;
      ctx.beginPath();
      ctx.moveTo(-span, ry);
      ctx.quadraticCurveTo(0, ry - 4.5, span + 1, ry);
      ctx.stroke();
    }
    ctx.strokeStyle = rimColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -28);
    ctx.quadraticCurveTo(24, -20, 42, -11);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (headgear === 'topeng_anbu') {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(-14.5, -12);
    ctx.lineTo(-10.5, -25.5);
    ctx.lineTo(-1, -15.2);
    ctx.lineTo(14, -15.2);
    ctx.lineTo(20.5, -25.5);
    ctx.lineTo(22.5, -10);
    ctx.bezierCurveTo(24.5, 6, 16.5, 20.5, 6, 23.5);
    ctx.bezierCurveTo(-8.5, 20.5, -16.5, 8, -14.5, -12);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(-20, -28, 17, 56);
    // Crimson kitsune ear tips
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-14, -27, 8, 7);
    ctx.fillRect(15, -27, 8, 7);
    ctx.restore();
    ctx.stroke();
    // Sharp fox eye slits + traditional crimson markings
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(-1, 1, 5.4, 2.3, 0.14, 0, Math.PI * 2);
    ctx.ellipse(14.2, 0.8, 4.5, 2.2, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-9.5, 8);
    ctx.lineTo(-2, 11.2);
    ctx.moveTo(-8.5, 11.5);
    ctx.lineTo(-2.5, 13.8);
    ctx.moveTo(15, 8);
    ctx.lineTo(19.5, 10.2);
    ctx.moveTo(5.5, -11.5);
    ctx.lineTo(8.5, -7.2);
    ctx.lineTo(5.5, -3);
    ctx.stroke();
  } else if (headgear === 'helm_samurai') {
    // Layered shikoro neck guard behind helmet
    ctx.fillStyle = '#5B1414';
    ctx.beginPath();
    ctx.moveTo(-27, -6);
    ctx.lineTo(-31, 10);
    ctx.lineTo(-14, 12);
    ctx.lineTo(-14, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Main lacquered kabuto bowl with rivets
    const kabutoGrad = ctx.createLinearGradient(-24, -28, 26, -6);
    kabutoGrad.addColorStop(0, '#5B1414');
    kabutoGrad.addColorStop(0.55, '#991B1B');
    kabutoGrad.addColorStop(1, '#DC2626');
    ctx.fillStyle = kabutoGrad;
    ctx.beginPath();
    ctx.arc(0, -10, 26.5, Math.PI * 1.02, Math.PI * 1.98);
    ctx.lineTo(28.5, -5.5);
    ctx.quadraticCurveTo(0, -14, -28.5, -3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gleaming sculpted golden kuwagata horns + center sun crest
    const goldGrad = ctx.createLinearGradient(-10, -40, 24, -18);
    goldGrad.addColorStop(0, '#D97706');
    goldGrad.addColorStop(0.5, '#FEF08A');
    goldGrad.addColorStop(1, '#F59E0B');
    ctx.fillStyle = goldGrad;
    ctx.beginPath();
    ctx.moveTo(5, -18);
    ctx.lineTo(-13, -41);
    ctx.lineTo(1.5, -26);
    ctx.lineTo(10.5, -26);
    ctx.lineTo(25, -41);
    ctx.lineTo(11, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(6.5, -21, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (headgear === 'tudung_bayangan') {
    ctx.fillStyle = '#1B2130';
    ctx.beginPath();
    ctx.moveTo(-29, 14);
    ctx.bezierCurveTo(-31, -35, 23, -37, 26.5, -8);
    ctx.quadraticCurveTo(8, -16, -14, -7.5);
    ctx.quadraticCurveTo(-20, 4, -22, 16);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#0F131D';
    ctx.fillRect(-32, -38, 22, 58);
    ctx.restore();
    ctx.stroke();
    ctx.strokeStyle = rimColor;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -27);
    ctx.quadraticCurveTo(21, -24, 25, -9);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (headgear === 'tanduk_oni') {
    for (const [hx, dir] of [
      [-6, -1],
      [14, 1],
    ] as const) {
      const hornGrad = ctx.createLinearGradient(hx, -18, hx + dir * 8, -42);
      hornGrad.addColorStop(0, '#7F1D1D');
      hornGrad.addColorStop(0.55, '#DC2626');
      hornGrad.addColorStop(1, '#FCA5A5');
      ctx.fillStyle = hornGrad;
      ctx.beginPath();
      ctx.moveTo(hx - 4.2, -18);
      ctx.quadraticCurveTo(hx + dir * 10.5, -34, hx + dir * 6.5, -42);
      ctx.quadraticCurveTo(hx + dir * 2.2, -30, hx + 4.2, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Carved horn ridges
      ctx.strokeStyle = INK_SOFT;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(hx - 1.5, -24);
      ctx.lineTo(hx + dir * 4.5, -25);
      ctx.moveTo(hx + dir * 1.2, -30);
      ctx.lineTo(hx + dir * 6.2, -31);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
    }
  } else if (headgear === 'helm_tenno') {
    const cyberGrad = ctx.createLinearGradient(-22, -26, 24, 16);
    cyberGrad.addColorStop(0, '#1E1B4B');
    cyberGrad.addColorStop(0.6, '#312E81');
    cyberGrad.addColorStop(1, '#4338CA');
    ctx.fillStyle = cyberGrad;
    ctx.beginPath();
    ctx.arc(1, -4, 24.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.lineTo(14.5, 20.5);
    ctx.lineTo(-14.5, 18.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing cyan tactical visor with specular streak
    ctx.save();
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.roundRect(-5, -4.5, 24.5, 7.2, 3.2);
    ctx.fill();
    ctx.restore();
    ctx.stroke();
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(-1, -3.2, 16, 2.0);
  } else if (headgear === 'topi_kage') {
    const kageGrad = ctx.createLinearGradient(-34, -22, 34, -10);
    kageGrad.addColorStop(0, '#991B1B');
    kageGrad.addColorStop(0.55, '#DC2626');
    kageGrad.addColorStop(1, '#EF4444');
    ctx.fillStyle = kageGrad;
    ctx.beginPath();
    ctx.moveTo(-37, -10);
    ctx.quadraticCurveTo(0, -42, 39, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // White ceremonial brim band + red Kanji plaque
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(-25, -15.5, 50, 8.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C82318';
    ctx.beginPath();
    ctx.roundRect(1, -24, 11, 11, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(5.5, -22, 2, 7);
    ctx.fillRect(3.2, -19.5, 6.6, 2);
  }

  ctx.restore();
}

// ============================================================================
// ELEMENT-SPECIFIC BREATHING-STYLE VFX (ATTACK SLASH, CAST AURA, HIT, WIN)
// ============================================================================

function drawBreathingSlashVfx(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  element: ElementType,
  slashColor: string,
  _glowColor: string,
  brightColor: string,
  strength: number,
  progress: number
): void {
  const startA = -Math.PI * 0.78 + progress * 0.44;
  const endA = Math.PI * 0.28 + progress * 0.46;
  const radius = 66 + progress * 14;
  const steps = 16;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Tapered Calligraphic Sumi-E Dry-Brush Base Crescent (razor-sharp tips, bold ink belly!)
  const maxWidth = (18 - progress * 5) * strength;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const taper = Math.sin(t * Math.PI) ** 0.72;
    const rOuter = radius + maxWidth * 0.56 * taper;
    const px = 4 + Math.cos(a) * rOuter;
    const py = Math.sin(a) * rOuter;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const taper = Math.sin(t * Math.PI) ** 0.85;
    const rInner = radius - maxWidth * 0.48 * taper;
    const px = 4 + Math.cos(a) * rInner;
    const py = Math.sin(a) * rInner;
    ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = INK;
  ctx.globalAlpha = 0.86 * strength;
  ctx.fill();

  // 2. Ukiyo-E Mineral Pigment Inner Sweep
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const taper = Math.sin(t * Math.PI) ** 0.8;
    const rOuter = radius + maxWidth * 0.38 * taper;
    const px = 5 + Math.cos(a) * rOuter;
    const py = Math.sin(a) * rOuter;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const taper = Math.sin(t * Math.PI) ** 0.9;
    const rInner = radius - maxWidth * 0.22 * taper;
    const px = 5 + Math.cos(a) * rInner;
    const py = Math.sin(a) * rInner;
    ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = slashColor;
  ctx.globalAlpha = 0.88 * strength;
  ctx.fill();

  // 3. Dry-brush Kasure Bristle & Element Motif
  if (element === 'petir') {
    ctx.strokeStyle = brightColor;
    ctx.lineWidth = 2.8 * strength;
    ctx.globalAlpha = 0.95 * strength;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const a = startA + (endA - startA) * t;
      const r = radius + (i % 2 === 0 ? 7.5 : -6.5) * Math.sin(t * Math.PI);
      const px = 5 + Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    // Crisp Washi-Parchment highlight blade edge
    ctx.strokeStyle = brightColor;
    ctx.lineWidth = 2.6 * strength;
    ctx.globalAlpha = 0.9 * strength;
    ctx.beginPath();
    ctx.arc(5, 0, radius + 1.5, startA + 0.14, endA - 0.12);
    ctx.stroke();

    // Kasure dry-brush split trailing stroke
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8 * strength;
    ctx.globalAlpha = 0.72 * strength;
    ctx.beginPath();
    ctx.arc(3, 0, radius + maxWidth * 0.5 + 4, startA + 0.22, endA - 0.18);
    ctx.stroke();
  }

  // 4. Shibuki Sumi-Ink Splatter Droplets flung off the blade path
  for (let i = 0; i < 6; i++) {
    const t = 0.22 + i * 0.14;
    const a = startA + (endA - startA) * t;
    const spread = (i % 2 === 0 ? 1 : -1) * (8 + (i * 3.2) % 9);
    const sx = 4 + Math.cos(a) * (radius + spread + progress * 6);
    const sy = Math.sin(a) * (radius + spread + progress * 6);
    const rx = (2.8 - i * 0.25) * strength;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a + Math.PI * 0.5);
    ctx.fillStyle = i % 2 === 0 ? INK : brightColor;
    ctx.globalAlpha = (0.82 - i * 0.07) * strength;
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(1.2, rx * 1.9), Math.max(0.8, rx * 0.7), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawFootDust(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  intensity: number,
  phase: number
): void {
  if (intensity <= 0.06) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.min(0.8, intensity * 0.7);
  ctx.fillStyle = '#EFE7D6';
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.5;
  const puffs = [
    [-18 - (phase % 1) * 14, -4, 8.5 * intensity],
    [-30 - (phase % 1) * 18, -8, 6 * intensity],
    [-8, -2, 5.5 * intensity],
  ];
  for (const [px, py, r] of puffs) {
    if (r < 1.5) continue;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// MAIN HIERARCHICAL RIG PAINTER (STRICT Z1 -> Z12 SEAM-LOCKED ORDER)
// ============================================================================

function drawSkeletonCharacterCore(
  ctx: CanvasRenderingContext2D,
  spec: RigCharacterSpec,
  pose: RigBonePose,
  drawWeaponSmear: boolean,
  bodyFrameOverride?: SolvedShinobiBodyFrame,
  facing: CharacterFacing = 'right',
  onDebugSnapshot?: (snapshot: RigDebugSnapshot) => void
): void {
  const app = spec.appearance;
  const gender: Gender = app?.gender === 'wanita' ? 'wanita' : 'pria';
  const isFemale = gender === 'wanita';
  const element: ElementType = spec.element ?? 'angin';
  const elPal = ELEMENT_PALETTE[element];
  const rimColor = spec.outfitAuraColor || elPal.rim;
  const skin = deriveCelTone(app?.skinColor, '#F7D3B0', true);
  const hair = deriveCelTone(app?.hairColor, '#1B1119');
  const hairTip =
    app?.hairTipColor && app.hairTipColor.trim()
      ? deriveCelTone(app.hairTipColor, app?.hairColor || '#1B1119')
      : null;
  const hairPhys: HairPhysicsState = {
    backLag: pose.hairBackLag || pose.hairSway * 0.95,
    tailMid: pose.hairTailMid || pose.hairSway * 1.18,
    tailTip: pose.hairTailTip || pose.hairSway * 1.38,
    bangSway: pose.hairBangSway || pose.hairSway * 0.45,
    ahogeSpring: pose.hairAhogeSpring || pose.hairSway * 0.65,
  };
  const outfit = resolveBodyOutfit(spec);
  const headgear: HeadgearType = app?.headgear ?? 'tidak_ada';
  const headbandStyle: HeadbandStyle = app?.headbandStyle ?? 'dahi';
  const faceAcc: FaceAccessoryType = app?.faceAccessory ?? 'tidak_ada';
  const tucked = hasHatTuck(headgear);
  const hideMouth = faceAcc === 'masker' || faceAcc === 'menpo_besi' || headgear === 'topeng_anbu';

  // TRUE 6.5-HEAD 19-YEAR-OLD ANIME SHOUNEN SKELETON GEOMETRY (ZERO CHIBI)
  // Pelvis sits at y=128 in standing idle (feet flush at groundBaselineY=240; total height ~224px; head ~34.5px -> 6.5 Heads!)
  const pelvisX = 128 + pose.rootDx;
  const pelvisY =
    (pose.pelvisY > 154
      ? 128 + ((pose.pelvisY - 154) / 60) * (214 - 128)
      : 128 + (pose.pelvisY - 154) * 1.05) + pose.rootDy;
  const shoulderOffX = isFemale ? 14.5 : 17.2;
  const shoulderY = -56;
  const HEAD_SOCKET_X = 1.5;
  const HEAD_SOCKET_Y = -72;
  const HEAD_SCALE_X = 0.74;
  const HEAD_SCALE_Y = 0.76;
  const HEAD_PIVOT_Y = -23.5;

  // ============================================================================
  // HYBRID PAINTED SUMI-E LBS BODY MESH + SOCKETED SUMI-E HEAD / WEAPON / BACK
  // Matches Original Village Monsters & Pets seamlessly while preserving 100%
  // of costume dyeing, 12 hairstyles, 8 faces, headbands, headgear, back items & weapons!
  // ============================================================================
  const shopTorsoEntry = resolveCasShopTorsoEntry(spec.bodyEquipmentId, app?.ninjaSagaCostumeId);
  const bodyTemplateId = shopTorsoEntry
    ? shopTorsoEntry.baseTemplate
    : resolveShinobiBodyTemplateId(app?.armorStyle, gender, app?.ninjaSagaCostumeId);
  const compiledBody = getCompiledShinobiBodyForOutfitSync(
    bodyTemplateId,
    spec.bodyEquipmentId,
    app?.ninjaSagaCostumeId
  );

  if (compiledBody) {
    const bodyFrame =
      bodyFrameOverride && bodyFrameOverride.templateId === compiledBody.templateId
        ? { ...bodyFrameOverride, facing }
        : solveShinobiBodyMeshPose(compiledBody, pose, undefined, facing, spec.weaponStyle);
    const useNativeShopColors = Boolean(shopTorsoEntry?.preserveNativeColors);
    const dyePrimary = useNativeShopColors
      ? shopTorsoEntry!.nativePrimary
      : spec.outfitPrimary || app?.outfitPrimaryColor || outfit.haoriPrimary.base;
    const dyeAccent = useNativeShopColors
      ? shopTorsoEntry!.nativeAccent
      : spec.outfitAccent || app?.outfitAccentColor || outfit.haoriAccent.base;
    const dyeSkin = app?.skinColor || '#F7D3B0';
    const dyedTexture = useNativeShopColors
      ? compiledBody.baseCroppedCanvas
      : getDyedShinobiBodyTexture(compiledBody, dyePrimary, dyeAccent, dyeSkin);

    const headMountX = bodyFrame.neckX + 0.5;
    const headMountY = bodyFrame.neckY - 1.5;
    const headMountRad = bodyFrame.neckRad;
    const isCastingMudra = pose.castAura > 0.35;

    const resolvedLayerOrder = renderSumieLayeredBodyComposite(
      ctx,
      compiledBody,
      bodyFrame,
      dyedTexture,
      {
        armorStyle: app?.armorStyle ?? 'standar',
        outfitPrimary: dyePrimary,
        outfitAccent: dyeAccent,
        outfitAuraColor: spec.outfitAuraColor,
        skinBase: skin.base,
        skinShadow: skin.shadow,
        element,
        vambraceStyle: spec.vambraceStyle,
        vambracePrimaryColor: spec.vambracePrimaryColor,
        vambraceAccentColor: spec.vambraceAccentColor,
        greavesStyle: spec.greavesStyle,
        greavesPrimaryColor: spec.greavesPrimaryColor,
        greavesAccentColor: spec.greavesAccentColor,
        weaponStyle: spec.weaponStyle,
        weaponPrimaryColor: spec.weaponPrimaryColor,
        weaponAccentColor: spec.weaponAccentColor,
        weaponAuraColor: spec.weaponAuraColor,
        backStyle: spec.backStyle,
        backPrimaryColor: spec.backPrimaryColor,
        backAccentColor: spec.backAccentColor,
        backAuraColor: spec.backAuraColor,
        weaponSmear: drawWeaponSmear ? pose.weaponSmear : 0,
        vfxPhase: pose.vfxPhase,
        haoriBillow: pose.haoriBillow,
        frontShoulderDeg: pose.frontShoulder,
        isCastingMudra,
      },
      {
        drawBackItem: (c) => {
          if (!spec.backStyle || spec.backStyle === 'tidak_ada') return;
          drawBackItem(
            c,
            spec.backStyle,
            spec.backPrimaryColor,
            spec.backAccentColor,
            spec.backAuraColor,
            element,
            pose.vfxPhase
          );
        },
        drawHairBack: (c) => {
          c.save();
          c.translate(headMountX, headMountY);
          c.rotate(headMountRad);
          c.scale(HEAD_SCALE_X, HEAD_SCALE_Y);
          c.translate(0, HEAD_PIVOT_Y);
          drawHairBackLayer(c, gender, app?.hairStyle ?? 0, hair, hairTip, hairPhys, tucked, rimColor);
          c.restore();
        },
        drawNeckAndHead: (c) => {
          // Z7: Seamless Sculpted Neck-to-Jaw Bridge overlapping collar rim cleanly
          c.save();
          c.translate(bodyFrame.neckX, bodyFrame.neckY);
          c.rotate(headMountRad * 0.55);
          c.fillStyle = skin.base;
          c.strokeStyle = INK;
          c.lineWidth = 1.9;
          c.beginPath();
          c.moveTo(-4.6, -6.5);
          c.lineTo(5.2, -6.5);
          c.quadraticCurveTo(5.0, 1.5, 5.4, 7.5);
          c.quadraticCurveTo(0.2, 9.2, -5.0, 7.2);
          c.quadraticCurveTo(-4.4, 1.2, -4.6, -6.5);
          c.closePath();
          c.fill();
          c.save();
          c.clip();
          c.fillStyle = skin.shadow;
          c.fillRect(-7, -8, 6.2, 18);
          c.fillStyle = skin.deep;
          c.beginPath();
          c.ellipse(1.2, -3.5, 6.8, 3.8, 0.12, 0, Math.PI * 2);
          c.fill();
          c.restore();
          c.stroke();
          c.restore();

          // Z8: Neck Headband (when worn around collar instead of forehead)
          if (headbandStyle === 'leher') {
            c.save();
            c.translate(bodyFrame.neckX, bodyFrame.neckY + 56);
            c.rotate(headMountRad * 0.45);
            c.scale(0.84, 0.9);
            drawHeadbandNeck(c, app?.headbandColor || '#C82318');
            c.restore();
          }

          // Z9–Z10: Sumi-E 6.5-Head (Skull -> 8 Faces -> Face Acc -> Headband -> 12 Sumi-E Hairs -> Headgear)
          c.save();
          c.translate(headMountX, headMountY);
          c.rotate(headMountRad);
          c.scale(HEAD_SCALE_X, HEAD_SCALE_Y);
          c.translate(0, HEAD_PIVOT_Y);

          drawAnimeHeadBase(c, isFemale, skin, rimColor);

          if (headgear !== 'topeng_anbu' && headgear !== 'helm_tenno') {
            drawAnimeFaceFeatures(
              c,
              gender,
              app?.faceStyle ?? 0,
              app?.eyeColor || ELEMENT_PALETTE[element].main,
              skin,
              hair,
              pose.expression,
              pose.blink,
              pose.eyeGazeX,
              pose.eyeGazeY,
              pose.irisShimmer,
              hideMouth
            );
            drawFaceAccessory(c, faceAcc);
          }

          const hasForeheadBand =
            (headgear === 'tidak_ada' || headgear === 'tanduk_oni') &&
            (headbandStyle === 'dahi' || headbandStyle === 'miring');

          drawHairFrontBaseLayer(
            c,
            gender,
            app?.hairStyle ?? 0,
            hair,
            hairTip,
            hairPhys,
            tucked,
            hasForeheadBand,
            rimColor
          );

          if (hasForeheadBand) {
            drawHeadbandForehead(c, headbandStyle, app?.headbandColor || '#C82318', pose.bandWave);
          }

          drawHairFrontBangsLayer(
            c,
            gender,
            app?.hairStyle ?? 0,
            hair,
            hairTip,
            hairPhys,
            tucked,
            hasForeheadBand
          );

          if (headgear !== 'topeng_anbu' && headgear !== 'helm_tenno') {
            drawAnimeEyebrows(c, gender, app?.faceStyle ?? 0, hair, pose.expression, 0.3);
          }

          drawHeadgearLayer(c, headgear, rimColor);
          c.restore();
        },
        drawWeapon: (c, style, smear) => {
          drawEquippedWeapon(
            c,
            style,
            spec.weaponPrimaryColor,
            spec.weaponAccentColor,
            spec.weaponAuraColor,
            element,
            smear,
            spec.weaponId
          );
        },
      }
    );

    if (onDebugSnapshot) {
      const grip = getWeaponGripConfig(spec.weaponStyle);
      onDebugSnapshot(
        buildRigDebugSnapshot(
          bodyFrame,
          resolvedLayerOrder,
          Boolean(spec.backStyle && spec.backStyle !== 'tidak_ada'),
          Boolean(spec.weaponStyle),
          Boolean(grip.offhandStyle)
        )
      );
    }

    return;
  }

  // Fallback procedural 6.5-head body while painted template decodes (~20ms cold start)
  ctx.save();
  ctx.translate(pelvisX, pelvisY);

  // Z2 & Z3: Back Item + Rear Arm + Hair Back attached inside Torso Space (behind legs/torso)
  ctx.save();
  ctx.rotate(pose.torsoTilt * RAD);

  // Z2: Back Item mounted directly to Upper Spine Socket
  if (spec.backStyle && spec.backStyle !== 'tidak_ada') {
    ctx.save();
    ctx.translate(-5.5, -44);
    ctx.rotate(pose.backLag * RAD);
    drawBackItem(
      ctx,
      spec.backStyle,
      spec.backPrimaryColor,
      spec.backAccentColor,
      spec.backAuraColor,
      element,
      pose.vfxPhase
    );
    ctx.restore();
  }

  // Z3: Hair Back (anchored inside exact 6.5-head Skull Socket so it NEVER disconnects!)
  ctx.save();
  ctx.translate(HEAD_SOCKET_X, HEAD_SOCKET_Y);
  ctx.rotate(pose.headTilt * RAD);
  ctx.scale(HEAD_SCALE_X, HEAD_SCALE_Y);
  ctx.translate(0, HEAD_PIVOT_Y);
  drawHairBackLayer(ctx, gender, app?.hairStyle ?? 0, hair, hairTip, hairPhys, tucked, rimColor);
  ctx.restore();

  // Z4: Far / Rear Arm (right side of 3/4 torso, behind body; holds 2nd dagger for belati_ganda!)
  drawArticulatedArm(
    ctx,
    shoulderOffX - 1.5,
    shoulderY,
    pose.rearShoulder,
    pose.rearElbow,
    0,
    outfit,
    skin,
    true,
    rimColor,
    spec.weaponStyle === 'belati_ganda'
      ? {
          style: 'belati_ganda',
          primary: spec.weaponPrimaryColor,
          accent: spec.weaponAccentColor,
          aura: spec.weaponAuraColor,
          element,
          smear: pose.weaponSmear * 0.6,
        }
      : undefined
  );
  ctx.restore();

  // Z5: Articulated Rear Leg & Front Leg (anchored to pelvis hip sockets, 49% body leg ratio!)
  drawArticulatedLeg(ctx, 7.2, 2, pose.rearHip, pose.rearKnee, pose.rearAnkle, outfit, skin, true, rimColor);
  drawArticulatedLeg(ctx, -7.2, 3, pose.frontHip, pose.frontKnee, pose.frontAnkle, outfit, skin, false, rimColor);

  // Z6 -> Z12: Upper Body Hierarchy (Torso -> Collar -> Neck -> 6.5-Head -> Front Arm & Weapon)
  ctx.save();
  ctx.rotate(pose.torsoTilt * RAD);

  // Z6: Sleek Athletic 19-Year-Old Full Body Torso + Haori Coat / Armor
  ctx.save();
  ctx.scale(0.88, 1.32);
  drawTorsoAndHaoriBody(ctx, isFemale, outfit, pose.haoriBillow, rimColor);
  ctx.restore();

  // Z7: Sculpted Lean 19-Year-Old Anatomical Neck overlapping collar & jaw with Chin Cast Shadow
  ctx.save();
  ctx.fillStyle = skin.base;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-4.8, -78);
  ctx.lineTo(5.6, -78);
  ctx.quadraticCurveTo(5.2, -69, 6.2, -61);
  ctx.lineTo(-5.4, -61);
  ctx.quadraticCurveTo(-4.5, -69, -4.8, -78);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = skin.shadow;
  ctx.fillRect(-7, -80, 6.2, 21);
  ctx.fillStyle = skin.deep;
  ctx.beginPath();
  ctx.ellipse(1.5, -75, 7.5, 4.4, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.stroke();
  ctx.restore();

  // Z8: Neck Headband (when worn around collar instead of forehead)
  if (headbandStyle === 'leher') {
    ctx.save();
    ctx.translate(0, -15);
    ctx.scale(0.86, 0.92);
    drawHeadbandNeck(ctx, app?.headbandColor || '#C82318');
    ctx.restore();
  }

  // Z9 & Z10: 6.5-Head Socket (Skull -> Face/Eyes -> Face Acc -> Forehead Headband -> Front Hair -> Headgear)
  ctx.save();
  ctx.translate(HEAD_SOCKET_X, HEAD_SOCKET_Y);
  ctx.rotate(pose.headTilt * RAD);
  ctx.scale(HEAD_SCALE_X, HEAD_SCALE_Y);
  ctx.translate(0, HEAD_PIVOT_Y);

  drawAnimeHeadBase(ctx, isFemale, skin, rimColor);

  if (headgear !== 'topeng_anbu' && headgear !== 'helm_tenno') {
    drawAnimeFaceFeatures(
      ctx,
      gender,
      app?.faceStyle ?? 0,
      app?.eyeColor || ELEMENT_PALETTE[element].main,
      skin,
      hair,
      pose.expression,
      pose.blink,
      pose.eyeGazeX,
      pose.eyeGazeY,
      pose.irisShimmer,
      hideMouth
    );
    drawFaceAccessory(ctx, faceAcc);
  }

  // Stage A: Ninja Saga Crown Volume + Outer Side-Locks (strictly outside both eye windows!)
  const hasForeheadBand =
    (headgear === 'tidak_ada' || headgear === 'tanduk_oni') &&
    (headbandStyle === 'dahi' || headbandStyle === 'miring');

  drawHairFrontBaseLayer(
    ctx,
    gender,
    app?.hairStyle ?? 0,
    hair,
    hairTip,
    hairPhys,
    tucked,
    hasForeheadBand,
    rimColor
  );

  // Headband Sandwich Layer: wraps cleanly over cranial hairline, under front bang tips!
  if (hasForeheadBand) {
    drawHeadbandForehead(ctx, headbandStyle, app?.headbandColor || '#C82318', pose.bandWave);
  }

  // Stage B: Layered Ninja Saga Bang Clumps (draping naturally over headband, 100% clear of eyes!)
  drawHairFrontBangsLayer(
    ctx,
    gender,
    app?.hairStyle ?? 0,
    hair,
    hairTip,
    hairPhys,
    tucked,
    hasForeheadBand
  );

  // Subtle brow-through-bangs polish so expressions always read clearly
  if (headgear !== 'topeng_anbu' && headgear !== 'helm_tenno') {
    drawAnimeEyebrows(ctx, gender, app?.faceStyle ?? 0, hair, pose.expression, 0.32);
  }

  drawHeadgearLayer(ctx, headgear, rimColor);
  ctx.restore();

  // Z11: Near / Front Arm + Costume Sleeve + Sandwich-Grip Weapon!
  drawArticulatedArm(
    ctx,
    -shoulderOffX + 1,
    shoulderY + 1,
    pose.frontShoulder,
    pose.frontElbow,
    pose.frontWrist,
    outfit,
    skin,
    false,
    rimColor,
    {
      style: spec.weaponStyle ?? 'katana',
      primary: spec.weaponPrimaryColor,
      accent: spec.weaponAccentColor,
      aura: spec.weaponAuraColor,
      element,
      smear: drawWeaponSmear ? pose.weaponSmear : 0,
    }
  );

  ctx.restore();
  ctx.restore();
}

// ============================================================================
// UFOTABLE SATSUEI (PHOTOGRAPHY COMPOSITE) LIGHTING PASS — ZERO-ALLOC SCRATCH
// ============================================================================

let satsueiScratchCanvas: HTMLCanvasElement | null = null;
let satsueiScratchCtx: CanvasRenderingContext2D | null = null;

function getSatsueiScratch(dim: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!satsueiScratchCanvas) {
    satsueiScratchCanvas = document.createElement('canvas');
    satsueiScratchCtx = satsueiScratchCanvas.getContext('2d');
  }
  if (!satsueiScratchCtx) return null;
  if (satsueiScratchCanvas.width !== dim || satsueiScratchCanvas.height !== dim) {
    satsueiScratchCanvas.width = dim;
    satsueiScratchCanvas.height = dim;
  }
  return { canvas: satsueiScratchCanvas, ctx: satsueiScratchCtx };
}

/**
 * Renders the articulated character onto a resolution-matched supersampled offscreen
 * canvas and applies ufotable-style Satsuei (cinematography) lighting passes clipped
 * strictly to the character silhouette via `source-atop`:
 *  1) Warm top-right key-light to cool bottom-left ambient volume gradient
 *  2) Subtle elemental/warm key-light rim bloom unifying hair, face, haori & weapon
 */
function drawCharacterWithSatsueiPass(
  ctx: CanvasRenderingContext2D,
  spec: RigCharacterSpec,
  pose: RigBonePose,
  rimTintHex: string,
  bodyFrameOverride?: SolvedShinobiBodyFrame,
  facing: CharacterFacing = 'right',
  onDebugSnapshot?: (snapshot: RigDebugSnapshot) => void
): void {
  const m = ctx.getTransform();
  const effScale = Math.max(1, Math.min(4, Math.hypot(m.a, m.b) || 1));
  const dim = Math.min(1024, Math.max(512, Math.ceil((256 * effScale) / 64) * 64));
  const scratch = getSatsueiScratch(dim);

  if (!scratch) {
    ctx.save();
    if (facing === 'left') {
      ctx.translate(256, 0);
      ctx.scale(-1, 1);
    }
    drawSkeletonCharacterCore(ctx, spec, pose, true, bodyFrameOverride, facing, onDebugSnapshot);
    ctx.restore();
    return;
  }

  const { canvas: scCanvas, ctx: sc } = scratch;
  const scale = dim / 256;

  sc.save();
  sc.setTransform(1, 0, 0, 1, 0, 0);
  sc.clearRect(0, 0, dim, dim);
  sc.imageSmoothingEnabled = true;
  sc.imageSmoothingQuality = 'high';
  sc.scale(scale, scale);

  // 1. Direction-aware 3/4 character projection (Player RIGHT, Enemy LEFT)
  sc.save();
  if (facing === 'left') {
    sc.translate(256, 0);
    sc.scale(-1, 1);
  }
  drawSkeletonCharacterCore(sc, spec, pose, true, bodyFrameOverride, facing, onDebugSnapshot);
  sc.restore();

  // 2. Direction-Aware Satsuei Pass A: key-light always illuminates the front-facing 3/4 plane!
  sc.globalCompositeOperation = 'source-atop';
  const keyX0 = facing === 'left' ? 44 : 212;
  const keyX1 = facing === 'left' ? 208 : 48;
  const depthGrad = sc.createLinearGradient(keyX0, 24, keyX1, 238);
  depthGrad.addColorStop(0, 'rgba(255, 248, 232, 0.09)');
  depthGrad.addColorStop(0.46, 'rgba(255, 255, 255, 0)');
  depthGrad.addColorStop(1, 'rgba(24, 14, 44, 0.16)');
  sc.fillStyle = depthGrad;
  sc.fillRect(0, 0, 256, 256);

  // 3. Direction-Aware Satsuei Pass B: top-front elemental / warm key-light rim bloom
  const rimRgb = parseHex(rimTintHex, '#FFF4D6');
  const bloomX = facing === 'left' ? 72 : 184;
  const keyBloom = sc.createRadialGradient(bloomX, 58, 6, bloomX, 58, 132);
  keyBloom.addColorStop(0, `rgba(${rimRgb.r}, ${rimRgb.g}, ${rimRgb.b}, 0.14)`);
  keyBloom.addColorStop(0.45, 'rgba(255, 247, 230, 0.05)');
  keyBloom.addColorStop(1, 'rgba(255, 247, 230, 0)');
  sc.fillStyle = keyBloom;
  sc.fillRect(0, 0, 256, 256);

  sc.restore();

  ctx.drawImage(scCanvas, 0, 0, dim, dim, 0, 0, 256, 256);
}

/**
 * Renders one complete 256x256 character cell (used by BOTH live 60 FPS canvas
 * playback AND the offline 6x6 spritesheet grid baker!).
 */
export function renderArticulatedShinobiCell(
  ctx: CanvasRenderingContext2D,
  cellOx: number,
  cellOy: number,
  spec: RigCharacterSpec,
  pose: RigBonePose,
  options?: {
    drawGroundShadow?: boolean;
    bodyFrameOverride?: SolvedShinobiBodyFrame;
    facing?: CharacterFacing;
    debugOptions?: RigDebugOptions;
    onDebugSnapshot?: (snapshot: RigDebugSnapshot) => void;
  }
): void {
  const facing: CharacterFacing = options?.facing ?? 'right';
  const dirSign = facing === 'left' ? -1 : 1;
  const element: ElementType = spec.element ?? 'angin';
  const elPal = ELEMENT_PALETTE[element];
  const slashColor = spec.weaponAuraColor || spec.weaponPrimaryColor || elPal.main;
  const glowColor = spec.weaponAccentColor || elPal.glow;
  const brightColor = elPal.bright;

  let capturedDebugSnapshot: RigDebugSnapshot | null = null;
  const wantsDebug = Boolean(options?.debugOptions || options?.onDebugSnapshot);

  ctx.save();
  ctx.translate(cellOx, cellOy);

  // Z1: Dynamic Grounded Contact Shadow
  if (options?.drawGroundShadow !== false) {
    const lift = Math.max(0, Math.min(1, (154 - pose.pelvisY) / 28));
    const sw = (42 - lift * 10) * pose.alpha;
    const sh = (9 - lift * 2.5) * pose.alpha;
    if (sw > 4) {
      ctx.save();
      ctx.fillStyle = `rgba(14, 10, 22, ${0.32 * (1 - lift * 0.35) * pose.alpha})`;
      ctx.beginPath();
      ctx.ellipse(128 + pose.rootDx * 0.85 * dirSign, 240, sw, sh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Foot dust clouds
  if (pose.dustPuff > 0.06) {
    ctx.save();
    if (facing === 'left') {
      ctx.translate(256, 0);
      ctx.scale(-1, 1);
    }
    drawFootDust(ctx, 128 + pose.rootDx, 240, pose.dustPuff, pose.vfxPhase);
    ctx.restore();
  }

  // Full-silhouette elemental afterimages (Dodge & Attack Lunge)
  if (pose.ghostTrail > 0.08) {
    for (const [gx, ga] of [
      [24, 0.16],
      [12, 0.3],
    ] as const) {
      ctx.save();
      ctx.globalAlpha = ga * pose.ghostTrail;
      ctx.filter = `drop-shadow(0 0 6px ${glowColor}) saturate(1.4)`;
      if (facing === 'left') {
        ctx.translate(256 - gx, 0);
        ctx.scale(-1, 1);
      } else {
        ctx.translate(gx, 0);
      }
      drawSkeletonCharacterCore(ctx, spec, pose, false, undefined, facing);
      ctx.restore();
    }
  }

  // Back Cast Breathing-Style Swirling Aura Rings
  if (pose.castAura > 0.05) {
    const p = pose.vfxPhase;
    ctx.save();
    ctx.translate(128 + pose.rootDx * dirSign, 174);
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = slashColor;
    ctx.lineWidth = 4.6 * pose.castAura;
    ctx.globalAlpha = 0.78 * pose.castAura;
    ctx.beginPath();
    ctx.ellipse(0, 50, 70, 17, 0, p, p + Math.PI * 1.45);
    ctx.stroke();

    ctx.strokeStyle = brightColor;
    ctx.lineWidth = 2.5 * pose.castAura;
    ctx.beginPath();
    ctx.ellipse(0, 8, 60, 14, -0.15, p + 1.2, p + Math.PI * 1.25 + 1.2);
    ctx.stroke();

    for (let k = 0; k < 6; k++) {
      const a = p * 1.2 + k * ((Math.PI * 2) / 6);
      const mx = Math.cos(a) * (46 + (k % 3) * 10);
      const my = 44 - ((p * 24 + k * 22) % 124);
      ctx.fillStyle = k % 2 === 0 ? brightColor : glowColor;
      ctx.globalAlpha = 0.86 * pose.castAura;
      ctx.beginPath();
      ctx.arc(mx, my, 2.3 + (k % 2) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // MAIN ARTICULATED 4-SLOT CHARACTER WITH DIRECTION-AWARE SATSUEI LIGHTING PASS
  ctx.save();
  ctx.globalAlpha = pose.alpha;
  drawCharacterWithSatsueiPass(
    ctx,
    spec,
    pose,
    spec.outfitAuraColor || elPal.rim,
    options?.bodyFrameOverride,
    facing,
    wantsDebug
      ? (snap) => {
          capturedDebugSnapshot = snap;
        }
      : undefined
  );
  ctx.restore();

  // Foreground Breathing-Style Slash Wave
  if (pose.slashArc > 0.08) {
    ctx.save();
    if (facing === 'left') {
      ctx.translate(256, 0);
      ctx.scale(-1, 1);
    }
    drawBreathingSlashVfx(
      ctx,
      146 + pose.rootDx * 0.5,
      128,
      element,
      slashColor,
      glowColor,
      brightColor,
      pose.slashArc,
      pose.slashProgress
    );
    ctx.restore();
  }

  // Foreground Hit Impact Cross-Flash
  if (pose.hitSpark > 0.08) {
    ctx.save();
    ctx.translate(124 + pose.rootDx * 0.4 * dirSign, 124);
    ctx.fillStyle = `rgba(255, 250, 235, ${0.56 * pose.hitSpark})`;
    ctx.beginPath();
    ctx.arc(0, 0, 34 * pose.hitSpark, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2;
    const arm = 44 * pose.hitSpark;
    const thin = 6.5 * pose.hitSpark;
    ctx.beginPath();
    ctx.moveTo(0, -arm);
    ctx.lineTo(thin, -thin);
    ctx.lineTo(arm, 0);
    ctx.lineTo(thin, thin);
    ctx.lineTo(0, arm);
    ctx.lineTo(-thin, thin);
    ctx.lineTo(-arm, 0);
    ctx.lineTo(-thin, -thin);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Foreground Victory Glints
  if (pose.winSparkle > 0.08) {
    const tA = 0.82 + Math.sin(pose.vfxPhase * 1.4) * 0.22;
    const tB = 0.82 + Math.cos(pose.vfxPhase * 1.4 + 0.8) * 0.22;
    const stars = [
      [182, 54, 11 * pose.winSparkle * tA],
      [74, 84, 8.5 * pose.winSparkle * tB],
      [164, 108, 6 * pose.winSparkle * tB],
    ];
    for (const [sx, sy, sr] of stars) {
      ctx.save();
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.lineTo(sx + sr * 0.24, sy - sr * 0.24);
      ctx.lineTo(sx + sr, sy);
      ctx.lineTo(sx + sr * 0.24, sy + sr * 0.24);
      ctx.lineTo(sx, sy + sr);
      ctx.lineTo(sx - sr * 0.24, sy + sr * 0.24);
      ctx.lineTo(sx - sr, sy);
      ctx.lineTo(sx - sr * 0.24, sy - sr * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Visual Rig Debugger Overlay (rendered un-mirrored so all labels & indicators stay crisp!)
  if (capturedDebugSnapshot) {
    if (options?.debugOptions) {
      drawRigDebugOverlay(ctx, capturedDebugSnapshot, options.debugOptions);
    }
    if (options?.onDebugSnapshot) {
      options.onDebugSnapshot(capturedDebugSnapshot);
    }
  }

  ctx.restore();
}

/**
 * Renders a crisp DPR-scaled full-body or zoomed bust-up portrait directly onto a canvas.
 */
export function renderArticulatedShinobiLive(
  ctx: CanvasRenderingContext2D,
  pixelW: number,
  pixelH: number,
  spec: RigCharacterSpec,
  pose: RigBonePose,
  options?: {
    portraitOnly?: boolean;
    drawGroundShadow?: boolean;
    bodyFrameOverride?: SolvedShinobiBodyFrame;
    facing?: CharacterFacing;
    debugOptions?: RigDebugOptions;
    onDebugSnapshot?: (snapshot: RigDebugSnapshot) => void;
  }
): void {
  ctx.save();
  ctx.clearRect(0, 0, pixelW, pixelH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (options?.portraitOnly) {
    // Crisp centered bust-up zoom tightly framing 6.5-Head Hair Crown + Face + Collar & Shoulders!
    const zoom = 2.9;
    const sx = (pixelW / 256) * zoom;
    const sy = (pixelH / 256) * zoom;
    ctx.translate(-pixelW * 0.973, -pixelH * 0.089);
    ctx.scale(sx, sy);
    renderArticulatedShinobiCell(ctx, 0, 0, spec, pose, {
      drawGroundShadow: false,
      bodyFrameOverride: options?.bodyFrameOverride,
      facing: options?.facing,
    });
  } else {
    ctx.scale(pixelW / 256, pixelH / 256);
    renderArticulatedShinobiCell(ctx, 0, 0, spec, pose, {
      drawGroundShadow: options?.drawGroundShadow ?? true,
      bodyFrameOverride: options?.bodyFrameOverride,
      facing: options?.facing,
      debugOptions: options?.debugOptions,
      onDebugSnapshot: options?.onDebugSnapshot,
    });
  }

  ctx.restore();
}
