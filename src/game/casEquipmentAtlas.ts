import bladesAtlasUrl from '../assets/images/cas_weapons_blades_1796700382420.jpg';
import exoticAtlasUrl from '../assets/images/cas_weapons_exotic_1796700385728.jpg';
import backAtlasUrl from '../assets/images/cas_back_items_1796700387445.jpg';
import headgearAtlasUrl from '../assets/images/cas_headgear_set_1796700389869.jpg';
import torsoTacticalAtlasUrl from '../assets/images/cas_torso_tactical_1796700391407.jpg';
import torsoEliteAtlasUrl from '../assets/images/cas_torso_elite_1796700392405.jpg';
import shopWeaponsAUrl from '../assets/images/cas_shop_weapons_a_1796701836394.jpg';
import shopWeaponsBUrl from '../assets/images/cas_shop_weapons_b_1796701838643.jpg';
import shopBackPackUrl from '../assets/images/cas_shop_back_pack_1796701840915.jpg';
import shopTorsosAUrl from '../assets/images/cas_shop_torsos_a_1796701843726.jpg';
import shopTorsosBUrl from '../assets/images/cas_shop_torsos_b_1796701845896.jpg';
import shopTorsosCUrl from '../assets/images/cas_shop_torsos_c_1796701846056.jpg';
import kunoichiTorsosAUrl from '../assets/images/cas_kunoichi_torsos_a_1796705448200.jpg';
import kunoichiTorsosBUrl from '../assets/images/cas_kunoichi_torsos_b_1796705455717.jpg';
import kunoichiTorsosCUrl from '../assets/images/cas_kunoichi_torsos_c_1796705454771.jpg';
import kunoichiTorsosDUrl from '../assets/images/cas_kunoichi_torsos_d_1796705458381.jpg';
import kunoichiBossTorsosUrl from '../assets/images/cas_kunoichi_boss_torsos_1796705464671.jpg';
import type {
  ArmorStyleType,
  BackVisualStyle,
  EquipmentDef,
  HeadgearType,
  WeaponVisualStyle,
} from './types';
import type { BodyTemplateKey } from '../character/core/ModularCharacterFramework';

/**
 * ============================================================================
 * UNIFIED CAS EQUIPMENT ATLAS EXTRACTOR & CACHE
 * ============================================================================
 * Slices the 6 freshly generated CAS bold-ink anime sumi-e sprite sheets
 * (Weapons, Back Items, Headgear, and 6 Fitted Pure Sleeveless Torso Plates)
 * via flood-fill white chroma removal and tight bounding-box trimming.
 *
 * Dual-Output Architecture:
 *  1) Offscreen Canvas Sprites -> mounted directly into the Hybrid Paper Doll +
 *     Skeletal Rig (LBS pure torso plates + rigid Weapon/Back/Head sockets).
 *  2) Crisp Transparent PNG Data URLs -> rendered directly inside Shop,
 *     Blacksmith, Inventory, and Equipment Slot icons for 100% visual unity.
 */

export interface CasSpriteSliceSpec {
  atlasUrl: string;
  cols: number;
  rows: number;
  col: number;
  row: number;
  /** Optional sub-region inset inside cell (0..1) to isolate clean single sprites */
  inset?: { x0: number; y0: number; x1: number; y1: number };
  /** Clear enclosed pure-white holes (e.g. kunai ring, shuriken center, dark garment armholes) */
  clearInteriorWhiteHoles?: boolean;
  /** Threshold for interior white hole clearing (higher = stricter pure white only) */
  interiorWhiteThreshold?: number;
  /** Optional normalized max Y (0..1) limiting interior white hole clearing (e.g. upper armholes only) */
  holeClearMaxY?: number;
  /** Optional horizontal mirror so extracted sprite faces canonical 3/4 RIGHT */
  mirrorX?: boolean;
  /** Optional tint transform for elemental/style variants */
  tintMode?: 'none' | 'lightning_cyan' | 'dark_steel' | 'obsidian_wing' | 'ice_crystal' | 'warm_olive';
}

export interface CasWeaponRigSpec extends CasSpriteSliceSpec {
  /** Normalized pivot (0..1) inside trimmed sprite where the 5-finger hand grips */
  gripX: number;
  gripY: number;
  /** Target visual length (px) in the 280x280 Hybrid Rig stage */
  rigLengthPx: number;
  /** Additional width multiplier (e.g. slightly broader zanbatou blade) */
  widthScale?: number;
  /** Extra clockwise rotation (deg) to align sprite tip UP (+0 = already upright) */
  handRotateDeg: number;
  /** Icon rotation (deg) for crisp diagonal UI slot display */
  iconRotateDeg: number;
}

export interface CasBackItemRigSpec extends CasSpriteSliceSpec {
  /** Normalized anchor (0..1) that attaches to the Back_Item torso socket */
  anchorX: number;
  anchorY: number;
  /** Target max visual dimension (px) on the 280x280 stage */
  rigSizePx: number;
  /** Local offset relative to Back_Item socket (canonical right-facing stage px) */
  offsetX: number;
  offsetY: number;
  /** Base rotation (deg) in canonical right-facing space */
  baseRotateDeg: number;
}

export interface CasHeadgearRigSpec extends CasSpriteSliceSpec {
  /** Normalized anchor (0..1) that maps onto the Head center/brow pivot */
  anchorX: number;
  anchorY: number;
  /** Target width (px) relative to the 280x280 stage head */
  rigWidthPx: number;
  /** Offset from Head center (canonical right-facing px) */
  offsetX: number;
  offsetY: number;
  /** Optional slight tilt (deg) */
  baseRotateDeg?: number;
}

export interface ExtractedCasSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  iconDataUrl: string;
}

// ============================================================================
// 1. WEAPON ATLAS REGISTRY (RIG + UI ICONS)
// ============================================================================

