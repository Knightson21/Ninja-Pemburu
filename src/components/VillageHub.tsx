import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CalendarCheck,
  Clock,
  Crown,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  Hammer,
  Home,
  Menu,
  PawPrint,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Store,
  Swords,
  Target,
  TowerControl,
  User,
  Users,
  NsGoldIcon,
  NsTokenIcon,
  Volume2,
  VolumeX,
} from './sprites/NinjaSagaIcons';
import {
  ASSET_IMAGES,
  BLOODLINE_BY_ID,
  MATERIAL_BY_ID,
} from '../game/catalog';
import { countClaimableDailyItems, incrementDailyProgress } from '../game/dailySystem';
import {
  applyXpAndRewards,
  calculateIdlePreview,
  computeNinjaStats,
  formatDurationId,
  resolvePlayerEquipmentVisuals,
  xpForNextLevel,
} from '../game/engine';
import { normalizeHuntingProgress } from '../game/huntingSystem';
import { canExecuteKagePrestige } from '../game/reincarnationSystem';
import { soundFx } from '../game/sound';
import { STORY_CHAPTERS, normalizeStoryProgress } from '../game/storySystem';
import type { BattleConfig, NinjaProfile, VillageBuildingId } from '../game/types';
import { AcademyModal } from './modals/AcademyModal';
import { ArenaModal } from './modals/ArenaModal';
import { BlacksmithModal } from './modals/BlacksmithModal';
import { DailyModal } from './modals/DailyModal';
import { EncyclopediaModal } from './modals/EncyclopediaModal';
import { EndlessTowerModal } from './modals/EndlessTowerModal';
import { ExamModal } from './modals/ExamModal';
import { HuntingHouseModal } from './modals/HuntingHouseModal';
import { IdleDojoModal } from './modals/IdleDojoModal';
import { BalaiMisi } from './modals/BalaiMisi';
import { PetShopModal } from './modals/PetShopModal';
import { ProfileModal } from './modals/ProfileModal';
import { RecruitModal } from './modals/RecruitModal';
import { ReincarnationModal } from './modals/ReincarnationModal';
import { RumahStudioModal } from './modals/RumahStudioModal';
import { ShopModal } from './modals/ShopModal';
import { StoryCampaignModal } from './modals/StoryCampaignModal';
import { TalentBloodlineModal } from './modals/TalentBloodlineModal';
import { PixiVillageCanvas } from './pixi/PixiVillageCanvas';
import { ElementEmblem } from './sprites/ElementEmblem';
import { ShinobiSprite } from './sprites/ShinobiSprite';
import {
  AnimatedCounter,
  ImpactButton,
  SakugaButton,
  VFX_QUALITY_LABELS,
  useVfx,
} from './vfx';
import { SakugaGalleryModal } from './vfx/SakugaGalleryModal';
import {
  NinjaMedallionButton,
  ParchmentSwirlWatermark,
  RivetedCornerBrackets,
} from './ui/NinjaSagaChrome';

interface VillageHubProps {
  profile: NinjaProfile;
  showOfflineWelcome: boolean;
  onDismissOfflineWelcome: () => void;
  onUpdateProfile: (next: NinjaProfile) => void;
  onStartBattle: (config: BattleConfig, autoRepeat: boolean) => void;
  onReturnToTitle: () => void;
}

interface CoreLandmark {
  id: VillageBuildingId;
  shortLabel: string;
  description: string;
  xPct: number;
  yPct: number;
  accent: string;
  /** SVG 1600x900 building silhouette polygon mapped directly to the bright Ninja Saga village artwork */
  buildingPolygon: string;
  icon: React.ComponentType<{ className?: string }>;
}

/**
 * Desa Shinobi — 10 iconic core landmarks aligned directly to the bright Ninja Saga-style village map,
 * with Toko (Shop) and Bengkel (Blacksmith) clearly separated.
 */
