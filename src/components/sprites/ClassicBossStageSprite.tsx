import React, { useState } from 'react';
import type {
  ElementType,
  MonsterBodyPartState,
  MonsterPartSlot,
  MonsterPhase,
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
  monsterPhase?: MonsterPhase;
  starRank?: number;
  size?: number;
  previewOnly?: boolean;
}

const ELEMENT_AURA: Record<ElementType, { ring: string; rim: string; glow: string }> = {
  api: { ring: '#EF4444', rim: 'rgba(249, 115, 22, 0.55)', glow: 'rgba(239, 68, 68, 0.42)' },
  air: { ring: '#38BDF8', rim: 'rgba(56, 189, 248, 0.55)', glow: 'rgba(14, 165, 233, 0.42)' },
  petir: { ring: '#FACC15', rim: 'rgba(250, 204, 21, 0.58)', glow: 'rgba(234, 179, 8, 0.45)' },
  angin: { ring: '#34D399', rim: 'rgba(52, 211, 153, 0.55)', glow: 'rgba(16, 185, 129, 0.42)' },
  tanah: { ring: '#F59E0B', rim: 'rgba(245, 158, 11, 0.55)', glow: 'rgba(217, 119, 6, 0.42)' },
};

const PART_COORDS: Record<MonsterPartSlot, { left: string; top: string }> = {
  head: { left: '28%', top: '24%' },
  body: { left: '50%', top: '48%' },
  tail: { left: '74%', top: '62%' },
};

