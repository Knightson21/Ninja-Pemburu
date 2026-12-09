import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Crown,
  Flame,
  Hand,
  Landmark,
  Lock,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Star,
  Swords,
  Timer,
  Users,
} from '../sprites/NinjaSagaIcons';
import { ELEMENT_INFO, MATERIAL_BY_ID } from '../../game/catalog';
import { applyXpAndRewards, hasRequiredRank } from '../../game/engine';
import { soundFx } from '../../game/sound';
import {
  HAND_SEALS_CATALOG,
  HAND_SEAL_BY_ID,
  STORY_CHAPTERS,
  STORY_CHAPTER_BY_ID,
  STORY_CHALLENGE_CONTRACTS,
  STORY_DIFFICULTIES,
  STORY_DIFFICULTY_ORDER,
  STORY_PATHS,
  STORY_PATH_ORDER,
  STORY_PERMANENT_TITLES,
  applyStoryChapterMasteryUpdate,
  assertStoryChapterUnlocked,
  buildStoryHuntBattleConfig,
  computeStoryRewardPreview,
  countLegendaChaptersCleared,
  countTotalStorySRanks,
  evaluateHandSignGrade,
  evaluatePoliticalGrade,
  getChapterBestOverallGrade,
  getChuninStoryProgressCount,
  getDominantShinobiPath,
  getEquippedStoryTitle,
  getJouninStoryProgressCount,
  getScaledHandSignTimeLimit,
  getScaledPoliticalPassTarget,
  getStoryTitlePassiveBonuses,
  isStoryChapterUnlocked,
  normalizeStoryProgress,
  recordStoryDialogueChoice,
  type PoliticalChoiceSpec,
  type StoryChapterDef,
  type StoryDialogueChoiceSpec,
  type StoryPermanentTitleDef,
  type StoryRewardPreview,
} from '../../game/storySystem';
import type {
  BattleConfig,
  NinjaProfile,
  StoryChallengeContractId,
  StoryDifficulty,
  StoryMasteryGrade,
  StoryPathId,
} from '../../game/types';
import { ElementEmblem } from '../sprites/ElementEmblem';
import { NpcHostBanner, NpcPortrait } from '../sprites/NpcPortrait';
import { ModalShell } from '../ui/ModalShell';
import { ImpactButton, MotionCard, useVfx } from '../vfx';

interface StoryCampaignModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onStartBattle: (config: BattleConfig, autoRepeat: boolean) => void;
  onNavigateModal?: (target: 'misi' | 'perburuan' | 'ujian' | 'desa') => void;
  onClose: () => void;
}

type StoryTabId = 'act_1' | 'act_2' | 'act_3' | 'act_4' | 'kronik';

type ActivePhase =
  | { mode: 'list' }
  | { mode: 'briefing'; chapter: StoryChapterDef }
  | {
      mode: 'dialogue';
      chapter: StoryChapterDef;
      lineIdx: number;
      pendingReply?: {
        speaker: string;
        role: string;
        portraitId: string;
        text: string;
        chosenLabel: string;
        chosenPathId: StoryPathId;
      };
    }
  | { mode: 'politik'; chapter: StoryChapterDef; dilemmaIdx: number }
  | { mode: 'hand_sign'; chapter: StoryChapterDef; roundIdx: number }
  | {
      mode: 'epilogue';
      chapter: StoryChapterDef;
      firstClear: boolean;
      difficulty: StoryDifficulty;
      contractIds: StoryChallengeContractId[];
      grade: StoryMasteryGrade;
      rewards: StoryRewardPreview;
      summaryText: string;
      newlyUnlockedTitles: StoryPermanentTitleDef[];
    };

