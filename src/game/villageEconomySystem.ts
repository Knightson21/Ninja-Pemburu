import type {
  AdvancedPassiveId,
  AdvancedTrainingState,
  BattleConfig,
  CosmeticsState,
  ElementType,
  EquipmentDef,
  HuntingResearchState,
  NinjaProfile,
  ResidenceFurniturePlacement,
  ResidenceRoomId,
  ResidenceState,
  VillageDevelopmentState,
  VillageFacilityId,
  WeaponMasteryCategory,
} from './types';

// ============================================================
// 1. DONASI & PEMBANGUNAN DESA (GOLD + TP SINK + EVOLUSI MAP)
// ============================================================

export interface VillageFacilityDef {
  id: VillageFacilityId;
  name: string;
  shortName: string;
  maxLevel: number;
  baseGold: number;
  baseTp: number;
  goldGrowth: number;
  tpGrowth: number;
  accentColor: string;
  description: string;
  perLevelSummary: string;
  mapVisualNote: string;
}

export const VILLAGE_FACILITIES: VillageFacilityDef[] = [
  {
    id: 'gerbang',
    name: 'Gerbang & Tembok Desa',
    shortName: 'Gerbang',
    maxLevel: 10,
    baseGold: 600,
    baseTp: 15,
    goldGrowth: 1.58,
    tpGrowth: 1.44,
    accentColor: '#B45309',
    description: 'Memperkuat pertahanan tembok luar, pos jaga, dan obor gerbang Desa Pemburu.',
    perLevelSummary: '+3% Max HP & +3% DEF per level',
    mapVisualNote: 'Menyalakan obor gerbang & menara penjaga di peta desa',
  },
  {
    id: 'pasar',
    name: 'Pasar & Distrik Niaga',
    shortName: 'Pasar',
    maxLevel: 10,
    baseGold: 750,
    baseTp: 18,
    goldGrowth: 1.6,
    tpGrowth: 1.45,
    accentColor: '#D97706',
    description: 'Memperluas jaringan pedagang sehingga harga Toko lebih hemat dan upah misi meningkat.',
    perLevelSummary: 'Diskon Toko 2% & +4% Gold Misi per level',
    mapVisualNote: 'Menambah deretan lentera festival & umbul-umbul hangat',
  },
  {
    id: 'akademi',
    name: 'Akademi & Perpustakaan Gulungan',
    shortName: 'Akademi',
    maxLevel: 10,
    baseGold: 680,
    baseTp: 20,
    goldGrowth: 1.56,
    tpGrowth: 1.46,
    accentColor: '#2563EB',
    description: 'Mengumpulkan gulungan klasik untuk mempercepat pertumbuhan XP dan TP para shinobi.',
    perLevelSummary: 'Diskon TP Jurus 2% & +4% XP/TP per level',
    mapVisualNote: 'Menumbuhkan sakura rimbun & gerbang torii akademi',
  },
  {
    id: 'bengkel',
    name: 'Distrik Pandai Besi',
    shortName: 'Bengkel',
    maxLevel: 10,
    baseGold: 820,
    baseTp: 18,
    goldGrowth: 1.62,
    tpGrowth: 1.45,
    accentColor: '#DC2626',
    description: 'Membangun tungku baja tingkat lanjut agar tempaan gear lebih tajam dan hemat biaya.',
    perLevelSummary: 'Diskon Tempa/Kualitas 2.5% & +3% ATK per level',
    mapVisualNote: 'Memunculkan pendar bara emas & cerobong tempa aktif',
  },
  {
    id: 'kuil',
    name: 'Kuil Chakra & Menara Pengawas',
    shortName: 'Kuil',
    maxLevel: 10,
    baseGold: 900,
    baseTp: 24,
    goldGrowth: 1.62,
    tpGrowth: 1.48,
    accentColor: '#7E22CE',
    description: 'Menyelaraskan Urat Bumi di puncak desa demi kapasitas chakra, kritikal, dan Dojo Idle.',
    perLevelSummary: '+3% Max CP, +1% CRIT & +5% Dojo Idle per level',
    mapVisualNote: 'Mengibarkan panji Kage emas & kelopak sakura berkilau',
  },
];

export const VILLAGE_FACILITY_BY_ID: Record<VillageFacilityId, VillageFacilityDef> =
  Object.fromEntries(VILLAGE_FACILITIES.map((f) => [f.id, f])) as Record<
    VillageFacilityId,
    VillageFacilityDef
  >;

export interface VillageTierMeta {
  tier: 1 | 2 | 3 | 4 | 5;
  name: string;
  minTotalLevels: number;
  subtitle: string;
  accentColor: string;
  visualUnlocks: string[];
}

export const VILLAGE_PROSPERITY_TIERS: VillageTierMeta[] = [
  {
    tier: 1,
    name: 'Desa Pemula',
    minTotalLevels: 0,
    subtitle: 'Permukiman shinobi baru yang sedang menata fondasi pertahanan.',
    accentColor: '#78716C',
    visualUnlocks: ['Tampilan peta desa standar'],
  },
  {
    tier: 2,
    name: 'Desa Berkembang',
    minTotalLevels: 5,
    subtitle: 'Lentera jalanan mulai menyala dan jalur niaga desa kian ramai.',
    accentColor: '#15803D',
    visualUnlocks: ['Lentera hangat di jalan & pasar desa', 'Obor penjaga gerbang selatan'],
  },
  {
    tier: 3,
    name: 'Desa Makmur',
    minTotalLevels: 15,
    subtitle: 'Tungku bengkel menyala terang dan pohon sakura bermekaran indah.',
    accentColor: '#2563EB',
    visualUnlocks: ['Bara tempa & cahaya Bengkel aktif', 'Kelopak sakura bermekaran di peta'],
  },
  {
    tier: 4,
    name: 'Kota Shinobi Agung',
    minTotalLevels: 27,
    subtitle: 'Panji klan berkibar di Menara Kage dengan pendar chakra di kuil suci.',
    accentColor: '#D97706',
    visualUnlocks: ['Panji Kage berkibar di puncak Menara', 'Aura pendar Kuil Chakra & Dojo'],
  },
  {
    tier: 5,
    name: 'Benteng Legenda Kage',
    minTotalLevels: 40,
    subtitle: 'Puncak kejayaan Desa Pemburu yang disegani seluruh lima negara besar.',
    accentColor: '#9333EA',
    visualUnlocks: ['Festival Lentera Emas penuh', 'Hujan kelopak emas & mahkota Menara Kage'],
  },
];

export function createFreshVillageDev(): VillageDevelopmentState {
  return {
    facilities: {
      gerbang: 0,
      pasar: 0,
      akademi: 0,
      bengkel: 0,
      kuil: 0,
    },
    totalGoldDonated: 0,
    totalTpDonated: 0,
  };
}

export function normalizeVillageDev(
  raw?: VillageDevelopmentState
): VillageDevelopmentState {
  const base = createFreshVillageDev();
  if (!raw) return base;
  return {
    facilities: {
      gerbang: Math.max(0, Math.min(10, Math.floor(raw.facilities?.gerbang ?? 0))),
      pasar: Math.max(0, Math.min(10, Math.floor(raw.facilities?.pasar ?? 0))),
      akademi: Math.max(0, Math.min(10, Math.floor(raw.facilities?.akademi ?? 0))),
      bengkel: Math.max(0, Math.min(10, Math.floor(raw.facilities?.bengkel ?? 0))),
      kuil: Math.max(0, Math.min(10, Math.floor(raw.facilities?.kuil ?? 0))),
    },
    totalGoldDonated: Math.max(0, Math.floor(raw.totalGoldDonated ?? 0)),
    totalTpDonated: Math.max(0, Math.floor(raw.totalTpDonated ?? 0)),
  };
}

export function getFacilityUpgradeCost(
  facilityId: VillageFacilityId,
  currentLevel: number
): { gold: number; tp: number } {
  const def = VILLAGE_FACILITY_BY_ID[facilityId];
  const lv = Math.max(0, Math.floor(currentLevel));
  return {
    gold: Math.round(def.baseGold * Math.pow(def.goldGrowth, lv)),
    tp: Math.round(def.baseTp * Math.pow(def.tpGrowth, lv)),
  };
}

export function getVillageTotalLevel(dev?: VillageDevelopmentState): number {
  const n = normalizeVillageDev(dev);
  return (
    n.facilities.gerbang +
    n.facilities.pasar +
    n.facilities.akademi +
    n.facilities.bengkel +
    n.facilities.kuil
  );
}

export function getVillageProsperityTier(dev?: VillageDevelopmentState): {
  current: VillageTierMeta;
  next: VillageTierMeta | null;
  totalLevel: number;
  maxTotalLevel: number;
} {
  const totalLevel = getVillageTotalLevel(dev);
  let current = VILLAGE_PROSPERITY_TIERS[0];
  for (const t of VILLAGE_PROSPERITY_TIERS) {
    if (totalLevel >= t.minTotalLevels) current = t;
  }
  const idx = VILLAGE_PROSPERITY_TIERS.findIndex((t) => t.tier === current.tier);
  const next = VILLAGE_PROSPERITY_TIERS[idx + 1] ?? null;
  return { current, next, totalLevel, maxTotalLevel: 50 };
}

export interface VillageBonuses {
  tier: 1 | 2 | 3 | 4 | 5;
  tierName: string;
  hpPct: number;
  defPct: number;
  atkPct: number;
  cpPct: number;
  critPct: number;
  shopDiscountPct: number;
  jutsuTpDiscountPct: number;
  forgeDiscountPct: number;
  missionGoldPct: number;
  missionXpTpPct: number;
  idleSpeedPct: number;
}

export function computeVillageBonuses(profile: Pick<NinjaProfile, 'villageDev'>): VillageBonuses {
  const dev = normalizeVillageDev(profile.villageDev);
  const f = dev.facilities;
  const prosperity = getVillageProsperityTier(dev).current;
  return {
    tier: prosperity.tier,
    tierName: prosperity.name,
    hpPct: f.gerbang * 3,
    defPct: f.gerbang * 3,
    atkPct: f.bengkel * 3,
    cpPct: f.kuil * 3,
    critPct: f.kuil * 1,
    shopDiscountPct: Math.min(20, f.pasar * 2),
    jutsuTpDiscountPct: Math.min(20, f.akademi * 2),
    forgeDiscountPct: Math.min(25, Math.round(f.bengkel * 2.5)),
    missionGoldPct: f.pasar * 4,
    missionXpTpPct: f.akademi * 4,
    idleSpeedPct: f.kuil * 5,
  };
}

