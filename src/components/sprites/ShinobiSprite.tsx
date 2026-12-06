import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  blendRigBonePoses,
  evaluateRigBonePose,
  renderArticulatedShinobiLive,
  sampleRigBoneFrame,
  type RigBonePose,
  type RigCharacterSpec,
  type RigExpression,
} from '../../game/KimetsuRiggingEngine';
import { normalizeAppearance } from '../../game/customization';
import type { KimetsuArchetypeId } from '../../game/kimetsuSpritesheetEngine';
import {
  ALL_SHINOBI_SHEET_ACTIONS,
  SHINOBI_ACTION_META,
  bakeShinobiFallbackStrip,
  buildShinobiSheetSignature,
  getOrBakeShinobiStrip,
  isEnemyKimetsuSpec,
  mapAnimStateToSheetAction,
  toKimetsuRigSpec,
  type BakedSpritesheetStrip,
  type ShinobiAnimState,
  type ShinobiSheetAction,
  type ShinobiSheetBuildSpec,
} from '../../game/shinobiSpritesheetEngine';
import type {
  AppearanceConfig,
  BackVisualStyle,
  ElementType,
  GreavesVisualStyle,
  VambraceVisualStyle,
  WeaponVisualStyle,
} from '../../game/types';

export type { ShinobiAnimState, ShinobiSheetAction };

export interface ShinobiSpriteProps {
  appearance: AppearanceConfig;
  outfitPrimary?: string;
  outfitAccent?: string;
  weaponId?: string;
  weaponStyle?: WeaponVisualStyle;
  backStyle?: BackVisualStyle;
  bloodlineColor?: string;
  element?: ElementType;
  facing?: 'right' | 'left';
  animState?: ShinobiAnimState;
  size?: number;
  /** Renders crisp zoomed 3/4 bust crop tightly framing head, hair & shoulders */
  portraitOnly?: boolean;
  /** Freezes playback on frame 0 (classic 3/4 standing pose) */
  staticPreview?: boolean;
  /** Solid dark silhouette inspection mode */
  silhouetteMode?: boolean;
  /** Recoil white impact flash overlay */
  hitFlash?: boolean;
  /** Reincarnation prestige count */
  reincarnationCount?: number;
  weaponPrimaryColor?: string;
  weaponAccentColor?: string;
  weaponAuraColor?: string;
  backPrimaryColor?: string;
  backAccentColor?: string;
  backAuraColor?: string;
  outfitAuraColor?: string;
  /** Explicit Kimetsu archetype override for Shinobi enemies */
  kimetsuArchetype?: KimetsuArchetypeId;
  /** Legacy & auxiliary compatibility props */
  variantSeed?: number;
  labelHint?: string;
  ringColor?: string;
  headgearPrimaryColor?: string;
  headgearAccentColor?: string;
  headgearAuraColor?: string;
  vambraceStyle?: VambraceVisualStyle;
  vambracePrimaryColor?: string;
  vambraceAccentColor?: string;
  vambraceAuraColor?: string;
  greavesStyle?: GreavesVisualStyle;
  greavesPrimaryColor?: string;
  greavesAccentColor?: string;
  greavesAuraColor?: string;
  headgearTier?: string;
  bodyTier?: string;
  vambraceTier?: string;
  greavesTier?: string;
  weaponTier?: string;
  expression?: string;
  lowHp?: boolean;
  hpRatio?: number;
  chakraRatio?: number;
  comboCount?: number;
  worldOffsetX?: number;
  forceRig?: boolean;
  showRigGuides?: boolean;
  showHeadGuides?: boolean;
  showSkeletonOverlay?: boolean;
  modularVisuals?: unknown;
  rigOptions?: { playbackRate?: number } | unknown;
  rigVariantOverride?: unknown;
  puppetAtlasId?: unknown;
  renderMode?: unknown;
  hybridPartMask?: unknown;
  studioLightAngle?: unknown;
  highlightPartGroup?: unknown;
  previewVfxShapeId?: unknown;
  selectedSkeletonBoneId?: unknown;
  onPoseSample?: unknown;
  className?: string;
}

