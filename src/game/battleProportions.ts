/**
 * Canonical Ninja Saga Classic Battle Stage Proportion System.
 *
 * Baseline reference (Near-Matched Classic Ninja Saga Scale):
 *  - Player / NPC Shinobi: 1.00x (210px)
 *  - Companion Pet (all 9): 0.60x (126px)
 *  - Humanoid / Standard Enemy: 0.95x (200px)
 *  - Small Hunting Monster: 0.93x (196px)
 *  - Story / Mission Boss: 1.04x (218px)
 *  - Hunting House Large Boss: 1.10x (230px)
 *
 * All combatants lock their feet flush to the shared grounded shadow baseline.
 */
export const BATTLE_STAGE_PROPORTIONS = {
  /** 1.00x Player Shinobi & NPC Allies */
  SHINOBI_BASE: 210,
  /** 1.02x Humanoid Boss Shinobi (PvP / Arena / Story Shinobi Boss) */
  SHINOBI_BOSS: 214,
  /** 0.60x Pet Companion (uniform across all 9 classic-style Pets) */
  PET_BASE: 126,
  /** 0.95x Standard Mission Enemy (humanoid & classic creature) */
  ENEMY_STANDARD: 200,
  /** 1.04x Mission / Story Boss passed into EnemySheetSprite */
  ENEMY_BOSS: 218,
  /** 0.93x Small Hunting Monster (MonsterVectorRig small) */
  MONSTER_SMALL: 196,
  /** 1.10x Large Hunting House Boss (ClassicBossStageSprite & MonsterVectorRig large) */
  BOSS_LARGE: 230,
  /** 1.07x Legacy HD Portrait Boss fallback */
  BOSS_HD_PORTRAIT: 224,
  /** 0.95x Legacy SVG enemy fallback */
  LEGACY_ENEMY: 200,
  /** 1.05x Legacy SVG boss fallback */
  LEGACY_BOSS: 220,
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