export function applyShopGoldDiscount(
  basePrice: number,
  profile: Pick<NinjaProfile, 'villageDev'>
): number {
  const pct = computeVillageBonuses(profile).shopDiscountPct;
  return Math.max(0, Math.round(basePrice * (1 - pct / 100)));
}

export function applyJutsuTpDiscount(
  baseTp: number,
  profile: Pick<NinjaProfile, 'villageDev'>
): number {
  const pct = computeVillageBonuses(profile).jutsuTpDiscountPct;
  return Math.max(1, Math.round(baseTp * (1 - pct / 100)));
}

export function applyForgeGoldDiscount(
  baseCost: number,
  profile: Pick<NinjaProfile, 'villageDev'>
): number {
  const pct = computeVillageBonuses(profile).forgeDiscountPct;
  return Math.max(0, Math.round(baseCost * (1 - pct / 100)));
}

// ============================================================
// 2. UPGRADE KUALITAS EQUIPMENT (GOLD SINK — PANDAI BESI)
// ============================================================

export interface EquipmentQualityMeta {
  tier: number; // 0..4
  name: string;
  shortTag: string;
  statMultiplier: number;
  color: string;
  bgSoft: string;
  baseCostMult: number;
}

export const EQUIPMENT_QUALITY_TIERS: EquipmentQualityMeta[] = [
  {
    tier: 0,
    name: 'Standar',
    shortTag: 'Std',
    statMultiplier: 1.0,
    color: '#5C3A21',
    bgSoft: '#F3E4C6',
    baseCostMult: 0,
  },
  {
    tier: 1,
    name: 'Terasah',
    shortTag: 'Terasah',
    statMultiplier: 1.12,
    color: '#15803D',
    bgSoft: '#ECFDF5',
    baseCostMult: 1.0,
  },
  {
    tier: 2,
    name: 'Halus',
    shortTag: 'Halus',
    statMultiplier: 1.26,
    color: '#1D4ED8',
    bgSoft: '#EFF6FF',
    baseCostMult: 2.6,
  },
  {
    tier: 3,
    name: 'Mahakarya',
    shortTag: 'Mahakarya',
    statMultiplier: 1.44,
    color: '#7E22CE',
    bgSoft: '#FAF5FF',
    baseCostMult: 6.4,
  },
  {
    tier: 4,
    name: 'Legenda',
    shortTag: 'Legenda',
    statMultiplier: 1.68,
    color: '#B45309',
    bgSoft: '#FFFBEB',
    baseCostMult: 15.0,
  },
];

export const MAX_EQUIPMENT_QUALITY_TIER = EQUIPMENT_QUALITY_TIERS.length - 1;

export function getEquipmentQualityTier(
  profile: Pick<NinjaProfile, 'equipmentQuality'>,
  equipmentId?: string
): number {
  if (!equipmentId) return 0;
  const raw = profile.equipmentQuality?.[equipmentId] ?? 0;
  return Math.max(0, Math.min(MAX_EQUIPMENT_QUALITY_TIER, Math.floor(raw)));
}

export function getEquipmentQualityMeta(tier: number): EquipmentQualityMeta {
  const safe = Math.max(0, Math.min(MAX_EQUIPMENT_QUALITY_TIER, Math.floor(tier)));
  return EQUIPMENT_QUALITY_TIERS[safe];
}

export function getEquipmentQualityUpgradeCost(
  eq: EquipmentDef,
  currentTier: number,
  profile?: Pick<NinjaProfile, 'villageDev'>
): number {
  const nextTier = currentTier + 1;
  if (nextTier > MAX_EQUIPMENT_QUALITY_TIER) return 0;
  const meta = EQUIPMENT_QUALITY_TIERS[nextTier];
  const levelAnchor = Math.max(1, eq.minLevel);
  const raw = Math.round((850 + levelAnchor * 125) * meta.baseCostMult);
  return profile ? applyForgeGoldDiscount(raw, profile) : raw;
}

// ============================================================
// 3. ADVANCED TRAINING — TP SINK (AKADEMI JURUS)
// ============================================================

export interface WeaponMasteryDef {
  id: WeaponMasteryCategory;
  name: string;
  weaponsSummary: string;
  maxLevel: number;
  baseTp: number;
  baseGold: number;
  atkPctPerLv: number;
  critPerLv: number;
  speedPerLv: number;
  accentColor: string;
}

export const WEAPON_MASTERY_DEFS: WeaponMasteryDef[] = [
  {
    id: 'pedang',
    name: 'Penguasaan Pedang & Katana',
    weaponsSummary: 'Katana, Pedang, Odachi, Ninjato',
    maxLevel: 10,
    baseTp: 22,
    baseGold: 350,
    atkPctPerLv: 4,
    critPerLv: 1,
    speedPerLv: 1,
    accentColor: '#DC2626',
  },
  {
    id: 'kunai',
    name: 'Penguasaan Kunai & Belati',
    weaponsSummary: 'Kunai, Tantou, Senjata Lempar & Cepat',
    maxLevel: 10,
    baseTp: 22,
    baseGold: 350,
    atkPctPerLv: 3.5,
    critPerLv: 1.5,
    speedPerLv: 2,
    accentColor: '#2563EB',
  },
  {
    id: 'tombak',
    name: 'Penguasaan Tombak & Naginata',
    weaponsSummary: 'Tombak, Naginata, Tongkat Cakra',
    maxLevel: 10,
    baseTp: 22,
    baseGold: 350,
    atkPctPerLv: 4.5,
    critPerLv: 1,
    speedPerLv: 1,
    accentColor: '#D97706',
  },
  {
    id: 'sabit_kipas',
    name: 'Penguasaan Sabit & Kipas Perang',
    weaponsSummary: 'Sabit Gelap, Kusarigama, Kipas Raksasa',
    maxLevel: 10,
    baseTp: 24,
    baseGold: 380,
    atkPctPerLv: 4,
    critPerLv: 1.5,
    speedPerLv: 1,
    accentColor: '#7E22CE',
  },
];

export interface AdvancedPassiveDef {
  id: AdvancedPassiveId;
  name: string;
  maxLevel: number;
  baseTp: number;
  baseGold: number;
  description: string;
  perLevelSummary: string;
  accentColor: string;
}

export const ADVANCED_PASSIVE_DEFS: AdvancedPassiveDef[] = [
  {
    id: 'aliran_chakra',
    name: 'Aliran Chakra Efisien',
    maxLevel: 5,
    baseTp: 38,
    baseGold: 450,
    description: 'Menyempurnakan sirkulasi chakra agar setiap jurus lebih hemat CP.',
    perLevelSummary: '-4% biaya CP Jurus & +3% Max CP per level',
    accentColor: '#0284C7',
  },
  {
    id: 'langkah_bayangan',
    name: 'Langkah Bayangan Sunyi',
    maxLevel: 5,
    baseTp: 38,
    baseGold: 450,
    description: 'Melatih gerak kaki shinobi untuk kecepatan giliran dan kelincahan tinggi.',
    perLevelSummary: '+2% Hindar & +3 SPD per level',
    accentColor: '#0D9488',
  },
  {
    id: 'insting_pemburu',
    name: 'Insting Pemburu Agung',
    maxLevel: 5,
    baseTp: 45,
    baseGold: 600,
    description: 'Membaca titik lemah monster besar dan lawan elit dalam duel.',
    perLevelSummary: '+5% Damage & +2% CRIT saat melawan Bos/Monster per level',
    accentColor: '#DC2626',
  },
  {
    id: 'tekad_baja',
    name: 'Tekad Baja Shinobi',
    maxLevel: 5,
    baseTp: 40,
    baseGold: 500,
    description: 'Menempa ketahanan fisik sehingga pulih otomatis setiap giliran bertarung.',
    perLevelSummary: '+1.2% Regen HP/giliran & +3% DEF per level',
    accentColor: '#B45309',
  },
  {
    id: 'kritis_mematikan',
    name: 'Teknik Kritis Mematikan',
    maxLevel: 5,
    baseTp: 48,
    baseGold: 650,
    description: 'Memfokuskan chakra di ujung serangan demi hantaman kritikal beruntun.',
    perLevelSummary: '+2.5% CRIT & +4% ATK dasar per level',
    accentColor: '#9333EA',
  },
];

export const MAX_JUTSU_MASTERY_RANK = 5;

export function createFreshAdvancedTraining(): AdvancedTrainingState {
  return {
    weaponMastery: {
      pedang: 0,
      kunai: 0,
      tombak: 0,
      sabit_kipas: 0,
    },
    passiveLevels: {
      aliran_chakra: 0,
      langkah_bayangan: 0,
      insting_pemburu: 0,
      tekad_baja: 0,
      kritis_mematikan: 0,
    },
    jutsuMastery: {},
  };
}

export function normalizeAdvancedTraining(
  raw?: AdvancedTrainingState
): AdvancedTrainingState {
  const base = createFreshAdvancedTraining();
  if (!raw) return base;
  const jutsuMastery: Record<string, number> = {};
  if (raw.jutsuMastery && typeof raw.jutsuMastery === 'object') {
    for (const [k, v] of Object.entries(raw.jutsuMastery)) {
      const lv = Math.max(0, Math.min(MAX_JUTSU_MASTERY_RANK, Math.floor(Number(v) || 0)));
      if (lv > 0) jutsuMastery[k] = lv;
    }
  }
  return {
    weaponMastery: {
      pedang: Math.max(0, Math.min(10, Math.floor(raw.weaponMastery?.pedang ?? 0))),
      kunai: Math.max(0, Math.min(10, Math.floor(raw.weaponMastery?.kunai ?? 0))),
      tombak: Math.max(0, Math.min(10, Math.floor(raw.weaponMastery?.tombak ?? 0))),
      sabit_kipas: Math.max(0, Math.min(10, Math.floor(raw.weaponMastery?.sabit_kipas ?? 0))),
    },
    passiveLevels: {
      aliran_chakra: Math.max(0, Math.min(5, Math.floor(raw.passiveLevels?.aliran_chakra ?? 0))),
      langkah_bayangan: Math.max(
        0,
        Math.min(5, Math.floor(raw.passiveLevels?.langkah_bayangan ?? 0))
      ),
      insting_pemburu: Math.max(
        0,
        Math.min(5, Math.floor(raw.passiveLevels?.insting_pemburu ?? 0))
      ),
      tekad_baja: Math.max(0, Math.min(5, Math.floor(raw.passiveLevels?.tekad_baja ?? 0))),
      kritis_mematikan: Math.max(
        0,
        Math.min(5, Math.floor(raw.passiveLevels?.kritis_mematikan ?? 0))
      ),
    },
    jutsuMastery,
  };
}

