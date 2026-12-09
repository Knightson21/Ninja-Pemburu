import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Lock,
  Plus,
  ScrollText,
  Search,
  Shield,
  Swords,
  Users,
  X,
} from '../sprites/NinjaSagaIcons';
import {
  ELEMENT_INFO,
  JUTSU_BY_ID,
  MATERIAL_BY_ID,
  MISSION_CATALOG,
  NPC_ALLY_CATALOG,
  PET_BY_ID,
} from '../../game/catalog';
import { normalizeDailyState } from '../../game/dailySystem';
import { hasRequiredRank, resolvePlayerEquipmentVisuals } from '../../game/engine';
import { computePlayerLuck, previewMissionDropChance } from '../../game/lootSystem';
import { getActiveStoryRequiredMissionMap } from '../../game/storySystem';
import { soundFx } from '../../game/sound';
import type {
  BattleConfig,
  EnemyTemplate,
  MissionDef,
  NinjaProfile,
  NpcAllyDef,
  VillageBuildingId,
} from '../../game/types';
import { ElementEmblem } from '../sprites/ElementEmblem';
import { EnemySheetSprite } from '../sprites/EnemySheetSprite';
import { NpcHostBanner, NpcPortrait } from '../sprites/NpcPortrait';
import { ShinobiSprite } from '../sprites/ShinobiSprite';
import { ModalShell } from '../ui/ModalShell';
import { NinjaScrollBanner, type NinjaScrollColor } from '../ui/NinjaSagaChrome';
import { AnimatedToggle, ImpactButton, MotionCard, useVfx } from '../vfx';

export interface BalaiMisiProps {
  profile: NinjaProfile;
  onUpdateProfile?: (next: NinjaProfile) => void;
  onOpenBuilding?: (id: VillageBuildingId) => void;
  onStartBattle: (config: BattleConfig, autoRepeat: boolean) => void;
  onClose: () => void;
}

export type BalaiMisiTabKey =
  | 'event_spesial'
  | 'harian'
  | 'latihan_tp'
  | 'rank_S'
  | 'rank_A'
  | 'rank_B'
  | 'rank_C'
  | 'rank_D';

type StatusFilter = 'semua' | 'terbuka' | 'belum';

const PAGE_SIZE = 6;

interface ScrollCategorySpec {
  key: BalaiMisiTabKey;
  shortLabel: string;
  title: string;
  subtitle: string;
  color: NinjaScrollColor;
  audioRank: MissionDef['rank'];
  starTag?: boolean;
  match: (m: MissionDef) => boolean;
}

const SCROLL_CATEGORIES: ScrollCategorySpec[] = [
  {
    key: 'event_spesial',
    shortLabel: 'Event',
    title: 'Event Spesial Musiman',
    subtitle: 'Festival Hanami, Valentine, Karnaval, Halloween & Malam Natal klasik',
    color: 'orange',
    audioRank: 'S',
    starTag: true,
    match: (m) => m.category === 'event_spesial',
  },
  {
    key: 'harian',
    shortLabel: 'Harian',
    title: 'Misi Harian Desa',
    subtitle: 'Bonus perdana +50% XP, Gold & TP sekali tiap hari untuk setiap kontrak',
    color: 'silver',
    audioRank: 'B',
    starTag: true,
    match: (m) => m.category === 'harian',
  },
  {
    key: 'latihan_tp',
    shortLabel: 'TP',
    title: 'Latihan TP (Gulungan Bakat)',
    subtitle: 'Misi khusus berhadiah Poin Bakat (TP) berlipat untuk buka bakat & jurus',
    color: 'gold',
    audioRank: 'A',
    match: (m) => m.category === 'latihan_tp',
  },
  {
    key: 'rank_S',
    shortLabel: 'Rank S',
    title: 'Misi Rank S (Rahasia Kage)',
    subtitle: 'Arc Kitab Rahasia Kinjutsu, Enam Alam & Bos Legendaris Mantra (Lv.48–65)',
    color: 'crimson',
    audioRank: 'S',
    starTag: true,
    match: (m) => (m.category ?? 'peringkat') === 'peringkat' && m.rank === 'S',
  },
  {
    key: 'rank_A',
    shortLabel: 'Rank A',
    title: 'Misi Rank A (Jounin)',
    subtitle: 'Arc Gulungan Orochi & Perang Jounin 5 Divisi melawan Vadar (Lv.33–47)',
    color: 'silver',
    audioRank: 'A',
    match: (m) => (m.category ?? 'peringkat') === 'peringkat' && m.rank === 'A',
  },
  {
    key: 'rank_B',
    shortLabel: 'Rank B',
    title: 'Misi Rank B (Chunin)',
    subtitle: 'Arc Pedang Kanesada, Konspirasi Desa Hujan & Pelarian Hanjiro (Lv.20–32)',
    color: 'silver',
    audioRank: 'B',
    match: (m) => (m.category ?? 'peringkat') === 'peringkat' && m.rank === 'B',
  },
  {
    key: 'rank_C',
    shortLabel: 'Rank C',
    title: 'Misi Rank C (Menengah)',
    subtitle: 'Arc Putri Takara, Gulungan Penjaga Lima Desa & Selamatkan Shin (Lv.10–19)',
    color: 'purple',
    audioRank: 'C',
    match: (m) => (m.category ?? 'peringkat') === 'peringkat' && m.rank === 'C',
  },
  {
    key: 'rank_D',
    shortLabel: 'Rank D',
    title: 'Misi Rank D (Pemula)',
    subtitle: 'Ujian Akademi Shin, Pandai Besi Kenta, Sutra Mai & Tugas Desa Api (Lv.1–9)',
    color: 'emerald',
    audioRank: 'D',
    match: (m) => (m.category ?? 'peringkat') === 'peringkat' && m.rank === 'D',
  },
];

