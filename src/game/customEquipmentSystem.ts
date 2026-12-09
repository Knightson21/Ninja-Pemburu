import { EQUIPMENT_BY_ID } from './catalog';
import { getNinjaSagaHairShopMeta } from './ninjaSagaAssetCatalog';
import type {
  ArmorStyleType,
  EquipmentDef,
  EquipmentSlot,
  GearPassiveSkill,
  GreavesVisualStyle,
  HeadgearType,
  NinjaProfile,
  VambraceVisualStyle,
  WeaponVisualStyle,
} from './types';

export type CustomDesignSlot = 'kepala' | 'badan' | 'vambrace' | 'greaves' | 'senjata';

export const SLOT_LABELS: Record<EquipmentSlot, string> = {
  kepala: 'Kepala',
  badan: 'Baju',
  vambrace: 'Vambrace',
  greaves: 'Greaves',
  senjata: 'Senjata',
  aksesori: 'Aksesori (Back Item)',
};

export const OUTLANDERS_PASSIVE_SKILLS: GearPassiveSkill[] = [
  {
    id: 'pasif_pemecah_tanduk',
    name: 'Pemecah Tanduk',
    description: '+6% Peluang Kritis & +12% Damage terhadap Monster/Boss.',
    bonusCritPct: 6,
    bonusMonsterDamagePct: 12,
  },
  {
    id: 'pasif_ketajaman_abadi',
    name: 'Ketajaman Abadi',
    description: '+11% Daya Serang Fisik & Jutsu tanpa penurunan ketajaman.',
    bonusDamagePct: 11,
  },
  {
    id: 'pasif_resonansi_elemen',
    name: 'Resonansi Elemen',
    description: '+9% Daya Serang & +14% Maks Chakra (CP).',
    bonusDamagePct: 9,
    bonusMaxCpPct: 14,
  },
  {
    id: 'pasif_zirah_pemburu',
    name: 'Zirah Pemburu',
    description: '+14% Pertahanan & +12% Maks HP.',
    bonusDefensePct: 14,
    bonusMaxHpPct: 12,
  },
  {
    id: 'pasif_langkah_kamura',
    name: 'Langkah Pemburu',
    description: '+7% Menghindar & +6% Peluang Kritis.',
    bonusDodgePct: 7,
    bonusCritPct: 6,
  },
  {
    id: 'pasif_jiwa_outlander',
    name: 'Jiwa Penempa',
    description: '+8% Daya Serang, +8% Maks HP & +8% Damage vs Monster.',
    bonusDamagePct: 8,
    bonusMaxHpPct: 8,
    bonusMonsterDamagePct: 8,
  },
];

export const OUTLANDERS_PASSIVE_BY_ID: Record<string, GearPassiveSkill> = Object.fromEntries(
  OUTLANDERS_PASSIVE_SKILLS.map((s) => [s.id, s])
);

export interface CustomForgeCatalyst {
  tier: number;
  name: string;
  subtitle: string;
  minLevel: number;
  goldCost: number;
  materials: { materialId: string; count: number }[];
  statScale: number;
  accentColor: string;
}