export function resolveWeaponMasteryCategory(weapon?: EquipmentDef): WeaponMasteryCategory {
  const style = weapon?.visualWeapon ?? 'kunai';
  if (
    style === 'katana' ||
    style === 'pedang_besar' ||
    style === 'katana_ganda' ||
    style === 'pedang_api' ||
    style === 'pedang_petir'
  ) {
    return 'pedang';
  }
  if (
    style === 'tombak_naga' ||
    style === 'naginata' ||
    style === 'tongkat_bo' ||
    style === 'palu_petir'
  ) {
    return 'tombak';
  }
  if (style === 'sabit_gelap' || style === 'kipas_raksasa' || style === 'kusarigama') {
    return 'sabit_kipas';
  }
  return 'kunai';
}

export function getWeaponMasteryCost(
  category: WeaponMasteryCategory,
  currentLevel: number,
  profile?: Pick<NinjaProfile, 'villageDev'>
): { tp: number; gold: number } {
  const def = WEAPON_MASTERY_DEFS.find((d) => d.id === category) ?? WEAPON_MASTERY_DEFS[0];
  const rawTp = Math.round(def.baseTp * Math.pow(1.42, currentLevel));
  const rawGold = Math.round(def.baseGold * Math.pow(1.48, currentLevel));
  return {
    tp: profile ? applyJutsuTpDiscount(rawTp, profile) : rawTp,
    gold: rawGold,
  };
}

export function getAdvancedPassiveCost(
  passiveId: AdvancedPassiveId,
  currentLevel: number,
  profile?: Pick<NinjaProfile, 'villageDev'>
): { tp: number; gold: number } {
  const def = ADVANCED_PASSIVE_DEFS.find((d) => d.id === passiveId) ?? ADVANCED_PASSIVE_DEFS[0];
  const rawTp = Math.round(def.baseTp * Math.pow(1.58, currentLevel));
  const rawGold = Math.round(def.baseGold * Math.pow(1.62, currentLevel));
  return {
    tp: profile ? applyJutsuTpDiscount(rawTp, profile) : rawTp,
    gold: rawGold,
  };
}

export function getJutsuMasteryRank(
  profile: Pick<NinjaProfile, 'advancedTraining'>,
  jutsuId: string
): number {
  return normalizeAdvancedTraining(profile.advancedTraining).jutsuMastery[jutsuId] ?? 0;
}

export function getJutsuMasteryCost(
  currentRank: number,
  profile?: Pick<NinjaProfile, 'villageDev'>
): { tp: number; gold: number } {
  const rawTp = Math.round(30 * Math.pow(1.55, currentRank));
  const rawGold = Math.round(400 * Math.pow(1.55, currentRank));
  return {
    tp: profile ? applyJutsuTpDiscount(rawTp, profile) : rawTp,
    gold: rawGold,
  };
}

export function getJutsuMasteryDamageMultiplier(
  profile: Pick<NinjaProfile, 'advancedTraining'>,
  jutsuId: string
): number {
  const rank = getJutsuMasteryRank(profile, jutsuId);
  return 1 + rank * 0.08;
}

export interface AdvancedTrainingBonuses {
  activeWeaponCategory: WeaponMasteryCategory;
  activeWeaponLevel: number;
  atkPct: number;
  defPct: number;
  cpPct: number;
  critPct: number;
  dodgePct: number;
  speedFlat: number;
  hpRegenPct: number;
  cpCostDiscountPct: number;
  bossDamagePct: number;
}

export function computeAdvancedTrainingBonuses(
  profile: Pick<NinjaProfile, 'advancedTraining'>,
  equippedWeapon?: EquipmentDef
): AdvancedTrainingBonuses {
  const tr = normalizeAdvancedTraining(profile.advancedTraining);
  const cat = resolveWeaponMasteryCategory(equippedWeapon);
  const wLv = tr.weaponMastery[cat] ?? 0;
  const wDef = WEAPON_MASTERY_DEFS.find((w) => w.id === cat) ?? WEAPON_MASTERY_DEFS[0];
  const p = tr.passiveLevels;

  return {
    activeWeaponCategory: cat,
    activeWeaponLevel: wLv,
    atkPct: Math.round(wLv * wDef.atkPctPerLv + p.kritis_mematikan * 4),
    defPct: p.tekad_baja * 3,
    cpPct: p.aliran_chakra * 3,
    critPct: Math.round(wLv * wDef.critPerLv + p.kritis_mematikan * 2.5),
    dodgePct: p.langkah_bayangan * 2,
    speedFlat: Math.round(wLv * wDef.speedPerLv + p.langkah_bayangan * 3),
    hpRegenPct: Number((p.tekad_baja * 1.2).toFixed(1)),
    cpCostDiscountPct: p.aliran_chakra * 4,
    bossDamagePct: p.insting_pemburu * 5,
  };
}

// ============================================================
// 4. HUNTING HOUSE — RISET MONSTER & EKSPEDISI EKSKLUSIF
// ============================================================

export interface HuntingResearchBranchDef {
  element: ElementType;
  name: string;
  subtitle: string;
  maxLevel: number;
  baseGold: number;
  baseTp: number;
  accentColor: string;
}

export const HUNTING_RESEARCH_BRANCHES: HuntingResearchBranchDef[] = [
  {
    element: 'api',
    name: 'Riset Fauna Bara & Wyvern Api',
    subtitle: 'Kelemahan sisik magma dan kantung api monster.',
    maxLevel: 5,
    baseGold: 950,
    baseTp: 24,
    accentColor: '#DC2626',
  },
  {
    element: 'air',
    name: 'Riset Monster Kabut & Leviathan Air',
    subtitle: 'Struktur cangkang licin dan arus pasang buruan air.',
    maxLevel: 5,
    baseGold: 950,
    baseTp: 24,
    accentColor: '#0284C7',
  },
  {
    element: 'petir',
    name: 'Riset Beast Petir & Naga Guntur',
    subtitle: 'Konduktivitas tanduk petir untuk mempercepat pecah bagian.',
    maxLevel: 5,
    baseGold: 1050,
    baseTp: 26,
    accentColor: '#CA8A04',
  },
  {
    element: 'angin',
    name: 'Riset Siluman Badai & Burung Topan',
    subtitle: 'Pola kepakan sayap dan titik henti serangan udara.',
    maxLevel: 5,
    baseGold: 1050,
    baseTp: 26,
    accentColor: '#0D9488',
  },
  {
    element: 'tanah',
    name: 'Riset Golem Baja & Penjaga Rimba',
    subtitle: 'Celah pelat tulang batu untuk menembus zirah keras.',
    maxLevel: 5,
    baseGold: 1100,
    baseTp: 28,
    accentColor: '#92400E',
  },
];

export interface ExclusiveHuntContractDef {
  id: string;
  name: string;
  title: string;
  element: ElementType;
  minLevel: number;
  requiredTotalResearch: number;
  unlockGold: number;
  unlockTp: number;
  bossName: string;
  bossLevel: number;
  bossHp: number;
  bossAtk: number;
  bossDef: number;
  bossSpd: number;
  rewardXp: number;
  rewardGold: number;
  rewardTp: number;
  dropMaterialId: string;
  trophyMaterialId: string;
  description: string;
}

export const EXCLUSIVE_HUNT_CONTRACTS: ExclusiveHuntContractDef[] = [
  {
    id: 'ex_hunt_serigala_perak',
    name: 'Ekspedisi Terlarang I · Serigala Bulan Perak',
    title: 'Varian Apex Lembah Kabut',
    element: 'angin',
    minLevel: 20,
    requiredTotalResearch: 3,
    unlockGold: 4200,
    unlockTp: 65,
    bossName: 'Ginrou · Serigala Bulan Perak',
    bossLevel: 26,
    bossHp: 4600,
    bossAtk: 148,
    bossDef: 42,
    bossSpd: 34,
    rewardXp: 3600,
    rewardGold: 4800,
    rewardTp: 75,
    dropMaterialId: 'mat_taring_serigala',
    trophyMaterialId: 'mat_ns_trofi_ginkotsu',
    description:
      'Kontrak buruan rahasia Balai Pemburu. Serigala perak bermutasi chakra angin yang hanya dapat dilacak setelah Riset Monster Lv.3.',
  },
  {
    id: 'ex_hunt_shogun_bara',
    name: 'Ekspedisi Terlarang II · Shogun Bara Abadi',
    title: 'Varian Apex Kawah Vulkanik',
    element: 'api',
    minLevel: 36,
    requiredTotalResearch: 7,
    unlockGold: 13500,
    unlockTp: 165,
    bossName: 'Kagutsuchi-Kai · Shogun Bara',
    bossLevel: 42,
    bossHp: 11800,
    bossAtk: 268,
    bossDef: 76,
    bossSpd: 42,
    rewardXp: 9500,
    rewardGold: 12800,
    rewardTp: 140,
    dropMaterialId: 'mat_bara_magnamaru',
    trophyMaterialId: 'mat_ns_trofi_kamaitachi',
    description:
      'Ksatria monster berzirah magma purba. Hadiah Gold, TP, dan material langka melimpah untuk menempa set endgame.',
  },
  {
    id: 'ex_hunt_naga_gerhana',
    name: 'Ekspedisi Terlarang III · Naga Gerhana Enam Alam',
    title: 'Varian Apex Puncak Badai',
    element: 'petir',
    minLevel: 52,
    requiredTotalResearch: 12,
    unlockGold: 32000,
    unlockTp: 320,
    bossName: 'Kuro-Ryu · Naga Gerhana Abadi',
    bossLevel: 60,
    bossHp: 24500,
    bossAtk: 410,
    bossDef: 118,
    bossSpd: 54,
    rewardXp: 21500,
    rewardGold: 29000,
    rewardTp: 260,
    dropMaterialId: 'mat_tanduk_naga',
    trophyMaterialId: 'mat_ns_trofi_kyubi',
    description:
      'Misi buruan puncak khusus pemburu elit. Menguji seluruh hasil riset monster dan latihan lanjutan milikmu!',
  },
];

export function createFreshHuntingResearch(): HuntingResearchState {
  return {
    branchLevels: {
      api: 0,
      air: 0,
      petir: 0,
      angin: 0,
      tanah: 0,
    },
    unlockedExclusiveHuntIds: [],
    clearedExclusiveHuntIds: [],
  };
}

