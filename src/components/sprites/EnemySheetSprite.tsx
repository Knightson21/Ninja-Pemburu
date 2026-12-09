import React, { useEffect, useRef, useState } from 'react';
import type { EnemySpriteId } from '../../game/assetRegistry';
import {
  ENEMY_01_DEAD_CLIPS,
  ENEMY_01_FRAME_HEIGHT,
  ENEMY_01_FRAME_WIDTH,
  ENEMY_01_HIT_FRAMES,
  ENEMY_01_IDLE_FRAMES,
  ENEMY_01_STATIC_PREVIEW,
  ENEMY_01_STUNNED_FRAMES,
  preloadEnemy01Frames,
} from '../../game/enemy01Frames';
import type { PuppetAtlasId } from '../../game/puppetAtlasEngine';
import type {
  AppearanceConfig,
  BackVisualStyle,
  ElementType,
  FaceAccessoryType,
  HeadbandStyle,
  HeadgearType,
  WeaponVisualStyle,
} from '../../game/types';
import {
  AnimeEnemyStageSprite,
  isGeneratedAnimeEnemyId,
} from './AnimeEnemyStageSprite';
import {
  ClassicCreatureEnemySprite,
  isClassicCreatureEnemyId,
} from './ClassicCreatureEnemySprite';
import { HdEnemyVectorRig } from './HdEnemyVectorRig';
import { ShinobiSprite } from './ShinobiSprite';

export type EnemySpriteAnimState =
  | 'idle'
  | 'anticipation'
  | 'run'
  | 'attack'
  | 'cast'
  | 'hit'
  | 'stunned'
  | 'dodge'
  | 'win'
  | 'dead';

interface EnemySheetSpriteProps {
  spriteId: EnemySpriteId;
  animState?: EnemySpriteAnimState;
  facing?: 'left' | 'right';
  size?: number;
  scaleOverride?: number;
  playbackRate?: number;
  hitFlash?: boolean;
  silhouetteMode?: boolean;
  staticPreview?: boolean;
  inBattle?: boolean;
  className?: string;
}

interface HybridEnemyPuppetConfig {
  puppetAtlasId: PuppetAtlasId;
  gender: 'pria' | 'wanita';
  hairStyle: number;
  faceStyle: number;
  hairColor: string;
  skinColor: string;
  eyeColor: string;
  headgear: HeadgearType;
  headbandStyle?: HeadbandStyle;
  faceAccessory?: FaceAccessoryType;
  armorStyle?: AppearanceConfig['armorStyle'];
  outfitPrimary: string;
  outfitAccent: string;
  outfitAuraColor?: string;
  element: ElementType;
  weaponStyle: WeaponVisualStyle;
  weaponAuraColor?: string;
  backStyle?: BackVisualStyle;
  shadowCloneFx?: boolean;
  levitateFx?: boolean;
}

/**
 * Maps all 15 Shinobi, Kunoichi, and Samurai enemy archetypes to the 60 FPS Hybrid
 * Painted Puppet Skeleton + Living 3/4 Anime Face system with faction live-dye palettes
 * and distinct equipped weapons/headgear.
 */
