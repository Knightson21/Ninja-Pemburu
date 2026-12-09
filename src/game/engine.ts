import {
  BLOODLINE_BY_ID,
  ELEMENT_INFO,
  EQUIPMENT_BY_ID,
  getStarterBodyIdForGender,
  IDLE_ZONE_BY_ID,
  isEquipmentAllowedForGender,
  NPC_BY_ID,
  PET_BY_ID,
  RANK_ORDER,
  TALENT_CATALOG,
} from './catalog';
import type {
  AppearanceConfig,
  BattleUnit,
  ComputedStats,
  ElementType,
  EnemyTemplate,
  Gender,
  NinjaProfile,
  NinjaRank,
  OwnedPet,
} from './types';
import { createFreshDailyState, normalizeDailyState } from './dailySystem';
import {
  createFreshReincarnationState,
  getEnhancedEquipmentStats,
  getEquipmentEnhanceVisualTier,
  getEquipmentPlusLevel,
  getPetEffectiveStats,
  getPetOwnerPassiveBonuses,
  getReincarnationBonuses,
  normalizeReincarnationState,
} from './reincarnationSystem';
import {
  createFreshStoryProgress,
  getStoryTitlePassiveBonuses,
  normalizeStoryProgress,
} from './storySystem';
import { createFreshHuntingProgress, normalizeHuntingProgress } from './huntingSystem';
import { getEquippedGearPassiveBonuses, resolveEquipmentById } from './customEquipmentSystem';
import {
  createMonsterBodyParts,
  inferMonsterRigSpeciesFromVisual,
} from './monsterPartSystem';
import {
  buildPlayerGearVisualProfile,
  type GearTierOverrideMap,
} from './gearVisualizer';
import {
  getDefaultNinjaSagaCostume,
  getDefaultNinjaSagaHair,
  getNinjaSagaHairShopMeta,
  isFreeClassicHair,
} from './ninjaSagaAssetCatalog';
import {
  computeAdvancedTrainingBonuses,
  computeHuntingResearchBonuses,
  computeResidenceBonuses,
  computeVillageBonuses,
  createFreshAdvancedTraining,
  createFreshCosmetics,
  createFreshHuntingResearch,
  createFreshResidence,
  createFreshVillageDev,
  getEquipmentQualityTier,
  getEquippedCosmeticTitle,
  getEquippedWeaponAuraSkin,
  normalizeAdvancedTraining,
  normalizeCosmetics,
  normalizeHuntingResearch,
  normalizeResidence,
  normalizeVillageDev,
} from './villageEconomySystem';
import { computeVillageLifeCombatBonuses } from './villageLifeSystem';

const STORAGE_KEY = 'legenda_shinobi_offline_saves_v1';

export function xpForNextLevel(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  return Math.round(240 * Math.pow(lv, 1.52) + (lv - 1) * 55);
}

export function petXpForNextLevel(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  return Math.round(135 * Math.pow(lv, 1.48) + (lv - 1) * 35);
}

export function resolveBestOwnedBodyForGender(
  profile: Pick<NinjaProfile, 'ownedEquipmentIds' | 'customEquipments'>,
  gender: Gender
): string {
  const starterId = getStarterBodyIdForGender(gender);
  let bestId = starterId;
  let bestLevel = -1;
  for (const id of profile.ownedEquipmentIds ?? []) {
    const def = resolveEquipmentById(profile, id);
    if (!def || def.slot !== 'badan') continue;
    if (!isEquipmentAllowedForGender(def, gender)) continue;
    if (def.minLevel > bestLevel) {
      bestLevel = def.minLevel;
      bestId = def.id;
    }
  }
  return bestId;
}

export function applyGenderChangeToProfile(
  profile: NinjaProfile,
  nextGender: Gender
): { nextProfile: NinjaProfile; swappedBodyId: string; didSwapBody: boolean } {
  const starterId = getStarterBodyIdForGender(nextGender);
  const ownedSet = new Set(profile.ownedEquipmentIds);
  ownedSet.add(starterId);

  const currentBody = resolveEquipmentById(profile, profile.equipped.badan);
  const isCurrentValid = Boolean(
    currentBody &&
      currentBody.slot === 'badan' &&
      isEquipmentAllowedForGender(currentBody, nextGender)
  );
  const swappedBodyId = isCurrentValid
    ? profile.equipped.badan
    : resolveBestOwnedBodyForGender(
        { ownedEquipmentIds: Array.from(ownedSet), customEquipments: profile.customEquipments },
        nextGender
      );
  ownedSet.add(swappedBodyId);

  const nextBodyDef = resolveEquipmentById(profile, swappedBodyId);
  const nextCostumeId =
    nextBodyDef?.ninjaSagaCostumeId ?? getDefaultNinjaSagaCostume(nextGender);

  const nextProfile: NinjaProfile = {
    ...profile,
    ownedEquipmentIds: Array.from(ownedSet),
    equipped: {
      ...profile.equipped,
      badan: swappedBodyId,
    },
    appearance: {
      ...profile.appearance,
      gender: nextGender,
      ninjaSagaCostumeId: nextCostumeId,
      ninjaSagaHairId: isFreeClassicHair(profile.appearance.ninjaSagaHairId)
        ? getDefaultNinjaSagaHair(nextGender)
        : profile.appearance.ninjaSagaHairId,
    },
  };

  return {
    nextProfile,
    swappedBodyId,
    didSwapBody: swappedBodyId !== profile.equipped.badan,
  };
}

export function hasRequiredRank(current: NinjaRank, required?: NinjaRank): boolean {
  if (!required) return true;
  return RANK_ORDER[current] >= RANK_ORDER[required];
}

// ============================================================
// CLASSIC NINJA SAGA RANK LEVEL CAPS
// Genin: Lv.30 · Chunin: Lv.60 · Jounin: Lv.100 · Kage: Bebas (∞)
// ============================================================
export const RANK_LEVEL_CAP: Record<NinjaRank, number | null> = {
  Genin: 30,
  Chunin: 60,
  Jounin: 100,
  Kage: null,
};

export function getRankLevelCap(rank: NinjaRank): number | null {
  return RANK_LEVEL_CAP[rank] ?? null;
}

export function isAtRankLevelCap(profile: Pick<NinjaProfile, 'rank' | 'level'>): boolean {
  const cap = getRankLevelCap(profile.rank);
  return cap !== null && profile.level >= cap;
}

export function getNextRankGateInfo(rank: NinjaRank): {
  cap: number;
  nextRank: NinjaRank;
  nextCapLabel: string;
  actionLabel: string;
  targetBuilding: 'ujian' | 'kisah';
} | null {
  if (rank === 'Genin') {
    return {
      cap: 30,
      nextRank: 'Chunin',
      nextCapLabel: 'Lv.60',
      actionLabel: 'Ujian Chunin',
      targetBuilding: 'ujian',
    };
  }
  if (rank === 'Chunin') {
    return {
      cap: 60,
      nextRank: 'Jounin',
      nextCapLabel: 'Lv.100',
      actionLabel: 'Ujian Jounin',
      targetBuilding: 'ujian',
    };
  }
  if (rank === 'Jounin') {
    return {
      cap: 100,
      nextRank: 'Kage',
      nextCapLabel: 'Bebas (∞)',
      actionLabel: 'Raih Gelar Kage',
      targetBuilding: 'kisah',
    };
  }
  return null;
}