export function normalizeHuntingResearch(
  raw?: HuntingResearchState
): HuntingResearchState {
  const base = createFreshHuntingResearch();
  if (!raw) return base;
  return {
    branchLevels: {
      api: Math.max(0, Math.min(5, Math.floor(raw.branchLevels?.api ?? 0))),
      air: Math.max(0, Math.min(5, Math.floor(raw.branchLevels?.air ?? 0))),
      petir: Math.max(0, Math.min(5, Math.floor(raw.branchLevels?.petir ?? 0))),
      angin: Math.max(0, Math.min(5, Math.floor(raw.branchLevels?.angin ?? 0))),
      tanah: Math.max(0, Math.min(5, Math.floor(raw.branchLevels?.tanah ?? 0))),
    },
    unlockedExclusiveHuntIds: Array.isArray(raw.unlockedExclusiveHuntIds)
      ? Array.from(new Set(raw.unlockedExclusiveHuntIds))
      : [],
    clearedExclusiveHuntIds: Array.isArray(raw.clearedExclusiveHuntIds)
      ? Array.from(new Set(raw.clearedExclusiveHuntIds))
      : [],
  };
}

export function getTotalHuntingResearchLevel(state?: HuntingResearchState): number {
  const n = normalizeHuntingResearch(state);
  return (
    n.branchLevels.api +
    n.branchLevels.air +
    n.branchLevels.petir +
    n.branchLevels.angin +
    n.branchLevels.tanah
  );
}

export function getHuntingResearchCost(
  element: ElementType,
  currentLevel: number
): { gold: number; tp: number } {
  const def =
    HUNTING_RESEARCH_BRANCHES.find((b) => b.element === element) ??
    HUNTING_RESEARCH_BRANCHES[0];
  return {
    gold: Math.round(def.baseGold * Math.pow(1.72, currentLevel)),
    tp: Math.round(def.baseTp * Math.pow(1.55, currentLevel)),
  };
}

export function computeHuntingResearchBonuses(
  profile: Pick<NinjaProfile, 'huntingResearch'>
): {
  totalLevel: number;
  allBossAtkPct: number;
  materialDropBonusPct: number;
  partBreakBonusPct: number;
  byElementBossDmgPct: Record<ElementType, number>;
} {
  const hr = normalizeHuntingResearch(profile.huntingResearch);
  const totalLevel = getTotalHuntingResearchLevel(hr);
  return {
    totalLevel,
    allBossAtkPct: totalLevel * 1,
    materialDropBonusPct: totalLevel * 2,
    partBreakBonusPct: totalLevel * 2,
    byElementBossDmgPct: {
      api: hr.branchLevels.api * 6,
      air: hr.branchLevels.air * 6,
      petir: hr.branchLevels.petir * 6,
      angin: hr.branchLevels.angin * 6,
      tanah: hr.branchLevels.tanah * 6,
    },
  };
}

export function buildExclusiveHuntBattleConfig(
  contract: ExclusiveHuntContractDef
): BattleConfig {
  const rigByEl: Record<ElementType, 'serigala_petir' | 'magnamaru' | 'naga_merah' | 'tamamitsune' | 'gosu_haraga'> = {
    angin: 'serigala_petir',
    api: 'magnamaru',
    petir: 'naga_merah',
    air: 'tamamitsune',
    tanah: 'gosu_haraga',
  };
  const jutsuByEl: Record<ElementType, string[]> = {
    angin: ['angin_bilah_topan', 'angin_puting_beliung', 'tai_serangan_seribu'],
    api: ['api_bola_api', 'api_naga_bara', 'tai_serangan_seribu'],
    petir: ['petir_sengatan_kilat', 'petir_pedang_guntur', 'tai_serangan_seribu'],
    air: ['air_cambuk_air', 'air_naga_samudra', 'tai_serangan_seribu'],
    tanah: ['tanah_pilar_batu', 'tanah_gempa_bumi', 'tai_serangan_seribu'],
  };
  return {
    title: contract.name,
    subtitle: `${contract.title} · Kontrak Eksklusif Balai Perburuan`,
    backdrop: contract.element === 'api' || contract.element === 'petir' ? 'volcano' : 'forest',
    enemies: [
      {
        id: `${contract.id}_boss`,
        name: contract.bossName,
        level: contract.bossLevel,
        element: contract.element,
        visualType:
          contract.element === 'petir'
            ? 'orochi_boss'
            : contract.element === 'api'
            ? 'shogun_boss'
            : 'kitsune_boss',
        isBoss: true,
        maxHp: contract.bossHp,
        maxCp: 420,
        attack: contract.bossAtk,
        defense: contract.bossDef,
        speed: contract.bossSpd,
        critChance: 18,
        dodgeChance: 10,
        jutsuIds: jutsuByEl[contract.element],
        monsterRigSpecies: rigByEl[contract.element],
        monsterSize: 'large',
        starRank: 5,
      },
    ],
    allowParty: true,
    allowItems: true,
    canAutoRepeat: false,
    rewardXp: contract.rewardXp,
    rewardGold: contract.rewardGold,
    rewardTp: contract.rewardTp,
    dropMaterialId: contract.dropMaterialId,
    dropChance: 1,
    dropCountMin: 3,
    dropCountMax: 5,
    classicTrophyMaterialId: contract.trophyMaterialId,
    source: { type: 'boss', bossId: contract.id, tier: 5, huntKind: 'large', starRank: 5 },
  };
}

// ============================================================
// 5. PERSONAL RESIDENCE / KEDIAMAN PRIBADI (GOLD SINK — RUMAH)
// ============================================================

export interface HouseTierDef {
  tier: number; // 0..4
  name: string;
  costGold: number;
  maxFurniture: number;
  maxTrophies: number;
  /** Batas jam akumulasi Idle Dojo offline terikat langsung pada Tier Rumah */
  offlineCapHours: number;
  /** Ukuran petak lantai isometrik (gridSize x gridSize) */
  gridSize: number;
  unlockedRooms: ResidenceRoomId[];
  hpPct: number;
  cpPct: number;
  idleBonusPct: number;
  wallBg: string;
  floorBg: string;
  trimColor: string;
  description: string;
}

export const HOUSE_TIERS: HouseTierDef[] = [
  {
    tier: 0,
    name: 'Pondok Kayu Genin',
    costGold: 0,
    maxFurniture: 5,
    maxTrophies: 2,
    offlineCapHours: 2,
    gridSize: 6,
    unlockedRooms: ['utama'],
    hpPct: 0,
    cpPct: 0,
    idleBonusPct: 0,
    wallBg: 'linear-gradient(180deg, #E7D5B6 0%, #D7BC91 100%)',
    floorBg: '#9E7346',
    trimColor: '#5C3A21',
    description: 'Pondok sederhana berdinding kayu pinus. Kapasitas Idle Offline 2 Jam & lantai 6×6.',
  },
  {
    tier: 1,
    name: 'Rumah Tatami Chunin',
    costGold: 3600,
    maxFurniture: 9,
    maxTrophies: 4,
    offlineCapHours: 3,
    gridSize: 7,
    unlockedRooms: ['utama', 'dojo'],
    hpPct: 4,
    cpPct: 4,
    idleBonusPct: 5,
    wallBg: 'linear-gradient(180deg, #F3E6CC 0%, #E1C89E 100%)',
    floorBg: '#8E844A',
    trimColor: '#4E311D',
    description: 'Membuka ruang Dojo Pribadi, kapasitas Idle Offline 3 Jam & lantai isometrik 7×7.',
  },
  {
    tier: 2,
    name: 'Paviliun Taman Sakura',
    costGold: 15500,
    maxFurniture: 13,
    maxTrophies: 6,
    offlineCapHours: 4,
    gridSize: 8,
    unlockedRooms: ['utama', 'dojo', 'galeri'],
    hpPct: 9,
    cpPct: 9,
    idleBonusPct: 10,
    wallBg: 'linear-gradient(180deg, #FCE7F3 0%, #F5D7B8 60%, #E5C198 100%)',
    floorBg: '#7A6B3A',
    trimColor: '#7C2D12',
    description: 'Membuka Galeri Trofi, kapasitas Idle Offline 4 Jam & lantai lapang 8×8.',
  },
  {
    tier: 3,
    name: 'Kediaman Bangsawan Kage',
    costGold: 46000,
    maxFurniture: 18,
    maxTrophies: 8,
    offlineCapHours: 6,
    gridSize: 9,
    unlockedRooms: ['utama', 'dojo', 'galeri'],
    hpPct: 15,
    cpPct: 15,
    idleBonusPct: 16,
    wallBg: 'linear-gradient(180deg, #FEF3C7 0%, #F4D18B 55%, #D9A75A 100%)',
    floorBg: '#5C4326',
    trimColor: '#92400E',
    description: 'Kediaman megah berornamen emas, kapasitas Idle Offline 6 Jam & lantai 9×9.',
  },
  {
    tier: 4,
    name: 'Istana Shogun & Taman Suci',
    costGold: 118000,
    maxFurniture: 24,
    maxTrophies: 12,
    offlineCapHours: 8,
    gridSize: 10,
    unlockedRooms: ['utama', 'dojo', 'galeri'],
    hpPct: 22,
    cpPct: 22,
    idleBonusPct: 22,
    wallBg: 'linear-gradient(180deg, #FDE68A 0%, #E7C278 52%, #B8833A 100%)',
    floorBg: '#4A341C',
    trimColor: '#7C2D12',
    description: 'Puncak kemegahan arsitektur desa dengan kapasitas Idle Offline 8 Jam & lantai agung 10×10.',
  },
];

export interface HouseRoomMeta {
  id: ResidenceRoomId;
  name: string;
  subtitle: string;
  requiredTier: number;
}

export const HOUSE_ROOMS: HouseRoomMeta[] = [
  { id: 'utama', name: 'Ruang Utama', subtitle: 'Ruang tamu & santai shinobi', requiredTier: 0 },
  { id: 'dojo', name: 'Dojo Pribadi', subtitle: 'Ruang meditasi & pajangan senjata', requiredTier: 1 },
  { id: 'galeri', name: 'Galeri Trofi', subtitle: 'Aula pusaka & furnitur bos monster', requiredTier: 2 },
];

export interface HouseSurfaceStyleDef {
  id: string;
  name: string;
  costGold: number;
  primaryColor: string;
  secondaryColor: string;
  trimColor: string;
  description: string;
}

