import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Coins,
  Flame,
  ScrollText,
  Sparkles,
  Store,
  Trophy,
} from '../sprites/NinjaSagaIcons';
import { CONSUMABLE_BY_ID, MATERIAL_BY_ID } from '../../game/catalog';
import { formatDurationId } from '../../game/engine';
import { soundFx } from '../../game/sound';
import type { NinjaProfile } from '../../game/types';
import {
  GARDEN_PLOT_UNLOCK_COSTS,
  HERB_SEED_CATALOG,
  KOI_TIER_CATALOG,
  ONSEN_BATH_CATALOG,
  RAMEN_MENU_CATALOG,
  getActiveVillageEvent,
  getHerbPlotGrowthStatus,
  getLocalDayKey,
  getMerchantOffersForSeed,
  normalizeVillageLife,
  recordVillageEventGoldSpent,
  type HerbSeedDef,
  type OnsenBathDef,
  type RamenMealDef,
  type TravelingMerchantOffer,
  type VillageEventMilestone,
} from '../../game/villageLifeSystem';
import { ModalShell } from '../ui/ModalShell';
import { AnimatedCounter, useVfx } from '../vfx';

interface FacilityModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onClose: () => void;
}

// ============================================================
// 1. PEMANDIAN ONSEN MODAL
// ============================================================

