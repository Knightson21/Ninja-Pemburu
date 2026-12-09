import type {
  ActiveOnsenBuff,
  ActiveRamenBuff,
  HerbGardenPlotState,
  NinjaProfile,
  VillageLifeState,
} from './types';

// ============================================================
// HELPER TANGGAL HARIAN & MINGGUAN
// ============================================================

export function getLocalDayKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getVillageEventCycleKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  const dayIndex = Math.floor(d.getTime() / (1000 * 60 * 60 * 24 * 3));
  return `ev_${dayIndex}`;
}

// ============================================================
// 1. PEMANDIAN ONSEN (BUFF HARIAN & PEMULIHAN)
// ============================================================

export interface OnsenBathDef {
  id: string;
  name: string;
  subtitle: string;
  costGold: number;
  costTp: number;
  isFreeDaily: boolean;
  battlesDuration: number;
  defPct: number;
  xpPct: number;
  hpRegenPct: number;
  cpRegenPct: number;
  accentColor: string;
  description: string;
}

export const ONSEN_BATH_CATALOG: OnsenBathDef[] = [
  {
    id: 'onsen_mata_air',
    name: 'Kolam Mata Air Hangat',
    subtitle: 'Gratis 1x Setiap Hari',
    costGold: 0,
    costTp: 0,
    isFreeDaily: true,
    battlesDuration: 3,
    defPct: 8,
    xpPct: 10,
    hpRegenPct: 3,
    cpRegenPct: 3,
    accentColor: '#0284C7',
    description:
      'Berendam di kolam bambu alami untuk memulihkan kelelahan tempur dan menyegarkan aliran chakra.',
  },
  {
    id: 'onsen_sakura',
    name: 'Pemandian Kelopak Sakura',
    subtitle: 'Rendaman Herbal Aromatik',
    costGold: 950,
    costTp: 0,
    isFreeDaily: false,
    battlesDuration: 5,
    defPct: 14,
    xpPct: 16,
    hpRegenPct: 5,
    cpRegenPct: 5,
    accentColor: '#DB2777',
    description:
      'Air mineral hangat bertabur kelopak sakura dan daun obat yang mempercepat regenerasi selama 5 pertempuran.',
  },
  {
    id: 'onsen_urat_bumi',
    name: 'Kolam Urat Bumi Kage',
    subtitle: 'Rendaman Suci Tingkat Agung',
    costGold: 2400,
    costTp: 18,
    isFreeDaily: false,
    battlesDuration: 6,
    defPct: 22,
    xpPct: 24,
    hpRegenPct: 7,
    cpRegenPct: 8,
    accentColor: '#D97706',
    description:
      'Mata air panas alami yang dialiri energi Urat Bumi desa. Memberikan ketahanan luar biasa dan bonus XP tinggi.',
  },
];

// ============================================================
// 2. KEDAI RAMEN SHINOBI (MAKANAN BUFF TEMPUR)
// ============================================================

export interface RamenMealDef {
  id: string;
  name: string;
  subtitle: string;
  costGold: number;
  ingredientMaterialId?: string;
  ingredientCount?: number;
  battlesDuration: number;
  atkPct: number;
  critPct: number;
  hpPct: number;
  monsterDmgPct: number;
  luckBonus: number;
  accentColor: string;
  description: string;
}

