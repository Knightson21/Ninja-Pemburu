import type { EnemySpriteId, SkillAssetId } from './assetRegistry';
import type {
  ModularLoadoutState,
  ResolvedModularLayerVisuals,
} from './modularEquipmentSystem';

export type ElementType = 'api' | 'air' | 'petir' | 'angin' | 'tanah';
export type JutsuCategory = ElementType | 'taijutsu' | 'genjutsu' | 'bloodline';
export type JutsuDeliveryMode =
  | 'melee_dash'
  | 'projectile'
  | 'sky_strike'
  | 'ground_eruption'
  | 'genjutsu_illusion'
  | 'self_aura';
export type NinjaRank = 'Genin' | 'Chunin' | 'Jounin' | 'Kage';

export type StatusEffectType =
  | 'bakar'
  | 'racun'
  | 'pingsan'
  | 'beku'
  | 'perisai'
  | 'lemah_serang'
  | 'lemah_tahan'
  | 'regenerasi'
  | 'berdarah'
  | 'tingkat_serang';

export interface ActiveStatusEffect {
  type: StatusEffectType;
  label: string;
  remainingTurns: number;
  value: number; // % or flat value depending on type
}

export interface JutsuEffectSpec {
  type: StatusEffectType;
  chance: number; // 0 to 1
  duration: number;
  value: number;
}

export interface JutsuDef {
  id: string;
  name: string;
  category: JutsuCategory;
  description: string;
  minLevel: number;
  requiredRank?: NinjaRank;
  priceGold: number;
  priceTp?: number;
  cpCost: number;
  cooldown: number;
  target: 'satu_musuh' | 'semua_musuh' | 'diri' | 'semua_sekutu';
  damageMultiplier: number; // 0 for pure buff/heal
  healPercent?: number; // % of max HP
  lifestealPercent?: number; // % of damage healed
  cpRestorePercent?: number;
  effect?: JutsuEffectSpec;
  bloodlineId?: string;
  skillAssetId?: SkillAssetId;
  deliveryMode?: JutsuDeliveryMode;
  isKinjutsu?: boolean;
  secretScrollCost?: number;
  isUtility?: boolean;
}

export type EquipmentSlot = 'kepala' | 'badan' | 'vambrace' | 'greaves' | 'senjata' | 'aksesori';
export type WeaponVisualStyle =
  | 'kunai'
  | 'katana'
  | 'belati_ganda'
  | 'kipas_raksasa'
  | 'sabit_gelap'
  | 'pedang_petir'
  | 'pedang_api'
  | 'tombak_naga'
  | 'pedang_besar'
  | 'tongkat_bo'
  | 'shuriken_fuma'
  | 'cakar_besi'
  | 'kusarigama'
  | 'naginata'
  | 'katana_ganda'
  | 'palu_petir';

export type VambraceVisualStyle =
  | 'balut_kain'
  | 'pelat_shinobi'
  | 'cakar_wyvern'
  | 'sarung_samurai'
  | 'lengan_tenno'
  | 'bracer_kage';

export type GreavesVisualStyle =
  | 'sandal_shinobi'
  | 'pelindung_betis'
  | 'sepatu_cakar'
  | 'greaves_samurai'
  | 'kaki_tenno'
  | 'sepatu_kage';

export type BackVisualStyle =
  | 'tidak_ada'
  | 'gulungan'
  | 'pedang_punggung'
  | 'jubah_angin'
  | 'sayap_api'
  | 'cincin_petir'
  | 'sayap_gagak'
  | 'labu_pasir'
  | 'kipas_perang'
  | 'perisai_genbu'
  | 'ekor_kitsune'
  | 'panji_shogun'
  | 'rantai_jiwa'
  | 'drum_raijin'
  | 'sayap_naga'
  | 'aura_pedang_terbang'
  | 'lentera_roh'
  | 'shuriken_punggung'
  | 'jubah_api_suci'
  | 'kendi_sake_oni'
  | 'sayap_kristal';

export type MonsterPartSlot = 'head' | 'body' | 'tail';
export type MonsterPhase = 'normal' | 'rage' | 'critical';

export interface MonsterBodyPartState {
  slot: MonsterPartSlot;
  name: string;
  hp: number;
  maxHp: number;
  broken: boolean;
  anchorX: number;
  anchorY: number;
  breakDebuff: StatusEffectType;
  breakNote: string;
}

export type FinalRagdollFallStyle =
  | 'head_whiplash'
  | 'body_crumple'
  | 'tail_topple'
  | 'kinetic_knockback';

export interface FinalRagdollTrigger {
  lastDestroyedPartSlot: MonsterPartSlot | null;
  lastDestroyedPartName?: string;
  brokenSlots: MonsterPartSlot[];
  fallStyle: FinalRagdollFallStyle;
  impactSeed: number;
  impactPower: number;
  /** True when the last destroyed part shattered on the exact finishing blow */
  brokenOnFinishingBlow?: boolean;
}

export type EquipmentBgTier = 'putih' | 'emas';