function getPlaybackRate(rigOptions: unknown): number {
  if (
    rigOptions &&
    typeof rigOptions === 'object' &&
    'playbackRate' in rigOptions &&
    typeof (rigOptions as { playbackRate?: unknown }).playbackRate === 'number'
  ) {
    return Math.max(0.35, Math.min(3.0, (rigOptions as { playbackRate: number }).playbackRate));
  }
  return 1;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function mapExpressionOverride(expression?: string): RigExpression | undefined {
  if (!expression) return undefined;
  switch (expression) {
    case 'marah':
    case 'fokus':
    case 'fierce':
      return 'fierce';
    case 'terkejut':
    case 'sakit':
    case 'wince':
      return 'wince';
    case 'senyum':
    case 'percaya_diri':
    case 'menang':
    case 'proud':
      return 'proud';
    case 'ko':
    case 'kalah':
      return 'ko';
    case 'serius':
    case 'netral':
    case 'neutral':
      return 'neutral';
    default:
      return undefined;
  }
}

const POSE_BLEND_DURATION_SEC = 0.125;

/**
 * 100% Offline 3.7-Head Articulated Kimetsu 2D Skeleton Canvas (Player Characters).
 * Renders synchronously on frame 0 with 0ms asset-decode delay, smooth 60 FPS
 * hierarchical bone articulation, automatic blinking, cross-state pose blending,
 * and zero raster sticker seams.
 */
const ArticulatedKimetsuLiveCanvas: React.FC<{
  rigSpec: RigCharacterSpec;
  specSig: string;
  sheetAction: ShinobiSheetAction;
  size: number;
  facing: 'right' | 'left';
  portraitOnly: boolean;
  staticPreview: boolean;
  lowHp: boolean;
  expressionOverride?: RigExpression;
  playbackRate: number;
  filterCss: string;
  className: string;
}> = ({
  rigSpec,
  specSig,
  sheetAction,
  size,
  facing,
  portraitOnly,
  staticPreview,
  lowHp,
  expressionOverride,
  playbackRate,
  filterCss,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Refs for smooth 60 FPS rAF loop without re-subscribing on every prop tweak
  const rigSpecRef = useRef<RigCharacterSpec>(rigSpec);
  rigSpecRef.current = rigSpec;

  const activeActionRef = useRef<ShinobiSheetAction>(sheetAction);
  const actionStartMsRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : 0
  );
  const blendFromPoseRef = useRef<RigBonePose | null>(null);
  const blendStartMsRef = useRef<number>(0);
  const lastRenderedPoseRef = useRef<RigBonePose>(sampleRigBoneFrame('idle', 0));
  const lowHpRef = useRef<boolean>(lowHp);
  const playbackRateRef = useRef<number>(playbackRate);
  const expressionRef = useRef<RigExpression | undefined>(expressionOverride);

  lowHpRef.current = lowHp;
  playbackRateRef.current = playbackRate;
  expressionRef.current = expressionOverride;

  // Trigger smooth cross-state bone blend whenever sheetAction changes
  useEffect(() => {
    if (activeActionRef.current !== sheetAction) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      blendFromPoseRef.current = lastRenderedPoseRef.current;
      blendStartMsRef.current = now;
      actionStartMsRef.current = now;
      activeActionRef.current = sheetAction;
    }
  }, [sheetAction]);

  // Synchronous DPR sizing + instant render + 60 FPS articulated bone loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr =
      typeof window !== 'undefined'
        ? Math.min(2.5, Math.max(2, window.devicePixelRatio || 1))
        : 2;
    const pixelW = Math.max(64, Math.round(size * dpr));
    const pixelH = Math.max(64, Math.round(size * dpr));
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }

    const applyExpr = (pose: RigBonePose): RigBonePose => {
      const override = expressionRef.current;
      if (!override || activeActionRef.current === 'dead') return pose;
      if (pose.expression === override) return pose;
      return { ...pose, expression: override };
    };

    // Mode 1: Static Bust-Up Portrait or Static Full-Body or Reduced Motion
    if (staticPreview || prefersReducedMotion()) {
      const basePose = applyExpr(
        sampleRigBoneFrame(portraitOnly ? 'idle' : activeActionRef.current, 0)
      );
      lastRenderedPoseRef.current = basePose;
      renderArticulatedShinobiLive(ctx, pixelW, pixelH, rigSpecRef.current, basePose, {
        portraitOnly,
        drawGroundShadow: !portraitOnly,
      });
      return;
    }

    // Paint frame 0 immediately so there is ZERO blank frame on mount or customization click!
    const initialPose = applyExpr(
      evaluateRigBonePose(portraitOnly ? 'idle' : activeActionRef.current, 0, {
        lowHp: lowHpRef.current,
        liveTimeSec: 0,
      })
    );
    lastRenderedPoseRef.current = initialPose;
    renderArticulatedShinobiLive(ctx, pixelW, pixelH, rigSpecRef.current, initialPose, {
      portraitOnly,
      drawGroundShadow: !portraitOnly,
    });

    // Mode 2: Silky 60 FPS articulated skeleton loop (both full-body & living portrait!)
    let rafId = 0;
    const originMs = performance.now();

    const tick = (nowMs: number) => {
      const rate = playbackRateRef.current;
      const action = portraitOnly ? 'idle' : activeActionRef.current;
      const elapsedActionSec = Math.max(0, ((nowMs - actionStartMsRef.current) / 1000) * rate);
      const liveTimeSec = Math.max(0, (nowMs - originMs) / 1000);

      const targetPose = applyExpr(
        evaluateRigBonePose(action, elapsedActionSec, {
          lowHp: lowHpRef.current,
          liveTimeSec,
        })
      );

      let finalPose = targetPose;
      if (!portraitOnly && blendFromPoseRef.current) {
        const blendElapsed = (nowMs - blendStartMsRef.current) / 1000;
        const blendT = Math.min(1, blendElapsed / POSE_BLEND_DURATION_SEC);
        if (blendT >= 1) {
          blendFromPoseRef.current = null;
        } else {
          const eased = 1 - Math.pow(1 - blendT, 3);
          finalPose = blendRigBonePoses(blendFromPoseRef.current, targetPose, eased);
        }
      }

      lastRenderedPoseRef.current = finalPose;
      renderArticulatedShinobiLive(ctx, pixelW, pixelH, rigSpecRef.current, finalPose, {
        portraitOnly,
        drawGroundShadow: !portraitOnly,
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    specSig,
    size,
    portraitOnly,
    staticPreview,
    expressionOverride,
    staticPreview ? sheetAction : 'live',
  ]);

  return (
    <div
      className={`relative inline-block shrink-0 select-none ${
        portraitOnly ? 'overflow-hidden' : ''
      } ${className}`}
      style={{
        width: size,
        height: size,
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        transformOrigin: portraitOnly ? '50% 50%' : '50% 100%',
      }}
      aria-label={portraitOnly ? 'Potret Shinobi 3.7 Kepala' : undefined}
      data-spritesheet-action={sheetAction}
      data-spritesheet-style="kimetsu-rig2d-3.7h-60fps"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        style={{
          filter: filterCss,
          willChange: 'transform',
        }}
      />
    </div>
  );
};

