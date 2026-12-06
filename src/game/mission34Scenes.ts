import bg34BambooRoad from '../assets/images/bg_34_bamboo_road_1796330397460.jpg';
import bg34MistBridge from '../assets/images/bg_34_mist_bridge_1796330398678.jpg';
import bg34ToriiShrine from '../assets/images/bg_34_torii_shrine_1796330398122.jpg';
import bg34VolcanoCrater from '../assets/images/bg_34_volcano_crater_1796330401708.jpg';
import bg34NightFortress from '../assets/images/bg_34_night_fortress_1796330401053.jpg';
import bg34SixRealmsAltar from '../assets/images/bg_34_six_realms_altar_1796330399537.jpg';
import type { BattleBackdrop, BattleConfig } from './types';

export type Master34BiomeId =
  | 'bamboo_road'
  | 'mist_bridge'
  | 'torii_shrine'
  | 'volcano_crater'
  | 'night_fortress'
  | 'six_realms_altar';

export type SceneTimeOfDay =
  | 'noon'
  | 'golden_hour'
  | 'crimson_dusk'
  | 'misty_dawn'
  | 'moonlit_night'
  | 'eclipse_violet'
  | 'ember_haze'
  | 'storm_indigo';

export type ScenePropSet =
  | 'wooden_road_sign'
  | 'torii_lanterns'
  | 'clan_banners'
  | 'bamboo_cluster'
  | 'spirit_talismans'
  | 'lava_vents'
  | 'watchtower_beacons'
  | 'floating_runes'
  | 'bridge_ropes'
  | 'autumn_branch'
  | 'training_posts'
  | 'cursed_stakes';

export type SceneWeatherKind =
  | 'sakura_petals'
  | 'bamboo_leaves'
  | 'mist_drifts'
  | 'embers'
  | 'fireflies'
  | 'rain_streaks'
  | 'chakra_sparks'
  | 'snow_flakes';

export interface Mission34SceneSpec {
  sceneKey: string;
  biome: Master34BiomeId;
  imageUrl: string;
  mirrorX: boolean;
  timeOfDay: SceneTimeOfDay;
  propSet: ScenePropSet;
  weather: SceneWeatherKind;
  accentHex: string;
  filterCss: string;
  skyWashCss: string;
  floorTintCss: string;
  locationLabel: string;
  timeLabel: string;
}

export const MASTER_34_BIOME_IMAGES: Record<Master34BiomeId, string> = {
  bamboo_road: bg34BambooRoad,
  mist_bridge: bg34MistBridge,
  torii_shrine: bg34ToriiShrine,
  volcano_crater: bg34VolcanoCrater,
  night_fortress: bg34NightFortress,
  six_realms_altar: bg34SixRealmsAltar,
};

const BIOME_POOLS: Record<BattleBackdrop, Master34BiomeId[]> = {
  forest: ['bamboo_road', 'mist_bridge', 'torii_shrine'],
  volcano: ['volcano_crater', 'night_fortress', 'six_realms_altar'],
  arena: ['six_realms_altar', 'torii_shrine', 'night_fortress'],
};

const TIME_PRESETS: Record<
  SceneTimeOfDay,
  {
    label: string;
    accent: string;
    filterCss: string;
    skyWashCss: string;
    floorTintCss: string;
  }