export function getElementalMultiplier(attacker: ElementType, defender: ElementType): number {
  if (ELEMENT_INFO[attacker].strongAgainst === defender) return 1.2;
  if (ELEMENT_INFO[defender].strongAgainst === attacker) return 0.9;
  return 1.0;
}

export function createNewNinjaProfile(
  slotId: number,
  name: string,
  primaryElement: ElementType,
  appearance: AppearanceConfig
): NinjaProfile {
  const starterJutsuMap: Record<ElementType, string> = {
    api: 'api_bola_api',
    air: 'air_cambuk_air',
    petir: 'petir_sengatan_kilat',
    angin: 'angin_bilah_topan',
    tanah: 'tanah_pilar_batu',
  };

  const starterElementJutsu = starterJutsuMap[primaryElement];
  const now = Date.now();

  const safeAppearance: AppearanceConfig = {
    ...appearance,
    ninjaSagaCostumeId: getDefaultNinjaSagaCostume(appearance.gender),
    ninjaSagaHairId: isFreeClassicHair(appearance.ninjaSagaHairId)
      ? appearance.ninjaSagaHairId
      : getDefaultNinjaSagaHair(appearance.gender),
  };

  const starterBodyId = getStarterBodyIdForGender(appearance.gender);

  return {
    slotId,
    name: name.trim(),
    createdAt: now,
    updatedAt: now,
    appearance: safeAppearance,
    primaryElement,
    rank: 'Genin',
    level: 1,
    xp: 0,
    gold: 350,
    tp: 20,
    arenaPoints: 0,
    arenaTrophies: 0,
    arenaWins: 0,
    freeAttributePoints: 3,
    attributes: {
      api: primaryElement === 'api' ? 2 : 0,
      air: primaryElement === 'air' ? 2 : 0,
      petir: primaryElement === 'petir' ? 2 : 0,
      angin: primaryElement === 'angin' ? 2 : 0,
      tanah: primaryElement === 'tanah' ? 2 : 0,
    },
    learnedJutsuIds: ['tai_tendangan_daun', starterElementJutsu],
    equippedJutsuIds: ['tai_tendangan_daun', starterElementJutsu],
    ownedEquipmentIds: [
      'h_ikat_pemula',
      starterBodyId,
      'v_balut_pemula',
      'g_sandal_pemula',
      'w_kunai_besi',
    ],
    ownedHairIds: [],
    equipped: {
      kepala: 'h_ikat_pemula',
      badan: starterBodyId,
      vambrace: 'v_balut_pemula',
      greaves: 'g_sandal_pemula',
      senjata: 'w_kunai_besi',
    },
    consumables: {
      pot_hp_kecil: 4,
      pot_cp_kecil: 3,
      pot_penawar: 1,
    },
    materials: {},
    hiredNpcIds: [],
    activeNpcIds: [],
    ownedPets: [],
    activePetSpeciesId: null,
    bloodlineId: null,
    talentLevels: {},
    completedMissionIds: [],
    defeatedBossIds: [],
    examProgress: {
      chuninStage: 0,
      jouninStage: 0,
    },
    idleState: {
      activeZoneId: 'idle_boneka',
      lastClaimAt: now,
      dojoLevel: 1,
      autoBattleEnabled: false,
      battleSpeed: 1,
    },
    secretScrolls: 1,
    dailyState: createFreshDailyState(),
    reincarnation: createFreshReincarnationState(),
    equipmentEnhancements: {},
    towerBestFloor: 0,
    towerCurrentFloor: 1,
    towerHighestMilestoneFloor: 0,
    bossAscensionTiers: {},
    storyProgress: createFreshStoryProgress(),
    huntingProgress: createFreshHuntingProgress(),
    customEquipments: [],
    villageDev: createFreshVillageDev(),
    equipmentQuality: {},
    advancedTraining: createFreshAdvancedTraining(),
    huntingResearch: createFreshHuntingResearch(),
    residence: createFreshResidence(),
    cosmetics: createFreshCosmetics(),
  };
}

