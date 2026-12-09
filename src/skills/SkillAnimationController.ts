import {
  blendRigBonePoses,
  sampleRigBoneFrame,
  type RigBonePose,
} from '../game/KimetsuRig2DEngine';
import type { ElementType, JutsuCategory, JutsuDeliveryMode } from '../game/types';

/**
 * ============================================================================
 * INDEPENDENT DATA-DRIVEN SKILL ANIMATION SYSTEM
 * ============================================================================
 * Strictly separated from `BaseAnimationController`:
 *  - Every skill is declared as reusable JSON-compatible stage data:
 *      preparation -> movement -> attack -> impact -> recovery
 *  - Temporarily takes ownership of character animation channels during cast,
 *    then cleanly hands control back to `BaseAnimationController` upon completion.
 *  - Drives custom bone poses, root movement, hit-event triggers, target recoil
 *    synchronization, camera shake/flash hooks, and sumi-e VFX markers.
 */

export type SkillAnimationStage =
  | 'preparation'
  | 'movement'
  | 'attack'
  | 'impact'
  | 'recovery';

export type SkillCameraEffect = 'none' | 'micro_shake' | 'heavy_shake' | 'impact_flash' | 'zoom_push';
export type SkillTargetReaction = 'none' | 'flinch' | 'knockback' | 'lift_stun' | 'guard_break';

export interface SkillStageKeyframe {
  stage: SkillAnimationStage;
  durationSec: number;
  pose: Partial<RigBonePose>;
  cameraEffect?: SkillCameraEffect;
  triggersHit?: boolean;
  targetReaction?: SkillTargetReaction;
  vfxHint?: string;
}

export interface SkillAnimationDefinition {
  skillId: string;
  name: string;
  subtitle: string;
  element: ElementType;
  category: JutsuCategory;
  animationSequence: SkillAnimationStage[];
  stages: SkillStageKeyframe[];
  totalDurationSec: number;
  sumieVfxStyle: string;
}

export interface SkillPlaybackSample {
  skillId: string;
  active: boolean;
  stage: SkillAnimationStage;
  stageIndex: number;
  normProgress: number;
  elapsedSec: number;
  totalDurationSec: number;
  pose: RigBonePose;
  hitActive: boolean;
  cameraEffect: SkillCameraEffect;
  targetReaction: SkillTargetReaction;
  vfxHint: string;
}

const NEUTRAL_BASE: RigBonePose = sampleRigBoneFrame('idle', 0);

function buildSkillDef(
  skillId: string,
  name: string,
  subtitle: string,
  element: ElementType,
  category: JutsuCategory,
  sumieVfxStyle: string,
  stages: SkillStageKeyframe[]
): SkillAnimationDefinition {
  return {
    skillId,
    name,
    subtitle,
    element,
    category,
    animationSequence: stages.map((s) => s.stage),
    stages,
    totalDurationSec: stages.reduce((acc, s) => acc + s.durationSec, 0),
    sumieVfxStyle,
  };
}