export interface GearPassiveSkill {
  id: string;
  name: string;
  description: string;
  bonusDamagePct?: number;
  bonusCritPct?: number;
  bonusDefensePct?: number;
  bonusMaxHpPct?: number;
  bonusMaxCpPct?: number;
  bonusDodgePct?: number;
  bonusMonsterDamagePct?: number;
  /** Active combat effects (signature of Premium / Gold-background Ninja Saga gear) */
  burnChancePct?: number;
  poisonChancePct?: number;
  stunChancePct?: number;
  lifestealPct?: number;
  hpRegenPerTurnPct?: number;
  cpRegenPerTurnPct?: number;
  cpCostDiscountPct?: number;
}

export interface EquipmentDef {
  id: string;
  name: string;
  slot: EquipmentSlot;
  minLevel: number;
  priceGold: number;
  priceTrophies?: number;
  craftRecipe?: { materialId: string; count: number }[];
  source: 'toko' | 'boss' | 'arena' | 'kustom';
  /** Classic Ninja Saga slot visual tier: 'putih' (standard) vs 'emas' (premium with active effect) */
  bgTier?: EquipmentBgTier;
  /** Strict gender restriction for body outfits ('pria' | 'wanita'); undefined = unisex */
  allowedGender?: Gender;
  /** Links a Baju item directly to one of the authentic Ninja Saga costume sets */
  ninjaSagaCostumeId?: string;
  description: string;
  bonusDamage: number;
  bonusMaxHp: number;
  bonusMaxCp: number;
  bonusCrit: number; // percentage points
  bonusDodge: number; // percentage points
  bonusSpeed: number;
  visualWeapon?: WeaponVisualStyle;
  visualHeadgear?: HeadgearType;
  visualVambrace?: VambraceVisualStyle;
  visualGreaves?: GreavesVisualStyle;
  visualPrimaryColor?: string;
  visualAccentColor?: string;
  visualBack?: BackVisualStyle;
  visualRingColor?: string;
  catalogCode?: string;
  /** Monster set identifier for 2-piece & 4-piece set bonus */
  armorSetId?: string;
  armorSetName?: string;
  /** Outlanders-inspired / Ninja Saga passive & combat skill */
  passiveSkill?: GearPassiveSkill;
  /** Custom Atelier equipment fields */
  isCustom?: boolean;
  customArmorStyle?: ArmorStyleType;
  customAuraColor?: string;
  catalystTier?: number;
  createdAt?: number;
}

export interface ConsumableDef {
  id: string;
  name: string;
  description: string;
  priceGold: number;
  kind: 'heal_hp' | 'heal_cp' | 'cure_status';
  amount: number; // flat HP/CP or 100 for full cure
}

export type LootRarity = 'umum' | 'tak_umum' | 'langka' | 'epik' | 'legendaris';

export interface MaterialDef {
  id: string;
  name: string;
  description: string;
  bossName: string;
  color: string;
  /** Optional 1:1 RPG material icon image URL (generated or static asset) */
  iconImageUrl?: string;
  rarity?: LootRarity;
  partSlot?: MonsterPartSlot;
  sellValueGold?: number;
  sourceSpecies?: MonsterRigSpecies;
  isClassicHuntMaterial?: boolean;
  isClassicTrophy?: boolean;
  isMythicBossMaterial?: boolean;
}

export type FaceAccessoryType =
  | 'tidak_ada'
  | 'masker'
  | 'menpo_besi'
  | 'pelindung_mata'
  | 'luka_mata'
  | 'luka_pipi'
  | 'tanda_klan'
  | 'perban_hidung';

export type HeadbandStyle = 'dahi' | 'miring' | 'leher' | 'tanpa';

export type HeadgearType =
  | 'tidak_ada'
  | 'topi_ronin'
  | 'topeng_anbu'
  | 'helm_samurai'
  | 'tudung_bayangan'
  | 'tanduk_oni'
  | 'helm_tenno'
  | 'topi_kage';

export type ArmorStyleType =
  | 'standar'
  | 'rompi_jounin'
  | 'zirah_samurai'
  | 'jubah_anbu'
  | 'zirah_tenno'
  | 'jubah_kage'
  | 'jubah_akatsuki'
  | 'zirah_naga_api'
  | 'jubah_raijin'
  | 'zirah_oni_besi'
  | 'kimono_kitsune'
  | 'baju_bayangan_anbu';

export type ArenaTimeTheme = 'sunset' | 'dusk' | 'crimson';

export type Gender = 'pria' | 'wanita';

