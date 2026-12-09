import { CLASSIC_MISSION_CATALOG } from './classicMissions';
import type {
  BattleBackdrop,
  BattleConfig,
  ElementType,
  EnemyTemplate,
  NinjaProfile,
  NinjaRank,
  StoryChallengeContractId,
  StoryChapterKind,
  StoryChapterMasteryRecord,
  StoryDifficulty,
  StoryMasteryGrade,
  StoryPathId,
  StoryProgressState,
  StoryRecordedChoice,
} from './types';

const MISSION_TITLE_BY_ID: Record<string, { title: string; rank: string }> = Object.fromEntries(
  CLASSIC_MISSION_CATALOG.map((m) => [m.id, { title: m.title, rank: m.rank }])
);

// ==========================================
// SYARAT PROGRESI UJIAN CHUNIN (LV.20) & JOUNIN (LV.40) + STORY
// ==========================================
export const CHUNIN_REQUIRED_LEVEL = 20;
export const JOUNIN_REQUIRED_LEVEL = 40;

export const CHUNIN_REQUIRED_STORY_IDS = ['story_1', 'story_2', 'story_3'] as const;
export const JOUNIN_REQUIRED_STORY_IDS = ['story_4', 'story_5', 'story_6'] as const;

export const MHR_STORY_BOSS_PORTRAITS = {
  magnamaru: '/src/assets/images/mhr_magnamaru_boss_1795830368672.jpg',
  raijinga: '/src/assets/images/mhr_raijinga_boss_1795830373188.jpg',
  crimsonWyvern: '/src/assets/images/mhr_crimson_wyvern_boss_1795830375178.jpg',
  daitengu: '/src/assets/images/monster_full_daitengu_1796766124787.jpg',
  shuten: '/src/assets/images/monster_full_shuten_doji_1796766124756.jpg',
  yamata: '/src/assets/images/monster_full_yamata_orochi_1796766126677.jpg',
  amatsu: '/src/assets/images/monster_full_amatsumagatsuchi_1796766126201.jpg',
} as const;

// ==========================================
// 3 JALUR SHINOBI & ENDING BERCABANG
// ==========================================
export interface StoryPathMeta {
  id: StoryPathId;
  name: string;
  shortLabel: string;
  color: string;
  softBg: string;
  description: string;
  endingTitle: string;
  endingSummary: string;
  endingEpilogue: string;
}

export const STORY_PATHS: Record<StoryPathId, StoryPathMeta> = {
  pelindung: {
    id: 'pelindung',
    name: 'Pelindung Desa',
    shortLabel: 'Pelindung',
    color: '#15803D',
    softBg: '#DCFCE7',
    description: 'Mengutamakan keselamatan warga, persatuan Lima Desa, dan kehormatan Kage.',
    endingTitle: 'Fajar Desa Damai',
    endingSummary: 'Lima Desa bersatu di bawah pakta abadi dan segel Urat Bumi pulih seutuhnya.',
    endingEpilogue:
      'Saat celah Enam Alam tertutup rapat oleh cakra persatuan Lima Kage, sinar mentari pagi menyapu alun-alun Desa Pemburu. Hokage Yudai menyerahkan gulungan amanah penuh di hadapan ribuan warga yang bersorak. Di bawah panjimu sebagai Pelindung Desa, era baru perdamaian dan kemakmuran resmi dimulai!',
  },
  bayangan: {
    id: 'bayangan',
    name: 'Taktisi Bayangan',
    shortLabel: 'Bayangan',
    color: '#4338CA',
    softBg: '#E0E7FF',
    description: 'Mengendalikan konflik lewat intelijen senyap, siasat cermat, dan jaringan ANBU.',
    endingTitle: 'Penguasa Balik Tirai',
    endingSummary: 'Konspirasi Enam Alam dibongkar hingga ke akarnya dari balik bayang-bayang.',
    endingEpilogue:
      'Sebelum serpihan terakhir Enam Alam sempat menyentuh tembok desa, seluruh jaringan penyusup Vadar telah dilumpuhkan secara senyap oleh intelijenmu. Para Kage saling bertukar pandang penuh segan — mereka sadar bahwa kedamaian Lima Desa kini dijaga oleh seorang Taktisi Bayangan yang selalu melangkah tiga gerak lebih maju.',
  },
  penakluk: {
    id: 'penakluk',
    name: 'Penakluk Rimba',
    shortLabel: 'Penakluk',
    color: '#B91C1C',
    softBg: '#FEE2E2',
    description: 'Menghancurkan ancaman lewat kekuatan tempur mutlak dan keberanian garis depan.',
    endingTitle: 'Kaisar Pemburu Rimba',
    endingSummary: 'Monster purba dan utusan Enam Alam tunduk pada dominasi tempurmu.',
    endingEpilogue:
      'Aura Enam Alam pecah berkeping-keping di bawah serangan pamungkasmu yang mengguncang langit kawah! Baik para Kage maupun musuh yang tersisa terdiam menyaksikan kekuatan sejati sang Kage Pemburu. Namamu kini bergema dari puncak Rimba hingga ke seluruh benua sebagai Kaisar Penakluk yang tak tertandingi!',
  },
};

export const STORY_PATH_ORDER: StoryPathId[] = ['pelindung', 'bayangan', 'penakluk'];

// ==========================================
// 3 TINGKAT KESULITAN REPLAY (NORMAL / VETERAN / LEGENDA KAGE)
// ==========================================
export interface StoryDifficultySpec {
  id: StoryDifficulty;
  name: string;
  shortCode: 'N' | 'V' | 'L';
  accentColor: string;
  description: string;
  enemyHpMult: number;
  enemyAtkMult: number;
  handSignTimeDeltaSec: number;
  councilPassDelta: number;
  firstClearMult: number;
  replayRewardMult: number;
  bonusJiwaChakra: number;
  bonusMaterialCount: number;
  minRecommendedLevelDelta: number;
}

export const STORY_DIFFICULTIES: Record<StoryDifficulty, StoryDifficultySpec> = {
  normal: {
    id: 'normal',
    name: 'Normal',
    shortCode: 'N',
    accentColor: '#15803D',
    description: 'Skala standar cerita. Ideal untuk menuntaskan alur utama dan membuka bab baru.',
    enemyHpMult: 1,
    enemyAtkMult: 1,
    handSignTimeDeltaSec: 0,
    councilPassDelta: 0,
    firstClearMult: 1,
    replayRewardMult: 0.45,
    bonusJiwaChakra: 0,
    bonusMaterialCount: 0,
    minRecommendedLevelDelta: 0,
  },
  veteran: {
    id: 'veteran',
    name: 'Veteran',
    shortCode: 'V',
    accentColor: '#B45309',
    description:
      'Musuh +45% HP & +30% ATK · Waktu Segel -3d · Target Dewan +15 · +Material Bos & +1 Jiwa Chakra.',
    enemyHpMult: 1.45,
    enemyAtkMult: 1.3,
    handSignTimeDeltaSec: -3,
    councilPassDelta: 15,
    firstClearMult: 1.4,
    replayRewardMult: 0.85,
    bonusJiwaChakra: 1,
    bonusMaterialCount: 1,
    minRecommendedLevelDelta: 6,
  },
  legenda: {
    id: 'legenda',
    name: 'Legenda Kage',
    shortCode: 'L',
    accentColor: '#B91C1C',
    description:
      'Musuh +110% HP & +65% ATK · Waktu Segel -5d · Target Dewan +26 · +2 Material Bos Langka & +2 Jiwa Chakra.',
    enemyHpMult: 2.1,
    enemyAtkMult: 1.65,
    handSignTimeDeltaSec: -5,
    councilPassDelta: 26,
    firstClearMult: 2.0,
    replayRewardMult: 1.35,
    bonusJiwaChakra: 2,
    bonusMaterialCount: 2,
    minRecommendedLevelDelta: 12,
  },
};

export const STORY_DIFFICULTY_ORDER: StoryDifficulty[] = ['normal', 'veteran', 'legenda'];

// ==========================================
// 4 KONTRAK TANTANGAN BERTUMPUK (CHALLENGE SCROLLS)
// ==========================================
export interface StoryChallengeContractSpec {
  id: StoryChallengeContractId;
  name: string;
  shortLabel: string;
  ruleSummary: string;
  rewardBonusPct: number;
  extraMaterialCount: number;
  extraJiwaChakra: number;
  extraReputation: number;
  accentColor: string;
}

export const STORY_CHALLENGE_CONTRACTS: StoryChallengeContractSpec[] = [
  {
    id: 'no_items',
    name: 'Tanpa Obat',
    shortLabel: 'Tanpa Obat',
    ruleSummary: 'Dilarang memakai ramuan saat bertempur · Waktu Segel -1d tambahan.',
    rewardBonusPct: 25,
    extraMaterialCount: 1,
    extraJiwaChakra: 0,
    extraReputation: 5,
    accentColor: '#DC2626',
  },
  {
    id: 'solo_duel',
    name: 'Duel Solo',
    shortLabel: 'Duel Solo',
    ruleSummary: 'Bertarung tanpa bantuan Rekan NPC AI · Target Dewan +6.',
    rewardBonusPct: 30,
    extraMaterialCount: 0,
    extraJiwaChakra: 1,
    extraReputation: 8,
    accentColor: '#7C3AED',
  },
  {
    id: 'enraged_foes',
    name: 'Amukan Urat Bumi',
    shortLabel: 'Amukan',
    ruleSummary: 'Musuh +35% HP & +25% ATK, atau waktu Segel Tangan berkurang 25%.',
    rewardBonusPct: 35,
    extraMaterialCount: 1,
    extraJiwaChakra: 0,
    extraReputation: 10,
    accentColor: '#EA580C',
  },
  {
    id: 'iron_will',
    name: 'Sumpah Sempurna',
    shortLabel: 'Sumpah Sempurna',
    ruleSummary: 'Segel Tangan 0 kesalahan (1x salah gagal) · Target Dewan +12 · Syarat Rank S ketat.',
    rewardBonusPct: 25,
    extraMaterialCount: 0,
    extraJiwaChakra: 1,
    extraReputation: 20,
    accentColor: '#B45309',
  },
];

export const STORY_CONTRACT_BY_ID: Record<StoryChallengeContractId, StoryChallengeContractSpec> =
  Object.fromEntries(STORY_CHALLENGE_CONTRACTS.map((c) => [c.id, c])) as Record<
    StoryChallengeContractId,
    StoryChallengeContractSpec
  >;

// ==========================================
// 8 GELAR PERMANEN BERBONUS PASIF KUMULATIF
// ==========================================
export interface StoryTitlePassiveSpec {
  atkPct?: number;
  hpPct?: number;
  cpPct?: number;
  defPct?: number;
  critPct?: number;
  dodgePct?: number;
  speedFlat?: number;
}

export interface StoryPermanentTitleDef {
  id: string;
  name: string;
  unlockRequirement: string;
  passiveLabel: string;
  accentColor: string;
  passive: StoryTitlePassiveSpec;
}

export const STORY_PERMANENT_TITLES: StoryPermanentTitleDef[] = [
  {
    id: 'title_penjaga_rimba',
    name: 'Penjaga Rimba Sejati',
    unlockRequirement: 'Tuntaskan seluruh Babak I–III (Bab 1 hingga Bab 8)',
    passiveLabel: '+5% ATK · +5% HP',
    accentColor: '#15803D',
    passive: { atkPct: 5, hpPct: 5 },
  },
  {
    id: 'title_ahli_segel',
    name: 'Ahli Segel Tanpa Cela',
    unlockRequirement: 'Raih Rank S di 2 bab Segel Tangan atau Kombo Segel ≥ 12x',
    passiveLabel: '+6% CP · +3% CRIT',
    accentColor: '#0284C7',
    passive: { cpPct: 6, critPct: 3 },
  },
  {
    id: 'title_diplomat_lima_desa',
    name: 'Diplomat Lima Desa',
    unlockRequirement: 'Raih Rank S di 2 bab Politik atau Skor Dewan ≥ 200',
    passiveLabel: '+6% HP · +3% Hindar',
    accentColor: '#B45309',
    passive: { hpPct: 6, dodgePct: 3 },
  },
  {
    id: 'title_cahaya_pelindung',
    name: 'Cahaya Pelindung Desa',
    unlockRequirement: 'Buka Ending Babak IV jalur Pelindung Desa (Fajar Desa Damai)',
    passiveLabel: '+8% HP · +6% DEF',
    accentColor: '#16A34A',
    passive: { hpPct: 8, defPct: 6 },
  },
  {
    id: 'title_taktisi_tirai',
    name: 'Taktisi Balik Tirai',
    unlockRequirement: 'Buka Ending Babak IV jalur Taktisi Bayangan (Penguasa Balik Tirai)',
    passiveLabel: '+4% CRIT · +4% Hindar · +4 SPD',
    accentColor: '#4338CA',
    passive: { critPct: 4, dodgePct: 4, speedFlat: 4 },
  },
  {
    id: 'title_kaisar_rimba',
    name: 'Kaisar Penakluk Rimba',
    unlockRequirement: 'Buka Ending Babak IV jalur Penakluk Rimba (Kaisar Pemburu Rimba)',
    passiveLabel: '+8% ATK · +4% CRIT',
    accentColor: '#DC2626',
    passive: { atkPct: 8, critPct: 4 },
  },
  {
    id: 'title_penakluk_legenda',
    name: 'Penakluk Legenda Kage',
    unlockRequirement: 'Tuntaskan 3 bab di tingkat Legenda Kage atau 1 bab dengan ≥ 2 Kontrak',
    passiveLabel: '+7% ATK · +6% HP · +3 SPD',
    accentColor: '#C2410C',
    passive: { atkPct: 7, hpPct: 6, speedFlat: 3 },
  },
  {
    id: 'title_penguasa_enam_alam',
    name: 'Penguasa Enam Alam',
    unlockRequirement: 'Kumpulkan minimal 6 peringkat Rank S di seluruh Kronik Cerita',
    passiveLabel: '+10% ATK · +8% HP · +8% CP · +5% CRIT',
    accentColor: '#9333EA',
    passive: { atkPct: 10, hpPct: 8, cpPct: 8, critPct: 5 },
  },
  {
    id: 'title_penakluk_yokai_agung',
    name: 'Penakluk Yokai Agung',
    unlockRequirement: 'Tuntaskan Ekspansi Babak I-EX (Daitengu) & Babak II-EX (Shuten Doji)',
    passiveLabel: '+6% ATK · +6% HP · +3% CRIT',
    accentColor: '#059669',
    passive: { atkPct: 6, hpPct: 6, critPct: 3 },
  },
  {
    id: 'title_pembantai_elder_dragon',
    name: 'Pembantai Elder Dragon',
    unlockRequirement: 'Tuntaskan Ekspansi Babak III-EX (Yamata no Orochi) & IV-EX (Amatsumagatsuchi)',
    passiveLabel: '+10% ATK · +10% HP · +8% CP · +5% CRIT · +4 SPD',
    accentColor: '#0284C7',
    passive: { atkPct: 10, hpPct: 10, cpPct: 8, critPct: 5, speedFlat: 4 },
  },
];

export const STORY_TITLE_BY_ID: Record<string, StoryPermanentTitleDef> = Object.fromEntries(
  STORY_PERMANENT_TITLES.map((t) => [t.id, t])
);

// ==========================================
// 12 SEGEL TANGAN SHINOBI (ZODIAK KUJI-IN)
// ==========================================
export interface HandSealDef {
  id: string;
  kanji: string;
  romaji: string;
  indoName: string;
  color: string;
  hint: string;
}

export const HAND_SEALS_CATALOG: HandSealDef[] = [
  { id: 'ne', kanji: '子', romaji: 'Ne', indoName: 'Tikus', color: '#6366F1', hint: 'Jari telunjuk & tengah mengunci cakra bayangan' },
  { id: 'ushi', kanji: '丑', romaji: 'Ushi', indoName: 'Kerbau', color: '#B45309', hint: 'Silangan kokoh pembuka aliran tanah' },
  { id: 'tora', kanji: '寅', romaji: 'Tora', indoName: 'Harimau', color: '#DC2626', hint: 'Segel pamungkas elemen Api & ledakan cakra' },
  { id: 'u', kanji: '卯', romaji: 'U', indoName: 'Kelinci', color: '#10B981', hint: 'Segel kelincahan langkah angin & genjutsu' },
  { id: 'tatsu', kanji: '辰', romaji: 'Tatsu', indoName: 'Naga', color: '#0284C7', hint: 'Jempol terlipat pemanggil arus Naga Air & Petir' },
  { id: 'mi', kanji: '巳', romaji: 'Mi', indoName: 'Ular', color: '#7C3AED', hint: 'Telapak rapat pemfokus aliran cakra murni' },
  { id: 'uma', kanji: '午', romaji: 'Uma', indoName: 'Kuda', color: '#EA580C', hint: 'Segitiga telunjuk pemicu semburan panas' },
  { id: 'hitsuji', kanji: '未', romaji: 'Hitsuji', indoName: 'Domba', color: '#D97706', hint: 'Segel pemusatan batin & pemanggilan klon' },
  { id: 'saru', kanji: '申', romaji: 'Saru', indoName: 'Monyet', color: '#EAB308', hint: 'Kunci telapak pemicu kilat berkecepatan tinggi' },
  { id: 'tori', kanji: '酉', romaji: 'Tori', indoName: 'Ayam', color: '#0D9488', hint: 'Bilah jemari pemotong arus angin tajam' },
  { id: 'inu', kanji: '戌', romaji: 'Inu', indoName: 'Anjing', color: '#475569', hint: 'Genggaman penjaga gerbang & segel es' },
  { id: 'i', kanji: '亥', romaji: 'I', indoName: 'Babi', color: '#9333EA', hint: 'Segel pemanggilan binatang roh & perisai' },
];

export const HAND_SEAL_BY_ID: Record<string, HandSealDef> = Object.fromEntries(
  HAND_SEALS_CATALOG.map((s) => [s.id, s])
);

export interface HandSignRoundSpec {
  jutsuTitle: string;
  description: string;
  sequence: string[]; // IDs from HAND_SEALS_CATALOG
  timeLimitSec: number;
}

export interface PoliticalChoiceSpec {
  label: string;
  summary: string;
  keamananDelta: number;
  rakyatDelta: number;
  aliansiDelta: number;
  councilResponse: string;
  pathId?: StoryPathId;
}

export interface PoliticalDilemmaSpec {
  id: string;
  speaker: string;
  role: string;
  portraitId?: string;
  situation: string;
  choices: PoliticalChoiceSpec[];
}

export interface StoryDialogueChoiceSpec {
  label: string;
  summary: string;
  pathId: StoryPathId;
  pathPoints: number;
  npcReplySpeaker: string;
  npcReplyRole: string;
  npcReplyPortraitId: string;
  npcReplyText: string;
}

export interface StoryDialogueLine {
  speaker: string;
  role: string;
  portraitId: string;
  tone?: 'npc' | 'ally' | 'enemy' | 'narrator';
  text: string;
  choices?: StoryDialogueChoiceSpec[];
}