export const RAMEN_MENU_CATALOG: RamenMealDef[] = [
  {
    id: 'ramen_miso',
    name: 'Ramen Miso Klasik',
    subtitle: 'Hangat & Mengenyangkan',
    costGold: 420,
    battlesDuration: 3,
    atkPct: 8,
    critPct: 4,
    hpPct: 6,
    monsterDmgPct: 0,
    luckBonus: 4,
    accentColor: '#D97706',
    description: 'Kaldu miso gurih dengan narutomaki dan irisan daun bawang favorit para Genin.',
  },
  {
    id: 'dango_tiga_warna',
    name: 'Dango Tiga Warna & Teh Hijau',
    subtitle: 'Camilan Keberuntungan',
    costGold: 560,
    battlesDuration: 4,
    atkPct: 4,
    critPct: 8,
    hpPct: 5,
    monsterDmgPct: 0,
    luckBonus: 14,
    accentColor: '#EC4899',
    description: 'Manis kenyal untuk meningkatkan fokus kritis dan keberuntungan drop material.',
  },
  {
    id: 'ramen_tonkotsu_pedas',
    name: 'Ramen Tonkotsu Bara Pedas',
    subtitle: 'Api Semangat Tempur',
    costGold: 1150,
    battlesDuration: 4,
    atkPct: 14,
    critPct: 7,
    hpPct: 10,
    monsterDmgPct: 8,
    luckBonus: 6,
    accentColor: '#DC2626',
    description: 'Minyak cabai merah spesial Kedai Ichiraku yang membakar daya serang di medan tempur.',
  },
  {
    id: 'ramen_chashu_kage',
    name: 'Ramen Chashu Spesial Kage',
    subtitle: 'Porsi Jumbo Penuh Gizi',
    costGold: 2100,
    battlesDuration: 5,
    atkPct: 18,
    critPct: 10,
    hpPct: 16,
    monsterDmgPct: 12,
    luckBonus: 10,
    accentColor: '#B45309',
    description: 'Tumpukan daging chashu panggang lembut, telur setengah matang, dan kaldu tulang 12 jam.',
  },
  {
    id: 'bento_pemburu_naga',
    name: 'Bento Pemburu Monster',
    subtitle: 'Racikan Khusus Balai Perburuan',
    costGold: 1800,
    ingredientMaterialId: 'mat_tulang_monster',
    ingredientCount: 2,
    battlesDuration: 5,
    atkPct: 15,
    critPct: 11,
    hpPct: 12,
    monsterDmgPct: 22,
    luckBonus: 16,
    accentColor: '#15803D',
    description: 'Daging panggang kaldu monster yang dirancang khusus untuk menghancurkan bos raksasa.',
  },
  {
    id: 'ramen_elder_dragon',
    name: 'Sup Kaldu Surgawi Elder Dragon',
    subtitle: 'Hidangan Legendaris Desa',
    costGold: 3600,
    ingredientMaterialId: 'mat_kulit_sisik',
    ingredientCount: 3,
    battlesDuration: 6,
    atkPct: 24,
    critPct: 14,
    hpPct: 20,
    monsterDmgPct: 26,
    luckBonus: 22,
    accentColor: '#7E22CE',
    description: 'Resep rahasia koki desa memakai rempah langka; puncak kekuatan tempur & keberuntungan drop.',
  },
];

// ============================================================
// 3. KEBUN HERBAL & KOLAM KOI
// ============================================================

export interface HerbSeedDef {
  id: string;
  name: string;
  costGold: number;
  growDurationSec: number;
  harvestConsumableId: string;
  harvestCountMin: number;
  harvestCountMax: number;
  bonusGold: number;
  accentColor: string;
  description: string;
}

export const HERB_SEED_CATALOG: HerbSeedDef[] = [
  {
    id: 'seed_daun_sembuh',
    name: 'Benih Daun Penyembuh',
    costGold: 75,
    growDurationSec: 180, // 3 menit (atau dipercepat 2 battle)
    harvestConsumableId: 'pot_hp_kecil',
    harvestCountMin: 2,
    harvestCountMax: 3,
    bonusGold: 30,
    accentColor: '#16A34A',
    description: 'Tumbuh cepat (3 mnt). Panen menghasilkan 2–3 Ramuan Pemulih Kecil.',
  },
  {
    id: 'seed_akar_chakra',
    name: 'Benih Akar Chakra Biru',
    costGold: 110,
    growDurationSec: 240, // 4 menit
    harvestConsumableId: 'pot_cp_kecil',
    harvestCountMin: 2,
    harvestCountMax: 3,
    bonusGold: 45,
    accentColor: '#0284C7',
    description: 'Menyerap embun pagi (4 mnt). Panen menghasilkan 2–3 Gulungan Cakra Kecil.',
  },
  {
    id: 'seed_kelopak_penawar',
    name: 'Benih Kelopak Penawar',
    costGold: 180,
    growDurationSec: 300, // 5 menit
    harvestConsumableId: 'pot_penawar',
    harvestCountMin: 2,
    harvestCountMax: 3,
    bonusGold: 60,
    accentColor: '#9333EA',
    description: 'Herbal langka penangkal racun & bakar (5 mnt). Panen 2–3 Pil Penawar Status.',
  },
  {
    id: 'seed_teratai_kehidupan',
    name: 'Benih Teratai Kehidupan',
    costGold: 380,
    growDurationSec: 480, // 8 menit
    harvestConsumableId: 'pot_hp_sedang',
    harvestCountMin: 2,
    harvestCountMax: 3,
    bonusGold: 120,
    accentColor: '#E11D48',
    description: 'Teratai merah berkualitas tinggi (8 mnt). Panen 2–3 Ramuan Pemulih Sedang.',
  },
  {
    id: 'seed_anggrek_kage',
    name: 'Benih Anggrek Chakra Agung',
    costGold: 680,
    growDurationSec: 660, // 11 menit
    harvestConsumableId: 'pot_cp_besar',
    harvestCountMin: 2,
    harvestCountMax: 3,
    bonusGold: 220,
    accentColor: '#D97706',
    description: 'Bunga puncak kebun shinobi (11 mnt). Panen 2–3 Gulungan Cakra Agung.',
  },
];

