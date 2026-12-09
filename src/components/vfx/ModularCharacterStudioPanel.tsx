import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_APPEARANCE } from '../../game/customization';
import { soundFx } from '../../game/sound';
import {
  BASE_ANIMATION_LIST,
  BaseAnimationController,
  mapBaseStateToRigAction,
  type BaseAnimationState,
} from '../../character/animation/BaseAnimationController';
import {
  BODY_TEMPLATE_METADATA,
  LAYER_DISPLAY_LABELS,
  getWeaponGripConfig,
  type BodyTemplateKey,
  type CharacterFacing,
  type DynamicRenderLayerId,
  type ModularCharacterConfig,
  type RigDebugOptions,
  type RigDebugSnapshot,
} from '../../character/core/ModularCharacterFramework';
import {
  SKILL_ANIMATION_LIST,
  SkillAnimationController,
  type SkillPlaybackSample,
} from '../../skills/SkillAnimationController';
import type { RigBonePose } from '../../game/KimetsuRig2DEngine';
import type {
  AppearanceConfig,
  ArmorStyleType,
  BackVisualStyle,
  ElementType,
  Gender,
  HeadgearType,
  WeaponVisualStyle,
} from '../../game/types';
import type { ShinobiSheetAction } from '../../game/shinobiSpritesheetEngine';
import { ShinobiSprite, ShinobiSpritesheetStripPreview } from '../sprites/ShinobiSprite';

type StageMode = 'player_right' | 'enemy_left' | 'combat_duel';

interface BodyPresetOption {
  id: BodyTemplateKey;
  label: string;
  armorStyle: ArmorStyleType;
  genderHint?: Gender;
  primary: string;
  accent: string;
}

const BODY_TEMPLATE_PRESETS: readonly BodyPresetOption[] = [
  {
    id: 'genin_tactical',
    label: '1. Genin Taktis',
    armorStyle: 'standar',
    genderHint: 'pria',
    primary: '#36454F',
    accent: '#D97706',
  },
  {
    id: 'haori_coat',
    label: '2. Haori Kage',
    armorStyle: 'jubah_kage',
    primary: '#F1F5F9',
    accent: '#DC2626',
  },
  {
    id: 'anbu_stealth',
    label: '3. Zirah ANBU',
    armorStyle: 'jubah_anbu',
    primary: '#334155',
    accent: '#DC2626',
  },
  {
    id: 'samurai_armor',
    label: '4. Zirah Samurai',
    armorStyle: 'zirah_samurai',
    primary: '#991B1B',
    accent: '#F59E0B',
  },
  {
    id: 'akatsuki_cloak',
    label: '5. Jubah Akatsuki',
    armorStyle: 'jubah_akatsuki',
    primary: '#18181B',
    accent: '#DC2626',
  },
  {
    id: 'kunoichi_tactical',
    label: '6. Tunik Kunoichi',
    armorStyle: 'standar',
    genderHint: 'wanita',
    primary: '#475569',
    accent: '#E11D48',
  },
];

const WEAPON_OPTIONS: readonly { id: WeaponVisualStyle; label: string }[] = [
  { id: 'katana', label: 'Katana' },
  { id: 'kunai', label: 'Kunai' },
  { id: 'belati_ganda', label: 'Belati Ganda' },
  { id: 'katana_ganda', label: 'Katana Ganda' },
  { id: 'pedang_besar', label: 'Pedang Besar' },
  { id: 'tombak_naga', label: 'Tombak Naga' },
  { id: 'kipas_raksasa', label: 'Kipas Raksasa' },
  { id: 'cakar_besi', label: 'Cakar Besi' },
  { id: 'shuriken_fuma', label: 'Shuriken Fuma' },
  { id: 'pedang_api', label: 'Pedang Api' },
  { id: 'pedang_petir', label: 'Pedang Petir' },
  { id: 'tongkat_bo', label: 'Tongkat Bo' },
];

