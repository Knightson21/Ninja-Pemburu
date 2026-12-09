import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Landmark,
  Lock,
  Skull,
  Sparkles,
  Star,
} from '../sprites/NinjaSagaIcons';
import {
  ELEMENT_INFO,
  EQUIPMENT_BY_ID,
  MATERIAL_BY_ID,
  PET_BY_ID,
  isEquipmentAllowedForGender,
  resolveGenderEquipmentVariantId,
} from '../../game/catalog';
import {
  HUNTING_MAP_REGIONS,
  HUNTING_MAP_REGION_BY_ELEMENT,
  HUNTING_MAP_TARGETS,
  HUNTING_WORLD_MAP_IMAGE_URL,
  type HuntingMapTarget,
  type HuntingTargetOrigin,
} from '../../game/huntingMapData';
import {
  getHuntClearedStar,
  getMaxUnlockedHuntStar,
  getStarRankMeta,
} from '../../game/huntingSystem';
import { resolveMonsterDesign } from '../../game/monsterDesignSystem';
import { useMonsterHeadSprite } from '../../game/monsterHeadSpriteExtractor';
import { MONSTER_PART_BLUEPRINTS } from '../../game/monsterPartSystem';
import { soundFx } from '../../game/sound';
import type { BossDef, ElementType, NinjaProfile } from '../../game/types';
import { ClassicBossStageSprite } from '../sprites/ClassicBossStageSprite';
import { ElementEmblem } from '../sprites/ElementEmblem';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { MaterialItemIcon } from '../sprites/MaterialItemIcon';
import { MonsterVectorRig } from '../sprites/MonsterVectorRig';
import { AnimatedToggle, ImpactButton } from '../vfx';

interface HuntingMapBoardProps {
  profile: NinjaProfile;
  autoRepeat: boolean;
  onToggleAutoRepeat: (next: boolean) => void;
  getActiveStar: (huntId: string) => number;
  onChangeStar: (huntId: string, delta: number) => void;
  onLaunchLarge: (boss: BossDef) => void;
}

const ORIGIN_LABEL: Record<HuntingTargetOrigin, string> = {
  original: 'Bos Orisinal Desa',
  mythic_jp: 'Bos Mitologi Elemen',
  classic_ns: 'Bos Klasik Ninja Saga',
};

interface MonsterHeadPinProps {
  target: HuntingMapTarget;
  index: number;
  isSelected: boolean;
  isUnlocked: boolean;
  clearedStar: number;
  accentHex: string;
  glowRgba: string;
  onSelect: (target: HuntingMapTarget) => void;
}

/**
 * Frameless floating Monster Head Sprite marker (classic Ninja Saga Hunting House style).
 * Zero circular border boxes — pure transparent head silhouette with crisp golden hover outline.
 */
