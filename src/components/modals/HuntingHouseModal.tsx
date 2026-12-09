import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Crosshair, Hammer, Landmark, Search, Skull, Star, X } from '../sprites/NinjaSagaIcons';
import {
  BOSS_CATALOG,
  ELEMENT_INFO,
  EQUIPMENT_BY_ID,
  EQUIPMENT_CATALOG,
  MATERIAL_BY_ID,
  MATERIAL_CATALOG,
  PET_BY_ID,
  isEquipmentAllowedForGender,
  resolveGenderEquipmentVariantId,
} from '../../game/catalog';
import { CLASSIC_HUNTING_UI_ASSETS } from '../../game/classicHuntingBosses';
import { MONSTER_PART_BLUEPRINTS } from '../../game/monsterPartSystem';
import {
  buildLargeMonsterHuntConfig,
  getBossRigSpecies,
  getHuntClearedStar,
  getMaxUnlockedHuntStar,
  getStarRankMeta,
  hunterXpForNextRank,
  normalizeHuntingProgress,
  type StarRankMeta,
} from '../../game/huntingSystem';
import {
  RARITY_META,
  computePlayerLuck,
  previewSpeciesLootTable,
} from '../../game/lootSystem';
import {
  EXCLUSIVE_HUNT_CONTRACTS,
  HUNTING_RESEARCH_BRANCHES,
  buildExclusiveHuntBattleConfig,
  computeHuntingResearchBonuses,
  getHuntingResearchCost,
  getTotalHuntingResearchLevel,
  normalizeHuntingResearch,
  type ExclusiveHuntContractDef,
} from '../../game/villageEconomySystem';
import { soundFx } from '../../game/sound';
import type {
  BattleConfig,
  BossDef,
  ElementType,
  EquipmentDef,
  MaterialDef,
  NinjaProfile,
} from '../../game/types';
import { ClassicBossStageSprite } from '../sprites/ClassicBossStageSprite';
import { ElementEmblem } from '../sprites/ElementEmblem';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { MaterialItemIcon } from '../sprites/MaterialItemIcon';
import { resolveMonsterDesign } from '../../game/monsterDesignSystem';
import { MonsterVectorRig } from '../sprites/MonsterVectorRig';
import { NpcHostBanner } from '../sprites/NpcPortrait';
import { ModalShell } from '../ui/ModalShell';
import { AnimatedCounter, AnimatedToggle, ImpactButton, MotionCard, useVfx } from '../vfx';
import { ClassicForgeWorkbench } from './ClassicForgeWorkbench';
import { HuntingMapBoard } from './HuntingMapBoard';

interface HuntingHouseModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onStartBattle: (config: BattleConfig, autoRepeat: boolean) => void;
  onClose: () => void;
}

const StarStrip: React.FC<{ meta: StarRankMeta; compact?: boolean }> = ({ meta, compact }) => {
  return (
    <div className="inline-flex items-center gap-1">
      <div className="inline-flex items-center gap-0.5" aria-label={`Peringkat Bintang ${meta.star}`}>
        {[1, 2, 3, 4, 5].map((idx) => {
          const filled = idx <= meta.filledCount;
          return (
            <Star
              key={idx}
              className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'}
              style={{
                color: filled ? meta.starColor : '#CBD5E1',
                fill: filled ? meta.starColor : 'transparent',
                filter: meta.isPrismatic && filled ? 'drop-shadow(0 0 4px #A855F7)' : undefined,
              }}
            />
          );
        })}
      </div>
      <span
        className="font-mono-num text-[11px] font-extrabold whitespace-nowrap"
        style={{ color: meta.isPrismatic ? '#7E22CE' : meta.badgeText }}
      >
        ★{meta.star}
      </span>
    </div>
  );
};