export const CAS_WEAPON_SPECS: Partial<Record<WeaponVisualStyle, CasWeaponRigSpec>> = {
  katana: {
    atlasUrl: bladesAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    gripX: 0.48,
    gripY: 0.84,
    rigLengthPx: 92,
    handRotateDeg: 0,
    iconRotateDeg: 42,
  },
  kunai: {
    atlasUrl: bladesAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 238,
    gripX: 0.50,
    gripY: 0.74,
    rigLengthPx: 54,
    handRotateDeg: 0,
    iconRotateDeg: 40,
  },
  pedang_api: {
    atlasUrl: bladesAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    gripX: 0.50,
    gripY: 0.85,
    rigLengthPx: 96,
    handRotateDeg: 0,
    iconRotateDeg: 42,
  },
  pedang_petir: {
    atlasUrl: bladesAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    tintMode: 'lightning_cyan',
    gripX: 0.50,
    gripY: 0.85,
    rigLengthPx: 96,
    handRotateDeg: 0,
    iconRotateDeg: 42,
  },
  pedang_besar: {
    // Sleek single broad dark-steel blade derived from upright Katana with heavy Zanbatou proportion
    atlasUrl: bladesAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    tintMode: 'dark_steel',
    gripX: 0.48,
    gripY: 0.84,
    rigLengthPx: 112,
    widthScale: 1.75,
    handRotateDeg: 0,
    iconRotateDeg: 42,
  },
  belati_ganda: {
    atlasUrl: shopWeaponsAUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    gripX: 0.50,
    gripY: 0.72,
    rigLengthPx: 60,
    handRotateDeg: 0,
    iconRotateDeg: 38,
  },
  katana_ganda: {
    atlasUrl: bladesAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    gripX: 0.48,
    gripY: 0.84,
    rigLengthPx: 86,
    handRotateDeg: 0,
    iconRotateDeg: 42,
  },
  tombak_naga: {
    atlasUrl: exoticAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    gripX: 0.56,
    gripY: 0.72,
    rigLengthPx: 116,
    handRotateDeg: 0,
    iconRotateDeg: 38,
  },
  naginata: {
    atlasUrl: exoticAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    gripX: 0.56,
    gripY: 0.72,
    rigLengthPx: 114,
    handRotateDeg: 0,
    iconRotateDeg: 38,
  },
  kipas_raksasa: {
    atlasUrl: exoticAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    gripX: 0.50,
    gripY: 0.88,
    rigLengthPx: 72,
    handRotateDeg: 0,
    iconRotateDeg: 18,
  },
  shuriken_fuma: {
    atlasUrl: exoticAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 238,
    gripX: 0.50,
    gripY: 0.50,
    rigLengthPx: 56,
    handRotateDeg: 0,
    iconRotateDeg: 12,
  },
  sabit_gelap: {
    atlasUrl: exoticAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    gripX: 0.50,
    gripY: 0.78,
    rigLengthPx: 102,
    handRotateDeg: 0,
    iconRotateDeg: 30,
  },
  kusarigama: {
    atlasUrl: exoticAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    gripX: 0.50,
    gripY: 0.78,
    rigLengthPx: 88,
    handRotateDeg: 0,
    iconRotateDeg: 32,
  },
  tongkat_bo: {
    atlasUrl: shopWeaponsBUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    gripX: 0.50,
    gripY: 0.55,
    rigLengthPx: 112,
    handRotateDeg: 0,
    iconRotateDeg: 40,
  },
};

/**
 * Per-item unique CAS Weapon overrides for Shop & special weapons so each
 * named weapon in Toko Desa renders identically in icons AND in the 5-finger Hybrid Rig!
 */
export const CAS_WEAPON_ITEM_SPECS: Record<string, CasWeaponRigSpec> = {
  w_kunai_kayu: {
    atlasUrl: shopWeaponsAUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 236,
    gripX: 0.50,
    gripY: 0.74,
    rigLengthPx: 54,
    handRotateDeg: 0,
    iconRotateDeg: 40,
  },
  w_belati_bayangan: {
    atlasUrl: shopWeaponsAUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    gripX: 0.50,
    gripY: 0.72,
    rigLengthPx: 62,
    handRotateDeg: 0,
    iconRotateDeg: 38,
  },
  w_belati_bisa_viper: {
    atlasUrl: shopWeaponsAUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    gripX: 0.50,
    gripY: 0.76,
    rigLengthPx: 64,
    handRotateDeg: 0,
    iconRotateDeg: 36,
  },
  w_pedang_baja_jounin: {
    atlasUrl: shopWeaponsAUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    gripX: 0.50,
    gripY: 0.84,
    rigLengthPx: 96,
    handRotateDeg: 0,
    iconRotateDeg: 42,
  },
  w_katana_daun: {
    atlasUrl: shopWeaponsBUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    gripX: 0.50,
    gripY: 0.85,
    rigLengthPx: 92,
    handRotateDeg: 0,
    iconRotateDeg: 42,
  },
  w_kipas_dewa_angin: {
    atlasUrl: shopWeaponsBUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 242,
    gripX: 0.50,
    gripY: 0.88,
    rigLengthPx: 76,
    handRotateDeg: 0,
    iconRotateDeg: 18,
  },
  w_tombak_baja_kage: {
    atlasUrl: shopWeaponsBUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    gripX: 0.50,
    gripY: 0.68,
    rigLengthPx: 116,
    handRotateDeg: 0,
    iconRotateDeg: 38,
  },
};

// ============================================================================
// 2. BACK ITEM ATLAS REGISTRY (RIG + UI ICONS)
// ============================================================================

export const CAS_BACK_ITEM_SPECS: Partial<Record<BackVisualStyle, CasBackItemRigSpec>> = {
  gulungan: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    anchorX: 0.52,
    anchorY: 0.52,
    rigSizePx: 66,
    offsetX: -12,
    offsetY: 2,
    baseRotateDeg: -6,
  },
  pedang_punggung: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    anchorX: 0.52,
    anchorY: 0.54,
    rigSizePx: 88,
    offsetX: -6,
    offsetY: -8,
    baseRotateDeg: 4,
  },
  labu_pasir: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    anchorX: 0.55,
    anchorY: 0.50,
    rigSizePx: 68,
    offsetX: -16,
    offsetY: 2,
    baseRotateDeg: -8,
  },
  kendi_sake_oni: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    anchorX: 0.55,
    anchorY: 0.50,
    rigSizePx: 66,
    offsetX: -15,
    offsetY: 2,
    baseRotateDeg: -6,
  },
  sayap_api: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    anchorX: 0.50,
    anchorY: 0.56,
    rigSizePx: 98,
    offsetX: -12,
    offsetY: -4,
    baseRotateDeg: 0,
  },
  ekor_kitsune: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    anchorX: 0.50,
    anchorY: 0.62,
    rigSizePx: 96,
    offsetX: -16,
    offsetY: 16,
    baseRotateDeg: -8,
  },
  sayap_naga: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    tintMode: 'dark_steel',
    anchorX: 0.50,
    anchorY: 0.56,
    rigSizePx: 102,
    offsetX: -12,
    offsetY: -6,
    baseRotateDeg: 0,
  },
  sayap_gagak: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    tintMode: 'obsidian_wing',
    anchorX: 0.50,
    anchorY: 0.56,
    rigSizePx: 98,
    offsetX: -12,
    offsetY: -4,
    baseRotateDeg: 0,
  },
  sayap_kristal: {
    atlasUrl: backAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    tintMode: 'ice_crystal',
    anchorX: 0.50,
    anchorY: 0.56,
    rigSizePx: 98,
    offsetX: -12,
    offsetY: -4,
    baseRotateDeg: 0,
  },
  shuriken_punggung: {
    atlasUrl: exoticAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 238,
    anchorX: 0.50,
    anchorY: 0.50,
    rigSizePx: 72,
    offsetX: -13,
    offsetY: 0,
    baseRotateDeg: 14,
  },
  kipas_perang: {
    atlasUrl: shopBackPackUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 242,
    anchorX: 0.50,
    anchorY: 0.56,
    rigSizePx: 82,
    offsetX: -12,
    offsetY: -2,
    baseRotateDeg: -14,
  },
  jubah_angin: {
    atlasUrl: shopBackPackUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 242,
    anchorX: 0.62,
    anchorY: 0.34,
    rigSizePx: 92,
    offsetX: -14,
    offsetY: 4,
    baseRotateDeg: 0,
  },
  rantai_jiwa: {
    atlasUrl: shopBackPackUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 240,
    anchorX: 0.52,
    anchorY: 0.50,
    rigSizePx: 88,
    offsetX: -10,
    offsetY: -2,
    baseRotateDeg: 0,
  },
  cincin_petir: {
    atlasUrl: shopBackPackUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 242,
    anchorX: 0.50,
    anchorY: 0.50,
    rigSizePx: 98,
    offsetX: -8,
    offsetY: -6,
    baseRotateDeg: 0,
  },
  drum_raijin: {
    atlasUrl: shopBackPackUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 242,
    anchorX: 0.50,
    anchorY: 0.50,
    rigSizePx: 98,
    offsetX: -8,
    offsetY: -6,
    baseRotateDeg: 0,
  },
};

