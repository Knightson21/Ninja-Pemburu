import {
  RIG_ACTION_DURATIONS,
  blendRigBonePoses,
  evaluateRigBonePose,
  sampleRigBoneFrame,
  type RigAction,
  type RigBonePose,
  type RigExpression,
} from './KimetsuRig2DEngine';
import {
  interpolateSolvedShinobiBodyFrames,
  solveShinobiBodyMeshPose,
  type CompiledShinobiBodyMesh,
  type FootLockMode,
  type SolvedShinobiBodyFrame,
} from './skinnedShinobiBodyMesh';
import type { ShinobiAnimState, ShinobiSheetAction } from './shinobiSpritesheetEngine';
import type { CharacterFacing } from '../character/core/ModularCharacterFramework';
import { applyWeaponBasicAttackModifier } from '../character/animation/BaseAnimationController';
import type { WeaponVisualStyle } from './types';

/**
 * ============================================================================
 * WEIGHTED MARTIAL-ARTS BATTLE POSE STATE MACHINE & BONE-MESH INTERPOLATOR
 * ============================================================================
 * Manages automatic transition into "Pose Berbobot" (Weighted Battle Guard)
 * the moment any shinobi enters combat, plus critically-damped, non-cartoonish
 * bone-mesh interpolation across Idle, Attack, Hit, Cast, Run, Dodge & Jutsu
 * stances.
 *
 * Design guarantees:
 *  - ZERO elastic/overshoot/balloon-bounce curves
 *  - Transition-pair calibrated durations (snappy Hit brace, heavy Attack settle,
 *    deliberate Cast mudra sink, smooth 340ms Battle Entry weight drop)
 *  - Dual-level interpolation: blends BOTH abstract `RigBonePose` AND the exact
 *    13-bone LBS `SolvedShinobiBodyFrame` with post-blend grounded foot-locking!
 */

export type WeightedTransitionCurve =
  | 'battle_settle'
  | 'martial_snap'
  | 'heavy_recover'
  | 'impact_brace'
  | 'mudra_sink'
  | 'quintic_flow';

export interface WeightedTransitionConfig {
  durationSec: number;
  curve: WeightedTransitionCurve;
  footMode: FootLockMode;
}

export interface WeightedPoseStepResult {
  pose: RigBonePose;
  /** Directly interpolated 13-bone LBS body frame when compiled mesh is ready */
  bodyFrame?: SolvedShinobiBodyFrame;
  /** 0..1 progress of battle-entry weighted stance settling */
  battleWeight: number;
  /** Active transition progress (1 when settled) */
  transitionProgress: number;
}

const BATTLE_ENTRY_DURATION_SEC = 0.36;

/**
 * Strictly monotonic, non-cartoonish martial-arts easing curves (zero bounce!).
 */
function evalWeightedCurve(t: number, curve: WeightedTransitionCurve): number {
  const x = Math.max(0, Math.min(1, t));
  switch (curve) {
    case 'impact_brace':
      // Crisp initial recoil absorption decelerating firmly into braced stance
      return 1 - Math.pow(1 - x, 4.2);
    case 'martial_snap':
      // Deliberate brief weight coil followed by authoritative deceleration
      return x < 0.28
        ? 0.28 * (x / 0.28) * (x / 0.28)
        : 0.28 + 0.72 * (1 - Math.pow(1 - (x - 0.28) / 0.72, 3.2));
    case 'heavy_recover':
      // Grounded martial follow-through settling weight back onto sandals
      return 1 - Math.pow(1 - x, 3.6);
    case 'mudra_sink':
      // Composed horse-stance drop for hand-seal / chakra casting
      return x * x * x * (x * (x * 6 - 15) + 10);
    case 'battle_settle':
      // Authoritative sink from upright village stand into rooted battle guard
      return 1 - Math.pow(1 - x, 3.4);
    case 'quintic_flow':
    default:
      return x * x * x * (x * (x * 6 - 15) + 10);
  }
}

