import React, { useEffect, useMemo, useState } from 'react';
import { Check, Eye, Hammer, ShieldCheck, Sparkles, Swords } from '../sprites/NinjaSagaIcons';
import {
  BLOODLINE_BY_ID,
  MATERIAL_BY_ID,
  MATERIAL_CATALOG,
} from '../../game/catalog';
import { SLOT_LABELS, getEquippedGearPassiveBonuses } from '../../game/customEquipmentSystem';
import { computeNinjaStats, resolvePlayerEquipmentVisuals } from '../../game/engine';
import {
  getBulkEquipmentEnhanceCost,
  getEnhancedEquipmentStats,
  getEquipmentEnhanceVisualTier,
  getEquipmentPlusLevel,
} from '../../game/reincarnationSystem';
import { soundFx } from '../../game/sound';
import type { EquipmentDef, MaterialDef, NinjaProfile } from '../../game/types';
import {
  MAX_EQUIPMENT_QUALITY_TIER,
  applyForgeGoldDiscount,
  getEquipmentQualityMeta,
  getEquipmentQualityTier,
  getEquipmentQualityUpgradeCost,
} from '../../game/villageEconomySystem';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { MaterialItemIcon } from '../sprites/MaterialItemIcon';
import { ShinobiSprite } from '../sprites/ShinobiSprite';

/* ─────────────────────────────────────────────────────────────────────────── *
 *  CLASSIC NINJA SAGA FORGE PRIMITIVES (Faithful to classic Blacksmith UI)
 * ─────────────────────────────────────────────────────────────────────────── */

export const ClassicGoldCoin: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <circle cx="12" cy="12" r="10.5" fill="#FACC15" stroke="#3F2108" strokeWidth="2" />
    <circle cx="12" cy="12" r="7.2" fill="#EAB308" stroke="#92400E" strokeWidth="1.2" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill="#78350F" stroke="#FEF08A" strokeWidth="1" />
    <path d="M6.5 7.5C8 5.5 10.5 4.8 13.5 5" stroke="#FEF9C3" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const MagatamaBeadIcon: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 24,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    aria-hidden="true"
    className="shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]"
  >
    {/* Classic curved comma-shaped Ninja Saga Magatama jewel */}
    <path
      d="M15.2 3.2C9.5 3.2 5.2 7.2 5.2 12.6C5.2 17.8 9.2 21.8 14.3 23.6C17.4 24.7 21.1 24.5 22.4 22.8C23.5 21.3 22.2 19.3 19.6 18.8C16.7 18.2 14.8 16.5 15.1 14.2C15.4 11.9 18.4 12.2 20.6 10.4C22.4 8.9 22.2 5.6 19.6 4.1C18.3 3.4 16.8 3.2 15.2 3.2Z"
      fill={color}
      stroke="#1A0E06"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {/* Inner glossy highlight */}
    <path
      d="M13.8 6.1C10.5 6.4 8.4 8.9 8.5 12.1"
      stroke="#FFFFFF"
      strokeOpacity="0.72"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Traditional Magatama eyelet hole */}
    <circle cx="14.6" cy="9.4" r="2.1" fill="#1A0E06" fillOpacity="0.65" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="0.9" />
  </svg>
);

