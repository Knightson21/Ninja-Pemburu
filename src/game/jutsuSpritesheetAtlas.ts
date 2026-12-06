import type { JutsuCategory } from './types';
import type { JutsuPainterFn } from './jutsuCanvasHelpers';
import { CORE_JUTSU_PAINTERS } from './jutsuPaintersCore';
import { ELEMENTS_A_JUTSU_PAINTERS } from './jutsuPaintersElementsA';
import { ELEMENTS_B_JUTSU_PAINTERS } from './jutsuPaintersElementsB';

export const JUTSU_SHEET_FRAME_SIZE = 192;
export const JUTSU_SHEET_FRAME_COUNT = 6;
export const JUTSU_SHEET_WIDTH = JUTSU_SHEET_FRAME_SIZE * JUTSU_SHEET_FRAME_COUNT; // 1152
export const JUTSU_SHEET_HEIGHT = JUTSU_SHEET_FRAME_SIZE; // 192

export type JutsuVisualArchetype =
  | 'leaf_kick_whirl'
  | 'shadow_clone_combo'
  | 'chakra_speed_surge'
  | 'red_chakra_dome'
  | 'poison_needle_rain'
  | 'yinyang_seal'
  | 'hypnotic_eye_spiral'
  | 'shadow_crow_flock'
  | 'shattered_mirror_bind'
  | 'crimson_tsukuyomi_moon'
  | 'fireball_orb'
  | 'phoenix_triple_blossom'
  | 'blazing_fire_wheel'
  | 'flame_dragon_coil'
  | 'phoenix_wing_spread'
  | 'hellfire_pillar_storm'
  | 'twin_solar_flare'
  | 'water_whip_lash'
  | 'healing_dew_lotus'
  | 'water_barrier_dome'
  | 'ice_water_prison'
  | 'ocean_shark_missile'
  | 'tsunami_dragon_wave'
  | 'grand_ocean_blessing'
  | 'lightning_needle_spark'
  | 'thunder_spear_lance'
  | 'lightning_chain_bind'
  | 'thousand_bird_chidori'
  | 'sky_thunder_bolt'
  | 'heaven_thunder_storm'
  | 'raijin_spirit_drums'
  | 'kirin_thunder_dragon'
  | 'wind_crescent_blade'
  | 'twin_leaf_vortex'
  | 'rasen_wind_shuriken'
  | 'giant_twin_tornado'
  | 'gale_multi_slash'
  | 'storm_deflect_dome'
  | 'garuda_sky_rend'
  | 'stone_pillar_rise'
  | 'iron_rock_fortress'
  | 'giant_golem_fist'
  | 'mud_golem_dragon'
  | 'earthquake_fissure'
  | 'ancient_meteor_fall'
  | 'amaterasu_black_flame'
  | 'blood_moon_tsukuyomi'
  | 'golden_sand_coffin'
  | 'desert_sand_tsunami'
  | 'black_panther_roar'
  | 'dark_lightning_wave'
  | 'ice_crystal_mirrors'
  | 'arctic_blizzard_storm'
  | 'kin_flash_battojutsu'
  | 'kin_puppet_strings'
  | 'kin_ancient_spirit_wave'
  | 'kin_immortal_phoenix'
  | 'kin_dragon_tsunami'
  | 'kin_grand_yinyang';

export interface JutsuSpritesheetSpec {
  id: string;
  category: JutsuCategory;
  archetype: JutsuVisualArchetype;
  outer: string;
  mid: string;
  core: string;
  accent: string;
  ink: string;
  kanji: string;
  seed: number;
  frameLabels: [string, string, string, string, string, string];
}

export interface JutsuSpritesheetAtlas {
  jutsuId: string;
  dataUrl: string;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  spec: JutsuSpritesheetSpec;
}

const DEFAULT_LABELS: [string, string, string, string, string, string] = [
  'Segel',
  'Bentuk',
  'Luncur',
  'Puncak',
  'Ledak',
  'Sisa',
];

const INK_DARK = '#110D14';

/**
 * Exhaustive 59-Jutsu Individual Spritesheet Specifications (100% coverage of JUTSU_CATALOG).
 * Every single jutsu ID produces its own unique 6-frame 1152x192 Flash-anime cel-shaded atlas.
 */
