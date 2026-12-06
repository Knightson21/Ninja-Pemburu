import React, { useState } from 'react';
import type { ElementType } from '../../game/types';
import { getGroundedShadowStyle } from '../../game/battleProportions';
import type { EnemySpriteAnimState } from './EnemySheetSprite';

export type ClassicCreatureEnemyId =
  | 'ene_100'
  | 'ene_102'
  | 'ene_114'
  | 'ene_115'
  | 'ene_116'
  | 'ene_117'
  | 'ene_118'
  | 'ene_119';

export interface ClassicCreatureEnemySpec {
  id: ClassicCreatureEnemyId;
  src: string;
  label: string;
  element: ElementType;
  /** Visual scale relative to the passed `size` (calibrated to Shinobi 1.0x / Boss 1.4x) */
  scale: number;
  /** Width-to-height aspect hint for wide beasts vs tall humanoids */
  aspectHint: number;
  auraColor: string;
  accentColor: string;
}

/**
 * Visually verified authentic Classic Ninja Saga transparent PNG cutouts
 * replacing the 8 weaker non-humanoid hand-drawn vector creature rigs.
 * Every PNG natively faces LEFT for enemy battle orientation.
 */
export const CLASSIC_CREATURE_ENEMY_SPECS: Record<
  ClassicCreatureEnemyId,
  ClassicCreatureEnemySpec
> = {
  ene_100: {
    id: 'ene_100',
    src: '/assets/aistudio/enemies_ene_360__StatichuntingHouse__f01_69ea9c32.png',
    label: 'Pemanggil Segel Gelap',
    element: 'api',
    scale: 1.06,
    aspectHint: 0.74,
    auraColor: '#DC2626',
    accentColor: '#FACC15',
  },
  ene_102: {
    id: 'ene_102',
    src: '/assets/aistudio/enemies_ene_460__StatichuntingHouse__f01_2a17dfbe.png',
    label: 'Roh Tanuki Kloning',
    element: 'angin',
    scale: 1.02,
    aspectHint: 1.15,
    auraColor: '#22C55E',
    accentColor: '#A3E635',
  },
  ene_114: {
    id: 'ene_114',
    src: '/assets/aistudio/enemies_ene_320__StatichuntingHouse__f01_f19d997a.png',
    label: 'Raksasa Badai Petir',
    element: 'petir',
    scale: 1.16,
    aspectHint: 0.88,
    auraColor: '#38BDF8',
    accentColor: '#FACC15',
  },
  ene_115: {
    id: 'ene_115',
    src: '/assets/aistudio/enemies_ene_174__Static_for_huntingHouse__f01_52570985.png',
    label: 'Raja Oni Sumo',
    element: 'tanah',
    scale: 1.16,
    aspectHint: 0.92,
    auraColor: '#F59E0B',
    accentColor: '#84CC16',
  },
  ene_116: {
    id: 'ene_116',
    src: '/assets/aistudio/enemies_ene_102__Static_for_huntingHouse__f01_9170114e.png',
    label: 'Boneka Jerami Tempur',
    element: 'tanah',
    scale: 1.03,
    aspectHint: 0.72,
    auraColor: '#D97706',
    accentColor: '#EF4444',
  },
  ene_117: {
    id: 'ene_117',
    src: '/assets/aistudio/enemies_ene_197__StatichuntingHouse__f01_9cc04c0d.png',
    label: 'Shinobi Labu Sabit',
    element: 'api',
    scale: 1.04,
    aspectHint: 0.78,
    auraColor: '#F97316',
    accentColor: '#A855F7',
  },
  ene_118: {
    id: 'ene_118',
    src: '/assets/aistudio/enemies_ene_196__StatichuntingHouse__f01_cf493b75.png',
    label: 'Ninja Labu Bayangan',
    element: 'angin',
    scale: 1.04,
    aspectHint: 1.05,
    auraColor: '#FB923C',
    accentColor: '#FDE047',
  },
  ene_119: {
    id: 'ene_119',
    src: '/assets/aistudio/enemies_ene_192__Static_for_huntingHouse__f01_f6794527.png',
    label: 'Raja Iblis Labu Malam',
    element: 'api',
    scale: 1.14,
    aspectHint: 0.88,
    auraColor: '#EA580C',
    accentColor: '#FACC15',
  },
};

export function isClassicCreatureEnemyId(id: string): id is ClassicCreatureEnemyId {
  return id in CLASSIC_CREATURE_ENEMY_SPECS;
}

interface ClassicCreatureEnemySpriteProps {
  spriteId: ClassicCreatureEnemyId;
  animState?: EnemySpriteAnimState;
  facing?: 'left' | 'right';
  size?: number;
  scaleOverride?: number;
  hitFlash?: boolean;
  silhouetteMode?: boolean;
  staticPreview?: boolean;
  className?: string;
}

/**
 * Authentic Classic Ninja Saga Transparent PNG Enemy Renderer for Mission Creatures & Mini-Bosses.
 * Keeps proportions balanced against the 1.0x Player Shinobi with grounded shadow,
 * GPU-composited lunge/cast/hit recoil, elemental floor aura, and clean fallback.
 */