export interface AppearanceConfig {
  gender: Gender;
  hairStyle: number; // 0..9 (10 Gaya per Gender)
  hairColor: string;
  /** Warna ujung rambut opsional untuk efek ombre dua-nada khas tiap gaya rambut */
  hairTipColor?: string;
  skinColor: string;
  headbandColor: string;
  faceStyle?: number; // 0..7 (8 Pilihan Wajah 3/4 Ninja Saga)
  eyeColor?: string; // Warna mata bebas (opsional; fallback ke elemen)
  faceAccessory?: FaceAccessoryType;
  headbandStyle?: HeadbandStyle;
  headgear?: HeadgearType;
  armorStyle?: ArmorStyleType;
  outfitPrimaryColor?: string;
  outfitAccentColor?: string;
  /** Original Ninja Saga costume set ID (set_01_0 .. set_1401_0) */
  ninjaSagaCostumeId?: string;
  /** Original Ninja Saga hair or 6-frame animated headgear ID (01_0, 01_1, 171_0, etc.) */
  ninjaSagaHairId?: string;
  /** Shows the authentic Ninja Saga green back scroll when included in the costume set */
  ninjaSagaShowBackScroll?: boolean;
}

export interface AttributePoints {
  api: number; // Damage & Attack
  air: number; // Max CP & CP Regen
  petir: number; // Crit & Accuracy
  angin: number; // Dodge & Speed
  tanah: number; // Max HP & Defense
}

export interface PetSkillDef {
  id: string;
  name: string;
  unlockLevel: number;
  description: string;
  cooldown: number;
  damageMultiplier: number;
  target: 'satu_musuh' | 'semua_musuh' | 'pemilik';
  healPercent?: number;
  effect?: JutsuEffectSpec;
}

export type PetVisualType = 'anjing' | 'rubah' | 'elang' | 'kurakura' | 'kucing';

export interface PetOwnerPassiveDef {
  name: string;
  description: string;
  atkPct?: number;
  maxHpPct?: number;
  maxCpPct?: number;
  defPct?: number;
  speedFlat?: number;
  critPct?: number;
  dodgePct?: number;
}

export interface PetSpeciesDef {
  id: string;
  name: string;
  evolvedName: string;
  element: ElementType;
  visualType: PetVisualType;
  /** Authentic transparent PNG or chroma-keyed Classic Ninja Saga Pet sprite */
  spriteImageUrl?: string;
  /** Optional chroma-key backdrop color to strip cleanly on canvas */
  spriteChromaKey?: 'green' | 'magenta';
  origin?: 'original' | 'classic_ns';
  /** Classic Hunting House boss IDs that can drop/unlock this Pet on victory */
  unlockBossIds?: string[];
  primaryColor: string;
  accentColor: string;
  priceGold: number;
  minLevel: number;
  description: string;
  baseHp: number;
  baseAttack: number;
  baseSpeed: number;
  idleBonusPercent: number;
  ownerPassive?: PetOwnerPassiveDef;
  skills: PetSkillDef[];
}

export interface OwnedPet {
  speciesId: string;
  nickname: string;
  level: number;
  xp: number;
  evolved: boolean;
  /** Unlimited Pet Soul/Bond enhancement (+1, +2, +3... ∞) */
  enhanceLevel?: number;
}

export interface NpcAllyDef {
  id: string;
  name: string;
  title: string;
  element: ElementType;
  role: 'Penyerang' | 'Penyembuh' | 'Pelumpuh' | 'Pelindung' | 'Cepat';
  minLevel: number;
  hireCostGold: number;
  description: string;
  appearance: AppearanceConfig;
  weaponStyle: WeaponVisualStyle;
  outfitPrimary: string;
  outfitAccent: string;
  backStyle: BackVisualStyle;
  jutsuIds: string[];
  idleBonusPercent: number;
}

export type MonsterRigSpecies =
  | 'izuchi_bara'
  | 'tengu_kecil'
  | 'serigala_petir'
  | 'magnamaru'
  | 'gosu_haraga'
  | 'tamamitsune'
  | 'tengu_bishaten'
  | 'raijinga'
  | 'naga_merah'
  | 'myth_kagutsuchi'
  | 'myth_suijin'
  | 'myth_nue'
  | 'myth_kamaitachi'
  | 'myth_genbu'
  | 'myth_daitengu'
  | 'myth_shuten'
  | 'elder_yamata'
  | 'elder_amatsu';

export type MythicBossVisualId =
  | 'kagutsuchi'
  | 'suijin'
  | 'nue'
  | 'kamaitachi'
  | 'genbu'
  | 'daitengu'
  | 'shuten'
  | 'yamata'
  | 'amatsu';

export type MonsterVariantTier =
  | 'standar'
  | 'alfa'
  | 'tetua'
  | 'apex'
  | 'legenda';

export type MonsterLocomotionMode =
  | 'quadruped_ursine'
  | 'quadruped_cervid'
  | 'quadruped_feline'
  | 'quadruped_canid'
  | 'biped_raptor'
  | 'avian_winged'
  | 'serpentine_quad'
  | 'hexapod_dragon';

export interface MonsterTelegraphState {
  jutsuId: string;
  jutsuName: string;
  organSlot: MonsterPartSlot;
  organLabel: string;
  targetUid?: string;
  turnsUntilFire: number;
  interruptHint: string;
}

export type EnemyVisualType =
  | 'shinobi'
  | 'bandit'
  | 'samurai'
  | 'ginkotsu'
  | 'kitsune_boss'
  | 'orochi_boss'
  | 'shogun_boss';