export const JUTSU_SPRITESHEET_SPECS: Record<string, JutsuSpritesheetSpec> = {
  // === TAIJUTSU (6) ===
  tai_tendangan_daun: {
    id: 'tai_tendangan_daun',
    category: 'taijutsu',
    archetype: 'leaf_kick_whirl',
    outer: '#15803D',
    mid: '#4ADE80',
    core: '#FEF9C3',
    accent: '#F43F5E',
    ink: INK_DARK,
    kanji: '葉',
    seed: 101,
    frameLabels: ['Kuda', 'Putar', 'Pusar', 'Hantam', 'Ledak', 'Daun'],
  },
  tai_seribu_bayangan: {
    id: 'tai_seribu_bayangan',
    category: 'taijutsu',
    archetype: 'shadow_clone_combo',
    outer: '#9F1239',
    mid: '#FB7185',
    core: '#FFFFFF',
    accent: '#FDE047',
    ink: INK_DARK,
    kanji: '影',
    seed: 102,
    frameLabels: ['Asap', 'Klon', 'Serbu', 'Kombo', 'Pecah', 'Kabut'],
  },
  tai_fokus_cakra: {
    id: 'tai_fokus_cakra',
    category: 'taijutsu',
    archetype: 'chakra_speed_surge',
    outer: '#0284C7',
    mid: '#38BDF8',
    core: '#FFFFFF',
    accent: '#FACC15',
    ink: INK_DARK,
    kanji: '速',
    seed: 103,
    frameLabels: ['Tarik', 'Nadi', 'Kilat', '+SP', 'Aura', 'Tenang'],
  },
  tai_perisai_cakra_merah: {
    id: 'tai_perisai_cakra_merah',
    category: 'taijutsu',
    archetype: 'red_chakra_dome',
    outer: '#B91C1C',
    mid: '#EF4444',
    core: '#FEF2F2',
    accent: '#FDE047',
    ink: INK_DARK,
    kanji: '盾',
    seed: 104,
    frameLabels: ['Segel', 'Bentuk', 'Kubah', 'Perisai', 'Tolak', 'Pudar'],
  },
  tai_jarum_beracun: {
    id: 'tai_jarum_beracun',
    category: 'taijutsu',
    archetype: 'poison_needle_rain',
    outer: '#6B21A8',
    mid: '#A855F7',
    core: '#BEF264',
    accent: '#22C55E',
    ink: INK_DARK,
    kanji: '毒',
    seed: 105,
    frameLabels: ['Lempar', 'Hujan', 'Luncur', 'Tusuk', 'Racun', 'Uap'],
  },
  tai_segel_yinyang: {
    id: 'tai_segel_yinyang',
    category: 'taijutsu',
    archetype: 'yinyang_seal',
    outer: '#15803D',
    mid: '#4ADE80',
    core: '#FFFFFF',
    accent: '#FDE047',
    ink: INK_DARK,
    kanji: '陽',
    seed: 106,
    frameLabels: ['Yin', 'Yang', 'Putar', 'Pulih', 'Cahaya', 'Harmoni'],
  },

  // === GENJUTSU (4) ===
  gen_tatapan_pusing: {
    id: 'gen_tatapan_pusing',
    category: 'genjutsu',
    archetype: 'hypnotic_eye_spiral',
    outer: '#9F1239',
    mid: '#F43F5E',
    core: '#FCE7F3',
    accent: '#C084FC',
    ink: INK_DARK,
    kanji: '幻',
    seed: 201,
    frameLabels: ['Tatap', 'Mata', 'Putar', 'Hipno', 'Pusing', 'Bayang'],
  },
  gen_kawanan_gagak: {
    id: 'gen_kawanan_gagak',
    category: 'genjutsu',
    archetype: 'shadow_crow_flock',
    outer: '#581C87',
    mid: '#E11D48',
    core: '#FDA4AF',
    accent: '#090D16',
    ink: INK_DARK,
    kanji: '鴉',
    seed: 202,
    frameLabels: ['Bulu', 'Bulan', 'Kepak', 'Gagak', 'Pecah', 'Bulu'],
  },
  gen_belenggu_cermin: {
    id: 'gen_belenggu_cermin',
    category: 'genjutsu',
    archetype: 'shattered_mirror_bind',
    outer: '#4C1D95',
    mid: '#C084FC',
    core: '#FDF4FF',
    accent: '#F43F5E',
    ink: INK_DARK,
    kanji: '鏡',
    seed: 203,
    frameLabels: ['Pantul', 'Cermin', 'Kunci', 'Retak', 'Pecah', 'Serpih'],
  },
  gen_bulan_merah: {
    id: 'gen_bulan_merah',
    category: 'genjutsu',
    archetype: 'crimson_tsukuyomi_moon',
    outer: '#881337',
    mid: '#E11D48',
    core: '#FFE4E6',
    accent: '#7E22CE',
    ink: INK_DARK,
    kanji: '月',
    seed: 204,
    frameLabels: ['Gerhana', 'Bulan', 'Dimensi', 'Merah', 'Runtuh', 'Gema'],
  },

  // === API / FIRE (7) ===
  api_bola_api: {
    id: 'api_bola_api',
    category: 'api',
    archetype: 'fireball_orb',
    outer: '#DC2626',
    mid: '#F97316',
    core: '#FEF08A',
    accent: '#FFFFFF',
    ink: INK_DARK,
    kanji: '火',
    seed: 301,
    frameLabels: DEFAULT_LABELS,
  },
  api_bunga_phoenix: {
    id: 'api_bunga_phoenix',
    category: 'api',
    archetype: 'phoenix_triple_blossom',
    outer: '#B91C1C',
    mid: '#FB923C',
    core: '#FEF9C3',
    accent: '#EF4444',
    ink: INK_DARK,
    kanji: '花',
    seed: 302,
    frameLabels: ['Tiup', 'Kuncup', 'Tiga', 'Mekar', 'Bakar', 'Bara'],
  },
  api_roda_membara: {
    id: 'api_roda_membara',
    category: 'api',
    archetype: 'blazing_fire_wheel',
    outer: '#C2410C',
    mid: '#F97316',
    core: '#FEF08A',
    accent: '#DC2626',
    ink: INK_DARK,
    kanji: '輪',
    seed: 303,
    frameLabels: ['Sulut', 'Putar', 'Roda', 'Gilas', 'Ledak', 'Asap'],
  },
  api_naga_membara: {
    id: 'api_naga_membara',
    category: 'api',
    archetype: 'flame_dragon_coil',
    outer: '#991B1B',
    mid: '#EA580C',
    core: '#FEF08A',
    accent: '#FACC15',
    ink: INK_DARK,
    kanji: '龍',
    seed: 304,
    frameLabels: ['Aum', 'Lilit', 'Terjang', 'Naga', 'Hangus', 'Bara'],
  },
  api_sayap_phoenix: {
    id: 'api_sayap_phoenix',
    category: 'api',
    archetype: 'phoenix_wing_spread',
    outer: '#DC2626',
    mid: '#FB923C',
    core: '#FFFFFF',
    accent: '#FACC15',
    ink: INK_DARK,
    kanji: '鳳',
    seed: 305,
    frameLabels: ['Sulut', 'Sayap', 'Terbang', 'Phoenix', 'Kobaran', 'Bulu'],
  },
  api_ledakan_neraka: {
    id: 'api_ledakan_neraka',
    category: 'api',
    archetype: 'hellfire_pillar_storm',
    outer: '#7F1D1D',
    mid: '#EF4444',
    core: '#FDE047',
    accent: '#F97316',
    ink: INK_DARK,
    kanji: '獄',
    seed: 306,
    frameLabels: ['Retak', 'Sembur', 'Pilar', 'Neraka', 'Kawah', 'Abu'],
  },
  api_matahari_jounin: {
    id: 'api_matahari_jounin',
    category: 'api',
    archetype: 'twin_solar_flare',
    outer: '#C2410C',
    mid: '#F59E0B',
    core: '#FFFFFF',
    accent: '#EF4444',
    ink: INK_DARK,
    kanji: '陽',
    seed: 307,
    frameLabels: ['Pijar', 'Kembar', 'Jatuh', 'Surya', 'Nova', 'Silau'],
  },

  // === AIR / WATER (7) ===
  air_cambuk_air: {
    id: 'air_cambuk_air',
    category: 'air',
    archetype: 'water_whip_lash',
    outer: '#0369A1',
    mid: '#38BDF8',
    core: '#E0F2FE',
    accent: '#FFFFFF',
    ink: INK_DARK,
    kanji: '鞭',
    seed: 401,
    frameLabels: ['Alir', 'Ayun', 'Cambuk', 'Sabet', 'Pecah', 'Percik'],
  },
  air_embun_pemulih: {
    id: 'air_embun_pemulih',
    category: 'air',
    archetype: 'healing_dew_lotus',
    outer: '#0D9488',
    mid: '#5EEAD4',
    core: '#FFFFFF',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '癒',
    seed: 402,
    frameLabels: ['Embun', 'Teratai', 'Naik', 'Pulih', 'Bening', 'Tetes'],
  },
  air_kubah_perisai: {
    id: 'air_kubah_perisai',
    category: 'air',
    archetype: 'water_barrier_dome',
    outer: '#0284C7',
    mid: '#38BDF8',
    core: '#F0F9FF',
    accent: '#7DD3FC',
    ink: INK_DARK,
    kanji: '壁',
    seed: 403,
    frameLabels: ['Pusar', 'Naik', 'Kubah', 'Perisai', 'Tangkis', 'Buih'],
  },
  air_penjara_beku: {
    id: 'air_penjara_beku',
    category: 'air',
    archetype: 'ice_water_prison',
    outer: '#1D4ED8',
    mid: '#60A5FA',
    core: '#FFFFFF',
    accent: '#A5F3FC',
    ink: INK_DARK,
    kanji: '牢',
    seed: 404,
    frameLabels: ['Kurung', 'Bola', 'Beku', 'Penjara', 'Kristal', 'Kabut'],
  },
  air_hiu_samudra: {
    id: 'air_hiu_samudra',
    category: 'air',
    archetype: 'ocean_shark_missile',
    outer: '#0369A1',
    mid: '#0EA5E9',
    core: '#E0F2FE',
    accent: '#FEF08A',
    ink: INK_DARK,
    kanji: '鮫',
    seed: 405,
    frameLabels: ['Ombak', 'Sirip', 'Luncur', 'Terkam', 'Hantam', 'Buih'],
  },
  air_naga_tsunami: {
    id: 'air_naga_tsunami',
    category: 'air',
    archetype: 'tsunami_dragon_wave',
    outer: '#0C4A6E',
    mid: '#0284C7',
    core: '#E0F2FE',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '水',
    seed: 406,
    frameLabels: ['Pasang', 'Gulung', 'Naga', 'Tsunami', 'Sapuan', 'Buih'],
  },
  air_berkah_samudra: {
    id: 'air_berkah_samudra',
    category: 'air',
    archetype: 'grand_ocean_blessing',
    outer: '#0E7490',
    mid: '#22D3EE',
    core: '#FFFFFF',
    accent: '#86EFAC',
    ink: INK_DARK,
    kanji: '恵',
    seed: 407,
    frameLabels: ['Doa', 'Cincin', 'Pilar', 'Berkah', 'Kilau', 'Embun'],
  },

  // === PETIR / LIGHTNING (8) ===
  petir_sengatan_kilat: {
    id: 'petir_sengatan_kilat',
    category: 'petir',
    archetype: 'lightning_needle_spark',
    outer: '#CA8A04',
    mid: '#FACC15',
    core: '#FFFFFF',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '電',
    seed: 501,
    frameLabels: ['Percik', 'Kilat', 'Sambar', 'Sengat', 'Kejut', 'Statis'],
  },
  petir_tombak_halilintar: {
    id: 'petir_tombak_halilintar',
    category: 'petir',
    archetype: 'thunder_spear_lance',
    outer: '#0284C7',
    mid: '#FACC15',
    core: '#FFFFFF',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '槍',
    seed: 502,
    frameLabels: ['Genggam', 'Bentuk', 'Lempar', 'Tombak', 'Tembus', 'Busur'],
  },
  petir_rantai_belenggu: {
    id: 'petir_rantai_belenggu',
    category: 'petir',
    archetype: 'lightning_chain_bind',
    outer: '#B45309',
    mid: '#FACC15',
    core: '#FFFFFF',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '鎖',
    seed: 503,
    frameLabels: ['Kait', 'Rantai', 'Silang', 'Ikat', 'Kejut', 'Pijar'],
  },
  petir_seribu_burung: {
    id: 'petir_seribu_burung',
    category: 'petir',
    archetype: 'thousand_bird_chidori',
    outer: '#0284C7',
    mid: '#38BDF8',
    core: '#FFFFFF',
    accent: '#FEF08A',
    ink: INK_DARK,
    kanji: '雷',
    seed: 504,
    frameLabels: ['Kumpul', 'Kicau', 'Terjang', 'Chidori', 'Tembus', 'Kilau'],
  },
  petir_sambaran_langit: {
    id: 'petir_sambaran_langit',
    category: 'petir',
    archetype: 'sky_thunder_bolt',
    outer: '#A16207',
    mid: '#FACC15',
    core: '#FFFFFF',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '天',
    seed: 505,
    frameLabels: ['Awan', 'Panggil', 'Turun', 'Sambar', 'Guntur', 'Asap'],
  },
  petir_badai_langit: {
    id: 'petir_badai_langit',
    category: 'petir',
    archetype: 'heaven_thunder_storm',
    outer: '#1D4ED8',
    mid: '#FACC15',
    core: '#FFFFFF',
    accent: '#7DD3FC',
    ink: INK_DARK,
    kanji: '罰',
    seed: 506,
    frameLabels: ['Mendung', 'Tiga', 'Hujan', 'Hukuman', 'Ledak', 'Listrik'],
  },
  petir_roh_dewa: {
    id: 'petir_roh_dewa',
    category: 'petir',
    archetype: 'raijin_spirit_drums',
    outer: '#B45309',
    mid: '#FDE047',
    core: '#FFFFFF',
    accent: '#DC2626',
    ink: INK_DARK,
    kanji: '神',
    seed: 507,
    frameLabels: ['Genderang', 'Lingkar', 'Tabuh', 'Raijin', 'Guntur', 'Gema'],
  },
  petir_naga_kirin: {
    id: 'petir_naga_kirin',
    category: 'petir',
    archetype: 'kirin_thunder_dragon',
    outer: '#0369A1',
    mid: '#38BDF8',
    core: '#FFFFFF',
    accent: '#FACC15',
    ink: INK_DARK,
    kanji: '麟',
    seed: 508,
    frameLabels: ['Langit', 'Tanduk', 'Menukik', 'Kirin', 'Hancur', 'Kilat'],
  },

  // === ANGIN / WIND (7) ===
  angin_bilah_topan: {
    id: 'angin_bilah_topan',
    category: 'angin',
    archetype: 'wind_crescent_blade',
    outer: '#047857',
    mid: '#10B981',
    core: '#ECFDF5',
    accent: '#5EEAD4',
    ink: INK_DARK,
    kanji: '風',
    seed: 601,
    frameLabels: ['Tarik', 'Sabit', 'Luncur', 'Iris', 'Belah', 'Hembus'],
  },
  angin_pusaran_daun: {
    id: 'angin_pusaran_daun',
    category: 'angin',
    archetype: 'twin_leaf_vortex',
    outer: '#065F46',
    mid: '#34D399',
    core: '#ECFDF5',
    accent: '#A3E635',
    ink: INK_DARK,
    kanji: '旋',
    seed: 602,
    frameLabels: ['Putar', 'Kembar', 'Pusar', 'Angkat', 'Sapuan', 'Daun'],
  },
  angin_shuriken_topan: {
    id: 'angin_shuriken_topan',
    category: 'angin',
    archetype: 'rasen_wind_shuriken',
    outer: '#0D9488',
    mid: '#2DD4BF',
    core: '#FFFFFF',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '手',
    seed: 603,
    frameLabels: ['Inti', 'Bilah', 'Luncur', 'Bintang', 'Kubah', 'Badai'],
  },
  angin_tornado_raksasa: {
    id: 'angin_tornado_raksasa',
    category: 'angin',
    archetype: 'giant_twin_tornado',
    outer: '#047857',
    mid: '#10B981',
    core: '#D1FAE5',
    accent: '#FFFFFF',
    ink: INK_DARK,
    kanji: '嵐',
    seed: 604,
    frameLabels: ['Pusar', 'Naik', 'Kembar', 'Tornado', 'Hempas', 'Debu'],
  },
  angin_tebasan_badai: {
    id: 'angin_tebasan_badai',
    category: 'angin',
    archetype: 'gale_multi_slash',
    outer: '#059669',
    mid: '#34D399',
    core: '#FFFFFF',
    accent: '#A7F3D0',
    ink: INK_DARK,
    kanji: '斬',
    seed: 605,
    frameLabels: ['Kilat', 'Tebas', 'Silang', 'Beruntun', 'Robek', 'Angin'],
  },
  angin_tarian_badai: {
    id: 'angin_tarian_badai',
    category: 'angin',
    archetype: 'storm_deflect_dome',
    outer: '#0F766E',
    mid: '#2DD4BF',
    core: '#F0FDFA',
    accent: '#6EE7B7',
    ink: INK_DARK,
    kanji: '護',
    seed: 606,
    frameLabels: ['Tari', 'Putar', 'Kubah', 'Tangkis', 'Tolak', 'Tenang'],
  },
  angin_sayap_garuda: {
    id: 'angin_sayap_garuda',
    category: 'angin',
    archetype: 'garuda_sky_rend',
    outer: '#065F46',
    mid: '#10B981',
    core: '#FFFFFF',
    accent: '#FDE047',
    ink: INK_DARK,
    kanji: '翼',
    seed: 607,
    frameLabels: ['Kepak', 'Sayap', 'Belah', 'Garuda', 'Robek', 'Bulu'],
  },

  // === TANAH / EARTH (6) ===
  tanah_pilar_batu: {
    id: 'tanah_pilar_batu',
    category: 'tanah',
    archetype: 'stone_pillar_rise',
    outer: '#78350F',
    mid: '#B45309',
    core: '#FEF3C7',
    accent: '#D97706',
    ink: INK_DARK,
    kanji: '岩',
    seed: 701,
    frameLabels: ['Hentak', 'Retak', 'Muncul', 'Pilar', 'Hantam', 'Kerikil'],
  },
  tanah_dinding_besi: {
    id: 'tanah_dinding_besi',
    category: 'tanah',
    archetype: 'iron_rock_fortress',
    outer: '#57534E',
    mid: '#A16207',
    core: '#FEF3C7',
    accent: '#F59E0B',
    ink: INK_DARK,
    kanji: '壁',
    seed: 702,
    frameLabels: ['Segel', 'Naik', 'Benteng', 'Kokoh', 'Tahan', 'Debu'],
  },
  tanah_golem_penghancur: {
    id: 'tanah_golem_penghancur',
    category: 'tanah',
    archetype: 'giant_golem_fist',
    outer: '#78350F',
    mid: '#D97706',
    core: '#FEF08A',
    accent: '#92400E',
    ink: INK_DARK,
    kanji: '拳',
    seed: 703,
    frameLabels: ['Kumpul', 'Kepal', 'Ayun', 'Tinju', 'Remuk', 'Puing'],
  },
  tanah_naga_golem: {
    id: 'tanah_naga_golem',
    category: 'tanah',
    archetype: 'mud_golem_dragon',
    outer: '#713F12',
    mid: '#B45309',
    core: '#FDE68A',
    accent: '#F59E0B',
    ink: INK_DARK,
    kanji: '土',
    seed: 704,
    frameLabels: ['Lumpur', 'Bangkit', 'Luncur', 'Naga', 'Lumat', 'Batu'],
  },
  tanah_gempa_bumi: {
    id: 'tanah_gempa_bumi',
    category: 'tanah',
    archetype: 'earthquake_fissure',
    outer: '#78350F',
    mid: '#EA580C',
    core: '#FEF08A',
    accent: '#B45309',
    ink: INK_DARK,
    kanji: '震',
    seed: 705,
    frameLabels: ['Hentak', 'Belah', 'Guncang', 'Gempa', 'Sembur', 'Retak'],
  },
  tanah_meteor_kuno: {
    id: 'tanah_meteor_kuno',
    category: 'tanah',
    archetype: 'ancient_meteor_fall',
    outer: '#7C2D12',
    mid: '#D97706',
    core: '#FEF08A',
    accent: '#EF4444',
    ink: INK_DARK,
    kanji: '隕',
    seed: 706,
    frameLabels: ['Langit', 'Jatuh', 'Membara', 'Meteor', 'Kawah', 'Bara'],
  },

  // === BLOODLINE (8) ===
  bl_api_hitam: {
    id: 'bl_api_hitam',
    category: 'bloodline',
    archetype: 'amaterasu_black_flame',
    outer: '#18181B',
    mid: '#7E22CE',
    core: '#DC2626',
    accent: '#F43F5E',
    ink: '#050507',
    kanji: '黒',
    seed: 801,
    frameLabels: ['Mata', 'Sulut', 'Jilat', 'Amaterasu', 'Hangus', 'Abu'],
  },
  bl_ilusi_bulan: {
    id: 'bl_ilusi_bulan',
    category: 'bloodline',
    archetype: 'blood_moon_tsukuyomi',
    outer: '#7F1D1D',
    mid: '#DC2626',
    core: '#FFFFFF',
    accent: '#A855F7',
    ink: INK_DARK,
    kanji: '読',
    seed: 802,
    frameLabels: ['Darah', 'Bulan', 'Kunci', 'Ilusi', 'Retak', 'Hampa'],
  },
  bl_peti_pasir: {
    id: 'bl_peti_pasir',
    category: 'bloodline',
    archetype: 'golden_sand_coffin',
    outer: '#92400E',
    mid: '#F59E0B',
    core: '#FEF3C7',
    accent: '#B45309',
    ink: INK_DARK,
    kanji: '砂',
    seed: 803,
    frameLabels: ['Pusar', 'Bungkus', 'Peti', 'Remas', 'Hancur', 'Pasir'],
  },
  bl_tsunami_pasir: {
    id: 'bl_tsunami_pasir',
    category: 'bloodline',
    archetype: 'desert_sand_tsunami',
    outer: '#B45309',
    mid: '#FBBF24',
    core: '#FFFBEB',
    accent: '#D97706',
    ink: INK_DARK,
    kanji: '漠',
    seed: 804,
    frameLabels: ['Gurun', 'Gulung', 'Badai', 'Tsunami', 'Timbun', 'Debu'],
  },
  bl_panther_hitam: {
    id: 'bl_panther_hitam',
    category: 'bloodline',
    archetype: 'black_panther_roar',
    outer: '#1E1B4B',
    mid: '#6D28D9',
    core: '#E0E7FF',
    accent: '#FACC15',
    ink: '#050507',
    kanji: '豹',
    seed: 805,
    frameLabels: ['Cakar', 'Kilat', 'Terkam', 'Macan', 'Sambar', 'Gelap'],
  },
  bl_gelombang_hitam: {
    id: 'bl_gelombang_hitam',
    category: 'bloodline',
    archetype: 'dark_lightning_wave',
    outer: '#312E81',
    mid: '#7C3AED',
    core: '#F5D0FE',
    accent: '#38BDF8',
    ink: '#050507',
    kanji: '闇',
    seed: 806,
    frameLabels: ['Kumpul', 'Sabet', 'Luncur', 'Gelap', 'Ledak', 'Petir'],
  },
  bl_cermin_es: {
    id: 'bl_cermin_es',
    category: 'bloodline',
    archetype: 'ice_crystal_mirrors',
    outer: '#0369A1',
    mid: '#67E8F9',
    core: '#FFFFFF',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '氷',
    seed: 807,
    frameLabels: ['Beku', 'Susun', 'Kepung', 'Cermin', 'Tusuk', 'Salju'],
  },
  bl_badai_salju: {
    id: 'bl_badai_salju',
    category: 'bloodline',
    archetype: 'arctic_blizzard_storm',
    outer: '#1D4ED8',
    mid: '#7DD3FC',
    core: '#FFFFFF',
    accent: '#A5F3FC',
    ink: INK_DARK,
    kanji: '雪',
    seed: 808,
    frameLabels: ['Embun', 'Tiup', 'Pusar', 'Salju', 'Beku', 'Kristal'],
  },

  // === KINJUTSU (6) ===
  kin_battojutsu: {
    id: 'kin_battojutsu',
    category: 'petir',
    archetype: 'kin_flash_battojutsu',
    outer: '#1E3A8A',
    mid: '#38BDF8',
    core: '#FFFFFF',
    accent: '#FACC15',
    ink: INK_DARK,
    kanji: '抜',
    seed: 901,
    frameLabels: ['Sarung', 'Kilas', 'Tebas', 'Batto', 'Belah', 'Pijar'],
  },
  kin_boneka_bayangan: {
    id: 'kin_boneka_bayangan',
    category: 'genjutsu',
    archetype: 'kin_puppet_strings',
    outer: '#581C87',
    mid: '#A855F7',
    core: '#F5D0FE',
    accent: '#F43F5E',
    ink: INK_DARK,
    kanji: '傀',
    seed: 902,
    frameLabels: ['Benang', 'Kait', 'Tarik', 'Boneka', 'Kunci', 'Bayang'],
  },
  kin_gelombang_roh: {
    id: 'kin_gelombang_roh',
    category: 'petir',
    archetype: 'kin_ancient_spirit_wave',
    outer: '#4338CA',
    mid: '#38BDF8',
    core: '#FFFFFF',
    accent: '#C084FC',
    ink: INK_DARK,
    kanji: '霊',
    seed: 903,
    frameLabels: ['Panggil', 'Roh', 'Luncur', 'Gelombang', 'Ledak', 'Cahaya'],
  },
  kin_phoenix_abadi: {
    id: 'kin_phoenix_abadi',
    category: 'api',
    archetype: 'kin_immortal_phoenix',
    outer: '#991B1B',
    mid: '#F97316',
    core: '#FFFFFF',
    accent: '#FDE047',
    ink: INK_DARK,
    kanji: '不',
    seed: 904,
    frameLabels: ['Bangkit', 'Sayap', 'Membara', 'Abadi', 'Ledak', 'Emas'],
  },
  kin_tsunami_naga: {
    id: 'kin_tsunami_naga',
    category: 'air',
    archetype: 'kin_dragon_tsunami',
    outer: '#0F172A',
    mid: '#0284C7',
    core: '#E0F2FE',
    accent: '#38BDF8',
    ink: INK_DARK,
    kanji: '海',
    seed: 905,
    frameLabels: ['Aum', 'Pusar', 'Naga', 'Samudra', 'Hantam', 'Buih'],
  },
  kin_segel_yinyang_agung: {
    id: 'kin_segel_yinyang_agung',
    category: 'tanah',
    archetype: 'kin_grand_yinyang',
    outer: '#92400E',
    mid: '#FACC15',
    core: '#FFFFFF',
    accent: '#18181B',
    ink: INK_DARK,
    kanji: '極',
    seed: 906,
    frameLabels: ['Segel', 'Buka', 'Putar', 'Agung', 'Sinar', 'Abadi'],
  },
};

