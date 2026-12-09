import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Eye,
  Flame,
  ScrollText,
  Swords,
  Trash2,
} from '../sprites/NinjaSagaIcons';
import { SKILL_ASSET_BY_ID } from '../../game/assetRegistry';
import {
  CATEGORY_LABELS,
  ELEMENT_INFO,
  JUTSU_BY_ID,
  JUTSU_CATALOG,
  STATUS_LABELS,
} from '../../game/catalog';
import { hasRequiredRank } from '../../game/engine';
import { resolveEquipmentById } from '../../game/customEquipmentSystem';
import { soundFx } from '../../game/sound';
import {
  ADVANCED_PASSIVE_DEFS,
  MAX_JUTSU_MASTERY_RANK,
  WEAPON_MASTERY_DEFS,
  applyJutsuTpDiscount,
  computeAdvancedTrainingBonuses,
  getAdvancedPassiveCost,
  getJutsuMasteryCost,
  getJutsuMasteryRank,
  getWeaponMasteryCost,
  normalizeAdvancedTraining,
} from '../../game/villageEconomySystem';
import type {
  AdvancedPassiveId,
  JutsuCategory,
  JutsuDef,
  JutsuDeliveryMode,
  NinjaProfile,
  WeaponMasteryCategory,
} from '../../game/types';
import { ElementEmblem } from '../sprites/ElementEmblem';
import { NpcHostBanner } from '../sprites/NpcPortrait';
import { SkillIcon } from '../sprites/SkillAssetComponents';
import { StatusEffectIcon } from '../sprites/StatusEffectIcon';
import { ModalShell } from '../ui/ModalShell';
import { SteelJutsuSlot } from '../ui/NinjaSagaChrome';
import { AnimatedCounter, useVfx } from '../vfx';
import { JutsuSpritesheetStripPreview } from '../battle/JutsuSpritesheetPlayer';

interface AcademyModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onClose: () => void;
}

type AcademyFilter = 'semua' | 'kinjutsu' | JutsuCategory;

const FOLDER_TABS: { id: AcademyFilter; label: string; group: string }[] = [
  { id: 'api', label: 'Api', group: 'Ninjutsu' },
  { id: 'air', label: 'Air', group: 'Ninjutsu' },
  { id: 'petir', label: 'Petir', group: 'Ninjutsu' },
  { id: 'angin', label: 'Angin', group: 'Ninjutsu' },
  { id: 'tanah', label: 'Tanah', group: 'Ninjutsu' },
  { id: 'taijutsu', label: 'Taijutsu', group: 'Taijutsu' },
  { id: 'genjutsu', label: 'Genjutsu', group: 'Genjutsu' },
  { id: 'bloodline', label: 'Bloodline', group: 'Khusus' },
  { id: 'kinjutsu', label: 'Kinjutsu', group: 'Khusus' },
  { id: 'semua', label: 'Semua', group: 'Semua' },
];

const DELIVERY_LABELS: Record<JutsuDeliveryMode, string> = {
  melee_dash: 'Serbuan Jarak Dekat',
  projectile: 'Proyektil',
  sky_strike: 'Serangan Langit',
  ground_eruption: 'Letusan Tanah',
  genjutsu_illusion: 'Ilusi Genjutsu',
  self_aura: 'Aura Diri / Tim',
};

const PAGE_SIZE = 12;