export const HOUSE_WALLPAPERS: HouseSurfaceStyleDef[] = [
  {
    id: 'wall_shoji_klasik',
    name: 'Kertas Shoji Klasik',
    costGold: 0,
    primaryColor: '#F3E5C8',
    secondaryColor: '#DFC79C',
    trimColor: '#5C3A21',
    description: 'Dinding plester krem hangat berbingkai kayu cedar tradisional.',
  },
  {
    id: 'wall_kayu_hinoki',
    name: 'Panel Kayu Hinoki',
    costGold: 1400,
    primaryColor: '#C89B67',
    secondaryColor: '#A67846',
    trimColor: '#3E2412',
    description: 'Papan kayu cemara wangi yang biasa menghiasi dojo bangsawan.',
  },
  {
    id: 'wall_sakura_senja',
    name: 'Lukisan Sakura Senja',
    costGold: 2800,
    primaryColor: '#FCE7F3',
    secondaryColor: '#F5C4D4',
    trimColor: '#881337',
    description: 'Kertas dinding sutra bertabur ilustrasi kelopak sakura lembut.',
  },
  {
    id: 'wall_emas_kage',
    name: 'Sutra Emas Klan Kage',
    costGold: 6200,
    primaryColor: '#FEF3C7',
    secondaryColor: '#E8C56E',
    trimColor: '#92400E',
    description: 'Lapisan daun emas khas ruang pertemuan pemimpin desa.',
  },
  {
    id: 'wall_obsidian_naga',
    name: 'Batu Obsidian Urat Bara',
    costGold: 9800,
    primaryColor: '#332926',
    secondaryColor: '#1F1816',
    trimColor: '#DC2626',
    description: 'Dinding batu vulkanik gelap beraksen emas untuk pajangan furnitur monster.',
  },
];

export const HOUSE_FLOORS: HouseSurfaceStyleDef[] = [
  {
    id: 'floor_tatami_klasik',
    name: 'Anyaman Tatami Klasik',
    costGold: 0,
    primaryColor: '#C7B26B',
    secondaryColor: '#B59E56',
    trimColor: '#4E311D',
    description: 'Tikar tatami hijau-jerami standar rumah shinobi.',
  },
  {
    id: 'floor_kayu_cedar',
    name: 'Papan Kayu Cedar Mengilap',
    costGold: 1350,
    primaryColor: '#9C6B3F',
    secondaryColor: '#84562E',
    trimColor: '#3E2412',
    description: 'Lantai papan kayu poles hangat yang kokoh untuk latihan jurus.',
  },
  {
    id: 'floor_batu_zen',
    name: 'Batu Taman Zen & Lumut',
    costGold: 2900,
    primaryColor: '#94A3B8',
    secondaryColor: '#7C8EA3',
    trimColor: '#334155',
    description: 'Ubin batu sungai tenang bernuansa taman dalam ruangan.',
  },
  {
    id: 'floor_giok_hijau',
    name: 'Ubin Giok Zamrud',
    costGold: 5800,
    primaryColor: '#5BA882',
    secondaryColor: '#468C6A',
    trimColor: '#14532D',
    description: 'Keramik giok sejuk bercahaya lembut di bawah pijakan kaki.',
  },
  {
    id: 'floor_marmer_naga',
    name: 'Marmer Emas Elder Dragon',
    costGold: 10500,
    primaryColor: '#E5D3B3',
    secondaryColor: '#D1B585',
    trimColor: '#92400E',
    description: 'Lantai marmer istana berurat emas elegan untuk Galeri Trofi.',
  },
];

export const HOUSE_WINDOWS: HouseSurfaceStyleDef[] = [
  {
    id: 'win_pagi_desa',
    name: 'Jendela Pagi Desa',
    costGold: 0,
    primaryColor: '#BAE6FD',
    secondaryColor: '#FEF9C3',
    trimColor: '#5C3A21',
    description: 'Sinar matahari pagi cerah menyinari atap Desa Shinobi.',
  },
  {
    id: 'win_taman_sakura',
    name: 'Beranda Taman Sakura',
    costGold: 1800,
    primaryColor: '#FBCFE8',
    secondaryColor: '#FDE68A',
    trimColor: '#9D174D',
    description: 'Pemandangan dahan sakura bermekaran tepat di luar pintu shoji.',
  },
  {
    id: 'win_bulan_purnama',
    name: 'Langit Bulan Purnama',
    costGold: 3600,
    primaryColor: '#1E3A8A',
    secondaryColor: '#FDE047',
    trimColor: '#1E1B4B',
    description: 'Suasana malam tenang dengan cahaya bulan purnama emas.',
  },
  {
    id: 'win_air_terjun',
    name: 'Air Terjun Pegunungan',
    costGold: 6400,
    primaryColor: '#0284C7',
    secondaryColor: '#A7F3D0',
    trimColor: '#0F766E',
    description: 'Panorama lembah berkabut dan air terjun suci yang menenangkan.',
  },
];

export type HomeStationAction =
  | 'kasur'
  | 'lemari'
  | 'cermin'
  | 'kalender'
  | 'dapur'
  | 'kamar_mandi'
  | 'ruang_latihan';

export interface ResidenceFurnitureDef {
  id: string;
  name: string;
  category: 'furnitur' | 'dekorasi' | 'monster_forge';
  source: 'gold_shop' | 'monster_forge' | 'preset_rumah';
  placementSurface: 'floor' | 'wall';
  isPresetStation?: boolean;
  stationAction?: HomeStationAction;
  costGold: number;
  craftRecipe?: { materialId: string; count: number }[];
  monsterOriginLabel?: string;
  bonusLabel: string;
  hpFlat: number;
  cpFlat: number;
  atkFlat: number;
  critPct?: number;
  luckBonus?: number;
  placementX: number; // legacy fallback %
  placementY: number; // legacy fallback %
  accentColor: string;
  interactionText: string;
  description: string;
}

export const PRESET_HOME_STATION_DEFAULTS: ReadonlyArray<{
  id: string;
  gx: number;
  gy: number;
}> = [
  { id: 'preset_kasur', gx: 0, gy: 1 },
  { id: 'preset_lemari', gx: 0, gy: 3 },
  { id: 'preset_cermin', gx: 1, gy: 0 },
  { id: 'preset_kalender', gx: 3, gy: 0 },
  { id: 'preset_dapur', gx: 5, gy: 0 },
  { id: 'preset_kamar_mandi', gx: 5, gy: 2 },
  { id: 'preset_ruang_latihan', gx: 4, gy: 5 },
];

