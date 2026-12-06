import React from 'react';
import enemyDireWolfUrl from '../../assets/images/enemy_dire_wolf_1796288808921.jpg';
import enemyKojimaSnakeUrl from '../../assets/images/enemy_kojima_snake_1796288812399.jpg';
import enemyMantraSixRealmsUrl from '../../assets/images/enemy_mantra_sixrealms_1796288804180.jpg';
import enemyShinCloneUrl from '../../assets/images/enemy_shin_clone_1796288801714.jpg';
import enemyUndeadSkeletonUrl from '../../assets/images/enemy_undead_skeleton_1796288807786.jpg';
import enemyVadarSpiritUrl from '../../assets/images/enemy_vadar_spirit_1796288802508.jpg';
import { getGroundedShadowStyle } from '../../game/battleProportions';
import type { ElementType } from '../../game/types';
import type { EnemySpriteAnimState } from './EnemySheetSprite';
import { useKeyedSprite } from './spriteCutoutUtils';

export type GeneratedAnimeEnemyId =
  | 'ene_shin_clone'
  | 'ene_vadar_spirit'
  | 'ene_mantra_sixrealms'
  | 'ene_kojima_snake'
  | 'ene_undead_skeleton'
  | 'ene_dire_wolf';

export interface GeneratedAnimeEnemySpec {
  id: GeneratedAnimeEnemyId;
  src: string;
  label: string;
  element: ElementType;
  /** Direction the character naturally faces in the raw generated artwork */
  nativeFacing: 'left' | 'right';
  /** Base visual scale relative to standard 148px battle sprite */
  scale: number;
  /** Width-to-height visual multiplier for wide beasts like wolves */
  aspectBoost?: number;
  /** Primary elemental/boss aura hex color */
  auraColor: string;
  /** Secondary rim/accent color */
  accentColor: string;
  /** Renders subtle smoky shadow-clone wisps & faint clone afterimage */
  shadowCloneFx?: boolean;
  /** Renders levitating bob + floating mystic halo */
  levitateFx?: boolean;
}

export const GENERATED_ANIME_ENEMY_SPECS: Record<
  GeneratedAnimeEnemyId,
  GeneratedAnimeEnemySpec
> = {
  ene_shin_clone: {
    id: 'ene_shin_clone',
    src: enemyShinCloneUrl,
    label: 'Kloning Bayangan Shin',
    element: 'api',
    nativeFacing: 'right',
    scale: 1.04,
    auraColor: '#60A5FA',
    accentColor: '#EF4444',
    shadowCloneFx: true,
  },
  ene_vadar_spirit: {
    id: 'ene_vadar_spirit',
    src: enemyVadarSpiritUrl,
    label: 'Vadar (Penyatuan Roh)',
    element: 'api',
    nativeFacing: 'right',
    scale: 1.14,
    auraColor: '#DC2626',
    accentColor: '#A855F7',
  },
  ene_mantra_sixrealms: {
    id: 'ene_mantra_sixrealms',
    src: enemyMantraSixRealmsUrl,
    label: 'Mantra (Dalang Enam Alam)',
    element: 'petir',
    nativeFacing: 'left',
    scale: 1.18,
    auraColor: '#A855F7',
    accentColor: '#FACC15',
    levitateFx: true,
  },
  ene_kojima_snake: {
    id: 'ene_kojima_snake',
    src: enemyKojimaSnakeUrl,
    label: 'Kojima Pengendali Ular',
    element: 'air',
    nativeFacing: 'right',
    scale: 1.1,
    auraColor: '#9333EA',
    accentColor: '#F59E0B',
  },
  ene_undead_skeleton: {
    id: 'ene_undead_skeleton',
    src: enemyUndeadSkeletonUrl,
    label: 'Prajurit Tengkorak Hidup',
    element: 'tanah',
    nativeFacing: 'left',
    scale: 1.06,
    auraColor: '#38BDF8',
    accentColor: '#94A3B8',
  },
  ene_dire_wolf: {
    id: 'ene_dire_wolf',
    src: enemyDireWolfUrl,
    label: 'Serigala Bayangan Rimba',
    element: 'angin',
    nativeFacing: 'left',
    scale: 1.0,
    aspectBoost: 1.18,
    auraColor: '#F59E0B',
    accentColor: '#38BDF8',
  },
};