export const CUSTOM_FORGE_CATALYSTS: CustomForgeCatalyst[] = [
  {
    tier: 1,
    name: 'Katalis Tulang Rimba (Tier 1)',
    subtitle: 'Material Small Monster · Cocok untuk Genin & Pemburu Pemula',
    minLevel: 3,
    goldCost: 650,
    materials: [
      { materialId: 'mat_tulang_monster', count: 2 },
      { materialId: 'mat_kulit_sisik', count: 1 },
    ],
    statScale: 1.0,
    accentColor: '#D97706',
  },
  {
    tier: 2,
    name: 'Katalis Cakar Baja Kaki Biru (Tier 2)',
    subtitle: 'Material Kaki Biru / Tanduk Embun · Setara Gear Menengah',
    minLevel: 10,
    goldCost: 1850,
    materials: [
      { materialId: 'mat_besi_ginkotsu', count: 2 },
      { materialId: 'mat_tulang_monster', count: 2 },
    ],
    statScale: 1.75,
    accentColor: '#2563EB',
  },
  {
    tier: 3,
    name: 'Katalis Sutra Lembayung (Tier 3)',
    subtitle: 'Material Lembayung Sutra / Bayang Rimba · Setara Gear Chunin',
    minLevel: 18,
    goldCost: 4200,
    materials: [
      { materialId: 'mat_ekor_kitsune', count: 2 },
      { materialId: 'mat_kulit_sisik', count: 2 },
    ],
    statScale: 2.65,
    accentColor: '#DB2777',
  },
  {
    tier: 4,
    name: 'Katalis Taring Surya Guntur (Tier 4)',
    subtitle: 'Material Surya Guntur · Setara Gear Jounin Elit',
    minLevel: 26,
    goldCost: 8400,
    materials: [
      { materialId: 'mat_sisik_orochi', count: 2 },
      { materialId: 'mat_ekor_kitsune', count: 1 },
    ],
    statScale: 3.7,
    accentColor: '#0EA5E9',
  },
  {
    tier: 5,
    name: 'Katalis Inti Raja Bara (Tier 5)',
    subtitle: 'Material Raja Bara Purba · Puncak Tempa Kage Desa Pemburu',
    minLevel: 36,
    goldCost: 15500,
    materials: [
      { materialId: 'mat_topeng_shogun', count: 2 },
      { materialId: 'mat_sisik_orochi', count: 1 },
    ],
    statScale: 5.0,
    accentColor: '#DC2626',
  },
];

export const CUSTOM_HEAD_MODELS: {
  id: HeadgearType;
  name: string;
  roleNote: string;
}[] = [
  { id: 'topi_ronin', name: 'Caping Ronin Pemburu', roleNote: 'Seimbang & Hindar' },
  { id: 'topeng_anbu', name: 'Topeng ANBU Pemburu', roleNote: 'Kritis & Kecepatan' },
  { id: 'helm_samurai', name: 'Helm Kabuto Wyvern', roleNote: 'HP & Pertahanan' },
  { id: 'tudung_bayangan', name: 'Tudung Pengintai Malam', roleNote: 'Hindar & Kritis' },
  { id: 'tanduk_oni', name: 'Mahkota Tanduk Oni', roleNote: 'Serangan & Kritis' },
  { id: 'helm_tenno', name: 'Helm Aerodinamis Tenno', roleNote: 'Chakra & Kecepatan' },
  { id: 'topi_kage', name: 'Topi Agung Kage', roleNote: 'Vitalitas & Chakra' },
];

export const CUSTOM_ARMOR_MODELS: {
  id: ArmorStyleType;
  name: string;
  roleNote: string;
}[] = [
  { id: 'standar', name: 'Tunik Shinobi Kustom', roleNote: 'Ringan & Seimbang' },
  { id: 'rompi_jounin', name: 'Rompi Taktis Pemburu', roleNote: 'HP & Chakra Stabil' },
  { id: 'zirah_samurai', name: 'Zirah Pelat Wyvern', roleNote: 'HP & Pertahanan Tinggi' },
  { id: 'jubah_anbu', name: 'Mantel Pengintai ANBU', roleNote: 'Menghindar & Kecepatan' },
  { id: 'zirah_tenno', name: 'Zirah Biomekanik Tenno', roleNote: 'Chakra & Kritis Tinggi' },
  { id: 'jubah_kage', name: 'Jubah Haori Kage', roleNote: 'Serangan & Vitalitas Agung' },
  { id: 'baju_bayangan_anbu', name: 'Zirah Elit Bayangan', roleNote: 'Hindar & Kritis ANBU' },
  { id: 'jubah_akatsuki', name: 'Jubah Awan Merah', roleNote: 'Chakra Kelam & Lifesteal' },
  { id: 'kimono_kitsune', name: 'Kimono Roh Kitsune', roleNote: 'Hindar & Regenerasi CP' },
  { id: 'zirah_oni_besi', name: 'Zirah Iblis Oni Besi', roleNote: 'Pertahanan & HP Maksimal' },
  { id: 'zirah_naga_api', name: 'Zirah Sisik Naga Api', roleNote: 'Serangan Bara & Zirah' },
  { id: 'jubah_raijin', name: 'Jubah Kilat Raijin', roleNote: 'Kecepatan & Petir Agung' },
];