export const RESIDENCE_FURNITURE_CATALOG: ResidenceFurnitureDef[] = [
  // ── 7 PERABOT PRESET INTERAKTIF RUMAH (OTOMATIS TERSEDIA SAAT MASUK RUMAH) ──
  {
    id: 'preset_kasur',
    name: 'Kasur Futon Shinobi',
    category: 'furnitur',
    source: 'preset_rumah',
    placementSurface: 'floor',
    isPresetStation: true,
    stationAction: 'kasur',
    costGold: 0,
    bonusLabel: 'Istirahat · +Mood',
    hpFlat: 15,
    cpFlat: 0,
    atkFlat: 0,
    placementX: 16,
    placementY: 56,
    accentColor: '#2563EB',
    interactionText: 'Beristirahat di kasur futon empuk... stamina & pikiran segar kembali!',
    description: 'Kasur futon lipat tradisional. Klik agar karakter beristirahat & memulihkan kenyamanan.',
  },
  {
    id: 'preset_lemari',
    name: 'Lemari Perlengkapan',
    category: 'furnitur',
    source: 'preset_rumah',
    placementSurface: 'floor',
    isPresetStation: true,
    stationAction: 'lemari',
    costGold: 0,
    bonusLabel: 'Ganti Equip',
    hpFlat: 0,
    cpFlat: 0,
    atkFlat: 0,
    placementX: 22,
    placementY: 74,
    accentColor: '#92400E',
    interactionText: 'Membuka lemari pakaian & rak senjata shinobi...',
    description: 'Lemari kayu jati tempat menyimpan busana, senjata & item punggung. Klik untuk ganti equip.',
  },
  {
    id: 'preset_cermin',
    name: 'Cermin Kustomisasi',
    category: 'furnitur',
    source: 'preset_rumah',
    placementSurface: 'wall',
    isPresetStation: true,
    stationAction: 'cermin',
    costGold: 0,
    bonusLabel: 'Gaya & Wajah',
    hpFlat: 0,
    cpFlat: 0,
    atkFlat: 0,
    placementX: 30,
    placementY: 42,
    accentColor: '#0284C7',
    interactionText: 'Bercermin merapikan gaya rambut, wajah & ikat kepala...',
    description: 'Cermin perunggu berbingkai kayu. Klik untuk mengubah gaya rambut, wajah, warna kulit & headgear.',
  },
  {
    id: 'preset_kalender',
    name: 'Kalender Desa',
    category: 'dekorasi',
    source: 'preset_rumah',
    placementSurface: 'wall',
    isPresetStation: true,
    stationAction: 'kalender',
    costGold: 0,
    bonusLabel: 'Jadwal & Event',
    hpFlat: 0,
    cpFlat: 0,
    atkFlat: 0,
    placementX: 52,
    placementY: 38,
    accentColor: '#DC2626',
    interactionText: 'Mengecek jadwal Misi Harian & Event Desa yang aktif hari ini!',
    description: 'Kalender dinding desa untuk memantau misi harian & jadwal event festival desa.',
  },
  {
    id: 'preset_dapur',
    name: 'Dapur & Kompor Kayu',
    category: 'furnitur',
    source: 'preset_rumah',
    placementSurface: 'floor',
    isPresetStation: true,
    stationAction: 'dapur',
    costGold: 0,
    bonusLabel: 'Masak · +Mood',
    hpFlat: 10,
    cpFlat: 10,
    atkFlat: 0,
    placementX: 78,
    placementY: 46,
    accentColor: '#EA580C',
    interactionText: 'Memasak bento hangat & teh hijau rumahan... lezat dan mengenyangkan!',
    description: 'Dapur tradisional dengan kompor tungku & teko hangat. Klik untuk memasak hidangan rumahan.',
  },
  {
    id: 'preset_kamar_mandi',
    name: 'Kamar Mandi Hinoki',
    category: 'furnitur',
    source: 'preset_rumah',
    placementSurface: 'floor',
    isPresetStation: true,
    stationAction: 'kamar_mandi',
    costGold: 0,
    bonusLabel: 'Mandi · +Mood',
    hpFlat: 0,
    cpFlat: 15,
    atkFlat: 0,
    placementX: 84,
    placementY: 62,
    accentColor: '#0EA5E9',
    interactionText: 'Berendam di bak mandi kayu hinoki hangat... rasa lelah langsung hilang!',
    description: 'Bak mandi kayu hinoki pribadi dengan uap hangat. Klik untuk menyegarkan diri.',
  },
  {
    id: 'preset_ruang_latihan',
    name: 'Ruang Latihan Pribadi',
    category: 'furnitur',
    source: 'preset_rumah',
    placementSurface: 'floor',
    isPresetStation: true,
    stationAction: 'ruang_latihan',
    costGold: 0,
    bonusLabel: 'Latihan & Idle',
    hpFlat: 0,
    cpFlat: 0,
    atkFlat: 5,
    placementX: 68,
    placementY: 82,
    accentColor: '#B91C1C',
    interactionText: 'Memulai sesi latihan jurus pribadi di boneka kayu dojo!',
    description: 'Area latihan pribadi dengan boneka kayu & matras dojo. Klik untuk uji pose & klaim Idle Dojo.',
  },

  // ── 8 FURNITUR KLASIK TOKO RUMAH (GOLD) ──
  {
    id: 'furn_meja_teh',
    name: 'Meja Teh Upacara',
    category: 'furnitur',
    source: 'gold_shop',
    placementSurface: 'floor',
    costGold: 1200,
    bonusLabel: '+35 CP',
    hpFlat: 0,
    cpFlat: 35,
    atkFlat: 0,
    placementX: 24,
    placementY: 74,
    accentColor: '#15803D',
    interactionText: 'Menyeruput teh matcha hangat... pikiran terasa tenang!',
    description: 'Meja rendah kayu gelap lengkap dengan teko keramik hijau untuk pemulihan chakra.',
  },
  {
    id: 'furn_rak_katana',
    name: 'Rak Pajangan Katana',
    category: 'furnitur',
    source: 'gold_shop',
    placementSurface: 'floor',
    costGold: 2400,
    bonusLabel: '+14 ATK',
    hpFlat: 0,
    cpFlat: 0,
    atkFlat: 14,
    placementX: 78,
    placementY: 66,
    accentColor: '#DC2626',
    interactionText: 'Mengasah bilah katana hingga berkilau tajam!',
    description: 'Penyangga kayu pernis merah untuk memajang bilah tajam kebanggaanmu.',
  },
  {
    id: 'furn_kaligrafi',
    name: 'Gulungan Kaligrafi Kage',
    category: 'dekorasi',
    source: 'gold_shop',
    placementSurface: 'wall',
    costGold: 3200,
    bonusLabel: '+60 HP · +40 CP',
    hpFlat: 60,
    cpFlat: 40,
    atkFlat: 0,
    placementX: 50,
    placementY: 26,
    accentColor: '#1A120B',
    interactionText: 'Membaca gulungan "Tekad Api" penuh semangat juang.',
    description: 'Gulungan kanji "Tekad Api" berbingkai sutra yang menggantung gagah di dinding.',
  },
  {
    id: 'furn_bonsai_sakura',
    name: 'Bonsai Sakura Abadi',
    category: 'dekorasi',
    source: 'gold_shop',
    placementSurface: 'floor',
    costGold: 4800,
    bonusLabel: '+95 HP',
    hpFlat: 95,
    cpFlat: 25,
    atkFlat: 0,
    placementX: 16,
    placementY: 56,
    accentColor: '#EC4899',
    interactionText: 'Merapikan ranting bonsai sakura, harumnya semerbak!',
    description: 'Pohon bonsai sakura mekar sepanjang musim dalam pot porselen biru.',
  },
  {
    id: 'furn_lentera_kertas',
    name: 'Lentera Kertas Festival',
    category: 'dekorasi',
    source: 'gold_shop',
    placementSurface: 'wall',
    costGold: 6200,
    bonusLabel: '+75 CP · +12 ATK',
    hpFlat: 0,
    cpFlat: 75,
    atkFlat: 12,
    placementX: 84,
    placementY: 24,
    accentColor: '#F59E0B',
    interactionText: 'Menyalakan lentera merah-emas, suasana ruangan jadi hangat!',
    description: 'Sepasang lentera kertas merah-emas yang memancarkan cahaya hangat di ruangan.',
  },
  {
    id: 'furn_karpet_emas',
    name: 'Karpet Tatami Sulam Emas',
    category: 'furnitur',
    source: 'gold_shop',
    placementSurface: 'floor',
    costGold: 9500,
    bonusLabel: '+150 HP · +20 ATK',
    hpFlat: 150,
    cpFlat: 40,
    atkFlat: 20,
    placementX: 50,
    placementY: 82,
    accentColor: '#CA8A04',
    interactionText: 'Duduk bersila meditasi di atas sulaman tatami emas.',
    description: 'Anyaman tatami kualitas istana berpinggiran brokat emas.',
  },
  {
    id: 'furn_patung_rubah',
    name: 'Patung Rubah Penjaga',
    category: 'dekorasi',
    source: 'gold_shop',
    placementSurface: 'floor',
    costGold: 15000,
    bonusLabel: '+34 ATK · +110 CP',
    hpFlat: 60,
    cpFlat: 110,
    atkFlat: 34,
    placementX: 28,
    placementY: 48,
    accentColor: '#9333EA',
    interactionText: 'Patung rubah giok memancarkan pendar berkah klan.',
    description: 'Ukiran batu giok berbentuk rubah berekor roh penjaga kemakmuran rumah.',
  },
  {
    id: 'furn_kolam_koi',
    name: 'Kolam Koi Miniatur',
    category: 'furnitur',
    source: 'gold_shop',
    placementSurface: 'floor',
    costGold: 22000,
    bonusLabel: '+260 HP · +140 CP · +28 ATK',
    hpFlat: 260,
    cpFlat: 140,
    atkFlat: 28,
    luckBonus: 4,
    placementX: 74,
    placementY: 82,
    accentColor: '#0284C7',
    interactionText: 'Memberi makan ikan koi miniatur yang berenang riang!',
    description: 'Kolam batu alam berair jernih dengan ikan koi emas pembawa ketenangan.',
  },

  // ── 10 FURNITUR HASIL FORGING DARI MATERIAL MONSTER ──
  {
    id: 'mfurn_meja_tulang',
    name: 'Meja Buruan Tulang & Sisik',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 1800,
    craftRecipe: [
      { materialId: 'mat_tulang_monster', count: 4 },
      { materialId: 'mat_kulit_sisik', count: 2 },
    ],
    monsterOriginLabel: 'Perburuan Monster Dasar',
    bonusLabel: '+110 HP · +18 ATK',
    hpFlat: 110,
    cpFlat: 20,
    atkFlat: 18,
    placementX: 35,
    placementY: 70,
    accentColor: '#B45309',
    interactionText: 'Menyusun peta ekspedisi berburu di atas meja tulang monster.',
    description: 'Meja kerja kokoh ditempa dari tulang raksasa dan hamparan kulit sisik monster.',
  },
  {
    id: 'mfurn_lemari_ginkotsu',
    name: 'Lemari Zirah Baja Ginkotsu',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 3200,
    craftRecipe: [
      { materialId: 'mat_besi_ginkotsu', count: 3 },
      { materialId: 'mat_tulang_monster', count: 3 },
    ],
    monsterOriginLabel: 'Bos Ginkotsu',
    bonusLabel: '+180 HP · +24 ATK',
    hpFlat: 180,
    cpFlat: 30,
    atkFlat: 24,
    placementX: 70,
    placementY: 56,
    accentColor: '#475569',
    interactionText: 'Memeriksa koleksi perlengkapan tempur di lemari baja Ginkotsu.',
    description: 'Lemari pajangan baja tempaan dari kerangka besi Ginkotsu yang nyaris tak tergores.',
  },
  {
    id: 'mfurn_layar_kyuubi',
    name: 'Layar Lipat Sutra Kitsune',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 4800,
    craftRecipe: [
      { materialId: 'mat_ekor_kitsune', count: 3 },
      { materialId: 'mat_kulit_sisik', count: 3 },
    ],
    monsterOriginLabel: 'Bos Kitsune / Kyuubi',
    bonusLabel: '+120 CP · +2% CRIT · +4 Luck',
    hpFlat: 90,
    cpFlat: 120,
    atkFlat: 22,
    critPct: 2,
    luckBonus: 4,
    placementX: 30,
    placementY: 58,
    accentColor: '#EA580C',
    interactionText: 'Api ilusi rubah menari lembut di permukaan layar sutra!',
    description: 'Partisi lipat mewah berhias tenunan bulu ekor rubah suci yang berpendar hangat.',
  },
  {
    id: 'mfurn_perapian_kagutsuchi',
    name: 'Perapian Bara Kagutsuchi',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 6400,
    craftRecipe: [
      { materialId: 'mat_myth_kagutsuchi', count: 2 },
      { materialId: 'mat_tulang_monster', count: 4 },
    ],
    monsterOriginLabel: 'Mitologi Kagutsuchi',
    bonusLabel: '+220 HP · +42 ATK · +2% CRIT',
    hpFlat: 220,
    cpFlat: 40,
    atkFlat: 42,
    critPct: 2,
    placementX: 60,
    placementY: 60,
    accentColor: '#DC2626',
    interactionText: 'Menghangatkan telapak tangan di dekat bara abadi Kagutsuchi!',
    description: 'Tungku irori batu vulkanik berisi bara suci yang tak pernah padam sepanjang musim.',
  },
  {
    id: 'mfurn_air_mancur_genbu',
    name: 'Air Mancur Giok Genbu',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 7200,
    craftRecipe: [
      { materialId: 'mat_myth_genbu', count: 2 },
      { materialId: 'mat_myth_suijin', count: 1 },
    ],
    monsterOriginLabel: 'Mitologi Genbu & Suijin',
    bonusLabel: '+340 HP · +150 CP',
    hpFlat: 340,
    cpFlat: 150,
    atkFlat: 18,
    luckBonus: 5,
    placementX: 46,
    placementY: 72,
    accentColor: '#15803D',
    interactionText: 'Gemericik air mancur giok Genbu memulihkan fokus chakra.',
    description: 'Pancuran batu giok berbentuk tempurung penjaga utara yang mengalirkan air murni.',
  },
  {
    id: 'mfurn_lentera_nue',
    name: 'Lampu Guntur Awan Nue',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 7600,
    craftRecipe: [
      { materialId: 'mat_myth_nue', count: 2 },
      { materialId: 'mat_sisik_orochi', count: 2 },
    ],
    monsterOriginLabel: 'Mitologi Nue',
    bonusLabel: '+160 CP · +36 ATK · +3% CRIT',
    hpFlat: 120,
    cpFlat: 160,
    atkFlat: 36,
    critPct: 3,
    placementX: 22,
    placementY: 66,
    accentColor: '#7C3AED',
    interactionText: 'Percikan listrik biru lembut berderak di dalam lentera Nue.',
    description: 'Lampu berdiri perunggu berisi inti petir Nue yang menyala cerah tanpa minyak.',
  },
  {
    id: 'mfurn_karpet_daitengu',
    name: 'Karpet Bulu Badai Daitengu',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 8800,
    craftRecipe: [
      { materialId: 'mat_myth_daitengu', count: 2 },
      { materialId: 'mat_myth_kamaitachi', count: 1 },
    ],
    monsterOriginLabel: 'Yokai Agung Daitengu',
    bonusLabel: '+240 HP · +44 ATK · +6 Luck',
    hpFlat: 240,
    cpFlat: 120,
    atkFlat: 44,
    critPct: 2,
    luckBonus: 6,
    placementX: 52,
    placementY: 76,
    accentColor: '#059669',
    interactionText: 'Langkah terasa seringan angin gunung di atas karpet bulu Kurohane!',
    description: 'Hamparan tenunan bulu gagak badai zamrud dengan tepian jimat gunung.',
  },
  {
    id: 'mfurn_takhta_shuten',
    name: 'Meja Pesta Sake & Kanabo Shuten',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 11800,
    craftRecipe: [
      { materialId: 'mat_myth_shuten', count: 2 },
      { materialId: 'mat_topeng_shogun', count: 2 },
    ],
    monsterOriginLabel: 'Oni Agung Shuten Doji',
    bonusLabel: '+360 HP · +64 ATK · +3% CRIT',
    hpFlat: 360,
    cpFlat: 90,
    atkFlat: 64,
    critPct: 3,
    placementX: 72,
    placementY: 72,
    accentColor: '#B91C1C',
    interactionText: 'Mengangkat cawan emas Oeyama merayakan kemenangan besar!',
    description: 'Set meja jamuan merah-hitam bertatahkan tanduk emas dan penyangga gada Kanabo.',
  },
  {
    id: 'mfurn_singgasana_yamata',
    name: 'Singgasana Sisik Yamata no Orochi',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 16500,
    craftRecipe: [
      { materialId: 'mat_elder_yamata', count: 2 },
      { materialId: 'mat_sisik_orochi', count: 3 },
    ],
    monsterOriginLabel: 'Elder Dragon Yamata',
    bonusLabel: '+460 HP · +82 ATK · +4% CRIT',
    hpFlat: 460,
    cpFlat: 180,
    atkFlat: 82,
    critPct: 4,
    luckBonus: 6,
    placementX: 50,
    placementY: 54,
    accentColor: '#4F46E5',
    interactionText: 'Duduk megah di singgasana Elder Dragon berurat petir emas!',
    description: 'Kursi kebesaran ditempa dari sisik indigo purba dan ukiran delapan kepala naga.',
  },
  {
    id: 'mfurn_altar_amatsu',
    name: 'Altar Awan Surgawi Amatsumagatsuchi',
    category: 'monster_forge',
    source: 'monster_forge',
    placementSurface: 'floor',
    costGold: 22000,
    craftRecipe: [
      { materialId: 'mat_elder_amatsu', count: 2 },
      { materialId: 'mat_elder_yamata', count: 1 },
    ],
    monsterOriginLabel: 'Elder Dragon Amatsumagatsuchi',
    bonusLabel: '+540 HP · +280 CP · +96 ATK · +10 Luck',
    hpFlat: 540,
    cpFlat: 280,
    atkFlat: 96,
    critPct: 5,
    luckBonus: 10,
    placementX: 48,
    placementY: 62,
    accentColor: '#0284C7',
    interactionText: 'Tirai awan surgawi berputar pelan menyelimuti seluruh kediaman!',
    description: 'Mahakarya pengrajin desa: altar batu pualam bercahaya badai langit Elder Dragon.',
  },
];

