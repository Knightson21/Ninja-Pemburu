import React, { useState } from 'react';
import type {
  ElementType,
  MonsterBodyPartState,
  MonsterPartSlot,
} from '../../game/types';
import type { ShinobiAnimState } from './ShinobiSprite';

export interface ClassicBossStageSpriteProps {
  name: string;
  imageUrl: string;
  element: ElementType;
  animState?: ShinobiAnimState;
  hpRatio?: number;
  hitFlash?: boolean;
  silhouetteMode?: boolean;
  bodyParts?: MonsterBodyPartState[];
  focusedPartSlot?: MonsterPartSlot | null;
  onSelectPart?: (slot: MonsterPartSlot) => void;
  recentBreakSlot?: MonsterPartSlot | null;
  starRank?: number;
  size?: number;
  previewOnly?: boolean;
}

const ELEMENT_AURA: Record<ElementType, { ring: string; glow: string }> = {
  api: { ring: '#EF4444', glow: 'rgba(239, 68, 68, 0.45)' },
  air: { ring: '#38BDF8', glow: 'rgba(56, 189, 248, 0.45)' },
  petir: { ring: '#FACC15', glow: 'rgba(250, 204, 21, 0.48)' },
  angin: { ring: '#34D399', glow: 'rgba(52, 211, 153, 0.45)' },
  tanah: { ring: '#F59E0B', glow: 'rgba(245, 158, 11, 0.45)' },
};

const PART_COORDS: Record<MonsterPartSlot, { left: string; top: string }> = {
  head: { left: '26%', top: '26%' },
  body: { left: '52%', top: '50%' },
  tail: { left: '78%', top: '60%' },
};

/**
 * Frameless transparent PNG stage renderer for authentic Classic Ninja Saga
 * Hunting House Bosses. Renders the boss cutout directly on the battle arena floor
 * with grounded elemental aura, Rage cues, interactive 3-zone body part targeting,
 * and compositor-only combat animations.
 */