export interface EnemyTemplate {
  id: string;
  name: string;
  level: number;
  element: ElementType;
  visualType: EnemyVisualType;
  isBoss?: boolean;
  maxHp: number;
  maxCp: number;
  attack: number;
  defense: number;
  speed: number;
  critChance: number;
  dodgeChance: number;
  jutsuIds: string[];
  appearance?: AppearanceConfig;
  weaponStyle?: WeaponVisualStyle;
  outfitPrimary?: string;
  outfitAccent?: string;
  spriteId?: EnemySpriteId;
  spriteScale?: number;
  hdPortraitUrl?: string;
  /** Authentic transparent PNG cutout for Classic Ninja Saga Hunting House Bosses */
  classicSpriteUrl?: string;
  /** Dedicated Japanese Mythology Elemental Boss procedural cel-shaded stage sprite */
  mythicBossVisualId?: MythicBossVisualId;
  monsterRigSpecies?: MonsterRigSpecies;
  monsterSize?: 'small' | 'large';
  breakablePartLabel?: string;
  starRank?: number;
  variantTier?: MonsterVariantTier;
  /** True for stationary training dummies (Enemy 01) that never attack back */
  cannotAttack?: boolean;
}

export type BattleBackdrop = 'forest' | 'volcano' | 'arena';

export type MissionCategory = 'peringkat' | 'event_spesial' | 'harian' | 'latihan_tp';

export interface MissionDialogueLine {
  speaker: string;
  role?: string;
  text: string;
  tone?: 'npc' | 'ally' | 'enemy' | 'narrator';
}

export interface MissionDef {
  id: string;
  missionCode?: string;
  rank: 'D' | 'C' | 'B' | 'A' | 'S';
  category?: MissionCategory;
  arcName?: string;
  clientName?: string;
  clientRole?: string;
  title: string;
  minLevel: number;
  requiredRank?: NinjaRank;
  description: string;
  backdrop: BattleBackdrop;
  enemies: EnemyTemplate[];
  rewardXp: number;
  rewardGold: number;
  rewardTp: number;
  rewardScrolls?: number;
  dropMaterialId?: string;
  dropChance?: number;
  introDialogue?: MissionDialogueLine[];
  outroDialogue?: MissionDialogueLine[];
}

export interface BossDef {
  id: string;
  name: string;
  title: string;
  minLevel: number;
  description: string;
  backdrop: BattleBackdrop;
  enemy: EnemyTemplate;
  minions?: EnemyTemplate[];
  rewardXp: number;
  rewardGold: number;
  rewardTp: number;
  dropMaterialId: string;
  dropCountMin: number;
  dropCountMax: number;
  hdPortraitUrl?: string;
  /** Transparent PNG cutout URL for Classic Ninja Saga Hunting House bosses */
  classicSpriteUrl?: string;
  /** Procedural cel-shaded stage sprite ID for Japanese Mythology Elemental Bosses */
  mythicBossVisualId?: MythicBossVisualId;
  origin?: 'original' | 'classic_ns' | 'mythic_jp';
  trophyMaterialId?: string;
  dropPetSpeciesId?: string;
  dropPetChance?: number;
  dropAccessoryId?: string;
  dropAccessoryChance?: number;
  /** Pool perlengkapan bos (Armor, Senjata, Back Item) yang bisa drop langsung dari bos ini */
  dropEquipmentPool?: string[];
  dropEquipmentChance?: number;
  hunterRankStars?: number;
  monsterClass?: string;
  weaknessElement?: ElementType;
  breakablePart?: string;
}

export interface BloodlineDef {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  unlockCostGold: number;
  unlockCostTp: number;
  passiveSummary: string;
  bonusDamagePercent: number;
  bonusDodgePercent: number;
  bonusCritPercent: number;
  bonusHpPercent: number;
  jutsuIds: string[];
}

export interface TalentDef {
  id: string;
  name: string;
  description: string;
  maxLevel: number;
  baseCostTp: number;
  baseCostGold: number;
  perLevelBonusText: string;
  statKey: 'damagePct' | 'hpRegenPct' | 'defensePct' | 'cpRegenPct';
  perLevelValue: number;
}

export interface IdleZoneDef {
  id: string;
  name: string;
  description: string;
  minLevel: number;
  requiredRank?: NinjaRank;
  xpPerMin: number;
  goldPerMin: number;
  tpPerMin: number;
  petXpPerMin: number;
  bonusMaterialId?: string;
  materialDropMinutes?: number; // 1 drop chance every N minutes
}

export interface IdleTrainingState {
  activeZoneId: string;
  lastClaimAt: number;
  dojoLevel: number; // 1..∞ (unlimited)
  autoBattleEnabled: boolean;
  battleSpeed: 1 | 2;
}

export type ReincarnationUpgradeId =
  | 'atk_pct'
  | 'hp_def_pct'
  | 'cp_crit_pct'
  | 'xp_gold_pct'
  | 'idle_boost_pct'
  | 'rebirth_headstart';

