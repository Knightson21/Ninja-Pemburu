/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { BattleScreen } from './components/battle/BattleScreen';
import { CharacterCreate } from './components/CharacterCreate';
import { TitleScreen } from './components/TitleScreen';
import { VillageHub } from './components/VillageHub';
import { VfxProvider, useVfx } from './components/vfx';
import {
  incrementDailyProgress,
  markDailyMissionCompleted,
  normalizeDailyState,
} from './game/dailySystem';
import {
  EQUIPMENT_BY_ID,
  MATERIAL_BY_ID,
  MISSION_BY_ID,
  PET_BY_ID,
  isEquipmentAllowedForGender,
  resolveGenderEquipmentVariantId,
} from './game/catalog';
import {
  applyXpAndRewards,
  calculateIdlePreview,
  createNewNinjaProfile,
  deleteSaveSlot,
  loadAllSaveSlots,
  saveProfileToSlot,
  type SaveSlotsRecord,
} from './game/engine';
import { buildEndlessTowerBattleConfig } from './game/reincarnationSystem';
import { awardHuntingVictory } from './game/huntingSystem';
import { RARITY_META, rollDynamicBattleLoot } from './game/lootSystem';
import {
  STORY_CHAPTER_BY_ID,
  STORY_DIFFICULTIES,
  STORY_PATHS,
  applyStoryChapterMasteryUpdate,
  computeStoryRewardPreview,
  evaluateBattleStoryGrade,
  normalizeStoryProgress,
} from './game/storySystem';
import { normalizeHuntingResearch } from './game/villageEconomySystem';
import { advanceVillageLifeAfterBattle } from './game/villageLifeSystem';
import { prewarmCoreGameAssets } from './game/assetPreloader';
import { prewarmKimetsuBaseSheets } from './game/kimetsuSpritesheetEngine';
import { soundFx } from './game/sound';
import { prewarmClassicWeaponSprites } from './game/weaponSpriteExtractor';
import type {
  AppearanceConfig,
  BattleConfig,
  BattleResultSummary,
  BrokenPartRecord,
  ElementType,
  EquipmentDef,
  NinjaProfile,
  NinjaRank,
  StoryDifficulty,
  StoryMasteryGrade,
  StoryPathId,
} from './game/types';

type AppScreen = 'title' | 'create' | 'village' | 'battle';

