import React, { useEffect, useMemo, useState } from 'react';
import {
  getOrCreateJutsuSpritesheet,
  JUTSU_SHEET_FRAME_COUNT,
  subscribeSumieJutsuReady,
} from '../../game/jutsuSpritesheetAtlas';
import type { JutsuCategory } from '../../game/types';

export interface JutsuSpritesheetPlayerProps {
  jutsuId?: string;
  category?: JutsuCategory;
  /** Rendered square size in px */
  size?: number;
  /** Optional external normalized 0..1 progress (e.g. synced with projectile flight) */
  progress?: number;
  /** Frame window start (inclusive, 0..5) */
  startFrame?: number;
  /** Frame window end (inclusive, 0..5) */
  endFrame?: number;
  /** Classic Flash animation playback speed when progress is omitted */
  fps?: number;
  /** Loop playback when progress is omitted */
  loop?: boolean;
  /** Facing direction (mirrors sheet horizontally when facing left) */
  facing?: 'right' | 'left';
  className?: string;
}

/**
 * Plays a jutsu's baked 6-frame Flash-style horizontal spritesheet using crisp
 * stepped background-position offsets (zero canvas re-drawing per frame).
 */
export const JutsuSpritesheetPlayer: React.FC<JutsuSpritesheetPlayerProps> = ({
  jutsuId,
  category = 'api',
  size = 156,
  progress,
  startFrame = 0,
  endFrame = JUTSU_SHEET_FRAME_COUNT - 1,
  fps = 14,
  loop = false,
  facing = 'right',
  className = '',
}) => {
  const [sumieRev, setSumieRev] = useState(0);
  useEffect(() => subscribeSumieJutsuReady(() => setSumieRev((v) => v + 1)), []);

  const atlas = useMemo(
    () => getOrCreateJutsuSpritesheet(jutsuId, category),
    [jutsuId, category, sumieRev]
  );

  const clampedStart = Math.max(0, Math.min(JUTSU_SHEET_FRAME_COUNT - 1, startFrame));
  const clampedEnd = Math.max(clampedStart, Math.min(JUTSU_SHEET_FRAME_COUNT - 1, endFrame));
  const spanCount = clampedEnd - clampedStart + 1;

  const [autoFrame, setAutoFrame] = useState(clampedStart);

  useEffect(() => {
    if (typeof progress === 'number') return;
    setAutoFrame(clampedStart);
    if (spanCount <= 1) return;

    const stepMs = Math.max(40, Math.round(1000 / Math.max(4, fps)));
    let current = clampedStart;
    const timer = window.setInterval(() => {
      if (current < clampedEnd) {
        current += 1;
        setAutoFrame(current);
      } else if (loop) {
        current = clampedStart;
        setAutoFrame(current);
      } else {
        window.clearInterval(timer);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [jutsuId, clampedStart, clampedEnd, spanCount, fps, loop, progress]);

  const activeFrame =
    typeof progress === 'number'
      ? Math.min(
          clampedEnd,
          clampedStart + Math.floor(Math.max(0, Math.min(0.9999, progress)) * spanCount)
        )
      : autoFrame;

  if (!atlas.dataUrl) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${atlas.dataUrl})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${size * JUTSU_SHEET_FRAME_COUNT}px ${size}px`,
        backgroundPosition: `-${activeFrame * size}px 0px`,
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        filter: 'drop-shadow(0 4px 10px rgba(9, 13, 22, 0.55))',
      }}
    />
  );
};

interface JutsuSpritesheetStripPreviewProps {
  jutsuId: string;
  category: JutsuCategory;
  jutsuName: string;
}

/**
 * Interactive 6-Frame Spritesheet Inspector Strip for AcademyModal.
 * Displays all 6 baked keyframes side-by-side + live looping Flash animation preview.
 */
export const JutsuSpritesheetStripPreview: React.FC<JutsuSpritesheetStripPreviewProps> = ({
  jutsuId,
  category,
  jutsuName,
}) => {
  const [sumieRev, setSumieRev] = useState(0);
  useEffect(() => subscribeSumieJutsuReady(() => setSumieRev((v) => v + 1)), []);

  const atlas = useMemo(
    () => getOrCreateJutsuSpritesheet(jutsuId, category),
    [jutsuId, category, sumieRev]
  );

  if (!atlas.dataUrl) return null;

  return (
    <div className="mt-2.5 rounded-xl border border-[#8E6740]/60 bg-[#1B120C]/90 p-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="min-w-0 truncate text-[11px] font-bold tracking-wide text-[#FDE68A]">
          Spritesheet 6-Frame · {jutsuName}
        </div>
        <span className="shrink-0 font-mono-num text-[10px] font-semibold text-[#D6B892]">
          1152×192 · 14 FPS
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {/* Live Animated Preview Box */}
        <div className="flex shrink-0 flex-col items-center justify-center rounded-lg border border-[#D9A74A]/45 bg-[radial-gradient(circle_at_50%_50%,rgba(60,36,20,0.85),rgba(18,11,7,0.96))] p-1.5">
          <JutsuSpritesheetPlayer
            jutsuId={jutsuId}
            category={category}
            size={76}
            fps={10}
            loop
          />
          <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-[#FDE68A]">
            Animasi Live
          </span>
        </div>

        {/* All 6 Individual Keyframes Strip */}
        <div className="grid flex-1 grid-cols-6 gap-1">
          {atlas.spec.frameLabels.map((label, idx) => (
            <div
              key={`${jutsuId}_f${idx}`}
              className="flex flex-col items-center rounded border border-[#6E4D31]/55 bg-[#261810]/90 p-1"
            >
              <div
                className="h-11 w-11 shrink-0"
                style={{
                  backgroundImage: `url(${atlas.dataUrl})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: `${44 * JUTSU_SHEET_FRAME_COUNT}px 44px`,
                  backgroundPosition: `-${idx * 44}px 0px`,
                }}
              />
              <span className="mt-0.5 font-mono-num text-[9px] font-bold text-[#E7D5BA]">
                {idx + 1}·{label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