export const RESIDENCE_FURNITURE_BY_ID: Record<string, ResidenceFurnitureDef> =
  Object.fromEntries(RESIDENCE_FURNITURE_CATALOG.map((f) => [f.id, f]));

export function createFreshResidence(): ResidenceState {
  const presetIds = PRESET_HOME_STATION_DEFAULTS.map((p) => p.id);
  const presetPlacements: ResidenceFurniturePlacement[] = PRESET_HOME_STATION_DEFAULTS.map((p) => ({
    uid: `pl_${p.id}`,
    furnitureId: p.id,
    roomId: 'utama',
    gx: p.gx,
    gy: p.gy,
    flipped: false,
  }));
  return {
    houseTier: 0,
    ownedFurnitureIds: presetIds,
    placedFurnitureIds: presetIds,
    displayedTrophyIds: [],
    activeRoomId: 'utama',
    placements: presetPlacements,
    ownedWallpaperIds: ['wall_shoji_klasik'],
    equippedWallpaperId: 'wall_shoji_klasik',
    ownedFloorIds: ['floor_tatami_klasik'],
    equippedFloorId: 'floor_tatami_klasik',
    ownedWindowIds: ['win_pagi_desa'],
    equippedWindowId: 'win_pagi_desa',
    comfortMood: 75,
    lastComfortDay: undefined,
  };
}

export function normalizeResidence(raw?: ResidenceState): ResidenceState {
  const base = createFreshResidence();
  if (!raw) return base;
  const tier = Math.max(0, Math.min(HOUSE_TIERS.length - 1, Math.floor(raw.houseTier ?? 0)));
  const tierMeta = HOUSE_TIERS[tier] ?? HOUSE_TIERS[0];
  const presetIds = PRESET_HOME_STATION_DEFAULTS.map((p) => p.id);
  const owned = Array.from(
    new Set([...presetIds, ...(Array.isArray(raw.ownedFurnitureIds) ? raw.ownedFurnitureIds : [])])
  );
  const legacyPlaced = Array.isArray(raw.placedFurnitureIds)
    ? Array.from(new Set(raw.placedFurnitureIds)).filter((id) => owned.includes(id))
    : [];
  const trophies = Array.isArray(raw.displayedTrophyIds)
    ? Array.from(new Set(raw.displayedTrophyIds))
    : [];

  // Auto-migrate legacy placedFurnitureIds -> grid placements if placements is missing
  let placements: ResidenceFurniturePlacement[] = [];
  if (Array.isArray(raw.placements)) {
    placements = raw.placements
      .filter((p) => owned.includes(p.furnitureId) && RESIDENCE_FURNITURE_BY_ID[p.furnitureId])
      .map((p) => ({
        uid: p.uid || `pl_${p.furnitureId}`,
        furnitureId: p.furnitureId,
        roomId: tierMeta.unlockedRooms.includes(p.roomId) ? p.roomId : 'utama',
        gx: Math.max(0, Math.min(tierMeta.gridSize - 1, Math.floor(p.gx ?? 1))),
        gy: Math.max(0, Math.min(tierMeta.gridSize - 1, Math.floor(p.gy ?? 1))),
        flipped: Boolean(p.flipped),
      }));
  } else if (legacyPlaced.length > 0) {
    const defaultCoords: [number, number][] = [
      [2, 2],
      [3, 2],
      [2, 4],
      [3, 4],
      [1, 4],
      [4, 3],
      [1, 2],
      [3, 3],
    ];
    placements = legacyPlaced
      .filter((fid) => !presetIds.includes(fid))
      .map((fid, idx) => {
        const [gx, gy] = defaultCoords[idx % defaultCoords.length];
        return {
          uid: `pl_${fid}_${idx}`,
          furnitureId: fid,
          roomId: 'utama' as ResidenceRoomId,
          gx: Math.min(tierMeta.gridSize - 1, gx),
          gy: Math.min(tierMeta.gridSize - 1, gy),
          flipped: false,
        };
      });
  }

  // Ensure all 7 essential preset home stations are present in the house by default
  for (const preset of PRESET_HOME_STATION_DEFAULTS) {
    if (placements.some((p) => p.furnitureId === preset.id)) continue;
    let targetGx = Math.min(tierMeta.gridSize - 1, preset.gx);
    let targetGy = Math.min(tierMeta.gridSize - 1, preset.gy);
    const isOccupied = (gx: number, gy: number) =>
      placements.some((p) => p.roomId === 'utama' && p.gx === gx && p.gy === gy);
    if (isOccupied(targetGx, targetGy)) {
      let found = false;
      for (let gy = 0; gy < tierMeta.gridSize && !found; gy++) {
        for (let gx = 0; gx < tierMeta.gridSize && !found; gx++) {
          if (!isOccupied(gx, gy) && !(gx === 2 && gy === 3)) {
            targetGx = gx;
            targetGy = gy;
            found = true;
          }
        }
      }
    }
    placements.push({
      uid: `pl_${preset.id}`,
      furnitureId: preset.id,
      roomId: 'utama',
      gx: targetGx,
      gy: targetGy,
      flipped: false,
    });
  }

  const syncedPlacedIds = Array.from(new Set(placements.map((p) => p.furnitureId)));
  const activeRoomId: ResidenceRoomId =
    raw.activeRoomId && tierMeta.unlockedRooms.includes(raw.activeRoomId)
      ? raw.activeRoomId
      : 'utama';

  const ownedWallpaperIds = Array.from(
    new Set(['wall_shoji_klasik', ...(raw.ownedWallpaperIds ?? [])])
  );
  const ownedFloorIds = Array.from(
    new Set(['floor_tatami_klasik', ...(raw.ownedFloorIds ?? [])])
  );
  const ownedWindowIds = Array.from(
    new Set(['win_pagi_desa', ...(raw.ownedWindowIds ?? [])])
  );

  return {
    houseTier: tier,
    ownedFurnitureIds: owned,
    placedFurnitureIds: syncedPlacedIds,
    displayedTrophyIds: trophies,
    activeRoomId,
    placements,
    ownedWallpaperIds,
    equippedWallpaperId:
      raw.equippedWallpaperId && ownedWallpaperIds.includes(raw.equippedWallpaperId)
        ? raw.equippedWallpaperId
        : 'wall_shoji_klasik',
    ownedFloorIds,
    equippedFloorId:
      raw.equippedFloorId && ownedFloorIds.includes(raw.equippedFloorId)
        ? raw.equippedFloorId
        : 'floor_tatami_klasik',
    ownedWindowIds,
    equippedWindowId:
      raw.equippedWindowId && ownedWindowIds.includes(raw.equippedWindowId)
        ? raw.equippedWindowId
        : 'win_pagi_desa',
    comfortMood: Math.max(0, Math.min(100, Math.floor(raw.comfortMood ?? 75))),
    lastComfortDay: raw.lastComfortDay,
  };
}