export interface StoryChapterDef {
  id: string;
  chapterNumber: number;
  chapterCode?: string;
  isExpansion?: boolean;
  act: 1 | 2 | 3 | 4;
  actTitle: string;
  title: string;
  subtitle: string;
  kind: StoryChapterKind;
  minLevel: number;
  requiredRank?: NinjaRank;
  /** Named mandatory Village Mission IDs (Layer 3 — Misi Spesifik Wajib) */
  requiredMissionIds?: string[];
  /** Minimum unique Village Missions completed before unlocking this chapter */
  requiredMissionsCompleted?: number;
  /** Minimum unique Boss/Monster Hunts completed before unlocking this chapter */
  requiredHuntsCompleted?: number;
  prerequisiteChapterId?: string;
  unlockNote?: string;
  narrativeIntro: string;
  narrativeOutro: string;
  dialogueScene: StoryDialogueLine[];
  rewardXp: number;
  rewardGold: number;
  rewardTp: number;
  rewardReputation: number;
  rewardScrolls?: number;
  rewardJiwaChakra?: number;
  rareMaterialId: string;
  legendaTrophyId?: string;
  handSignRounds?: HandSignRoundSpec[];
  politicalDilemmas?: PoliticalDilemmaSpec[];
  politicalPassTotal?: number; // minimum sum of 3 meters (start at 50 each = 150)
  huntBattle?: {
    title: string;
    subtitle: string;
    backdrop: BattleBackdrop;
    monsterClass: string;
    weaknessElement: ElementType;
    breakablePart: string;
    enemies: EnemyTemplate[];
  };
}