export const GARDEN_PLOT_UNLOCK_COSTS: Record<number, number> = {
  4: 1800,
  5: 4800,
  6: 11500,
};

export interface KoiTierDef {
  tier: number;
  name: string;
  upgradeGold: number;
  upgradeTp: number;
  feedCostGold: number;
  luckBonus: number;
  harvestGold: number;
  harvestTp: number;
  harvestCooldownSec: number;
  accentColor: string;
  description: string;
}

export const KOI_TIER_CATALOG: KoiTierDef[] = [
  {
    tier: 0,
    name: 'Koi Kohaku (Merah Putih)',
    upgradeGold: 0,
    upgradeTp: 0,
    feedCostGold: 120,
    luckBonus: 4,
    harvestGold: 280,
    harvestTp: 6,
    harvestCooldownSec: 600, // 10 mnt
    accentColor: '#EF4444',
    description: 'Kolam koi jernih yang memberi ketenangan batin (+4 Keberuntungan) dan panen berkala.',
  },
  {
    tier: 1,
    name: 'Koi Sanke Tiga Corak',
    upgradeGold: 2600,
    upgradeTp: 16,
    feedCostGold: 240,
    luckBonus: 9,
    harvestGold: 620,
    harvestTp: 14,
    harvestCooldownSec: 540,
    accentColor: '#F59E0B',
    description: 'Ikan koi pilihan bangsawan desa (+9 Keberuntungan) dengan hasil Sisik Koi lebih bernilai.',
  },
  {
    tier: 2,
    name: 'Koi Emas Kinrin',
    upgradeGold: 7800,
    upgradeTp: 38,
    feedCostGold: 420,
    luckBonus: 16,
    harvestGold: 1350,
    harvestTp: 26,
    harvestCooldownSec: 480,
    accentColor: '#EAB308',
    description: 'Sisik berkilau emas murni (+16 Keberuntungan) yang dicari kolektor dan pengrajin rumah.',
  },
  {
    tier: 3,
    name: 'Koi Naga Gerbang Air Terjun',
    upgradeGold: 19500,
    upgradeTp: 75,
    feedCostGold: 680,
    luckBonus: 24,
    harvestGold: 2600,
    harvestTp: 45,
    harvestCooldownSec: 420,
    accentColor: '#0EA5E9',
    description: 'Koi mistis yang hampir menjelma naga (+24 Keberuntungan) serta berkah panen melimpah.',
  },
];

// ============================================================
// 4. PEDAGANG KELILING & PAPAN PENGUMUMAN EVENT DESA
// ============================================================

export interface TravelingMerchantOffer {
  id: string;
  name: string;
  subtitle: string;
  costGold: number;
  costTp: number;
  rewardKind: 'material' | 'consumable' | 'scroll' | 'tp_bundle';
  itemId?: string;
  count: number;
  accentColor: string;
  rarityLabel: string;
}

