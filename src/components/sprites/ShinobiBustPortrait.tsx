import React, { useId } from 'react';
import type { AppearanceConfig, ElementType } from '../../game/types';
import { useVfx } from '../vfx/VfxContext';
import {
  ANIME_ELEMENT_PALETTE,
  type AnimeExpression,
  type StudioLightAngle,
} from './animeFaceSystem';
import { normalizeAppearance } from '../../game/customization';
import { ShinobiSprite } from './ShinobiSprite';

export interface ShinobiBustPortraitProps {
  appearance: AppearanceConfig;
  element?: ElementType;
  outfitPrimary?: string;
  outfitAccent?: string;
  bloodlineColor?: string;
  expression?: AnimeExpression;
  facing?: 'right' | 'left';
  size?: number;
  /** Hides the framed elemental backdrop (ideal inside Jutsu Cut-In strip or custom containers) */
  transparentBg?: boolean;
  /** Enables gentle 60 FPS breathing & automatic eye blink when VFX is active */
  animated?: boolean;
  /** Preserved for call-site compatibility */
  studioLightAngle?: StudioLightAngle;
  /** Preserved for call-site compatibility */
  forceVector?: boolean;
  className?: string;
}

/**
 * Single-Source-of-Truth 3/4 Bust-Up Portrait Renderer.
 * Renders directly from the exact same 3.7-head articulated KimetsuRig2DEngine
 * (`ShinobiSprite portraitOnly`) so HUD avatars, Jutsu cut-ins, and Character
 * Create bust previews match the live character 100%.
 */
export const ShinobiBustPortrait: React.FC<ShinobiBustPortraitProps> = ({
  appearance,
  element = 'angin',
  outfitPrimary,
  outfitAccent,
  bloodlineColor,
  expression = 'serius',
  facing = 'right',
  size = 220,
  transparentBg = false,
  animated = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { effectiveQuality, prefersReducedMotion, hideHeadgear } = useVfx();

  const baseApp = normalizeAppearance(appearance);
  const resolvedApp: AppearanceConfig = hideHeadgear
    ? { ...baseApp, headgear: 'tidak_ada' }
    : baseApp;

  const pal = ANIME_ELEMENT_PALETTE[element];
  const rimColor = pal.rim;
  const accentColor = outfitAccent || pal.trim;
  const allowAnim = animated && effectiveQuality !== 'nonaktif' && !prefersReducedMotion;
  const isHighEnergy = expression === 'marah' || expression === 'fokus';
  const heightPx = Math.round(size * 1.06);

  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden select-none ${className}`}
      style={{
        width: size,
        height: heightPx,
        background: transparentBg
          ? 'transparent'
          : 'radial-gradient(circle at 50% 42%, #F6E5BE 0%, #D9B681 56%, #9E7344 100%)',
      }}
    >
      {!transparentBg && (
        <svg
          viewBox="0 0 220 234"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`ns_bust_glow_${uid}`} cx="50%" cy="44%" r="54%">
              <stop offset="0%" stopColor={rimColor} stopOpacity="0.3" />
              <stop offset="68%" stopColor={accentColor} stopOpacity="0.09" />
              <stop offset="100%" stopColor="#2A170B" stopOpacity="0.35" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="220" height="234" fill={`url(#ns_bust_glow_${uid})`} />
          <polygon points="0,196 220,104 220,126 0,218" fill="#FFF7DF" opacity="0.15" />
          {isHighEnergy && (
            <g stroke={rimColor} strokeWidth="1.8" opacity="0.48">
              <line x1="8" y1="22" x2="52" y2="48" />
              <line x1="212" y1="22" x2="168" y2="48" />
              <line x1="8" y1="126" x2="46" y2="118" />
              <line x1="212" y1="126" x2="174" y2="118" />
            </g>
          )}
          <rect
            x="3"
            y="3"
            width="214"
            height="228"
            rx="6"
            fill="none"
            stroke="#6B4426"
            strokeWidth="2.5"
            opacity="0.65"
          />
        </svg>
      )}

      <div className="relative z-10 flex items-center justify-center translate-y-[2%]">
        <ShinobiSprite
          appearance={resolvedApp}
          element={element}
          outfitPrimary={outfitPrimary}
          outfitAccent={outfitAccent}
          bloodlineColor={bloodlineColor}
          expression={expression}
          facing={facing}
          animState="idle"
          portraitOnly
          staticPreview={!allowAnim}
          size={Math.round(size * 1.06)}
        />
      </div>
    </div>
  );
};