export const STORY_CHAPTERS: StoryChapterDef[] = [
  // =========================================================
  // BABAK I — PERJALANAN SHINOBI TERPILIH (SYARAT UJIAN CHUNIN)
  // =========================================================
  {
    id: 'story_1',
    chapterNumber: 1,
    act: 1,
    actTitle: 'Babak I · Kebangkitan Shinobi Terpilih',
    title: 'Bab 1: Panggilan Menara Kage & Ujian Segel Dasar',
    subtitle: 'Ujian Hand Sign · Membuktikan Bakat Cakra Pilihan Desa',
    kind: 'hand_sign',
    minLevel: 1,
    requiredRank: 'Genin',
    unlockNote: 'Terbuka sejak awal · Bagian syarat Ujian Chunin',
    narrativeIntro:
      'Kage Desa Pemburu memanggilmu secara rahasia ke puncak Menara Penjaga Rimba. Aliran Urat Bumi di bawah lembah mulai bergejolak, membuat satwa Rimba Pemburu menyerap chakra liar dan mengamuk. Sebelum dipercaya memimpin ekspedisi dan menjadi penerus Kage, Dewan Penguji menuntut ketepatan Segel Tangan (Hand Sign) murnimu.',
    narrativeOutro:
      'Aliran chakramu menyala stabil tanpa cela! Tetua Penguji mengangguk hormat dan menandai gulungan namamu sebagai Shinobi Penjaga Rimba Pilihan Dewan.',
    rareMaterialId: 'mat_ns_roh_rimba',
    legendaTrophyId: 'mat_ns_trofi_ginkotsu',
    dialogueScene: [
      {
        speaker: 'Hokage Yudai',
        role: 'Pemimpin Desa Pemburu',
        portraitId: 'hokage_yudai',
        text: 'Selamat datang di puncak Menara Kage. Getaran Urat Bumi sejak semalam bukan pertanda biasa — satwa Rimba mulai mengamuk dan mengincar jalur pasokan warga.',
      },
      {
        speaker: 'Shin',
        role: 'Instruktur Utama Akademi',
        portraitId: 'shin',
        text: 'Sebelum kami menyerahkan lencana Penjaga Rimba kepadamu, tunjukkan dulu tekadmu. Bagi dirimu sendiri, apa alasan terkuatmu melangkah ke jalan Kage?',
        choices: [
          {
            label: 'Melindungi setiap warga agar tidur tenang tanpa takut',
            summary: 'Jalur Pelindung Desa (+10)',
            pathId: 'pelindung',
            pathPoints: 10,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Pemimpin Desa Pemburu',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Jawaban yang hangat namun teguh! Kekuatan sejati Kage memang berakar dari cinta pada rakyatnya.',
          },
          {
            label: 'Membaca pola ancaman lebih cepat dari musuh di balik bayangan',
            summary: 'Jalur Taktisi Bayangan (+10)',
            pathId: 'bayangan',
            pathPoints: 10,
            npcReplySpeaker: 'Shin',
            npcReplyRole: 'Instruktur Utama Akademi',
            npcReplyPortraitId: 'shin',
            npcReplyText:
              'Tajam dan terukur. Desa membutuhkan pikiran jernih yang mampu melihat bahaya sebelum pedang terhunus.',
          },
          {
            label: 'Menaklukkan monster terganas hingga tak ada yang berani mengusik desa',
            summary: 'Jalur Penakluk Rimba (+10)',
            pathId: 'penakluk',
            pathPoints: 10,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Pemimpin Desa Pemburu',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Semangat membara! Mari kita lihat apakah kecepatan segel tanganmu sebanding dengan nyalimu!',
          },
        ],
      },
    ],
    rewardXp: 135,
    rewardGold: 450,
    rewardTp: 35,
    rewardReputation: 15,
    handSignRounds: [
      {
        jutsuTitle: 'Segel Pembuka: Lentera Desa Pemburu',
        description: 'Rangkai 3 segel dasar dengan cepat untuk menyalakan lentera penguji.',
        sequence: ['mi', 'hitsuji', 'tora'],
        timeLimitSec: 18,
      },
      {
        jutsuTitle: 'Segel Penangkis: Arus Angin Rimba',
        description: 'Tahan pusaran chakra uji dengan rangkaian 3 segel kelincahan.',
        sequence: ['u', 'tori', 'ne'],
        timeLimitSec: 16,
      },
      {
        jutsuTitle: 'Segel Pengesahan: Sumpah Penjaga Rimba',
        description: 'Rangkai 4 segel harmonis untuk mengunci lencana Shinobi Pemburu Terpilih.',
        sequence: ['tatsu', 'mi', 'uma', 'tora'],
        timeLimitSec: 18,
      },
    ],
  },
  {
    id: 'story_2',
    chapterNumber: 2,
    act: 1,
    actTitle: 'Babak I · Kebangkitan Shinobi Terpilih',
    title: 'Bab 2: Sidang Dewan Tetua & Krisis Perbatasan',
    subtitle: 'Ujian Politik Desa · Menjaga Keseimbangan 3 Pilar Kekuasaan',
    kind: 'politik',
    minLevel: 6,
    requiredRank: 'Genin',
    requiredMissionIds: ['m_d0', 'm_d2'],
    requiredMissionsCompleted: 3,
    prerequisiteChapterId: 'story_1',
    unlockNote: 'Wajib selesai untuk membuka Ujian Chunin',
    narrativeIntro:
      'Menjadi kandidat Kage bukan sekadar kuat di medan perburuan. Di Balai Dewan Tetua Desa Pemburu, tiga faksi berdebat soal lonjakan satwa bermuatan chakra liar di perbatasan, anggaran bengkel senjata, dan utusan desa sekutu. Keputusanmu akan dinilai langsung oleh Dewan!',
    narrativeOutro:
      'Dewan Tetua memuji ketenangan diplomasimu. Meski tiap faksi punya kepentingan sendiri, keputusanmu menjaga Desa Pemburu tetap bersatu!',
    rareMaterialId: 'mat_ns_roh_rimba',
    legendaTrophyId: 'mat_ns_trofi_ginkotsu',
    dialogueScene: [
      {
        speaker: 'Tetua Penjaga Kitab',
        role: 'Ketua Sidang Dewan Tetua',
        portraitId: 'tetua_kitab',
        text: 'Aula Dewan memanas sejak pagi. Para pedagang mengeluh kekurangan pasokan, sementara panglima pertahanan menuntut seluruh anggaran dialihkan ke perbatasan.',
      },
      {
        speaker: 'Kenta',
        role: 'Pandai Besi Utama Desa',
        portraitId: 'kenta',
        text: 'Baja dan herbal makin langka di bengkelku, nak. Sebelum sidang dimulai, pendekatan apa yang akan kau bawa ke meja Dewan hari ini?',
        choices: [
          {
            label: 'Pastikan rakyat kecil dan bengkel warga tidak dikorbankan',
            summary: 'Jalur Pelindung Desa (+10)',
            pathId: 'pelindung',
            pathPoints: 10,
            npcReplySpeaker: 'Kenta',
            npcReplyRole: 'Pandai Besi Utama Desa',
            npcReplyPortraitId: 'kenta',
            npcReplyText:
              'Ha! Itu baru calon pemimpin! Jika rakyat makmur, baja yang kutempa pun akan makin kokoh.',
          },
          {
            label: 'Rangkul data intelijen untuk menyeimbangkan kepentingan semua faksi',
            summary: 'Jalur Taktisi Bayangan (+10)',
            pathId: 'bayangan',
            pathPoints: 10,
            npcReplySpeaker: 'Tetua Penjaga Kitab',
            npcReplyRole: 'Ketua Sidang Dewan Tetua',
            npcReplyPortraitId: 'tetua_kitab',
            npcReplyText:
              'Siasat diplomatik yang matang. Mari lihat apakah engkau mampu menjaga keseimbangan tiga pilar desa.',
          },
          {
            label: 'Tunjukkan ketegasan agar semua faksi bersatu demi kekuatan tempur desa',
            summary: 'Jalur Penakluk Rimba (+10)',
            pathId: 'penakluk',
            pathPoints: 10,
            npcReplySpeaker: 'Tetua Penjaga Kitab',
            npcReplyRole: 'Ketua Sidang Dewan Tetua',
            npcReplyPortraitId: 'tetua_kitab',
            npcReplyText:
              'Ketegasan memang dibutuhkan saat krisis, asal engkau tidak mematahkan kepercayaan warga.',
          },
        ],
      },
    ],
    rewardXp: 1800,
    rewardGold: 1100,
    rewardTp: 70,
    rewardReputation: 25,
    politicalPassTotal: 165,
    politicalDilemmas: [
      {
        id: 'pol_1_1',
        speaker: 'Tetua Kurosawa',
        role: 'Panglima Pertahanan Desa',
        portraitId: 'tokugawa_bishi',
        situation:
          'Jejak cakar monster raksasa ditemukan di Hutan Bambu Utara. Jika kita mengerahkan seluruh pasukan patroli ke hutan, pasar desa akan minim penjagaan malam.',
        choices: [
          {
            label: 'Bentuk Regu Pemburu Gabungan & Pos Jaga Warga',
            summary: 'Bagi tim elit ke hutan dan latih relawan warga menjaga gerbang.',
            keamananDelta: 12,
            rakyatDelta: 8,
            aliansiDelta: 4,
            pathId: 'pelindung',
            councilResponse: 'Keputusan seimbang! Pertahanan hutan dan gerbang warga terjaga bersama.',
          },
          {
            label: 'Tarik Semua Pasukan ke Tembok Dalam',
            summary: 'Utamakan keamanan bangsawan dan biarkan jalur dagang ditutup.',
            keamananDelta: 14,
            rakyatDelta: -10,
            aliansiDelta: -6,
            pathId: 'penakluk',
            councilResponse: 'Tembok dalam aman, namun pedagang dan petani di luar gerbang mengeluh keras.',
          },
          {
            label: 'Minta Bantuan Pengintai dari Desa Kabut Sekutu',
            summary: 'Tawarkan akses tambang besi dengan imbalan dukungan pasukan pengintai.',
            keamananDelta: 6,
            rakyatDelta: 2,
            aliansiDelta: 14,
            pathId: 'bayangan',
            councilResponse: 'Desa sekutu menghargai kepercayaanmu dan langsung mengirim regu pengintai.',
          },
        ],
      },
      {
        id: 'pol_1_2',
        speaker: 'Nyonya Kaede',
        role: 'Ketua Serikat Pedagang & Rakyat',
        portraitId: 'mai',
        situation:
          'Harga ramuan penyembuh dan baja kunai melonjak akibat ancaman monster. Para pandai besi meminta subsidi kas desa, sementara Tetua Anggaran ingin menyimpannya untuk perang.',
        choices: [
          {
            label: 'Subsidi Pandai Besi dengan Syarat Harga Wajar',
            summary: 'Buka kas darurat untuk produksi perlengkapan pemburu & stabilkan harga.',
            keamananDelta: 8,
            rakyatDelta: 14,
            aliansiDelta: 2,
            pathId: 'pelindung',
            councilResponse: 'Rakyat bersorak! Harga ramuan turun dan bengkel senjata bekerja penuh.',
          },
          {
            label: 'Sita Paksa Stok Ramuan untuk Militer Saja',
            summary: 'Pastikan shinobi mendapat stok penuh tanpa mempedulikan warga sipil.',
            keamananDelta: 12,
            rakyatDelta: -14,
            aliansiDelta: -2,
            pathId: 'penakluk',
            councilResponse: 'Gudang militer penuh, tetapi kepercayaan warga merosot tajam.',
          },
          {
            label: 'Buka Jalur Dagang Baru bersama Desa Sekutu',
            summary: 'Impor herbal penyembuh lewat perjanjian dagang bebas pajak.',
            keamananDelta: 2,
            rakyatDelta: 8,
            aliansiDelta: 12,
            pathId: 'bayangan',
            councilResponse: 'Arus pasokan stabil dan hubungan diplomatik dengan desa tetangga menguat.',
          },
        ],
      },
      {
        id: 'pol_1_3',
        speaker: 'Utusan Daimyo',
        role: 'Perwakilan Istana Negeri Api',
        portraitId: 'maeda_sanza',
        situation:
          'Istana menuntut laporan jujur mengenai kemunculan monster raksasa bermuatan chakra liar di sekitar Rimba Pemburu. Menyembunyikan kabar ini bisa membuat dana desa dicabut, namun mengaku lemah akan mengundang desa musuh.',
        choices: [
          {
            label: 'Laporkan Fakta Lengkap beserta Rencana Perburuan Resmi',
            summary: 'Tunjukkan transparansi dan tekad desa menaklukkan monster sendiri.',
            keamananDelta: 8,
            rakyatDelta: 8,
            aliansiDelta: 12,
            pathId: 'pelindung',
            councilResponse: 'Utusan Daimyo terkesan oleh keberanian dan keterbukaan calon Kage ini!',
          },
          {
            label: 'Tutup-Tutupi Insiden demi Reputasi Sesaat',
            summary: 'Klaim perbatasan sepenuhnya damai tanpa gangguan.',
            keamananDelta: -6,
            rakyatDelta: -6,
            aliansiDelta: -12,
            pathId: 'bayangan',
            councilResponse: 'Mata-mata istana sudah mencium jejak monster; Dewan menilai langkah ini gegabah.',
          },
          {
            label: 'Undang Pengamat Istana Menyaksikan Perburuan',
            summary: 'Jadikan perburuan monster sebagai panggung pembuktian kekuatan desa.',
            keamananDelta: 6,
            rakyatDelta: 4,
            aliansiDelta: 14,
            pathId: 'penakluk',
            councilResponse: 'Langkah politik cerdas! Istana menjanjikan penghargaan besar jika perburuan sukses.',
          },
        ],
      },
    ],
  },
  {
    id: 'story_3',
    chapterNumber: 3,
    act: 1,
    actTitle: 'Babak I · Kebangkitan Shinobi Terpilih',
    title: 'Bab 3: Perburuan Perdana — Kaki Biru Penguasa Lembah',
    subtitle: 'Perburuan Monster Besar Pertama · Syarat Akhir Ujian Chunin',
    kind: 'perburuan',
    minLevel: 13,
    requiredRank: 'Genin',
    requiredMissionIds: ['m_d3', 'm_d16'],
    requiredMissionsCompleted: 6,
    requiredHuntsCompleted: 1,
    prerequisiteChapterId: 'story_2',
    unlockNote: 'Menyelesaikan Bab 3 membuka akses Ujian Chunin (Min Lv.20)!',
    narrativeIntro:
      'Lonceng darurat Desa Pemburu berdentang! Kaki Biru — Beruang Baja Rimba berlapis pelat tulang biru yang baru saja menyerap getah chakra liar — menerobos perbatasan hutan bambu. Pimpin regu perburuanmu dan tumbangkan monster besar pertamamu!',
    narrativeOutro:
      'Kaki Biru akhirnya roboh dengan cakar bajanya retak! Jalur pasokan hutan kembali aman dan warga Desa Pemburu bersorak meneriakkan namamu. Dewan Tetua resmi merestui kelayakanmu mengikuti Ujian Chunin di Level 20!',
    rareMaterialId: 'mat_ns_roh_rimba',
    legendaTrophyId: 'mat_ns_trofi_ginkotsu',
    dialogueScene: [
      {
        speaker: 'Ken',
        role: 'Kepala Balai Perburuan',
        portraitId: 'ken',
        text: 'Kaki Biru sudah menghancurkan dua pos pantau di Hutan Bambu Utara! Zirah bahunya mengeras akibat getah cakra liar, tapi elemen Api tetap menembus celahnya.',
      },
      {
        speaker: 'Hokage Yudai',
        role: 'Pemimpin Desa Pemburu',
        portraitId: 'hokage_yudai',
        text: 'Warga desa menaruh harapan penuh padamu. Bagaimana strategi pembukaanmu menghadapi Beruang Baja Rimba ini?',
        choices: [
          {
            label: 'Tarik perhatiannya menjauh dari jalur pengungsian warga',
            summary: 'Jalur Pelindung Desa (+10)',
            pathId: 'pelindung',
            pathPoints: 10,
            npcReplySpeaker: 'Ken',
            npcReplyRole: 'Kepala Balai Perburuan',
            npcReplyPortraitId: 'ken',
            npcReplyText:
              'Keputusan mulia! Regu evakuasi akan segera mengamankan para petani sementara kau mengunci gerak Kaki Biru.',
          },
          {
            label: 'Bidik celah sendi dan pecahkan cakarnya secara sistematis',
            summary: 'Jalur Taktisi Bayangan (+10)',
            pathId: 'bayangan',
            pathPoints: 10,
            npcReplySpeaker: 'Ken',
            npcReplyRole: 'Kepala Balai Perburuan',
            npcReplyPortraitId: 'ken',
            npcReplyText:
              'Naluri pemburu sejati! Begitu zirah bahu atau cakarnya pecah, pertahanannya akan runtuh seketika.',
          },
          {
            label: 'Hantam langsung dari depan dan patahkan aumannya dengan jurus terkuat',
            summary: 'Jalur Penakluk Rimba (+10)',
            pathId: 'penakluk',
            pathPoints: 10,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Pemimpin Desa Pemburu',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Keberanian luar biasa! Buktikan pada Rimba siapa pemburu sejati Desa Pemburu!',
          },
        ],
      },
    ],
    rewardXp: 5600,
    rewardGold: 2600,
    rewardTp: 140,
    rewardReputation: 35,
    rewardScrolls: 1,
    huntBattle: {
      title: 'Kisah Bab 3 · Perburuan Kaki Biru',
      subtitle: 'Beruang Baja Rimba menerobos Hutan Bambu! Pecahkan Zirah Bahu & Lengan Cakar Birunya!',
      backdrop: 'forest',
      monsterClass: 'Beruang Zirah Rimba · ★1',
      weaknessElement: 'api',
      breakablePart: 'Moncong & Lengan Cakar Biru',
      enemies: [
        {
          id: 'story_boss_magnamaru',
          name: 'Kaki Biru · Penguasa Lembah',
          level: 17,
          element: 'air',
          visualType: 'ginkotsu',
          monsterRigSpecies: 'magnamaru',
          isBoss: true,
          hdPortraitUrl: MHR_STORY_BOSS_PORTRAITS.magnamaru,
          maxHp: 1950,
          maxCp: 620,
          attack: 120,
          defense: 44,
          speed: 25,
          critChance: 15,
          dodgeChance: 8,
          jutsuIds: ['air_naga_tsunami', 'tanah_gempa_bumi', 'tai_seribu_bayangan'],
        },
      ],
    },
  },

  // =========================================================
  // BABAK II — INTRIG KLAN & EKSPEDISI PEMBURU (SYARAT JOUNIN)
  // =========================================================
  {
    id: 'story_4',
    chapterNumber: 4,
    act: 2,
    actTitle: 'Babak II · Ujian Pemimpin & Pemburu Agung',
    title: 'Bab 4: Segel Terlarang Menara Urat Bumi',
    subtitle: 'Ujian Hand Sign Tingkat Lanjut · Menstabilkan Celah Chakra Liar',
    kind: 'hand_sign',
    minLevel: 20,
    requiredRank: 'Chunin',
    requiredMissionIds: ['m_c1', 'm_c2'],
    requiredMissionsCompleted: 10,
    requiredHuntsCompleted: 2,
    prerequisiteChapterId: 'story_3',
    unlockNote: 'Butuh Pangkat Chunin · Bagian syarat Ujian Jounin',
    narrativeIntro:
      'Sebagai Chunin terpilih Desa Pemburu, kamu dikirim ke Menara Segel Kuno yang mulai retak akibat luapan energi Urat Bumi. Hanya shinobi dengan hafalan Hand Sign tingkat tinggi yang mampu merajut kembali segel lima arah sebelum arus chakra liar memicu badai petir di puncak.',
    narrativeOutro:
      'Lingkaran segel emas menutup retakan menara dengan sempurna! Para tetua segel mengaku belum pernah melihat kecepatan jari sepresisi ini sejak era Kage Pertama.',
    rareMaterialId: 'mat_ns_taring_yokai',
    legendaTrophyId: 'mat_ns_trofi_shogun',
    dialogueScene: [
      {
        speaker: 'Tetua Penjaga Kitab',
        role: 'Penjaga Menara Segel Kuno',
        portraitId: 'tetua_kitab',
        text: 'Retakan di lantai menara bukan sekadar bencana alam — ada bekas kunai segel gelap yang merusak kunci kuno kita!',
      },
      {
        speaker: 'Black Ops',
        role: 'Komandan Intelijen ANBU',
        portraitId: 'blackops',
        text: 'Kami menemukan topeng pecah bergambar enam cincin di sekitar menara. Sebelum merajut ulang segel, apa perintahmu terhadap jejak penyusup ini?',
        choices: [
          {
            label: 'Prioritaskan stabilkan menara dulu demi keselamatan desa di lembah',
            summary: 'Jalur Pelindung Desa (+12)',
            pathId: 'pelindung',
            pathPoints: 12,
            npcReplySpeaker: 'Tetua Penjaga Kitab',
            npcReplyRole: 'Penjaga Menara Segel Kuno',
            npcReplyPortraitId: 'tetua_kitab',
            npcReplyText:
              'Benar sekali! Jika menara ini meledak, seluruh lembah akan tersapu gelombang cakra liar.',
          },
          {
            label: 'Amankan serpihan topeng dan lacak jaringan penyusup diam-diam',
            summary: 'Jalur Taktisi Bayangan (+12)',
            pathId: 'bayangan',
            pathPoints: 12,
            npcReplySpeaker: 'Black Ops',
            npcReplyRole: 'Komandan Intelijen ANBU',
            npcReplyPortraitId: 'blackops',
            npcReplyText:
              'Dimengerti. Tim bayanganku akan menelusuri simbol enam cincin ini tanpa membocorkan kepanikan.',
          },
          {
            label: 'Tutup celahnya dengan paksa lalu buru siapa pun pelakunya!',
            summary: 'Jalur Penakluk Rimba (+12)',
            pathId: 'penakluk',
            pathPoints: 12,
            npcReplySpeaker: 'Black Ops',
            npcReplyRole: 'Komandan Intelijen ANBU',
            npcReplyPortraitId: 'blackops',
            npcReplyText:
              'Tekad baja! Mari kita lihat apakah segelmu sanggup menjinakkan luapan Urat Bumi ini.',
          },
        ],
      },
    ],
    rewardXp: 10500,
    rewardGold: 4200,
    rewardTp: 210,
    rewardReputation: 35,
    handSignRounds: [
      {
        jutsuTitle: 'Segel Penahan: Dinding Empat Penjuru',
        description: 'Rangkai 4 segel pelindung secara berurutan tanpa salah.',
        sequence: ['ushi', 'inu', 'tatsu', 'mi'],
        timeLimitSec: 17,
      },
      {
        jutsuTitle: 'Segel Penetral: Arus Kilat Surgawi',
        description: 'Alirkan energi petir liar ke tanah lewat 4 segel cepat.',
        sequence: ['saru', 'tatsu', 'ne', 'tori'],
        timeLimitSec: 16,
      },
      {
        jutsuTitle: 'Segel Agung: Penutup Celah Urat Bumi',
        description: 'Kunci retakan dengan 5 segel tingkat Jounin!',
        sequence: ['i', 'inu', 'tori', 'saru', 'hitsuji'],
        timeLimitSec: 20,
      },
    ],
  },
  {
    id: 'story_5',
    chapterNumber: 5,
    act: 2,
    actTitle: 'Babak II · Ujian Pemimpin & Pemburu Agung',
    title: 'Bab 5: Konklaf Lima Klan & Intrik Kandidat',
    subtitle: 'Ujian Politik Tingkat Tinggi · Merebut Dukungan Mayoritas Klan',
    kind: 'politik',
    minLevel: 26,
    requiredRank: 'Chunin',
    requiredMissionIds: ['m_c20', 'm_b_labu'],
    requiredMissionsCompleted: 14,
    requiredHuntsCompleted: 4,
    prerequisiteChapterId: 'story_4',
    unlockNote: 'Wajib selesai untuk membuka Ujian Jounin',
    narrativeIntro:
      'Kabar bahwa dirimu diunggulkan sebagai Kandidat Kage memicu manuver politik dari Klan Garis Darah bangsawan dan komandan ANBU. Di Konklaf Lima Klan, setiap kebijakanmu diuji di hadapan para pemimpin paling keras kepala di desa.',
    narrativeOutro:
      'Keempat ketua klan utama berdiri memberi hormat! Suaramu kini diakui di meja politik tertinggi Desa Pemburu.',
    rareMaterialId: 'mat_ns_taring_yokai',
    legendaTrophyId: 'mat_ns_trofi_shogun',
    dialogueScene: [
      {
        speaker: 'Utusan Desa Petir',
        role: 'Perwakilan Klan Bangsawan',
        portraitId: 'raikage',
        text: 'Seorang Chunin muda ingin masuk daftar Kandidat Kage? Para ketua klan tidak mudah diyakinkan hanya dengan otot!',
      },
      {
        speaker: 'Black Ops',
        role: 'Komandan Intelijen ANBU',
        portraitId: 'blackops',
        text: 'Ada bisikan provokasi di antara para bangsawan hari ini. Bagaimana sikapmu saat melangkah masuk ke Konklaf Lima Klan?',
        choices: [
          {
            label: 'Rangkul semua klan dan warga biasa dalam satu kepentingan bersama',
            summary: 'Jalur Pelindung Desa (+12)',
            pathId: 'pelindung',
            pathPoints: 12,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Pemimpin Desa Pemburu',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Klan bangsawan maupun rakyat jelata sama-sama darah daging desa ini. Pertahankan pendirian itu di dalam aula!',
          },
          {
            label: 'Bongkar manuver tersembunyi para provokator lewat kecerdikan diplomasi',
            summary: 'Jalur Taktisi Bayangan (+12)',
            pathId: 'bayangan',
            pathPoints: 12,
            npcReplySpeaker: 'Black Ops',
            npcReplyRole: 'Komandan Intelijen ANBU',
            npcReplyPortraitId: 'blackops',
            npcReplyText:
              'Bagus. Aku sudah menyiapkan berkas pengawasan di balik layar untuk mendukung langkahmu.',
          },
          {
            label: 'Tantang klan mana pun membuktikan jasa nyata mereka di medan perburuan',
            summary: 'Jalur Penakluk Rimba (+12)',
            pathId: 'penakluk',
            pathPoints: 12,
            npcReplySpeaker: 'Utusan Desa Petir',
            npcReplyRole: 'Perwakilan Klan Bangsawan',
            npcReplyPortraitId: 'raikage',
            npcReplyText:
              'Hmph! Bernyali besar juga kau. Mari kita lihat apakah keputusanmu di sidang sekuat ucapanmu!',
          },
        ],
      },
    ],
    rewardXp: 15500,
    rewardGold: 6200,
    rewardTp: 280,
    rewardReputation: 45,
    politicalPassTotal: 172,
    politicalDilemmas: [
      {
        id: 'pol_2_1',
        speaker: 'Tuan Raiden',
        role: 'Kepala Klan Bangsawan Petir',
        portraitId: 'raikage',
        situation:
          'Klan bangsawan menuntut hak monopoli atas material langka hasil perburuan monster demi memperkuat pasukan pribadi klan mereka.',
        choices: [
          {
            label: 'Bagikan Material Berdasarkan Kontribusi Perburuan Terbuka',
            summary: 'Semua shinobi & klan mendapat bagian adil sesuai jasa di lapangan.',
            keamananDelta: 10,
            rakyatDelta: 12,
            aliansiDelta: 6,
            pathId: 'pelindung',
            councilResponse: 'Para pemburu desa dan klan menengah mendukung penuh sistem meritokrasi ini!',
          },
          {
            label: 'Serahkan Monopoli ke Klan Bangsawan',
            summary: 'Beli suara politik klan bangsawan dengan mengorbankan pemburu biasa.',
            keamananDelta: -4,
            rakyatDelta: -14,
            aliansiDelta: 8,
            pathId: 'bayangan',
            councilResponse: 'Klan bangsawan puas, tetapi moral para pemburu desa anjlok.',
          },
          {
            label: 'Bentuk Bengkel Tempa Bersama Antar-Klan di Bawah Kage',
            summary: 'Satukan ahli tempa setiap klan untuk menciptakan senjata pertahanan desa.',
            keamananDelta: 14,
            rakyatDelta: 6,
            aliansiDelta: 10,
            pathId: 'penakluk',
            councilResponse: 'Langkah negarawan sejati! Persenjataan desa melonjak tanpa memicu perpecahan.',
          },
        ],
      },
      {
        id: 'pol_2_2',
        speaker: 'Komandan Kuro',
        role: 'Pemimpin Pasukan Rahasia ANBU',
        portraitId: 'blackops',
        situation:
          'Intelijen menemukan mata-mata desa rival menyusup sebagai pedagang pengungsi. Penangkapan brutal bisa merusak aliansi, tetapi pembiaran berisiko membocorkan titik lemah tembok.',
        choices: [
          {
            label: 'Operasi Senyap: Awasi & Umpan Informasi Palsu',
            summary: 'Tangkap diam-diam tanpa menyakiti pengungsi sipil yang tak bersalah.',
            keamananDelta: 14,
            rakyatDelta: 8,
            aliansiDelta: 8,
            pathId: 'bayangan',
            councilResponse: 'Komandan ANBU tersenyum tipis: "Siasat layak seorang calon Kage."',
          },
          {
            label: 'Usir Seluruh Pengungsi dari Wilayah Desa',
            summary: 'Tutup gerbang total bagi pendatang luar.',
            keamananDelta: 8,
            rakyatDelta: -12,
            aliansiDelta: -14,
            pathId: 'penakluk',
            councilResponse: 'Desa sekutu mengecam pengusiran warga tak bersalah tersebut.',
          },
          {
            label: 'Konfrontasi Terbuka di Hadapan Utusan Desa Rival',
            summary: 'Paksa desa rival mengakui pelanggaran dan bayar kompensasi damai.',
            keamananDelta: 6,
            rakyatDelta: 6,
            aliansiDelta: 12,
            pathId: 'pelindung',
            councilResponse: 'Tekanan diplomatikmu memaksa rival mundur dan menghormati kedaulatan desa.',
          },
        ],
      },
      {
        id: 'pol_2_3',
        speaker: 'Tetua Senju',
        role: 'Penasihat Utama Menara Kage',
        portraitId: 'tetua_kitab',
        situation:
          'Harimau Petir raksasa Surya Guntur telah bersarang di Puncak Badai dan mengganggu jaringan sinyal desa. Bagaimana strategi pengerahan desa yang kamu pilih?',
        choices: [
          {
            label: 'Pimpin Langsung Tim Pemburu Elit ke Puncak Badai',
            summary: 'Buktikan kepemimpinan di garis depan bersama rekan terbaikmu.',
            keamananDelta: 12,
            rakyatDelta: 12,
            aliansiDelta: 8,
            pathId: 'penakluk',
            councilResponse: 'Seluruh Balai Dewan bergemuruh mendukung keberanianmu maju di barisan terdepan!',
          },
          {
            label: 'Kirim Pasukan Genin sebagai Umpan Awal',
            summary: 'Hemat tenaga elit meski membahayakan shinobi muda.',
            keamananDelta: -8,
            rakyatDelta: -16,
            aliansiDelta: -8,
            pathId: 'bayangan',
            councilResponse: 'Dewan mengecam keras taktik yang mengorbankan generasi muda desa!',
          },
          {
            label: 'Koordinasi Serangan Terpadu dengan Perangkap Elemen Tanah',
            summary: 'Kerahkan tim logistik memasang penangkal petir sebelum perburuan dimulai.',
            keamananDelta: 14,
            rakyatDelta: 6,
            aliansiDelta: 10,
            pathId: 'pelindung',
            councilResponse: 'Persiapan matang yang meminimalkan korban dan menjamin kemenangan tim.',
          },
        ],
      },
    ],
  },
  {
    id: 'story_6',
    chapterNumber: 6,
    act: 2,
    actTitle: 'Babak II · Ujian Pemimpin & Pemburu Agung',
    title: 'Bab 6: Ekspedisi Puncak Badai — Surya Guntur',
    subtitle: 'Perburuan Monster Story · Syarat Akhir Ujian Jounin (Min Lv.40)',
    kind: 'perburuan',
    minLevel: 32,
    requiredRank: 'Chunin',
    requiredMissionIds: ['m_b2', 'm_b38'],
    requiredMissionsCompleted: 18,
    requiredHuntsCompleted: 6,
    prerequisiteChapterId: 'story_5',
    unlockNote: 'Menyelesaikan Bab 6 membuka akses Ujian Jounin (Min Lv.40)!',
    narrativeIntro:
      'Petir biru-emas menyambar tanpa henti di Puncak Badai! Surya Guntur — Harimau Petir Puncak yang menyerap luapan chakra badai — mengaum menantang langit. Tumbangkan penguasa guntur ini untuk membuktikan bahwa dirimu pantas mengikuti Ujian Jounin!',
    narrativeOutro:
      'Guntur akhirnya mereda saat Surya Guntur tersungkur! Percikan kilat emas memudar dari surainya yang retak. Kage menandatangani surat rekomendasi resmi: kamu kini memenuhi syarat Story untuk Ujian Jounin di Level 40!',
    rareMaterialId: 'mat_ns_baja_shogun',
    legendaTrophyId: 'mat_ns_trofi_kyuubi',
    dialogueScene: [
      {
        speaker: 'Genzu',
        role: 'Penguji Resmi Chunin & Jounin',
        portraitId: 'genzu',
        text: 'Di atas kabut petir itulah Surya Guntur mengamuk. Lebih dari tiga regu pemburu terpaksa mundur karena sambaran pingsannya.',
      },
      {
        speaker: 'Vadar',
        role: 'Sosok Bertopeng di Puncak Tebing',
        portraitId: 'vadar_masked',
        tone: 'enemy',
        text: 'Menarik... seekor bidak kecil dari Desa Pemburu naik sendiri ke Puncak Badai. Tunjukkan apakah kau sanggup bertahan dari murka Surya Guntur!',
        choices: [
          {
            label: 'Siapa pun kau, aku takkan biarkan badai ini menghancurkan desaku!',
            summary: 'Jalur Pelindung Desa (+12)',
            pathId: 'pelindung',
            pathPoints: 12,
            npcReplySpeaker: 'Genzu',
            npcReplyRole: 'Penguji Resmi Chunin & Jounin',
            npcReplyPortraitId: 'genzu',
            npcReplyText:
              'Jangan terpancing provokasinya! Fokus tumbangkan Surya Guntur dulu, baru kita usut siapa sosok bertopeng itu!',
          },
          {
            label: 'Kau yang memancing Urat Bumi di menara kemarin — topengmu takkan menyembunyikanmu!',
            summary: 'Jalur Taktisi Bayangan (+12)',
            pathId: 'bayangan',
            pathPoints: 12,
            npcReplySpeaker: 'Vadar',
            npcReplyRole: 'Sosok Bertopeng',
            npcReplyPortraitId: 'vadar_masked',
            npcReplyText:
              'Heh, tajam sekali matamu. Kalau kau selamat dari Harimau Petir ini, kita pasti akan bertemu lagi.',
          },
          {
            label: 'Turunlah kalau berani! Keduanya akan kuratakan hari ini juga!',
            summary: 'Jalur Penakluk Rimba (+12)',
            pathId: 'penakluk',
            pathPoints: 12,
            npcReplySpeaker: 'Vadar',
            npcReplyRole: 'Sosok Bertopeng',
            npcReplyPortraitId: 'vadar_masked',
            npcReplyText:
              'Sombong yang memikat! Mari kita lihat seberapa lama nyawamu bertahan melawan petir surga!',
          },
        ],
      },
    ],
    rewardXp: 21000,
    rewardGold: 9800,
    rewardTp: 420,
    rewardReputation: 55,
    rewardScrolls: 1,
    rewardJiwaChakra: 2,
    huntBattle: {
      title: 'Kisah Bab 6 · Perburuan Surya Guntur Puncak Badai',
      subtitle: 'Harimau Petir Puncak dalam wujud Badai Penuh! Waspadai sambaran pingsannya!',
      backdrop: 'volcano',
      monsterClass: 'Harimau Petir Puncak · ★4',
      weaknessElement: 'angin',
      breakablePart: 'Taring Petir & Surai Bermuatan',
      enemies: [
        {
          id: 'story_boss_raijinga',
          name: 'Surya Guntur · Puncak Badai',
          level: 37,
          element: 'petir',
          visualType: 'orochi_boss',
          monsterRigSpecies: 'raijinga',
          isBoss: true,
          hdPortraitUrl: MHR_STORY_BOSS_PORTRAITS.raijinga,
          maxHp: 5600,
          maxCp: 1200,
          attack: 265,
          defense: 92,
          speed: 44,
          critChance: 22,
          dodgeChance: 14,
          jutsuIds: ['petir_badai_langit', 'petir_naga_kirin', 'petir_roh_dewa'],
        },
      ],
    },
  },

  // =========================================================
  // BABAK III — KANDIDAT KAGE & GEJOLAK URAT BUMI
  // =========================================================
  {
    id: 'story_7',
    chapterNumber: 7,
    act: 3,
    actTitle: 'Babak III · Jalan Kandidat Kage',
    title: 'Bab 7: Sumpah Kandidat Kage & Segel Lima Elemen',
    subtitle: 'Ujian Gabungan Politik + Hand Sign Agung untuk Jounin',
    kind: 'gabungan',
    minLevel: 38,
    requiredRank: 'Jounin',
    requiredMissionIds: ['m_b42', 'm_b43'],
    requiredMissionsCompleted: 22,
    requiredHuntsCompleted: 8,
    prerequisiteChapterId: 'story_6',
    unlockNote: 'Khusus Jounin · Ujian Gabungan Politik & Segel 5 Elemen',
    narrativeIntro:
      'Sebagai Jounin baru yang telah menaklukkan Puncak Badai, kamu berdiri di hadapan Sidang Paripurna Desa Pemburu. Sebelum menerima Jubah Kandidat Kage, kamu harus meredakan krisis koalisi lima desa sekaligus merapal Segel Agung Lima Elemen tanpa kesalahan!',
    narrativeOutro:
      'Suara bulat Dewan dan kilau lima elemen menyatu di puncak menara! Tinggal satu rintangan terakhir sebelum namamu diabadikan sebagai Kandidat Kage sejati.',
    rareMaterialId: 'mat_ns_sisik_naga',
    legendaTrophyId: 'mat_ns_trofi_asura',
    dialogueScene: [
      {
        speaker: 'Hokage Yudai',
        role: 'Pemimpin Desa Pemburu',
        portraitId: 'hokage_yudai',
        text: 'Hari ini adalah Sidang Paripurna penentuan Kandidat Kage. Raja Bara Purba mulai terbangun di kawah Urat Bumi dan seluruh desa sekutu menatap ke arah kita.',
      },
      {
        speaker: 'Utusan Desa Air',
        role: 'Diplomat Koalisi Lima Desa',
        portraitId: 'mizukage',
        text: 'Sebelum kami mempercayakan komando gabungan kepadamu, sumpah apa yang kau ucapkan di depan panji Lima Desa?',
        choices: [
          {
            label: 'Aku bersumpah menjaga tiap desa sekutu seakan desa sendiri',
            summary: 'Jalur Pelindung Desa (+14)',
            pathId: 'pelindung',
            pathPoints: 14,
            npcReplySpeaker: 'Utusan Desa Air',
            npcReplyRole: 'Diplomat Koalisi Lima Desa',
            npcReplyPortraitId: 'mizukage',
            npcReplyText:
              'Kata-kata yang menenangkan gelombang keraguan kami. Mari kita mulai Sidang Paripurna!',
          },
          {
            label: 'Aku bersumpah membongkar dalang di balik kebangkitan Raja Bara Purba',
            summary: 'Jalur Taktisi Bayangan (+14)',
            pathId: 'bayangan',
            pathPoints: 14,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Pemimpin Desa Pemburu',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Engkau benar — ancaman sesungguhnya tidak berhenti pada sang Naga saja. Fokuskan sidang ini!',
          },
          {
            label: 'Aku bersumpah menebas sendiri kepala Raja Bara Purba di garis paling depan!',
            summary: 'Jalur Penakluk Rimba (+14)',
            pathId: 'penakluk',
            pathPoints: 14,
            npcReplySpeaker: 'Utusan Desa Air',
            npcReplyRole: 'Diplomat Koalisi Lima Desa',
            npcReplyPortraitId: 'mizukage',
            npcReplyText:
              'Tekad yang menggetarkan! Jika kebijaksanaanmu di sidang setajam tekadmu, kami siap berbaris di belakangmu.',
          },
        ],
      },
    ],
    rewardXp: 27500,
    rewardGold: 14000,
    rewardTp: 580,
    rewardReputation: 70,
    rewardScrolls: 2,
    politicalPassTotal: 170,
    politicalDilemmas: [
      {
        id: 'pol_3_1',
        speaker: 'Kage Desa Pemburu',
        role: 'Pemimpin Tertinggi Desa',
        portraitId: 'hokage_yudai',
        situation:
          'Raja Bara Purba terbangun dari tidur panjang di kawah Urat Bumi dan mendekati seluruh lembah. Desa-desa tetangga saling curiga siapa yang akan memimpin aliansi pertahanan.',
        choices: [
          {
            label: 'Ajukan Dewan Komando Bersama & Pimpin Barisan Penyerang',
            summary: 'Hargai martabat semua desa sambil mengambil risiko terberat di depan.',
            keamananDelta: 14,
            rakyatDelta: 12,
            aliansiDelta: 16,
            pathId: 'pelindung',
            councilResponse: 'Semua utusan desa bangkit bertepuk tangan — inilah jiwa seorang Kage!',
          },
          {
            label: 'Tuntut Seluruh Desa Tunduk Mutlak pada Desa Pemburu',
            summary: 'Paksakan komando tunggal dengan ancaman militer.',
            keamananDelta: 6,
            rakyatDelta: -6,
            aliansiDelta: -16,
            pathId: 'penakluk',
            councilResponse: 'Beberapa utusan hampir meninggalkan ruangan karena sikap arogan tersebut.',
          },
        ],
      },
      {
        id: 'pol_3_2',
        speaker: 'Kepala Medis & Evakuasi',
        role: 'Pelindung Warga Sipil',
        portraitId: 'michi',
        situation:
          'Abu vulkanik mulai turun ke desa. Kita bisa menyalurkan cakra pelindung ke kubah evakuasi warga atau memusatkannya untuk senjata meriam cakra di benteng.',
        choices: [
          {
            label: 'Prioritaskan Kubah Evakuasi Warga & Andalkan Regu Pemburu Elit',
            summary: 'Keselamatan warga adalah harga mati; biar pemburu elit menjatuhkan naga.',
            keamananDelta: 10,
            rakyatDelta: 18,
            aliansiDelta: 10,
            pathId: 'pelindung',
            councilResponse: 'Warga menangis haru; tekad seluruh shinobi berkobar dua kali lipat!',
          },
          {
            label: 'Korbankan Kubah Warga demi Meriam Cakra Penuh',
            summary: 'Utamakan daya hancur walau penduduk terpapar abu panas.',
            keamananDelta: 10,
            rakyatDelta: -18,
            aliansiDelta: -8,
            pathId: 'penakluk',
            councilResponse: 'Kage menggeleng tegas: "Desa bukanlah batu benteng, melainkan rakyatnya!"',
          },
        ],
      },
    ],
    handSignRounds: [
      {
        jutsuTitle: 'Segel Agung Kandidat Kage: Harmoni Lima Elemen',
        description: 'Rangkai 5 segel sakral untuk menyatukan cakra Api, Air, Petir, Angin, dan Tanah!',
        sequence: ['tora', 'tatsu', 'saru', 'tori', 'ushi'],
        timeLimitSec: 20,
      },
    ],
  },
  {
    id: 'story_8',
    chapterNumber: 8,
    act: 3,
    actTitle: 'Babak III · Jalan Kandidat Kage',
    title: 'Bab 8: Gejolak Urat Bumi — Raja Bara Purba',
    subtitle: 'Perburuan Klimaks Penjaga Rimba · Pengukuhan Gelar Kage',
    kind: 'perburuan',
    minLevel: 44,
    requiredRank: 'Jounin',
    requiredMissionIds: ['m_a63', 'm_a66'],
    requiredMissionsCompleted: 26,
    requiredHuntsCompleted: 10,
    prerequisiteChapterId: 'story_7',
    unlockNote: 'Menyelesaikan Bab 8 menobatkanmu sebagai Kage & membuka Babak IV Pascakage!',
    narrativeIntro:
      'Langit di atas Desa Pemburu memerah membara! Raja Bara Purba — Naga Urat Bumi yang memicu gejolak chakra liar di seluruh Rimba Pemburu — menukik turun dengan sayap magma menyala. Tumbangkan sang Naga Purba di hadapan seluruh aliansi untuk dinobatkan sebagai Kage!',
    narrativeOutro:
      'Raungan terakhir Raja Bara Purba sirna bersama tenangnya aliran Urat Bumi dan terbitnya fajar keemasan! Di alun-alun Desa Pemburu, Hokage Yudai menyematkan jubah resmi KAGE di bahumu. Namun di kejauhan, retakan Enam Alam mulai terbuka...',
    rareMaterialId: 'mat_ns_sisik_naga',
    legendaTrophyId: 'mat_ns_trofi_raiden',
    dialogueScene: [
      {
        speaker: 'Hokage Yudai',
        role: 'Pemimpin Desa Pemburu',
        portraitId: 'hokage_yudai',
        text: 'Seluruh aliansi melihat ke kawah hari ini! Raja Bara Purba telah terbangun penuh — bila ia melewati benteng ini, lembah kita akan jadi lautan api.',
      },
      {
        speaker: 'Kenta',
        role: 'Pandai Besi Utama Desa',
        portraitId: 'kenta',
        text: 'Perlengkapanmu sudah kuperiksa tajam, Kage masa depan! Sebelum terjun ke kawah, pesan terakhir apa yang ingin kau serukan ke seluruh pasukan?',
        choices: [
          {
            label: 'Berdiri di belakangku — hari ini tak ada satu pun warga yang terluka!',
            summary: 'Jalur Pelindung Desa (+15)',
            pathId: 'pelindung',
            pathPoints: 15,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Pemimpin Desa Pemburu',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Pekikan semangat para shinobi mengguncang langit! Maju dan selamatkan Desa Pemburu!',
          },
          {
            label: 'Pecahkan mahkota tanduknya dulu untuk memutus resonansi Urat Bumi!',
            summary: 'Jalur Taktisi Bayangan (+15)',
            pathId: 'bayangan',
            pathPoints: 15,
            npcReplySpeaker: 'Kenta',
            npcReplyRole: 'Pandai Besi Utama Desa',
            npcReplyPortraitId: 'kenta',
            npcReplyText:
              'Presisi tanpa cela! Begitu tanduk magmanya retak, seluruh kawah akan melemah bersamanya.',
          },
          {
            label: 'Saksikan bagaimana seorang Kage menjatuhkan Naga Purba dengan tangannya sendiri!',
            summary: 'Jalur Penakluk Rimba (+15)',
            pathId: 'penakluk',
            pathPoints: 15,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Pemimpin Desa Pemburu',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Luar biasa! Tulis namamu dengan api di puncak sejarah Rimba Pemburu!',
          },
        ],
      },
    ],
    rewardXp: 34000,
    rewardGold: 24000,
    rewardTp: 900,
    rewardReputation: 120,
    rewardScrolls: 3,
    rewardJiwaChakra: 5,
    huntBattle: {
      title: 'Kisah Bab 8 · Raja Bara Purba (Klimaks)',
      subtitle: 'Naga Urat Bumi Penguasa Kawah! Pecahkan Mahkota Tanduk & Sayap Magmanya!',
      backdrop: 'volcano',
      monsterClass: 'Naga Urat Bumi · ★5',
      weaknessElement: 'air',
      breakablePart: 'Mahkota Tanduk & Sayap Magma',
      enemies: [
        {
          id: 'story_boss_crimson_wyvern',
          name: 'Raja Bara Purba · Naga Urat Bumi',
          level: 46,
          element: 'api',
          visualType: 'shogun_boss',
          monsterRigSpecies: 'naga_merah',
          isBoss: true,
          hdPortraitUrl: MHR_STORY_BOSS_PORTRAITS.crimsonWyvern,
          maxHp: 9400,
          maxCp: 1800,
          attack: 360,
          defense: 122,
          speed: 52,
          critChance: 26,
          dodgeChance: 15,
          jutsuIds: ['api_matahari_jounin', 'tanah_meteor_kuno', 'api_ledakan_neraka', 'tai_segel_yinyang'],
        },
      ],
    },
  },

  // =========================================================
  // BABAK IV — PASCAKAGE: KONSPIRASI ENAM ALAM (BAB 9–12)
  // =========================================================
  {
    id: 'story_9',
    chapterNumber: 9,
    act: 4,
    actTitle: 'Babak IV · Pascakage: Konspirasi Enam Alam',
    title: 'Bab 9: Gerbang Retak Enam Alam',
    subtitle: 'Ujian Segel Terlarang Kage · Menahan Runtuhnya Gerbang Dimensi',
    kind: 'hand_sign',
    minLevel: 50,
    requiredRank: 'Kage',
    requiredMissionIds: ['m_a67', 'm_a68'],
    requiredMissionsCompleted: 29,
    requiredHuntsCompleted: 12,
    prerequisiteChapterId: 'story_8',
    unlockNote: 'Khusus Kage · Pembuka Epilog Pascakage & drop Segel Dewa',
    narrativeIntro:
      'Tiga hari setelah penobatanmu sebagai Kage, langit malam di atas Kawah Urat Bumi terbelah oleh enam cincin ungu. Sosok bertopeng Vadar ternyata memanfaatkan gugurnya Raja Bara Purba untuk membuka Gerbang Enam Alam! Kamu harus merapal Segel Penahan Tingkat Kage sebelum gelombang dimensi melahap desa.',
    narrativeOutro:
      'Retakan langit berhasil dipersempit untuk sementara! Namun gema suara Vadar dari balik portal menegaskan bahwa pasukan Enam Alam sedang menuju Konklaf Lima Kage.',
    rareMaterialId: 'mat_ns_segel_dewa',
    legendaTrophyId: 'mat_ns_trofi_asura',
    dialogueScene: [
      {
        speaker: 'Black Ops',
        role: 'Komandan Intelijen ANBU',
        portraitId: 'blackops',
        text: 'Kage! Sensor di kawah mendeteksi enam pancaran cakra raksasa sekaligus. Vadar menanamkan paku segel terlarang tepat saat Raja Bara Purba tumbang!',
      },
      {
        speaker: 'Vadar',
        role: 'Utusan Gerbang Enam Alam',
        portraitId: 'vadar_masked',
        tone: 'enemy',
        text: 'Selamat atas gelar Kage barumu. Sayang sekali, dunia shinobi yang rapuh ini akan segera kami tulis ulang lewat Enam Alam. Cobalah tahan gerbang ini jika jarimu cukup cepat!',
        choices: [
          {
            label: 'Aktifkan perisai cakra warga di seluruh lembah sambil mengunci gerbang',
            summary: 'Jalur Pelindung Desa (+16)',
            pathId: 'pelindung',
            pathPoints: 16,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Penasihat Senior Kage',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Seluruh Jounin desa menyalurkan cakranya bersamamu! Kunci gerbang itu sekarang!',
          },
          {
            label: 'Balikkan aliran paku segel Vadar untuk melacak koordinat markas Enam Alam',
            summary: 'Jalur Taktisi Bayangan (+16)',
            pathId: 'bayangan',
            pathPoints: 16,
            npcReplySpeaker: 'Black Ops',
            npcReplyRole: 'Komandan Intelijen ANBU',
            npcReplyPortraitId: 'blackops',
            npcReplyText:
              'Cerdas! Sambil menutup celah, kita akan mencuri frekuensi dimensi mereka!',
          },
          {
            label: 'Hancurkan paku segelnya langsung dengan tekanan cakra Kage penuh!',
            summary: 'Jalur Penakluk Rimba (+16)',
            pathId: 'penakluk',
            pathPoints: 16,
            npcReplySpeaker: 'Vadar',
            npcReplyRole: 'Utusan Gerbang Enam Alam',
            npcReplyPortraitId: 'vadar_masked',
            npcReplyText:
              'Tekanan cakra yang gila! Mari kita lihat apakah segelmu tidak meleleh oleh arus Enam Alam!',
          },
        ],
      },
    ],
    rewardXp: 41000,
    rewardGold: 28000,
    rewardTp: 1050,
    rewardReputation: 90,
    rewardScrolls: 2,
    rewardJiwaChakra: 3,
    handSignRounds: [
      {
        jutsuTitle: 'Segel Kage I: Penahan Cincin Pertama',
        description: 'Kunci pusaran ungu pertama dengan 5 segel beruntun!',
        sequence: ['ne', 'tatsu', 'mi', 'saru', 'tora'],
        timeLimitSec: 19,
      },
      {
        jutsuTitle: 'Segel Kage II: Pembungkam Gema Dimensi',
        description: 'Putus resonansi Enam Alam lewat 5 segel presisi tinggi!',
        sequence: ['i', 'u', 'tori', 'uma', 'hitsuji'],
        timeLimitSec: 18,
      },
      {
        jutsuTitle: 'Segel Terlarang Kage: Kunci Enam Penjuru',
        description: 'Rangkai 6 segel puncak untuk memaksa Gerbang Enam Alam menyusut!',
        sequence: ['ushi', 'inu', 'tatsu', 'saru', 'tori', 'tora'],
        timeLimitSec: 21,
      },
    ],
  },
  {
    id: 'story_10',
    chapterNumber: 10,
    act: 4,
    actTitle: 'Babak IV · Pascakage: Konspirasi Enam Alam',
    title: 'Bab 10: Sidang Darurat Lima Kage',
    subtitle: 'Politik Puncak Benua · Menyatukan Lima Desa Melawan Enam Alam',
    kind: 'politik',
    minLevel: 55,
    requiredRank: 'Kage',
    requiredMissionIds: ['m_s1', 'm_s70'],
    requiredMissionsCompleted: 32,
    requiredHuntsCompleted: 14,
    prerequisiteChapterId: 'story_9',
    unlockNote: 'Sidang Lima Kage · Menentukan strategi akhir koalisi benua',
    narrativeIntro:
      'Para pemimpin Lima Desa Besar berkumpul dalam Sidang Darurat di Benteng Puncak Awan. Ketakutan akan Enam Alam memicu saling tuding antar-desa. Sebagai Kage baru yang pertama kali menahan Gerbang Dimensi, keputusanmu akan menentukan apakah Lima Desa bersatu atau hancur satu per satu.',
    narrativeOutro:
      'Kelima Kage mengetukkan cap persatuan di atas Gulungan Aliansi! Pasukan gabungan siap menggempur markas Vadar dan Gerbang Enam Alam!',
    rareMaterialId: 'mat_ns_segel_dewa',
    legendaTrophyId: 'mat_ns_trofi_kyuubi',
    dialogueScene: [
      {
        speaker: 'Utusan Desa Petir',
        role: 'Pemimpin Aliansi Petir',
        portraitId: 'raikage',
        text: 'Gerbang itu terbuka di wilayah Desa Pemburu! Bagaimana kami tahu desa kalian tidak diam-diam bersekutu dengan sosok Vadar itu?!',
      },
      {
        speaker: 'Akina',
        role: 'Pemimpin Desa Angin',
        portraitId: 'kazekage',
        text: 'Tenanglah! Jika kita saling mencurigai di meja ini, Enam Alam sudah menang sebelum perang dimulai. Kage Desa Pemburu, apa usulan terbesarmu?',
        choices: [
          {
            label: 'Buka seluruh intelijen dan bangun Pakta Perlindungan Lima Desa yang setara',
            summary: 'Jalur Pelindung Desa (+16)',
            pathId: 'pelindung',
            pathPoints: 16,
            npcReplySpeaker: 'Akina',
            npcReplyRole: 'Pemimpin Desa Angin',
            npcReplyPortraitId: 'kazekage',
            npcReplyText:
              'Keterbukaan seperti itulah yang layak memimpin aliansi. Desa Angin berdiri bersamamu!',
          },
          {
            label: 'Gunakan informasi bocor untuk menjebak mata-mata Vadar di dalam ruangan ini',
            summary: 'Jalur Taktisi Bayangan (+16)',
            pathId: 'bayangan',
            pathPoints: 16,
            npcReplySpeaker: 'Utusan Desa Air',
            npcReplyRole: 'Pemimpin Desa Air',
            npcReplyPortraitId: 'mizukage',
            npcReplyText:
              'Tajam sekali! Benar juga, Vadar pasti telah menanam telinga di salah satu delegasi.',
          },
          {
            label: 'Beri aku komando tombak terdepan — biar kekuatanku menjawab semua keraguan!',
            summary: 'Jalur Penakluk Rimba (+16)',
            pathId: 'penakluk',
            pathPoints: 16,
            npcReplySpeaker: 'Utusan Desa Petir',
            npcReplyRole: 'Pemimpin Aliansi Petir',
            npcReplyPortraitId: 'raikage',
            npcReplyText:
              'Haha! Aku suka nyalimu, Kage muda! Tapi buktikan dulu kebijaksanaanmu di tiga agenda darurat ini!',
          },
        ],
      },
    ],
    rewardXp: 47000,
    rewardGold: 32000,
    rewardTp: 1200,
    rewardReputation: 110,
    rewardScrolls: 2,
    rewardJiwaChakra: 3,
    politicalPassTotal: 178,
    politicalDilemmas: [
      {
        id: 'pol_4_1',
        speaker: 'Pemimpin Desa Petir',
        role: 'Panglima Aliansi Utara',
        portraitId: 'raikage',
        situation:
          'Desa Petir mengusulkan serangan membabi buta ke seluruh lembah berkabut di sekitar retakan, meski ada tiga desa kecil petani yang masih dievakuasi.',
        choices: [
          {
            label: 'Tunda Bombardir 2 Jam & Kawal Evakuasi Warga dengan Regu Cepat',
            summary: 'Selamatkan seluruh warga sipil lalu serang titik fokus secara akurat.',
            keamananDelta: 12,
            rakyatDelta: 16,
            aliansiDelta: 10,
            pathId: 'pelindung',
            councilResponse: 'Desa Angin dan Air memuji nuranimu; moral koalisi melonjak!',
          },
          {
            label: 'Kirim Tim Penyusup Senyap untuk Melumpuhkan Penjaga Portal Lebih Dulu',
            summary: 'Tanpa korban warga dan membuka celah telak bagi pasukan utama.',
            keamananDelta: 16,
            rakyatDelta: 8,
            aliansiDelta: 12,
            pathId: 'bayangan',
            councilResponse: 'Taktik kelas tinggi! Desa Petir pun mengakui efisiensi rencana ini.',
          },
          {
            label: 'Hantam Langsung Wilayah Kabut dengan Kekuatan Penuh',
            summary: 'Cepat memusnahkan musuh tetapi mengorbankan pemukiman sekitar.',
            keamananDelta: 10,
            rakyatDelta: -16,
            aliansiDelta: -10,
            pathId: 'penakluk',
            councilResponse: 'Keputusan kejam yang memicu protes keras dari sebagian besar Kage.',
          },
        ],
      },
      {
        id: 'pol_4_2',
        speaker: 'Ida',
        role: 'Pemimpin Desa Tanah',
        portraitId: 'tsuchikage',
        situation:
          'Cadangan Segel Dewa dan persenjataan langka terbatas. Bagaimana kita mendistribusikan perlengkapan tempur untuk pasukan Lima Desa?',
        choices: [
          {
            label: 'Tempa Senjata Khusus untuk Regu Pemburu Inti yang Menahan Bos Enam Alam',
            summary: 'Fokuskan kualitas puncak di garis depan tanpa membeda-bedakan asal desa.',
            keamananDelta: 16,
            rakyatDelta: 8,
            aliansiDelta: 12,
            pathId: 'penakluk',
            councilResponse: 'Semua Kage sepakat — ujung tombak yang kuat akan menyelamatkan ribuan prajurit.',
          },
          {
            label: 'Bagikan Rata ke Seluruh Pos Pertahanan Desa',
            summary: 'Jaga rasa adil seluruh pasukan dan lindungi jalur pengungsian.',
            keamananDelta: 10,
            rakyatDelta: 14,
            aliansiDelta: 12,
            pathId: 'pelindung',
            councilResponse: 'Kepercayaan antar-desa menguat erat tanpa rasa iri!',
          },
          {
            label: 'Simpan Sebagian Besar Hanya untuk Pasukan Desa Pemburu',
            summary: 'Utamakan desa sendiri di atas koalisi.',
            keamananDelta: 4,
            rakyatDelta: -4,
            aliansiDelta: -18,
            pathId: 'bayangan',
            councilResponse: 'Koalisi nyaris retak karena sikap tidak adil tersebut!',
          },
        ],
      },
      {
        id: 'pol_4_3',
        speaker: 'Akina',
        role: 'Pemimpin Desa Angin',
        portraitId: 'kazekage',
        situation:
          'Utusan Enam Alam mengirim pesan ancaman: serahkan Kage Desa Pemburu sebagai tawanan, atau mereka akan membangunkan monster Urat Bumi di kelima desa sekaligus.',
        choices: [
          {
            label: 'Tolak Tegas! Kita Hadapi Enam Alam Bersama di Gerbang Kawah',
            summary: 'Tunjukkan bahwa Lima Desa tak bisa dipecah belah oleh teror.',
            keamananDelta: 14,
            rakyatDelta: 14,
            aliansiDelta: 16,
            pathId: 'pelindung',
            councilResponse: 'Kelima Kage berdiri serentak — tekad aliansi tak tergoyahkan!',
          },
          {
            label: 'Pura-Pura Bernegosiasi Sambil Menyerang Balik Jalur Cakra Vadar',
            summary: 'Balikkan gertakan musuh menjadi perangkap mematikan.',
            keamananDelta: 16,
            rakyatDelta: 8,
            aliansiDelta: 14,
            pathId: 'bayangan',
            councilResponse: 'Siasat brilian! Musuh tidak akan menyangka serangan balik secepat ini.',
          },
          {
            label: 'Kirim Balasan Tantangan Duel Terbuka ke Markas Vadar',
            summary: 'Tarik seluruh perhatian musuh hanya padamu agar desa lain aman.',
            keamananDelta: 12,
            rakyatDelta: 12,
            aliansiDelta: 12,
            pathId: 'penakluk',
            councilResponse: 'Keberanian legendaris yang membakar semangat seluruh aliansi!',
          },
        ],
      },
    ],
  },
  {
    id: 'story_11',
    chapterNumber: 11,
    act: 4,
    actTitle: 'Babak IV · Pascakage: Konspirasi Enam Alam',
    title: 'Bab 11: Serbuan Bayangan Vadar',
    subtitle: 'Perburuan Bos Cerita · Vadar Bertopeng & Rubah Kabut Urat Bumi',
    kind: 'perburuan',
    minLevel: 60,
    requiredRank: 'Kage',
    requiredMissionIds: ['m_s72', 'm_s75'],
    requiredMissionsCompleted: 35,
    requiredHuntsCompleted: 16,
    prerequisiteChapterId: 'story_10',
    unlockNote: 'Pertempuran ganda melawan Vadar & Monster Panggilannya',
    narrativeIntro:
      'Di kaki Gerbang Enam Alam, Vadar akhirnya turun tangan langsung! Ia memanggil Rubah Kabut Urat Bumi bermuatan genjutsu purba untuk menahan barisan Lima Kage. Tumbangkan Vadar dan binatang panggilannya untuk membuka jalan ke inti Enam Alam!',
    narrativeOutro:
      'Topeng Vadar retak terbelah dua! Ia mundur ke balik gerbang dimensi sambil membangkitkan wujud penuh sang Utusan Enam Alam. Pertempuran terakhir menentukan nasib dunia shinobi sudah di depan mata!',
    rareMaterialId: 'mat_ns_segel_dewa',
    legendaTrophyId: 'mat_ns_trofi_kyuubi',
    dialogueScene: [
      {
        speaker: 'Vadar',
        role: 'Panglima Bayangan Enam Alam',
        portraitId: 'vadar_masked',
        tone: 'enemy',
        text: 'Jadi kau berhasil menyatukan Lima Kage yang keras kepala itu? Mengagumkan... namun di hadapan Rubah Kabut dan sabit bayanganku, persatuan kalian hanya akan jadi debu!',
      },
      {
        speaker: 'Shin',
        role: 'Komandan Pendamping Desa Pemburu',
        portraitId: 'shin',
        text: 'Hati-hati! Rubah Kabut itu memperkuat genjutsu Vadar setiap giliran. Bagaimana aba-aba seranganmu, Kage?',
        choices: [
          {
            label: 'Lindungi barisan sekutu dari kabut genjutsu, lalu balikkan serangan!',
            summary: 'Jalur Pelindung Desa (+18)',
            pathId: 'pelindung',
            pathPoints: 18,
            npcReplySpeaker: 'Shin',
            npcReplyRole: 'Komandan Pendamping',
            npcReplyPortraitId: 'shin',
            npcReplyText:
              'Formasi pelindung siap! Kami akan menjaga punggungmu sampai titik darah penghabisan!',
          },
          {
            label: 'Pecahkan ekor kristal Rubah Kabut lebih dulu untuk memutus kendali Vadar',
            summary: 'Jalur Taktisi Bayangan (+18)',
            pathId: 'bayangan',
            pathPoints: 18,
            npcReplySpeaker: 'Vadar',
            npcReplyRole: 'Panglima Bayangan Enam Alam',
            npcReplyPortraitId: 'vadar_masked',
            npcReplyText:
              'Tch! Kau bahkan menyadari sumber resonansinya... jangan harap semudah itu menyentuhnya!',
          },
          {
            label: 'Tebas keduanya sekaligus — topengmu akan hancur di sini hari ini!',
            summary: 'Jalur Penakluk Rimba (+18)',
            pathId: 'penakluk',
            pathPoints: 18,
            npcReplySpeaker: 'Vadar',
            npcReplyRole: 'Panglima Bayangan Enam Alam',
            npcReplyPortraitId: 'vadar_masked',
            npcReplyText:
              'Datanglah, Kage Pemburu! Tunjukkan batas kekuatanmu!',
          },
        ],
      },
    ],
    rewardXp: 53500,
    rewardGold: 40000,
    rewardTp: 1450,
    rewardReputation: 140,
    rewardScrolls: 3,
    rewardJiwaChakra: 5,
    huntBattle: {
      title: 'Kisah Bab 11 · Serbuan Bayangan Vadar',
      subtitle: 'Vadar Bertopeng & Rubah Kabut Urat Bumi menghalangi Gerbang Enam Alam!',
      backdrop: 'arena',
      monsterClass: 'Vadar & Rubah Kabut · ★5',
      weaknessElement: 'petir',
      breakablePart: 'Mahkota Rubah & Ekor Kabut',
      enemies: [
        {
          id: 'story_boss_vadar_masked',
          name: 'Vadar · Panglima Bayangan',
          level: 53,
          element: 'petir',
          visualType: 'shinobi',
          isBoss: false,
          maxHp: 6400,
          maxCp: 1600,
          attack: 385,
          defense: 128,
          speed: 58,
          critChance: 28,
          dodgeChance: 18,
          weaponStyle: 'sabit_gelap',
          outfitPrimary: '#18181B',
          outfitAccent: '#DC2626',
          appearance: {
            gender: 'pria',
            hairStyle: 4,
            hairColor: '#1E1B4B',
            skinColor: '#EBC2A1',
            headbandColor: '#7F1D1D',
            faceStyle: 3,
            faceAccessory: 'masker',
            headgear: 'topeng_anbu',
            armorStyle: 'jubah_akatsuki',
          },
          jutsuIds: ['gen_bulan_merah', 'petir_naga_kirin', 'gen_belenggu_cermin', 'tai_segel_yinyang'],
        },
        {
          id: 'story_boss_vadar_kitsune',
          name: 'Rubah Kabut Urat Bumi',
          level: 54,
          element: 'air',
          visualType: 'kitsune_boss',
          monsterRigSpecies: 'tamamitsune',
          isBoss: true,
          monsterSize: 'large',
          variantTier: 'apex',
          breakablePartLabel: 'Mahkota Kabut & Ekor Roh',
          maxHp: 11200,
          maxCp: 2200,
          attack: 410,
          defense: 138,
          speed: 54,
          critChance: 26,
          dodgeChance: 16,
          jutsuIds: ['air_naga_tsunami', 'gen_kawanan_gagak', 'air_penjara_beku', 'api_ledakan_neraka'],
        },
      ],
    },
  },
  {
    id: 'story_12',
    chapterNumber: 12,
    act: 4,
    actTitle: 'Babak IV · Pascakage: Konspirasi Enam Alam',
    title: 'Bab 12: Klimaks Enam Alam — Takdir Sang Kage',
    subtitle: 'Pertempuran Puncak Pascakage · 3 Ending Bercabang Sesuai Jalur Shinobimu',
    kind: 'perburuan',
    minLevel: 65,
    requiredRank: 'Kage',
    requiredMissionIds: ['m_s77', 'm_s78'],
    requiredMissionsCompleted: 38,
    requiredHuntsCompleted: 18,
    prerequisiteChapterId: 'story_11',
    unlockNote: 'Klimaks Babak IV · Membuka Ending & Gelar Permanen Jalur Shinobi!',
    narrativeIntro:
      'Di inti Gerbang Enam Alam, Vadar melepas topengnya dan menyatukan seluruh energi Enam Alam bersama Inkarnasi Naga Urat Bumi! Lima Desa menahan napas menanti hasil duel pamungkasmu. Kemenangan di sini akan mengukir takdir akhir dunia shinobi sesuai Jalur Shinobi pilihanmu!',
    narrativeOutro:
      'Gerbang Enam Alam runtuh dalam cahaya keemasan! Takdir dunia shinobi kini terukir abadi sesuai jalan yang kau pilih.',
    rareMaterialId: 'mat_ns_segel_dewa',
    legendaTrophyId: 'mat_ns_trofi_raiden',
    dialogueScene: [
      {
        speaker: 'Vadar (Bangkit)',
        role: 'Avatar Enam Alam',
        portraitId: 'vadar_awakened',
        tone: 'enemy',
        text: 'Akhirnya kau berdiri di jantung Enam Alam, Kage! Dunia shinobi selalu melahirkan perang karena kelemahan pemimpinnya. Serahkan takdir benua ini pada Enam Alam!',
      },
      {
        speaker: 'Utusan Enam Alam',
        role: 'Gema Dimensi Terlarang',
        portraitId: 'utusan_enam_alam',
        tone: 'enemy',
        text: 'Pilih sumpah akhirmu sebelum Inkarnasi Urat Bumi melahap langit. Dengan cara apa kau akan membentuk era baru jika engkau menang hari ini?',
        choices: [
          {
            label: 'Dengan perdamaian dan ikatan tulus antar-warga Lima Desa! (Ending Pelindung)',
            summary: 'Menguatkan Jalur Pelindung Desa (+25)',
            pathId: 'pelindung',
            pathPoints: 25,
            npcReplySpeaker: 'Hokage Yudai',
            npcReplyRole: 'Pemimpin Senior Desa Pemburu',
            npcReplyPortraitId: 'hokage_yudai',
            npcReplyText:
              'Seluruh hati rakyat Lima Desa menyala bersamamu! Akhiri kegelapan Enam Alam dan sambut fajar baru!',
          },
          {
            label: 'Dengan kewaspadaan mutlak dan kendali senyap dari balik tirai! (Ending Bayangan)',
            summary: 'Menguatkan Jalur Taktisi Bayangan (+25)',
            pathId: 'bayangan',
            pathPoints: 25,
            npcReplySpeaker: 'Black Ops',
            npcReplyRole: 'Komandan Intelijen ANBU',
            npcReplyPortraitId: 'blackops',
            npcReplyText:
              'Tak ada konspirasi yang akan lolos lagi dari pengawasan kita. Tuntaskan Vadar sekarang, Kage!',
          },
          {
            label: 'Dengan kekuatan mutlak sang Kage Pemburu yang tak seorang pun berani tantang! (Ending Penakluk)',
            summary: 'Menguatkan Jalur Penakluk Rimba (+25)',
            pathId: 'penakluk',
            pathPoints: 25,
            npcReplySpeaker: 'Vadar (Bangkit)',
            npcReplyRole: 'Avatar Enam Alam',
            npcReplyPortraitId: 'vadar_awakened',
            npcReplyText:
              'Menarik! Mari kita adu siapa penguasa sejati di antara langit dan bumi!',
          },
        ],
      },
    ],
    rewardXp: 62000,
    rewardGold: 58000,
    rewardTp: 2000,
    rewardReputation: 200,
    rewardScrolls: 4,
    rewardJiwaChakra: 8,
    huntBattle: {
      title: 'Kisah Bab 12 · Klimaks Enam Alam (Vadar & Inkarnasi Naga)',
      subtitle: 'Pertempuran Puncak Pascakage! Hancurkan Avatar Enam Alam & Inkarnasi Naga Urat Bumi!',
      backdrop: 'volcano',
      monsterClass: 'Avatar Enam Alam · ★6',
      weaknessElement: 'angin',
      breakablePart: 'Mahkota Enam Alam & Sayap Dimensi',
      enemies: [
        {
          id: 'story_boss_vadar_awakened',
          name: 'Vadar · Avatar Enam Alam',
          level: 58,
          element: 'petir',
          visualType: 'shinobi',
          isBoss: false,
          maxHp: 8200,
          maxCp: 2200,
          attack: 445,
          defense: 150,
          speed: 62,
          critChance: 30,
          dodgeChance: 20,
          weaponStyle: 'pedang_petir',
          outfitPrimary: '#312E81',
          outfitAccent: '#FACC15',
          appearance: {
            gender: 'pria',
            hairStyle: 7,
            hairColor: '#E2E8F0',
            skinColor: '#EBC2A1',
            headbandColor: '#4C1D95',
            faceStyle: 5,
            faceAccessory: 'tanda_klan',
            headgear: 'tanduk_oni',
            armorStyle: 'jubah_raijin',
          },
          jutsuIds: ['petir_roh_dewa', 'gen_bulan_merah', 'angin_sayap_garuda', 'api_matahari_jounin'],
        },
        {
          id: 'story_boss_six_realms_dragon',
          name: 'Naga Enam Alam · Inkarnasi Purba',
          level: 60,
          element: 'api',
          visualType: 'shogun_boss',
          monsterRigSpecies: 'naga_merah',
          isBoss: true,
          monsterSize: 'large',
          variantTier: 'legenda',
          breakablePartLabel: 'Mahkota Enam Alam & Sayap Dimensi',
          hdPortraitUrl: MHR_STORY_BOSS_PORTRAITS.crimsonWyvern,
          maxHp: 14800,
          maxCp: 2800,
          attack: 470,
          defense: 162,
          speed: 58,
          critChance: 30,
          dodgeChance: 16,
          jutsuIds: ['api_matahari_jounin', 'tanah_meteor_kuno', 'api_ledakan_neraka', 'petir_naga_kirin'],
        },
      ],
    },
  },

  // =========================================================
  // EKSPANSI BABAK I–IV · MITOLOGI JEPANG & ELDER DRAGON (LV.35–70)
  // =========================================================
  {
    id: 'story_1_ex',
    chapterNumber: 13,
    chapterCode: 'I-EX',
    isExpansion: true,
    act: 1,
    actTitle: 'Babak I · Kebangkitan Shinobi Terpilih',
    title: 'Bab I-EX: Gema Kuil Tengu & Raja Gagak Badai',
    subtitle: 'Ekspansi Babak I · Perburuan Yokai Agung Daitengu Kurohane',
    kind: 'perburuan',
    minLevel: 35,
    requiredRank: 'Chunin',
    prerequisiteChapterId: 'story_3',
    requiredMissionIds: ['m_b1', 'm_b39'],
    requiredMissionsCompleted: 14,
    requiredHuntsCompleted: 4,
    unlockNote: 'Ekspansi Babak I (Lv.35) · Membuka bahan tempa Set Badai Daitengu & Trofi Topeng Daitengu',
    narrativeIntro:
      'Setelah gejolak Kaki Biru mereda di Babak I, badai angin hitam tiba-tiba menyapu puncak Kuil Tengu tua di utara Lembah Rimba. Arsip rahasia Menara Kage mengungkap bahwa segel kuno Daitengu Kurohane — Raja Gagak Badai — retak akibat gelombang chakra yang pernah meluap dari Urat Bumi.',
    narrativeOutro:
      'Kipas daun zamrud Daitengu berhenti berputar dan badai di puncak gunung akhirnya mereda! Sebelum menghilang ke balik kabut, sang Raja Gagak menundukkan kepala mengakui keahlianmu dan meninggalkan Bulu Hitam Daitengu serta Topeng Keramat sebagai bukti kehormatan.',
    rareMaterialId: 'mat_myth_daitengu',
    legendaTrophyId: 'mat_trofi_daitengu',
    rewardXp: 12800,
    rewardGold: 16500,
    rewardTp: 540,
    rewardReputation: 26,
    rewardScrolls: 2,
    rewardJiwaChakra: 2,
    dialogueScene: [
      {
        speaker: 'Kage Yudai',
        role: 'Pemimpin Desa Pemburu',
        portraitId: 'kage',
        tone: 'npc',
        text: 'Ingat getaran Urat Bumi saat ujian Chunin dulu? Ternyata guncangan itu meretakkan segel Kuil Puncak Gunung. Daitengu Kurohane telah bangkit dan menutup jalur angin ke timur desa.',
      },
      {
        speaker: 'Daitengu Kurohane',
        role: 'Raja Gagak Badai · Yokai Agung',
        portraitId: 'shogun',
        tone: 'enemy',
        text: 'Kalian manusia kembali merusak keseimbangan angin rimba! Tunjukkan apakah pendekar Chunin zaman ini layak melangkah melewati gerbang badai gunungku!',
        choices: [
          {
            label: 'Sumpah menjaga kuil & memulihkan segel angin desa',
            summary: 'Jalur Pelindung (+12) · Menegaskan niat menjaga harmoni warga dan gunung',
            pathId: 'pelindung',
            pathPoints: 12,
            npcReplySpeaker: 'Daitengu Kurohane',
            npcReplyRole: 'Raja Gagak Badai',
            npcReplyPortraitId: 'shogun',
            npcReplyText: 'Kata-kata mulia mudah diucapkan, shinobi muda. Buktikan keteguhan sumpahmu di tengah pusaran kipasku!',
          },
          {
            label: 'Amati pola kepakan sayap & incar celah topeng merahnya',
            summary: 'Jalur Bayangan (+12) · Analisis taktis titik lemah organ yokai',
            pathId: 'bayangan',
            pathPoints: 12,
            npcReplySpeaker: 'Kenji · Pengawas ANBU',
            npcReplyRole: 'Komandan Intelijen',
            npcReplyPortraitId: 'anbu',
            npcReplyText: 'Tepat sekali. Pecahkan Sayap Gagak dan Kipas Daunnya terlebih dahulu agar badai areanya menyempit!',
          },
          {
            label: 'Tantang duel langsung demi menguasai puncak badai',
            summary: 'Jalur Penakluk (+12) · Menghadapi sang Raja Gagak dengan keberanian mutlak',
            pathId: 'penakluk',
            pathPoints: 12,
            npcReplySpeaker: 'Daitengu Kurohane',
            npcReplyRole: 'Raja Gagak Badai',
            npcReplyPortraitId: 'shogun',
            npcReplyText: 'Ha! Semangat pendekar sejati yang lama tak kulihat! Bersiaplah menerima badai penuh Kurohane!',
          },
        ],
      },
      {
        speaker: 'Tetua Penguji',
        role: 'Penjaga Arsip Mitologi',
        portraitId: 'elder',
        tone: 'ally',
        text: 'Gunakan elemen Api jika mampu, dan bidik bagian tubuhnya! Jika topeng atau kipasnya retak, kendali badainya akan buyar!',
      },
    ],
    huntBattle: {
      title: 'Ekspansi Babak I · Daitengu Kurohane',
      subtitle: 'Puncak Kuil Tengu · Pecahkan Topeng, Sayap & Kipas Keramat',
      backdrop: 'forest',
      monsterClass: 'Yokai Agung · Raja Tengu Puncak',
      weaknessElement: 'api',
      breakablePart: 'Topeng Merah, Sayap Gagak Badai & Kipas Keramat',
      enemies: [
        {
          id: 'story_boss_daitengu',
          name: 'Daitengu Kurohane · Raja Gagak Badai',
          level: 36,
          element: 'angin',
          visualType: 'kitsune_boss',
          mythicBossVisualId: 'daitengu',
          monsterRigSpecies: 'myth_daitengu',
          monsterSize: 'large',
          isBoss: true,
          breakablePartLabel: 'Topeng Merah, Sayap Gagak & Kipas Keramat',
          hdPortraitUrl: MHR_STORY_BOSS_PORTRAITS.daitengu,
          maxHp: 6450,
          maxCp: 1460,
          attack: 318,
          defense: 102,
          speed: 52,
          critChance: 25,
          dodgeChance: 17,
          jutsuIds: ['angin_sayap_garuda', 'angin_tarian_badai', 'angin_tornado_raksasa', 'gen_kawanan_gagak'],
        },
      ],
    },
  },
  {
    id: 'story_2_ex',
    chapterNumber: 14,
    chapterCode: 'II-EX',
    isExpansion: true,
    act: 2,
    actTitle: 'Babak II · Ujian Pemimpin & Pemburu Agung',
    title: 'Bab II-EX: Benteng Kabut Oeyama & Sumpah Oni',
    subtitle: 'Ekspansi Babak II · Perburuan Yokai Agung Shuten Doji',
    kind: 'perburuan',
    minLevel: 45,
    requiredRank: 'Jounin',
    prerequisiteChapterId: 'story_6',
    requiredMissionIds: ['m_a1', 'm_a_benteng'],
    requiredMissionsCompleted: 22,
    requiredHuntsCompleted: 7,
    unlockNote: 'Ekspansi Babak II (Lv.45) · Membuka bahan tempa Set Oni Oeyama & Trofi Mahkota Oni',
    narrativeIntro:
      'Laporan pengintai pasca-Babak II mengungkap bahwa benteng batu di lereng Gunung Oeyama mulai membara merah darah. Shuten Doji, Panglima Oni kuno yang legendaris, bangkit bersama gada vulkanik Kanabo miliknya dan menantang para Jounin Desa Pemburu.',
    narrativeOutro:
      'Gada Kanabo Shuten Doji terbelah memercikkan bara emas! Sang Panglima Oni tertawa puas mengakui kekuatan Jounin Desa Pemburu dan menyerahkan Tanduk Bara serta Mahkota Oeyama sebelum terlelap kembali ke dalam gunung.',
    rareMaterialId: 'mat_myth_shuten',
    legendaTrophyId: 'mat_trofi_shuten',
    rewardXp: 19500,
    rewardGold: 26800,
    rewardTp: 780,
    rewardReputation: 34,
    rewardScrolls: 3,
    rewardJiwaChakra: 3,
    dialogueScene: [
      {
        speaker: 'Master Goro',
        role: 'Pandai Besi Agung Desa',
        portraitId: 'blacksmith',
        tone: 'npc',
        text: 'Besi vulkanik yang menyala di puncak Oeyama bukan logam biasa — itu bara dari gada Kanabo milik Shuten Doji! Jika kau membawa tanduk baranya, aku bisa menempa Zirah Oni terkuat untukmu.',
      },
      {
        speaker: 'Shuten Doji',
        role: 'Panglima Oni Agung Oeyama',
        portraitId: 'shogun',
        tone: 'enemy',
        text: 'Gahahaha! Akhirnya seorang Jounin berani mendaki benteng Oeyama! Mari kita lihat apakah zirah desamu sanggup menahan satu ayunan Kanabo nerakaku!',
        choices: [
          {
            label: 'Hentikan amukan Oni sebelum lahar mencapai desa perbatasan',
            summary: 'Jalur Pelindung (+14) · Menahan laju bencana demi keselamatan warga',
            pathId: 'pelindung',
            pathPoints: 14,
            npcReplySpeaker: 'Shuten Doji',
            npcReplyRole: 'Panglima Oni Agung',
            npcReplyPortraitId: 'shogun',
            npcReplyText: 'Pelindung yang keras kepala! Maka jadilah perisai bagi desamu dan tahan hantamanku ini!',
          },
          {
            label: 'Pancing ayunan beratnya lalu hancurkan zirah bahu & Kanabo',
            summary: 'Jalur Bayangan (+14) · Taktik melemahkan senjata utama musuh',
            pathId: 'bayangan',
            pathPoints: 14,
            npcReplySpeaker: 'Hana · Pengintai Rimba',
            npcReplyRole: 'Jounin Ekspedisi',
            npcReplyPortraitId: 'hunter',
            npcReplyText: 'Cerdas! Saat tanduk emas atau Kanabo-nya retak, serangan ledakan apinya akan melambat drastis!',
          },
          {
            label: 'Adu kekuatan penuh di jantung kawah benteng Oeyama',
            summary: 'Jalur Penakluk (+14) · Membuktikan supremasi tempur di hadapan Oni Agung',
            pathId: 'penakluk',
            pathPoints: 14,
            npcReplySpeaker: 'Shuten Doji',
            npcReplyRole: 'Panglima Oni Agung',
            npcReplyPortraitId: 'shogun',
            npcReplyText: 'Itulah jawaban yang kutunggu! Mari berpesta dalam adu kekuatan sejati, shinobi!',
          },
        ],
      },
      {
        speaker: 'Hana · Pengintai Rimba',
        role: 'Jounin Ekspedisi',
        portraitId: 'hunter',
        tone: 'ally',
        text: 'Waspadai Ledakan Neraka miliknya — teknik elemen Air sangat efektif meredam bara Oeyama!',
      },
    ],
    huntBattle: {
      title: 'Ekspansi Babak II · Shuten Doji',
      subtitle: 'Benteng Oeyama · Pecahkan Tanduk Emas, Zirah Bahu & Gada Kanabo',
      backdrop: 'volcano',
      monsterClass: 'Yokai Agung · Panglima Oni',
      weaknessElement: 'air',
      breakablePart: 'Tanduk Emas Oni, Zirah Oeyama & Gada Kanabo',
      enemies: [
        {
          id: 'story_boss_shuten',
          name: 'Shuten Doji · Oni Agung Oeyama',
          level: 46,
          element: 'api',
          visualType: 'shogun_boss',
          mythicBossVisualId: 'shuten',
          monsterRigSpecies: 'myth_shuten',
          monsterSize: 'large',
          isBoss: true,
          breakablePartLabel: 'Tanduk Emas Oni, Zirah Oeyama & Gada Kanabo',
          hdPortraitUrl: MHR_STORY_BOSS_PORTRAITS.shuten,
          maxHp: 10600,
          maxCp: 1860,
          attack: 428,
          defense: 142,
          speed: 45,
          critChance: 27,
          dodgeChance: 11,
          jutsuIds: ['api_matahari_jounin', 'api_ledakan_neraka', 'tanah_gempa_bumi', 'bl_api_hitam'],
        },
      ],
    },
  },
  {
    id: 'story_3_ex',
    chapterNumber: 15,
    chapterCode: 'III-EX',
    isExpansion: true,
    act: 3,
    actTitle: 'Babak III · Jalan Kandidat Kage',
    title: 'Bab III-EX: Retaknya Segel Sungai Hi & Delapan Kepala',
    subtitle: 'Ekspansi Babak III · Perburuan Elder Dragon Yamata no Orochi',
    kind: 'perburuan',
    minLevel: 56,
    requiredRank: 'Kage',
    prerequisiteChapterId: 'story_8',
    requiredMissionIds: ['m_a58', 'm_a64'],
    requiredMissionsCompleted: 30,
    requiredHuntsCompleted: 10,
    unlockNote: 'Ekspansi Babak III (Lv.56) · Membuka bahan tempa Set Elder Kusanagi & Trofi Bilah Orochi',
    narrativeIntro:
      'Di balik perayaan diangkatnya kandidat Kage di Babak III, segel suci di hulu Sungai Hi retak oleh badai halilintar ungu. Dari dasar lembah bangkit Elder Dragon legendaris berkepala delapan — Yamata no Orochi — yang menyimpan bilah Kusanagi di ujung ekornya.',
    narrativeOutro:
      'Petir ungu yang membelah lembah akhirnya padam saat sisik Kusanagi dan ekor pedang Yamata no Orochi takluk di tanganmu! Para utusan Lima Desa menyaksikan langsung mengapa gelar Kage layak berada di pundakmu.',
    rareMaterialId: 'mat_elder_yamata',
    legendaTrophyId: 'mat_trofi_yamata',
    rewardXp: 31500,
    rewardGold: 42500,
    rewardTp: 1150,
    rewardReputation: 45,
    rewardScrolls: 4,
    rewardJiwaChakra: 4,
    dialogueScene: [
      {
        speaker: 'Kage Yudai',
        role: 'Pemimpin Desa Pemburu',
        portraitId: 'kage',
        tone: 'npc',
        text: 'Ini bukan monster rimba biasa — ini Elder Dragon dari kitab kuno Sungai Hi: Yamata no Orochi! Delapan kepalanya menyedot petir langit dan mengancam seluruh jalur sungai Lima Desa.',
      },
      {
        speaker: 'Yamata no Orochi',
        role: 'Elder Dragon Delapan Kepala',
        portraitId: 'shogun',
        tone: 'enemy',
        text: 'GRAAAAAHHH!! Delapan mata memandang fana yang berani mendekat! Arus petir Sungai Hi dan bilah Kusanagi purba akan melumat tahta Kage-mu!',
        choices: [
          {
            label: 'Bentangkan barikade cakra untuk melindungi hilir Lima Desa',
            summary: 'Jalur Pelindung (+16) · Mengamankan aliran sungai dan warga sekitar',
            pathId: 'pelindung',
            pathPoints: 16,
            npcReplySpeaker: 'Kage Yudai',
            npcReplyRole: 'Pemimpin Desa Pemburu',
            npcReplyPortraitId: 'kage',
            npcReplyText: 'Tekad seorang Kage sejati! Pasukan segel akan menjaga hilir sementara kau menaklukkan sang Elder Dragon!',
          },
          {
            label: 'Putus sinkronisasi kepala utama & lumpuhkan ekor Kusanagi',
            summary: 'Jalur Bayangan (+16) · Membongkar kekuatan inti Elder Dragon secara presisi',
            pathId: 'bayangan',
            pathPoints: 16,
            npcReplySpeaker: 'Kenji · Pengawas ANBU',
            npcReplyRole: 'Komandan Intelijen',
            npcReplyPortraitId: 'anbu',
            npcReplyText: 'Brilian! Jika Mahkota Kepala Utama dan Sisik Kusanagi pecah, badai petir delapan kepalanya tidak bisa menyebar!',
          },
          {
            label: 'Tebas badai petir & rebut kehormatan Pembantai Elder Dragon',
            summary: 'Jalur Penakluk (+16) · Menunjukkan dominasi mutlak di hadapan naga purba',
            pathId: 'penakluk',
            pathPoints: 16,
            npcReplySpeaker: 'Master Goro',
            npcReplyRole: 'Pandai Besi Agung Desa',
            npcReplyPortraitId: 'blacksmith',
            npcReplyText: 'Tunjukkan taringmu, Kage! Bawa pulang Sisik Kusanagi-nya agar kita tempa pedang petir teragung sepanjang masa!',
          },
        ],
      },
      {
        speaker: 'Tetua Penguji',
        role: 'Penjaga Arsip Mitologi',
        portraitId: 'elder',
        tone: 'ally',
        text: 'Elemen Tanah mampu meredam arus halilintar Elder Dragon ini. Fokus pecahkan sisik dan ekor pedangnya!',
      },
    ],
    huntBattle: {
      title: 'Ekspansi Babak III · Yamata no Orochi',
      subtitle: 'Lembah Sungai Hi · Elder Dragon Delapan Kepala · Pecahkan 3 Zona',
      backdrop: 'volcano',
      monsterClass: 'Elder Dragon · Naga Petir Purba',
      weaknessElement: 'tanah',
      breakablePart: 'Mahkota Kepala Utama, Sisik Kusanagi & Ekor Pedang',
      enemies: [
        {
          id: 'story_boss_yamata',
          name: 'Yamata no Orochi · Elder Dragon',
          level: 58,
          element: 'petir',
          visualType: 'orochi_boss',
          mythicBossVisualId: 'yamata',
          monsterRigSpecies: 'elder_yamata',
          monsterSize: 'large',
          isBoss: true,
          breakablePartLabel: 'Mahkota Kepala Utama, Sisik Kusanagi & Ekor Pedang',
          hdPortraitUrl: MHR_STORY_BOSS_PORTRAITS.yamata,
          maxHp: 16800,
          maxCp: 2650,
          attack: 565,
          defense: 186,
          speed: 55,
          critChance: 30,
          dodgeChance: 15,
          jutsuIds: ['petir_naga_kirin', 'petir_badai_langit', 'petir_roh_dewa', 'petir_rantai_belenggu'],
        },
      ],
    },
  },
  {
    id: 'story_4_ex',
    chapterNumber: 16,
    chapterCode: 'IV-EX',
    isExpansion: true,
    act: 4,
    actTitle: 'Babak IV · Pascakage: Konspirasi Enam Alam',
    title: 'Bab IV-EX: Singgasana Badai Surgawi & Mandat Langit',
    subtitle: 'Ekspansi Puncak Babak IV · Elder Dragon Amatsumagatsuchi',
    kind: 'perburuan',
    minLevel: 68,
    requiredRank: 'Kage',
    prerequisiteChapterId: 'story_12',
    requiredMissionIds: ['m_s71', 'm_s76'],
    requiredMissionsCompleted: 38,
    requiredHuntsCompleted: 14,
    unlockNote: 'Ekspansi Puncak Babak IV (Lv.68–70) · Membuka bahan tempa Set Elder Surgawi Amatsu & Trofi Surgawi',
    narrativeIntro:
      'Ketika celah Enam Alam ditutup di akhir Babak IV, awan pualam berkilau menyelimuti puncak Menara Kage. Amatsumagatsuchi — Elder Dragon Penguasa Badai Surgawi — turun dari cakrawala untuk menguji apakah sang Kage Pemburu benar-benar pantas memikul mandat penjaga langit dan bumi.',
    narrativeOutro:
      'Tirai awan badai terbuka menyisakan langit biru keemasan yang tenang! Amatsumagatsuchi menggemakan raungan restu sebelum naik kembali ke singgasana awan, menganugerahkan Permata Awan Amatsu kepada legenda abadi Desa Pemburu.',
    rareMaterialId: 'mat_elder_amatsu',
    legendaTrophyId: 'mat_trofi_amatsu',
    rewardXp: 48000,
    rewardGold: 64000,
    rewardTp: 1650,
    rewardReputation: 65,
    rewardScrolls: 5,
    rewardJiwaChakra: 5,
    dialogueScene: [
      {
        speaker: 'Tetua Penguji',
        role: 'Penjaga Arsip Enam Alam',
        portraitId: 'elder',
        tone: 'npc',
        text: 'Langit di atas puncak menara terbuka... Itu Amatsumagatsuchi, Elder Dragon Badai Surgawi! Ia hanya turun sekali dalam seribu tahun saat seorang Kage berhasil menutup bencana Enam Alam.',
      },
      {
        speaker: 'Amatsumagatsuchi',
        role: 'Elder Dragon Badai Surgawi',
        portraitId: 'kage',
        tone: 'enemy',
        text: 'Wahai Kage penutup Enam Alam... Langit menyaksikan tekadmu. Hadapilah ujian badai surgawiku untuk membuktikan bahwa era baru Lima Desa layak berdiri di bawah cakrawala!',
        choices: [
          {
            label: 'Terima ujian langit dengan sumpah perdamaian abadi',
            summary: 'Jalur Pelindung (+20) · Menyatukan tekad seluruh warga Desa Pemburu',
            pathId: 'pelindung',
            pathPoints: 20,
            npcReplySpeaker: 'Amatsumagatsuchi',
            npcReplyRole: 'Elder Dragon Badai Surgawi',
            npcReplyPortraitId: 'kage',
            npcReplyText: 'Hati yang jernih bagai mata air pegunungan. Mari kita uji keteguhanmu dalam derasnya badai langit!',
          },
          {
            label: 'Baca arus tekanan awan & incar sirip badai surgawinya',
            summary: 'Jalur Bayangan (+20) · Menembus pertahanan surgawi dengan presisi sempurna',
            pathId: 'bayangan',
            pathPoints: 20,
            npcReplySpeaker: 'Amatsumagatsuchi',
            npcReplyRole: 'Elder Dragon Badai Surgawi',
            npcReplyPortraitId: 'kage',
            npcReplyText: 'Pengamatan tajam yang menembus kabut cakrawala. Tunjukkan ketepatan langkahmu, sang Taktisi!',
          },
          {
            label: 'Melompat menyongsong badai demi menaklukkan puncak legenda',
            summary: 'Jalur Penakluk (+20) · Menjawab panggilan Elder Dragon dengan kekuatan tertinggi',
            pathId: 'penakluk',
            pathPoints: 20,
            npcReplySpeaker: 'Amatsumagatsuchi',
            npcReplyRole: 'Elder Dragon Badai Surgawi',
            npcReplyPortraitId: 'kage',
            npcReplyText: 'Keberanian yang mengguncang awan! Mari benturkan puncak kekuatanmu melawan badai surgawiku!',
          },
        ],
      },
      {
        speaker: 'Kage Yudai',
        role: 'Pemimpin Desa Pemburu',
        portraitId: 'kage',
        tone: 'ally',
        text: 'Seluruh desa menyaksikan duel puncak ini! Gunakan jurus Petir dan pecahkan Sirip Tirai Badainya untuk meruntuhkan tsunami langit!',
      },
    ],
    huntBattle: {
      title: 'Ekspansi Puncak Babak IV · Amatsumagatsuchi',
      subtitle: 'Singgasana Awan Surgawi · Elder Dragon Puncak · Pecahkan 3 Zona',
      backdrop: 'arena',
      monsterClass: 'Elder Dragon · Penguasa Langit Badai',
      weaknessElement: 'petir',
      breakablePart: 'Tanduk Awan Surgawi, Sirip Tirai Badai & Ekor Pusaran',
      enemies: [
        {
          id: 'story_boss_amatsu',
          name: 'Amatsumagatsuchi · Elder Dragon',
          level: 70,
          element: 'air',
          visualType: 'shogun_boss',
          mythicBossVisualId: 'amatsu',
          monsterRigSpecies: 'elder_amatsu',
          monsterSize: 'large',
          isBoss: true,
          breakablePartLabel: 'Tanduk Awan Surgawi, Sirip Tirai Badai & Ekor Pusaran',
          hdPortraitUrl: MHR_STORY_BOSS_PORTRAITS.amatsu,
          maxHp: 24800,
          maxCp: 3400,
          attack: 720,
          defense: 235,
          speed: 62,
          critChance: 32,
          dodgeChance: 18,
          jutsuIds: ['air_naga_tsunami', 'air_penjara_beku', 'bl_badai_salju', 'angin_tornado_raksasa'],
        },
      ],
    },
  },
];