const BACK_OPTIONS: readonly { id: BackVisualStyle; label: string }[] = [
  { id: 'tidak_ada', label: 'Tanpa' },
  { id: 'gulungan', label: 'Gulungan' },
  { id: 'pedang_punggung', label: 'Pedang Punggung' },
  { id: 'jubah_angin', label: 'Jubah Angin' },
  { id: 'sayap_api', label: 'Sayap Api' },
  { id: 'cincin_petir', label: 'Cincin Petir' },
  { id: 'sayap_gagak', label: 'Sayap Gagak' },
  { id: 'ekor_kitsune', label: 'Ekor Kitsune' },
  { id: 'labu_pasir', label: 'Labu Pasir' },
];

const HEADGEAR_OPTIONS: readonly { id: HeadgearType; label: string }[] = [
  { id: 'tidak_ada', label: 'Tanpa' },
  { id: 'topi_ronin', label: 'Topi Ronin' },
  { id: 'topeng_anbu', label: 'Topeng ANBU' },
  { id: 'helm_samurai', label: 'Helm Samurai' },
  { id: 'tanduk_oni', label: 'Tanduk Oni' },
  { id: 'topi_kage', label: 'Topi Kage' },
];

const COLOR_DYE_PRESETS: readonly { label: string; primary: string; accent: string }[] = [
  { label: 'Baja Shinobi', primary: '#36454F', accent: '#D97706' },
  { label: 'Merah Crimson', primary: '#991B1B', accent: '#FACC15' },
  { label: 'Biru Samudra', primary: '#1E3A8A', accent: '#38BDF8' },
  { label: 'Hijau Rimba', primary: '#065F46', accent: '#F59E0B' },
  { label: 'Putih Kage', primary: '#F1F5F9', accent: '#DC2626' },
  { label: 'Obsidian', primary: '#18181B', accent: '#EF4444' },
];

const ENEMY_DUEL_APPEARANCE: AppearanceConfig = {
  ...DEFAULT_APPEARANCE,
  gender: 'pria',
  hairStyle: 4,
  hairColor: '#1E1B2E',
  faceStyle: 2,
  eyeColor: '#EF4444',
  headbandStyle: 'dahi',
  headbandColor: '#7F1D1D',
  headgear: 'topeng_anbu',
  armorStyle: 'jubah_akatsuki',
};