export function computeNinjaStats(profile: NinjaProfile): ComputedStats {
  // Classic Ninja Saga 3-slot equipment: Baju (badan), Senjata (senjata), & Aksesori / Back Item (aksesori)
  const body = resolveEquipmentById(profile, profile.equipped.badan);
  const weapon = resolveEquipmentById(profile, profile.equipped.senjata);
  const accessory = resolveEquipmentById(profile, profile.equipped.aksesori);
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;
  const reinc = getReincarnationBonuses(profile);
  const gearPassives = getEquippedGearPassiveBonuses(profile);

  const bodyStats = getEnhancedEquipmentStats(
    body,
    body ? getEquipmentPlusLevel(profile, body.id) : 0,
    body ? getEquipmentQualityTier(profile, body.id) : 0
  );
  const weaponStats = getEnhancedEquipmentStats(
    weapon,
    weapon ? getEquipmentPlusLevel(profile, weapon.id) : 0,
    weapon ? getEquipmentQualityTier(profile, weapon.id) : 0
  );
  const accStats = getEnhancedEquipmentStats(
    accessory,
    accessory ? getEquipmentPlusLevel(profile, accessory.id) : 0,
    accessory ? getEquipmentQualityTier(profile, accessory.id) : 0
  );

  const villageBonuses = computeVillageBonuses(profile);
  const advTraining = computeAdvancedTrainingBonuses(profile, weapon);
  const residenceBonuses = computeResidenceBonuses(profile);
  const villageLifeBonuses = computeVillageLifeCombatBonuses(profile);
  const cosmeticTitle = getEquippedCosmeticTitle(profile);

  const hairShopMeta = getNinjaSagaHairShopMeta(profile.appearance.ninjaSagaHairId);

  const gearDmg =
    bodyStats.bonusDamage +
    weaponStats.bonusDamage +
    accStats.bonusDamage +
    (hairShopMeta?.bonusDamage ?? 0) +
    residenceBonuses.atkFlat;
  const gearHp =
    bodyStats.bonusMaxHp +
    weaponStats.bonusMaxHp +
    accStats.bonusMaxHp +
    (hairShopMeta?.bonusMaxHp ?? 0) +
    residenceBonuses.hpFlat;
  const gearCp =
    bodyStats.bonusMaxCp +
    weaponStats.bonusMaxCp +
    accStats.bonusMaxCp +
    (hairShopMeta?.bonusMaxCp ?? 0) +
    residenceBonuses.cpFlat;
  const gearCrit =
    bodyStats.bonusCrit + weaponStats.bonusCrit + accStats.bonusCrit + (hairShopMeta?.bonusCrit ?? 0);
  const gearDodge =
    bodyStats.bonusDodge + weaponStats.bonusDodge + accStats.bonusDodge + (hairShopMeta?.bonusDodge ?? 0);
  const gearSpeed =
    bodyStats.bonusSpeed + weaponStats.bonusSpeed + accStats.bonusSpeed + (hairShopMeta?.bonusSpeed ?? 0);

  let talentDamagePct = 0;
  let talentHpRegenPct = 0;
  let talentDefensePct = 0;
  let talentCpRegenPct = 0;

  for (const t of TALENT_CATALOG) {
    const lv = profile.talentLevels[t.id] ?? 0;
    if (lv <= 0) continue;
    if (t.statKey === 'damagePct') talentDamagePct += lv * t.perLevelValue;
    if (t.statKey === 'hpRegenPct') talentHpRegenPct += lv * t.perLevelValue;
    if (t.statKey === 'defensePct') talentDefensePct += lv * t.perLevelValue;
    if (t.statKey === 'cpRegenPct') talentCpRegenPct += lv * t.perLevelValue;
  }

  const activeOwnedPet = profile.activePetSpeciesId
    ? profile.ownedPets.find((p) => p.speciesId === profile.activePetSpeciesId) ?? null
    : null;
  const activePetSpecies = activeOwnedPet ? PET_BY_ID[activeOwnedPet.speciesId] ?? null : null;
  const petOwnerBonus = getPetOwnerPassiveBonuses(activePetSpecies, activeOwnedPet);
  const storyTitleBonus = getStoryTitlePassiveBonuses(profile);

  const baseHp = 130 + (profile.level - 1) * 34 + profile.attributes.tanah * 18 + gearHp;
  const maxHp = Math.round(
    baseHp *
      (1 +
        ((bloodline?.bonusHpPercent ?? 0) +
          gearPassives.maxHpPct +
          (petOwnerBonus?.maxHpPct ?? 0) +
          storyTitleBonus.hpPct +
          villageBonuses.hpPct +
          residenceBonuses.hpPct +
          villageLifeBonuses.hpPct +
          (cosmeticTitle?.hpPct ?? 0)) /
          100) *
      (1 + reinc.hpPct / 100)
  );

  const baseCp = 95 + (profile.level - 1) * 20 + profile.attributes.air * 16 + gearCp;
  const maxCp = Math.round(
    baseCp *
      (1 +
        (gearPassives.maxCpPct +
          (petOwnerBonus?.maxCpPct ?? 0) +
          storyTitleBonus.cpPct +
          villageBonuses.cpPct +
          advTraining.cpPct +
          residenceBonuses.cpPct) /
          100) *
      (1 + reinc.cpPct / 100)
  );

  const baseAttack = 18 + (profile.level - 1) * 5.2 + profile.attributes.api * 3.8 + gearDmg;
  const attack = Math.round(
    baseAttack *
      (1 +
        ((bloodline?.bonusDamagePercent ?? 0) +
          talentDamagePct +
          gearPassives.damagePct +
          (petOwnerBonus?.atkPct ?? 0) +
          storyTitleBonus.atkPct +
          villageBonuses.atkPct +
          advTraining.atkPct +
          residenceBonuses.atkPct +
          villageLifeBonuses.atkPct +
          (cosmeticTitle?.atkPct ?? 0)) /
          100) *
      (1 + reinc.atkPct / 100)
  );

  const baseDef = 6 + (profile.level - 1) * 2.1 + profile.attributes.tanah * 1.9;
  const defense = Math.round(
    baseDef *
      (1 +
        (talentDefensePct +
          gearPassives.defensePct +
          (petOwnerBonus?.defPct ?? 0) +
          storyTitleBonus.defPct +
          villageBonuses.defPct +
          advTraining.defPct +
          villageLifeBonuses.defPct) /
          100) *
      (1 + reinc.defPct / 100)
  );

  const speed = Math.round(
    12 +
      (profile.level - 1) * 1.1 +
      profile.attributes.angin * 1.4 +
      gearSpeed +
      (petOwnerBonus?.speedFlat ?? 0) +
      storyTitleBonus.speedFlat +
      advTraining.speedFlat
  );

  const critChance = Math.min(
    85,
    Math.round(
      7 +
        profile.attributes.petir * 1.5 +
        gearCrit +
        gearPassives.critPct +
        (petOwnerBonus?.critPct ?? 0) +
        (bloodline?.bonusCritPercent ?? 0) +
        storyTitleBonus.critPct +
        villageBonuses.critPct +
        advTraining.critPct +
        residenceBonuses.critPct +
        villageLifeBonuses.critPct +
        reinc.critPct
    )
  );

  const dodgeChance = Math.min(
    60,
    Math.round(
      5 +
        profile.attributes.angin * 1.1 +
        gearDodge +
        gearPassives.dodgePct +
        (petOwnerBonus?.dodgePct ?? 0) +
        (bloodline?.bonusDodgePercent ?? 0) +
        storyTitleBonus.dodgePct +
        advTraining.dodgePct
    )
  );

  const hpRegenPerTurn = Math.round(
    (maxHp *
      (talentHpRegenPct +
        gearPassives.hpRegenPerTurnPct +
        advTraining.hpRegenPct +
        villageLifeBonuses.hpRegenPct)) /
      100
  );
  const cpRegenPerTurn = Math.round(
    (maxCp *
      (3 +
        profile.attributes.air * 0.25 +
        talentCpRegenPct +
        gearPassives.cpRegenPerTurnPct +
        villageLifeBonuses.cpRegenPct)) /
      100
  );

  return {
    maxHp,
    maxCp,
    attack,
    defense,
    speed,
    critChance,
    dodgeChance,
    hpRegenPerTurn,
    cpRegenPerTurn,
    burnChancePct: gearPassives.burnChancePct,
    poisonChancePct: gearPassives.poisonChancePct,
    stunChancePct: gearPassives.stunChancePct,
    lifestealPct: gearPassives.lifestealPct,
    cpCostDiscountPct: Math.min(45, gearPassives.cpCostDiscountPct + advTraining.cpCostDiscountPct),
  };
}

export function resolvePlayerOutfitColors(profile: NinjaProfile): {
  primary: string;
  accent: string;
  auraColor?: string;
  armorStyleOverride?: AppearanceConfig['armorStyle'];
} {
  const rawBody = resolveEquipmentById(profile, profile.equipped.badan);
  const body =
    rawBody && isEquipmentAllowedForGender(rawBody, profile.appearance.gender)
      ? rawBody
      : EQUIPMENT_BY_ID[getStarterBodyIdForGender(profile.appearance.gender)];
  // Strict 4-Slot Rule: Body (Pakaian Full) uses its own fixed cohesive palette & cut (no customizer sliders).
  const primary = body?.visualPrimaryColor ?? '#28364A';
  const accent = body?.visualAccentColor ?? '#C82318';
  return {
    primary,
    accent,
    auraColor: body?.customAuraColor,
    armorStyleOverride: body?.customArmorStyle ?? 'standar',
  };
}