export const STORY_CHAPTER_BY_ID: Record<string, StoryChapterDef> = Object.fromEntries(
  STORY_CHAPTERS.map((c) => [c.id, c])
);

// ==========================================
// NORMALISASI & HELPER PROGRESI CERITA
// ==========================================
const GRADE_WEIGHT: Record<StoryMasteryGrade, number> = { B: 1, A: 2, S: 3 };

export function pickBetterGrade(
  prev: StoryMasteryGrade | undefined,
  next: StoryMasteryGrade
): StoryMasteryGrade {
  if (!prev) return next;
  return GRADE_WEIGHT[next] >= GRADE_WEIGHT[prev] ? next : prev;
}

export function createFreshStoryProgress(): StoryProgressState {
  return {
    completedChapterIds: [],
    kageReputation: 0,
    councilScore: 0,
    handSignBestStreak: 0,
    kageCandidateUnlocked: false,
    pathScores: { pelindung: 0, bayangan: 0, penakluk: 0 },
    chapterMastery: {},
    recordedChoices: [],
    unlockedTitleIds: [],
    equippedTitleId: null,
    unlockedEndings: [],
  };
}

export function normalizeStoryProgress(
  raw?: Partial<StoryProgressState> | null
): StoryProgressState {
  const base = createFreshStoryProgress();
  if (!raw) return base;
  const completed = Array.isArray(raw.completedChapterIds)
    ? Array.from(new Set(raw.completedChapterIds.filter((id) => Boolean(STORY_CHAPTER_BY_ID[id]))))
    : [];

  const pathScores: Record<StoryPathId, number> = {
    pelindung: Math.max(0, Math.floor(raw.pathScores?.pelindung ?? 0)),
    bayangan: Math.max(0, Math.floor(raw.pathScores?.bayangan ?? 0)),
    penakluk: Math.max(0, Math.floor(raw.pathScores?.penakluk ?? 0)),
  };

  const chapterMastery: Record<string, StoryChapterMasteryRecord> = {};
  if (raw.chapterMastery && typeof raw.chapterMastery === 'object') {
    for (const [cid, rec] of Object.entries(raw.chapterMastery)) {
      if (!STORY_CHAPTER_BY_ID[cid] || !rec) continue;
      chapterMastery[cid] = {
        bestGradeByDifficulty: { ...(rec.bestGradeByDifficulty ?? {}) },
        clearCount: Math.max(0, Math.floor(rec.clearCount ?? 0)),
        maxContractsCleared: Math.max(0, Math.floor(rec.maxContractsCleared ?? 0)),
      };
    }
  }
  // Backfill legacy completed chapters so veteran saves show Normal clear right away
  for (const cid of completed) {
    if (!chapterMastery[cid]) {
      chapterMastery[cid] = {
        bestGradeByDifficulty: { normal: 'A' },
        clearCount: 1,
        maxContractsCleared: 0,
      };
    }
  }

  const recordedChoices: StoryRecordedChoice[] = Array.isArray(raw.recordedChoices)
    ? raw.recordedChoices.filter(
        (c) =>
          Boolean(c && STORY_CHAPTER_BY_ID[c.chapterId] && STORY_PATHS[c.pathId])
      )
    : [];

  const unlockedTitleIds = Array.isArray(raw.unlockedTitleIds)
    ? Array.from(new Set(raw.unlockedTitleIds.filter((id) => Boolean(STORY_TITLE_BY_ID[id]))))
    : [];

  const equippedTitleId =
    raw.equippedTitleId && unlockedTitleIds.includes(raw.equippedTitleId)
      ? raw.equippedTitleId
      : unlockedTitleIds[0] ?? null;

  const unlockedEndings: StoryPathId[] = Array.isArray(raw.unlockedEndings)
    ? Array.from(new Set(raw.unlockedEndings.filter((e): e is StoryPathId => Boolean(STORY_PATHS[e]))))
    : [];

  const baseNormalized: StoryProgressState = {
    completedChapterIds: completed,
    kageReputation: Math.max(0, Math.floor(raw.kageReputation ?? 0)),
    councilScore: Math.max(0, Math.floor(raw.councilScore ?? 0)),
    handSignBestStreak: Math.max(0, Math.floor(raw.handSignBestStreak ?? 0)),
    kageCandidateUnlocked: Boolean(raw.kageCandidateUnlocked || completed.includes('story_8')),
    pathScores,
    chapterMastery,
    recordedChoices,
    unlockedTitleIds,
    equippedTitleId,
    unlockedEndings,
  };

  const titleEval = evaluateStoryTitleUnlocks(baseNormalized);
  return {
    ...baseNormalized,
    unlockedTitleIds: titleEval.nextTitleIds,
    equippedTitleId:
      baseNormalized.equippedTitleId && titleEval.nextTitleIds.includes(baseNormalized.equippedTitleId)
        ? baseNormalized.equippedTitleId
        : titleEval.nextTitleIds[0] ?? null,
  };
}