export const CUSTOM_VAMBRACE_MODELS: {
  id: VambraceVisualStyle;
  name: string;
  roleNote: string;
}[] = [
  { id: 'balut_kain', name: 'Balut Kain Chakra', roleNote: 'Ringan & Lincah' },
  { id: 'pelat_shinobi', name: 'Vambrace Pelat Baja', roleNote: 'Seimbang & Kokoh' },
  { id: 'cakar_wyvern', name: 'Vambrace Cakar Wyvern', roleNote: 'Serangan & Kritis Tinggi' },
  { id: 'sarung_samurai', name: 'Kote Zirah Samurai', roleNote: 'Serangan & HP' },
  { id: 'lengan_tenno', name: 'Vambrace Energi Tenno', roleNote: 'Chakra & Kecepatan' },
  { id: 'bracer_kage', name: 'Bracer Segel Kage', roleNote: 'Serangan, Kritis & CP' },
];

export const CUSTOM_GREAVES_MODELS: {
  id: GreavesVisualStyle;
  name: string;
  roleNote: string;
}[] = [
  { id: 'sandal_shinobi', name: 'Sandal Lincah Shinobi', roleNote: 'Kecepatan & Hindar' },
  { id: 'pelindung_betis', name: 'Pelindung Betis Pemburu', roleNote: 'HP & Seimbang' },
  { id: 'sepatu_cakar', name: 'Greaves Cakar Wyvern', roleNote: 'Serangan & Kecepatan' },
  { id: 'greaves_samurai', name: 'Suneate Zirah Samurai', roleNote: 'HP & Pertahanan' },
  { id: 'kaki_tenno', name: 'Greaves Kilat Tenno', roleNote: 'Kecepatan & Kritis' },
  { id: 'sepatu_kage', name: 'Greaves Agung Kage', roleNote: 'Hindar, HP & Kecepatan' },
];

export const CUSTOM_WEAPON_MODELS: {
  id: WeaponVisualStyle;
  name: string;
  roleNote: string;
}[] = [
  { id: 'katana', name: 'Katana Pemburu', roleNote: 'Seimbang & Kritis' },
  { id: 'pedang_api', name: 'Pedang Besar (Greatsword)', roleNote: 'Serangan Maksimal' },
  { id: 'belati_ganda', name: 'Belati Kembar (Dual Blades)', roleNote: 'Kecepatan & Kritis' },
  { id: 'tombak_naga', name: 'Tombak Naga (Glaive)', roleNote: 'Serangan & HP' },
  { id: 'pedang_petir', name: 'Bilah Kilat Bergigi', roleNote: 'Chakra & Kritis' },
  { id: 'sabit_gelap', name: 'Sabit Wyvern', roleNote: 'Serangan & Menghindar' },
  { id: 'kipas_raksasa', name: 'Kipas Perang Topan', roleNote: 'Serangan & Kecepatan' },
  { id: 'kunai', name: 'Kunai Tempa Elit', roleNote: 'Lincah & Kritis' },
  { id: 'cakar_besi', name: 'Cakar Baja Tekko-Kagi', roleNote: 'Kritis & Kecepatan Tinggi' },
  { id: 'shuriken_fuma', name: 'Fuma Shuriken Badai', roleNote: 'Hindar & Kritis Jarak' },
  { id: 'kusarigama', name: 'Kusarigama Rantai Roh', roleNote: 'Racun & Lifesteal' },
  { id: 'naginata', name: 'Naginata Shogun Gelap', roleNote: 'Jangkauan & Pertahanan' },
  { id: 'pedang_besar', name: 'Pedang Pemenggal Oni', roleNote: 'Serangan Berat & Stun' },
  { id: 'tongkat_bo', name: 'Tongkat Bo Naga Suci', roleNote: 'Hemat CP & Kecepatan' },
  { id: 'katana_ganda', name: 'Katana Kembar Yin-Yang', roleNote: 'Kombo Kritis & Bakar' },
  { id: 'palu_petir', name: 'Palu Guntur Raijin', roleNote: 'Hantaman Petir & Stun' },
];