const CORE_MAP_LANDMARKS: CoreLandmark[] = [
  {
    id: 'kisah',
    shortLabel: 'Menara Kage',
    description: 'Jalani alur cerita Shinobi Desa hingga penobatan gelar Kage.',
    xPct: 50,
    yPct: 24,
    accent: '#D97706',
    buildingPolygon: '628,45 800,14 972,45 992,228 965,305 638,305 612,228',
    icon: Crown,
  },
  {
    id: 'perburuan',
    shortLabel: 'Balai Perburuan',
    description: 'Buru Small & Large Monster, pecahkan bagian tubuh Boss, dan kumpulkan bahan tempa.',
    xPct: 25.5,
    yPct: 27,
    accent: '#DC2626',
    buildingPolygon: '295,135 452,148 532,258 492,348 312,348 292,255',
    icon: Target,
  },
  {
    id: 'reinkarnasi',
    shortLabel: 'Kuil Prestige',
    description: 'Reset progres setelah menjadi Kage sambil menyimpan permanen Kinjutsu, gear & Pet.',
    xPct: 76,
    yPct: 29,
    accent: '#9333EA',
    buildingPolygon: '1122,165 1278,162 1308,248 1280,335 1118,335 1112,252',
    icon: Sparkles,
  },
  {
    id: 'akademi',
    shortLabel: 'Akademi Jurus',
    description: 'Pelajari jurus elemen, Taijutsu, Genjutsu, dan Kinjutsu rahasia desa.',
    xPct: 14.5,
    yPct: 54,
    accent: '#2563EB',
    buildingPolygon: '18,458 232,336 420,445 480,520 265,672 18,555',
    icon: GraduationCap,
  },
  {
    id: 'rumah',
    shortLabel: 'Rumah',
    description: 'Lemari Baju & Senjata dimiliki, ganti rambut klasik gratis, dan uji pose karakter.',
    xPct: 35.5,
    yPct: 48.5,
    accent: '#B45309',
    buildingPolygon: '482,368 595,352 662,425 650,508 495,512 480,432',
    icon: Home,
  },
  {
    id: 'misi',
    shortLabel: 'Balai Misi',
    description: 'Ambil kontrak misi Shinobi Rank D hingga Rank S untuk XP, Gold, dan TP.',
    xPct: 61,
    yPct: 51.5,
    accent: '#EA580C',
    buildingPolygon: '888,376 1056,374 1082,475 1045,546 892,542 884,458',
    icon: ScrollText,
  },
  {
    id: 'ujian',
    shortLabel: 'Ruang Ujian',
    description: 'Ikuti Ujian Chunin (Lv.20) dan Ujian Jounin (Lv.40) lengkap dengan segel tangan.',
    xPct: 75,
    yPct: 48.5,
    accent: '#CA8A04',
    buildingPolygon: '1112,395 1236,360 1300,418 1280,502 1148,512 1112,462',
    icon: ShieldAlert,
  },
  {
    id: 'arena',
    shortLabel: 'Arena Duel',
    description: 'Uji build Shinobi milikmu melawan rival desa demi Trofi & senjata Arena.',
    xPct: 83.5,
    yPct: 62.5,
    accent: '#E11D48',
    buildingPolygon: '1202,520 1352,478 1482,535 1475,622 1348,668 1205,625',
    icon: Swords,
  },
  {
    id: 'toko',
    shortLabel: 'Toko',
    description: 'Beli 18 Baju Ninja Saga, Senjata (Lv.1–70), Topeng & Headgear Animasi 6F dengan live preview.',
    xPct: 36.5,
    yPct: 79.5,
    accent: '#C2410C',
    buildingPolygon: '476,658 632,598 708,688 688,818 552,845 478,762',
    icon: Store,
  },
  {
    id: 'bengkel',
    shortLabel: 'Bengkel',
    description: 'Tempa Set Zirah Monster, rancang senjata/baju di Atelier Kustom, dan tempa +∞.',
    xPct: 64.5,
    yPct: 79.5,
    accent: '#9A3412',
    buildingPolygon: '902,658 1068,612 1152,695 1138,835 975,848 906,765',
    icon: Hammer,
  },
];