export const ModularCharacterStudioPanel: React.FC = () => {
  // Stage & playback state
  const [stageMode, setStageMode] = useState<StageMode>('player_right');
  const [baseState, setBaseState] = useState<BaseAnimationState>('idle');
  const [isPlaying, setIsPlaying] = useState(true);
  const [scrubNormT, setScrubNormT] = useState(0);

  // 4 Primary Modular Slots
  const [gender, setGender] = useState<Gender>('pria');
  const [hairStyle, setHairStyle] = useState<number>(DEFAULT_APPEARANCE.hairStyle);
  const [faceStyle, setFaceStyle] = useState<number>(DEFAULT_APPEARANCE.faceStyle ?? 0);
  const [headgear, setHeadgear] = useState<HeadgearType>('tidak_ada');
  const [bodyPresetId, setBodyPresetId] = useState<BodyTemplateKey>('genin_tactical');
  const [outfitPrimary, setOutfitPrimary] = useState<string>('#36454F');
  const [outfitAccent, setOutfitAccent] = useState<string>('#D97706');
  const [weaponStyle, setWeaponStyle] = useState<WeaponVisualStyle>('katana');
  const [backStyle, setBackStyle] = useState<BackVisualStyle>('gulungan');
  const [element, setElement] = useState<ElementType>('api');

  // Independent Skill Animation Controller state
  const [selectedSkillId, setSelectedSkillId] = useState<string>(SKILL_ANIMATION_LIST[0].skillId);
  const [skillSample, setSkillSample] = useState<SkillPlaybackSample | null>(null);

  // Combat Prototype Duel state (Enemy reaction sync!)
  const [enemyState, setEnemyState] = useState<ShinobiSheetAction>('idle');
  const [enemyHitFlash, setEnemyHitFlash] = useState(false);
  const [duelImpactFlash, setDuelImpactFlash] = useState(false);
  const [duelLog, setDuelLog] = useState<string>(
    'Siap Uji: Pemain (Kanan 3/4) vs Musuh (Kiri 3/4). Picu Serangan Dasar atau Jurus!'
  );

  // Visual Rig Debugger toggles & live telemetry snapshot
  const [debugOptions, setDebugOptions] = useState<RigDebugOptions>({
    showBones: false,
    showPivots: false,
    showAttachments: false,
    showBounds: false,
    showLabels: true,
  });
  const [debugSnapshot, setDebugSnapshot] = useState<RigDebugSnapshot | null>(null);
  const [showJsonConfig, setShowJsonConfig] = useState(false);
  const [showAtlasStrip, setShowAtlasStrip] = useState(false);

  // Controllers (strict separation: BaseAnimationController vs SkillAnimationController!)
  const baseCtrlRef = useRef<BaseAnimationController>(new BaseAnimationController('idle', 0));
  const skillCtrlRef = useRef<SkillAnimationController>(new SkillAnimationController());
  const [overridePose, setOverridePose] = useState<RigBonePose | null>(null);
  const enemyTimersRef = useRef<number[]>([]);

  const activeBodyPreset = useMemo(
    () => BODY_TEMPLATE_PRESETS.find((p) => p.id === bodyPresetId) ?? BODY_TEMPLATE_PRESETS[0],
    [bodyPresetId]
  );

  const appearance: AppearanceConfig = useMemo(
    () => ({
      ...DEFAULT_APPEARANCE,
      gender,
      hairStyle,
      faceStyle,
      headgear,
      armorStyle: activeBodyPreset.armorStyle,
      outfitPrimaryColor: outfitPrimary,
      outfitAccentColor: outfitAccent,
    }),
    [gender, hairStyle, faceStyle, headgear, activeBodyPreset, outfitPrimary, outfitAccent]
  );

  const facing: CharacterFacing = stageMode === 'enemy_left' ? 'left' : 'right';
  const gripConfig = useMemo(() => getWeaponGripConfig(weaponStyle), [weaponStyle]);

  const jsonConfig: ModularCharacterConfig = useMemo(
    () => ({
      characterId: stageMode === 'enemy_left' ? 'enemy_shinobi_01' : 'hero_shinobi_01',
      facing,
      rigType: 'hybrid',
      element,
      equipment: {
        head: {
          gender,
          skinColor: appearance.skinColor,
          faceStyle,
          eyeColor: appearance.eyeColor ?? '#1E293B',
          hairStyle,
          hairColor: appearance.hairColor,
          faceAccessory: appearance.faceAccessory ?? 'tidak_ada',
          headbandStyle: appearance.headbandStyle ?? 'dahi',
          headbandColor: appearance.headbandColor,
          headgear,
        },
        body: {
          templateId: bodyPresetId,
          armorStyle: activeBodyPreset.armorStyle,
          primaryColor: outfitPrimary,
          accentColor: outfitAccent,
        },
        palmWeapon: {
          weaponStyle,
        },
        backItem: {
          backStyle,
        },
      },
      animation: {
        current: skillSample ? `skill:${skillSample.skillId}:${skillSample.stage}` : baseState,
        skillId: skillSample?.skillId ?? null,
      },
    }),
    [
      stageMode,
      facing,
      element,
      gender,
      appearance,
      faceStyle,
      hairStyle,
      headgear,
      bodyPresetId,
      activeBodyPreset,
      outfitPrimary,
      outfitAccent,
      weaponStyle,
      backStyle,
      skillSample,
      baseState,
    ]
  );

  const clearEnemyTimers = useCallback(() => {
    for (const id of enemyTimersRef.current) {
      window.clearTimeout(id);
    }
    enemyTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearEnemyTimers();
  }, [clearEnemyTimers]);

  // Synchronize BaseAnimationController state changes
  const selectBaseAnimation = useCallback((next: BaseAnimationState) => {
    soundFx.playClick();
    skillCtrlRef.current.cancel();
    setSkillSample(null);
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    baseCtrlRef.current.setState(next, now, 0.14);
    setBaseState(next);
    setScrubNormT(0);
    setIsPlaying(true);

    if (next === 'basic_attack') {
      soundFx.playSlash();
    }
  }, []);

  // Trigger Independent Multi-Stage Skill Animation (and Enemy Duel reaction!)
  const triggerSelectedSkill = useCallback(
    (skillIdOverride?: string) => {
      const sid = skillIdOverride ?? selectedSkillId;
      soundFx.playJutsu(element);
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const def = skillCtrlRef.current.triggerSkill(sid, now);
      if (!def) return;
      setSelectedSkillId(def.skillId);
      setIsPlaying(true);
      setElement(def.element);
      setDuelLog(`Skill Aktif: ${def.name} · (${def.animationSequence.join(' → ')})`);

      clearEnemyTimers();
      if (stageMode === 'combat_duel') {
        // Compute exact hit trigger time from data-driven stage durations
        let hitDelayMs = 350;
        let acc = 0;
        for (const st of def.stages) {
          if (st.triggersHit) {
            hitDelayMs = Math.round(acc * 1000);
            break;
          }
          acc += st.durationSec;
        }
        const tHit = window.setTimeout(() => {
          soundFx.playCrit();
          setEnemyState('hit');
          setEnemyHitFlash(true);
          setDuelImpactFlash(true);
          setDuelLog(`DAMPAK! ${def.name} mengenai Musuh → Target Reaction: Hit Recoil`);
          const tFlash = window.setTimeout(() => {
            setEnemyHitFlash(false);
            setDuelImpactFlash(false);
          }, 150);
          const tRecover = window.setTimeout(() => {
            setEnemyState('idle');
            setDuelLog('Skill selesai → Pemain & Musuh kembali ke Idle.');
          }, 560);
          enemyTimersRef.current.push(tFlash, tRecover);
        }, hitDelayMs);
        enemyTimersRef.current.push(tHit);
      }
    },
    [selectedSkillId, element, stageMode, clearEnemyTimers]
  );

  // Trigger Basic Attack in Duel Prototype (with synchronized enemy recoil & return to idle)
  const triggerDuelBasicAttack = useCallback(() => {
    selectBaseAnimation('basic_attack');
    setDuelLog(`Serangan Dasar (${gripConfig.label} · ${gripConfig.basicAttackStyle})!`);
    clearEnemyTimers();
    const tHit = window.setTimeout(() => {
      soundFx.playSlash();
      setEnemyState('hit');
      setEnemyHitFlash(true);
      const tFlash = window.setTimeout(() => setEnemyHitFlash(false), 120);
      const tRecover = window.setTimeout(() => {
        setEnemyState('idle');
        setBaseState('idle');
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        baseCtrlRef.current.setState('idle', now, 0.16);
        setDuelLog('Serangan selesai → Transisi halus kembali ke Idle.');
      }, 480);
      enemyTimersRef.current.push(tFlash, tRecover);
    }, 200);
    enemyTimersRef.current.push(tHit);
  }, [selectBaseAnimation, gripConfig, clearEnemyTimers]);

  // Unified 60fps controller loop driving SkillAnimationController OR BaseAnimationController (walk / scrub / pause)
  useEffect(() => {
    let rafId = 0;
    const tick = (nowMs: number) => {
      if (skillCtrlRef.current.isPlaying()) {
        const sample = skillCtrlRef.current.step(nowMs, 1);
        if (sample) {
          setSkillSample(sample);
          setOverridePose(sample.pose);
        } else {
          setSkillSample(null);
          setOverridePose(null);
          baseCtrlRef.current.setState('idle', nowMs, 0.18);
          setBaseState('idle');
        }
      } else if (!isPlaying) {
        const pausedPose = baseCtrlRef.current.evaluate({
          nowMs,
          weaponStyle,
          overrideNormT: scrubNormT,
        });
        setOverridePose(pausedPose);
      } else if (baseState === 'walk') {
        const walkPose = baseCtrlRef.current.evaluate({
          nowMs,
          weaponStyle,
        });
        setOverridePose(walkPose);
      } else {
        setOverridePose(null);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, scrubNormT, baseState, weaponStyle]);

  const handleSelectBodyTemplate = (preset: BodyPresetOption) => {
    soundFx.playClick();
    setBodyPresetId(preset.id);
    setOutfitPrimary(preset.primary);
    setOutfitAccent(preset.accent);
    if (preset.genderHint) {
      setGender(preset.genderHint);
    }
  };

  const handleResetAll = () => {
    soundFx.playClick();
    clearEnemyTimers();
    skillCtrlRef.current.cancel();
    setSkillSample(null);
    setOverridePose(null);
    setStageMode('player_right');
    setBaseState('idle');
    setIsPlaying(true);
    setScrubNormT(0);
    setGender('pria');
    setHairStyle(DEFAULT_APPEARANCE.hairStyle);
    setFaceStyle(DEFAULT_APPEARANCE.faceStyle ?? 0);
    setHeadgear('tidak_ada');
    setBodyPresetId('genin_tactical');
    setOutfitPrimary('#36454F');
    setOutfitAccent('#D97706');
    setWeaponStyle('katana');
    setBackStyle('gulungan');
    setElement('api');
    setEnemyState('idle');
    setDebugOptions({
      showBones: false,
      showPivots: false,
      showAttachments: false,
      showBounds: false,
      showLabels: true,
    });
  };

  const activeSheetAction: ShinobiSheetAction = mapBaseStateToRigAction(baseState);
  const activeLayerStack: DynamicRenderLayerId[] = debugSnapshot?.layerOrder ?? [];
  const anyDebugActive = Boolean(
    debugOptions.showBones ||
      debugOptions.showPivots ||
      debugOptions.showAttachments ||
      debugOptions.showBounds
  );

  return (
    <div className="mt-4 space-y-4">
      {/* Top Studio Bar: Mode Switcher + Playback + Rig Debugger Toggles + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBD5E1] bg-[#0F172A] px-3.5 py-2.5 text-white">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'player_right', label: 'Pemain (Kanan 3/4)' },
              { id: 'enemy_left', label: 'Musuh (Kiri 3/4)' },
              { id: 'combat_duel', label: 'Prototipe Duel (Kanan vs Kiri)' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundFx.playClick();
                setStageMode(m.id);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                stageMode === m.id
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#1E293B] text-[#CBD5E1] hover:bg-[#334155]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'showBones', label: 'Tulang' },
              { key: 'showPivots', label: 'Pivot' },
              { key: 'showAttachments', label: 'Socket' },
              { key: 'showBounds', label: 'Batas' },
            ] as const
          ).map((dbg) => {
            const on = Boolean(debugOptions[dbg.key]);
            return (
              <button
                key={dbg.key}
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setDebugOptions((prev) => ({ ...prev, [dbg.key]: !prev[dbg.key] }));
                }}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  on
                    ? 'border-[#38BDF8] bg-[#0369A1] text-white'
                    : 'border-[#334155] bg-[#1E293B] text-[#94A3B8] hover:text-white'
                }`}
              >
                {dbg.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleResetAll}
            className="rounded-md border border-[#475569] bg-[#1E293B] px-2.5 py-1 text-[11px] font-bold text-[#FDE68A] hover:bg-[#334155] cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN (5 cols): Interactive Preview Stage + Playback + Layer Stack */}
        <div className="space-y-3 lg:col-span-5">
          <div
            className={`relative overflow-hidden rounded-xl border-2 border-[#3E2412] bg-gradient-to-b from-[#FAF0D7] via-[#EFE0BC] to-[#D8B982] p-4 transition-all ${
              duelImpactFlash ? 'ring-4 ring-[#EF4444]' : ''
            }`}
          >
            {/* Subtle tatami ground horizon line */}
            <div className="pointer-events-none absolute right-0 bottom-11 left-0 h-px bg-[#8B6B43]/40" />

            {stageMode === 'combat_duel' ? (
              <div className="flex min-h-[268px] items-end justify-between px-1 pt-4 pb-2">
                <div className="flex flex-col items-center">
                  <ShinobiSprite
                    appearance={appearance}
                    outfitPrimary={outfitPrimary}
                    outfitAccent={outfitAccent}
                    weaponStyle={weaponStyle}
                    backStyle={backStyle}
                    element={element}
                    facing="right"
                    animState={activeSheetAction}
                    inBattle
                    size={190}
                    debugOptions={anyDebugActive ? debugOptions : undefined}
                    onDebugSnapshot={setDebugSnapshot}
                    poseOverride={overridePose}
                  />
                  <span className="mt-1 rounded bg-[#0F172A] px-2 py-0.5 text-[10px] font-bold text-[#4ADE80]">
                    PEMAIN · KANAN 3/4
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <ShinobiSprite
                    appearance={ENEMY_DUEL_APPEARANCE}
                    outfitPrimary="#18181B"
                    outfitAccent="#DC2626"
                    weaponStyle="katana"
                    backStyle="pedang_punggung"
                    element="api"
                    facing="left"
                    animState={enemyState}
                    hitFlash={enemyHitFlash}
                    inBattle
                    size={190}
                    debugOptions={anyDebugActive ? debugOptions : undefined}
                  />
                  <span className="mt-1 rounded bg-[#0F172A] px-2 py-0.5 text-[10px] font-bold text-[#FB7185]">
                    MUSUH · KIRI 3/4
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[268px] flex-col items-center justify-center pt-2">
                <ShinobiSprite
                  appearance={appearance}
                  outfitPrimary={outfitPrimary}
                  outfitAccent={outfitAccent}
                  weaponStyle={weaponStyle}
                  backStyle={backStyle}
                  element={element}
                  facing={facing}
                  animState={activeSheetAction}
                  size={248}
                  debugOptions={anyDebugActive ? debugOptions : undefined}
                  onDebugSnapshot={setDebugSnapshot}
                  poseOverride={overridePose}
                />
              </div>
            )}

            {/* Active State / Skill Timeline HUD */}
            <div className="mt-2 rounded-lg border border-[#8B6B43]/40 bg-[#1A120B]/90 px-3 py-2 text-[#FAF0D7]">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-[#FACC15]">
                  {skillSample
                    ? `SKILL: ${skillSample.stage.toUpperCase()} · ${skillSample.vfxHint}`
                    : `BASE: ${baseState.toUpperCase()} · ${BODY_TEMPLATE_METADATA[bodyPresetId].displayName}`}
                </span>
                <span className="font-mono-num text-[#94A3B8]">
                  Grip: {gripConfig.gripPose}
                </span>
              </div>

              {skillSample ? (
                <div className="mt-1.5 flex items-center gap-1">
                  {(['preparation', 'movement', 'attack', 'impact', 'recovery'] as const).map(
                    (st, idx) => (
                      <div
                        key={st}
                        className={`flex-1 rounded px-1 py-0.5 text-center text-[9px] font-bold uppercase ${
                          skillSample.stageIndex === idx
                            ? 'bg-[#DC2626] text-white'
                            : idx < skillSample.stageIndex
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#334155] text-[#94A3B8]'
                        }`}
                      >
                        {st.slice(0, 4)}
                      </div>
                    )
                  )}
                </div>
              ) : (
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setIsPlaying((p) => !p);
                    }}
                    className="rounded bg-[#DC2626] px-2.5 py-0.5 text-[10px] font-bold text-white cursor-pointer"
                  >
                    {isPlaying ? 'Jeda' : 'Putar'}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(scrubNormT * 100)}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setScrubNormT(Number(e.target.value) / 100);
                    }}
                    className="h-1.5 flex-1 accent-[#FACC15] cursor-pointer"
                    aria-label="Scrubbing timeline animasi"
                  />
                  <span className="w-9 text-right font-mono-num text-[10px] text-[#FDE68A]">
                    {Math.round(scrubNormT * 100)}%
                  </span>
                </div>
              )}

              {stageMode === 'combat_duel' && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#475569]/50 pt-2">
                  <span className="text-[10px] text-[#CBD5E1]">{duelLog}</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={triggerDuelBasicAttack}
                      className="rounded bg-[#D97706] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#B45309] cursor-pointer"
                    >
                      Serang Dasar
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerSelectedSkill()}
                      className="rounded bg-[#DC2626] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#B91C1C] cursor-pointer"
                    >
                      Picu Jurus
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Live Dynamic Z-Order Layer Stack Inspector */}
          <div className="rounded-xl border border-[#CBD5E1] bg-white p-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-[#0F172A]">
                Urutan Layer Dinamis (Dynamic Z-Order)
              </div>
              <button
                type="button"
                onClick={() => setShowJsonConfig((v) => !v)}
                className="rounded bg-[#E6EDF6] px-2 py-0.5 text-[10px] font-bold text-[#0F172A] hover:bg-[#CBD5E1] cursor-pointer"
              >
                {showJsonConfig ? 'Tutup JSON' : 'Lihat Config JSON'}
              </button>
            </div>
            {showJsonConfig ? (
              <pre className="mt-2 max-h-44 overflow-auto rounded-lg bg-[#0F172A] p-2.5 font-mono-num text-[10px] text-[#38BDF8]">
                {JSON.stringify(jsonConfig, null, 2)}
              </pre>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1">
                {(activeLayerStack.length > 0
                  ? activeLayerStack
                  : ([
                      'back_item_behind',
                      'leg_far',
                      'hair_back',
                      'arm_far',
                      'leg_near',
                      'torso_core',
                      'head_and_hair_front',
                      'arm_near',
                      'weapon_near_front',
                    ] as DynamicRenderLayerId[])
                ).map((layerId) => (
                  <span
                    key={layerId}
                    className={`rounded border px-1.5 py-0.5 font-mono-num text-[10px] font-semibold ${
                      layerId === 'weapon_near_behind'
                        ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]'
                    }`}
                  >
                    {LAYER_DISPLAY_LABELS[layerId]}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (7 cols): 4 Independent Equipment Slots + Base & Skill Controllers */}
        <div className="space-y-3.5 rounded-xl border border-[#CBD5E1] bg-white p-4 lg:col-span-7">
          {/* SLOT 2: BODY (6 Pure Sumi-E Torso Templates + Dye Presets) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F172A]">
                Slot 2 · BODY (6 Template Torso Murni Sumi-E)
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {COLOR_DYE_PRESETS.map((dye) => (
                  <button
                    key={dye.label}
                    type="button"
                    title={dye.label}
                    onClick={() => {
                      soundFx.playClick();
                      setOutfitPrimary(dye.primary);
                      setOutfitAccent(dye.accent);
                    }}
                    className="h-4.5 w-4.5 rounded-full border border-[#0F172A] cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${dye.primary} 55%, ${dye.accent} 55%)`,
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {BODY_TEMPLATE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectBodyTemplate(preset)}
                  className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-bold transition-colors cursor-pointer ${
                    bodyPresetId === preset.id
                      ? 'border-[#DC2626] bg-[#DC2626] text-white'
                      : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#E6EDF6]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* SLOT 1: HEAD (Gender, Hair, Face, Headgear) */}
          <div className="border-t border-[#E2E8F0] pt-3">
            <div className="text-xs font-bold text-[#0F172A]">
              Slot 1 · HEAD (Rambut, Wajah &amp; Pelindung Kepala)
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {(['pria', 'wanita'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setGender(g);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    gender === g
                      ? 'border-[#0F172A] bg-[#0F172A] text-[#FACC15]'
                      : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]'
                  }`}
                >
                  {g === 'pria' ? 'Pria' : 'Wanita'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setHairStyle((h) => (h + 1) % 10);
                }}
                className="rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-bold text-[#0F172A] hover:bg-[#E6EDF6] cursor-pointer"
              >
                Rambut #{hairStyle + 1}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setFaceStyle((f) => (f + 1) % 8);
                }}
                className="rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-bold text-[#0F172A] hover:bg-[#E6EDF6] cursor-pointer"
              >
                Wajah #{faceStyle + 1}
              </button>
              {HEADGEAR_OPTIONS.map((hg) => (
                <button
                  key={hg.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setHeadgear(hg.id);
                  }}
                  className={`rounded-md border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                    headgear === hg.id
                      ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                      : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]'
                  }`}
                >
                  {hg.label}
                </button>
              ))}
            </div>
          </div>

          {/* SLOT 3: PALM / WEAPON */}
          <div className="border-t border-[#E2E8F0] pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A]">
                Slot 3 · PALM / WEAPON (Genggaman &amp; Basic Attack Khusus Senjata)
              </span>
              <span className="font-mono-num text-[10px] font-bold text-[#B45309]">
                {gripConfig.basicAttackStyle}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {WEAPON_OPTIONS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setWeaponStyle(w.id);
                  }}
                  className={`rounded-md border px-2 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                    weaponStyle === w.id
                      ? 'border-[#0F172A] bg-[#0F172A] text-[#FACC15]'
                      : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:bg-[#E6EDF6]'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* SLOT 4: BACK ITEM */}
          <div className="border-t border-[#E2E8F0] pt-3">
            <div className="text-xs font-bold text-[#0F172A]">
              Slot 4 · BACK ITEM (Aksesori Punggung Independen)
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {BACK_OPTIONS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setBackStyle(b.id);
                  }}
                  className={`rounded-md border px-2 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                    backStyle === b.id
                      ? 'border-[#0F172A] bg-[#0F172A] text-[#FACC15]'
                      : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:bg-[#E6EDF6]'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* SEPARATED ANIMATION CONTROLLERS: BASE vs INDEPENDENT SKILL */}
          <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-3 md:grid-cols-2">
            {/* Base Animation Controller */}
            <div>
              <div className="text-xs font-bold text-[#0F172A]">
                Base Animation Controller (8 Gerak Dasar)
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1">
                {BASE_ANIMATION_LIST.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectBaseAnimation(item.id)}
                    className={`rounded-md border px-2 py-1.5 text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                      !skillSample && baseState === item.id
                        ? 'border-[#DC2626] bg-[#DC2626] text-white'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#E6EDF6]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Independent Skill Animation Controller */}
            <div>
              <div className="text-xs font-bold text-[#0F172A]">
                Skill Animation Controller (Data-Driven 5 Tahap)
              </div>
              <div className="mt-1.5 grid grid-cols-1 gap-1">
                {SKILL_ANIMATION_LIST.map((sk) => (
                  <button
                    key={sk.skillId}
                    type="button"
                    onClick={() => triggerSelectedSkill(sk.skillId)}
                    className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-[11px] font-bold cursor-pointer ${
                      skillSample?.skillId === sk.skillId
                        ? 'border-[#F59E0B] bg-[#0F172A] text-[#FACC15]'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#E6EDF6]'
                    }`}
                  >
                    <span className="truncate">{sk.name}</span>
                    <span className="ml-2 shrink-0 rounded bg-[#DC2626] px-1.5 py-0.5 text-[9px] text-white">
                      PICU
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Offline 6-Frame Strip & Full 6x6 Atlas Inspector (on-demand for instant 60fps Studio switching) */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#0F172A]">
              Inspector Lembar Sprite Offline (6-Frame Strip &amp; Atlas 6×6)
            </div>
            <div className="text-[11px] text-[#475569]">
              Buka untuk merender 36 frame spritesheet lengkap dari konfigurasi 4-slot aktif.
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setShowAtlasStrip((v) => !v);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
              showAtlasStrip
                ? 'border-[#0F172A] bg-[#0F172A] text-[#FACC15]'
                : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#E6EDF6]'
            }`}
          >
            {showAtlasStrip ? 'Tutup Atlas 6×6' : 'Buka Atlas 6×6'}
          </button>
        </div>

        {showAtlasStrip && (
          <div className="mt-3">
            <ShinobiSpritesheetStripPreview
              action={activeSheetAction}
              onSelectAction={(next) => {
                const mapBack: Record<ShinobiSheetAction, BaseAnimationState> = {
                  idle: 'idle',
                  run: 'run',
                  attack: 'basic_attack',
                  cast: 'idle',
                  hit: 'hit',
                  dodge: 'dodge',
                  win: 'victory',
                  dead: 'defeat',
                };
                if (next === 'cast') {
                  triggerSelectedSkill('fireball_seal_thrust');
                } else {
                  selectBaseAnimation(mapBack[next]);
                }
              }}
              spec={{
                appearance,
                outfitPrimary,
                outfitAccent,
                element,
                weaponStyle,
                backStyle,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