export function getJutsuSpritesheetSpec(
  jutsuId?: string,
  fallbackCategory: JutsuCategory = 'api'
): JutsuSpritesheetSpec {
  if (jutsuId && JUTSU_SPRITESHEET_SPECS[jutsuId]) {
    return JUTSU_SPRITESHEET_SPECS[jutsuId];
  }
  const fallbackByCategory: Record<JutsuCategory, string> = {
    api: 'api_bola_api',
    air: 'air_cambuk_air',
    petir: 'petir_sengatan_kilat',
    angin: 'angin_bilah_topan',
    tanah: 'tanah_pilar_batu',
    taijutsu: 'tai_tendangan_daun',
    genjutsu: 'gen_tatapan_pusing',
    bloodline: 'bl_api_hitam',
  };
  return JUTSU_SPRITESHEET_SPECS[fallbackByCategory[fallbackCategory] ?? 'api_bola_api'];
}

// Exhaustive 1-to-1 map guaranteeing every single one of the 59 catalog jutsus has a unique 6-frame Canvas painter.
const JUTSU_PAINTERS: Record<JutsuVisualArchetype, JutsuPainterFn> = {
  ...CORE_JUTSU_PAINTERS,
  ...ELEMENTS_A_JUTSU_PAINTERS,
  ...ELEMENTS_B_JUTSU_PAINTERS,
};

