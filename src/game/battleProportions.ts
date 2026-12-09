/**
 * Canonical 19-Year-Old Anime Shounen (6.5-Head) Battle Stage Proportion System.
 *
 * Baseline reference (Exact 1.00x Humanoid Height Parity):
 *  - Player / Shin / NPC Allies / ALL Humanoid Enemies: 1.00x (216px)
 *  - Companion Pet (all 9 skeletal village-monster rigs): 0.61x (132px)
 *  - Hunting House Large Boss (MonsterVectorRig & ClassicBossStageSprite): 1.09x (236px)
 *
 * All combatants lock their feet flush to the shared grounded shadow baseline.
 */
export const BATTLE_STAGE_PROPORTIONS = {
  /** 1.00x Player Shinobi & NPC Allies (19-year-old 6.5-head build) */
  SHINOBI_BASE: 216,
  /** 1.00x Humanoid Boss Shinobi (exact parity with 19-year-old Player & Shin) */
  SHINOBI_BOSS: 216,
  /** 0.61x Pet Companion (uniform across all 9 skeletal Pet rigs) */
  PET_BASE: 132,
  /** 1.00x Standard Mission Enemy (exact parity with 19-year-old Player & Shin) */
  ENEMY_STANDARD: 216,
  /** 1.00x Humanoid Story / Mission Boss (exact parity with 19-year-old Player & Shin) */
  ENEMY_BOSS: 216,
  /** Legacy compatibility constant (Small Monsters removed) */
  MONSTER_SMALL: 216,
  /** 1.09x Large Hunting House Boss (ClassicBossStageSprite & MonsterVectorRig) */
  BOSS_LARGE: 236,
  /** 1.06x Legacy HD Portrait Boss fallback */
  BOSS_HD_PORTRAIT: 228,
  /** 1.00x Legacy SVG enemy fallback */
  LEGACY_ENEMY: 216,
  /** 1.04x Legacy SVG boss fallback */
  LEGACY_BOSS: 224,
} as const;

/**
 * Computes consistent grounded elliptical shadow dimensions beneath a sprite
 * so Player, Pet, Enemies, and Bosses share the exact same arena floor depth.
 */
export function getGroundedShadowStyle(widthPx: number, heightPx: number) {
  return {
    width: Math.max(44, Math.round(widthPx * 0.76)),
    height: Math.max(10, Math.min(24, Math.round(heightPx * 0.105))),
  };
}