export const ClassicBossStageSprite: React.FC<ClassicBossStageSpriteProps> = ({
  name,
  imageUrl,
  element,
  animState = 'idle',
  hpRatio = 1,
  hitFlash = false,
  silhouetteMode = false,
  bodyParts,
  focusedPartSlot = null,
  onSelectPart,
  recentBreakSlot = null,
  starRank = 1,
  size = 216,
  previewOnly = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = ELEMENT_AURA[element];
  const isDead = animState === 'dead';
  const isEnraged = !isDead && !previewOnly && hpRatio <= 0.45;
  const isAttack = animState === 'attack' || animState === 'run';
  const isCast = animState === 'cast' || animState === 'anticipation';
  const isHit = animState === 'hit' || hitFlash;

  const width = Math.round(size * 1.12);
  const height = Math.round(size);

  const transformStyle = isDead
    ? 'translate3d(12px, 16px, 0) rotate(11deg) scale(0.88)'
    : isAttack
    ? 'translate3d(-24px, -6px, 0) scale(1.08) rotate(-3deg)'
    : isCast
    ? 'translate3d(0, -10px, 0) scale(1.06)'
    : isHit
    ? 'translate3d(12px, -3px, 0) scale(0.96) rotate(3deg)'
    : 'translate3d(0, 0, 0) scale(1)';

  const ringColor = isEnraged
    ? '#EF4444'
    : starRank >= 16
    ? '#38BDF8'
    : starRank >= 11
    ? '#C084FC'
    : palette.ring;

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-end select-none ${
        isDead ? 'opacity-40 grayscale' : ''
      }`}
      style={{ width, height }}
    >
      {/* Grounded Floor Shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
        style={{
          width: Math.round(width * 0.78),
          height: Math.max(14, Math.min(22, Math.round(size * 0.1))),
          background:
            'radial-gradient(ellipse at center, rgba(6,10,18,0.68) 0%, rgba(6,10,18,0.18) 65%, transparent 100%)',
        }}
      />

      {/* Grounded Elemental / Star Tier Aura Ring */}
      {!isDead && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border-2 border-dashed ${
            isEnraged || isCast ? 'animate-pulse' : ''
          }`}
          style={{
            width: Math.round(width * 0.84),
            height: Math.max(16, Math.min(26, Math.round(size * 0.12))),
            borderColor: ringColor,
            boxShadow: `0 0 18px ${isEnraged ? 'rgba(239,68,68,0.65)' : palette.glow}`,
            opacity: previewOnly ? 0.55 : isCast || isEnraged ? 0.92 : 0.62,
          }}
        />
      )}

      {/* Subtle Elemental / Rage Back-Halo */}
      {!isDead && (isEnraged || isCast || starRank >= 6) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-full"
          style={{
            background: `radial-gradient(circle at 50% 55%, ${
              isEnraged ? 'rgba(220,38,38,0.34)' : palette.glow
            } 0%, transparent 68%)`,
          }}
        />
      )}

      {/* Frameless Authentic Ninja Saga Transparent Cutout */}
      <div
        className={`relative flex h-full w-full items-end justify-center pb-1.5 transition-transform duration-150 ${
          !isDead && animState === 'idle' ? 'anim-breathe' : ''
        }`}
        style={{ transform: transformStyle }}
      >
        {!imgFailed ? (
          <img
            src={imageUrl}
            alt={name}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgFailed(true)}
            className="max-h-full max-w-full object-contain object-bottom"
            style={{
              filter: silhouetteMode
                ? 'brightness(0)'
                : hitFlash
                ? 'brightness(2.8) contrast(1.4) saturate(0)'
                : isEnraged
                ? `drop-shadow(0 0 10px rgba(239,68,68,0.85)) contrast(1.08) saturate(1.16)`
                : isCast
                ? `drop-shadow(0 0 12px ${ringColor}) brightness(1.12)`
                : 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))',
            }}
          />
        ) : (
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-xl border border-[#8A653E] bg-[#1E293B]/90 px-2 text-center text-xs font-bold text-[#FDE047]">
            <span>{name}</span>
          </div>
        )}

        {/* Crisp Impact Katakana SFX on Hit */}
        {hitFlash && !silhouetteMode && !previewOnly && (
          <div className="pointer-events-none absolute right-2 top-2 font-display text-xl font-black italic text-[#EF4444] drop-shadow-[0_0_6px_#FFFFFF]">
            ガッ!
          </div>
        )}
      </div>

      {/* Interactive 3-Zone Breakable Part Targets (Battle Arena Only) */}
      {!previewOnly && !isDead && bodyParts && bodyParts.length > 0 && onSelectPart && (
        <div className="pointer-events-none absolute inset-0 z-20">
          {bodyParts.map((part) => {
            const coords = PART_COORDS[part.slot];
            const isFocused = focusedPartSlot === part.slot && !part.broken;
            const justBroke = recentBreakSlot === part.slot;
            const pct = part.maxHp > 0 ? Math.max(0, Math.round((part.hp / part.maxHp) * 100)) : 0;

            return (
              <button
                key={part.slot}
                type="button"
                disabled={part.broken}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!part.broken) onSelectPart(part.slot);
                }}
                title={
                  part.broken
                    ? `${part.name} (PECAH!)`
                    : `Bidik ${part.name} (${pct}% HP) — klik untuk fokus pecah bagian`
                }
                style={{ left: coords.left, top: coords.top }}
                className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-md border px-1.5 py-0.5 text-[9px] font-extrabold transition-transform duration-150 whitespace-nowrap ${
                  part.broken
                    ? 'border-[#64748B]/70 bg-[#0F172A]/75 text-[#94A3B8] line-through cursor-default'
                    : isFocused
                    ? 'scale-110 border-[#FACC15] bg-[#DC2626]/95 text-white shadow-[0_0_10px_rgba(250,204,21,0.8)] cursor-pointer'
                    : 'border-[#F5D6A3]/80 bg-[#0F172A]/80 text-[#FEF3C7] hover:scale-105 hover:border-[#FACC15] cursor-pointer'
                } ${justBroke ? 'animate-bounce' : ''}`}
              >
                {part.broken ? `${part.name} ✓` : `${part.name} ${pct}%`}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