// ============================================================================
// 3. HEADGEAR ATLAS REGISTRY (3/4 RIGHT-ALIGNED RIG + UI ICONS)
// ============================================================================

export const CAS_HEADGEAR_SPECS: Partial<Record<HeadgearType, CasHeadgearRigSpec>> = {
  topi_ronin: {
    atlasUrl: headgearAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
    // Crop cleanly above the hanging chin-cord bow so the character's face & eyes stay 100% unobstructed!
    inset: { x0: 0, y0: 0, x1: 1, y1: 0.64 },
    anchorX: 0.50,
    anchorY: 0.72,
    rigWidthPx: 96,
    offsetX: 0,
    offsetY: -22,
    baseRotateDeg: -2,
  },
  topeng_anbu: {
    atlasUrl: headgearAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    mirrorX: true, // raw mask snout faces left -> mirror cleanly to face 3/4 RIGHT
    anchorX: 0.46,
    anchorY: 0.56,
    rigWidthPx: 46,
    offsetX: 6.5,
    offsetY: 1.5,
    baseRotateDeg: 0,
  },
  helm_samurai: {
    atlasUrl: headgearAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
    mirrorX: true, // raw kabuto visor faces left -> mirror cleanly to face 3/4 RIGHT
    // Crop cleanly above the detached neck-guard bib so the face & eyes stay crisp beneath the visor!
    inset: { x0: 0, y0: 0, x1: 1, y1: 0.76 },
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 240,
    anchorX: 0.50,
    anchorY: 0.58,
    rigWidthPx: 78,
    offsetX: -1.5,
    offsetY: -18,
    baseRotateDeg: -1,
  },
  topi_kage: {
    atlasUrl: headgearAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
    mirrorX: true, // align front kanji crown cleanly toward 3/4 RIGHT
    anchorX: 0.50,
    anchorY: 0.50,
    rigWidthPx: 86,
    offsetX: 0,
    offsetY: -21,
    baseRotateDeg: -2,
  },
};

// ============================================================================
// 4. 6 PURE SLEEVELESS FITTED TORSO PLATES (FROM THE 2 NEW TORSO ATLASES)
// ============================================================================

export const CAS_TORSO_SLICE_SPECS: Record<BodyTemplateKey, CasSpriteSliceSpec> = {
  genin_tactical: {
    atlasUrl: torsoTacticalAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 0,
  },
  haori_coat: {
    atlasUrl: torsoTacticalAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 0,
    // Keep solid white haori fabric opaque (outer flood-fill only!)
    clearInteriorWhiteHoles: false,
  },
  anbu_stealth: {
    atlasUrl: torsoTacticalAtlasUrl,
    cols: 2,
    rows: 2,
    col: 0,
    row: 1,
  },
  kunoichi_tactical: {
    atlasUrl: torsoTacticalAtlasUrl,
    cols: 2,
    rows: 2,
    col: 1,
    row: 1,
  },
  samurai_armor: {
    atlasUrl: torsoEliteAtlasUrl,
    cols: 2,
    rows: 1,
    col: 0,
    row: 0,
    // Remove pure-white empty interior of the left open armhole loop cleanly!
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 244,
  },
  akatsuki_cloak: {
    atlasUrl: torsoEliteAtlasUrl,
    cols: 2,
    rows: 1,
    col: 1,
    row: 0,
    // Remove pure-white empty interior of the left open armhole loop cleanly!
    clearInteriorWhiteHoles: true,
    interiorWhiteThreshold: 244,
  },
};

export interface CasShopTorsoRegistryEntry {
  /** Key used for mesh compilation & sprite caching */
  plateKey: string;
  /** Inherited calibrated Hybrid Rig torso socket profile (ZERO skeleton changes!) */
  baseTemplate: BodyTemplateKey;
  /** Slice spec into either core or Shop expansion torso atlas */
  slice: CasSpriteSliceSpec;
  /** Harmonized sleeve/trouser primary hex matching this unique torso artwork */
  nativePrimary: string;
  /** Harmonized belt/trim accent hex matching this unique torso artwork */
  nativeAccent: string;
  /** True -> render native hand-painted colors directly without over-dyeing */
  preserveNativeColors: boolean;
}

/**
 * Complete per-item registry for all 18 Toko Desa outfits (`slot: 'badan'`).
 * Every Shop outfit maps to a pure sleeveless/armless/headless/legless 3/4 RIGHT
 * torso plate used IDENTICALLY by the Hybrid Paper Doll + Skeletal Rig AND all UI icons!
 */
