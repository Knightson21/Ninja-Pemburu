import {
  RIG_ACTION_DURATIONS,
  blendRigBonePoses,
  evaluateRigBonePose,
  sampleRigBoneFrame,
  type RigAction,
  type RigBonePose,
  type RigExpression,
} from '../../game/KimetsuRig2DEngine';
import {
  getWeaponGripConfig,
  type WeaponBasicAttackStyle,
} from '../core/ModularCharacterFramework';
import type { WeaponVisualStyle } from '../../game/types';

/**
 * ============================================================================
 * BASE ANIMATION CONTROLLER (SEPARATED FROM SKILL CHOREOGRAPHY!)
 * ============================================================================
 * Exclusively owns reusable character locomotion & combat base states:
 *   - idle, walk, run (Naruto-run), basic_attack (weapon-aware),
 *     hit, dodge, victory, defeat
 *
 * Skill animations are NEVER embedded here — they live in the independent
 * `SkillAnimationController` and temporarily take channel ownership on cast.
 */

export type BaseAnimationState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'basic_attack'
  | 'hit'
  | 'dodge'
  | 'victory'
  | 'defeat';

export interface BaseAnimationMeta {
  id: BaseAnimationState;
  label: string;
  durationSec: number;
  loop: boolean;
  holdLast: boolean;
}

export const BASE_ANIMATION_LIST: readonly BaseAnimationMeta[] = [
  { id: 'idle', label: 'Idle (Siaga)', durationSec: 2.45, loop: true, holdLast: false },
  { id: 'walk', label: 'Walk (Langkah)', durationSec: 0.72, loop: true, holdLast: false },
  { id: 'run', label: 'Run (Naruto Sprint)', durationSec: 0.44, loop: true, holdLast: false },
  { id: 'basic_attack', label: 'Basic Attack (Senjata)', durationSec: 0.50, loop: false, holdLast: false },
  { id: 'hit', label: 'Hit (Terkena)', durationSec: 0.42, loop: false, holdLast: false },
  { id: 'dodge', label: 'Dodge (Elak)', durationSec: 0.40, loop: false, holdLast: false },
  { id: 'victory', label: 'Victory (Menang)', durationSec: 1.32, loop: false, holdLast: true },
  { id: 'defeat', label: 'Defeat (Tumbang)', durationSec: 0.72, loop: false, holdLast: true },
] as const;

export function mapBaseStateToRigAction(state: BaseAnimationState): RigAction {
  switch (state) {
    case 'walk':
    case 'run':
      return 'run';
    case 'basic_attack':
      return 'attack';
    case 'hit':
      return 'hit';
    case 'dodge':
      return 'dodge';
    case 'victory':
      return 'win';
    case 'defeat':
      return 'dead';
    case 'idle':
    default:
      return 'idle';
  }
}

/**
 * Synthesizes a composed, upright anime shinobi Walk cycle (distinct from the
 * steep 34° Naruto-run sprint!) by blending grounded cadence over the base rig.
 */
function evaluateWalkCyclePose(elapsedSec: number, liveTimeSec: number): RigBonePose {
  const base = evaluateRigBonePose('idle', liveTimeSec, { liveTimeSec });
  const phase = (elapsedSec / 0.72) * Math.PI * 2;
  const stride = Math.sin(phase);
  const lift = Math.abs(Math.cos(phase));
  const opp = Math.sin(phase + Math.PI);

  return {
    ...base,
    rootDx: 2 + Math.sin(phase * 2) * 1.2,
    pelvisY: 154 + (1 - lift) * 2.8,
    torsoTilt: 7 + Math.sin(phase * 2) * 1.4,
    headTilt: -4 - Math.sin(phase * 2) * 0.8,
    frontHip: -24 * stride,
    frontKnee: Math.max(8, 22 + Math.max(0, opp) * 28),
    rearHip: 24 * stride,
    rearKnee: Math.max(8, 22 + Math.max(0, stride) * 28),
    frontShoulder: 18 + 18 * stride,
    frontElbow: -46 - Math.max(0, -stride) * 16,
    rearShoulder: -16 - 20 * stride,
    rearElbow: -38 - Math.max(0, stride) * 14,
    hairSway: -6 - Math.sin(phase * 2) * 3.5,
    haoriBillow: -8 - Math.sin(phase * 2) * 4.5,
    bandWave: -10 - Math.sin(phase * 2) * 5.0,
    backLag: -5 - Math.sin(phase * 2) * 3.0,
    vfxPhase: (elapsedSec * 4.2) % (Math.PI * 2),
  };
}

