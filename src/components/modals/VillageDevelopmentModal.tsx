import React from 'react';
import {
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  GraduationCap,
  Hammer,
  Landmark,
  Shield,
  Sparkles,
  Store,
} from '../sprites/NinjaSagaIcons';
import { soundFx } from '../../game/sound';
import type { NinjaProfile, VillageFacilityId } from '../../game/types';
import {
  VILLAGE_FACILITIES,
  VILLAGE_PROSPERITY_TIERS,
  computeVillageBonuses,
  getFacilityUpgradeCost,
  getVillageProsperityTier,
  normalizeVillageDev,
} from '../../game/villageEconomySystem';
import { ModalShell } from '../ui/ModalShell';
import { ImpactButton, MotionCard, useVfx } from '../vfx';

interface VillageDevelopmentModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onClose: () => void;
}

const FACILITY_ICONS: Record<
  VillageFacilityId,
  React.ComponentType<{ className?: string }>
> = {
  gerbang: Shield,
  pasar: Store,
  akademi: GraduationCap,
  bengkel: Hammer,
  kuil: Sparkles,
};

export const VillageDevelopmentModal: React.FC<VillageDevelopmentModalProps> = ({
  profile,
  onUpdateProfile,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const dev = normalizeVillageDev(profile.villageDev);
  const tierInfo = getVillageProsperityTier(dev);
  const bonuses = computeVillageBonuses(profile);

  const nextTierProgressPct = tierInfo.next
    ? Math.min(
        100,
        Math.round(
          ((tierInfo.totalLevel - tierInfo.current.minTotalLevels) /
            Math.max(1, tierInfo.next.minTotalLevels - tierInfo.current.minTotalLevels)) *
            100
        )
      )
    : 100;

  const handleDonateFacility = (facilityId: VillageFacilityId) => {
    const def = VILLAGE_FACILITIES.find((f) => f.id === facilityId);
    if (!def) return;
    const currentLv = dev.facilities[facilityId];
    if (currentLv >= def.maxLevel) return;

    const cost = getFacilityUpgradeCost(facilityId, currentLv);
    if (profile.gold < cost.gold || profile.tp < cost.tp) {
      soundFx.playError();
      pushToast({
        title: 'Sumber Daya Tidak Cukup',
        description: `Butuh ${cost.gold.toLocaleString('id-ID')} Gold & ${cost.tp} TP untuk meningkatkan ${def.shortName}.`,
        tone: 'gagal',
      });
      return;
    }

    const prevTier = tierInfo.current.tier;
    const nextDev = {
      facilities: {
        ...dev.facilities,
        [facilityId]: currentLv + 1,
      },
      totalGoldDonated: dev.totalGoldDonated + cost.gold,
      totalTpDonated: dev.totalTpDonated + cost.tp,
    };
    const nextTier = getVillageProsperityTier(nextDev).current;

    onUpdateProfile({
      ...profile,
      gold: profile.gold - cost.gold,
      tp: profile.tp - cost.tp,
      villageDev: nextDev,
    });

    if (nextTier.tier > prevTier) {
      soundFx.playLevelUp();
      pushToast({
        title: `Desa Naik ke Tier ${nextTier.tier}: ${nextTier.name}!`,
        description: `Visual peta Desa Shinobi kini berkembang: ${nextTier.visualUnlocks.join(' · ')}.`,
        tone: 'levelup',
      });
    } else {
      soundFx.playCoin();
      pushToast({
        title: `${def.name} Lv.${currentLv + 1}`,
        description: `Donasi berhasil! Bonus permanen ${def.shortName} langsung aktif.`,
        tone: 'sukses',
      });
    }
  };

  return (
    <ModalShell
      title="Pembangunan & Donasi Desa Shinobi"
      subtitle="Sumbangkan Gold dan TP untuk meningkatkan 5 fasilitas desa, membuka diskon & bonus permanen, serta mengubah tampilan peta Desa Shinobi secara visual."
      emblem={<Landmark className="h-5 w-5 stroke-[2.5]" />}
      onClose={onClose}
      maxWidthClass="max-w-5xl"
      rightSlot={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num text-xs font-extrabold">
          <span className="inline-flex items-center gap-1 text-[#FACC15]">
            <Coins className="h-3.5 w-3.5" />
            {profile.gold.toLocaleString('id-ID')} Gold
          </span>
          <span aria-hidden="true" className="text-[#C8A575]">
            ·
          </span>
          <span className="text-[#7DD3FC]">{profile.tp.toLocaleString('id-ID')} TP</span>
        </div>
      }
    >
      <div className="space-y-4">
        {/* TOP PROSPERITY SUMMARY & ACTIVE BONUSES */}
        <div className="rounded-xl border-2 border-[#4A2B13] bg-[#1C1410] p-4 text-[#FFF7E6]">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-extrabold">
                <span
                  className="inline-flex items-center gap-1"
                  style={{ color: tierInfo.current.accentColor === '#78716C' ? '#FDE047' : tierInfo.current.accentColor }}
                >
                  <Crown className="h-4 w-4 text-[#FACC15]" />
                  Tingkat Kemakmuran Tier {tierInfo.current.tier} / 5
                </span>
                <span aria-hidden="true" className="text-[#8A653E]">
                  ·
                </span>
                <span className="font-mono-num text-[#86EFAC]">
                  Total Fasilitas Lv.{tierInfo.totalLevel}/{tierInfo.maxTotalLevel}
                </span>
              </div>
              <h3 className="mt-1 font-display text-xl font-extrabold text-[#FFE56B]">
                {tierInfo.current.name}
              </h3>
              <p className="mt-0.5 text-xs text-[#E7CFA7]">{tierInfo.current.subtitle}</p>
            </div>

            <div className="shrink-0 rounded-lg border border-[#7C5230] bg-[#2D1A0E] px-3.5 py-2 text-right font-mono-num">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#C8A575]">
                Total Donasi Desa
              </div>
              <div className="mt-0.5 text-xs font-extrabold text-[#FACC15]">
                {dev.totalGoldDonated.toLocaleString('id-ID')} Gold
              </div>
              <div className="text-xs font-extrabold text-[#7DD3FC]">
                {dev.totalTpDonated.toLocaleString('id-ID')} TP
              </div>
            </div>
          </div>

          {/* Progress bar to next Prosperity Tier */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#E7CFA7]">
              <span>
                {tierInfo.next
                  ? `Menuju Tier ${tierInfo.next.tier} (${tierInfo.next.name})`
                  : 'Kemakmuran Puncak Tercapai!'}
              </span>
              <span className="font-mono-num text-[#FDE047]">
                {tierInfo.next
                  ? `${tierInfo.totalLevel} / ${tierInfo.next.minTotalLevels} Lv Fasilitas`
                  : `${tierInfo.totalLevel} / 50 Lv`}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full border border-[#5C3A21] bg-[#2C1709]">
              <div
                className="h-full bg-gradient-to-r from-[#D97706] via-[#FACC15] to-[#86EFAC] transition-all duration-300"
                style={{ width: `${Math.max(4, nextTierProgressPct)}%` }}
              />
            </div>
          </div>

          {/* Clean Active Bonuses Grid */}
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#5C3A21] pt-3 font-mono-num text-[11px] font-bold sm:grid-cols-3 md:grid-cols-6">
            <div>
              <div className="text-[#C8A575]">HP &amp; DEF</div>
              <div className="text-[#86EFAC]">+{bonuses.hpPct}%</div>
            </div>
            <div>
              <div className="text-[#C8A575]">Serangan ATK</div>
              <div className="text-[#FCA5A5]">+{bonuses.atkPct}%</div>
            </div>
            <div>
              <div className="text-[#C8A575]">CP &amp; CRIT</div>
              <div className="text-[#7DD3FC]">
                +{bonuses.cpPct}% · +{bonuses.critPct}%
              </div>
            </div>
            <div>
              <div className="text-[#C8A575]">Diskon Toko</div>
              <div className="text-[#FDE047]">-{bonuses.shopDiscountPct}% Gold</div>
            </div>
            <div>
              <div className="text-[#C8A575]">Diskon Jurus / Tempa</div>
              <div className="text-[#FDBA74]">
                -{bonuses.jutsuTpDiscountPct}% TP / -{bonuses.forgeDiscountPct}%
              </div>
            </div>
            <div>
              <div className="text-[#C8A575]">Misi &amp; Idle</div>
              <div className="text-[#C4B5FD]">
                +{bonuses.missionGoldPct}% G · +{bonuses.missionXpTpPct}% XP/TP
              </div>
            </div>
          </div>
        </div>

        {/* MAP VISUAL EVOLUTION MILESTONES */}
        <div className="rounded-xl border border-[#8A653E] bg-[#FAF0D7] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C8A575] pb-2">
            <h4 className="inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-[#1A120B]">
              <Flame className="h-4 w-4 text-[#D97706]" />
              Evolusi Visual Peta Desa (Terlihat Langsung di Peta Utama)
            </h4>
            <span className="font-mono-num text-[11px] font-bold text-[#5C3A21]">
              Tier Aktif: {tierInfo.current.tier} / 5
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-5">
            {VILLAGE_PROSPERITY_TIERS.map((t) => {
              const reached = tierInfo.totalLevel >= t.minTotalLevels;
              return (
                <div
                  key={t.tier}
                  className={`rounded-lg border px-2.5 py-2 text-[11px] ${
                    reached
                      ? 'border-[#15803D]/55 bg-[#F0FDF4] text-[#14532D]'
                      : 'border-[#B89468] bg-[#EFE3C8] text-[#5C3A21]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-extrabold">
                    <span>Tier {t.tier}</span>
                    {reached ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                    ) : (
                      <span className="font-mono-num text-[10px]">Lv.{t.minTotalLevels}</span>
                    )}
                  </div>
                  <div className="mt-0.5 font-bold text-[#1A120B] truncate">{t.name}</div>
                  <div className="mt-1 text-[10px] leading-snug opacity-90">
                    {t.visualUnlocks[0]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5 FACILITY DONATION CARDS */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {VILLAGE_FACILITIES.map((fac, idx) => {
            const Icon = FACILITY_ICONS[fac.id];
            const lv = dev.facilities[fac.id];
            const isMax = lv >= fac.maxLevel;
            const cost = getFacilityUpgradeCost(fac.id, lv);
            const canAfford = !isMax && profile.gold >= cost.gold && profile.tp >= cost.tp;
            const pct = Math.round((lv / fac.maxLevel) * 100);

            return (
              <MotionCard
                key={fac.id}
                index={idx}
                className={`rounded-xl border p-3.5 ${
                  isMax
                    ? 'border-[#15803D]/60 bg-[#F0FDF4]'
                    : 'border-[#8A653E] bg-[#FAF0D7]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-[#1A120B] text-white shadow-xs"
                      style={{ backgroundColor: fac.accentColor }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs font-extrabold">
                        <span className="font-display text-sm text-[#1A120B]">{fac.name}</span>
                        <span className="font-mono-num text-[#9A3412]">
                          Lv.{lv}/{fac.maxLevel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#4A2E16]">
                        {fac.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Facility Level Progress Bar */}
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#DFC496]">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${Math.max(lv > 0 ? 8 : 0, pct)}%`,
                      backgroundColor: fac.accentColor,
                    }}
                  />
                </div>

                <div className="mt-2 space-y-1 text-[11px]">
                  <div className="font-bold text-[#15803D]">Manfaat: {fac.perLevelSummary}</div>
                  <div className="text-[#5C3A21]">Visual Peta: {fac.mapVisualNote}</div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#C8A575] pt-2.5">
                  {isMax ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#15803D]">
                      <CheckCircle2 className="h-4 w-4" />
                      Fasilitas Maksimal (Lv.{fac.maxLevel})
                    </span>
                  ) : (
                    <>
                      <div className="font-mono-num text-xs font-extrabold text-[#3A2315]">
                        <span
                          className={
                            profile.gold >= cost.gold ? 'text-[#B45309]' : 'text-[#DC2626]'
                          }
                        >
                          {cost.gold.toLocaleString('id-ID')} Gold
                        </span>
                        <span className="mx-1.5 text-[#8A653E]">+</span>
                        <span
                          className={profile.tp >= cost.tp ? 'text-[#1D4ED8]' : 'text-[#DC2626]'}
                        >
                          {cost.tp} TP
                        </span>
                      </div>

                      <ImpactButton
                        theme="emas"
                        disabled={!canAfford}
                        onClick={() => handleDonateFacility(fac.id)}
                        className="px-3.5 py-1.5 text-xs whitespace-nowrap"
                      >
                        Donasi Lv.{lv + 1}
                      </ImpactButton>
                    </>
                  )}
                </div>
              </MotionCard>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
};