export const CAS_SHOP_TORSO_BY_ITEM_ID: Record<string, CasShopTorsoRegistryEntry> = {
  b_tunik_pemula: {
    plateKey: 'genin_tactical',
    baseTemplate: 'genin_tactical',
    slice: CAS_TORSO_SLICE_SPECS.genin_tactical,
    nativePrimary: '#2E3B4E',
    nativeAccent: '#C9342B',
    preserveNativeColors: false, // Starter Genin respects player's chosen outfit colors
  },
  b_ns_set_01_1: {
    plateKey: 'kunoichi_tactical',
    baseTemplate: 'kunoichi_tactical',
    slice: CAS_TORSO_SLICE_SPECS.kunoichi_tactical,
    nativePrimary: '#7F1D3A',
    nativeAccent: '#F1C40F',
    preserveNativeColors: true,
  },
  b_ns_set_06_0: {
    plateKey: 'shop_tunik_hijau',
    baseTemplate: 'genin_tactical',
    slice: { atlasUrl: shopTorsosAUrl, cols: 2, rows: 2, col: 0, row: 0 },
    nativePrimary: '#2E6B40',
    nativeAccent: '#9A5B2C',
    preserveNativeColors: true,
  },
  b_ns_set_02_0: {
    plateKey: 'shop_jaket_petir',
    baseTemplate: 'genin_tactical',
    slice: { atlasUrl: shopTorsosAUrl, cols: 2, rows: 2, col: 1, row: 0 },
    nativePrimary: '#293250',
    nativeAccent: '#E2E624',
    preserveNativeColors: true,
  },
  b_ns_set_08_0: {
    plateKey: 'shop_jubah_gading',
    baseTemplate: 'haori_coat',
    slice: { atlasUrl: shopTorsosAUrl, cols: 2, rows: 2, col: 0, row: 1, clearInteriorWhiteHoles: false },
    nativePrimary: '#E8DFC5',
    nativeAccent: '#B9242E',
    preserveNativeColors: true,
  },
  b_ns_set_04_0: {
    plateKey: 'shop_jaket_ungu',
    baseTemplate: 'genin_tactical',
    slice: { atlasUrl: shopTorsosAUrl, cols: 2, rows: 2, col: 1, row: 1 },
    nativePrimary: '#4D2C7A',
    nativeAccent: '#D49E35',
    preserveNativeColors: true,
  },
  b_ns_set_07_0: {
    plateKey: 'shop_baju_harimau',
    baseTemplate: 'genin_tactical',
    slice: {
      atlasUrl: shopTorsosBUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 0,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 242,
      holeClearMaxY: 0.48,
    },
    nativePrimary: '#D98C26',
    nativeAccent: '#5C3A21',
    preserveNativeColors: true,
  },
  b_ns_set_1190_0: {
    plateKey: 'shop_jaket_kage_oranye',
    baseTemplate: 'genin_tactical',
    slice: {
      atlasUrl: shopTorsosBUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 0,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.46,
    },
    nativePrimary: '#E34E1B',
    nativeAccent: '#1E2028',
    preserveNativeColors: true,
  },
  b_ns_set_1201_0: {
    plateKey: 'shop_kimono_sakura',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: shopTorsosBUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 1,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 246,
      holeClearMaxY: 0.42,
    },
    nativePrimary: '#F7C1D4',
    nativeAccent: '#7C1D3A',
    preserveNativeColors: true,
  },
  b_ns_set_1000_0: {
    plateKey: 'shop_mantel_tengkorak',
    baseTemplate: 'anbu_stealth',
    slice: {
      atlasUrl: shopTorsosBUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 1,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 242,
      holeClearMaxY: 0.46,
    },
    nativePrimary: '#23252C',
    nativeAccent: '#9F212B',
    preserveNativeColors: true,
  },
  b_ns_set_03_0: {
    plateKey: 'shop_zirah_pelat_baja',
    baseTemplate: 'samurai_armor',
    slice: { atlasUrl: shopTorsosCUrl, cols: 2, rows: 2, col: 0, row: 0 },
    nativePrimary: '#7C8798',
    nativeAccent: '#254E8A',
    preserveNativeColors: true,
  },
  b_ns_set_1100_0: {
    plateKey: 'shop_zirah_labalaba',
    baseTemplate: 'samurai_armor',
    slice: { atlasUrl: shopTorsosCUrl, cols: 2, rows: 2, col: 1, row: 0 },
    nativePrimary: '#2D2542',
    nativeAccent: '#E11D48',
    preserveNativeColors: true,
  },
  b_ns_set_1150_0: {
    plateKey: 'shop_zirah_pendekar_api',
    baseTemplate: 'samurai_armor',
    slice: { atlasUrl: shopTorsosCUrl, cols: 2, rows: 2, col: 0, row: 1 },
    nativePrimary: '#9F2426',
    nativeAccent: '#D99B26',
    preserveNativeColors: true,
  },
  b_ns_set_05_0: {
    plateKey: 'shop_jubah_kerah_besi',
    baseTemplate: 'anbu_stealth',
    slice: { atlasUrl: shopTorsosCUrl, cols: 2, rows: 2, col: 1, row: 1 },
    nativePrimary: '#4B525E',
    nativeAccent: '#9F2B2B',
    preserveNativeColors: true,
  },
  b_ns_set_09_0: {
    plateKey: 'shop_rompi_tanpa_lengan',
    baseTemplate: 'genin_tactical',
    slice: {
      atlasUrl: shopTorsosCUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 1,
      tintMode: 'warm_olive',
    },
    nativePrimary: '#5B6244',
    nativeAccent: '#B86A28',
    preserveNativeColors: true,
  },
  b_ns_set_1180_0: {
    plateKey: 'akatsuki_cloak',
    baseTemplate: 'akatsuki_cloak',
    slice: CAS_TORSO_SLICE_SPECS.akatsuki_cloak,
    nativePrimary: '#1E1D24',
    nativeAccent: '#C62828',
    preserveNativeColors: true,
  },
  b_ns_set_1301_0: {
    plateKey: 'samurai_armor',
    baseTemplate: 'samurai_armor',
    slice: CAS_TORSO_SLICE_SPECS.samurai_armor,
    nativePrimary: '#991B1B',
    nativeAccent: '#D97706',
    preserveNativeColors: true,
  },
  b_ns_set_1401_0: {
    plateKey: 'anbu_stealth',
    baseTemplate: 'anbu_stealth',
    slice: CAS_TORSO_SLICE_SPECS.anbu_stealth,
    nativePrimary: '#363C4A',
    nativeAccent: '#C9342B',
    preserveNativeColors: true,
  },
  // === DEDICATED KUNOICHI (WANITA) SHOP OUTFITS (Lv.1 - Lv.70) ===
  b_f_tunik_hijau: {
    plateKey: 'kunoichi_tunik_hijau',
    baseTemplate: 'kunoichi_tactical',
    slice: { atlasUrl: kunoichiTorsosAUrl, cols: 2, rows: 2, col: 0, row: 0 },
    nativePrimary: '#1E7A4B',
    nativeAccent: '#EADBB9',
    preserveNativeColors: true,
  },
  b_f_jaket_petir: {
    plateKey: 'kunoichi_jaket_petir',
    baseTemplate: 'kunoichi_tactical',
    slice: { atlasUrl: kunoichiTorsosAUrl, cols: 2, rows: 2, col: 1, row: 0 },
    nativePrimary: '#292C52',
    nativeAccent: '#EAB308',
    preserveNativeColors: true,
  },
  b_f_kimono_gading: {
    plateKey: 'kunoichi_kimono_gading',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosAUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 1,
      clearInteriorWhiteHoles: false,
    },
    nativePrimary: '#EFE5CE',
    nativeAccent: '#B91C1C',
    preserveNativeColors: true,
  },
  b_f_zirah_perak: {
    plateKey: 'kunoichi_zirah_perak',
    baseTemplate: 'kunoichi_tactical',
    slice: { atlasUrl: kunoichiTorsosAUrl, cols: 2, rows: 2, col: 1, row: 1 },
    nativePrimary: '#6E7F91',
    nativeAccent: '#1E5B6B',
    preserveNativeColors: true,
  },
  b_f_jaket_lembayung: {
    plateKey: 'kunoichi_jaket_lembayung',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosBUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 0,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.45,
    },
    nativePrimary: '#5B2C6F',
    nativeAccent: '#D4A037',
    preserveNativeColors: true,
  },
  b_f_jubah_besi: {
    plateKey: 'kunoichi_jubah_besi',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosBUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 0,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.45,
    },
    nativePrimary: '#525866',
    nativeAccent: '#C53030',
    preserveNativeColors: true,
  },
  b_f_rompi_malam: {
    plateKey: 'kunoichi_rompi_malam',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosBUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 1,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.45,
    },
    nativePrimary: '#1E2A4A',
    nativeAccent: '#F48FB1',
    preserveNativeColors: true,
  },
  b_f_baju_macan: {
    plateKey: 'kunoichi_baju_macan',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosBUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 1,
      mirrorX: true, // mirror cleanly to canonical 3/4 RIGHT
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.45,
    },
    nativePrimary: '#D98E2B',
    nativeAccent: '#991B1B',
    preserveNativeColors: true,
  },
  b_f_jubah_bayangan: {
    plateKey: 'kunoichi_jubah_bayangan',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosCUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 0,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.42,
    },
    nativePrimary: '#23242D',
    nativeAccent: '#B91C1C',
    preserveNativeColors: true,
  },
  b_f_jaket_kage: {
    plateKey: 'kunoichi_jaket_kage',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosCUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 0,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.44,
    },
    nativePrimary: '#E3561C',
    nativeAccent: '#EAB308',
    preserveNativeColors: true,
  },
  b_f_zirah_bara: {
    plateKey: 'kunoichi_zirah_bara',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosCUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 1,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.44,
    },
    nativePrimary: '#991B1B',
    nativeAccent: '#D99B26',
    preserveNativeColors: true,
  },
  b_f_zirah_anbu: {
    plateKey: 'kunoichi_zirah_anbu',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosCUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 1,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.44,
    },
    nativePrimary: '#1F2436',
    nativeAccent: '#CBD5E1',
    preserveNativeColors: true,
  },
  b_f_mantel_rembulan: {
    plateKey: 'kunoichi_mantel_rembulan',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosDUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 0,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.45,
    },
    nativePrimary: '#34245C',
    nativeAccent: '#CBD5E1',
    preserveNativeColors: true,
  },
  b_f_zirah_teratai: {
    plateKey: 'kunoichi_zirah_teratai',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosDUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 0,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.45,
    },
    nativePrimary: '#2A1D38',
    nativeAccent: '#FACC15',
    preserveNativeColors: true,
  },
  b_f_zirah_phoenix: {
    plateKey: 'kunoichi_zirah_phoenix',
    baseTemplate: 'kunoichi_tactical',
    slice: {
      atlasUrl: kunoichiTorsosDUrl,
      cols: 2,
      rows: 2,
      col: 0,
      row: 1,
      clearInteriorWhiteHoles: true,
      interiorWhiteThreshold: 244,
      holeClearMaxY: 0.45,
    },
    nativePrimary: '#A31621',
    nativeAccent: '#F59E0B',
    preserveNativeColors: true,
  },
  // === GENDER-TAILORED BOSS ARMOR VARIANTS ===
  b_set_tamamitsune_m: {
    plateKey: 'boss_tamamitsune_male',
    baseTemplate: 'haori_coat',
    slice: {
      atlasUrl: kunoichiTorsosDUrl,
      cols: 2,
      rows: 2,
      col: 1,
      row: 1,
      clearInteriorWhiteHoles: false,
    },
    nativePrimary: '#8C1D35',
    nativeAccent: '#E8DFC5',
    preserveNativeColors: true,
  },
  b_set_sisik_f: {
    plateKey: 'boss_sisik_kunoichi',
    baseTemplate: 'kunoichi_tactical',
    slice: { atlasUrl: kunoichiBossTorsosUrl, cols: 2, rows: 2, col: 0, row: 0 },
    nativePrimary: '#276749',
    nativeAccent: '#A97142',
    preserveNativeColors: true,
  },
  b_set_magnamaru_f: {
    plateKey: 'boss_magnamaru_kunoichi',
    baseTemplate: 'kunoichi_tactical',
    slice: { atlasUrl: kunoichiBossTorsosUrl, cols: 2, rows: 2, col: 1, row: 0 },
    nativePrimary: '#2B4C9E',
    nativeAccent: '#38BDF8',
    preserveNativeColors: true,
  },
  b_set_raijinga_f: {
    plateKey: 'boss_raijinga_kunoichi',
    baseTemplate: 'kunoichi_tactical',
    slice: { atlasUrl: kunoichiBossTorsosUrl, cols: 2, rows: 2, col: 0, row: 1 },
    nativePrimary: '#D99B16',
    nativeAccent: '#1E293B',
    preserveNativeColors: true,
  },
  b_set_naga_f: {
    plateKey: 'boss_naga_kunoichi',
    baseTemplate: 'kunoichi_tactical',
    slice: { atlasUrl: kunoichiBossTorsosUrl, cols: 2, rows: 2, col: 1, row: 1 },
    nativePrimary: '#261414',
    nativeAccent: '#EA580C',
    preserveNativeColors: true,
  },
};