/**
 * Applies weapon-category biomechanical modulation onto `basic_attack` so
 * Kunai, Dual Blades, Greatsword, Polearm, Fan, and Katana each swing with
 * authentic anime martial choreography without rebuilding the skeleton!
 */
export function applyWeaponBasicAttackModifier(
  baseAttackPose: RigBonePose,
  attackNormT: number,
  weaponStyle?: WeaponVisualStyle
): RigBonePose {
  const style: WeaponBasicAttackStyle = getWeaponGripConfig(weaponStyle).basicAttackStyle;
  if (style === 'katana_cleave') return baseAttackPose;

  // Peak active strike window (0.25..0.72)
  const strikeEnv = Math.sin(Math.max(0, Math.min(1, (attackNormT - 0.14) / 0.66)) * Math.PI);

  switch (style) {
    case 'kunai_thrust':
      // Rapid horizontal reverse-grip assassin stab!
      return {
        ...baseAttackPose,
        rootDx: baseAttackPose.rootDx + 5 * strikeEnv,
        torsoTilt: baseAttackPose.torsoTilt + 5 * strikeEnv,
        frontShoulder: baseAttackPose.frontShoulder * 0.65 - 32 * strikeEnv,
        frontElbow: baseAttackPose.frontElbow * 0.55 - 8 * strikeEnv,
        frontWrist: baseAttackPose.frontWrist + 18 * strikeEnv,
        rearShoulder: baseAttackPose.rearShoulder + 12 * strikeEnv,
      };

    case 'dual_x_slash':
      // Coordinated scissor X-slash engaging BOTH near and far arms!
      return {
        ...baseAttackPose,
        frontShoulder: baseAttackPose.frontShoulder - 12 * strikeEnv,
        rearShoulder: -92 * strikeEnv + baseAttackPose.rearShoulder * (1 - strikeEnv),
        rearElbow: -20 * strikeEnv + baseAttackPose.rearElbow * (1 - strikeEnv),
        torsoTilt: baseAttackPose.torsoTilt + 4 * strikeEnv,
      };

    case 'heavy_chop':
      // High overhead greatsword/hammer windup into heavy grounded downward smash!
      return {
        ...baseAttackPose,
        pelvisY: baseAttackPose.pelvisY + 4 * strikeEnv,
        torsoTilt: baseAttackPose.torsoTilt + 6 * strikeEnv,
        frontShoulder: baseAttackPose.frontShoulder + (attackNormT < 0.34 ? 18 : -16 * strikeEnv),
        frontWrist: baseAttackPose.frontWrist + 14 * strikeEnv,
        rearShoulder: -38 * strikeEnv + baseAttackPose.rearShoulder * (1 - strikeEnv),
      };

    case 'polearm_lunge':
      // Deep spear / naginata forward pike extension with rear hand bracing shaft
      return {
        ...baseAttackPose,
        rootDx: baseAttackPose.rootDx + 8 * strikeEnv,
        frontHip: baseAttackPose.frontHip - 8 * strikeEnv,
        frontShoulder: -74 * strikeEnv + baseAttackPose.frontShoulder * (1 - strikeEnv),
        frontElbow: -12 * strikeEnv + baseAttackPose.frontElbow * (1 - strikeEnv),
        rearShoulder: -42 * strikeEnv + baseAttackPose.rearShoulder * (1 - strikeEnv),
        rearElbow: -48 * strikeEnv + baseAttackPose.rearElbow * (1 - strikeEnv),
      };

    case 'fan_sweep':
      // Wide sweeping war-fan gale arc with elevated follow-through
      return {
        ...baseAttackPose,
        frontShoulder: baseAttackPose.frontShoulder - 18 * strikeEnv,
        frontWrist: baseAttackPose.frontWrist - 22 * strikeEnv,
        haoriBillow: baseAttackPose.haoriBillow - 12 * strikeEnv,
      };

    case 'claw_flurry':
      // Low feral shinobi claw cross-swipe using both hands rapidly
      return {
        ...baseAttackPose,
        pelvisY: baseAttackPose.pelvisY + 5 * strikeEnv,
        torsoTilt: baseAttackPose.torsoTilt + 8 * strikeEnv,
        frontShoulder: -68 * strikeEnv + baseAttackPose.frontShoulder * (1 - strikeEnv),
        rearShoulder: -82 * strikeEnv + baseAttackPose.rearShoulder * (1 - strikeEnv),
        rearElbow: -26 * strikeEnv,
      };

    case 'shuriken_whip':
      // Whip-arm giant shuriken hurl release!
      return {
        ...baseAttackPose,
        frontShoulder: -88 * strikeEnv + baseAttackPose.frontShoulder * (1 - strikeEnv),
        frontElbow: -10 * strikeEnv,
        frontWrist: 26 * strikeEnv,
      };

    default:
      return baseAttackPose;
  }
}

