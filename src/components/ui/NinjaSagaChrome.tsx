import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { X } from '../sprites/NinjaSagaIcons';
import { soundFx } from '../../game/sound';

/**
 * 4 classic Ninja Saga riveted steel-slate L-brackets locked cleanly to the corners of a window.
 */
export const RivetedCornerBrackets: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const px = size === 'sm' ? 20 : size === 'lg' ? 32 : 26;
  const CornerSvg = ({ className }: { className: string }) => (
    <svg
      width={px}
      height={px}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute z-30 select-none ${className}`}
    >
      {/* Metallic steel-slate corner bracket */}
      <path
        d="M2 2H26V8.5H11.5C9.8 8.5 8.5 9.8 8.5 11.5V26H2V2Z"
        fill="#7E93A6"
        stroke="#1A0F07"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Top specular highlight */}
      <path d="M4 4H24V6H8C6.5 6 6 6.5 6 8V24H4V4Z" fill="#AFC2D2" opacity="0.72" />
      {/* Inner recessed shadow */}
      <path d="M10 9.5H24.5V8H9.5C8.5 8 8 8.5 8 9.5V24.5H9.5V10.5C9.5 9.9 9.7 9.5 10 9.5Z" fill="#3E4F5E" />
      {/* Metallic rivets */}
      <circle cx="5.5" cy="5.5" r="1.6" fill="#DCE8F2" stroke="#1A0F07" strokeWidth="1" />
      <circle cx="20.5" cy="5.3" r="1.35" fill="#C4D4E0" stroke="#1A0F07" strokeWidth="0.9" />
      <circle cx="5.3" cy="20.5" r="1.35" fill="#C4D4E0" stroke="#1A0F07" strokeWidth="0.9" />
    </svg>
  );

  return (
    <>
      <CornerSvg className="-top-[3px] -left-[3px]" />
      <CornerSvg className="-top-[3px] -right-[3px] rotate-90" />
      <CornerSvg className="-bottom-[3px] -right-[3px] rotate-180" />
      <CornerSvg className="-bottom-[3px] -left-[3px] -rotate-90" />
    </>
  );
};

/**
 * Subtle classic Ninja Saga spiral-scroll corner watermarks printed softly onto kraft parchment.
 */
export const ParchmentSwirlWatermark: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
    {/* Top-left swirl motif */}
    <svg
      className="absolute -top-6 -left-6 h-40 w-40 opacity-[0.13] text-[#5C3315]"
      viewBox="0 0 160 160"
      fill="none"
    >
      <path
        d="M22 86C22 48 52 22 88 22C118 22 140 44 140 72C140 96 122 114 98 114C78 114 64 100 64 82C64 68 75 58 88 58C98 58 106 66 106 76C106 84 99 90 92 90"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M12 126C36 128 60 122 86 112"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
    {/* Bottom-right swirl motif */}
    <svg
      className="absolute -bottom-8 -right-6 h-48 w-48 rotate-180 opacity-[0.13] text-[#5C3315]"
      viewBox="0 0 160 160"
      fill="none"
    >
      <path
        d="M22 86C22 48 52 22 88 22C118 22 140 44 140 72C140 96 122 114 98 114C78 114 64 100 64 82C64 68 75 58 88 58C98 58 106 66 106 76C106 84 99 90 92 90"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M14 128C42 130 68 122 96 108"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

/**
 * Tiny golden shinobi cloud emblem displayed beside player name & level in Profile.
 */
export const GoldCloudBadge: React.FC<{ className?: string }> = ({ className = 'h-5 w-7' }) => (
  <svg viewBox="0 0 36 22" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
    <path
      d="M8.5 18.5C4.6 18.5 2 16 2 12.8C2 10 4 7.8 6.8 7.4C7.9 4.2 11 2 14.8 2C18.5 2 21.6 4.1 22.8 7.2C23.7 6.8 24.7 6.6 25.8 6.6C30 6.6 33.5 9.6 33.5 13.2C33.5 16.5 30.6 18.5 26.8 18.5H8.5Z"
      fill="url(#nsGoldCloud)"
      stroke="#1A0F07"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M9 14.5C11.5 12.5 14 12.5 16.5 14.5"
      stroke="#8A4B08"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.7"
    />
    <defs>
      <linearGradient id="nsGoldCloud" x1="18" y1="2" x2="18" y2="19" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFF08A" />
        <stop offset="0.55" stopColor="#F5B82E" />
        <stop offset="1" stopColor="#C97710" />
      </linearGradient>
    </defs>
  </svg>
);

export interface NinjaSagaFrameProps {
  title: string;
  subtitle?: string;
  emblem?: React.ReactNode;
  topTabs?: React.ReactNode;
  rightSlot?: React.ReactNode;
  onClose?: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  bodyClassName?: string;
  noBodyPadding?: boolean;
  noMotion?: boolean;
}

/**
 * Shared classic Ninja Saga window chrome:
 * Dark walnut rim, 4 riveted steel-slate corner brackets, kraft parchment body with swirl watermarks,
 * floating top-left glossy crimson emblem + ink-outlined title, optional top folder tabs, and glossy red X button.
 */
export const NinjaSagaFrame: React.FC<NinjaSagaFrameProps> = ({
  title,
  subtitle,
  emblem,
  topTabs,
  rightSlot,
  onClose,
  children,
  maxWidthClass = 'max-w-5xl',
  bodyClassName = '',
  noBodyPadding = false,
  noMotion = false,
}) => {
  useEffect(() => {
    if (onClose) {
      soundFx.playModalOpen();
    }
    // Play parchment unfurl once when modal mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={noMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={
        noMotion
          ? { duration: 0 }
          : { type: 'spring', stiffness: 460, damping: 28, mass: 0.65 }
      }
      className={`ns-wood-frame relative flex max-h-[91vh] w-full flex-col rounded-xl p-[6px] sm:p-[7px] ${maxWidthClass}`}
    >
      {/* Riveted steel-slate corner brackets */}
      <RivetedCornerBrackets size="md" />

      {/* Inner kraft-parchment container */}
      <div className="ns-parchment-canvas relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[8px] border-2 border-[#3C2210] shadow-[inset_0_0_0_1.5px_rgba(255,241,212,0.42)]">
        <ParchmentSwirlWatermark />

        {/* Classic Ninja Saga Top Bar: Floating Emblem + Outlined Title + Optional Folder Tabs + Glossy Red X */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b-2 border-[#6B4121] bg-gradient-to-b from-[#694022] via-[#533118] to-[#3E2310] px-3.5 py-2 sm:px-5 sm:py-2.5 shadow-[inset_0_1px_0_rgba(255,228,182,0.28),0_2px_6px_rgba(20,9,3,0.38)]">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Glossy crimson circular emblem */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#F56A4E] via-[#D43321] to-[#8F160B] text-white shadow-[inset_0_2px_0_rgba(255,235,220,0.6),0_2px_5px_rgba(0,0,0,0.55)]">
              {emblem ?? (
                <span className="font-ns-title text-sm font-bold ns-outline-sm">忍</span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-ns-title ns-outline text-lg sm:text-xl font-bold tracking-wide text-[#FFF4DC] truncate leading-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[11px] font-semibold text-[#E8CFA5] truncate leading-tight">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {topTabs && (
            <div className="order-3 flex w-full items-end gap-1 overflow-x-auto pt-0.5 sm:order-2 sm:w-auto sm:pt-0">
              {topTabs}
            </div>
          )}

          <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3">
            {rightSlot}
            {onClose && (
              <motion.button
                type="button"
                whileHover={noMotion ? undefined : { scale: 1.08 }}
                whileTap={noMotion ? undefined : { scale: 0.9 }}
                onClick={() => {
                  soundFx.playModalClose();
                  onClose();
                }}
                className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#F76E59] via-[#D43222] to-[#91150B] text-white shadow-[inset_0_2px_0_rgba(255,235,225,0.62),0_2px_5px_rgba(0,0,0,0.5)] transition-all hover:brightness-110 cursor-pointer"
                aria-label="Tutup jendela"
              >
                <X className="h-4.5 w-4.5 stroke-[3]" />
              </motion.button>
            )}
          </div>
        </div>

        {/* Scrollable Kraft Parchment Interior */}
        <div
          className={`shinobi-scroll relative z-10 min-h-0 flex-1 overflow-y-auto ${
            noBodyPadding ? '' : 'p-3.5 sm:p-5'
          } ${bodyClassName}`}
        >
          {children}
        </div>
      </div>
    </motion.div>
  );
};

/**
 * Authentic classic Ninja Saga horizontal rolled ninja scroll row (Mission Hall).
 */
export type NinjaScrollColor = 'orange' | 'silver' | 'purple' | 'emerald' | 'crimson' | 'gold';

const SCROLL_PALETTES: Record<
  NinjaScrollColor,
  { outer: string; band: string; text: string }
> = {
  orange: {
    outer: 'from-[#FF9D2E] via-[#F27413] to-[#C44C04]',
    band: 'bg-[#943402]',
    text: 'text-[#1E1007]',
  },
  silver: {
    outer: 'from-[#D6DCE3] via-[#A9B4BF] to-[#74808D]',
    band: 'bg-[#46515D]',
    text: 'text-[#1B120C]',
  },
  purple: {
    outer: 'from-[#A54CF2] via-[#7A23C9] to-[#4E0D8A]',
    band: 'bg-[#33065E]',
    text: 'text-[#1B120C]',
  },
  emerald: {
    outer: 'from-[#4CD468] via-[#269E40] to-[#146827]',
    band: 'bg-[#0C4418]',
    text: 'text-[#161E14]',
  },
  crimson: {
    outer: 'from-[#F25546] via-[#C6281C] to-[#87120B]',
    band: 'bg-[#570A05]',
    text: 'text-[#1F100A]',
  },
  gold: {
    outer: 'from-[#FDE064] via-[#E3A61E] to-[#A66A09]',
    band: 'bg-[#6E4403]',
    text: 'text-[#1E1106]',
  },
};

export interface NinjaScrollBannerProps {
  title: string;
  subtitle?: string;
  color: NinjaScrollColor;
  rightMeta?: string;
  locked?: boolean;
  starTag?: boolean;
  active?: boolean;
  onClick?: () => void;
}

export const NinjaScrollBanner: React.FC<NinjaScrollBannerProps> = ({
  title,
  subtitle,
  color,
  rightMeta,
  locked = false,
  starTag = false,
  active = false,
  onClick,
}) => {
  const pal = SCROLL_PALETTES[color];

  return (
    <motion.button
      type="button"
      disabled={locked}
      whileHover={locked ? undefined : { scale: 1.015, y: -1 }}
      whileTap={locked ? undefined : { scale: 0.985 }}
      onClick={() => {
        if (locked) return;
        soundFx.playScrollOpen();
        onClick?.();
      }}
      className={`group relative flex w-full items-center justify-center py-0.5 text-left transition-all ${
        locked ? 'opacity-55 grayscale cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      {/* Left black-wood roller knob */}
      <span
        aria-hidden="true"
        className="h-7 w-3 shrink-0 rounded-l-md border-2 border-[#140B05] bg-gradient-to-b from-[#453A34] via-[#241D19] to-[#120D0A] shadow-sm"
      />
      {/* Rolled scroll body */}
      <span
        className={`relative flex flex-1 items-center justify-between gap-2 rounded-[10px] border-2 border-[#1A0F07] bg-gradient-to-b px-3 py-1.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.42),inset_0_-3px_0_rgba(0,0,0,0.34),0_3px_5px_rgba(20,10,4,0.35)] ${
          pal.outer
        } ${active ? 'ring-2 ring-[#FDE047] ring-offset-1 ring-offset-[#C99D6B]' : ''}`}
      >
        {/* Left decorative vertical scroll crease */}
        <span
          aria-hidden="true"
          className={`hidden sm:block h-8 w-1.5 shrink-0 rounded-full border border-[#1A0F07]/60 ${pal.band}`}
        />

        {/* Center crisp cream-white scroll label plate */}
        <span className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md border-[1.5px] border-[#1A0F07] bg-gradient-to-b from-[#FFFFFF] via-[#F6F1E6] to-[#E6DCC8] px-3.5 py-1.5 shadow-[inset_0_1px_0_#FFFFFF,0_1px_2px_rgba(0,0,0,0.22)]">
          <span className="min-w-0">
            <span className={`block font-ns-title text-sm sm:text-base font-bold truncate ${pal.text}`}>
              {title}
            </span>
            {subtitle && (
              <span className="block text-[11px] font-semibold text-[#5E3C22] truncate">
                {subtitle}
              </span>
            )}
          </span>
          {rightMeta && (
            <span className="shrink-0 font-mono-num text-[11px] font-extrabold text-[#4E2C12] whitespace-nowrap">
              {rightMeta}
            </span>
          )}
        </span>

        {/* Right decorative vertical scroll crease */}
        <span
          aria-hidden="true"
          className={`hidden sm:block h-8 w-1.5 shrink-0 rounded-full border border-[#1A0F07]/60 ${pal.band}`}
        />

        {/* Optional classic yellow star badge for Special / Recommended scrolls */}
        {starTag && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 -left-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#FEF08A] to-[#EAB308] text-[11px] font-black text-[#1A0F07] shadow"
          >
            ★
          </span>
        )}
      </span>
      {/* Right black-wood roller knob */}
      <span
        aria-hidden="true"
        className="h-7 w-3 shrink-0 rounded-r-md border-2 border-[#140B05] bg-gradient-to-b from-[#453A34] via-[#241D19] to-[#120D0A] shadow-sm"
      />
    </motion.button>
  );
};