export const SKILL_ANIMATION_CATALOG: Record<string, SkillAnimationDefinition> = {
  fireball_seal_thrust: buildSkillDef(
    'fireball_seal_thrust',
    'Katon: Goukakyuu no Jutsu',
    'Segel Tora → Tarik Nafas → Proyeksi Bola Api Sumi-E',
    'api',
    'api',
    'sumie_fireball_breath',
    [
      {
        stage: 'preparation',
        durationSec: 0.34,
        pose: {
          pelvisY: 162,
          torsoTilt: 6,
          headTilt: -2,
          frontHip: -22,
          frontKnee: 36,
          rearHip: 26,
          rearKnee: 34,
          frontShoulder: -34,
          frontElbow: -112,
          frontWrist: -26,
          rearShoulder: -48,
          rearElbow: -104,
          castAura: 0.94,
          dustPuff: 0.45,
          expression: 'fierce',
        },
        vfxHint: 'Segel Tora · Kumpul Cakra Api',
      },
      {
        stage: 'movement',
        durationSec: 0.16,
        pose: {
          rootDx: -8,
          pelvisY: 158,
          torsoTilt: -8,
          headTilt: -8,
          frontHip: -14,
          frontKnee: 28,
          rearHip: 22,
          rearKnee: 32,
          frontShoulder: -54,
          frontElbow: -102,
          rearShoulder: -66,
          rearElbow: -92,
          castAura: 0.95,
          hairSway: 12,
          haoriBillow: 14,
          expression: 'fierce',
        },
        cameraEffect: 'zoom_push',
        vfxHint: 'Tarik Cakra ke Dada',
      },
      {
        stage: 'attack',
        durationSec: 0.24,
        pose: {
          rootDx: 16,
          pelvisY: 156,
          torsoTilt: 18,
          headTilt: -12,
          frontHip: -36,
          frontKnee: 36,
          rearHip: 38,
          rearKnee: 18,
          frontShoulder: -92,
          frontElbow: -12,
          frontWrist: -8,
          rearShoulder: -80,
          rearElbow: -18,
          castAura: 1.0,
          dustPuff: 0.9,
          hairSway: -26,
          haoriBillow: -32,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'knockback',
        cameraEffect: 'heavy_shake',
        vfxHint: 'Hembusan Bola Api Sumi-E!',
      },
      {
        stage: 'impact',
        durationSec: 0.22,
        pose: {
          rootDx: 18,
          pelvisY: 158,
          torsoTilt: 16,
          headTilt: -10,
          frontHip: -36,
          frontKnee: 38,
          rearHip: 38,
          rearKnee: 18,
          frontShoulder: -94,
          frontElbow: -10,
          rearShoulder: 36,
          rearElbow: -48,
          castAura: 0.85,
          hairSway: -28,
          haoriBillow: -34,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'knockback',
        cameraEffect: 'impact_flash',
        vfxHint: 'Ledakan Tinta Api',
      },
      {
        stage: 'recovery',
        durationSec: 0.24,
        pose: {
          rootDx: 4,
          pelvisY: 155,
          torsoTilt: 4,
          headTilt: -2,
          frontShoulder: 10,
          frontElbow: -62,
          castAura: 0.15,
          expression: 'neutral',
        },
        vfxHint: 'Kembali ke Kuda-Kuda',
      },
    ]
  ),

  battojutsu_flash_dash: buildSkillDef(
    'battojutsu_flash_dash',
    'Raikiri: Tebasan Kilat Kimetsu',
    'Kuda-Kuda Rendah → Dash Kilat → Tebasan Pedang 165° → Zanshin',
    'petir',
    'petir',
    'sumie_lightning_slash',
    [
      {
        stage: 'preparation',
        durationSec: 0.22,
        pose: {
          rootDx: -14,
          pelvisY: 166,
          torsoTilt: 22,
          headTilt: -14,
          frontHip: -34,
          frontKnee: 56,
          rearHip: 36,
          rearKnee: 46,
          frontShoulder: 138,
          frontElbow: -56,
          frontWrist: -36,
          rearShoulder: -48,
          rearElbow: -72,
          castAura: 0.65,
          dustPuff: 0.7,
          expression: 'fierce',
        },
        vfxHint: 'Kuda-Kuda Battojutsu',
      },
      {
        stage: 'movement',
        durationSec: 0.18,
        pose: {
          rootDx: 22,
          pelvisY: 156,
          torsoTilt: 34,
          headTilt: -24,
          frontHip: -48,
          frontKnee: 36,
          rearHip: 48,
          rearKnee: 16,
          frontShoulder: 118,
          frontElbow: -42,
          rearShoulder: 76,
          rearElbow: -16,
          ghostTrail: 1.0,
          dustPuff: 1.0,
          hairSway: -32,
          haoriBillow: -36,
          expression: 'fierce',
        },
        cameraEffect: 'zoom_push',
        vfxHint: 'Langkah Kilat Shunshin',
      },
      {
        stage: 'attack',
        durationSec: 0.18,
        pose: {
          rootDx: 32,
          pelvisY: 162,
          torsoTilt: 28,
          headTilt: -20,
          frontHip: -50,
          frontKnee: 46,
          rearHip: 46,
          rearKnee: 14,
          frontShoulder: -92,
          frontElbow: -12,
          frontWrist: 22,
          rearShoulder: 64,
          rearElbow: -24,
          weaponSmear: 1.0,
          slashArc: 1.0,
          slashProgress: 0.55,
          ghostTrail: 0.75,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'guard_break',
        cameraEffect: 'impact_flash',
        vfxHint: 'Tebasan Kilat Sumi-E!',
      },
      {
        stage: 'impact',
        durationSec: 0.22,
        pose: {
          rootDx: 30,
          pelvisY: 164,
          torsoTilt: 22,
          headTilt: -14,
          frontHip: -46,
          frontKnee: 46,
          rearHip: 42,
          rearKnee: 18,
          frontShoulder: -16,
          frontElbow: -18,
          frontWrist: 46,
          rearShoulder: 54,
          rearElbow: -32,
          weaponSmear: 0.45,
          slashArc: 0.85,
          slashProgress: 0.94,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'knockback',
        cameraEffect: 'heavy_shake',
        vfxHint: 'Kilatan Petir Lanjutan',
      },
      {
        stage: 'recovery',
        durationSec: 0.26,
        pose: {
          rootDx: 6,
          pelvisY: 155,
          torsoTilt: 4,
          frontShoulder: 12,
          frontElbow: -62,
          slashArc: 0.15,
          slashProgress: 1.0,
          expression: 'neutral',
        },
        vfxHint: 'Zanshin (Tarik Pedang)',
      },
    ]
  ),

  sky_thunder_summon: buildSkillDef(
    'sky_thunder_summon',
    'Kirin: Panggilan Petir Langit',
    'Segel Langit → Angkat Tangan ke Awan → Tarik Sambaran Petir → Hantaman',
    'petir',
    'petir',
    'sumie_sky_thunder',
    [
      {
        stage: 'preparation',
        durationSec: 0.28,
        pose: {
          pelvisY: 160,
          torsoTilt: 2,
          headTilt: -8,
          frontShoulder: -44,
          frontElbow: -94,
          rearShoulder: -52,
          rearElbow: -88,
          castAura: 0.85,
          expression: 'fierce',
        },
        vfxHint: 'Membuka Segel Awan Petir',
      },
      {
        stage: 'movement',
        durationSec: 0.24,
        pose: {
          pelvisY: 148,
          torsoTilt: -10,
          headTilt: -16,
          frontHip: 10,
          frontKnee: 14,
          rearHip: -16,
          rearKnee: 16,
          frontShoulder: -148,
          frontElbow: -12,
          frontWrist: -18,
          rearShoulder: -132,
          rearElbow: -24,
          castAura: 1.0,
          hairSway: -16,
          haoriBillow: -24,
          expression: 'fierce',
        },
        cameraEffect: 'zoom_push',
        vfxHint: 'Memanggil Naga Petir',
      },
      {
        stage: 'attack',
        durationSec: 0.20,
        pose: {
          rootDx: 8,
          pelvisY: 162,
          torsoTilt: 18,
          headTilt: -10,
          frontHip: -28,
          frontKnee: 38,
          rearHip: 30,
          rearKnee: 26,
          frontShoulder: -56,
          frontElbow: -14,
          rearShoulder: 46,
          rearElbow: -42,
          castAura: 1.0,
          dustPuff: 0.95,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'lift_stun',
        cameraEffect: 'impact_flash',
        vfxHint: 'Tarik Sambaran dari Langit!',
      },
      {
        stage: 'impact',
        durationSec: 0.24,
        pose: {
          rootDx: 10,
          pelvisY: 164,
          torsoTilt: 20,
          headTilt: -12,
          frontShoulder: -42,
          frontElbow: -18,
          rearShoulder: 52,
          rearElbow: -38,
          castAura: 0.72,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'lift_stun',
        cameraEffect: 'heavy_shake',
        vfxHint: 'Gema Sambaran Halintar',
      },
      {
        stage: 'recovery',
        durationSec: 0.24,
        pose: {
          rootDx: 2,
          pelvisY: 154,
          torsoTilt: 2,
          castAura: 0.15,
          expression: 'neutral',
        },
        vfxHint: 'Stabilisasi Cakra',
      },
    ]
  ),

  earth_fist_slam: buildSkillDef(
    'earth_fist_slam',
    'Doton: Hantaman Bumi Taijutsu',
    'Lompatan Pegas → Tinju Langit → Hantaman Tanah Bergetar → Gelombang Batu',
    'tanah',
    'taijutsu',
    'sumie_earth_quake',
    [
      {
        stage: 'preparation',
        durationSec: 0.20,
        pose: {
          pelvisY: 168,
          torsoTilt: 16,
          frontHip: -26,
          frontKnee: 56,
          rearHip: 26,
          rearKnee: 52,
          frontShoulder: 44,
          frontElbow: -68,
          rearShoulder: 36,
          rearElbow: -64,
          dustPuff: 0.85,
          expression: 'fierce',
        },
        vfxHint: 'Tekuk Kaki · Tenaga Bumi',
      },
      {
        stage: 'movement',
        durationSec: 0.22,
        pose: {
          rootDx: 12,
          pelvisY: 134,
          torsoTilt: -10,
          headTilt: 6,
          frontHip: -42,
          frontKnee: 78,
          rearHip: -16,
          rearKnee: 84,
          frontShoulder: -152,
          frontElbow: -18,
          rearShoulder: 48,
          rearElbow: -42,
          ghostTrail: 0.65,
          expression: 'fierce',
        },
        vfxHint: 'Lompatan Hantaman Udara',
      },
      {
        stage: 'attack',
        durationSec: 0.18,
        pose: {
          rootDx: 22,
          pelvisY: 166,
          torsoTilt: 32,
          headTilt: -18,
          frontHip: -42,
          frontKnee: 56,
          rearHip: 44,
          rearKnee: 26,
          frontShoulder: -24,
          frontElbow: -8,
          rearShoulder: 68,
          rearElbow: -26,
          dustPuff: 1.0,
          weaponSmear: 0.9,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'knockback',
        cameraEffect: 'heavy_shake',
        vfxHint: 'Hantaman Retak Bumi!',
      },
      {
        stage: 'impact',
        durationSec: 0.24,
        pose: {
          rootDx: 24,
          pelvisY: 168,
          torsoTilt: 30,
          frontHip: -40,
          frontKnee: 58,
          rearHip: 42,
          rearKnee: 28,
          frontShoulder: -18,
          frontElbow: -10,
          dustPuff: 0.85,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'lift_stun',
        cameraEffect: 'impact_flash',
        vfxHint: 'Gelombang Pilar Batu Sumi-E',
      },
      {
        stage: 'recovery',
        durationSec: 0.26,
        pose: {
          rootDx: 4,
          pelvisY: 155,
          torsoTilt: 4,
          expression: 'neutral',
        },
        vfxHint: 'Bangkit ke Kuda-Kuda',
      },
    ]
  ),

  water_dragon_surge: buildSkillDef(
    'water_dragon_surge',
    'Suiton: Naga Arus Tinta',
    'Segel Aliran → Spiral Dua Tangan → Dorongan Gelombang Naga Air',
    'air',
    'air',
    'sumie_water_dragon',
    [
      {
        stage: 'preparation',
        durationSec: 0.26,
        pose: {
          pelvisY: 160,
          torsoTilt: 4,
          frontShoulder: -38,
          frontElbow: -92,
          rearShoulder: -52,
          rearElbow: -84,
          castAura: 0.78,
          expression: 'fierce',
        },
        vfxHint: 'Segel Ular · Pusaran Air',
      },
      {
        stage: 'movement',
        durationSec: 0.20,
        pose: {
          rootDx: 6,
          pelvisY: 156,
          torsoTilt: -6,
          frontShoulder: -110,
          frontElbow: -38,
          rearShoulder: -32,
          rearElbow: -72,
          castAura: 0.95,
          haoriBillow: -18,
          expression: 'fierce',
        },
        vfxHint: 'Bentuk Kepala Naga Air',
      },
      {
        stage: 'attack',
        durationSec: 0.24,
        pose: {
          rootDx: 18,
          pelvisY: 158,
          torsoTilt: 18,
          headTilt: -12,
          frontHip: -38,
          frontKnee: 36,
          rearHip: 38,
          rearKnee: 18,
          frontShoulder: -88,
          frontElbow: -12,
          rearShoulder: -72,
          rearElbow: -20,
          castAura: 1.0,
          slashArc: 0.82,
          slashProgress: 0.58,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'knockback',
        cameraEffect: 'heavy_shake',
        vfxHint: 'Terjangan Naga Air Sumi-E!',
      },
      {
        stage: 'impact',
        durationSec: 0.20,
        pose: {
          rootDx: 18,
          pelvisY: 159,
          torsoTilt: 16,
          frontShoulder: -86,
          frontElbow: -14,
          castAura: 0.76,
          slashArc: 0.6,
          slashProgress: 0.9,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'flinch',
        cameraEffect: 'micro_shake',
        vfxHint: 'Cipratan Ombak Ukiyo-e',
      },
      {
        stage: 'recovery',
        durationSec: 0.24,
        pose: {
          rootDx: 2,
          pelvisY: 154,
          torsoTilt: 2,
          castAura: 0.15,
          expression: 'neutral',
        },
        vfxHint: 'Kembali Tenang',
      },
    ]
  ),

  genjutsu_eye_bind: buildSkillDef(
    'genjutsu_eye_bind',
    'Genjutsu: Ilusi Bulan Merah',
    'Langkah Tenang → Segel Satu Tangan → Kunci Pandangan → Kejutan Jiwa',
    'angin',
    'genjutsu',
    'sumie_genjutsu_moon',
    [
      {
        stage: 'preparation',
        durationSec: 0.28,
        pose: {
          rootDx: -4,
          pelvisY: 153,
          torsoTilt: -4,
          headTilt: -6,
          frontShoulder: -48,
          frontElbow: -102,
          rearShoulder: 22,
          rearElbow: -36,
          castAura: 0.7,
          expression: 'fierce',
        },
        vfxHint: 'Segel Fokus Mata',
      },
      {
        stage: 'movement',
        durationSec: 0.22,
        pose: {
          rootDx: 4,
          pelvisY: 152,
          torsoTilt: 2,
          headTilt: -4,
          frontShoulder: -78,
          frontElbow: -32,
          rearShoulder: 26,
          rearElbow: -42,
          castAura: 0.95,
          ghostTrail: 0.45,
          expression: 'fierce',
        },
        cameraEffect: 'zoom_push',
        vfxHint: 'Distorsi Ruang Tinta',
      },
      {
        stage: 'attack',
        durationSec: 0.24,
        pose: {
          rootDx: 6,
          pelvisY: 153,
          torsoTilt: 4,
          frontShoulder: -92,
          frontElbow: -10,
          rearShoulder: 34,
          rearElbow: -38,
          castAura: 1.0,
          expression: 'fierce',
        },
        triggersHit: true,
        targetReaction: 'lift_stun',
        cameraEffect: 'impact_flash',
        vfxHint: 'Jeratan Ilusi Bulan Merah!',
      },
      {
        stage: 'impact',
        durationSec: 0.20,
        pose: {
          rootDx: 6,
          pelvisY: 153,
          torsoTilt: 3,
          frontShoulder: -88,
          frontElbow: -14,
          castAura: 0.85,
          expression: 'proud',
        },
        triggersHit: true,
        targetReaction: 'flinch',
        cameraEffect: 'micro_shake',
        vfxHint: 'Target Terkunci Genjutsu',
      },
      {
        stage: 'recovery',
        durationSec: 0.24,
        pose: {
          rootDx: 0,
          pelvisY: 154,
          torsoTilt: 2,
          castAura: 0.15,
          expression: 'neutral',
        },
        vfxHint: 'Tutup Segel',
      },
    ]
  ),
};

export const SKILL_ANIMATION_LIST: readonly SkillAnimationDefinition[] = Object.values(
  SKILL_ANIMATION_CATALOG
);

export function resolveSkillAnimationId(
  jutsuId?: string,
  category?: JutsuCategory,
  deliveryMode?: JutsuDeliveryMode
): string {
  if (jutsuId && SKILL_ANIMATION_CATALOG[jutsuId]) return jutsuId;
  if (category === 'genjutsu' || deliveryMode === 'genjutsu_illusion') return 'genjutsu_eye_bind';
  if (deliveryMode === 'sky_strike') return 'sky_thunder_summon';
  if (deliveryMode === 'ground_eruption' || category === 'tanah' || category === 'taijutsu') {
    return 'earth_fist_slam';
  }
  if (deliveryMode === 'melee_dash' || category === 'petir') return 'battojutsu_flash_dash';
  if (category === 'air') return 'water_dragon_surge';
  return 'fireball_seal_thrust';
}

function mergeStagePose(partial: Partial<RigBonePose>, vfxPhase: number): RigBonePose {
  return {
    ...NEUTRAL_BASE,
    ...partial,
    vfxPhase,
  };
}

/**
 * Independent Skill Animation Controller — takes temporary ownership of
 * character bone channels during multi-stage skill playback, then returns
 * cleanly to `BaseAnimationController`.
 */
export class SkillAnimationController {
  private activeSkill: SkillAnimationDefinition | null = null;
  private startMs = 0;

  public triggerSkill(skillId: string, nowMs: number): SkillAnimationDefinition | null {
    const def = SKILL_ANIMATION_CATALOG[skillId] ?? SKILL_ANIMATION_CATALOG.fireball_seal_thrust;
    this.activeSkill = def;
    this.startMs = nowMs;
    return def;
  }

  public cancel(): void {
    this.activeSkill = null;
  }

  public isPlaying(): boolean {
    return this.activeSkill !== null;
  }

  public getActiveSkill(): SkillAnimationDefinition | null {
    return this.activeSkill;
  }

  public sampleAt(
    skillId: string,
    elapsedSec: number
  ): SkillPlaybackSample {
    const def = SKILL_ANIMATION_CATALOG[skillId] ?? SKILL_ANIMATION_CATALOG.fireball_seal_thrust;
    const total = Math.max(0.05, def.totalDurationSec);
    const clampedElapsed = Math.max(0, Math.min(total, elapsedSec));
    const normProgress = clampedElapsed / total;

    let acc = 0;
    let stageIdx = def.stages.length - 1;
    let localT = 1;
    for (let i = 0; i < def.stages.length; i++) {
      const dur = Math.max(0.02, def.stages[i].durationSec);
      if (clampedElapsed <= acc + dur || i === def.stages.length - 1) {
        stageIdx = i;
        localT = Math.max(0, Math.min(1, (clampedElapsed - acc) / dur));
        break;
      }
      acc += dur;
    }

    const currStage = def.stages[stageIdx];
    const prevStage = stageIdx > 0 ? def.stages[stageIdx - 1] : null;
    const vfxPhase = (clampedElapsed * 6.5) % (Math.PI * 2);

    const fromPose = prevStage
      ? mergeStagePose(prevStage.pose, vfxPhase)
      : NEUTRAL_BASE;
    const toPose = mergeStagePose(currStage.pose, vfxPhase);
    const smoothT = localT * localT * localT * (localT * (localT * 6 - 15) + 10);
    const pose = blendRigBonePoses(fromPose, toPose, smoothT);

    return {
      skillId: def.skillId,
      active: elapsedSec < total,
      stage: currStage.stage,
      stageIndex: stageIdx,
      normProgress,
      elapsedSec: clampedElapsed,
      totalDurationSec: total,
      pose,
      hitActive: Boolean(currStage.triggersHit),
      cameraEffect: currStage.cameraEffect ?? 'none',
      targetReaction: currStage.targetReaction ?? 'none',
      vfxHint: currStage.vfxHint ?? def.name,
    };
  }

  public step(nowMs: number, playbackRate = 1): SkillPlaybackSample | null {
    if (!this.activeSkill) return null;
    const elapsedSec = Math.max(0, ((nowMs - this.startMs) / 1000) * playbackRate);
    const sample = this.sampleAt(this.activeSkill.skillId, elapsedSec);
    if (!sample.active) {
      this.activeSkill = null;
      return null;
    }
    return sample;
  }
}