const SHOP_TORSO_BY_COSTUME_ID: Record<string, CasShopTorsoRegistryEntry> = {
  set_01_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_tunik_pemula,
  set_01_1: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_01_1,
  set_06_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_06_0,
  set_02_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_02_0,
  set_08_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_08_0,
  set_03_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_03_0,
  set_04_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_04_0,
  set_05_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_05_0,
  set_09_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_09_0,
  set_07_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_07_0,
  set_1180_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_1180_0,
  set_1190_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_1190_0,
  set_1201_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_1201_0,
  set_1000_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_1000_0,
  set_1301_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_1301_0,
  set_1100_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_1100_0,
  set_1150_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_1150_0,
  set_1401_0: CAS_SHOP_TORSO_BY_ITEM_ID.b_ns_set_1401_0,
};

export function resolveCasShopTorsoEntry(
  bodyEquipmentId?: string,
  ninjaSagaCostumeId?: string
): CasShopTorsoRegistryEntry | null {
  if (bodyEquipmentId && CAS_SHOP_TORSO_BY_ITEM_ID[bodyEquipmentId]) {
    return CAS_SHOP_TORSO_BY_ITEM_ID[bodyEquipmentId];
  }
  if (ninjaSagaCostumeId && SHOP_TORSO_BY_COSTUME_ID[ninjaSagaCostumeId]) {
    return SHOP_TORSO_BY_COSTUME_ID[ninjaSagaCostumeId];
  }
  return null;
}

// ============================================================================
// ATLAS IMAGE LOADER, CHROMA-KEY EXTRACTOR & EVENT SUBSCRIPTION
// ============================================================================

const rawAtlasImages = new Map<string, HTMLImageElement>();
const atlasPromises = new Map<string, Promise<HTMLImageElement>>();
const extractedCache = new Map<string, ExtractedCasSprite>();
const readyListeners = new Set<() => void>();

export function onCasAtlasReady(listener: () => void): () => void {
  readyListeners.add(listener);
  return () => readyListeners.delete(listener);
}

function notifyAtlasReady(): void {
  readyListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore subscriber errors
    }
  });
}

function ensureRawAtlasImage(url: string): HTMLImageElement | null {
  const cached = rawAtlasImages.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return cached;
  }
  if (typeof Image === 'undefined') return null;
  if (!atlasPromises.has(url)) {
    const p = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        rawAtlasImages.set(url, img);
        notifyAtlasReady();
        resolve(img);
      };
      img.onerror = (err) => reject(err);
      img.src = url;
    });
    atlasPromises.set(url, p);
  }
  return null;
}

/**
 * Removes solid white background via border flood-fill, optionally clears
 * enclosed pure-white holes (armholes / kunai rings), applies optional tinting,
 * and crops tightly to the non-transparent bounding box.
 */