function drawFrameArt(
  ctx: CanvasRenderingContext2D,
  frameIdx: number,
  spec: JutsuSpritesheetSpec
) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const painter = JUTSU_PAINTERS[spec.archetype];
  painter(ctx, frameIdx, spec);
  ctx.restore();
}

const atlasCache = new Map<string, JutsuSpritesheetAtlas>();

/**
 * Lazily bakes and caches a crisp 1152x192 horizontal 6-frame Flash-style PNG spritesheet
 * for any of the 59 jutsus in JUTSU_CATALOG.
 */
export function getOrCreateJutsuSpritesheet(
  jutsuId?: string,
  fallbackCategory: JutsuCategory = 'api'
): JutsuSpritesheetAtlas {
  const spec = getJutsuSpritesheetSpec(jutsuId, fallbackCategory);
  const existing = atlasCache.get(spec.id);
  if (existing) return existing;

  if (typeof document === 'undefined') {
    return {
      jutsuId: spec.id,
      dataUrl: '',
      frameWidth: JUTSU_SHEET_FRAME_SIZE,
      frameHeight: JUTSU_SHEET_FRAME_SIZE,
      frameCount: JUTSU_SHEET_FRAME_COUNT,
      spec,
    };
  }

  const canvas = document.createElement('canvas');
  canvas.width = JUTSU_SHEET_WIDTH;
  canvas.height = JUTSU_SHEET_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    for (let f = 0; f < JUTSU_SHEET_FRAME_COUNT; f++) {
      ctx.save();
      ctx.translate(f * JUTSU_SHEET_FRAME_SIZE, 0);
      ctx.beginPath();
      ctx.rect(0, 0, JUTSU_SHEET_FRAME_SIZE, JUTSU_SHEET_FRAME_SIZE);
      ctx.clip();
      drawFrameArt(ctx, f, spec);
      ctx.restore();
    }
  }

  const atlas: JutsuSpritesheetAtlas = {
    jutsuId: spec.id,
    dataUrl: canvas.toDataURL('image/png'),
    frameWidth: JUTSU_SHEET_FRAME_SIZE,
    frameHeight: JUTSU_SHEET_FRAME_SIZE,
    frameCount: JUTSU_SHEET_FRAME_COUNT,
    spec,
  };
  atlasCache.set(spec.id, atlas);
  return atlas;
}

/**
 * Pre-warms spritesheet atlases for equipped jutsus during the mission run-in transition.
 */
export function preloadJutsuSpritesheets(jutsuIds: string[]): void {
  for (const id of jutsuIds) {
    if (JUTSU_SPRITESHEET_SPECS[id]) {
      getOrCreateJutsuSpritesheet(id);
    }
  }
}