export function resolveFootLockMode(
  action: ShinobiSheetAction,
  stance: ShinobiAnimState
): FootLockMode {
  if (
    action === 'dead' ||
    action === 'dodge' ||
    stance === 'aerial_leap' ||
    stance === 'sky_summon' ||
    stance === 'backhop'
  ) {
    return 'airborne';
  }
  if (action === 'run' || stance === 'run' || stance === 'walk') {
    return 'sprint';
  }
  return 'grounded';
}

/**
 * Resolves calibrated transition duration & easing curve for every combat pair
 * (`Idle`, `Attack`, `Hit`, `Cast`, `Run`, `Dodge`, `Win`, `Dead`).
 */
export function resolveWeightedTransitionConfig(
  fromAction: ShinobiSheetAction,
  toAction: ShinobiSheetAction,
  toStance: ShinobiAnimState
): WeightedTransitionConfig {
  const footMode = resolveFootLockMode(toAction, toStance);

  if (toAction === 'hit') {
    return { durationSec: 0.085, curve: 'impact_brace', footMode };
  }
  if (fromAction === 'hit' && toAction === 'idle') {
    return { durationSec: 0.235, curve: 'heavy_recover', footMode };
  }
  if (toAction === 'attack') {
    return {
      durationSec: fromAction === 'cast' ? 0.14 : 0.125,
      curve: 'martial_snap',
      footMode,
    };
  }
  if (fromAction === 'attack' && toAction === 'idle') {
    return { durationSec: 0.24, curve: 'heavy_recover', footMode };
  }
  if (toAction === 'cast') {
    return {
      durationSec: fromAction === 'attack' ? 0.16 : 0.185,
      curve: 'mudra_sink',
      footMode,
    };
  }
  if (fromAction === 'cast' && toAction === 'idle') {
    return { durationSec: 0.22, curve: 'heavy_recover', footMode };
  }
  if (toAction === 'run' || toAction === 'dodge') {
    return { durationSec: 0.115, curve: 'martial_snap', footMode };
  }
  if (toAction === 'dead') {
    return { durationSec: 0.19, curve: 'heavy_recover', footMode: 'airborne' };
  }
  if (toAction === 'win') {
    return { durationSec: 0.26, curve: 'battle_settle', footMode };
  }
  return { durationSec: 0.17, curve: 'quintic_flow', footMode };
}

/**
 * Applies the rooted "Pose Berbobot" (Weighted Battle Guard) overlay onto idle
 * posture when the character is inside BattleScreen:
 *  - Lowers center of gravity (+4.8px pelvis drop) with widened knee brace
 *  - Slight forward tactical lean (+4.2° torso) & focused chin tuck (-2.4° head)
 *  - Draws weapon hand into ready strike guard & rear hand into counter-balance
 *  - Deep, slow martial diaphragm breathing (zero cartoonish bounce!)
 */
export function applyWeightedBattleGuardOverlay(
  pose: RigBonePose,
  weight: number,
  liveTimeSec: number,
  action: RigAction
): RigBonePose {
  if (weight <= 0.001 || action !== 'idle') return pose;

  const w = Math.max(0, Math.min(1, weight));
  // Slow, deliberate 2.9s martial diaphragm cadence (heavy chest settle, zero hop)
  const breath = Math.sin(liveTimeSec * 2.15);
  const microShift = Math.sin(liveTimeSec * 1.075);

  return {
    ...pose,
    rootDx: pose.rootDx + (-1.6 + microShift * 0.65) * w,
    pelvisY: pose.pelvisY + (4.8 + breath * 0.75) * w,
    torsoTilt: pose.torsoTilt + (4.2 + breath * 0.7) * w,
    headTilt: pose.headTilt + (-2.6 - breath * 0.45) * w,
    frontHip: pose.frontHip + 6.5 * w,
    frontKnee: pose.frontKnee + 11.5 * w,
    rearHip: pose.rearHip - 6.8 * w,
    rearKnee: pose.rearKnee + 10.5 * w,
    frontShoulder: pose.frontShoulder + (-10.5 + breath * 1.2) * w,
    frontElbow: pose.frontElbow + (-11.0 - breath * 1.1) * w,
    frontWrist: pose.frontWrist + (-6.5) * w,
    rearShoulder: pose.rearShoulder + (-8.5 - breath * 0.9) * w,
    rearElbow: pose.rearElbow + (-10.0) * w,
    haoriBillow: pose.haoriBillow + (breath * 1.4 - 2.2) * w,
    expression: pose.expression === 'neutral' ? 'fierce' : pose.expression,
  };
}