function sliceAndCleanCell(
  img: HTMLImageElement,
  spec: CasSpriteSliceSpec,
  iconRotateDeg = 0
): ExtractedCasSprite {
  const cellW = Math.floor(img.naturalWidth / spec.cols);
  const cellH = Math.floor(img.naturalHeight / spec.rows);
  const sx0 = spec.col * cellW + Math.round((spec.inset?.x0 ?? 0) * cellW);
  const sy0 = spec.row * cellH + Math.round((spec.inset?.y0 ?? 0) * cellH);
  const sx1 = spec.col * cellW + Math.round((spec.inset?.x1 ?? 1) * cellW);
  const sy1 = spec.row * cellH + Math.round((spec.inset?.y1 ?? 1) * cellH);
  const sw = Math.max(4, sx1 - sx0);
  const sh = Math.max(4, sy1 - sy0);

  const work = document.createElement('canvas');
  work.width = sw;
  work.height = sh;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  if (!wctx) {
    return { canvas: work, width: sw, height: sh, iconDataUrl: '' };
  }

  if (spec.mirrorX) {
    wctx.save();
    wctx.translate(sw, 0);
    wctx.scale(-1, 1);
    wctx.drawImage(img, sx0, sy0, sw, sh, 0, 0, sw, sh);
    wctx.restore();
  } else {
    wctx.drawImage(img, sx0, sy0, sw, sh, 0, 0, sw, sh);
  }

  const imgData = wctx.getImageData(0, 0, sw, sh);
  const d = imgData.data;
  const total = sw * sh;
  const visited = new Uint8Array(total);
  const isBg = new Uint8Array(total);

  const isNearWhite = (idx: number, minLum: number, maxSat: number) => {
    const r = d[idx];
    const g = d[idx + 1];
    const b = d[idx + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const lum = (r + g + b) / 3;
    return lum >= minLum && maxC - minC <= maxSat;
  };

  // 1. Border flood-fill removal (eliminates pure white studio backdrop cleanly)
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x: number, y: number) => {
    const p = y * sw + x;
    if (visited[p]) return;
    if (isNearWhite(p * 4, 224, 28)) {
      visited[p] = 1;
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < sw; x++) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(sw - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % sw;
    const y = (p - x) / sw;
    if (x > 0) enqueueIfBg(x - 1, y);
    if (x + 1 < sw) enqueueIfBg(x + 1, y);
    if (y > 0) enqueueIfBg(x, y - 1);
    if (y + 1 < sh) enqueueIfBg(x, y + 1);
  }

  // 2. Soft anti-aliased fringe feathering along bg boundary
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const p = y * sw + x;
      if (isBg[p]) continue;
      const touchesBg =
        isBg[p - 1] || isBg[p + 1] || isBg[p - sw] || isBg[p + sw];
      if (!touchesBg) continue;
      const idx = p * 4;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      if (lum > 205 && maxC - minC < 34) {
        const keep = Math.max(0, Math.min(1, (242 - lum) / 40));
        d[idx + 3] = Math.round(d[idx + 3] * keep);
      }
    }
  }

  for (let p = 0; p < total; p++) {
    if (isBg[p]) {
      d[p * 4 + 3] = 0;
    }
  }

  // 3. Optional enclosed pure-white hole clearing (armholes on dark garments, kunai/shuriken rings)
  if (spec.clearInteriorWhiteHoles) {
    const thresh = spec.interiorWhiteThreshold ?? 242;
    const maxHoleY = spec.holeClearMaxY ? Math.round(sh * spec.holeClearMaxY) : sh;
    const holeVisited = new Uint8Array(total);
    const hq = new Int32Array(total);
    for (let p = 0; p < total; p++) {
      if (isBg[p] || holeVisited[p]) continue;
      const py = (p - (p % sw)) / sw;
      if (py > maxHoleY) continue;
      if (!isNearWhite(p * 4, thresh, 12)) continue;
      // Flood-fill contiguous interior pure-white island
      let hh = 0;
      let ht = 0;
      holeVisited[p] = 1;
      hq[ht++] = p;
      const island: number[] = [p];
      let exceedsCutoff = false;
      while (hh < ht) {
        const cp = hq[hh++];
        const cx = cp % sw;
        const cy = (cp - cx) / sw;
        if (cy > maxHoleY) {
          exceedsCutoff = true;
        }
        const neighbors = [
          cx > 0 ? cp - 1 : -1,
          cx + 1 < sw ? cp + 1 : -1,
          cy > 0 ? cp - sw : -1,
          cy + 1 < sh ? cp + sw : -1,
        ];
        for (const np of neighbors) {
          if (np < 0 || isBg[np] || holeVisited[np]) continue;
          if (isNearWhite(np * 4, thresh - 8, 18)) {
            holeVisited[np] = 1;
            hq[ht++] = np;
            island.push(np);
          }
        }
      }
      // Clear meaningful enclosed white hole islands (avoid tiny 2px specular glints!)
      if (island.length >= 28 && !exceedsCutoff) {
        for (const ip of island) {
          d[ip * 4 + 3] = 0;
        }
      }
    }
  }

  // 4. Optional artistic tint transforms for elemental/shop variants
  if (spec.tintMode && spec.tintMode !== 'none') {
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 16) continue;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // Preserve deep ink outline!
      if (lum < 42) continue;

      if (spec.tintMode === 'lightning_cyan') {
        // Shift fiery reds/oranges into luminous electric sky-blue + gold accents
        if (r > b + 28) {
          d[i] = Math.round(b * 0.55 + 48);
          d[i + 1] = Math.round(Math.min(255, g * 0.72 + 125));
          d[i + 2] = Math.round(Math.min(255, r * 1.05 + 35));
        }
      } else if (spec.tintMode === 'dark_steel') {
        // Forged heavy dark gunmetal steel with crisp metallic highlight
        const s = Math.round(lum * 0.76);
        d[i] = Math.min(255, Math.round(s * 0.92));
        d[i + 1] = Math.min(255, Math.round(s * 0.96));
        d[i + 2] = Math.min(255, Math.round(s * 1.08 + 8));
      } else if (spec.tintMode === 'obsidian_wing') {
        // Raven / dark shadow feather plumes with subtle violet-slate rim
        d[i] = Math.round(lum * 0.28 + 10);
        d[i + 1] = Math.round(lum * 0.26 + 10);
        d[i + 2] = Math.round(lum * 0.36 + 18);
      } else if (spec.tintMode === 'ice_crystal') {
        d[i] = Math.min(255, Math.round(lum * 0.62 + 45));
        d[i + 1] = Math.min(255, Math.round(lum * 0.92 + 45));
        d[i + 2] = Math.min(255, Math.round(lum * 1.12 + 55));
      } else if (spec.tintMode === 'warm_olive') {
        // Shift cool slate fabric to tactical shinobi olive-khaki while warming red cord to amber-bronze
        if (r > g + 26 && r > b + 20) {
          d[i] = Math.min(255, Math.round(r * 1.08 + 14));
          d[i + 1] = Math.min(255, Math.round(g * 1.35 + 38));
          d[i + 2] = Math.round(b * 0.75);
        } else {
          d[i] = Math.min(255, Math.round(lum * 1.02 + 14));
          d[i + 1] = Math.min(255, Math.round(lum * 1.08 + 18));
          d[i + 2] = Math.round(lum * 0.72 + 4);
        }
      }
    }
  }

  wctx.putImageData(imgData, 0, 0);

  // 5. Compute tight non-transparent bounding box
  let minX = sw;
  let minY = sh;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4 + 3] > 22) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { canvas: work, width: sw, height: sh, iconDataUrl: '' };
  }

  const pad = 2;
  const cx0 = Math.max(0, minX - pad);
  const cy0 = Math.max(0, minY - pad);
  const cw = Math.min(sw - cx0, maxX - minX + 1 + pad * 2);
  const ch = Math.min(sh - cy0, maxY - minY + 1 + pad * 2);

  const cropped = document.createElement('canvas');
  cropped.width = cw;
  cropped.height = ch;
  const cctx = cropped.getContext('2d');
  if (cctx) {
    cctx.drawImage(work, cx0, cy0, cw, ch, 0, 0, cw, ch);
  }

  // 6. Build crisp square 128x128 UI icon data URL for Shop & Inventory
  let iconDataUrl = '';
  try {
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 128;
    iconCanvas.height = 128;
    const ictx = iconCanvas.getContext('2d');
    if (ictx) {
      const rad = (iconRotateDeg * Math.PI) / 180;
      const cos = Math.abs(Math.cos(rad));
      const sin = Math.abs(Math.sin(rad));
      const rotW = cw * cos + ch * sin;
      const rotH = cw * sin + ch * cos;
      const scale = Math.min(112 / Math.max(1, rotW), 112 / Math.max(1, rotH));
      ictx.save();
      ictx.translate(64, 64);
      ictx.rotate(rad);
      ictx.scale(scale, scale);
      ictx.drawImage(cropped, -cw / 2, -ch / 2);
      ictx.restore();
      iconDataUrl = iconCanvas.toDataURL('image/png');
    }
  } catch {
    iconDataUrl = '';
  }

  return {
    canvas: cropped,
    width: cw,
    height: ch,
    iconDataUrl,
  };
}

