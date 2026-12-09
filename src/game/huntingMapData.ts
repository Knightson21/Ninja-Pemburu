import huntMapFiveElementsUrl from '../assets/images/hunt_map_five_elements_1796571362678.jpg';
import { BOSS_CATALOG } from './catalog';
import { getBossRigSpecies } from './huntingSystem';
import { MONSTER_FULL_BODY_URLS } from './skinnedMonsterMesh';
import type { BossDef, ElementType, MonsterRigSpecies } from './types';

export const HUNTING_WORLD_MAP_IMAGE_URL = huntMapFiveElementsUrl;

export interface HuntingMapRegionDef {
  element: ElementType;
  name: string;
  subtitle: string;
  compassLabel: string;
  accentHex: string;
  glowRgba: string;
  bannerBg: string;
  /** Island Emblem anchor (% on the 16:9 Continent Map in Stage 1) */
  islandPinX: number;
  islandPinY: number;
  /** CSS transform-origin (%) & scale used when zooming smoothly into Stage 2 (Island View) */
  zoomOriginX: number;
  zoomOriginY: number;
  zoomScale: number;
}

export const HUNTING_MAP_REGIONS: HuntingMapRegionDef[] = [
  {
    element: 'petir',
    name: 'Puncak Awan Guntur',
    subtitle: 'Pegunungan Badai · Wilayah Petir',
    compassLabel: 'Barat Laut',
    accentHex: '#FACC15',
    glowRgba: 'rgba(250, 204, 21, 0.58)',
    bannerBg: 'rgba(46, 16, 101, 0.90)',
    islandPinX: 25,
    islandPinY: 27,
    zoomOriginX: 22,
    zoomOriginY: 20,
    zoomScale: 1.72,
  },
  {
    element: 'api',
    name: 'Kawah Bara Vulkanik',
    subtitle: 'Kaldera Magma · Wilayah Api',
    compassLabel: 'Timur Laut',
    accentHex: '#F97316',
    glowRgba: 'rgba(249, 115, 22, 0.62)',
    bannerBg: 'rgba(127, 29, 29, 0.90)',
    islandPinX: 75,
    islandPinY: 25,
    zoomOriginX: 80,
    zoomOriginY: 18,
    zoomScale: 1.72,
  },
  {
    element: 'air',
    name: 'Teluk Samudra Pusaran',
    subtitle: 'Karang Arus Dalam · Wilayah Air',
    compassLabel: 'Barat Daya',
    accentHex: '#38BDF8',
    glowRgba: 'rgba(56, 189, 248, 0.58)',
    bannerBg: 'rgba(12, 74, 110, 0.90)',
    islandPinX: 22,
    islandPinY: 71,
    zoomOriginX: 16,
    zoomOriginY: 78,
    zoomScale: 1.72,
  },
  {
    element: 'angin',
    name: 'Rimba Badai Bambu',
    subtitle: 'Lembah Topan · Wilayah Angin',
    compassLabel: 'Timur',
    accentHex: '#34D399',
    glowRgba: 'rgba(52, 211, 153, 0.58)',
    bannerBg: 'rgba(6, 78, 59, 0.90)',
    islandPinX: 76,
    islandPinY: 57,
    zoomOriginX: 80,
    zoomOriginY: 56,
    zoomScale: 1.72,
  },
  {
    element: 'tanah',
    name: 'Benteng Ngarai Bumi',
    subtitle: 'Kastil Urat Batu · Wilayah Tanah',
    compassLabel: 'Selatan',
    accentHex: '#F59E0B',
    glowRgba: 'rgba(245, 158, 11, 0.58)',
    bannerBg: 'rgba(120, 53, 15, 0.90)',
    islandPinX: 54,
    islandPinY: 80,
    zoomOriginX: 54,
    zoomOriginY: 86,
    zoomScale: 1.72,
  },
];

export const HUNTING_MAP_REGION_BY_ELEMENT: Record<ElementType, HuntingMapRegionDef> =
  Object.fromEntries(HUNTING_MAP_REGIONS.map((r) => [r.element, r])) as Record<
    ElementType,
    HuntingMapRegionDef
  >;