/**
 * Stateful per-character weighted battle transition controller.
 * Keeps previous pose & previous solved 13-bone LBS mesh frame so every state
 * change (`Idle <-> Attack <-> Hit <-> Cast`) and automatic Battle Entry runs
 * smooth shortest-arc bone-mesh interpolation without cartoon artifacts.
 */
export class WeightedPoseStateMachine {
  private currentAction: ShinobiSheetAction;
  private currentStance: ShinobiAnimState;
  private actionStartMs: number;
  private originMs: number;

  private inBattle: boolean;
  private battleEntryStartMs: number;
  private battleWeight: number;

  private fromPose: RigBonePose | null = null;
  private fromBodyFrame: SolvedShinobiBodyFrame | null = null;
  private transitionStartMs = 0;
  private transitionConfig: WeightedTransitionConfig = {
    durationSec: 0.18,
    curve: 'quintic_flow',
    footMode: 'grounded',
  };

  private lastPose: RigBonePose;
  private lastBodyFrame: SolvedShinobiBodyFrame | null = null;

  constructor(
    initialAction: ShinobiSheetAction,
    initialStance: ShinobiAnimState,
    inBattle: boolean,
    nowMs: number
  ) {
    this.currentAction = initialAction;
    this.currentStance = initialStance;
    this.actionStartMs = nowMs;
    this.originMs = nowMs;
    this.inBattle = inBattle;
    // Automatically starts at 0 and settles smoothly into Pose Berbobot over 360ms when entering battle!
    this.battleEntryStartMs = nowMs;
    this.battleWeight = 0;
    this.lastPose = sampleRigBoneFrame(initialAction, 0);
  }

  public syncBattleMode(inBattle: boolean, nowMs: number): void {
    if (this.inBattle === inBattle) return;
    this.inBattle = inBattle;
    this.battleEntryStartMs = nowMs;
    if (inBattle && this.currentAction === 'idle') {
      // Smoothly transition current village pose into weighted battle guard
      this.fromPose = this.lastPose;
      this.fromBodyFrame = this.lastBodyFrame;
      this.transitionStartMs = nowMs;
      this.transitionConfig = {
        durationSec: BATTLE_ENTRY_DURATION_SEC,
        curve: 'battle_settle',
        footMode: 'grounded',
      };
    }
  }

  public transitionTo(
    nextAction: ShinobiSheetAction,
    nextStance: ShinobiAnimState,
    nowMs: number
  ): void {
    if (this.currentAction === nextAction && this.currentStance === nextStance) return;

    const cfg = resolveWeightedTransitionConfig(this.currentAction, nextAction, nextStance);
    this.fromPose = this.lastPose;
    this.fromBodyFrame = this.lastBodyFrame;
    this.transitionStartMs = nowMs;
    this.transitionConfig = cfg;
    this.actionStartMs = nowMs;
    this.currentAction = nextAction;
    this.currentStance = nextStance;
  }

  public getCurrentAction(): ShinobiSheetAction {
    return this.currentAction;
  }

  public getCurrentStance(): ShinobiAnimState {
    return this.currentStance;
  }