export function resolvePlayerEquipmentVisuals(
  profile: NinjaProfile,
  tierOverrides?: GearTierOverrideMap
) {
  // Strict 4-Slot Visuals: Kepala (customized), Body Full (equip-only), Senjata (equip-only), & Back Item (buy-only).
  const rawBody = resolveEquipmentById(profile, profile.equipped.badan);
  const body =
    rawBody && isEquipmentAllowedForGender(rawBody, profile.appearance.gender)
      ? rawBody
      : EQUIPMENT_BY_ID[getStarterBodyIdForGender(profile.appearance.gender)];
  const weapon = resolveEquipmentById(profile, profile.equipped.senjata);
  const accessory = resolveEquipmentById(profile, profile.equipped.aksesori);
  const outfit = resolvePlayerOutfitColors(profile);
  const gearProfile = buildPlayerGearVisualProfile(profile, tierOverrides);

  const resolvedArmorStyle = outfit.armorStyleOverride ?? 'standar';
  const resolvedOutfitPrimary = outfit.primary;
  const resolvedOutfitAccent = outfit.accent;

  const resolvedCostumeId =
    body &&
    body.id !== 'b_tunik_pemula' &&
    body.id !== 'b_ns_set_01_1' &&
    body.ninjaSagaCostumeId
      ? body.ninjaSagaCostumeId
      : getDefaultNinjaSagaCostume(profile.appearance.gender);

  const resolvedHeadgear = profile.appearance.headgear ?? 'tidak_ada';

  const appearance: AppearanceConfig = {
    ...profile.appearance,
    headgear: resolvedHeadgear,
    armorStyle: resolvedArmorStyle,
    ninjaSagaCostumeId: resolvedCostumeId,
  };

  const bodyTierAura = body
    ? getEquipmentEnhanceVisualTier(getEquipmentPlusLevel(profile, body.id)).auraColor
    : undefined;
  const weaponTierAura = weapon
    ? getEquipmentEnhanceVisualTier(getEquipmentPlusLevel(profile, weapon.id)).auraColor
    : undefined;
  const accTierAura = accessory
    ? getEquipmentEnhanceVisualTier(getEquipmentPlusLevel(profile, accessory.id)).auraColor
    : undefined;

  const equippedAuraSkin = getEquippedWeaponAuraSkin(profile);
  const resolvedBodyAura = outfit.auraColor ?? bodyTierAura;
  const resolvedWeaponPrimary = weapon?.visualPrimaryColor;
  const resolvedWeaponAccent = weapon?.visualAccentColor;
  const resolvedWeaponAura = equippedAuraSkin?.color ?? weapon?.customAuraColor ?? weaponTierAura;
  const resolvedBackStyle = accessory?.visualBack ?? 'tidak_ada';
  const resolvedBackPrimary = accessory?.visualPrimaryColor;
  const resolvedBackAccent = accessory?.visualAccentColor;
  const resolvedBackAura = accessory?.customAuraColor ?? accTierAura;

  return {
    appearance,
    headgearStyleOverride: resolvedHeadgear,
    headgearPrimaryColor: undefined,
    headgearAccentColor: undefined,
    headgearAuraColor: undefined,
    headgearTier: undefined,
    bodyEquipmentId: body?.id,
    outfitPrimary: resolvedOutfitPrimary,
    outfitAccent: resolvedOutfitAccent,
    outfitAuraColor: resolvedBodyAura,
    bodyTier: tierOverrides?.badan ?? gearProfile.bodyTier,
    armorStyleOverride: resolvedArmorStyle,
    vambraceStyle: 'balut_kain' as const,
    vambracePrimaryColor: undefined,
    vambraceAccentColor: undefined,
    vambraceAuraColor: undefined,
    vambraceTier: undefined,
    greavesStyle: 'sandal_shinobi' as const,
    greavesPrimaryColor: undefined,
    greavesAccentColor: undefined,
    greavesAuraColor: undefined,
    greavesTier: undefined,
    weaponId: weapon?.id,
    weaponStyle: weapon?.visualWeapon ?? 'kunai',
    weaponPrimaryColor: resolvedWeaponPrimary,
    weaponAccentColor: resolvedWeaponAccent,
    weaponAuraColor: resolvedWeaponAura,
    weaponTier: tierOverrides?.senjata ?? gearProfile.weaponTier,
    backStyle: resolvedBackStyle,
    backPrimaryColor: resolvedBackPrimary,
    backAccentColor: resolvedBackAccent,
    backAuraColor: resolvedBackAura,
    modularVisuals: undefined,
    gearProfile,
    head: undefined,
    body,
    vambrace: undefined,
    greaves: undefined,
    weapon,
    accessory,
  };
}

export function buildPlayerBattleUnit(profile: NinjaProfile): BattleUnit {
  const stats = computeNinjaStats(profile);
  const vis = resolvePlayerEquipmentVisuals(profile);
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;
  const gearPassives = getEquippedGearPassiveBonuses(profile);
  const advTraining = computeAdvancedTrainingBonuses(profile, vis.weapon);
  const huntResearch = computeHuntingResearchBonuses(profile);

  return {
    uid: 'player',
    name: profile.name,
    side: 'pemain',
    kind: 'player',
    level: profile.level,
    element: profile.primaryElement,
    maxHp: stats.maxHp,
    hp: stats.maxHp,
    maxCp: stats.maxCp,
    cp: stats.maxCp,
    attack: stats.attack,
    defense: stats.defense,
    speed: stats.speed,
    critChance: stats.critChance,
    dodgeChance: stats.dodgeChance,
    hpRegenPerTurn: stats.hpRegenPerTurn,
    cpRegenPerTurn: stats.cpRegenPerTurn,
    jutsuIds: [...profile.equippedJutsuIds],
    cooldowns: {},
    statuses: [],
    animState: 'idle',
    appearance: vis.appearance,
    headgearStyleOverride: vis.headgearStyleOverride,
    headgearPrimaryColor: vis.headgearPrimaryColor,
    headgearAccentColor: vis.headgearAccentColor,
    headgearAuraColor: vis.headgearAuraColor,
    headgearTier: vis.headgearTier,
    outfitPrimary: vis.outfitPrimary,
    outfitAccent: vis.outfitAccent,
    outfitAuraColor: vis.outfitAuraColor,
    bodyTier: vis.bodyTier,
    armorStyleOverride: vis.armorStyleOverride,
    vambraceStyle: vis.vambraceStyle,
    vambracePrimaryColor: vis.vambracePrimaryColor,
    vambraceAccentColor: vis.vambraceAccentColor,
    vambraceAuraColor: vis.vambraceAuraColor,
    vambraceTier: vis.vambraceTier,
    greavesStyle: vis.greavesStyle,
    greavesPrimaryColor: vis.greavesPrimaryColor,
    greavesAccentColor: vis.greavesAccentColor,
    greavesAuraColor: vis.greavesAuraColor,
    greavesTier: vis.greavesTier,
    weaponId: vis.weaponId,
    weaponStyle: vis.weaponStyle,
    weaponPrimaryColor: vis.weaponPrimaryColor,
    weaponAccentColor: vis.weaponAccentColor,
    weaponAuraColor: vis.weaponAuraColor,
    weaponTier: vis.weaponTier,
    backStyle: vis.backStyle,
    backPrimaryColor: vis.backPrimaryColor,
    backAccentColor: vis.backAccentColor,
    backAuraColor: vis.backAuraColor,
    modularVisuals: vis.modularVisuals,
    bloodlineColor: bloodline?.color,
    reincarnationCount: profile.reincarnation?.count ?? 0,
    bonusMonsterDamagePct:
      gearPassives.monsterDamagePct +
      advTraining.bossDamagePct +
      huntResearch.allBossAtkPct +
      computeVillageLifeCombatBonuses(profile).monsterDmgPct,
    burnChancePct: stats.burnChancePct,
    poisonChancePct: stats.poisonChancePct,
    stunChancePct: stats.stunChancePct,
    lifestealPct: stats.lifestealPct,
    cpCostDiscountPct: stats.cpCostDiscountPct,
  };
}

