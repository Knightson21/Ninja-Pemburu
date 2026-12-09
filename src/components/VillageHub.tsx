import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CalendarCheck,
  Clock,
  Eye,
  EyeOff,
  Flame,
  Hammer,
  Home,
  Landmark,
  Menu,
  PawPrint,
  ScrollText,
  Sparkles,
  Store,
  TowerControl,
  User,
  Users,
  NsGoldIcon,
  NsTokenIcon,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from './sprites/NinjaSagaIcons';
import {
  BLOODLINE_BY_ID,
  MATERIAL_BY_ID,
} from '../game/catalog';
import { countClaimableDailyItems, incrementDailyProgress } from '../game/dailySystem';
import {
  applyXpAndRewards,
  calculateIdlePreview,
  computeNinjaStats,
  formatDurationId,
  getNextRankGateInfo,
  getRankLevelCap,
  isAtRankLevelCap,
  resolvePlayerEquipmentVisuals,
  xpForNextLevel,
} from '../game/engine';
import { normalizeHuntingProgress } from '../game/huntingSystem';
import { soundFx } from '../game/sound';
import {
  CHARACTER_EMOTES,
  getEquippedCosmeticTitle,
  getVillageProsperityTier,
  normalizeCosmetics,
  normalizeVillageDev,
  type CharacterEmoteDef,
} from '../game/villageEconomySystem';
import type { BattleConfig, NinjaProfile, VillageBuildingId } from '../game/types';
import {
  ExpandedVillageMap,
  type VillageMapHandle,
  type VillageMapHudStatus,
} from './ExpandedVillageMap';
import { ShinobiSprite } from './sprites/ShinobiSprite';
import {
  AnimatedCounter,
  ImpactButton,
  SakugaButton,
  VFX_QUALITY_LABELS,
  useVfx,
} from './vfx';