function getOrExtract(
  cacheKey: string,
  spec: CasSpriteSliceSpec,
  iconRotateDeg = 0
): ExtractedCasSprite | null {
  const hit = extractedCache.get(cacheKey);
  if (hit) return hit;
  const img = ensureRawAtlasImage(spec.atlasUrl);
  if (!img) return null;
  const result = sliceAndCleanCell(img, spec, iconRotateDeg);
  extractedCache.set(cacheKey, result);
  return result;
}

// ============================================================================
// PUBLIC SYNC GETTERS FOR LIVE 60FPS HYBRID RIG & UI ICONS
// ============================================================================

const dualWeaponIconCache = new Map<string, string>();
const dyedIconCache = new Map<string, string>();

function buildCrossedDualWeaponIcon(sprite: ExtractedCasSprite, cacheKey: string): string {
  const hit = dualWeaponIconCache.get(cacheKey);
  if (hit) return hit;
  try {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (!ctx) return sprite.iconDataUrl;
    const scale = Math.min(96 / Math.max(1, sprite.height), 52 / Math.max(1, sprite.width));
    const drawOne = (deg: number, flipX: boolean) => {
      ctx.save();
      ctx.translate(64, 64);
      ctx.rotate((deg * Math.PI) / 180);
      ctx.scale(flipX ? -scale : scale, scale);
      ctx.drawImage(sprite.canvas, -sprite.width / 2, -sprite.height / 2);
      ctx.restore();
    };
    drawOne(-34, true);
    drawOne(34, false);
    const url = c.toDataURL('image/png');
    dualWeaponIconCache.set(cacheKey, url);
    return url;
  } catch {
    return sprite.iconDataUrl;
  }
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function buildDyedTorsoIconDataUrl(
  sprite: ExtractedCasSprite,
  cacheKey: string,
  primaryHex: string,
  accentHex?: string
): string {
  const hit = dyedIconCache.get(cacheKey);
  if (hit) return hit;
  const pRgb = parseHexRgb(primaryHex);
  if (!pRgb) return sprite.iconDataUrl;
  const aRgb = accentHex ? parseHexRgb(accentHex) : null;
  try {
    const w = sprite.width;
    const h = sprite.height;
    const work = document.createElement('canvas');
    work.width = w;
    work.height = h;
    const wctx = work.getContext('2d', { willReadFrequently: true });
    if (!wctx) return sprite.iconDataUrl;
    wctx.drawImage(sprite.canvas, 0, 0);
    const imgData = wctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const pLum = (0.299 * pRgb[0] + 0.587 * pRgb[1] + 0.114 * pRgb[2]) / 255;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 18) continue;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      // Preserve bold dark sumi-e ink outlines!
      if (lum < 0.17) continue;
      const isWarmAccent = r > b + 34 && r > g + 14;
      const target = isWarmAccent && aRgb ? aRgb : pRgb;
      const gain = isWarmAccent && aRgb ? Math.max(0.45, Math.min(1.45, lum * 1.45)) : Math.max(0.32, Math.min(1.5, (lum / Math.max(0.28, pLum * 0.65 + 0.35))));
      d[i] = Math.max(0, Math.min(255, Math.round(target[0] * gain)));
      d[i + 1] = Math.max(0, Math.min(255, Math.round(target[1] * gain)));
      d[i + 2] = Math.max(0, Math.min(255, Math.round(target[2] * gain)));
    }
    wctx.putImageData(imgData, 0, 0);

    const icon = document.createElement('canvas');
    icon.width = 128;
    icon.height = 128;
    const ictx = icon.getContext('2d');
    if (!ictx) return sprite.iconDataUrl;
    const scale = Math.min(112 / Math.max(1, w), 112 / Math.max(1, h));
    ictx.save();
    ictx.translate(64, 64);
    ictx.scale(scale, scale);
    ictx.drawImage(work, -w / 2, -h / 2);
    ictx.restore();
    const url = icon.toDataURL('image/png');
    dyedIconCache.set(cacheKey, url);
    return url;
  } catch {
    return sprite.iconDataUrl;
  }
}

export function getCasWeaponSpriteSync(
  style: WeaponVisualStyle | undefined,
  weaponId?: string
): { sprite: ExtractedCasSprite; spec: CasWeaponRigSpec } | null {
  if (weaponId && CAS_WEAPON_ITEM_SPECS[weaponId]) {
    const itemSpec = CAS_WEAPON_ITEM_SPECS[weaponId];
    const sprite = getOrExtract(`weapon_item:${weaponId}`, itemSpec, itemSpec.iconRotateDeg);
    if (!sprite) return null;
    return { sprite, spec: itemSpec };
  }
  if (!style) return null;
  const spec = CAS_WEAPON_SPECS[style];
  if (!spec) return null;
  const sprite = getOrExtract(`weapon:${style}`, spec, spec.iconRotateDeg);
  if (!sprite) return null;
  return { sprite, spec };
}