export const OnsenModal: React.FC<FacilityModalProps> = ({
  profile,
  onUpdateProfile,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const life = normalizeVillageLife(profile.villageLife);
  const today = getLocalDayKey();
  const freeUsedToday = life.onsen.lastFreeSoakDay === today;

  const handleSoak = (bath: OnsenBathDef) => {
    if (bath.isFreeDaily && freeUsedToday) return;
    if (profile.gold < bath.costGold || profile.tp < bath.costTp) return;

    soundFx.playLevelUp();
    let next: NinjaProfile = {
      ...profile,
      gold: profile.gold - bath.costGold,
      tp: profile.tp - bath.costTp,
      villageLife: {
        ...life,
        onsen: {
          lastFreeSoakDay: bath.isFreeDaily ? today : life.onsen.lastFreeSoakDay,
          totalSoaks: life.onsen.totalSoaks + 1,
          activeBuff: {
            bathId: bath.id,
            name: bath.name,
            remainingBattles: bath.battlesDuration,
            defPct: bath.defPct,
            xpPct: bath.xpPct,
            hpRegenPct: bath.hpRegenPct,
            cpRegenPct: bath.cpRegenPct,
          },
        },
      },
    };
    if (bath.costGold > 0) {
      next = recordVillageEventGoldSpent(next, bath.costGold);
    }
    onUpdateProfile(next);
    pushToast({
      title: `Berendam: ${bath.name}`,
      description: `Aktif ${bath.battlesDuration} pertempuran · +${bath.defPct}% DEF, +${bath.xpPct}% XP, +${bath.hpRegenPct}% HP/CP Regen.`,
      tone: 'sukses',
    });
  };

  return (
    <ModalShell
      title="Pemandian Onsen Bambu Desa"
      subtitle="Berendam air panas alami untuk menyegarkan tubuh dan mengaktifkan buff pertahanan, regenerasi, serta bonus XP."
      onClose={onClose}
      rightSlot={
        <div className="flex items-center gap-3 font-mono-num text-xs font-extrabold">
          <span className="text-[#FDE047]">
            <AnimatedCounter value={profile.gold} suffix=" Gold" />
          </span>
          <span className="text-[#7DD3FC]">
            <AnimatedCounter value={profile.tp} suffix=" TP" />
          </span>
        </div>
      }
    >
      {/* Active Onsen Status Banner */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#0369A1] bg-gradient-to-r from-[#E0F2FE] via-[#F0F9FF] to-[#FEF3C7] p-4">
        <div>
          <div className="text-xs font-extrabold text-[#0369A1]">Status Aura Onsen Saat Ini</div>
          {life.onsen.activeBuff ? (
            <div className="mt-1 text-sm font-black text-[#1A120B]">
              {life.onsen.activeBuff.name} ·{' '}
              <span className="font-mono-num text-[#15803D]">
                Sisa {life.onsen.activeBuff.remainingBattles} Pertempuran
              </span>
            </div>
          ) : (
            <div className="mt-1 text-sm font-bold text-[#5C3A21]">
              Belum ada aura Onsen aktif. Pilih kolam di bawah untuk berendam!
            </div>
          )}
          {life.onsen.activeBuff && (
            <div className="mt-1 font-mono-num text-xs font-bold text-[#334155]">
              +{life.onsen.activeBuff.defPct}% DEF · +{life.onsen.activeBuff.xpPct}% XP · +
              {life.onsen.activeBuff.hpRegenPct}% HP Regen · +{life.onsen.activeBuff.cpRegenPct}% CP
              Regen
            </div>
          )}
        </div>
        <div className="text-right font-mono-num text-xs font-bold text-[#4E311D]">
          Total Kunjungan: {life.onsen.totalSoaks}x
        </div>
      </div>

      {/* 3 Bath Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {ONSEN_BATH_CATALOG.map((bath) => {
          const disabledFree = bath.isFreeDaily && freeUsedToday;
          const canAfford = profile.gold >= bath.costGold && profile.tp >= bath.costTp;
          const isCurrent = life.onsen.activeBuff?.bathId === bath.id;
          return (
            <div
              key={bath.id}
              className={`flex flex-col justify-between rounded-xl border-2 p-4 ${
                isCurrent
                  ? 'border-[#0284C7] bg-[#F0F9FF]'
                  : 'border-[#8A653E] bg-[#FAF0D7]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-black text-[#1A120B]">
                    {bath.name}
                  </span>
                  <span className="font-mono-num text-[11px] font-extrabold text-[#0369A1]">
                    {bath.battlesDuration} duel
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-[#7C4A22]">{bath.subtitle}</div>
                <p className="mt-2 text-xs leading-relaxed text-[#4E311D]">{bath.description}</p>

                <div className="mt-3 space-y-1 border-t border-[#C8A575] pt-2.5 font-mono-num text-xs font-bold text-[#1A120B]">
                  <div>+{bath.defPct}% Pertahanan (DEF)</div>
                  <div>+{bath.xpPct}% Bonus XP Pertempuran</div>
                  <div>
                    +{bath.hpRegenPct}% HP &amp; +{bath.cpRegenPct}% CP / giliran
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={disabledFree || !canAfford}
                onClick={() => handleSoak(bath)}
                className="mt-4 w-full rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#0284C7] to-[#0369A1] px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {disabledFree
                  ? 'Sudah Dipakai Hari Ini'
                  : bath.isFreeDaily
                  ? 'Berendam Gratis (Harian)'
                  : `Berendam (${bath.costGold.toLocaleString('id-ID')} G${
                      bath.costTp > 0 ? ` · ${bath.costTp} TP` : ''
                    })`}
              </button>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

// ============================================================
// 2. KEDAI RAMEN SHINOBI MODAL
// ============================================================

export const RamenShopModal: React.FC<FacilityModalProps> = ({
  profile,
  onUpdateProfile,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const life = normalizeVillageLife(profile.villageLife);

  const handleOrderMeal = (meal: RamenMealDef) => {
    const ownedIng = meal.ingredientMaterialId
      ? profile.materials[meal.ingredientMaterialId] ?? 0
      : 0;
    const hasIng = !meal.ingredientMaterialId || ownedIng >= (meal.ingredientCount ?? 1);
    if (profile.gold < meal.costGold || !hasIng) return;

    soundFx.playCoin();
    const nextMaterials = { ...profile.materials };
    if (meal.ingredientMaterialId && meal.ingredientCount) {
      nextMaterials[meal.ingredientMaterialId] = Math.max(
        0,
        (nextMaterials[meal.ingredientMaterialId] ?? 0) - meal.ingredientCount
      );
    }

    let next: NinjaProfile = {
      ...profile,
      gold: profile.gold - meal.costGold,
      materials: nextMaterials,
      villageLife: {
        ...life,
        ramen: {
          mealsEaten: life.ramen.mealsEaten + 1,
          activeBuff: {
            mealId: meal.id,
            name: meal.name,
            remainingBattles: meal.battlesDuration,
            atkPct: meal.atkPct,
            critPct: meal.critPct,
            hpPct: meal.hpPct,
            monsterDmgPct: meal.monsterDmgPct,
            luckBonus: meal.luckBonus,
          },
        },
      },
    };
    next = recordVillageEventGoldSpent(next, meal.costGold);
    onUpdateProfile(next);
    pushToast({
      title: `Menyantap ${meal.name}!`,
      description: `Buff aktif ${meal.battlesDuration} pertempuran · +${meal.atkPct}% ATK, +${meal.critPct}% CRIT, +${meal.hpPct}% HP.`,
      tone: 'sukses',
    });
  };

  return (
    <ModalShell
      title="Kedai Ramen Shinobi"
      subtitle="Santap ramen hangat dan bento pemburu sebelum turun ke medan tempur untuk buff ATK, CRIT, HP, dan Drop Luck."
      onClose={onClose}
      rightSlot={
        <div className="font-mono-num text-xs font-extrabold text-[#FDE047]">
          <AnimatedCounter value={profile.gold} suffix=" Gold" />
        </div>
      }
    >
      {/* Active Meal Status */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#B91C1C] bg-gradient-to-r from-[#FEF2F2] via-[#FFF7ED] to-[#FEF3C7] p-4">
        <div>
          <div className="text-xs font-extrabold text-[#B91C1C]">Buff Hidangan Aktif</div>
          {life.ramen.activeBuff ? (
            <>
              <div className="mt-1 text-sm font-black text-[#1A120B]">
                {life.ramen.activeBuff.name} ·{' '}
                <span className="font-mono-num text-[#15803D]">
                  Sisa {life.ramen.activeBuff.remainingBattles} Pertempuran
                </span>
              </div>
              <div className="mt-1 font-mono-num text-xs font-bold text-[#4E311D]">
                +{life.ramen.activeBuff.atkPct}% ATK · +{life.ramen.activeBuff.critPct}% CRIT · +
                {life.ramen.activeBuff.hpPct}% HP
                {life.ramen.activeBuff.monsterDmgPct > 0
                  ? ` · +${life.ramen.activeBuff.monsterDmgPct}% Dmg Bos`
                  : ''}
                {life.ramen.activeBuff.luckBonus > 0
                  ? ` · +${life.ramen.activeBuff.luckBonus} Luck`
                  : ''}
              </div>
            </>
          ) : (
            <div className="mt-1 text-sm font-bold text-[#5C3A21]">
              Perut masih kosong — pesan semangkuk ramen sebelum berburu!
            </div>
          )}
        </div>
        <div className="font-mono-num text-xs font-bold text-[#7C2D12]">
          Total Mangkuk Dinikmati: {life.ramen.mealsEaten}
        </div>
      </div>

      {/* 6 Ramen / Bento Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RAMEN_MENU_CATALOG.map((meal) => {
          const ingMat = meal.ingredientMaterialId
            ? MATERIAL_BY_ID[meal.ingredientMaterialId]
            : null;
          const ownedIng = meal.ingredientMaterialId
            ? profile.materials[meal.ingredientMaterialId] ?? 0
            : 0;
          const hasIng = !meal.ingredientMaterialId || ownedIng >= (meal.ingredientCount ?? 1);
          const canAfford = profile.gold >= meal.costGold && hasIng;

          return (
            <div
              key={meal.id}
              className="flex flex-col justify-between rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-sm font-black text-[#1A120B]">
                      {meal.name}
                    </div>
                    <div className="text-[11px] font-bold text-[#7C4A22]">{meal.subtitle}</div>
                  </div>
                  <span className="font-mono-num text-[11px] font-extrabold text-[#B91C1C] whitespace-nowrap">
                    {meal.battlesDuration} duel
                  </span>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-snug text-[#4E311D]">
                  {meal.description}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 border-t border-[#C8A575] pt-2 font-mono-num text-[11px] font-extrabold text-[#15803D]">
                  <span>+{meal.atkPct}% ATK</span>
                  <span>+{meal.critPct}% CRIT</span>
                  <span>+{meal.hpPct}% HP</span>
                  {meal.monsterDmgPct > 0 && (
                    <span className="text-[#B91C1C]">+{meal.monsterDmgPct}% Dmg Bos</span>
                  )}
                  {meal.luckBonus > 0 && (
                    <span className="text-[#92400E]">+{meal.luckBonus} Luck</span>
                  )}
                </div>

                {ingMat && meal.ingredientCount && (
                  <div
                    className={`mt-2 font-mono-num text-[11px] font-bold ${
                      hasIng ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    Bahan: {ingMat.name} ({ownedIng}/{meal.ingredientCount})
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={!canAfford}
                onClick={() => handleOrderMeal(meal)}
                className="mt-3 w-full rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] px-3 py-1.5 text-xs font-extrabold text-white hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Pesan · {meal.costGold.toLocaleString('id-ID')} Gold
              </button>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
};

// ============================================================
// 3. KEBUN HERBAL & KOLAM KOI MODAL
// ============================================================

export const GardenKoiModal: React.FC<FacilityModalProps> = ({
  profile,
  onUpdateProfile,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selectedSeedId, setSelectedSeedId] = useState<string>(HERB_SEED_CATALOG[0].id);

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const life = normalizeVillageLife(profile.villageLife, nowMs);
  const selectedSeed: HerbSeedDef =
    HERB_SEED_CATALOG.find((s) => s.id === selectedSeedId) ?? HERB_SEED_CATALOG[0];
  const nextPlotNum = life.garden.unlockedPlots + 1;
  const nextPlotCost = GARDEN_PLOT_UNLOCK_COSTS[nextPlotNum];

  const koiTierMeta = KOI_TIER_CATALOG[life.garden.koiPond.tier] ?? KOI_TIER_CATALOG[0];
  const nextKoiMeta = KOI_TIER_CATALOG[life.garden.koiPond.tier + 1] ?? null;
  const koiElapsedSec = Math.max(
    0,
    Math.floor((nowMs - life.garden.koiPond.lastHarvestAt) / 1000)
  );
  const koiRemainingSec = Math.max(0, koiTierMeta.harvestCooldownSec - koiElapsedSec);
  const koiReady = life.garden.koiPond.lastHarvestAt === 0 || koiRemainingSec <= 0;

  const handlePlant = (plotIndex: number) => {
    if (profile.gold < selectedSeed.costGold) return;
    soundFx.playClick();
    const nextPlots = life.garden.plots.map((p) =>
      p.plotIndex === plotIndex
        ? { ...p, seedId: selectedSeed.id, plantedAt: Date.now(), growthBonusSec: 0 }
        : p
    );
    let next: NinjaProfile = {
      ...profile,
      gold: profile.gold - selectedSeed.costGold,
      villageLife: {
        ...life,
        garden: { ...life.garden, plots: nextPlots },
      },
    };
    next = recordVillageEventGoldSpent(next, selectedSeed.costGold);
    onUpdateProfile(next);
  };

  const handleHarvest = (plotIndex: number) => {
    const plot = life.garden.plots.find((p) => p.plotIndex === plotIndex);
    if (!plot) return;
    const st = getHerbPlotGrowthStatus(plot, nowMs);
    if (!st.ready || !st.seed) return;

    const count =
      st.seed.harvestCountMin +
      Math.floor(Math.random() * (st.seed.harvestCountMax - st.seed.harvestCountMin + 1));
    const cons = CONSUMABLE_BY_ID[st.seed.harvestConsumableId];
    const nextPlots = life.garden.plots.map((p) =>
      p.plotIndex === plotIndex
        ? { ...p, seedId: null, plantedAt: 0, growthBonusSec: 0 }
        : p
    );

    soundFx.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold + st.seed.bonusGold,
      consumables: {
        ...profile.consumables,
        [st.seed.harvestConsumableId]:
          (profile.consumables[st.seed.harvestConsumableId] ?? 0) + count,
      },
      villageLife: {
        ...life,
        garden: {
          ...life.garden,
          plots: nextPlots,
          totalHarvested: life.garden.totalHarvested + 1,
        },
        events: {
          ...life.events,
          progress: {
            ...life.events.progress,
            herbsHarvested: life.events.progress.herbsHarvested + 1,
          },
        },
      },
    });
    pushToast({
      title: `Panen Kebun Herbal!`,
      description: `Memperoleh +${count}x ${cons?.name ?? 'Ramuan'} & +${st.seed.bonusGold} Gold.`,
      tone: 'sukses',
    });
  };

  const handleUnlockPlot = () => {
    if (!nextPlotCost || profile.gold < nextPlotCost) return;
    soundFx.playLevelUp();
    const newPlotIndex = life.garden.unlockedPlots;
    let next: NinjaProfile = {
      ...profile,
      gold: profile.gold - nextPlotCost,
      villageLife: {
        ...life,
        garden: {
          ...life.garden,
          unlockedPlots: life.garden.unlockedPlots + 1,
          plots: [
            ...life.garden.plots,
            { plotIndex: newPlotIndex, seedId: null, plantedAt: 0, growthBonusSec: 0 },
          ],
        },
      },
    };
    next = recordVillageEventGoldSpent(next, nextPlotCost);
    onUpdateProfile(next);
    pushToast({
      title: `Petak Kebun #${newPlotIndex + 1} Terbuka!`,
      description: 'Kapasitas panen ramuan tempur desa bertambah.',
      tone: 'levelup',
    });
  };

  const handleHarvestKoi = () => {
    if (!koiReady) return;
    soundFx.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold + koiTierMeta.harvestGold,
      tp: profile.tp + koiTierMeta.harvestTp,
      villageLife: {
        ...life,
        garden: {
          ...life.garden,
          koiPond: {
            ...life.garden.koiPond,
            lastHarvestAt: Date.now(),
            totalScalesHarvested: life.garden.koiPond.totalScalesHarvested + 1,
          },
        },
        events: {
          ...life.events,
          progress: {
            ...life.events.progress,
            herbsHarvested: life.events.progress.herbsHarvested + 1,
          },
        },
      },
    });
    pushToast({
      title: `Panen Sisik ${koiTierMeta.name}!`,
      description: `+${koiTierMeta.harvestGold.toLocaleString('id-ID')} Gold & +${koiTierMeta.harvestTp} TP.`,
      tone: 'sukses',
    });
  };

  const handleUpgradeKoi = () => {
    if (!nextKoiMeta) return;
    if (profile.gold < nextKoiMeta.upgradeGold || profile.tp < nextKoiMeta.upgradeTp) return;
    soundFx.playLevelUp();
    let next: NinjaProfile = {
      ...profile,
      gold: profile.gold - nextKoiMeta.upgradeGold,
      tp: profile.tp - nextKoiMeta.upgradeTp,
      villageLife: {
        ...life,
        garden: {
          ...life.garden,
          koiPond: {
            ...life.garden.koiPond,
            tier: nextKoiMeta.tier,
          },
        },
      },
    };
    next = recordVillageEventGoldSpent(next, nextKoiMeta.upgradeGold);
    onUpdateProfile(next);
    pushToast({
      title: `Kolam Koi Naik ke ${nextKoiMeta.name}!`,
      description: `Keberuntungan drop permanen meningkat menjadi +${nextKoiMeta.luckBonus} Luck!`,
      tone: 'levelup',
    });
  };

  return (
    <ModalShell
      title="Kebun Herbal & Kolam Koi Desa"
      subtitle="Tanam benih herbal (tumbuh lebih cepat setiap menang duel!) untuk panen ramuan tempur, dan rawat Kolam Koi untuk Luck permanen."
      onClose={onClose}
      rightSlot={
        <div className="flex items-center gap-3 font-mono-num text-xs font-extrabold">
          <span className="text-[#FDE047]">
            <AnimatedCounter value={profile.gold} suffix=" Gold" />
          </span>
          <span className="text-[#7DD3FC]">
            <AnimatedCounter value={profile.tp} suffix=" TP" />
          </span>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: KEBUN HERBAL */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-black text-[#1A120B]">
              Petak Kebun Herbal ({life.garden.unlockedPlots}/6 Petak)
            </h3>
            {nextPlotCost && (
              <button
                type="button"
                disabled={profile.gold < nextPlotCost}
                onClick={handleUnlockPlot}
                className="rounded-lg border-2 border-[#1A120B] bg-[#166534] px-2.5 py-1 text-[11px] font-extrabold text-[#FEF3C7] hover:brightness-110 disabled:opacity-45 cursor-pointer"
              >
                Buka Petak #{nextPlotNum} ({nextPlotCost.toLocaleString('id-ID')} G)
              </button>
            )}
          </div>

          {/* Seed Selector Strip */}
          <div className="rounded-xl border-2 border-[#8A653E] bg-[#F2DFBA] p-2.5">
            <div className="mb-1.5 text-[11px] font-extrabold text-[#4E311D]">
              Pilih Benih Untuk Ditanam (Menang 1 duel = +90 detik tumbuh cepat):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {HERB_SEED_CATALOG.map((seed) => {
                const active = selectedSeed.id === seed.id;
                return (
                  <button
                    key={seed.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedSeedId(seed.id);
                    }}
                    className={`rounded-lg border-2 px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                      active
                        ? 'border-[#1A120B] bg-[#166534] text-[#FEF3C7]'
                        : 'border-[#8A653E] bg-[#FAF0D7] text-[#2B190B] hover:bg-white'
                    }`}
                  >
                    {seed.name.replace('Benih ', '')} ({seed.costGold} G)
                  </button>
                );
              })}
            </div>
            <div className="mt-1.5 text-[11px] font-semibold text-[#5C3A21]">
              {selectedSeed.description}
            </div>
          </div>

          {/* Garden Plots Grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {life.garden.plots.map((plot) => {
              const st = getHerbPlotGrowthStatus(plot, nowMs);
              const cons = st.seed ? CONSUMABLE_BY_ID[st.seed.harvestConsumableId] : null;
              return (
                <div
                  key={plot.plotIndex}
                  className={`rounded-xl border-2 p-3 ${
                    st.ready
                      ? 'border-[#15803D] bg-[#EAF7EE]'
                      : st.seed
                      ? 'border-[#8A653E] bg-[#FAF0D7]'
                      : 'border-dashed border-[#8A653E] bg-[#F5E6C8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#1A120B]">
                      Petak #{plot.plotIndex + 1}
                    </span>
                    <span className="font-mono-num text-[10.5px] font-extrabold text-[#15803D]">
                      {st.ready
                        ? 'SIAP PANEN'
                        : st.seed
                        ? formatDurationId(st.remainingSec)
                        : 'Kosong'}
                    </span>
                  </div>

                  {st.seed ? (
                    <>
                      <div className="mt-1 text-xs font-bold text-[#4E311D]">{st.seed.name}</div>
                      <div className="text-[10.5px] text-[#6B4426]">
                        Hasil: {st.seed.harvestCountMin}–{st.seed.harvestCountMax}x{' '}
                        {cons?.name ?? 'Ramuan'}
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#D9C098]">
                        <div
                          className="h-full bg-[#16A34A] transition-all duration-500"
                          style={{ width: `${st.progressPct}%` }}
                        />
                      </div>
                      <button
                        type="button"
                        disabled={!st.ready}
                        onClick={() => handleHarvest(plot.plotIndex)}
                        className="mt-2.5 w-full rounded-lg border-2 border-[#1A120B] bg-[#166534] py-1 text-xs font-extrabold text-[#FEF3C7] hover:brightness-110 disabled:opacity-45 cursor-pointer"
                      >
                        {st.ready ? 'Panen Sekarang' : `Tumbuh ${st.progressPct}%`}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={profile.gold < selectedSeed.costGold}
                      onClick={() => handlePlant(plot.plotIndex)}
                      className="mt-3 w-full rounded-lg border-2 border-[#1A120B] bg-[#B45309] py-1.5 text-xs font-extrabold text-[#FEF3C7] hover:brightness-110 disabled:opacity-45 cursor-pointer"
                    >
                      Tanam {selectedSeed.name.replace('Benih ', '')} ({selectedSeed.costGold} G)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: KOLAM KOI */}
        <div className="flex flex-col justify-between rounded-xl border-2 border-[#0369A1] bg-gradient-to-b from-[#E0F2FE] to-[#FAF0D7] p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-black text-[#1A120B]">
                Kolam Koi Suci · Tier {koiTierMeta.tier + 1}
              </h3>
              <span className="font-mono-num text-xs font-extrabold text-[#0369A1]">
                +{koiTierMeta.luckBonus} Luck Permanen
              </span>
            </div>
            <div className="mt-1 text-xs font-extrabold text-[#0C4A6E]">{koiTierMeta.name}</div>
            <p className="mt-1 text-xs leading-relaxed text-[#334155]">
              {koiTierMeta.description}
            </p>

            {/* Illustrated Koi Pond Preview */}
            <div className="my-3 overflow-hidden rounded-xl border-2 border-[#1A120B] bg-[#0284C7] p-2 shadow-inner">
              <svg viewBox="0 0 280 120" className="h-28 w-full" aria-hidden="true">
                <ellipse cx="140" cy="60" rx="126" ry="50" fill="#38BDF8" opacity="0.55" />
                <ellipse
                  cx="140"
                  cy="60"
                  rx="98"
                  ry="36"
                  fill="none"
                  stroke="#E0F2FE"
                  strokeWidth="1.8"
                  strokeDasharray="6 6"
                />
                {/* Swimming Koi */}
                <g transform="translate(88, 52)">
                  <ellipse cx="0" cy="0" rx="18" ry="7" fill={koiTierMeta.accentColor} stroke="#1A120B" strokeWidth="2" />
                  <polygon points="-17,0 -27,-7 -25,7" fill={koiTierMeta.accentColor} stroke="#1A120B" strokeWidth="1.6" />
                  <circle cx="10" cy="-2" r="1.8" fill="#1A120B" />
                </g>
                <g transform="translate(185, 72) scale(-1, 1)">
                  <ellipse cx="0" cy="0" rx="16" ry="6.5" fill="#FACC15" stroke="#1A120B" strokeWidth="2" />
                  <polygon points="-15,0 -24,-6 -22,6" fill="#FEF08A" stroke="#1A120B" strokeWidth="1.6" />
                  <circle cx="9" cy="-2" r="1.6" fill="#1A120B" />
                </g>
                {/* Lily Pads */}
                <circle cx="48" cy="84" r="13" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
                <circle cx="228" cy="36" r="11" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
                <circle cx="228" cy="36" r="4.5" fill="#F472B6" />
              </svg>
            </div>

            <div className="rounded-lg border border-[#8A653E] bg-[#FFFDF7] p-3 text-xs space-y-1">
              <div className="flex justify-between font-bold text-[#1A120B]">
                <span>Panen Sisik Koi Berkala:</span>
                <span className="font-mono-num text-[#15803D]">
                  +{koiTierMeta.harvestGold.toLocaleString('id-ID')} G · +{koiTierMeta.harvestTp} TP
                </span>
              </div>
              <div className="flex justify-between text-[11px] font-semibold text-[#5C3A21]">
                <span>Total Panen Sisik Koi:</span>
                <span className="font-mono-num">{life.garden.koiPond.totalScalesHarvested}x</span>
              </div>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <button
              type="button"
              disabled={!koiReady}
              onClick={handleHarvestKoi}
              className="w-full rounded-lg border-2 border-[#1A120B] bg-[#0284C7] py-2 text-xs font-extrabold text-white hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              {koiReady
                ? `Panen Sisik Koi (+${koiTierMeta.harvestGold} G · +${koiTierMeta.harvestTp} TP)`
                : `Siap dalam ${formatDurationId(koiRemainingSec)}`}
            </button>

            {nextKoiMeta ? (
              <button
                type="button"
                disabled={
                  profile.gold < nextKoiMeta.upgradeGold || profile.tp < nextKoiMeta.upgradeTp
                }
                onClick={handleUpgradeKoi}
                className="w-full rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#D97706] to-[#92400E] py-2 text-xs font-extrabold text-[#FEF3C7] hover:brightness-110 disabled:opacity-45 cursor-pointer"
              >
                Tingkatkan ke {nextKoiMeta.name} ({nextKoiMeta.upgradeGold.toLocaleString('id-ID')}{' '}
                G · {nextKoiMeta.upgradeTp} TP)
              </button>
            ) : (
              <div className="text-center text-xs font-extrabold text-[#15803D]">
                Kolam Koi sudah mencapai Tier Maksimal!
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

// ============================================================
// 4. PEDAGANG KELILING & PAPAN EVENT DESA MODAL
// ============================================================

export const MerchantEventModal: React.FC<FacilityModalProps> = ({
  profile,
  onUpdateProfile,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const [activeTab, setActiveTab] = useState<'pedagang' | 'event'>('pedagang');
  const life = normalizeVillageLife(profile.villageLife);

  const offers = getMerchantOffersForSeed(life.merchant.dayKey, life.merchant.refreshCount);
  const restockCost = 650 + life.merchant.refreshCount * 450;
  const activeEvent = getActiveVillageEvent();

  const handleBuyOffer = (offer: TravelingMerchantOffer) => {
    if (life.merchant.purchasedOfferIds.includes(offer.id)) return;
    if (profile.gold < offer.costGold || profile.tp < offer.costTp) return;

    soundFx.playCoin();
    const nextMaterials = { ...profile.materials };
    const nextConsumables = { ...profile.consumables };
    let nextScrolls = profile.secretScrolls ?? 0;
    let nextTp = profile.tp - offer.costTp;

    if (offer.rewardKind === 'material' && offer.itemId) {
      nextMaterials[offer.itemId] = (nextMaterials[offer.itemId] ?? 0) + offer.count;
    } else if (offer.rewardKind === 'consumable' && offer.itemId) {
      nextConsumables[offer.itemId] = (nextConsumables[offer.itemId] ?? 0) + offer.count;
    } else if (offer.rewardKind === 'scroll') {
      nextScrolls += offer.count;
    } else if (offer.rewardKind === 'tp_bundle') {
      nextTp += offer.count;
    }

    let next: NinjaProfile = {
      ...profile,
      gold: profile.gold - offer.costGold,
      tp: nextTp,
      secretScrolls: nextScrolls,
      materials: nextMaterials,
      consumables: nextConsumables,
      villageLife: {
        ...life,
        merchant: {
          ...life.merchant,
          purchasedOfferIds: [...life.merchant.purchasedOfferIds, offer.id],
        },
      },
    };
    next = recordVillageEventGoldSpent(next, offer.costGold);
    onUpdateProfile(next);
    pushToast({
      title: `Dibeli: ${offer.name}`,
      description: 'Barang langka Pedagang Keliling langsung masuk ke tas inventaris.',
      tone: 'sukses',
    });
  };

  const handleRestock = () => {
    if (profile.gold < restockCost) return;
    soundFx.playClick();
    let next: NinjaProfile = {
      ...profile,
      gold: profile.gold - restockCost,
      villageLife: {
        ...life,
        merchant: {
          ...life.merchant,
          refreshCount: life.merchant.refreshCount + 1,
          purchasedOfferIds: [],
        },
      },
    };
    next = recordVillageEventGoldSpent(next, restockCost);
    onUpdateProfile(next);
    pushToast({
      title: 'Stok Pedagang Diperbarui!',
      description: 'Kafilah pedagang membuka peti barang dagangan baru.',
      tone: 'info',
    });
  };

  const handleClaimMilestone = (m: VillageEventMilestone) => {
    const cur = life.events.progress[m.metric] ?? 0;
    if (cur < m.target || life.events.claimedMilestoneIds.includes(m.id)) return;

    soundFx.playLevelUp();
    onUpdateProfile({
      ...profile,
      gold: profile.gold + m.rewardGold,
      tp: profile.tp + m.rewardTp,
      secretScrolls: (profile.secretScrolls ?? 0) + (m.rewardScrolls ?? 0),
      villageLife: {
        ...life,
        events: {
          ...life.events,
          claimedMilestoneIds: [...life.events.claimedMilestoneIds, m.id],
        },
      },
    });
    pushToast({
      title: `Hadiah Event Diklaim!`,
      description: `+${m.rewardGold.toLocaleString('id-ID')} Gold · +${m.rewardTp} TP${
        m.rewardScrolls ? ` · +${m.rewardScrolls} Gulungan Rahasia` : ''
      }`,
      tone: 'levelup',
    });
  };

  const claimableEventCount = activeEvent.milestones.filter(
    (m) =>
      (life.events.progress[m.metric] ?? 0) >= m.target &&
      !life.events.claimedMilestoneIds.includes(m.id)
  ).length;

  return (
    <ModalShell
      title="Alun-Alun Pedagang Keliling & Papan Event Desa"
      subtitle="Stok barang langka berotasi setiap hari dan misi event desa memberikan hadiah Gold, TP, serta Gulungan Rahasia."
      onClose={onClose}
      rightSlot={
        <div className="flex items-center gap-3 font-mono-num text-xs font-extrabold">
          <span className="text-[#FDE047]">
            <AnimatedCounter value={profile.gold} suffix=" Gold" />
          </span>
          <span className="text-[#7DD3FC]">
            <AnimatedCounter value={profile.tp} suffix=" TP" />
          </span>
        </div>
      }
    >
      {/* Clean Segmented Tabs */}
      <div className="mb-4 flex items-center gap-2 border-b-2 border-[#C8A575] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('pedagang')}
          className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
            activeTab === 'pedagang'
              ? 'border-[#1A120B] bg-[#3B2110] text-[#FDE047]'
              : 'border-[#8A653E] bg-[#FAF0D7] text-[#4E311D] hover:bg-white'
          }`}
        >
          <Store className="h-3.5 w-3.5" />
          <span>Pedagang Keliling</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('event')}
          className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
            activeTab === 'event'
              ? 'border-[#1A120B] bg-[#3B2110] text-[#FDE047]'
              : 'border-[#8A653E] bg-[#FAF0D7] text-[#4E311D] hover:bg-white'
          }`}
        >
          <Trophy className="h-3.5 w-3.5" />
          <span>
            Papan Event Desa{claimableEventCount > 0 ? ` (${claimableEventCount} Siap Klaim)` : ''}
          </span>
        </button>
      </div>

      {activeTab === 'pedagang' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#8A653E] bg-[#F2DFBA] px-4 py-2.5 text-xs">
            <div className="font-bold text-[#4E311D]">
              Kafilah Harian · Tanggal {life.merchant.dayKey} · Stok Terbatas 1x per Penawaran
            </div>
            <button
              type="button"
              disabled={profile.gold < restockCost}
              onClick={handleRestock}
              className="rounded-lg border-2 border-[#1A120B] bg-[#B45309] px-3 py-1 text-xs font-extrabold text-[#FEF3C7] hover:brightness-110 disabled:opacity-45 cursor-pointer"
            >
              Putar Stok Baru ({restockCost.toLocaleString('id-ID')} Gold)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => {
              const sold = life.merchant.purchasedOfferIds.includes(offer.id);
              const canAfford = profile.gold >= offer.costGold && profile.tp >= offer.costTp;
              return (
                <div
                  key={offer.id}
                  className={`flex flex-col justify-between rounded-xl border-2 p-3.5 ${
                    sold ? 'border-[#94A3B8] bg-[#E2E8F0]/70 opacity-75' : 'border-[#8A653E] bg-[#FAF0D7]'
                  }`}
                >
                  <div>
                    <div className="text-[10.5px] font-extrabold text-[#92400E]">
                      {offer.rarityLabel}
                    </div>
                    <div className="mt-0.5 font-display text-sm font-black text-[#1A120B]">
                      {offer.name}
                    </div>
                    <p className="mt-1 text-xs text-[#5C3A21]">{offer.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    disabled={sold || !canAfford}
                    onClick={() => handleBuyOffer(offer)}
                    className="mt-3 w-full rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] to-[#921D11] py-1.5 text-xs font-extrabold text-white hover:brightness-110 disabled:opacity-45 cursor-pointer"
                  >
                    {sold
                      ? 'Terjual Habis'
                      : `Beli (${offer.costGold.toLocaleString('id-ID')} G${
                          offer.costTp > 0 ? ` · ${offer.costTp} TP` : ''
                        })`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border-2 border-[#B45309] bg-gradient-to-r from-[#FEF3C7] to-[#FAF0D7] p-4">
            <div className="text-[11px] font-extrabold text-[#B45309]">{activeEvent.subtitle}</div>
            <h3 className="mt-0.5 font-display text-base font-black text-[#1A120B]">
              {activeEvent.title}
            </h3>
            <p className="mt-1 text-xs text-[#4E311D]">{activeEvent.lore}</p>
          </div>

          <div className="space-y-2.5">
            {activeEvent.milestones.map((m) => {
              const cur = life.events.progress[m.metric] ?? 0;
              const pct = Math.min(100, Math.round((cur / m.target) * 100));
              const claimed = life.events.claimedMilestoneIds.includes(m.id);
              const ready = cur >= m.target && !claimed;

              return (
                <div
                  key={m.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 p-3.5 ${
                    claimed
                      ? 'border-[#15803D] bg-[#EAF7EE]'
                      : ready
                      ? 'border-[#D97706] bg-[#FEF3C7]'
                      : 'border-[#8A653E] bg-[#FAF0D7]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs font-black text-[#1A120B]">
                      <span>{m.label}</span>
                      <span className="font-mono-num text-[#7C2D12]">
                        {Math.min(cur, m.target).toLocaleString('id-ID')} /{' '}
                        {m.target.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#D9C098]">
                      <div
                        className="h-full bg-[#D97706] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 font-mono-num text-[11px] font-bold text-[#4E311D]">
                      Hadiah: +{m.rewardGold.toLocaleString('id-ID')} Gold · +{m.rewardTp} TP
                      {m.rewardScrolls ? ` · +${m.rewardScrolls} Gulungan Rahasia` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => handleClaimMilestone(m)}
                    className={`rounded-lg border-2 border-[#1A120B] px-3.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                      claimed
                        ? 'bg-[#166534] text-[#FEF3C7]'
                        : ready
                        ? 'bg-[#DF4937] text-white hover:brightness-110'
                        : 'bg-[#E2D2B5] text-[#6B4426] opacity-60 cursor-not-allowed'
                    }`}
                  >
                    {claimed ? 'Sudah Diklaim' : ready ? 'Klaim Hadiah' : 'Belum Selesai'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ModalShell>
  );
};
