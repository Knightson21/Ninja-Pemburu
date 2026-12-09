import React from 'react';
import type { Gender } from '../../game/types';

export type TopDownDirection = 'down' | 'up' | 'left' | 'right';

export interface TopDownShinobiExplorerProps {
  name: string;
  gender: Gender;
  skinTone: string;
  hairColor: string;
  outfitPrimary: string;
  outfitAccent: string;
  auraColor?: string;
  direction: TopDownDirection;
  isMoving: boolean;
  walkPhase: number; // continuous radians for smooth leg/arm stride
  size?: number;
  emoteText?: string | null;
  petColor?: string | null;
  petAccent?: string | null;
  showLabel?: boolean;
}

/**
 * Animated Top-Down / 3/4 Chibi Shinobi Avatar for Village Exploration & Isometric House Walking.
 * Pure SVG with crisp ink outlines, 4-direction orientation, rhythmic stride bobbing,
 * scarf/hair flutter, weapon aura ring, and optional trailing miniature pet.
 */
export const TopDownShinobiExplorer: React.FC<TopDownShinobiExplorerProps> = ({
  name,
  gender,
  skinTone,
  hairColor,
  outfitPrimary,
  outfitAccent,
  auraColor,
  direction,
  isMoving,
  walkPhase,
  size = 58,
  emoteText,
  petColor,
  petAccent,
  showLabel = true,
}) => {
  const stride = isMoving ? Math.sin(walkPhase) : 0;
  const bobY = isMoving ? -Math.abs(Math.sin(walkPhase)) * 3.8 : Math.sin(walkPhase * 0.35) * 0.9;
  const leftFootY = isMoving ? stride * 4.5 : 0;
  const rightFootY = isMoving ? -stride * 4.5 : 0;
  const armSwing = isMoving ? stride * 4 : 0;
  const scarfWave = Math.sin(walkPhase * 1.4) * (isMoving ? 4.5 : 1.4);
  const flipX = direction === 'left' ? -1 : 1;
  const isSide = direction === 'left' || direction === 'right';
  const isUp = direction === 'up';

  const petOffsetX =
    direction === 'left' ? 28 : direction === 'right' ? -28 : direction === 'up' ? 22 : -22;
  const petOffsetY = direction === 'up' ? 14 : 6;
  const petHop = isMoving ? -Math.abs(Math.cos(walkPhase)) * 3.2 : 0;

  return (
    <div
      className="pointer-events-none relative flex flex-col items-center select-none"
      style={{ width: size, height: size }}
    >
      {/* Floating Emote / Interaction Bubble */}
      {emoteText && (
        <div className="absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-[#1A120B] bg-[#FFFDF7] px-2 py-0.5 text-[10px] font-extrabold text-[#1A120B] shadow-md">
          {emoteText}
        </div>
      )}

      {/* Optional Trailing Miniature Pet Companion */}
      {petColor && (
        <svg
          width={Math.round(size * 0.56)}
          height={Math.round(size * 0.56)}
          viewBox="0 0 36 36"
          className="absolute z-10 overflow-visible"
          style={{
            left: '50%',
            top: '54%',
            transform: `translate(calc(-50% + ${petOffsetX}px), calc(-50% + ${petOffsetY + petHop}px))`,
          }}
          aria-hidden="true"
        >
          <ellipse cx="18" cy="30" rx="9" ry="3.2" fill="rgba(18,12,8,0.32)" />
          {/* Cute spirit fox/wolf miniature */}
          <path
            d="M8,22 Q4,15 10,16 Q13,12 18,13 Q23,12 26,16 Q32,15 28,22 Q26,28 18,28 Q10,28 8,22 Z"
            fill={petColor}
            stroke="#1A120B"
            strokeWidth="2.2"
          />
          {/* Ears */}
          <polygon points="10,15 8,7 15,12" fill={petColor} stroke="#1A120B" strokeWidth="1.8" />
          <polygon points="26,15 28,7 21,12" fill={petColor} stroke="#1A120B" strokeWidth="1.8" />
          <circle cx="15" cy="19" r="1.6" fill="#1A120B" />
          <circle cx="21" cy="19" r="1.6" fill="#1A120B" />
          <ellipse cx="18" cy="24" rx="4.2" ry="2.6" fill={petAccent || '#FEF3C7'} />
        </svg>
      )}

      {/* Main Top-Down Chibi Shinobi SVG */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className="relative z-20 overflow-visible"
        aria-hidden="true"
      >
        {/* Ground Shadow & Optional Weapon Aura Ring */}
        <ellipse
          cx="32"
          cy="56"
          rx={isMoving ? 15 : 13.5}
          ry={isMoving ? 5.2 : 4.6}
          fill="rgba(20,12,6,0.38)"
        />
        {auraColor && (
          <ellipse
            cx="32"
            cy="55"
            rx="17"
            ry="6.5"
            fill="none"
            stroke={auraColor}
            strokeWidth="2.2"
            strokeOpacity="0.72"
            strokeDasharray="6 4"
          />
        )}

        {/* Footstep Dust Puffs When Walking */}
        {isMoving && (
          <g opacity="0.65">
            <circle
              cx={32 - stride * 8}
              cy={56}
              r={2.8 + Math.abs(stride) * 1.4}
              fill="#F5E6C8"
            />
            <circle
              cx={32 + stride * 6}
              cy={58}
              r={2.1}
              fill="#E5D1A8"
            />
          </g>
        )}

        {/* Animated Character Body Group */}
        <g transform={`translate(32, ${32 + bobY}) scale(${flipX}, 1) translate(-32, -32)`}>
          {/* Flowing Ninja Scarf / Ribbon */}
          <path
            d={
              isSide
                ? `M24,35 Q${12 - scarfWave * 0.6},${36 + scarfWave * 0.4} ${8 - scarfWave},${42 + scarfWave * 0.3}`
                : `M26,34 Q${18 - scarfWave * 0.5},${40 + scarfWave * 0.3} ${15 - scarfWave * 0.7},45`
            }
            fill="none"
            stroke={outfitAccent}
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path
            d={
              isSide
                ? `M24,35 Q${12 - scarfWave * 0.6},${36 + scarfWave * 0.4} ${8 - scarfWave},${42 + scarfWave * 0.3}`
                : `M26,34 Q${18 - scarfWave * 0.5},${40 + scarfWave * 0.3} ${15 - scarfWave * 0.7},45`
            }
            fill="none"
            stroke="#1A120B"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Legs / Sandals */}
          <rect
            x={isSide ? 26 + leftFootY * 0.6 : 24}
            y={46 + (isSide ? 0 : leftFootY * 0.5)}
            width="6.5"
            height="9"
            rx="3"
            fill="#1F2937"
            stroke="#1A120B"
            strokeWidth="2"
          />
          <rect
            x={isSide ? 32 + rightFootY * 0.6 : 33.5}
            y={46 + (isSide ? 0 : rightFootY * 0.5)}
            width="6.5"
            height="9"
            rx="3"
            fill="#1F2937"
            stroke="#1A120B"
            strokeWidth="2"
          />

          {/* Torso / Tunic (Gender-Tailored Silhouette) */}
          {gender === 'wanita' ? (
            <path
              d="M22,33 L42,33 L45,48 L19,48 Z"
              fill={outfitPrimary}
              stroke="#1A120B"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          ) : (
            <rect
              x="21"
              y="32"
              width="22"
              height="16"
              rx="4.5"
              fill={outfitPrimary}
              stroke="#1A120B"
              strokeWidth="2.4"
            />
          )}

          {/* Belt / Sash Accent */}
          <rect
            x="21"
            y="41"
            width="22"
            height="4"
            rx="1.5"
            fill={outfitAccent}
            stroke="#1A120B"
            strokeWidth="1.5"
          />

          {/* Arms Swinging */}
          <rect
            x={isSide ? 28 + armSwing * 0.8 : 16.5}
            y={34 + (isSide ? 0 : armSwing * 0.5)}
            width="5.5"
            height="10"
            rx="2.6"
            fill={outfitPrimary}
            stroke="#1A120B"
            strokeWidth="2"
          />
          {!isSide && (
            <rect
              x="42"
              y={34 - armSwing * 0.5}
              width="5.5"
              height="10"
              rx="2.6"
              fill={outfitPrimary}
              stroke="#1A120B"
              strokeWidth="2"
            />
          )}

          {/* Back Katana Hilt Hint When Facing Up or Side */}
          {(isUp || isSide) && (
            <g>
              <line
                x1="23"
                y1="26"
                x2="41"
                y2="46"
                stroke="#334155"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <circle cx="23" cy="26" r="2.8" fill="#FACC15" stroke="#1A120B" strokeWidth="1.4" />
            </g>
          )}

          {/* Chibi Head */}
          <circle
            cx="32"
            cy="21"
            r="13"
            fill={skinTone}
            stroke="#1A120B"
            strokeWidth="2.4"
          />

          {/* Hair Crown & Back/Side Locks */}
          {isUp ? (
            <path
              d="M18,22 Q18,7 32,7 Q46,7 46,22 Q45,32 32,33 Q19,32 18,22 Z"
              fill={hairColor}
              stroke="#1A120B"
              strokeWidth="2.2"
            />
          ) : (
            <>
              <path
                d={
                  gender === 'wanita'
                    ? 'M18,23 Q17,7 32,7 Q47,7 46,23 Q47,30 43,31 L41,21 Q32,16 23,21 L21,31 Q17,30 18,23 Z'
                    : 'M18,21 Q19,7 32,7 Q45,7 46,21 L43,18 L38,14 L32,18 L26,14 L21,18 Z'
                }
                fill={hairColor}
                stroke="#1A120B"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Forehead Protector Band */}
              <rect
                x="19.5"
                y="14.5"
                width="25"
                height="4.4"
                rx="2"
                fill={outfitAccent}
                stroke="#1A120B"
                strokeWidth="1.5"
              />
              <rect
                x={isSide ? 32 : 27}
                y="15"
                width="10"
                height="3.4"
                rx="1"
                fill="#CBD5E1"
                stroke="#1A120B"
                strokeWidth="1.2"
              />
              {/* Eyes (Expressive Anime Dots) */}
              {isSide ? (
                <>
                  <circle cx="38" cy="23.5" r="2.2" fill="#1A120B" />
                  <circle cx="38.7" cy="22.8" r="0.7" fill="#FFFFFF" />
                </>
              ) : (
                <>
                  <circle cx="27" cy="23.5" r="2.1" fill="#1A120B" />
                  <circle cx="27.6" cy="22.8" r="0.7" fill="#FFFFFF" />
                  <circle cx="37" cy="23.5" r="2.1" fill="#1A120B" />
                  <circle cx="37.6" cy="22.8" r="0.7" fill="#FFFFFF" />
                  <path
                    d="M29.8,27.8 Q32,29.4 34.2,27.8"
                    fill="none"
                    stroke="#7C2D12"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </>
              )}
            </>
          )}
        </g>
      </svg>

      {/* Crisp Name Tag */}
      {showLabel && (
        <div className="mt-0.5 rounded bg-[#1A120B]/85 px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#FEF3C7] shadow whitespace-nowrap leading-none">
          {name}
        </div>
      )}
    </div>
  );
};