export class BaseAnimationController {
  private currentState: BaseAnimationState = 'idle';
  private previousPose: RigBonePose | null = null;
  private stateStartMs = 0;
  private blendStartMs = 0;
  private blendDurationSec = 0.16;
  private lastEvaluatedPose: RigBonePose = sampleRigBoneFrame('idle', 0);

  constructor(initialState: BaseAnimationState = 'idle', nowMs = 0) {
    this.currentState = initialState;
    this.stateStartMs = nowMs;
  }

  public getState(): BaseAnimationState {
    return this.currentState;
  }

  public setState(nextState: BaseAnimationState, nowMs: number, blendSec = 0.15): void {
    if (this.currentState === nextState && nextState === 'idle') return;
    this.previousPose = this.lastEvaluatedPose;
    this.blendStartMs = nowMs;
    this.blendDurationSec = Math.max(0.05, blendSec);
    this.currentState = nextState;
    this.stateStartMs = nowMs;
  }

  public evaluate(params: {
    nowMs: number;
    playbackRate?: number;
    weaponStyle?: WeaponVisualStyle;
    lowHp?: boolean;
    expressionOverride?: RigExpression;
    overrideNormT?: number;
  }): RigBonePose {
    const rate = params.playbackRate ?? 1;
    const elapsedSec = Math.max(0, ((params.nowMs - this.stateStartMs) / 1000) * rate);
    const liveTimeSec = params.nowMs / 1000;

    let pose: RigBonePose;
    if (this.currentState === 'walk') {
      const walkElapsed =
        typeof params.overrideNormT === 'number' ? params.overrideNormT * 0.72 : elapsedSec;
      pose = evaluateWalkCyclePose(walkElapsed, liveTimeSec);
    } else {
      const rigAction = mapBaseStateToRigAction(this.currentState);
      const dur = RIG_ACTION_DURATIONS[rigAction].duration;
      const evalSec =
        typeof params.overrideNormT === 'number' ? params.overrideNormT * dur : elapsedSec;
      pose = evaluateRigBonePose(rigAction, evalSec, {
        lowHp: params.lowHp,
        liveTimeSec,
      });

      if (this.currentState === 'basic_attack') {
        const normT = Math.max(0, Math.min(1, evalSec / Math.max(0.01, dur)));
        pose = applyWeaponBasicAttackModifier(pose, normT, params.weaponStyle);
      }
    }

    if (params.expressionOverride && this.currentState !== 'defeat') {
      pose = { ...pose, expression: params.expressionOverride };
    }

    // Smooth quintic blend from previous state
    if (this.previousPose && typeof params.overrideNormT !== 'number') {
      const bt = Math.min(1, Math.max(0, (params.nowMs - this.blendStartMs) / (this.blendDurationSec * 1000)));
      if (bt >= 1) {
        this.previousPose = null;
      } else {
        const eased = bt * bt * bt * (bt * (bt * 6 - 15) + 10);
        pose = blendRigBonePoses(this.previousPose, pose, eased);
      }
    }

    this.lastEvaluatedPose = pose;
    return pose;
  }
}