/**
 * 100% Offline Enemy Kimetsu Full Spritesheet Player with rAF Weighted Anime
 * Timing & Living Micro-Motion (breathing, stride bob, lunge punch, recoil).
 */
const EnemyKimetsuSheetPlayer: React.FC<{
  buildSpec: ShinobiSheetBuildSpec;
  specSig: string;
  sheetAction: ShinobiSheetAction;
  size: number;
  facing: 'right' | 'left';
  portraitOnly: boolean;
  staticPreview: boolean;
  playbackRate: number;
  filterCss: string;
  className: string;
}> = ({
  buildSpec,
  specSig,
  sheetAction,
  size,
  facing,
  portraitOnly,
  staticPreview,
  playbackRate,
  filterCss,
  className,
}) => {
  const [strip, setStrip] = useState<BakedSpritesheetStrip | null>(() => {
    if (typeof document === 'undefined') return null;
    return bakeShinobiFallbackStrip(sheetAction, buildSpec);
  });

  useEffect(() => {
    let alive = true;
    const syncHit = bakeShinobiFallbackStrip(sheetAction, buildSpec);
    if (syncHit) {
      setStrip(syncHit);
      return () => {
        alive = false;
      };
    }
    getOrBakeShinobiStrip(sheetAction, buildSpec).then((baked) => {
      if (alive) setStrip(baked);
    });
    return () => {
      alive = false;
    };
  }, [sheetAction, specSig, buildSpec]);

  const spriteDivRef = useRef<HTMLDivElement | null>(null);
  const frameCount = strip?.frameCount ?? 4;
  const meta = SHINOBI_ACTION_META[sheetAction];
  const fps = strip?.fps ?? meta.fps;
  const loop = strip?.loop ?? meta.loop;
  const holdLast = strip?.holdLast ?? meta.holdLast;

  useEffect(() => {
    const el = spriteDivRef.current;
    if (!el) return;

    if (staticPreview || portraitOnly || frameCount <= 1 || prefersReducedMotion()) {
      el.style.backgroundPosition = '0% 0%';
      el.style.transform = '';
      return;
    }

    const weights = meta.enemyFrameWeights;
    const baseFrameMs = Math.max(55, 1000 / Math.max(1, fps * 0.85 * playbackRate));
    const frameDurations = Array.from({ length: frameCount }, (_, i) => {
      const w = weights[i % weights.length] ?? 1;
      return baseFrameMs * w;
    });
    const totalCycleMs = frameDurations.reduce((a, b) => a + b, 0);

    let rafId = 0;
    let startMs: number | null = null;
    let lastIdx = -1;

    const tick = (nowMs: number) => {
      if (startMs === null) startMs = nowMs;
      const rawElapsed = nowMs - startMs;
      const tMs = loop ? rawElapsed % totalCycleMs : Math.min(rawElapsed, totalCycleMs);

      let acc = 0;
      let idx = 0;
      for (let i = 0; i < frameCount; i++) {
        acc += frameDurations[i];
        if (tMs <= acc || i === frameCount - 1) {
          idx = i;
          break;
        }
      }
      if (!loop && !holdLast && rawElapsed >= totalCycleMs) {
        idx = 0;
      }

      if (idx !== lastIdx) {
        lastIdx = idx;
        const posX = frameCount > 1 ? (idx / (frameCount - 1)) * 100 : 0;
        el.style.backgroundPosition = `${posX}% 0%`;
      }

      const sec = rawElapsed / 1000;
      let tx = 0;
      let ty = 0;
      let sx = 1;
      let sy = 1;
      let rot = 0;

      if (sheetAction === 'idle') {
        const b = Math.sin(sec * 3.1);
        sy = 1 + b * 0.016;
        sx = 1 - b * 0.008;
      } else if (sheetAction === 'run') {
        const s = Math.sin(sec * 13);
        ty = -Math.abs(s) * 4.5;
        rot = 2.5 + s * 1.4;
      } else if (sheetAction === 'attack') {
        const p = Math.min(1, rawElapsed / totalCycleMs);
        const surge = Math.sin(p * Math.PI);
        tx = surge * 8;
        sx = 1 + surge * 0.04;
      } else if (sheetAction === 'hit') {
        const p = Math.min(1, rawElapsed / totalCycleMs);
        const recoil = Math.sin(p * Math.PI);
        tx = -recoil * 9;
        rot = -recoil * 5;
      } else if (sheetAction === 'cast') {
        const pulse = Math.sin(sec * 8);
        ty = -2.5 + pulse * 1.6;
        sy = 1.015 + pulse * 0.012;
      }

      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(
        2
      )}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

      if (loop || rawElapsed < totalCycleMs + 60) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        el.style.transform = '';
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sheetAction, frameCount, fps, loop, holdLast, playbackRate, staticPreview, portraitOnly, meta]);

  if (portraitOnly) {
    return (
      <div
        className={`relative inline-block shrink-0 select-none overflow-hidden ${className}`}
        style={{
          width: size,
          height: size,
          transform: facing === 'left' ? 'scaleX(-1)' : undefined,
          transformOrigin: '50% 50%',
        }}
        aria-label="Potret Musuh Shinobi"
      >
        <div
          style={{
            width: size * 2.15,
            height: size * 2.15,
            marginLeft: -size * 0.56,
            marginTop: -size * 0.14,
            backgroundImage: strip ? `url("${strip.dataUrl}")` : undefined,
            backgroundRepeat: 'no-repeat',
            backgroundSize: `${frameCount * 100}% 100%`,
            backgroundPosition: '0% 0%',
            filter: filterCss,
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative inline-block shrink-0 select-none ${className}`}
      style={{
        width: size,
        height: size,
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        transformOrigin: '50% 100%',
      }}
      data-spritesheet-action={sheetAction}
      data-spritesheet-style="kimetsu-offline-enemy-raf"
    >
      <div
        ref={spriteDivRef}
        className="h-full w-full"
        style={{
          backgroundImage: strip ? `url("${strip.dataUrl}")` : undefined,
          backgroundRepeat: 'no-repeat',
          backgroundSize: `${frameCount * 100}% 100%`,
          backgroundPosition: '0% 0%',
          transformOrigin: '50% 95%',
          filter: filterCss,
          willChange: 'transform, background-position',
        }}
      />
    </div>
  );
};

/**
 * 100% Offline Shinobi Renderer.
 * - Player Shinobi: True 3.7-head articulated Kimetsu 2D skeleton rendered at 60 FPS
 *   with zero raster seams, real knee/elbow/hip/shoulder kinematics, and 0ms startup.
 * - Shinobi Enemies: rAF weighted anime cel timing with subtle living micro-motion.
 */
export const ShinobiSprite: React.FC<ShinobiSpriteProps> = ({
  appearance,
  outfitPrimary,
  outfitAccent,
  outfitAuraColor,
  weaponId,
  weaponStyle = 'katana',
  backStyle = 'tidak_ada',
  bloodlineColor,
  element,
  facing = 'right',
  animState = 'idle',
  size = 152,
  portraitOnly = false,
  staticPreview = false,
  silhouetteMode = false,
  hitFlash = false,
  lowHp = false,
  expression,
  reincarnationCount = 0,
  weaponPrimaryColor,
  weaponAccentColor,
  weaponAuraColor,
  backPrimaryColor,
  backAccentColor,
  backAuraColor,
  kimetsuArchetype,
  rigOptions,
  className = '',
}) => {
  const normApp = useMemo(() => normalizeAppearance(appearance), [appearance]);
  const sheetAction = useMemo(() => mapAnimStateToSheetAction(animState), [animState]);

  const buildSpec: ShinobiSheetBuildSpec = useMemo(
    () => ({
      appearance: normApp,
      outfitPrimary,
      outfitAccent,
      outfitAuraColor,
      weaponId,
      weaponStyle,
      weaponPrimaryColor,
      weaponAccentColor,
      weaponAuraColor,
      backStyle,
      backPrimaryColor,
      backAccentColor,
      backAuraColor,
      element,
      bloodlineColor,
      reincarnationCount,
      kimetsuArchetype,
    }),
    [
      normApp,
      outfitPrimary,
      outfitAccent,
      outfitAuraColor,
      weaponId,
      weaponStyle,
      weaponPrimaryColor,
      weaponAccentColor,
      weaponAuraColor,
      backStyle,
      backPrimaryColor,
      backAccentColor,
      backAuraColor,
      element,
      bloodlineColor,
      reincarnationCount,
      kimetsuArchetype,
    ]
  );

  const specSig = useMemo(() => buildShinobiSheetSignature(buildSpec), [buildSpec]);
  const rigSpec = useMemo(() => toKimetsuRigSpec(buildSpec), [buildSpec]);
  const playbackRate = getPlaybackRate(rigOptions);
  const expressionOverride = mapExpressionOverride(expression);

  const filterCss = silhouetteMode
    ? 'brightness(0) contrast(1.2)'
    : hitFlash
    ? 'brightness(2.8) saturate(0.2) drop-shadow(0 0 8px rgba(255,255,255,0.95))'
    : 'drop-shadow(0 5px 7px rgba(10,8,16,0.38))';

  if (isEnemyKimetsuSpec(buildSpec)) {
    return (
      <EnemyKimetsuSheetPlayer
        buildSpec={buildSpec}
        specSig={specSig}
        sheetAction={sheetAction}
        size={size}
        facing={facing}
        portraitOnly={portraitOnly}
        staticPreview={staticPreview}
        playbackRate={playbackRate}
        filterCss={filterCss}
        className={className}
      />
    );
  }

  return (
    <ArticulatedKimetsuLiveCanvas
      rigSpec={rigSpec}
      specSig={specSig}
      sheetAction={sheetAction}
      size={size}
      facing={facing}
      portraitOnly={portraitOnly}
      staticPreview={staticPreview}
      lowHp={lowHp}
      expressionOverride={expressionOverride}
      playbackRate={playbackRate}
      filterCss={filterCss}
      className={className}
    />
  );
};

/**
 * Interactive 100% Offline Spritesheet Strip & Full 6x6 Sheet Inspector.
 */
export const ShinobiSpritesheetStripPreview: React.FC<{
  spec: ShinobiSheetBuildSpec;
  action: ShinobiSheetAction;
  onSelectAction?: (next: ShinobiSheetAction) => void;
}> = ({ spec, action, onSelectAction }) => {
  const sig = useMemo(() => buildShinobiSheetSignature(spec), [spec]);
  const [strip, setStrip] = useState<BakedSpritesheetStrip | null>(() =>
    typeof document === 'undefined' ? null : bakeShinobiFallbackStrip(action, spec)
  );
  const [showFullGrid, setShowFullGrid] = useState(false);

  useEffect(() => {
    let alive = true;
    const syncHit = bakeShinobiFallbackStrip(action, spec);
    if (syncHit) {
      setStrip(syncHit);
      return () => {
        alive = false;
      };
    }
    getOrBakeShinobiStrip(action, spec).then((baked) => {
      if (alive) setStrip(baked);
    });
    return () => {
      alive = false;
    };
  }, [action, sig, spec]);

  const meta = SHINOBI_ACTION_META[action];
  const cols = strip?.frameCount ?? meta.frameCount;

  return (
    <div className="rounded-lg border-2 border-[#3E2412] bg-[#16121A] p-2.5 text-[#F6EBCD]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-bold tracking-wide text-[#FACC15]">
          Spritesheet Offline · {meta.label} ({cols} Frame · 3.7H Rig)
        </div>
        <button
          type="button"
          onClick={() => setShowFullGrid((v) => !v)}
          className={`rounded border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
            showFullGrid
              ? 'border-[#38BDF8] bg-[#0C4A6E] text-[#E0F2FE]'
              : 'border-[#54341C] bg-[#241A15] text-[#D6C7A8] hover:border-[#F59E0B]'
          }`}
        >
          {showFullGrid ? 'Tampil Strip Aksi' : `Grid Penuh 6×${cols}`}
        </button>
      </div>

      {onSelectAction && !showFullGrid && (
        <div className="mb-2 flex flex-wrap gap-1">
          {ALL_SHINOBI_SHEET_ACTIONS.map((act) => (
            <button
              key={act}
              type="button"
              onClick={() => onSelectAction(act)}
              className={`rounded border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                act === action
                  ? 'border-[#FACC15] bg-[#C13020] text-white'
                  : 'border-[#54341C] bg-[#241A15] text-[#D6C7A8] hover:border-[#F59E0B]'
              }`}
            >
              {act.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {strip && !showFullGrid && (
        <div className="overflow-x-auto rounded border border-[#3E2412] bg-[repeating-conic-gradient(#1F1B24_0%_25%,#282330_0%_50%)_50%/16px_16px] p-1.5">
          <div className="flex items-center gap-1.5" style={{ minWidth: strip.frameCount * 76 }}>
            {Array.from({ length: strip.frameCount }).map((_, idx) => (
              <div
                key={idx}
                className="relative flex h-18 w-18 shrink-0 items-center justify-center rounded border border-[#54341C]/80 bg-[#0E0B12]/45"
              >
                <div
                  className="h-16 w-16"
                  style={{
                    backgroundImage: `url("${strip.dataUrl}")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: `${strip.frameCount * 100}% 100%`,
                    backgroundPosition: `${
                      strip.frameCount > 1 ? (idx / (strip.frameCount - 1)) * 100 : 0
                    }% 0%`,
                  }}
                />
                <span className="pointer-events-none absolute right-0.5 bottom-0 font-mono-num text-[9px] font-bold text-[#FDE68A]/85">
                  F{idx + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {strip?.fullSheetDataUrl && showFullGrid && (
        <div className="rounded border border-[#3E2412] bg-[repeating-conic-gradient(#1F1B24_0%_25%,#282330_0%_50%)_50%/16px_16px] p-2">
          <img
            src={strip.fullSheetDataUrl}
            alt={`Offline Full 6x${cols} Kimetsu Spritesheet`}
            className="mx-auto max-h-80 w-auto rounded border border-[#54341C] object-contain"
          />
        </div>
      )}
    </div>
  );
};