export interface ReincarnationUpgradeDef {
  id: ReincarnationUpgradeId;
  name: string;
  subtitle: string;
  description: string;
  perLevelSummary: string;
  baseCost: number;
  costGrowth: number;
  accentColor: string;
}

export interface ReincarnationState {
  count: number;
  jiwaChakra: number;
  totalJiwaChakraEarned: number;
  upgrades: Record<ReincarnationUpgradeId, number>;
}

export interface DailyTaskProgress {
  missionsDone: number;
  bossesDone: number;
  arenaWins: number;
  jutsusUsed: number;
  idleClaims: number;
}

export interface DailyState {
  dateKey: string; // Local YYYY-MM-DD
  progress: DailyTaskProgress;
  claimedTaskIds: string[];
  loginStreak: number; // 1..7
  lastStreakDateKey: string | null;
  streakClaimedToday: boolean;
  freeSpinsLeft: number;
  paidSpinsToday: number;
  completedDailyMissionIds?: string[];
}

export interface DailyTaskDef {
  id: string;
  title: string;
  description: string;
  metric: keyof DailyTaskProgress;
  target: number;
  rewardXp: number;
  rewardGold: number;
  rewardTp: number;
  rewardScrolls?: number;
}

export interface DailySpinWedge {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  accent: string;
  weight: number;
  gold?: number;
  xp?: number;
  tp?: number;
  scrolls?: number;
  consumableId?: string;
  consumableQty?: number;
  materialId?: string;
  materialQty?: number;
}

export interface ArenaOpponentDef {
  id: string;
  name: string;
  tier: 'Perunggu' | 'Perak' | 'Emas' | 'Kage';
  minPoints: number;
  level: number;
  team1v1: EnemyTemplate[];
  team3v3: EnemyTemplate[];
  rewardPoints: number;
  rewardTrophies: number;
  rewardGold: number;
  rewardXp: number;
}

export interface ExamQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export type StoryChapterKind = 'hand_sign' | 'politik' | 'perburuan' | 'gabungan';
export type StoryDifficulty = 'normal' | 'veteran' | 'legenda';
export type StoryMasteryGrade = 'B' | 'A' | 'S';
export type StoryPathId = 'pelindung' | 'bayangan' | 'penakluk';
export type StoryChallengeContractId = 'no_items' | 'solo_duel' | 'enraged_foes' | 'iron_will';

export interface StoryChapterMasteryRecord {
  bestGradeByDifficulty: Partial<Record<StoryDifficulty, StoryMasteryGrade>>;
  clearCount: number;
  maxContractsCleared: number;
}

export interface StoryRecordedChoice {
  chapterId: string;
  choiceLabel: string;
  pathId: StoryPathId;
  decidedAt: number;
}

export interface HuntingProgressState {
  hunterRank: number;
  hunterXp: number;
  clearedStars: Record<string, number>;
}

export interface StoryProgressState {
  completedChapterIds: string[];
  kageReputation: number;
  councilScore: number;
  handSignBestStreak: number;
  kageCandidateUnlocked: boolean;
  pathScores?: Record<StoryPathId, number>;
  chapterMastery?: Record<string, StoryChapterMasteryRecord>;
  recordedChoices?: StoryRecordedChoice[];
  unlockedTitleIds?: string[];
  equippedTitleId?: string | null;
  unlockedEndings?: StoryPathId[];
}

export type VillageFacilityId = 'gerbang' | 'pasar' | 'akademi' | 'bengkel' | 'kuil';

export interface VillageDevelopmentState {
  facilities: Record<VillageFacilityId, number>;
  totalGoldDonated: number;
  totalTpDonated: number;
}

export type WeaponMasteryCategory = 'pedang' | 'kunai' | 'tombak' | 'sabit_kipas';

export type AdvancedPassiveId =
  | 'aliran_chakra'
  | 'langkah_bayangan'
  | 'insting_pemburu'
  | 'tekad_baja'
  | 'kritis_mematikan';

export interface AdvancedTrainingState {
  weaponMastery: Record<WeaponMasteryCategory, number>;
  passiveLevels: Record<AdvancedPassiveId, number>;
  jutsuMastery: Record<string, number>;
}

export interface HuntingResearchState {
  branchLevels: Record<ElementType, number>;
  unlockedExclusiveHuntIds: string[];
  clearedExclusiveHuntIds: string[];
}

export type ResidenceRoomId = 'utama' | 'dojo' | 'galeri';

export interface ResidenceFurniturePlacement {
  uid: string;
  furnitureId: string;
  roomId: ResidenceRoomId;
  gx: number;
  gy: number;
  flipped?: boolean;
}

export interface ResidenceState {
  houseTier: number; // 0..4
  ownedFurnitureIds: string[];
  placedFurnitureIds: string[];
  displayedTrophyIds: string[];
  /** Sims Social-style isometric room customization */
  activeRoomId?: ResidenceRoomId;
  placements?: ResidenceFurniturePlacement[];
  ownedWallpaperIds?: string[];
  equippedWallpaperId?: string;
  ownedFloorIds?: string[];
  equippedFloorId?: string;
  ownedWindowIds?: string[];
  equippedWindowId?: string;
  comfortMood?: number; // 0..100
  lastComfortDay?: string;
}