const MERCHANT_OFFER_POOL: TravelingMerchantOffer[] = [
  {
    id: 'merch_elixir_pack',
    name: 'Paket 4x Eliksir Kehidupan Agung',
    subtitle: 'Diskon 30% dari harga Toko',
    costGold: 1260,
    costTp: 0,
    rewardKind: 'consumable',
    itemId: 'pot_hp_besar',
    count: 4,
    accentColor: '#16A34A',
    rarityLabel: 'Stok Harian',
  },
  {
    id: 'merch_chakra_pack',
    name: 'Paket 4x Gulungan Cakra Agung',
    subtitle: 'Stok darurat ekspedisi bos',
    costGold: 740,
    costTp: 0,
    rewardKind: 'consumable',
    itemId: 'pot_cp_besar',
    count: 4,
    accentColor: '#0284C7',
    rarityLabel: 'Stok Harian',
  },
  {
    id: 'merch_scroll_secret',
    name: 'Gulungan Rahasia Kinjutsu (2x)',
    subtitle: 'Barang langka dari Negeri Kabut',
    costGold: 3200,
    costTp: 15,
    rewardKind: 'scroll',
    count: 2,
    accentColor: '#9333EA',
    rarityLabel: 'Langka',
  },
  {
    id: 'merch_mat_tulang',
    name: 'Bungkusan Tulang Monster (5x)',
    subtitle: 'Bahan tempa furnitur & bento',
    costGold: 1600,
    costTp: 0,
    rewardKind: 'material',
    itemId: 'mat_tulang_monster',
    count: 5,
    accentColor: '#B45309',
    rarityLabel: 'Bahan Tempa',
  },
  {
    id: 'merch_mat_sisik',
    name: 'Kulit Sisik Monster Pilihan (4x)',
    subtitle: 'Bahan zirah & sup Elder Dragon',
    costGold: 2200,
    costTp: 0,
    rewardKind: 'material',
    itemId: 'mat_kulit_sisik',
    count: 4,
    accentColor: '#0D9488',
    rarityLabel: 'Bahan Tempa',
  },
  {
    id: 'merch_mat_kitsune',
    name: 'Bulu Ekor Kitsune Suci (2x)',
    subtitle: 'Material bos eksklusif',
    costGold: 4600,
    costTp: 20,
    rewardKind: 'material',
    itemId: 'mat_ekor_kitsune',
    count: 2,
    accentColor: '#EA580C',
    rarityLabel: 'Epik',
  },
  {
    id: 'merch_mat_orochi',
    name: 'Sisik Gelap Orochi (2x)',
    subtitle: 'Material tempa rumah & senjata',
    costGold: 5200,
    costTp: 22,
    rewardKind: 'material',
    itemId: 'mat_sisik_orochi',
    count: 2,
    accentColor: '#7C3AED',
    rarityLabel: 'Epik',
  },
  {
    id: 'merch_mat_daitengu',
    name: 'Bulu Badai Daitengu (1x)',
    subtitle: 'Material Mitologi Jepang',
    costGold: 6400,
    costTp: 28,
    rewardKind: 'material',
    itemId: 'mat_myth_daitengu',
    count: 1,
    accentColor: '#059669',
    rarityLabel: 'Mitologi',
  },
  {
    id: 'merch_tp_scroll',
    name: 'Kitab Latihan Bakat (+45 TP)',
    subtitle: 'Tukar Gold menjadi TP cepat',
    costGold: 3800,
    costTp: 0,
    rewardKind: 'tp_bundle',
    count: 45,
    accentColor: '#2563EB',
    rarityLabel: 'Eksklusif',
  },
];

export function getMerchantOffersForSeed(
  dayKey: string,
  refreshCount: number
): TravelingMerchantOffer[] {
  let hash = 17;
  const seedStr = `${dayKey}_${refreshCount}`;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 100000;
  }
  const indices: number[] = [];
  let cursor = hash % MERCHANT_OFFER_POOL.length;
  while (indices.length < 5) {
    if (!indices.includes(cursor)) indices.push(cursor);
    cursor = (cursor + 2) % MERCHANT_OFFER_POOL.length;
  }
  return indices.map((idx) => MERCHANT_OFFER_POOL[idx]);
}

export interface VillageEventMilestone {
  id: string;
  label: string;
  metric: 'battlesWon' | 'bossesSlain' | 'herbsHarvested' | 'goldSpentVillage';
  target: number;
  rewardGold: number;
  rewardTp: number;
  rewardScrolls?: number;
}

export interface VillageEventDef {
  id: string;
  title: string;
  subtitle: string;
  themeColor: string;
  lore: string;
  milestones: VillageEventMilestone[];
}