export function buildNpcBattleUnit(npcId: string, playerLevel: number): BattleUnit | null {
  const npc = NPC_BY_ID[npcId];
  if (!npc) return null;
  const lv = Math.max(npc.minLevel, playerLevel);
  const maxHp = Math.round(115 + (lv - 1) * 32 + (npc.role === 'Pelindung' ? lv * 10 : 0));
  const maxCp = Math.round(100 + (lv - 1) * 20);
  const attack = Math.round(20 + (lv - 1) * 5.8 + (npc.role === 'Penyerang' ? lv * 1.4 : 0));
  const defense = Math.round(8 + (lv - 1) * 2.2 + (npc.role === 'Pelindung' ? lv * 1.2 : 0));
  const speed = Math.round(13 + (lv - 1) * 1.2 + (npc.role === 'Cepat' ? 7 : 0));

  return {
    uid: `npc_${npc.id}`,
    name: npc.name,
    side: 'pemain',
    kind: 'npc',
    level: lv,
    element: npc.element,
    maxHp,
    hp: maxHp,
    maxCp,
    cp: maxCp,
    attack,
    defense,
    speed,
    critChance: npc.role === 'Pelumpuh' ? 16 : 10,
    dodgeChance: npc.role === 'Cepat' ? 14 : 8,
    hpRegenPerTurn: 0,
    cpRegenPerTurn: Math.round(maxCp * 0.06),
    jutsuIds: [...npc.jutsuIds],
    cooldowns: {},
    statuses: [],
    animState: 'idle',
    appearance: npc.appearance,
    weaponStyle: npc.weaponStyle,
    outfitPrimary: npc.outfitPrimary,
    outfitAccent: npc.outfitAccent,
    backStyle: npc.backStyle,
  };
}

export function buildPetBattleUnit(ownedPet: OwnedPet): BattleUnit | null {
  const species = PET_BY_ID[ownedPet.speciesId];
  if (!species) return null;
  const eff = getPetEffectiveStats(species, ownedPet);
  const baseName = ownedPet.nickname || (ownedPet.evolved ? species.evolvedName : species.name);
  const displayName = eff.enhanceLevel > 0 ? `${baseName} +${eff.enhanceLevel}` : baseName;

  return {
    uid: `pet_${ownedPet.speciesId}`,
    name: displayName,
    side: 'pemain',
    kind: 'pet',
    level: ownedPet.level,
    element: species.element,
    maxHp: eff.maxHp,
    hp: eff.maxHp,
    maxCp: 100,
    cp: 100,
    attack: eff.attack,
    defense: eff.defense,
    speed: eff.speed,
    critChance: eff.critChance,
    dodgeChance: eff.dodgeChance,
    hpRegenPerTurn: 0,
    cpRegenPerTurn: 10,
    jutsuIds: [],
    petSpeciesId: ownedPet.speciesId,
    petEvolved: ownedPet.evolved,
    petLevel: ownedPet.level,
    petEnhanceLevel: eff.enhanceLevel,
    cooldowns: {},
    statuses: [],
    animState: 'idle',
  };
}

export function buildEnemyBattleUnit(template: EnemyTemplate, index: number): BattleUnit {
  const rigSpecies = template.classicSpriteUrl
    ? undefined
    : template.monsterRigSpecies ??
      inferMonsterRigSpeciesFromVisual(template.visualType, template.isBoss);
  const bodyParts = rigSpecies
    ? createMonsterBodyParts(rigSpecies, template.maxHp)
    : template.classicSpriteUrl && template.isBoss
    ? [
        {
          slot: 'head' as const,
          name: template.breakablePartLabel ?? 'Kepala / Tanduk',
          hp: Math.max(45, Math.round(template.maxHp * 0.28)),
          maxHp: Math.max(45, Math.round(template.maxHp * 0.28)),
          broken: false,
          anchorX: 0.44,
          anchorY: 0.22,
          breakDebuff: 'pingsan' as const,
          breakNote: 'Pingsan 1 giliran & +Drop Langka',
        },
        {
          slot: 'body' as const,
          name: 'Zirah / Inti Tubuh',
          hp: Math.max(55, Math.round(template.maxHp * 0.36)),
          maxHp: Math.max(55, Math.round(template.maxHp * 0.36)),
          broken: false,
          anchorX: 0.48,
          anchorY: 0.5,
          breakDebuff: 'lemah_tahan' as const,
          breakNote: 'Pertahanan -25% (3 giliran)',
        },
        {
          slot: 'tail' as const,
          name: 'Senjata / Ekor',
          hp: Math.max(45, Math.round(template.maxHp * 0.26)),
          maxHp: Math.max(45, Math.round(template.maxHp * 0.26)),
          broken: false,
          anchorX: 0.72,
          anchorY: 0.72,
          breakDebuff: 'lemah_serang' as const,
          breakNote: 'Serangan -22% (3 giliran)',
        },
      ]
    : undefined;

  return {
    uid: `enemy_${template.id}_${index}`,
    name: template.name,
    side: 'musuh',
    kind: template.isBoss ? 'boss' : 'enemy',
    level: template.level,
    element: template.element,
    maxHp: template.maxHp,
    hp: template.maxHp,
    maxCp: template.maxCp,
    cp: template.maxCp,
    attack: template.attack,
    defense: template.defense,
    speed: template.speed,
    critChance: template.critChance,
    dodgeChance: template.dodgeChance,
    hpRegenPerTurn: 0,
    cpRegenPerTurn: Math.round(template.maxCp * 0.06),
    jutsuIds: [...template.jutsuIds],
    cooldowns: {},
    statuses: [],
    animState: 'idle',
    enemyVisualType: template.visualType,
    spriteId: template.spriteId,
    spriteScale: template.spriteScale,
    cannotAttack: template.cannotAttack ?? template.spriteId === 'ene_01',
    hdPortraitUrl: template.hdPortraitUrl,
    classicSpriteUrl: template.classicSpriteUrl,
    mythicBossVisualId: template.mythicBossVisualId,
    monsterRigSpecies: rigSpecies,
    monsterSize: template.monsterSize ?? (template.isBoss ? 'large' : rigSpecies ? 'small' : undefined),
    breakablePartLabel: template.breakablePartLabel ?? bodyParts?.[0]?.name,
    bodyParts,
    focusedPartSlot: bodyParts?.[0]?.slot,
    monsterPhase: 'normal',
    recentBreakSlot: null,
    starRank: template.starRank ?? 1,
    variantTier: template.variantTier ?? 'standar',
    activeTelegraph: null,
    appearance: template.appearance ?? {
      gender: 'pria',
      hairStyle: (index * 3 + 2) % 10,
      hairColor: index % 2 === 0 ? '#1F2937' : '#3B1D2A',
      skinColor: '#EBC2A1',
      headbandColor: '#991B1B',
      faceStyle: (index * 2 + 3) % 8,
      faceAccessory: index % 2 === 0 ? 'masker' : 'luka_pipi',
      headbandStyle: index % 3 === 0 ? 'miring' : 'dahi',
    },
    weaponStyle: template.weaponStyle ?? 'katana',
    outfitPrimary: template.outfitPrimary ?? '#252329',
    outfitAccent: template.outfitAccent ?? '#B81D24',
    backStyle: 'tidak_ada',
  };
}