const HYBRID_SHINOBI_ENEMY_MAP: Partial<Record<EnemySpriteId, HybridEnemyPuppetConfig>> = {
  // Female Kunoichi Shinobi Enemies (enemy_kunoichi puppet atlas)
  ene_05: {
    puppetAtlasId: 'enemy_kunoichi',
    gender: 'wanita',
    hairStyle: 1,
    faceStyle: 4,
    hairColor: '#1B1A26',
    skinColor: '#F3D2BE',
    eyeColor: '#10B981',
    headgear: 'tudung_bayangan',
    outfitPrimary: '#1A1B24',
    outfitAccent: '#10B981',
    element: 'angin',
    weaponStyle: 'belati_ganda',
    weaponAuraColor: '#34D399',
  },
  ene_09: {
    puppetAtlasId: 'enemy_kunoichi',
    gender: 'wanita',
    hairStyle: 2,
    faceStyle: 2,
    hairColor: '#3B1D4A',
    skinColor: '#F6D6C2',
    eyeColor: '#F43F5E',
    headgear: 'tidak_ada',
    outfitPrimary: '#4C1D4B',
    outfitAccent: '#E11D48',
    element: 'api',
    weaponStyle: 'kunai',
    weaponAuraColor: '#FB7185',
  },
  ene_11: {
    puppetAtlasId: 'enemy_kunoichi',
    gender: 'wanita',
    hairStyle: 3,
    faceStyle: 6,
    hairColor: '#991B1B',
    skinColor: '#F6D6C2',
    eyeColor: '#F97316',
    headgear: 'tidak_ada',
    outfitPrimary: '#7F1D1D',
    outfitAccent: '#F97316',
    element: 'api',
    weaponStyle: 'sabit_gelap',
    weaponAuraColor: '#EF4444',
  },
  ene_12: {
    puppetAtlasId: 'enemy_kunoichi',
    gender: 'wanita',
    hairStyle: 4,
    faceStyle: 2,
    hairColor: '#C2410C',
    skinColor: '#F4D3BF',
    eyeColor: '#FACC15',
    headgear: 'tidak_ada',
    outfitPrimary: '#312E59',
    outfitAccent: '#F59E0B',
    element: 'petir',
    weaponStyle: 'pedang_petir',
    weaponAuraColor: '#FACC15',
  },
  ene_104: {
    puppetAtlasId: 'enemy_kunoichi',
    gender: 'wanita',
    hairStyle: 0,
    faceStyle: 1,
    hairColor: '#1E3A5F',
    skinColor: '#F5D5C0',
    eyeColor: '#38BDF8',
    headgear: 'tidak_ada',
    outfitPrimary: '#1E3A5F',
    outfitAccent: '#38BDF8',
    element: 'air',
    weaponStyle: 'kunai',
    weaponAuraColor: '#38BDF8',
  },

  // Male Shinobi & Samurai Enemies (enemy_shinobi puppet atlas)
  ene_03: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 2,
    faceStyle: 1,
    hairColor: '#E2E8F0',
    skinColor: '#EFC9B0',
    eyeColor: '#EAB308',
    headgear: 'topeng_anbu',
    outfitPrimary: '#CBD5E1',
    outfitAccent: '#EAB308',
    element: 'petir',
    weaponStyle: 'sabit_gelap',
    weaponAuraColor: '#FACC15',
  },
  ene_04: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 0,
    faceStyle: 7,
    hairColor: '#334155',
    skinColor: '#ECC7AE',
    eyeColor: '#A855F7',
    headgear: 'tudung_bayangan',
    outfitPrimary: '#1E3A8A',
    outfitAccent: '#A855F7',
    element: 'air',
    weaponStyle: 'katana',
    weaponAuraColor: '#A855F7',
  },
  ene_07: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 3,
    faceStyle: 3,
    hairColor: '#1F2937',
    skinColor: '#ECC5AC',
    eyeColor: '#EF4444',
    headgear: 'helm_samurai',
    outfitPrimary: '#7F1D1D',
    outfitAccent: '#F59E0B',
    element: 'api',
    weaponStyle: 'pedang_api',
    weaponAuraColor: '#F97316',
  },
  ene_08: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 4,
    faceStyle: 6,
    hairColor: '#334155',
    skinColor: '#EEC9B2',
    eyeColor: '#2DD4BF',
    headgear: 'topi_ronin',
    outfitPrimary: '#155E75',
    outfitAccent: '#2DD4BF',
    element: 'angin',
    weaponStyle: 'katana',
    weaponAuraColor: '#2DD4BF',
  },
  ene_10: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 1,
    faceStyle: 4,
    hairColor: '#1E293B',
    skinColor: '#EBC6AE',
    eyeColor: '#38BDF8',
    headgear: 'tidak_ada',
    outfitPrimary: '#0C4A6E',
    outfitAccent: '#38BDF8',
    element: 'air',
    weaponStyle: 'tombak_naga',
    weaponAuraColor: '#38BDF8',
  },
  ene_103: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 0,
    faceStyle: 2,
    hairColor: '#334155',
    skinColor: '#F1CCB5',
    eyeColor: '#34D399',
    headgear: 'tidak_ada',
    outfitPrimary: '#1D4ED8',
    outfitAccent: '#34D399',
    element: 'angin',
    weaponStyle: 'kipas_raksasa',
    weaponAuraColor: '#34D399',
  },
  ene_105: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 5,
    faceStyle: 5,
    hairColor: '#475569',
    skinColor: '#EFCAB2',
    eyeColor: '#FACC15',
    headgear: 'tudung_bayangan',
    outfitPrimary: '#312E81',
    outfitAccent: '#FACC15',
    element: 'petir',
    weaponStyle: 'belati_ganda',
    weaponAuraColor: '#FACC15',
  },
  ene_109: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 4,
    faceStyle: 7,
    hairColor: '#451A03',
    skinColor: '#E5BC9E',
    eyeColor: '#F59E0B',
    headgear: 'tudung_bayangan',
    outfitPrimary: '#57361E',
    outfitAccent: '#D97706',
    element: 'tanah',
    weaponStyle: 'katana',
    weaponAuraColor: '#F59E0B',
  },
  ene_110: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 0,
    faceStyle: 3,
    hairColor: '#1E293B',
    skinColor: '#EFCBB3',
    eyeColor: '#4ADE80',
    headgear: 'tidak_ada',
    outfitPrimary: '#14532D',
    outfitAccent: '#22C55E',
    element: 'angin',
    weaponStyle: 'belati_ganda',
    weaponAuraColor: '#4ADE80',
  },
  ene_111: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 2,
    faceStyle: 4,
    hairColor: '#1E293B',
    skinColor: '#E8C0A5',
    eyeColor: '#FB923C',
    headgear: 'helm_samurai',
    outfitPrimary: '#166534',
    outfitAccent: '#EA580C',
    element: 'api',
    weaponStyle: 'pedang_api',
    weaponAuraColor: '#FB923C',
  },

  // === 13 NAMED STORY CHARACTERS & THEMATIC FACTIONS ===
  ene_evil_monk: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 5,
    faceStyle: 7,
    hairColor: '#292524',
    skinColor: '#E5BC9E',
    eyeColor: '#F59E0B',
    headgear: 'topi_ronin',
    outfitPrimary: '#78350F',
    outfitAccent: '#F59E0B',
    element: 'tanah',
    weaponStyle: 'tombak_naga',
    weaponAuraColor: '#F59E0B',
  },
  ene_pirate_ninja: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 3,
    faceStyle: 3,
    hairColor: '#1E293B',
    skinColor: '#DCA984',
    eyeColor: '#38BDF8',
    headgear: 'tidak_ada',
    outfitPrimary: '#0F294A',
    outfitAccent: '#DC2626',
    element: 'air',
    weaponStyle: 'belati_ganda',
    weaponAuraColor: '#38BDF8',
  },
  ene_cursed_samurai: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 2,
    faceStyle: 6,
    hairColor: '#111827',
    skinColor: '#E2C2B0',
    eyeColor: '#DC2626',
    headgear: 'helm_samurai',
    outfitPrimary: '#271219',
    outfitAccent: '#EF4444',
    element: 'api',
    weaponStyle: 'pedang_api',
    weaponAuraColor: '#C026D3',
  },
  ene_hanjiro: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 4,
    faceStyle: 3,
    hairColor: '#1F2937',
    skinColor: '#E8C0A5',
    eyeColor: '#F97316',
    headgear: 'tidak_ada',
    outfitPrimary: '#133827',
    outfitAccent: '#DC2626',
    element: 'api',
    weaponStyle: 'pedang_api',
    weaponAuraColor: '#EF4444',
  },
  ene_tsuki: {
    puppetAtlasId: 'enemy_kunoichi',
    gender: 'wanita',
    hairStyle: 4,
    faceStyle: 6,
    hairColor: '#C4B5FD',
    skinColor: '#F5E1D8',
    eyeColor: '#EC4899',
    headgear: 'tidak_ada',
    outfitPrimary: '#2E1065',
    outfitAccent: '#C084FC',
    element: 'air',
    weaponStyle: 'belati_ganda',
    weaponAuraColor: '#C084FC',
  },
  ene_genan: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 0,
    faceStyle: 1,
    hairColor: '#94A3B8',
    skinColor: '#EBC8B0',
    eyeColor: '#38BDF8',
    headgear: 'tidak_ada',
    outfitPrimary: '#0F172A',
    outfitAccent: '#0EA5E9',
    element: 'petir',
    weaponStyle: 'pedang_petir',
    weaponAuraColor: '#38BDF8',
  },
  ene_bull_general: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 3,
    faceStyle: 7,
    hairColor: '#18181B',
    skinColor: '#D6A482',
    eyeColor: '#EF4444',
    headgear: 'helm_samurai',
    outfitPrimary: '#450A0A',
    outfitAccent: '#F59E0B',
    element: 'tanah',
    weaponStyle: 'pedang_api',
    weaponAuraColor: '#F59E0B',
  },
  ene_snow_ninja: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 1,
    faceStyle: 4,
    hairColor: '#E2E8F0',
    skinColor: '#F6E0D2',
    eyeColor: '#38BDF8',
    headgear: 'tudung_bayangan',
    outfitPrimary: '#E2E8F0',
    outfitAccent: '#0284C7',
    element: 'air',
    weaponStyle: 'tombak_naga',
    weaponAuraColor: '#7DD3FC',
  },
  ene_kage_illusion: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 0,
    faceStyle: 1,
    hairColor: '#1E293B',
    skinColor: '#F1CCB5',
    eyeColor: '#FACC15',
    headgear: 'tidak_ada',
    outfitPrimary: '#F8FAFC',
    outfitAccent: '#DC2626',
    element: 'api',
    weaponStyle: 'pedang_api',
    weaponAuraColor: '#FACC15',
  },
  ene_realm_illusion: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 4,
    faceStyle: 7,
    hairColor: '#3B0764',
    skinColor: '#E9D5E8',
    eyeColor: '#E879F9',
    headgear: 'topeng_anbu',
    outfitPrimary: '#1E1B4B',
    outfitAccent: '#A855F7',
    element: 'air',
    weaponStyle: 'sabit_gelap',
    weaponAuraColor: '#C084FC',
  },
  ene_realm_defense: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 2,
    faceStyle: 3,
    hairColor: '#44403C',
    skinColor: '#DFB696',
    eyeColor: '#FACC15',
    headgear: 'helm_samurai',
    outfitPrimary: '#1C1917',
    outfitAccent: '#EAB308',
    element: 'tanah',
    weaponStyle: 'tombak_naga',
    weaponAuraColor: '#FACC15',
  },
  ene_village_fire: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 0,
    faceStyle: 2,
    hairColor: '#1F2937',
    skinColor: '#F3C7A4',
    eyeColor: '#EF4444',
    headgear: 'tidak_ada',
    outfitPrimary: '#991B1B',
    outfitAccent: '#F97316',
    element: 'api',
    weaponStyle: 'katana',
    weaponAuraColor: '#EF4444',
  },
  ene_village_wind: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 2,
    faceStyle: 5,
    hairColor: '#92400E',
    skinColor: '#EAC09F',
    eyeColor: '#10B981',
    headgear: 'tudung_bayangan',
    outfitPrimary: '#B45309',
    outfitAccent: '#34D399',
    element: 'angin',
    weaponStyle: 'kipas_raksasa',
    weaponAuraColor: '#34D399',
  },

  // === SENSEI SHIN & NAMED STORY HUMANOID BOSSES (EXACT 6.5-HEAD 19YO PARITY) ===
  ene_shin_clone: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 0,
    faceStyle: 2,
    hairColor: '#1B1F30',
    skinColor: '#F3C7A4',
    eyeColor: '#DC2626',
    headgear: 'tidak_ada',
    headbandStyle: 'dahi',
    armorStyle: 'rompi_jounin',
    outfitPrimary: '#B91C1C',
    outfitAccent: '#F8FAFC',
    outfitAuraColor: '#60A5FA',
    element: 'api',
    weaponStyle: 'kunai',
    weaponAuraColor: '#60A5FA',
    shadowCloneFx: true,
  },
  ene_vadar_spirit: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 4,
    faceStyle: 6,
    hairColor: '#18141E',
    skinColor: '#E8C5B0',
    eyeColor: '#EF4444',
    headgear: 'tidak_ada',
    headbandStyle: 'tanpa',
    armorStyle: 'jubah_kage',
    outfitPrimary: '#58111A',
    outfitAccent: '#DC2626',
    outfitAuraColor: '#A855F7',
    element: 'api',
    weaponStyle: 'pedang_api',
    weaponAuraColor: '#DC2626',
    backStyle: 'jubah_angin',
  },
  ene_mantra_sixrealms: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 1,
    faceStyle: 7,
    hairColor: '#1E1B4B',
    skinColor: '#EBE0E8',
    eyeColor: '#A855F7',
    headgear: 'tidak_ada',
    headbandStyle: 'tanpa',
    armorStyle: 'jubah_kage',
    outfitPrimary: '#1E1B4B',
    outfitAccent: '#FACC15',
    outfitAuraColor: '#A855F7',
    element: 'petir',
    weaponStyle: 'tombak_naga',
    weaponAuraColor: '#FACC15',
    backStyle: 'cincin_petir',
    levitateFx: true,
  },
  ene_kojima_snake: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 4,
    faceStyle: 7,
    hairColor: '#1C1429',
    skinColor: '#EFE4DA',
    eyeColor: '#F59E0B',
    headgear: 'tidak_ada',
    headbandStyle: 'leher',
    armorStyle: 'jubah_anbu',
    outfitPrimary: '#2E1065',
    outfitAccent: '#F59E0B',
    outfitAuraColor: '#9333EA',
    element: 'air',
    weaponStyle: 'sabit_gelap',
    weaponAuraColor: '#9333EA',
    backStyle: 'gulungan',
  },

  // === REMAINING HUMANOID BANDITS & SCOUTS (UNIFIED 6.5-HEAD 19YO RIG) ===
  ene_02: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 2,
    faceStyle: 3,
    hairColor: '#5C3A21',
    skinColor: '#D49A70',
    eyeColor: '#EA580C',
    headgear: 'tidak_ada',
    headbandStyle: 'miring',
    faceAccessory: 'luka_pipi',
    armorStyle: 'standar',
    outfitPrimary: '#1E4D2B',
    outfitAccent: '#EA580C',
    element: 'api',
    weaponStyle: 'pedang_api',
    weaponAuraColor: '#F97316',
  },
  ene_06: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 6,
    faceStyle: 3,
    hairColor: '#7C2D12',
    skinColor: '#D49A70',
    eyeColor: '#F97316',
    headgear: 'tidak_ada',
    headbandStyle: 'miring',
    faceAccessory: 'luka_mata',
    armorStyle: 'standar',
    outfitPrimary: '#452C1E',
    outfitAccent: '#DC2626',
    element: 'api',
    weaponStyle: 'belati_ganda',
    weaponAuraColor: '#EF4444',
  },
  ene_107: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 3,
    faceStyle: 3,
    hairColor: '#451A03',
    skinColor: '#D8A27A',
    eyeColor: '#D97706',
    headgear: 'tudung_bayangan',
    headbandStyle: 'tanpa',
    armorStyle: 'standar',
    outfitPrimary: '#78350F',
    outfitAccent: '#F59E0B',
    element: 'tanah',
    weaponStyle: 'belati_ganda',
    weaponAuraColor: '#F59E0B',
  },
  ene_108: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 5,
    faceStyle: 4,
    hairColor: '#1E293B',
    skinColor: '#ECC5A8',
    eyeColor: '#10B981',
    headgear: 'tidak_ada',
    headbandStyle: 'dahi',
    faceAccessory: 'masker',
    armorStyle: 'jubah_anbu',
    outfitPrimary: '#293241',
    outfitAccent: '#10B981',
    element: 'angin',
    weaponStyle: 'kunai',
    weaponAuraColor: '#34D399',
  },
  ene_112: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 1,
    faceStyle: 5,
    hairColor: '#1F2937',
    skinColor: '#DFB391',
    eyeColor: '#84CC16',
    headgear: 'tudung_bayangan',
    headbandStyle: 'tanpa',
    armorStyle: 'standar',
    outfitPrimary: '#14532D',
    outfitAccent: '#84CC16',
    element: 'tanah',
    weaponStyle: 'belati_ganda',
    weaponAuraColor: '#84CC16',
  },
  ene_113: {
    puppetAtlasId: 'enemy_shinobi',
    gender: 'pria',
    hairStyle: 2,
    faceStyle: 7,
    hairColor: '#292524',
    skinColor: '#D6A07A',
    eyeColor: '#F59E0B',
    headgear: 'helm_samurai',
    headbandStyle: 'tanpa',
    armorStyle: 'zirah_samurai',
    outfitPrimary: '#57361E',
    outfitAccent: '#F59E0B',
    element: 'tanah',
    weaponStyle: 'tombak_naga',
    weaponAuraColor: '#F59E0B',
  },
};