export const CUSTOM_COLOR_SWATCHES = [
  { name: 'Obsidian', hex: '#1E293B' },
  { name: 'Merah Daun', hex: '#DC2626' },
  { name: 'Bara Magma', hex: '#EA580C' },
  { name: 'Emas Kage', hex: '#D97706' },
  { name: 'Safir Es', hex: '#0284C7' },
  { name: 'Zamrud Angin', hex: '#059669' },
  { name: 'Biru Kaki Biru', hex: '#2563EB' },
  { name: 'Sutra Lembayung', hex: '#DB2777' },
  { name: 'Perak Tenno', hex: '#E2E8F0' },
  { name: 'Perunggu Tua', hex: '#78350F' },
  { name: 'Cyan Plasma', hex: '#06B6D4' },
  { name: 'Kuning Petir', hex: '#FACC15' },
];

export interface CustomDesignDraft {
  name: string;
  slot: CustomDesignSlot;
  headModel: HeadgearType;
  armorModel: ArmorStyleType;
  vambraceModel: VambraceVisualStyle;
  greavesModel: GreavesVisualStyle;
  weaponModel: WeaponVisualStyle;
  primaryColor: string;
  accentColor: string;
  auraColor: string;
  catalystTier: number;
  passiveSkillId: string;
}

export function previewCustomEquipmentStats(draft: CustomDesignDraft): {
  bonusDamage: number;
  bonusMaxHp: number;
  bonusMaxCp: number;
  bonusCrit: number;
  bonusDodge: number;
  bonusSpeed: number;
  minLevel: number;
  catalyst: CustomForgeCatalyst;
  passiveSkill: GearPassiveSkill;
} {
  const catalyst =
    CUSTOM_FORGE_CATALYSTS.find((c) => c.tier === draft.catalystTier) ?? CUSTOM_FORGE_CATALYSTS[0];
  const passiveSkill =
    OUTLANDERS_PASSIVE_BY_ID[draft.passiveSkillId] ?? OUTLANDERS_PASSIVE_SKILLS[0];
  const s = catalyst.statScale;

  if (draft.slot === 'senjata') {
    const heavyBonus = draft.weaponModel === 'pedang_api' || draft.weaponModel === 'tombak_naga' ? 1.12 : 1.0;
    const speedBonus = draft.weaponModel === 'belati_ganda' || draft.weaponModel === 'kunai' ? 3 : 1;
    return {
      bonusDamage: Math.round(34 * s * heavyBonus),
      bonusMaxHp: Math.round((draft.weaponModel === 'tombak_naga' ? 48 : 18) * s),
      bonusMaxCp: Math.round((draft.weaponModel === 'pedang_petir' ? 44 : 20) * s),
      bonusCrit: Math.min(26, Math.round(4 + s * 3.5)),
      bonusDodge: draft.weaponModel === 'sabit_gelap' ? Math.round(2 + s * 1.2) : 0,
      bonusSpeed: Math.round(speedBonus + s * 1.8),
      minLevel: catalyst.minLevel,
      catalyst,
      passiveSkill,
    };
  }

  if (draft.slot === 'badan') {
    const tankBonus = draft.armorModel === 'zirah_samurai' || draft.armorModel === 'jubah_kage' ? 1.15 : 1.0;
    const dodgeBonus = draft.armorModel === 'jubah_anbu' ? 4 : draft.armorModel === 'zirah_tenno' ? 3 : 1;
    return {
      bonusDamage: Math.round((draft.armorModel === 'jubah_kage' ? 18 : 11) * s),
      bonusMaxHp: Math.round(138 * s * tankBonus),
      bonusMaxCp: Math.round((draft.armorModel === 'zirah_tenno' ? 68 : 46) * s),
      bonusCrit: draft.armorModel === 'zirah_tenno' ? Math.round(3 + s * 1.6) : Math.round(1 + s * 0.9),
      bonusDodge: Math.min(18, Math.round(dodgeBonus + s * 1.5)),
      bonusSpeed: Math.round(2 + s * 1.5),
      minLevel: catalyst.minLevel,
      catalyst,
      passiveSkill,
    };
  }

  if (draft.slot === 'kepala') {
    const critBias = draft.headModel === 'tanduk_oni' || draft.headModel === 'topeng_anbu' ? 1.2 : 1.0;
    const hpBias = draft.headModel === 'helm_samurai' || draft.headModel === 'topi_kage' ? 1.2 : 1.0;
    return {
      bonusDamage: Math.round(16 * s * critBias),
      bonusMaxHp: Math.round(78 * s * hpBias),
      bonusMaxCp: Math.round(56 * s),
      bonusCrit: Math.min(20, Math.round(3 + s * 2.4 * critBias)),
      bonusDodge: Math.min(14, Math.round(2 + s * 1.4)),
      bonusSpeed: Math.round(3 + s * 1.9),
      minLevel: catalyst.minLevel,
      catalyst,
      passiveSkill,
    };
  }

  if (draft.slot === 'vambrace') {
    const atkBias = draft.vambraceModel === 'cakar_wyvern' || draft.vambraceModel === 'bracer_kage' ? 1.18 : 1.0;
    return {
      bonusDamage: Math.round(22 * s * atkBias),
      bonusMaxHp: Math.round(58 * s),
      bonusMaxCp: Math.round((draft.vambraceModel === 'lengan_tenno' ? 54 : 38) * s),
      bonusCrit: Math.min(22, Math.round(4 + s * 2.6)),
      bonusDodge: Math.min(12, Math.round(1 + s * 1.1)),
      bonusSpeed: Math.round(3 + s * 2.0),
      minLevel: catalyst.minLevel,
      catalyst,
      passiveSkill,
    };
  }

  // greaves
  const spdBias = draft.greavesModel === 'kaki_tenno' || draft.greavesModel === 'sepatu_cakar' ? 1.2 : 1.0;
  return {
    bonusDamage: Math.round(12 * s),
    bonusMaxHp: Math.round((draft.greavesModel === 'greaves_samurai' ? 92 : 72) * s),
    bonusMaxCp: Math.round(42 * s),
    bonusCrit: Math.min(16, Math.round(2 + s * 1.8)),
    bonusDodge: Math.min(18, Math.round(4 + s * 2.1)),
    bonusSpeed: Math.round((5 + s * 2.6) * spdBias),
    minLevel: catalyst.minLevel,
    catalyst,
    passiveSkill,
  };
}