export const HuntingHouseModal: React.FC<HuntingHouseModalProps> = ({
  profile,
  onUpdateProfile,
  onStartBattle,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const [tab, setTab] = useState<'peta' | 'large' | 'tempa' | 'riset'>('peta');
  const [autoRepeat, setAutoRepeat] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedStars, setSelectedStars] = useState<Record<string, number>>({});
  const [bossOriginFilter, setBossOriginFilter] = useState<'all' | 'mythic_jp' | 'classic_ns' | 'original'>('all');
  const [bossElementFilter, setBossElementFilter] = useState<'all' | ElementType>('all');
  const [bossSearch, setBossSearch] = useState('');

  const hunting = normalizeHuntingProgress(profile);
  const huntResearch = normalizeHuntingResearch(profile.huntingResearch);
  const huntResearchBonuses = computeHuntingResearchBonuses(profile);
  const totalResearchLv = getTotalHuntingResearchLevel(huntResearch);
  const hrNextXp = hunterXpForNextRank(hunting.hunterRank);
  const hrPct = Math.min(100, Math.round((hunting.hunterXp / hrNextXp) * 100));
  const luckSnapshot = computePlayerLuck(profile);
  const pityStreak = Math.max(0, Math.floor(profile.lootPityStreak ?? 0));

  const coreMaterials = MATERIAL_CATALOG.filter((m) => !m.partSlot && !m.isClassicTrophy);
  const classicTrophyCatalog = MATERIAL_CATALOG.filter((m) => Boolean(m.isClassicTrophy));
  const trophyMaterials = MATERIAL_CATALOG.filter(
    (m) => Boolean(m.partSlot) || Boolean(m.isClassicTrophy)
  );
  const ownedTrophies = trophyMaterials.filter((m) => (profile.materials[m.id] ?? 0) > 0);
  const ownedClassicTrophiesCount = classicTrophyCatalog.filter(
    (m) => (profile.materials[m.id] ?? 0) > 0
  ).length;
  const craftableGear = EQUIPMENT_CATALOG.filter(
    (e) =>
      e.source === 'boss' &&
      (e.slot === 'badan' || e.slot === 'senjata' || e.slot === 'aksesori') &&
      isEquipmentAllowedForGender(e, profile.appearance.gender)
  );
  const mythicBossCount = useMemo(
    () => BOSS_CATALOG.filter((b) => b.origin === 'mythic_jp').length,
    []
  );
  const classicBossCount = useMemo(
    () => BOSS_CATALOG.filter((b) => b.origin === 'classic_ns').length,
    []
  );
  const originalBossCount = BOSS_CATALOG.length - classicBossCount - mythicBossCount;

  const filteredBosses = useMemo(() => {
    const q = bossSearch.trim().toLowerCase();
    return BOSS_CATALOG.filter((boss) => {
      if (bossOriginFilter === 'mythic_jp' && boss.origin !== 'mythic_jp') return false;
      if (bossOriginFilter === 'classic_ns' && boss.origin !== 'classic_ns') return false;
      if (
        bossOriginFilter === 'original' &&
        (boss.origin === 'classic_ns' || boss.origin === 'mythic_jp')
      ) {
        return false;
      }
      if (bossElementFilter !== 'all' && boss.enemy.element !== bossElementFilter) return false;
      if (q) {
        const hay = `${boss.name} ${boss.title} ${boss.monsterClass ?? ''} ${boss.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bossOriginFilter, bossElementFilter, bossSearch]);

  const handleSellTrophy = (mat: MaterialDef, qty: number) => {
    const have = profile.materials[mat.id] ?? 0;
    const sellCount = Math.min(have, qty);
    if (sellCount <= 0) return;
    const gainGold = (mat.sellValueGold ?? 200) * sellCount;
    soundFx.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold + gainGold,
      materials: {
        ...profile.materials,
        [mat.id]: have - sellCount,
      },
    });
    setNotice(`Menukar ${sellCount}x ${mat.name} menjadi +${gainGold.toLocaleString('id-ID')} Gold.`);
    pushToast({
      title: `Trofi Ditukar (+${gainGold.toLocaleString('id-ID')} Gold)`,
      description: `${sellCount}x ${mat.name} dibeli oleh Balai Pemburu.`,
      tone: 'sukses',
    });
  };

  const getActiveStar = (huntId: string) => {
    const maxStar = getMaxUnlockedHuntStar(profile, huntId);
    const chosen = selectedStars[huntId] ?? maxStar;
    return Math.max(1, Math.min(maxStar, chosen));
  };

  const changeStar = (huntId: string, delta: number) => {
    const maxStar = getMaxUnlockedHuntStar(profile, huntId);
    const next = Math.max(1, Math.min(maxStar, getActiveStar(huntId) + delta));
    soundFx.playClick();
    setSelectedStars((prev) => ({ ...prev, [huntId]: next }));
  };

  const launchLargeHunt = (boss: BossDef) => {
    soundFx.playClick();
    const star = getActiveStar(boss.id);
    const cleared = getHuntClearedStar(profile, boss.id);
    const config = buildLargeMonsterHuntConfig(boss, star);
    onStartBattle(config, autoRepeat && star <= cleared);
  };

  const handleCraft = (eq: EquipmentDef) => {
    if (!isEquipmentAllowedForGender(eq, profile.appearance.gender)) {
      soundFx.playError();
      return;
    }
    if (profile.ownedEquipmentIds.includes(eq.id)) return;
    if (profile.gold < eq.priceGold || profile.level < eq.minLevel) return;
    const recipe = eq.craftRecipe ?? [];
    for (const req of recipe) {
      if ((profile.materials[req.materialId] ?? 0) < req.count) return;
    }

    const nextMaterials = { ...profile.materials };
    for (const req of recipe) {
      nextMaterials[req.materialId] = (nextMaterials[req.materialId] ?? 0) - req.count;
    }

    soundFx.playForge();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - eq.priceGold,
      materials: nextMaterials,
      ownedEquipmentIds: [...profile.ownedEquipmentIds, eq.id],
      equipped: {
        ...profile.equipped,
        [eq.slot]: eq.id,
      },
    });
    setNotice(`Berhasil menempa & memasang perlengkapan Monster: ${eq.name}!`);
    pushToast({
      title: 'Penempaan Monster Berhasil!',
      description: `${eq.name} ditempa dan langsung terpasang.`,
      tone: 'levelup',
    });
  };

  const handleEquipOwned = (eq: EquipmentDef) => {
    if (!isEquipmentAllowedForGender(eq, profile.appearance.gender)) {
      soundFx.playError();
      return;
    }
    if (!profile.ownedEquipmentIds.includes(eq.id)) return;
    soundFx.playEquip();
    onUpdateProfile({
      ...profile,
      equipped: {
        ...profile.equipped,
        [eq.slot]: eq.id,
      },
    });
    setNotice(`${eq.name} kini terpasang untuk perburuan.`);
    pushToast({
      title: 'Perlengkapan Dipasang',
      description: `${eq.name} aktif dipakai.`,
      tone: 'info',
    });
  };

  const handleUpgradeResearch = (element: ElementType) => {
    const def = HUNTING_RESEARCH_BRANCHES.find((b) => b.element === element);
    if (!def) return;
    const curLv = huntResearch.branchLevels[element] ?? 0;
    if (curLv >= def.maxLevel) return;
    const cost = getHuntingResearchCost(element, curLv);
    if (profile.gold < cost.gold || profile.tp < cost.tp) {
      soundFx.playError();
      return;
    }
    soundFx.playLevelUp();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - cost.gold,
      tp: profile.tp - cost.tp,
      huntingResearch: {
        ...huntResearch,
        branchLevels: {
          ...huntResearch.branchLevels,
          [element]: curLv + 1,
        },
      },
    });
    setNotice(`${def.name} meningkat ke Lv.${curLv + 1}!`);
    pushToast({
      title: `Riset Monster Lv.${curLv + 1}`,
      description: `${def.name} memperkuat damage & drop material buruan.`,
      tone: 'levelup',
    });
  };

  const handleUnlockExclusiveContract = (contract: ExclusiveHuntContractDef) => {
    if (huntResearch.unlockedExclusiveHuntIds.includes(contract.id)) return;
    if (
      profile.level < contract.minLevel ||
      totalResearchLv < contract.requiredTotalResearch ||
      profile.gold < contract.unlockGold ||
      profile.tp < contract.unlockTp
    ) {
      soundFx.playError();
      return;
    }
    soundFx.playLevelUp();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - contract.unlockGold,
      tp: profile.tp - contract.unlockTp,
      huntingResearch: {
        ...huntResearch,
        unlockedExclusiveHuntIds: [...huntResearch.unlockedExclusiveHuntIds, contract.id],
      },
    });
    setNotice(`Kontrak Ekspedisi Eksklusif "${contract.name}" telah dibuka!`);
    pushToast({
      title: 'Kontrak Eksklusif Terbuka!',
      description: `${contract.bossName} kini siap diburu di Balai Perburuan.`,
      tone: 'levelup',
    });
  };

  const handleLaunchExclusiveHunt = (contract: ExclusiveHuntContractDef) => {
    if (!huntResearch.unlockedExclusiveHuntIds.includes(contract.id)) return;
    soundFx.playClick();
    onStartBattle(buildExclusiveHuntBattleConfig(contract), false);
  };

  return (
    <ModalShell
      title="Balai Perburuan Desa Pemburu"
      subtitle="Jelajahi Peta Dunia 5 Wilayah Elemen ala Hunting House Ninja Saga, bidik bagian tubuh monster, dan tempa set perlengkapan legendaris."
      onClose={onClose}
      rightSlot={
        <div className="flex items-center gap-3">
          {tab !== 'tempa' && (
            <AnimatedToggle
              checked={autoRepeat}
              onChange={(next) => {
                soundFx.playClick();
                setAutoRepeat(next);
              }}
              label="Auto-Repeat"
              activeColor="#15803D"
              className="bg-[#5E381B] text-[#F4F7FB]"
            />
          )}
          <span className="font-mono-num text-sm font-bold text-[#FDE047] whitespace-nowrap">
            <AnimatedCounter value={profile.gold} suffix=" Gold" />
          </span>
        </div>
      }
    >
      <NpcHostBanner buildingId="perburuan" className="mb-3" />

      {notice && (
        <div className="mb-4 rounded-lg border border-[#15803D] bg-[#EAF7EE] px-4 py-2 text-sm font-semibold text-[#14532D]">
          {notice}
        </div>
      )}

      {/* Hunter Rank & Unlimited Star Tier Legend Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#8A653E] bg-[#FAF0D7] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#7C4A22]">
              Peringkat Pemburu
            </div>
            <div className="font-display text-lg font-extrabold text-[#1A120B]">
              Hunter Rank <span className="font-mono-num text-[#B45309]">HR {hunting.hunterRank}</span>
            </div>
          </div>
          <div className="w-40 sm:w-52">
            <div className="flex justify-between font-mono-num text-[11px] font-bold text-[#5C3A21]">
              <span>HR XP</span>
              <span>
                {hunting.hunterXp}/{hrNextXp}
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full bg-gradient-to-r from-[#D97706] to-[#DC2626] transition-all duration-300"
                style={{ width: `${hrPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[#3A2315]">
          <span className="text-[#B45309]">★1–5 Emas</span>
          <span>·</span>
          <span className="text-[#DC2626]">★6–10 Merah</span>
          <span>·</span>
          <span className="text-[#7E22CE]">★11–15 Ungu</span>
          <span>·</span>
          <span className="text-[#0284C7]">★16–20 Biru Apex</span>
          <span>·</span>
          <span className="text-[#4338CA]">★21+ Legenda ∞</span>
        </div>

        {/* Live Dynamic Player Luck & Pity Protection Strip */}
        <div className="w-full border-t border-[#C8A575] pt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#1A120B]">
            <span className="font-bold">
              Keberuntungan Pemburu:{' '}
              <strong className="font-mono-num text-[#7E22CE]">{luckSnapshot.totalLuck}</strong>
            </span>
            <span className="text-[#E7CFA7]">·</span>
            <span className="font-semibold text-[#15803D]">{luckSnapshot.tierLabel}</span>
            <span className="text-[#E7CFA7]">·</span>
            <span className="font-mono-num text-[#5C3A21]">
              Jaminan Epik+: {pityStreak}/5
              {luckSnapshot.pityBonusLuck > 0 ? ` (+${luckSnapshot.pityBonusLuck} Luck)` : ''}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5C3A21]">
            {luckSnapshot.breakdown.map((b, i) => (
              <React.Fragment key={b.label}>
                {i > 0 && <span className="text-[#F5D6A3]">·</span>}
                <span>
                  {b.label} <strong className="font-mono-num text-[#1A120B]">+{b.value}</strong>
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs + Material Stock Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8A653E] pb-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setTab('peta');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
              tab === 'peta' ? 'bg-[#B91C1C] text-[#FEF08A] shadow' : 'bg-[#DFC496] text-[#1A120B] hover:bg-[#EBD3AA]'
            }`}
          >
            <Landmark className="h-4 w-4" />
            Peta Wilayah (5 Elemen)
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setTab('large');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
              tab === 'large' ? 'bg-[#DC2626] text-white' : 'bg-[#DFC496] text-[#1A120B] hover:bg-[#EBD3AA]'
            }`}
          >
            <Skull className="h-4 w-4" />
            Daftar Bos ({BOSS_CATALOG.length} · ★1–∞)
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setTab('tempa');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
              tab === 'tempa' ? 'bg-[#54341C] text-[#FACC15]' : 'bg-[#DFC496] text-[#1A120B] hover:bg-[#EBD3AA]'
            }`}
          >
            <Hammer className="h-4 w-4" />
            Tempa &amp; Trofi ({craftableGear.length})
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setTab('riset');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
              tab === 'riset' ? 'bg-[#1E3A8A] text-[#FEF08A]' : 'bg-[#DFC496] text-[#1A120B] hover:bg-[#EBD3AA]'
            }`}
          >
            <Crosshair className="h-4 w-4" />
            Riset &amp; Ekspedisi (Lv.{totalResearchLv})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#24160B]">
          {coreMaterials
            .filter(
              (m) =>
                (profile.materials[m.id] ?? 0) > 0 ||
                m.isMythicBossMaterial ||
                !m.isClassicHuntMaterial
            )
            .slice(0, 11)
            .map((m) => (
              <span key={m.id} className="inline-flex items-center gap-1">
                <MaterialItemIcon material={m} size={16} />
                <span>{m.name}:</span>
                <strong className="font-mono-num text-[#B45309]">
                  {profile.materials[m.id] ?? 0}
                </strong>
              </span>
            ))}
          <span className="text-[#7E22CE]">
            Trofi:{' '}
            <strong className="font-mono-num">
              {ownedTrophies.reduce((sum, m) => sum + (profile.materials[m.id] ?? 0), 0)}
            </strong>{' '}
            ({ownedClassicTrophiesCount}/{classicTrophyCatalog.length} Klasik)
          </span>
        </div>
      </div>

      {/* TAB 0: PETA DUNIA 5 WILAYAH ELEMEN (HUNTING HOUSE MAP) */}
      {tab === 'peta' && (
        <div className="mt-4">
          <HuntingMapBoard
            profile={profile}
            autoRepeat={autoRepeat}
            onToggleAutoRepeat={(next) => {
              soundFx.playClick();
              setAutoRepeat(next);
            }}
            getActiveStar={getActiveStar}
            onChangeStar={changeStar}
            onLaunchLarge={launchLargeHunt}
          />
        </div>
      )}

      {/* TAB 2: LARGE MONSTER HUNTS (BOS ORISINAL DESA, MITOLOGI ELEMEN & KLASIK NINJA SAGA) */}
      {tab === 'large' && (
        <div className="mt-4 space-y-4">
          {/* Source Filter, Element Filter & Search Bar */}
          <div className="flex flex-col gap-2.5 rounded-xl border border-[#8A653E] bg-[#F5E6C8] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `Semua (${BOSS_CATALOG.length})` },
                    { id: 'mythic_jp', label: `Mitologi Jepang (${mythicBossCount})` },
                    { id: 'classic_ns', label: `Klasik Ninja Saga (${classicBossCount})` },
                    { id: 'original', label: `Orisinal Desa (${originalBossCount})` },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setBossOriginFilter(opt.id);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      bossOriginFilter === opt.id
                        ? 'bg-[#54341C] text-[#FDE047]'
                        : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-[#EBD3AA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7C4A22]" />
                <input
                  type="text"
                  value={bossSearch}
                  onChange={(e) => setBossSearch(e.target.value)}
                  placeholder="Cari bos klasik atau orisinal..."
                  className="w-full rounded-lg border border-[#8A653E] bg-[#FAF0D7] py-1.5 pl-8 pr-7 text-xs font-semibold text-[#1A120B] placeholder:text-[#8A653E] focus:border-[#B45309] focus:outline-none"
                />
                {bossSearch && (
                  <button
                    type="button"
                    onClick={() => setBossSearch('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7C4A22] hover:text-[#1A120B] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C8A575] pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#5C3A21]">Elemen:</span>
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'api', label: 'Api' },
                    { id: 'air', label: 'Air' },
                    { id: 'petir', label: 'Petir' },
                    { id: 'angin', label: 'Angin' },
                    { id: 'tanah', label: 'Tanah' },
                  ] as { id: 'all' | ElementType; label: string }[]
                ).map((el) => (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setBossElementFilter(el.id);
                    }}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      bossElementFilter === el.id
                        ? 'bg-[#DC2626] text-white'
                        : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-[#EBD3AA]'
                    }`}
                  >
                    {el.id !== 'all' && <ElementEmblem category={el.id} size={13} />}
                    {el.label}
                  </button>
                ))}
              </div>
              <span className="font-mono-num text-[11px] font-bold text-[#5C3A21]">
                Menampilkan {filteredBosses.length} dari {BOSS_CATALOG.length} Bos
              </span>
            </div>
          </div>

          {filteredBosses.length === 0 ? (
            <div className="rounded-xl border border-[#8A653E] bg-[#FAF0D7] px-5 py-8 text-center">
              <p className="text-sm font-bold text-[#3A2315]">
                Tidak ada monster bos yang cocok dengan filter pencarianmu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBossOriginFilter('all');
                  setBossElementFilter('all');
                  setBossSearch('');
                }}
                className="mt-3 rounded-lg bg-[#54341C] px-4 py-1.5 text-xs font-bold text-[#FDE047] hover:brightness-110 cursor-pointer"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredBosses.map((boss, idx) => {
                const unlocked = profile.level >= boss.minLevel;
                const clearedStar = getHuntClearedStar(profile, boss.id);
                const maxStar = getMaxUnlockedHuntStar(profile, boss.id);
                const star = getActiveStar(boss.id);
                const meta = getStarRankMeta(star);
                const scaledCfg = buildLargeMonsterHuntConfig(boss, star);
                const scaledBossEnemy = scaledCfg.enemies[0];
                const mat = MATERIAL_BY_ID[boss.dropMaterialId];
                const isClassicBoss = Boolean(boss.classicSpriteUrl);
                const isMythicBoss = Boolean(boss.mythicBossVisualId);
                const rigSpecies = boss.enemy.monsterRigSpecies ?? getBossRigSpecies(boss.id);
                const lootPreview = previewSpeciesLootTable(profile, rigSpecies, 'large', star);
                const designPreview = resolveMonsterDesign(rigSpecies, star, undefined, true);
                const trophyMat = boss.trophyMaterialId
                  ? MATERIAL_BY_ID[boss.trophyMaterialId]
                  : undefined;
                const dropPetSpec = boss.dropPetSpeciesId
                  ? PET_BY_ID[boss.dropPetSpeciesId]
                  : undefined;
                const alreadyOwnsDropPet = Boolean(
                  dropPetSpec &&
                    profile.ownedPets.some((p) => p.speciesId === dropPetSpec.id)
                );

                return (
                  <MotionCard
                    key={boss.id}
                    index={Math.min(idx, 10)}
                    className="flex flex-col justify-between rounded-xl border border-[#8A653E] bg-[#FAF0D7] p-4"
                  >
                    <div className="flex gap-4">
                      <div
                        className="relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-gradient-to-b from-[#1A1426] to-[#090D16] shadow-md"
                        style={{ borderColor: meta.borderColor }}
                      >
                        {isClassicBoss && boss.classicSpriteUrl ? (
                          <ClassicBossStageSprite
                            name={boss.name}
                            imageUrl={boss.classicSpriteUrl}
                            element={boss.enemy.element}
                            starRank={star}
                            size={122}
                            previewOnly
                          />
                        ) : (
                          <MonsterVectorRig
                            species={rigSpecies}
                            element={boss.enemy.element}
                            starRank={star}
                            size={128}
                            hpRatio={1}
                            showHudTags={false}
                            animState="idle"
                          />
                        )}
                        <div className="absolute bottom-1 right-1">
                          <ElementEmblem category={boss.enemy.element} size={20} />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-semibold text-[#5C3A21]">
                          <span>
                            {isMythicBoss
                              ? 'Mitologi Jepang · '
                              : isClassicBoss
                              ? 'Klasik Ninja Saga · '
                              : ''}
                            {boss.monsterClass ?? boss.title} · Min Lv.{boss.minLevel}
                          </span>
                          <StarStrip meta={meta} compact />
                        </div>
                        <h3 className="mt-0.5 font-display text-lg font-bold text-[#1A120B]">
                          {boss.name}
                        </h3>
                        <div className="mt-0.5 text-[11px] font-semibold text-[#3A2315]">
                          {isMythicBoss ? (
                            <>
                              <span style={{ color: ELEMENT_INFO[boss.enemy.element].color }}>
                                {boss.title}
                              </span>
                              {' · '}
                              <span>Set 3 Equip Eksklusif + Ikon Material</span>
                            </>
                          ) : isClassicBoss ? (
                            <>
                              <span className="text-[#9A3412]">{boss.title}</span>
                              {' · '}
                              <span>Bos Buruan Klasik</span>
                            </>
                          ) : (
                            <>
                              <span style={{ color: designPreview.variantAccentHex }}>
                                {designPreview.variantLabel}
                              </span>
                              {' · '}
                              {designPreview.dna.locomotionLabel}
                            </>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#5C3A21]">{boss.description}</p>
                        <div className="mt-2 font-mono-num text-xs font-semibold text-[#24160B]">
                          HP {scaledBossEnemy.maxHp.toLocaleString('id-ID')} · Lv.{scaledBossEnemy.level} ·{' '}
                          {ELEMENT_INFO[boss.enemy.element].name}
                        </div>
                        {(boss.weaknessElement || boss.breakablePart) && (
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-bold">
                            {boss.weaknessElement && (
                              <span className="inline-flex items-center gap-1 text-[#0284C7]">
                                Lemah:
                                <ElementEmblem category={boss.weaknessElement} size={13} />
                                {ELEMENT_INFO[boss.weaknessElement].name}
                              </span>
                            )}
                            {boss.breakablePart && (
                              <span className="text-[#B45309]">Pecah: {boss.breakablePart}</span>
                            )}
                          </div>
                        )}
                        <div className="mt-1 text-[11px] font-bold text-[#7E22CE]">
                          {lootPreview.monsterClassLabel}
                          {(scaledCfg.rewardJiwaChakra ?? 0) > 0
                            ? ` · Pasti +${scaledCfg.rewardJiwaChakra} Jiwa Chakra`
                            : ' · Menang untuk buka ★ berikutnya'}
                        </div>
                      </div>
                    </div>

                    {/* Live Dynamic Rarity Table & Classic Trophy / Pet Drop OR Original Body-Part Drops */}
                    <div className="mt-3 rounded-lg border border-[#C8A575] bg-[#F5E6C8] px-3 py-2 text-[11px]">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[#3A2315]">
                        <span className="font-bold">Tabel Kelangkaan Dinamis (★{star})</span>
                        <span className="font-mono-num text-[#7E22CE]">
                          Bonus Roll Luck {lootPreview.luckBonusRollPct}%
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-num font-semibold">
                        {lootPreview.rarityRates.map((r) => (
                          <span key={r.rarity} style={{ color: RARITY_META[r.rarity].textColor }}>
                            {RARITY_META[r.rarity].shortLabel} {r.pct}%
                          </span>
                        ))}
                      </div>

                      {isMythicBoss && boss.mythicBossVisualId ? (
                        <div className="mt-1.5 space-y-1.5 border-t border-[#C8A575] pt-1.5 text-[#3A2315]">
                          {mat && (
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2">
                                <MaterialItemIcon material={mat} size={26} />
                                <div className="min-w-0 leading-tight">
                                  <div className="truncate font-extrabold text-[#92400E]">
                                    Material Mitologi: {mat.name}
                                  </div>
                                  <div className="truncate text-[10px] text-[#5C3A21]">
                                    Pecah 3 Zona Tubuh untuk bonus material &amp; peluang drop equip
                                  </div>
                                </div>
                              </div>
                              <span className="font-mono-num shrink-0 font-extrabold text-[#15803D]">
                                {scaledCfg.dropCountMin}–{scaledCfg.dropCountMax}x
                              </span>
                            </div>
                          )}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-[#5C3A21]">
                            <span className="font-bold text-[#92400E]">Zona Pecah:</span>
                            {(MONSTER_PART_BLUEPRINTS[rigSpecies] ?? []).map((bp, bpIdx) => (
                              <React.Fragment key={bp.slot}>
                                {bpIdx > 0 && <span className="text-[#C8A575]">·</span>}
                                <span className="font-semibold text-[#1A120B]">{bp.name}</span>
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      ) : isClassicBoss ? (
                        <div className="mt-1.5 space-y-1 border-t border-[#C8A575] pt-1.5 text-[#3A2315]">
                          {trophyMat && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate">
                                <strong className="text-[#92400E]">Trofi Klasik:</strong>{' '}
                                <span
                                  className="font-bold"
                                  style={{
                                    color:
                                      RARITY_META[trophyMat.rarity ?? 'epik'].textColor,
                                  }}
                                >
                                  {trophyMat.name}
                                </span>
                              </span>
                              <span className="font-mono-num shrink-0 font-bold text-[#7C4A22]">
                                {star >= 2 ? 'Pasti 100%' : '72%+'}
                              </span>
                            </div>
                          )}
                          {dropPetSpec && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate">
                                <strong className="text-[#6B21A8]">Peluang Pet Klasik:</strong>{' '}
                                <span className="font-bold text-[#1A120B]">
                                  {dropPetSpec.name}
                                </span>
                              </span>
                              {alreadyOwnsDropPet ? (
                                <span className="shrink-0 font-bold text-[#15803D]">
                                  Sudah Dimiliki
                                </span>
                              ) : (
                                <span className="font-mono-num shrink-0 font-bold text-[#7E22CE]">
                                  {Math.round((boss.dropPetChance ?? 0.16) * 100)}%+ (+★ &amp; Luck)
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        lootPreview.partBreakDrops.length > 0 && (
                          <div className="mt-1.5 border-t border-[#C8A575] pt-1.5 space-y-0.5 text-[#5C3A21]">
                            <div className="font-bold text-[#92400E]">
                              Drop Unik per Bagian Tubuh Hancur (100% + Peluang x2):
                            </div>
                            {lootPreview.partBreakDrops.map((pb) => (
                              <div key={pb.slot} className="flex items-center justify-between gap-2">
                                <span className="truncate">
                                  {pb.partLabel} →{' '}
                                  <strong style={{ color: RARITY_META[pb.rarity].textColor }}>
                                    {pb.itemName}
                                  </strong>{' '}
                                  ({RARITY_META[pb.rarity].shortLabel})
                                </span>
                                <span className="font-mono-num shrink-0 text-[#7C4A22]">
                                  x2 {pb.doubleChancePct}%
                                </span>
                              </div>
                            ))}
                          </div>
                        )
                      )}

                      {scaledCfg.dropEquipmentPool && scaledCfg.dropEquipmentPool.length > 0 && (
                        <div className="mt-1.5 border-t border-[#C8A575] pt-1.5 text-[#3A2315]">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#92400E]">
                            <span>Drop Langsung Perlengkapan Bos</span>
                            <span className="font-mono-num text-[#7C4A22]">
                              {Math.round((scaledCfg.dropEquipmentChance ?? 0.24) * 100)}%+ (+★ &amp; Pecah Bagian)
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {scaledCfg.dropEquipmentPool.map((rawEqId) => {
                              const eqId = resolveGenderEquipmentVariantId(
                                rawEqId,
                                profile.appearance.gender
                              );
                              const eq = EQUIPMENT_BY_ID[eqId];
                              if (!eq || !isEquipmentAllowedForGender(eq, profile.appearance.gender)) {
                                return null;
                              }
                              const owned = profile.ownedEquipmentIds.includes(eq.id);
                              const slotTag =
                                eq.slot === 'badan'
                                  ? 'Armor'
                                  : eq.slot === 'senjata'
                                  ? 'Senjata'
                                  : 'Back Item';
                              return (
                                <div
                                  key={eq.id}
                                  className={`flex items-center gap-1.5 rounded-md border px-1.5 py-1 ${
                                    owned
                                      ? 'border-[#15803D]/40 bg-[#DCFCE7]/70'
                                      : 'border-[#B45309]/45 bg-[#FFFBEB]'
                                  }`}
                                >
                                  <EquipmentItemIcon equipment={eq} size={24} />
                                  <div className="leading-tight">
                                    <div className="text-[10.5px] font-bold text-[#1A120B]">
                                      {eq.name}
                                    </div>
                                    <div className="text-[9.5px] font-semibold text-[#5C3A21]">
                                      {slotTag} · {owned ? 'Dimiliki' : `Lv.${eq.minLevel}`}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Color-Tiered Unlimited Star Rank Selector */}
                    <div
                      className="mt-2.5 flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs"
                      style={{
                        borderColor: meta.borderColor,
                        backgroundColor: meta.isPrismatic ? '#1E1B4B' : meta.badgeBg,
                        color: meta.badgeText,
                      }}
                    >
                      <span className="font-bold">
                        {meta.tierName} · Rekor: {clearedStar > 0 ? `★${clearedStar}` : 'Belum'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={star <= 1}
                          onClick={() => changeStar(boss.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-[#8A653E] bg-[#FAF0D7] text-[#1A120B] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
                          aria-label="Turunkan bintang monster"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[46px] text-center font-mono-num font-extrabold">
                          ★{star}/{maxStar}
                        </span>
                        <button
                          type="button"
                          disabled={star >= maxStar}
                          onClick={() => changeStar(boss.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-[#8A653E] bg-[#FAF0D7] text-[#1A120B] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
                          aria-label="Naikkan bintang monster"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EDF6] pt-3">
                      <div className="text-xs">
                        <div className="font-mono-num font-bold text-[#15803D]">
                          +{scaledCfg.rewardXp.toLocaleString('id-ID')} XP · +
                          {scaledCfg.rewardGold.toLocaleString('id-ID')} Gold · +
                          {scaledCfg.rewardTp.toLocaleString('id-ID')} TP
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 font-semibold text-[#9A3412]">
                          <MaterialItemIcon material={mat} size={20} />
                          <span>
                            Bahan Inti: {scaledCfg.dropCountMin}–{scaledCfg.dropCountMax}x{' '}
                            {mat?.name} + Tabel Kelangkaan
                          </span>
                        </div>
                      </div>

                      <ImpactButton
                        theme={boss.enemy.element}
                        disabled={!unlocked}
                        onClick={() => launchLargeHunt(boss)}
                        className="px-4 py-2 text-xs whitespace-nowrap"
                      >
                        {unlocked
                          ? autoRepeat && star <= clearedStar
                            ? `Auto-Buru ★${star}`
                            : `Buru ★${star}`
                          : `Butuh Lv.${boss.minLevel}`}
                      </ImpactButton>
                    </div>
                  </MotionCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MONSTER SET FORGE (Classic Ninja Saga 2-Column Workbench) */}
      {tab === 'tempa' && (
        <div className="mt-5">
          <ClassicForgeWorkbench
            profile={profile}
            recipes={craftableGear}
            onCraft={handleCraft}
            onEquip={handleEquipOwned}
            bannerIconUrl={CLASSIC_HUNTING_UI_ASSETS.huntItemIcon}
            headerTitle="Bengkel Set Monster & Pusaka Klasik Ninja Saga"
            headerSubtitle="Tempa perlengkapan buruan Bos Klasik maupun Monster Desa lengkap dengan Skill Pasif Pemburu."
          />

          {/* Classic Hunting Trophies + Part-Break Trophy Exchange Section */}
          <div className="mt-6 border-t border-[#8A653E] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={CLASSIC_HUNTING_UI_ASSETS.trophyIcon}
                  alt="Trofi Perburuan"
                  className="h-9 w-9 shrink-0 object-contain"
                  draggable={false}
                />
                <div>
                  <h3 className="font-display text-base font-bold text-[#1A120B]">
                    Koleksi Trofi Klasik &amp; Penukaran Trofi Pecah Bagian
                  </h3>
                  <p className="text-xs text-[#5C3A21]">
                    Trofi dari menaklukkan Bos Klasik Ninja Saga maupun memecahkan bagian tubuh monster dapat dikoleksi atau ditukar menjadi Gold.
                  </p>
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#7E22CE]">
                Trofi Klasik: {ownedClassicTrophiesCount}/{classicTrophyCatalog.length} · Total Dimiliki:{' '}
                {ownedTrophies.length}/{trophyMaterials.length}
              </span>
            </div>

            {/* 5 Classic Hunting Trophy Progress Strip */}
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {classicTrophyCatalog.map((trophy) => {
                const count = profile.materials[trophy.id] ?? 0;
                const rMeta = RARITY_META[trophy.rarity ?? 'epik'];
                return (
                  <div
                    key={trophy.id}
                    className={`rounded-lg border px-2.5 py-2 text-xs ${
                      count > 0
                        ? 'border-[#D97706] bg-[#FFFBEB]'
                        : 'border-[#C8A575] bg-[#F5E6C8]/75 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-bold" style={{ color: rMeta.textColor }}>
                        {trophy.name}
                      </span>
                      <span className="font-mono-num shrink-0 font-extrabold text-[#1A120B]">
                        x{count}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[10px] text-[#7C4A22]">
                      {trophy.bossName}
                    </div>
                  </div>
                );
              })}
            </div>

            {ownedTrophies.length === 0 ? (
              <div className="mt-3 rounded-xl border border-[#8A653E] bg-[#F5E6C8] px-4 py-3 text-xs text-[#5C3A21]">
                Belum ada Trofi Buruan di tasmu. Taklukkan Bos Klasik Ninja Saga atau pecahkan bagian tubuh monster (Kepala / Bahu / Ekor) untuk mengumpulkan trofi!
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {ownedTrophies.map((mat) => {
                  const qty = profile.materials[mat.id] ?? 0;
                  const rarity = mat.rarity ?? 'langka';
                  const rMeta = RARITY_META[rarity];
                  const unitGold = mat.sellValueGold ?? 300;
                  return (
                    <div
                      key={mat.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#8A653E] bg-[#FAF0D7] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs">
                          <span className="font-extrabold" style={{ color: rMeta.textColor }}>
                            {mat.name}
                          </span>
                          <span className="text-[#E7CFA7]">·</span>
                          <span className="font-bold" style={{ color: rMeta.accentColor }}>
                            {rMeta.label}
                          </span>
                          <span className="text-[#E7CFA7]">·</span>
                          <span className="font-mono-num font-bold text-[#1A120B]">x{qty}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#7C4A22]">
                          {mat.bossName} · Nilai {unitGold.toLocaleString('id-ID')} Gold/item
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSellTrophy(mat, 1)}
                          className="rounded-lg border border-[#D97706] bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] font-bold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer whitespace-nowrap"
                        >
                          Jual 1
                        </button>
                        {qty > 1 && (
                          <button
                            type="button"
                            onClick={() => handleSellTrophy(mat, qty)}
                            className="rounded-lg bg-[#B45309] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#92400E] cursor-pointer whitespace-nowrap"
                          >
                            Jual Semua
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: MONSTER RESEARCH & EXCLUSIVE HUNTING EXPEDITIONS (GOLD + TP SINK) */}
      {tab === 'riset' && (
        <div className="mt-5 space-y-5">
          <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4B382] pb-2.5">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#1A120B]">
                  Laboratorium Riset Monster Balai Pemburu
                </h3>
                <p className="text-xs text-[#5C3A21]">
                  Investasikan Gold &amp; TP untuk membedah kelemahan 5 famili monster, menaikkan drop langka, dan membuka kontrak ekspedisi eksklusif.
                </p>
              </div>
              <div className="font-mono-num text-xs font-extrabold text-[#1E3A8A]">
                Total Riset: {totalResearchLv}/25 · +{huntResearchBonuses.allBossAtkPct}% ATK Bos · +{huntResearchBonuses.materialDropBonusPct}% Drop · +{huntResearchBonuses.partBreakBonusPct}% Pecah Bagian
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
              {HUNTING_RESEARCH_BRANCHES.map((branch) => {
                const lv = huntResearch.branchLevels[branch.element] ?? 0;
                const isMax = lv >= branch.maxLevel;
                const cost = getHuntingResearchCost(branch.element, lv);
                const canAfford = !isMax && profile.gold >= cost.gold && profile.tp >= cost.tp;
                return (
                  <div
                    key={branch.element}
                    className="flex flex-col justify-between rounded-lg border border-[#C8A575] bg-[#FFFDF7] p-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <ElementEmblem category={branch.element} size={18} />
                          <span className="truncate text-xs font-extrabold text-[#1A120B]">
                            {branch.name}
                          </span>
                        </div>
                        <span
                          className="font-mono-num shrink-0 text-xs font-black"
                          style={{ color: branch.accentColor }}
                        >
                          Lv.{lv}/{branch.maxLevel}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#5C3A21]">{branch.subtitle}</p>
                      <div className="mt-1.5 font-mono-num text-[11px] font-bold text-[#15803D]">
                        +{lv * 6}% Damage vs Monster {ELEMENT_INFO[branch.element].name}
                      </div>
                    </div>
                    <div className="mt-2.5 flex justify-end border-t border-[#E5D3B3] pt-2">
                      {isMax ? (
                        <span className="text-[11px] font-extrabold text-[#15803D]">Riset Tuntas</span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleUpgradeResearch(branch.element)}
                          className="rounded-md border border-[#1A120B] bg-gradient-to-b from-[#6B4426] to-[#3E2412] px-2.5 py-1 font-mono-num text-[11px] font-extrabold text-[#FDE047] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          Riset ({cost.gold.toLocaleString('id-ID')} G · {cost.tp} TP)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4B382] pb-2.5">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#1A120B]">
                  Kontrak Ekspedisi Perburuan Eksklusif
                </h3>
                <p className="text-xs text-[#5C3A21]">
                  Misi buruan rahasia tingkat tinggi berhadiah Gold besar, TP, material langka, dan Trofi Klasik.
                </p>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#9A3412]">
                Terbuka: {huntResearch.unlockedExclusiveHuntIds.length}/{EXCLUSIVE_HUNT_CONTRACTS.length} · Tuntas: {huntResearch.clearedExclusiveHuntIds.length}/{EXCLUSIVE_HUNT_CONTRACTS.length}
              </span>
            </div>

            <div className="mt-3 space-y-3">
              {EXCLUSIVE_HUNT_CONTRACTS.map((contract) => {
                const isUnlocked = huntResearch.unlockedExclusiveHuntIds.includes(contract.id);
                const isCleared = huntResearch.clearedExclusiveHuntIds.includes(contract.id);
                const meetsReq =
                  profile.level >= contract.minLevel &&
                  totalResearchLv >= contract.requiredTotalResearch;
                const canBuy =
                  meetsReq &&
                  profile.gold >= contract.unlockGold &&
                  profile.tp >= contract.unlockTp;
                const dropMat = MATERIAL_BY_ID[contract.dropMaterialId];
                const trophyMat = MATERIAL_BY_ID[contract.trophyMaterialId];

                return (
                  <div
                    key={contract.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border-2 p-3.5 md:flex-row md:items-center ${
                      isUnlocked
                        ? 'border-[#B45309] bg-[#FFFBEB]'
                        : 'border-[#C8A575] bg-[#F5E8CD]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-extrabold">
                        <ElementEmblem category={contract.element} size={16} />
                        <span className="text-[#1A120B]">{contract.name}</span>
                        <span className="text-[#8A653E]">·</span>
                        <span className="font-mono-num text-[#7C2D12]">
                          Min Lv.{contract.minLevel} · Riset Lv.{contract.requiredTotalResearch}
                        </span>
                        {isCleared && (
                          <>
                            <span className="text-[#8A653E]">·</span>
                            <span className="text-[#15803D]">✓ Pernah Ditaklukkan</span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#4E311D]">{contract.description}</p>
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 font-mono-num text-[11px] font-bold">
                        <span className="text-[#15803D]">
                          +{contract.rewardXp.toLocaleString('id-ID')} XP
                        </span>
                        <span className="text-[#B45309]">
                          +{contract.rewardGold.toLocaleString('id-ID')} Gold
                        </span>
                        <span className="text-[#1D4ED8]">+{contract.rewardTp} TP</span>
                        {dropMat && (
                          <span className="text-[#9A3412]">Drop: 3–5x {dropMat.name}</span>
                        )}
                        {trophyMat && (
                          <span className="text-[#7E22CE]">Trofi: {trophyMat.name}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      {isUnlocked ? (
                        <ImpactButton
                          theme={contract.element}
                          onClick={() => handleLaunchExclusiveHunt(contract)}
                          className="px-4 py-2 text-xs whitespace-nowrap"
                        >
                          Buru {contract.bossName.split('·')[0].trim()}
                        </ImpactButton>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => handleUnlockExclusiveContract(contract)}
                            className="rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] to-[#921D11] px-3.5 py-2 font-mono-num text-xs font-extrabold text-white hover:brightness-110 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                          >
                            Buka ({contract.unlockGold.toLocaleString('id-ID')} G · {contract.unlockTp} TP)
                          </button>
                          {!meetsReq && (
                            <span className="text-[10.5px] font-bold text-[#B91C1C]">
                              Butuh Lv.{contract.minLevel} &amp; Total Riset Lv.{contract.requiredTotalResearch}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
};
