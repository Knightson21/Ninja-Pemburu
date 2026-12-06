import React, { useState } from 'react';
import { ShieldAlert } from './NinjaSagaIcons';
import {
  BUILDING_NPC_HOSTS,
  NPC_PORTRAITS,
  NPC_PORTRAIT_SHEETS,
  NPC_SHEET_META,
  resolveNpcPortrait,
  type NpcFaction,
  type NpcPortraitDef,
} from '../../game/npcPortraitCatalog';
import type { MissionDialogueLine, VillageBuildingId } from '../../game/types';

export interface NpcPortraitProps {
  /** Direct portrait ID from NPC_PORTRAITS, or omit and provide speakerName */
  portraitId?: string;
  /** Speaker / client name resolved via resolveNpcPortrait */
  speakerName?: string;
  /** Optional dialogue tone for enemy framing & fallback */
  tone?: MissionDialogueLine['tone'];
  /** Display width/height in pixels (square bust-up frame) */
  size?: number;
  /** Optional override to flip horizontally */
  flipX?: boolean;
  /** Show faction border frame */
  framed?: boolean;
  className?: string;
}

const FACTION_FRAME: Record<NpcFaction, { border: string; bg: string; badgeBg: string; label: string }> = {
  kage: {
    border: 'border-[#FACC15] ring-1 ring-[#1A0F07]',
    bg: 'bg-[#282B33]',
    badgeBg: 'from-[#D97706] to-[#78350F]',
    label: 'Kage',
  },
  desa: {
    border: 'border-[#E6C58E] ring-1 ring-[#1A0F07]',
    bg: 'bg-[#282B33]',
    badgeBg: 'from-[#B45309] to-[#6B2D0C]',
    label: 'Desa',
  },
  shinobi: {
    border: 'border-[#93C5FD] ring-1 ring-[#1A0F07]',
    bg: 'bg-[#282B33]',
    badgeBg: 'from-[#1D4ED8] to-[#1E3A8A]',
    label: 'Shinobi',
  },
  musuh: {
    border: 'border-[#F87171] ring-1 ring-[#1A0F07]',
    bg: 'bg-[#251A1C]',
    badgeBg: 'from-[#B91C1C] to-[#450A0A]',
    label: 'Lawan',
  },
};

/**
 * Renders a crisp, label-free character portrait cropped cleanly from the 7 classic Ninja Saga NPC sheets.
 * Strictly clips only the upper portrait area of each 170x190 cell so bottom sheet labels never appear.
 */
export const NpcPortrait: React.FC<NpcPortraitProps> = ({
  portraitId,
  speakerName,
  tone,
  size = 64,
  flipX,
  framed = true,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const def: NpcPortraitDef =
    (portraitId && NPC_PORTRAITS[portraitId]) || resolveNpcPortrait(speakerName, tone);

  const effectiveFaction: NpcFaction = tone === 'enemy' ? 'musuh' : def.faction;
  const frameStyle = FACTION_FRAME[effectiveFaction];
  const sheetSrc = NPC_PORTRAIT_SHEETS[def.sheet];

  // Clean square crop strictly inside the upper portrait portion (excluding bottom text label)
  const zoom = def.zoom ?? 1.06;
  const baseCrop = NPC_SHEET_META.cleanHeight; // 152px max height inside 190px cell
  const cropSide = baseCrop / zoom;

  const cellLeft = def.col * NPC_SHEET_META.cellWidth;
  const cellTop = def.row * NPC_SHEET_META.cellHeight;

  const sx = cellLeft + (NPC_SHEET_META.cellWidth - cropSide) / 2 + (def.offsetX ?? 0);
  // Keep vertical crop anchored near the top of the cell so full-body sprites frame cleanly on head/bust
  const verticalSlack = Math.max(0, baseCrop - cropSide);
  const sy =
    cellTop +
    Math.min(verticalSlack * (zoom > 1.25 ? 0.12 : 0.35), verticalSlack) +
    2 +
    (def.offsetY ?? 0);

  const widthPct = (NPC_SHEET_META.sheetWidth / cropSide) * 100;
  const heightPct = (NPC_SHEET_META.sheetHeight / cropSide) * 100;
  const leftPct = -(sx / cropSide) * 100;
  const topPct = -(sy / cropSide) * 100;

  const shouldFlip = flipX ?? def.flipX ?? false;

  const initials = (speakerName || def.name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden select-none ${
        framed
          ? `rounded-lg border-2 ${frameStyle.border} ${frameStyle.bg} shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_3px_8px_rgba(0,0,0,0.4)]`
          : `rounded-md ${frameStyle.bg}`
      } ${className}`}
    >
      {!imgError ? (
        <img
          src={sheetSrc}
          alt={speakerName || def.name}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgError(true)}
          style={{
            position: 'absolute',
            maxWidth: 'none',
            width: `${widthPct}%`,
            height: `${heightPct}%`,
            left: `${leftPct}%`,
            top: `${topPct}%`,
            transform: shouldFlip ? 'scaleX(-1)' : undefined,
          }}
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-b ${frameStyle.badgeBg} text-white`}
        >
          {effectiveFaction === 'musuh' ? (
            <ShieldAlert className="h-5 w-5 text-[#FECACA]" />
          ) : (
            <span className="font-ns-title ns-outline-sm text-base font-black">
              {initials || '忍'}
            </span>
          )}
        </div>
      )}

      {/* Subtle inner vignette along bottom edge so bust-up blends smoothly into frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-black/35 to-transparent"
      />
    </div>
  );
};

export interface NpcHostBannerProps {
  buildingId: VillageBuildingId;
  /** Optional custom greeting override (e.g. contextual player status) */
  greeting?: string;
  className?: string;
}

/**
 * Compact, authentic Ninja Saga NPC host strip displayed inside Village Building modals.
 */
export const NpcHostBanner: React.FC<NpcHostBannerProps> = ({
  buildingId,
  greeting,
  className = '',
}) => {
  const host = BUILDING_NPC_HOSTS[buildingId];
  if (!host) return null;

  return (
    <div
      className={`ns-parchment-card mb-3 flex items-center gap-3 rounded-lg px-3 py-2 ${className}`}
    >
      <NpcPortrait portraitId={host.portraitId} speakerName={host.name} size={52} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-xs">
          <span className="font-ns-title text-sm font-extrabold text-[#1A0F07]">
            {host.name}
          </span>
          <span aria-hidden="true" className="text-[#7C4D25]">
            ·
          </span>
          <span className="font-bold text-[#6B4121]">{host.role}</span>
        </div>
        <p className="mt-0.5 text-xs font-medium leading-snug text-[#3A210F]">
          “{greeting ?? host.greeting}”
        </p>
      </div>
    </div>
  );
};