export interface ActiveOnsenBuff {
  bathId: string;
  name: string;
  remainingBattles: number;
  defPct: number;
  xpPct: number;
  hpRegenPct: number;
  cpRegenPct: number;
}

export interface ActiveRamenBuff {
  mealId: string;
  name: string;
  remainingBattles: number;
  atkPct: number;
  critPct: number;
  hpPct: number;
  monsterDmgPct: number;
  luckBonus: number;
}

export interface HerbGardenPlotState {
  plotIndex: number;
  seedId: string | null;
  plantedAt: number;
  growthBonusSec: number;
}

export interface KoiPondState {
  tier: number; // 0..3
  feedCount: number;
  lastHarvestAt: number;
  totalScalesHarvested: number;
}

export interface VillageLifeState {
  onsen: {
    lastFreeSoakDay: string | null;
    totalSoaks: number;
    activeBuff: ActiveOnsenBuff | null;
  };
  ramen: {
    mealsEaten: number;
    activeBuff: ActiveRamenBuff | null;
  };
  garden: {
    unlockedPlots: number; // 3..6
    plots: HerbGardenPlotState[];
    totalHarvested: number;
    koiPond: KoiPondState;
  };
  merchant: {
    dayKey: string;
    refreshCount: number;
    purchasedOfferIds: string[];
  };
  events: {
    eventCycleKey: string;
    progress: {
      battlesWon: number;
      bossesSlain: number;
      herbsHarvested: number;
      goldSpentVillage: number;
    };
    claimedMilestoneIds: string[];
  };
}

export interface CosmeticsState {
  ownedWeaponAuraIds: string[];
  equippedWeaponAuraId: string | null;
  ownedEmoteIds: string[];
  ownedCosmeticTitleIds: string[];
  equippedCosmeticTitleId: string | null;
}

export interface NinjaProfile {
  slotId: number;
  name: string;
  createdAt: number;
  updatedAt: number;
  appearance: AppearanceConfig;
  primaryElement: ElementType;
  rank: NinjaRank;
  level: number;
  xp: number;
  gold: number;
  tp: number;
  arenaPoints: number;
  arenaTrophies: number;
  arenaWins: number;
  freeAttributePoints: number;
  attributes: AttributePoints;
  learnedJutsuIds: string[];
  equippedJutsuIds: string[];
  ownedEquipmentIds: string[];
  /** Special shop-purchased Ninja Saga headgears (topeng & animated 6-frame); classic hairs are always free */
  ownedHairIds?: string[];
  equipped: {
    kepala: string;
    badan: string;
    vambrace: string;
    greaves: string;
    senjata: string;
    aksesori?: string;
  };
  consumables: Record<string, number>;
  materials: Record<string, number>;
  hiredNpcIds: string[];
  activeNpcIds: string[]; // up to 2
  ownedPets: OwnedPet[];
  activePetSpeciesId: string | null;
  bloodlineId: string | null;
  talentLevels: Record<string, number>;
  completedMissionIds: string[];
  defeatedBossIds: string[];
  examProgress: {
    chuninStage: number; // 0 = not started, 1 = quiz done, 2 = wave done, 3 = complete
    jouninStage: number; // 0..3
  };
  idleState: IdleTrainingState;
  secretScrolls?: number;
  dailyState?: DailyState;
  reincarnation?: ReincarnationState;
  equipmentEnhancements?: Record<string, number>;
  towerBestFloor?: number;
  towerCurrentFloor?: number;
  towerHighestMilestoneFloor?: number;
  bossAscensionTiers?: Record<string, number>;
  storyProgress?: StoryProgressState;
  huntingProgress?: HuntingProgressState;
  customEquipments?: EquipmentDef[];
  /** Modular Monster Hunter-style layered armor, per-slot dye/finish & preset loadout */
  modularLoadout?: ModularLoadoutState;
  /** Bad-luck protection counter: increments when no Epik/Legendaris drops, resets on high-tier drop */
  lootPityStreak?: number;
  /** Donasi & Pembangunan 5 Fasilitas Desa (Gold + TP sink + visual map evolution) */
  villageDev?: VillageDevelopmentState;
  /** Kualitas Gear (0: Standar .. 4: Legenda) yang ditingkatkan dengan Gold */
  equipmentQuality?: Record<string, number>;
  /** Latihan Lanjutan TP: Weapon Mastery, Skill Pasif, & Jutsu Mastery */
  advancedTraining?: AdvancedTrainingState;
  /** Investasi Riset Monster & Kontrak Ekspedisi Eksklusif Balai Perburuan */
  huntingResearch?: HuntingResearchState;
  /** Kediaman Pribadi: Tipe Rumah, Furnitur, Dekorasi & Pajangan Trofi */
  residence?: ResidenceState;
  /** Butik Kosmetik: Aura Skin Senjata, Emote Karakter, & Gelar Eksklusif */
  cosmetics?: CosmeticsState;
  /** Aktivitas Desa Baru: Pemandian Onsen, Kedai Ramen, Kebun Herbal & Koi, Pedagang & Event */
  villageLife?: VillageLifeState;
}