> = {
  noon: {
    label: 'Siang Cerah',
    accent: '#FDE047',
    filterCss: 'brightness(1.03) saturate(1.06)',
    skyWashCss: 'linear-gradient(180deg, rgba(254,249,195,0.16) 0%, transparent 55%)',
    floorTintCss: 'rgba(120, 82, 42, 0.14)',
  },
  golden_hour: {
    label: 'Senja Emas',
    accent: '#FB923C',
    filterCss: 'brightness(0.98) saturate(1.18) sepia(0.14)',
    skyWashCss: 'linear-gradient(180deg, rgba(251,146,60,0.28) 0%, rgba(254,215,170,0.10) 52%, transparent 100%)',
    floorTintCss: 'rgba(180, 83, 9, 0.18)',
  },
  crimson_dusk: {
    label: 'Magrib Merah',
    accent: '#F43F5E',
    filterCss: 'brightness(0.90) saturate(1.22) hue-rotate(-10deg)',
    skyWashCss: 'linear-gradient(180deg, rgba(190,18,60,0.34) 0%, rgba(249,115,22,0.12) 55%, transparent 100%)',
    floorTintCss: 'rgba(136, 19, 55, 0.22)',
  },
  misty_dawn: {
    label: 'Fajar Berkabut',
    accent: '#67E8F9',
    filterCss: 'brightness(0.98) contrast(0.96) saturate(0.92)',
    skyWashCss: 'linear-gradient(180deg, rgba(165,243,252,0.28) 0%, rgba(224,242,254,0.16) 60%, transparent 100%)',
    floorTintCss: 'rgba(14, 116, 144, 0.16)',
  },
  moonlit_night: {
    label: 'Malam Purnama',
    accent: '#93C5FD',
    filterCss: 'brightness(0.84) contrast(1.08) saturate(0.95) hue-rotate(8deg)',
    skyWashCss: 'linear-gradient(180deg, rgba(30,58,138,0.42) 0%, rgba(56,189,248,0.10) 55%, transparent 100%)',
    floorTintCss: 'rgba(15, 23, 42, 0.30)',
  },
  eclipse_violet: {
    label: 'Gerhana Ungu',
    accent: '#C084FC',
    filterCss: 'brightness(0.82) contrast(1.12) saturate(1.15) hue-rotate(-18deg)',
    skyWashCss: 'linear-gradient(180deg, rgba(88,28,135,0.46) 0%, rgba(192,132,252,0.14) 55%, transparent 100%)',
    floorTintCss: 'rgba(59, 7, 100, 0.28)',
  },
  ember_haze: {
    label: 'Kabut Bara',
    accent: '#F97316',
    filterCss: 'brightness(0.92) contrast(1.10) saturate(1.24)',
    skyWashCss: 'linear-gradient(180deg, rgba(154,52,18,0.36) 0%, rgba(234,88,12,0.14) 58%, transparent 100%)',
    floorTintCss: 'rgba(124, 45, 18, 0.25)',
  },
  storm_indigo: {
    label: 'Badai Petir',
    accent: '#38BDF8',
    filterCss: 'brightness(0.86) contrast(1.12) saturate(0.90) hue-rotate(12deg)',
    skyWashCss: 'linear-gradient(180deg, rgba(15,23,42,0.48) 0%, rgba(2,132,199,0.16) 56%, transparent 100%)',
    floorTintCss: 'rgba(12, 74, 110, 0.26)',
  },
};

const BIOME_LOCATION_PREFIX: Record<Master34BiomeId, string[]> = {
  bamboo_road: [
    'Jalur Hutan Bambu',
    'Pos Patroli Rimba',
    'Persimpangan Daun Timur',
    'Lembah Pohon Kuno',
  ],
  mist_bridge: [
    'Jembatan Air Terjun',
    'Ngarai Sungai Kabut',
    'Lintasan Batu Hilir',
    'Tebing Arus Deras',
  ],
  torii_shrine: [
    'Halaman Kuil Torii',
    'Pelataran Maple Merah',
    'Tangga Roh Leluhur',
    'Altar Lentera Kuno',
  ],
  volcano_crater: [
    'Dataran Kawah Magma',
    'Tebing Basalt Membara',
    'Jalur Lahar Barat',
    'Puncak Gunung Api',
  ],
  night_fortress: [
    'Pelataran Benteng Bayangan',
    'Gerbang Menara Lentera',
    'Tembok Kastel Shinobi',
    'Alun-Alun Klan Malam',
  ],
  six_realms_altar: [
    'Altar Enam Alam',
    'Lingkaran Monolit Chakra',
    'Puncak Awan Kuno',
    'Arena Legenda Kage',
  ],
};

const BIOME_PROPS: Record<Master34BiomeId, ScenePropSet[]> = {
  bamboo_road: ['wooden_road_sign', 'bamboo_cluster', 'training_posts', 'clan_banners'],
  mist_bridge: ['bridge_ropes', 'torii_lanterns', 'spirit_talismans', 'bamboo_cluster'],
  torii_shrine: ['torii_lanterns', 'autumn_branch', 'spirit_talismans', 'clan_banners'],
  volcano_crater: ['lava_vents', 'cursed_stakes', 'clan_banners', 'floating_runes'],
  night_fortress: ['watchtower_beacons', 'clan_banners', 'torii_lanterns', 'cursed_stakes'],
  six_realms_altar: ['floating_runes', 'spirit_talismans', 'watchtower_beacons', 'torii_lanterns'],
};

const BIOME_TIMES: Record<Master34BiomeId, SceneTimeOfDay[]> = {
  bamboo_road: ['noon', 'golden_hour', 'misty_dawn', 'crimson_dusk'],
  mist_bridge: ['misty_dawn', 'noon', 'storm_indigo', 'moonlit_night'],
  torii_shrine: ['golden_hour', 'crimson_dusk', 'noon', 'moonlit_night'],
  volcano_crater: ['ember_haze', 'crimson_dusk', 'eclipse_violet', 'golden_hour'],
  night_fortress: ['moonlit_night', 'eclipse_violet', 'storm_indigo', 'crimson_dusk'],
  six_realms_altar: ['eclipse_violet', 'golden_hour', 'storm_indigo', 'moonlit_night'],
};

