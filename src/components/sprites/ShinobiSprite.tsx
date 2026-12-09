import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  renderArticulatedShinobiLive,
  type RigBonePose,
  type RigCharacterSpec,
  type RigExpression,
} from '../../game/KimetsuRiggingEngine';
import type {
  RigDebugOptions,
  RigDebugSnapshot,
} from '../../character/core/ModularCharacterFramework';
import {
  getCompiledShinobiBodyForOutfitSync,
  resolveShinobiBodyTemplateId,
  subscribeShinobiBodyReady,
} from '../../game/skinnedShinobiBodyMesh';
import { onCasAtlasReady } from '../../game/casEquipmentAtlas';
import { WeightedPoseStateMachine } from '../../game/weightedPoseStateMachine';
import { normalizeAppearance } from '../../game/customization';
import type { KimetsuArchetypeId } from '../../game/kimetsuSpritesheetEngine';
import {
  ALL_SHINOBI_SHEET_ACTIONS,
  SHINOBI_ACTION_META,
  bakeShinobiFallbackStrip,
  buildShinobiSheetSignature,
  getOrBakeShinobiStrip,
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
  bodyEquipmentId?: string;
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
  /** Activates automatic "Pose Berbobot" battle guard transition & weighted combat interpolation */
  inBattle?: boolean;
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
  /** Optional visual Rig Debugger overlay configuration */
  debugOptions?: RigDebugOptions;
  /** Optional callback receiving the live solved RigDebugSnapshot (throttled in UI) */
  onDebugSnapshot?: (snapshot: RigDebugSnapshot) => void;
  /** Optional direct bone pose override (for independent SkillAnimationController or Studio scrubbing) */
  poseOverride?: RigBonePose | null;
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

/**
 * 100% Offline 6.5-Head Painted Sumi-E LBS + Articulated 2D Skeleton Canvas.
 * Powered by `WeightedPoseStateMachine` for automatic "Pose Berbobot" battle
 * entry transitions and smooth 13-bone LBS mesh interpolation across Idle,
 * Attack, Hit, Cast, Run, Dodge & Jutsu stances with zero cartoon bounce.
 */
const ArticulatedKimetsuLiveCanvas: React.FC<{
  rigSpec: RigCharacterSpec;
  specSig: string;
  sheetAction: ShinobiSheetAction;
  animState: ShinobiAnimState;
  inBattle: boolean;
  size: number;
  facing: 'right' | 'left';
  portraitOnly: boolean;
  staticPreview: boolean;
  lowHp: boolean;
  expressionOverride?: RigExpression;
  playbackRate: number;
  filterCss: string;
  debugOptions?: RigDebugOptions;
  onDebugSnapshot?: (snapshot: RigDebugSnapshot) => void;
  poseOverride?: RigBonePose | null;
  className: string;
}> = ({
  rigSpec,
  specSig,
  sheetAction,
  animState,
  inBattle,
  size,
  facing,
  portraitOnly,
  staticPreview,
  lowHp,
  expressionOverride,
  playbackRate,
  filterCss,
  debugOptions,
  onDebugSnapshot,
  poseOverride,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const rigSpecRef = useRef<RigCharacterSpec>(rigSpec);
  rigSpecRef.current = rigSpec;

  const fsmRef = useRef<WeightedPoseStateMachine | null>(null);
  if (!fsmRef.current) {
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    fsmRef.current = new WeightedPoseStateMachine(sheetAction, animState, inBattle, now);
  }

  const lowHpRef = useRef<boolean>(lowHp);
  const playbackRateRef = useRef<number>(playbackRate);
  const expressionRef = useRef<RigExpression | undefined>(expressionOverride);
  const facingRef = useRef<'right' | 'left'>(facing);
  const debugOptionsRef = useRef<RigDebugOptions | undefined>(debugOptions);
  const onDebugSnapshotRef = useRef<((snapshot: RigDebugSnapshot) => void) | undefined>(
    onDebugSnapshot
  );
  const poseOverrideRef = useRef<RigBonePose | null | undefined>(poseOverride);
  const lastDebugEmitMsRef = useRef<number>(0);

  lowHpRef.current = lowHp;
  playbackRateRef.current = playbackRate;
  expressionRef.current = expressionOverride;
  facingRef.current = facing;
  debugOptionsRef.current = debugOptions;
  onDebugSnapshotRef.current = onDebugSnapshot;
  poseOverrideRef.current = poseOverride;

  useEffect(() => {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    fsmRef.current?.syncBattleMode(inBattle, now);
  }, [inBattle]);

  useEffect(() => {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    fsmRef.current?.transitionTo(sheetAction, animState, now);
  }, [sheetAction, animState]);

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

    const resolveCompiledBody = () => {
      const app = rigSpecRef.current.appearance;
      const gender = app?.gender === 'wanita' ? 'wanita' : 'pria';
      const templateId = resolveShinobiBodyTemplateId(
        app?.armorStyle,
        gender,
        app?.ninjaSagaCostumeId
      );
      return getCompiledShinobiBodyForOutfitSync(
        templateId,
        rigSpecRef.current.bodyEquipmentId,
        app?.ninjaSagaCostumeId
      );
    };

    const fsm = fsmRef.current!;

    const paintFrame = (nowMs: number) => {
      const step = fsm.step({
        nowMs,
        playbackRate: playbackRateRef.current,
        portraitOnly,
        lowHp: lowHpRef.current,
        expressionOverride: expressionRef.current,
        compiledBody: resolveCompiledBody(),
        facing: facingRef.current,
        weaponStyle: rigSpecRef.current.weaponStyle,
        poseOverride: poseOverrideRef.current,
      });

      const shouldEmitDebug =
        Boolean(onDebugSnapshotRef.current) && nowMs - lastDebugEmitMsRef.current >= 120;

      renderArticulatedShinobiLive(ctx, pixelW, pixelH, rigSpecRef.current, step.pose, {
        portraitOnly,
        drawGroundShadow: !portraitOnly,
        bodyFrameOverride: step.bodyFrame,
        facing: facingRef.current,
        debugOptions: debugOptionsRef.current,
        onDebugSnapshot: shouldEmitDebug
          ? (snap) => {
              lastDebugEmitMsRef.current = nowMs;
              onDebugSnapshotRef.current?.(snap);
            }
          : undefined,
      });
    };

    if (staticPreview || prefersReducedMotion()) {
      const paintStatic = () => {
        const now = typeof performance !== 'undefined' ? performance.now() : 0;
        paintFrame(now);
      };
      paintStatic();
      const unsubBody = subscribeShinobiBodyReady(paintStatic);
      const unsubAtlas = onCasAtlasReady(paintStatic);
      return () => {
        unsubBody();
        unsubAtlas();
      };
    }

    const initNow = typeof performance !== 'undefined' ? performance.now() : 0;
    paintFrame(initNow);

    let rafId = 0;
    const tick = (nowMs: number) => {
      paintFrame(nowMs);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    specSig,
    size,
    facing,
    portraitOnly,
    staticPreview,
    expressionOverride,
    staticPreview ? animState : 'live',
    staticPreview ? poseOverride : null,
  ]);

  return (
    <div
      className={`relative inline-block shrink-0 select-none ${
        portraitOnly ? 'overflow-hidden' : ''
      } ${className}`}
      style={{
        width: size,
        height: size,
      }}
      aria-label={portraitOnly ? 'Potret Shinobi 6.5 Kepala' : undefined}
      data-spritesheet-action={sheetAction}
      data-spritesheet-stance={animState}
      data-facing={facing}
      data-battle-weighted={inBattle ? 'true' : 'false'}
      data-spritesheet-style="kimetsu-modular-pure-6.5h-60fps"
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
 * 100% Offline Unified 6.5-Head 19-Year-Old Anime Shounen Shinobi Renderer.
 * Renders Player, Sensei Shin, NPC Allies, and ALL Humanoid Enemies on the
 * exact same 60 FPS articulated 2D skeleton with zero chibi distortion.
 */
export const ShinobiSprite: React.FC<ShinobiSpriteProps> = ({
  appearance,
  bodyEquipmentId,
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
  inBattle = false,
  lowHp = false,
  expression,
  reincarnationCount = 0,
  weaponPrimaryColor,
  weaponAccentColor,
  weaponAuraColor,
  backPrimaryColor,
  backAccentColor,
  backAuraColor,
  vambraceStyle,
  vambracePrimaryColor,
  vambraceAccentColor,
  vambraceAuraColor,
  greavesStyle,
  greavesPrimaryColor,
  greavesAccentColor,
  greavesAuraColor,
  kimetsuArchetype,
  rigOptions,
  debugOptions,
  onDebugSnapshot,
  poseOverride,
  showSkeletonOverlay,
  showRigGuides,
  className = '',
}) => {
  const normApp = useMemo(() => normalizeAppearance(appearance), [appearance]);
  const sheetAction = useMemo(() => mapAnimStateToSheetAction(animState), [animState]);

  const buildSpec: ShinobiSheetBuildSpec = useMemo(
    () => ({
      appearance: normApp,
      bodyEquipmentId,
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
      vambraceStyle,
      vambracePrimaryColor,
      vambraceAccentColor,
      vambraceAuraColor,
      greavesStyle,
      greavesPrimaryColor,
      greavesAccentColor,
      greavesAuraColor,
      element,
      bloodlineColor,
      reincarnationCount,
      kimetsuArchetype,
    }),
    [
      normApp,
      bodyEquipmentId,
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
      vambraceStyle,
      vambracePrimaryColor,
      vambraceAccentColor,
      vambraceAuraColor,
      greavesStyle,
      greavesPrimaryColor,
      greavesAccentColor,
      greavesAuraColor,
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

  const mergedDebugOptions = useMemo<RigDebugOptions | undefined>(() => {
    if (debugOptions) return debugOptions;
    if (showSkeletonOverlay || showRigGuides) {
      return {
        showBones: Boolean(showSkeletonOverlay),
        showPivots: Boolean(showSkeletonOverlay || showRigGuides),
        showAttachments: Boolean(showRigGuides),
        showBounds: false,
      };
    }
    return undefined;
  }, [debugOptions, showSkeletonOverlay, showRigGuides]);

  const filterCss = silhouetteMode
    ? 'brightness(0) contrast(1.2)'
    : hitFlash
    ? 'brightness(2.8) saturate(0.2) drop-shadow(0 0 8px rgba(255,255,255,0.95))'
    : 'drop-shadow(0 5px 7px rgba(10,8,16,0.38))';

  return (
    <ArticulatedKimetsuLiveCanvas
      rigSpec={rigSpec}
      specSig={specSig}
      sheetAction={sheetAction}
      animState={animState}
      inBattle={inBattle}
      size={size}
      facing={facing}
      portraitOnly={portraitOnly}
      staticPreview={staticPreview}
      lowHp={lowHp}
      expressionOverride={expressionOverride}
      playbackRate={playbackRate}
      filterCss={filterCss}
      debugOptions={mergedDebugOptions}
      onDebugSnapshot={onDebugSnapshot}
      poseOverride={poseOverride}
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
  const [bodyReadyRev, setBodyReadyRev] = useState(0);

  useEffect(() => {
    return subscribeShinobiBodyReady(() => {
      setBodyReadyRev((n) => n + 1);
    });
  }, []);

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
  }, [action, sig, spec, bodyReadyRev]);

  const meta = SHINOBI_ACTION_META[action];
  const cols = strip?.frameCount ?? meta.frameCount;

  return (
    <div className="rounded-lg border-2 border-[#3E2412] bg-[#16121A] p-2.5 text-[#F6EBCD]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-bold tracking-wide text-[#FACC15]">
          Spritesheet Offline · {meta.label} ({cols} Frame · 6.5H Rig)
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