export type HuntingTargetOrigin = 'original' | 'mythic_jp' | 'classic_ns';

export interface HuntingMapTarget {
  id: string;
  kind: 'large';
  origin: HuntingTargetOrigin;
  name: string;
  shortName: string;
  minLevel: number;
  element: ElementType;
  weaknessElement: ElementType;
  portraitUrl?: string;
  rigSpecies?: MonsterRigSpecies;
  classicSpriteUrl?: string;
  bossDef: BossDef;
  /** Spacious organic head-sprite coordinate (%) when zoomed into this Elemental Island */
  islandX: number;
  islandY: number;
}

function makeShortName(name: string): string {
  const beforeDot = name.split('·')[0].trim();
  if (beforeDot.length <= 16) return beforeDot;
  return `${beforeDot.slice(0, 15)}…`;
}

function buildAllRawTargets(): Omit<HuntingMapTarget, 'islandX' | 'islandY'>[] {
  const largeTargets = BOSS_CATALOG.map((boss) => {
    const isClassic = Boolean(boss.classicSpriteUrl);
    const rigSpecies = isClassic
      ? undefined
      : boss.enemy.monsterRigSpecies ?? getBossRigSpecies(boss.id);
    const origin: HuntingTargetOrigin =
      boss.origin === 'mythic_jp'
        ? 'mythic_jp'
        : isClassic
        ? 'classic_ns'
        : 'original';

    return {
      id: boss.id,
      kind: 'large' as const,
      origin,
      name: boss.name,
      shortName: makeShortName(boss.name),
      minLevel: boss.minLevel,
      element: boss.enemy.element,
      weaknessElement: boss.weaknessElement ?? 'api',
      portraitUrl: rigSpecies
        ? MONSTER_FULL_BODY_URLS[rigSpecies]
        : boss.classicSpriteUrl ?? boss.hdPortraitUrl,
      rigSpecies,
      classicSpriteUrl: boss.classicSpriteUrl,
      bossDef: boss,
    };
  });

  return largeTargets.sort((a, b) => {
    if (a.minLevel !== b.minLevel) return a.minLevel - b.minLevel;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Deterministic, spacious non-overlapping island layout for all 42 hunting targets.
 * Each elemental island only holds 6–12 targets so frameless Monster Head Sprites
 * have generous breathing room over the zoomed island terrain.
 */
export const HUNTING_MAP_TARGETS: HuntingMapTarget[] = (() => {
  const raw = buildAllRawTargets();
  const byElement: Record<ElementType, typeof raw> = {
    api: [],
    air: [],
    petir: [],
    angin: [],
    tanah: [],
  };
  for (const t of raw) {
    byElement[t.element].push(t);
  }

  const placed: HuntingMapTarget[] = [];

  for (const region of HUNTING_MAP_REGIONS) {
    const items = byElement[region.element];
    const total = items.length;
    const cols = total <= 6 ? 3 : 4;
    const rows = Math.max(1, Math.ceil(total / cols));

    items.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const rowItems = Math.min(cols, total - row * cols);
      const colFrac = rowItems <= 1 ? 0.5 : col / (rowItems - 1);
      const rowFrac = rows <= 1 ? 0.5 : row / (rows - 1);

      // Gentle organic wave offsets so monster heads feel placed across island landmarks
      const rowStaggerX = rows > 1 && row % 2 === 1 ? (rowItems < cols ? 2.5 : 3.2) : -1.4;
      const colWaveY = Math.sin((col + 0.5 + row * 0.7) * 1.65) * 3.8;

      const rawX = 14 + colFrac * 70 + rowStaggerX;
      const rawY = rows === 2 ? 33 + rowFrac * 38 + colWaveY : 27 + rowFrac * 51 + colWaveY;

      const islandX = Number(Math.max(11, Math.min(89, rawX)).toFixed(2));
      const islandY = Number(Math.max(24, Math.min(82, rawY)).toFixed(2));

      placed.push({
        ...item,
        islandX,
        islandY,
      });
    });
  }

  return placed.sort((a, b) => a.minLevel - b.minLevel);
})();