export const VILLAGE_EVENT_CATALOG: VillageEventDef[] = [
  {
    id: 'festival_pemburu',
    title: 'Festival Pemburu & Panen Musim Semi',
    subtitle: 'Event Rotasi Desa · Aktif Sekarang',
    themeColor: '#D97706',
    lore: 'Tetua Desa mengundang seluruh shinobi untuk berburu monster, merawat kebun herbal, dan menghidupkan pasar desa.',
    milestones: [
      {
        id: 'ev_m_battles_3',
        label: 'Menangkan 3 Pertempuran Misi / Cerita / Duel',
        metric: 'battlesWon',
        target: 3,
        rewardGold: 1200,
        rewardTp: 20,
      },
      {
        id: 'ev_m_boss_2',
        label: 'Tumbangkan 2 Bos di Balai Perburuan',
        metric: 'bossesSlain',
        target: 2,
        rewardGold: 2600,
        rewardTp: 38,
        rewardScrolls: 1,
      },
      {
        id: 'ev_m_herbs_2',
        label: 'Panen 2 Kali dari Kebun Herbal atau Kolam Koi',
        metric: 'herbsHarvested',
        target: 2,
        rewardGold: 1400,
        rewardTp: 24,
      },
      {
        id: 'ev_m_spend_3000',
        label: 'Belanjakan 3.000 Gold di Fasilitas Desa',
        metric: 'goldSpentVillage',
        target: 3000,
        rewardGold: 1800,
        rewardTp: 45,
        rewardScrolls: 1,
      },
    ],
  },
  {
    id: 'pekan_kuliner_onsen',
    title: 'Pekan Onsen, Ramen & Ketangguhan Klan',
    subtitle: 'Event Rotasi Desa · Aktif Sekarang',
    themeColor: '#C13020',
    lore: 'Perkuat stamina dengan kuliner desa dan rendaman air panas sebelum menghadapi ancaman Yokai Agung!',
    milestones: [
      {
        id: 'ev2_m_battles_5',
        label: 'Menangkan 5 Pertempuran Apa Saja',
        metric: 'battlesWon',
        target: 5,
        rewardGold: 1900,
        rewardTp: 30,
      },
      {
        id: 'ev2_m_boss_3',
        label: 'Kalahkan 3 Bos Monster',
        metric: 'bossesSlain',
        target: 3,
        rewardGold: 3600,
        rewardTp: 52,
        rewardScrolls: 1,
      },
      {
        id: 'ev2_m_herbs_3',
        label: 'Panen 3 Kali di Kebun Herbal / Kolam Koi',
        metric: 'herbsHarvested',
        target: 3,
        rewardGold: 1800,
        rewardTp: 32,
      },
      {
        id: 'ev2_m_spend_5000',
        label: 'Investasikan 5.000 Gold di Desa / Rumah',
        metric: 'goldSpentVillage',
        target: 5000,
        rewardGold: 2500,
        rewardTp: 60,
        rewardScrolls: 2,
      },
    ],
  },
];

export function getActiveVillageEvent(nowMs: number = Date.now()): VillageEventDef {
  const cycleNum = Math.floor(nowMs / (1000 * 60 * 60 * 24 * 3));
  return VILLAGE_EVENT_CATALOG[cycleNum % VILLAGE_EVENT_CATALOG.length];
}

// ============================================================
// NORMALISASI STATE & AGREGASI BONUS
// ============================================================

export function createFreshVillageLife(nowMs: number = Date.now()): VillageLifeState {
  return {
    onsen: {
      lastFreeSoakDay: null,
      totalSoaks: 0,
      activeBuff: null,
    },
    ramen: {
      mealsEaten: 0,
      activeBuff: null,
    },
    garden: {
      unlockedPlots: 3,
      plots: [0, 1, 2].map((idx) => ({
        plotIndex: idx,
        seedId: null,
        plantedAt: 0,
        growthBonusSec: 0,
      })),
      totalHarvested: 0,
      koiPond: {
        tier: 0,
        feedCount: 0,
        lastHarvestAt: 0,
        totalScalesHarvested: 0,
      },
    },
    merchant: {
      dayKey: getLocalDayKey(nowMs),
      refreshCount: 0,
      purchasedOfferIds: [],
    },
    events: {
      eventCycleKey: getVillageEventCycleKey(nowMs),
      progress: {
        battlesWon: 0,
        bossesSlain: 0,
        herbsHarvested: 0,
        goldSpentVillage: 0,
      },
      claimedMilestoneIds: [],
    },
  };
}