export function getDominantShinobiPath(sp: StoryProgressState): StoryPathId {
  const scores = sp.pathScores ?? { pelindung: 0, bayangan: 0, penakluk: 0 };
  let best: StoryPathId = 'pelindung';
  let bestVal = -1;
  for (const pid of STORY_PATH_ORDER) {
    const val = scores[pid] ?? 0;
    if (val > bestVal) {
      bestVal = val;
      best = pid;
    }
  }
  return best;
}

export function getChapterBestOverallGrade(
  sp: StoryProgressState,
  chapterId: string
): StoryMasteryGrade | null {
  const rec = sp.chapterMastery?.[chapterId];
  if (!rec) return null;
  let best: StoryMasteryGrade | null = null;
  for (const diff of STORY_DIFFICULTY_ORDER) {
    const g = rec.bestGradeByDifficulty[diff];
    if (g) best = pickBetterGrade(best ?? undefined, g);
  }
  return best;
}

export function countTotalStorySRanks(sp: StoryProgressState): number {
  let count = 0;
  for (const rec of Object.values(sp.chapterMastery ?? {})) {
    for (const diff of STORY_DIFFICULTY_ORDER) {
      if (rec.bestGradeByDifficulty[diff] === 'S') count += 1;
    }
  }
  return count;
}