export interface ComputedStats {
  maxHp: number;
  maxCp: number;
  attack: number;
  defense: number;
  speed: number;
  critChance: number;
  dodgeChance: number;
  hpRegenPerTurn: number;
  cpRegenPerTurn: number;
  /** Active combat effects aggregated from equipped gold-tier Baju, Senjata, & Headgear */
  burnChancePct?: number;
  poisonChancePct?: number;
  stunChancePct?: number;
  lifestealPct?: number;
  cpCostDiscountPct?: number;
}

export interface BattleUnit {
  uid: string;
  name: string;
  side: 'pemain' | 'musuh';
  kind: 'player' | 'npc' | 'pet' | 'enemy' | 'boss';
  level: number;
  element: ElementType;
  maxHp: number;
  hp: number;
  maxCp: number;
  cp: number;
  attack: number;
  defense: number;
  speed: number;
  critChance: number;
  dodgeChance: number;
  hpRegenPerTurn: number;
  cpRegenPerTurn: number;
  jutsuIds: string[];
  petSpeciesId?: string;
  petEvolved?: boolean;
  petLevel?: number;
  petEnhanceLevel?: number;
  cooldowns: Record<string, number>;
  statuses: ActiveStatusEffect[];
  animState:
    | 'static_fullbody'
    | 'stand'
    | 'idle'
    | 'walk'
    | 'anticipation'
    | 'run'
    | 'backhop'
    | 'attack'
    | 'cast'
    | 'spin_kick'
    | 'throw_burst'
    | 'sky_summon'
    | 'palm_slam'
    | 'guard_seal'
    | 'crouch_charge'
    | 'surge_coil'
    | 'aerial_leap'
    | 'ground_slam'
    | 'ragdoll_combo'
    | 'hit'
    | 'dodge'
    | 'stunned'
    | 'win'
    | 'dead';
  // Visual fields (5-Slot Equipment: Kepala, Badan, Vambrace, Greaves, Senjata Melee)
  appearance?: AppearanceConfig;
  weaponId?: string;
  weaponStyle?: WeaponVisualStyle;
  weaponPrimaryColor?: string;
  weaponAccentColor?: string;
  weaponAuraColor?: string;
  weaponTier?: 'iron' | 'chakra_infused' | 'beast_hide';
  headgearStyleOverride?: HeadgearType;
  headgearPrimaryColor?: string;
  headgearAccentColor?: string;
  headgearAuraColor?: string;
  headgearTier?: 'iron' | 'chakra_infused' | 'beast_hide';
  outfitPrimary?: string;
  outfitAccent?: string;
  outfitAuraColor?: string;
  bodyTier?: 'iron' | 'chakra_infused' | 'beast_hide';
  armorStyleOverride?: ArmorStyleType;
  vambraceStyle?: VambraceVisualStyle;
  vambracePrimaryColor?: string;
  vambraceAccentColor?: string;
  vambraceAuraColor?: string;
  vambraceTier?: 'iron' | 'chakra_infused' | 'beast_hide';
  greavesStyle?: GreavesVisualStyle;
  greavesPrimaryColor?: string;
  greavesAccentColor?: string;
  greavesAuraColor?: string;
  greavesTier?: 'iron' | 'chakra_infused' | 'beast_hide';
  backStyle?: BackVisualStyle;
  backPrimaryColor?: string;
  backAccentColor?: string;
  backAuraColor?: string;
  modularVisuals?: ResolvedModularLayerVisuals;
  ringColor?: string;
  bloodlineColor?: string;
  enemyVisualType?: EnemyVisualType;
  spriteId?: EnemySpriteId;
  spriteScale?: number;
  hdPortraitUrl?: string;
  classicSpriteUrl?: string;
  mythicBossVisualId?: MythicBossVisualId;
  monsterRigSpecies?: MonsterRigSpecies;
  monsterSize?: 'small' | 'large';
  breakablePartLabel?: string;
  bodyParts?: MonsterBodyPartState[];
  focusedPartSlot?: MonsterPartSlot;
  monsterPhase?: MonsterPhase;
  recentBreakSlot?: MonsterPartSlot | null;
  lastDestroyedPartSlot?: MonsterPartSlot | null;
  lastDestroyedPartName?: string;
  finalRagdoll?: FinalRagdollTrigger;
  starRank?: number;
  variantTier?: MonsterVariantTier;
  activeTelegraph?: MonsterTelegraphState | null;
  reincarnationCount?: number;
  bonusMonsterDamagePct?: number;
  burnChancePct?: number;
  poisonChancePct?: number;
  stunChancePct?: number;
  lifestealPct?: number;
  cpCostDiscountPct?: number;
  /** True for stationary training dummies (Enemy 01) that never attack back */
  cannotAttack?: boolean;
}