export function normalizeVillageLife(
  raw?: VillageLifeState,
  nowMs: number = Date.now()
): VillageLifeState {
  const base = createFreshVillageLife(nowMs);
  if (!raw) return base;

  const today = getLocalDayKey(nowMs);
  const currentCycle = getVillageEventCycleKey(nowMs);

  const unlockedPlots = Math.max(3, Math.min(6, Math.floor(raw.garden?.unlockedPlots ?? 3)));
  const plots: HerbGardenPlotState[] = [];
  for (let i = 0; i < unlockedPlots; i++) {
    const existing = raw.garden?.plots?.find((p) => p.plotIndex === i);
    plots.push(
      existing
        ? {
            plotIndex: i,
            seedId: existing.seedId ?? null,
            plantedAt: existing.plantedAt ?? 0,
            growthBonusSec: Math.max(0, Math.floor(existing.growthBonusSec ?? 0)),
          }
        : { plotIndex: i, seedId: null, plantedAt: 0, growthBonusSec: 0 }
    );
  }

  const sameMerchantDay = raw.merchant?.dayKey === today;
  const sameEventCycle = raw.events?.eventCycleKey === currentCycle;

  return {
    onsen: {
      lastFreeSoakDay: raw.onsen?.lastFreeSoakDay ?? null,
      totalSoaks: Math.max(0, Math.floor(raw.onsen?.totalSoaks ?? 0)),
      activeBuff:
        raw.onsen?.activeBuff && raw.onsen.activeBuff.remainingBattles > 0
          ? raw.onsen.activeBuff
          : null,
    },
    ramen: {
      mealsEaten: Math.max(0, Math.floor(raw.ramen?.mealsEaten ?? 0)),
      activeBuff:
        raw.ramen?.activeBuff && raw.ramen.activeBuff.remainingBattles > 0
          ? raw.ramen.activeBuff
          : null,
    },
    garden: {
      unlockedPlots,
      plots,
      totalHarvested: Math.max(0, Math.floor(raw.garden?.totalHarvested ?? 0)),
      koiPond: {
        tier: Math.max(0, Math.min(KOI_TIER_CATALOG.length - 1, Math.floor(raw.garden?.koiPond?.tier ?? 0))),
        feedCount: Math.max(0, Math.floor(raw.garden?.koiPond?.feedCount ?? 0)),
        lastHarvestAt: Math.max(0, Math.floor(raw.garden?.koiPond?.lastHarvestAt ?? 0)),
        totalScalesHarvested: Math.max(0, Math.floor(raw.garden?.koiPond?.totalScalesHarvested ?? 0)),
      },
    },
    merchant: sameMerchantDay
      ? {
          dayKey: today,
          refreshCount: Math.max(0, Math.floor(raw.merchant?.refreshCount ?? 0)),
          purchasedOfferIds: Array.isArray(raw.merchant?.purchasedOfferIds)
            ? raw.merchant.purchasedOfferIds
            : [],
        }
      : base.merchant,
    events: sameEventCycle
      ? {
          eventCycleKey: currentCycle,
          progress: {
            battlesWon: Math.max(0, Math.floor(raw.events?.progress?.battlesWon ?? 0)),
            bossesSlain: Math.max(0, Math.floor(raw.events?.progress?.bossesSlain ?? 0)),
            herbsHarvested: Math.max(0, Math.floor(raw.events?.progress?.herbsHarvested ?? 0)),
            goldSpentVillage: Math.max(0, Math.floor(raw.events?.progress?.goldSpentVillage ?? 0)),
          },
          claimedMilestoneIds: Array.isArray(raw.events?.claimedMilestoneIds)
            ? raw.events.claimedMilestoneIds
            : [],
        }
      : base.events,
  };
}

export function getHerbPlotGrowthStatus(
  plot: HerbGardenPlotState,
  nowMs: number = Date.now()
): {
  seed: HerbSeedDef | null;
  elapsedSec: number;
  remainingSec: number;
  progressPct: number;
  ready: boolean;
} {
  if (!plot.seedId) {
    return { seed: null, elapsedSec: 0, remainingSec: 0, progressPct: 0, ready: false };
  }
  const seed = HERB_SEED_CATALOG.find((s) => s.id === plot.seedId) ?? null;
  if (!seed) {
    return { seed: null, elapsedSec: 0, remainingSec: 0, progressPct: 0, ready: false };
  }
  const realElapsed = Math.max(0, Math.floor((nowMs - plot.plantedAt) / 1000));
  const elapsedSec = realElapsed + (plot.growthBonusSec ?? 0);
  const remainingSec = Math.max(0, seed.growDurationSec - elapsedSec);
  const progressPct = Math.min(100, Math.round((elapsedSec / seed.growDurationSec) * 100));
  return {
    seed,
    elapsedSec,
    remainingSec,
    progressPct,
    ready: remainingSec <= 0,
  };
}