const MonsterHeadMapPin: React.FC<MonsterHeadPinProps> = ({
  target,
  index,
  isSelected,
  isUnlocked,
  clearedStar,
  accentHex,
  glowRgba,
  onSelect,
}) => {
  const [hovered, setHovered] = useState(false);
  const { headUrl } = useMonsterHeadSprite({
    id: target.id,
    rigSpecies: target.rigSpecies,
    classicSpriteUrl: target.classicSpriteUrl,
    fallbackUrl: target.portraitUrl,
  });

  const baseSize =
    target.origin === 'mythic_jp'
      ? 68
      : target.origin === 'original'
      ? 64
      : target.origin === 'classic_ns'
      ? 62
      : 54;
  const spritePx = isSelected ? baseSize + 10 : baseSize;
  const isHighlighted = isSelected || hovered;

  const spriteFilter = !isUnlocked
    ? isHighlighted
      ? 'grayscale(1) brightness(0.62) contrast(1.18) drop-shadow(0 0 2px #FACC15) drop-shadow(0 0 7px rgba(250,204,21,0.75))'
      : 'grayscale(1) brightness(0.36) contrast(1.25) drop-shadow(0 2px 3px rgba(0,0,0,0.88))'
    : isSelected
    ? `drop-shadow(0 0 1.5px #FEF08A) drop-shadow(0 0 3.5px #FACC15) drop-shadow(0 0 11px ${glowRgba})`
    : hovered
    ? `drop-shadow(0 0 1.5px #FEF08A) drop-shadow(0 0 3px #FACC15) drop-shadow(0 0 9px rgba(250,204,21,0.82))`
    : 'drop-shadow(0 3px 4px rgba(0,0,0,0.88)) drop-shadow(0 0 1px rgba(15,10,6,0.95))';

  return (
    <button
      type="button"
      onClick={() => onSelect(target)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{ left: `${target.islandX}%`, top: `${target.islandY}%` }}
      title={`${target.name} · Lv.${target.minLevel}${
        isUnlocked ? ' (Terbuka)' : ` (Terkunci — butuh Lv.${target.minLevel})`
      }`}
      className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-transform duration-200 focus:outline-none ${
        isSelected
          ? 'z-30 scale-110'
          : hovered
          ? 'z-30 scale-110'
          : 'z-20'
      }`}
    >
      {/* Floating Frameless Head Silhouette */}
      <div
        className="anim-head-float relative flex items-center justify-center"
        style={{
          width: spritePx,
          height: spritePx,
          animationDelay: `${(index % 7) * 0.34}s`,
        }}
      >
        {/* Subtle ground aura glow underneath selected head */}
        {isSelected && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 h-3 w-11 rounded-full blur-sm"
            style={{ backgroundColor: accentHex, opacity: 0.72 }}
          />
        )}

        {headUrl ? (
          <img
            src={headUrl}
            alt={target.shortName}
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full object-contain select-none transition-[filter] duration-150"
            style={{ filter: spriteFilter }}
          />
        ) : (
          <Skull
            className="h-9 w-9 text-[#E2E8F0] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
            style={{ opacity: isUnlocked ? 0.9 : 0.45 }}
          />
        )}

        {/* Non-Hue-Only Padlock Overlay for Level-Locked Heads */}
        {!isUnlocked && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/75 ring-1 ring-[#FDE68A]/75 shadow">
              <Lock className="h-3.5 w-3.5 text-[#FDE68A]" />
            </span>
          </span>
        )}

        {/* Mythic Boss Subtle Sparkle Crown Accent */}
        {target.origin === 'mythic_jp' && isUnlocked && (
          <Sparkles
            className="pointer-events-none absolute -right-0.5 -top-0.5 h-4 w-4 text-[#FDE047] drop-shadow-[0_0_5px_rgba(249,115,22,0.95)]"
          />
        )}
      </div>

      {/* Crisp Minimal Level / Star Micro-Caption Under Floating Head */}
      <span
        className={`ns-outline-sm -mt-1 font-mono-num text-[10px] font-black leading-none tracking-tight whitespace-nowrap ${
          isSelected
            ? 'text-[#FEF08A]'
            : !isUnlocked
            ? 'text-[#CBD5E1]'
            : clearedStar > 0
            ? 'text-[#FDE047]'
            : 'text-[#FFFBEB]'
        }`}
      >
        {!isUnlocked
          ? `Lv.${target.minLevel}`
          : clearedStar > 0
          ? `★${clearedStar} · Lv.${target.minLevel}`
          : `Lv.${target.minLevel}`}
      </span>

      {/* Crisp Short Name (Always legible with dark ink outline; highlighted when active) */}
      <span
        className={`ns-outline-sm max-w-[110px] truncate text-[10px] font-extrabold leading-tight transition-opacity ${
          isSelected
            ? 'text-[#FEF08A] opacity-100'
            : hovered
            ? 'text-white opacity-100'
            : 'text-[#F5E6D0] opacity-90'
        }`}
      >
        {target.shortName}
      </span>
    </button>
  );
};

interface RosterMiniHeadProps {
  target: HuntingMapTarget;
  isUnlocked: boolean;
}

const RosterMiniHead: React.FC<RosterMiniHeadProps> = ({ target, isUnlocked }) => {
  const { headUrl } = useMonsterHeadSprite({
    id: target.id,
    rigSpecies: target.rigSpecies,
    classicSpriteUrl: target.classicSpriteUrl,
    fallbackUrl: target.portraitUrl,
  });

  if (!headUrl) {
    return <ElementEmblem category={target.element} size={18} />;
  }

  return (
    <img
      src={headUrl}
      alt={target.shortName}
      referrerPolicy="no-referrer"
      draggable={false}
      className={`h-7 w-7 shrink-0 object-contain select-none ${
        !isUnlocked ? 'grayscale brightness-50' : ''
      }`}
    />
  );
};

export const HuntingMapBoard: React.FC<HuntingMapBoardProps> = ({
  profile,
  autoRepeat,
  onToggleAutoRepeat,
  getActiveStar,
  onChangeStar,
  onLaunchLarge,
}) => {
  /** null = Stage 1 (Peta Benua 5 Pulau), ElementType = Stage 2 (Zoomed Island Boss Map) */
  const [activeIsland, setActiveIsland] = useState<ElementType | null>(null);
  const [hoveredIsland, setHoveredIsland] = useState<ElementType | null>(null);
  const [originFilter, setOriginFilter] = useState<'all' | HuntingTargetOrigin>('all');
  const [islandEntered, setIslandEntered] = useState(false);
  const [mapImgFailed, setMapImgFailed] = useState(false);

  // Best level-appropriate recommended target for Stage 1 quick-jump card
  const recommendedTarget = useMemo(() => {
    const unlocked = HUNTING_MAP_TARGETS.filter((t) => profile.level >= t.minLevel);
    if (unlocked.length === 0) return HUNTING_MAP_TARGETS[0];
    const mythicUnlocked = unlocked.filter((t) => t.origin === 'mythic_jp');
    if (mythicUnlocked.length > 0) return mythicUnlocked[mythicUnlocked.length - 1];
    const largeUnlocked = unlocked.filter((t) => t.kind === 'large');
    if (largeUnlocked.length > 0) return largeUnlocked[largeUnlocked.length - 1];
    return unlocked[unlocked.length - 1];
  }, [profile.level]);

  const [selectedId, setSelectedId] = useState<string>(() => recommendedTarget?.id ?? '');

  // Stagger monster head appearance smoothly right as the camera zooms into the chosen island
  useEffect(() => {
    if (!activeIsland) {
      setIslandEntered(false);
      return;
    }
    setIslandEntered(false);
    const timer = window.setTimeout(() => setIslandEntered(true), 170);
    return () => window.clearTimeout(timer);
  }, [activeIsland]);

  const regionStats = useMemo(() => {
    const map: Record<
      ElementType,
      { total: number; unlocked: number; cleared: number; minLv: number; maxLv: number }
    > = {
      api: { total: 0, unlocked: 0, cleared: 0, minLv: 999, maxLv: 0 },
      air: { total: 0, unlocked: 0, cleared: 0, minLv: 999, maxLv: 0 },
      petir: { total: 0, unlocked: 0, cleared: 0, minLv: 999, maxLv: 0 },
      angin: { total: 0, unlocked: 0, cleared: 0, minLv: 999, maxLv: 0 },
      tanah: { total: 0, unlocked: 0, cleared: 0, minLv: 999, maxLv: 0 },
    };
    for (const t of HUNTING_MAP_TARGETS) {
      const bucket = map[t.element];
      bucket.total += 1;
      if (profile.level >= t.minLevel) bucket.unlocked += 1;
      if (getHuntClearedStar(profile, t.id) > 0) bucket.cleared += 1;
      if (t.minLevel < bucket.minLv) bucket.minLv = t.minLevel;
      if (t.minLevel > bucket.maxLv) bucket.maxLv = t.minLevel;
    }
    return map;
  }, [profile]);

  const totalUnlockedCount = useMemo(
    () => HUNTING_MAP_TARGETS.filter((t) => profile.level >= t.minLevel).length,
    [profile.level]
  );

  const totalClearedCount = useMemo(
    () => HUNTING_MAP_TARGETS.filter((t) => getHuntClearedStar(profile, t.id) > 0).length,
    [profile]
  );

  const islandTargets = useMemo(() => {
    if (!activeIsland) return [];
    return HUNTING_MAP_TARGETS.filter((t) => {
      if (t.element !== activeIsland) return false;
      if (originFilter !== 'all' && t.origin !== originFilter) return false;
      return true;
    });
  }, [activeIsland, originFilter]);

  const selectedTarget: HuntingMapTarget = useMemo(() => {
    if (activeIsland) {
      const exact = islandTargets.find((t) => t.id === selectedId);
      if (exact) return exact;
      const inIsland = HUNTING_MAP_TARGETS.find(
        (t) => t.element === activeIsland && t.id === selectedId
      );
      if (inIsland) return inIsland;
      return (
        islandTargets[0] ??
        HUNTING_MAP_TARGETS.find((t) => t.element === activeIsland) ??
        HUNTING_MAP_TARGETS[0]
      );
    }
    return recommendedTarget ?? HUNTING_MAP_TARGETS[0];
  }, [activeIsland, islandTargets, selectedId, recommendedTarget]);

  const focusedRegionDef = activeIsland ? HUNTING_MAP_REGION_BY_ELEMENT[activeIsland] : null;
  const hoveredRegionDef =
    !activeIsland && hoveredIsland ? HUNTING_MAP_REGION_BY_ELEMENT[hoveredIsland] : null;

  const handleEnterIsland = (element: ElementType, preferredTargetId?: string) => {
    soundFx.playClick();
    setOriginFilter('all');
    setActiveIsland(element);
    setHoveredIsland(null);

    if (preferredTargetId) {
      setSelectedId(preferredTargetId);
      return;
    }

    const inRegion = HUNTING_MAP_TARGETS.filter((t) => t.element === element);
    const best =
      inRegion.find((t) => profile.level >= t.minLevel && t.origin === 'mythic_jp') ??
      inRegion.find((t) => profile.level >= t.minLevel && t.kind === 'large') ??
      inRegion.find((t) => profile.level >= t.minLevel) ??
      inRegion[0];
    if (best) setSelectedId(best.id);
  };

  const handleReturnToContinent = () => {
    soundFx.playClick();
    setActiveIsland(null);
    setOriginFilter('all');
  };

  const handleSelectPin = (target: HuntingMapTarget) => {
    soundFx.playClick();
    setSelectedId(target.id);
  };

  // Selected target inspector metadata (used in Stage 2)
  const selUnlocked = profile.level >= selectedTarget.minLevel;
  const selStar = getActiveStar(selectedTarget.id);
  const selMaxStar = getMaxUnlockedHuntStar(profile, selectedTarget.id);
  const selCleared = getHuntClearedStar(profile, selectedTarget.id);
  const selStarMeta = getStarRankMeta(selStar);
  const selRegion = HUNTING_MAP_REGION_BY_ELEMENT[selectedTarget.element];
  const selElInfo = ELEMENT_INFO[selectedTarget.element];
  const selWeakInfo = ELEMENT_INFO[selectedTarget.weaknessElement];
  const selDropMatId = selectedTarget.bossDef.dropMaterialId;
  const selDropMat = selDropMatId ? MATERIAL_BY_ID[selDropMatId] : undefined;
  const selTrophyMat = selectedTarget.bossDef.trophyMaterialId
    ? MATERIAL_BY_ID[selectedTarget.bossDef.trophyMaterialId]
    : undefined;
  const selPetDrop = selectedTarget.bossDef.dropPetSpeciesId
    ? PET_BY_ID[selectedTarget.bossDef.dropPetSpeciesId]
    : undefined;
  const selEquipDrops = (selectedTarget.bossDef.dropEquipmentPool ?? [])
    .map((id) => EQUIPMENT_BY_ID[resolveGenderEquipmentVariantId(id, profile.appearance.gender)])
    .filter(
      (e): e is NonNullable<typeof e> =>
        Boolean(e && isEquipmentAllowedForGender(e, profile.appearance.gender))
    );

  const selParts = selectedTarget.rigSpecies
    ? MONSTER_PART_BLUEPRINTS[selectedTarget.rigSpecies]
    : null;
  const selDesign = selectedTarget.rigSpecies
    ? resolveMonsterDesign(selectedTarget.rigSpecies, selStar, undefined, true)
    : null;

  const selHp = Math.round(
    (selectedTarget.bossDef.enemy.maxHp ?? 1000) * Math.pow(1.52, selStar - 1)
  );
  const selXp = Math.round(
    (selectedTarget.bossDef.rewardXp ?? 600) * Math.pow(1.38, selStar - 1)
  );
  const selGold = Math.round(
    (selectedTarget.bossDef.rewardGold ?? 900) * Math.pow(1.38, selStar - 1)
  );

  return (
    <div className="space-y-3">
      {/* Top Navigation Bar: Stage 1 Continent Switcher & Quick 5-Island Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-[#7C5A34] bg-[#241A13] px-3 py-2 text-[#FEF3C7]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleReturnToContinent}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-extrabold transition whitespace-nowrap cursor-pointer ${
              activeIsland === null
                ? 'border-[#FACC15] bg-[#B91C1C] text-white shadow'
                : 'border-[#57412A] bg-[#33261C] text-[#E7D6BC] hover:border-[#D97706]'
            }`}
          >
            <Landmark className="h-3.5 w-3.5" />
            Peta Benua ({totalUnlockedCount}/{HUNTING_MAP_TARGETS.length})
          </button>

          {HUNTING_MAP_REGIONS.map((reg) => {
            const st = regionStats[reg.element];
            const isActive = activeIsland === reg.element;
            return (
              <button
                key={reg.element}
                type="button"
                onClick={() => handleEnterIsland(reg.element)}
                onMouseEnter={() => !activeIsland && setHoveredIsland(reg.element)}
                onMouseLeave={() => !activeIsland && setHoveredIsland(null)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-extrabold transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-[#FACC15] text-white shadow'
                    : 'border-[#57412A] bg-[#2C2017] text-[#E7D6BC] hover:border-[#C9A875]'
                }`}
                style={
                  isActive
                    ? { backgroundColor: reg.bannerBg, boxShadow: `0 0 10px ${reg.glowRgba}` }
                    : undefined
                }
              >
                <ElementEmblem category={reg.element} size={14} />
                <span>{ELEMENT_INFO[reg.element].name}</span>
                <span className="font-mono-num text-[10px] opacity-85">
                  {st.unlocked}/{st.total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Origin Sub-Filter (Shown cleanly inside Stage 2 Island View) */}
        {activeIsland !== null ? (
          <div className="flex flex-wrap items-center gap-1 text-[10px] font-bold">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'mythic_jp', label: 'Mitologi' },
                { id: 'original', label: 'Orisinal' },
                { id: 'classic_ns', label: 'Klasik NS' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setOriginFilter(f.id);
                }}
                className={`rounded border px-2 py-0.5 transition whitespace-nowrap cursor-pointer ${
                  originFilter === f.id
                    ? 'border-[#FACC15] bg-[#78350F] text-[#FEF08A]'
                    : 'border-[#57412A] bg-[#1C140F] text-[#D6C3A5] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-[11px] font-bold text-[#FDE68A]">
            Pilih salah satu pulau elemen untuk masuk ke wilayah buruan
          </div>
        )}
      </div>

      {/* Main Split: Left 16:9 Interactive Zooming Map + Right Continent Overview / Contract Inspector */}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.44fr)_minmax(315px,1fr)]">
        {/* LEFT COLUMN: 2-Stage Zooming Map Viewport */}
        <div className="space-y-2.5">
          <div className="relative overflow-hidden rounded-xl border-2 border-[#7C5A34] bg-[#1D1510] shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9]">
              {/* Illustrated 5-Elemental World Map Backdrop with Smooth Compositor Camera Zoom */}
              {!mapImgFailed ? (
                <img
                  src={HUNTING_WORLD_MAP_IMAGE_URL}
                  alt="Peta Benua Balai Perburuan 5 Pulau Elemen"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() => setMapImgFailed(true)}
                  className="h-full w-full object-cover select-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transformOrigin: focusedRegionDef
                      ? `${focusedRegionDef.zoomOriginX}% ${focusedRegionDef.zoomOriginY}%`
                      : hoveredRegionDef
                      ? `${hoveredRegionDef.zoomOriginX}% ${hoveredRegionDef.zoomOriginY}%`
                      : '50% 50%',
                    transform: focusedRegionDef
                      ? `scale(${focusedRegionDef.zoomScale})`
                      : hoveredRegionDef
                      ? 'scale(1.03)'
                      : 'scale(1)',
                    filter: focusedRegionDef
                      ? 'brightness(0.84) contrast(1.06) saturate(1.14)'
                      : 'brightness(0.95) contrast(1.04)',
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#2A1F16] text-xs font-bold text-[#E7D6BC]">
                  Peta Benua 5 Pulau Elemen
                </div>
              )}

              {/* Subtle Vignette + Elemental Territory Hover Aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  background: focusedRegionDef
                    ? 'radial-gradient(circle at 50% 50%, transparent 28%, rgba(14,9,6,0.62) 100%)'
                    : 'radial-gradient(circle at 50% 50%, transparent 56%, rgba(14,9,6,0.44) 100%)',
                }}
              />

              {/* Top-Left Navigation Overlay Inside Map */}
              <div className="pointer-events-none absolute left-2.5 top-2.5 z-30 flex items-center gap-2">
                {focusedRegionDef ? (
                  <button
                    type="button"
                    onClick={handleReturnToContinent}
                    className="pointer-events-auto inline-flex items-center gap-1 rounded-md border border-[#FACC15]/85 bg-[#1B130E]/92 px-2.5 py-1 text-[11px] font-extrabold text-[#FEF08A] shadow-md transition hover:bg-[#3B2618] cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Kembali ke Peta Benua
                  </button>
                ) : (
                  <div className="rounded-md border border-[#8A653E]/85 bg-[#1A130D]/88 px-2.5 py-1 text-[10px] font-bold text-[#FDE68A] shadow">
                    Peta Benua · Klik salah satu dari 5 pulau untuk zoom masuk
                  </div>
                )}
              </div>

              {/* Top-Right Active Island Title Banner (Stage 2 Only) */}
              {focusedRegionDef && (
                <div
                  className="pointer-events-none absolute right-2.5 top-2.5 z-30 flex items-center gap-2 rounded-md border px-2.5 py-1 text-white shadow-md"
                  style={{
                    backgroundColor: focusedRegionDef.bannerBg,
                    borderColor: focusedRegionDef.accentHex,
                  }}
                >
                  <ElementEmblem category={focusedRegionDef.element} size={16} />
                  <div className="leading-tight">
                    <div className="text-[11px] font-black">{focusedRegionDef.name}</div>
                    <div className="text-[9px] text-white/85">
                      {focusedRegionDef.subtitle} · {islandTargets.length} Monster
                    </div>
                  </div>
                </div>
              )}

              {/* ================================================================= */}
              {/* STAGE 1: CLEAN 5-ISLAND CONTINENT EMBLEMS (ZERO BOSS PIN CLUTTER) */}
              {/* ================================================================= */}
              {activeIsland === null &&
                HUNTING_MAP_REGIONS.map((reg) => {
                  const st = regionStats[reg.element];
                  const isHov = hoveredIsland === reg.element;
                  return (
                    <button
                      key={reg.element}
                      type="button"
                      onClick={() => handleEnterIsland(reg.element)}
                      onMouseEnter={() => setHoveredIsland(reg.element)}
                      onMouseLeave={() =>
                        setHoveredIsland((curr) => (curr === reg.element ? null : curr))
                      }
                      onFocus={() => setHoveredIsland(reg.element)}
                      onBlur={() =>
                        setHoveredIsland((curr) => (curr === reg.element ? null : curr))
                      }
                      style={{ left: `${reg.islandPinX}%`, top: `${reg.islandPinY}%` }}
                      className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-transform duration-200 focus:outline-none ${
                        isHov ? 'scale-110 z-30' : 'hover:scale-110'
                      }`}
                      title={`Masuk ke ${reg.name} (${st.unlocked}/${st.total} terbuka)`}
                    >
                      {/* Elemental Territory Radial Glow Under Emblem */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-4 rounded-full blur-xl transition-opacity duration-300"
                        style={{
                          backgroundColor: reg.glowRgba,
                          opacity: isHov ? 0.65 : 0.24,
                        }}
                      />

                      {/* Crisp Emblem Crest + Island Progress Plate */}
                      <div
                        className="relative flex items-center gap-2 rounded-lg border-2 px-2.5 py-1.5 text-left text-white shadow-[0_6px_18px_rgba(0,0,0,0.68)] transition-all"
                        style={{
                          backgroundColor: reg.bannerBg,
                          borderColor: isHov ? '#FEF08A' : reg.accentHex,
                          boxShadow: isHov
                            ? `0 0 0 2px rgba(254,240,138,0.45), 0 8px 22px ${reg.glowRgba}`
                            : '0 6px 16px rgba(0,0,0,0.65)',
                        }}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/25 bg-black/35">
                          <ElementEmblem category={reg.element} size={22} />
                        </div>
                        <div className="leading-tight">
                          <div className="text-[11px] font-black tracking-tight whitespace-nowrap">
                            {reg.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 font-mono-num text-[10px] font-bold text-[#FEF08A] whitespace-nowrap">
                            <span>
                              {st.unlocked}/{st.total} Terbuka
                            </span>
                            {st.cleared > 0 && (
                              <span className="text-[#86EFAC]">· ★{st.cleared}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Subtle Enter Cue on Hover */}
                      <span
                        className={`ns-outline-sm mt-1 text-[9px] font-extrabold tracking-wide text-[#FEF08A] transition-opacity duration-150 ${
                          isHov ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        Masuk Pulau →
                      </span>
                    </button>
                  );
                })}

              {/* ================================================================= */}
              {/* STAGE 2: FRAMELESS FLOATING MONSTER HEAD SPRITES ON ZOOMED ISLAND */}
              {/* ================================================================= */}
              {activeIsland !== null && focusedRegionDef && (
                <div
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    islandEntered ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {islandTargets.length > 0 ? (
                    islandTargets.map((target, idx) => (
                      <MonsterHeadMapPin
                        key={target.id}
                        target={target}
                        index={idx}
                        isSelected={target.id === selectedTarget.id}
                        isUnlocked={profile.level >= target.minLevel}
                        clearedStar={getHuntClearedStar(profile, target.id)}
                        accentHex={focusedRegionDef.accentHex}
                        glowRgba={focusedRegionDef.glowRgba}
                        onSelect={handleSelectPin}
                      />
                    ))
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="rounded-lg border border-[#7C5A34] bg-[#1A130D]/90 px-4 py-2 text-xs font-bold text-[#FEF3C7]">
                        Tidak ada monster kategori ini di {focusedRegionDef.name}.
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Compact Map Legend Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#57412A] bg-[#1A130D] px-3 py-1.5 text-[10px] text-[#D6C3A5]">
              {activeIsland === null ? (
                <>
                  <div className="flex flex-wrap items-center gap-3 font-semibold">
                    <span>5 Pulau Elemen · Total {HUNTING_MAP_TARGETS.length} Monster</span>
                    <span className="text-[#86EFAC] font-mono-num">
                      Terbuka Lv.{profile.level}: {totalUnlockedCount}
                    </span>
                    <span className="text-[#FDE047] font-mono-num">
                      Ditaklukkan: {totalClearedCount}
                    </span>
                  </div>
                  <span className="font-bold text-[#FDE68A]">Klik Pulau untuk Zoom Masuk</span>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#FEF3C7]">
                      Sprite Kepala Terang = Siap Diburu (Lv.{profile.level})
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Lock className="h-3 w-3 text-[#94A3B8]" />
                      Siluet Gelap = Terkunci Level
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#FDE047]">
                      <Sparkles className="h-3 w-3 text-[#F97316]" />
                      Bos Mitologi
                    </span>
                  </div>
                  <span className="font-mono-num font-bold text-[#FDE68A]">
                    {islandTargets.length} Monster di Pulau Ini
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Stage 2 Quick-Jump Island Roster Strip (with Mini Frameless Head Sprites) */}
          {activeIsland !== null && focusedRegionDef && (
            <div className="rounded-lg border border-[#B08A58] bg-[#FFFDF7] p-2">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-extrabold text-[#5A3E24]">
                <span>Daftar Monster di {focusedRegionDef.name} (Urut Level)</span>
                <span className="font-mono-num text-[#7C5A34]">
                  Level Kamu: Lv.{profile.level}
                </span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {islandTargets.map((t) => {
                  const isSel = t.id === selectedTarget.id;
                  const isOpen = profile.level >= t.minLevel;
                  const clr = getHuntClearedStar(profile, t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectPin(t)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-left transition cursor-pointer ${
                        isSel
                          ? 'border-[#B91C1C] bg-[#FEF2F2] ring-1 ring-[#FACC15]'
                          : isOpen
                          ? 'border-[#D4B483] bg-[#FDF8EB] hover:border-[#B91C1C]'
                          : 'border-[#CBD5E1] bg-[#F1F5F9] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <RosterMiniHead target={t} isUnlocked={isOpen} />
                      <div className="leading-tight">
                        <div className="text-[10px] font-extrabold text-[#2A1B12] whitespace-nowrap">
                          {t.shortName}
                        </div>
                        <div className="font-mono-num text-[9px] font-bold text-[#6B4E32] whitespace-nowrap">
                          {isOpen ? `Lv.${t.minLevel}` : `🔒 Lv.${t.minLevel}`}
                          {clr > 0 ? ` · ★${clr}` : ''}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ======================================================================== */}
        {/* RIGHT COLUMN: Stage 1 Continent Expedition Summary OR Stage 2 Inspector  */}
        {/* ======================================================================== */}
        {activeIsland === null ? (
          <div className="flex flex-col justify-between rounded-xl border-2 border-[#8A653E] bg-[#FFFDF7] p-3 shadow-sm">
            <div className="space-y-2.5">
              <div className="border-b border-[#E5D3B3] pb-2">
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#9A3412]">
                  Ekspedisi Balai Perburuan · 5 Pulau Elemen
                </div>
                <h3 className="font-display text-base font-black text-[#2A1B12]">
                  Pilih Pulau Wilayah Monster
                </h3>
                <p className="mt-0.5 text-[11px] leading-snug text-[#5A3E24]">
                  Klik salah satu pulau di peta benua atau daftar di bawah untuk zoom masuk dan
                  memilih kepala monster incaranmu.
                </p>
              </div>

              {/* 5 Clickable Island Expedition Cards */}
              <div className="space-y-1.5">
                {HUNTING_MAP_REGIONS.map((reg) => {
                  const st = regionStats[reg.element];
                  const isHov = hoveredIsland === reg.element;
                  return (
                    <button
                      key={reg.element}
                      type="button"
                      onClick={() => handleEnterIsland(reg.element)}
                      onMouseEnter={() => setHoveredIsland(reg.element)}
                      onMouseLeave={() =>
                        setHoveredIsland((curr) => (curr === reg.element ? null : curr))
                      }
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition cursor-pointer ${
                        isHov
                          ? 'border-[#B91C1C] bg-[#FEF3C7] shadow-sm'
                          : 'border-[#DEC79E] bg-[#FDF8EB] hover:border-[#B91C1C]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border"
                          style={{
                            backgroundColor: reg.bannerBg,
                            borderColor: reg.accentHex,
                          }}
                        >
                          <ElementEmblem category={reg.element} size={22} />
                        </div>
                        <div className="min-w-0 leading-tight">
                          <div className="truncate text-xs font-black text-[#2A1B12]">
                            {reg.name}
                          </div>
                          <div className="mt-0.5 font-mono-num text-[10px] font-bold text-[#6B4E32]">
                            Lv.{st.minLv}–{st.maxLv} · {st.unlocked}/{st.total} Terbuka
                            {st.cleared > 0 ? ` · ★${st.cleared} Tuntas` : ''}
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-extrabold text-[#9A3412]">
                        Masuk
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recommended Next Hunt Shortcut Card */}
            {recommendedTarget && (
              <div className="mt-3 rounded-lg border-2 border-[#D97706] bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] p-2.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#9A3412]">
                  Rekomendasi Buruan Untuk Lv.{profile.level}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <RosterMiniHead
                      target={recommendedTarget}
                      isUnlocked={profile.level >= recommendedTarget.minLevel}
                    />
                    <div className="min-w-0 leading-tight">
                      <div className="truncate text-xs font-black text-[#2A1B12]">
                        {recommendedTarget.name}
                      </div>
                      <div className="text-[10px] font-bold text-[#6B4E32]">
                        {HUNTING_MAP_REGION_BY_ELEMENT[recommendedTarget.element].name} · Lv.
                        {recommendedTarget.minLevel}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleEnterIsland(recommendedTarget.element, recommendedTarget.id)
                    }
                    className="shrink-0 rounded-md border border-[#7F1D1D] bg-[#B91C1C] px-2.5 py-1.5 text-[11px] font-extrabold text-[#FEF9C3] shadow transition hover:brightness-110 cursor-pointer whitespace-nowrap"
                  >
                    Tuju Pulau →
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* STAGE 2: LIVE ANIMATED HUNTING CONTRACT INSPECTOR */
          <div className="flex flex-col justify-between rounded-xl border-2 border-[#8A653E] bg-[#FFFDF7] p-3 shadow-sm">
            <div className="space-y-2.5">
              {/* Inspector Header */}
              <div className="flex items-start justify-between gap-2 border-b border-[#E5D3B3] pb-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#9A3412]">
                    {ORIGIN_LABEL[selectedTarget.origin]} · {selRegion.name}
                  </div>
                  <h3 className="truncate font-display text-base font-black text-[#2A1B12]">
                    {selectedTarget.name}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#6B4E32]">
                    <span className="inline-flex items-center gap-1">
                      <ElementEmblem category={selectedTarget.element} size={13} />
                      {selElInfo.name}
                    </span>
                    <span>·</span>
                    <span className="font-mono-num">
                      Syarat Lv.{selectedTarget.minLevel}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-[#0369A1]">
                      Lemah {selWeakInfo.name}
                    </span>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono-num text-[10px] font-black ${
                      selUnlocked
                        ? 'border-[#16A34A] bg-[#DCFCE7] text-[#166534]'
                        : 'border-[#94A3B8] bg-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {selUnlocked ? (
                      selCleared > 0 ? `Tuntas ★${selCleared}` : 'Terbuka'
                    ) : (
                      <>
                        <Lock className="h-3 w-3" /> Lv.{selectedTarget.minLevel}
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Unified Live Animated Monster Stage Preview */}
              <div
                className="relative flex h-[178px] w-full items-end justify-center overflow-hidden rounded-lg border border-[#B08A58]"
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${selRegion.glowRgba} 0%, rgba(30,22,16,0.92) 72%)`,
                }}
              >
                {selectedTarget.rigSpecies ? (
                  <MonsterVectorRig
                    species={selectedTarget.rigSpecies}
                    name={selectedTarget.name}
                    element={selectedTarget.element}
                    animState="idle"
                    starRank={selStar}
                    size={172}
                    showHudTags={false}
                  />
                ) : selectedTarget.classicSpriteUrl ? (
                  <ClassicBossStageSprite
                    name={selectedTarget.name}
                    imageUrl={selectedTarget.classicSpriteUrl}
                    element={selectedTarget.element}
                    animState="idle"
                    starRank={selStar}
                    size={162}
                    previewOnly
                  />
                ) : null}

                {selDesign && (
                  <div className="pointer-events-none absolute left-2 top-2 rounded border border-white/20 bg-black/55 px-1.5 py-0.5 text-[9px] font-bold text-[#FEF3C7]">
                    {selDesign.dna.locomotionLabel} · {selDesign.variantShortTag}
                  </div>
                )}

                <div className="pointer-events-none absolute bottom-1.5 right-2 rounded bg-black/65 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-[#FDE68A]">
                  HP {selHp.toLocaleString('id-ID')}
                </div>
              </div>

              {/* Description */}
              <p className="text-[11px] leading-snug text-[#4E3620]">
                {selectedTarget.bossDef.description}
              </p>

              {/* 3-Zone Breakable Parts Summary */}
              <div className="rounded-md border border-[#E2CFA9] bg-[#FDF8EB] px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[10px] font-extrabold text-[#7C2D12]">
                  <Crosshair className="h-3 w-3" />
                  Zona Pecah Bagian
                </div>
                <div className="mt-0.5 text-[10px] font-semibold text-[#5A3E24]">
                  {selParts
                    ? selParts.map((p) => p.name).join(' · ')
                    : selectedTarget.bossDef?.breakablePart ?? 'Kepala / Tanduk · Zirah · Ekor'}
                </div>
              </div>

              {/* Guaranteed Material + Direct Equipment / Pet Drops */}
              <div className="space-y-1.5 rounded-md border border-[#E2CFA9] bg-[#FFF9ED] p-2">
                <div className="flex items-center justify-between text-[10px] font-extrabold text-[#5A3E24]">
                  <span>Hasil Buruan & Drop</span>
                  <span className="font-mono-num text-[#B45309]">
                    +{selXp.toLocaleString('id-ID')} XP · +{selGold.toLocaleString('id-ID')} Gold
                  </span>
                </div>

                {selDropMat && (
                  <div className="flex items-center gap-2 rounded border border-[#E5D3B3] bg-white px-2 py-1">
                    <MaterialItemIcon material={selDropMat} size={28} />
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="truncate text-[11px] font-extrabold text-[#2A1B12]">
                        {selDropMat.name}
                      </div>
                      <div className="font-mono-num text-[10px] font-semibold text-[#6B4E32]">
                        Dimiliki: {profile.materials[selDropMat.id] ?? 0} · Dijamin jatuh
                      </div>
                    </div>
                  </div>
                )}

                {selTrophyMat && (
                  <div className="flex items-center justify-between rounded border border-[#FCD34D] bg-[#FFFBEB] px-2 py-1 text-[10px] font-bold text-[#92400E]">
                    <span>Trofi: {selTrophyMat.name}</span>
                    <span className="font-mono-num">
                      Dimiliki: {profile.materials[selTrophyMat.id] ?? 0}
                    </span>
                  </div>
                )}

                {selEquipDrops.length > 0 && (
                  <div className="pt-0.5">
                    <div className="mb-1 text-[9px] font-extrabold uppercase tracking-wide text-[#7C5A34]">
                      Drop Equip Langsung (
                      {Math.round((selectedTarget.bossDef?.dropEquipmentChance ?? 0.25) * 100)}%)
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {selEquipDrops.slice(0, 3).map((eq) => {
                        const owned = profile.ownedEquipmentIds.includes(eq.id);
                        return (
                          <div
                            key={eq.id}
                            title={`${eq.name} (${eq.slot})`}
                            className="flex flex-col items-center rounded border border-[#E5D3B3] bg-white p-1 text-center"
                          >
                            <EquipmentItemIcon equipment={eq} size={26} />
                            <span className="mt-0.5 line-clamp-1 text-[8px] font-extrabold text-[#2A1B12]">
                              {eq.name}
                            </span>
                            {owned && (
                              <span className="text-[8px] font-bold text-[#15803D]">Dimiliki</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selPetDrop && (
                  <div className="text-[10px] font-bold text-[#0369A1]">
                    Peluang Pet Langka: {selPetDrop.name} (
                    {Math.round((selectedTarget.bossDef?.dropPetChance ?? 0.15) * 100)}%)
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Controls: Unlimited Star Rank Selector + Auto-Repeat + Primary Launch CTA */}
            <div className="mt-3 space-y-2 border-t border-[#E5D3B3] pt-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-extrabold text-[#5A3E24]">
                    Peringkat Bintang ({selStarMeta.tierName})
                  </div>
                  <div className="inline-flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((idx) => {
                      const filled = idx <= selStarMeta.filledCount;
                      return (
                        <Star
                          key={idx}
                          className="h-3.5 w-3.5"
                          style={{
                            color: filled ? selStarMeta.starColor : '#CBD5E1',
                            fill: filled ? selStarMeta.starColor : 'transparent',
                          }}
                        />
                      );
                    })}
                    <span
                      className="ml-1 font-mono-num text-xs font-black"
                      style={{
                        color: selStarMeta.isPrismatic ? '#7E22CE' : selStarMeta.badgeText,
                      }}
                    >
                      ★{selStar}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    disabled={selStar <= 1}
                    onClick={() => onChangeStar(selectedTarget.id, -1)}
                    className="flex h-7 w-7 items-center justify-center rounded border border-[#B08A58] bg-[#FDF8EB] text-[#4A2E1B] hover:bg-[#F5E6C8] disabled:opacity-40 cursor-pointer"
                    aria-label="Turunkan bintang"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-[44px] text-center font-mono-num text-xs font-black text-[#2A1B12]">
                    ★{selStar}/{selMaxStar}
                  </span>
                  <button
                    type="button"
                    disabled={selStar >= selMaxStar}
                    onClick={() => onChangeStar(selectedTarget.id, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded border border-[#B08A58] bg-[#FDF8EB] text-[#4A2E1B] hover:bg-[#F5E6C8] disabled:opacity-40 cursor-pointer"
                    aria-label="Naikkan bintang"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <AnimatedToggle
                  checked={autoRepeat}
                  onChange={onToggleAutoRepeat}
                  label="Ulang Otomatis"
                  activeColor="#15803D"
                  className="bg-[#5E381B] text-[#FEF3C7]"
                />

                <ImpactButton
                  disabled={!selUnlocked}
                  onClick={() => {
                    if (!selUnlocked) return;
                    onLaunchLarge(selectedTarget.bossDef);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border-2 px-4 py-2 text-xs font-black tracking-wide shadow transition whitespace-nowrap ${
                    selUnlocked
                      ? 'border-[#7F1D1D] bg-gradient-to-b from-[#DC2626] to-[#991B1B] text-[#FEF9C3] hover:brightness-110'
                      : 'border-[#94A3B8] bg-[#CBD5E1] text-[#475569] cursor-not-allowed'
                  }`}
                >
                  {selUnlocked ? (
                    <>
                      <Skull className="h-4 w-4" />
                      Buru Sekarang ★{selStar}
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      Butuh Lv.{selectedTarget.minLevel}
                    </>
                  )}
                </ImpactButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
