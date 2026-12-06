import React, { useEffect, useState } from 'react';
import { FastForward } from '../sprites/NinjaSagaIcons';
import type { Mission34SceneSpec } from '../../game/mission34Scenes';
import { preloadJutsuSpritesheets } from '../../game/jutsuSpritesheetAtlas';
import { prewarmShinobiStrips } from '../../game/shinobiSpritesheetEngine';
import type { BattleConfig, BattleUnit, NinjaProfile } from '../../game/types';
import { ShinobiSprite } from '../sprites/ShinobiSprite';
import { useVfx } from '../vfx/VfxContext';

interface MissionRunLoadingOverlayProps {
  profile: NinjaProfile;
  playerUnit?: BattleUnit;
  config: BattleConfig;
  scene: Mission34SceneSpec;
  onComplete: () => void;
}

/**
 * Classic Ninja Saga Running-Shinobi Mission Transition Loading Screen.
 * Shows the player's actual live ShinobiSprite sprinting along a scrolling 3/4 road
 * toward the mission arena while pre-warming the 6-frame jutsu spritesheets.
 */
export const MissionRunLoadingOverlay: React.FC<MissionRunLoadingOverlayProps> = ({
  profile,
  playerUnit,
  config,
  scene,
  onComplete,
}) => {
  const { prefersReducedMotion } = useVfx();
  const [progress, setProgress] = useState(0);
  const [scrollTick, setScrollTick] = useState(0);

  useEffect(() => {
    // Pre-warm all equipped jutsu 6-frame spritesheets + Shinobi 8-action PNG strips
    preloadJutsuSpritesheets(profile.equippedJutsuIds);
    prewarmShinobiStrips({
      appearance: playerUnit?.appearance ?? profile.appearance,
      element: playerUnit?.element ?? profile.primaryElement,
      outfitPrimary: playerUnit?.outfitPrimary,
      outfitAccent: playerUnit?.outfitAccent,
      weaponId: playerUnit?.weaponId,
      weaponStyle: playerUnit?.weaponStyle,
      weaponPrimaryColor: playerUnit?.weaponPrimaryColor,
      weaponAccentColor: playerUnit?.weaponAccentColor,
      weaponAuraColor: playerUnit?.weaponAuraColor,
      backStyle: playerUnit?.backStyle,
      backPrimaryColor: playerUnit?.backPrimaryColor,
      backAccentColor: playerUnit?.backAccentColor,
      backAuraColor: playerUnit?.backAuraColor,
      bloodlineColor: playerUnit?.bloodlineColor,
      reincarnationCount: playerUnit?.reincarnationCount ?? 0,
    });

    const totalMs = prefersReducedMotion ? 550 : 1280;
    const startTs = performance.now();
    let rafId = 0;
    let finished = false;

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgress(pct);
      setScrollTick(elapsed);

      if (elapsed >= totalMs) {
        if (!finished) {
          finished = true;
          onComplete();
        }
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      finished = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [onComplete, prefersReducedMotion, profile.equippedJutsuIds]);

  const bgShiftX = prefersReducedMotion ? 0 : -((scrollTick * 0.24) % 480);
  const roadShiftX = prefersReducedMotion ? 0 : -((scrollTick * 0.56) % 240);
  const dustPhase = (scrollTick % 360) / 360;
  const enemySummary =
    config.enemies.length === 1
      ? `${config.enemies[0].name} (Lv.${config.enemies[0].level})`
      : `${config.enemies[0]?.name ?? 'Musuh'} + ${config.enemies.length - 1} lainnya`;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0C0908]/92 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border-4 border-[#6E4423] bg-[#1D120B] shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
        {/* Top Classic Ninja Saga Wooden Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#4A2B14] bg-gradient-to-b from-[#6B3F1F] to-[#432510] px-4 py-2.5">
          <div className="min-w-0">
            <div className="truncate font-display text-sm font-black tracking-wide text-[#FEF3C7] sm:text-base">
              {config.title}
            </div>
            <div className="truncate text-[11px] font-semibold text-[#E8CFA6]">
              {scene.locationLabel} · {scene.timeLabel}
            </div>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="ns-btn-wood inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-extrabold text-[#FEF3C7] cursor-pointer"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>Lewati</span>
          </button>
        </div>

        {/* Scrolling 3/4 Ninja Saga Road Stage with Running Player Shinobi */}
        <div className="relative h-[268px] w-full overflow-hidden sm:h-[296px]">
          {/* Scrolling 3/4 Master Backdrop */}
          <div
            className="absolute inset-y-0 left-0 flex w-[240%]"
            style={{
              transform: `translate3d(${bgShiftX.toFixed(1)}px, 0, 0)`,
              filter: scene.filterCss,
            }}
          >
            <img
              src={scene.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-1/2 object-cover object-bottom"
            />
            <img
              src={scene.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-1/2 -scale-x-100 object-cover object-bottom"
            />
          </div>

          {/* Time-of-day atmospheric gradient */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: scene.skyWashCss }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160E09]/85 via-transparent to-black/20" />

          {/* Scrolling 3/4 Perspective Ground Road & Wooden Fence Streaks */}
          <svg
            viewBox="0 0 960 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 h-[86px] w-[140%]"
            style={{
              transform: `translate3d(${roadShiftX.toFixed(1)}px, 0, 0)`,
            }}
          >
            <rect x="0" y="34" width="1200" height="86" fill="#5D3E26" opacity="0.72" />
            <line x1="0" y1="36" x2="1200" y2="36" stroke="#2D1A0E" strokeWidth="4" />
            {[0, 120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
              <g key={x}>
                <rect x={x + 18} y="14" width="12" height="32" fill="#4E2F1A" stroke="#180E08" strokeWidth="2" />
                <ellipse cx={x + 56} cy="78" rx="28" ry="6" fill="#3B2514" opacity="0.45" />
                <line x1={x + 10} y1="98" x2={x + 76} y2="98" stroke="#E7C89C" strokeWidth="2.5" opacity="0.32" />
              </g>
            ))}
          </svg>

          {/* Anime Sprint Speedlines */}
          {!prefersReducedMotion && (
            <svg
              viewBox="0 0 800 280"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            >
              <line x1="40" y1="62" x2="210" y2="62" stroke="#FEF9C3" strokeWidth="2.2" />
              <line x1="560" y1="88" x2="770" y2="88" stroke="#FEF9C3" strokeWidth="2" />
              <line x1="80" y1="184" x2="260" y2="184" stroke="#FFFFFF" strokeWidth="2.4" />
              <line x1="520" y1="210" x2="740" y2="210" stroke="#FDE68A" strokeWidth="2" />
            </svg>
          )}

          {/* Player's Live Running ShinobiSprite (Classic Ninja Saga Sprint!) */}
          <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2">
            {/* Ground Contact Shadow */}
            <div
              className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-black/50 blur-[2px]"
              style={{ width: 108, height: 18 }}
            />

            {/* Animated Dust Puffs trailing behind boots */}
            {!prefersReducedMotion && (
              <svg
                viewBox="0 0 120 60"
                className="absolute bottom-1 -left-24 h-12 w-28 overflow-visible"
              >
                <circle
                  cx={92 - dustPhase * 52}
                  cy={42 - dustPhase * 12}
                  r={10 + dustPhase * 8}
                  fill="#E8D3B0"
                  opacity={(1 - dustPhase) * 0.72}
                />
                <circle
                  cx={76 - ((dustPhase + 0.5) % 1) * 52}
                  cy={46 - ((dustPhase + 0.5) % 1) * 10}
                  r={8 + ((dustPhase + 0.5) % 1) * 7}
                  fill="#D4B483"
                  opacity={(1 - ((dustPhase + 0.5) % 1)) * 0.65}
                />
              </svg>
            )}

            <ShinobiSprite
              appearance={playerUnit?.appearance ?? profile.appearance}
              element={playerUnit?.element ?? profile.primaryElement}
              animState="run"
              facing="right"
              size={196}
              outfitPrimary={playerUnit?.outfitPrimary}
              outfitAccent={playerUnit?.outfitAccent}
              outfitAuraColor={playerUnit?.outfitAuraColor}
              headgearPrimaryColor={playerUnit?.headgearPrimaryColor}
              headgearAccentColor={playerUnit?.headgearAccentColor}
              headgearAuraColor={playerUnit?.headgearAuraColor}
              headgearTier={playerUnit?.headgearTier}
              bodyTier={playerUnit?.bodyTier}
              vambraceStyle={playerUnit?.vambraceStyle}
              vambracePrimaryColor={playerUnit?.vambracePrimaryColor}
              vambraceAccentColor={playerUnit?.vambraceAccentColor}
              vambraceAuraColor={playerUnit?.vambraceAuraColor}
              vambraceTier={playerUnit?.vambraceTier}
              greavesStyle={playerUnit?.greavesStyle}
              greavesPrimaryColor={playerUnit?.greavesPrimaryColor}
              greavesAccentColor={playerUnit?.greavesAccentColor}
              greavesAuraColor={playerUnit?.greavesAuraColor}
              greavesTier={playerUnit?.greavesTier}
              weaponId={playerUnit?.weaponId}
              weaponStyle={playerUnit?.weaponStyle}
              weaponPrimaryColor={playerUnit?.weaponPrimaryColor}
              weaponAccentColor={playerUnit?.weaponAccentColor}
              weaponAuraColor={playerUnit?.weaponAuraColor}
              weaponTier={playerUnit?.weaponTier}
              backStyle={playerUnit?.backStyle}
              backPrimaryColor={playerUnit?.backPrimaryColor}
              backAccentColor={playerUnit?.backAccentColor}
              backAuraColor={playerUnit?.backAuraColor}
              modularVisuals={playerUnit?.modularVisuals}
              bloodlineColor={playerUnit?.bloodlineColor}
              reincarnationCount={playerUnit?.reincarnationCount ?? 0}
            />
          </div>
        </div>

        {/* Bottom Parchment Progress Strip */}
        <div className="border-t-2 border-[#4A2B14] bg-gradient-to-b from-[#F5E4C3] to-[#E2C290] px-4 py-3 text-[#2B170A]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
            <span>
              Menuju Arena Misi · Target: <span className="text-[#8E1B1B]">{enemySummary}</span>
            </span>
            <span className="font-mono-num tabular-nums text-[#5B3214]">
              Memuat Jurus & Arena · {progress}%
            </span>
          </div>

          <div className="mt-2 h-3 w-full overflow-hidden rounded-full border-2 border-[#4A2B14] bg-[#2D1A0E]">
            <div
              className="h-full bg-gradient-to-r from-[#EA580C] via-[#FACC15] to-[#4ADE80] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