export function computeVillageLifeCombatBonuses(
  profile: Pick<NinjaProfile, 'villageLife'>
): {
  onsenBuff: ActiveOnsenBuff | null;
  ramenBuff: ActiveRamenBuff | null;
  atkPct: number;
  defPct: number;
  hpPct: number;
  critPct: number;
  hpRegenPct: number;
  cpRegenPct: number;
  xpPct: number;
  monsterDmgPct: number;
  luckBonus: number;
} {
  const life = normalizeVillageLife(profile.villageLife);
  const onsen = life.onsen.activeBuff;
  const ramen = life.ramen.activeBuff;
  const koiMeta = KOI_TIER_CATALOG[life.garden.koiPond.tier] ?? KOI_TIER_CATALOG[0];

  return {
    onsenBuff: onsen,
    ramenBuff: ramen,
    atkPct: ramen?.atkPct ?? 0,
    defPct: onsen?.defPct ?? 0,
    hpPct: ramen?.hpPct ?? 0,
    critPct: ramen?.critPct ?? 0,
    hpRegenPct: onsen?.hpRegenPct ?? 0,
    cpRegenPct: onsen?.cpRegenPct ?? 0,
    xpPct: onsen?.xpPct ?? 0,
    monsterDmgPct: ramen?.monsterDmgPct ?? 0,
    luckBonus: (ramen?.luckBonus ?? 0) + koiMeta.luckBonus,
  };
}

/**
 * Helper dipanggil setelah menang pertempuran:
 * 1) Mengurangi sisa duel buff Onsen & Ramen sebesar 1
 * 2) Mempercepat pertumbuhan tanaman Kebun Herbal (+90 detik per duel)
 * 3) Menambah progres Papan Event Desa (battlesWon & bossesSlain)
 */
export function advanceVillageLifeAfterBattle(
  profile: NinjaProfile,
  opts: { isBoss: boolean }
): NinjaProfile {
  const life = normalizeVillageLife(profile.villageLife);

  const nextOnsenBuff =
    life.onsen.activeBuff && life.onsen.activeBuff.remainingBattles > 1
      ? {
          ...life.onsen.activeBuff,
          remainingBattles: life.onsen.activeBuff.remainingBattles - 1,
        }
      : null;

  const nextRamenBuff =
    life.ramen.activeBuff && life.ramen.activeBuff.remainingBattles > 1
      ? {
          ...life.ramen.activeBuff,
          remainingBattles: life.ramen.activeBuff.remainingBattles - 1,
        }
      : null;

  const nextPlots = life.garden.plots.map((p) =>
    p.seedId ? { ...p, growthBonusSec: (p.growthBonusSec ?? 0) + 90 } : p
  );

  return {
    ...profile,
    villageLife: {
      ...life,
      onsen: {
        ...life.onsen,
        activeBuff: nextOnsenBuff,
      },
      ramen: {
        ...life.ramen,
        activeBuff: nextRamenBuff,
      },
      garden: {
        ...life.garden,
        plots: nextPlots,
      },
      events: {
        ...life.events,
        progress: {
          ...life.events.progress,
          battlesWon: life.events.progress.battlesWon + 1,
          bossesSlain: life.events.progress.bossesSlain + (opts.isBoss ? 1 : 0),
        },
      },
    },
  };
}

export function recordVillageEventGoldSpent(
  profile: NinjaProfile,
  goldAmount: number
): NinjaProfile {
  if (goldAmount <= 0) return profile;
  const life = normalizeVillageLife(profile.villageLife);
  return {
    ...profile,
    villageLife: {
      ...life,
      events: {
        ...life.events,
        progress: {
          ...life.events.progress,
          goldSpentVillage: life.events.progress.goldSpentVillage + Math.round(goldAmount),
        },
      },
    },
  };
}
