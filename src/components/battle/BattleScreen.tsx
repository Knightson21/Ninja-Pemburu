import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  Eye,
  FastForward,
  Flag,
  Flame,
  Package,
  Repeat,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from '../sprites/NinjaSagaIcons';
import {
  BACKDROP_MAP,
  CONSUMABLE_BY_ID,
  CONSUMABLE_CATALOG,
  ELEMENT_INFO,
  EQUIPMENT_BY_ID,
  JUTSU_BY_ID,
  MATERIAL_BY_ID,
  MISSION_CATALOG,
  PET_BY_ID,
  STATUS_LABELS,
} from '../../game/catalog';
import {
  buildEnemyBattleUnit,
  buildNpcBattleUnit,
  buildPetBattleUnit,
  buildPlayerBattleUnit,
  getElementalMultiplier,
} from '../../game/engine';
import {
  createFinalRagdollTrigger,
  describeFinalRagdollCollapse,
} from '../../game/finalRagdollState';
import { getJutsuChoreography } from '../../game/jutsuChoreography';
import {
  getPetBasicAttackVerb,
  isPetMeleeDelivery,
  resolvePetSkillChoreography,
  type PetSkillChoreographyDef,
} from '../../game/petSkillChoreography';
import { resolvePetRigProfile, type PetRigAnimState } from '../../game/skinnedPetMesh';
import {
  MONSTER_DESIGN_DNA,
  evaluateBrokenOrganPenalty,
  isJutsuTelegraphCandidate,
  resolveJutsuOrganSlot,
  resolveMonsterDesign,
} from '../../game/monsterDesignSystem';
import {
  applyDamageToMonsterParts,
  getMonsterPhase,
  getMonsterPhaseAtkMultiplier,
} from '../../game/monsterPartSystem';
import { RARITY_META } from '../../game/lootSystem';
import {
  computeHuntingResearchBonuses,
  getJutsuMasteryDamageMultiplier,
} from '../../game/villageEconomySystem';
import { soundFx } from '../../game/sound';
import type {
  ActiveStatusEffect,
  ArenaTimeTheme,
  BattleConfig,
  BattleResultSummary,
  BattleUnit,
  BrokenPartRecord,
  FloatingText,
  JutsuCategory,
  JutsuDef,
  JutsuDeliveryMode,
  MonsterPartSlot,
  NinjaProfile,
  PetSkillDef,
  PetSpeciesDef,
  StatusEffectType,
  VfxEvent,
} from '../../game/types';
import { SKILL_ASSET_BY_ID, type SkillAssetId } from '../../game/assetRegistry';
import { BATTLE_STAGE_PROPORTIONS } from '../../game/battleProportions';
import { BossEnemySprite, PetSprite } from '../sprites/CreatureSprite';
import { ClassicBossStageSprite } from '../sprites/ClassicBossStageSprite';
import { MaterialItemIcon } from '../sprites/MaterialItemIcon';
import { ElementEmblem } from '../sprites/ElementEmblem';
import { EnemySheetSprite } from '../sprites/EnemySheetSprite';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { MonsterHuntStageSprite } from '../sprites/MonsterHuntStageSprite';
import { MonsterVectorRig } from '../sprites/MonsterVectorRig';
import {
  ParchmentSwirlWatermark,
  RivetedCornerBrackets,
} from '../ui/NinjaSagaChrome';
import { ShinobiSprite } from '../sprites/ShinobiSprite';
import { SkillIcon } from '../sprites/SkillAssetComponents';
import { STATUS_SHORT_LABEL, StatusEffectIcon } from '../sprites/StatusEffectIcon';
import { HandSealCutInBox, type HandSealEvent } from './HandSealCutInBox';
import { JutsuCutInOverlay, type JutsuCutInPayload } from './JutsuCutInOverlay';
import { MissionDialogueOverlay } from './MissionDialogueOverlay';
import { UnitStatusVisualOverlay } from './UnitStatusVisualOverlay';
import {
  AnimatedCounter,
  AnimatedToggle,
  ImpactButton,
  ImpactFrame,
  SakugaButton,
  ScreenShake,
  useVfx,
  type SakugaThemeColor,
} from '../vfx';
import { ELEMENT_HD_GRADE } from '../sprites/animeHdAssets';
import {
  PixiBattleStageCanvas,
  type PixiBattleStageHandle,
} from '../pixi/PixiBattleStageCanvas';
import {
  PixiOrientalArenaBackdrop,
  type OrientalArenaBackdropHandle,
} from '../pixi/PixiOrientalArenaBackdrop';
import {
  BattleProjectileLayer,
  type StageProjectileEvent,
} from './BattleProjectileLayer';
import { UnitBattleEffects } from './BattleVfxLayer';
import { resolveMission34Scene } from '../../game/mission34Scenes';
import { Mission34BackdropLayer } from './Mission34BackdropLayer';
import { MissionRunLoadingOverlay } from './MissionRunLoadingOverlay';

function resolveJutsuDeliveryMode(jutsu: JutsuDef): JutsuDeliveryMode {
  if (jutsu.deliveryMode) return jutsu.deliveryMode;
  if (jutsu.target === 'diri' || jutsu.target === 'semua_sekutu') return 'self_aura';
  if (jutsu.category === 'genjutsu') return 'genjutsu_illusion';
  const meta = jutsu.skillAssetId ? SKILL_ASSET_BY_ID[jutsu.skillAssetId] : undefined;
  if (meta?.deliveryMode) return meta.deliveryMode;
  if (jutsu.category === 'taijutsu') return 'melee_dash';
  return 'projectile';
}

interface BattleScreenProps {
  profile: NinjaProfile;
  config: BattleConfig;
  initialAutoRepeat: boolean;
  onConsumeItem: (itemId: string) => void;
  onJutsuUsed?: () => void;
  onToggleIdlePrefs: (prefs: { autoBattleEnabled?: boolean; battleSpeed?: 1 | 2 }) => void;
  onBattleVictory: (
    config: BattleConfig,
    brokenParts?: BrokenPartRecord[],
    battleMeta?: { playerHpRatio?: number }
  ) => BattleResultSummary;
  onAdvanceTowerFloor?: (nextFloor: number) => void;
  onExitBattle: () => void;
}

function buildInitialUnits(profile: NinjaProfile, config: BattleConfig): BattleUnit[] {
  const units: BattleUnit[] = [buildPlayerBattleUnit(profile)];

  if (config.allowParty) {
    for (const npcId of profile.activeNpcIds.slice(0, 2)) {
      const npcUnit = buildNpcBattleUnit(npcId, profile.level);
      if (npcUnit) units.push(npcUnit);
    }
  }

  if (profile.activePetSpeciesId) {
    const ownedPet = profile.ownedPets.find((p) => p.speciesId === profile.activePetSpeciesId);
    if (ownedPet) {
      const petUnit = buildPetBattleUnit(ownedPet);
      if (petUnit) units.push(petUnit);
    }
  }

  config.enemies.forEach((template, idx) => {
    units.push(buildEnemyBattleUnit(template, idx));
  });

  return units;
}

function getEffectiveAttack(u: BattleUnit): number {
  let mult = getMonsterPhaseAtkMultiplier(u.monsterPhase);
  if (u.statuses.some((s) => s.type === 'tingkat_serang')) mult += 0.3;
  if (u.statuses.some((s) => s.type === 'lemah_serang')) mult -= 0.22;
  return Math.max(5, Math.round(u.attack * mult));
}

function getDamageTakenMultiplier(u: BattleUnit): number {
  let mult = 1;
  const shield = u.statuses.find((s) => s.type === 'perisai');
  if (shield) mult *= 1 - Math.min(0.5, shield.value / 100);
  const weakDef = u.statuses.find((s) => s.type === 'lemah_tahan');
  if (weakDef) mult *= 1 + weakDef.value / 100;
  return mult;
}

function applyOrRefreshStatus(
  statuses: ActiveStatusEffect[],
  type: StatusEffectType,
  duration: number,
  value: number
): ActiveStatusEffect[] {
  const label = STATUS_LABELS[type].name;
  const filtered = statuses.filter((s) => s.type !== type);
  return [...filtered, { type, label, remainingTurns: duration, value }];
}

function getEffectiveJutsuCpCost(unit: BattleUnit | undefined, jutsu: JutsuDef): number {
  if (jutsu.cpCost <= 0) return 0;
  const disc = unit?.cpCostDiscountPct ?? 0;
  if (disc <= 0) return jutsu.cpCost;
  return Math.max(1, Math.round(jutsu.cpCost * (1 - disc / 100)));
}