export const ClassicForgeArrow: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    aria-hidden="true"
    className="shrink-0 drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]"
  >
    <path
      d="M4 10.5H15V5.5L24.5 14L15 22.5V17.5H4V10.5Z"
      fill="#FACC15"
      stroke="#2B1506"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M6.5 12.2H15.8V9.2L20.5 13.4" stroke="#FEF9C3" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const ClassicForgeItemTile: React.FC<{
  eq: EquipmentDef;
  plusLevel?: number;
  boxSize?: 'sm' | 'md' | 'lg';
  showLevel?: boolean;
}> = React.memo(({ eq, plusLevel = 0, boxSize = 'md', showLevel = true }) => {
  const isGold = eq.bgTier !== 'putih';

  const dimClass =
    boxSize === 'lg'
      ? 'h-[82px] w-[82px]'
      : boxSize === 'sm'
      ? 'h-[54px] w-[54px]'
      : 'h-[66px] w-[66px]';
  const iconPx = boxSize === 'lg' ? 56 : boxSize === 'sm' ? 36 : 46;

  return (
    <div
      className={`relative flex ${dimClass} shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-[#7CC7F0] bg-[#102638] p-[3px] shadow-[0_0_0_2px_#1A0E06,inset_0_0_10px_rgba(124,199,240,0.45)]`}
    >
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-[5px] border border-[#1E3A52] ${
          isGold
            ? 'bg-[radial-gradient(circle_at_50%_38%,#FFFAD1_0%,#F5C645_55%,#C78114_100%)]'
            : 'bg-[radial-gradient(circle_at_50%_38%,#FFFFFF_0%,#E6F4FC_58%,#B2D7EC_100%)]'
        }`}
      >
        <EquipmentItemIcon equipment={eq} plusLevel={plusLevel} size={iconPx} />
      </div>

      {showLevel && (
        <span
          className="pointer-events-none absolute left-1 top-0.5 font-mono-num text-[10px] font-black leading-none text-[#FDE047]"
          style={{ textShadow: '1px 1px 0 #1A0E06, -1px -1px 0 #1A0E06, 1px -1px 0 #1A0E06, -1px 1px 0 #1A0E06' }}
        >
          Lv.{eq.minLevel}
        </span>
      )}

      {plusLevel > 0 && (
        <span
          className="pointer-events-none absolute bottom-0.5 right-1 font-mono-num text-[10px] font-black leading-none text-[#FEF08A]"
          style={{ textShadow: '1px 1px 0 #1A0E06, -1px -1px 0 #1A0E06' }}
        >
          +{plusLevel}
        </span>
      )}
    </div>
  );
});
ClassicForgeItemTile.displayName = 'ClassicForgeItemTile';

function isClassicBossRecipe(eq: EquipmentDef): boolean {
  return Boolean(
    eq.craftRecipe?.some((r) => MATERIAL_BY_ID[r.materialId]?.isClassicHuntMaterial)
  );
}

function isMythicBossRecipe(eq: EquipmentDef): boolean {
  return Boolean(
    eq.craftRecipe?.some((r) => MATERIAL_BY_ID[r.materialId]?.isMythicBossMaterial)
  );
}

function getPrimaryStatBadge(eq: EquipmentDef): { label: string; colorClass: string } {
  if (eq.bonusDamage > 0) {
    return { label: `ATK +${eq.bonusDamage}`, colorClass: 'text-[#F87171]' };
  }
  if (eq.bonusMaxHp > 0) {
    return { label: `HP +${eq.bonusMaxHp}`, colorClass: 'text-[#86EFAC]' };
  }
  return { label: `CP +${eq.bonusMaxCp}`, colorClass: 'text-[#7DD3FC]' };
}

/* ─────────────────────────────────────────────────────────────────────────── *
 *  CLASSIC 2-COLUMN FORGING WORKBENCH (Recipe List Left + Anvil Right)
 * ─────────────────────────────────────────────────────────────────────────── */

export interface ClassicForgeWorkbenchProps {
  profile: NinjaProfile;
  recipes: EquipmentDef[];
  onCraft: (eq: EquipmentDef) => void;
  onEquip: (eq: EquipmentDef) => void;
  defaultSourceFilter?: 'all' | 'mythic_jp' | 'classic_ns' | 'original';
  bannerIconUrl?: string;
  headerTitle?: string;
  headerSubtitle?: string;
}

export const ClassicForgeWorkbench: React.FC<ClassicForgeWorkbenchProps> = ({
  profile,
  recipes,
  onCraft,
  onEquip,
  defaultSourceFilter = 'all',
  bannerIconUrl,
  headerTitle = 'Tungku Tempa Klasik Ninja Saga',
  headerSubtitle = 'Pilih resep di sisi kiri, periksa bahan Magatama & stat perbandingan, lalu tempa langsung di paron.',
}) => {
  const [slotFilter, setSlotFilter] = useState<'semua' | 'senjata' | 'badan' | 'aksesori'>('semua');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'mythic_jp' | 'classic_ns' | 'original'>(
    defaultSourceFilter
  );
  const [onlyReady, setOnlyReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(recipes[0]?.id ?? '');
  const [rightMode, setRightMode] = useState<'forge' | 'tryon'>('forge');
  const [previewPose, setPreviewPose] = useState<'idle' | 'run' | 'attack'>('idle');
  const [forgeFlashId, setForgeFlashId] = useState<string | null>(null);

  const mythicCount = useMemo(
    () => recipes.filter(isMythicBossRecipe).length,
    [recipes]
  );
  const classicCount = useMemo(
    () => recipes.filter(isClassicBossRecipe).length,
    [recipes]
  );
  const originalCount = recipes.length - classicCount - mythicCount;

  const filteredRecipes = useMemo(() => {
    return recipes.filter((eq) => {
      if (slotFilter !== 'semua' && eq.slot !== slotFilter) return false;
      if (sourceFilter === 'mythic_jp' && !isMythicBossRecipe(eq)) return false;
      if (sourceFilter === 'classic_ns' && !isClassicBossRecipe(eq)) return false;
      if (sourceFilter === 'original' && (isClassicBossRecipe(eq) || isMythicBossRecipe(eq))) {
        return false;
      }
      if (onlyReady) {
        const owned = profile.ownedEquipmentIds.includes(eq.id);
        const recipe = eq.craftRecipe ?? [];
        const hasMats = recipe.every(
          (r) => (profile.materials[r.materialId] ?? 0) >= r.count
        );
        const canCraft =
          !owned &&
          profile.level >= eq.minLevel &&
          profile.gold >= eq.priceGold &&
          hasMats;
        if (!canCraft) return false;
      }
      return true;
    });
  }, [recipes, slotFilter, sourceFilter, onlyReady, profile]);

  useEffect(() => {
    if (
      filteredRecipes.length > 0 &&
      !filteredRecipes.some((r) => r.id === selectedId)
    ) {
      setSelectedId(filteredRecipes[0].id);
    }
  }, [filteredRecipes, selectedId]);

  const selectedEq = useMemo(
    () =>
      filteredRecipes.find((r) => r.id === selectedId) ??
      filteredRecipes[0] ??
      recipes[0] ??
      null,
    [filteredRecipes, selectedId, recipes]
  );

  const virtualProfile: NinjaProfile = useMemo(() => {
    if (!selectedEq) return profile;
    return {
      ...profile,
      equipped: {
        ...profile.equipped,
        [selectedEq.slot]: selectedEq.id,
      },
    };
  }, [profile, selectedEq]);

  const baseStats = useMemo(() => computeNinjaStats(profile), [profile]);
  const previewStats = useMemo(() => computeNinjaStats(virtualProfile), [virtualProfile]);
  const previewVisuals = useMemo(
    () => resolvePlayerEquipmentVisuals(virtualProfile),
    [virtualProfile]
  );
  const previewPassives = useMemo(
    () => getEquippedGearPassiveBonuses(virtualProfile),
    [virtualProfile]
  );
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;

  // Relevant materials shown in the classic Ninja Saga bottom stock strip
  const stockMaterials: MaterialDef[] = useMemo(() => {
    const usedIds = new Set<string>();
    for (const eq of recipes) {
      for (const req of eq.craftRecipe ?? []) {
        usedIds.add(req.materialId);
      }
    }
    return MATERIAL_CATALOG.filter(
      (m) => !m.partSlot && !m.isClassicTrophy && usedIds.has(m.id)
    );
  }, [recipes]);

  const triggerCraft = (eq: EquipmentDef) => {
    onCraft(eq);
    setForgeFlashId(eq.id);
    window.setTimeout(() => {
      setForgeFlashId((cur) => (cur === eq.id ? null : cur));
    }, 650);
  };

  const statCompareRows = [
    { label: 'ATK', base: baseStats.attack, next: previewStats.attack, suffix: '' },
    { label: 'HP', base: baseStats.maxHp, next: previewStats.maxHp, suffix: '' },
    { label: 'CP', base: baseStats.maxCp, next: previewStats.maxCp, suffix: '' },
    { label: 'DEF', base: baseStats.defense, next: previewStats.defense, suffix: '' },
    { label: 'CRIT', base: baseStats.critChance, next: previewStats.critChance, suffix: '%' },
    { label: 'Hindar', base: baseStats.dodgeChance, next: previewStats.dodgeChance, suffix: '%' },
    { label: 'SPD', base: baseStats.speed, next: previewStats.speed, suffix: '' },
  ];

  const selectedOwned = selectedEq ? profile.ownedEquipmentIds.includes(selectedEq.id) : false;
  const selectedEquipped = selectedEq
    ? profile.equipped[selectedEq.slot] === selectedEq.id
    : false;
  const selectedRecipe = selectedEq?.craftRecipe ?? [];
  const selectedHasMats = selectedRecipe.every(
    (r) => (profile.materials[r.materialId] ?? 0) >= r.count
  );
  const selectedMeetsLv = selectedEq ? profile.level >= selectedEq.minLevel : false;
  const selectedAffordsGold = selectedEq ? profile.gold >= selectedEq.priceGold : false;
  const selectedCanCraft =
    Boolean(selectedEq) &&
    !selectedOwned &&
    selectedMeetsLv &&
    selectedAffordsGold &&
    selectedHasMats;

  return (
    <div className="rounded-xl border-2 border-[#231308] bg-gradient-to-b from-[#CFA972] via-[#BE9358] to-[#A67B43] p-3 text-[#FEF3C7] shadow-[inset_0_1px_0_rgba(255,244,218,0.65),0_6px_18px_rgba(0,0,0,0.28)]">
      {/* Classic Wooden Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border-2 border-[#3C2210] bg-gradient-to-b from-[#4B2C16] to-[#2C180B] px-3.5 py-2.5 shadow-inner">
        <div className="flex min-w-0 items-center gap-2.5">
          {bannerIconUrl ? (
            <img
              src={bannerIconUrl}
              alt="Ikon Tempa"
              className="h-8 w-8 shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
              draggable={false}
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#F59E0B]/70 bg-[#1B0F07] text-[#FDE047]">
              <Hammer className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="truncate font-display text-sm font-extrabold tracking-wide text-[#FDE047]">
              {headerTitle}
            </h3>
            <p className="truncate text-[11px] text-[#E9D5B3]">{headerSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-[#7C542B] bg-[#1A0F07] px-2.5 py-1">
          <ClassicGoldCoin size={16} />
          <span className="font-mono-num text-xs font-extrabold text-[#FDE047] whitespace-nowrap">
            {profile.gold.toLocaleString('id-ID')} Gold
          </span>
        </div>
      </div>

      {/* Compact Classic Filter Rail */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#5B391D] bg-[#3B2312]/90 px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'semua', label: `Semua (${recipes.length})` },
              { id: 'badan', label: `Armor (${recipes.filter((r) => r.slot === 'badan').length})` },
              { id: 'senjata', label: `Senjata (${recipes.filter((r) => r.slot === 'senjata').length})` },
              { id: 'aksesori', label: `Back Item (${recipes.filter((r) => r.slot === 'aksesori').length})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                soundFx.playClick();
                setSlotFilter(f.id);
              }}
              className={`rounded border px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                slotFilter === f.id
                  ? 'border-[#FACC15] bg-[#1B0F07] text-[#FDE047]'
                  : 'border-[#7A532E] bg-[#52321A] text-[#F5E6C8] hover:bg-[#663F21]'
              }`}
            >
              {f.label}
            </button>
          ))}

          <span className="mx-0.5 text-[#9C7044]">|</span>

          {(
            [
              { id: 'all', label: `Semua (${recipes.length})` },
              { id: 'mythic_jp', label: `Mitologi (${mythicCount})` },
              { id: 'classic_ns', label: `Bos Klasik (${classicCount})` },
              { id: 'original', label: `Monster Desa (${originalCount})` },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                soundFx.playClick();
                setSourceFilter(s.id);
              }}
              className={`rounded border px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                sourceFilter === s.id
                  ? 'border-[#7CC7F0] bg-[#102638] text-[#BAE6FD]'
                  : 'border-[#7A532E] bg-[#52321A] text-[#F5E6C8] hover:bg-[#663F21]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            soundFx.playClick();
            setOnlyReady((v) => !v);
          }}
          className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
            onlyReady
              ? 'border-[#4ADE80] bg-[#14532D] text-[#BBF7D0]'
              : 'border-[#7A532E] bg-[#2B1A0E] text-[#E9D5B3] hover:bg-[#3F2615]'
          }`}
        >
          <Check className="h-3 w-3 shrink-0" />
          Siap Tempa Saja
        </button>
      </div>

      {/* Main 2-Column Classic Ninja Saga Forging Area */}
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* LEFT COLUMN: Scrollable Classic Recipe List */}
        <div className="flex flex-col rounded-lg border-2 border-[#231308] bg-[#1F1208] p-2 shadow-inner lg:col-span-5">
          <div className="mb-1.5 flex items-center justify-between px-1.5 text-[11px] font-bold text-[#D9BC8C]">
            <span>Daftar Resep Tempa</span>
            <span className="font-mono-num text-[#FDE047]">
              {filteredRecipes.length} item
            </span>
          </div>

          {filteredRecipes.length === 0 ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center rounded-md border border-[#5B391D] bg-[#2B1A0E] px-4 py-8 text-center">
              <p className="text-xs font-bold text-[#F5E6C8]">
                Tidak ada resep yang cocok dengan filter ini.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSlotFilter('semua');
                  setSourceFilter('all');
                  setOnlyReady(false);
                }}
                className="mt-2.5 rounded border border-[#FACC15] bg-[#4B2C16] px-3 py-1 text-[11px] font-extrabold text-[#FDE047] hover:brightness-110 cursor-pointer"
              >
                Tampilkan Semua Resep
              </button>
            </div>
          ) : (
            <div className="max-h-[540px] space-y-1.5 overflow-y-auto pr-1">
              {filteredRecipes.map((eq) => {
                const isSelected = selectedEq?.id === eq.id;
                const owned = profile.ownedEquipmentIds.includes(eq.id);
                const equipped = profile.equipped[eq.slot] === eq.id;
                const recipe = eq.craftRecipe ?? [];
                const hasMats = recipe.every(
                  (r) => (profile.materials[r.materialId] ?? 0) >= r.count
                );
                const meetsLv = profile.level >= eq.minLevel;
                const canCraft =
                  !owned && meetsLv && profile.gold >= eq.priceGold && hasMats;
                const primaryStat = getPrimaryStatBadge(eq);
                const isClassic = isClassicBossRecipe(eq);
                const isMythic = isMythicBossRecipe(eq);

                return (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedId(eq.id);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg border-2 p-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#FACC15] bg-gradient-to-r from-[#4C2D17] via-[#3E2411] to-[#2F1A0C] shadow-[inset_0_0_0_1px_rgba(250,204,21,0.35)]'
                        : 'border-[#4B2D18] bg-[#2B1A0E] hover:border-[#8B6234] hover:bg-[#362011]'
                    }`}
                  >
                    <ClassicForgeItemTile
                      eq={eq}
                      plusLevel={owned ? getEquipmentPlusLevel(profile, eq.id) : 0}
                      boxSize="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`truncate font-display text-xs font-extrabold ${
                            isSelected ? 'text-[#FDE047]' : 'text-[#FEF3C7]'
                          }`}
                        >
                          {eq.name}
                        </span>
                        <span
                          className={`shrink-0 font-mono-num text-[11px] font-extrabold ${primaryStat.colorClass}`}
                        >
                          {primaryStat.label}
                        </span>
                      </div>

                      <div className="mt-0.5 flex flex-wrap items-center justify-between gap-1 text-[10px]">
                        <span className="text-[#D4B483]">
                          {SLOT_LABELS[eq.slot]} · {isMythic ? 'Mitologi' : isClassic ? 'Klasik' : 'Desa'}
                        </span>
                        {equipped ? (
                          <span className="font-extrabold text-[#7DD3FC]">Terpasang</span>
                        ) : owned ? (
                          <span className="font-extrabold text-[#4ADE80]">Dimiliki</span>
                        ) : canCraft ? (
                          <span className="font-extrabold text-[#4ADE80]">Siap Tempa</span>
                        ) : !meetsLv ? (
                          <span className="font-bold text-[#FCA5A5]">
                            Butuh Lv.{eq.minLevel}
                          </span>
                        ) : (
                          <span className="font-mono-num font-bold text-[#FDBA74]">
                            {eq.priceGold.toLocaleString('id-ID')}G
                          </span>
                        )}
                      </div>

                      {/* Mini Material Readiness Indicators */}
                      {!owned && recipe.length > 0 && (
                        <div className="mt-1 flex items-center gap-2">
                          {recipe.map((r) => {
                            const mat = MATERIAL_BY_ID[r.materialId];
                            const have = profile.materials[r.materialId] ?? 0;
                            const ok = have >= r.count;
                            return (
                              <span
                                key={r.materialId}
                                className="inline-flex items-center gap-1 font-mono-num text-[10px] font-bold"
                              >
                                <MaterialItemIcon
                                  material={mat}
                                  size={16}
                                />
                                <span className={ok ? 'text-[#4ADE80]' : 'text-[#F87171]'}>
                                  {have}/{r.count}
                                </span>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Classic Ninja Saga Anvil Workbench */}
        <div className="relative flex flex-col justify-between rounded-lg border-2 border-[#231308] bg-[#2B1A0E] p-3.5 shadow-inner lg:col-span-7">
          {forgeFlashId && selectedEq?.id === forgeFlashId && (
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-lg border-2 border-[#FDE047] bg-[#FDE047]/20 transition-opacity duration-500"
              aria-hidden="true"
            />
          )}

          {!selectedEq ? (
            <div className="flex min-h-[320px] items-center justify-center text-xs text-[#E9D5B3]">
              Pilih perlengkapan dari daftar resep di sebelah kiri.
            </div>
          ) : (
            <div className="space-y-3">
              {/* Selected Item Header + View Mode Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5B391D] pb-2.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-bold text-[#D4B483]">
                    <span>{SLOT_LABELS[selectedEq.slot]}</span>
                    <span>·</span>
                    <span>
                      {isMythicBossRecipe(selectedEq)
                        ? 'Pusaka Mitologi Elemen Jepang'
                        : isClassicBossRecipe(selectedEq)
                        ? 'Pusaka Bos Klasik Ninja Saga'
                        : 'Set Monster Pemburu'}
                    </span>
                    {selectedEq.armorSetName && (
                      <>
                        <span>·</span>
                        <span className="text-[#FDE047]">{selectedEq.armorSetName}</span>
                      </>
                    )}
                  </div>
                  <h4 className="mt-0.5 font-display text-lg font-extrabold text-[#FDE047]">
                    {selectedEq.name}
                  </h4>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setRightMode('forge');
                    }}
                    className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                      rightMode === 'forge'
                        ? 'border-[#FACC15] bg-[#1A0F07] text-[#FDE047]'
                        : 'border-[#7A532E] bg-[#462A15] text-[#F5E6C8] hover:bg-[#5B371C]'
                    }`}
                  >
                    <Hammer className="h-3 w-3 shrink-0" />
                    Detail Tempa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setRightMode('tryon');
                    }}
                    className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                      rightMode === 'tryon'
                        ? 'border-[#7CC7F0] bg-[#102638] text-[#BAE6FD]'
                        : 'border-[#7A532E] bg-[#462A15] text-[#F5E6C8] hover:bg-[#5B371C]'
                    }`}
                  >
                    <Eye className="h-3 w-3 shrink-0" />
                    Coba di Karakter
                  </button>
                </div>
              </div>

              {/* TOP STAGE: Either Classic Ninja Saga Icon Progression OR Live Shinobi Try-On */}
              {rightMode === 'forge' ? (
                <div className="rounded-lg border border-[#613C1E] bg-gradient-to-b from-[#3A2313] to-[#26160B] p-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    {/* Classic [Material Source] -> [Forged Gear Tile] Visual */}
                    <div className="flex shrink-0 items-center justify-center gap-2.5">
                      <div className="flex flex-col items-center">
                        <div className="flex h-[68px] w-[68px] flex-col items-center justify-center rounded-lg border-2 border-[#7CC7F0]/75 bg-[#122638] p-1.5 shadow-[0_0_0_2px_#1A0E06]">
                          <div className="flex flex-wrap items-center justify-center gap-1">
                            {selectedRecipe.slice(0, 4).map((r) => (
                              <MaterialItemIcon
                                key={r.materialId}
                                material={MATERIAL_BY_ID[r.materialId]}
                                size={selectedRecipe.length === 1 ? 48 : selectedRecipe.length === 2 ? 26 : 22}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="mt-1 text-[10px] font-bold text-[#D4B483]">
                          Sumber: Buruan
                        </span>
                      </div>

                      <ClassicForgeArrow size={26} />

                      <div className="flex flex-col items-center">
                        <ClassicForgeItemTile
                          eq={selectedEq}
                          plusLevel={
                            selectedOwned
                              ? getEquipmentPlusLevel(profile, selectedEq.id)
                              : 0
                          }
                          boxSize="lg"
                        />
                        <span className="mt-1 text-[10px] font-bold text-[#FDE047]">
                          Hasil Tempa
                        </span>
                      </div>
                    </div>

                    {/* Classic Right-of-Icon Stat + Passive Copy (like b1.jpg) */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono-num text-sm font-extrabold">
                        {selectedEq.bonusDamage > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#F87171]">
                            <Swords className="h-3.5 w-3.5" />
                            +{selectedEq.bonusDamage} ATK
                          </span>
                        )}
                        {selectedEq.bonusMaxHp > 0 && (
                          <span className="text-[#4ADE80]">
                            +{selectedEq.bonusMaxHp} HP
                          </span>
                        )}
                        {selectedEq.bonusMaxCp > 0 && (
                          <span className="text-[#7DD3FC]">
                            +{selectedEq.bonusMaxCp} CP
                          </span>
                        )}
                        {selectedEq.bonusCrit > 0 && (
                          <span className="text-[#FDE047]">
                            +{selectedEq.bonusCrit}% CRIT
                          </span>
                        )}
                        {selectedEq.bonusDodge > 0 && (
                          <span className="text-[#C4B5FD]">
                            +{selectedEq.bonusDodge}% Hindar
                          </span>
                        )}
                        {selectedEq.bonusSpeed > 0 && (
                          <span className="text-[#FDBA74]">
                            +{selectedEq.bonusSpeed} SPD
                          </span>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-[#F5E6C8]">
                        {selectedEq.description}
                      </p>

                      {selectedEq.passiveSkill && (
                        <div className="rounded-md border border-[#C88412] bg-[#1F1208] px-2.5 py-1.5 text-[11px] leading-snug text-[#FEF3C7]">
                          <span className="font-extrabold text-[#FACC15]">
                            <Sparkles className="mr-1 inline h-3 w-3 text-[#FDE047]" />
                            {selectedEq.passiveSkill.name}:
                          </span>{' '}
                          {selectedEq.passiveSkill.description}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#613C1E] bg-gradient-to-b from-[#3A2313] to-[#26160B] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#FDE047]">
                      Pratinjau Karakter Menggunakan {selectedEq.name}
                    </span>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'idle', label: 'Siaga' },
                          { id: 'run', label: 'Lari' },
                          { id: 'attack', label: 'Serang' },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            setPreviewPose(p.id);
                          }}
                          className={`rounded border px-2 py-0.5 text-[10px] font-extrabold cursor-pointer ${
                            previewPose === p.id
                              ? 'border-[#FACC15] bg-[#1A0F07] text-[#FDE047]'
                              : 'border-[#7A532E] bg-[#4A2D17] text-[#F5E6C8]'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-2 flex flex-col items-center justify-center rounded-md border border-[#7C542B] bg-gradient-to-b from-[#DFC496] via-[#D2B07B] to-[#BC955D] py-2.5">
                    <ShinobiSprite
                      appearance={previewVisuals.appearance}
                      bodyEquipmentId={previewVisuals.bodyEquipmentId}
                      element={profile.primaryElement}
                      outfitPrimary={previewVisuals.outfitPrimary}
                      outfitAccent={previewVisuals.outfitAccent}
                      outfitAuraColor={previewVisuals.outfitAuraColor}
                      weaponId={previewVisuals.weaponId}
                      weaponStyle={previewVisuals.weaponStyle}
                      weaponPrimaryColor={previewVisuals.weaponPrimaryColor}
                      weaponAccentColor={previewVisuals.weaponAccentColor}
                      weaponAuraColor={previewVisuals.weaponAuraColor}
                      backStyle={previewVisuals.backStyle}
                      backPrimaryColor={previewVisuals.backPrimaryColor}
                      backAccentColor={previewVisuals.backAccentColor}
                      backAuraColor={previewVisuals.backAuraColor}
                      bloodlineColor={bloodline?.color}
                      reincarnationCount={profile.reincarnation?.count ?? 0}
                      animState={previewPose}
                      size={168}
                    />
                  </div>
                </div>
              )}

              {/* Compact Stat Comparison Grid (vs currently equipped slot) */}
              <div className="rounded-lg border border-[#5B391D] bg-[#21130A] px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold text-[#D4B483]">
                  <span>Perbandingan Stat Jika Dipasang</span>
                  <span className="text-[10px] text-[#FACC15]">
                    Set Bonus: 2-Set (+10% HP, +8% ATK) · 3-Set (+14% vs Monster, +7% CRIT, +10% DEF)
                  </span>
                </div>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5 sm:grid-cols-7 font-mono-num">
                  {statCompareRows.map((row) => {
                    const delta = row.next - row.base;
                    return (
                      <div
                        key={row.label}
                        className="rounded border border-[#4B2D18] bg-[#170D06] px-1.5 py-1 text-center"
                      >
                        <div className="text-[9px] font-bold text-[#C5A477]">
                          {row.label}
                        </div>
                        <div className="text-[11px] font-extrabold text-[#FEF3C7]">
                          {row.next.toLocaleString('id-ID')}
                          {row.suffix}
                        </div>
                        <div
                          className={`text-[9px] font-extrabold ${
                            delta > 0
                              ? 'text-[#4ADE80]'
                              : delta < 0
                              ? 'text-[#F87171]'
                              : 'text-[#8C6D46]'
                          }`}
                        >
                          {delta > 0
                            ? `+${delta}${row.suffix}`
                            : delta < 0
                            ? `${delta}${row.suffix}`
                            : '±0'}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {previewPassives.activeSetBonuses.length > 0 && (
                  <div className="mt-1.5 border-t border-[#4B2D18] pt-1 text-[10px] font-bold text-[#FDE047]">
                    {previewPassives.activeSetBonuses.map((sb) => (
                      <div key={sb.setId}>
                        Aktif · {sb.setName}: {sb.summary}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CLASSIC NINJA SAGA MATERIAL & GOLD REQUIREMENT RACK (#170D06 like b1.jpg) */}
              <div className="rounded-lg border-2 border-[#140A04] bg-[#170D06] p-3 shadow-inner">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3E2411] pb-2">
                  <div className="flex items-center gap-2">
                    <ClassicGoldCoin size={18} />
                    <span
                      className={`font-mono-num text-sm font-extrabold ${
                        selectedAffordsGold || selectedOwned
                          ? 'text-[#FDE047]'
                          : 'text-[#F87171]'
                      }`}
                    >
                      {selectedEq.priceGold.toLocaleString('id-ID')} Gold
                    </span>
                  </div>
                  <span
                    className={`font-mono-num text-[11px] font-extrabold ${
                      selectedMeetsLv ? 'text-[#4ADE80]' : 'text-[#F87171]'
                    }`}
                  >
                    Syarat Level: Lv.{selectedEq.minLevel} (Kamu Lv.{profile.level})
                  </span>
                </div>

                {/* Horizontal Magatama / Material Requirement Row */}
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedRecipe.map((req) => {
                    const mat = MATERIAL_BY_ID[req.materialId];
                    const have = profile.materials[req.materialId] ?? 0;
                    const ok = have >= req.count;
                    return (
                      <div
                        key={req.materialId}
                        className={`flex items-center gap-2.5 rounded-md border px-2.5 py-2 ${
                          ok
                            ? 'border-[#166534] bg-[#0F2417]/75'
                            : 'border-[#5C221A] bg-[#26110D]/80'
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <MaterialItemIcon
                            material={mat}
                            size={36}
                          />
                          <span
                            className={`mt-1 font-mono-num text-[11px] font-black leading-none ${
                              ok ? 'text-[#4ADE80]' : 'text-[#F87171]'
                            }`}
                          >
                            {have}/{req.count}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-extrabold text-[#FEF3C7]">
                            {mat?.name ?? req.materialId}
                          </div>
                          <div className="truncate text-[10px] text-[#C8A87A]">
                            Drop: {mat?.bossName ?? 'Balai Perburuan'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Classic Glossy Emerald "Tempa" + Sky-Blue "Pasang" Action Strip */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#3E2411] pt-3">
                  <div className="text-[11px] font-semibold text-[#D4B483]">
                    {selectedEquipped
                      ? 'Perlengkapan ini sedang aktif dipakai di pertarungan.'
                      : selectedOwned
                      ? 'Sudah ditempa — siap dipasang kapan saja.'
                      : selectedCanCraft
                      ? 'Semua bahan & Gold lengkap! Klik Tempa untuk membuat & memasang.'
                      : !selectedMeetsLv
                      ? `Naikkan level Shinobi ke Lv.${selectedEq.minLevel} terlebih dahulu.`
                      : !selectedHasMats
                      ? 'Kumpulkan bahan buruan dari bos yang tertera di atas.'
                      : 'Gold belum cukup untuk biaya penempaan.'}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {selectedOwned ? (
                      selectedEquipped ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#38BDF8] bg-[#0E2F47] px-4 py-1.5 text-xs font-extrabold text-[#BAE6FD] whitespace-nowrap">
                          <ShieldCheck className="h-4 w-4 shrink-0" />
                          Sedang Dipakai
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEquip(selectedEq)}
                          className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#082032] bg-gradient-to-b from-[#38BDF8] via-[#0284C7] to-[#0369A1] px-5 py-1.5 text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:translate-y-[1px] cursor-pointer whitespace-nowrap"
                        >
                          <ShieldCheck className="h-4 w-4 shrink-0" />
                          Pasang Sekarang
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        disabled={!selectedCanCraft}
                        onClick={() => triggerCraft(selectedEq)}
                        className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#0D2612] bg-gradient-to-b from-[#34D356] via-[#1CA53C] to-[#127328] px-5 py-2 text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_6px_rgba(0,0,0,0.4)] hover:brightness-110 active:translate-y-[1px] disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                      >
                        <Hammer className="h-4 w-4 shrink-0" />
                        {!selectedMeetsLv
                          ? `Butuh Lv.${selectedEq.minLevel}`
                          : 'Tempa & Pasang'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CLASSIC BOTTOM MATERIAL / MAGATAMA STOCK STRIP (matching footer bar in b1.jpg) */}
      <div className="mt-3 rounded-lg border-2 border-[#3C2210] bg-[#24150B] px-3 py-2 shadow-inner">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#FDE047] whitespace-nowrap">
            Stok Bahan:
          </span>
          {stockMaterials.map((mat) => {
            const count = profile.materials[mat.id] ?? 0;
            return (
              <div
                key={mat.id}
                title={`${mat.name} — Drop dari ${mat.bossName}`}
                className="inline-flex items-center gap-1.5 text-[11px]"
              >
                <MaterialItemIcon material={mat} size={18} />
                <span className={count > 0 ? 'font-bold text-[#FEF3C7]' : 'text-[#9E7F57]'}>
                  {mat.name}
                </span>
                <span
                  className={`font-mono-num font-extrabold ${
                    count > 0 ? 'text-[#4ADE80]' : 'text-[#8C6D46]'
                  }`}
                >
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────── *
 *  CLASSIC 2-COLUMN +∞ ENHANCEMENT WORKBENCH (for Tab "Tempa +∞ Pandai Besi")
 * ─────────────────────────────────────────────────────────────────────────── */

export interface ClassicEnhanceWorkbenchProps {
  profile: NinjaProfile;
  ownedGear: EquipmentDef[];
  onEnhance: (eq: EquipmentDef, qty: number) => void;
  onUpgradeQuality?: (eq: EquipmentDef) => void;
  onEquip: (eq: EquipmentDef) => void;
}

export const ClassicEnhanceWorkbench: React.FC<ClassicEnhanceWorkbenchProps> = ({
  profile,
  ownedGear,
  onEnhance,
  onUpgradeQuality,
  onEquip,
}) => {
  const [selectedId, setSelectedId] = useState<string>(ownedGear[0]?.id ?? '');
  const [flashId, setFlashId] = useState<string | null>(null);

  useEffect(() => {
    if (ownedGear.length > 0 && !ownedGear.some((g) => g.id === selectedId)) {
      setSelectedId(ownedGear[0].id);
    }
  }, [ownedGear, selectedId]);

  const selectedEq = useMemo(
    () => ownedGear.find((g) => g.id === selectedId) ?? ownedGear[0] ?? null,
    [ownedGear, selectedId]
  );

  const triggerEnhance = (eq: EquipmentDef, qty: number) => {
    onEnhance(eq, qty);
    setFlashId(eq.id);
    window.setTimeout(() => {
      setFlashId((cur) => (cur === eq.id ? null : cur));
    }, 550);
  };

  const triggerQualityUpgrade = (eq: EquipmentDef) => {
    if (!onUpgradeQuality) return;
    onUpgradeQuality(eq);
    setFlashId(eq.id);
    window.setTimeout(() => {
      setFlashId((cur) => (cur === eq.id ? null : cur));
    }, 550);
  };

  const plusLv = selectedEq ? getEquipmentPlusLevel(profile, selectedEq.id) : 0;
  const qualityTier = selectedEq ? getEquipmentQualityTier(profile, selectedEq.id) : 0;
  const qualityMeta = getEquipmentQualityMeta(qualityTier);
  const nextQualityMeta =
    qualityTier < MAX_EQUIPMENT_QUALITY_TIER
      ? getEquipmentQualityMeta(qualityTier + 1)
      : null;
  const qualityUpgradeCost = selectedEq
    ? getEquipmentQualityUpgradeCost(selectedEq, qualityTier, profile)
    : 0;
  const forgeTier = getEquipmentEnhanceVisualTier(plusLv);
  const nextTier = getEquipmentEnhanceVisualTier(plusLv + 1);
  const currStats = selectedEq ? getEnhancedEquipmentStats(selectedEq, plusLv, qualityTier) : null;
  const nextStats = selectedEq
    ? getEnhancedEquipmentStats(selectedEq, plusLv + 1, qualityTier)
    : null;
  const nextQualityStats =
    selectedEq && nextQualityMeta
      ? getEnhancedEquipmentStats(selectedEq, plusLv, qualityTier + 1)
      : null;
  const cost1 = selectedEq
    ? applyForgeGoldDiscount(getBulkEquipmentEnhanceCost(selectedEq, plusLv, 1), profile)
    : 0;
  const cost5 = selectedEq
    ? applyForgeGoldDiscount(getBulkEquipmentEnhanceCost(selectedEq, plusLv, 5), profile)
    : 0;
  const equipped = selectedEq ? profile.equipped[selectedEq.slot] === selectedEq.id : false;

  return (
    <div className="rounded-xl border-2 border-[#231308] bg-gradient-to-b from-[#CFA972] via-[#BE9358] to-[#A67B43] p-3 text-[#FEF3C7] shadow-[inset_0_1px_0_rgba(255,244,218,0.65),0_6px_18px_rgba(0,0,0,0.28)]">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border-2 border-[#3C2210] bg-gradient-to-b from-[#4B2C16] to-[#2C180B] px-3.5 py-2.5 shadow-inner">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#F59E0B]/70 bg-[#1B0F07] text-[#FDE047]">
            <Hammer className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#FDE047]">
              Pandai Besi Tanpa Batas (+1, +2, +3 ... ∞)
            </h3>
            <p className="text-[11px] text-[#E9D5B3]">
              Tempa perlengkapan milikmu dengan Gold. Mencapai +3, +6, +10, dan +15 memancarkan aura tempa di sprite karakter!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-[#7C542B] bg-[#1A0F07] px-2.5 py-1">
          <ClassicGoldCoin size={16} />
          <span className="font-mono-num text-xs font-extrabold text-[#FDE047] whitespace-nowrap">
            {profile.gold.toLocaleString('id-ID')} Gold
          </span>
        </div>
      </div>

      {/* 2-Column Split */}
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Left: Owned Equipment Selector */}
        <div className="flex flex-col rounded-lg border-2 border-[#231308] bg-[#1F1208] p-2 shadow-inner lg:col-span-5">
          <div className="mb-1.5 flex items-center justify-between px-1.5 text-[11px] font-bold text-[#D9BC8C]">
            <span>Perlengkapan Milikmu</span>
            <span className="font-mono-num text-[#FDE047]">
              {ownedGear.length} item
            </span>
          </div>

          <div className="max-h-[460px] space-y-1.5 overflow-y-auto pr-1">
            {ownedGear.map((eq) => {
              const eqPlus = getEquipmentPlusLevel(profile, eq.id);
              const eqQualityTier = getEquipmentQualityTier(profile, eq.id);
              const eqQualityMeta = getEquipmentQualityMeta(eqQualityTier);
              const eqTier = getEquipmentEnhanceVisualTier(eqPlus);
              const isEqEquipped = profile.equipped[eq.slot] === eq.id;
              const isSelected = selectedEq?.id === eq.id;

              return (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setSelectedId(eq.id);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg border-2 p-2 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#FACC15] bg-gradient-to-r from-[#4C2D17] via-[#3E2411] to-[#2F1A0C]'
                      : 'border-[#4B2D18] bg-[#2B1A0E] hover:border-[#8B6234] hover:bg-[#362011]'
                  }`}
                >
                  <ClassicForgeItemTile eq={eq} plusLevel={eqPlus} boxSize="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`truncate font-display text-xs font-extrabold ${
                          isSelected ? 'text-[#FDE047]' : 'text-[#FEF3C7]'
                        }`}
                      >
                        {eq.name}
                      </span>
                      <span className="shrink-0 font-mono-num text-xs font-black text-[#F87171]">
                        +{eqPlus}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[10px]">
                      <span className="text-[#D4B483]">
                        {SLOT_LABELS[eq.slot]}
                        {eqQualityTier > 0 ? ` · ${eqQualityMeta.name}` : ''}
                        {eqTier.tier > 0 ? ` · ${eqTier.label}` : ''}
                      </span>
                      {isEqEquipped && (
                        <span className="font-extrabold text-[#7DD3FC]">Terpasang</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Classic [Item +N] -> [Item +(N+1)] Anvil */}
        <div className="relative rounded-lg border-2 border-[#231308] bg-[#2B1A0E] p-3.5 shadow-inner lg:col-span-7">
          {flashId && selectedEq?.id === flashId && (
            <div
              className="pointer-events-none absolute inset-0 z-10 rounded-lg border-2 border-[#FDE047] bg-[#FDE047]/20 transition-opacity duration-500"
              aria-hidden="true"
            />
          )}

          {!selectedEq || !currStats || !nextStats ? (
            <div className="flex min-h-[260px] items-center justify-center text-xs text-[#E9D5B3]">
              Belum ada perlengkapan untuk ditempa.
            </div>
          ) : (
            <div className="space-y-3">
              {/* Classic Progression Banner: [Item +N] -> [Item +(N+1)] */}
              <div className="rounded-lg border border-[#613C1E] bg-gradient-to-b from-[#3A2313] to-[#26160B] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-[#D4B483]">
                      {SLOT_LABELS[selectedEq.slot]}
                      {forgeTier.tier > 0 ? ` · ${forgeTier.label}` : ' · Tempa Dasar'}
                    </div>
                    <h4 className="font-display text-lg font-extrabold text-[#FDE047]">
                      {selectedEq.name}{' '}
                      <span className="font-mono-num text-[#F87171]">+{plusLv}</span>
                    </h4>
                  </div>

                  {!equipped ? (
                    <button
                      type="button"
                      onClick={() => onEquip(selectedEq)}
                      className="rounded-md border-2 border-[#082032] bg-gradient-to-b from-[#38BDF8] via-[#0284C7] to-[#0369A1] px-3.5 py-1 text-[11px] font-extrabold text-white hover:brightness-110 cursor-pointer whitespace-nowrap"
                    >
                      Pasang
                    </button>
                  ) : (
                    <span className="font-extrabold text-xs text-[#7DD3FC]">
                      Sedang Dipakai
                    </span>
                  )}
                </div>

                {/* Exact Classic Icon-Arrow-Icon Showcase */}
                <div className="mt-3 flex items-center justify-center gap-4 rounded-lg border border-[#4B2D18] bg-[#190E07] py-4">
                  <div className="flex flex-col items-center">
                    <ClassicForgeItemTile eq={selectedEq} plusLevel={plusLv} boxSize="lg" />
                    <span className="mt-1.5 font-mono-num text-xs font-extrabold text-[#E9D5B3]">
                      Saat Ini +{plusLv}
                    </span>
                  </div>

                  <ClassicForgeArrow size={30} />

                  <div className="flex flex-col items-center">
                    <ClassicForgeItemTile
                      eq={selectedEq}
                      plusLevel={plusLv + 1}
                      boxSize="lg"
                    />
                    <span className="mt-1.5 font-mono-num text-xs font-extrabold text-[#4ADE80]">
                      Berikutnya +{plusLv + 1}
                    </span>
                  </div>
                </div>

                {/* Aura Milestones */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-[#D4B483]">
                    Tonggak Aura Sprite:
                  </span>
                  <div className="flex flex-wrap items-center gap-2 font-mono-num font-extrabold">
                    {[3, 6, 10, 15].map((ms) => (
                      <span
                        key={ms}
                        className={
                          plusLv >= ms ? 'text-[#FDE047]' : 'text-[#8A6D49]'
                        }
                      >
                        +{ms} {plusLv >= ms ? '✓' : ''}
                      </span>
                    ))}
                  </div>
                </div>
                {nextTier.tier > forgeTier.tier && (
                  <div className="mt-1.5 rounded border border-[#C88412] bg-[#2D1B0B] px-2.5 py-1 text-[11px] font-bold text-[#FDE047]">
                    Tempa berikutnya membuka aura baru: {nextTier.label}!
                  </div>
                )}
              </div>

              {/* Before -> After Stat Table */}
              <div className="rounded-lg border border-[#5B391D] bg-[#1C1008] p-3 font-mono-num text-xs">
                <div className="mb-2 text-[11px] font-bold text-[#D4B483]">
                  Kenaikan Stat (+{plusLv} → +{plusLv + 1})
                </div>
                <div className="space-y-1.5">
                  {(currStats.bonusDamage > 0 || nextStats.bonusDamage > 0) && (
                    <div className="flex items-center justify-between border-b border-[#341E0F] pb-1">
                      <span className="text-[#E9D5B3]">ATK</span>
                      <span>
                        <strong className="text-[#FEF3C7]">+{currStats.bonusDamage}</strong>
                        <span className="mx-1.5 text-[#FACC15]">→</span>
                        <strong className="text-[#4ADE80]">+{nextStats.bonusDamage}</strong>
                      </span>
                    </div>
                  )}
                  {(currStats.bonusMaxHp > 0 || nextStats.bonusMaxHp > 0) && (
                    <div className="flex items-center justify-between border-b border-[#341E0F] pb-1">
                      <span className="text-[#E9D5B3]">Maks HP</span>
                      <span>
                        <strong className="text-[#FEF3C7]">+{currStats.bonusMaxHp}</strong>
                        <span className="mx-1.5 text-[#FACC15]">→</span>
                        <strong className="text-[#4ADE80]">+{nextStats.bonusMaxHp}</strong>
                      </span>
                    </div>
                  )}
                  {(currStats.bonusMaxCp > 0 || nextStats.bonusMaxCp > 0) && (
                    <div className="flex items-center justify-between border-b border-[#341E0F] pb-1">
                      <span className="text-[#E9D5B3]">Maks CP</span>
                      <span>
                        <strong className="text-[#FEF3C7]">+{currStats.bonusMaxCp}</strong>
                        <span className="mx-1.5 text-[#FACC15]">→</span>
                        <strong className="text-[#4ADE80]">+{nextStats.bonusMaxCp}</strong>
                      </span>
                    </div>
                  )}
                  {nextStats.bonusCrit > currStats.bonusCrit && (
                    <div className="flex items-center justify-between border-b border-[#341E0F] pb-1">
                      <span className="text-[#E9D5B3]">Kritis</span>
                      <span>
                        <strong className="text-[#FEF3C7]">+{currStats.bonusCrit}%</strong>
                        <span className="mx-1.5 text-[#FACC15]">→</span>
                        <strong className="text-[#4ADE80]">+{nextStats.bonusCrit}%</strong>
                      </span>
                    </div>
                  )}
                  {nextStats.bonusDodge > currStats.bonusDodge && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#E9D5B3]">Hindar</span>
                      <span>
                        <strong className="text-[#FEF3C7]">+{currStats.bonusDodge}%</strong>
                        <span className="mx-1.5 text-[#FACC15]">→</span>
                        <strong className="text-[#4ADE80]">+{nextStats.bonusDodge}%</strong>
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Classic Gold Cost + Emerald Green Forge Buttons */}
              <div className="rounded-lg border-2 border-[#140A04] bg-[#170D06] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <ClassicGoldCoin size={18} />
                    <span
                      className={`font-mono-num font-extrabold ${
                        profile.gold >= cost1 ? 'text-[#FDE047]' : 'text-[#F87171]'
                      }`}
                    >
                      Biaya +1: {cost1.toLocaleString('id-ID')} Gold
                    </span>
                  </div>
                  <span className="font-mono-num text-[11px] font-bold text-[#D4B483]">
                    Paket +5: {cost5.toLocaleString('id-ID')} Gold
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={profile.gold < cost1}
                    onClick={() => triggerEnhance(selectedEq, 1)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border-2 border-[#0D2612] bg-gradient-to-b from-[#34D356] via-[#1CA53C] to-[#127328] px-4 py-2 text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:translate-y-[1px] disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                  >
                    <Hammer className="h-3.5 w-3.5 shrink-0" />
                    Tempa +1 ({cost1.toLocaleString('id-ID')}G)
                  </button>
                  <button
                    type="button"
                    disabled={profile.gold < cost5}
                    onClick={() => triggerEnhance(selectedEq, 5)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border-2 border-[#2A1506] bg-gradient-to-b from-[#F59E0B] via-[#D97706] to-[#B45309] px-4 py-2 text-xs font-extrabold text-[#1A0E06] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-110 active:translate-y-[1px] disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    Tempa +5 ({cost5.toLocaleString('id-ID')}G)
                  </button>
                </div>
              </div>

              {/* UPGRADE KUALITAS EQUIPMENT (GOLD SINK: Standar -> Terasah -> Halus -> Mahakarya -> Legenda) */}
              {onUpgradeQuality && (
                <div className="rounded-lg border-2 border-[#78350F] bg-[#1D1107] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[10.5px] font-extrabold uppercase tracking-wide text-[#FDE047]">
                        Peningkatan Kualitas Tempa (Gold)
                      </div>
                      <div className="mt-0.5 font-mono-num text-xs font-extrabold text-[#FEF3C7]">
                        Kualitas Saat Ini:{' '}
                        <span style={{ color: qualityMeta.color === '#5C3A21' ? '#FDE68A' : qualityMeta.color }}>
                          {qualityMeta.name}
                        </span>{' '}
                        (×{qualityMeta.statMultiplier.toFixed(2)} Stat)
                      </div>
                    </div>
                    {nextQualityMeta ? (
                      <div className="text-right font-mono-num text-[11px] font-extrabold">
                        <div className="text-[#86EFAC]">
                          Berikutnya: {nextQualityMeta.name} (×{nextQualityMeta.statMultiplier.toFixed(2)})
                        </div>
                        <div
                          className={
                            profile.gold >= qualityUpgradeCost ? 'text-[#FACC15]' : 'text-[#F87171]'
                          }
                        >
                          Biaya: {qualityUpgradeCost.toLocaleString('id-ID')} Gold
                        </div>
                      </div>
                    ) : (
                      <span className="font-mono-num text-xs font-extrabold text-[#FDE047]">
                        ★ Kualitas Maksimal (Legenda)
                      </span>
                    )}
                  </div>

                  {nextQualityMeta && nextQualityStats && (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#4B2D18] pt-2">
                      <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono-num text-[11px] font-bold text-[#86EFAC]">
                        {nextQualityStats.bonusDamage > currStats.bonusDamage && (
                          <span>
                            ATK +{currStats.bonusDamage} → +{nextQualityStats.bonusDamage}
                          </span>
                        )}
                        {nextQualityStats.bonusMaxHp > currStats.bonusMaxHp && (
                          <span>
                            HP +{currStats.bonusMaxHp} → +{nextQualityStats.bonusMaxHp}
                          </span>
                        )}
                        {nextQualityStats.bonusMaxCp > currStats.bonusMaxCp && (
                          <span>
                            CP +{currStats.bonusMaxCp} → +{nextQualityStats.bonusMaxCp}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={profile.gold < qualityUpgradeCost}
                        onClick={() => triggerQualityUpgrade(selectedEq)}
                        className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#1A0E06] bg-gradient-to-b from-[#A855F7] via-[#7E22CE] to-[#581C87] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        Naikkan ke {nextQualityMeta.name}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