/**
 * Unified stage renderer for Classic Ninja Saga Hunting House Boss cutouts.
 * Harmonized directly with MonsterVectorRig's Original Village Monster look:
 * grounded dual-layer contact shadow, elemental phase ring, painterly rim lighting,
 * squash-and-stretch breathing & lunge motion, and clean reticle-style 3-zone part targets.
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
  monsterPhase,
  starRank = 1,
  size = 216,
  previewOnly = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = ELEMENT_AURA[element];
  const isDead = animState === 'dead';
  const resolvedPhase: MonsterPhase =
    monsterPhase ?? (hpRatio <= 0.25 ? 'critical' : hpRatio <= 0.5 ? 'rage' : 'normal');
  const isEnraged = !isDead && !previewOnly && resolvedPhase !== 'normal';
  const isCritical = !isDead && !previewOnly && resolvedPhase === 'critical';
  const isAttack =
    animState === 'attack' ||
    animState === 'run' ||
    animState === 'ground_slam' ||
    animState === 'spin_kick';
  const isCast =
    animState === 'cast' ||
    animState === 'anticipation' ||
    animState === 'sky_summon' ||
    animState === 'crouch_charge';
  const isHit = animState === 'hit' || hitFlash;

  const width = Math.round(size * 1.08);
  const height = Math.round(size);

  const transformStyle = isDead
    ? 'translate3d(14px, 18px, 0) rotate(12deg) scale(0.86)'
    : isAttack
    ? 'translate3d(-26px, -6px, 0) scale(1.07, 0.96) rotate(-3.5deg)'
    : isCast
    ? 'translate3d(0, -10px, 0) scale(1.04, 1.07)'
    : isHit
    ? 'translate3d(12px, -3px, 0) scale(0.95, 1.03) rotate(3deg)'
    : 'translate3d(0, 0, 0) scale(1)';

  const ringColor = isCritical
    ? '#EF4444'
    : isEnraged
    ? '#F97316'
    : starRank >= 21
    ? '#F472B6'
    : starRank >= 16
    ? '#38BDF8'
    : starRank >= 11
    ? '#A855F7'
    : starRank >= 6
    ? '#EF4444'
    : palette.ring;

  const rimGlow = isCritical
    ? 'rgba(239, 68, 68, 0.85)'
    : isEnraged
    ? 'rgba(249, 115, 22, 0.78)'
    : palette.rim;

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-end select-none ${
        isDead ? 'opacity-40 grayscale' : ''
      }`}
      style={{ width, height }}
    >
      {/* Unified Grounded Contact Shadow (matches MonsterVectorRig floor plane) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded-full"
        style={{
          width: Math.round(width * 0.78),
          height: Math.max(14, Math.min(24, Math.round(size * 0.1))),
          background:
            'radial-gradient(ellipse at center, rgba(10,8,6,0.74) 0%, rgba(10,8,6,0.28) 58%, transparent 100%)',
        }}
      />

      {/* Unified Elemental & Phase Floor Ring */}
      {!isDead && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-0.5 left-1/2 -translate-x-1/2 rounded-full border ${
            isEnraged || isCast ? 'animate-pulse' : ''
          }`}
          style={{
            width: Math.round(width * 0.84),
            height: Math.max(16, Math.min(26, Math.round(size * 0.11))),
            borderColor: ringColor,
            borderWidth: isEnraged || starRank >= 6 ? 2 : 1.5,
            boxShadow: `0 0 16px ${isEnraged ? 'rgba(239,68,68,0.58)' : palette.glow}, inset 0 0 10px ${palette.glow}`,
            opacity: previewOnly ? 0.52 : isCast || isEnraged ? 0.92 : 0.65,
          }}
        />
      )}

      {/* Subtle Elemental Rim Halo Behind Sprite */}
      {!isDead && (isEnraged || isCast || starRank >= 6 || !previewOnly) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-full"
          style={{
            background: `radial-gradient(circle at 50% 56%, ${
              isEnraged ? 'rgba(239,68,68,0.28)' : palette.glow
            } 0%, transparent 66%)`,
            opacity: isEnraged || isCast ? 0.9 : 0.42,
          }}
        />
      )}

      {/* Frameless Cutout with Original-Village Rim & Contrast Harmony */}
      <div
        className={`relative flex h-full w-full items-end justify-center pb-2 transition-transform duration-150 ${
          !isDead && (animState === 'idle' || animState === 'stand') ? 'anim-breathe' : ''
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
            className="max-h-[92%] max-w-[92%] object-contain object-bottom"
            style={{
              filter: silhouetteMode
                ? 'brightness(0)'
                : hitFlash
                ? 'brightness(2.6) contrast(1.35) saturate(0)'
                : isEnraged
                ? `drop-shadow(0 0 8px ${rimGlow}) drop-shadow(0 6px 8px rgba(10,8,6,0.5)) contrast(1.09) saturate(1.14)`
                : isCast
                ? `drop-shadow(0 0 10px ${ringColor}) brightness(1.1) contrast(1.07)`
                : `drop-shadow(0 0 4px ${rimGlow}) drop-shadow(0 6px 9px rgba(10,8,6,0.46)) contrast(1.06) saturate(1.07)`,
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

      {/* Unified Clean Reticle 3-Zone Breakable Part Targets (matches MonsterVectorRig visual language) */}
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
                className={`group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5 transition-transform duration-150 ${
                  part.broken
                    ? 'opacity-55 cursor-default'
                    : isFocused
                    ? 'scale-110 cursor-pointer'
                    : 'hover:scale-105 cursor-pointer'
                } ${justBroke ? 'animate-bounce' : ''}`}
              >
                <span
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                    part.broken
                      ? 'border-[#94A3B8] bg-[#0F172A]/75 text-[#94A3B8]'
                      : isFocused
                      ? 'border-[#FACC15] bg-[#DC2626]/85 text-white shadow-[0_0_12px_rgba(250,204,21,0.9)]'
                      : 'border-[#FEF3C7]/90 bg-[#0F172A]/70 text-[#FDE047] group-hover:border-[#FACC15]'
                  }`}
                >
                  <span className="text-[9px] font-black leading-none tabular-nums">
                    {part.broken ? '✕' : pct}
                  </span>
                  {isFocused && !part.broken && (
                    <span className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-[#FACC15] animate-spin [animation-duration:6s]" />
                  )}
                </span>
                <span
                  className={`rounded px-1 py-px text-[8px] font-extrabold leading-tight whitespace-nowrap shadow ${
                    part.broken
                      ? 'bg-[#0F172A]/80 text-[#94A3B8] line-through'
                      : isFocused
                      ? 'bg-[#991B1B]/95 text-[#FEF08A]'
                      : 'bg-[#0F172A]/82 text-[#FEF3C7] opacity-85 group-hover:opacity-100'
                  }`}
                >
                  {part.name}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