export const AcademyModal: React.FC<AcademyModalProps> = ({
  profile,
  onUpdateProfile,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const [academyView, setAcademyView] = useState<'jurus' | 'latihan'>('jurus');
  const [filter, setFilter] = useState<AcademyFilter>(profile.primaryElement);
  const [page, setPage] = useState(1);
  const [selectedJutsuId, setSelectedJutsuId] = useState<string>(
    profile.equippedJutsuIds[0] ?? JUTSU_CATALOG[0]?.id ?? ''
  );
  const [previewPulse, setPreviewPulse] = useState(false);

  const playerScrolls = profile.secretScrolls ?? 0;
  const advTraining = normalizeAdvancedTraining(profile.advancedTraining);
  const equippedWeapon = resolveEquipmentById(profile, profile.equipped.senjata);
  const advBonuses = computeAdvancedTrainingBonuses(profile, equippedWeapon);

  const visibleJutsu = useMemo(() => {
    return JUTSU_CATALOG.filter((j) => {
      if (j.bloodlineId && j.bloodlineId !== profile.bloodlineId) return false;
      if (filter === 'semua') return true;
      if (filter === 'kinjutsu') return Boolean(j.isKinjutsu);
      return j.category === filter;
    });
  }, [filter, profile.bloodlineId]);

  const totalPages = Math.max(1, Math.ceil(visibleJutsu.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedJutsu = visibleJutsu.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Keep a valid jutsu selected when switching tabs
  useEffect(() => {
    if (visibleJutsu.length > 0 && !visibleJutsu.some((j) => j.id === selectedJutsuId)) {
      setSelectedJutsuId(visibleJutsu[0].id);
    }
  }, [visibleJutsu, selectedJutsuId]);

  const selectedJutsu: JutsuDef | undefined =
    JUTSU_BY_ID[selectedJutsuId] ?? visibleJutsu[0] ?? JUTSU_CATALOG[0];

  const getElemAccent = (j: JutsuDef) =>
    j.isKinjutsu
      ? '#7E22CE'
      : j.category === 'genjutsu'
      ? '#9333EA'
      : j.category === 'taijutsu'
      ? '#E11D48'
      : j.category === 'bloodline'
      ? '#7E22CE'
      : ELEMENT_INFO[j.category].color;

  const handleLearn = (jutsu: JutsuDef) => {
    if (profile.learnedJutsuIds.includes(jutsu.id)) return;
    const tpCost = jutsu.priceTp ? applyJutsuTpDiscount(jutsu.priceTp, profile) : 0;
    if (profile.gold < jutsu.priceGold) return;
    if (tpCost > 0 && profile.tp < tpCost) return;
    if (jutsu.secretScrollCost && playerScrolls < jutsu.secretScrollCost) return;

    soundFx.playLevelUp();
    const nextEquipped =
      profile.equippedJutsuIds.length < 8
        ? [...profile.equippedJutsuIds, jutsu.id]
        : profile.equippedJutsuIds;

    onUpdateProfile({
      ...profile,
      gold: profile.gold - jutsu.priceGold,
      tp: profile.tp - tpCost,
      secretScrolls: playerScrolls - (jutsu.secretScrollCost ?? 0),
      learnedJutsuIds: [...profile.learnedJutsuIds, jutsu.id],
      equippedJutsuIds: nextEquipped,
    });
    pushToast({
      title: jutsu.isKinjutsu ? 'Kinjutsu Terlarang Dikuasai!' : 'Jurus Baru Dikuasai!',
      description: `"${jutsu.name}" siap digunakan di bar jurus pertarungan.`,
      tone: 'levelup',
    });
  };

  const handleTrainWeaponMastery = (category: WeaponMasteryCategory) => {
    const def = WEAPON_MASTERY_DEFS.find((w) => w.id === category);
    if (!def) return;
    const curLv = advTraining.weaponMastery[category] ?? 0;
    if (curLv >= def.maxLevel) return;
    const cost = getWeaponMasteryCost(category, curLv, profile);
    if (profile.tp < cost.tp || profile.gold < cost.gold) {
      soundFx.playError();
      return;
    }
    soundFx.playLevelUp();
    onUpdateProfile({
      ...profile,
      tp: profile.tp - cost.tp,
      gold: profile.gold - cost.gold,
      advancedTraining: {
        ...advTraining,
        weaponMastery: {
          ...advTraining.weaponMastery,
          [category]: curLv + 1,
        },
      },
    });
    pushToast({
      title: `${def.name} Lv.${curLv + 1}`,
      description: 'Penguasaan senjata meningkat permanen untuk pertarungan.',
      tone: 'levelup',
    });
  };

  const handleTrainPassive = (passiveId: AdvancedPassiveId) => {
    const def = ADVANCED_PASSIVE_DEFS.find((p) => p.id === passiveId);
    if (!def) return;
    const curLv = advTraining.passiveLevels[passiveId] ?? 0;
    if (curLv >= def.maxLevel) return;
    const cost = getAdvancedPassiveCost(passiveId, curLv, profile);
    if (profile.tp < cost.tp || profile.gold < cost.gold) {
      soundFx.playError();
      return;
    }
    soundFx.playLevelUp();
    onUpdateProfile({
      ...profile,
      tp: profile.tp - cost.tp,
      gold: profile.gold - cost.gold,
      advancedTraining: {
        ...advTraining,
        passiveLevels: {
          ...advTraining.passiveLevels,
          [passiveId]: curLv + 1,
        },
      },
    });
    pushToast({
      title: `${def.name} Lv.${curLv + 1}`,
      description: def.perLevelSummary,
      tone: 'levelup',
    });
  };

  const handleUpgradeJutsuMastery = (jutsu: JutsuDef) => {
    if (!profile.learnedJutsuIds.includes(jutsu.id)) return;
    const curRank = getJutsuMasteryRank(profile, jutsu.id);
    if (curRank >= MAX_JUTSU_MASTERY_RANK) return;
    const cost = getJutsuMasteryCost(curRank, profile);
    if (profile.tp < cost.tp || profile.gold < cost.gold) {
      soundFx.playError();
      return;
    }
    soundFx.playLevelUp();
    onUpdateProfile({
      ...profile,
      tp: profile.tp - cost.tp,
      gold: profile.gold - cost.gold,
      advancedTraining: {
        ...advTraining,
        jutsuMastery: {
          ...advTraining.jutsuMastery,
          [jutsu.id]: curRank + 1,
        },
      },
    });
    pushToast({
      title: `${jutsu.name} · Mastery Rank ${curRank + 1}`,
      description: `Daya rusak/efek jurus ini meningkat +${(curRank + 1) * 8}% permanen.`,
      tone: 'levelup',
    });
  };

  const handleToggleEquip = (jutsuId: string) => {
    const equipped = profile.equippedJutsuIds.includes(jutsuId);
    if (equipped) {
      if (profile.equippedJutsuIds.length <= 1) {
        soundFx.playError();
        pushToast({
          title: 'Minimal 1 Jurus Aktif',
          description: 'Minimal 1 jurus harus tetap terpasang di hotbar.',
          tone: 'gagal',
        });
        return;
      }
      soundFx.playUnequip();
      onUpdateProfile({
        ...profile,
        equippedJutsuIds: profile.equippedJutsuIds.filter((id) => id !== jutsuId),
      });
    } else {
      if (profile.equippedJutsuIds.length >= 8) {
        soundFx.playError();
        pushToast({
          title: 'Slot Jurus Penuh (8/8)',
          description: 'Lepas satu jurus dari hotbar 8 slot terlebih dahulu.',
          tone: 'gagal',
        });
        return;
      }
      soundFx.playEquip();
      onUpdateProfile({
        ...profile,
        equippedJutsuIds: [...profile.equippedJutsuIds, jutsuId],
      });
    }
  };

  const handleClearHotbar = () => {
    if (profile.equippedJutsuIds.length <= 1) {
      soundFx.playError();
      pushToast({
        title: 'Hotbar Sudah Minimal',
        description: 'Slot pertama dipertahankan agar shinobi tetap memiliki 1 jurus aktif.',
        tone: 'info',
      });
      return;
    }
    soundFx.playUnequip();
    onUpdateProfile({
      ...profile,
      equippedJutsuIds: [profile.equippedJutsuIds[0]],
    });
    pushToast({
      title: 'Slot Jurus Dibersihkan',
      description: 'Slot 2–8 dikosongkan; jurus utama tetap terpasang.',
      tone: 'info',
    });
  };

  const handlePreviewJutsu = (jutsu: JutsuDef) => {
    setPreviewPulse(true);
    soundFx.playJutsu(jutsu.category, jutsu.skillAssetId);
    window.setTimeout(() => setPreviewPulse(false), 550);
  };

  const topFolderTabs = (
    <div className="flex items-end gap-1 overflow-x-auto">
      {FOLDER_TABS.map((t) => {
        const active = filter === t.id;
        const isGen = t.id === 'genjutsu';
        const isKin = t.id === 'kinjutsu';
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              soundFx.playTabSwitch();
              setFilter(t.id);
              setPage(1);
            }}
            className={`inline-flex items-center gap-1 rounded-t-lg border-2 border-b-0 border-[#1A0F07] px-2.5 py-1.5 text-[11px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              active
                ? isKin
                  ? 'bg-gradient-to-b from-[#A855F7] to-[#6B21A8] text-[#FEF08A] ns-outline-sm'
                  : isGen
                  ? 'bg-gradient-to-b from-[#E879F9] to-[#9333EA] text-white ns-outline-sm'
                  : 'bg-gradient-to-b from-[#F4DFBA] to-[#DEBA8D] text-[#241308] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.75)]'
                : 'bg-gradient-to-b from-[#7B4D29] to-[#4E2E16] text-[#F2DCBA] hover:brightness-110'
            }`}
          >
            {t.id !== 'semua' && (
              <ElementEmblem category={t.id === 'kinjutsu' ? 'kinjutsu' : t.id} size={14} />
            )}
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );

  const selLearned = selectedJutsu ? profile.learnedJutsuIds.includes(selectedJutsu.id) : false;
  const selEquipped = selectedJutsu ? profile.equippedJutsuIds.includes(selectedJutsu.id) : false;
  const selMeetsLevel = selectedJutsu
    ? profile.level >= selectedJutsu.minLevel &&
      hasRequiredRank(profile.rank, selectedJutsu.requiredRank)
    : false;
  const selHasScrolls = selectedJutsu
    ? !selectedJutsu.secretScrollCost || playerScrolls >= selectedJutsu.secretScrollCost
    : true;
  const selTpCost =
    selectedJutsu?.priceTp ? applyJutsuTpDiscount(selectedJutsu.priceTp, profile) : 0;
  const selCanAfford = selectedJutsu
    ? profile.gold >= selectedJutsu.priceGold &&
      (selTpCost <= 0 || profile.tp >= selTpCost) &&
      selHasScrolls
    : false;
  const selDelivery: JutsuDeliveryMode | undefined = selectedJutsu
    ? selectedJutsu.deliveryMode ??
      (selectedJutsu.skillAssetId
        ? SKILL_ASSET_BY_ID[selectedJutsu.skillAssetId]?.deliveryMode
        : undefined)
    : undefined;

  return (
    <ModalShell
      title="Jutsu"
      subtitle={`Akademi Jurus, Genjutsu & Kinjutsu · Slot Aktif ${profile.equippedJutsuIds.length}/8`}
      emblem={<Flame className="h-5 w-5 stroke-[2.5]" />}
      topTabs={topFolderTabs}
      onClose={onClose}
      maxWidthClass="max-w-6xl"
      rightSlot={
        <div className="flex items-center gap-2.5 font-mono-num text-[11px] sm:text-xs font-extrabold">
          <span className="ns-outline-sm text-[#FFE56B]">
            <AnimatedCounter value={profile.gold} suffix="G" />
          </span>
          <span className="ns-outline-sm text-[#93DCFF]">
            <AnimatedCounter value={profile.tp} suffix=" TP" />
          </span>
          <span className="ns-outline-sm hidden sm:inline-flex items-center gap-1 text-[#E9D5FF]">
            <ScrollText className="h-3.5 w-3.5 text-[#D8B4FE]" />
            <AnimatedCounter value={playerScrolls} />
          </span>
        </div>
      }
    >
      <NpcHostBanner buildingId="akademi" className="mb-3" />

      {/* Top Mode Switcher: Katalog Jurus vs Latihan Lanjutan (TP Sink) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#8A653E] pb-2.5">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundFx.playTabSwitch();
              setAcademyView('jurus');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1A120B] px-3.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              academyView === 'jurus'
                ? 'bg-gradient-to-b from-[#6B4426] to-[#3E2412] text-[#FDE047]'
                : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-[#FFF9EB]'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Katalog Jurus ({profile.learnedJutsuIds.length}/{JUTSU_CATALOG.length})
          </button>
          <button
            type="button"
            onClick={() => {
              soundFx.playTabSwitch();
              setAcademyView('latihan');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1A120B] px-3.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              academyView === 'latihan'
                ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-[#FEF08A]'
                : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-[#FFF9EB]'
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            Latihan Lanjutan (TP)
          </button>
        </div>
        <div className="font-mono-num text-[11px] font-bold text-[#5C3A21]">
          Mastery Aktif: +{advBonuses.atkPct}% ATK · +{advBonuses.critPct}% CRIT · -{advBonuses.cpCostDiscountPct}% CP
        </div>
      </div>

      {academyView === 'latihan' ? (
        <div className="space-y-4">
          {/* 1. Weapon Mastery */}
          <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4B382] pb-2">
              <div>
                <h3 className="font-display text-sm font-extrabold text-[#1A120B]">
                  1. Penguasaan Senjata (Weapon Mastery · Lv.1–10)
                </h3>
                <p className="text-[11px] text-[#5C3A21]">
                  Gunakan TP &amp; Gold untuk melatih kategori senjata. Bonus aktif otomatis saat kategori tersebut dipakai.
                </p>
              </div>
              <span className="font-mono-num text-[11px] font-extrabold text-[#1D4ED8]">
                Senjata Terpasang: {WEAPON_MASTERY_DEFS.find((w) => w.id === advBonuses.activeWeaponCategory)?.name}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {WEAPON_MASTERY_DEFS.map((w) => {
                const lv = advTraining.weaponMastery[w.id] ?? 0;
                const isMax = lv >= w.maxLevel;
                const isActiveCat = advBonuses.activeWeaponCategory === w.id;
                const cost = getWeaponMasteryCost(w.id, lv, profile);
                const canAfford = !isMax && profile.tp >= cost.tp && profile.gold >= cost.gold;
                return (
                  <div
                    key={w.id}
                    className={`rounded-lg border-2 p-3 ${
                      isActiveCat
                        ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                        : 'border-[#C8A575] bg-[#FFFDF7]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1A120B]">
                          <span>{w.name}</span>
                          {isActiveCat && (
                            <span className="text-[10px] font-extrabold text-[#1D4ED8]">· Aktif</span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#5C3A21]">{w.weaponsSummary}</div>
                      </div>
                      <span
                        className="font-mono-num shrink-0 text-xs font-black"
                        style={{ color: w.accentColor }}
                      >
                        Lv.{lv}/{w.maxLevel}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5D3B3] pt-2 text-[11px]">
                      <span className="font-mono-num font-bold text-[#15803D]">
                        +{Math.round(lv * w.atkPctPerLv)}% ATK · +{Math.round(lv * w.critPerLv)}% CRIT · +{Math.round(lv * w.speedPerLv)} SPD
                      </span>
                      {isMax ? (
                        <span className="font-extrabold text-[#15803D]">Maksimal</span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleTrainWeaponMastery(w.id)}
                          className="rounded-md border border-[#1A120B] bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] px-2.5 py-1 font-mono-num text-[11px] font-extrabold text-[#FEF08A] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          Latih ({cost.tp} TP · {cost.gold.toLocaleString('id-ID')} G)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Permanent Combat Passives */}
          <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3.5">
            <div className="border-b border-[#D4B382] pb-2">
              <h3 className="font-display text-sm font-extrabold text-[#1A120B]">
                2. Skill Pasif Lanjutan Permanen (Lv.1–5)
              </h3>
              <p className="text-[11px] text-[#5C3A21]">
                Membuka dan mengasah teknik pasif tempur permanen yang aktif di setiap Misi, Perburuan Bos, dan Arena.
              </p>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
              {ADVANCED_PASSIVE_DEFS.map((p) => {
                const lv = advTraining.passiveLevels[p.id] ?? 0;
                const isMax = lv >= p.maxLevel;
                const cost = getAdvancedPassiveCost(p.id, lv, profile);
                const canAfford = !isMax && profile.tp >= cost.tp && profile.gold >= cost.gold;
                return (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between rounded-lg border border-[#C8A575] bg-[#FFFDF7] p-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#1A120B]">{p.name}</span>
                        <span
                          className="font-mono-num text-xs font-black"
                          style={{ color: p.accentColor }}
                        >
                          Lv.{lv}/{p.maxLevel}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[#5C3A21]">{p.description}</p>
                      <div className="mt-1.5 font-mono-num text-[11px] font-bold text-[#15803D]">
                        {p.perLevelSummary}
                      </div>
                    </div>
                    <div className="mt-2.5 flex justify-end border-t border-[#E5D3B3] pt-2">
                      {isMax ? (
                        <span className="text-[11px] font-extrabold text-[#15803D]">Dikuasai Penuh</span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleTrainPassive(p.id)}
                          className="rounded-md border border-[#1A120B] bg-gradient-to-b from-[#6B4426] to-[#3E2412] px-2.5 py-1 font-mono-num text-[11px] font-extrabold text-[#FDE047] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          Tingkatkan ({cost.tp} TP · {cost.gold.toLocaleString('id-ID')} G)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Jutsu Mastery Rank I-V */}
          <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3.5">
            <div className="border-b border-[#D4B382] pb-2">
              <h3 className="font-display text-sm font-extrabold text-[#1A120B]">
                3. Pengembangan Teknik Jurus (Mastery Rank I–V)
              </h3>
              <p className="text-[11px] text-[#5C3A21]">
                Tingkatkan jurus yang sudah kamu kuasai memakai TP &amp; Gold (+8% kekuatan jurus per Rank, maks +40%).
              </p>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {profile.learnedJutsuIds
                .map((id) => JUTSU_BY_ID[id])
                .filter((j): j is JutsuDef => Boolean(j))
                .map((j) => {
                  const rank = getJutsuMasteryRank(profile, j.id);
                  const isMax = rank >= MAX_JUTSU_MASTERY_RANK;
                  const cost = getJutsuMasteryCost(rank, profile);
                  const canAfford = !isMax && profile.tp >= cost.tp && profile.gold >= cost.gold;
                  return (
                    <div
                      key={j.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#C8A575] bg-[#FFFDF7] p-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <SkillIcon
                          skillId={j.skillAssetId}
                          category={j.category}
                          size={34}
                          accentColor={getElemAccent(j)}
                          alt={j.name}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-extrabold text-[#1A120B]">{j.name}</div>
                          <div className="font-mono-num text-[10.5px] font-bold text-[#7E22CE]">
                            Rank {rank}/{MAX_JUTSU_MASTERY_RANK} · +{rank * 8}% Daya
                          </div>
                        </div>
                      </div>
                      {isMax ? (
                        <span className="shrink-0 text-[10.5px] font-extrabold text-[#15803D]">Maks</span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleUpgradeJutsuMastery(j)}
                          className="shrink-0 rounded border border-[#1A120B] bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] px-2 py-1 font-mono-num text-[10px] font-extrabold text-[#FEF08A] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          {cost.tp} TP · {cost.gold}G
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      ) : (
      /* Classic 2-Column Split: Left Recessed 2-Col Jutsu Grid + Right Detail/Preview & 8-Slot Hotbar */
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT PANEL (7 cols): Recessed Dark-Tan 2-Column Jutsu List + < 1/N > Pagination */}
        <div className="ns-recessed-box flex flex-col justify-between rounded-lg p-2.5 lg:col-span-7">
          {visibleJutsu.length === 0 ? (
            <div className="flex min-h-[280px] items-center justify-center p-6 text-center text-sm font-bold text-[#3D220F]">
              Belum ada jurus tersedia untuk kategori ini (buka Bloodline di Kuil Bakat untuk jurus Bloodline).
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {pagedJutsu.map((j) => {
                const isSelected = selectedJutsu?.id === j.id;
                const learned = profile.learnedJutsuIds.includes(j.id);
                const equipped = profile.equippedJutsuIds.includes(j.id);
                const accent = getElemAccent(j);

                return (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedJutsuId(j.id);
                    }}
                    className={`flex items-center gap-2 rounded-[5px] border-[1.5px] px-2 py-1.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#1E3A8A] bg-gradient-to-b from-[#2F72DF] via-[#2159B8] to-[#17418C] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                        : 'border-[#543218] bg-gradient-to-b from-[#8F633B] to-[#7B512D] text-[#FFF6E5] hover:brightness-110'
                    }`}
                  >
                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-[#1A0F07] bg-[#2D1A0E]">
                      <SkillIcon
                        skillId={j.skillAssetId}
                        category={j.category}
                        size={36}
                        accentColor={accent}
                        alt={j.name}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="ns-outline-sm text-xs font-extrabold truncate leading-tight">
                        {j.name}
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-1 text-[10.5px] font-extrabold">
                        <span className="font-mono-num ns-outline-sm text-[#FFD84D]">
                          Lv.{j.minLevel}
                        </span>
                        {equipped ? (
                          <span className="ns-outline-sm text-[#7CFF8B]">Terpasang</span>
                        ) : learned ? (
                          <span className="text-[#E8D5B8]">Dikuasai</span>
                        ) : (
                          <span className="font-mono-num text-[#FDE68A]">
                            {j.priceGold.toLocaleString('id-ID')}G
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Classic Bottom Pagination Bar (< 1 / N >) */}
          <div className="mt-3 flex items-center justify-between border-t border-[#734925]/70 pt-2">
            <span className="text-[11px] font-bold text-[#3B2110]">
              {visibleJutsu.length} jurus · {filter === 'semua' ? 'Semua Aliran' : filter === 'kinjutsu' ? 'Kinjutsu' : CATEGORY_LABELS[filter]}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  soundFx.playTabSwitch();
                  setPage((p) => Math.max(1, p - 1));
                }}
                aria-label="Halaman sebelumnya"
                className="ns-btn-steel flex h-7 w-7 items-center justify-center rounded disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 stroke-[3]" />
              </button>
              <span className="ns-recessed-dark rounded px-3 py-0.5 font-mono-num text-xs font-extrabold text-[#FFF6DE]">
                {safePage}/{totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  soundFx.playTabSwitch();
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                aria-label="Halaman berikutnya"
                className="ns-btn-steel flex h-7 w-7 items-center justify-center rounded disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4 stroke-[3]" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL (5 cols): Classic Jutsu Detail & Preview Box + 8-Slot Equipped Hotbar */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          {selectedJutsu && (
            <div className="ns-recessed-box flex flex-1 flex-col justify-between rounded-lg p-3">
              <div>
                {/* Header: Element Emblem + Outlined Jutsu Name */}
                <div className="flex items-center gap-2 border-b border-[#734925]/75 pb-2">
                  <ElementEmblem
                    category={selectedJutsu.isKinjutsu ? 'kinjutsu' : selectedJutsu.category}
                    size={22}
                  />
                  <h3 className="font-ns-title ns-outline-sm text-base sm:text-lg font-bold text-white truncate">
                    {selectedJutsu.name}
                  </h3>
                </div>

                {/* Middle: Large Riveted Steel Icon + Lv / CP / DMG / CD Stats */}
                <div className="mt-2.5 flex items-center gap-3.5">
                  <SteelJutsuSlot
                    size="lg"
                    className={
                      previewPulse
                        ? 'scale-105 ring-2 ring-[#FDE047] brightness-125'
                        : ''
                    }
                  >
                    <SkillIcon
                      skillId={selectedJutsu.skillAssetId}
                      category={selectedJutsu.category}
                      size={66}
                      accentColor={getElemAccent(selectedJutsu)}
                      alt={selectedJutsu.name}
                    />
                  </SteelJutsuSlot>

                  <div className="space-y-1 font-mono-num text-xs sm:text-sm font-extrabold">
                    <div className="ns-outline-sm text-[#FFE066]">
                      Lv {selectedJutsu.minLevel}
                      {selectedJutsu.requiredRank ? ` · ${selectedJutsu.requiredRank}` : ''}
                    </div>
                    <div className="flex items-center gap-1.5 ns-outline-sm text-[#6CD4FF]">
                      <Droplets className="h-4 w-4 text-[#38BDF8] drop-shadow" />
                      <span>{selectedJutsu.cpCost} CP</span>
                    </div>
                    <div className="flex items-center gap-1.5 ns-outline-sm text-[#FF7B6B]">
                      <Swords className="h-4 w-4 text-[#F87171] drop-shadow" />
                      <span>
                        {selectedJutsu.damageMultiplier > 0
                          ? `${Math.round(selectedJutsu.damageMultiplier * 100)}% DMG`
                          : selectedJutsu.healPercent
                          ? `Pulih ${selectedJutsu.healPercent}% HP`
                          : 'Buff / Utilitas'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 ns-outline-sm text-white">
                      <Clock className="h-4 w-4 text-[#E2E8F0] drop-shadow" />
                      <span>CD {selectedJutsu.cooldown} giliran</span>
                    </div>
                  </div>
                </div>

                {/* Description & Status/Delivery Tags */}
                <div className="ns-parchment-card mt-3 rounded-md p-2.5 text-xs leading-relaxed text-[#2A1508]">
                  <p className="font-semibold">{selectedJutsu.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#C49E6D] pt-1.5 text-[11px] font-bold">
                    {selDelivery && (
                      <span className="text-[#5C3418]">Gaya: {DELIVERY_LABELS[selDelivery]}</span>
                    )}
                    {selectedJutsu.target === 'semua_musuh' && (
                      <span className="text-[#B91C1C]">AoE Semua Musuh</span>
                    )}
                    {selectedJutsu.target === 'semua_sekutu' && (
                      <span className="text-[#15803D]">Buff Seluruh Tim</span>
                    )}
                    {selectedJutsu.effect && (
                      <span className="inline-flex items-center gap-1 text-[#6B21A8]">
                        <StatusEffectIcon type={selectedJutsu.effect.type} size={14} />
                        {STATUS_LABELS[selectedJutsu.effect.type].name} (
                        {Math.round(selectedJutsu.effect.chance * 100)}%)
                      </span>
                    )}
                  </div>
                </div>

                {/* 6-Frame Unique Jutsu Spritesheet Preview Strip */}
                <JutsuSpritesheetStripPreview
                  jutsuId={selectedJutsu.id}
                  category={selectedJutsu.category}
                  jutsuName={selectedJutsu.name}
                />

                {/* Price info if unlearned */}
                {!selLearned && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#563319] bg-[#3B210E]/85 px-2.5 py-1.5 font-mono-num text-xs font-extrabold text-[#FFF5DD]">
                    <span>Biaya Belajar:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[#FFE56B]">
                        {selectedJutsu.priceGold.toLocaleString('id-ID')} Gold
                      </span>
                      {selectedJutsu.priceTp ? (
                        <span className="text-[#7DD3FC]">
                          + {selTpCost} TP
                          {selTpCost < selectedJutsu.priceTp ? ' (Diskon Desa)' : ''}
                        </span>
                      ) : null}
                      {selectedJutsu.secretScrollCost ? (
                        <span className="text-[#E9D5FF]">
                          + {selectedJutsu.secretScrollCost} Gulungan
                        </span>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>

              {/* Classic Preview (Crimson) + Equip/Learn (Emerald) Buttons */}
              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handlePreviewJutsu(selectedJutsu)}
                  className="ns-btn-crimson ns-outline-sm inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-ns-title text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  Preview
                </button>

                {selLearned ? (
                  <button
                    type="button"
                    onClick={() => handleToggleEquip(selectedJutsu.id)}
                    className={`${
                      selEquipped ? 'ns-btn-wood' : 'ns-btn-emerald'
                    } ns-outline-sm inline-flex items-center gap-1.5 rounded-md px-4 py-2 font-ns-title text-xs sm:text-sm font-bold cursor-pointer`}
                  >
                    {selEquipped ? 'Lepas' : 'Pasang'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!selMeetsLevel || !selCanAfford}
                    onClick={() => handleLearn(selectedJutsu)}
                    className="ns-btn-emerald ns-outline-sm inline-flex items-center gap-1.5 rounded-md px-4 py-2 font-ns-title text-xs sm:text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {!selMeetsLevel
                      ? `Butuh Lv.${selectedJutsu.minLevel}`
                      : !selHasScrolls
                      ? `Butuh ${selectedJutsu.secretScrollCost} Gulungan`
                      : !selCanAfford
                      ? 'Gold/TP Kurang'
                      : selectedJutsu.isKinjutsu
                      ? 'Buka Kinjutsu'
                      : 'Pelajari'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Classic 8-Slot Equipped Jutsu Hotbar + Crimson Clear Button */}
          <div className="ns-recessed-box rounded-lg p-2.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-ns-title ns-outline-sm text-xs font-bold text-[#FFF5DD]">
                Slot Jurus Aktif ({profile.equippedJutsuIds.length}/8)
              </span>
              <button
                type="button"
                onClick={handleClearHotbar}
                className="ns-btn-crimson ns-outline-sm inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-bold cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                Bersihkan
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 lg:grid-cols-4 xl:grid-cols-8">
              {Array.from({ length: 8 }).map((_, slotIdx) => {
                const jId = profile.equippedJutsuIds[slotIdx];
                const jDef = jId ? JUTSU_BY_ID[jId] : undefined;

                return (
                  <SteelJutsuSlot
                    key={`hotbar_slot_${slotIdx}`}
                    size="sm"
                    empty={!jDef}
                    active={Boolean(jDef && selectedJutsu?.id === jDef.id)}
                    title={jDef ? `${jDef.name} (${jDef.cpCost} CP)` : `Slot Kosong ${slotIdx + 1}`}
                    onClick={
                      jDef
                        ? () => {
                            soundFx.playClick();
                            setSelectedJutsuId(jDef.id);
                          }
                        : undefined
                    }
                    onRemove={jDef ? () => handleToggleEquip(jDef.id) : undefined}
                  >
                    {jDef && (
                      <SkillIcon
                        skillId={jDef.skillAssetId}
                        category={jDef.category}
                        size={36}
                        accentColor={getElemAccent(jDef)}
                        alt={jDef.name}
                      />
                    )}
                  </SteelJutsuSlot>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      )}
    </ModalShell>
  );
};