function getMissionLockReasons(mission: MissionDef, profile: NinjaProfile): string[] {
  const reasons: string[] = [];
  if (profile.level < mission.minLevel) {
    reasons.push(`Lv.${mission.minLevel}`);
  }
  if (!hasRequiredRank(profile.rank, mission.requiredRank) && mission.requiredRank) {
    reasons.push(mission.requiredRank);
  }
  return reasons;
}

function renderEnemyJutsuNames(enemy: EnemyTemplate): string {
  if (enemy.cannotAttack || enemy.jutsuIds.length === 0) {
    return enemy.cannotAttack ? 'Boneka Latihan (Pasif, tidak menyerang)' : 'Serangan Fisik Dasar';
  }
  return enemy.jutsuIds.map((id) => JUTSU_BY_ID[id]?.name ?? id).join(' · ');
}

export const BalaiMisi: React.FC<BalaiMisiProps> = ({
  profile,
  onUpdateProfile,
  onOpenBuilding,
  onStartBattle,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const [selectedScroll, setSelectedScroll] = useState<BalaiMisiTabKey | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua');
  const [page, setPage] = useState(1);
  const [autoRepeat, setAutoRepeat] = useState(false);
  const [expandedMissionId, setExpandedMissionId] = useState<string | null>(null);

  useEffect(() => {
    soundFx.playMissionHallOpen();
  }, []);

  const gearVisuals = resolvePlayerEquipmentVisuals(profile);
  const luckSnapshot = computePlayerLuck(profile);
  const dailyState = useMemo(() => normalizeDailyState(profile.dailyState), [profile.dailyState]);
  const completedDailyIds = dailyState.completedDailyMissionIds ?? [];

  const totalCompletedCount = useMemo(
    () => MISSION_CATALOG.filter((m) => profile.completedMissionIds.includes(m.id)).length,
    [profile.completedMissionIds]
  );

  const storyRequiredMap = useMemo(
    () => getActiveStoryRequiredMissionMap(profile, hasRequiredRank),
    [profile]
  );

  const activeCategorySpec = useMemo(
    () => SCROLL_CATEGORIES.find((c) => c.key === selectedScroll) ?? null,
    [selectedScroll]
  );

  const categoryMissions = useMemo(() => {
    if (!activeCategorySpec) return [];
    return MISSION_CATALOG.filter(activeCategorySpec.match);
  }, [activeCategorySpec]);

  const filteredMissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categoryMissions.filter((m) => {
      const unlocked =
        profile.level >= m.minLevel && hasRequiredRank(profile.rank, m.requiredRank);
      const completed =
        m.category === 'harian'
          ? completedDailyIds.includes(m.id)
          : profile.completedMissionIds.includes(m.id);

      if (statusFilter === 'terbuka' && !unlocked) return false;
      if (statusFilter === 'belum' && completed) return false;

      if (q) {
        const dropMatName = m.dropMaterialId ? MATERIAL_BY_ID[m.dropMaterialId]?.name ?? '' : '';
        const haystack = [
          m.missionCode ?? '',
          m.title,
          m.description,
          m.arcName ?? '',
          m.clientName ?? '',
          dropMatName,
          ...m.enemies.flatMap((e) => [e.name, ELEMENT_INFO[e.element].name]),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    categoryMissions,
    searchQuery,
    statusFilter,
    profile.level,
    profile.rank,
    profile.completedMissionIds,
    completedDailyIds,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredMissions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedMissions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredMissions.slice(start, start + PAGE_SIZE);
  }, [filteredMissions, safePage]);

  const activeAllies: NpcAllyDef[] = profile.activeNpcIds
    .map((id) => NPC_ALLY_CATALOG.find((n) => n.id === id))
    .filter((n): n is NpcAllyDef => Boolean(n));

  const activePet = profile.activePetSpeciesId
    ? profile.ownedPets.find((p) => p.speciesId === profile.activePetSpeciesId)
    : undefined;
  const activePetSpecies = activePet ? PET_BY_ID[activePet.speciesId] : undefined;

  const selectScrollCategory = (spec: ScrollCategorySpec) => {
    soundFx.playMissionRankSelect(spec.audioRank);
    setSelectedScroll(spec.key);
    setSearchQuery('');
    setStatusFilter('semua');
    setPage(1);
    setExpandedMissionId(null);
  };

  const launchMission = (mission: MissionDef) => {
    soundFx.playMissionLaunch(mission.rank);
    const canRepeat = profile.completedMissionIds.includes(mission.id);
    const isDailyBonus =
      mission.category === 'harian' && !completedDailyIds.includes(mission.id);

    const config: BattleConfig = {
      title: `${mission.missionCode ? `${mission.missionCode} · ` : ''}${mission.title}`,
      subtitle: mission.description,
      backdrop: mission.backdrop,
      enemies: mission.enemies,
      allowParty: true,
      allowItems: true,
      canAutoRepeat: true,
      rewardXp: mission.rewardXp,
      rewardGold: mission.rewardGold,
      rewardTp: mission.rewardTp,
      rewardScrolls: mission.rewardScrolls,
      dropMaterialId: mission.dropMaterialId,
      dropChance: mission.dropChance,
      dropCountMin: 1,
      dropCountMax: 1,
      isDailyMissionBonus: isDailyBonus,
      missionDialogue:
        (mission.introDialogue && mission.introDialogue.length > 0) ||
        (mission.outroDialogue && mission.outroDialogue.length > 0)
          ? {
              arcName: mission.arcName,
              clientName: mission.clientName,
              clientRole: mission.clientRole,
              intro: mission.introDialogue ?? [],
              outro: mission.outroDialogue ?? [],
            }
          : undefined,
      source: { type: 'mission', missionId: mission.id },
    };
    onStartBattle(config, autoRepeat && canRepeat);
  };

  const handleAllyCardAction = (npc: NpcAllyDef) => {
    if (!onUpdateProfile) return;
    const hired = profile.hiredNpcIds.includes(npc.id);
    const inParty = profile.activeNpcIds.includes(npc.id);

    if (inParty) {
      soundFx.playMissionAllyAction('unequip');
      onUpdateProfile({
        ...profile,
        activeNpcIds: profile.activeNpcIds.filter((id) => id !== npc.id),
      });
      return;
    }

    if (hired) {
      if (profile.activeNpcIds.length >= 2) {
        soundFx.playError();
        pushToast({
          title: 'Slot Tim Penuh (2/2)',
          description: 'Keluarkan salah satu rekan dari papan tim kiri terlebih dahulu.',
          tone: 'gagal',
        });
        return;
      }
      soundFx.playMissionAllyAction('equip');
      onUpdateProfile({
        ...profile,
        activeNpcIds: [...profile.activeNpcIds, npc.id],
      });
      return;
    }

    if (profile.level < npc.minLevel) {
      soundFx.playError();
      pushToast({
        title: `Butuh Level ${npc.minLevel}`,
        description: `Naikkan level shinobimu untuk merekrut ${npc.name}.`,
        tone: 'gagal',
      });
      return;
    }
    if (profile.gold < npc.hireCostGold) {
      soundFx.playError();
      pushToast({
        title: 'Gold Tidak Cukup',
        description: `Butuh ${npc.hireCostGold.toLocaleString('id-ID')} Gold untuk merekrut ${npc.name}.`,
        tone: 'gagal',
      });
      return;
    }
    soundFx.playMissionAllyAction('hire');
    const nextActive =
      profile.activeNpcIds.length < 2
        ? [...profile.activeNpcIds, npc.id]
        : profile.activeNpcIds;
    onUpdateProfile({
      ...profile,
      gold: profile.gold - npc.hireCostGold,
      hiredNpcIds: [...profile.hiredNpcIds, npc.id],
      activeNpcIds: nextActive,
    });
    pushToast({
      title: `${npc.name} Bergabung!`,
      description: 'Rekan shinobi baru siap membantumu di misi.',
      tone: 'levelup',
    });
  };

  const renderAllySlot = (ally: NpcAllyDef | undefined, slotLabel: string) => {
    if (ally) {
      return (
        <div className="ns-recessed-dark relative flex items-center justify-between gap-2 rounded-lg p-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-[#1A0F07] bg-[#C9A06F]">
              <ShinobiSprite
                appearance={ally.appearance}
                element={ally.element}
                outfitPrimary={ally.outfitPrimary}
                outfitAccent={ally.outfitAccent}
                weaponStyle={ally.weaponStyle}
                backStyle={ally.backStyle}
                size={68}
              />
            </div>
            <div className="min-w-0">
              <div className="font-ns-title ns-outline-sm text-xs font-bold text-[#FFF5DD] truncate">
                {ally.name}
              </div>
              <div className="flex items-center gap-1 text-[10.5px] font-bold text-[#E8CFA5]">
                <ElementEmblem category={ally.element} size={13} />
                <span>{ally.role}</span>
              </div>
            </div>
          </div>
          {onUpdateProfile && (
            <button
              type="button"
              title="Keluarkan dari tim"
              aria-label={`Keluarkan ${ally.name} dari tim`}
              onClick={() => handleAllyCardAction(ally)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#1A0F07] bg-[#B91C1C] text-white hover:brightness-110 cursor-pointer"
            >
              <X className="h-3.5 w-3.5 stroke-[3]" />
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="ns-recessed-dark flex items-center gap-2.5 rounded-lg p-2.5">
        <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded border border-[#2C1709] bg-[#3E2412]/70 font-ns-title text-2xl font-black text-[#FDE047] ns-outline-sm">
          ?
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-extrabold text-[#FFE8A3]">{slotLabel}</div>
          <div className="text-[10.5px] leading-snug text-[#B8F5C4]">
            Rekrut atau pilih rekan shinobi dari daftar di bawah
          </div>
        </div>
      </div>
    );
  };

  return (
    <ModalShell
      title="Balai Misi"
      subtitle="100 misi klasik Shinobi — Event Spesial, Harian, Latihan TP, dan Rank D hingga S."
      emblem={<ScrollText className="h-5 w-5 stroke-[2.5]" />}
      onClose={onClose}
      maxWidthClass="max-w-6xl"
      rightSlot={
        <div className="flex items-center gap-3">
          <span className="hidden md:inline font-mono-num text-xs font-bold text-[#FFE57F] whitespace-nowrap">
            {totalCompletedCount}/{MISSION_CATALOG.length} Selesai · Luck {luckSnapshot.totalLuck}
          </span>
          <AnimatedToggle
            checked={autoRepeat}
            onChange={(next) => setAutoRepeat(next)}
            label="Auto-Repeat"
            activeColor="#228B22"
          />
        </div>
      }
    >
      <div className="space-y-3.5">
        {/* Top Main Split: Left "Tim Shinobi Kamu" + Right 8 Classic Horizontal Rolled Ninja Scrolls */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT PANEL: Classic "Tim Shinobi Kamu" 3-Slot Wooden Board */}
          <div className="ns-recessed-box flex flex-col justify-between rounded-xl p-3 lg:col-span-4">
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2 border-b-2 border-[#6B4120] pb-1.5">
                <h3 className="font-ns-title ns-outline text-base sm:text-lg font-bold text-[#FFD54F]">
                  Tim Shinobi Kamu
                </h3>
                <span className="font-mono-num text-[11px] font-extrabold text-[#3B2110]">
                  {1 + activeAllies.length}/3
                </span>
              </div>

              <div className="space-y-2">
                {renderAllySlot(activeAllies[0], 'Slot Rekan 1 (Kosong)')}

                <div className="relative flex items-center justify-between gap-2 rounded-lg border-2 border-[#3C210E] bg-gradient-to-r from-[#7D512D] via-[#8E5F37] to-[#B68857] p-2 shadow-inner">
                  <div className="min-w-0 flex-1 pl-1">
                    <div className="font-ns-title ns-outline-sm text-sm font-bold text-white truncate">
                      {profile.name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span className="font-mono-num ns-outline-sm text-xs font-extrabold text-[#FFE57F]">
                        Lv.{profile.level}
                      </span>
                      <ElementEmblem category={profile.primaryElement} size={16} />
                      <span className="text-[10.5px] font-bold text-[#FFF3D6] truncate">
                        {profile.rank}
                      </span>
                    </div>
                    {activePet && activePetSpecies && (
                      <div className="mt-1 text-[10px] font-bold text-[#BAE6FD] truncate">
                        Pet: {activePet.nickname} (Lv.{activePet.level})
                      </div>
                    )}
                  </div>
                  <div className="flex h-20 w-16 shrink-0 items-center justify-center">
                    <ShinobiSprite
                      appearance={gearVisuals.appearance}
                      element={profile.primaryElement}
                      outfitPrimary={gearVisuals.outfitPrimary}
                      outfitAccent={gearVisuals.outfitAccent}
                      weaponId={gearVisuals.weaponId}
                      weaponStyle={gearVisuals.weaponStyle}
                      modularVisuals={gearVisuals.modularVisuals}
                      animState="stand"
                      size={86}
                    />
                  </div>
                </div>

                {renderAllySlot(activeAllies[1], 'Slot Rekan 2 (Kosong)')}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-[#754A26]/70 pt-2 text-[11px] font-bold text-[#351B0B]">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {activeAllies.length} Rekan Aktif
              </span>
              {onOpenBuilding && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playMedallion();
                    onOpenBuilding('rekrut');
                  }}
                  className="text-[11px] font-extrabold text-[#8B1E12] underline hover:text-[#B91C1C] cursor-pointer whitespace-nowrap"
                >
                  Pos Rekrut →
                </button>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: 8 Classic Rolled Ninja Scrolls OR Opened Scroll Contract List */}
          <div className="ns-recessed-box flex flex-col rounded-xl p-3 sm:p-4 lg:col-span-8">
            {selectedScroll === null ? (
              <div className="flex flex-1 flex-col">
                <NpcHostBanner buildingId="misi" className="mb-2.5" />
                <div className="shinobi-scroll flex max-h-[345px] flex-1 flex-col gap-2 overflow-y-auto pr-1">
                  {SCROLL_CATEGORIES.map((cat) => {
                  const catMissions = MISSION_CATALOG.filter(cat.match);
                  const minLv = catMissions.reduce(
                    (acc, m) => Math.min(acc, m.minLevel),
                    Infinity
                  );
                  const unlockedCount = catMissions.filter(
                    (m) =>
                      profile.level >= m.minLevel &&
                      hasRequiredRank(profile.rank, m.requiredRank)
                  ).length;
                  const doneCount =
                    cat.key === 'harian'
                      ? catMissions.filter((m) => completedDailyIds.includes(m.id)).length
                      : catMissions.filter((m) =>
                          profile.completedMissionIds.includes(m.id)
                        ).length;

                  const rightMeta =
                    cat.key === 'harian'
                      ? `${doneCount}/${catMissions.length} Hari Ini`
                      : unlockedCount > 0
                      ? `${doneCount}/${catMissions.length} Selesai`
                      : `Min Lv.${minLv === Infinity ? 1 : minLv}`;

                  return (
                    <NinjaScrollBanner
                      key={cat.key}
                      title={cat.title}
                      subtitle={cat.subtitle}
                      color={cat.color}
                      starTag={
                        cat.key === 'harian'
                          ? doneCount < catMissions.length
                          : cat.starTag
                      }
                      rightMeta={rightMeta}
                      onClick={() => selectScrollCategory(cat)}
                    />
                  );
                })}
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col">
                {/* Row 1: Back to Scrolls + Quick 8-Scroll Switcher */}
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#6B4120] pb-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playMissionUiTap();
                      setSelectedScroll(null);
                      setExpandedMissionId(null);
                    }}
                    className="ns-btn-wood ns-outline-sm inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Daftar Gulungan
                  </button>

                  <div className="flex flex-wrap items-center gap-1">
                    {SCROLL_CATEGORIES.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => selectScrollCategory(cat)}
                        className={`rounded-md border-[1.5px] border-[#1A0F07] px-2 py-1 text-[11px] font-extrabold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                          selectedScroll === cat.key
                            ? 'bg-gradient-to-b from-[#EF5C49] to-[#A61B10] text-white ns-outline-sm'
                            : 'bg-[#F3E4C6] text-[#241308] hover:bg-[#FFF5DF]'
                        }`}
                      >
                        {cat.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Row 2: Search Input + Status Filter Buttons */}
                <div className="mb-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6B4121]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Cari misi, tokoh NPC, arc, atau musuh..."
                      className="w-full rounded-lg border-2 border-[#4A2B13] bg-[#FFF8EB] py-1.5 pr-8 pl-8 text-xs font-semibold text-[#1A0F07] placeholder:text-[#8C6440] focus:border-[#B91C1C] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        aria-label="Hapus pencarian"
                        onClick={() => {
                          setSearchQuery('');
                          setPage(1);
                        }}
                        className="absolute top-1/2 right-2 -translate-y-1/2 text-[#6B4121] hover:text-[#1A0F07] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {(
                      [
                        { id: 'semua', label: 'Semua' },
                        { id: 'terbuka', label: 'Terbuka' },
                        { id: 'belum', label: 'Belum' },
                      ] as { id: StatusFilter; label: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          soundFx.playMissionUiTap();
                          setStatusFilter(f.id);
                          setPage(1);
                        }}
                        className={`rounded-md border-[1.5px] border-[#1A0F07] px-2.5 py-1 text-[11px] font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                          statusFilter === f.id
                            ? 'bg-[#3E2310] text-[#FFE57F]'
                            : 'bg-[#F3E4C6] text-[#241308] hover:bg-[#FFF5DF]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Contextual Daily Banner when viewing Misi Harian */}
                {selectedScroll === 'harian' && onOpenBuilding && (
                  <div className="ns-parchment-card mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs">
                    <span className="font-bold text-[#3A210F]">
                      Penyelesaian pertama setiap Misi Harian hari ini memberi bonus{' '}
                      <strong>+50% XP, Gold &amp; TP</strong>.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playMedallion();
                        onOpenBuilding('harian');
                      }}
                      className="inline-flex items-center gap-1 font-extrabold text-[#9A3412] underline hover:text-[#B91C1C] cursor-pointer whitespace-nowrap"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" />
                      Papan Absensi &amp; Spin →
                    </button>
                  </div>
                )}

                {/* Contracts List */}
                <div className="shinobi-scroll max-h-[310px] space-y-2.5 overflow-y-auto pr-1">
                  {pagedMissions.length === 0 ? (
                    <div className="ns-parchment-card flex flex-col items-center justify-center rounded-lg px-4 py-8 text-center">
                      <p className="font-ns-title text-sm font-bold text-[#241308]">
                        Tidak ada misi yang cocok dengan filter saat ini.
                      </p>
                      <p className="mt-1 text-xs text-[#5C3A21]">
                        Coba ubah kata kunci pencarian atau tampilkan semua misi.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playMissionUiTap();
                          setSearchQuery('');
                          setStatusFilter('semua');
                          setPage(1);
                        }}
                        className="ns-btn-wood ns-outline-sm mt-3 rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer"
                      >
                        Reset Filter
                      </button>
                    </div>
                  ) : (
                    pagedMissions.map((m, idx) => {
                      const lockReasons = getMissionLockReasons(m, profile);
                      const unlocked = lockReasons.length === 0;
                      const completed = profile.completedMissionIds.includes(m.id);
                      const completedToday =
                        m.category === 'harian' && completedDailyIds.includes(m.id);
                      const dailyBonusReady = m.category === 'harian' && !completedToday;
                      const dropMat = m.dropMaterialId ? MATERIAL_BY_ID[m.dropMaterialId] : null;
                      const isExpanded = expandedMissionId === m.id;
                      const storyReq = !completed ? storyRequiredMap[m.id] : undefined;

                      return (
                        <MotionCard
                          key={m.id}
                          index={idx}
                          className={`ns-parchment-card rounded-lg p-3 ${
                            storyReq ? 'ring-2 ring-[#D97706]' : ''
                          }`}
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              {m.clientName ? (
                                <NpcPortrait
                                  speakerName={m.clientName}
                                  size={54}
                                  className="hidden sm:block"
                                />
                              ) : m.enemies.some((e) => e.spriteId) ? (
                                <div className="hidden shrink-0 items-center -space-x-2 rounded-lg border-2 border-[#4A2B13] bg-[#2D1A0E] px-2 py-1 sm:flex">
                                  {m.enemies.slice(0, 2).map((e, eIdx) =>
                                    e.spriteId ? (
                                      <EnemySheetSprite
                                        key={`${m.id}_e_${eIdx}`}
                                        spriteId={e.spriteId}
                                        staticPreview
                                        size={48}
                                      />
                                    ) : null
                                  )}
                                </div>
                              ) : null}

                              <div className="min-w-0 flex-1">
                                {/* Clean Zero-Pill Metadata Row */}
                                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold text-[#5C3A21]">
                                  {m.missionCode && (
                                    <>
                                      <span className="font-mono-num font-extrabold text-[#3A210F]">
                                        {m.missionCode}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                    </>
                                  )}
                                  <span className="font-extrabold text-[#B91C1C]">Rank {m.rank}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono-num">Min Lv.{m.minLevel}</span>
                                  {m.requiredRank && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>{m.requiredRank}</span>
                                    </>
                                  )}
                                  {m.arcName && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>{m.arcName}</span>
                                    </>
                                  )}
                                  {m.clientName && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>NPC: {m.clientName}</span>
                                    </>
                                  )}
                                  {m.category === 'harian' ? (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span
                                        className={
                                          completedToday
                                            ? 'text-[#15803D] font-extrabold'
                                            : 'text-[#B45309] font-extrabold'
                                        }
                                      >
                                        {completedToday
                                          ? '✓ Selesai Hari Ini'
                                          : 'Bonus +50% Hari Ini'}
                                      </span>
                                    </>
                                  ) : completed ? (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-[#15803D] font-extrabold">✓ Selesai</span>
                                    </>
                                  ) : null}
                                  {storyReq && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-extrabold text-[#B45309]">
                                        ★ Misi Wajib Bab {storyReq.chapterNumber}
                                      </span>
                                    </>
                                  )}
                                </div>

                                <h4 className="mt-0.5 font-ns-title text-[15px] font-bold text-[#1A0F07] leading-snug">
                                  {m.title}
                                </h4>
                                <p className="text-xs text-[#4F2F17] leading-snug">{m.description}</p>

                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#3A210F]">
                                  <span>
                                    Lawan:{' '}
                                    <strong>
                                      {m.enemies
                                        .map(
                                          (e) =>
                                            `${e.name} (Lv.${e.level} ${ELEMENT_INFO[e.element].name})`
                                        )
                                        .join(', ')}
                                    </strong>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundFx.playMissionUiTap();
                                      setExpandedMissionId((prev) =>
                                        prev === m.id ? null : m.id
                                      );
                                    }}
                                    className="inline-flex items-center gap-0.5 font-extrabold text-[#9A3412] hover:text-[#B91C1C] underline cursor-pointer whitespace-nowrap"
                                  >
                                    {isExpanded ? (
                                      <>
                                        Tutup Intel
                                        <ChevronUp className="h-3 w-3" />
                                      </>
                                    ) : (
                                      <>
                                        Intel Musuh ({m.enemies.length})
                                        <ChevronDown className="h-3 w-3" />
                                      </>
                                    )}
                                  </button>
                                </div>

                                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono-num text-[11px] font-extrabold">
                                  <span className="text-[#15803D]">
                                    +{dailyBonusReady ? Math.round(m.rewardXp * 1.5) : m.rewardXp} XP
                                  </span>
                                  <span className="text-[#B45309]">
                                    +{dailyBonusReady ? Math.round(m.rewardGold * 1.5) : m.rewardGold}{' '}
                                    Gold
                                  </span>
                                  <span className="text-[#1D4ED8]">
                                    +{dailyBonusReady ? Math.round(m.rewardTp * 1.5) : m.rewardTp} TP
                                  </span>
                                  {m.rewardScrolls && m.rewardScrolls > 0 && (
                                    <span className="text-[#7E22CE]">
                                      +{m.rewardScrolls} Gulungan Rahasia
                                    </span>
                                  )}
                                  {dropMat &&
                                    (() => {
                                      const mLoot = previewMissionDropChance(profile, m);
                                      return (
                                        <span className="text-[#9A3412]">
                                          Drop: {dropMat.name} ({mLoot.effectiveTriggerPct}%)
                                        </span>
                                      );
                                    })()}
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0">
                              <ImpactButton
                                theme={m.enemies[0]?.element ?? 'api'}
                                disabled={!unlocked}
                                onClick={() => launchMission(m)}
                                className="whitespace-nowrap"
                              >
                                {unlocked ? (
                                  <Swords className="h-4 w-4" />
                                ) : (
                                  <Lock className="h-3.5 w-3.5" />
                                )}
                                {unlocked
                                  ? autoRepeat && completed
                                    ? 'Auto-Farm'
                                    : 'Ambil Misi'
                                  : lockReasons.join(' / ')}
                              </ImpactButton>
                            </div>
                          </div>

                          {/* Expandable Enemy Intel & NPC Briefing Preview */}
                          {isExpanded && (
                            <div className="mt-2.5 border-t border-[#754A26]/45 pt-2.5 space-y-2">
                              {m.introDialogue && m.introDialogue.length > 0 && (
                                <div className="flex items-start gap-2.5 rounded-md border border-[#6B4120]/50 bg-[#F7E8CC]/80 p-2 text-[11.5px] leading-relaxed text-[#3A210F]">
                                  <NpcPortrait
                                    speakerName={m.introDialogue[0].speaker}
                                    tone={m.introDialogue[0].tone}
                                    size={44}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="font-extrabold text-[#7C2D12]">
                                      {m.introDialogue[0].speaker}
                                      {m.clientRole ? ` · ${m.clientRole}` : ''}
                                    </div>
                                    <p className="italic">
                                      &ldquo;
                                      {m.introDialogue[0].text.replace(
                                        /\[playername\]/gi,
                                        profile.name
                                      )}
                                      &rdquo;
                                    </p>
                                  </div>
                                </div>
                              )}

                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {m.enemies.map((enemy, eIdx) => (
                                  <div
                                    key={`${m.id}_intel_${eIdx}`}
                                    className="flex items-center gap-2.5 rounded-md border border-[#6B4120]/60 bg-[#EAD5B0]/70 px-2.5 py-1.5"
                                  >
                                    {enemy.spriteId && (
                                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-[#4A2B13] bg-[#2D1A0E]">
                                        <EnemySheetSprite
                                          spriteId={enemy.spriteId}
                                          staticPreview
                                          size={44}
                                        />
                                      </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1A0F07]">
                                        <ElementEmblem category={enemy.element} size={13} />
                                        <span className="truncate">{enemy.name}</span>
                                        <span className="font-mono-num text-[10.5px] text-[#5C3A21] shrink-0">
                                          Lv.{enemy.level}
                                        </span>
                                      </div>
                                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono-num text-[10.5px] font-bold text-[#4F2F17]">
                                        <span>HP {enemy.maxHp.toLocaleString('id-ID')}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>CP {enemy.maxCp.toLocaleString('id-ID')}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>ATK {enemy.attack}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>DEF {enemy.defense}</span>
                                        <span aria-hidden="true">·</span>
                                        <span>SPD {enemy.speed}</span>
                                      </div>
                                      <div className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[#5C3A21] truncate">
                                        <Shield className="h-3 w-3 shrink-0 text-[#7C2D12]" />
                                        <span className="truncate">
                                          {renderEnemyJutsuNames(enemy)}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </MotionCard>
                      );
                    })
                  )}
                </div>

                {/* Pagination Bar */}
                {filteredMissions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#754A26]/70 pt-2 text-xs">
                    <span className="font-mono-num font-bold text-[#351B0B]">
                      Menampilkan {(safePage - 1) * PAGE_SIZE + 1}–
                      {Math.min(safePage * PAGE_SIZE, filteredMissions.length)} dari{' '}
                      {filteredMissions.length} misi
                    </span>

                    {totalPages > 1 && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => {
                            soundFx.playMissionUiTap();
                            setPage((p) => Math.max(1, p - 1));
                          }}
                          className="inline-flex items-center gap-0.5 rounded-md border-[1.5px] border-[#1A0F07] bg-[#F3E4C6] px-2 py-1 text-[11px] font-extrabold text-[#241308] hover:bg-[#FFF5DF] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          Sebelumnya
                        </button>

                        {Array.from({ length: totalPages }).map((_, idx) => {
                          const pNum = idx + 1;
                          return (
                            <button
                              key={pNum}
                              type="button"
                              onClick={() => {
                                soundFx.playMissionUiTap();
                                setPage(pNum);
                              }}
                              className={`font-mono-num min-w-[28px] rounded-md border-[1.5px] border-[#1A0F07] px-2 py-1 text-[11px] font-extrabold cursor-pointer transition-colors ${
                                safePage === pNum
                                  ? 'bg-[#B91C1C] text-white'
                                  : 'bg-[#F3E4C6] text-[#241308] hover:bg-[#FFF5DF]'
                              }`}
                            >
                              {pNum}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => {
                            soundFx.playMissionUiTap();
                            setPage((p) => Math.min(totalPages, p + 1));
                          }}
                          className="inline-flex items-center gap-0.5 rounded-md border-[1.5px] border-[#1A0F07] bg-[#F3E4C6] px-2 py-1 text-[11px] font-extrabold text-[#241308] hover:bg-[#FFF5DF] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          Berikutnya
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM STRIP: Classic Ninja Saga Horizontal Recruitable NPC / Ally Card Bar */}
        <div className="ns-wood-dock rounded-xl p-2.5">
          <div className="mb-1.5 flex items-center justify-between px-1">
            <span className="font-ns-title ns-outline-sm text-xs font-bold text-[#FFE89C]">
              Daftar Rekan Shinobi NPC (Klik untuk Rekrut / Pasang ke Tim)
            </span>
            {onOpenBuilding && (
              <button
                type="button"
                onClick={() => {
                  soundFx.playMedallion();
                  onOpenBuilding('harian');
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FDE047] hover:underline cursor-pointer whitespace-nowrap"
              >
                <CalendarCheck className="h-3.5 w-3.5" />
                Absensi &amp; Spin Harian
              </button>
            )}
          </div>

          <div className="shinobi-scroll flex gap-2 overflow-x-auto pb-1">
            {NPC_ALLY_CATALOG.map((npc) => {
              const hired = profile.hiredNpcIds.includes(npc.id);
              const inParty = profile.activeNpcIds.includes(npc.id);
              const unlocked = profile.level >= npc.minLevel;

              return (
                <div
                  key={npc.id}
                  className={`flex w-[124px] shrink-0 flex-col overflow-hidden rounded-lg border-2 border-[#1A0F07] ${
                    inParty
                      ? 'bg-gradient-to-b from-[#458B43] to-[#235425]'
                      : 'bg-gradient-to-b from-[#CFA472] to-[#A67848]'
                  } shadow-md`}
                >
                  <div className="flex items-center justify-between bg-[#2B170B]/85 px-1.5 py-0.5 font-mono-num text-[10px] font-extrabold text-[#FFE57F]">
                    <span>NPC</span>
                    <span>Lv.{npc.minLevel}</span>
                  </div>

                  <div className="relative flex h-16 items-center justify-center overflow-hidden bg-gradient-to-b from-[#EAD5B0] to-[#C29663]">
                    <ShinobiSprite
                      appearance={npc.appearance}
                      element={npc.element}
                      outfitPrimary={npc.outfitPrimary}
                      outfitAccent={npc.outfitAccent}
                      weaponStyle={npc.weaponStyle}
                      backStyle={npc.backStyle}
                      size={74}
                    />
                    <div className="absolute right-1 bottom-0.5">
                      <ElementEmblem category={npc.element} size={14} />
                    </div>
                  </div>

                  <div className="bg-[#382010] px-1.5 py-0.5 text-center font-ns-title text-[11px] font-bold text-[#FFF5DD] truncate">
                    {npc.name}
                  </div>

                  <button
                    type="button"
                    disabled={!onUpdateProfile || (!hired && !unlocked)}
                    onClick={() => handleAllyCardAction(npc)}
                    className={`flex items-center justify-center gap-1 border-t-2 border-[#1A0F07] px-1.5 py-1 text-[10.5px] font-extrabold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
                      inParty
                        ? 'bg-gradient-to-b from-[#55C850] to-[#257F27] text-white ns-outline-sm'
                        : hired
                        ? 'bg-gradient-to-b from-[#53A8F5] to-[#1D63B8] text-white ns-outline-sm hover:brightness-110'
                        : 'bg-gradient-to-b from-[#F5C542] to-[#B4690E] text-[#1A0F07] hover:brightness-105'
                    }`}
                  >
                    {inParty ? (
                      <>
                        <Check className="h-3 w-3 stroke-[3]" />
                        <span>Di Tim</span>
                      </>
                    ) : hired ? (
                      <>
                        <Plus className="h-3 w-3 stroke-[3]" />
                        <span>Pasang</span>
                      </>
                    ) : unlocked ? (
                      <span className="font-mono-num">
                        +{npc.hireCostGold.toLocaleString('id-ID')}G
                      </span>
                    ) : (
                      <span className="font-mono-num">Lv.{npc.minLevel}</span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

export default BalaiMisi;