export function buildCustomEquipmentDef(
  draft: CustomDesignDraft,
  ownerGender?: 'pria' | 'wanita'
): EquipmentDef {
  const preview = previewCustomEquipmentStats(draft);
  const defaultNames: Record<EquipmentSlot, string> = {
    kepala: 'Helm Pemburu Kustom',
    badan: ownerGender === 'wanita' ? 'Zirah Kunoichi Kustom' : 'Zirah Badan Kustom',
    vambrace: 'Vambrace Pemburu Kustom',
    greaves: 'Greaves Langkah Kustom',
    senjata: 'Senjata Melee Kustom',
    aksesori: 'Aksesori Punggung Kustom',
  };
  const cleanName = draft.name.trim() || defaultNames[draft.slot];
  const id = `custom_${draft.slot}_${Date.now()}_${Math.floor(Math.random() * 999)}`;

  return {
    id,
    name: cleanName,
    slot: draft.slot,
    minLevel: preview.minLevel,
    priceGold: preview.catalyst.goldCost,
    source: 'kustom',
    bgTier: 'emas',
    allowedGender: draft.slot === 'badan' ? (ownerGender ?? 'pria') : undefined,
    isCustom: true,
    catalystTier: preview.catalyst.tier,
    createdAt: Date.now(),
    description: `Karya Atelier 5-Slot (Tier ${preview.catalyst.tier}) · Skill Pasif: ${preview.passiveSkill.name} (${preview.passiveSkill.description})`,
    bonusDamage: preview.bonusDamage,
    bonusMaxHp: preview.bonusMaxHp,
    bonusMaxCp: preview.bonusMaxCp,
    bonusCrit: preview.bonusCrit,
    bonusDodge: preview.bonusDodge,
    bonusSpeed: preview.bonusSpeed,
    visualHeadgear: draft.slot === 'kepala' ? draft.headModel : undefined,
    customArmorStyle: draft.slot === 'badan' ? draft.armorModel : undefined,
    visualVambrace: draft.slot === 'vambrace' ? draft.vambraceModel : undefined,
    visualGreaves: draft.slot === 'greaves' ? draft.greavesModel : undefined,
    visualWeapon: draft.slot === 'senjata' ? draft.weaponModel : undefined,
    visualPrimaryColor: draft.primaryColor,
    visualAccentColor: draft.accentColor,
    customAuraColor: draft.auraColor,
    passiveSkill: preview.passiveSkill,
  };
}