export function countLegendaChaptersCleared(sp: StoryProgressState): number {
  let count = 0;
  for (const rec of Object.values(sp.chapterMastery ?? {})) {
    if (rec.bestGradeByDifficulty.legenda) count += 1;
  }
  return count;
}

// ==========================================
// EVALUASI GELAR PERMANEN & BONUS STAT PASIF
// ==========================================
export function evaluateStoryTitleUnlocks(sp: StoryProgressState): {
  nextTitleIds: string[];
  newlyUnlocked: StoryPermanentTitleDef[];
} {
  const existing = new Set(sp.unlockedTitleIds ?? []);
  const newlyUnlocked: StoryPermanentTitleDef[] = [];

  const act1To3Ids = ['story_1', 'story_2', 'story_3', 'story_4', 'story_5', 'story_6', 'story_7', 'story_8'];
  const handSignSCount = STORY_CHAPTERS.filter(
    (c) =>
      (c.kind === 'hand_sign' || c.kind === 'gabungan') &&
      getChapterBestOverallGrade(sp, c.id) === 'S'
  ).length;
  const politikSCount = STORY_CHAPTERS.filter(
    (c) =>
      (c.kind === 'politik' || c.kind === 'gabungan') &&
      getChapterBestOverallGrade(sp, c.id) === 'S'
  ).length;
  const maxContractsEver = Math.max(
    0,
    ...Object.values(sp.chapterMastery ?? {}).map((r) => r.maxContractsCleared ?? 0)
  );
  const legendaCleared = countLegendaChaptersCleared(sp);
  const totalSRanks = countTotalStorySRanks(sp);
  const endings = sp.unlockedEndings ?? [];

  const checkCondition = (id: string): boolean => {
    switch (id) {
      case 'title_penjaga_rimba':
        return act1To3Ids.every((cid) => sp.completedChapterIds.includes(cid));
      case 'title_ahli_segel':
        return handSignSCount >= 2 || sp.handSignBestStreak >= 12;
      case 'title_diplomat_lima_desa':
        return politikSCount >= 2 || sp.councilScore >= 200;
      case 'title_cahaya_pelindung':
        return endings.includes('pelindung');
      case 'title_taktisi_tirai':
        return endings.includes('bayangan');
      case 'title_kaisar_rimba':
        return endings.includes('penakluk');
      case 'title_penakluk_legenda':
        return legendaCleared >= 3 || maxContractsEver >= 2;
      case 'title_penguasa_enam_alam':
        return totalSRanks >= 6;
      case 'title_penakluk_yokai_agung':
        return (
          sp.completedChapterIds.includes('story_1_ex') &&
          sp.completedChapterIds.includes('story_2_ex')
        );
      case 'title_pembantai_elder_dragon':
        return (
          sp.completedChapterIds.includes('story_3_ex') &&
          sp.completedChapterIds.includes('story_4_ex')
        );
      default:
        return false;
    }
  };

  for (const title of STORY_PERMANENT_TITLES) {
    if (!existing.has(title.id) && checkCondition(title.id)) {
      existing.add(title.id);
      newlyUnlocked.push(title);
    }
  }

  return {
    nextTitleIds: Array.from(existing),
    newlyUnlocked,
  };
}