function LegendaShinobiApp() {
  const { triggerTransition, pushToast } = useVfx();

  const [slots, setSlots] = useState<SaveSlotsRecord>(() => loadAllSaveSlots());
  const initialSavedProfile = (() => {
    const saved = [slots[0], slots[1], slots[2]].filter(Boolean) as NinjaProfile[];
    if (saved.length === 0) return null;
    saved.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
    return saved[0];
  })();
  const [screen, setScreen] = useState<AppScreen>(() =>
    initialSavedProfile ? 'village' : 'title'
  );
  const [creatingSlotId, setCreatingSlotId] = useState<number>(0);
  const [activeSlotId, setActiveSlotId] = useState<number | null>(() =>
    initialSavedProfile ? initialSavedProfile.slotId : null
  );
  const [showOfflineWelcome, setShowOfflineWelcome] = useState(false);

  const [activeBattle, setActiveBattle] = useState<{
    key: number;
    config: BattleConfig;
    autoRepeat: boolean;
  } | null>(null);

  const activeProfile: NinjaProfile | null =
    activeSlotId !== null ? slots[activeSlotId] ?? null : null;

  const profileRef = useRef<NinjaProfile | null>(activeProfile);
  profileRef.current = activeProfile;

  useEffect(() => {
    prewarmCoreGameAssets();
    const runSpriteWarmup = () => {
      prewarmClassicWeaponSprites();
      prewarmKimetsuBaseSheets();
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(runSpriteWarmup, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timerId = window.setTimeout(runSpriteWarmup, 450);
    return () => window.clearTimeout(timerId);
  }, []);

  const updateActiveProfile = useCallback((next: NinjaProfile) => {
    const updatedSlots = saveProfileToSlot(next);
    setSlots(updatedSlots);
  }, []);

  const handleSelectSlot = (profile: NinjaProfile) => {
    triggerTransition({
      label: `MEMASUKI DESA PEMBURU`,
      accentColor: '#2A211B',
      onMidpoint: () => {
        setActiveSlotId(profile.slotId);
        const preview = calculateIdlePreview(profile);
        setShowOfflineWelcome(preview.cappedSeconds >= 60);
        setScreen('village');
      },
    });
  };

  const handleCreateInSlot = (slotId: number) => {
    setCreatingSlotId(slotId);
    setScreen('create');
  };

  const handleConfirmCharacter = (
    name: string,
    element: ElementType,
    appearance: AppearanceConfig
  ) => {
    const fresh = createNewNinjaProfile(creatingSlotId, name, element, appearance);
    const updatedSlots = saveProfileToSlot(fresh);
    setSlots(updatedSlots);
    triggerTransition({
      label: `SELAMAT DATANG, ${fresh.name.toUpperCase()}!`,
      accentColor: '#C9342B',
      onMidpoint: () => {
        setActiveSlotId(creatingSlotId);
        setShowOfflineWelcome(false);
        setScreen('village');
      },
    });
    pushToast({
      title: `Shinobi ${fresh.name} Terdaftar`,
      description: 'Tersimpan otomatis di penyimpanan offline perangkatmu.',
      tone: 'sukses',
    });
  };

  const handleDeleteSlot = (slotId: number) => {
    const targetName = slots[slotId]?.name ?? `Slot ${slotId + 1}`;
    const updatedSlots = deleteSaveSlot(slotId);
    setSlots(updatedSlots);
    if (activeSlotId === slotId) {
      setActiveSlotId(null);
      setScreen('title');
    }
    pushToast({
      title: 'Slot Dihapus',
      description: `Data ${targetName} telah dihapus dari perangkat.`,
      tone: 'info',
    });
  };

  const handleStartBattle = (config: BattleConfig, autoRepeat: boolean) => {
    const bannerLabel =
      config.source.type === 'boss'
        ? 'PERBURUAN MONSTER DIMULAI!'
        : config.source.type === 'story'
        ? 'PERBURUAN KISAH KAGE!'
        : config.source.type === 'tower'
        ? `MENARA ABADI · LANTAI ${config.source.floor}`
        : 'MEMASUKI ARENA PERTARUNGAN';
    triggerTransition({
      label: bannerLabel,
      accentColor:
        config.source.type === 'boss'
          ? '#991B1B'
          : config.source.type === 'story'
          ? '#B45309'
          : config.source.type === 'tower'
          ? '#7E22CE'
          : '#C9342B',
      onMidpoint: () => {
        setActiveBattle({ key: Date.now(), config, autoRepeat });
        setScreen('battle');
      },
    });
  };

  const handleAdvanceTowerFloor = useCallback((nextFloor: number) => {
    const current = profileRef.current;
    if (!current) return;
    const nextConfig = buildEndlessTowerBattleConfig(nextFloor, current);
    setActiveBattle({ key: Date.now(), config: nextConfig, autoRepeat: false });
  }, []);

  const handleConsumeItem = useCallback(
    (itemId: string) => {
      const current = profileRef.current;
      if (!current) return;
      const qty = current.consumables[itemId] ?? 0;
      if (qty <= 0) return;
      updateActiveProfile({
        ...current,
        consumables: {
          ...current.consumables,
          [itemId]: qty - 1,
        },
      });
    },
    [updateActiveProfile]
  );

  const handleToggleIdlePrefs = useCallback(
    (prefs: { autoBattleEnabled?: boolean; battleSpeed?: 1 | 2 }) => {
      const current = profileRef.current;
      if (!current) return;
      updateActiveProfile({
        ...current,
        idleState: {
          ...current.idleState,
          ...prefs,
        },
      });
    },
    [updateActiveProfile]
  );

  const handleJutsuUsed = useCallback(() => {
    const current = profileRef.current;
    if (!current) return;
    updateActiveProfile(incrementDailyProgress(current, 'jutsusUsed', 1));
  }, [updateActiveProfile]);

  const handleBattleVictory = useCallback(
    (
      config: BattleConfig,
      brokenParts: BrokenPartRecord[] = [],
      battleMeta?: { playerHpRatio?: number }
    ): BattleResultSummary => {
      const current = profileRef.current;
      if (!current) {
        return {
          won: true,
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
      }

      const lootResult = rollDynamicBattleLoot(current, config, brokenParts);
      const brokenPartNames = brokenParts.map((b) => b.partName);
      const partsBrokenCount = brokenParts.length;
      const totalScrolls = (config.rewardScrolls ?? 0) + lootResult.bonusScrolls;

      const combinedMaterials = [...lootResult.droppedMaterials];
      const combinedLootDrops = [...lootResult.lootDrops];

      // Award Classic Ninja Saga Boss Hunting Trophy
      if (config.classicTrophyMaterialId) {
        const trophyMat = MATERIAL_BY_ID[config.classicTrophyMaterialId];
        const star =
          config.source.type === 'boss'
            ? config.source.starRank ?? config.source.tier ?? 1
            : 1;
        const trophyChance =
          star >= 2 ? 1 : Math.min(0.95, 0.72 + lootResult.luckSnapshot.totalLuck * 0.0025);
        if (trophyMat && Math.random() <= trophyChance) {
          const trophyCount = partsBrokenCount > 0 && star >= 3 ? 2 : 1;
          const existingIdx = combinedMaterials.findIndex(
            (m) => m.materialId === trophyMat.id
          );
          if (existingIdx >= 0) {
            combinedMaterials[existingIdx] = {
              ...combinedMaterials[existingIdx],
              count: combinedMaterials[existingIdx].count + trophyCount,
            };
          } else {
            combinedMaterials.push({ materialId: trophyMat.id, count: trophyCount });
          }
          const trophyRarity = trophyMat.rarity ?? 'epik';
          combinedLootDrops.push({
            kind: 'material',
            itemId: trophyMat.id,
            name: trophyMat.name,
            count: trophyCount,
            rarity: trophyRarity,
            sourceTag: partsBrokenCount > 0 ? 'pecah_bagian' : 'drop_monster',
            color: RARITY_META[trophyRarity].accentColor,
          });
        }
      }

      const missionDef =
        config.source.type === 'mission' ? MISSION_BY_ID[config.source.missionId] : undefined;
      let dailyMissionBonusApplied = false;
      if (missionDef?.category === 'harian') {
        const curDaily = normalizeDailyState(current.dailyState);
        if (!(curDaily.completedDailyMissionIds ?? []).includes(missionDef.id)) {
          dailyMissionBonusApplied = true;
        }
      }

      const rawRewardXp = dailyMissionBonusApplied
        ? Math.round(config.rewardXp * 1.5)
        : config.rewardXp;
      const rawRewardGold = dailyMissionBonusApplied
        ? Math.round(config.rewardGold * 1.5)
        : config.rewardGold;
      const rawRewardTp = dailyMissionBonusApplied
        ? Math.round(config.rewardTp * 1.5)
        : config.rewardTp;

      const petXpGained = current.activePetSpeciesId
        ? Math.round(rawRewardXp * 0.65)
        : 0;

      const {
        updated,
        levelsGained,
        petLevelsGained,
        petEvolvedNow,
        effectiveXp,
        effectivePetXp,
        effectiveGold,
        hitRankLevelCap,
        rankLevelCap,
      } = applyXpAndRewards(current, {
        xp: rawRewardXp,
        petXp: petXpGained,
        gold: rawRewardGold,
        tp: rawRewardTp,
        trophies: config.rewardTrophies ?? 0,
        arenaPoints: config.rewardArenaPoints ?? 0,
        jiwaChakra: config.rewardJiwaChakra ?? 0,
        scrolls: totalScrolls,
        materials: combinedMaterials,
        consumables: lootResult.droppedConsumables,
      });

      let nextProfile: NinjaProfile = {
        ...updated,
        lootPityStreak: lootResult.nextPityStreak,
      };
      let unlockedPetSpeciesId: string | undefined;
      let unlockedPetName: string | undefined;

      // Chance to directly unlock Classic Ninja Saga Pet from defeating thematic Classic Bosses
      if (
        config.dropPetSpeciesId &&
        !nextProfile.ownedPets.some((p) => p.speciesId === config.dropPetSpeciesId)
      ) {
        const petSpec = PET_BY_ID[config.dropPetSpeciesId];
        if (petSpec) {
          const star =
            config.source.type === 'boss'
              ? config.source.starRank ?? config.source.tier ?? 1
              : 1;
          const effectivePetChance = Math.min(
            0.85,
            (config.dropPetChance ?? 0.16) +
              (star - 1) * 0.04 +
              lootResult.luckSnapshot.totalLuck * 0.002 +
              (partsBrokenCount > 0 ? 0.06 : 0)
          );
          if (Math.random() < effectivePetChance) {
            unlockedPetSpeciesId = petSpec.id;
            unlockedPetName = petSpec.name;
            nextProfile = {
              ...nextProfile,
              ownedPets: [
                ...nextProfile.ownedPets,
                {
                  speciesId: petSpec.id,
                  nickname: petSpec.name,
                  level: 1,
                  xp: 0,
                  evolved: false,
                  enhanceLevel: 0,
                },
              ],
              activePetSpeciesId: nextProfile.activePetSpeciesId ?? petSpec.id,
            };
            soundFx.playLevelUp();
            pushToast({
              title: `Pet Klasik Terbuka: ${petSpec.name}!`,
              description:
                'Drop spesial Bos Klasik Ninja Saga berhasil didapatkan! Cek menu Pet untuk membawanya bertarung.',
              tone: 'levelup',
            });
          }
        }
      }
      let unlockedAccessoryId: string | undefined;
      let unlockedAccessoryName: string | undefined;
      if (
        config.dropAccessoryId &&
        !nextProfile.ownedEquipmentIds.includes(config.dropAccessoryId)
      ) {
        const accSpec = EQUIPMENT_BY_ID[config.dropAccessoryId];
        if (accSpec) {
          const star =
            config.source.type === 'boss'
              ? config.source.starRank ?? config.source.tier ?? 1
              : 1;
          const effectiveAccChance = Math.min(
            0.8,
            (config.dropAccessoryChance ?? 0.2) +
              (star - 1) * 0.05 +
              lootResult.luckSnapshot.totalLuck * 0.002 +
              (partsBrokenCount > 0 ? 0.08 : 0)
          );
          if (Math.random() < effectiveAccChance) {
            unlockedAccessoryId = accSpec.id;
            unlockedAccessoryName = accSpec.name;
            nextProfile = {
              ...nextProfile,
              ownedEquipmentIds: [...nextProfile.ownedEquipmentIds, accSpec.id],
              equipped: {
                ...nextProfile.equipped,
                aksesori: nextProfile.equipped.aksesori ?? accSpec.id,
              },
            };
            soundFx.playLevelUp();
            pushToast({
              title: `Aksesori Back Item Terbuka: ${accSpec.name}!`,
              description:
                'Drop spesial Bos Perburuan berhasil didapatkan! Cek slot Aksesori di Profil atau Rumah Studio.',
              tone: 'levelup',
            });
          }
        }
      }
      let unlockedEquipmentId: string | undefined;
      let unlockedEquipmentName: string | undefined;
      let unlockedEquipmentSlot: EquipmentDef['slot'] | undefined;
      if (config.dropEquipmentPool && config.dropEquipmentPool.length > 0) {
        const unownedPool = config.dropEquipmentPool
          .map((eqId) => resolveGenderEquipmentVariantId(eqId, nextProfile.appearance.gender))
          .filter(
            (eqId) =>
              !nextProfile.ownedEquipmentIds.includes(eqId) &&
              Boolean(EQUIPMENT_BY_ID[eqId]) &&
              isEquipmentAllowedForGender(EQUIPMENT_BY_ID[eqId], nextProfile.appearance.gender)
          );
        if (unownedPool.length > 0) {
          const star =
            config.source.type === 'boss'
              ? config.source.starRank ?? config.source.tier ?? 1
              : 1;
          const effectiveEquipChance = Math.min(
            0.85,
            (config.dropEquipmentChance ?? 0.24) +
              (star - 1) * 0.05 +
              lootResult.luckSnapshot.totalLuck * 0.002 +
              (partsBrokenCount > 0 ? 0.1 : 0)
          );
          if (Math.random() < effectiveEquipChance) {
            const pickedId =
              unownedPool[Math.floor(Math.random() * unownedPool.length)];
            const eqSpec = EQUIPMENT_BY_ID[pickedId];
            if (eqSpec) {
              unlockedEquipmentId = eqSpec.id;
              unlockedEquipmentName = eqSpec.name;
              unlockedEquipmentSlot = eqSpec.slot;
              const slotLabel =
                eqSpec.slot === 'badan'
                  ? 'Armor'
                  : eqSpec.slot === 'senjata'
                  ? 'Senjata'
                  : 'Back Item';
              nextProfile = {
                ...nextProfile,
                ownedEquipmentIds: [...nextProfile.ownedEquipmentIds, eqSpec.id],
                equipped: {
                  ...nextProfile.equipped,
                  [eqSpec.slot]: nextProfile.equipped[eqSpec.slot] ?? eqSpec.id,
                },
              };
              soundFx.playLevelUp();
              pushToast({
                title: `Drop Bos Langka (${slotLabel}): ${eqSpec.name}!`,
                description:
                  'Perlengkapan eksklusif Bos Perburuan berhasil diperoleh! Pasang di Profil atau Pandai Besi.',
                tone: 'levelup',
              });
            }
          }
        }
      }
      let examPromotedTo: NinjaRank | undefined;
      let examStageCleared: number | undefined;
      let towerFloorCleared: number | undefined;
      let bossTierCleared: number | undefined;
      let huntStarCleared: number | undefined;
      let hunterXpGained: number | undefined;
      let hunterRankUpTo: number | undefined;
      let storyChapterCleared: string | undefined;
      let storyDifficulty: StoryDifficulty | undefined;
      let storyGrade: StoryMasteryGrade | undefined;
      let storyContractsCount: number | undefined;
      let unlockedStoryTitleNames: string[] | undefined;
      let storyEndingUnlocked: StoryPathId | undefined;
      let kageCandidateUnlockedNow = false;
      let kageCrownedNow = false;

      if (config.source.type === 'mission') {
        if (!nextProfile.completedMissionIds.includes(config.source.missionId)) {
          nextProfile = {
            ...nextProfile,
            completedMissionIds: [...nextProfile.completedMissionIds, config.source.missionId],
          };
        }
        if (missionDef?.category === 'harian') {
          nextProfile = markDailyMissionCompleted(nextProfile, missionDef.id).nextProfile;
        }
        nextProfile = incrementDailyProgress(nextProfile, 'missionsDone', 1);
      } else if (config.source.type === 'boss') {
        const star = config.source.starRank ?? config.source.tier ?? 1;
        const huntKind = config.source.huntKind ?? 'large';
        bossTierCleared = star;
        huntStarCleared = star;
        const prevTier = nextProfile.bossAscensionTiers?.[config.source.bossId] ?? 0;
        const nextDefeated = nextProfile.defeatedBossIds.includes(config.source.bossId)
          ? nextProfile.defeatedBossIds
          : [...nextProfile.defeatedBossIds, config.source.bossId];
        const hrRes = awardHuntingVictory(nextProfile, config.source.bossId, star, huntKind);
        hunterXpGained = hrRes.hunterXpGained;
        hunterRankUpTo = hrRes.hunterRankUpTo;

        const curHuntRes = normalizeHuntingResearch(nextProfile.huntingResearch);
        const nextHuntRes = config.source.bossId.startsWith('ex_hunt_')
          ? {
              ...curHuntRes,
              clearedExclusiveHuntIds: Array.from(
                new Set([...curHuntRes.clearedExclusiveHuntIds, config.source.bossId])
              ),
            }
          : curHuntRes;

        nextProfile = {
          ...nextProfile,
          defeatedBossIds: nextDefeated,
          bossAscensionTiers: {
            ...(nextProfile.bossAscensionTiers ?? {}),
            [config.source.bossId]: Math.max(prevTier, star),
          },
          huntingProgress: hrRes.nextHunting,
          huntingResearch: nextHuntRes,
        };
        nextProfile = incrementDailyProgress(nextProfile, 'bossesDone', 1);
        if (hrRes.hunterRankUpTo) {
          pushToast({
            title: `Hunter Rank Naik ke HR ${hrRes.hunterRankUpTo}!`,
            description: `Perburuan ★${star} selesai · Bintang ★${star + 1} kini terbuka.`,
            tone: 'levelup',
          });
        }
      } else if (config.source.type === 'tower') {
        const floor = config.source.floor;
        towerFloorCleared = floor;
        const nextBest = Math.max(nextProfile.towerBestFloor ?? 0, floor);
        const nextMilestone =
          floor % 5 === 0
            ? Math.max(nextProfile.towerHighestMilestoneFloor ?? 0, floor)
            : nextProfile.towerHighestMilestoneFloor ?? 0;
        nextProfile = {
          ...nextProfile,
          towerBestFloor: nextBest,
          towerCurrentFloor: floor + 1,
          towerHighestMilestoneFloor: nextMilestone,
        };
        nextProfile = incrementDailyProgress(
          nextProfile,
          floor % 5 === 0 ? 'bossesDone' : 'missionsDone',
          1
        );
      } else if (config.source.type === 'arena') {
        nextProfile = {
          ...nextProfile,
          arenaWins: nextProfile.arenaWins + 1,
        };
        nextProfile = incrementDailyProgress(nextProfile, 'arenaWins', 1);
      } else if (config.source.type === 'exam') {
        const { examKind, stage } = config.source;
        examStageCleared = stage;
        if (examKind === 'chunin') {
          const nextStage = Math.max(nextProfile.examProgress.chuninStage, stage);
          nextProfile = {
            ...nextProfile,
            examProgress: { ...nextProfile.examProgress, chuninStage: nextStage },
          };
          if (stage === 3 && nextProfile.rank === 'Genin') {
            nextProfile = { ...nextProfile, rank: 'Chunin' };
            examPromotedTo = 'Chunin';
          }
        } else {
          const nextStage = Math.max(nextProfile.examProgress.jouninStage, stage);
          nextProfile = {
            ...nextProfile,
            examProgress: { ...nextProfile.examProgress, jouninStage: nextStage },
          };
          if (stage === 3 && nextProfile.rank === 'Chunin') {
            nextProfile = { ...nextProfile, rank: 'Jounin' };
            examPromotedTo = 'Jounin';
          }
        }
      } else if (config.source.type === 'story') {
        const chapterId = config.source.chapterId;
        const difficulty: StoryDifficulty = config.source.difficulty ?? 'normal';
        const contractIds = config.source.contractIds ?? [];
        const chapter = STORY_CHAPTER_BY_ID[chapterId];
        const prevSp = normalizeStoryProgress(nextProfile.storyProgress);
        const firstClear = !prevSp.completedChapterIds.includes(chapterId);
        const crownedNow = chapterId === 'story_8' && nextProfile.rank !== 'Kage';
        const unlockedKageNow = !prevSp.kageCandidateUnlocked && chapterId === 'story_8';

        const grade = evaluateBattleStoryGrade({
          playerHpRatio: battleMeta?.playerHpRatio ?? 0.65,
          partsBrokenCount,
          difficulty,
          contractsCount: contractIds.length,
          ironWill: contractIds.includes('iron_will'),
        });

        const rewardPreview = chapter
          ? computeStoryRewardPreview(chapter, difficulty, contractIds, firstClear)
          : null;

        const masteryRes = chapter
          ? applyStoryChapterMasteryUpdate({
              prevSp,
              chapter,
              difficulty,
              contractIds,
              grade,
              reputationGain: rewardPreview?.reputation ?? (firstClear ? 30 : 0),
            })
          : null;

        storyChapterCleared = chapter?.title ?? chapterId;
        storyDifficulty = difficulty;
        storyGrade = grade;
        storyContractsCount = contractIds.length;
        unlockedStoryTitleNames = masteryRes?.newlyUnlockedTitles.map((t) => t.name);
        storyEndingUnlocked = masteryRes?.unlockedEndingNow;
        kageCandidateUnlockedNow = unlockedKageNow;
        kageCrownedNow = crownedNow;

        nextProfile = {
          ...nextProfile,
          rank: chapterId === 'story_8' ? 'Kage' : nextProfile.rank,
          storyProgress: masteryRes
            ? masteryRes.nextSp
            : {
                ...prevSp,
                completedChapterIds: firstClear
                  ? [...prevSp.completedChapterIds, chapterId]
                  : prevSp.completedChapterIds,
                kageReputation:
                  prevSp.kageReputation + (firstClear ? chapter?.rewardReputation ?? 30 : 0),
                kageCandidateUnlocked: prevSp.kageCandidateUnlocked || chapterId === 'story_8',
              },
        };
        nextProfile = incrementDailyProgress(nextProfile, 'bossesDone', 1);

        if (crownedNow || unlockedKageNow) {
          soundFx.playLevelUp();
          pushToast({
            title: 'DINOBATKAN MENJADI KAGE!',
            description:
              'Raja Bara Purba tumbang! Babak IV Pascakage & Kuil Prestige Kage kini terbuka!',
            tone: 'levelup',
          });
        } else if (masteryRes?.unlockedEndingNow) {
          const pathMeta = STORY_PATHS[masteryRes.unlockedEndingNow];
          soundFx.playLevelUp();
          pushToast({
            title: `Ending Terbuka: ${pathMeta.endingTitle}!`,
            description: `Jalur ${pathMeta.name} tercatat abadi di Kronik Kage.`,
            tone: 'levelup',
          });
        } else if (chapter) {
          const diffName = STORY_DIFFICULTIES[difficulty].name;
          pushToast({
            title: firstClear
              ? `Kisah Bab ${chapter.chapterNumber} Selesai · Rank ${grade}!`
              : `Replay Bab ${chapter.chapterNumber} (${diffName}) · Rank ${grade}!`,
            description: `+${rewardPreview?.reputation ?? chapter.rewardReputation} Reputasi Kage${
              contractIds.length > 0 ? ` · ${contractIds.length} Kontrak Aktif` : ''
            }.`,
            tone: 'levelup',
          });
        }

        if (masteryRes && masteryRes.newlyUnlockedTitles.length > 0) {
          soundFx.playLevelUp();
          pushToast({
            title: `Gelar Permanen Baru: ${masteryRes.newlyUnlockedTitles[0].name}!`,
            description: `Bonus pasif aktif permanen: ${masteryRes.newlyUnlockedTitles[0].passiveLabel}.`,
            tone: 'levelup',
          });
        }
      }

      const legendaryDrops = lootResult.lootDrops.filter((d) => d.rarity === 'legendaris');
      if (legendaryDrops.length > 0) {
        pushToast({
          title: `Drop Legendaris: ${legendaryDrops[0].name} x${legendaryDrops[0].count}!`,
          description: `Keberuntungan ${lootResult.luckSnapshot.totalLuck} (${lootResult.luckSnapshot.tierLabel}) memicu hasil langka.`,
          tone: 'levelup',
        });
      } else if (lootResult.bonusScrolls > 0) {
        pushToast({
          title: `Drop Langka: +${lootResult.bonusScrolls} Gulungan Rahasia!`,
          description: 'Gunakan di Akademi untuk membuka Kinjutsu terlarang.',
          tone: 'levelup',
        });
      }

      if (levelsGained > 0 || petEvolvedNow || examPromotedTo) {
        soundFx.playLevelUp();
        pushToast({
          title: examPromotedTo
            ? `Pangkat Baru: ${examPromotedTo}!`
            : petEvolvedNow
            ? 'Pet Berevolusi Tahap 2!'
            : `Naik +${levelsGained} Level!`,
          description: examPromotedTo
            ? `Batas level pangkat ${examPromotedTo} kini terbuka! Level ${nextProfile.level}.`
            : `Level ${nextProfile.level} · +${levelsGained * 3} Poin Atribut tersedia.`,
          tone: 'levelup',
        });
      } else if (hitRankLevelCap && rankLevelCap !== null && !kageCrownedNow) {
        pushToast({
          title: `Batas Level ${nextProfile.rank} Tercapai (Lv.${rankLevelCap})`,
          description:
            'XP berhenti sementara hingga naik pangkat. Gold, TP, XP Pet & Loot tetap didapat penuh!',
          tone: 'info',
        });
      }

      nextProfile = advanceVillageLifeAfterBattle(nextProfile, {
        isBoss:
          config.source.type === 'boss' ||
          config.source.type === 'story' ||
          config.enemies.some((e) => e.isBoss),
      });

      updateActiveProfile(nextProfile);

      return {
        won: true,
        xpGained: effectiveXp,
        petXpGained: effectivePetXp,
        goldGained: effectiveGold,
        tpGained: rawRewardTp,
        trophiesGained: config.rewardTrophies ?? 0,
        arenaPointsGained: config.rewardArenaPoints ?? 0,
        jiwaChakraGained: config.rewardJiwaChakra ?? 0,
        scrollsGained: totalScrolls,
        towerFloorCleared,
        bossTierCleared,
        huntStarCleared,
        hunterXpGained,
        hunterRankUpTo,
        levelsGained,
        petLevelsGained,
        petEvolvedNow,
        droppedMaterials: combinedMaterials,
        droppedConsumables: lootResult.droppedConsumables,
        lootDrops: combinedLootDrops,
        luckSnapshot: lootResult.luckSnapshot,
        pityTriggered: lootResult.pityTriggered,
        monsterClassLabel: lootResult.monsterClassLabel,
        examPromotedTo,
        examStageCleared,
        storyChapterCleared,
        storyDifficulty,
        storyGrade,
        storyContractsCount,
        unlockedStoryTitleNames,
        storyEndingUnlocked,
        kageCandidateUnlockedNow,
        kageCrownedNow,
        partsBrokenCount,
        brokenPartNames,
        dailyMissionBonusApplied,
        unlockedPetSpeciesId,
        unlockedPetName,
        unlockedAccessoryId,
        unlockedAccessoryName,
        unlockedEquipmentId,
        unlockedEquipmentName,
        unlockedEquipmentSlot,
      };
    },
    [pushToast, updateActiveProfile]
  );

  let content: ReactNode;

  if (screen === 'title' || (screen !== 'create' && !activeProfile)) {
    content = (
      <TitleScreen
        slots={slots}
        onSelectSlot={handleSelectSlot}
        onCreateInSlot={handleCreateInSlot}
        onDeleteSlot={handleDeleteSlot}
        onImportedSlots={(imported) => setSlots(imported)}
      />
    );
  } else if (screen === 'create') {
    content = (
      <CharacterCreate
        slotId={creatingSlotId}
        onCancel={() => setScreen('title')}
        onConfirm={handleConfirmCharacter}
      />
    );
  } else if (screen === 'battle' && activeProfile && activeBattle) {
    content = (
      <BattleScreen
        key={activeBattle.key}
        profile={activeProfile}
        config={activeBattle.config}
        initialAutoRepeat={activeBattle.autoRepeat}
        onConsumeItem={handleConsumeItem}
        onJutsuUsed={handleJutsuUsed}
        onToggleIdlePrefs={handleToggleIdlePrefs}
        onBattleVictory={handleBattleVictory}
        onAdvanceTowerFloor={handleAdvanceTowerFloor}
        onExitBattle={() => {
          triggerTransition({
            label: 'KEMBALI KE DESA PEMBURU',
            accentColor: '#2A211B',
            onMidpoint: () => {
              setActiveBattle(null);
              setScreen('village');
            },
          });
        }}
      />
    );
  } else {
    content = (
      <VillageHub
        profile={activeProfile!}
        showOfflineWelcome={showOfflineWelcome}
        onDismissOfflineWelcome={() => setShowOfflineWelcome(false)}
        onUpdateProfile={updateActiveProfile}
        onStartBattle={handleStartBattle}
        onReturnToTitle={() => {
          setActiveSlotId(null);
          setScreen('title');
        }}
      />
    );
  }

  return <>{content}</>;
}

export default function App() {
  return (
    <VfxProvider>
      <LegendaShinobiApp />
    </VfxProvider>
  );
}