export const VillageHub: React.FC<VillageHubProps> = ({
  profile,
  showOfflineWelcome,
  onDismissOfflineWelcome,
  onUpdateProfile,
  onStartBattle,
  onReturnToTitle,
}) => {
  const {
    quality,
    effectiveQuality,
    cycleQuality,
    pushToast,
    hideHeadgear,
    toggleHideHeadgear,
  } = useVfx();
  const [activeModal, setActiveModal] = useState<VillageBuildingId | null>(null);
  const [hoveredLandmarkId, setHoveredLandmarkId] = useState<VillageBuildingId | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMuted] = useState(soundFx.isMuted());

  useEffect(() => {
    return soundFx.subscribe(() => {
      setMuted(soundFx.isMuted());
    });
  }, []);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const noMotion = effectiveQuality === 'nonaktif';

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 2000);
    return () => window.clearInterval(id);
  }, []);

  const stats = computeNinjaStats(profile);
  const idlePreview = calculateIdlePreview(profile, nowMs);
  const claimableDaily = countClaimableDailyItems(profile);
  const nextXp = xpForNextLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / nextXp) * 100));

  const gearVisuals = resolvePlayerEquipmentVisuals(profile);
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;
  const reincCount = profile.reincarnation?.count ?? 0;
  const prestigePoints = profile.reincarnation?.jiwaChakra ?? 0;
  const canPrestigeNow = canExecuteKagePrestige(profile);
  const storyState = normalizeStoryProgress(profile.storyProgress);
  const hunting = normalizeHuntingProgress(profile);
  const hoveredLandmark = CORE_MAP_LANDMARKS.find((l) => l.id === hoveredLandmarkId) ?? null;

  const openBuilding = (id: VillageBuildingId, fromMedallion = false) => {
    if (!fromMedallion) {
      soundFx.playMedallion();
    }
    setMenuOpen(false);
    setActiveModal(id);
  };

  const handleClaimOfflineWelcome = () => {
    const latest = calculateIdlePreview(profile, Date.now());
    const { updated, levelsGained, petEvolvedNow } = applyXpAndRewards(profile, {
      xp: latest.pendingXp,
      petXp: latest.pendingPetXp,
      gold: latest.pendingGold,
      tp: latest.pendingTp,
      skipReincarnationBonus: true,
      materials: latest.pendingMaterial ? [latest.pendingMaterial] : [],
    });
    if (levelsGained > 0 || petEvolvedNow) {
      soundFx.playLevelUp();
    } else {
      soundFx.playCoin();
    }
    const nextProfile = incrementDailyProgress(
      {
        ...updated,
        idleState: {
          ...updated.idleState,
          lastClaimAt: Date.now(),
        },
      },
      'idleClaims',
      1
    );
    onUpdateProfile(nextProfile);
    pushToast({
      title: levelsGained > 0 ? `Hasil Idle Diklaim (+${levelsGained} Level!)` : 'Hasil Idle Offline Diklaim',
      description: `+${latest.pendingXp} XP · +${latest.pendingGold} Gold · +${latest.pendingTp} TP`,
      tone: levelsGained > 0 ? 'levelup' : 'sukses',
    });
    onDismissOfflineWelcome();
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#1C1008] p-2 sm:p-4">
      <div className="ns-wood-frame relative flex w-full max-w-6xl flex-col rounded-2xl p-[6px]">
        <RivetedCornerBrackets size="lg" />
        <div className="flex w-full flex-col overflow-hidden rounded-[10px] border-2 border-[#2C1709] bg-[#3E2412]">
        {/* TOP CLASSIC NINJA SAGA HUD BAR — Circular Bronze Bust-Up Medallion + Wood HP/CP/XP Plate */}
        <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#1A0F07] bg-gradient-to-b from-[#6B4426] via-[#54341C] to-[#3B2110] px-3.5 py-2 text-[#FFF7E6] shadow-[inset_0_1px_0_rgba(255,232,186,0.3)]">
          {/* Zone 1 (Left): Classic Ninja Saga Circular Medallion + Stacked Red HP / Blue CP / Green XP Bars */}
          <motion.button
            type="button"
            whileHover={noMotion ? undefined : { scale: 1.01 }}
            whileTap={noMotion ? undefined : { scale: 0.985 }}
            onClick={() => openBuilding('profil')}
            className="flex items-center gap-2.5 rounded-xl border-2 border-[#1A0F07] bg-gradient-to-b from-[#7B4D29] to-[#462914] px-2.5 py-1.5 text-left shadow-[inset_0_1px_0_rgba(255,232,186,0.28)] transition-colors hover:border-[#FACC15] cursor-pointer"
          >
            {/* Circular Bronze-Rimmed Bust-Up Avatar Medallion */}
            <div className="relative flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#1A120B] ring-2 ring-[#C99C59] bg-gradient-to-b from-[#EBD3A8] to-[#B88D58] shadow-inner">
              <ShinobiSprite
                appearance={gearVisuals.appearance}
                element={profile.primaryElement}
                outfitPrimary={gearVisuals.outfitPrimary}
                outfitAccent={gearVisuals.outfitAccent}
                outfitAuraColor={gearVisuals.outfitAuraColor}
                headgearPrimaryColor={gearVisuals.headgearPrimaryColor}
                headgearAccentColor={gearVisuals.headgearAccentColor}
                headgearAuraColor={gearVisuals.headgearAuraColor}
                headgearTier={gearVisuals.headgearTier}
                bodyTier={gearVisuals.bodyTier}
                vambraceStyle={gearVisuals.vambraceStyle}
                vambracePrimaryColor={gearVisuals.vambracePrimaryColor}
                vambraceAccentColor={gearVisuals.vambraceAccentColor}
                vambraceTier={gearVisuals.vambraceTier}
                greavesStyle={gearVisuals.greavesStyle}
                greavesPrimaryColor={gearVisuals.greavesPrimaryColor}
                greavesAccentColor={gearVisuals.greavesAccentColor}
                greavesTier={gearVisuals.greavesTier}
                weaponId={gearVisuals.weaponId}
                weaponStyle={gearVisuals.weaponStyle}
                weaponPrimaryColor={gearVisuals.weaponPrimaryColor}
                weaponAccentColor={gearVisuals.weaponAccentColor}
                weaponAuraColor={gearVisuals.weaponAuraColor}
                weaponTier={gearVisuals.weaponTier}
                backStyle={gearVisuals.backStyle}
                backPrimaryColor={gearVisuals.backPrimaryColor}
                backAccentColor={gearVisuals.backAccentColor}
                backAuraColor={gearVisuals.backAuraColor}
                modularVisuals={gearVisuals.modularVisuals}
                bloodlineColor={bloodline?.color}
                portraitOnly
                size={52}
              />
            </div>

            {/* Name + Level + Classic Stacked Red HP / Blue CP / Green XP Bars */}
            <div className="min-w-[172px] sm:min-w-[202px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-ns-title ns-outline-sm text-xs sm:text-sm font-bold text-[#FFF7E6] truncate max-w-[125px]">
                  {profile.name}
                </span>
                <span className="font-mono-num ns-outline-sm text-[11px] font-extrabold text-[#FFE56B] whitespace-nowrap">
                  Lv.{profile.level}
                  {reincCount > 0 ? ` · P${reincCount}` : ''}
                </span>
              </div>

              <div className="ns-bar-track relative mt-1 h-3.5 w-full overflow-hidden rounded-[3px]">
                <div className="ns-bar-sheen h-full w-full bg-gradient-to-b from-[#FF5D4A] via-[#DF2A1C] to-[#981008]" />
                <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-center font-mono-num text-[9.5px] font-extrabold text-white">
                  {stats.maxHp} / {stats.maxHp}
                </span>
              </div>

              <div className="ns-bar-track relative mt-0.5 h-3.5 w-full overflow-hidden rounded-[3px]">
                <div className="ns-bar-sheen h-full w-full bg-gradient-to-b from-[#49C5FF] via-[#1B8BE8] to-[#0D53A1]" />
                <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-center font-mono-num text-[9.5px] font-extrabold text-white">
                  {stats.maxCp} / {stats.maxCp}
                </span>
              </div>

              <div className="ns-bar-track relative mt-0.5 h-3 w-full overflow-hidden rounded-[3px]">
                <div
                  className="ns-bar-sheen h-full bg-gradient-to-b from-[#B2EF3D] via-[#74C419] to-[#4A8A0A] transition-all duration-300"
                  style={{ width: `${Math.max(4, xpPct)}%` }}
                />
                <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-center font-mono-num text-[8.5px] font-extrabold text-white">
                  {profile.xp} / {nextXp}
                </span>
              </div>
            </div>
          </motion.button>

          {/* Zone 2 (Center): Classic Gold, TP, Scrolls, Prestige & Hunter Rank Strip */}
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 rounded-xl border-2 border-[#1A120B] bg-[#311B0D]/90 px-3 py-1.5 text-xs">
            <div className="flex items-center gap-1.5">
              <NsGoldIcon size={22} />
              <div>
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#E7CFA7]">
                  Gold
                </div>
                <AnimatedCounter
                  value={profile.gold}
                  className="text-xs sm:text-sm font-extrabold text-[#FACC15]"
                />
              </div>
            </div>
            <div className="h-6 w-px bg-[#7C5230]" aria-hidden="true" />
            <div className="flex items-center gap-1.5">
              <NsTokenIcon size={20} />
              <div>
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#E7CFA7]">
                  Bakat
                </div>
                <AnimatedCounter
                  value={profile.tp}
                  suffix=" TP"
                  className="text-xs sm:text-sm font-extrabold text-[#7DD3FC]"
                />
              </div>
            </div>
            <div className="h-6 w-px bg-[#7C5230]" aria-hidden="true" />
            <div>
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#E7CFA7]">
                Gulungan
              </div>
              <div className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#E9D5FF]">
                <ScrollText className="h-3.5 w-3.5 text-[#C084FC]" />
                <AnimatedCounter value={profile.secretScrolls ?? 0} />
              </div>
            </div>
            <div className="h-6 w-px bg-[#7C5230]" aria-hidden="true" />
            <div>
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#E7CFA7]">
                Prestige
              </div>
              <button
                type="button"
                onClick={() => openBuilding('reinkarnasi')}
                className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#FDE047] hover:underline cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FACC15]" />
                <AnimatedCounter value={prestigePoints} />
              </button>
            </div>
            <div className="h-6 w-px bg-[#7C5230]" aria-hidden="true" />
            <div>
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#E7CFA7]">
                Pemburu
              </div>
              <button
                type="button"
                onClick={() => openBuilding('perburuan')}
                className="font-mono-num text-xs sm:text-sm font-extrabold text-[#FCA5A5] hover:text-[#FDE047] cursor-pointer"
              >
                HR {hunting.hunterRank}
              </button>
            </div>
          </div>

          {/* Zone 3 (Right): Quick Toko + Sound + Classic Wood Utility Menu */}
          <div className="relative flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => openBuilding('toko')}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] px-2.5 py-1.5 text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Store className="h-3.5 w-3.5" />
              Toko
            </button>

            <SakugaButton
              variant="cedar"
              size="sm"
              className={`!px-2 !gap-1 ${muted ? 'opacity-65' : ''}`}
              onClick={() => setMuted(soundFx.toggleMute())}
              aria-label={muted ? 'Nyalakan efek suara SFX' : 'Bisukan efek suara SFX'}
              title={muted ? 'SFX Mati' : 'SFX Nyala'}
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-[#B59C80]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#FFE56B]" />
              )}
              <span className={`text-[10.5px] font-extrabold ${muted ? 'line-through text-[#B59C80]' : ''}`}>
                SFX
              </span>
            </SakugaButton>

            <SakugaButton
              variant="cedar"
              size="sm"
              onClick={() => {
                soundFx.playToggle(!menuOpen);
                setMenuOpen((o) => !o);
              }}
              aria-expanded={menuOpen}
              aria-label="Menu utilitas desa"
            >
              <Menu className="h-3.5 w-3.5" />
              Menu
            </SakugaButton>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => {
                    soundFx.playModalClose();
                    setMenuOpen(false);
                  }}
                  aria-hidden="true"
                />
                <div className="absolute right-0 top-11 z-40 w-60 rounded-xl border-2 border-[#1A120B] bg-gradient-to-b from-[#5E381B] to-[#3B2110] p-2 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => openBuilding('rumah')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-extrabold text-[#FDE047] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <Home className="h-4 w-4 text-[#F5C542]" />
                    <span>Rumah &amp; Lemari Gear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilding('rekrut')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#FEF3C7] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <Users className="h-4 w-4 text-[#F5D6A3]" />
                    <span>Rekan Tim Shinobi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilding('harian')}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold text-[#FEF3C7] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <CalendarCheck className="h-4 w-4 text-[#FACC15]" />
                      <span>Misi Harian &amp; Hadiah</span>
                    </span>
                    {claimableDaily > 0 && (
                      <span className="font-mono-num font-extrabold text-[#FACC15]">
                        {claimableDaily}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilding('menara')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#FEF3C7] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <TowerControl className="h-4 w-4 text-[#F59E0B]" />
                    <span>Menara Abadi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilding('ensiklopedia')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#FEF3C7] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-[#93C5FD]" />
                    <span>Ensiklopedia Jurus &amp; Musuh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playToggle(!hideHeadgear);
                      toggleHideHeadgear();
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold text-[#FEF3C7] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      {hideHeadgear ? (
                        <EyeOff className="h-4 w-4 text-[#FACC15]" />
                      ) : (
                        <Eye className="h-4 w-4 text-[#E7CFA7]" />
                      )}
                      <span>Sembunyikan Helm</span>
                    </span>
                    <span className={`font-mono-num ${hideHeadgear ? 'text-[#FACC15]' : 'text-[#E7CFA7]'}`}>
                      {hideHeadgear ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playScrollOpen();
                      setMenuOpen(false);
                      setGalleryOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#FEF3C7] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 text-[#FDE047]" />
                    <span>Galeri Sakuga VFX</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playTabSwitch();
                      cycleQuality();
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold text-[#FEF3C7] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <span>Kualitas VFX</span>
                    <span className="font-mono-num text-[#FACC15]">
                      {VFX_QUALITY_LABELS[quality]}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* CENTER 16:9 BRIGHT CLASSIC NINJA SAGA INTERACTIVE VILLAGE MAP (10 Buildings) */}
        <main className="relative aspect-[16/9] w-full min-h-[380px] overflow-hidden bg-[#7BC4E8]">
          <img
            src={ASSET_IMAGES.village}
            alt="Peta Interaktif Desa Shinobi — Gaya Klasik Ninja Saga"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover select-none"
          />

          {/* Subtle PixiJS WebGL Village Atmosphere */}
          <PixiVillageCanvas className="z-[5]" />

          {/* Interactive 10-Building SVG Highlight Layer (locked 1:1 to 16:9 village artwork) */}
          <svg
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            aria-label="Zona sorot 10 bangunan Desa Shinobi"
            className="absolute inset-0 z-[8] h-full w-full"
          >
            <defs>
              <filter id="desa-building-glow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {CORE_MAP_LANDMARKS.map((spot) => {
              const isActive = hoveredLandmarkId === spot.id;
              const isPrestigeReady = spot.id === 'reinkarnasi' && canPrestigeNow;
              const strokeColor = isActive
                ? '#FDE047'
                : isPrestigeReady
                ? '#C084FC'
                : spot.accent;

              return (
                <g
                  key={spot.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Buka ${spot.shortLabel}: ${spot.description}`}
                  onClick={() => openBuilding(spot.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openBuilding(spot.id);
                    }
                  }}
                  onMouseEnter={() => setHoveredLandmarkId(spot.id)}
                  onMouseLeave={() =>
                    setHoveredLandmarkId((curr) => (curr === spot.id ? null : curr))
                  }
                  onFocus={() => setHoveredLandmarkId(spot.id)}
                  onBlur={() =>
                    setHoveredLandmarkId((curr) => (curr === spot.id ? null : curr))
                  }
                  className="cursor-pointer outline-none"
                >
                  <polygon
                    points={spot.buildingPolygon}
                    fill={isActive ? spot.accent : isPrestigeReady ? '#9333EA' : '#FACC15'}
                    fillOpacity={isActive ? 0.24 : isPrestigeReady ? 0.1 : 0.02}
                    stroke={strokeColor}
                    strokeWidth={isActive ? 5 : isPrestigeReady ? 3 : 1.5}
                    strokeOpacity={isActive ? 0.96 : isPrestigeReady ? 0.65 : 0.14}
                    strokeLinejoin="round"
                    filter={isActive || isPrestigeReady ? 'url(#desa-building-glow)' : undefined}
                    style={{
                      transition: noMotion
                        ? undefined
                        : 'fill-opacity 180ms cubic-bezier(0.16, 1, 0.3, 1), stroke-opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                  {isActive && (
                    <polygon
                      points={spot.buildingPolygon}
                      fill="none"
                      stroke="#FEF9C3"
                      strokeWidth="2.2"
                      strokeDasharray="10 6"
                      strokeLinejoin="round"
                      strokeOpacity="0.92"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* 10 Interactive Wooden Signboard Plaques (Classic Ninja Saga Village Style) */}
          {CORE_MAP_LANDMARKS.map((spot) => {
            const Icon = spot.icon;
            const isActive = hoveredLandmarkId === spot.id;
            const isStory = spot.id === 'kisah';
            const isHunt = spot.id === 'perburuan';
            const isPrestige = spot.id === 'reinkarnasi';
            const storySub =
              profile.rank === 'Kage'
                ? 'Kage'
                : `Bab ${storyState.completedChapterIds.length}/${STORY_CHAPTERS.length}`;

            return (
              <motion.button
                key={spot.id}
                type="button"
                onClick={() => openBuilding(spot.id)}
                onMouseEnter={() => setHoveredLandmarkId(spot.id)}
                onMouseLeave={() =>
                  setHoveredLandmarkId((curr) => (curr === spot.id ? null : curr))
                }
                onFocus={() => setHoveredLandmarkId(spot.id)}
                onBlur={() =>
                  setHoveredLandmarkId((curr) => (curr === spot.id ? null : curr))
                }
                style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                animate={
                  noMotion
                    ? undefined
                    : isActive
                    ? { scale: 1.07, y: -4 }
                    : { scale: 1, y: 0 }
                }
                whileTap={noMotion ? undefined : { scale: 0.95 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className={`group absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 px-2.5 py-1 text-left shadow-[0_3px_0_#1A120B] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                  isActive
                    ? 'z-20 border-[#FACC15] bg-gradient-to-b from-[#6B4426] to-[#3E2412] text-[#FEF3C7] shadow-[0_6px_18px_rgba(26,18,11,0.55)]'
                    : isPrestige && canPrestigeNow
                    ? 'border-[#7E22CE] bg-gradient-to-b from-[#FAF5FF] to-[#E9D5FF] text-[#1A120B] hover:border-[#FACC15]'
                    : 'border-[#1A120B] bg-gradient-to-b from-[#FAF0D7] to-[#DFC496] text-[#1A120B] hover:border-[#B45309]'
                }`}
              >
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#1A120B]/60 text-white shadow-xs"
                    style={{ backgroundColor: spot.accent }}
                  >
                    <Icon className="h-3 w-3" />
                  </span>
                  <span
                    className={`font-display text-xs font-extrabold sm:text-[13px] ${
                      isActive ? 'text-[#FEF3C7]' : 'text-[#24160B]'
                    }`}
                  >
                    {spot.shortLabel}
                  </span>
                  {isStory && (
                    <span
                      className={`font-mono-num text-[10.5px] font-extrabold ${
                        isActive ? 'text-[#FDE047]' : 'text-[#92400E]'
                      }`}
                    >
                      · {storySub}
                    </span>
                  )}
                  {isHunt && (
                    <span
                      className={`font-mono-num text-[10.5px] font-extrabold ${
                        isActive ? 'text-[#FCA5A5]' : 'text-[#B91C1C]'
                      }`}
                    >
                      · HR {hunting.hunterRank}
                    </span>
                  )}
                  {isPrestige && canPrestigeNow && (
                    <span
                      className={`font-mono-num text-[10.5px] font-extrabold ${
                        isActive ? 'text-[#E9D5FF]' : 'text-[#7E22CE]'
                      }`}
                    >
                      · SIAP
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}

          {/* Dynamic Bottom-Left Classic Wooden Village Info Banner */}
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-3 sm:right-auto sm:max-w-xl">
            <div className="rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#54341C]/95 to-[#331D0F]/95 px-3.5 py-2 text-xs text-[#FEF3C7] shadow-lg backdrop-blur-xs">
              {hoveredLandmark ? (
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#1A120B] text-white"
                    style={{ backgroundColor: hoveredLandmark.accent }}
                  >
                    <hoveredLandmark.icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-xs font-extrabold text-[#FDE047]">
                      {hoveredLandmark.shortLabel} · Klik untuk masuk
                    </div>
                    <div className="truncate text-[11px] text-[#F5D6A3]">
                      {hoveredLandmark.description}
                    </div>
                  </div>
                </div>
              ) : (
                <span className="font-bold text-[#FEF3C7]">
                  Desa Shinobi · Klik salah satu dari 10 bangunan (Toko &amp; Bengkel terpisah)
                </span>
              )}
            </div>
          </div>
        </main>

        {/* BOTTOM CLASSIC NINJA SAGA GLOSSY RED-ORANGE CIRCULAR MEDALLION DOCK */}
        <nav
          aria-label="Bilah medali cepat fasilitas desa"
          className="ns-wood-dock relative z-20 flex items-end justify-between gap-2 overflow-x-auto border-t-[3px] border-[#1A0F07] px-3 pb-2 pt-2.5 sm:px-5"
        >
          {/* Left Village Emblem Badge */}
          <div className="hidden md:flex flex-col leading-none pr-2 border-r border-[#7A512D]/60 shrink-0">
            <span className="font-ns-title ns-outline text-sm font-bold text-[#FFE56B]">
              DESA SHINOBI
            </span>
            <span className="mt-0.5 font-mono-num text-[10px] font-bold text-[#E8CFA5]">
              {profile.rank} · Lv.{profile.level}
            </span>
          </div>

          {/* Glossy Red-Orange Circular Medallions (Classic Ninja Saga Dock) */}
          <div className="flex flex-1 items-end justify-start sm:justify-end gap-2.5 sm:gap-3.5">
            <NinjaMedallionButton
              label="Profil"
              icon={<User className="h-5 w-5 stroke-[2.5]" />}
              badgeCount={profile.freeAttributePoints}
              onClick={() => openBuilding('profil', true)}
            />
            <NinjaMedallionButton
              label="Pets"
              icon={<PawPrint className="h-5 w-5 stroke-[2.5]" />}
              onClick={() => openBuilding('pet', true)}
            />
            <NinjaMedallionButton
              label="Gear"
              icon={<Home className="h-5 w-5 stroke-[2.5]" />}
              onClick={() => openBuilding('rumah', true)}
            />
            <NinjaMedallionButton
              label="Jutsu"
              icon={<BookOpen className="h-5 w-5 stroke-[2.5]" />}
              onClick={() => openBuilding('akademi', true)}
            />
            <NinjaMedallionButton
              label="Bakat"
              icon={<Flame className="h-5 w-5 stroke-[2.5]" />}
              onClick={() => openBuilding('bakat', true)}
            />
            <NinjaMedallionButton
              label="Misi"
              icon={<ScrollText className="h-5 w-5 stroke-[2.5]" />}
              onClick={() => openBuilding('misi', true)}
            />
            <NinjaMedallionButton
              label="Toko"
              accent="amber"
              icon={<Store className="h-5 w-5 stroke-[2.5]" />}
              onClick={() => openBuilding('toko', true)}
            />
            <NinjaMedallionButton
              label="Bengkel"
              accent="steel"
              icon={<Hammer className="h-5 w-5 stroke-[2.5]" />}
              onClick={() => openBuilding('bengkel', true)}
            />
            <NinjaMedallionButton
              label={claimableDaily > 0 ? 'Harian' : 'Dojo'}
              accent="emerald"
              badgeCount={claimableDaily > 0 ? claimableDaily : undefined}
              icon={
                claimableDaily > 0 ? (
                  <CalendarCheck className="h-5 w-5 stroke-[2.5]" />
                ) : (
                  <Clock className="h-5 w-5 stroke-[2.5]" />
                )
              }
              onClick={() => openBuilding(claimableDaily > 0 ? 'harian' : 'dojo_idle', true)}
            />
          </div>
        </nav>
        </div>
      </div>

      {/* OFFLINE IDLE WELCOME BACK POPUP */}
      {showOfflineWelcome && idlePreview.cappedSeconds >= 60 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120904]/78 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Laporan Latihan Idle Offline"
        >
          <div className="ns-wood-frame relative w-full max-w-md rounded-xl p-[6px]">
            <RivetedCornerBrackets size="md" />
            <div className="ns-parchment-canvas relative overflow-hidden rounded-[8px] border-2 border-[#3C2210] p-6 text-center">
              <ParchmentSwirlWatermark />
              <div className="relative z-10">
                <h2 className="font-ns-title ns-outline text-2xl font-bold text-[#FFF5DD]">
                  Selamat Datang Kembali!
                </h2>
                <p className="mt-1.5 text-sm font-semibold text-[#3E220E]">
                  Selama kamu pergi ({formatDurationId(idlePreview.cappedSeconds)}), shinobimu tetap
                  berlatih otomatis di Dojo Desa Shinobi.
                </p>
                <div className="ns-recessed-box mt-4 grid grid-cols-2 gap-2.5 rounded-lg p-3.5 font-mono-num text-sm font-extrabold">
                  <div className="ns-outline-sm text-[#86EFAC]">+{idlePreview.pendingXp} XP</div>
                  <div className="ns-outline-sm text-[#FFE56B]">+{idlePreview.pendingGold} Gold</div>
                  <div className="ns-outline-sm text-[#7DD3FC]">+{idlePreview.pendingTp} TP</div>
                  {idlePreview.pendingPetXp > 0 && (
                    <div className="ns-outline-sm text-[#E9D5FF]">
                      +{idlePreview.pendingPetXp} XP Pet
                    </div>
                  )}
                </div>
                {idlePreview.pendingMaterial && (
                  <div className="mt-2 text-xs font-extrabold text-[#7C2D12]">
                    Bonus Material: +{idlePreview.pendingMaterial.count}{' '}
                    {MATERIAL_BY_ID[idlePreview.pendingMaterial.materialId]?.name}
                  </div>
                )}
                <div className="mt-5 flex justify-center gap-2">
                  <ImpactButton theme="emas" className="flex-1" onClick={handleClaimOfflineWelcome}>
                    Klaim Semua Hasil
                  </ImpactButton>
                  <SakugaButton
                    variant="secondary"
                    onClick={() => {
                      soundFx.playModalClose();
                      onDismissOfflineWelcome();
                    }}
                  >
                    Nanti
                  </SakugaButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {galleryOpen && <SakugaGalleryModal onClose={() => setGalleryOpen(false)} />}

      {/* ACTIVE BUILDING MODALS */}
      {activeModal === 'kisah' && (
        <StoryCampaignModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onStartBattle={(cfg, rep) => {
            setActiveModal(null);
            onStartBattle(cfg, rep);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'misi' && (
        <BalaiMisi
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onOpenBuilding={(id) => setActiveModal(id)}
          onStartBattle={(cfg, rep) => {
            setActiveModal(null);
            onStartBattle(cfg, rep);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'dojo_idle' && (
        <IdleDojoModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'akademi' && (
        <AcademyModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'toko' && (
        <ShopModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onOpenBlacksmith={() => setActiveModal('bengkel')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'bengkel' && (
        <BlacksmithModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'rekrut' && (
        <RecruitModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'pet' && (
        <PetShopModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'perburuan' && (
        <HuntingHouseModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onStartBattle={(cfg, rep) => {
            setActiveModal(null);
            onStartBattle(cfg, rep);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'ujian' && (
        <ExamModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onStartBattle={(cfg, rep) => {
            setActiveModal(null);
            onStartBattle(cfg, rep);
          }}
          onOpenStory={() => setActiveModal('kisah')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'arena' && (
        <ArenaModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onStartBattle={(cfg, rep) => {
            setActiveModal(null);
            onStartBattle(cfg, rep);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'bakat' && (
        <TalentBloodlineModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'harian' && (
        <DailyModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'reinkarnasi' && (
        <ReincarnationModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'menara' && (
        <EndlessTowerModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onStartBattle={(cfg, rep) => {
            setActiveModal(null);
            onStartBattle(cfg, rep);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'ensiklopedia' && (
        <EncyclopediaModal
          profile={profile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'profil' && (
        <ProfileModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onOpenShop={() => setActiveModal('toko')}
          onReturnToTitle={() => {
            setActiveModal(null);
            onReturnToTitle();
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'rumah' && (
        <RumahStudioModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onOpenShop={() => setActiveModal('toko')}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
};