export function isGeneratedAnimeEnemyId(id: string): id is GeneratedAnimeEnemyId {
  return id in GENERATED_ANIME_ENEMY_SPECS;
}

// Chroma-key extraction is now shared via ./spriteCutoutUtils

interface AnimeEnemyStageSpriteProps {
  spriteId: GeneratedAnimeEnemyId;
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
 * Full-Body Classic Ninja Saga Anime Battle Sprite Renderer.
 * Displays chroma-keyed transparent full-body sprites standing directly on
 * the arena ground with breathing, lunge attack, jutsu cast aura, shadow-clone
 * mist, hit flash recoil, and KO animations.
 */
export const AnimeEnemyStageSprite: React.FC<AnimeEnemyStageSpriteProps> = ({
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
  const spec = GENERATED_ANIME_ENEMY_SPECS[spriteId];
  const { result, failed } = useKeyedSprite(spec.src, 'green');

  const isDead = animState === 'dead';
  const isAttack = animState === 'attack' || animState === 'run';
  const isAnticipation = animState === 'anticipation';
  const isCast = animState === 'cast';
  const isHit = animState === 'hit' || hitFlash;
  const isDodge = animState === 'dodge';
  const isStunned = animState === 'stunned';
  const isWin = animState === 'win';

  // Clamp visual scale so story bosses stay harmoniously in the 1.0x–1.38x range vs 148px Shinobi
  const effectiveScale = Math.min(1.22, Math.max(0.88, (scaleOverride ?? 1) * spec.scale));
  const heightPx = Math.round(size * effectiveScale);
  const aspectRatio =
    result && result.height > 0
      ? result.width / result.height
      : spec.aspectBoost ?? 0.92;
  const widthPx = Math.max(
    Math.round(heightPx * 0.72),
    Math.min(Math.round(heightPx * 1.32), Math.round(heightPx * aspectRatio))
  );
  const shadow = getGroundedShadowStyle(widthPx, heightPx);

  // Flip horizontally when desired facing differs from artwork's natural facing
  const shouldFlip = facing !== spec.nativeFacing;
  const dirSign = facing === 'left' ? -1 : 1;

  // Dynamic motion transform (GPU-composited transform only)
  let motionTransform = 'translate3d(0, 0, 0) scale(1)';
  if (!staticPreview) {
    if (isDead) {
      motionTransform = `translate3d(${-dirSign * 14}px, 14px, 0) rotate(${
        -dirSign * 22
      }deg) scale(0.92)`;
    } else if (isAttack) {
      motionTransform = `translate3d(${dirSign * 22}px, -4px, 0) rotate(${
        dirSign * 5
      }deg) scale(1.07)`;
    } else if (isAnticipation) {
      motionTransform = `translate3d(${-dirSign * 8}px, 3px, 0) scale(0.97, 1.03)`;
    } else if (isCast) {
      motionTransform = `translate3d(0, -10px, 0) scale(1.06)`;
    } else if (isHit) {
      motionTransform = `translate3d(${-dirSign * 12}px, -3px, 0) rotate(${
        -dirSign * 6
      }deg) scale(0.96)`;
    } else if (isDodge) {
      motionTransform = `translate3d(${-dirSign * 18}px, -6px, 0) skewX(${
        dirSign * 8
      }deg) scale(0.96)`;
    } else if (isStunned) {
      motionTransform = `translate3d(0, 2px, 0) rotate(${-dirSign * 4}deg)`;
    } else if (isWin) {
      motionTransform = `translate3d(0, -6px, 0) scale(1.04)`;
    } else if (spec.levitateFx) {
      motionTransform = `translate3d(0, -6px, 0) scale(1)`;
    }
  }

  // Filter stack (silhouette, hit white-flash, clone tint, cast glow)
  const filterParts: string[] = [];
  if (silhouetteMode) {
    filterParts.push('brightness(0)');
  } else if (hitFlash) {
    filterParts.push('brightness(2.4) contrast(1.25) saturate(0.2)');
  } else if (isDead) {
    filterParts.push('grayscale(0.85) brightness(0.65)');
  } else {
    if (spec.shadowCloneFx) {
      filterParts.push(`drop-shadow(0 0 6px ${spec.auraColor}99)`);
    } else if (isCast || isAttack) {
      filterParts.push(`drop-shadow(0 0 10px ${spec.auraColor})`);
    } else {
      filterParts.push(`drop-shadow(0 3px 4px rgba(10, 12, 20, 0.55))`);
    }
  }

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none pointer-events-none ${
        isDead ? 'opacity-50' : isDodge ? 'opacity-65' : ''
      } ${className}`}
      style={{ width: widthPx, height: heightPx }}
    >
      {/* Grounded Elliptical Shadow beneath feet */}
      {!staticPreview && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
          style={{
            width: shadow.width,
            height: shadow.height,
            background:
              'radial-gradient(ellipse at center, rgba(10,12,20,0.68) 0%, rgba(10,12,20,0.22) 60%, transparent 100%)',
          }}
        />
      )}

      {/* Elemental / Jutsu Chakra Floor Ring during Cast, Attack, or Levitation */}
      {!staticPreview && !isDead && (isCast || isAttack || spec.levitateFx) && (
        <div
          aria-hidden="true"
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border-2 border-dashed animate-pulse"
          style={{
            width: Math.round(widthPx * 0.92),
            height: Math.max(16, Math.round(heightPx * 0.13)),
            borderColor: isCast ? spec.accentColor : spec.auraColor,
            boxShadow: `0 0 14px ${spec.auraColor}99`,
            opacity: isCast ? 0.95 : 0.65,
          }}
        />
      )}

      {/* Subtle Chakra / Boss Aura Halo behind character */}
      {!staticPreview && !isDead && (isCast || spec.levitateFx || spec.shadowCloneFx) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-0 rounded-full animate-pulse"
          style={{
            background: `radial-gradient(ellipse at 50% 52%, ${spec.auraColor}${
              isCast ? '55' : spec.shadowCloneFx ? '33' : '2A'
            } 0%, transparent 68%)`,
          }}
        />
      )}

      {/* Shadow Clone Afterimage Ghost (exclusively for Kloning Bayangan Shin) */}
      {!staticPreview && !isDead && spec.shadowCloneFx && result && (
        <img
          src={result.dataUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain object-bottom opacity-30 transition-transform duration-150"
          style={{
            transform: `translate3d(${-dirSign * 10}px, -2px, 0) ${
              shouldFlip ? 'scaleX(-1)' : ''
            }`,
            filter: `blur(1.5px) hue-rotate(190deg) saturate(1.4) brightness(1.15)`,
          }}
        />
      )}

      {/* Main Transparent Full-Body Sprite */}
      <div
        className={`relative z-10 flex h-full w-full items-end justify-center transition-transform duration-150 ease-out ${
          !staticPreview && !isDead && animState === 'idle' ? 'anim-breathe' : ''
        }`}
        style={{
          transform: motionTransform,
          transformOrigin: '50% 96%',
        }}
      >
        {failed ? (
          <div
            className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-[#8A653E]/60 bg-[#1A120B]/80 px-2 text-center"
            style={{ boxShadow: `0 0 14px ${spec.auraColor}44` }}
          >
            <span
              className="font-display text-2xl font-black"
              style={{ color: spec.accentColor }}
            >
              {spec.label.slice(0, 2).toUpperCase()}
            </span>
            <span className="mt-1 text-[10px] font-bold text-[#FAF0D7] line-clamp-2">
              {spec.label}
            </span>
          </div>
        ) : result ? (
          <img
            src={result.dataUrl}
            alt={spec.label}
            draggable={false}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain object-bottom"
            style={{
              transform: shouldFlip ? 'scaleX(-1)' : undefined,
              filter: filterParts.length > 0 ? filterParts.join(' ') : undefined,
            }}
          />
        ) : (
          <div
            className="h-[88%] w-[64%] rounded-full opacity-25 animate-pulse"
            style={{
              background: `radial-gradient(ellipse at center, ${spec.auraColor} 0%, transparent 72%)`,
            }}
          />
        )}
      </div>

      {/* Attack Slash Accent Streak */}
      {!staticPreview && isAttack && !silhouetteMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 z-20 h-1.5 w-16 rounded-full opacity-85"
          style={{
            left: facing === 'left' ? -14 : undefined,
            right: facing === 'right' ? -14 : undefined,
            background: `linear-gradient(90deg, transparent, ${spec.accentColor}, #FFFFFF)`,
            transform: `rotate(${dirSign * -18}deg)`,
            boxShadow: `0 0 10px ${spec.auraColor}`,
          }}
        />
      )}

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
