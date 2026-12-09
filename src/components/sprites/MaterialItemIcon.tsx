import React, { useState } from 'react';
import type { MaterialDef } from '../../game/types';

export interface MaterialItemIconProps {
  material?: MaterialDef;
  color?: string;
  size?: number;
  className?: string;
}

/**
 * Universal RPG Material Icon renderer.
 * Displays generated 1:1 Classic Ninja Saga material artwork inside a framed slot
 * when available, with an automatic crisp Magatama SVG fallback on missing/failed assets.
 */
export const MaterialItemIcon: React.FC<MaterialItemIconProps> = React.memo(
  ({ material, color, size = 24, className = '' }) => {
    const [imgFailed, setImgFailed] = useState(false);
    const resolvedColor = material?.color ?? color ?? '#94A3B8';
    const imageUrl = !imgFailed ? material?.iconImageUrl : undefined;

    if (imageUrl) {
      const borderWidth = size >= 28 ? 2 : 1;
      const radius = size >= 28 ? 6 : 4;
      return (
        <span
          className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-[#181310] ${className}`}
          style={{
            width: size,
            height: size,
            borderRadius: radius,
            border: `${borderWidth}px solid ${resolvedColor}`,
            boxShadow: `0 0 0 1px #1A0E06, 0 1px 4px rgba(0,0,0,0.45)`,
          }}
        >
          <img
            src={imageUrl}
            alt={material?.name ?? 'Material'}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        </span>
      );
    }

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)] ${className}`}
      >
        <path
          d="M15.2 3.2C9.5 3.2 5.2 7.2 5.2 12.6C5.2 17.8 9.2 21.8 14.3 23.6C17.4 24.7 21.1 24.5 22.4 22.8C23.5 21.3 22.2 19.3 19.6 18.8C16.7 18.2 14.8 16.5 15.1 14.2C15.4 11.9 18.4 12.2 20.6 10.4C22.4 8.9 22.2 5.6 19.6 4.1C18.3 3.4 16.8 3.2 15.2 3.2Z"
          fill={resolvedColor}
          stroke="#1A0E06"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M13.8 6.1C10.5 6.4 8.4 8.9 8.5 12.1"
          stroke="#FFFFFF"
          strokeOpacity="0.72"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle
          cx="14.6"
          cy="9.4"
          r="2.1"
          fill="#1A0E06"
          fillOpacity="0.65"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
      </svg>
    );
  }
);

MaterialItemIcon.displayName = 'MaterialItemIcon';