const BIOME_WEATHERS: Record<Master34BiomeId, SceneWeatherKind[]> = {
  bamboo_road: ['bamboo_leaves', 'sakura_petals', 'fireflies', 'mist_drifts'],
  mist_bridge: ['mist_drifts', 'rain_streaks', 'sakura_petals', 'fireflies'],
  torii_shrine: ['sakura_petals', 'fireflies', 'chakra_sparks', 'mist_drifts'],
  volcano_crater: ['embers', 'chakra_sparks', 'mist_drifts', 'embers'],
  night_fortress: ['fireflies', 'rain_streaks', 'sakura_petals', 'snow_flakes'],
  six_realms_altar: ['chakra_sparks', 'embers', 'snow_flakes', 'fireflies'],
};

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministically composes a UNIQUE 3/4 Ninja Saga Classic mission battle backdrop
 * for every single mission (1..100), Hunting House raid, Story Chapter, Tower Floor, Exam, or Arena duel.
 */
export function resolveMission34Scene(config: BattleConfig): Mission34SceneSpec {
  let sourceId = `${config.source.type}_${config.title}`;
  if (config.source.type === 'mission') {
    sourceId = `mission_${config.source.missionId}`;
  } else if (config.source.type === 'boss') {
    sourceId = `boss_${config.source.bossId}_${config.source.tier ?? 1}`;
  } else if (config.source.type === 'arena') {
    sourceId = `arena_${config.source.opponentId}_${config.source.mode}`;
  } else if (config.source.type === 'tower') {
    sourceId = `tower_${config.source.floor}`;
  } else if (config.source.type === 'story') {
    sourceId = `story_${config.source.chapterId}`;
  } else if (config.source.type === 'exam') {
    sourceId = `exam_${config.source.examKind}_${config.source.stage}`;
  }

  const hash = hashString(`${sourceId}|${config.subtitle}|${config.backdrop}`);
  const textHint = `${config.title} ${config.subtitle}`.toLowerCase();
  const pool = BIOME_POOLS[config.backdrop] ?? BIOME_POOLS.forest;

  let biome: Master34BiomeId = pool[hash % pool.length];
  if (/(sungai|jembatan|air terjun|kabut|danau|pelabuhan|pantai)/.test(textHint)) {
    biome = 'mist_bridge';
  } else if (/(kuil|torii|suci|leluhur|shrine|sakura|maple)/.test(textHint)) {
    biome = 'torii_shrine';
  } else if (/(kawah|magma|lahar|gunung api|vulkan|bara)/.test(textHint)) {
    biome = 'volcano_crater';
  } else if (/(benteng|kastel|menara|malam|bayangan|istana|penjara)/.test(textHint)) {
    biome = 'night_fortress';
  } else if (/(enam alam|kage|monolit|altar|legenda|dewa|ujian)/.test(textHint)) {
    biome = 'six_realms_altar';
  } else if (/(hutan|bambu|rimba|patroli|desa|jalur|lembah)/.test(textHint)) {
    biome = 'bamboo_road';
  }
  const times = BIOME_TIMES[biome];
  const props = BIOME_PROPS[biome];
  const weathers = BIOME_WEATHERS[biome];
  const prefixes = BIOME_LOCATION_PREFIX[biome];

  const timeOfDay = times[hash % times.length];
  const propSet = props[Math.floor(hash / 7) % props.length];
  const weather = weathers[Math.floor(hash / 19) % weathers.length];
  const mirrorX = Math.floor(hash / 3) % 2 === 1;
  const sectorNum = (hash % 12) + 1;
  const locPrefix = prefixes[Math.floor(hash / 11) % prefixes.length];

  const timePreset = TIME_PRESETS[timeOfDay];

  return {
    sceneKey: `${sourceId}_${biome}_${timeOfDay}_${propSet}`,
    biome,
    imageUrl: MASTER_34_BIOME_IMAGES[biome],
    mirrorX,
    timeOfDay,
    propSet,
    weather,
    accentHex: timePreset.accent,
    filterCss: timePreset.filterCss,
    skyWashCss: timePreset.skyWashCss,
    floorTintCss: timePreset.floorTintCss,
    locationLabel: `${locPrefix} · Sektor ${String(sectorNum).padStart(2, '0')}`,
    timeLabel: timePreset.label,
  };
}