export type BattleSourceKind =
  | { type: 'mission'; missionId: string }
  | { type: 'boss'; bossId: string; tier?: number; huntKind?: 'small' | 'large'; starRank?: number }
  | { type: 'arena'; opponentId: string; mode: '1v1' | '3v3' }
  | { type: 'exam'; examKind: 'chunin' | 'jounin'; stage: 2 | 3 }
  | { type: 'tower'; floor: number }
  | {
      type: 'story';
      chapterId: string;
      difficulty?: StoryDifficulty;
      contractIds?: StoryChallengeContractId[];
    };

export interface BattleConfig {
  title: string;
  subtitle: string;
  backdrop: BattleBackdrop;
  enemies: EnemyTemplate[];
  allowParty: boolean;
  allowItems: boolean;
  canAutoRepeat: boolean;
  rewardXp: number;
  rewardGold: number;
  rewardTp: number;
  rewardTrophies?: number;
  rewardArenaPoints?: number;
  rewardJiwaChakra?: number;
  rewardScrolls?: number;
  dropMaterialId?: string;
  dropChance?: number;
  dropCountMin?: number;
  dropCountMax?: number;
  classicTrophyMaterialId?: string;
  dropPetSpeciesId?: string;
  dropPetChance?: number;
  dropAccessoryId?: string;
  dropAccessoryChance?: number;
  dropEquipmentPool?: string[];
  dropEquipmentChance?: number;
  missionDialogue?: {
    arcName?: string;
    clientName?: string;
    clientRole?: string;
    intro: MissionDialogueLine[];
    outro: MissionDialogueLine[];
  };
  isDailyMissionBonus?: boolean;
  source: BattleSourceKind;
}

export interface BrokenPartRecord {
  species?: MonsterRigSpecies;
  slot: MonsterPartSlot;
  partName: string;
}

export interface LootDropItem {
  kind: 'material' | 'consumable' | 'scroll';
  itemId: string;
  name: string;
  count: number;
  rarity: LootRarity;
  sourceTag: 'drop_monster' | 'pecah_bagian' | 'bonus_keberuntungan';
  partName?: string;
  color: string;
}

export interface LootLuckSnapshot {
  totalLuck: number;
  rarityShiftPct: number;
  pityBonusLuck: number;
  tierLabel: string;
  breakdown: { label: string; value: number }[];
}

export interface BattleResultSummary {
  won: boolean;
  xpGained: number;
  petXpGained: number;
  goldGained: number;
  tpGained: number;
  trophiesGained: number;
  arenaPointsGained: number;
  jiwaChakraGained?: number;
  scrollsGained?: number;
  towerFloorCleared?: number;
  bossTierCleared?: number;
  huntStarCleared?: number;
  hunterXpGained?: number;
  hunterRankUpTo?: number;
  levelsGained: number;
  petLevelsGained: number;
  petEvolvedNow: boolean;
  droppedMaterials: { materialId: string; count: number }[];
  droppedConsumables?: { consumableId: string; count: number }[];
  lootDrops?: LootDropItem[];
  luckSnapshot?: LootLuckSnapshot;
  pityTriggered?: boolean;
  monsterClassLabel?: string;
  examPromotedTo?: NinjaRank;
  examStageCleared?: number;
  storyChapterCleared?: string;
  storyDifficulty?: StoryDifficulty;
  storyGrade?: StoryMasteryGrade;
  storyContractsCount?: number;
  unlockedStoryTitleNames?: string[];
  storyEndingUnlocked?: StoryPathId;
  kageCandidateUnlockedNow?: boolean;
  kageCrownedNow?: boolean;
  partsBrokenCount?: number;
  brokenPartNames?: string[];
  dailyMissionBonusApplied?: boolean;
  unlockedPetSpeciesId?: string;
  unlockedPetName?: string;
  unlockedAccessoryId?: string;
  unlockedAccessoryName?: string;
  unlockedEquipmentId?: string;
  unlockedEquipmentName?: string;
  unlockedEquipmentSlot?: EquipmentSlot;
}

export interface FloatingText {
  id: string;
  targetUid: string;
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'cp' | 'status' | 'dodge';
}

export interface VfxEvent {
  id: string;
  targetUid: string;
  category: JutsuCategory | 'heal' | 'slash';
  jutsuId?: string;
  skillAssetId?: SkillAssetId;
  deliveryMode?: JutsuDeliveryMode;
  fromSide?: 'pemain' | 'musuh';
  katakanaSfx?: string;
}

export type VillageBuildingId =
  | 'kisah'
  | 'misi'
  | 'harian'
  | 'dojo_idle'
  | 'akademi'
  | 'toko'
  | 'bengkel'
  | 'rekrut'
  | 'pet'
  | 'perburuan'
  | 'ujian'
  | 'arena'
  | 'bakat'
  | 'reinkarnasi'
  | 'menara'
  | 'ensiklopedia'
  | 'profil'
  | 'rumah'
  | 'desa'
  | 'onsen'
  | 'ramen'
  | 'kebun'
  | 'pedagang';