export function applyXpAndRewards(
  profile: NinjaProfile,
  gains: {
    xp: number;
    petXp?: number;
    gold: number;
    tp: number;
    trophies?: number;
    arenaPoints?: number;
    jiwaChakra?: number;
    scrolls?: number;
    skipReincarnationBonus?: boolean;
    materials?: { materialId: string; count: number }[];
    consumables?: { consumableId: string; count: number }[];
  }
): {
  updated: NinjaProfile;
  levelsGained: number;
  petLevelsGained: number;
  petEvolvedNow: boolean;
  effectiveXp: number;
  effectivePetXp: number;
  effectiveGold: number;
  hitRankLevelCap: boolean;
  rankLevelCap: number | null;
} {
  const reinc = getReincarnationBonuses(profile);
  const villageBonuses = computeVillageBonuses(profile);
  const villageLifeBonuses = computeVillageLifeCombatBonuses(profile);
  const cosmeticTitle = getEquippedCosmeticTitle(profile);
  const xpMult = gains.skipReincarnationBonus
    ? 1
    : 1 + (reinc.xpGoldPct + villageBonuses.missionXpTpPct + villageLifeBonuses.xpPct) / 100;
  const goldMult = gains.skipReincarnationBonus
    ? 1
    : 1 + (reinc.xpGoldPct + villageBonuses.missionGoldPct + (cosmeticTitle?.goldBonusPct ?? 0)) / 100;
  const tpMult = gains.skipReincarnationBonus
    ? 1
    : 1 + villageBonuses.missionXpTpPct / 100;
  const rawEffectiveXp = Math.round(gains.xp * xpMult);
  const effectivePetXp = gains.petXp ? Math.round(gains.petXp * xpMult) : 0;
  const effectiveGold = Math.round(gains.gold * goldMult);
  const effectiveTp = Math.round(gains.tp * tpMult);

  const rankLevelCap = getRankLevelCap(profile.rank);
  const wasAlreadyCapped = rankLevelCap !== null && profile.level >= rankLevelCap;

  let level = profile.level;
  let xp = wasAlreadyCapped ? 0 : profile.xp + rawEffectiveXp;
  let freeAttr = profile.freeAttributePoints;
  let levelsGained = 0;

  // Classic Ninja Saga Rank Level Cap: Genin 30, Chunin 60, Jounin 100, Kage unlimited
  while (
    xp >= xpForNextLevel(level) &&
    levelsGained < 500 &&
    (rankLevelCap === null || level < rankLevelCap)
  ) {
    xp -= xpForNextLevel(level);
    level += 1;
    freeAttr += 3;
    levelsGained += 1;
  }

  let hitRankLevelCap = false;
  if (rankLevelCap !== null && level >= rankLevelCap) {
    if (xp > 0 || (wasAlreadyCapped && rawEffectiveXp > 0)) {
      hitRankLevelCap = true;
    }
    xp = 0;
  }

  const effectiveXp = wasAlreadyCapped ? 0 : rawEffectiveXp;

  let petLevelsGained = 0;
  let petEvolvedNow = false;
  const ownedPets = profile.ownedPets.map((pet) => {
    if (pet.speciesId !== profile.activePetSpeciesId || !effectivePetXp) return pet;
    let pLevel = pet.level;
    let pXp = pet.xp + effectivePetXp;
    let evolved = pet.evolved;
    let pGained = 0;
    // Unlimited Pet level progression
    while (pXp >= petXpForNextLevel(pLevel) && pGained < 500) {
      pXp -= petXpForNextLevel(pLevel);
      pLevel += 1;
      petLevelsGained += 1;
      pGained += 1;
      if (pLevel >= 10 && !evolved) {
        evolved = true;
        petEvolvedNow = true;
      }
    }
    return { ...pet, level: pLevel, xp: pXp, evolved };
  });

  const materials = { ...profile.materials };
  for (const drop of gains.materials ?? []) {
    materials[drop.materialId] = (materials[drop.materialId] ?? 0) + drop.count;
  }

  const consumables = { ...profile.consumables };
  for (const drop of gains.consumables ?? []) {
    consumables[drop.consumableId] = (consumables[drop.consumableId] ?? 0) + drop.count;
  }

  const arenaPoints = profile.arenaPoints + (gains.arenaPoints ?? 0);
  let rank: NinjaRank = profile.rank;
  if (rank === 'Jounin' && arenaPoints >= 500) {
    rank = 'Kage';
  }

  const currentReinc = normalizeReincarnationState(profile.reincarnation);
  const jiwaGain = Math.max(0, Math.floor(gains.jiwaChakra ?? 0));
  const nextReinc =
    jiwaGain > 0
      ? {
          ...currentReinc,
          jiwaChakra: currentReinc.jiwaChakra + jiwaGain,
          totalJiwaChakraEarned: currentReinc.totalJiwaChakraEarned + jiwaGain,
        }
      : currentReinc;

  const updated: NinjaProfile = {
    ...profile,
    updatedAt: Date.now(),
    level,
    xp,
    rank,
    freeAttributePoints: freeAttr,
    gold: profile.gold + effectiveGold,
    tp: profile.tp + effectiveTp,
    secretScrolls: (profile.secretScrolls ?? 0) + Math.max(0, Math.floor(gains.scrolls ?? 0)),
    arenaTrophies: profile.arenaTrophies + (gains.trophies ?? 0),
    arenaPoints,
    ownedPets,
    consumables,
    materials,
    reincarnation: nextReinc,
  };

  return {
    updated,
    levelsGained,
    petLevelsGained,
    petEvolvedNow,
    effectiveXp,
    effectivePetXp,
    effectiveGold,
    hitRankLevelCap,
    rankLevelCap,
  };
}

// ==========================================
// MESIN IDLE OFFLINE & REAL-TIME (UNLIMITED DOJO)
// ==========================================
export interface IdlePreviewResult {
  elapsedSeconds: number;
  cappedSeconds: number;
  maxCapHours: number;
  houseTierName: string;
  houseOfflineCapHours: number;
  speedMultiplier: number;
  petBonusPct: number;
  npcBonusPct: number;
  dojoBonusPct: number;
  reincarnationBonusPct: number;
  xpPerMin: number;
  goldPerMin: number;
  tpPerMin: number;
  petXpPerMin: number;
  pendingXp: number;
  pendingGold: number;
  pendingTp: number;
  pendingPetXp: number;
  pendingMaterial: { materialId: string; count: number } | null;
}

export function getDojoUpgradeCost(currentLevel: number): number {
  const lv = Math.max(1, Math.floor(currentLevel));
  if (lv <= 10) {
    return Math.round(350 * Math.pow(1.65, lv - 1));
  }
  const lv10Base = Math.round(350 * Math.pow(1.65, 9));
  return Math.round(lv10Base * Math.pow(1.36, Math.min(lv - 10, 40)) * (1 + Math.max(0, lv - 50) * 0.35));
}

