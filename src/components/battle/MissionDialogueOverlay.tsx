import React, { useEffect, useState } from 'react';
import { ChevronRight, FastForward, ScrollText, Swords, Trophy } from '../sprites/NinjaSagaIcons';
import { motion } from 'motion/react';
import { soundFx } from '../../game/sound';
import type { MissionDialogueLine } from '../../game/types';
import { NpcPortrait } from '../sprites/NpcPortrait';
import { ParchmentSwirlWatermark, RivetedCornerBrackets } from '../ui/NinjaSagaChrome';
import { ImpactButton, SakugaButton } from '../vfx';

interface MissionDialogueOverlayProps {
  mode: 'intro' | 'outro';
  missionTitle: string;
  arcName?: string;
  playerName: string;
  lines: MissionDialogueLine[];
  onComplete: () => void;
}

function interpolatePlayerName(text: string, playerName: string): string {
  return text.replace(/\[playername\]/gi, playerName);
}

function getSpeakerStyle(speaker: string, tone?: MissionDialogueLine['tone']) {
  if (tone === 'enemy') {
    return {
      accentText: 'text-[#991B1B]',
      badgeText: 'Lawan',
    };
  }
  const lower = speaker.toLowerCase();
  if (lower.includes('hokage') || lower.includes('yudai') || lower.includes('tetua')) {
    return {
      accentText: 'text-[#92400E]',
      badgeText: 'Kage',
    };
  }
  if (
    lower.includes('michi') ||
    lower.includes('yuna') ||
    lower.includes('mai') ||
    lower.includes('aiko') ||
    lower.includes('chiyo')
  ) {
    return {
      accentText: 'text-[#9D174D]',
      badgeText: 'Desa',
    };
  }
  return {
    accentText: 'text-[#1E40AF]',
    badgeText: 'Shinobi',
  };
}

export const MissionDialogueOverlay: React.FC<MissionDialogueOverlayProps> = ({
  mode,
  missionTitle,
  arcName,
  playerName,
  lines,
  onComplete,
}) => {
  const [lineIdx, setLineIdx] = useState(0);

  const safeIdx = Math.min(lineIdx, Math.max(0, lines.length - 1));
  const current = lines[safeIdx];
  const isLast = safeIdx >= lines.length - 1;

  const handleNext = () => {
    soundFx.playMissionUiTap();
    if (isLast) {
      onComplete();
    } else {
      setLineIdx((i) => i + 1);
    }
  };

  const handleSkip = () => {
    soundFx.playMissionUiTap();
    onComplete();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeIdx, isLast]);

  if (!current) return null;

  const speakerStyle = getSpeakerStyle(current.speaker, current.tone);
  const resolvedText = interpolatePlayerName(current.text, playerName);

  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center bg-[#140A05]/68 p-3 sm:items-center sm:p-6 backdrop-blur-[2px]">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="ns-wood-frame relative w-full max-w-2xl rounded-xl p-[6px] shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
      >
        <RivetedCornerBrackets size="sm" />

        <div className="ns-parchment-canvas relative overflow-hidden rounded-[8px] border-2 border-[#3C2210]">
          <ParchmentSwirlWatermark />

          {/* Header Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#6B4121] bg-gradient-to-b from-[#694022] via-[#533118] to-[#3E2310] px-4 py-2 text-[#FFF4DC]">
            <div className="flex min-w-0 items-center gap-2">
              {mode === 'intro' ? (
                <ScrollText className="h-4 w-4 shrink-0 text-[#FDE047]" />
              ) : (
                <Trophy className="h-4 w-4 shrink-0 text-[#FDE047]" />
              )}
              <span className="font-ns-title ns-outline-sm text-sm font-bold truncate">
                {mode === 'intro' ? 'Briefing Misi' : 'Laporan Misi Selesai'}
              </span>
              {arcName && (
                <span className="hidden text-xs font-semibold text-[#E8CFA5] sm:inline truncate">
                  · {arcName}
                </span>
              )}
            </div>
            <span className="font-mono-num shrink-0 text-xs font-extrabold text-[#FFE57F]">
              Dialog {safeIdx + 1} / {lines.length}
            </span>
          </div>

          {/* Dialogue Content */}
          <div
            onClick={handleNext}
            className="relative z-10 cursor-pointer p-4 sm:p-5 select-none"
          >
            <div className="mb-2 text-[11px] font-bold text-[#6B4121] truncate">
              {missionTitle}
            </div>

            <div className="flex items-start gap-3.5 sm:gap-4">
              {/* Classic Ninja Saga Bust-Up NPC / Story Boss Portrait */}
              <motion.div
                key={`${current.speaker}_${safeIdx}`}
                initial={{ opacity: 0.4, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="shrink-0"
              >
                <NpcPortrait
                  speakerName={current.speaker}
                  tone={current.tone}
                  size={88}
                  flipX={current.tone === 'enemy'}
                />
              </motion.div>

              {/* Speech Box */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span
                    className={`font-ns-title text-base sm:text-lg font-extrabold ${speakerStyle.accentText}`}
                  >
                    {current.speaker}
                  </span>
                  <span className="text-xs font-bold text-[#6B4121]">
                    · {current.role ?? speakerStyle.badgeText}
                  </span>
                </div>

                <div className="ns-parchment-card mt-2 rounded-lg p-3.5 text-sm sm:text-[15px] font-semibold leading-relaxed text-[#1A0F07]">
                  “{resolvedText}”
                </div>
              </div>
            </div>

            {/* Footer Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#7A4E27]/40 pt-3"
            >
              <span className="text-[11px] font-bold text-[#5C3A21]">
                Klik kotak atau tekan Enter untuk melanjutkan
              </span>

              <div className="flex items-center gap-2">
                <SakugaButton
                  variant="cedar"
                  size="sm"
                  onClick={handleSkip}
                  className="whitespace-nowrap"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  Lewati
                </SakugaButton>

                <ImpactButton
                  theme={mode === 'intro' ? 'api' : 'emas'}
                  onClick={handleNext}
                  className="whitespace-nowrap"
                >
                  {isLast ? (
                    mode === 'intro' ? (
                      <>
                        <Swords className="h-4 w-4" />
                        Mulai Pertarungan
                      </>
                    ) : (
                      <>
                        <Trophy className="h-4 w-4" />
                        Lihat Hadiah
                      </>
                    )
                  ) : (
                    <>
                      Lanjut
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </ImpactButton>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