export interface StoryTitlePassiveTotals {
  atkPct: number;
  hpPct: number;
  cpPct: number;
  defPct: number;
  critPct: number;
  dodgePct: number;
  speedFlat: number;
  unlockedCount: number;
}

export function getStoryTitlePassiveBonuses(profile: NinjaProfile): StoryTitlePassiveTotals {
  const sp = normalizeStoryProgress(profile.storyProgress);
  const totals: StoryTitlePassiveTotals = {
    atkPct: 0,
    hpPct: 0,
    cpPct: 0,
    defPct: 0,
    critPct: 0,
    dodgePct: 0,
    speedFlat: 0,
    unlockedCount: (sp.unlockedTitleIds ?? []).length,
  };

  for (const tid of sp.unlockedTitleIds ?? []) {
    const def = STORY_TITLE_BY_ID[tid];
    if (!def) continue;
    totals.atkPct += def.passive.atkPct ?? 0;
    totals.hpPct += def.passive.hpPct ?? 0;
    totals.cpPct += def.passive.cpPct ?? 0;
    totals.defPct += def.passive.defPct ?? 0;
    totals.critPct += def.passive.critPct ?? 0;
    totals.dodgePct += def.passive.dodgePct ?? 0;
    totals.speedFlat += def.passive.speedFlat ?? 0;
  }

  return totals;
}

export function getEquippedStoryTitle(profile: NinjaProfile): StoryPermanentTitleDef | null {
  const sp = normalizeStoryProgress(profile.storyProgress);
  if (!sp.equippedTitleId) return null;
  return STORY_TITLE_BY_ID[sp.equippedTitleId] ?? null;
}

// ==========================================
// PERHITUNGAN HADIAH REPLAY & KONTRAK TANTANGAN
// ==========================================
export interface StoryRewardPreview {
  xp: number;
  gold: number;
  tp: number;
  reputation: number;
  scrolls: number;
  jiwaChakra: number;
  materials: { materialId: string; count: number }[];
  totalMultiplierPct: number;
}

export function computeStoryRewardPreview(
  chapter: StoryChapterDef,
  difficulty: StoryDifficulty,
  contractIds: StoryChallengeContractId[],
  isFirstClear: boolean
): StoryRewardPreview {
  const diffSpec = STORY_DIFFICULTIES[difficulty];
  const uniqueContracts = Array.from(new Set(contractIds));
  const contractBonusPct = uniqueContracts.reduce(
    (sum, cid) => sum + (STORY_CONTRACT_BY_ID[cid]?.rewardBonusPct ?? 0),
    0
  );
  const contractExtraMaterials = uniqueContracts.reduce(
    (sum, cid) => sum + (STORY_CONTRACT_BY_ID[cid]?.extraMaterialCount ?? 0),
    0
  );
  const contractExtraJiwa = uniqueContracts.reduce(
    (sum, cid) => sum + (STORY_CONTRACT_BY_ID[cid]?.extraJiwaChakra ?? 0),
    0
  );
  const contractExtraRep = uniqueContracts.reduce(
    (sum, cid) => sum + (STORY_CONTRACT_BY_ID[cid]?.extraReputation ?? 0),
    0
  );

  const baseMult = isFirstClear ? diffSpec.firstClearMult : diffSpec.replayRewardMult;
  const totalMult = baseMult * (1 + contractBonusPct / 100);

  const xp = Math.max(80, Math.round(chapter.rewardXp * totalMult));
  const gold = Math.max(120, Math.round(chapter.rewardGold * totalMult));
  const tp = Math.max(15, Math.round(chapter.rewardTp * totalMult));
  const reputation =
    (isFirstClear ? chapter.rewardReputation : Math.round(chapter.rewardReputation * (difficulty === 'legenda' ? 0.5 : difficulty === 'veteran' ? 0.3 : 0.15))) +
    contractExtraRep;
  const scrolls =
    (isFirstClear ? chapter.rewardScrolls ?? 0 : 0) +
    (difficulty === 'legenda' && uniqueContracts.length >= 2 ? 1 : 0);

  const jiwaChakra =
    (isFirstClear ? chapter.rewardJiwaChakra ?? 0 : 0) +
    diffSpec.bonusJiwaChakra +
    contractExtraJiwa;

  const baseMaterialCount =
    (isFirstClear ? 1 : 0) + diffSpec.bonusMaterialCount + contractExtraMaterials;
  const materials: { materialId: string; count: number }[] = [];
  if (baseMaterialCount > 0) {
    materials.push({ materialId: chapter.rareMaterialId, count: baseMaterialCount });
  }
  if (difficulty === 'legenda' && chapter.legendaTrophyId) {
    materials.push({ materialId: chapter.legendaTrophyId, count: 1 });
  }

  return {
    xp,
    gold,
    tp,
    reputation,
    scrolls,
    jiwaChakra,
    materials,
    totalMultiplierPct: Math.round(totalMult * 100),
  };
}

export function getScaledHandSignTimeLimit(
  baseSec: number,
  difficulty: StoryDifficulty,
  contractIds: StoryChallengeContractId[]
): number {
  const diffDelta = STORY_DIFFICULTIES[difficulty].handSignTimeDeltaSec;
  let secs = baseSec + diffDelta;
  if (contractIds.includes('no_items')) secs -= 1;
  if (contractIds.includes('enraged_foes')) secs = Math.round(secs * 0.78);
  return Math.max(7, secs);
}

export function getScaledPoliticalPassTarget(
  basePass: number,
  difficulty: StoryDifficulty,
  contractIds: StoryChallengeContractId[]
): number {
  let req = basePass + STORY_DIFFICULTIES[difficulty].councilPassDelta;
  if (contractIds.includes('solo_duel')) req += 6;
  if (contractIds.includes('iron_will')) req += 12;
  return Math.min(240, req);
}

export function evaluateHandSignGrade(
  mistakes: number,
  avgTimeRatioLeft: number,
  ironWill: boolean
): StoryMasteryGrade {
  if (mistakes === 0 && (avgTimeRatioLeft >= 0.35 || ironWill)) return 'S';
  if (mistakes <= 1 && avgTimeRatioLeft >= 0.2) return 'A';
  return 'B';
}

export function evaluatePoliticalGrade(
  totalScore: number,
  passTarget: number
): StoryMasteryGrade {
  const margin = totalScore - passTarget;
  if (margin >= 24 || totalScore >= 210) return 'S';
  if (margin >= 10) return 'A';
  return 'B';
}

export function evaluateBattleStoryGrade(params: {
  playerHpRatio: number;
  partsBrokenCount: number;
  difficulty: StoryDifficulty;
  contractsCount: number;
  ironWill: boolean;
}): StoryMasteryGrade {
  const { playerHpRatio, partsBrokenCount, difficulty, contractsCount, ironWill } = params;
  const sHpThreshold = ironWill ? 0.7 : 0.55;
  if (
    playerHpRatio >= sHpThreshold &&
    (partsBrokenCount >= 1 || contractsCount >= 1 || difficulty !== 'normal' || playerHpRatio >= 0.75)
  ) {
    return 'S';
  }
  if (playerHpRatio >= 0.32 || partsBrokenCount >= 1) {
    return 'A';
  }
  return 'B';
}

