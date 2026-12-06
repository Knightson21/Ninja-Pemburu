/**
 * ============================================================================
 * NINJA SAGA MISSION AUDIO CATALOG (34 AUTHENTIC UPLOADED MP3 FILES)
 * ============================================================================
 * Organizes all 34 uploaded mission audio assets into semantic playback roles:
 * - BGM loop (25s Japanese shakuhachi flute, shamisen & taiko war drums)
 * - Battlefield ambience & dramatic high-rank aura swells
 * - Mission Hall UI, rank scroll opening, hyoshigi launch & victory/reward stings
 * - Rotating Mission Combat SFX pools (slashes, impacts, blasts/rockslides, roars)
 */

export const MISSION_AUDIO_MP3 = {
  // === DRAMATIC AURA SWELL SFX ===
  auraSpiritSwell: '/assets/aistudio/mission_134_snd80_8b8ef8de.mp3',
  auraSeismicSwell: '/assets/aistudio/mission_211_snd164_3c746ff2.mp3',

  // === MISSION HALL UI, LAUNCH & REWARDS ===
  shamisenFanfare: '/assets/aistudio/mission_55_snd1_12018938.mp3',
  hyoshigiClappers: '/assets/aistudio/mission_178_snd175_26f40b3e.mp3',
  crystalTwinkle: '/assets/aistudio/mission_178_snd173_51e5b33b.mp3',
  rewardSparkle: '/assets/aistudio/mission_200_snd2_48d619b1.mp3',
  blessingBell: '/assets/aistudio/mission_201_snd5_2979edd3.mp3',
  metalClink: '/assets/aistudio/mission_200_snd1_80ced6b3.mp3',
  subtleTap: '/assets/aistudio/mission_240_snd169_6f73e5e0.mp3',
  quickZip: '/assets/aistudio/mission_201_snd435_2313afc0.mp3',
  dropPop: '/assets/aistudio/mission_211_snd105_d0b5fbf2.mp3',

  // === MISSION COMBAT: SLASHES & STEEL ===
  windSwoop: '/assets/aistudio/mission_134_snd79_3dd42d4b.mp3',
  fastSlash: '/assets/aistudio/mission_211_snd127_4a6c1c30.mp3',
  katanaClang: '/assets/aistudio/mission_211_snd148_8828fb7c.mp3',
  windBladeCut: '/assets/aistudio/mission_212_snd248_8fe69344.mp3',
  fierceMultiSlash: '/assets/aistudio/mission_212_snd260_44dd9bcf.mp3',

  // === MISSION COMBAT: IMPACTS & STRIKES ===
  hollowThud: '/assets/aistudio/mission_134_snd54_5b2eaf2c.mp3',
  woodBonk: '/assets/aistudio/mission_177_snd63_8802f0ab.mp3',
  snappyStrike: '/assets/aistudio/mission_201_snd3_a4ab2904.mp3',
  crispPunch: '/assets/aistudio/mission_212_snd282_fe16961b.mp3',

  // === MISSION COMBAT: BLASTS, CYCLONES, ROCKSLIDES & SURGES ===
  thunderSlam: '/assets/aistudio/mission_134_snd82_770ea306.mp3',
  cycloneBurst: '/assets/aistudio/mission_203_snd3_eedb58ae.mp3',
  heavyBlast: '/assets/aistudio/mission_211_snd128_aa61bae1.mp3',
  powerDrop: '/assets/aistudio/mission_211_snd137_4be8e295.mp3',
  energySurgeBlast: '/assets/aistudio/mission_212_snd204_cf7eb6e6.mp3',
  boulderCrumble: '/assets/aistudio/mission_212_snd205_eca29e5f.mp3',
  rockslideCrash: '/assets/aistudio/mission_212_snd207_2e294b89.mp3',
  earthRumble: '/assets/aistudio/mission_212_snd208_f35d3aa1.mp3',

  // === MISSION COMBAT: ROARS & WAILS ===
  monsterGrowl: '/assets/aistudio/mission_203_snd2_83973f65.mp3',
  demonWail: '/assets/aistudio/mission_212_snd129_db905eef.mp3',
  ferociousRoarCrash: '/assets/aistudio/mission_212_snd262_fe43f632.mp3',
} as const;

export type MissionSfxKey = keyof typeof MISSION_AUDIO_MP3;

export const MISSION_SLASH_POOL: readonly MissionSfxKey[] = [
  'fastSlash',
  'windBladeCut',
  'katanaClang',
  'windSwoop',
  'fierceMultiSlash',
];

export const MISSION_IMPACT_POOL: readonly MissionSfxKey[] = [
  'crispPunch',
  'snappyStrike',
  'hollowThud',
  'woodBonk',
];

export const MISSION_HEAVY_CRIT_POOL: readonly MissionSfxKey[] = [
  'thunderSlam',
  'heavyBlast',
  'fierceMultiSlash',
  'cycloneBurst',
  'boulderCrumble',
];

export const MISSION_DEFEAT_KO_POOL: readonly MissionSfxKey[] = [
  'rockslideCrash',
  'boulderCrumble',
  'heavyBlast',
  'earthRumble',
];

export const MISSION_ROAR_POOL: readonly MissionSfxKey[] = [
  'monsterGrowl',
  'ferociousRoarCrash',
  'demonWail',
];

export const MISSION_ULTIMATE_SURGE_POOL: readonly MissionSfxKey[] = [
  'energySurgeBlast',
  'cycloneBurst',
  'thunderSlam',
  'earthRumble',
];

export const MISSION_REWARD_CHIME_POOL: readonly MissionSfxKey[] = [
  'crystalTwinkle',
  'rewardSparkle',
  'blessingBell',
];