export function computeResidenceBonuses(profile: Pick<NinjaProfile, 'residence' | 'materials'>): {
  houseTierMeta: HouseTierDef;
  hpPct: number;
  cpPct: number;
  atkPct: number;
  hpFlat: number;
  cpFlat: number;
  atkFlat: number;
  critPct: number;
  luckBonus: number;
  idleBonusPct: number;
  displayedTrophyCount: number;
  placedCount: number;
} {
  const res = normalizeResidence(profile.residence);
  const houseTierMeta = HOUSE_TIERS[res.houseTier] ?? HOUSE_TIERS[0];
  let hpFlat = 0;
  let cpFlat = 0;
  let atkFlat = 0;
  let critPct = 0;
  let luckBonus = 0;
  const uniquePlacedIds = Array.from(
    new Set((res.placements ?? []).map((p) => p.furnitureId))
  );
  for (const id of uniquePlacedIds) {
    const f = RESIDENCE_FURNITURE_BY_ID[id];
    if (!f) continue;
    hpFlat += f.hpFlat;
    cpFlat += f.cpFlat;
    atkFlat += f.atkFlat;
    critPct += f.critPct ?? 0;
    luckBonus += f.luckBonus ?? 0;
  }
  const validTrophies = res.displayedTrophyIds.filter(
    (matId) => (profile.materials?.[matId] ?? 0) > 0
  );
  const trophyBonusPct = Math.round(validTrophies.length * 1.5);
  const decorativePlacedCount = (res.placements ?? []).filter(
    (p) => !RESIDENCE_FURNITURE_BY_ID[p.furnitureId]?.isPresetStation
  ).length;
  return {
    houseTierMeta,
    hpPct: houseTierMeta.hpPct + trophyBonusPct,
    cpPct: houseTierMeta.cpPct,
    atkPct: trophyBonusPct,
    hpFlat,
    cpFlat,
    atkFlat,
    critPct,
    luckBonus,
    idleBonusPct: houseTierMeta.idleBonusPct,
    displayedTrophyCount: validTrophies.length,
    placedCount: decorativePlacedCount,
  };
}

// ============================================================
// 6. FASHION & COSMETICS — AURA SENJATA, EMOTE, GELAR EKSKLUSIF
// ============================================================

export interface WeaponAuraSkinDef {
  id: string;
  name: string;
  color: string;
  costGold: number;
  costTp: number;
  description: string;
}

export const WEAPON_AURA_SKINS: WeaponAuraSkinDef[] = [
  {
    id: 'aura_petir_biru',
    name: 'Skin Aura Kilat Biru',
    color: '#38BDF8',
    costGold: 2200,
    costTp: 30,
    description: 'Menyelimuti senjata yang dipakai dengan pendar petir biru cerah pada rig karakter.',
  },
  {
    id: 'aura_bara_crimson',
    name: 'Skin Aura Bara Crimson',
    color: '#EF4444',
    costGold: 3800,
    costTp: 45,
    description: 'Pendar api merah membara ala klan penakluk yang terlihat di desa maupun duel.',
  },
  {
    id: 'aura_sakura_senja',
    name: 'Skin Aura Kelopak Sakura',
    color: '#F472B6',
    costGold: 5400,
    costTp: 60,
    description: 'Kilau merah muda sakura yang anggun menyelimuti setiap tebasan senjata.',
  },
  {
    id: 'aura_emas_kage',
    name: 'Skin Aura Emas Kage',
    color: '#FACC15',
    costGold: 12500,
    costTp: 120,
    description: 'Cahaya keemasan bangsawan desa yang melambangkan puncak kehormatan shinobi.',
  },
  {
    id: 'aura_bayangan_ungu',
    name: 'Skin Aura Enam Alam',
    color: '#A855F7',
    costGold: 24000,
    costTp: 220,
    description: 'Aura violet dimensi terlarang yang memancarkan wibawa pemburu legendaris.',
  },
];

export interface CharacterEmoteDef {
  id: string;
  name: string;
  pose: 'idle' | 'run' | 'attack' | 'cast' | 'win';
  speechText: string;
  accentColor: string;
  costGold: number;
  costTp: number;
  description: string;
}

export const CHARACTER_EMOTES: CharacterEmoteDef[] = [
  {
    id: 'emote_hormat',
    name: 'Hormat Shinobi',
    pose: 'idle',
    speechText: 'Siap menjalankan tugas desa!',
    accentColor: '#15803D',
    costGold: 0,
    costTp: 0,
    description: 'Salam klasik shinobi yang selalu tersedia sejak hari pertama.',
  },
  {
    id: 'emote_meditasi',
    name: 'Meditasi Chakra',
    pose: 'cast',
    speechText: 'Fokuskan aliran chakra...',
    accentColor: '#0284C7',
    costGold: 1600,
    costTp: 25,
    description: 'Menyatukan segel tangan untuk memusatkan energi batin di desa.',
  },
  {
    id: 'emote_tantang',
    name: 'Kuda-Kuda Menantang',
    pose: 'attack',
    speechText: 'Tunjukkan jurus terbaikmu!',
    accentColor: '#DC2626',
    costGold: 3200,
    costTp: 40,
    description: 'Mengayunkan senjata tajam penuh semangat tempur.',
  },
  {
    id: 'emote_sorak',
    name: 'Sorak Kemenangan',
    pose: 'win',
    speechText: 'Kemenangan milik Desa Pemburu!',
    accentColor: '#D97706',
    costGold: 6400,
    costTp: 70,
    description: 'Pose selebrasi penuh wibawa setelah menaklukkan monster besar.',
  },
  {
    id: 'emote_angin',
    name: 'Langkah Angin Kilat',
    pose: 'run',
    speechText: 'Secepat hembusan badai!',
    accentColor: '#7E22CE',
    costGold: 11000,
    costTp: 110,
    description: 'Pose lari kilat memamerkan kecepatan gerak shinobi elit.',
  },
];

export interface CosmeticTitleDef {
  id: string;
  name: string;
  color: string;
  costGold: number;
  costTp: number;
  bonusText: string;
  atkPct: number;
  hpPct: number;
  goldBonusPct: number;
  description: string;
}

export const COSMETIC_TITLES: CosmeticTitleDef[] = [
  {
    id: 'ctitle_dermawan',
    name: 'Dermawan Desa',
    color: '#15803D',
    costGold: 2800,
    costTp: 30,
    bonusText: '+3% Gold Misi · +2% HP',
    atkPct: 0,
    hpPct: 2,
    goldBonusPct: 3,
    description: 'Gelar kehormatan bagi shinobi yang giat membangun Desa Pemburu.',
  },
  {
    id: 'ctitle_kolektor',
    name: 'Kolektor Pusaka',
    color: '#2563EB',
    costGold: 6500,
    costTp: 65,
    bonusText: '+3% ATK · +3% HP',
    atkPct: 3,
    hpPct: 3,
    goldBonusPct: 0,
    description: 'Dikenal memiliki koleksi busana, senjata, dan trofi monster paling lengkap.',
  },
  {
    id: 'ctitle_bayangan',
    name: 'Bayangan Agung',
    color: '#7E22CE',
    costGold: 14000,
    costTp: 130,
    bonusText: '+5% ATK · +4% HP',
    atkPct: 5,
    hpPct: 4,
    goldBonusPct: 0,
    description: 'Sosok misterius yang bergerak di balik kejayaan lima desa.',
  },
  {
    id: 'ctitle_penguasa_emas',
    name: 'Penguasa Emas Rimba',
    color: '#B45309',
    costGold: 28000,
    costTp: 200,
    bonusText: '+6% ATK · +6% HP · +8% Gold',
    atkPct: 6,
    hpPct: 6,
    goldBonusPct: 8,
    description: 'Simbol kemakmuran tertinggi yang melampaui seluruh saudagar benua.',
  },
  {
    id: 'ctitle_legenda_desa',
    name: 'Legenda Abadi Desa',
    color: '#DC2626',
    costGold: 52000,
    costTp: 360,
    bonusText: '+9% ATK · +9% HP · +10% Gold',
    atkPct: 9,
    hpPct: 9,
    goldBonusPct: 10,
    description: 'Gelar puncak prestise untuk para Kage yang telah menyempurnakan seluruh desa.',
  },
];

export function createFreshCosmetics(): CosmeticsState {
  return {
    ownedWeaponAuraIds: [],
    equippedWeaponAuraId: null,
    ownedEmoteIds: ['emote_hormat'],
    ownedCosmeticTitleIds: [],
    equippedCosmeticTitleId: null,
  };
}

export function normalizeCosmetics(raw?: CosmeticsState): CosmeticsState {
  const base = createFreshCosmetics();
  if (!raw) return base;
  const ownedAuras = Array.isArray(raw.ownedWeaponAuraIds)
    ? Array.from(new Set(raw.ownedWeaponAuraIds))
    : [];
  const ownedEmotes = Array.from(
    new Set(['emote_hormat', ...(Array.isArray(raw.ownedEmoteIds) ? raw.ownedEmoteIds : [])])
  );
  const ownedTitles = Array.isArray(raw.ownedCosmeticTitleIds)
    ? Array.from(new Set(raw.ownedCosmeticTitleIds))
    : [];
  return {
    ownedWeaponAuraIds: ownedAuras,
    equippedWeaponAuraId:
      raw.equippedWeaponAuraId && ownedAuras.includes(raw.equippedWeaponAuraId)
        ? raw.equippedWeaponAuraId
        : null,
    ownedEmoteIds: ownedEmotes,
    ownedCosmeticTitleIds: ownedTitles,
    equippedCosmeticTitleId:
      raw.equippedCosmeticTitleId && ownedTitles.includes(raw.equippedCosmeticTitleId)
        ? raw.equippedCosmeticTitleId
        : null,
  };
}

export function getEquippedWeaponAuraSkin(
  profile: Pick<NinjaProfile, 'cosmetics'>
): WeaponAuraSkinDef | null {
  const cos = normalizeCosmetics(profile.cosmetics);
  if (!cos.equippedWeaponAuraId) return null;
  return WEAPON_AURA_SKINS.find((s) => s.id === cos.equippedWeaponAuraId) ?? null;
}

export function getEquippedCosmeticTitle(
  profile: Pick<NinjaProfile, 'cosmetics'>
): CosmeticTitleDef | null {
  const cos = normalizeCosmetics(profile.cosmetics);
  if (!cos.equippedCosmeticTitleId) return null;
  return COSMETIC_TITLES.find((t) => t.id === cos.equippedCosmeticTitleId) ?? null;
}