export const BattleScreen: React.FC<BattleScreenProps> = ({
  profile,
  config,
  initialAutoRepeat,
  onConsumeItem,
  onJutsuUsed,
  onToggleIdlePrefs,
  onBattleVictory,
  onAdvanceTowerFloor,
  onExitBattle,
}) => {
  const [battleSeed, setBattleSeed] = useState(0);
  const [units, setUnits] = useState<BattleUnit[]>(() => buildInitialUnits(profile, config));
  const [turnQueue, setTurnQueue] = useState<string[]>([]);
  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [roundNum, setRoundNum] = useState(1);
  const [selectedTargetUid, setSelectedTargetUid] = useState<string | null>(null);
  const [itemDrawerOpen, setItemDrawerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState<string[]>([`Pertarungan dimulai: ${config.title}`]);
  const [floats, setFloats] = useState<FloatingText[]>([]);
  const [vfxList, setVfxList] = useState<VfxEvent[]>([]);
  const [projectiles, setProjectiles] = useState<StageProjectileEvent[]>([]);
  const [outcome, setOutcome] = useState<BattleResultSummary | null>(null);
  const [muted, setMuted] = useState(soundFx.isMuted());

  const isMissionBattle = config.source.type === 'mission';
  const missionRank = useMemo(() => {
    if (config.source.type !== 'mission') return undefined;
    const mid = config.source.missionId;
    return MISSION_CATALOG.find((m) => m.id === mid)?.rank;
  }, [config.source]);

  useEffect(() => {
    return soundFx.subscribe(() => {
      setMuted(soundFx.isMuted());
    });
  }, []);

  // Idle Auto-Battle & Auto-Repeat state
  const [autoBattle, setAutoBattle] = useState(profile.idleState.autoBattleEnabled);
  const [speed, setSpeed] = useState<1 | 2>(profile.idleState.battleSpeed);
  const [autoRepeat, setAutoRepeat] = useState(initialAutoRepeat && config.canAutoRepeat);
  const autoRepeatRef = useRef(autoRepeat);
  autoRepeatRef.current = autoRepeat;
  const [repeatCountdown, setRepeatCountdown] = useState<number | null>(null);
  const [farmStats, setFarmStats] = useState({ wins: 0, xp: 0, gold: 0 });
  const [dialoguePhase, setDialoguePhase] = useState<'none' | 'intro' | 'outro'>(() =>
    !(initialAutoRepeat && config.canAutoRepeat) &&
    Boolean(config.missionDialogue?.intro && config.missionDialogue.intro.length > 0)
      ? 'intro'
      : 'none'
  );
  const [missionLoading, setMissionLoading] = useState<boolean>(
    () => !(initialAutoRepeat && config.canAutoRepeat)
  );
  const mission34Scene = useMemo(() => resolveMission34Scene(config), [config]);
  const [pendingVictorySummary, setPendingVictorySummary] = useState<BattleResultSummary | null>(
    null
  );

  const { effectiveQuality, prefersReducedMotion } = useVfx();

  // Sakuga VFX signature triggers & 2D Cinematic Battle Camera
  const [shakeState, setShakeState] = useState<{ key: number; intensity: 'ringan' | 'sedang' | 'kuat' }>({
    key: 0,
    intensity: 'sedang',
  });
  const [impactState, setImpactState] = useState<{
    key: number;
    theme: SakugaThemeColor;
    label?: string;
  }>({ key: 0, theme: 'api' });
  const [cutIn, setCutIn] = useState<JutsuCutInPayload | null>(null);
  const [handSeal, setHandSeal] = useState<HandSealEvent | null>(null);
  const [cameraFocus, setCameraFocus] = useState<{
    active: boolean;
    side: 'pemain' | 'musuh';
    element: BattleUnit['element'];
  }>({ active: false, side: 'pemain', element: 'angin' });

  const triggerShake = useCallback((intensity: 'ringan' | 'sedang' | 'kuat') => {
    setShakeState((prev) => ({ key: prev.key + 1, intensity }));
  }, []);

  const triggerImpactFrame = useCallback((theme: SakugaThemeColor, label?: string) => {
    setImpactState((prev) => ({ key: prev.key + 1, theme, label }));
  }, []);

  // Kaze-Shinobi Oriental Arena Theme + Collapsible Art Inspector
  const defaultTheme: ArenaTimeTheme =
    config.backdrop === 'volcano'
      ? 'crimson'
      : config.backdrop === 'arena'
      ? 'dusk'
      : 'sunset';
  const [arenaTheme, setArenaTheme] = useState<ArenaTimeTheme>(defaultTheme);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [showRigSkeleton, setShowRigSkeleton] = useState(false);
  const [silhouetteCheck, setSilhouetteCheck] = useState(false);
  const [hoveredJutsu, setHoveredJutsu] = useState<JutsuDef | null>(null);
  const [manualPetControl, setManualPetControl] = useState(true);
  const [hoveredPetSkill, setHoveredPetSkill] = useState<PetSkillDef | null>(null);

  // Battle-only Ninja Saga Sprint 2D dash, parabolic back-hop, afterimages & recoil flash
  const [dashState, setDashState] = useState<
    Record<string, { x: number; y: number; durationMs: number; easing?: string }>
  >({});
  const [afterimages, setAfterimages] = useState<
    { id: string; unit: BattleUnit; x: number; y: number; opacity: number }[]
  >([]);
  const [hitFlashUids, setHitFlashUids] = useState<Record<string, boolean>>({});
  const [knockbackMap, setKnockbackMap] = useState<Record<string, number>>({});
  const [recentBreakMap, setRecentBreakMap] = useState<Record<string, MonsterPartSlot | null>>({});
  const [comboMap, setComboMap] = useState<Record<string, number>>({});

  const unitsRef = useRef(units);
  unitsRef.current = units;
  const outcomeRef = useRef(outcome);
  outcomeRef.current = outcome;
  const timersRef = useRef<number[]>([]);
  const unitNodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pixiBattleRef = useRef<PixiBattleStageHandle | null>(null);
  const backdropRef = useRef<OrientalArenaBackdropHandle | null>(null);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const addLog = useCallback((msg: string) => {
    setLogs((prev) => [msg, ...prev].slice(0, 6));
  }, []);

  const spawnFloat = useCallback(
    (targetUid: string, text: string, tone: FloatingText['tone']) => {
      const id = `${Date.now()}_${Math.random()}`;
      setFloats((prev) => [...prev, { id, targetUid, text, tone }]);
      schedule(() => {
        setFloats((prev) => prev.filter((f) => f.id !== id));
      }, 1050);
    },
    [schedule]
  );

  const spawnVfx = useCallback(
    (
      targetUid: string,
      category: JutsuCategory | 'heal' | 'slash',
      skillAssetId?: SkillAssetId,
      fromSide?: 'pemain' | 'musuh',
      jutsuId?: string
    ) => {
      const id = `${Date.now()}_${Math.random()}`;
      setVfxList((prev) => [
        ...prev,
        { id, targetUid, category, jutsuId, skillAssetId, fromSide },
      ]);
      schedule(() => {
        setVfxList((prev) => prev.filter((v) => v.id !== id));
      }, jutsuId || skillAssetId ? 720 : 560);
    },
    [schedule]
  );

  const spawnStageProjectile = useCallback(
    (event: Omit<StageProjectileEvent, 'id'>) => {
      const id = `proj_${Date.now()}_${Math.random()}`;
      setProjectiles((prev) => [...prev, { ...event, id }]);
      schedule(() => {
        setProjectiles((prev) => prev.filter((p) => p.id !== id));
      }, event.durationMs + 70);
    },
    [schedule]
  );

  const triggerHandSeal = useCallback(
    (actor: BattleUnit, jutsu: JutsuDef, durationMs: number) => {
      if (effectiveQuality === 'nonaktif' || prefersReducedMotion) return;
      if (actor.kind === 'pet') return;
      const skillMeta = jutsu.skillAssetId ? SKILL_ASSET_BY_ID[jutsu.skillAssetId] : undefined;
      if (skillMeta && skillMeta.usesHandSeal === false) return;
      const id = `seal_${Date.now()}_${Math.random()}`;
      setHandSeal({
        id,
        side: actor.side,
        category: jutsu.category,
        jutsuName: jutsu.name,
        durationMs,
      });
      schedule(() => {
        setHandSeal((curr) => (curr?.id === id ? null : curr));
      }, durationMs + 60);
    },
    [effectiveQuality, prefersReducedMotion, schedule]
  );

  const triggerJutsuCutIn = useCallback(
    (actor: BattleUnit, jutsu: JutsuDef) => {
      if (actor.kind === 'pet') return;
      if (
        actor.side === 'musuh' &&
        (actor.spriteId || (actor.enemyVisualType && actor.enemyVisualType !== 'shinobi'))
      ) {
        return;
      }
      const id = `cutin_${Date.now()}_${Math.random()}`;
      const cutInElem =
        jutsu.category === 'taijutsu' ||
        jutsu.category === 'bloodline' ||
        jutsu.category === 'genjutsu'
          ? actor.element
          : jutsu.category;
      const payload: JutsuCutInPayload = {
        id,
        casterName: actor.name,
        jutsuName: jutsu.name,
        subtitle:
          jutsu.category === 'genjutsu'
            ? 'Genjutsu Ilusi'
            : jutsu.category === 'bloodline'
            ? 'Jurus Garis Darah'
            : jutsu.target === 'semua_musuh'
            ? 'Jurus Area'
            : `Jurus ${ELEMENT_INFO[cutInElem].name}`,
        element: cutInElem,
        side: actor.side,
        appearance: actor.appearance ?? {
          gender: 'pria',
          hairStyle: 0,
          hairColor: '#1B2436',
          skinColor: '#F3C7A4',
          headbandColor: '#DC2626',
        },
        outfitPrimary: actor.outfitPrimary,
        outfitAccent: actor.outfitAccent,
        bloodlineColor: actor.bloodlineColor,
        expression: jutsu.damageMultiplier >= 2.0 || jutsu.category === 'bloodline' ? 'marah' : 'fokus',
      };
      setCutIn(payload);
      setCameraFocus({ active: true, side: actor.side, element: cutInElem });
      schedule(() => {
        setCutIn((curr) => (curr?.id === id ? null : curr));
      }, speed === 2 ? 420 : 650);
      schedule(() => {
        setCameraFocus((curr) => ({ ...curr, active: false }));
      }, speed === 2 ? 520 : 820);
    },
    [schedule, speed]
  );

  const triggerPetSkillCutIn = useCallback(
    (
      petUnit: BattleUnit,
      species: PetSpeciesDef | null,
      skill: PetSkillDef,
      choreo: PetSkillChoreographyDef
    ) => {
      if (effectiveQuality === 'nonaktif' || prefersReducedMotion) return;
      const id = `pet_cutin_${Date.now()}_${Math.random()}`;
      const cutInElem =
        choreo.visualCategory === 'taijutsu' ||
        choreo.visualCategory === 'bloodline' ||
        choreo.visualCategory === 'genjutsu'
          ? petUnit.element
          : choreo.visualCategory;

      const payload: JutsuCutInPayload = {
        id,
        casterName: petUnit.name,
        jutsuName: skill.name,
        subtitle: choreo.subtitle,
        element: cutInElem,
        side: petUnit.side,
        isUltimate: choreo.isEvolutionUltimate,
        petVisual: species
          ? {
              petId: species.id,
              visualType: species.visualType,
              spriteImageUrl: species.spriteImageUrl,
              primaryColor: species.primaryColor,
              accentColor: species.accentColor,
              evolved: petUnit.petEvolved,
              enhanceLevel: petUnit.petEnhanceLevel ?? 0,
            }
          : undefined,
      };
      setCutIn(payload);
      setCameraFocus({ active: true, side: petUnit.side, element: cutInElem });
      const bannerMs = choreo.isEvolutionUltimate
        ? speed === 2
          ? 520
          : 780
        : speed === 2
        ? 420
        : 640;
      schedule(() => {
        setCutIn((curr) => (curr?.id === id ? null : curr));
      }, bannerMs);
      schedule(() => {
        setCameraFocus((curr) => ({ ...curr, active: false }));
      }, bannerMs + (speed === 2 ? 90 : 160));
    },
    [effectiveQuality, prefersReducedMotion, schedule, speed]
  );

  const setAnim = useCallback(
    (uid: string, anim: BattleUnit['animState'], durationMs = 740) => {
      setUnits((prev) =>
        prev.map((u) => (u.uid === uid && u.hp > 0 ? { ...u, animState: anim } : u))
      );
      if (
        durationMs > 0 &&
        anim !== 'idle' &&
        anim !== 'dead' &&
        anim !== 'win' &&
        anim !== 'stunned' &&
        anim !== 'anticipation' &&
        anim !== 'run' &&
        anim !== 'backhop'
      ) {
        schedule(() => {
          setUnits((prev) =>
            prev.map((u) => {
              if (u.uid !== uid) return u;
              if (u.hp <= 0) return { ...u, animState: 'dead' };
              if (u.animState === 'win') return u;
              const isStillStunned = u.statuses.some((s) => s.type === 'pingsan');
              return { ...u, animState: isStillStunned ? 'stunned' : 'idle' };
            })
          );
        }, durationMs);
      }
    },
    [schedule]
  );

  const triggerHitRecoil = useCallback(
    (targetUid: string, targetSide: 'pemain' | 'musuh') => {
      const kbDir = targetSide === 'musuh' ? 1 : -1;
      setHitFlashUids((prev) => ({ ...prev, [targetUid]: true }));
      setKnockbackMap((prev) => ({ ...prev, [targetUid]: kbDir * 16 }));
      schedule(() => {
        setHitFlashUids((prev) => {
          const next = { ...prev };
          delete next[targetUid];
          return next;
        });
      }, 145);
      schedule(() => {
        setKnockbackMap((prev) => {
          const next = { ...prev };
          delete next[targetUid];
          return next;
        });
      }, 220);
    },
    [schedule]
  );

  /**
   * Computes exact 2D translation offset so the melee attacker stops cleanly RIGHT IN FRONT OF
   * the selected enemy (leaving ~66-92px melee sword/kick clearance) and NEVER clips through them.
   */
  const computeMeleeStopOffset = useCallback(
    (actorUid: string, targetUid: string | undefined, actorSide: 'pemain' | 'musuh') => {
      const dir = actorSide === 'pemain' ? 1 : -1;
      const actorEl = unitNodeRefs.current[actorUid];
      const targetEl = targetUid ? unitNodeRefs.current[targetUid] : null;
      if (!actorEl || !targetEl) {
        return { x: 185 * dir, y: 0 };
      }
      const aRect = actorEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();
      const dx = tRect.left + tRect.width / 2 - (aRect.left + aRect.width / 2);
      const dy = tRect.top + tRect.height / 2 - (aRect.top + aRect.height / 2);
      const standoff = Math.max(66, Math.min(118, (aRect.width + tRect.width) * 0.36));
      const rawX = dx - dir * standoff;
      const clampedX =
        dir > 0
          ? Math.max(54, Math.min(rawX, 480))
          : Math.min(-54, Math.max(rawX, -480));
      const clampedY = Math.max(-130, Math.min(130, Math.round(dy * 0.88)));
      return { x: Math.round(clampedX), y: clampedY };
    },
    []
  );

  /**
   * Battle-Only 4-Phase Ninja Saga Sprint + Parabolic Back-Hop Choreography:
   * 1. anticipation (coil crouch back)
   * 2. run (authentic Ninja Saga Sprint: torso leaning ~38°, arms swept straight back) stopping RIGHT in front of target
   * 3. strikePose (attack / spin_kick / ragdoll_combo) + impact
   * 4. backhop (parabolic aerial back-hop arc back to formation -> idle kuda-kuda)
   */
  const runMeleeDashChoreography = useCallback(
    (
      actor: BattleUnit,
      targetUid: string | undefined,
      onImpact: () => void,
      onComplete: () => void,
      strikePose: BattleUnit['animState'] = 'attack',
      playBasicSlash = true
    ) => {
      const isShinobi =
        actor.kind !== 'pet' &&
        !(
          actor.side === 'musuh' &&
          (actor.spriteId || (actor.enemyVisualType && actor.enemyVisualType !== 'shinobi'))
        );
      const allowMotion = effectiveQuality !== 'nonaktif' && !prefersReducedMotion;
      const dir = actor.side === 'pemain' ? 1 : -1;

      if (!allowMotion) {
        setAnim(actor.uid, strikePose, speed === 2 ? 360 : 660);
        schedule(() => {
          onImpact();
          schedule(onComplete, speed === 2 ? 200 : 380);
        }, speed === 2 ? 150 : 260);
        return;
      }

      const stop = computeMeleeStopOffset(actor.uid, targetUid, actor.side);

      // Enemy Sprite & Pet Forward Lunge-Dash + Species-Tailored Parabolic Back-Hop Return
      if (!isShinobi) {
        const isPetActor = actor.kind === 'pet';
        const petSpec =
          isPetActor && actor.petSpeciesId ? PET_BY_ID[actor.petSpeciesId] ?? null : null;
        const petLoco = petSpec
          ? resolvePetRigProfile(petSpec.id, petSpec.visualType, petSpec.spriteImageUrl).locomotion
          : 'quadruped';
        const isAvianPet = isPetActor && petLoco === 'avian';
        const isHeavyPet = isPetActor && petLoco === 'heavy_quadruped';

        const reachFactor = isPetActor ? 0.92 : 0.78;
        const lungeX = Math.round(stop.x * reachFactor);
        const lungeY = Math.round(stop.y * (isPetActor ? 0.84 : 0.72));
        const windupX = isAvianPet ? -18 * dir : isHeavyPet ? -10 * dir : -16 * dir;
        const windupY = isAvianPet ? -28 : isHeavyPet ? 2 : 3;
        const hopApexLift = isAvianPet ? 52 : isHeavyPet ? 18 : 38;

        const tWindup = speed === 2 ? 55 : 95;
        const tDash = speed === 2 ? (isHeavyPet ? 175 : 155) : isHeavyPet ? 290 : 255;
        const tStrike = speed === 2 ? 225 : 390;
        const tHopUp = speed === 2 ? 85 : 145;
        const tHopDown = speed === 2 ? 85 : 145;

        setDashState((prev) => ({
          ...prev,
          [actor.uid]: { x: windupX, y: windupY, durationMs: tWindup },
        }));
        schedule(() => {
          setAnim(actor.uid, 'run');
          setDashState((prev) => ({
            ...prev,
            [actor.uid]: {
              x: lungeX,
              y: lungeY,
              durationMs: tDash,
              easing: isAvianPet
                ? 'cubic-bezier(0.32, 0.08, 0.24, 1)'
                : isHeavyPet
                ? 'cubic-bezier(0.42, 0, 0.25, 1)'
                : 'cubic-bezier(0.22, 1, 0.36, 1)',
            },
          }));
          pixiBattleRef.current?.emitNinjaDashDust({ fromSide: actor.side, element: actor.element });
        }, tWindup);

        schedule(() => {
          setAnim(actor.uid, 'attack', tStrike);
          if (playBasicSlash) {
            if (isMissionBattle) soundFx.playMissionSlash();
            else soundFx.playSlash();
          }
          schedule(() => {
            onImpact();
          }, speed === 2 ? 75 : 130);
        }, tWindup + tDash);

        schedule(() => {
          setAnim(actor.uid, 'backhop');
          setDashState((prev) => ({
            ...prev,
            [actor.uid]: {
              x: Math.round(lungeX * 0.48),
              y: Math.round(lungeY * 0.48 - hopApexLift),
              durationMs: tHopUp,
              easing: 'cubic-bezier(0.22, 0.85, 0.36, 1)',
            },
          }));
          schedule(() => {
            setDashState((prev) => ({
              ...prev,
              [actor.uid]: {
                x: 0,
                y: 0,
                durationMs: tHopDown,
                easing: 'cubic-bezier(0.55, 0.08, 0.78, 0.96)',
              },
            }));
            schedule(() => {
              setUnits((prev) =>
                prev.map((u) =>
                  u.uid === actor.uid
                    ? { ...u, animState: u.hp <= 0 ? 'dead' : u.animState === 'win' ? 'win' : 'idle' }
                    : u
                )
              );
              setDashState((prev) => {
                const next = { ...prev };
                delete next[actor.uid];
                return next;
              });
              onComplete();
            }, tHopDown);
          }, tHopUp);
        }, tWindup + tDash + tStrike);
        return;
      }

      // Full 4-Phase Ninja Saga Sprint Dash-In + Parabolic Back-Hop for Shinobi
      const tAnticip = speed === 2 ? 65 : 115;
      const tRun = speed === 2 ? 195 : 340;
      const tStrike = speed === 2 ? 205 : 350;
      const tHopUp = speed === 2 ? 100 : 168;
      const tHopDown = speed === 2 ? 98 : 164;

      // Phase 1: Anticipation crouch
      setAnim(actor.uid, 'anticipation');
      setDashState((prev) => ({
        ...prev,
        [actor.uid]: { x: -16 * dir, y: 0, durationMs: tAnticip },
      }));

      // Phase 2: Ninja Saga Sprint (arms swept back) stopping right in front of target
      schedule(() => {
        setAnim(actor.uid, 'run');
        soundFx.playSprintDash();
        setDashState((prev) => ({
          ...prev,
          [actor.uid]: {
            x: stop.x,
            y: stop.y,
            durationMs: tRun,
            easing: 'cubic-bezier(0.24, 0.84, 0.32, 1)',
          },
        }));
        pixiBattleRef.current?.emitNinjaDashDust({ fromSide: actor.side, element: actor.element });

        [0.24, 0.54, 0.8].forEach((frac, idx) => {
          schedule(() => {
            const ghostId = `ghost_${actor.uid}_${Date.now()}_${idx}`;
            setAfterimages((prev) => [
              ...prev,
              {
                id: ghostId,
                unit: { ...actor, animState: 'run' },
                x: Math.round(stop.x * frac),
                y: Math.round(stop.y * frac),
                opacity: 0.44 - idx * 0.08,
              },
            ]);
            schedule(() => {
              setAfterimages((prev) => prev.filter((g) => g.id !== ghostId));
            }, speed === 2 ? 175 : 290);
          }, Math.round(tRun * frac * 0.78));
        });
      }, tAnticip);

      // Phase 3: Strike Pose (attack / spin_kick / ragdoll_combo) + Impact
      schedule(() => {
        setAnim(actor.uid, strikePose, tStrike);
        if (playBasicSlash) {
          if (isMissionBattle) soundFx.playMissionSlash();
          else soundFx.playSlash();
        }
        schedule(() => {
          onImpact();
        }, speed === 2 ? 68 : 118);
      }, tAnticip + tRun);

      // Phase 4: Parabolic Back-Hop Return -> Land cleanly into Kuda-Kuda (idle)
      schedule(() => {
        setAnim(actor.uid, 'backhop');
        soundFx.playBackhop();
        setDashState((prev) => ({
          ...prev,
          [actor.uid]: {
            x: Math.round(stop.x * 0.48),
            y: Math.round(stop.y * 0.48 - 44),
            durationMs: tHopUp,
            easing: 'cubic-bezier(0.22, 0.86, 0.36, 1)',
          },
        }));

        schedule(() => {
          setDashState((prev) => ({
            ...prev,
            [actor.uid]: {
              x: 0,
              y: 0,
              durationMs: tHopDown,
              easing: 'cubic-bezier(0.55, 0.08, 0.78, 0.96)',
            },
          }));
          schedule(() => {
            setUnits((prev) =>
              prev.map((u) =>
                u.uid === actor.uid
                  ? { ...u, animState: u.hp <= 0 ? 'dead' : u.animState === 'win' ? 'win' : 'idle' }
                  : u
              )
            );
            setDashState((prev) => {
              const next = { ...prev };
              delete next[actor.uid];
              return next;
            });
            onComplete();
          }, tHopDown);
        }, tHopUp);
      }, tAnticip + tRun + tStrike);
    },
    [computeMeleeStopOffset, effectiveQuality, prefersReducedMotion, schedule, setAnim, speed]
  );

  /**
   * High-Impact Aerial-Slam Choreography (for heavy ground-smash shinobi jutsus):
   * 1. crouch_charge (low ground coil)
   * 2. aerial_leap (explosive diagonal leap stopping cleanly in front of target)
   * 3. ground_slam (diving ground smash at impact point)
   * 4. backhop (parabolic aerial back-hop return -> idle kuda-kuda)
   */
  const runRagdollSlamChoreography = useCallback(
    (
      actor: BattleUnit,
      targetUid: string | undefined,
      onImpact: () => void,
      onComplete: () => void,
      strikePose: BattleUnit['animState'] = 'ground_slam'
    ) => {
      const isShinobi =
        actor.kind !== 'pet' &&
        !(
          actor.side === 'musuh' &&
          (actor.spriteId || (actor.enemyVisualType && actor.enemyVisualType !== 'shinobi'))
        );
      const allowMotion = effectiveQuality !== 'nonaktif' && !prefersReducedMotion;
      if (!isShinobi || !allowMotion) {
        runMeleeDashChoreography(actor, targetUid, onImpact, onComplete, strikePose, false);
        return;
      }

      const dir = actor.side === 'pemain' ? 1 : -1;
      const stop = computeMeleeStopOffset(actor.uid, targetUid, actor.side);
      const tCrouch = speed === 2 ? 110 : 195;
      const tLeap = speed === 2 ? 215 : 370;
      const tSlam = speed === 2 ? 245 : 410;
      const tHopUp = speed === 2 ? 102 : 170;
      const tHopDown = speed === 2 ? 98 : 165;

      // Phase 1: Deep Crouch Charge
      setAnim(actor.uid, 'crouch_charge', 0);
      setDashState((prev) => ({
        ...prev,
        [actor.uid]: { x: -14 * dir, y: 0, durationMs: tCrouch },
      }));

      // Phase 2: Aerial Leap across the battlefield stopping right in front of target
      schedule(() => {
        setAnim(actor.uid, 'aerial_leap', 0);
        soundFx.playSprintDash();
        setDashState((prev) => ({
          ...prev,
          [actor.uid]: {
            x: stop.x,
            y: stop.y,
            durationMs: tLeap,
            easing: 'cubic-bezier(0.22, 0.85, 0.34, 1)',
          },
        }));
        pixiBattleRef.current?.emitNinjaDashDust({ fromSide: actor.side, element: actor.element });

        [0.28, 0.62].forEach((frac, idx) => {
          schedule(() => {
            const ghostId = `leap_ghost_${actor.uid}_${Date.now()}_${idx}`;
            setAfterimages((prev) => [
              ...prev,
              {
                id: ghostId,
                unit: { ...actor, animState: 'aerial_leap' },
                x: Math.round(stop.x * frac),
                y: Math.round(stop.y * frac - 26),
                opacity: 0.4 - idx * 0.1,
              },
            ]);
            schedule(() => {
              setAfterimages((prev) => prev.filter((g) => g.id !== ghostId));
            }, speed === 2 ? 180 : 300);
          }, Math.round(tLeap * frac * 0.78));
        });
      }, tCrouch);

      // Phase 3: Ground Slam Impact
      schedule(() => {
        setAnim(actor.uid, strikePose, tSlam);
        schedule(() => {
          onImpact();
        }, speed === 2 ? 80 : 140);
      }, tCrouch + tLeap);

      // Phase 4: Parabolic Back-Hop Return -> Idle Kuda-Kuda
      schedule(() => {
        setAnim(actor.uid, 'backhop');
        soundFx.playBackhop();
        setDashState((prev) => ({
          ...prev,
          [actor.uid]: {
            x: Math.round(stop.x * 0.48),
            y: Math.round(stop.y * 0.48 - 46),
            durationMs: tHopUp,
            easing: 'cubic-bezier(0.22, 0.86, 0.36, 1)',
          },
        }));

        schedule(() => {
          setDashState((prev) => ({
            ...prev,
            [actor.uid]: {
              x: 0,
              y: 0,
              durationMs: tHopDown,
              easing: 'cubic-bezier(0.55, 0.08, 0.78, 0.96)',
            },
          }));
          schedule(() => {
            setUnits((prev) =>
              prev.map((u) =>
                u.uid === actor.uid
                  ? { ...u, animState: u.hp <= 0 ? 'dead' : u.animState === 'win' ? 'win' : 'idle' }
                  : u
              )
            );
            setDashState((prev) => {
              const next = { ...prev };
              delete next[actor.uid];
              return next;
            });
            onComplete();
          }, tHopDown);
        }, tHopUp);
      }, tCrouch + tLeap + tSlam);
    },
    [
      computeMeleeStopOffset,
      effectiveQuality,
      prefersReducedMotion,
      runMeleeDashChoreography,
      schedule,
      setAnim,
      speed,
    ]
  );

  // Initialize or restart battle when battleSeed changes
  useEffect(() => {
    clearAllTimers();
    const fresh = buildInitialUnits(profile, config);
    unitsRef.current = fresh;
    setUnits(fresh);
    setOutcome(null);
    outcomeRef.current = null;
    setPendingVictorySummary(null);
    setDialoguePhase(
      battleSeed === 0 &&
        !autoRepeatRef.current &&
        Boolean(config.missionDialogue?.intro && config.missionDialogue.intro.length > 0)
        ? 'intro'
        : 'none'
    );
    setRepeatCountdown(null);
    setRoundNum(1);
    setItemDrawerOpen(false);
    setBusy(false);
    setProjectiles([]);
    setLogs([`Pertarungan dimulai: ${config.title}`]);

    const firstEnemy = fresh.find((u) => u.side === 'musuh');
    setSelectedTargetUid(firstEnemy?.uid ?? null);

    const sorted = [...fresh]
      .filter((u) => u.hp > 0)
      .sort((a, b) => b.speed - a.speed)
      .map((u) => u.uid);
    setActiveUid(sorted[0] ?? null);
    setTurnQueue(sorted.slice(1));

    if (isMissionBattle) {
      soundFx.playMissionBattleIntro(missionRank);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battleSeed]);

  // Ensure selectedTargetUid always points to a living enemy
  useEffect(() => {
    const livingEnemies = units.filter((u) => u.side === 'musuh' && u.hp > 0);
    if (livingEnemies.length > 0 && !livingEnemies.some((e) => e.uid === selectedTargetUid)) {
      setSelectedTargetUid(livingEnemies[0].uid);
    }
  }, [units, selectedTargetUid]);

  const checkBattleEnd = useCallback(
    (currentUnits: BattleUnit[]): boolean => {
      if (outcomeRef.current) return true;
      const alliesAlive = currentUnits.some((u) => u.side === 'pemain' && u.hp > 0);
      const enemiesAlive = currentUnits.some((u) => u.side === 'musuh' && u.hp > 0);

      if (!enemiesAlive) {
        if (isMissionBattle) soundFx.playMissionVictory();
        else soundFx.playVictory();
        const victoriousUnits = currentUnits.map((u) =>
          u.side === 'pemain' && u.hp > 0 ? { ...u, animState: 'win' as const } : u
        );
        unitsRef.current = victoriousUnits;
        setUnits(victoriousUnits);
        const brokenParts: BrokenPartRecord[] = currentUnits
          .filter((u) => u.side === 'musuh')
          .flatMap((u) =>
            (u.bodyParts ?? [])
              .filter((p) => p.broken)
              .map((p) => ({
                species: u.monsterRigSpecies,
                slot: p.slot,
                partName: p.name,
              }))
          );
        const playerUnit = currentUnits.find((u) => u.kind === 'player');
        const playerHpRatio =
          playerUnit && playerUnit.maxHp > 0 ? Math.max(0, playerUnit.hp / playerUnit.maxHp) : 0;
        const summary = onBattleVictory(config, brokenParts, { playerHpRatio });
        outcomeRef.current = summary;
        setFarmStats((prev) => ({
          wins: prev.wins + 1,
          xp: prev.xp + summary.xpGained,
          gold: prev.gold + summary.goldGained,
        }));
        const hasOutro = Boolean(
          config.missionDialogue?.outro && config.missionDialogue.outro.length > 0
        );
        if (!autoRepeatRef.current && hasOutro) {
          setPendingVictorySummary(summary);
          setDialoguePhase('outro');
        } else {
          setOutcome(summary);
        }
        return true;
      }

      if (!alliesAlive) {
        if (isMissionBattle) soundFx.playMissionDefeat();
        else soundFx.playDefeat();
        const defeatSummary: BattleResultSummary = {
          won: false,
          xpGained: 0,
          petXpGained: 0,
          goldGained: 0,
          tpGained: 0,
          trophiesGained: 0,
          arenaPointsGained: 0,
          levelsGained: 0,
          petLevelsGained: 0,
          petEvolvedNow: false,
          droppedMaterials: [],
        };
        outcomeRef.current = defeatSummary;
        setOutcome(defeatSummary);
        setAutoRepeat(false);
        return true;
      }
      return false;
    },
    [config, onBattleVictory]
  );

  // Auto-Repeat countdown after victory
  useEffect(() => {
    if (!outcome?.won || !autoRepeat) {
      setRepeatCountdown(null);
      return;
    }
    setRepeatCountdown(2);
    const t1 = schedule(() => setRepeatCountdown(1), 1000);
    const t2 = schedule(() => {
      setBattleSeed((s) => s + 1);
    }, 2000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [outcome, autoRepeat, schedule]);

  const advanceTurn = useCallback(
    (latestUnits: BattleUnit[]) => {
      if (checkBattleEnd(latestUnits)) {
        setBusy(false);
        return;
      }

      setTurnQueue((prevQueue) => {
        const remainingAlive = prevQueue.filter((uid) => {
          const u = latestUnits.find((x) => x.uid === uid);
          return u && u.hp > 0;
        });

        if (remainingAlive.length > 0) {
          setActiveUid(remainingAlive[0]);
          setBusy(false);
          return remainingAlive.slice(1);
        }

        // Start a new round sorted by speed
        const nextRoundOrder = [...latestUnits]
          .filter((u) => u.hp > 0)
          .sort((a, b) => b.speed - a.speed)
          .map((u) => u.uid);

        setRoundNum((r) => r + 1);
        setActiveUid(nextRoundOrder[0] ?? null);
        setBusy(false);
        return nextRoundOrder.slice(1);
      });
    },
    [checkBattleEnd]
  );

  const handleSelectBossPart = useCallback((unitUid: string, slot: MonsterPartSlot) => {
    soundFx.playClick();
    setSelectedTargetUid(unitUid);
    setUnits((prev) => {
      const next = prev.map((u) =>
        u.uid === unitUid ? { ...u, focusedPartSlot: slot } : u
      );
      unitsRef.current = next;
      return next;
    });
  }, []);

  const resolveMonsterPartAndPhase = useCallback(
    (
      targetUnit: BattleUnit,
      dmg: number,
      isAoe: boolean,
      newHp: number,
      baseStatuses: ActiveStatusEffect[],
      isCrit = false
    ) => {
      let nextStatuses = baseStatuses;
      let stunnedByBreak = false;

      const researchPartMult =
        1 + (computeHuntingResearchBonuses(profile).partBreakBonusPct ?? 0) / 100;
      const { nextParts, nextFocusedSlot, newlyBrokenParts } = applyDamageToMonsterParts(
        targetUnit,
        Math.round(dmg * researchPartMult),
        isAoe
      );

      let lastDestroyedPartSlot = targetUnit.lastDestroyedPartSlot ?? null;
      let lastDestroyedPartName = targetUnit.lastDestroyedPartName;
      const brokenOnFinishingBlow = newlyBrokenParts.length > 0 && newHp <= 0;

      if (newlyBrokenParts.length > 0) {
        const primaryBreak = newlyBrokenParts[0];
        const latestBreak = newlyBrokenParts[newlyBrokenParts.length - 1];
        lastDestroyedPartSlot = latestBreak.slot;
        lastDestroyedPartName = latestBreak.name;
        soundFx.playCrit();
        triggerShake('kuat');
        triggerImpactFrame('emas', `BAGIAN PECAH · ${primaryBreak.name.toUpperCase()}!`);
        setRecentBreakMap((prev) => ({ ...prev, [targetUnit.uid]: primaryBreak.slot }));
        schedule(() => {
          setRecentBreakMap((prev) =>
            prev[targetUnit.uid] === primaryBreak.slot ? { ...prev, [targetUnit.uid]: null } : prev
          );
        }, 1150);

        for (const brokenPart of newlyBrokenParts) {
          spawnFloat(targetUnit.uid, `PECAH: ${brokenPart.name}!`, 'crit');
          addLog(
            `BAGIAN PECAH! ${brokenPart.name} milik ${targetUnit.name} hancur (${brokenPart.breakNote}) · +1 Material Bonus!`
          );
          if (newHp > 0) {
            const debuffDuration = brokenPart.breakDebuff === 'pingsan' ? 1 : 3;
            const debuffValue =
              brokenPart.breakDebuff === 'lemah_tahan'
                ? 25
                : brokenPart.breakDebuff === 'lemah_serang'
                ? 22
                : 0;
            nextStatuses = applyOrRefreshStatus(
              nextStatuses,
              brokenPart.breakDebuff,
              debuffDuration,
              debuffValue
            );
            if (brokenPart.breakDebuff === 'pingsan') {
              stunnedByBreak = true;
              soundFx.playStun();
            }
          }
        }
      }

      const prevPhase = targetUnit.monsterPhase ?? 'normal';
      const hasBossPhases = Boolean(targetUnit.monsterRigSpecies || targetUnit.classicSpriteUrl);
      const nextPhase = hasBossPhases
        ? getMonsterPhase(newHp, targetUnit.maxHp)
        : prevPhase;

      if (newHp > 0 && hasBossPhases && nextPhase !== prevPhase) {
        if (nextPhase === 'critical') {
          triggerShake('kuat');
          triggerImpactFrame('bloodline', 'FASE KRITIS · OVERDRIVE!');
          spawnFloat(targetUnit.uid, 'KRITIS! +32% ATK', 'status');
          addLog(
            `${targetUnit.name} mengamuk dalam FASE KRITIS OVERDRIVE! Warna tubuh berubah & Serangan +32%!`
          );
        } else if (nextPhase === 'rage') {
          triggerShake('sedang');
          triggerImpactFrame('api', 'AMUKAN MONSTER!');
          spawnFloat(targetUnit.uid, 'RAGE! +20% ATK', 'status');
          addLog(
            `${targetUnit.name} memasuki FASE AMUKAN! Aura panas menyala & Serangan +20%!`
          );
        }
      }

      let nextTelegraph = newHp <= 0 ? null : targetUnit.activeTelegraph ?? null;
      if (
        newHp > 0 &&
        nextTelegraph &&
        newlyBrokenParts.some((bp) => bp.slot === nextTelegraph?.organSlot)
      ) {
        const interrupted = nextTelegraph;
        nextTelegraph = null;
        stunnedByBreak = true;
        soundFx.playTelegraphInterrupt();
        triggerShake('kuat');
        triggerImpactFrame('emas', `SERANGAN DIGAGALKAN · ${interrupted.organLabel.toUpperCase()}!`);
        spawnFloat(targetUnit.uid, 'GAGAL! STAGGER!', 'crit');
        nextStatuses = applyOrRefreshStatus(nextStatuses, 'pingsan', 1, 0);
        nextStatuses = applyOrRefreshStatus(nextStatuses, 'lemah_tahan', 2, 30);
        addLog(
          `TELEGRAPH DIGAGALKAN! Menghancurkan ${interrupted.organLabel} membatalkan ${interrupted.jutsuName} & membuat ${targetUnit.name} terhuyung (Pingsan + Pertahanan Retak)!`
        );
      }

      const finalRagdoll =
        newHp <= 0 && targetUnit.monsterRigSpecies
          ? targetUnit.finalRagdoll ??
            createFinalRagdollTrigger({
              unitUid: targetUnit.uid,
              lastDestroyedPartSlot,
              lastDestroyedPartName,
              brokenSlots: (nextParts ?? []).filter((p) => p.broken).map((p) => p.slot),
              damage: dmg,
              maxHp: targetUnit.maxHp,
              roundNum,
              battleSeed,
              isCrit,
              brokenOnFinishingBlow,
            })
          : targetUnit.finalRagdoll;

      return {
        nextParts,
        nextFocusedSlot,
        nextPhase,
        nextStatuses,
        stunnedByBreak,
        lastDestroyedPartSlot,
        lastDestroyedPartName,
        finalRagdoll,
        nextTelegraph,
      };
    },
    [addLog, battleSeed, roundNum, schedule, spawnFloat, triggerImpactFrame, triggerShake]
  );

  // Core damage/heal executor for Weapon, Jutsu, Pet Skill, Charge CP, or Item
  const performBasicAttack = useCallback(
    (actorUid: string, targetUid: string) => {
      setBusy(true);
      const snapshot = unitsRef.current;
      const actor = snapshot.find((u) => u.uid === actorUid);
      const target = snapshot.find((u) => u.uid === targetUid && u.hp > 0);
      if (!actor || !target) {
        advanceTurn(snapshot);
        return;
      }

      runMeleeDashChoreography(
        actor,
        target.uid,
        () => {
          const dodged = Math.random() * 100 < target.dodgeChance;
          let nextUnits = [...unitsRef.current];

          if (dodged) {
            soundFx.playDodge();
            pixiBattleRef.current?.emitDodgeBurst({ side: target.side });
            setAnim(target.uid, 'dodge', speed === 2 ? 280 : 520);
            spawnFloat(target.uid, 'MELESET!', 'dodge');
            setComboMap((prev) => ({ ...prev, [actor.uid]: 0 }));
            addLog(`${actor.name} menyerang ${target.name}, tetapi berhasil dihindari!`);
          } else {
            const isCrit = Math.random() * 100 < actor.critChance;
            const elemMult = getElementalMultiplier(actor.element, target.element);
            const monsterSlayerMult =
              (target.kind === 'boss' || Boolean(target.monsterRigSpecies)) &&
              (actor.bonusMonsterDamagePct ?? 0) > 0
                ? 1 + (actor.bonusMonsterDamagePct ?? 0) / 100
                : 1;
            const atk = getEffectiveAttack(actor);
            const raw = Math.max(8, atk - target.defense * 0.42);
            const dmg = Math.max(
              6,
              Math.round(
                raw *
                  elemMult *
                  monsterSlayerMult *
                  (isCrit ? 1.55 : 1) *
                  getDamageTakenMultiplier(target) *
                  (0.92 + Math.random() * 0.16)
              )
            );

            pixiBattleRef.current?.emitSlashTrail({
              fromSide: actor.side,
              element: actor.element,
              isCrit,
            });
            triggerHitRecoil(target.uid, target.side);
            if (isCrit) {
              if (isMissionBattle) soundFx.playMissionCrit();
              else soundFx.playCrit();
              triggerShake('sedang');
              triggerImpactFrame(actor.element, 'KRITIS!');
            } else {
              if (isMissionBattle) soundFx.playMissionImpact();
              if (actor.kind === 'boss') {
                triggerShake('ringan');
              }
            }
            spawnVfx(target.uid, 'slash');
            setAnim(target.uid, 'hit', speed === 2 ? 300 : 540);
            spawnFloat(target.uid, isCrit ? `KRITIS! -${dmg}` : `-${dmg}`, isCrit ? 'crit' : 'damage');

            let gearAppliedStun = false;
            nextUnits = nextUnits.map((u) => {
              if (u.uid !== target.uid) return u;
              const newHp = Math.max(0, u.hp - dmg);
              if (isMissionBattle && u.hp > 0 && newHp <= 0 && u.side === 'musuh') {
                soundFx.playMissionEnemyKo();
              }
              let statusesWithGear = u.statuses;
              if (newHp > 0) {
                if ((actor.burnChancePct ?? 0) > 0 && Math.random() * 100 < (actor.burnChancePct ?? 0)) {
                  statusesWithGear = applyOrRefreshStatus(statusesWithGear, 'bakar', 2, 6);
                  spawnFloat(u.uid, 'BAKAR!', 'status');
                }
                if ((actor.poisonChancePct ?? 0) > 0 && Math.random() * 100 < (actor.poisonChancePct ?? 0)) {
                  statusesWithGear = applyOrRefreshStatus(statusesWithGear, 'racun', 2, 6);
                  spawnFloat(u.uid, 'RACUN!', 'status');
                }
                if ((actor.stunChancePct ?? 0) > 0 && Math.random() * 100 < (actor.stunChancePct ?? 0)) {
                  statusesWithGear = applyOrRefreshStatus(statusesWithGear, 'pingsan', 1, 0);
                  gearAppliedStun = true;
                  soundFx.playStun();
                  spawnFloat(u.uid, 'PINGSAN!', 'status');
                }
              }
              const partUpdate = resolveMonsterPartAndPhase(u, dmg, false, newHp, statusesWithGear, isCrit);
              return {
                ...u,
                hp: newHp,
                statuses: partUpdate.nextStatuses,
                bodyParts: partUpdate.nextParts,
                focusedPartSlot: partUpdate.nextFocusedSlot,
                monsterPhase: partUpdate.nextPhase,
                lastDestroyedPartSlot: partUpdate.lastDestroyedPartSlot,
                lastDestroyedPartName: partUpdate.lastDestroyedPartName,
                finalRagdoll: partUpdate.finalRagdoll,
                activeTelegraph: partUpdate.nextTelegraph,
                animState:
                  newHp <= 0
                    ? 'dead'
                    : gearAppliedStun || partUpdate.stunnedByBreak
                    ? 'stunned'
                    : 'hit',
              };
            });

            if (dmg > 0 && (actor.lifestealPct ?? 0) > 0) {
              const stealAmt = Math.max(4, Math.round((dmg * (actor.lifestealPct ?? 0)) / 100));
              nextUnits = nextUnits.map((u) =>
                u.uid === actor.uid && u.hp > 0
                  ? { ...u, hp: Math.min(u.maxHp, u.hp + stealAmt) }
                  : u
              );
              spawnFloat(actor.uid, `+${stealAmt} HP`, 'heal');
            }

            const basicAttackVerb =
              actor.kind === 'pet'
                ? getPetBasicAttackVerb(
                    resolvePetRigProfile(
                      actor.petSpeciesId,
                      actor.petSpeciesId ? PET_BY_ID[actor.petSpeciesId]?.visualType : undefined,
                      actor.petSpeciesId ? PET_BY_ID[actor.petSpeciesId]?.spriteImageUrl : undefined
                    ).locomotion
                  )
                : 'menebas';
            addLog(
              `${actor.name} ${basicAttackVerb} ${target.name} sebesar ${dmg} kerusakan${isCrit ? ' (Kritis!)' : ''}.`
            );
            const targetAfterHit = nextUnits.find((u) => u.uid === target.uid);
            setComboMap((prev) => ({
              ...prev,
              [actor.uid]: Math.min(9, (prev[actor.uid] ?? 0) + 1),
              ...(targetAfterHit &&
              (targetAfterHit.hp <= 0 || targetAfterHit.animState === 'stunned')
                ? { [target.uid]: 0 }
                : {}),
            }));
          }

          unitsRef.current = nextUnits;
          setUnits(nextUnits);
        },
        () => advanceTurn(unitsRef.current)
      );
    },
    [
      addLog,
      advanceTurn,
      resolveMonsterPartAndPhase,
      runMeleeDashChoreography,
      setAnim,
      spawnFloat,
      spawnVfx,
      speed,
      triggerHitRecoil,
      triggerImpactFrame,
      triggerShake,
    ]
  );

  const performChargeCp = useCallback(
    (actorUid: string) => {
      setBusy(true);
      const actor = unitsRef.current.find((u) => u.uid === actorUid);
      if (!actor) {
        advanceTurn(unitsRef.current);
        return;
      }

      const isShinobi =
        actor.kind !== 'pet' &&
        !(
          actor.side === 'musuh' &&
          (actor.spriteId || (actor.enemyVisualType && actor.enemyVisualType !== 'shinobi'))
        );
      setAnim(actor.uid, isShinobi ? 'guard_seal' : 'cast', speed === 2 ? 420 : 780);
      soundFx.playHeal();
      pixiBattleRef.current?.emitChargeAura({ side: actor.side, element: actor.element });
      const gain = Math.max(20, Math.round(actor.maxCp * 0.28));
      spawnVfx(actor.uid, 'air');
      spawnFloat(actor.uid, `+${gain} CP`, 'cp');

      const nextUnits = unitsRef.current.map((u) =>
        u.uid === actor.uid ? { ...u, cp: Math.min(u.maxCp, u.cp + gain) } : u
      );
      unitsRef.current = nextUnits;
      setUnits(nextUnits);
      addLog(`${actor.name} memusatkan Chakra dan memulihkan +${gain} CP.`);
      schedule(() => advanceTurn(nextUnits), speed === 2 ? 240 : 460);
    },
    [addLog, advanceTurn, schedule, setAnim, spawnFloat, spawnVfx, speed]
  );

  const performJutsu = useCallback(
    (actorUid: string, jutsu: JutsuDef, chosenTargetUid?: string) => {
      setBusy(true);
      const snapshot = unitsRef.current;
      const actor = snapshot.find((u) => u.uid === actorUid);
      const effectiveCpCost = getEffectiveJutsuCpCost(actor, jutsu);
      if (!actor || actor.cp < effectiveCpCost) {
        advanceTurn(snapshot);
        return;
      }

      if (actor.uid === 'player') {
        onJutsuUsed?.();
      }
      soundFx.playJutsu(jutsu.category, jutsu.id);
      if (jutsu.category === 'petir') {
        backdropRef.current?.triggerLightningSky();
      }

      const isSignatureJutsu =
        jutsu.isKinjutsu ||
        jutsu.damageMultiplier >= 1.65 ||
        jutsu.category === 'bloodline' ||
        jutsu.category === 'genjutsu' ||
        jutsu.target === 'semua_musuh' ||
        (jutsu.healPercent ?? 0) >= 25;
      if (isSignatureJutsu) {
        triggerJutsuCutIn(actor, jutsu);
      }

      const skillMeta = jutsu.skillAssetId ? SKILL_ASSET_BY_ID[jutsu.skillAssetId] : undefined;
      const deliveryMode = resolveJutsuDeliveryMode(jutsu);

      const applyJutsuResolution = () => {
        let nextUnits = unitsRef.current.map((u) =>
          u.uid === actor.uid
            ? {
                ...u,
                cp: Math.max(0, u.cp - effectiveCpCost),
                cooldowns: { ...u.cooldowns, [jutsu.id]: jutsu.cooldown },
                activeTelegraph: null,
              }
            : u
        );

        // Self or Ally Buff/Heal
        if (jutsu.target === 'diri' || jutsu.target === 'semua_sekutu') {
          const targets =
            jutsu.target === 'diri'
              ? nextUnits.filter((u) => u.uid === actor.uid)
              : nextUnits.filter((u) => u.side === actor.side && u.hp > 0);

          soundFx.playHeal();
          pixiBattleRef.current?.emitHealAura({ side: actor.side });
          nextUnits = nextUnits.map((u) => {
            if (!targets.some((t) => t.uid === u.uid)) return u;
            let newHp = u.hp;
            let newCp = u.cp;
            let newStatuses = u.statuses;

            if (jutsu.healPercent) {
              const healAmt = Math.round((u.maxHp * jutsu.healPercent) / 100);
              newHp = Math.min(u.maxHp, u.hp + healAmt);
              spawnFloat(u.uid, `+${healAmt} HP`, 'heal');
            }
            if (jutsu.cpRestorePercent) {
              const cpAmt = Math.round((u.maxCp * jutsu.cpRestorePercent) / 100);
              newCp = Math.min(u.maxCp, u.cp + cpAmt);
              spawnFloat(u.uid, `+${cpAmt} CP`, 'cp');
            }
            if (jutsu.effect && Math.random() <= jutsu.effect.chance) {
              newStatuses = applyOrRefreshStatus(
                newStatuses,
                jutsu.effect.type,
                jutsu.effect.duration,
                jutsu.effect.value
              );
              spawnFloat(u.uid, STATUS_LABELS[jutsu.effect.type].name, 'status');
            }
            spawnVfx(u.uid, 'heal', jutsu.skillAssetId, actor.side, jutsu.id);
            return { ...u, hp: newHp, cp: newCp, statuses: newStatuses };
          });

          addLog(`${actor.name} merapal ${jutsu.name}!`);
        } else {
          // Offensive Jutsu (single or AoE), including Permanent Broken-Organ Degradation & Telegraph Surge
          const brokenPenalty =
            actor.side === 'musuh' && actor.monsterRigSpecies
              ? evaluateBrokenOrganPenalty(actor.monsterRigSpecies, jutsu, actor.bodyParts)
              : null;
          const isTelegraphedRelease =
            actor.side === 'musuh' &&
            Boolean(actor.activeTelegraph && actor.activeTelegraph.jutsuId === jutsu.id);
          const telegraphSurgeMult =
            isTelegraphedRelease && actor.monsterRigSpecies
              ? resolveMonsterDesign(
                  actor.monsterRigSpecies,
                  actor.starRank ?? 1,
                  actor.variantTier,
                  true
                ).telegraphBonusMult
              : 1;

          const effectiveAoe =
            jutsu.target === 'semua_musuh' && !brokenPenalty?.forceSingleTarget;
          const opponents = nextUnits.filter((u) => u.side !== actor.side && u.hp > 0);
          const targets = effectiveAoe
            ? opponents
            : opponents.filter((o) => o.uid === chosenTargetUid).length > 0
            ? opponents.filter((o) => o.uid === chosenTargetUid)
            : opponents.slice(0, 1);

          if (brokenPenalty?.isBroken && brokenPenalty.penaltyNote) {
            spawnFloat(actor.uid, 'ORGAN RUSAK · MELEMAH!', 'status');
            addLog(brokenPenalty.penaltyNote);
          }

          let totalDamageDealt = 0;
          let pixiBurstFired = false;

          nextUnits = nextUnits.map((u) => {
            if (!targets.some((t) => t.uid === u.uid)) return u;

            const dodged = Math.random() * 100 < u.dodgeChance * 0.7;
            if (dodged) {
              soundFx.playDodge();
              pixiBattleRef.current?.emitDodgeBurst({ side: u.side });
              setAnim(u.uid, 'dodge', speed === 2 ? 280 : 520);
              spawnFloat(u.uid, 'MELESET!', 'dodge');
              return u;
            }

            const isCrit = Math.random() * 100 < actor.critChance + 4;
            const elemType =
              jutsu.category === 'taijutsu' ||
              jutsu.category === 'bloodline' ||
              jutsu.category === 'genjutsu'
                ? actor.element
                : jutsu.category;
            const elemMult = getElementalMultiplier(elemType, u.element);
            const isTargetBossOrMonster = u.kind === 'boss' || Boolean(u.monsterRigSpecies);
            const huntResearchElemPct =
              actor.kind === 'player' && isTargetBossOrMonster
                ? computeHuntingResearchBonuses(profile).byElementBossDmgPct[u.element] ?? 0
                : 0;
            const monsterSlayerMult =
              isTargetBossOrMonster && (actor.bonusMonsterDamagePct ?? 0) + huntResearchElemPct > 0
                ? 1 + ((actor.bonusMonsterDamagePct ?? 0) + huntResearchElemPct) / 100
                : 1;
            const jutsuMasteryMult =
              actor.kind === 'player' ? getJutsuMasteryDamageMultiplier(profile, jutsu.id) : 1;
            const atk = getEffectiveAttack(actor);
            const raw = Math.max(
              12,
              atk * (jutsu.damageMultiplier * jutsuMasteryMult) - u.defense * 0.35
            );
            const organMult = brokenPenalty?.isBroken ? brokenPenalty.damageMult : 1;
            const dmg =
              jutsu.damageMultiplier > 0
                ? Math.max(
                    10,
                    Math.round(
                      raw *
                        elemMult *
                        monsterSlayerMult *
                        organMult *
                        telegraphSurgeMult *
                        (isCrit ? 1.55 : 1) *
                        getDamageTakenMultiplier(u) *
                        (0.94 + Math.random() * 0.14)
                    )
                  )
                : 0;
            totalDamageDealt += dmg;

            if (!pixiBurstFired) {
              pixiBurstFired = true;
              pixiBattleRef.current?.emitElementalBurst({
                fromSide: actor.side,
                category: jutsu.category,
                element: actor.element,
                isAoe: effectiveAoe,
                isCrit,
              });
            }
            triggerHitRecoil(u.uid, u.side);
            const impactTheme: SakugaThemeColor =
              jutsu.category === 'taijutsu' ? 'emas' : jutsu.category;
            if (isCrit && dmg > 0) {
              if (isMissionBattle) soundFx.playMissionCrit();
              else soundFx.playCrit();
              triggerShake('kuat');
              triggerImpactFrame(impactTheme, `KRITIS · ${jutsu.name.toUpperCase()}`);
            } else if (
              isTelegraphedRelease ||
              jutsu.damageMultiplier >= 2.0 ||
              jutsu.category === 'bloodline' ||
              jutsu.category === 'genjutsu'
            ) {
              if (isMissionBattle && dmg > 0) soundFx.playMissionUltimateAccent();
              triggerShake('sedang');
              triggerImpactFrame(impactTheme, jutsu.name.toUpperCase());
            } else if (effectiveAoe) {
              triggerShake('ringan');
            }
            spawnVfx(u.uid, jutsu.category, jutsu.skillAssetId, actor.side, jutsu.id);
            setAnim(u.uid, 'hit', speed === 2 ? 300 : 540);
            if (dmg > 0) {
              spawnFloat(u.uid, isCrit ? `KRITIS! -${dmg}` : `-${dmg}`, isCrit ? 'crit' : 'damage');
            }

            let newStatuses = u.statuses;
            const newHp = Math.max(0, u.hp - dmg);
            if (isMissionBattle && u.hp > 0 && newHp <= 0 && u.side === 'musuh') {
              soundFx.playMissionEnemyKo();
            }
            let appliedStun = false;
            if (
              newHp > 0 &&
              jutsu.effect &&
              !brokenPenalty?.stripStatuses &&
              Math.random() <= jutsu.effect.chance
            ) {
              newStatuses = applyOrRefreshStatus(
                newStatuses,
                jutsu.effect.type,
                jutsu.effect.duration,
                jutsu.effect.value
              );
              if (jutsu.effect.type === 'pingsan') {
                appliedStun = true;
                soundFx.playStun();
              }
              spawnFloat(u.uid, STATUS_LABELS[jutsu.effect.type].name.toUpperCase(), 'status');
            }

            // Gold-tier equipment active status procs on offensive jutsu
            if (newHp > 0 && dmg > 0) {
              if ((actor.burnChancePct ?? 0) > 0 && Math.random() * 100 < (actor.burnChancePct ?? 0)) {
                newStatuses = applyOrRefreshStatus(newStatuses, 'bakar', 2, 6);
                spawnFloat(u.uid, 'BAKAR!', 'status');
              }
              if ((actor.poisonChancePct ?? 0) > 0 && Math.random() * 100 < (actor.poisonChancePct ?? 0)) {
                newStatuses = applyOrRefreshStatus(newStatuses, 'racun', 2, 6);
                spawnFloat(u.uid, 'RACUN!', 'status');
              }
              if ((actor.stunChancePct ?? 0) > 0 && Math.random() * 100 < (actor.stunChancePct ?? 0)) {
                newStatuses = applyOrRefreshStatus(newStatuses, 'pingsan', 1, 0);
                appliedStun = true;
                soundFx.playStun();
                spawnFloat(u.uid, 'PINGSAN!', 'status');
              }
            }

            const partUpdate = resolveMonsterPartAndPhase(
              u,
              dmg,
              effectiveAoe,
              newHp,
              newStatuses,
              isCrit
            );

            return {
              ...u,
              hp: newHp,
              statuses: partUpdate.nextStatuses,
              bodyParts: partUpdate.nextParts,
              focusedPartSlot: partUpdate.nextFocusedSlot,
              monsterPhase: partUpdate.nextPhase,
              lastDestroyedPartSlot: partUpdate.lastDestroyedPartSlot,
              lastDestroyedPartName: partUpdate.lastDestroyedPartName,
              finalRagdoll: partUpdate.finalRagdoll,
              activeTelegraph: partUpdate.nextTelegraph,
              animState:
                newHp <= 0
                  ? 'dead'
                  : appliedStun || partUpdate.stunnedByBreak
                  ? 'stunned'
                  : 'hit',
            };
          });

          // Lifesteal (jutsu + gold-tier equipment) or CP restore on offensive jutsu
          const totalLifestealPct = (jutsu.lifestealPercent ?? 0) + (actor.lifestealPct ?? 0);
          if (totalDamageDealt > 0 && (totalLifestealPct > 0 || jutsu.cpRestorePercent)) {
            nextUnits = nextUnits.map((u) => {
              if (u.uid !== actor.uid) return u;
              let newHp = u.hp;
              let newCp = u.cp;
              if (totalLifestealPct > 0) {
                const drain = Math.max(6, Math.round((totalDamageDealt * totalLifestealPct) / 100));
                newHp = Math.min(u.maxHp, u.hp + drain);
                spawnFloat(u.uid, `+${drain} HP`, 'heal');
              }
              if (jutsu.cpRestorePercent) {
                const cpGain = Math.round((u.maxCp * jutsu.cpRestorePercent) / 100);
                newCp = Math.min(u.maxCp, u.cp + cpGain);
                spawnFloat(u.uid, `+${cpGain} CP`, 'cp');
              }
              return { ...u, hp: newHp, cp: newCp };
            });
          }

          addLog(
            totalDamageDealt > 0
              ? `${actor.name} melancarkan ${jutsu.name}! (${totalDamageDealt} total kerusakan)`
              : `${actor.name} merapal ${jutsu.name} ke arah lawan!`
          );
          if (totalDamageDealt > 0) {
            setComboMap((prev) => {
              const next: Record<string, number> = {
                ...prev,
                [actor.uid]: Math.min(9, (prev[actor.uid] ?? 0) + 1),
              };
              for (const u of nextUnits) {
                if (u.hp <= 0 || u.animState === 'stunned') {
                  next[u.uid] = 0;
                }
              }
              return next;
            });
          }
        }

        unitsRef.current = nextUnits;
        setUnits(nextUnits);
      };

      const allowStageMotion = effectiveQuality !== 'nonaktif' && !prefersReducedMotion;
      const isShinobiActor =
        actor.kind !== 'pet' &&
        !(
          actor.side === 'musuh' &&
          (actor.spriteId || (actor.enemyVisualType && actor.enemyVisualType !== 'shinobi'))
        );
      const choreo = getJutsuChoreography(jutsu);
      const stageDelivery = choreo.stageVfx ?? deliveryMode;
      const aliveOpponents = snapshot.filter((u) => u.side !== actor.side && u.hp > 0);
      const primaryTargetUid =
        aliveOpponents.find((o) => o.uid === chosenTargetUid)?.uid ?? aliveOpponents[0]?.uid;
      const resolveRigPose = (pose: BattleUnit['animState']): BattleUnit['animState'] =>
        isShinobiActor ? pose : pose === 'guard_seal' || pose === 'sky_summon' ? 'cast' : 'attack';

      if (choreo.approach !== 'in_place') {
        if (skillMeta?.usesHandSeal || choreo.sealPose !== 'none') {
          triggerHandSeal(actor, jutsu, speed === 2 ? 210 : 340);
        }
        if (choreo.approach === 'melee_slam' && isShinobiActor) {
          runRagdollSlamChoreography(
            actor,
            primaryTargetUid,
            applyJutsuResolution,
            () => advanceTurn(unitsRef.current),
            choreo.rigPose
          );
        } else {
          const strikePose =
            choreo.approach === 'melee_kick'
              ? 'spin_kick'
              : choreo.approach === 'melee_combo'
              ? 'ragdoll_combo'
              : choreo.rigPose;
          runMeleeDashChoreography(
            actor,
            primaryTargetUid,
            applyJutsuResolution,
            () => advanceTurn(unitsRef.current),
            resolveRigPose(strikePose),
            false
          );
        }
      } else if (stageDelivery === 'self_aura') {
        const sealMs = speed === 2 ? 240 : 420;
        const holdPose = resolveRigPose(choreo.rigPose);
        if (isShinobiActor && choreo.sealPose !== 'none') {
          setAnim(actor.uid, choreo.sealPose, sealMs);
        } else {
          setAnim(actor.uid, holdPose, sealMs + 300);
        }
        if (allowStageMotion) {
          triggerHandSeal(actor, jutsu, sealMs);
          spawnStageProjectile({
            kind: 'cast_seal',
            fromSide: actor.side,
            category: jutsu.category,
            jutsuId: jutsu.id,
            durationMs: sealMs + 90,
          });
        }
        schedule(() => {
          setAnim(actor.uid, holdPose, speed === 2 ? 290 : 500);
          applyJutsuResolution();
          schedule(() => advanceTurn(unitsRef.current), speed === 2 ? 260 : 460);
        }, sealMs);
      } else if (allowStageMotion) {
        const sealMs = speed === 2 ? 155 : 265;
        const stageMs =
          stageDelivery === 'genjutsu_illusion'
            ? speed === 2
              ? 360
              : 580
            : speed === 2
            ? 280
            : 470;
        const prePose: BattleUnit['animState'] =
          isShinobiActor && choreo.sealPose !== 'none' ? choreo.sealPose : 'cast';
        const releasePose = resolveRigPose(choreo.rigPose);

        setAnim(actor.uid, prePose, sealMs + 40);
        triggerHandSeal(actor, jutsu, sealMs + 130);
        spawnStageProjectile({
          kind: 'cast_seal',
          fromSide: actor.side,
          category: jutsu.category,
          jutsuId: jutsu.id,
          durationMs: sealMs + 100,
        });
        schedule(() => {
          setAnim(actor.uid, releasePose, stageMs + 160);
          spawnStageProjectile({
            kind: stageDelivery === 'melee_dash' ? 'projectile' : stageDelivery,
            fromSide: actor.side,
            category: jutsu.category,
            jutsuId: jutsu.id,
            skillAssetId: jutsu.skillAssetId,
            durationMs: stageMs,
            isAoe: jutsu.target === 'semua_musuh',
          });
          schedule(() => {
            applyJutsuResolution();
            schedule(() => advanceTurn(unitsRef.current), speed === 2 ? 255 : 465);
          }, Math.round(stageMs * 0.78));
        }, sealMs);
      } else {
        setAnim(actor.uid, resolveRigPose(choreo.rigPose), speed === 2 ? 320 : 560);
        const delay = speed === 2 ? 220 : 340;
        schedule(() => {
          applyJutsuResolution();
          schedule(() => advanceTurn(unitsRef.current), speed === 2 ? 240 : 420);
        }, delay);
      }
    },
    [
      addLog,
      advanceTurn,
      effectiveQuality,
      onJutsuUsed,
      prefersReducedMotion,
      resolveMonsterPartAndPhase,
      runMeleeDashChoreography,
      runRagdollSlamChoreography,
      schedule,
      setAnim,
      spawnFloat,
      spawnStageProjectile,
      spawnVfx,
      speed,
      triggerHandSeal,
      triggerHitRecoil,
      triggerImpactFrame,
      triggerJutsuCutIn,
      triggerShake,
    ]
  );

  const performPetSkill = useCallback(
    (petUnit: BattleUnit, skill: PetSkillDef) => {
      setBusy(true);
      const species = petUnit.petSpeciesId ? PET_BY_ID[petUnit.petSpeciesId] ?? null : null;
      const choreo = resolvePetSkillChoreography(skill, species);
      const allowStageMotion = effectiveQuality !== 'nonaktif' && !prefersReducedMotion;

      triggerPetSkillCutIn(petUnit, species, skill, choreo);
      soundFx.playJutsu(petUnit.element);
      if (choreo.triggerLightningSky) {
        backdropRef.current?.triggerLightningSky();
      }

      const snapshot = unitsRef.current;
      const aliveEnemies = snapshot.filter((u) => u.side === 'musuh' && u.hp > 0);
      const primaryEnemy =
        aliveEnemies.find((e) => e.uid === selectedTargetUid) ?? aliveEnemies[0];

      const applyPetSkillResolution = () => {
        let nextUnits = unitsRef.current.map((u) =>
          u.uid === petUnit.uid
            ? { ...u, cooldowns: { ...u.cooldowns, [skill.id]: skill.cooldown } }
            : u
        );

        if (skill.target === 'pemilik') {
          const owner = nextUnits.find((u) => u.uid === 'player' && u.hp > 0);
          if (owner) {
            soundFx.playHeal();
            if (skill.healPercent) {
              pixiBattleRef.current?.emitHealAura({ side: 'pemain' });
            } else {
              pixiBattleRef.current?.emitChargeAura({ side: 'pemain', element: petUnit.element });
            }
            nextUnits = nextUnits.map((u) => {
              if (u.uid !== owner.uid) return u;
              let newHp = u.hp;
              let newStatuses = u.statuses;
              if (skill.healPercent) {
                const amt = Math.round((u.maxHp * skill.healPercent) / 100);
                newHp = Math.min(u.maxHp, u.hp + amt);
                spawnFloat(u.uid, `+${amt} HP`, 'heal');
              }
              if (skill.effect && Math.random() <= skill.effect.chance) {
                newStatuses = applyOrRefreshStatus(
                  newStatuses,
                  skill.effect.type,
                  skill.effect.duration,
                  skill.effect.value
                );
                spawnFloat(u.uid, STATUS_LABELS[skill.effect.type].name, 'status');
              }
              spawnVfx(u.uid, 'heal', undefined, petUnit.side, choreo.mappedJutsuVisualId);
              return { ...u, hp: newHp, statuses: newStatuses };
            });
            addLog(`Pet ${petUnit.name} ${choreo.actionVerb} dengan ${skill.name} untuk ${owner.name}!`);
          }
        } else {
          const enemies = nextUnits.filter((u) => u.side === 'musuh' && u.hp > 0);
          const preferredTarget =
            enemies.find((e) => e.uid === selectedTargetUid) ?? enemies[0];
          const targets =
            skill.target === 'semua_musuh'
              ? enemies
              : preferredTarget
              ? [preferredTarget]
              : [];

          let totalDmg = 0;
          let anyCrit = false;
          let burstFired = false;
          const isAoe = skill.target === 'semua_musuh';
          const isMeleeSkill = isPetMeleeDelivery(choreo.delivery);
          const impactTheme: SakugaThemeColor =
            choreo.visualCategory === 'taijutsu' ? 'emas' : choreo.visualCategory;

          nextUnits = nextUnits.map((u) => {
            if (!targets.some((t) => t.uid === u.uid)) return u;

            const isCrit =
              skill.damageMultiplier > 0 &&
              Math.random() * 100 < petUnit.critChance + (choreo.isEvolutionUltimate ? 10 : 4);
            if (isCrit) anyCrit = true;

            const elemMult = getElementalMultiplier(petUnit.element, u.element);
            const raw = Math.max(10, petUnit.attack * skill.damageMultiplier - u.defense * 0.3);
            const dmg =
              skill.damageMultiplier > 0
                ? Math.max(
                    8,
                    Math.round(
                      raw *
                        elemMult *
                        (isCrit ? 1.5 : 1) *
                        getDamageTakenMultiplier(u) *
                        (0.92 + Math.random() * 0.16)
                    )
                  )
                : 0;
            totalDmg += dmg;

            if (!burstFired) {
              burstFired = true;
              pixiBattleRef.current?.emitElementalBurst({
                fromSide: petUnit.side,
                category: choreo.visualCategory,
                element: petUnit.element,
                isAoe,
                isCrit,
              });
              if (isMeleeSkill) {
                pixiBattleRef.current?.emitSlashTrail({
                  fromSide: petUnit.side,
                  element: petUnit.element,
                  isCrit,
                });
              }
            }

            triggerHitRecoil(u.uid, u.side);
            spawnVfx(u.uid, choreo.visualCategory, undefined, petUnit.side, choreo.mappedJutsuVisualId);
            setAnim(u.uid, 'hit', speed === 2 ? 290 : 480);
            if (dmg > 0) {
              spawnFloat(
                u.uid,
                isCrit ? `KRITIS! -${dmg}` : `-${dmg}`,
                isCrit ? 'crit' : 'damage'
              );
            }

            let newStatuses = u.statuses;
            const newHp = Math.max(0, u.hp - dmg);
            if (isMissionBattle && u.hp > 0 && newHp <= 0 && u.side === 'musuh') {
              soundFx.playMissionEnemyKo();
            }
            if (newHp > 0 && skill.effect && Math.random() <= skill.effect.chance) {
              newStatuses = applyOrRefreshStatus(
                newStatuses,
                skill.effect.type,
                skill.effect.duration,
                skill.effect.value
              );
              spawnFloat(u.uid, STATUS_LABELS[skill.effect.type].name, 'status');
            }
            const partUpdate = resolveMonsterPartAndPhase(
              u,
              dmg,
              isAoe,
              newHp,
              newStatuses,
              isCrit
            );
            return {
              ...u,
              hp: newHp,
              statuses: partUpdate.nextStatuses,
              bodyParts: partUpdate.nextParts,
              focusedPartSlot: partUpdate.nextFocusedSlot,
              monsterPhase: partUpdate.nextPhase,
              lastDestroyedPartSlot: partUpdate.lastDestroyedPartSlot,
              lastDestroyedPartName: partUpdate.lastDestroyedPartName,
              finalRagdoll: partUpdate.finalRagdoll,
              activeTelegraph: partUpdate.nextTelegraph,
              animState:
                newHp <= 0 ? 'dead' : partUpdate.stunnedByBreak ? 'stunned' : 'hit',
            };
          });

          if (anyCrit) {
            if (isMissionBattle) soundFx.playMissionCrit();
            else soundFx.playCrit();
            triggerShake('kuat');
            triggerImpactFrame(impactTheme, `KRITIS · ${skill.name.toUpperCase()}`);
          } else if (choreo.isEvolutionUltimate) {
            if (isMissionBattle) soundFx.playMissionImpact();
            triggerShake('kuat');
            triggerImpactFrame(impactTheme, choreo.impactLabel ?? skill.name.toUpperCase());
          } else {
            if (isMissionBattle && totalDmg > 0) soundFx.playMissionImpact();
            triggerShake(choreo.shakeLevel);
          }

          addLog(
            totalDmg > 0
              ? `Pet ${petUnit.name} ${choreo.actionVerb} dengan ${skill.name}! (-${totalDmg} HP${anyCrit ? ', Kritis!' : ''})`
              : `Pet ${petUnit.name} ${choreo.actionVerb} dengan ${skill.name}!`
          );
        }

        unitsRef.current = nextUnits;
        setUnits(nextUnits);
      };

      // Dispatch species- and skill-specific choreography!
      if (!allowStageMotion) {
        setAnim(
          petUnit.uid,
          choreo.delivery === 'support_aura' ? 'cast' : 'attack',
          speed === 2 ? 320 : 540
        );
        schedule(() => {
          applyPetSkillResolution();
          schedule(() => advanceTurn(unitsRef.current), speed === 2 ? 220 : 400);
        }, speed === 2 ? 180 : 310);
        return;
      }

      if (choreo.delivery === 'support_aura') {
        const sealMs = speed === 2 ? 230 : 390;
        setAnim(petUnit.uid, 'cast', sealMs + 340);
        spawnStageProjectile({
          kind: 'cast_seal',
          fromSide: petUnit.side,
          category: choreo.visualCategory,
          jutsuId: choreo.mappedJutsuVisualId,
          durationMs: sealMs + 90,
        });
        schedule(() => {
          applyPetSkillResolution();
          schedule(() => advanceTurn(unitsRef.current), speed === 2 ? 250 : 430);
        }, sealMs);
        return;
      }

      if (isPetMeleeDelivery(choreo.delivery)) {
        const bannerBeatMs = speed === 2 ? 75 : 130;
        schedule(() => {
          runMeleeDashChoreography(
            petUnit,
            primaryEnemy?.uid,
            applyPetSkillResolution,
            () => advanceTurn(unitsRef.current),
            'attack',
            false
          );
        }, bannerBeatMs);
        return;
      }

      // Ranged Elemental Projectile / Sky Strike / Ground Eruption / Illusion
      const sealMs = speed === 2 ? 160 : 270;
      const stageMs =
        choreo.delivery === 'illusion'
          ? speed === 2
            ? 360
            : 580
          : speed === 2
          ? 280
          : 470;
      const stageKind: StageProjectileEvent['kind'] =
        choreo.delivery === 'illusion'
          ? 'genjutsu_illusion'
          : choreo.delivery === 'sky_strike'
          ? 'sky_strike'
          : choreo.delivery === 'ground_eruption'
          ? 'ground_eruption'
          : 'projectile';

      setAnim(petUnit.uid, 'cast', sealMs + stageMs + 120);
      spawnStageProjectile({
        kind: 'cast_seal',
        fromSide: petUnit.side,
        category: choreo.visualCategory,
        jutsuId: choreo.mappedJutsuVisualId,
        durationMs: sealMs + 100,
      });
      schedule(() => {
        spawnStageProjectile({
          kind: stageKind,
          fromSide: petUnit.side,
          category: choreo.visualCategory,
          jutsuId: choreo.mappedJutsuVisualId,
          durationMs: stageMs,
          isAoe: skill.target === 'semua_musuh',
        });
        schedule(() => {
          applyPetSkillResolution();
          schedule(() => advanceTurn(unitsRef.current), speed === 2 ? 250 : 450);
        }, Math.round(stageMs * 0.78));
      }, sealMs);
    },
    [
      addLog,
      advanceTurn,
      effectiveQuality,
      isMissionBattle,
      prefersReducedMotion,
      resolveMonsterPartAndPhase,
      runMeleeDashChoreography,
      schedule,
      selectedTargetUid,
      setAnim,
      spawnFloat,
      spawnStageProjectile,
      spawnVfx,
      speed,
      triggerHitRecoil,
      triggerImpactFrame,
      triggerPetSkillCutIn,
      triggerShake,
    ]
  );

  const performUseItem = (itemId: string) => {
    if (!activeUid || activeUid !== 'player' || busy) return;
    const item = CONSUMABLE_BY_ID[itemId];
    if (!item || (profile.consumables[itemId] ?? 0) <= 0) return;

    setBusy(true);
    setItemDrawerOpen(false);
    onConsumeItem(itemId);
    soundFx.playHeal();
    pixiBattleRef.current?.emitHealAura({ side: 'pemain' });
    setAnim('player', 'cast', 360);
    spawnVfx('player', 'heal');

    const nextUnits = unitsRef.current.map((u) => {
      if (u.uid !== 'player') return u;
      if (item.kind === 'heal_hp') {
        spawnFloat(u.uid, `+${item.amount} HP`, 'heal');
        return { ...u, hp: Math.min(u.maxHp, u.hp + item.amount) };
      }
      if (item.kind === 'heal_cp') {
        spawnFloat(u.uid, `+${item.amount} CP`, 'cp');
        return { ...u, cp: Math.min(u.maxCp, u.cp + item.amount) };
      }
      spawnFloat(u.uid, 'STATUS BERSIH', 'status');
      return {
        ...u,
        statuses: u.statuses.filter((s) => STATUS_LABELS[s.type].positive),
      };
    });

    unitsRef.current = nextUnits;
    setUnits(nextUnits);
    addLog(`${profile.name} menggunakan ${item.name}!`);
    schedule(() => advanceTurn(nextUnits), speed === 2 ? 240 : 420);
  };

  // Turn Driver: Tick start-of-turn status effects, check Stun/Freeze, run AI when needed
  useEffect(() => {
    if (!activeUid || outcome || dialoguePhase !== 'none' || missionLoading) return;

    const current = unitsRef.current.find((u) => u.uid === activeUid);
    if (!current || current.hp <= 0) {
      advanceTurn(unitsRef.current);
      return;
    }

    // 1. Tick Cooldowns, Regenerations, and Damage-over-Time Statuses
    let hpAfterTick = current.hp;
    let cpAfterTick = Math.min(current.maxCp, current.cp + current.cpRegenPerTurn);
    let stunnedOrFrozen = false;
    let skipReason = '';

    if (current.hpRegenPerTurn > 0 && hpAfterTick < current.maxHp) {
      hpAfterTick = Math.min(current.maxHp, hpAfterTick + current.hpRegenPerTurn);
      spawnFloat(current.uid, `+${current.hpRegenPerTurn} HP`, 'heal');
    }

    const updatedStatuses: ActiveStatusEffect[] = [];
    for (const st of current.statuses) {
      if (st.type === 'bakar' || st.type === 'racun' || st.type === 'berdarah') {
        const dot = Math.max(8, Math.round((current.maxHp * st.value) / 100));
        hpAfterTick = Math.max(0, hpAfterTick - dot);
        spawnFloat(current.uid, `${st.label} -${dot}`, 'damage');
      } else if (st.type === 'regenerasi') {
        const hot = Math.max(10, Math.round((current.maxHp * st.value) / 100));
        hpAfterTick = Math.min(current.maxHp, hpAfterTick + hot);
        spawnFloat(current.uid, `+${hot} HP`, 'heal');
      } else if (st.type === 'pingsan' || st.type === 'beku') {
        stunnedOrFrozen = true;
        skipReason = st.label;
      }

      if (st.remainingTurns > 1) {
        updatedStatuses.push({ ...st, remainingTurns: st.remainingTurns - 1 });
      }
    }

    const nextCooldowns: Record<string, number> = {};
    for (const [k, v] of Object.entries(current.cooldowns)) {
      if (v > 1) nextCooldowns[k] = v - 1;
    }

    const stillStunnedAfterTick = updatedStatuses.some((s) => s.type === 'pingsan');
    const updatedUnits = unitsRef.current.map((u) =>
      u.uid === current.uid
        ? {
            ...u,
            hp: hpAfterTick,
            cp: cpAfterTick,
            cooldowns: nextCooldowns,
            statuses: updatedStatuses,
            finalRagdoll:
              hpAfterTick <= 0 && u.monsterRigSpecies
                ? u.finalRagdoll ??
                  createFinalRagdollTrigger({
                    unitUid: u.uid,
                    lastDestroyedPartSlot: u.lastDestroyedPartSlot ?? null,
                    lastDestroyedPartName: u.lastDestroyedPartName,
                    brokenSlots: (u.bodyParts ?? []).filter((p) => p.broken).map((p) => p.slot),
                    damage: Math.max(12, current.hp - hpAfterTick),
                    maxHp: u.maxHp,
                    roundNum,
                    battleSeed,
                  })
                : u.finalRagdoll,
            animState:
              hpAfterTick <= 0
                ? ('dead' as const)
                : stunnedOrFrozen
                ? ('stunned' as const)
                : stillStunnedAfterTick
                ? ('stunned' as const)
                : u.animState === 'stunned'
                ? ('idle' as const)
                : u.animState,
          }
        : u
    );
    unitsRef.current = updatedUnits;
    setUnits(updatedUnits);

    if (hpAfterTick <= 0) {
      addLog(`${current.name} tumbang akibat efek status!`);
      schedule(() => advanceTurn(updatedUnits), speed === 2 ? 220 : 420);
      return;
    }

    if (stunnedOrFrozen) {
      setBusy(true);
      soundFx.playStun();
      triggerShake('ringan');
      spawnFloat(current.uid, `${skipReason.toUpperCase()} · LEWAT!`, 'status');
      addLog(`${current.name} terkena ${skipReason} dan kehilangan gilirannya.`);
      schedule(() => {
        if (!stillStunnedAfterTick) {
          setUnits((prev) =>
            prev.map((u) =>
              u.uid === current.uid && u.hp > 0 && u.animState === 'stunned'
                ? { ...u, animState: 'idle' }
                : u
            )
          );
        }
        advanceTurn(unitsRef.current);
      }, speed === 2 ? 460 : 780);
      return;
    }

    // 2. If manual player turn OR manual Pet turn, stop here and let user pick an action
    const updatedActor = updatedUnits.find((u) => u.uid === current.uid)!;
    if (
      (updatedActor.kind === 'player' && !autoBattle) ||
      (updatedActor.kind === 'pet' && !autoBattle && manualPetControl)
    ) {
      setBusy(false);
      return;
    }

    // 3. Automated Turn Execution (Player Auto-Battle, NPC Ally, Pet, Enemy, Boss)
    setBusy(true);
    const thinkDelay = speed === 2 ? 280 : 580;
    schedule(() => {
      const snap = unitsRef.current;
      const actor = snap.find((u) => u.uid === updatedActor.uid);
      if (!actor || actor.hp <= 0 || outcomeRef.current) return;

      const enemies = snap.filter((u) => u.side !== actor.side && u.hp > 0);
      const allies = snap.filter((u) => u.side === actor.side && u.hp > 0);
      if (enemies.length === 0) {
        advanceTurn(snap);
        return;
      }

      // Passive Straw Training Dummy (Enemy 01) never attacks back
      if (actor.cannotAttack || actor.spriteId === 'ene_01') {
        setAnim(actor.uid, 'idle');
        spawnFloat(actor.uid, 'DIAM · LATIHAN', 'status');
        addLog(`${actor.name} hanya bergoyang diam di tempat (boneka latihan tidak menyerang balik).`);
        schedule(() => advanceTurn(unitsRef.current), speed === 2 ? 240 : 480);
        return;
      }

      // Pet AI
      if (actor.kind === 'pet' && actor.petSpeciesId) {
        const species = PET_BY_ID[actor.petSpeciesId];
        if (species) {
          const unlockedSkills = species.skills.filter(
            (sk) =>
              (actor.petLevel ?? 1) >= sk.unlockLevel &&
              (actor.cooldowns[sk.id] ?? 0) === 0
          );
          const owner = allies.find((a) => a.uid === 'player');
          const healSkill = unlockedSkills.find(
            (sk) => sk.target === 'pemilik' && sk.healPercent && owner && owner.hp / owner.maxHp < 0.65
          );
          if (healSkill) {
            performPetSkill(actor, healSkill);
            return;
          }
          const bestSkill = [...unlockedSkills].sort(
            (a, b) => b.damageMultiplier - a.damageMultiplier
          )[0];
          if (bestSkill) {
            performPetSkill(actor, bestSkill);
            return;
          }
        }
        performBasicAttack(actor.uid, enemies[0].uid);
        return;
      }

      // Priority 0: Release already-charged Monster Telegraph signature attack!
      if (actor.side === 'musuh' && actor.activeTelegraph) {
        const chargedJutsu = JUTSU_BY_ID[actor.activeTelegraph.jutsuId];
        if (chargedJutsu && actor.cp >= chargedJutsu.cpCost) {
          const lockedTarget =
            enemies.find((e) => e.uid === actor.activeTelegraph?.targetUid) ??
            enemies[Math.floor(Math.random() * enemies.length)];
          performJutsu(actor.uid, chargedJutsu, lockedTarget?.uid);
          return;
        }
        // Fallback clear if CP drained
        const cleared = unitsRef.current.map((u) =>
          u.uid === actor.uid ? { ...u, activeTelegraph: null } : u
        );
        unitsRef.current = cleared;
        setUnits(cleared);
      }

      // Smart Jutsu AI for Player Auto-Battle, NPCs, Enemies, Bosses
      const readyJutsu = actor.jutsuIds
        .map((id) => JUTSU_BY_ID[id])
        .filter(
          (j): j is JutsuDef =>
            Boolean(j) &&
            (actor.cooldowns[j.id] ?? 0) === 0 &&
            actor.cp >= getEffectiveJutsuCpCost(actor, j)
        );

      // Priority 1: Heal team if someone is below 55% HP
      const injuredAlly = allies.find((a) => a.hp / a.maxHp < 0.55);
      const teamHeal = readyJutsu.find((j) => j.healPercent && j.healPercent > 0);
      if (injuredAlly && teamHeal) {
        performJutsu(actor.uid, teamHeal);
        return;
      }

      // Priority 2: Low CP (< 22%) and no affordable offensive jutsu -> Charge CP
      if (readyJutsu.length === 0 && actor.cp < actor.maxCp * 0.25 && actor.jutsuIds.length > 0) {
        performChargeCp(actor.uid);
        return;
      }

      // Priority 3: Best offensive/buff jutsu (monsters adapt away from broken organs!)
      if (readyJutsu.length > 0) {
        const scoreJutsu = (j: JutsuDef): number => {
          let score = j.damageMultiplier + (enemies.length >= 2 && j.target === 'semua_musuh' ? 0.55 : 0);
          if (actor.side === 'musuh' && actor.monsterRigSpecies) {
            const pen = evaluateBrokenOrganPenalty(actor.monsterRigSpecies, j, actor.bodyParts);
            if (pen.isBroken) score -= 0.65;
          }
          return score;
        };
        const strongest = [...readyJutsu].sort((a, b) => scoreJutsu(b) - scoreJutsu(a))[0];
        const target =
          actor.side === 'pemain'
            ? enemies.find((e) => e.uid === selectedTargetUid) ?? enemies[0]
            : enemies[Math.floor(Math.random() * enemies.length)];

        // Enter 1-turn Organ Telegraph Charge-Up before signature/AoE moves on monsters!
        if (actor.side === 'musuh' && actor.monsterRigSpecies && isJutsuTelegraphCandidate(actor, strongest)) {
          const organSlot = resolveJutsuOrganSlot(actor.monsterRigSpecies, strongest);
          const organSpec = MONSTER_DESIGN_DNA[actor.monsterRigSpecies].organs[organSlot];
          soundFx.playTelegraphCharge();
          setAnim(actor.uid, 'anticipation', speed === 2 ? 320 : 560);
          spawnFloat(actor.uid, `SIAP: ${organSpec.organName.toUpperCase()}!`, 'status');
          addLog(
            `PERINGATAN TELEGRAPH! ${actor.name} ${organSpec.telegraphWarning} (${strongest.name}) · Hancurkan ${organSpec.organName} untuk gagalkan!`
          );
          const nextUnits = unitsRef.current.map((u) =>
            u.uid === actor.uid
              ? {
                  ...u,
                  activeTelegraph: {
                    jutsuId: strongest.id,
                    jutsuName: strongest.name,
                    organSlot,
                    organLabel: organSpec.organName,
                    targetUid: target.uid,
                    turnsUntilFire: 1,
                    interruptHint: organSpec.telegraphWarning,
                  },
                }
              : u
          );
          unitsRef.current = nextUnits;
          setUnits(nextUnits);
          schedule(() => advanceTurn(nextUnits), speed === 2 ? 280 : 520);
          return;
        }

        performJutsu(actor.uid, strongest, target.uid);
        return;
      }

      // Fallback: Basic weapon attack
      const target =
        actor.side === 'pemain'
          ? enemies.find((e) => e.uid === selectedTargetUid) ?? enemies[0]
          : enemies[Math.floor(Math.random() * enemies.length)];
      performBasicAttack(actor.uid, target.uid);
    }, thinkDelay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUid, roundNum, autoBattle, manualPetControl, outcome, dialoguePhase, missionLoading]);

  const playerUnit = units.find((u) => u.uid === 'player');
  const petUnit = units.find((u) => u.kind === 'pet' && u.hp > 0);
  const activePetSpecies = petUnit?.petSpeciesId ? PET_BY_ID[petUnit.petSpeciesId] : null;
  const allyUnits = useMemo(() => units.filter((u) => u.side === 'pemain'), [units]);
  const enemyUnits = useMemo(() => units.filter((u) => u.side === 'musuh'), [units]);
  const isPlayerTurn =
    activeUid === 'player' &&
    !busy &&
    !autoBattle &&
    !outcome &&
    dialoguePhase === 'none' &&
    !missionLoading;
  const isPetTurn = Boolean(
    petUnit &&
      activeUid === petUnit.uid &&
      !busy &&
      !autoBattle &&
      manualPetControl &&
      !outcome &&
      dialoguePhase === 'none' &&
      !missionLoading
  );

  const toggleAuto = (playAudio = true) => {
    const next = !autoBattle;
    if (playAudio) soundFx.playToggle(next);
    setAutoBattle(next);
    onToggleIdlePrefs({ autoBattleEnabled: next });
  };

  const toggleSpeed = () => {
    const next: 1 | 2 = speed === 1 ? 2 : 1;
    soundFx.playToggle(next === 2);
    setSpeed(next);
    onToggleIdlePrefs({ battleSpeed: next });
  };

  const renderUnitCard = (u: BattleUnit) => {
    const isTurn = activeUid === u.uid && !outcome;
    const isTarget = u.side === 'musuh' && selectedTargetUid === u.uid && u.hp > 0;
    const hpPct = u.maxHp > 0 ? Math.max(0, Math.round((u.hp / u.maxHp) * 100)) : 0;
    const cpPct = u.maxCp > 0 ? Math.max(0, Math.round((u.cp / u.maxCp) * 100)) : 0;
    const petSpecies = u.petSpeciesId ? PET_BY_ID[u.petSpeciesId] : null;
    const dash = dashState[u.uid];
    const kbX = knockbackMap[u.uid] ?? 0;
    const unitAfterimages = afterimages.filter((g) => g.unit.uid === u.uid);
    const totalShiftX = (dash?.x ?? 0) + kbX;
    const totalShiftY = dash?.y ?? 0;

    const isStunned = u.hp > 0 && u.statuses.some((s) => s.type === 'pingsan');
    const isFrozen = u.hp > 0 && u.statuses.some((s) => s.type === 'beku');
    const resolvedRigAnim: BattleUnit['animState'] =
      u.hp <= 0
        ? 'dead'
        : isStunned && u.animState === 'idle'
        ? 'stunned'
        : u.animState;
    const legacySpriteAnim: 'idle' | 'attack' | 'cast' | 'hit' | 'dodge' | 'win' | 'dead' =
      resolvedRigAnim === 'run' ||
      resolvedRigAnim === 'anticipation' ||
      resolvedRigAnim === 'crouch_charge' ||
      resolvedRigAnim === 'surge_coil' ||
      resolvedRigAnim === 'aerial_leap' ||
      resolvedRigAnim === 'ground_slam' ||
      resolvedRigAnim === 'ragdoll_combo' ||
      resolvedRigAnim === 'spin_kick' ||
      resolvedRigAnim === 'throw_burst' ||
      resolvedRigAnim === 'palm_slam'
        ? 'attack'
        : resolvedRigAnim === 'guard_seal' || resolvedRigAnim === 'sky_summon'
        ? 'cast'
        : resolvedRigAnim === 'backhop'
        ? 'dodge'
        : resolvedRigAnim === 'stunned'
        ? 'hit'
        : resolvedRigAnim === 'stand' ||
          resolvedRigAnim === 'static_fullbody' ||
          resolvedRigAnim === 'walk'
        ? 'idle'
        : resolvedRigAnim;
    const petRigAnim: PetRigAnimState =
      resolvedRigAnim === 'run' || resolvedRigAnim === 'walk' || resolvedRigAnim === 'backhop'
        ? resolvedRigAnim
        : legacySpriteAnim;
    const enemySheetAnim =
      resolvedRigAnim === 'guard_seal' || resolvedRigAnim === 'sky_summon'
        ? 'cast'
        : resolvedRigAnim === 'backhop'
        ? 'dodge'
        : resolvedRigAnim === 'walk'
        ? 'run'
        : resolvedRigAnim === 'stand' || resolvedRigAnim === 'static_fullbody'
        ? 'idle'
        : resolvedRigAnim === 'crouch_charge' ||
          resolvedRigAnim === 'surge_coil' ||
          resolvedRigAnim === 'aerial_leap' ||
          resolvedRigAnim === 'ground_slam' ||
          resolvedRigAnim === 'ragdoll_combo' ||
          resolvedRigAnim === 'spin_kick' ||
          resolvedRigAnim === 'throw_burst' ||
          resolvedRigAnim === 'palm_slam'
        ? 'attack'
        : resolvedRigAnim;

    return (
      <div
        key={u.uid}
        onClick={() => {
          if (u.side === 'musuh' && u.hp > 0) {
            soundFx.playClick();
            setSelectedTargetUid(u.uid);
          }
        }}
        className={`relative flex flex-col items-center transition-transform ${
          u.side === 'musuh' && u.hp > 0 ? 'cursor-pointer' : ''
        } ${isTarget ? 'scale-105' : ''} ${dash ? 'z-30' : 'z-10'}`}
      >
        {/* Active Turn Indicator Arrow */}
        {isTurn && (
          <div className="mb-1 rounded border border-[#090D16] bg-gradient-to-b from-[#FDE047] to-[#D99B26] px-2.5 py-0.5 text-[11px] font-extrabold text-[#090D16] shadow anim-turn-arrow">
            GILIRAN
          </div>
        )}

        {/* Target Indicator for Enemies */}
        {isTarget && !isTurn && (
          <div className="mb-1 rounded border border-[#090D16] bg-[#DC2626] px-2.5 py-0.5 text-[11px] font-bold text-[#FEF2F2] shadow">
            TARGET
          </div>
        )}

        {/* Sprite Container with Ninja Saga Sprint Dash, Parabolic Back-Hop, Afterimages & VFX */}
        <div
          ref={(el) => {
            unitNodeRefs.current[u.uid] = el;
          }}
          className="relative"
        >
          <UnitBattleEffects unitUid={u.uid} floats={floats} vfxList={vfxList} />
          <UnitStatusVisualOverlay statuses={u.statuses} isAlive={u.hp > 0} />

          {/* Translucent Ninja Saga Sprint Afterimages */}
          {unitAfterimages.map((ghost) => (
            <div
              key={ghost.id}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                transform: `translate3d(${ghost.x}px, ${ghost.y}px, 0)`,
                opacity: ghost.opacity,
                filter: 'saturate(1.25) brightness(1.15) blur(0.6px)',
              }}
            >
              <ShinobiSprite
                appearance={
                  ghost.unit.appearance ?? {
                    gender: 'pria',
                    hairStyle: 0,
                    hairColor: '#1B2436',
                    skinColor: '#F3C7A4',
                    headbandColor: '#DC2626',
                  }
                }
                element={ghost.unit.element}
                outfitPrimary={ghost.unit.outfitPrimary}
                outfitAccent={ghost.unit.outfitAccent}
                weaponId={ghost.unit.weaponId}
                weaponStyle={ghost.unit.weaponStyle}
                backStyle={ghost.unit.backStyle}
                facing={ghost.unit.side === 'pemain' ? 'right' : 'left'}
                animState={ghost.unit.animState}
                staticPreview
                size={
                  ghost.unit.kind === 'boss'
                    ? BATTLE_STAGE_PROPORTIONS.SHINOBI_BOSS
                    : BATTLE_STAGE_PROPORTIONS.SHINOBI_BASE
                }
              />
            </div>
          ))}

          {/* Live Character Node (translates smoothly in 2D during Sprint, Parabolic Back-Hop & knockback) */}
          <div
            className={`relative z-10 ${isStunned ? 'anim-stun-wobble' : ''}`}
            style={{
              transform: `translate3d(${totalShiftX}px, ${totalShiftY}px, 0)`,
              filter: isFrozen ? 'saturate(0.75) hue-rotate(12deg) brightness(1.12)' : undefined,
              transition: dash
                ? `transform ${dash.durationMs}ms ${dash.easing ?? 'cubic-bezier(0.22, 1, 0.36, 1)'}`
                : 'transform 140ms ease-out',
            }}
          >
            {u.kind === 'pet' && petSpecies ? (
              <PetSprite
                petId={petSpecies.id}
                visualType={petSpecies.visualType}
                primaryColor={petSpecies.primaryColor}
                accentColor={petSpecies.accentColor}
                spriteImageUrl={petSpecies.spriteImageUrl}
                spriteChromaKey={petSpecies.spriteChromaKey}
                evolved={u.petEvolved}
                enhanceLevel={u.petEnhanceLevel ?? 0}
                facing="right"
                animState={petRigAnim}
                hitFlash={Boolean(hitFlashUids[u.uid])}
                size={BATTLE_STAGE_PROPORTIONS.PET_BASE}
              />
            ) : u.side === 'musuh' && u.monsterRigSpecies ? (
              <MonsterVectorRig
                species={u.monsterRigSpecies}
                name={u.name}
                element={u.element}
                animState={resolvedRigAnim}
                hpRatio={u.maxHp > 0 ? u.hp / u.maxHp : 0}
                hitFlash={Boolean(hitFlashUids[u.uid])}
                silhouetteMode={silhouetteCheck}
                breakablePartLabel={u.breakablePartLabel}
                bodyParts={u.bodyParts}
                focusedPartSlot={u.focusedPartSlot}
                onSelectPart={(slot) => handleSelectBossPart(u.uid, slot)}
                recentBreakSlot={recentBreakMap[u.uid] ?? null}
                monsterPhase={u.monsterPhase}
                starRank={u.starRank}
                variantTier={u.variantTier}
                activeTelegraph={u.activeTelegraph}
                finalRagdoll={u.finalRagdoll}
                size={
                  u.monsterSize === 'small'
                    ? BATTLE_STAGE_PROPORTIONS.MONSTER_SMALL
                    : BATTLE_STAGE_PROPORTIONS.BOSS_LARGE
                }
              />
            ) : u.side === 'musuh' && u.classicSpriteUrl ? (
              <ClassicBossStageSprite
                name={u.name}
                imageUrl={u.classicSpriteUrl}
                element={u.element}
                animState={resolvedRigAnim}
                hpRatio={u.maxHp > 0 ? u.hp / u.maxHp : 0}
                hitFlash={Boolean(hitFlashUids[u.uid])}
                silhouetteMode={silhouetteCheck}
                bodyParts={u.bodyParts}
                focusedPartSlot={u.focusedPartSlot}
                onSelectPart={(slot) => handleSelectBossPart(u.uid, slot)}
                recentBreakSlot={recentBreakMap[u.uid] ?? null}
                monsterPhase={u.monsterPhase}
                starRank={u.starRank}
                size={BATTLE_STAGE_PROPORTIONS.BOSS_LARGE}
              />
            ) : u.side === 'musuh' && u.kind === 'boss' && u.hdPortraitUrl ? (
              <MonsterHuntStageSprite
                name={u.name}
                imageUrl={u.hdPortraitUrl}
                element={u.element}
                animState={resolvedRigAnim}
                hpRatio={u.maxHp > 0 ? u.hp / u.maxHp : 0}
                hitFlash={Boolean(hitFlashUids[u.uid])}
                silhouetteMode={silhouetteCheck}
                size={BATTLE_STAGE_PROPORTIONS.BOSS_HD_PORTRAIT}
              />
            ) : u.side === 'musuh' && u.spriteId ? (
              <EnemySheetSprite
                spriteId={u.spriteId}
                scaleOverride={u.spriteScale}
                animState={enemySheetAnim}
                facing="left"
                inBattle
                hitFlash={Boolean(hitFlashUids[u.uid])}
                silhouetteMode={silhouetteCheck}
                playbackRate={speed}
                size={
                  u.kind === 'boss'
                    ? BATTLE_STAGE_PROPORTIONS.ENEMY_BOSS
                    : BATTLE_STAGE_PROPORTIONS.ENEMY_STANDARD
                }
              />
            ) : u.side === 'musuh' && u.enemyVisualType && u.enemyVisualType !== 'shinobi' ? (
              <BossEnemySprite
                visualType={u.enemyVisualType}
                animState={legacySpriteAnim}
                size={
                  u.kind === 'boss'
                    ? BATTLE_STAGE_PROPORTIONS.LEGACY_BOSS
                    : BATTLE_STAGE_PROPORTIONS.LEGACY_ENEMY
                }
              />
            ) : (
              <ShinobiSprite
                appearance={
                  u.appearance ?? {
                    gender: 'pria',
                    hairStyle: 0,
                    hairColor: '#1B2436',
                    skinColor: '#F3C7A4',
                    headbandColor: '#DC2626',
                  }
                }
                element={u.element}
                outfitPrimary={u.outfitPrimary}
                outfitAccent={u.outfitAccent}
                outfitAuraColor={u.outfitAuraColor}
                headgearPrimaryColor={u.headgearPrimaryColor}
                headgearAccentColor={u.headgearAccentColor}
                headgearAuraColor={u.headgearAuraColor}
                headgearTier={u.headgearTier}
                bodyTier={u.bodyTier}
                vambraceStyle={u.vambraceStyle}
                vambracePrimaryColor={u.vambracePrimaryColor}
                vambraceAccentColor={u.vambraceAccentColor}
                vambraceAuraColor={u.vambraceAuraColor}
                vambraceTier={u.vambraceTier}
                greavesStyle={u.greavesStyle}
                greavesPrimaryColor={u.greavesPrimaryColor}
                greavesAccentColor={u.greavesAccentColor}
                greavesAuraColor={u.greavesAuraColor}
                greavesTier={u.greavesTier}
                weaponId={u.weaponId}
                weaponStyle={u.weaponStyle}
                weaponPrimaryColor={u.weaponPrimaryColor}
                weaponAccentColor={u.weaponAccentColor}
                weaponAuraColor={u.weaponAuraColor}
                weaponTier={u.weaponTier}
                backStyle={u.backStyle}
                backPrimaryColor={u.backPrimaryColor}
                backAccentColor={u.backAccentColor}
                backAuraColor={u.backAuraColor}
                modularVisuals={u.modularVisuals}
                bloodlineColor={u.bloodlineColor}
                reincarnationCount={u.reincarnationCount ?? 0}
                facing={u.side === 'pemain' ? 'right' : 'left'}
                animState={resolvedRigAnim}
                inBattle
                lowHp={u.hp > 0 && u.hp / u.maxHp < 0.3}
                hpRatio={u.maxHp > 0 ? u.hp / u.maxHp : 0}
                chakraRatio={u.maxCp > 0 ? u.cp / u.maxCp : 0}
                comboCount={comboMap[u.uid] ?? 0}
                showRigGuides={showRigSkeleton}
                silhouetteMode={silhouetteCheck}
                hitFlash={Boolean(hitFlashUids[u.uid])}
                worldOffsetX={totalShiftX}
                rigOptions={{ playbackRate: speed }}
                size={
                  u.kind === 'boss'
                    ? BATTLE_STAGE_PROPORTIONS.SHINOBI_BOSS
                    : BATTLE_STAGE_PROPORTIONS.SHINOBI_BASE
                }
              />
            )}
          </div>
        </div>

        {/* Classic Ninja Saga Walnut Wood Unit Stat Plate with StatusEffectIcon Strip */}
        <div
          className={`mt-1 w-36 rounded-lg border-2 bg-gradient-to-b from-[#4B2B14]/95 to-[#2D180A]/95 px-2.5 py-1.5 text-[#FFF6E5] shadow-[0_4px_12px_rgba(0,0,0,0.65)] sm:w-44 ${
            isTarget
              ? 'border-[#EF4444] ring-2 ring-[#EF4444]/60'
              : isTurn
              ? 'border-[#FACC15] ring-2 ring-[#FDE047]/60'
              : 'border-[#1A0F07]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
            <span className="font-ns-title ns-outline-sm truncate text-[#FFF6E5]">{u.name}</span>
            <span className="font-mono-num ns-outline-sm text-[#FFE56B] shrink-0">Lv.{u.level}</span>
          </div>

          {/* Glossy Crimson HP Bar + Delayed Golden Damage Trail */}
          <div className="mt-1">
            <div className="flex justify-between font-mono-num text-[10px]">
              <span className="font-extrabold text-[#FCA5A5]">HP</span>
              <span className="font-bold">
                {u.hp}/{u.maxHp}
              </span>
            </div>
            <div className="ns-bar-track relative h-2.5 w-full overflow-hidden rounded-[3px]">
              <div
                className="absolute inset-y-0 left-0 bg-[#FACC15] transition-[width] duration-700 ease-out delay-150"
                style={{ width: `${hpPct}%` }}
              />
              <div
                className="ns-bar-sheen absolute inset-y-0 left-0 bg-gradient-to-b from-[#FF5D4A] via-[#DF2A1C] to-[#981008] transition-[width] duration-150"
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          {/* Glossy Blue CP Bar (hidden for Pet) */}
          {u.kind !== 'pet' && (
            <div className="mt-1">
              <div className="flex justify-between font-mono-num text-[10px]">
                <span className="font-extrabold text-[#7DD3FC]">CP</span>
                <span className="font-bold">
                  {u.cp}/{u.maxCp}
                </span>
              </div>
              <div className="ns-bar-track relative h-2 w-full overflow-hidden rounded-[3px]">
                <div
                  className="ns-bar-sheen h-full bg-gradient-to-b from-[#49C5FF] via-[#1B8BE8] to-[#0D53A1] transition-[width] duration-200"
                  style={{ width: `${cpPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Crisp Bespoke StatusEffectIcon Strip */}
          {u.statuses.length > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px] font-bold">
              {u.statuses.map((s) => (
                <span
                  key={s.type}
                  title={`${s.label} (${s.remainingTurns} giliran)`}
                  className="inline-flex items-center gap-0.5 rounded border border-[#1A0F07] bg-[#1F1107]/85 px-1 py-0.5 font-mono-num"
                  style={{ color: STATUS_LABELS[s.type].positive ? '#86EFAC' : '#FDE047' }}
                >
                  <StatusEffectIcon type={s.type} size={13} />
                  <span>{STATUS_SHORT_LABEL[s.type]}</span>
                  <span className="opacity-80">{s.remainingTurns}</span>
                </span>
              ))}
            </div>
          )}

          {/* Clean Zero-Pill Organ Telegraph Warning & 1-Click Interrupt Focus */}
          {u.side === 'musuh' && u.activeTelegraph && u.hp > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedTargetUid(u.uid);
                handleSelectBossPart(u.uid, u.activeTelegraph!.organSlot);
              }}
              className="mt-1.5 flex w-full items-center justify-between gap-1.5 rounded border border-[#FACC15]/70 bg-[#422006]/90 px-2 py-1 text-left text-[10px] font-bold text-[#FEF08A] transition-colors hover:bg-[#713F12]"
            >
              <span className="truncate">
                MENGISI DAYA · {u.activeTelegraph.organLabel}
              </span>
              <span className="shrink-0 text-[#FDE047] underline">Fokus</span>
            </button>
          )}

          {/* Monster Phase Status & Breakable Part Target Selector */}
          {u.side === 'musuh' && u.bodyParts && u.bodyParts.length > 0 && u.hp > 0 && (
            <div className="mt-1.5 border-t border-white/10 pt-1.5 space-y-1">
              {u.monsterRigSpecies && (
                <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#94A3B8]">
                  <span>
                    {resolveMonsterDesign(u.monsterRigSpecies, u.starRank ?? 1, u.variantTier).variantShortTag}
                    {' · '}
                    {MONSTER_DESIGN_DNA[u.monsterRigSpecies].locomotionLabel}
                  </span>
                </div>
              )}
              {u.monsterPhase && u.monsterPhase !== 'normal' && (
                <div
                  className={`flex items-center justify-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-black tracking-wide ${
                    u.monsterPhase === 'critical'
                      ? 'bg-[#7F1D1D] text-[#FCA5A5] border border-[#EF4444]/60'
                      : 'bg-[#7C2D12] text-[#FDE047] border border-[#F59E0B]/60'
                  }`}
                >
                  <Flame className="h-3 w-3 shrink-0" />
                  <span>
                    {u.monsterPhase === 'critical' ? 'KRITIS · ATK +32%' : 'AMUKAN · ATK +20%'}
                  </span>
                </div>
              )}
              <div className="space-y-1">
                {u.bodyParts.map((part) => {
                  const pct = part.maxHp > 0 ? Math.round((part.hp / part.maxHp) * 100) : 0;
                  const isFocused = !part.broken && u.focusedPartSlot === part.slot;
                  return (
                    <button
                      key={part.slot}
                      type="button"
                      disabled={part.broken}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectBossPart(u.uid, part.slot);
                      }}
                      title={part.broken ? `${part.name} sudah pecah` : `Target ${part.name} (${part.breakNote})`}
                      className={`w-full rounded border px-1.5 py-0.5 text-left transition ${
                        part.broken
                          ? 'border-[#334155]/60 bg-[#090D16]/60 text-[#64748B] cursor-default line-through'
                          : isFocused
                          ? 'border-[#FACC15] bg-[#3B2608]/85 text-[#FEF08A] cursor-pointer'
                          : 'border-white/10 bg-[#090D16]/75 text-[#CBD5E1] hover:border-[#F59E0B]/70 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[9.5px] font-bold">
                        <span className="inline-flex items-center gap-1 truncate">
                          {isFocused && <Crosshair className="h-2.5 w-2.5 shrink-0 text-[#FACC15]" />}
                          <span className="truncate">{part.name}</span>
                        </span>
                        <span className="font-mono-num shrink-0">
                          {part.broken ? 'PECAH' : `${pct}%`}
                        </span>
                      </div>
                      {!part.broken && (
                        <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-[#1E293B]">
                          <div
                            className={`h-full transition-[width] duration-200 ${
                              isFocused ? 'bg-[#FACC15]' : 'bg-[#F97316]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const activeUnit = units.find((u) => u.uid === activeUid);
  const selectedTarget =
    units.find((u) => u.uid === selectedTargetUid) ??
    enemyUnits.find((e) => e.hp > 0) ??
    enemyUnits[0] ??
    null;

  const upcomingOrder = useMemo(() => {
    const seq: BattleUnit[] = [];
    if (activeUnit && activeUnit.hp > 0) seq.push(activeUnit);
    for (const uid of turnQueue) {
      const found = units.find((u) => u.uid === uid && u.hp > 0);
      if (found && !seq.some((x) => x.uid === found.uid)) seq.push(found);
      if (seq.length >= 5) break;
    }
    return seq;
  }, [activeUnit, turnQueue, units]);

  const playerHpPct = playerUnit ? Math.max(0, Math.round((playerUnit.hp / playerUnit.maxHp) * 100)) : 0;
  const playerCpPct = playerUnit ? Math.max(0, Math.round((playerUnit.cp / playerUnit.maxCp) * 100)) : 0;
  const targetHpPct = selectedTarget
    ? Math.max(0, Math.round((selectedTarget.hp / selectedTarget.maxHp) * 100))
    : 0;

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#1C1008] p-1.5 sm:p-3">
      <div className="ns-wood-frame relative flex w-full max-w-[1220px] flex-col rounded-2xl p-[6px]">
        <RivetedCornerBrackets size="lg" />
        <div className="flex w-full flex-col overflow-hidden rounded-[10px] border-2 border-[#2C1709] bg-[#361F0F]">
        {/* CLASSIC NINJA SAGA WALNUT WOOD TOP HUD (PLAYER LEFT · TURN QUEUE CENTER · TARGET/BOSS RIGHT) */}
        <div className="grid grid-cols-1 items-center gap-2.5 border-b-[3px] border-[#1A0F07] bg-gradient-to-b from-[#6B4426] via-[#533118] to-[#3A200E] px-3 py-2 text-[#FFF7E6] shadow-[inset_0_1px_0_rgba(255,232,186,0.28)] lg:grid-cols-[1fr_auto_1fr]">
          {/* Left: Player Status Plate */}
          {playerUnit && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#1A0F07] ring-2 ring-[#C99C59] bg-gradient-to-b from-[#EBD3A8] to-[#B88D58] shadow-inner">
                <div className="flex h-full w-full items-center justify-center -translate-y-0.5">
                  <ShinobiSprite
                    appearance={playerUnit.appearance ?? profile.appearance}
                    element={profile.primaryElement}
                    outfitPrimary={playerUnit.outfitPrimary}
                    outfitAccent={playerUnit.outfitAccent}
                    headgearPrimaryColor={playerUnit.headgearPrimaryColor}
                    headgearAccentColor={playerUnit.headgearAccentColor}
                    headgearTier={playerUnit.headgearTier}
                    bodyTier={playerUnit.bodyTier}
                    vambraceStyle={playerUnit.vambraceStyle}
                    vambracePrimaryColor={playerUnit.vambracePrimaryColor}
                    vambraceTier={playerUnit.vambraceTier}
                    greavesStyle={playerUnit.greavesStyle}
                    greavesPrimaryColor={playerUnit.greavesPrimaryColor}
                    greavesTier={playerUnit.greavesTier}
                    weaponId={playerUnit.weaponId}
                    weaponStyle={playerUnit.weaponStyle}
                    weaponPrimaryColor={playerUnit.weaponPrimaryColor}
                    weaponTier={playerUnit.weaponTier}
                    facing="right"
                    animState="stand"
                    staticPreview
                    size={54}
                  />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5">
                  <ElementEmblem category={profile.primaryElement} size={18} />
                </div>
              </div>
              <div className="min-w-0 flex-1 max-w-[235px]">
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="font-ns-title ns-outline-sm truncate text-[#FFF7E6]">
                    {playerUnit.name}
                  </span>
                  <span className="font-mono-num ns-outline-sm text-[11px] text-[#FFE56B] shrink-0">
                    Lv.{playerUnit.level} · {profile.rank}
                  </span>
                </div>
                <div className="mt-1 space-y-1">
                  <div className="ns-bar-track relative h-3.5 w-full overflow-hidden rounded-[3px]">
                    <div
                      className="ns-bar-sheen h-full bg-gradient-to-b from-[#FF5D4A] via-[#DF2A1C] to-[#981008] transition-[width] duration-200"
                      style={{ width: `${playerHpPct}%` }}
                    />
                    <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-between px-1.5 font-mono-num text-[9.5px] font-extrabold text-white">
                      <span>HP</span>
                      <span>
                        {playerUnit.hp}/{playerUnit.maxHp}
                      </span>
                    </span>
                  </div>
                  <div className="ns-bar-track relative h-3 w-full overflow-hidden rounded-[3px]">
                    <div
                      className="ns-bar-sheen h-full bg-gradient-to-b from-[#49C5FF] via-[#1B8BE8] to-[#0D53A1] transition-[width] duration-200"
                      style={{ width: `${playerCpPct}%` }}
                    />
                    <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-between px-1.5 font-mono-num text-[9px] font-extrabold text-white">
                      <span>CP</span>
                      <span>
                        {playerUnit.cp}/{playerUnit.maxCp}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Center: Battle Title, Round & Upcoming Turn Order Queue */}
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#FFF7E6]">
              <span className="font-ns-title ns-outline-sm text-sm tracking-wide">
                {config.title}
              </span>
              <span className="text-[#E5A928]">·</span>
              <span className="font-mono-num ns-outline-sm text-[#FFE56B]">
                Ronde {roundNum}
              </span>
            </div>
            {!outcome && upcomingOrder.length > 0 && (
              <div className="mt-1 flex items-center gap-1 text-[10px] font-bold">
                <span className="text-[#E8CFA5]">Urutan:</span>
                {upcomingOrder.map((u, idx) => (
                  <span
                    key={u.uid}
                    className={`max-w-[78px] truncate rounded px-1.5 py-0.5 border ${
                      idx === 0
                        ? 'border-[#1A0F07] bg-gradient-to-b from-[#EF5C49] to-[#9A180D] text-[#FFF8E0] ns-outline-sm'
                        : u.side === 'pemain'
                        ? 'border-[#1A0F07] bg-[#244E26] text-[#BBF7D0]'
                        : 'border-[#1A0F07] bg-[#5C1F1A] text-[#FECACA]'
                    }`}
                  >
                    {u.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right: Active Target / HD Boss Portrait + Compact Utility Controls */}
          <div className="flex items-center justify-between gap-2.5 lg:justify-end">
            {selectedTarget && (
              <div className="flex items-center gap-2 min-w-0">
                <div className="min-w-0 flex-1 max-w-[175px] text-right">
                  <div className="flex items-center justify-end gap-1.5 text-xs font-extrabold">
                    <span className="font-mono-num ns-outline-sm text-[10px] text-[#FCA5A5] shrink-0">
                      Lv.{selectedTarget.level}
                    </span>
                    <span className="font-ns-title ns-outline-sm truncate text-[#FFF7E6]">
                      {selectedTarget.name}
                    </span>
                  </div>
                  <div className="ns-bar-track mt-1 relative h-3.5 w-full overflow-hidden rounded-[3px]">
                    <div
                      className="ns-bar-sheen ml-auto h-full bg-gradient-to-b from-[#FF5D4A] via-[#DF2A1C] to-[#981008] transition-[width] duration-200"
                      style={{ width: `${targetHpPct}%` }}
                    />
                    <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-between px-1.5 font-mono-num text-[9.5px] font-extrabold text-white">
                      <span>
                        {selectedTarget.hp}/{selectedTarget.maxHp}
                      </span>
                      <span>HP</span>
                    </span>
                  </div>
                </div>
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#1A0F07] ring-2 ring-[#DC2626] bg-[#3B1814] shadow-inner">
                  {selectedTarget.classicSpriteUrl ? (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#59231B] to-[#260D0A] p-0.5">
                      <img
                        src={selectedTarget.classicSpriteUrl}
                        alt={selectedTarget.name}
                        className="h-full w-full object-contain"
                        draggable={false}
                      />
                    </div>
                  ) : selectedTarget.hdPortraitUrl ? (
                    <img
                      src={selectedTarget.hdPortraitUrl}
                      alt={selectedTarget.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  ) : selectedTarget.spriteId ? (
                    <div className="flex h-full w-full items-end justify-center overflow-hidden bg-gradient-to-b from-[#59231B] to-[#260D0A] pt-1">
                      <EnemySheetSprite
                        spriteId={selectedTarget.spriteId}
                        staticPreview
                        facing="left"
                        size={44}
                      />
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#59231B] to-[#260D0A]">
                      <ElementEmblem category={selectedTarget.element} size={30} />
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5 shrink-0">
              {autoRepeat && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playToggle(false);
                    setAutoRepeat(false);
                  }}
                  title="Hentikan Auto-Farm"
                  className="ns-btn-emerald ns-outline-sm inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                >
                  <Repeat className="h-3.5 w-3.5" />
                  {farmStats.wins}x
                </button>
              )}

              {petUnit && !autoBattle && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playToggle(!manualPetControl);
                    setManualPetControl((v) => !v);
                  }}
                  title="Beralih kendali jurus Pet antara Manual dan Otomatis"
                  className={`inline-flex h-8 items-center gap-1 rounded-lg border-2 border-[#1A0F07] px-2 text-[11px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                    manualPetControl
                      ? 'bg-[#6B21A8] text-[#FFF4DA]'
                      : 'ns-btn-wood text-[#E8CFA5]'
                  }`}
                >
                  <span>{manualPetControl ? 'Pet: Manual' : 'Pet: Auto'}</span>
                </button>
              )}

              <AnimatedToggle
                checked={autoBattle}
                onChange={() => toggleAuto(false)}
                label={autoBattle ? 'Auto' : 'Manual'}
                activeColor="#CA8A04"
                className="h-8 text-xs"
              />

              <SakugaButton
                variant="cedar"
                size="sm"
                onClick={toggleSpeed}
                className="h-8 !px-2 font-mono-num text-xs"
              >
                <FastForward className="h-3.5 w-3.5" />
                {speed}x
              </SakugaButton>

              <button
                type="button"
                onClick={() => {
                  soundFx.playToggle(!inspectorOpen);
                  setInspectorOpen((v) => !v);
                }}
                aria-label="Inspektor Seni"
                title="Inspektor Seni & Tema Waktu"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#1A0F07] transition-all cursor-pointer ${
                  inspectorOpen || showRigSkeleton || silhouetteCheck
                    ? 'bg-[#7A4B26] text-[#FFE56B]'
                    : 'ns-btn-wood text-[#F2DCBA]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>

              <SakugaButton
                variant="cedar"
                size="sm"
                className={`!h-8 !px-2 !gap-1 ${muted ? 'opacity-65' : ''}`}
                onClick={() => setMuted(soundFx.toggleMute())}
                aria-label={muted ? 'Nyalakan efek suara SFX' : 'Bisukan efek suara SFX'}
                title={muted ? 'SFX Mati (Klik untuk nyalakan)' : 'SFX Nyala (Klik untuk matikan)'}
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-[#B59C80]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[#FFE56B]" />
                )}
                <span className={`text-[10px] font-extrabold tracking-tight ${muted ? 'line-through text-[#B59C80]' : 'text-[#FFF4DA]'}`}>
                  SFX
                </span>
              </SakugaButton>
            </div>
          </div>
        </div>

        {/* CENTER 2D BATTLE STAGE WITH HD NINJA SAGA BACKDROP, FLYING PROJECTILES & PIXI VFX */}
        <ScreenShake shakeKey={shakeState.key} intensity={shakeState.intensity}>
          <div className="relative min-h-[480px] w-full overflow-hidden sm:min-h-[545px]">
            <div
              className="relative min-h-[480px] w-full transition-transform duration-300 ease-out sm:min-h-[545px]"
              style={{
                transform:
                  cameraFocus.active && effectiveQuality !== 'nonaktif' && !prefersReducedMotion
                    ? `scale(1.055) translate3d(${cameraFocus.side === 'pemain' ? '2%' : '-2%'}, -1%, 0)`
                    : 'scale(1) translate3d(0, 0, 0)',
              }}
            >
              {/* Unique 3/4 Classic Ninja Saga Mission Backdrop + Per-Mission Props & Weather */}
              <PixiOrientalArenaBackdrop
                ref={backdropRef}
                theme={arenaTheme}
                backdropUrl={mission34Scene.imageUrl}
                mirrorX={mission34Scene.mirrorX}
                filterCss={mission34Scene.filterCss}
              />
              <Mission34BackdropLayer scene={mission34Scene} />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F0D]/42 via-transparent to-black/18" />

              {/* Atmospheric Elemental Color-Grade Vignette during Signature Casts */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                style={{
                  opacity:
                    cameraFocus.active && effectiveQuality !== 'nonaktif' && !prefersReducedMotion
                      ? 0.85
                      : 0,
                  background: `radial-gradient(circle at ${
                    cameraFocus.side === 'pemain' ? '28%' : '72%'
                  } 54%, ${ELEMENT_HD_GRADE[cameraFocus.element].scrimFrom} 0%, ${
                    ELEMENT_HD_GRADE[cameraFocus.element].scrimTo
                  } 100%)`,
                }}
              />

              {/* Oriental Turn Banner */}
              {!outcome && activeUnit && (
                <div className="pointer-events-none absolute inset-x-0 top-2.5 z-20 flex justify-center">
                  <div
                    className={`rounded-md border-2 px-4 py-0.5 text-[11px] font-extrabold tracking-wide shadow-lg ${
                      activeUnit.side === 'pemain'
                        ? 'border-[#D9A74A] bg-gradient-to-r from-[#6B1515] via-[#991B1B] to-[#6B1515] text-[#FEF3C7]'
                        : 'border-[#94A3B8] bg-[#1E1614]/90 text-[#FCA5A5]'
                    }`}
                  >
                    {activeUnit.uid === 'player'
                      ? `GILIRANMU · ${activeUnit.name.toUpperCase()}`
                      : activeUnit.side === 'pemain'
                      ? `GILIRAN SEKUTU · ${activeUnit.name.toUpperCase()}`
                      : `GILIRAN MUSUH · ${activeUnit.name.toUpperCase()}`}
                  </div>
                </div>
              )}

              {/* Collapsible Top-Right Art Inspector Panel */}
              {inspectorOpen && (
                <div className="absolute right-3 top-3 z-40 w-60 rounded-xl border-2 border-[#D9A74A]/80 bg-[#1D1614]/95 p-3 text-xs text-[#F8EFE2] shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#574238] pb-2">
                    <span className="font-display font-bold text-[#FDE047]">Inspektor Seni</span>
                    <button
                      type="button"
                      onClick={() => setInspectorOpen(false)}
                      className="text-[11px] font-bold text-[#D6C3AC] hover:text-white cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>

                  <div className="mt-2.5 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setSilhouetteCheck((v) => !v);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 font-bold cursor-pointer ${
                        silhouetteCheck
                          ? 'border-[#FDE047] bg-[#3B2A14] text-[#FDE047]'
                          : 'border-[#574238] bg-[#281E1B] text-[#E5D5C3]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        Cek Siluet
                      </span>
                      <span>{silhouetteCheck ? 'NYALA' : 'MATI'}</span>
                    </button>

                    <div className="pt-1">
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#D6C3AC]">
                        Nuansa Cahaya Arena
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            { id: 'sunset', label: 'Senja' },
                            { id: 'dusk', label: 'Malam' },
                            { id: 'crimson', label: 'Merah' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              soundFx.playClick();
                              setArenaTheme(t.id);
                            }}
                            className={`rounded-md border py-1 text-[11px] font-bold cursor-pointer ${
                              arenaTheme === t.id
                                ? 'border-[#D9A74A] bg-[#D9A74A] text-[#1E1614]'
                                : 'border-[#574238] bg-[#281E1B] text-[#E5D5C3] hover:border-[#D9A74A]'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Units Stage (Expanded vertical clearance for 210px Shinobi vs 230px Boss) */}
              <div className="relative z-10 flex min-h-[480px] items-end justify-between gap-4 px-4 pb-6 pt-12 sm:min-h-[545px] sm:px-12">
                {/* Left Team (Player + NPCs + Pet — facing Right) */}
                <div className="flex flex-wrap items-end justify-start gap-2 sm:gap-4">
                  {allyUnits.map(renderUnitCard)}
                </div>

                {/* Right Team (Enemies / Boss — facing Left) */}
                <div className="flex flex-wrap items-end justify-end gap-2 sm:gap-4">
                  {enemyUnits.map(renderUnitCard)}
                </div>
              </div>

              {/* Stage-Wide Flying Jutsu Projectiles & Caster Hand-Seal Rings */}
              <BattleProjectileLayer projectiles={projectiles} />

              {/* PixiJS v8 WebGL Full Battle VFX Stage */}
              <PixiBattleStageCanvas
                ref={pixiBattleRef}
                accentElement={profile.primaryElement}
              />
            </div>

            <ImpactFrame
              impactKey={impactState.key}
              theme={impactState.theme}
              label={impactState.label}
            />

            <HandSealCutInBox sealEvent={handSeal} />
            <JutsuCutInOverlay cutIn={cutIn} />

            {/* CLASSIC NINJA SAGA RUNNING-SHINOBI MISSION LOADING SCREEN */}
            {missionLoading && (
              <MissionRunLoadingOverlay
                profile={profile}
                playerUnit={playerUnit}
                config={config}
                scene={mission34Scene}
                onComplete={() => setMissionLoading(false)}
              />
            )}

            {/* MISSION NPC BRIEFING & DEBRIEFING OVERLAY */}
            {!missionLoading &&
              dialoguePhase === 'intro' &&
              config.missionDialogue?.intro &&
              config.missionDialogue.intro.length > 0 && (
                <MissionDialogueOverlay
                  key={`intro_${battleSeed}`}
                  mode="intro"
                  missionTitle={config.title}
                  arcName={config.missionDialogue.arcName}
                  playerName={profile.name}
                  lines={config.missionDialogue.intro}
                  onComplete={() => setDialoguePhase('none')}
                />
              )}

            {dialoguePhase === 'outro' &&
              config.missionDialogue?.outro &&
              config.missionDialogue.outro.length > 0 && (
                <MissionDialogueOverlay
                  key={`outro_${battleSeed}`}
                  mode="outro"
                  missionTitle={config.title}
                  arcName={config.missionDialogue.arcName}
                  playerName={profile.name}
                  lines={config.missionDialogue.outro}
                  onComplete={() => {
                    setDialoguePhase('none');
                    if (pendingVictorySummary) {
                      setOutcome(pendingVictorySummary);
                      setPendingVictorySummary(null);
                    }
                  }}
                />
              )}

            {/* VICTORY / DEFEAT OVERLAY */}
            {outcome && (() => {
              const fallenMonsters = outcome.won
                ? units.filter((u) => u.side === 'musuh' && Boolean(u.monsterRigSpecies))
                : [];
              const primaryFallenMonster =
                fallenMonsters.find((u) => u.kind === 'boss') ??
                fallenMonsters.find((u) => Boolean(u.lastDestroyedPartSlot)) ??
                fallenMonsters[0] ??
                null;
              const collapseDesc = primaryFallenMonster
                ? describeFinalRagdollCollapse(primaryFallenMonster.finalRagdoll)
                : null;

              return (
              <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#120904]/74 p-4 backdrop-blur-[2px]">
                <div className="ns-wood-frame relative max-h-[90vh] w-full max-w-lg rounded-xl p-[6px]">
                  <RivetedCornerBrackets size="md" />
                  <div className="ns-parchment-canvas shinobi-scroll relative max-h-[calc(90vh-14px)] overflow-y-auto rounded-[8px] border-2 border-[#3C2210] p-5 sm:p-6 text-center">
                    <ParchmentSwirlWatermark />
                    <div className="relative z-10">
                  <h2
                    className={`font-ns-title ns-outline text-3xl font-bold ${
                      outcome.won ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
                    }`}
                  >
                    {outcome.won ? 'Kemenangan Shinobi!' : 'Kamu Tumbang di Arena'}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-[#3E220E]">
                    {outcome.won
                      ? 'Seluruh musuh berhasil ditaklukkan dan hadiah telah disimpan otomatis.'
                      : 'Tingkatkan perlengkapan, ajak Rekan NPC, atau berlatih di Dojo Idle lalu coba lagi!'}
                  </p>

                  {outcome.won && primaryFallenMonster && primaryFallenMonster.monsterRigSpecies && collapseDesc && (
                    <div className="mt-4 overflow-hidden rounded-xl border-2 border-[#4A2B13] bg-gradient-to-b from-[#3A2212] via-[#2C180B] to-[#1E1007] px-4 pt-2 pb-3 text-left shadow-inner">
                      <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-end">
                        <div className="relative flex shrink-0 items-end justify-center">
                          <MonsterVectorRig
                            species={primaryFallenMonster.monsterRigSpecies}
                            name={primaryFallenMonster.name}
                            element={primaryFallenMonster.element}
                            animState="dead"
                            hpRatio={0}
                            bodyParts={primaryFallenMonster.bodyParts}
                            starRank={primaryFallenMonster.starRank}
                            variantTier={primaryFallenMonster.variantTier}
                            finalRagdoll={primaryFallenMonster.finalRagdoll}
                            victoryShowcase
                            showHudTags={false}
                            size={144}
                          />
                        </div>
                        <div className="min-w-0 flex-1 pb-1 text-center sm:text-left">
                          <div className="text-[10px] font-bold tracking-wider text-[#FDE047] uppercase">
                            Monster Ditaklukkan
                          </div>
                          <div className="font-ns-title text-base font-bold text-[#FFF5DD]">
                            {primaryFallenMonster.name}
                          </div>
                          <div className="mt-0.5 text-xs font-bold text-[#FDBA74]">
                            {collapseDesc.title}
                          </div>
                          <div className="mt-0.5 text-[11px] leading-snug text-[#E8CFA5]">
                            {collapseDesc.detail}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {outcome.won &&
                    !primaryFallenMonster?.monsterRigSpecies &&
                    (() => {
                      const fallenClassic = units.find(
                        (u) => u.side === 'musuh' && Boolean(u.classicSpriteUrl)
                      );
                      if (!fallenClassic?.classicSpriteUrl) return null;
                      return (
                        <div className="mt-4 overflow-hidden rounded-xl border-2 border-[#4A2B13] bg-gradient-to-b from-[#3A2212] via-[#2C180B] to-[#1E1007] px-4 py-3 text-left shadow-inner">
                          <div className="flex flex-col items-center gap-3 sm:flex-row">
                            <div className="flex h-24 w-24 shrink-0 items-center justify-center">
                              <img
                                src={fallenClassic.classicSpriteUrl}
                                alt={fallenClassic.name}
                                className="h-full w-full object-contain opacity-85 grayscale-[25%]"
                                draggable={false}
                              />
                            </div>
                            <div className="min-w-0 flex-1 text-center sm:text-left">
                              <div className="text-[10px] font-bold tracking-wider text-[#FDE047] uppercase">
                                Bos Klasik Ninja Saga Ditaklukkan
                              </div>
                              <div className="font-ns-title text-base font-bold text-[#FFF5DD]">
                                {fallenClassic.name}
                              </div>
                              <div className="mt-0.5 text-xs text-[#E8CFA5]">
                                Perburuan ★{fallenClassic.starRank ?? 1} berhasil dituntaskan · Trofi &amp; material langka siap ditempa.
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                  {outcome.won && outcome.unlockedPetSpeciesId && (() => {
                    const unlockedPetSpec = PET_BY_ID[outcome.unlockedPetSpeciesId];
                    if (!unlockedPetSpec) return null;
                    return (
                      <div className="mt-3 overflow-hidden rounded-xl border-2 border-[#A855F7] bg-gradient-to-r from-[#2E1065] via-[#4C1D95] to-[#2E1065] px-4 py-3 text-left shadow-lg">
                        <div className="flex items-center gap-3">
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center">
                            <PetSprite
                              visualType={unlockedPetSpec.visualType}
                              primaryColor={unlockedPetSpec.primaryColor}
                              accentColor={unlockedPetSpec.accentColor}
                              spriteImageUrl={unlockedPetSpec.spriteImageUrl}
                              spriteChromaKey={unlockedPetSpec.spriteChromaKey}
                              facing="right"
                              animState="cast"
                              size={64}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-extrabold tracking-wider text-[#FDE047] uppercase">
                              Drop Spesial · Pet Klasik Terbuka!
                            </div>
                            <div className="font-ns-title text-base font-bold text-white">
                              {outcome.unlockedPetName ?? unlockedPetSpec.name}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#E9D5FF]">
                              Resmi bergabung ke koleksimu! Kunjungi menu Pet di Desa untuk mengatur &amp; mengaktifkan jurusnya.
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {outcome.won && outcome.unlockedAccessoryId && (() => {
                    const unlockedAcc = EQUIPMENT_BY_ID[outcome.unlockedAccessoryId];
                    if (!unlockedAcc) return null;
                    return (
                      <div className="mt-3 overflow-hidden rounded-xl border-2 border-[#FACC15] bg-gradient-to-r from-[#451A03] via-[#78350F] to-[#451A03] px-4 py-3 text-left shadow-lg">
                        <div className="flex items-center gap-3">
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border-2 border-[#FDE047] bg-gradient-to-b from-[#FFF6B8] via-[#F5C542] to-[#C88412] p-1">
                            <EquipmentItemIcon equipment={unlockedAcc} size={52} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-extrabold tracking-wider text-[#FDE047] uppercase">
                              Drop Langka Bos · Aksesori Punggung Terbuka!
                            </div>
                            <div className="font-ns-title text-base font-bold text-white">
                              {outcome.unlockedAccessoryName ?? unlockedAcc.name}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#FEF3C7]">
                              Back Item pusaka langsung masuk tas! Pasang lewat menu Profil atau Rumah Shinobi.
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {outcome.won && outcome.unlockedEquipmentId && (() => {
                    const unlockedEq = EQUIPMENT_BY_ID[outcome.unlockedEquipmentId];
                    if (!unlockedEq) return null;
                    const slotLabel =
                      unlockedEq.slot === 'badan'
                        ? 'Armor Bos'
                        : unlockedEq.slot === 'senjata'
                        ? 'Senjata Bos'
                        : 'Back Item Bos';
                    return (
                      <div className="mt-3 overflow-hidden rounded-xl border-2 border-[#FACC15] bg-gradient-to-r from-[#3B1D06] via-[#7C2D12] to-[#3B1D06] px-4 py-3 text-left shadow-lg">
                        <div className="flex items-center gap-3">
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border-2 border-[#FDE047] bg-gradient-to-b from-[#FFF6B8] via-[#F5C542] to-[#C88412] p-1">
                            <EquipmentItemIcon equipment={unlockedEq} size={52} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-extrabold tracking-wider text-[#FDE047] uppercase">
                              Drop Langka Bos · {slotLabel} Terbuka!
                            </div>
                            <div className="font-ns-title text-base font-bold text-white">
                              {outcome.unlockedEquipmentName ?? unlockedEq.name}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#FEF3C7]">
                              Perlengkapan Ninja Saga Klasik langsung masuk inventaris! Pasang di Profil atau Pandai Besi.
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {outcome.won && (
                    <div className="ns-parchment-card mt-4 space-y-2 rounded-xl p-4 text-left text-sm">
                      <div className="grid grid-cols-2 gap-2 font-mono-num font-bold">
                        <div className="text-[#16A34A]">
                          +<AnimatedCounter value={outcome.xpGained} suffix=" XP" />
                        </div>
                        <div className="text-[#B45309]">
                          +<AnimatedCounter value={outcome.goldGained} suffix=" Gold" />
                        </div>
                        <div className="text-[#0284C7]">
                          +<AnimatedCounter value={outcome.tpGained} suffix=" TP" />
                        </div>
                        {outcome.petXpGained > 0 && (
                          <div className="text-[#7E22CE]">
                            +<AnimatedCounter value={outcome.petXpGained} suffix=" XP Pet" />
                          </div>
                        )}
                        {outcome.arenaPointsGained > 0 && (
                          <div className="text-[#9A3412]">
                            +{outcome.arenaPointsGained} Poin Arena · +{outcome.trophiesGained} Trofi
                          </div>
                        )}
                        {(outcome.jiwaChakraGained ?? 0) > 0 && (
                          <div className="text-[#6B21A8]">
                            +{outcome.jiwaChakraGained} Jiwa Chakra
                          </div>
                        )}
                        {(outcome.scrollsGained ?? 0) > 0 && (
                          <div className="text-[#9333EA]">
                            +{outcome.scrollsGained} Gulungan Rahasia
                          </div>
                        )}
                      </div>

                      {outcome.dailyMissionBonusApplied && (
                        <div className="pt-1 text-xs font-extrabold text-[#B45309]">
                          Bonus Misi Harian Perdana (+50% XP, Gold &amp; TP) diterapkan!
                        </div>
                      )}
                      {outcome.towerFloorCleared && (
                        <div className="pt-1 text-xs font-extrabold text-[#B45309]">
                          Menara Abadi Lantai {outcome.towerFloorCleared} Ditaklukkan!
                        </div>
                      )}
                      {outcome.bossTierCleared && outcome.bossTierCleared >= 1 && (
                        <div className="pt-1 text-xs font-extrabold text-[#7E22CE]">
                          Perburuan ★{outcome.huntStarCleared ?? outcome.bossTierCleared} Selesai! Bintang ★{(outcome.huntStarCleared ?? outcome.bossTierCleared) + 1} Terbuka!
                          {outcome.hunterXpGained ? ` · +${outcome.hunterXpGained} HR XP` : ''}
                        </div>
                      )}
                      {outcome.hunterRankUpTo && (
                        <div className="pt-1 text-sm font-extrabold text-[#B45309]">
                          NAIK HUNTER RANK! Kini resmi HR {outcome.hunterRankUpTo}!
                        </div>
                      )}

                      {(outcome.lootDrops && outcome.lootDrops.length > 0) ? (
                        <div className="pt-2 border-t border-[#E2E8F0] text-left">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#475569]">
                            <span className="font-bold text-[#0F172A]">
                              Hasil Jarahan Dinamis ({outcome.lootDrops.length} Item)
                            </span>
                            {outcome.luckSnapshot && (
                              <span className="font-mono-num">
                                Keberuntungan {outcome.luckSnapshot.totalLuck} · {outcome.luckSnapshot.tierLabel}
                                {outcome.monsterClassLabel ? ` · ${outcome.monsterClassLabel}` : ''}
                              </span>
                            )}
                          </div>

                          {outcome.pityTriggered && (
                            <div className="mt-1 text-[11px] font-bold text-[#7E22CE]">
                              Jaminan Keberuntungan aktif — hasil Epik/Legendaris terjamin pada perburuan ini.
                            </div>
                          )}

                          <div className="mt-2 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0] bg-white">
                            {outcome.lootDrops.map((drop, dIdx) => {
                              const rMeta = RARITY_META[drop.rarity];
                              const matDef = drop.kind === 'material' ? MATERIAL_BY_ID[drop.itemId] : undefined;
                              const sourceText =
                                drop.sourceTag === 'pecah_bagian'
                                  ? `Pecah: ${drop.partName ?? 'Bagian Tubuh'}`
                                  : drop.sourceTag === 'bonus_keberuntungan'
                                  ? 'Bonus Keberuntungan'
                                  : 'Tabel Kelangkaan';
                              return (
                                <div
                                  key={`${drop.itemId}_${drop.sourceTag}_${dIdx}`}
                                  className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                                >
                                  <div className="flex min-w-0 items-center gap-2">
                                    {drop.kind === 'material' && (
                                      <MaterialItemIcon
                                        material={matDef}
                                        color={drop.color}
                                        size={24}
                                      />
                                    )}
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-x-2">
                                        <span
                                          className="font-extrabold"
                                          style={{ color: rMeta.textColor }}
                                        >
                                          {drop.name}
                                        </span>
                                        <span
                                          className="text-[11px] font-bold"
                                          style={{ color: rMeta.accentColor }}
                                        >
                                          {rMeta.label}
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-[#64748B]">
                                        {sourceText}
                                      </div>
                                    </div>
                                  </div>
                                  <span className="font-mono-num shrink-0 font-extrabold text-[#0F172A]">
                                    x{drop.count}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : outcome.droppedMaterials.length > 0 ? (
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-[#E2E8F0] text-xs font-bold text-[#9A3412]">
                          <span>Drop Material:</span>
                          {outcome.droppedMaterials.map((d) => {
                            const mat = MATERIAL_BY_ID[d.materialId];
                            return (
                              <span
                                key={d.materialId}
                                className="inline-flex items-center gap-1.5 rounded-md border border-[#F5D6A3] bg-[#FFFBEB] px-2 py-0.5"
                              >
                                <MaterialItemIcon material={mat} size={18} />
                                <span>
                                  {d.count}x {mat?.name ?? d.materialId}
                                </span>
                              </span>
                            );
                          })}
                        </div>
                      ) : null}

                      {(outcome.partsBrokenCount ?? 0) > 0 && (
                        <div className="rounded-lg border border-[#F59E0B]/50 bg-[#FEF3C7] px-3 py-1.5 text-xs font-extrabold text-[#92400E]">
                          Bagian Monster Pecah ({outcome.partsBrokenCount}):{' '}
                          {(outcome.brokenPartNames ?? []).join(', ')} · Drop Unik Bagian Terpicu!
                        </div>
                      )}

                      {outcome.levelsGained > 0 && (
                        <div className="pt-1 text-sm font-extrabold text-[#DC2626]">
                          NAIK LEVEL! (+{outcome.levelsGained} Level &amp; +{outcome.levelsGained * 3} Poin Atribut)
                        </div>
                      )}
                      {outcome.petLevelsGained > 0 && (
                        <div className="text-xs font-bold text-[#7E22CE]">
                          Pet naik +{outcome.petLevelsGained} Level!
                          {outcome.petEvolvedNow ? ' Pet BEREVOLUSI ke Tahap 2!' : ''}
                        </div>
                      )}
                      {outcome.examStageCleared && (
                        <div className="text-sm font-extrabold text-[#16A34A]">
                          Babak {outcome.examStageCleared} Ujian Lulus!
                        </div>
                      )}
                      {outcome.examPromotedTo && (
                        <div className="text-base font-extrabold text-[#B45309]">
                          SELAMAT! Kamu resmi naik pangkat menjadi {outcome.examPromotedTo}!
                        </div>
                      )}
                      {outcome.storyChapterCleared && (
                        <div className="rounded-lg border border-[#D97706]/55 bg-[#FEF3C7] px-3 py-2 text-left text-xs font-extrabold text-[#92400E]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-black text-[#78350F]">
                              Kisah Tuntas: {outcome.storyChapterCleared}
                            </span>
                            {outcome.storyGrade && (
                              <span className="font-mono-num text-sm font-black text-[#B45309]">
                                Mastery Rank {outcome.storyGrade}
                              </span>
                            )}
                          </div>
                          {(outcome.storyDifficulty || (outcome.storyContractsCount ?? 0) > 0) && (
                            <div className="mt-0.5 font-mono-num text-[11px] font-bold text-[#9A3412]">
                              Tingkat:{' '}
                              {outcome.storyDifficulty === 'legenda'
                                ? 'Legenda Kage'
                                : outcome.storyDifficulty === 'veteran'
                                ? 'Veteran'
                                : 'Normal'}
                              {(outcome.storyContractsCount ?? 0) > 0
                                ? ` · ${outcome.storyContractsCount} Kontrak Tantangan Aktif`
                                : ''}
                            </div>
                          )}
                        </div>
                      )}
                      {outcome.storyEndingUnlocked && (
                        <div className="rounded-lg border border-[#7C3AED]/60 bg-[#F3E8FF] px-3 py-2 text-xs font-extrabold text-[#581C87]">
                          Ending Babak IV Terbuka:{' '}
                          {outcome.storyEndingUnlocked === 'pelindung'
                            ? 'Fajar Desa Damai (Pelindung Desa)'
                            : outcome.storyEndingUnlocked === 'bayangan'
                            ? 'Penguasa Balik Tirai (Taktisi Bayangan)'
                            : 'Kaisar Pemburu Rimba (Penakluk Rimba)'}
                          !
                        </div>
                      )}
                      {outcome.unlockedStoryTitleNames && outcome.unlockedStoryTitleNames.length > 0 && (
                        <div className="rounded-lg border border-[#15803D]/55 bg-[#DCFCE7] px-3 py-2 text-xs font-extrabold text-[#14532D]">
                          Gelar Permanen Baru Terbuka:{' '}
                          {outcome.unlockedStoryTitleNames.join(', ')} (Bonus stat pasif aktif permanen!)
                        </div>
                      )}
                      {(outcome.kageCrownedNow || outcome.kageCandidateUnlockedNow) && (
                        <div className="rounded-lg border border-[#B91C1C]/60 bg-[#FEE2E2] px-3 py-2 text-sm font-black text-[#991B1B]">
                          DINOBATKAN SEBAGAI KAGE DESA PEMBURU! Babak IV Pascakage &amp; Kuil Prestige Kage kini terbuka!
                        </div>
                      )}
                    </div>
                  )}

                  {autoRepeat && outcome.won && repeatCountdown !== null ? (
                    <div className="mt-5 space-y-2">
                      <div className="font-mono-num text-xs font-bold text-[#16A34A]">
                        Auto-Repeat aktif · Menang {farmStats.wins}x (+{farmStats.xp} XP, +{farmStats.gold} Gold) · Mulai ulang dalam {repeatCountdown}d...
                      </div>
                      <SakugaButton
                        variant="cedar"
                        onClick={() => {
                          soundFx.playToggle(false);
                          setAutoRepeat(false);
                        }}
                      >
                        Hentikan Auto-Repeat
                      </SakugaButton>
                    </div>
                  ) : (
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      {outcome.won &&
                        config.source.type === 'tower' &&
                        onAdvanceTowerFloor && (
                          <ImpactButton
                            theme="api"
                            onClick={() => {
                              soundFx.playScrollOpen();
                              if (config.source.type === 'tower') {
                                onAdvanceTowerFloor(config.source.floor + 1);
                              }
                            }}
                          >
                            Lanjut Lantai {config.source.floor + 1}
                          </ImpactButton>
                        )}
                      {config.canAutoRepeat && (
                        <SakugaButton
                          variant="cedar"
                          onClick={() => {
                            soundFx.playScrollOpen();
                            setBattleSeed((s) => s + 1);
                          }}
                        >
                          Bertarung Lagi
                        </SakugaButton>
                      )}
                      <ImpactButton
                        theme="emas"
                        onClick={() => {
                          soundFx.playModalClose();
                          onExitBattle();
                        }}
                      >
                        Kembali ke Desa
                      </ImpactButton>
                    </div>
                  )}
                    </div>
                  </div>
                </div>
              </div>
              );
            })()}
          </div>
        </ScreenShake>

        {/* CLASSIC NINJA SAGA WALNUT WOOD BOTTOM ACTION + 8-SLOT RIVETED STEEL JUTSU DOCK */}
        <div className="ns-wood-dock relative border-t-[3px] border-[#1A0F07] px-3 py-2.5 text-[#FFF7E6]">
          {/* Compact Parchment Item Drawer Popover (when toggled) */}
          {itemDrawerOpen && config.allowItems && (
            <div className="ns-recessed-box mb-2.5 rounded-xl p-2.5 shadow-xl">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-ns-title ns-outline-sm font-bold text-[#FFE56B]">
                  Gunakan Ramuan atau Gulungan
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playModalClose();
                    setItemDrawerOpen(false);
                  }}
                  className="font-extrabold text-[#FFF5DD] hover:text-[#FFE56B] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                {CONSUMABLE_CATALOG.map((item) => {
                  const qty = profile.consumables[item.id] ?? 0;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!isPlayerTurn || qty <= 0}
                      onClick={() => performUseItem(item.id)}
                      className="ns-parchment-card flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-bold hover:brightness-105 disabled:opacity-45 cursor-pointer"
                    >
                      <span className="truncate text-[#241308]">{item.name}</span>
                      <span className="font-mono-num font-extrabold text-[#9A3412] shrink-0 ml-2">
                        x{qty}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Classic Warm Parchment Info Strip: Hovered Jutsu / Pet Skill Tooltip OR Latest Combat Log */}
          <div className="ns-parchment-card mb-2.5 flex min-h-[38px] items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-xs">
            {hoveredPetSkill && activePetSpecies ? (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <ElementEmblem category={activePetSpecies.element} size={20} />
                  <span className="font-ns-title font-bold text-[#4C1D95] whitespace-nowrap">
                    {hoveredPetSkill.name}
                  </span>
                  <span className="hidden truncate text-[#55341C] sm:inline">
                    — {hoveredPetSkill.description}
                  </span>
                </div>
                <div className="font-mono-num text-[11px] font-extrabold text-[#6B21A8] whitespace-nowrap shrink-0">
                  CD {hoveredPetSkill.cooldown}t
                  {hoveredPetSkill.damageMultiplier > 0
                    ? ` · ${Math.round(hoveredPetSkill.damageMultiplier * 100)}% ATK Pet`
                    : hoveredPetSkill.healPercent
                    ? ` · Pulih ${hoveredPetSkill.healPercent}% HP`
                    : ''}
                </div>
              </>
            ) : hoveredJutsu ? (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <ElementEmblem
                    category={hoveredJutsu.isKinjutsu ? 'kinjutsu' : hoveredJutsu.category}
                    size={20}
                  />
                  <span className="font-ns-title font-bold text-[#1A0F07] whitespace-nowrap">
                    {hoveredJutsu.name}
                  </span>
                  {hoveredJutsu.isKinjutsu && (
                    <span className="font-bold text-[#7E22CE] whitespace-nowrap">· Kinjutsu</span>
                  )}
                  <span className="hidden truncate text-[#55341C] sm:inline">
                    — {hoveredJutsu.description}
                  </span>
                </div>
                <div className="font-mono-num text-[11px] font-extrabold text-[#991B1B] whitespace-nowrap shrink-0">
                  {getEffectiveJutsuCpCost(playerUnit, hoveredJutsu)} CP · CD {hoveredJutsu.cooldown}t
                  {hoveredJutsu.damageMultiplier > 0
                    ? ` · ${Math.round(hoveredJutsu.damageMultiplier * 100)}% ATK`
                    : ''}
                </div>
              </>
            ) : (
              <>
                <div className="truncate font-extrabold text-[#1A0F07]">{logs[0]}</div>
                {logs[1] && (
                  <div className="hidden max-w-[38%] truncate font-semibold text-[#5C3A21] md:block">
                    {logs[1]}
                  </div>
                )}
              </>
            )}
          </div>

          {autoBattle && !outcome ? (
            <div className="ns-recessed-dark flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold text-[#FFF5DD]">
              <span>
                Mode Auto-Battle sedang mengendalikan {profile.name} secara otomatis.
              </span>
              <SakugaButton variant="cedar" size="sm" onClick={() => toggleAuto(true)}>
                Ambil Alih Manual
              </SakugaButton>
            </div>
          ) : isPetTurn && petUnit && activePetSpecies ? (
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="flex items-center gap-2 rounded-lg border border-[#7E22CE]/60 bg-[#2E1065]/90 px-2.5 py-1.5">
                  <div className="h-9 w-9 shrink-0 flex items-center justify-center">
                    <PetSprite
                      visualType={activePetSpecies.visualType}
                      primaryColor={activePetSpecies.primaryColor}
                      accentColor={activePetSpecies.accentColor}
                      spriteImageUrl={activePetSpecies.spriteImageUrl}
                      spriteChromaKey={activePetSpecies.spriteChromaKey}
                      facing="right"
                      size={36}
                    />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#FDE047]">
                      Giliran Pet
                    </div>
                    <div className="font-ns-title text-xs font-bold text-white whitespace-nowrap">
                      {petUnit.name} · Lv.{petUnit.petLevel ?? 1}
                    </div>
                  </div>
                </div>

                <ImpactButton
                  theme={activePetSpecies.element}
                  disabled={!selectedTargetUid}
                  onClick={() => {
                    setHoveredPetSkill(null);
                    if (selectedTargetUid) performBasicAttack(petUnit.uid, selectedTargetUid);
                  }}
                  className="h-12 !px-3.5 text-xs whitespace-nowrap"
                >
                  <Swords className="h-4 w-4" />
                  Serang Pet
                </ImpactButton>

                <SakugaButton
                  variant="cedar"
                  size="sm"
                  onClick={() => {
                    soundFx.playToggle(false);
                    setHoveredPetSkill(null);
                    setManualPetControl(false);
                  }}
                  className="h-12 !px-3 text-xs whitespace-nowrap"
                >
                  Serahkan Auto
                </SakugaButton>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:flex-1 lg:max-w-[640px]">
                {activePetSpecies.skills.map((skill) => {
                  const locked = (petUnit.petLevel ?? 1) < skill.unlockLevel;
                  const cd = petUnit.cooldowns[skill.id] ?? 0;
                  const disabled = locked || cd > 0;
                  const targetTag =
                    skill.target === 'pemilik'
                      ? 'Pemilik'
                      : skill.target === 'semua_musuh'
                      ? 'Semua'
                      : '1 Musuh';
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      disabled={disabled}
                      onMouseEnter={() => setHoveredPetSkill(skill)}
                      onMouseLeave={() => setHoveredPetSkill(null)}
                      onFocus={() => setHoveredPetSkill(skill)}
                      onBlur={() => setHoveredPetSkill(null)}
                      onClick={() => {
                        setHoveredPetSkill(null);
                        performPetSkill(petUnit, skill);
                      }}
                      className={`relative flex flex-col justify-between rounded-lg border-2 px-2.5 py-1.5 text-left transition-all ${
                        disabled
                          ? 'border-[#3E2414] bg-[#241309]/80 text-[#9B826B] opacity-65 cursor-not-allowed'
                          : 'border-[#A855F7] bg-gradient-to-b from-[#4C1D95] to-[#2E1065] text-[#FFF5DD] hover:brightness-115 active:scale-[0.98] cursor-pointer shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate font-ns-title text-[11px] font-bold">
                          {skill.name}
                        </span>
                        <ElementEmblem category={activePetSpecies.element} size={15} />
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-1 text-[10px] font-mono-num">
                        <span className={disabled ? 'text-[#9B826B]' : 'text-[#E9D5FF]'}>
                          {targetTag}
                          {skill.damageMultiplier > 0
                            ? ` · ${Math.round(skill.damageMultiplier * 100)}%`
                            : skill.healPercent
                            ? ` · +${skill.healPercent}%`
                            : ''}
                        </span>
                        <span className="font-extrabold text-[#FDE047]">
                          {locked
                            ? `Lv.${skill.unlockLevel}`
                            : cd > 0
                            ? `CD ${cd}t`
                            : 'SIAP'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
              {/* Left Classic Ninja Saga Beveled Action Controls */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <ImpactButton
                  theme={profile.primaryElement}
                  disabled={!isPlayerTurn || !selectedTargetUid}
                  onClick={() =>
                    selectedTargetUid && performBasicAttack('player', selectedTargetUid)
                  }
                  className="h-12 !px-3.5 text-xs whitespace-nowrap"
                >
                  <Swords className="h-4 w-4" />
                  Serang
                </ImpactButton>

                <SakugaButton
                  variant="primary"
                  disabled={!isPlayerTurn}
                  sparkOnClick
                  sparkTheme="air"
                  onClick={() => performChargeCp('player')}
                  className="h-12 !px-3 text-xs !bg-gradient-to-b !from-[#49B9FF] !via-[#1C7CD6] !to-[#104D94] whitespace-nowrap"
                >
                  <Zap className="h-4 w-4" />
                  Isi CP
                </SakugaButton>

                {config.allowItems && (
                  <SakugaButton
                    variant="cedar"
                    disabled={!isPlayerTurn}
                    onClick={() => {
                      soundFx.playTabSwitch();
                      setItemDrawerOpen((v) => !v);
                    }}
                    className={`h-12 !px-3 text-xs whitespace-nowrap ${
                      itemDrawerOpen ? 'ring-2 ring-[#FDE047]' : ''
                    }`}
                  >
                    <Package className="h-4 w-4" />
                    Item
                  </SakugaButton>
                )}

                <SakugaButton
                  variant="cedar"
                  disabled={!isPlayerTurn}
                  onClick={() => {
                    soundFx.playModalClose();
                    onExitBattle();
                  }}
                  className="h-12 !px-3 text-xs hover:!brightness-110 whitespace-nowrap"
                >
                  <Flag className="h-3.5 w-3.5 text-[#FCA5A5]" />
                  Kabur
                </SakugaButton>
              </div>

              {/* Right Permanent 8-Slot Riveted Steel-Framed Jutsu Hotbar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:justify-end">
                <div className="mr-1 hidden items-center gap-1 font-ns-title ns-outline-sm text-[11px] font-bold uppercase tracking-wider text-[#FFE56B] xl:flex">
                  <Sparkles className="h-3.5 w-3.5" />
                  Jurus
                </div>
                {Array.from({ length: 8 }).map((_, slotIdx) => {
                  const jid = playerUnit?.jutsuIds[slotIdx];
                  const j = jid ? JUTSU_BY_ID[jid] : undefined;

                  if (!j || !playerUnit) {
                    return (
                      <div
                        key={`empty_slot_${slotIdx}`}
                        aria-hidden="true"
                        className="ns-steel-slot relative flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-[5px] opacity-75"
                      >
                        <svg viewBox="0 0 40 40" className="h-full w-full opacity-55">
                          <path
                            d="M6 6L34 34M34 6L6 34"
                            stroke="#190C05"
                            strokeWidth="6"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    );
                  }

                  const cd = playerUnit.cooldowns[j.id] ?? 0;
                  const effectiveCp = getEffectiveJutsuCpCost(playerUnit, j);
                  const notEnoughCp = playerUnit.cp < effectiveCp;
                  const disabled = !isPlayerTurn || cd > 0 || notEnoughCp;
                  const elemAccent = j.isKinjutsu
                    ? '#FACC15'
                    : j.category === 'taijutsu'
                    ? '#FB7185'
                    : j.category === 'genjutsu'
                    ? '#C084FC'
                    : j.category === 'bloodline'
                    ? '#A855F7'
                    : ELEMENT_INFO[j.category].color;

                  return (
                    <button
                      key={j.id}
                      type="button"
                      disabled={disabled}
                      onMouseEnter={() => setHoveredJutsu(j)}
                      onFocus={() => setHoveredJutsu(j)}
                      onMouseLeave={() =>
                        setHoveredJutsu((curr) => (curr?.id === j.id ? null : curr))
                      }
                      onClick={() => {
                        setHoveredJutsu(null);
                        setItemDrawerOpen(false);
                        performJutsu('player', j, selectedTargetUid ?? undefined);
                      }}
                      title={`${j.name} (${effectiveCp} CP)`}
                      className={`ns-steel-slot group relative flex h-[56px] w-[56px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-[5px] p-0.5 transition-all cursor-pointer disabled:cursor-not-allowed ${
                        j.isKinjutsu
                          ? 'ring-2 ring-[#FDE047] hover:scale-105'
                          : j.category === 'genjutsu'
                          ? 'ring-1 ring-[#C084FC] hover:ring-2 hover:ring-[#FDE047] hover:scale-105'
                          : 'hover:ring-2 hover:ring-[#FDE047] hover:scale-105'
                      } ${disabled ? 'opacity-55 grayscale-[0.45]' : ''}`}
                    >
                      <SkillIcon
                        skillId={j.skillAssetId}
                        category={j.category}
                        size={46}
                        accentColor={elemAccent}
                        alt={j.name}
                        className="!rounded-[3px] !border-0"
                      />

                      {/* Corner Element / Genjutsu / Kinjutsu Emblem */}
                      <div className="pointer-events-none absolute left-0.5 top-0.5">
                        <ElementEmblem
                          category={j.isKinjutsu ? 'kinjutsu' : j.category}
                          size={14}
                        />
                      </div>

                      {/* Bottom CP Cost Tag */}
                      <div
                        className={`pointer-events-none absolute inset-x-0 bottom-0 bg-[#1A0F07]/88 py-[1px] text-center font-mono-num text-[9px] font-extrabold ${
                          notEnoughCp ? 'text-[#FCA5A5]' : 'text-[#87D8FF]'
                        }`}
                      >
                        {effectiveCp} CP
                      </div>

                      {/* Cooldown Dark Wood Overlay */}
                      {cd > 0 && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#1A0F07]/82 font-mono-num ns-outline-sm text-base font-extrabold text-[#FFE56B]">
                          {cd}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};