  public step(params: {
    nowMs: number;
    playbackRate: number;
    portraitOnly: boolean;
    lowHp: boolean;
    expressionOverride?: RigExpression;
    compiledBody: CompiledShinobiBodyMesh | null;
    facing?: CharacterFacing;
    weaponStyle?: WeaponVisualStyle;
    poseOverride?: RigBonePose | null;
  }): WeightedPoseStepResult {
    const {
      nowMs,
      playbackRate,
      portraitOnly,
      lowHp,
      expressionOverride,
      compiledBody,
      facing = 'right',
      weaponStyle,
      poseOverride,
    } = params;
    const action: ShinobiSheetAction = portraitOnly ? 'idle' : this.currentAction;
    const elapsedActionSec = Math.max(0, ((nowMs - this.actionStartMs) / 1000) * playbackRate);
    const liveTimeSec = Math.max(0, (nowMs - this.originMs) / 1000);

    // Compute automatic Battle-Entry weight (0 -> 1 smoothly over 360ms on combat start)
    if (this.inBattle && !portraitOnly) {
      const entryT = Math.min(1, Math.max(0, (nowMs - this.battleEntryStartMs) / (BATTLE_ENTRY_DURATION_SEC * 1000)));
      this.battleWeight = evalWeightedCurve(entryT, 'battle_settle');
    } else {
      this.battleWeight = 0;
    }

    let targetPose: RigBonePose;
    if (poseOverride) {
      targetPose = poseOverride;
    } else {
      targetPose = evaluateRigBonePose(action, elapsedActionSec, {
        lowHp,
        liveTimeSec,
        combatStance: portraitOnly ? undefined : this.currentStance,
      });

      // Apply weapon-specific basic attack choreography without rebuilding the skeleton!
      if (action === 'attack' && weaponStyle) {
        const dur = RIG_ACTION_DURATIONS.attack.duration;
        const normT = Math.max(0, Math.min(1, elapsedActionSec / Math.max(0.01, dur)));
        targetPose = applyWeaponBasicAttackModifier(targetPose, normT, weaponStyle);
      }

      // Apply automatic "Pose Berbobot" grounded guard when in battle idle
      if (this.battleWeight > 0.001) {
        targetPose = applyWeightedBattleGuardOverlay(targetPose, this.battleWeight, liveTimeSec, action);
      }
    }

    // Respect explicit facial expression override unless KO
    if (expressionOverride && action !== 'dead' && targetPose.expression !== expressionOverride) {
      targetPose = { ...targetPose, expression: expressionOverride };
    }

    let finalPose = targetPose;
    let transitionProgress = 1;
    let easedBlend = 1;

    if (!portraitOnly && !poseOverride && this.fromPose) {
      const elapsedTransSec = Math.max(0, (nowMs - this.transitionStartMs) / 1000);
      const effectiveDur = Math.max(
        0.06,
        this.transitionConfig.durationSec / Math.max(0.75, Math.min(1.6, playbackRate))
      );
      transitionProgress = Math.min(1, elapsedTransSec / effectiveDur);

      if (transitionProgress >= 1) {
        this.fromPose = null;
        this.fromBodyFrame = null;
      } else {
        easedBlend = evalWeightedCurve(transitionProgress, this.transitionConfig.curve);
        finalPose = blendRigBonePoses(this.fromPose, targetPose, easedBlend);
      }
    }

    // Solve target Split-Limb & Torso-Core frame with smart foot mode, direction-aware facing & weapon grip!
    let finalBodyFrame: SolvedShinobiBodyFrame | undefined;
    if (compiledBody) {
      const footMode = portraitOnly
        ? 'grounded'
        : poseOverride
        ? poseOverride.pelvisY < 145
          ? 'airborne'
          : 'grounded'
        : resolveFootLockMode(action, this.currentStance);
      const targetBodyFrame = solveShinobiBodyMeshPose(
        compiledBody,
        finalPose,
        footMode,
        facing,
        weaponStyle
      );
      if (!portraitOnly && !poseOverride && this.fromBodyFrame && transitionProgress < 1) {
        finalBodyFrame = interpolateSolvedShinobiBodyFrames(
          this.fromBodyFrame,
          targetBodyFrame,
          easedBlend,
          compiledBody,
          footMode
        );
      } else {
        finalBodyFrame = targetBodyFrame;
      }
      this.lastBodyFrame = finalBodyFrame;
    }

    this.lastPose = finalPose;

    return {
      pose: finalPose,
      bodyFrame: finalBodyFrame,
      battleWeight: this.battleWeight,
      transitionProgress,
    };
  }
}