export function getCasBackItemSpriteSync(
  style: BackVisualStyle | undefined
): { sprite: ExtractedCasSprite; spec: CasBackItemRigSpec } | null {
  if (!style || style === 'tidak_ada') return null;
  const spec = CAS_BACK_ITEM_SPECS[style];
  if (!spec) return null;
  const sprite = getOrExtract(`back:${style}`, spec, 0);
  if (!sprite) return null;
  return { sprite, spec };
}

export function getCasHeadgearSpriteSync(
  headgear: HeadgearType | undefined
): { sprite: ExtractedCasSprite; spec: CasHeadgearRigSpec } | null {
  if (!headgear || headgear === 'tidak_ada') return null;
  const spec = CAS_HEADGEAR_SPECS[headgear];
  if (!spec) return null;
  const sprite = getOrExtract(`headgear:${headgear}`, spec, 0);
  if (!sprite) return null;
  return { sprite, spec };
}

export function getCasTorsoSpriteSync(
  templateId: BodyTemplateKey
): ExtractedCasSprite | null {
  const spec = CAS_TORSO_SLICE_SPECS[templateId];
  if (!spec) return null;
  return getOrExtract(`torso:${templateId}`, spec, 0);
}

export function getCasTorsoSpriteByPlateSync(
  plateKey: string,
  fallbackTemplate: BodyTemplateKey,
  sliceOverride?: CasSpriteSliceSpec
): ExtractedCasSprite | null {
  if (sliceOverride) {
    return getOrExtract(`torso_plate:${plateKey}`, sliceOverride, 0);
  }
  return getCasTorsoSpriteSync(fallbackTemplate);
}

/**
 * Resolves a 100%-synced CAS transparent PNG icon Data URL for ANY EquipmentDef
 * across Weapons, Headgear, Back Items, and Torso Outfits (Toko Desa / Arena /
 * Profil / Pandai Besi / Studio Rumah). Uses the EXACT same sprite & color as
 * the Hybrid Paper Doll + Skeletal Rig!
 */
export function getCasEquipmentIconSync(equipment: EquipmentDef | undefined): string | null {
  if (!equipment) return null;

  if (equipment.slot === 'senjata' && equipment.visualWeapon) {
    const resolved = getCasWeaponSpriteSync(equipment.visualWeapon, equipment.id);
    if (!resolved) return null;
    if (equipment.visualWeapon === 'belati_ganda' || equipment.visualWeapon === 'katana_ganda') {
      return buildCrossedDualWeaponIcon(
        resolved.sprite,
        `dual:${equipment.id}:${equipment.visualWeapon}`
      );
    }
    return resolved.sprite.iconDataUrl;
  }

  if (equipment.slot === 'kepala' && equipment.visualHeadgear && equipment.visualHeadgear !== 'tidak_ada') {
    return getCasHeadgearSpriteSync(equipment.visualHeadgear)?.sprite.iconDataUrl ?? null;
  }

  if (equipment.slot === 'aksesori' && equipment.visualBack && equipment.visualBack !== 'tidak_ada') {
    return getCasBackItemSpriteSync(equipment.visualBack)?.sprite.iconDataUrl ?? null;
  }

  if (equipment.slot === 'badan') {
    // 1. Check per-item unique CAS Shop torso plate first (100% WYSIWYW match!)
    const shopEntry = resolveCasShopTorsoEntry(equipment.id, equipment.ninjaSagaCostumeId);
    if (shopEntry) {
      const sprite = getCasTorsoSpriteByPlateSync(
        shopEntry.plateKey,
        shopEntry.baseTemplate,
        shopEntry.slice
      );
      if (!sprite) return null;
      if (!shopEntry.preserveNativeColors && equipment.visualPrimaryColor && equipment.id !== 'b_tunik_pemula') {
        return buildDyedTorsoIconDataUrl(
          sprite,
          `dyed:${equipment.id}:${equipment.visualPrimaryColor}:${equipment.visualAccentColor ?? ''}`,
          equipment.visualPrimaryColor,
          equipment.visualAccentColor
        );
      }
      return sprite.iconDataUrl;
    }

    // 2. Boss / Arena / Custom Forge outfits -> resolve calibrated template + apply exact color dye!
    const key = resolveBodyTemplateFromEquipment(equipment);
    const baseSprite = getCasTorsoSpriteSync(key);
    if (!baseSprite) return null;
    if (equipment.visualPrimaryColor) {
      return buildDyedTorsoIconDataUrl(
        baseSprite,
        `dyed:${key}:${equipment.id}:${equipment.visualPrimaryColor}:${equipment.visualAccentColor ?? ''}`,
        equipment.visualPrimaryColor,
        equipment.visualAccentColor
      );
    }
    return baseSprite.iconDataUrl;
  }

  return null;
}

function resolveBodyTemplateFromEquipment(eq: EquipmentDef): BodyTemplateKey {
  if (eq.allowedGender === 'wanita') {
    return 'kunoichi_tactical';
  }
  const style: ArmorStyleType | undefined = eq.customArmorStyle;
  const n = eq.name.toLowerCase();
  if (style === 'jubah_akatsuki' || n.includes('akatsuki') || n.includes('awan merah')) {
    return 'akatsuki_cloak';
  }
  if (
    style === 'zirah_samurai' ||
    style === 'zirah_tenno' ||
    style === 'zirah_naga_api' ||
    style === 'zirah_oni_besi' ||
    n.includes('samurai') ||
    n.includes('shogun') ||
    n.includes('zirah')
  ) {
    return 'samurai_armor';
  }
  if (
    style === 'jubah_anbu' ||
    style === 'baju_bayangan_anbu' ||
    n.includes('anbu') ||
    n.includes('bayangan')
  ) {
    return 'anbu_stealth';
  }
  if (
    style === 'jubah_kage' ||
    style === 'kimono_kitsune' ||
    style === 'jubah_raijin' ||
    n.includes('kage') ||
    n.includes('haori') ||
    n.includes('kimono')
  ) {
    return 'haori_coat';
  }
  if (n.includes('kunoichi')) {
    return 'kunoichi_tactical';
  }
  return 'genin_tactical';
}

/**
 * Eagerly preloads all 17 CAS equipment atlas sheets (6 core + 6 Shop expansion +
 * 5 Kunoichi & Boss gender-tailored torso atlases) in parallel.
 */
export function preloadCasEquipmentAtlases(): Promise<void> {
  const urls = [
    bladesAtlasUrl,
    exoticAtlasUrl,
    backAtlasUrl,
    headgearAtlasUrl,
    torsoTacticalAtlasUrl,
    torsoEliteAtlasUrl,
    shopWeaponsAUrl,
    shopWeaponsBUrl,
    shopBackPackUrl,
    shopTorsosAUrl,
    shopTorsosBUrl,
    shopTorsosCUrl,
    kunoichiTorsosAUrl,
    kunoichiTorsosBUrl,
    kunoichiTorsosCUrl,
    kunoichiTorsosDUrl,
    kunoichiBossTorsosUrl,
  ];
  urls.forEach((u) => ensureRawAtlasImage(u));
  return Promise.all(
    urls.map((u) => atlasPromises.get(u)?.catch(() => null) ?? Promise.resolve(null))
  ).then(() => undefined);
}