export const ClassicCreatureEnemySprite: React.FC<ClassicCreatureEnemySpriteProps> = ({
  spriteId,
  animState = 'idle',
  facing = 'left',
  size = 148,
  scaleOverride,
  hitFlash = false,
  silhouetteMode = false,
  staticPreview = false,
  className = '',
}) => {
  const spec = CLASSIC_CREATURE_ENEMY_SPECS[spriteId];
  const [failed, setFailed] = useState(false);

  const isDead = animState === 'dead';
  const isAttack = animState === 'attack' || animState === 'run';
  const isAnticipation = animState === 'anticipation';
  const isCast = animState === 'cast';
  const isHit = animState === 'hit' || hitFlash;
  const isDodge = animState === 'dodge';
  const isStunned = animState === 'stunned';
  const isWin = animState === 'win';

  // Clamp combined scale so enemies never balloon past balanced Ninja Saga Classic proportions
  const clampedScale = Math.min(1.22, Math.max(0.85, (scaleOverride ?? 1) * spec.scale));
  const heightPx = Math.round(size * clampedScale);
  const widthPx = Math.max(
    Math.round(heightPx * 0.72),
    Math.min(Math.round(heightPx * 1.28), Math.round(heightPx * spec.aspectHint))
  );
  const shadow = getGroundedShadowStyle(widthPx, heightPx);

  const shouldFlip = facing === 'right';
  const dirSign = facing === 'left' ? -1 : 1;

  let motionTransform = 'translate3d(0, 0, 0) scale(1)';
  if (!staticPreview) {
    if (isDead) {
      motionTransform = `translate3d(${-dirSign * 12}px, 14px, 0) rotate(${-dirSign * 18}deg) scale(0.9)`;
    } else if (isAttack) {
      motionTransform = `translate3d(${dirSign * 22}px, -4px, 0) rotate(${dirSign * 4}deg) scale(1.07)`;
    } else if (isAnticipation) {
      motionTransform = `translate3d(${-dirSign * 7}px, 3px, 0) scale(0.97, 1.03)`;
    } else if (isCast) {
      motionTransform = 'translate3d(0, -8px, 0) scale(1.06)';
    } else if (isHit) {
      motionTransform = `translate3d(${-dirSign * 11}px, -3px, 0) rotate(${-dirSign * 5}deg) scale(0.96)`;
    } else if (isDodge) {
      motionTransform = `translate3d(${-dirSign * 16}px, -5px, 0) skewX(${dirSign * 7}deg) scale(0.96)`;
    } else if (isStunned) {
      motionTransform = `translate3d(0, 2px, 0) rotate(${-dirSign * 3}deg)`;
    } else if (isWin) {
      motionTransform = 'translate3d(0, -5px, 0) scale(1.04)';
    }
  }

  const filterParts: string[] = [];
  if (silhouetteMode) {
    filterParts.push('brightness(0)');
  } else if (hitFlash) {
    filterParts.push('brightness(2.5) contrast(1.25) saturate(0)');
  } else if (isDead) {
    filterParts.push('grayscale(0.85) brightness(0.65)');
  } else if (isCast || isAttack) {
    filterParts.push(`drop-shadow(0 0 10px ${spec.auraColor})`);
  } else {
    filterParts.push('drop-shadow(0 3px 4px rgba(10, 12, 20, 0.48))');
  }

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none pointer-events-none ${
        isDead ? 'opacity-50' : isDodge ? 'opacity-65' : ''
      } ${className}`}
      style={{ width: widthPx, height: heightPx }}
    >
      {/* Shared Grounded Elliptical Shadow */}
      {!staticPreview && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
          style={{
            width: shadow.width,
            height: shadow.height,
            background:
              'radial-gradient(ellipse at center, rgba(10,12,20,0.62) 0%, rgba(10,12,20,0.18) 62%, transparent 100%)',
          }}
        />
      )}

      {/* Elemental Floor Aura during Cast / Attack */}
      {!staticPreview && !isDead && (isCast || isAttack) && (
        <div
          aria-hidden="true"
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border-2 border-dashed animate-pulse"
          style={{
            width: Math.round(shadow.width * 1.15),
            height: Math.round(shadow.height * 1.25),
            borderColor: isCast ? spec.accentColor : spec.auraColor,
            boxShadow: `0 0 12px ${spec.auraColor}99`,
            opacity: isCast ? 0.92 : 0.65,
          }}
        />
      )}

      {/* Authentic Classic Ninja Saga Transparent Cutout */}
      <div
        className={`relative z-10 flex h-full w-full items-end justify-center pb-0.5 transition-transform duration-150 ease-out ${
          !staticPreview && !isDead && animState === 'idle' ? 'anim-breathe' : ''
        }`}
        style={{
          transform: motionTransform,
          transformOrigin: '50% 96%',
        }}
      >
        {!failed ? (
          <img
            src={spec.src}
            alt={spec.label}
            draggable={false}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-contain object-bottom"
            style={{
              transform: shouldFlip ? 'scaleX(-1)' : undefined,
              filter: filterParts.length > 0 ? filterParts.join(' ') : undefined,
            }}
          />
        ) : (
          <div
            className="flex h-[84%] w-[84%] flex-col items-center justify-center rounded-xl border border-[#8A653E]/70 bg-[#1A120B]/85 px-2 text-center"
            style={{ boxShadow: `0 0 12px ${spec.auraColor}44` }}
          >
            <span className="font-display text-xl font-black" style={{ color: spec.accentColor }}>
              {spec.label.slice(0, 2).toUpperCase()}
            </span>
            <span className="mt-1 text-[10px] font-bold text-[#FAF0D7] line-clamp-2">
              {spec.label}
            </span>
          </div>
        )}
      </div>

      {/* Hit Impact Katakana Burst */}
      {!staticPreview && hitFlash && !silhouetteMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1 z-30 font-display text-lg font-black italic text-[#EF4444] drop-shadow-[0_0_5px_#FFFFFF]"
        >
          ガッ!
        </div>
      )}
    </div>
  );
};