/**
 * Classic glossy red-orange circular medallion button for the Village Hub bottom dock.
 */
export interface NinjaMedallionButtonProps {
  label: string;
  icon: React.ReactNode;
  badgeCount?: number;
  accent?: 'crimson' | 'amber' | 'emerald' | 'steel';
  onClick: () => void;
}

export const NinjaMedallionButton: React.FC<NinjaMedallionButtonProps> = ({
  label,
  icon,
  badgeCount,
  accent = 'crimson',
  onClick,
}) => {
  const sphereGrad =
    accent === 'amber'
      ? 'from-[#FFCC57] via-[#E87A14] to-[#9E3C06]'
      : accent === 'emerald'
      ? 'from-[#6CE063] via-[#25962B] to-[#115919]'
      : accent === 'steel'
      ? 'from-[#9BB6CC] via-[#4C6E8C] to-[#23394D]'
      : 'from-[#FF7D4D] via-[#D9381E] to-[#871209]';

  return (
    <motion.button
      type="button"
      whileHover={{ y: -4, scale: 1.07 }}
      whileTap={{ scale: 0.92, y: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
      onClick={() => {
        soundFx.playMedallion();
        onClick();
      }}
      className="group relative flex shrink-0 flex-col items-center gap-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE047]"
    >
      <div
        className={`relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border-[2.5px] border-[#1A0F07] bg-gradient-to-b ${sphereGrad} text-[#FFF8EB] shadow-[inset_0_2.5px_2px_rgba(255,244,214,0.65),inset_0_-3px_4px_rgba(32,6,2,0.58),0_4px_8px_rgba(0,0,0,0.6)] transition-all group-hover:brightness-110`}
      >
        {/* Top glossy arc */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 left-2 right-2 h-3 rounded-full bg-gradient-to-b from-white/55 to-transparent"
        />
        <span className="relative z-10 drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.8)]">
          {icon}
        </span>

        {badgeCount !== undefined && badgeCount > 0 && (
          <span className="font-mono-num absolute -top-1 -right-1 z-20 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#FEF08A] to-[#D97706] px-1 text-[10px] font-black text-[#1A0F07] shadow">
            {badgeCount > 99 ? '99+' : badgeCount}
          </span>
        )}
      </div>

      <span className="font-ns-title ns-outline-sm text-[11px] font-bold tracking-tight text-[#FFF6DE] whitespace-nowrap leading-none">
        {label}
      </span>
    </motion.button>
  );
};

/**
 * Classic riveted steel-slate Jutsu icon slot (used in Jutsu Detail Panel, 8-Slot Hotbar, and Battle Deck).
 */
export interface SteelJutsuSlotProps {
  children?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  empty?: boolean;
  active?: boolean;
  onRemove?: () => void;
  onClick?: () => void;
  title?: string;
  className?: string;
}

export const SteelJutsuSlot: React.FC<SteelJutsuSlotProps> = ({
  children,
  size = 'md',
  empty = false,
  active = false,
  onRemove,
  onClick,
  title,
  className = '',
}) => {
  const dim =
    size === 'lg'
      ? 'h-20 w-20 sm:h-22 sm:w-22'
      : size === 'sm'
      ? 'h-11 w-11 sm:h-12 sm:w-12'
      : 'h-13 w-13 sm:h-14 sm:w-14';

  return (
    <div
      title={title}
      onClick={onClick}
      className={`ns-steel-slot relative flex shrink-0 items-center justify-center rounded-[5px] select-none transition-transform ${dim} ${
        onClick ? 'cursor-pointer hover:scale-[1.04]' : ''
      } ${active ? 'ring-2 ring-[#FDE047]' : ''} ${className}`}
    >
      {/* Rivet dots in corners */}
      <span aria-hidden="true" className="pointer-events-none absolute top-0.5 left-0.5 h-1 w-1 rounded-full bg-[#DCE8F2]" />
      <span aria-hidden="true" className="pointer-events-none absolute top-0.5 right-0.5 h-1 w-1 rounded-full bg-[#DCE8F2]" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0.5 left-0.5 h-1 w-1 rounded-full bg-[#DCE8F2]" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0.5 right-0.5 h-1 w-1 rounded-full bg-[#DCE8F2]" />

      {empty ? (
        /* Classic dark wooden X-cross empty slot pattern from Ninja Saga Jutsu window */
        <svg viewBox="0 0 40 40" className="h-full w-full opacity-55" aria-hidden="true">
          <path d="M6 6L34 34M34 6L6 34" stroke="#190C05" strokeWidth="6" strokeLinecap="round" />
        </svg>
      ) : (
        <div className="relative z-10 flex h-full w-full items-center justify-center p-1">
          {children}
        </div>
      )}

      {onRemove && !empty && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundFx.playUnequip();
            onRemove();
          }}
          aria-label="Lepas jurus dari slot"
          className="absolute -top-1.5 -right-1.5 z-20 flex h-4.5 w-4.5 items-center justify-center rounded-full border-[1.5px] border-[#1A0F07] bg-gradient-to-b from-[#F87171] to-[#B91C1C] text-white shadow hover:brightness-110 cursor-pointer"
        >
          <X className="h-2.5 w-2.5 stroke-[3.5]" />
        </button>
      )}
    </div>
  );
};