export function recordStoryDialogueChoice(
  profile: NinjaProfile,
  chapterId: string,
  choice: StoryDialogueChoiceSpec
): NinjaProfile {
  const sp = normalizeStoryProgress(profile.storyProgress);
  const currentScores = sp.pathScores ?? { pelindung: 0, bayangan: 0, penakluk: 0 };
  const nextChoices = [
    ...(sp.recordedChoices ?? []).filter((c) => c.chapterId !== chapterId),
    {
      chapterId,
      choiceLabel: choice.label,
      pathId: choice.pathId,
      decidedAt: Date.now(),
    },
  ];
  return {
    ...profile,
    storyProgress: {
      ...sp,
      pathScores: {
        ...currentScores,
        [choice.pathId]: (currentScores[choice.pathId] ?? 0) + choice.pathPoints,
      },
      recordedChoices: nextChoices,
    },
  };
}

export function applyStoryChapterMasteryUpdate(params: {
  prevSp: StoryProgressState;
  chapter: StoryChapterDef;
  difficulty: StoryDifficulty;
  contractIds: StoryChallengeContractId[];
  grade: StoryMasteryGrade;
  reputationGain: number;
  extraCouncilScore?: number;
  extraStreak?: number;
}): {
  nextSp: StoryProgressState;
  newlyUnlockedTitles: StoryPermanentTitleDef[];
  unlockedEndingNow?: StoryPathId;
} {
  const {
    prevSp,
    chapter,
    difficulty,
    contractIds,
    grade,
    reputationGain,
    extraCouncilScore = 0,
    extraStreak = 0,
  } = params;

  const firstClear = !prevSp.completedChapterIds.includes(chapter.id);
  const prevRec = prevSp.chapterMastery?.[chapter.id] ?? {
    bestGradeByDifficulty: {},
    clearCount: 0,
    maxContractsCleared: 0,
  };

  const nextRec: StoryChapterMasteryRecord = {
    bestGradeByDifficulty: {
      ...prevRec.bestGradeByDifficulty,
      [difficulty]: pickBetterGrade(prevRec.bestGradeByDifficulty[difficulty], grade),
    },
    clearCount: prevRec.clearCount + 1,
    maxContractsCleared: Math.max(prevRec.maxContractsCleared, contractIds.length),
  };

  const nextEndings = new Set<StoryPathId>(prevSp.unlockedEndings ?? []);
  let unlockedEndingNow: StoryPathId | undefined;
  if (chapter.id === 'story_12') {
    const dominant = getDominantShinobiPath(prevSp);
    if (!nextEndings.has(dominant)) {
      unlockedEndingNow = dominant;
    }
    nextEndings.add(dominant);
  }

  const interimSp: StoryProgressState = {
    ...prevSp,
    completedChapterIds: firstClear
      ? [...prevSp.completedChapterIds, chapter.id]
      : prevSp.completedChapterIds,
    kageReputation: prevSp.kageReputation + reputationGain,
    councilScore: Math.max(prevSp.councilScore, extraCouncilScore),
    handSignBestStreak: Math.max(prevSp.handSignBestStreak, extraStreak),
    kageCandidateUnlocked: prevSp.kageCandidateUnlocked || chapter.id === 'story_8',
    chapterMastery: {
      ...(prevSp.chapterMastery ?? {}),
      [chapter.id]: nextRec,
    },
    unlockedEndings: Array.from(nextEndings),
  };

  const titleEval = evaluateStoryTitleUnlocks(interimSp);
  const nextSp: StoryProgressState = {
    ...interimSp,
    unlockedTitleIds: titleEval.nextTitleIds,
    equippedTitleId:
      interimSp.equippedTitleId ?? titleEval.newlyUnlocked[0]?.id ?? titleEval.nextTitleIds[0] ?? null,
  };

  return {
    nextSp,
    newlyUnlockedTitles: titleEval.newlyUnlocked,
    unlockedEndingNow,
  };
}

// ==========================================
// CHECK SYARAT UJIAN & UNLOCK BAB
// ==========================================
export function hasCompletedChuninStory(profile: NinjaProfile): boolean {
  const sp = normalizeStoryProgress(profile.storyProgress);
  return CHUNIN_REQUIRED_STORY_IDS.every((id) => sp.completedChapterIds.includes(id));
}

export function hasCompletedJouninStory(profile: NinjaProfile): boolean {
  const sp = normalizeStoryProgress(profile.storyProgress);
  return JOUNIN_REQUIRED_STORY_IDS.every((id) => sp.completedChapterIds.includes(id));
}

export function getChuninStoryProgressCount(profile: NinjaProfile): { done: number; total: number } {
  const sp = normalizeStoryProgress(profile.storyProgress);
  const done = CHUNIN_REQUIRED_STORY_IDS.filter((id) => sp.completedChapterIds.includes(id)).length;
  return { done, total: CHUNIN_REQUIRED_STORY_IDS.length };
}

export function getJouninStoryProgressCount(profile: NinjaProfile): { done: number; total: number } {
  const sp = normalizeStoryProgress(profile.storyProgress);
  const done = JOUNIN_REQUIRED_STORY_IDS.filter((id) => sp.completedChapterIds.includes(id)).length;
  return { done, total: JOUNIN_REQUIRED_STORY_IDS.length };
}

export interface StoryGateItem {
  key: string;
  layer: 1 | 2 | 3;
  kind: 'prereq' | 'level' | 'rank' | 'specific_mission' | 'missions' | 'hunts';
  label: string;
  detail: string;
  met: boolean;
  missionId?: string;
  actionModal?: 'missions' | 'hunting' | 'exam';
  actionLabel?: string;
}

export interface StoryTripleGateLayer {
  layer: 1 | 2 | 3;
  title: string;
  met: boolean;
  summary: string;
  items: StoryGateItem[];
}

export interface TripleLayerGateResult {
  unlocked: boolean;
  reason?: string;
  gates: StoryGateItem[];
  layers: [StoryTripleGateLayer, StoryTripleGateLayer, StoryTripleGateLayer];
  missingMissionIds: string[];
}

export function getCompletedHuntCount(profile: NinjaProfile): number {
  const uniqueDefeated = new Set<string>(profile.defeatedBossIds ?? []);
  const starKeys = Object.keys(profile.huntingProgress?.clearedStars ?? {});
  for (const k of starKeys) uniqueDefeated.add(k);
  const starSum = Object.values(profile.huntingProgress?.clearedStars ?? {}).reduce(
    (acc, n) => acc + Math.max(0, Number(n) || 0),
    0
  );
  return Math.max(uniqueDefeated.size, starSum);
}

/**
 * GERBANG 3 LAPIS (Triple-Layer Story Progression Gate):
 *  - Lapis 1: Level Shinobi Minimum (+ Bab Sebelumnya)
 *  - Lapis 2: Peringkat Shinobi (Genin -> Chunin -> Jounin -> Kage)
 *  - Lapis 3: Misi Wajib (Misi Spesifik Bernama + Total Misi Desa + Perburuan Monster)
 */
export function evaluateTripleLayerGate(
  chapter: StoryChapterDef,
  profile: NinjaProfile,
  hasRankFn: (current: NinjaRank, req?: NinjaRank) => boolean
): TripleLayerGateResult {
  const sp = normalizeStoryProgress(profile.storyProgress);
  const completedMissions = new Set<string>(profile.completedMissionIds ?? []);
  const layer1Items: StoryGateItem[] = [];
  const layer2Items: StoryGateItem[] = [];
  const layer3Items: StoryGateItem[] = [];
  const missingMissionIds: string[] = [];

  // --- LAPIS 1: LEVEL & PREREQ BAB ---
  if (chapter.prerequisiteChapterId) {
    const prev = STORY_CHAPTER_BY_ID[chapter.prerequisiteChapterId];
    const met = sp.completedChapterIds.includes(chapter.prerequisiteChapterId);
    layer1Items.push({
      key: `prereq_${chapter.prerequisiteChapterId}`,
      layer: 1,
      kind: 'prereq',
      label: prev ? `Tuntaskan Bab ${prev.chapterNumber}` : 'Tuntaskan Bab Sebelumnya',
      detail: met ? 'Tuntas' : 'Belum selesai',
      met,
    });
  }

  const levelMet = profile.level >= chapter.minLevel;
  layer1Items.push({
    key: 'level',
    layer: 1,
    kind: 'level',
    label: `Level ${chapter.minLevel}`,
    detail: `Lv.${profile.level} / ${chapter.minLevel}`,
    met: levelMet,
    actionModal: 'missions',
    actionLabel: 'Ke Balai Misi',
  });

  // --- LAPIS 2: PERINGKAT SHINOBI ---
  const reqRank: NinjaRank = chapter.requiredRank ?? 'Genin';
  const rankMet = hasRankFn(profile.rank, reqRank);
  layer2Items.push({
    key: 'rank',
    layer: 2,
    kind: 'rank',
    label: `Peringkat ${reqRank}`,
    detail: rankMet ? `${profile.rank} (Lolos)` : `Saat ini ${profile.rank}`,
    met: rankMet,
    actionModal: 'exam',
    actionLabel: 'Ke Ujian Peringkat',
  });

  // --- LAPIS 3: MISI WAJIB (SPESIFIK + TOTAL + PERBURUAN) ---
  for (const mId of chapter.requiredMissionIds ?? []) {
    const mMeta = MISSION_TITLE_BY_ID[mId];
    const met = completedMissions.has(mId);
    if (!met) missingMissionIds.push(mId);
    layer3Items.push({
      key: `mission_${mId}`,
      layer: 3,
      kind: 'specific_mission',
      missionId: mId,
      label: mMeta ? `Misi Wajib [Rank ${mMeta.rank}]: ${mMeta.title}` : `Misi Wajib (${mId})`,
      detail: met ? 'Selesai' : 'Belum',
      met,
      actionModal: 'missions',
      actionLabel: 'Ambil Misi',
    });
  }

  if (chapter.requiredMissionsCompleted && chapter.requiredMissionsCompleted > 0) {
    const doneCount = completedMissions.size;
    const met = doneCount >= chapter.requiredMissionsCompleted;
    layer3Items.push({
      key: 'missions_total',
      layer: 3,
      kind: 'missions',
      label: `Total ${chapter.requiredMissionsCompleted} Misi Desa`,
      detail: `${Math.min(doneCount, chapter.requiredMissionsCompleted)} / ${chapter.requiredMissionsCompleted}`,
      met,
      actionModal: 'missions',
      actionLabel: 'Ke Balai Misi',
    });
  }

  if (chapter.requiredHuntsCompleted && chapter.requiredHuntsCompleted > 0) {
    const huntCount = getCompletedHuntCount(profile);
    const met = huntCount >= chapter.requiredHuntsCompleted;
    layer3Items.push({
      key: 'hunts_total',
      layer: 3,
      kind: 'hunts',
      label: `${chapter.requiredHuntsCompleted} Perburuan Monster`,
      detail: `${Math.min(huntCount, chapter.requiredHuntsCompleted)} / ${chapter.requiredHuntsCompleted}`,
      met,
      actionModal: 'hunting',
      actionLabel: 'Ke Balai Perburuan',
    });
  }

  const layer1Met = layer1Items.every((i) => i.met);
  const layer2Met = layer2Items.every((i) => i.met);
  const layer3Met = layer3Items.every((i) => i.met);

  const layers: [StoryTripleGateLayer, StoryTripleGateLayer, StoryTripleGateLayer] = [
    {
      layer: 1,
      title: 'Lapis 1 · Level & Alur Bab',
      met: layer1Met,
      summary: `Min Lv.${chapter.minLevel}`,
      items: layer1Items,
    },
    {
      layer: 2,
      title: 'Lapis 2 · Peringkat Shinobi',
      met: layer2Met,
      summary: `Peringkat ${reqRank}`,
      items: layer2Items,
    },
    {
      layer: 3,
      title: 'Lapis 3 · Misi Wajib & Perburuan',
      met: layer3Met,
      summary:
        layer3Items.length === 0
          ? 'Terbuka'
          : `${layer3Items.filter((i) => i.met).length}/${layer3Items.length} Tuntas`,
      items: layer3Items,
    },
  ];

  const gates = [...layer1Items, ...layer2Items, ...layer3Items];
  const firstUnmet = gates.find((g) => !g.met);
  if (!firstUnmet) {
    return { unlocked: true, gates, layers, missingMissionIds };
  }

  const reasonMap: Record<StoryGateItem['kind'], string> = {
    prereq: `${firstUnmet.label} terlebih dahulu`,
    level: `Lapis 1: Butuh ${firstUnmet.label} (${firstUnmet.detail})`,
    rank: `Lapis 2: Butuh ${firstUnmet.label}`,
    specific_mission: `Lapis 3: Tuntaskan ${firstUnmet.label}`,
    missions: `Lapis 3: Butuh ${firstUnmet.label} (${firstUnmet.detail})`,
    hunts: `Lapis 3: Butuh ${firstUnmet.label} (${firstUnmet.detail})`,
  };

  return {
    unlocked: false,
    reason: reasonMap[firstUnmet.kind],
    gates,
    layers,
    missingMissionIds,
  };
}

export function evaluateStoryChapterGates(
  chapter: StoryChapterDef,
  profile: NinjaProfile,
  hasRankFn: (current: NinjaRank, req?: NinjaRank) => boolean
): TripleLayerGateResult {
  return evaluateTripleLayerGate(chapter, profile, hasRankFn);
}

export function isStoryChapterUnlocked(
  chapter: StoryChapterDef,
  profile: NinjaProfile,
  hasRankFn: (current: NinjaRank, req?: NinjaRank) => boolean
): TripleLayerGateResult {
  return evaluateTripleLayerGate(chapter, profile, hasRankFn);
}

/**
 * Authoritative hard guard invoked before briefing, dialogue advance, minigame, or story battle start.
 */
export function assertStoryChapterUnlocked(
  chapter: StoryChapterDef,
  profile: NinjaProfile,
  hasRankFn: (current: NinjaRank, req?: NinjaRank) => boolean
): { allowed: boolean; error?: string; result: TripleLayerGateResult } {
  const result = evaluateTripleLayerGate(chapter, profile, hasRankFn);
  if (!result.unlocked) {
    return {
      allowed: false,
      error: result.reason ?? 'Gerbang 3 Lapis belum terpenuhi untuk menjalankan bab ini.',
      result,
    };
  }
  return { allowed: true, result };
}

/**
 * Maps mandatory mission IDs required by the player's next locked Story Chapter
 * so Balai Misi can highlight exact missions needed to pass Layer 3.
 */
export function getActiveStoryRequiredMissionMap(
  profile: NinjaProfile,
  hasRankFn: (current: NinjaRank, req?: NinjaRank) => boolean
): Record<string, { chapterNumber: number; chapterTitle: string }> {
  const sp = normalizeStoryProgress(profile.storyProgress);
  const out: Record<string, { chapterNumber: number; chapterTitle: string }> = {};
  for (const ch of STORY_CHAPTERS) {
    if (sp.completedChapterIds.includes(ch.id)) continue;
    const gate = evaluateTripleLayerGate(ch, profile, hasRankFn);
    if (gate.missingMissionIds.length > 0) {
      for (const mId of gate.missingMissionIds) {
        if (!out[mId]) {
          out[mId] = { chapterNumber: ch.chapterNumber, chapterTitle: ch.title };
        }
      }
      // Focus highlight on the earliest upcoming chapter(s) up to 2 chapters ahead
      if (Object.keys(out).length >= 4) break;
    }
  }
  return out;
}

export function getNextStoryChapter(profile: NinjaProfile): StoryChapterDef | null {
  const sp = normalizeStoryProgress(profile.storyProgress);
  return STORY_CHAPTERS.find((c) => !sp.completedChapterIds.includes(c.id)) ?? null;
}

export function buildStoryHuntBattleConfig(
  chapter: StoryChapterDef,
  difficulty: StoryDifficulty = 'normal',
  contractIds: StoryChallengeContractId[] = [],
  isFirstClear = true
): BattleConfig | null {
  if (!chapter.huntBattle) return null;

  const diffSpec = STORY_DIFFICULTIES[difficulty];
  const uniqueContracts = Array.from(new Set(contractIds));
  const enraged = uniqueContracts.includes('enraged_foes');
  const hpMult = diffSpec.enemyHpMult * (enraged ? 1.35 : 1);
  const atkMult = diffSpec.enemyAtkMult * (enraged ? 1.25 : 1);
  const defMult = difficulty === 'legenda' ? 1.28 : difficulty === 'veteran' ? 1.12 : 1;
  const spdBonus = difficulty === 'legenda' ? 8 : difficulty === 'veteran' ? 4 : 0;

  const storyRigMap: Record<
    string,
    { species: 'magnamaru' | 'raijinga' | 'naga_merah' | 'tamamitsune'; part: string }
  > = {
    story_3: { species: 'magnamaru', part: 'Moncong & Lengan Cakar Biru' },
    story_6: { species: 'raijinga', part: 'Taring Petir & Surai Bermuatan' },
    story_8: { species: 'naga_merah', part: 'Mahkota Tanduk & Sayap Magma' },
    story_11: { species: 'tamamitsune', part: 'Mahkota Kabut & Ekor Roh' },
    story_12: { species: 'naga_merah', part: 'Mahkota Enam Alam & Sayap Dimensi' },
  };
  const rigInfo = storyRigMap[chapter.id];

  const enrichedEnemies = chapter.huntBattle.enemies.map((e) => {
    const scaled: EnemyTemplate = {
      ...e,
      level: e.level + diffSpec.minRecommendedLevelDelta,
      maxHp: Math.round(e.maxHp * hpMult),
      attack: Math.round(e.attack * atkMult),
      defense: Math.round(e.defense * defMult),
      speed: Math.round(e.speed + spdBonus),
    };
    if (e.isBoss && rigInfo) {
      return {
        ...scaled,
        monsterRigSpecies: e.monsterRigSpecies ?? rigInfo.species,
        monsterSize: 'large' as const,
        breakablePartLabel: e.breakablePartLabel ?? rigInfo.part,
      };
    }
    return scaled;
  });

  const rewards = computeStoryRewardPreview(chapter, difficulty, uniqueContracts, isFirstClear);
  const primaryMat = rewards.materials[0];
  const contractTag =
    uniqueContracts.length > 0 ? ` · ${uniqueContracts.length} Kontrak Aktif` : '';

  return {
    title: `${chapter.huntBattle.title} [${diffSpec.name}]`,
    subtitle: `${chapter.huntBattle.subtitle}${contractTag}`,
    backdrop: chapter.huntBattle.backdrop,
    enemies: enrichedEnemies,
    allowParty: !uniqueContracts.includes('solo_duel'),
    allowItems: !uniqueContracts.includes('no_items'),
    canAutoRepeat: false,
    rewardXp: rewards.xp,
    rewardGold: rewards.gold,
    rewardTp: rewards.tp,
    rewardScrolls: rewards.scrolls,
    rewardJiwaChakra: rewards.jiwaChakra,
    dropMaterialId: primaryMat?.materialId ?? chapter.rareMaterialId,
    dropChance: 1,
    dropCountMin: Math.max(1, primaryMat?.count ?? 1),
    dropCountMax: Math.max(1, (primaryMat?.count ?? 1) + (difficulty === 'legenda' ? 1 : 0)),
    classicTrophyMaterialId:
      difficulty === 'legenda' ? chapter.legendaTrophyId : undefined,
    source: {
      type: 'story',
      chapterId: chapter.id,
      difficulty,
      contractIds: uniqueContracts,
    },
  };
}