export const StoryCampaignModal: React.FC<StoryCampaignModalProps> = ({
  profile,
  onUpdateProfile,
  onStartBattle,
  onNavigateModal,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const [activeTab, setActiveTab] = useState<StoryTabId>('act_1');
  const [phase, setPhase] = useState<ActivePhase>({ mode: 'list' });

  // Replay Difficulty & Challenge Contracts Selection (persists across briefings during session)
  const [selectedDifficulty, setSelectedDifficulty] = useState<StoryDifficulty>('normal');
  const [activeContracts, setActiveContracts] = useState<StoryChallengeContractId[]>([]);

  // Political Council State
  const [keamanan, setKeamanan] = useState(50);
  const [rakyat, setRakyat] = useState(50);
  const [aliansi, setAliansi] = useState(50);
  const [lastCouncilFeedback, setLastCouncilFeedback] = useState<string | null>(null);
  const [politicalFailed, setPoliticalFailed] = useState(false);

  // Hand Sign Minigame State
  const [stepIdx, setStepIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(18);
  const [roundMaxSec, setRoundMaxSec] = useState(18);
  const [streak, setStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeRatios, setTimeRatios] = useState<number[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [handSignFailed, setHandSignFailed] = useState(false);
  const [handSignFailReason, setHandSignFailReason] = useState<string>('Aliran Cakra Terputus! Waktu Habis.');

  const storyState = normalizeStoryProgress(profile.storyProgress);
  const chuninProg = getChuninStoryProgressCount(profile);
  const jouninProg = getJouninStoryProgressCount(profile);
  const dominantPathId = getDominantShinobiPath(storyState);
  const dominantPath = STORY_PATHS[dominantPathId];
  const equippedTitle = getEquippedStoryTitle(profile);
  const titlePassives = getStoryTitlePassiveBonuses(profile);
  const totalSRanks = countTotalStorySRanks(storyState);
  const totalLegendaCleared = countLegendaChaptersCleared(storyState);

  // Hand sign timer tick
  useEffect(() => {
    if (phase.mode !== 'hand_sign' || handSignFailed) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setHandSignFailReason('Aliran Cakra Terputus! Waktu Habis.');
          setHandSignFailed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, handSignFailed]);

  const toggleContract = (cid: StoryChallengeContractId) => {
    soundFx.playClick();
    setActiveContracts((prev) =>
      prev.includes(cid) ? prev.filter((id) => id !== cid) : [...prev, cid]
    );
  };

  const handleEquipTitle = (titleId: string) => {
    const sp = normalizeStoryProgress(profile.storyProgress);
    if (!(sp.unlockedTitleIds ?? []).includes(titleId)) return;
    soundFx.playEquip();
    onUpdateProfile({
      ...profile,
      storyProgress: {
        ...sp,
        equippedTitleId: titleId,
      },
    });
    const titleDef = STORY_PERMANENT_TITLES.find((t) => t.id === titleId);
    if (titleDef) {
      pushToast({
        title: `Gelar Dipasang: ${titleDef.name}`,
        description: 'Gelar kebanggaanmu kini tampil di Profil & Menara Kage.',
        tone: 'sukses',
      });
    }
  };

  const completeNonBattleChapter = (
    chapter: StoryChapterDef,
    grade: StoryMasteryGrade,
    extraCouncilScore = 0,
    extraStreak = 0
  ) => {
    const prevSp = normalizeStoryProgress(profile.storyProgress);
    const firstClear = !prevSp.completedChapterIds.includes(chapter.id);
    const rewards = computeStoryRewardPreview(
      chapter,
      selectedDifficulty,
      activeContracts,
      firstClear
    );

    const masteryRes = applyStoryChapterMasteryUpdate({
      prevSp,
      chapter,
      difficulty: selectedDifficulty,
      contractIds: activeContracts,
      grade,
      reputationGain: rewards.reputation,
      extraCouncilScore,
      extraStreak,
    });

    const rewardResult = applyXpAndRewards(
      {
        ...profile,
        storyProgress: masteryRes.nextSp,
      },
      {
        xp: rewards.xp,
        petXp: profile.activePetSpeciesId ? Math.round(rewards.xp * 0.5) : 0,
        gold: rewards.gold,
        tp: rewards.tp,
        scrolls: rewards.scrolls,
        jiwaChakra: rewards.jiwaChakra,
        materials: rewards.materials,
      }
    );

    soundFx.playLevelUp();
    onUpdateProfile(rewardResult.updated);

    const diffLabel = STORY_DIFFICULTIES[selectedDifficulty].name;
    pushToast({
      title: firstClear
        ? `Bab ${chapter.chapterNumber} Tuntas · Rank ${grade}!`
        : `Replay Bab ${chapter.chapterNumber} (${diffLabel}) · Rank ${grade}!`,
      description: `+${rewards.xp.toLocaleString('id-ID')} XP · +${rewards.gold.toLocaleString('id-ID')} Gold${
        rewards.jiwaChakra > 0 ? ` · +${rewards.jiwaChakra} Jiwa Chakra` : ''
      }`,
      tone: 'levelup',
    });

    if (masteryRes.newlyUnlockedTitles.length > 0) {
      pushToast({
        title: `Gelar Permanen Baru: ${masteryRes.newlyUnlockedTitles[0].name}!`,
        description: `Bonus stat pasif aktif permanen: ${masteryRes.newlyUnlockedTitles[0].passiveLabel}`,
        tone: 'levelup',
      });
    }

    setPhase({
      mode: 'epilogue',
      chapter,
      firstClear,
      difficulty: selectedDifficulty,
      contractIds: [...activeContracts],
      grade,
      rewards,
      summaryText: chapter.narrativeOutro,
      newlyUnlockedTitles: masteryRes.newlyUnlockedTitles,
    });
  };

  const guardChapterUnlocked = (chapter: StoryChapterDef): boolean => {
    const check = assertStoryChapterUnlocked(chapter, profile, hasRequiredRank);
    if (!check.allowed) {
      soundFx.playError();
      pushToast({
        title: `Bab ${chapter.chapterNumber} Terkunci (Gerbang 3 Lapis)`,
        description:
          check.error ?? 'Penuhi syarat Level, Peringkat Shinobi, dan Misi Wajib terlebih dahulu.',
        tone: 'gagal',
      });
      return false;
    }
    return true;
  };

  const beginChapterTrial = (chapter: StoryChapterDef) => {
    if (!guardChapterUnlocked(chapter)) return;
    soundFx.playClick();
    const isFirstClear = !storyState.completedChapterIds.includes(chapter.id);

    if (chapter.kind === 'perburuan') {
      const cfg = buildStoryHuntBattleConfig(
        chapter,
        selectedDifficulty,
        activeContracts,
        isFirstClear
      );
      if (cfg) {
        onStartBattle(cfg, false);
      }
      return;
    }
    if (chapter.kind === 'politik' || chapter.kind === 'gabungan') {
      setKeamanan(50);
      setRakyat(50);
      setAliansi(50);
      setLastCouncilFeedback(null);
      setPoliticalFailed(false);
      setPhase({ mode: 'politik', chapter, dilemmaIdx: 0 });
      return;
    }
    if (chapter.kind === 'hand_sign' && chapter.handSignRounds?.length) {
      const firstSec = getScaledHandSignTimeLimit(
        chapter.handSignRounds[0].timeLimitSec,
        selectedDifficulty,
        activeContracts
      );
      setStepIdx(0);
      setStreak(0);
      setMistakes(0);
      setTimeRatios([]);
      setWrongFlash(false);
      setHandSignFailed(false);
      setRoundMaxSec(firstSec);
      setTimeLeft(firstSec);
      setPhase({ mode: 'hand_sign', chapter, roundIdx: 0 });
    }
  };

  const startChapterDialogue = (chapter: StoryChapterDef) => {
    if (!guardChapterUnlocked(chapter)) return;
    soundFx.playClick();
    if (!chapter.dialogueScene || chapter.dialogueScene.length === 0) {
      beginChapterTrial(chapter);
      return;
    }
    setPhase({ mode: 'dialogue', chapter, lineIdx: 0 });
  };

  const handleDialogueChoice = (choice: StoryDialogueChoiceSpec) => {
    if (phase.mode !== 'dialogue') return;
    soundFx.playCoin();
    const updated = recordStoryDialogueChoice(profile, phase.chapter.id, choice);
    onUpdateProfile(updated);
    setPhase({
      ...phase,
      pendingReply: {
        speaker: choice.npcReplySpeaker,
        role: choice.npcReplyRole,
        portraitId: choice.npcReplyPortraitId,
        text: choice.npcReplyText,
        chosenLabel: choice.label,
        chosenPathId: choice.pathId,
      },
    });
  };

  const handleAdvanceDialogue = () => {
    if (phase.mode !== 'dialogue') return;
    soundFx.playClick();
    const nextIdx = phase.lineIdx + 1;
    if (nextIdx < phase.chapter.dialogueScene.length) {
      setPhase({
        mode: 'dialogue',
        chapter: phase.chapter,
        lineIdx: nextIdx,
      });
    } else {
      beginChapterTrial(phase.chapter);
    }
  };

  const handlePoliticalChoice = (choice: PoliticalChoiceSpec) => {
    if (phase.mode !== 'politik') return;
    soundFx.playClick();
    const nextK = Math.max(0, Math.min(100, keamanan + choice.keamananDelta));
    const nextR = Math.max(0, Math.min(100, rakyat + choice.rakyatDelta));
    const nextA = Math.max(0, Math.min(100, aliansi + choice.aliansiDelta));
    setKeamanan(nextK);
    setRakyat(nextR);
    setAliansi(nextA);
    setLastCouncilFeedback(choice.councilResponse);

    // Subtle Shinobi Path affinity shift from council rulings
    if (choice.pathId) {
      const sp = normalizeStoryProgress(profile.storyProgress);
      const scores = sp.pathScores ?? { pelindung: 0, bayangan: 0, penakluk: 0 };
      onUpdateProfile({
        ...profile,
        storyProgress: {
          ...sp,
          pathScores: {
            ...scores,
            [choice.pathId]: (scores[choice.pathId] ?? 0) + 4,
          },
        },
      });
    }

    const dilemmas = phase.chapter.politicalDilemmas ?? [];
    const nextIdx = phase.dilemmaIdx + 1;
    if (nextIdx < dilemmas.length) {
      setPhase({ ...phase, dilemmaIdx: nextIdx });
    } else {
      const total = nextK + nextR + nextA;
      const passReq = getScaledPoliticalPassTarget(
        phase.chapter.politicalPassTotal ?? 165,
        selectedDifficulty,
        activeContracts
      );
      if (total >= passReq) {
        if (phase.chapter.kind === 'gabungan' && phase.chapter.handSignRounds?.length) {
          soundFx.playCoin();
          const firstSec = getScaledHandSignTimeLimit(
            phase.chapter.handSignRounds[0].timeLimitSec,
            selectedDifficulty,
            activeContracts
          );
          setStepIdx(0);
          setStreak(0);
          setMistakes(0);
          setTimeRatios([]);
          setWrongFlash(false);
          setHandSignFailed(false);
          setRoundMaxSec(firstSec);
          setTimeLeft(firstSec);
          setPhase({ mode: 'hand_sign', chapter: phase.chapter, roundIdx: 0 });
        } else {
          const grade = evaluatePoliticalGrade(total, passReq);
          completeNonBattleChapter(phase.chapter, grade, total, 0);
        }
      } else {
        setPoliticalFailed(true);
      }
    }
  };

  const handleSealClick = (sealId: string) => {
    if (phase.mode !== 'hand_sign' || handSignFailed) return;
    const rounds = phase.chapter.handSignRounds ?? [];
    const currentRound = rounds[phase.roundIdx];
    if (!currentRound) return;

    const expected = currentRound.sequence[stepIdx];
    const ironWillActive = activeContracts.includes('iron_will');

    if (sealId === expected) {
      soundFx.playCoin();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setWrongFlash(false);

      if (stepIdx + 1 < currentRound.sequence.length) {
        setStepIdx(stepIdx + 1);
      } else {
        const ratioThisRound = roundMaxSec > 0 ? timeLeft / roundMaxSec : 0;
        const nextRatios = [...timeRatios, ratioThisRound];
        setTimeRatios(nextRatios);

        if (phase.roundIdx + 1 < rounds.length) {
          const nextRoundIdx = phase.roundIdx + 1;
          const nextSec = getScaledHandSignTimeLimit(
            rounds[nextRoundIdx].timeLimitSec,
            selectedDifficulty,
            activeContracts
          );
          setStepIdx(0);
          setRoundMaxSec(nextSec);
          setTimeLeft(nextSec);
          setPhase({ ...phase, roundIdx: nextRoundIdx });
        } else {
          const avgRatio =
            nextRatios.reduce((acc, v) => acc + v, 0) / Math.max(1, nextRatios.length);
          const handGrade = evaluateHandSignGrade(mistakes, avgRatio, ironWillActive);
          const councilTotal =
            phase.chapter.kind === 'gabungan' ? keamanan + rakyat + aliansi : 0;
          let finalGrade: StoryMasteryGrade = handGrade;
          if (phase.chapter.kind === 'gabungan') {
            const passReq = getScaledPoliticalPassTarget(
              phase.chapter.politicalPassTotal ?? 170,
              selectedDifficulty,
              activeContracts
            );
            const polGrade = evaluatePoliticalGrade(councilTotal, passReq);
            if (polGrade === 'B' || handGrade === 'B') finalGrade = 'B';
            else if (polGrade === 'S' && handGrade === 'S') finalGrade = 'S';
            else finalGrade = 'A';
          }
          completeNonBattleChapter(phase.chapter, finalGrade, councilTotal, nextStreak);
        }
      }
    } else {
      soundFx.playError();
      setStreak(0);
      setMistakes((m) => m + 1);
      setWrongFlash(true);
      if (ironWillActive) {
        setHandSignFailReason(
          'Kontrak Sumpah Sempurna Aktif — 1 kesalahan segel langsung membatalkan ujian!'
        );
        setHandSignFailed(true);
      } else {
        setTimeLeft((prev) => Math.max(1, prev - 2));
      }
      window.setTimeout(() => setWrongFlash(false), 380);
    }
  };

  const actNumberFromTab = (tab: StoryTabId): 1 | 2 | 3 | 4 | null => {
    if (tab === 'act_1') return 1;
    if (tab === 'act_2') return 2;
    if (tab === 'act_3') return 3;
    if (tab === 'act_4') return 4;
    return null;
  };

  const currentActNumber = actNumberFromTab(activeTab);
  const filteredChapters = currentActNumber
    ? STORY_CHAPTERS.filter((c) => c.act === currentActNumber)
    : [];

  const kindMeta = (kind: StoryChapterDef['kind']) => {
    switch (kind) {
      case 'hand_sign':
        return { label: 'Segel Tangan', color: '#1D4ED8', icon: Hand };
      case 'politik':
        return { label: 'Sidang Politik', color: '#B45309', icon: Landmark };
      case 'perburuan':
        return { label: 'Perburuan Bos', color: '#DC2626', icon: Skull };
      case 'gabungan':
        return { label: 'Ujian Agung Kage', color: '#7E22CE', icon: Crown };
    }
  };

  const gradeColorClass = (g: StoryMasteryGrade) =>
    g === 'S'
      ? 'text-[#B45309]'
      : g === 'A'
      ? 'text-[#15803D]'
      : 'text-[#475569]';

  return (
    <ModalShell
      title="Menara Kage · Kronik Shinobi & Ekspansi Mitologi"
      subtitle="Jalani Babak I–IV beserta 4 Bab Ekspansi Yokai Agung & Elder Dragon (Lv.35–70), lengkapi Gerbang 3 Lapis, dan kumpulkan 10 Gelar Permanen berbonus stat pasif."
      onClose={onClose}
      maxWidthClass="max-w-5xl"
      rightSlot={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num text-xs font-extrabold">
          <span className="inline-flex items-center gap-1 text-[#FDE047]">
            <Crown className="h-3.5 w-3.5" />
            Reputasi {storyState.kageReputation}
          </span>
          <span aria-hidden="true" className="text-[#C8A575]">
            ·
          </span>
          <span className="text-[#86EFAC]">
            Bab {storyState.completedChapterIds.length}/{STORY_CHAPTERS.length}
          </span>
          <span aria-hidden="true" className="text-[#C8A575]">
            ·
          </span>
          <span className="text-[#FDE68A]">Rank S: {totalSRanks}</span>
        </div>
      }
    >
      <NpcHostBanner
        buildingId="kisah"
        greeting={
          equippedTitle
            ? `Selamat datang kembali, ${profile.name} sang "${equippedTitle.name}". Jalur ${dominantPath.name} memimpin kronikmu saat ini.`
            : undefined
        }
        className="mb-3"
      />

      {/* COMPACT CHRONICLE STATUS STRIP */}
      <div className="mb-4 grid grid-cols-1 gap-2.5 rounded-xl border border-[#8A653E] bg-[#1C1410] p-3 text-xs text-white sm:grid-cols-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DC2626]/60 bg-[#DC2626]/20 text-[#FCA5A5]">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[#E7CFA7]">Progres Ujian Pangkat</div>
            <div className="font-mono-num font-bold text-white">
              Chunin {chuninProg.done}/{chuninProg.total} · Jounin {jouninProg.done}/{jouninProg.total}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-white"
            style={{
              backgroundColor: `${dominantPath.color}33`,
              borderColor: `${dominantPath.color}99`,
            }}
          >
            <Flame className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[#E7CFA7]">Jalur Shinobi Dominan</div>
            <div className="truncate font-bold text-[#FDE68A]">
              {dominantPath.name} · Ending {(storyState.unlockedEndings ?? []).length}/3
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F59E0B]/60 bg-[#B45309]/25 text-[#FDE047]">
            <Award className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[#E7CFA7]">Gelar Permanen &amp; Pasif</div>
            <div className="truncate font-mono-num font-bold text-[#86EFAC]">
              {titlePassives.unlockedCount}/{STORY_PERMANENT_TITLES.length} Terbuka
              {titlePassives.atkPct > 0 || titlePassives.hpPct > 0
                ? ` (+${titlePassives.atkPct}% ATK · +${titlePassives.hpPct}% HP)`
                : ' · Buka untuk Bonus Stat'}
            </div>
          </div>
        </div>
      </div>

      {/* MODE 1: CHAPTER LIST & CHRONICLE TABS */}
      {phase.mode === 'list' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8A653E] pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'act_1', label: 'Babak I · Chunin' },
                  { id: 'act_2', label: 'Babak II · Jounin' },
                  { id: 'act_3', label: 'Babak III · Kage' },
                  { id: 'act_4', label: 'Babak IV · Pascakage' },
                  {
                    id: 'kronik',
                    label: `Gelar & Kronik (${titlePassives.unlockedCount}/${STORY_PERMANENT_TITLES.length})`,
                  },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setActiveTab(tab.id);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? tab.id === 'kronik'
                          ? 'border-[#78350F] bg-[#B45309] text-white'
                          : 'border-[#7F1D1D] bg-[#DC2626] text-white'
                        : 'border-[#A67C52] bg-[#E8D0A7] text-[#24160B] hover:bg-[#F5E6C8]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            {onNavigateModal && (
              <button
                type="button"
                onClick={() => {
                  soundFx.playMedallion();
                  onNavigateModal('desa');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1A120B] bg-gradient-to-b from-[#6B4426] to-[#3E2412] px-3 py-1.5 text-xs font-extrabold text-[#FDE047] hover:brightness-110 whitespace-nowrap cursor-pointer"
              >
                <Landmark className="h-3.5 w-3.5" />
                Pembangunan Desa
              </button>
            )}
          </div>

          {activeTab === 'kronik' ? (
            <div className="mt-4 space-y-5">
              {/* 3 SHINOBI PATHS & 3 ENDINGS */}
              <div className="rounded-xl border border-[#8A653E] bg-[#FAF0D7] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C8A575] pb-2">
                  <h3 className="font-display text-base font-extrabold text-[#1A120B]">
                    Jalur Shinobi &amp; 3 Ending Babak IV
                  </h3>
                  <span className="font-mono-num text-xs font-bold text-[#5C3A21]">
                    Ulangi dialog bab untuk menggeser jalur dan membuka semua ending
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                  {STORY_PATH_ORDER.map((pid) => {
                    const meta = STORY_PATHS[pid];
                    const score = storyState.pathScores?.[pid] ?? 0;
                    const maxScore = Math.max(
                      10,
                      ...STORY_PATH_ORDER.map((id) => storyState.pathScores?.[id] ?? 0)
                    );
                    const pct = Math.round((score / maxScore) * 100);
                    const isDominant = pid === dominantPathId && score > 0;
                    const endingUnlocked = (storyState.unlockedEndings ?? []).includes(pid);

                    return (
                      <div
                        key={pid}
                        className="rounded-lg border border-[#A67C52] bg-[#F5E6C8] p-3"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                          <span style={{ color: meta.color }}>
                            {meta.name}
                            {isDominant ? ' (Dominan)' : ''}
                          </span>
                          <span className="font-mono-num text-[#1A120B]">{score} poin</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#DFC496]">
                          <div
                            className="h-full transition-all duration-300"
                            style={{ width: `${Math.max(4, pct)}%`, backgroundColor: meta.color }}
                          />
                        </div>
                        <p className="mt-2 text-[11px] leading-snug text-[#4A2E16]">
                          {meta.description}
                        </p>
                        <div className="mt-2 border-t border-[#C8A575] pt-1.5 text-[11px] font-bold">
                          {endingUnlocked ? (
                            <span className="inline-flex items-center gap-1 text-[#15803D]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Ending Terbuka: {meta.endingTitle}
                            </span>
                          ) : (
                            <span className="text-[#785334]">
                              Ending Terkunci: {meta.endingTitle} (Bab 12)
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 8 PERMANENT TITLES + CUMULATIVE PASSIVE STATS */}
              <div className="rounded-xl border border-[#8A653E] bg-[#FAF0D7] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C8A575] pb-2">
                  <div>
                    <h3 className="font-display text-base font-extrabold text-[#1A120B]">
                      8 Gelar Permanen (Bonus Stat Pasif Kumulatif)
                    </h3>
                    <p className="text-xs text-[#5C3A21]">
                      Semua gelar yang terbuka langsung menambah kekuatan karakter secara permanen. Pilih satu untuk dipajang di Profil.
                    </p>
                  </div>
                  <div className="font-mono-num text-xs font-extrabold text-[#15803D]">
                    Total Aktif: +{titlePassives.atkPct}% ATK · +{titlePassives.hpPct}% HP · +
                    {titlePassives.cpPct}% CP · +{titlePassives.defPct}% DEF · +
                    {titlePassives.critPct}% CRIT · +{titlePassives.dodgePct}% HND · +
                    {titlePassives.speedFlat} SPD
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {STORY_PERMANENT_TITLES.map((title) => {
                    const unlocked = (storyState.unlockedTitleIds ?? []).includes(title.id);
                    const equipped = storyState.equippedTitleId === title.id;

                    return (
                      <div
                        key={title.id}
                        className={`flex items-start justify-between gap-3 rounded-lg border p-3 ${
                          unlocked
                            ? 'border-[#15803D]/55 bg-[#F0FDF4]'
                            : 'border-[#B89468] bg-[#F3E4C6] opacity-85'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                            <Star
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: unlocked ? title.accentColor : '#8A653E' }}
                            />
                            <span className="text-[#1A120B]">{title.name}</span>
                            {equipped && (
                              <span className="text-[11px] font-black text-[#B45309]">
                                · Terpasang
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 font-mono-num text-xs font-extrabold text-[#15803D]">
                            {title.passiveLabel}
                          </div>
                          <div className="mt-1 text-[11px] text-[#5C3A21]">
                            Syarat: {title.unlockRequirement}
                          </div>
                        </div>

                        <div className="shrink-0">
                          {unlocked ? (
                            equipped ? (
                              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#15803D]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Aktif
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleEquipTitle(title.id)}
                                className="rounded-lg border border-[#78350F] bg-[#B45309] px-2.5 py-1 text-[11px] font-extrabold text-white hover:brightness-110 whitespace-nowrap cursor-pointer"
                              >
                                Pasang Gelar
                              </button>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#785334]">
                              <Lock className="h-3 w-3" />
                              Terkunci
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* CHRONICLE DECISIONS LOG */}
              <div className="rounded-xl border border-[#8A653E] bg-[#FAF0D7] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C8A575] pb-2">
                  <h3 className="font-display text-base font-extrabold text-[#1A120B]">
                    Rekam Jejak Keputusan Kronik
                  </h3>
                  <span className="font-mono-num text-xs font-bold text-[#5C3A21]">
                    Legenda Kage Tuntas: {totalLegendaCleared}/{STORY_CHAPTERS.length} · Total Rank S:{' '}
                    {totalSRanks}
                  </span>
                </div>
                {(storyState.recordedChoices ?? []).length === 0 ? (
                  <p className="mt-3 text-xs text-[#5C3A21]">
                    Belum ada keputusan dialog bercabang yang tercatat. Jalankan bab kisah dan pilih sikap Shinobimu di hadapan para NPC!
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {[...(storyState.recordedChoices ?? [])].reverse().map((rec) => {
                      const ch = STORY_CHAPTER_BY_ID[rec.chapterId];
                      const pMeta = STORY_PATHS[rec.pathId];
                      return (
                        <div
                          key={rec.chapterId}
                          className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DFC496] pb-2 text-xs last:border-b-0"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-extrabold text-[#1A120B]">
                              {ch ? `Bab ${ch.chapterNumber}` : rec.chapterId}
                            </span>
                            <span className="mx-1.5 text-[#8A653E]">·</span>
                            <span className="text-[#3A2315]">“{rec.choiceLabel}”</span>
                          </div>
                          <span
                            className="shrink-0 font-extrabold"
                            style={{ color: pMeta.color }}
                          >
                            {pMeta.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {filteredChapters.map((chapter, idx) => {
                const done = storyState.completedChapterIds.includes(chapter.id);
                const lock = isStoryChapterUnlocked(chapter, profile, hasRequiredRank);
                const meta = kindMeta(chapter.kind);
                const IconComp = meta.icon;
                const masteryRec = storyState.chapterMastery?.[chapter.id];
                const bestOverall = getChapterBestOverallGrade(storyState, chapter.id);
                const rareMat = MATERIAL_BY_ID[chapter.rareMaterialId];

                return (
                  <MotionCard
                    key={chapter.id}
                    index={idx}
                    className={`rounded-xl border p-4 ${
                      done
                        ? 'border-[#15803D]/55 bg-[#F0FDF4]'
                        : lock.unlocked
                        ? 'border-[#8A653E] bg-[#FAF0D7]'
                        : 'border-[#8A653E]/70 bg-[#EFE6D4] opacity-85'
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                      <div className="min-w-0 flex-1">
                        {/* Unboxed clean metadata row (zero static pills) */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-extrabold">
                          <span
                            className="inline-flex items-center gap-1"
                            style={{ color: meta.color }}
                          >
                            <IconComp className="h-3.5 w-3.5" />
                            {meta.label}
                          </span>
                          {chapter.isExpansion && (
                            <>
                              <span aria-hidden="true" className="text-[#8A653E]">
                                ·
                              </span>
                              <span className="text-[#7E22CE]">
                                Ekspansi {chapter.chapterCode ?? 'EX'}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true" className="text-[#8A653E]">
                            ·
                          </span>
                          <span className="font-mono-num text-[#5C3A21]">
                            Min Lv.{chapter.minLevel}
                            {chapter.requiredRank ? ` · ${chapter.requiredRank}` : ''}
                            {(chapter.requiredMissionsCompleted ?? 0) > 0
                              ? ` · ${chapter.requiredMissionsCompleted} Misi`
                              : ''}
                            {(chapter.requiredHuntsCompleted ?? 0) > 0
                              ? ` · ${chapter.requiredHuntsCompleted} Perburuan`
                              : ''}
                          </span>
                          {done && (
                            <>
                              <span aria-hidden="true" className="text-[#8A653E]">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#15803D]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Tuntas {masteryRec?.clearCount ?? 1}x
                              </span>
                            </>
                          )}
                          {bestOverall && (
                            <>
                              <span aria-hidden="true" className="text-[#8A653E]">
                                ·
                              </span>
                              <span className={`font-mono-num font-black ${gradeColorClass(bestOverall)}`}>
                                Terbaik: Rank {bestOverall}
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="mt-1 font-display text-lg font-extrabold text-[#1A120B]">
                          {chapter.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-semibold text-[#5C3A21]">
                          {chapter.subtitle}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#3A2315]">
                          {chapter.narrativeIntro}
                        </p>

                        {/* Per-Difficulty Mastery Strip (N / V / L) */}
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num text-[11px] font-extrabold text-[#4A2E16]">
                          <span>Mastery:</span>
                          {STORY_DIFFICULTY_ORDER.map((diffId) => {
                            const dSpec = STORY_DIFFICULTIES[diffId];
                            const g = masteryRec?.bestGradeByDifficulty[diffId];
                            return (
                              <span
                                key={diffId}
                                className={g ? gradeColorClass(g) : 'text-[#8A653E]'}
                              >
                                {dSpec.name}: {g ? `Rank ${g}` : '—'}
                              </span>
                            );
                          })}
                          {(masteryRec?.maxContractsCleared ?? 0) > 0 && (
                            <span className="text-[#991B1B]">
                              · Rekor {masteryRec?.maxContractsCleared} Kontrak
                            </span>
                          )}
                        </div>

                        {chapter.unlockNote && (
                          <div className="mt-1.5 text-[11px] font-bold text-[#9A3412]">
                            ★ {chapter.unlockNote}
                          </div>
                        )}

                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono-num text-xs font-bold text-[#15803D]">
                          <span>+{chapter.rewardXp.toLocaleString('id-ID')} XP</span>
                          <span>+{chapter.rewardGold.toLocaleString('id-ID')} Gold</span>
                          <span>+{chapter.rewardTp} TP</span>
                          <span className="text-[#B45309]">
                            +{chapter.rewardReputation} Reputasi
                          </span>
                          {rareMat && (
                            <span className="text-[#7E22CE]">
                              Drop: {rareMat.name}
                            </span>
                          )}
                          {(chapter.rewardJiwaChakra ?? 0) > 0 && (
                            <span className="text-[#4338CA]">
                              +{chapter.rewardJiwaChakra} Jiwa Chakra
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2">
                        {chapter.huntBattle?.enemies[0]?.hdPortraitUrl && (
                          <div
                            className={`h-20 w-28 overflow-hidden rounded-lg border-2 border-[#D99B26] ${
                              chapter.isExpansion ? 'bg-[#FFFDF7] p-1' : 'bg-[#432612]'
                            }`}
                          >
                            <img
                              src={chapter.huntBattle.enemies[0].hdPortraitUrl}
                              alt={chapter.huntBattle.enemies[0].name}
                              referrerPolicy="no-referrer"
                              className={`h-full w-full ${
                                chapter.isExpansion ? 'object-contain' : 'object-cover'
                              }`}
                            />
                          </div>
                        )}

                        <ImpactButton
                          theme={chapter.kind === 'perburuan' ? 'api' : 'emas'}
                          disabled={!lock.unlocked}
                          onClick={() => {
                            if (!guardChapterUnlocked(chapter)) return;
                            soundFx.playClick();
                            setPhase({ mode: 'briefing', chapter });
                          }}
                          className="px-4 py-2 text-xs whitespace-nowrap"
                        >
                          {!lock.unlocked ? (
                            <span className="inline-flex items-center gap-1">
                              <Lock className="h-3.5 w-3.5" />
                              Terkunci
                            </span>
                          ) : done ? (
                            'Ulang & Tantang'
                          ) : (
                            'Jalankan Bab'
                          )}
                        </ImpactButton>

                        {!lock.unlocked && lock.reason && (
                          <span className="max-w-[220px] text-right text-[11px] font-semibold text-[#B91C1C]">
                            {lock.reason}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* GERBANG 3 LAPIS (Triple-Layer Progression Gate Breakdown) */}
                    {!lock.unlocked && lock.layers && (
                      <div className="mt-3 rounded-lg border border-[#A67C52] bg-[#F7ECD4] p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFC496] pb-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#7C2D12]">
                            <Shield className="h-3.5 w-3.5 text-[#B45309]" />
                            Gerbang 3 Lapis · Syarat Membuka Bab {chapter.chapterNumber}
                          </span>
                          <span className="font-mono-num text-[11px] font-extrabold text-[#5C3A21]">
                            {lock.layers.filter((l) => l.met).length}/3 Lapis Terbuka ·{' '}
                            {lock.gates.filter((g) => g.met).length}/{lock.gates.length} Syarat
                          </span>
                        </div>

                        <div className="mt-2.5 grid grid-cols-1 gap-2 lg:grid-cols-3">
                          {lock.layers.map((layerObj) => (
                            <div
                              key={layerObj.layer}
                              className={`rounded-lg border p-2.5 ${
                                layerObj.met
                                  ? 'border-[#15803D]/45 bg-[#ECFDF5]'
                                  : 'border-[#C8A575] bg-[#FFFDF7]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 border-b border-[#E5D3B3] pb-1.5 text-[11px] font-extrabold">
                                <span
                                  className={
                                    layerObj.met ? 'text-[#14532D]' : 'text-[#7C2D12]'
                                  }
                                >
                                  {layerObj.title}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 whitespace-nowrap ${
                                    layerObj.met ? 'text-[#15803D]' : 'text-[#B91C1C]'
                                  }`}
                                >
                                  {layerObj.met ? (
                                    <>
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                      Lolos
                                    </>
                                  ) : (
                                    <>
                                      <Lock className="h-3 w-3" />
                                      Terkunci
                                    </>
                                  )}
                                </span>
                              </div>

                              <div className="mt-2 space-y-1.5">
                                {layerObj.items.map((gate) => {
                                  const targetModal: 'misi' | 'perburuan' | 'ujian' | null =
                                    !gate.met && onNavigateModal && gate.actionModal
                                      ? gate.actionModal === 'missions'
                                        ? 'misi'
                                        : gate.actionModal === 'hunting'
                                        ? 'perburuan'
                                        : 'ujian'
                                      : null;

                                  return (
                                    <div
                                      key={gate.key}
                                      className="flex items-center justify-between gap-2 text-[11px]"
                                    >
                                      <div className="flex min-w-0 items-center gap-1.5">
                                        {gate.met ? (
                                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                                        ) : (
                                          <Lock className="h-3 w-3 shrink-0 text-[#B45309]" />
                                        )}
                                        <span
                                          className={`truncate font-bold ${
                                            gate.met ? 'text-[#14532D]' : 'text-[#3A2315]'
                                          }`}
                                          title={gate.label}
                                        >
                                          {gate.label}
                                        </span>
                                      </div>

                                      <div className="flex shrink-0 items-center gap-1.5">
                                        <span
                                          className={`font-mono-num text-[10.5px] font-extrabold whitespace-nowrap ${
                                            gate.met ? 'text-[#15803D]' : 'text-[#9A3412]'
                                          }`}
                                        >
                                          {gate.detail}
                                        </span>
                                        {targetModal && gate.actionLabel && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              soundFx.playClick();
                                              onNavigateModal?.(targetModal);
                                            }}
                                            className="inline-flex items-center gap-0.5 rounded border border-[#1A120B] bg-gradient-to-b from-[#6B4426] to-[#3E2412] px-1.5 py-0.5 text-[10px] font-extrabold text-[#FDE047] hover:brightness-110 cursor-pointer whitespace-nowrap"
                                          >
                                            {gate.actionLabel}
                                            <ChevronRight className="h-3 w-3" />
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </MotionCard>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* MODE 2: STORY BRIEFING + DIFFICULTY & CHALLENGE CONTRACTS */}
      {phase.mode === 'briefing' && (() => {
        const ch = phase.chapter;
        const alreadyCleared = storyState.completedChapterIds.includes(ch.id);
        const masteryRec = storyState.chapterMastery?.[ch.id];
        const preview = computeStoryRewardPreview(
          ch,
          selectedDifficulty,
          activeContracts,
          !alreadyCleared
        );
        const diffSpec = STORY_DIFFICULTIES[selectedDifficulty];

        return (
          <div className="rounded-2xl border-2 border-[#432612] bg-[#FAF0D7] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C8A575] pb-3">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#DC2626]">
                  {ch.actTitle}
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#1A120B]">
                  {ch.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPhase({ mode: 'list' })}
                className="rounded-lg border border-[#8A653E] bg-[#F5E6C8] px-3 py-1.5 text-xs font-bold text-[#3A2315] hover:bg-[#E8D0A7] cursor-pointer whitespace-nowrap"
              >
                ← Daftar Bab
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-4 md:flex-row">
              {ch.huntBattle?.enemies[0]?.hdPortraitUrl && (
                <div className="w-full shrink-0 overflow-hidden rounded-xl border-2 border-[#D99B26] bg-[#432612] md:w-56">
                  <img
                    src={ch.huntBattle.enemies[0].hdPortraitUrl}
                    alt={ch.huntBattle.enemies[0].name}
                    referrerPolicy="no-referrer"
                    className="h-40 w-full object-cover"
                  />
                  <div className="p-3 text-xs text-white">
                    <div className="font-bold text-[#FDE047]">{ch.huntBattle.monsterClass}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-[#F5D6A3]">
                      <span>Kelemahan:</span>
                      <ElementEmblem category={ch.huntBattle.weaknessElement} size={16} />
                      <strong className="text-white">
                        {ELEMENT_INFO[ch.huntBattle.weaknessElement].name}
                      </strong>
                    </div>
                    <div className="mt-1 text-[11px] text-[#FCA5A5]">
                      Bagian Pecah: {ch.huntBattle.breakablePart}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex-1 space-y-4">
                <p className="rounded-xl border border-[#C8A575] bg-[#F5E6C8] p-3.5 text-sm leading-relaxed text-[#24160B]">
                  “{ch.narrativeIntro}”
                </p>

                {/* DIFFICULTY SELECTOR */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-[#1A120B]">
                    <span>Pilih Tingkat Kesulitan</span>
                    <span className="font-mono-num text-[#78350F]">
                      Pengali Hadiah: {preview.totalMultiplierPct}%
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {STORY_DIFFICULTY_ORDER.map((dId) => {
                      const spec = STORY_DIFFICULTIES[dId];
                      const active = selectedDifficulty === dId;
                      const bestG = masteryRec?.bestGradeByDifficulty[dId];
                      return (
                        <button
                          key={dId}
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            setSelectedDifficulty(dId);
                          }}
                          className={`rounded-xl border-2 p-2.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1A120B] bg-[#432612] text-white'
                              : 'border-[#A67C52] bg-[#F5E6C8] text-[#1A120B] hover:bg-[#EFE0BE]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-extrabold">
                            <span style={{ color: active ? '#FDE047' : spec.accentColor }}>
                              {spec.name}
                            </span>
                            <span className="font-mono-num text-[11px]">
                              {bestG ? `Rank ${bestG}` : 'Baru'}
                            </span>
                          </div>
                          <div
                            className={`mt-1 text-[11px] leading-snug ${
                              active ? 'text-[#F5E6C8]' : 'text-[#5C3A21]'
                            }`}
                          >
                            {dId === 'normal'
                              ? 'Skala standar cerita'
                              : dId === 'veteran'
                              ? '+45% HP · +1 Mat · +1 Jiwa'
                              : '+110% HP · +2 Mat · Trofi · +2 Jiwa'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1.5 text-[11px] font-semibold text-[#5C3A21]">
                    {diffSpec.description}
                  </div>
                </div>

                {/* 4 STACKABLE CHALLENGE CONTRACTS */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-[#1A120B]">
                    <span>Kontrak Tantangan Opsional (Dapat Ditumpuk)</span>
                    <span className="font-mono-num text-[#991B1B]">
                      {activeContracts.length}/4 Aktif
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {STORY_CHALLENGE_CONTRACTS.map((c) => {
                      const on = activeContracts.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleContract(c.id)}
                          className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                            on
                              ? 'border-[#991B1B] bg-[#FEF2F2] text-[#7F1D1D]'
                              : 'border-[#B89468] bg-[#F5E6C8] text-[#24160B] hover:bg-[#EFE0BE]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                            <span>
                              {on ? '✓ ' : '+ '}
                              {c.name}
                            </span>
                            <span className="font-mono-num text-[11px] text-[#B91C1C]">
                              +{c.rewardBonusPct}%
                              {c.extraMaterialCount > 0 ? ` · +${c.extraMaterialCount} Mat` : ''}
                              {c.extraJiwaChakra > 0 ? ` · +${c.extraJiwaChakra} Jiwa` : ''}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] leading-snug opacity-85">
                            {c.ruleSummary}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* LIVE TABULAR REWARD PREVIEW */}
                <div className="rounded-xl border border-[#8A653E] bg-[#FFFBEB] p-3 text-xs">
                  <div className="font-extrabold text-[#78350F]">
                    Pratinjau Hadiah ({alreadyCleared ? 'Mode Replay' : 'Penyelesaian Pertama'} ·{' '}
                    {diffSpec.name}):
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono-num font-extrabold text-[#15803D]">
                    <span>+{preview.xp.toLocaleString('id-ID')} XP</span>
                    <span>+{preview.gold.toLocaleString('id-ID')} Gold</span>
                    <span>+{preview.tp} TP</span>
                    <span className="text-[#B45309]">+{preview.reputation} Reputasi</span>
                    {preview.jiwaChakra > 0 && (
                      <span className="text-[#4338CA]">+{preview.jiwaChakra} Jiwa Chakra</span>
                    )}
                    {preview.scrolls > 0 && (
                      <span className="text-[#7E22CE]">+{preview.scrolls} Gulungan</span>
                    )}
                    {preview.materials.map((m) => (
                      <span key={m.materialId} className="text-[#9A3412]">
                        +{m.count}x {MATERIAL_BY_ID[m.materialId]?.name ?? m.materialId}
                      </span>
                    ))}
                  </div>
                </div>

                {/* LAUNCH ACTIONS */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {alreadyCleared && (
                    <button
                      type="button"
                      onClick={() => beginChapterTrial(ch)}
                      className="rounded-lg border border-[#8A653E] bg-[#E8D0A7] px-3.5 py-2 text-xs font-extrabold text-[#24160B] hover:bg-[#DFC496] whitespace-nowrap cursor-pointer"
                    >
                      Lewati Dialog → Langsung{' '}
                      {ch.kind === 'perburuan' ? 'Pertempuran' : 'Ujian'}
                    </button>
                  )}
                  <ImpactButton
                    theme={ch.kind === 'perburuan' ? 'api' : 'emas'}
                    onClick={() => startChapterDialogue(ch)}
                    className="px-5 py-2.5 text-sm whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2">
                      {ch.kind === 'perburuan' ? (
                        <Swords className="h-4 w-4" />
                      ) : ch.kind === 'hand_sign' ? (
                        <Hand className="h-4 w-4" />
                      ) : (
                        <Landmark className="h-4 w-4" />
                      )}
                      Mulai Dialog &amp; Jalankan Bab
                    </span>
                  </ImpactButton>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODE 3: INTERACTIVE NPC DIALOGUE & BRANCHING PATH CHOICES */}
      {phase.mode === 'dialogue' && (() => {
        const ch = phase.chapter;
        const currentLine = ch.dialogueScene[phase.lineIdx];
        if (!currentLine) return null;
        const alreadyCleared = storyState.completedChapterIds.includes(ch.id);
        const showingReply = Boolean(phase.pendingReply);
        const speakerName = phase.pendingReply?.speaker ?? currentLine.speaker;
        const speakerRole = phase.pendingReply?.role ?? currentLine.role;
        const portraitId = phase.pendingReply?.portraitId ?? currentLine.portraitId;
        const speechText = phase.pendingReply?.text ?? currentLine.text;

        return (
          <div className="rounded-2xl border-2 border-[#432612] bg-[#FAF0D7] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C8A575] pb-3">
              <div>
                <div className="font-mono-num text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                  Dialog Kronik · Adegan {phase.lineIdx + 1}/{ch.dialogueScene.length}
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#1A120B]">
                  {ch.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {alreadyCleared && (
                  <button
                    type="button"
                    onClick={() => beginChapterTrial(ch)}
                    className="rounded-lg border border-[#8A653E] bg-[#E8D0A7] px-3 py-1.5 text-xs font-extrabold text-[#24160B] hover:bg-[#DFC496] cursor-pointer whitespace-nowrap"
                  >
                    Lewati Dialog
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPhase({ mode: 'briefing', chapter: ch })}
                  className="rounded-lg border border-[#8A653E] bg-[#F5E6C8] px-3 py-1.5 text-xs font-bold text-[#3A2315] hover:bg-[#E8D0A7] cursor-pointer whitespace-nowrap"
                >
                  ← Briefing
                </button>
              </div>
            </div>

            {/* Active NPC Speaker Stage */}
            <div className="mt-4 flex flex-col items-start gap-4 rounded-xl border-2 border-[#432612] bg-[#24160E] p-4 text-white sm:flex-row sm:items-center">
              <NpcPortrait
                portraitId={portraitId}
                speakerName={speakerName}
                tone={currentLine.tone}
                size={88}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-display text-base font-extrabold text-[#FDE047]">
                    {speakerName}
                  </span>
                  <span aria-hidden="true" className="text-[#C8A575]">
                    ·
                  </span>
                  <span className="text-xs font-bold text-[#E7CFA7]">{speakerRole}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#FFF8EA]">“{speechText}”</p>
                {phase.pendingReply && (
                  <div className="mt-2 text-[11px] font-extrabold text-[#86EFAC]">
                    Sikapmu dicatat ke Jalur{' '}
                    {STORY_PATHS[phase.pendingReply.chosenPathId].name}: “
                    {phase.pendingReply.chosenLabel}”
                  </div>
                )}
              </div>
            </div>

            {/* Branching Choices OR Continue Button */}
            {!showingReply && currentLine.choices && currentLine.choices.length > 0 ? (
              <div className="mt-4 space-y-2.5">
                <div className="text-xs font-extrabold text-[#5C3A21]">
                  Pilih Sikap Shinobimu (Memengaruhi Jalur Shinobi &amp; Ending Babak IV):
                </div>
                {currentLine.choices.map((choice) => {
                  const pMeta = STORY_PATHS[choice.pathId];
                  return (
                    <button
                      key={choice.label}
                      type="button"
                      onClick={() => handleDialogueChoice(choice)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border-2 border-[#A67C52] bg-[#F5E6C8] p-3.5 text-left transition-colors hover:border-[#DC2626] hover:bg-[#FFF5E6] cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-sm font-extrabold text-[#1A120B]">
                          “{choice.label}”
                        </div>
                        <div
                          className="mt-0.5 text-xs font-extrabold"
                          style={{ color: pMeta.color }}
                        >
                          {choice.summary}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#5C3A21]" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 flex justify-end">
                <ImpactButton
                  theme={
                    phase.lineIdx + 1 >= ch.dialogueScene.length && ch.kind === 'perburuan'
                      ? 'api'
                      : 'emas'
                  }
                  onClick={handleAdvanceDialogue}
                  className="px-6 py-2.5 text-sm whitespace-nowrap"
                >
                  {phase.lineIdx + 1 < ch.dialogueScene.length
                    ? 'Lanjutkan Dialog →'
                    : ch.kind === 'perburuan'
                    ? 'Masuk Arena Pertempuran!'
                    : ch.kind === 'hand_sign'
                    ? 'Mulai Ujian Segel Tangan!'
                    : 'Masuk Sidang Dewan!'}
                </ImpactButton>
              </div>
            )}
          </div>
        );
      })()}

      {/* MODE 4: INTERACTIVE POLITICAL COUNCIL TRIAL */}
      {phase.mode === 'politik' && (() => {
        const dilemmas = phase.chapter.politicalDilemmas ?? [];
        const current = dilemmas[phase.dilemmaIdx];
        const totalScore = keamanan + rakyat + aliansi;
        const passTarget = getScaledPoliticalPassTarget(
          phase.chapter.politicalPassTotal ?? 165,
          selectedDifficulty,
          activeContracts
        );

        return (
          <div className="rounded-2xl border-2 border-[#432612] bg-[#FAF0D7] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C8A575] pb-3">
              <div>
                <div className="text-xs font-bold uppercase text-[#B45309]">
                  Sidang Politik Dewan · Agenda {Math.min(phase.dilemmaIdx + 1, dilemmas.length)}/
                  {dilemmas.length} · {STORY_DIFFICULTIES[selectedDifficulty].name}
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#1A120B]">
                  {phase.chapter.title}
                </h3>
              </div>
              <div className="font-mono-num text-xs font-extrabold text-[#1A120B]">
                Skor Dewan:{' '}
                <span className={totalScore >= passTarget ? 'text-[#15803D]' : 'text-[#DC2626]'}>
                  {totalScore}
                </span>{' '}
                / {passTarget} (Rank S: {Math.min(240, passTarget + 24)})
              </div>
            </div>

            {/* 3 Governance Meters */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { label: 'Keamanan Desa', val: keamanan, color: '#DC2626', icon: Shield },
                { label: 'Kepercayaan Rakyat', val: rakyat, color: '#15803D', icon: Users },
                { label: 'Stabilitas Aliansi', val: aliansi, color: '#2563EB', icon: Landmark },
              ].map((m) => {
                const IconM = m.icon;
                return (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[#8A653E] bg-[#F5E6C8] p-3"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#24160B]">
                      <span className="inline-flex items-center gap-1.5">
                        <IconM className="h-3.5 w-3.5" style={{ color: m.color }} />
                        {m.label}
                      </span>
                      <span className="font-mono-num">{m.val}/100</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#DFC496]">
                      <div
                        className="h-full transition-all duration-300"
                        style={{ width: `${m.val}%`, backgroundColor: m.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {lastCouncilFeedback && (
              <div className="mt-3 rounded-lg border border-[#93C5FD] bg-[#EFF6FF] px-3.5 py-2 text-xs font-semibold text-[#1E3A8A]">
                Reaksi Dewan: {lastCouncilFeedback}
              </div>
            )}

            {politicalFailed ? (
              <div className="mt-5 rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] p-5 text-center">
                <h4 className="font-display text-lg font-extrabold text-[#991B1B]">
                  Mosi Dewan Belum Tercapai ({totalScore}/{passTarget})
                </h4>
                <p className="mt-1 text-xs text-[#7F1D1D]">
                  Beberapa faksi menolak usulanmu karena ketimpangan antara keamanan, rakyat, dan
                  aliansi. Susun ulang strategimu!
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <ImpactButton
                    theme="emas"
                    onClick={() => beginChapterTrial(phase.chapter)}
                    className="px-5 py-2 text-xs"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" />
                      Ulangi Sidang Dewan
                    </span>
                  </ImpactButton>
                  <button
                    type="button"
                    onClick={() => setPhase({ mode: 'briefing', chapter: phase.chapter })}
                    className="rounded-lg border border-[#8A653E] bg-[#FAF0D7] px-4 py-2 text-xs font-bold text-[#3A2315] cursor-pointer"
                  >
                    Ubah Kesulitan
                  </button>
                </div>
              </div>
            ) : (
              current && (
                <div className="mt-5">
                  <div className="flex items-start gap-3.5 rounded-xl border border-[#1E293B] bg-[#432612] p-4 text-white">
                    <NpcPortrait
                      portraitId={current.portraitId}
                      speakerName={current.speaker}
                      size={64}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#FDE047]">
                        {current.speaker} ·{' '}
                        <span className="text-[#E7CFA7]">{current.role}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#F1F5F9]">
                        “{current.situation}”
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {current.choices.map((ch) => (
                      <button
                        key={ch.label}
                        type="button"
                        onClick={() => handlePoliticalChoice(ch)}
                        className="w-full rounded-xl border-2 border-[#8A653E] bg-[#F5E6C8] p-3.5 text-left transition-all hover:border-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <div className="font-display text-sm font-extrabold text-[#1A120B]">
                          {ch.label}
                        </div>
                        <div className="mt-0.5 text-xs text-[#5C3A21]">{ch.summary}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        );
      })()}

      {/* MODE 5: INTERACTIVE HAND SIGN MINIGAME */}
      {phase.mode === 'hand_sign' && (() => {
        const rounds = phase.chapter.handSignRounds ?? [];
        const currentRound = rounds[phase.roundIdx];
        if (!currentRound) return null;
        const pctTime = Math.max(0, Math.round((timeLeft / Math.max(1, roundMaxSec)) * 100));

        return (
          <div className="rounded-2xl border-2 border-[#1E293B] bg-[#432612] p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#6B4423] pb-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                  Ujian Segel Tangan · Ronde {phase.roundIdx + 1}/{rounds.length} ·{' '}
                  {STORY_DIFFICULTIES[selectedDifficulty].name}
                  {activeContracts.includes('iron_will') ? ' · Sumpah Sempurna (0 Salah)' : ''}
                </div>
                <h3 className="font-display text-lg font-extrabold text-white">
                  {currentRound.jutsuTitle}
                </h3>
                <p className="text-xs text-[#E7CFA7]">{currentRound.description}</p>
              </div>
              <div className="flex items-center gap-3 font-mono-num text-xs font-bold">
                <span className="inline-flex items-center gap-1 rounded bg-[#5E381B] px-2.5 py-1 text-[#FDE047]">
                  <Flame className="h-3.5 w-3.5 text-[#F97316]" />
                  Kombo: {streak}x
                </span>
                <span className="text-[#FCA5A5]">Salah: {mistakes}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 ${
                    timeLeft <= 5
                      ? 'bg-[#DC2626] text-white animate-pulse'
                      : 'bg-[#5E381B] text-[#7DD3FC]'
                  }`}
                >
                  <Timer className="h-3.5 w-3.5" />
                  {timeLeft}d
                </span>
              </div>
            </div>

            {/* Timer Bar */}
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#5E381B]">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${pctTime}%`,
                  backgroundColor: timeLeft <= 5 ? '#EF4444' : '#38BDF8',
                }}
              />
            </div>

            {/* Target Sequence Strip */}
            <div
              className={`mt-4 flex flex-wrap items-center justify-center gap-3 rounded-xl border-2 p-4 ${
                wrongFlash
                  ? 'border-[#EF4444] bg-[#450A0A]/70'
                  : 'border-[#6B4423] bg-[#3E2412]'
              }`}
            >
              {currentRound.sequence.map((sealId, idx) => {
                const seal = HAND_SEAL_BY_ID[sealId];
                const completed = idx < stepIdx;
                const active = idx === stepIdx;
                return (
                  <div
                    key={`${sealId}_${idx}`}
                    className={`flex min-w-[78px] flex-col items-center rounded-xl border-2 px-3 py-2 transition-all ${
                      completed
                        ? 'border-[#22C55E] bg-[#14532D]/80 text-[#BBF7D0]'
                        : active
                        ? 'scale-105 border-[#FACC15] bg-[#5E381B] text-white shadow-[0_0_16px_rgba(250,204,21,0.45)]'
                        : 'border-[#5E381B] bg-[#1C120B] text-[#A88563]'
                    }`}
                  >
                    <span className="font-display text-2xl font-black leading-none">
                      {seal?.kanji}
                    </span>
                    <span className="mt-1 text-[11px] font-extrabold">{seal?.romaji}</span>
                    <span className="text-[10px] opacity-80">{seal?.indoName}</span>
                  </div>
                );
              })}
            </div>

            {handSignFailed ? (
              <div className="mt-5 rounded-xl border-2 border-[#DC2626] bg-[#450A0A]/80 p-5 text-center">
                <h4 className="font-display text-lg font-extrabold text-[#FCA5A5]">
                  {handSignFailReason}
                </h4>
                <p className="mt-1 text-xs text-[#FECACA]">
                  Fokus pada segel yang disorot emas dan tekan secara berurutan tanpa panik.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <ImpactButton
                    theme="petir"
                    onClick={() => {
                      const retrySec = getScaledHandSignTimeLimit(
                        currentRound.timeLimitSec,
                        selectedDifficulty,
                        activeContracts
                      );
                      setStepIdx(0);
                      setStreak(0);
                      setMistakes(0);
                      setHandSignFailed(false);
                      setRoundMaxSec(retrySec);
                      setTimeLeft(retrySec);
                    }}
                    className="px-5 py-2 text-xs"
                  >
                    Coba Lagi Ronde Ini
                  </ImpactButton>
                  <button
                    type="button"
                    onClick={() => setPhase({ mode: 'briefing', chapter: phase.chapter })}
                    className="rounded-lg border border-[#8A653E] bg-[#5E381B] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Ubah Kesulitan
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-4 text-center text-xs font-semibold text-[#F5D6A3]">
                  Klik segel yang disorot emas:{' '}
                  <strong className="text-[#FDE047]">
                    {HAND_SEAL_BY_ID[currentRound.sequence[stepIdx]]?.romaji} (
                    {HAND_SEAL_BY_ID[currentRound.sequence[stepIdx]]?.indoName})
                  </strong>
                </div>

                {/* 12 Zodiac Hand Seals Grid */}
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                  {HAND_SEALS_CATALOG.map((seal) => (
                    <button
                      key={seal.id}
                      type="button"
                      onClick={() => handleSealClick(seal.id)}
                      className="group flex flex-col items-center rounded-xl border border-[#6B4423] bg-[#5E381B] px-2 py-2.5 text-center transition-all hover:-translate-y-0.5 hover:border-[#FACC15] hover:bg-[#7A4B26] active:scale-95 cursor-pointer"
                    >
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-lg font-black text-white shadow"
                        style={{ backgroundColor: seal.color }}
                      >
                        {seal.kanji}
                      </span>
                      <span className="mt-1 text-xs font-extrabold text-white">{seal.romaji}</span>
                      <span className="text-[10px] text-[#E7CFA7]">{seal.indoName}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        );
      })()}

      {/* MODE 6: EPILOGUE WITH MASTERY RANK & REWARDS */}
      {phase.mode === 'epilogue' && (
        <div className="rounded-2xl border-2 border-[#15803D] bg-[#F0FDF4] p-6 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#15803D]" />
          <div className="mt-2 font-mono-num text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
            {STORY_DIFFICULTIES[phase.difficulty].name} · Mastery Rank {phase.grade}
            {phase.contractIds.length > 0
              ? ` · ${phase.contractIds.length} Kontrak Tantangan`
              : ''}
          </div>
          <h3 className="mt-1 font-display text-2xl font-extrabold text-[#14532D]">
            {phase.chapter.title} — Tuntas!
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#166534]">
            “{phase.summaryText}”
          </p>

          <div className="mt-4 inline-flex flex-wrap justify-center gap-x-3 gap-y-1.5 rounded-xl border border-[#86EFAC] bg-[#FAF0D7] px-4 py-2.5 font-mono-num text-xs font-extrabold text-[#15803D]">
            <span>+{phase.rewards.xp.toLocaleString('id-ID')} XP</span>
            <span>+{phase.rewards.gold.toLocaleString('id-ID')} Gold</span>
            <span>+{phase.rewards.tp} TP</span>
            <span className="text-[#B45309]">+{phase.rewards.reputation} Reputasi Kage</span>
            {phase.rewards.jiwaChakra > 0 && (
              <span className="text-[#4338CA]">+{phase.rewards.jiwaChakra} Jiwa Chakra</span>
            )}
            {phase.rewards.materials.map((m) => (
              <span key={m.materialId} className="text-[#9A3412]">
                +{m.count}x {MATERIAL_BY_ID[m.materialId]?.name ?? m.materialId}
              </span>
            ))}
          </div>

          {phase.newlyUnlockedTitles.length > 0 && (
            <div className="mx-auto mt-4 max-w-lg rounded-xl border-2 border-[#D97706] bg-[#FEF3C7] p-3 text-xs font-extrabold text-[#78350F]">
              ★ Gelar Permanen Baru Terbuka:{' '}
              {phase.newlyUnlockedTitles
                .map((t) => `${t.name} (${t.passiveLabel})`)
                .join(' · ')}
            </div>
          )}

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <ImpactButton
              theme="emas"
              onClick={() => setPhase({ mode: 'list' })}
              className="px-6 py-2.5 text-sm"
            >
              Lanjut ke Daftar Bab Kisah
            </ImpactButton>
            <button
              type="button"
              onClick={() => setPhase({ mode: 'briefing', chapter: phase.chapter })}
              className="rounded-lg border border-[#8A653E] bg-[#FAF0D7] px-4 py-2 text-xs font-extrabold text-[#3A2315] hover:bg-[#E8D0A7] cursor-pointer"
            >
              Ulang Bab Ini
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
};