/** Pemangkasan hadiah Idle -70% agar resource tidak cepat menumpuk & progres aktif tetap utama */
const IDLE_REBALANCE_MULT = 0.3;

export function calculateIdlePreview(profile: NinjaProfile, nowMs: number = Date.now()): IdlePreviewResult {
  const zone = IDLE_ZONE_BY_ID[profile.idleState.activeZoneId] ?? IDLE_ZONE_BY_ID.idle_boneka;
  const dojoLv = Math.max(1, Math.floor(profile.idleState.dojoLevel));
  const reinc = getReincarnationBonuses(profile);
  const villageBonuses = computeVillageBonuses(profile);
  const residenceBonuses = computeResidenceBonuses(profile);

  // Batas jam offline terikat pada Upgrade Rumah Pribadi (2j -> 3j -> 4j -> 6j -> 8j) + bonus prestige maks +2j
  const houseOfflineCapHours = residenceBonuses.houseTierMeta.offlineCapHours;
  const maxCapHours = houseOfflineCapHours + Math.min(2, Math.floor(reinc.idleExtraHours * 0.5));
  const maxCapSeconds = maxCapHours * 3600;

  const elapsedSeconds = Math.max(0, Math.floor((nowMs - profile.idleState.lastClaimAt) / 1000));
  const cappedSeconds = Math.min(elapsedSeconds, maxCapSeconds);

  const dojoBonusPct = Math.min(120, (dojoLv - 1) * 8);
  const activePetSpecies = profile.activePetSpeciesId ? PET_BY_ID[profile.activePetSpeciesId] : null;
  const activeOwnedPet = profile.activePetSpeciesId
    ? profile.ownedPets.find((p) => p.speciesId === profile.activePetSpeciesId) ?? null
    : null;
  const petBonusPct = activePetSpecies
    ? Math.round(getPetEffectiveStats(activePetSpecies, activeOwnedPet).idleBonusPercent * 0.65)
    : 0;

  let npcBonusPct = 0;
  for (const npcId of profile.hiredNpcIds) {
    const npc = NPC_BY_ID[npcId];
    if (npc) npcBonusPct += Math.round(npc.idleBonusPercent * 0.3);
  }
  npcBonusPct = Math.min(40, npcBonusPct);

  const reincarnationBonusPct = Math.round(reinc.idleSpeedPct * 0.5);
  const speedMultiplier =
    1 +
    (dojoBonusPct +
      petBonusPct +
      npcBonusPct +
      reincarnationBonusPct +
      Math.round(villageBonuses.idleSpeedPct * 0.5) +
      residenceBonuses.idleBonusPct) /
      100;
  const xpGoldMult = 1 + (reinc.xpGoldPct * 0.4) / 100;

  const xpPerMin = Math.max(1, Math.round(zone.xpPerMin * IDLE_REBALANCE_MULT * speedMultiplier * xpGoldMult));
  const goldPerMin = Math.max(1, Math.round(zone.goldPerMin * IDLE_REBALANCE_MULT * speedMultiplier * xpGoldMult));
  const tpPerMin = Math.max(0.5, Math.round(zone.tpPerMin * IDLE_REBALANCE_MULT * speedMultiplier * 10) / 10);
  const petXpPerMin = Math.max(1, Math.round(zone.petXpPerMin * IDLE_REBALANCE_MULT * speedMultiplier * xpGoldMult));

  const minutes = cappedSeconds / 60;
  const pendingXp = Math.floor(minutes * xpPerMin);
  const pendingGold = Math.floor(minutes * goldPerMin);
  const pendingTp = Math.floor(minutes * tpPerMin);
  const pendingPetXp = profile.activePetSpeciesId ? Math.floor(minutes * petXpPerMin) : 0;

  let pendingMaterial: { materialId: string; count: number } | null = null;
  const scaledMatMinutes = zone.materialDropMinutes ? Math.round(zone.materialDropMinutes * 1.8) : 0;
  if (zone.bonusMaterialId && scaledMatMinutes > 0 && minutes >= scaledMatMinutes) {
    const count = Math.floor(minutes / scaledMatMinutes);
    if (count > 0) {
      pendingMaterial = { materialId: zone.bonusMaterialId, count };
    }
  }

  return {
    elapsedSeconds,
    cappedSeconds,
    maxCapHours,
    houseTierName: residenceBonuses.houseTierMeta.name,
    houseOfflineCapHours,
    speedMultiplier,
    petBonusPct,
    npcBonusPct,
    dojoBonusPct,
    reincarnationBonusPct,
    xpPerMin,
    goldPerMin,
    tpPerMin: Math.round(tpPerMin * 10) / 10,
    petXpPerMin,
    pendingXp,
    pendingGold,
    pendingTp,
    pendingPetXp,
    pendingMaterial,
  };
}

export function formatDurationId(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) return `${hrs}j ${mins}m ${secs}d`;
  if (mins > 0) return `${mins}m ${secs}d`;
  return `${secs}d`;
}

// ==========================================
// PENYIMPANAN LOCALSTORAGE (3 SLOT OFFLINE)
// ==========================================
export type SaveSlotsRecord = Record<number, NinjaProfile | null>;

const LEGACY_HENGE_TO_GENJUTSU: Record<string, string> = {
  tai_penyamaran_rubah: 'gen_tatapan_pusing',
  tai_transformasi_sumo: 'gen_kawanan_gagak',
  tai_ilusi_pesona: 'gen_belenggu_cermin',
};

function migrateJutsuIdList(ids: string[] | undefined): string[] {
  if (!Array.isArray(ids)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const rawId of ids) {
    const mapped = LEGACY_HENGE_TO_GENJUTSU[rawId] ?? rawId;
    if (!seen.has(mapped)) {
      seen.add(mapped);
      out.push(mapped);
    }
  }
  return out;
}

const LEGACY_BODY_ID_MAP: Record<string, string> = {
  c_seragam_genin: 'b_tunik_pemula',
  c_rompi_chunin: 'b_ns_set_04_0',
  b_rompi_chunin: 'b_ns_set_04_0',
  c_jubah_anbu: 'b_ns_set_1180_0',
  b_jubah_anbu: 'b_ns_set_1180_0',
  c_jubah_kage: 'b_ns_set_1190_0',
  b_jubah_kage: 'b_ns_set_1190_0',
  c_small_zirah_sisik: 'b_set_sisik',
  c_boss_zirah_kitsune: 'b_set_tamamitsune',
  c_boss_zirah_shogun: 'b_set_naga',
};