const AcademyModal = lazy(() =>
  import('./modals/AcademyModal').then((m) => ({ default: m.AcademyModal }))
);
const ArenaModal = lazy(() =>
  import('./modals/ArenaModal').then((m) => ({ default: m.ArenaModal }))
);
const BlacksmithModal = lazy(() =>
  import('./modals/BlacksmithModal').then((m) => ({ default: m.BlacksmithModal }))
);
const DailyModal = lazy(() =>
  import('./modals/DailyModal').then((m) => ({ default: m.DailyModal }))
);
const EncyclopediaModal = lazy(() =>
  import('./modals/EncyclopediaModal').then((m) => ({ default: m.EncyclopediaModal }))
);
const EndlessTowerModal = lazy(() =>
  import('./modals/EndlessTowerModal').then((m) => ({ default: m.EndlessTowerModal }))
);
const ExamModal = lazy(() =>
  import('./modals/ExamModal').then((m) => ({ default: m.ExamModal }))
);
const HuntingHouseModal = lazy(() =>
  import('./modals/HuntingHouseModal').then((m) => ({ default: m.HuntingHouseModal }))
);
const IdleDojoModal = lazy(() =>
  import('./modals/IdleDojoModal').then((m) => ({ default: m.IdleDojoModal }))
);
const BalaiMisi = lazy(() =>
  import('./modals/BalaiMisi').then((m) => ({ default: m.BalaiMisi }))
);
const PetShopModal = lazy(() =>
  import('./modals/PetShopModal').then((m) => ({ default: m.PetShopModal }))
);
const ProfileModal = lazy(() =>
  import('./modals/ProfileModal').then((m) => ({ default: m.ProfileModal }))
);
const RecruitModal = lazy(() =>
  import('./modals/RecruitModal').then((m) => ({ default: m.RecruitModal }))
);
const ReincarnationModal = lazy(() =>
  import('./modals/ReincarnationModal').then((m) => ({ default: m.ReincarnationModal }))
);
const RumahStudioModal = lazy(() =>
  import('./modals/RumahStudioModal').then((m) => ({ default: m.RumahStudioModal }))
);
const ShopModal = lazy(() =>
  import('./modals/ShopModal').then((m) => ({ default: m.ShopModal }))
);
const StoryCampaignModal = lazy(() =>
  import('./modals/StoryCampaignModal').then((m) => ({ default: m.StoryCampaignModal }))
);
const TalentBloodlineModal = lazy(() =>
  import('./modals/TalentBloodlineModal').then((m) => ({ default: m.TalentBloodlineModal }))
);
const VillageDevelopmentModal = lazy(() =>
  import('./modals/VillageDevelopmentModal').then((m) => ({ default: m.VillageDevelopmentModal }))
);
const GardenKoiModal = lazy(() =>
  import('./modals/VillageFacilitiesModals').then((m) => ({ default: m.GardenKoiModal }))
);
const MerchantEventModal = lazy(() =>
  import('./modals/VillageFacilitiesModals').then((m) => ({ default: m.MerchantEventModal }))
);
const OnsenModal = lazy(() =>
  import('./modals/VillageFacilitiesModals').then((m) => ({ default: m.OnsenModal }))
);
const RamenShopModal = lazy(() =>
  import('./modals/VillageFacilitiesModals').then((m) => ({ default: m.RamenShopModal }))
);
const SakugaGalleryModal = lazy(() =>
  import('./vfx/SakugaGalleryModal').then((m) => ({ default: m.SakugaGalleryModal }))
);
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
  const mapRef = useRef<VillageMapHandle | null>(null);
  const [mapStatus, setMapStatus] = useState<VillageMapHudStatus>({
    zoomPct: 45,
    isFullOverview: true,
    showLabels: true,
    totalDonatedLevels: 0,
    hoveredLabel: null,
    hoveredDistrict: null,
    hoveredDescription: null,
    hoveredUpgradeText: null,
    onsenBuffText: null,
    ramenBuffText: null,
  });
  const [activeModal, setActiveModal] = useState<VillageBuildingId | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [emoteMenuOpen, setEmoteMenuOpen] = useState(false);
  const [activeEmote, setActiveEmote] = useState<CharacterEmoteDef | null>(null);
  const [muted, setMuted] = useState(soundFx.isMuted());

  useEffect(() => {
    return soundFx.subscribe(() => {
      setMuted(soundFx.isMuted());
    });
  }, []);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const noMotion = effectiveQuality === 'nonaktif';

  useEffect(() => {
    if (!showOfflineWelcome) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 2000);
    return () => window.clearInterval(id);
  }, [showOfflineWelcome]);

  useEffect(() => {
    if (!activeEmote) return;
    const t = window.setTimeout(() => setActiveEmote(null), 4200);
    return () => window.clearTimeout(t);
  }, [activeEmote]);

  const stats = computeNinjaStats(profile);
  const idlePreview = calculateIdlePreview(profile, nowMs);
  const claimableDaily = countClaimableDailyItems(profile);
  const nextXp = xpForNextLevel(profile.level);
  const rankCap = getRankLevelCap(profile.rank);
  const atLevelCap = isAtRankLevelCap(profile);
  const nextRankGate = getNextRankGateInfo(profile.rank);
  const xpPct = atLevelCap ? 100 : Math.min(100, Math.round((profile.xp / nextXp) * 100));

  const gearVisuals = resolvePlayerEquipmentVisuals(profile);
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;
  const reincCount = profile.reincarnation?.count ?? 0;
  const prestigePoints = profile.reincarnation?.jiwaChakra ?? 0;
  const hunting = normalizeHuntingProgress(profile);
  const villageDev = normalizeVillageDev(profile.villageDev);
  const villageTier = getVillageProsperityTier(villageDev);
  const cosmetics = normalizeCosmetics(profile.cosmetics);
  const equippedCosmeticTitle = getEquippedCosmeticTitle(profile);
  const ownedEmotes = CHARACTER_EMOTES.filter((e) => cosmetics.ownedEmoteIds.includes(e.id));

  const openBuilding = useCallback((id: VillageBuildingId, fromMedallion = false) => {
    if (!fromMedallion) {
      soundFx.playMedallion();
    }
    setMenuOpen(false);
    setActiveModal(id);
  }, []);

  const handleMapOpenBuilding = useCallback(
    (id: VillageBuildingId) => {
      openBuilding(id);
    },
    [openBuilding]
  );

  const handleClaimOfflineWelcome = () => {
    const latest = calculateIdlePreview(profile, Date.now());
    const { updated, levelsGained, petEvolvedNow, hitRankLevelCap, effectiveXp } =
      applyXpAndRewards(profile, {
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
      description: hitRankLevelCap
        ? `XP tertahan di Cap ${profile.rank} Lv.${rankCap ?? profile.level} · +${latest.pendingGold} Gold · +${latest.pendingTp} TP tetap didapat!`
        : `+${effectiveXp} XP · +${latest.pendingGold} Gold · +${latest.pendingTp} TP`,
      tone: levelsGained > 0 ? 'levelup' : 'sukses',
    });
    onDismissOfflineWelcome();
  };

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#1C1008]">
      {/* TOP CLASSIC NINJA SAGA HUD BAR — Strictly above map, zero overlap */}
      <header className="relative z-30 shrink-0 flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[#1A0F07] bg-gradient-to-b from-[#6B4426] via-[#54341C] to-[#3B2110] px-3 py-1.5 text-[#FFF7E6] shadow-[inset_0_1px_0_rgba(255,232,186,0.3)]">
          {/* Zone 1 (Left): Classic Ninja Saga Circular Medallion + Stacked Red HP / Blue CP / Green XP Bars */}
          <motion.button
            type="button"
            whileHover={noMotion ? undefined : { scale: 1.01 }}
            whileTap={noMotion ? undefined : { scale: 0.985 }}
            onClick={() => openBuilding('profil')}
            className="flex items-center gap-2 rounded-xl border-2 border-[#1A0F07] bg-gradient-to-b from-[#7B4D29] to-[#462914] px-2 py-1 text-left shadow-[inset_0_1px_0_rgba(255,232,186,0.28)] transition-colors hover:border-[#FACC15] cursor-pointer"
          >
            {/* Circular Bronze-Rimmed Bust-Up Avatar Medallion */}
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#1A120B] ring-2 ring-[#C99C59] bg-gradient-to-b from-[#EBD3A8] to-[#B88D58] shadow-inner">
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
                size={46}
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
              {equippedCosmeticTitle && (
                <div
                  className="truncate text-[9.5px] font-extrabold leading-tight"
                  style={{ color: '#FDE68A' }}
                >
                  «{equippedCosmeticTitle.name}»
                </div>
              )}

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
                  className={`ns-bar-sheen h-full transition-all duration-300 ${
                    atLevelCap
                      ? 'bg-gradient-to-b from-[#FDE047] via-[#D97706] to-[#92400E]'
                      : 'bg-gradient-to-b from-[#B2EF3D] via-[#74C419] to-[#4A8A0A]'
                  }`}
                  style={{ width: `${Math.max(4, xpPct)}%` }}
                />
                <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-center font-mono-num text-[8.5px] font-extrabold text-white">
                  {atLevelCap && nextRankGate
                    ? `CAP Lv.${nextRankGate.cap} · ${nextRankGate.actionLabel}`
                    : `${profile.xp} / ${nextXp}`}
                </span>
              </div>
              {atLevelCap && nextRankGate && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    openBuilding(nextRankGate.targetBuilding);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      openBuilding(nextRankGate.targetBuilding);
                    }
                  }}
                  className="mt-1 inline-flex items-center gap-1 rounded border border-[#FACC15]/70 bg-[#92400E]/90 px-1.5 py-0.5 text-[9px] font-extrabold text-[#FEF08A] hover:bg-[#B45309] cursor-pointer"
                >
                  <span>Buka Batas {nextRankGate.nextCapLabel}: {nextRankGate.actionLabel} →</span>
                </div>
              )}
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
            {(mapStatus.onsenBuffText || mapStatus.ramenBuffText) && (
              <>
                <div className="hidden xl:block h-6 w-px bg-[#7C5230]" aria-hidden="true" />
                <div className="hidden xl:flex flex-col text-[10px] font-extrabold leading-tight">
                  {mapStatus.onsenBuffText && (
                    <span className="text-[#7DD3FC]">{mapStatus.onsenBuffText}</span>
                  )}
                  {mapStatus.ramenBuffText && (
                    <span className="text-[#FDBA74]">{mapStatus.ramenBuffText}</span>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Zone 3 (Right): Quick Desa + Toko + Emote + Sound + Classic Wood Utility Menu */}
          <div className="relative flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => openBuilding('desa')}
              className="inline-flex items-center gap-1 rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#D97706] via-[#B45309] to-[#78350F] px-2.5 py-1.5 text-xs font-extrabold text-[#FEF3C7] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
              title={`Pembangunan Desa · ${villageTier.current.name}`}
            >
              <Landmark className="h-3.5 w-3.5 text-[#FDE047]" />
              Desa T{villageTier.current.tier}
            </button>

            <button
              type="button"
              onClick={() => openBuilding('toko')}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] px-2.5 py-1.5 text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Store className="h-3.5 w-3.5" />
              Toko
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setMenuOpen(false);
                  setEmoteMenuOpen((o) => !o);
                }}
                aria-expanded={emoteMenuOpen}
                className="inline-flex items-center gap-1 rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#6B4426] to-[#3B2110] px-2.5 py-1.5 text-xs font-extrabold text-[#FDE047] shadow-[inset_0_1px_0_rgba(255,232,186,0.28)] hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
                title="Gunakan Emote Karakter"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Emote
              </button>

              {emoteMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setEmoteMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 top-10 z-40 w-52 rounded-xl border-2 border-[#1A120B] bg-gradient-to-b from-[#5E381B] to-[#3B2110] p-1.5 shadow-2xl">
                    <div className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FDE047]">
                      Emote Dimiliki ({ownedEmotes.length}/{CHARACTER_EMOTES.length})
                    </div>
                    {ownedEmotes.map((em) => (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          setActiveEmote(em);
                          setEmoteMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-bold text-[#FEF3C7] hover:bg-[#7A4B27] cursor-pointer"
                      >
                        <span className="truncate">{em.name}</span>
                        <span className="text-[10px] text-[#FDE047]">Pakai</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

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
                setEmoteMenuOpen(false);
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
                    onClick={() => openBuilding('desa')}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-extrabold text-[#FDE047] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Landmark className="h-4 w-4 text-[#FACC15]" />
                      <span>Pembangunan Desa</span>
                    </span>
                    <span className="font-mono-num text-[10.5px] text-[#86EFAC]">
                      Tier {villageTier.current.tier}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilding('rumah')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-extrabold text-[#FDE047] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <Home className="h-4 w-4 text-[#F5C542]" />
                    <span>Rumah &amp; Kediaman</span>
                  </button>
                  <div className="my-1 border-t border-[#7C5230]/70" />
                  <div className="px-3 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-[#D6B485]">
                    Distrik Baru Desa
                  </div>
                  <button
                    type="button"
                    onClick={() => openBuilding('onsen')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-xs font-bold text-[#BAE6FD] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                    <span>Pemandian Onsen</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilding('ramen')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-xs font-bold text-[#FDE68A] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <Flame className="h-4 w-4 text-[#FB923C]" />
                    <span>Kedai Ramen</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilding('kebun')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-xs font-bold text-[#BBF7D0] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <ScrollText className="h-4 w-4 text-[#4ADE80]" />
                    <span>Kebun Herbal &amp; Kolam Koi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilding('pedagang')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-xs font-bold text-[#E9D5FF] hover:bg-[#7A4B27] cursor-pointer"
                  >
                    <Store className="h-4 w-4 text-[#C084FC]" />
                    <span>Pedagang Keliling &amp; Event</span>
                  </button>
                  <div className="my-1 border-t border-[#7C5230]/70" />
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

        {/* CENTER FULL-SCREEN UNOBSTRUCTED 6-GRID HD VILLAGE MAP — ZERO FLOATING UI OVERLAYS */}
        <div className="relative flex-1 min-h-0 w-full overflow-hidden">
          <ExpandedVillageMap
            ref={mapRef}
            profile={profile}
            isModalOpen={activeModal !== null || galleryOpen || showOfflineWelcome}
            onOpenBuilding={handleMapOpenBuilding}
            activeEmoteText={activeEmote?.speechText ?? null}
            onStatusChange={setMapStatus}
          />
        </div>

        {/* BOTTOM CLASSIC NINJA SAGA DOCK + DEDICATED MAP INFO & CAMERA CONTROLS — Strictly below map */}
        <nav
          aria-label="Bilah medali cepat fasilitas desa dan kontrol peta"
          className="ns-wood-dock relative z-20 shrink-0 flex items-center justify-between gap-2.5 overflow-x-auto border-t-[3px] border-[#1A0F07] px-3 py-1.5 sm:px-4"
        >
          {/* Left Contextual Readout: Hovered Building Details OR Village Prosperity Status */}
          <div className="hidden lg:flex flex-col justify-center min-w-[215px] max-w-[300px] pr-2.5 border-r border-[#7A512D]/60 shrink-0 leading-tight">
            {mapStatus.hoveredLabel ? (
              <>
                <div className="flex items-center gap-1.5 truncate">
                  <span className="font-display text-xs font-black text-[#FFE56B] truncate">
                    {mapStatus.hoveredLabel}
                  </span>
                  {mapStatus.hoveredDistrict && (
                    <span className="text-[10px] font-bold text-[#E8CFA5] truncate">
                      · {mapStatus.hoveredDistrict}
                    </span>
                  )}
                </div>
                <span className="mt-0.5 text-[10px] font-bold text-[#FEF3C7]/90 truncate">
                  {mapStatus.hoveredUpgradeText ?? mapStatus.hoveredDescription}
                </span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5 truncate">
                  <span className="font-ns-title ns-outline-sm text-xs font-bold text-[#FFE56B] truncate">
                    {villageTier.current.name} (T{villageTier.current.tier})
                  </span>
                  <span className="font-mono-num text-[10px] font-extrabold text-[#86EFAC] whitespace-nowrap">
                    · Donasi {mapStatus.totalDonatedLevels}/50
                  </span>
                </div>
                <span className="mt-0.5 font-mono-num text-[10px] font-bold text-[#E8CFA5] truncate">
                  {profile.rank} Lv.{profile.level} · Klik Jalan / WASD
                </span>
              </>
            )}
          </div>

          {/* Center: Glossy Red-Orange Circular Medallions (Classic Ninja Saga Dock) */}
          <div className="flex flex-1 items-end justify-start xl:justify-center gap-2 sm:gap-2.5">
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
              label="Rumah"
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

          {/* Right: Dedicated Map Camera & Label Toggle Controls (never covering the map) */}
          <div className="flex items-center gap-1 rounded-xl border-2 border-[#1A120B] bg-[#311B0D]/95 p-1 shadow-inner shrink-0">
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#7C5230] bg-[#54341C] text-[#FEF3C7] hover:bg-[#6E4425] cursor-pointer"
              title="Perkecil Peta hingga seluruh desa terlihat"
              aria-label="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>

            <span className="w-10 text-center font-mono-num text-[10.5px] font-extrabold text-[#FDE047]">
              {mapStatus.zoomPct}%
            </span>

            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#7C5230] bg-[#54341C] text-[#FEF3C7] hover:bg-[#6E4425] cursor-pointer"
              title="Perbesar Peta"
              aria-label="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>

            <div className="h-4 w-px bg-[#7C5230]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => mapRef.current?.toggleOverview()}
              className="rounded-md border border-[#7C5230] bg-[#54341C] px-2 py-1 text-[10px] font-extrabold text-[#FEF3C7] hover:bg-[#6E4425] cursor-pointer whitespace-nowrap"
              title="Tampilkan seluruh benteng 6-grid atau perbesar ke area karakter"
            >
              {mapStatus.isFullOverview ? 'Perbesar' : 'Seluruh Peta'}
            </button>

            <button
              type="button"
              onClick={() => mapRef.current?.focusHero()}
              className="rounded-md border border-[#D97706] bg-[#92400E] px-2 py-1 text-[10px] font-extrabold text-[#FDE047] hover:brightness-110 cursor-pointer whitespace-nowrap"
              title="Pusatkan kamera ke karakter shinobi (Spasi)"
            >
              Fokus
            </button>

            <button
              type="button"
              onClick={() => mapRef.current?.toggleLabels()}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-extrabold cursor-pointer whitespace-nowrap ${
                mapStatus.showLabels
                  ? 'border-[#7C5230] bg-[#54341C] text-[#FEF3C7] hover:bg-[#6E4425]'
                  : 'border-[#FACC15] bg-[#78350F] text-[#FDE047]'
              }`}
              title={
                mapStatus.showLabels
                  ? 'Sembunyikan papan nama di peta agar pemandangan lebih bersih'
                  : 'Tampilkan kembali papan nama bangunan di peta'
              }
            >
              {mapStatus.showLabels ? (
                <Eye className="h-3 w-3" />
              ) : (
                <EyeOff className="h-3 w-3" />
              )}
              <span>Label</span>
            </button>
          </div>
        </nav>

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
                  berlatih otomatis di Dojo Desa Shinobi (Kapasitas maks {idlePreview.maxCapHours} jam ·{' '}
                  {idlePreview.houseTierName}).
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

      <Suspense fallback={null}>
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
          onNavigateModal={(target) => setActiveModal(target)}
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
          onNavigateBuilding={(target) => setActiveModal(target)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'desa' && (
        <VillageDevelopmentModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'onsen' && (
        <OnsenModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'ramen' && (
        <RamenShopModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'kebun' && (
        <GardenKoiModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'pedagang' && (
        <MerchantEventModal
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onClose={() => setActiveModal(null)}
        />
      )}
      </Suspense>
    </div>
  );
};