/**
 * Unified Equipment resolver that reads BOTH standard catalog items AND player-designed Custom Equipment.
 */
export function resolveEquipmentById(
  profile: Pick<NinjaProfile, 'customEquipments'>,
  id?: string
): EquipmentDef | undefined {
  if (!id) return undefined;
  const standard = EQUIPMENT_BY_ID[id];
  if (standard) return standard;
  return profile.customEquipments?.find((eq) => eq.id === id);
}

export interface ActiveArmorSetBonus {
  setId: string;
  setName: string;
  piecesEquipped: number;
  tier2Active: boolean;
  tier4Active: boolean;
  tier5Active: boolean;
  summary: string;
}

/**
 * Aggregates passive skill bonuses + 2-Piece, 4-Piece & Full 5-Piece Monster Armor Set bonuses across all 5 slots.
 */
export function getEquippedGearPassiveBonuses(profile: NinjaProfile): {
  damagePct: number;
  critPct: number;
  defensePct: number;
  maxHpPct: number;
  maxCpPct: number;
  dodgePct: number;
  monsterDamagePct: number;
  burnChancePct: number;
  poisonChancePct: number;
  stunChancePct: number;
  lifestealPct: number;
  hpRegenPerTurnPct: number;
  cpRegenPerTurnPct: number;
  cpCostDiscountPct: number;
  activeSkills: GearPassiveSkill[];
  activeSetBonuses: ActiveArmorSetBonus[];
} {
  // Classic Ninja Saga 3-slot equipment (Baju + Senjata + Aksesori Back Item) + equipped special Headgear
  const slots = [profile.equipped.badan, profile.equipped.senjata, profile.equipped.aksesori];
  let damagePct = 0;
  let critPct = 0;
  let defensePct = 0;
  let maxHpPct = 0;
  let maxCpPct = 0;
  let dodgePct = 0;
  let monsterDamagePct = 0;
  let burnChancePct = 0;
  let poisonChancePct = 0;
  let stunChancePct = 0;
  let lifestealPct = 0;
  let hpRegenPerTurnPct = 0;
  let cpRegenPerTurnPct = 0;
  let cpCostDiscountPct = 0;
  const activeSkills: GearPassiveSkill[] = [];
  const setCounts: Record<string, { name: string; count: number }> = {};

  const applyPassive = (p: GearPassiveSkill) => {
    damagePct += p.bonusDamagePct ?? 0;
    critPct += p.bonusCritPct ?? 0;
    defensePct += p.bonusDefensePct ?? 0;
    maxHpPct += p.bonusMaxHpPct ?? 0;
    maxCpPct += p.bonusMaxCpPct ?? 0;
    dodgePct += p.bonusDodgePct ?? 0;
    monsterDamagePct += p.bonusMonsterDamagePct ?? 0;
    burnChancePct += p.burnChancePct ?? 0;
    poisonChancePct += p.poisonChancePct ?? 0;
    stunChancePct += p.stunChancePct ?? 0;
    lifestealPct += p.lifestealPct ?? 0;
    hpRegenPerTurnPct += p.hpRegenPerTurnPct ?? 0;
    cpRegenPerTurnPct += p.cpRegenPerTurnPct ?? 0;
    cpCostDiscountPct += p.cpCostDiscountPct ?? 0;
    activeSkills.push(p);
  };

  for (const id of slots) {
    const eq = resolveEquipmentById(profile, id);
    if (!eq) continue;
    if (eq.passiveSkill) {
      applyPassive(eq.passiveSkill);
    }
    if (eq.armorSetId) {
      if (!setCounts[eq.armorSetId]) {
        setCounts[eq.armorSetId] = { name: eq.armorSetName ?? eq.armorSetId, count: 0 };
      }
      setCounts[eq.armorSetId].count += 1;
    }
  }

  // Also include equipped special Ninja Saga headgear passive (e.g., 6-frame animated gold headgear)
  const hairMeta = getNinjaSagaHairShopMeta(profile.appearance.ninjaSagaHairId);
  if (hairMeta?.passiveSkill) {
    applyPassive(hairMeta.passiveSkill);
  }

  const activeSetBonuses: ActiveArmorSetBonus[] = [];
  for (const [setId, info] of Object.entries(setCounts)) {
    if (info.count >= 2) {
      const tier2Active = info.count >= 2;
      const tier3Active = info.count >= 3;
      const tier4Active = info.count >= 4;
      const tier5Active = info.count >= 5;
      if (tier2Active) {
        maxHpPct += 10;
        damagePct += 8;
      }
      if (tier3Active) {
        monsterDamagePct += 14;
        critPct += 7;
        defensePct += 10;
      }
      if (tier4Active) {
        monsterDamagePct += 15;
        critPct += 8;
        defensePct += 12;
      }
      if (tier5Active) {
        maxCpPct += 12;
        dodgePct += 6;
        monsterDamagePct += 10;
      }
      activeSetBonuses.push({
        setId,
        setName: info.name,
        piecesEquipped: info.count,
        tier2Active,
        tier4Active,
        tier5Active,
        summary: tier5Active
          ? '5-Set Penuh (+10% HP, +8% ATK, +22% DEF, +15% Crit, +12% CP, +6% Hindar, +39% vs Monster)'
          : tier4Active
          ? '4-Set (+10% HP, +8% ATK, +29% vs Monster, +15% Crit, +22% DEF)'
          : tier3Active
          ? '3-Set Penuh (+10% Maks HP, +8% ATK, +14% vs Monster, +7% CRIT, +10% DEF)'
          : '2-Set Aktif (+10% Maks HP & +8% ATK)',
      });
    }
  }

  return {
    damagePct,
    critPct,
    defensePct,
    maxHpPct,
    maxCpPct,
    dodgePct,
    monsterDamagePct,
    burnChancePct: Math.min(60, burnChancePct),
    poisonChancePct: Math.min(60, poisonChancePct),
    stunChancePct: Math.min(45, stunChancePct),
    lifestealPct: Math.min(35, lifestealPct),
    hpRegenPerTurnPct: Math.min(18, hpRegenPerTurnPct),
    cpRegenPerTurnPct: Math.min(20, cpRegenPerTurnPct),
    cpCostDiscountPct: Math.min(40, cpCostDiscountPct),
    activeSkills,
    activeSetBonuses,
  };
}