function hydrateProfile(p: NinjaProfile | null | undefined): NinjaProfile | null {
  if (!p || !p.name) return null;

  const customEquipments = Array.isArray(p.customEquipments)
    ? p.customEquipments.map((ceq) => {
        const legacySlot = ceq.slot as string;
        if (legacySlot === 'kostum') return { ...ceq, slot: 'badan' as const };
        if (legacySlot === 'punggung') return { ...ceq, slot: 'greaves' as const, visualGreaves: 'sepatu_kage' as const };
        if (legacySlot === 'cincin') return { ...ceq, slot: 'vambrace' as const, visualVambrace: 'bracer_kage' as const };
        return ceq;
      })
    : [];
  const customIdSet = new Set(customEquipments.map((c) => c.id));

  const playerGender: Gender = p.appearance?.gender === 'wanita' ? 'wanita' : 'pria';
  const starterBodyId = getStarterBodyIdForGender(playerGender);

  const starterIds = [
    'h_ikat_pemula',
    starterBodyId,
    'v_balut_pemula',
    'g_sandal_pemula',
    'w_kunai_besi',
  ];
  const rawOwned = Array.isArray(p.ownedEquipmentIds) ? p.ownedEquipmentIds : [];
  const migratedOwned = new Set<string>(starterIds);
  for (const id of rawOwned) {
    const mapped = LEGACY_BODY_ID_MAP[id] ?? id;
    if (EQUIPMENT_BY_ID[mapped] || customIdSet.has(mapped)) {
      migratedOwned.add(mapped);
    }
  }

  const rawEq = (p.equipped ?? {}) as Record<string, string | undefined>;
  const validOrDefault = (
    candidate: string | undefined,
    slot: 'kepala' | 'badan' | 'vambrace' | 'greaves' | 'senjata',
    fallback: string
  ) => {
    if (!candidate) return fallback;
    const mapped = LEGACY_BODY_ID_MAP[candidate] ?? candidate;
    const def = EQUIPMENT_BY_ID[mapped] ?? customEquipments.find((c) => c.id === mapped);
    if (def && def.slot === slot && isEquipmentAllowedForGender(def, playerGender)) {
      migratedOwned.add(mapped);
      return mapped;
    }
    return fallback;
  };

  const bestGenderBodyFallback = resolveBestOwnedBodyForGender(
    { ownedEquipmentIds: Array.from(migratedOwned), customEquipments },
    playerGender
  );
  const equippedBodyId = validOrDefault(
    rawEq.badan ?? rawEq.kostum,
    'badan',
    bestGenderBodyFallback
  );
  const equippedBodyDef =
    EQUIPMENT_BY_ID[equippedBodyId] ?? customEquipments.find((c) => c.id === equippedBodyId);

  const ownedHairSet = new Set<string>(Array.isArray(p.ownedHairIds) ? p.ownedHairIds : []);
  if (p.appearance?.ninjaSagaHairId && !isFreeClassicHair(p.appearance.ninjaSagaHairId)) {
    ownedHairSet.add(p.appearance.ninjaSagaHairId);
  }

  const syncedAppearance: AppearanceConfig = {
    ...p.appearance,
    gender: playerGender,
    ninjaSagaCostumeId:
      equippedBodyId !== starterBodyId && equippedBodyDef?.ninjaSagaCostumeId
        ? equippedBodyDef.ninjaSagaCostumeId
        : getDefaultNinjaSagaCostume(playerGender),
  };

  const equippedAccessoryId = (() => {
    const cand = rawEq.aksesori;
    if (!cand) return undefined;
    const def = EQUIPMENT_BY_ID[cand] ?? customEquipments.find((c) => c.id === cand);
    if (def && def.slot === 'aksesori') {
      migratedOwned.add(cand);
      return cand;
    }
    return undefined;
  })();

  return {
    ...p,
    appearance: syncedAppearance,
    learnedJutsuIds: migrateJutsuIdList(p.learnedJutsuIds),
    equippedJutsuIds: migrateJutsuIdList(p.equippedJutsuIds),
    ownedEquipmentIds: Array.from(migratedOwned),
    ownedHairIds: Array.from(ownedHairSet),
    equipped: {
      kepala: validOrDefault(rawEq.kepala, 'kepala', 'h_ikat_pemula'),
      badan: equippedBodyId,
      vambrace: validOrDefault(rawEq.vambrace, 'vambrace', 'v_balut_pemula'),
      greaves: validOrDefault(rawEq.greaves, 'greaves', 'g_sandal_pemula'),
      senjata: validOrDefault(rawEq.senjata, 'senjata', 'w_kunai_besi'),
      aksesori: equippedAccessoryId,
    },
    ownedPets: Array.isArray(p.ownedPets)
      ? p.ownedPets.map((pet) => ({
          ...pet,
          enhanceLevel: Math.max(0, Math.floor(pet.enhanceLevel ?? 0)),
        }))
      : [],
    secretScrolls: p.secretScrolls ?? 1,
    dailyState: normalizeDailyState(p.dailyState),
    reincarnation: normalizeReincarnationState(p.reincarnation),
    equipmentEnhancements: p.equipmentEnhancements ?? {},
    towerBestFloor: Math.max(0, Math.floor(p.towerBestFloor ?? 0)),
    towerCurrentFloor: Math.max(1, Math.floor(p.towerCurrentFloor ?? 1)),
    towerHighestMilestoneFloor: Math.max(0, Math.floor(p.towerHighestMilestoneFloor ?? 0)),
    bossAscensionTiers: p.bossAscensionTiers ?? {},
    storyProgress: normalizeStoryProgress(p.storyProgress),
    huntingProgress: normalizeHuntingProgress(p),
    customEquipments,
    villageDev: normalizeVillageDev(p.villageDev),
    equipmentQuality: p.equipmentQuality ?? {},
    advancedTraining: normalizeAdvancedTraining(p.advancedTraining),
    huntingResearch: normalizeHuntingResearch(p.huntingResearch),
    residence: normalizeResidence(p.residence),
    cosmetics: normalizeCosmetics(p.cosmetics),
  };
}

export function loadAllSaveSlots(): SaveSlotsRecord {
  const empty: SaveSlotsRecord = { 0: null, 1: null, 2: null };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<SaveSlotsRecord>;
    return {
      0: hydrateProfile(parsed[0]),
      1: hydrateProfile(parsed[1]),
      2: hydrateProfile(parsed[2]),
    };
  } catch {
    return empty;
  }
}

export function saveProfileToSlot(profile: NinjaProfile): SaveSlotsRecord {
  const slots = loadAllSaveSlots();
  slots[profile.slotId] = { ...profile, updatedAt: Date.now() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  } catch {
    // ignore quota errors
  }
  return slots;
}

export function deleteSaveSlot(slotId: number): SaveSlotsRecord {
  const slots = loadAllSaveSlots();
  slots[slotId] = null;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  } catch {
    // ignore
  }
  return slots;
}

export function exportAllSavesJson(): string {
  const slots = loadAllSaveSlots();
  return JSON.stringify({ version: 1, exportedAt: Date.now(), slots }, null, 2);
}

export function importAllSavesJson(jsonText: string): { ok: boolean; slots?: SaveSlotsRecord; error?: string } {
  try {
    const parsed = JSON.parse(jsonText);
    const candidate = parsed?.slots ?? parsed;
    if (typeof candidate !== 'object' || candidate === null) {
      return { ok: false, error: 'Format file cadangan tidak valid.' };
    }
    const nextSlots: SaveSlotsRecord = {
      0: hydrateProfile(candidate[0]),
      1: hydrateProfile(candidate[1]),
      2: hydrateProfile(candidate[2]),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSlots));
    return { ok: true, slots: nextSlots };
  } catch {
    return { ok: false, error: 'Gagal membaca file JSON cadangan.' };
  }
}