let enemy01DeadClipCursor = 0;

interface Enemy01FrameSpriteProps {
  animState: EnemySpriteAnimState;
  facing: 'left' | 'right';
  size: number;
  scaleOverride?: number;
  playbackRate: number;
  hitFlash: boolean;
  silhouetteMode: boolean;
  staticPreview: boolean;
  className: string;
}

/**
 * Dedicated frame-by-frame sprite renderer for Enemy 01 (Boneka Jerami / Straw Training Dummy).
 * Uses exclusively the 195 uploaded PNG frames (idle sway, hit recoil/flash, dazed wobble,
 * and 3 classic KO clips: 3-piece shatter, horizontal cut-in-half, and double kunai poof).
 */
const Enemy01FrameSprite: React.FC<Enemy01FrameSpriteProps> = ({
  animState,
  facing,
  size,
  scaleOverride,
  playbackRate,
  hitFlash,
  silhouetteMode,
  staticPreview,
  className,
}) => {
  const [frameIdx, setFrameIdx] = useState(0);
  const deadClipIdxRef = useRef(0);
  const prevAnimRef = useRef<EnemySpriteAnimState>(animState);

  useEffect(() => {
    preloadEnemy01Frames();
  }, []);

  if (animState === 'dead' && prevAnimRef.current !== 'dead') {
    deadClipIdxRef.current = enemy01DeadClipCursor % ENEMY_01_DEAD_CLIPS.length;
    enemy01DeadClipCursor += 1;
  }
  prevAnimRef.current = animState;

  const isHit = animState === 'hit';
  const isDead = animState === 'dead';
  const isStunned = animState === 'stunned';

  const clip: readonly string[] = isDead
    ? ENEMY_01_DEAD_CLIPS[deadClipIdxRef.current]
    : isHit
    ? ENEMY_01_HIT_FRAMES
    : isStunned
    ? ENEMY_01_STUNNED_FRAMES
    : ENEMY_01_IDLE_FRAMES;

  const loop = !isHit && !isDead;
  const baseFps = isDead ? 22 : isHit ? 24 : isStunned ? 14 : 18;

  useEffect(() => {
    setFrameIdx(0);
    if (staticPreview) return;

    const fps = Math.max(4, baseFps * Math.max(0.25, playbackRate));
    const frameDurationMs = 1000 / fps;
    let rafId = 0;
    let startTime: number | null = null;
    let lastIdx = 0;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const rawIndex = Math.floor(elapsed / frameDurationMs);
      const nextIdx = loop
        ? rawIndex % clip.length
        : Math.min(rawIndex, clip.length - 1);

      if (nextIdx !== lastIdx) {
        lastIdx = nextIdx;
        setFrameIdx(nextIdx);
      }

      if (loop || nextIdx < clip.length - 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animState, baseFps, clip, loop, playbackRate, staticPreview]);

  const heightPx = Math.round(size * Math.min(1.15, Math.max(0.88, scaleOverride ?? 1)) * 1.04);
  const widthPx = Math.round((heightPx * ENEMY_01_FRAME_WIDTH) / ENEMY_01_FRAME_HEIGHT);
  const src = staticPreview
    ? ENEMY_01_STATIC_PREVIEW
    : clip[Math.min(frameIdx, clip.length - 1)] ?? ENEMY_01_STATIC_PREVIEW;

  const filterParts: string[] = [];
  if (silhouetteMode) {
    filterParts.push('brightness(0)');
  } else if (hitFlash) {
    filterParts.push('brightness(1.85) contrast(1.15)');
  }

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none pointer-events-none ${className}`}
      style={{ width: widthPx, height: heightPx }}
    >
      <img
        src={src}
        alt="Orang-Orangan Latihan"
        draggable={false}
        className="h-full w-full object-contain object-bottom"
        style={{
          transform: facing === 'right' ? 'scaleX(-1)' : undefined,
          filter: filterParts.length > 0 ? filterParts.join(' ') : undefined,
        }}
      />
    </div>
  );
};

/**
 * Unified Enemy Sprite Renderer.
 * - Enemy 01 (ene_01): renders exclusively with the uploaded 195-frame PNG animation.
 * - 15 Shinobi, Kunoichi, and Samurai enemy archetypes: 60 FPS Hybrid Painted Puppet Skeleton.
 * - Other creatures, brutes, and demonic bosses: HdEnemyVectorRig.
 */
export const EnemySheetSprite: React.FC<EnemySheetSpriteProps> = ({
  spriteId,
  animState = 'idle',
  facing = 'left',
  size = 148,
  scaleOverride,
  playbackRate = 1,
  hitFlash = false,
  silhouetteMode = false,
  staticPreview = false,
  inBattle = false,
  className = '',
}) => {
  if (spriteId === 'ene_01') {
    return (
      <Enemy01FrameSprite
        animState={animState}
        facing={facing}
        size={size}
        scaleOverride={scaleOverride}
        playbackRate={playbackRate}
        hitFlash={hitFlash}
        silhouetteMode={silhouetteMode}
        staticPreview={staticPreview}
        className={className}
      />
    );
  }

  // ALL 38 Humanoid Enemies (including Kloning Bayangan Shin, Vadar, Mantra, Kojima, Bandits,
  // Kunoichi, Samurai, and Village Shinobi) render on the EXACT SAME 6.5-Head 19-Year-Old
  // Anime Shounen ShinobiSprite rig at locked 1.00x height parity with the Player!
  const cfg = HYBRID_SHINOBI_ENEMY_MAP[spriteId];
  if (cfg) {
    const unifiedSize = Math.round(size);
    const appearance: AppearanceConfig = {
      gender: cfg.gender,
      hairStyle: cfg.hairStyle,
      faceStyle: cfg.faceStyle,
      hairColor: cfg.hairColor,
      skinColor: cfg.skinColor,
      eyeColor: cfg.eyeColor,
      headbandColor: cfg.outfitAccent,
      headbandStyle: cfg.headbandStyle ?? 'dahi',
      faceAccessory: cfg.faceAccessory ?? 'tidak_ada',
      headgear: cfg.headgear,
      armorStyle: cfg.armorStyle ?? 'rompi_jounin',
      outfitPrimaryColor: cfg.outfitPrimary,
      outfitAccentColor: cfg.outfitAccent,
    };

    const spriteNode = (
      <ShinobiSprite
        appearance={appearance}
        outfitPrimary={cfg.outfitPrimary}
        outfitAccent={cfg.outfitAccent}
        outfitAuraColor={cfg.outfitAuraColor}
        element={cfg.element}
        weaponStyle={cfg.weaponStyle}
        weaponAuraColor={cfg.weaponAuraColor}
        backStyle={cfg.backStyle ?? 'tidak_ada'}
        facing={facing}
        animState={animState}
        inBattle={inBattle}
        size={unifiedSize}
        staticPreview={staticPreview}
        hitFlash={hitFlash}
        silhouetteMode={silhouetteMode}
        rigOptions={{ playbackRate }}
        className={className}
      />
    );

    if ((cfg.shadowCloneFx || cfg.levitateFx) && !staticPreview && animState !== 'dead') {
      return (
        <div
          className={`relative inline-flex items-end justify-center ${
            cfg.levitateFx ? '-translate-y-2' : ''
          }`}
          style={{ width: unifiedSize, height: unifiedSize }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-full animate-pulse"
            style={{
              background: `radial-gradient(ellipse at 50% 56%, ${
                cfg.outfitAuraColor ?? '#60A5FA'
              }38 0%, transparent 68%)`,
            }}
          />
          {spriteNode}
        </div>
      );
    }

    return spriteNode;
  }

  // Remaining non-humanoid generated creatures (Dire Wolf, Undead Skeleton)
  if (isGeneratedAnimeEnemyId(spriteId)) {
    return (
      <AnimeEnemyStageSprite
        spriteId={spriteId}
        animState={animState}
        facing={facing}
        size={size}
        scaleOverride={scaleOverride}
        hitFlash={hitFlash}
        silhouetteMode={silhouetteMode}
        staticPreview={staticPreview}
        className={className}
      />
    );
  }

  // Authentic Classic Ninja Saga non-humanoid mission creatures (Tanuki, Pumpkins, Oni, Giants)
  if (isClassicCreatureEnemyId(spriteId)) {
    return (
      <ClassicCreatureEnemySprite
        spriteId={spriteId}
        animState={animState}
        facing={facing}
        size={size}
        scaleOverride={scaleOverride}
        hitFlash={hitFlash}
        silhouetteMode={silhouetteMode}
        staticPreview={staticPreview}
        className={className}
      />
    );
  }

  return (
    <HdEnemyVectorRig
      spriteId={spriteId}
      animState={animState}
      facing={facing}
      size={size}
      scaleOverride={scaleOverride}
      playbackRate={playbackRate}
      hitFlash={hitFlash}
      silhouetteMode={silhouetteMode}
      staticPreview={staticPreview}
      className={className}
    />
  );
};
