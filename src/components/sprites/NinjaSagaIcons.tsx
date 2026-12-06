import React from 'react';

/**
 * ============================================================================
 * CLASSIC NINJA SAGA FLASH CEL-SHADED ICON LIBRARY
 * ============================================================================
 * Authentic 2D Flash vector icons with bold dark ink outlines (#16100C),
 * vibrant warm gold/crimson/jade/cobalt cel-shaded fills, and crisp white
 * glossy highlights — replacing generic thin-stroke Lucide icons across HUD,
 * Village Map, Shop, Blacksmith, Modals, Materials, and Battle controls.
 */

export interface NsIconProps {
  className?: string;
  size?: number;
  title?: string;
  style?: React.CSSProperties;
  strokeWidth?: number | string;
}

const INK = '#16100C';

const SvgBase: React.FC<
  NsIconProps & { children: React.ReactNode; viewBox?: string }
> = ({ className = 'h-4 w-4', size, title, style, viewBox = '0 0 32 32', children }) => (
  <svg
    viewBox={viewBox}
    width={size}
    height={size}
    style={style}
    className={`inline-block shrink-0 ${className}`}
    role={title ? 'img' : undefined}
    aria-label={title}
    aria-hidden={title ? undefined : true}
  >
    {children}
  </svg>
);

/* ── CURRENCIES & CLASSIC FORGE MAGATAMA ── */

export const NsGoldIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="13.5" fill="#D97706" stroke={INK} strokeWidth="2.2" />
    <circle cx="16" cy="16" r="10.6" fill="#FACC15" stroke="#92400E" strokeWidth="1.3" />
    <path d="M9 12 A8.5 8.5 0 0 1 22 10" fill="none" stroke="#FEF9C3" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="12.5" y="12.5" width="7" height="7" rx="1.2" fill="#92400E" stroke={INK} strokeWidth="1.4" />
    <rect x="14" y="14" width="4" height="4" rx="0.6" fill="#FEF08A" />
  </SvgBase>
);

export const NsTokenIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="13.5" fill="#0369A1" stroke={INK} strokeWidth="2.2" />
    <circle cx="16" cy="16" r="10.6" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.3" />
    <path d="M9 11 A8.5 8.5 0 0 1 23 11" fill="none" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M10.5 11.5 H21.5 V15 H17.8 V22.5 H14.2 V15 H10.5 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
  </SvgBase>
);

export type MagatamaTone = 'silver' | 'green' | 'blue' | 'purple' | 'orange' | 'gold' | 'red';

const MAGATAMA_PALETTE: Record<MagatamaTone, { main: string; hi: string; dark: string }> = {
  silver: { main: '#CBD5E1', hi: '#FFFFFF', dark: '#64748B' },
  green: { main: '#22C55E', hi: '#BBF7D0', dark: '#15803D' },
  blue: { main: '#2563EB', hi: '#BAE6FD', dark: '#1E3A8A' },
  purple: { main: '#9333EA', hi: '#E9D5FF', dark: '#581C87' },
  orange: { main: '#F97316', hi: '#FED7AA', dark: '#C2410C' },
  gold: { main: '#FACC15', hi: '#FEF9C3', dark: '#B45309' },
  red: { main: '#EF4444', hi: '#FECACA', dark: '#991B1B' },
};

export const NsMagatamaIcon: React.FC<NsIconProps & { tone?: MagatamaTone }> = ({
  tone = 'orange',
  ...p
}) => {
  const pal = MAGATAMA_PALETTE[tone] ?? MAGATAMA_PALETTE.orange;
  return (
    <SvgBase {...p}>
      <path
        d="M17.5 4.2 C10.6 4.2, 6.2 9.2, 6.8 16 C7.4 22.8, 12.6 27.6, 18.8 27.6 C22.5 27.6, 25 25.5, 24.4 23.2 C23.7 20.8, 19.6 21.8, 18.2 19.4 C17.1 17.4, 21.2 15.8, 22.8 12.6 C24.6 8.8, 22.4 4.2, 17.5 4.2 Z"
        fill={pal.main}
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M15.8 7 C11.4 7.8, 9.6 11.4, 10 15.6 C10.3 19.2, 12.4 22.2, 15.4 23.8"
        fill="none"
        stroke={pal.dark}
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="16.2" cy="11.2" r="2.7" fill="#1C1410" stroke={pal.hi} strokeWidth="1" />
      <path d="M11.6 10.6 C12.4 8.2, 14.4 7, 16.6 6.8" fill="none" stroke={pal.hi} strokeWidth="2.2" strokeLinecap="round" />
    </SvgBase>
  );
};

/* ── VILLAGE BUILDINGS & NAVIGATION ICONS ── */

export const NsCrownIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M4 23 L7 10 L12.5 15.5 L16 7 L19.5 15.5 L25 10 L28 23 Z"
      fill="#FACC15"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <rect x="4.5" y="22.5" width="23" height="4.5" rx="1.6" fill="#DC2626" stroke={INK} strokeWidth="2" />
    <circle cx="16" cy="7" r="2.2" fill="#FEF08A" stroke={INK} strokeWidth="1.4" />
    <circle cx="16" cy="18.2" r="2.2" fill="#EF4444" stroke={INK} strokeWidth="1.2" />
    <path d="M9 13 L11 20" stroke="#FEF9C3" strokeWidth="1.6" strokeLinecap="round" />
  </SvgBase>
);

export const NsMissionScrollIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <rect x="6" y="7" width="20" height="18" rx="2.5" fill="#FEF3C7" stroke={INK} strokeWidth="2" />
    <rect x="4" y="4.5" width="24" height="5" rx="2.5" fill="#DC2626" stroke={INK} strokeWidth="2" />
    <rect x="4" y="22.5" width="24" height="5" rx="2.5" fill="#DC2626" stroke={INK} strokeWidth="2" />
    <circle cx="4.5" cy="7" r="1.6" fill="#FACC15" />
    <circle cx="27.5" cy="7" r="1.6" fill="#FACC15" />
    <circle cx="4.5" cy="25" r="1.6" fill="#FACC15" />
    <circle cx="27.5" cy="25" r="1.6" fill="#FACC15" />
    <path d="M10.5 13.5 H21.5 M10.5 17.5 H18.5" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
    <circle cx="21.5" cy="18.5" r="2.6" fill="#DC2626" stroke={INK} strokeWidth="1.2" />
  </SvgBase>
);

export const NsShopBagIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M11 11 V8.5 C11 5.5, 21 5.5, 21 8.5 V11" fill="none" stroke="#92400E" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M6.5 11 H25.5 L27.5 26.5 C27.7 28, 26.5 29, 25 29 H7 C5.5 29, 4.3 28, 4.5 26.5 Z" fill="#F59E0B" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <path d="M6.5 11 H25.5 L26.2 15.5 H5.8 Z" fill="#DC2626" stroke={INK} strokeWidth="1.8" />
    <circle cx="16" cy="21.5" r="4.2" fill="#FEF08A" stroke={INK} strokeWidth="1.6" />
    <rect x="14.6" y="20.1" width="2.8" height="2.8" fill="#B45309" />
  </SvgBase>
);

export const NsBlacksmithAnvilIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    {/* Hammer */}
    <path d="M16 4 L25 9 L22 14 L13 9 Z" fill="#94A3B8" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M19 11 L11 19" stroke="#92400E" strokeWidth="3.2" strokeLinecap="round" />
    {/* Anvil */}
    <path d="M4 18 H26 L28 21.5 H22 L24 27 H8 L10 21.5 H6 Z" fill="#475569" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <path d="M7 19.5 H24" stroke="#CBD5E1" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="25" cy="14" r="2.2" fill="#FACC15" stroke="#DC2626" strokeWidth="1" />
  </SvgBase>
);

export const NsAcademyBookIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M5 7 C5 5.5, 6.5 4.5, 8 4.5 H24 C25.5 4.5, 27 5.5, 27 7 V25 C27 26.5, 25.5 27.5, 24 27.5 H8 C6.5 27.5, 5 26.5, 5 25 Z" fill="#1D4ED8" stroke={INK} strokeWidth="2.1" />
    <rect x="8.5" y="4.5" width="3" height="23" fill="#1E3A8A" stroke={INK} strokeWidth="1.4" />
    <circle cx="19" cy="16" r="5.5" fill="#FACC15" stroke={INK} strokeWidth="1.6" />
    <path d="M19 12.2 C21.5 14, 21.5 18, 19 19.8 C16.5 18, 16.5 14, 19 12.2 Z" fill="#DC2626" />
  </SvgBase>
);

export const NsHuntingCrosshairIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="10.5" fill="#7F1D1D" stroke={INK} strokeWidth="2.2" />
    <circle cx="16" cy="16" r="7.5" fill="#EF4444" stroke="#FEF08A" strokeWidth="1.6" />
    <circle cx="16" cy="16" r="3.4" fill="#FEF08A" stroke={INK} strokeWidth="1.5" />
    <path d="M16 2.5 V8 M16 24 V29.5 M2.5 16 H8 M24 16 H29.5" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
    <path d="M16 3.5 V7.5 M16 24.5 V28.5 M3.5 16 H7.5 M24.5 16 H28.5" stroke="#FACC15" strokeWidth="1.6" strokeLinecap="round" />
  </SvgBase>
);

export const NsArenaSwordsIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    {/* Left-to-right katana */}
    <path d="M5 7 L11 6 L24 20 L20 24 L6 11 Z" fill="#E2E8F0" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M27 7 L21 6 L8 20 L12 24 L26 11 Z" fill="#F8FAFC" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    <rect x="6" y="21" width="7" height="3.2" rx="1" transform="rotate(-45 9.5 22.6)" fill="#FACC15" stroke={INK} strokeWidth="1.5" />
    <rect x="19" y="21" width="7" height="3.2" rx="1" transform="rotate(45 22.5 22.6)" fill="#FACC15" stroke={INK} strokeWidth="1.5" />
    <path d="M5 27 L8 24 M27 27 L24 24" stroke="#DC2626" strokeWidth="3.6" strokeLinecap="round" />
  </SvgBase>
);

export const NsTrophyIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M8 7 H4.5 C4.5 13, 7 16, 10.5 16 M24 7 H27.5 C27.5 13, 25 16, 21.5 16" fill="none" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M8.5 5 H23.5 V13 C23.5 18.2, 20.2 21, 16 21 C11.8 21, 8.5 18.2, 8.5 13 Z" fill="#FACC15" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <rect x="13.5" y="21" width="5" height="4" fill="#D97706" stroke={INK} strokeWidth="1.8" />
    <rect x="9.5" y="25" width="13" height="3.5" rx="1.4" fill="#92400E" stroke={INK} strokeWidth="1.8" />
    <polygon points="16,8.5 17.3,11.6 20.6,11.9 18,14.1 18.8,17.3 16,15.5 13.2,17.3 14,14.1 11.4,11.9 14.7,11.6" fill="#FEF9C3" stroke={INK} strokeWidth="0.9" />
  </SvgBase>
);

export const NsPetPawIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <ellipse cx="16" cy="21" rx="7.5" ry="6" fill="#F59E0B" stroke={INK} strokeWidth="2" />
    <circle cx="8" cy="13.5" r="3.2" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
    <circle cx="13.5" cy="9.5" r="3.3" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
    <circle cx="19" cy="9.5" r="3.3" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
    <circle cx="24" cy="13.5" r="3.2" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
    <ellipse cx="15" cy="19.5" rx="2.8" ry="1.6" fill="#FEF3C7" opacity="0.7" />
  </SvgBase>
);

export const NsTowerIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M16 3 L24 9 H8 Z" fill="#DC2626" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    <rect x="10.5" y="9" width="11" height="5" fill="#FEF3C7" stroke={INK} strokeWidth="1.8" />
    <path d="M6.5 14 H25.5 L23 18 H9 Z" fill="#B91C1C" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    <rect x="9.5" y="18" width="13" height="5" fill="#FDE68A" stroke={INK} strokeWidth="1.8" />
    <path d="M4.5 23 H27.5 L26 28 H6 Z" fill="#78350F" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <rect x="14" y="23.5" width="4" height="4.5" fill="#1C1917" />
  </SvgBase>
);

export const NsDojoClockIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="12.5" fill="#F59E0B" stroke={INK} strokeWidth="2.2" />
    <circle cx="16" cy="16" r="9.5" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.5" />
    <path d="M16 9.5 V16 L20.5 18.5" fill="none" stroke="#DC2626" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="16" cy="16" r="2" fill={INK} />
  </SvgBase>
);

export const NsBloodlineEyeIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="12.5" fill="#991B1B" stroke={INK} strokeWidth="2.2" />
    <circle cx="16" cy="16" r="9.8" fill="#EF4444" stroke="#450A0A" strokeWidth="1.4" />
    <circle cx="16" cy="16" r="6" fill="none" stroke={INK} strokeWidth="1.3" />
    <circle cx="16" cy="16" r="2.6" fill={INK} />
    <circle cx="16" cy="10" r="1.9" fill={INK} />
    <circle cx="21.2" cy="19" r="1.9" fill={INK} />
    <circle cx="10.8" cy="19" r="1.9" fill={INK} />
    <circle cx="13.5" cy="12.5" r="1.4" fill="#FFFFFF" opacity="0.8" />
  </SvgBase>
);

export const NsProfileNinjaIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="14" r="9.5" fill="#F3C6A4" stroke={INK} strokeWidth="2.1" />
    <path d="M6.5 12.5 C8 6, 24 6, 25.5 12.5 Z" fill="#1E293B" stroke={INK} strokeWidth="1.9" />
    <rect x="6.5" y="10" width="19" height="4.8" rx="1.5" fill="#DC2626" stroke={INK} strokeWidth="1.6" />
    <rect x="11.5" y="10.6" width="9" height="3.6" rx="1" fill="#E2E8F0" stroke={INK} strokeWidth="1.3" />
    <path d="M7.5 18 C11 22, 21 22, 24.5 18 L25.5 27.5 H6.5 Z" fill="#1E293B" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <rect x="11" y="16" width="3" height="2" rx="0.8" fill={INK} />
    <rect x="18" y="16" width="3" height="2" rx="0.8" fill={INK} />
  </SvgBase>
);

export const NsRecruitTeamIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="11.5" cy="12" r="5.5" fill="#F3C6A4" stroke={INK} strokeWidth="1.9" />
    <rect x="6.2" y="9.2" width="10.6" height="3" rx="1" fill="#2563EB" stroke={INK} strokeWidth="1.3" />
    <path d="M4.5 26 C4.5 20.5, 18.5 20.5, 18.5 26 Z" fill="#1E40AF" stroke={INK} strokeWidth="1.9" />
    <circle cx="21" cy="13.5" r="5" fill="#F3C6A4" stroke={INK} strokeWidth="1.9" />
    <rect x="16.2" y="11" width="9.6" height="2.8" rx="1" fill="#DC2626" stroke={INK} strokeWidth="1.3" />
    <path d="M14.5 26.5 C14.5 21.5, 27.5 21.5, 27.5 26.5 Z" fill="#991B1B" stroke={INK} strokeWidth="1.9" />
  </SvgBase>
);

export const NsHomeStudioIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M3 15 L16 5 L29 15 L26 17.5 L16 9.8 L6 17.5 Z" fill="#DC2626" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <rect x="7" y="15.5" width="18" height="12" fill="#FEF3C7" stroke={INK} strokeWidth="2" />
    <rect x="13" y="19.5" width="6" height="8" fill="#92400E" stroke={INK} strokeWidth="1.6" />
    <circle cx="16" cy="13.5" r="1.8" fill="#FACC15" stroke={INK} strokeWidth="1" />
  </SvgBase>
);

export const NsDailyCalendarIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <rect x="4.5" y="6.5" width="23" height="21" rx="3" fill="#FFFBEB" stroke={INK} strokeWidth="2.1" />
    <path d="M4.5 9.5 C4.5 7.8, 5.8 6.5, 7.5 6.5 H24.5 C26.2 6.5, 27.5 7.8, 27.5 9.5 V13 H4.5 Z" fill="#DC2626" stroke={INK} strokeWidth="2" />
    <rect x="9.5" y="3.5" width="3" height="5.5" rx="1.2" fill="#FACC15" stroke={INK} strokeWidth="1.4" />
    <rect x="19.5" y="3.5" width="3" height="5.5" rx="1.2" fill="#FACC15" stroke={INK} strokeWidth="1.4" />
    <path d="M10.5 20 L14.5 23.5 L22 16.5" fill="none" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </SvgBase>
);

export const NsExamBadgeIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M10 19 L7 29 L13 26.5 L16 29.5 L19 26.5 L25 29 L22 19 Z" fill="#DC2626" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="16" cy="13.5" r="9.5" fill="#FACC15" stroke={INK} strokeWidth="2.1" />
    <polygon points="16,7.5 17.8,11.5 22.2,11.9 18.8,14.8 19.8,19 16,16.8 12.2,19 13.2,14.8 9.8,11.9 14.2,11.5" fill="#FFFBEB" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
  </SvgBase>
);

export const NsEncyclopediaIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M4 7 C8 5.5, 13 6, 16 8.5 C19 6, 24 5.5, 28 7 V25 C24 23.5, 19 24, 16 26.5 C13 24, 8 23.5, 4 25 Z" fill="#FEF3C7" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <line x1="16" y1="8.5" x2="16" y2="26.5" stroke={INK} strokeWidth="2" />
    <path d="M7.5 11.5 H13 M7.5 15.5 H13 M19 11.5 H24.5 M19 15.5 H24.5" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="21.5" cy="20" r="2.2" fill="#DC2626" />
  </SvgBase>
);

/* ── BATTLE HUD, ACTION & UI CONTROLS ── */

export const NsJutsuFlameIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M17.2 3.5 C21.8 8.8, 25.5 13, 24.8 19.2 C24.1 24.8, 20.2 28.5, 15.8 28.5 C10.4 28.5, 7 24.4, 7.6 19 C8.2 14.6, 11 12.6, 12 9.4 C13.6 11.8, 15.4 10, 17.2 3.5 Z"
      fill="#F97316"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path
      d="M16.5 12.5 C19 15.5, 20.6 18, 20 21.5 C19.5 24.4, 17.5 26, 15.4 26 C12.8 26, 11.4 24, 12 21.2 C12.5 19, 14.6 17.4, 16.5 12.5 Z"
      fill="#FEF08A"
    />
  </SvgBase>
);

export const NsChargeChakraIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="12.5" fill="#0284C7" stroke={INK} strokeWidth="2.2" />
    <circle cx="16" cy="16" r="8.8" fill="#38BDF8" />
    <path d="M16 7.5 A8.5 8.5 0 0 1 24.5 16 M16 24.5 A8.5 8.5 0 0 1 7.5 16" fill="none" stroke="#E0F2FE" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="16" cy="16" r="4.2" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.4" />
  </SvgBase>
);

export const NsPotionBagIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <rect x="12.5" y="4" width="7" height="4.5" rx="1.4" fill="#92400E" stroke={INK} strokeWidth="1.8" />
    <path
      d="M12 8.5 H20 L19 13 L25 19.5 C26.8 21.6, 26.5 25, 24.2 26.8 C22.2 28.2, 19.5 28.5, 16 28.5 C12.5 28.5, 9.8 28.2, 7.8 26.8 C5.5 25, 5.2 21.6, 7 19.5 L13 13 Z"
      fill="#F1F5F9"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M8.5 20.5 Q16 22.5 23.5 20.5 C25 22.5, 24.5 25.5, 22.5 26.4 C20.8 27.2, 18.8 27.4, 16 27.4 C13.2 27.4, 11.2 27.2, 9.5 26.4 C7.5 25.5, 7 22.5, 8.5 20.5 Z" fill="#EF4444" />
    <path d="M11 21.5 C11.5 23.5, 13 25, 14.5 25.5" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </SvgBase>
);

export const NsEscapeSmokeIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M9 24 C5.5 24, 3.5 21, 5 18 C4 14.5, 7.5 11.5, 11 12.5 C12.5 8.5, 18.5 8, 20.5 11.8 C24.5 11, 28 14.5, 26.8 18.5 C28.5 21.5, 26 25, 22.5 24.5 Z"
      fill="#E2E8F0"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M11 16.5 C13 14.5, 17 14.5, 19 16.5" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
    <circle cx="24" cy="9" r="2.2" fill="#FACC15" stroke={INK} strokeWidth="1.3" />
  </SvgBase>
);

export const NsShieldIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M16 3.5 L26.5 7.5 V15.5 C26.5 22.2, 21.8 26.6, 16 28.8 C10.2 26.6, 5.5 22.2, 5.5 15.5 V7.5 Z"
      fill="#10B981"
      stroke={INK}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M16 7 L23 9.8 V15.2 C23 20, 19.8 23.4, 16 25.2 C12.2 23.4, 9 20, 9 15.2 V9.8 Z"
      fill="#34D399"
      stroke="#065F46"
      strokeWidth="1.3"
    />
    <path d="M12.5 16 L15 18.8 L20.5 12.8" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </SvgBase>
);

export const NsSparkleIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M16 3 L19.2 12.8 L29 16 L19.2 19.2 L16 29 L12.8 19.2 L3 16 L12.8 12.8 Z"
      fill="#FACC15"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="16" r="3" fill="#FFFFFF" />
  </SvgBase>
);

export const NsStarIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon
      points="16,3.5 19.7,11.2 28.2,12.4 22,18.4 23.5,26.8 16,22.8 8.5,26.8 10,18.4 3.8,12.4 12.3,11.2"
      fill="#FACC15"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <polygon points="16,6.5 18.2,11.8 16,15 13.8,11.8" fill="#FEF9C3" />
  </SvgBase>
);

export const NsSkullIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M16 4 C9.5 4, 5.5 8.5, 5.5 14.5 C5.5 18.2, 7.5 21, 10 22.5 V26.5 H22 V22.5 C24.5 21, 26.5 18.2, 26.5 14.5 C26.5 8.5, 22.5 4, 16 4 Z"
      fill="#F8FAFC"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="11.5" cy="14.5" r="2.7" fill="#DC2626" stroke={INK} strokeWidth="1.4" />
    <circle cx="20.5" cy="14.5" r="2.7" fill="#DC2626" stroke={INK} strokeWidth="1.4" />
    <path d="M14.5 20 L16 17.5 L17.5 20 Z" fill={INK} />
    <path d="M13 23.5 V26.5 M16 23.5 V26.5 M19 23.5 V26.5" stroke={INK} strokeWidth="1.6" />
  </SvgBase>
);

export const NsLockIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M10.5 14 V10 C10.5 6.8, 21.5 6.8, 21.5 10 V14" fill="none" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
    <rect x="6.5" y="13.5" width="19" height="14" rx="3" fill="#D97706" stroke={INK} strokeWidth="2.1" />
    <circle cx="16" cy="19.5" r="2.3" fill={INK} />
    <rect x="15" y="20.5" width="2" height="3.8" rx="0.8" fill={INK} />
  </SvgBase>
);

export const NsCheckIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="12.5" fill="#16A34A" stroke={INK} strokeWidth="2.1" />
    <path d="M9.5 16.5 L14 21 L22.8 11.5" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  </SvgBase>
);

export const NsCloseIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M8 8 L24 24 M24 8 L8 24" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
  </SvgBase>
);

export const NsSoundOnIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M5 12 H10.5 L18 6 V26 L10.5 20 H5 Z" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M21.5 11.5 C24 13.8, 24 18.2, 21.5 20.5 M25 8.5 C29 12.5, 29 19.5, 25 23.5" fill="none" stroke="#FEF08A" strokeWidth="2.3" strokeLinecap="round" />
  </SvgBase>
);

export const NsSoundOffIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M5 12 H10.5 L18 6 V26 L10.5 20 H5 Z" fill="#94A3B8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M21 11 L28 21 M28 11 L21 21" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" />
  </SvgBase>
);

export const NsMusicIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M12 22 V8 L25 5.5 V19.5" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx="9.5" cy="22.5" rx="4" ry="3" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
    <ellipse cx="22.5" cy="20" rx="4" ry="3" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
  </SvgBase>
);

export const NsPlayIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="8,5 27,16 8,27" fill="#22C55E" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    <polygon points="10.5,9 21.5,15.5 10.5,17" fill="#BBF7D0" opacity="0.65" />
  </SvgBase>
);

export const NsFastForwardIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="4,7 16,16 4,25" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <polygon points="15,7 28,16 15,25" fill="#F59E0B" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </SvgBase>
);

export const NsMenuIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <rect x="4" y="6" width="24" height="4.5" rx="2" fill="#FACC15" stroke={INK} strokeWidth="1.7" />
    <rect x="4" y="13.8" width="24" height="4.5" rx="2" fill="#FACC15" stroke={INK} strokeWidth="1.7" />
    <rect x="4" y="21.5" width="24" height="4.5" rx="2" fill="#FACC15" stroke={INK} strokeWidth="1.7" />
  </SvgBase>
);

export const NsEyeIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M3 16 C7 9, 25 9, 29 16 C25 23, 7 23, 3 16 Z" fill="#F8FAFC" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <circle cx="16" cy="16" r="5" fill="#0EA5E9" stroke={INK} strokeWidth="1.6" />
    <circle cx="16" cy="16" r="2.2" fill={INK} />
    <circle cx="14.5" cy="14.5" r="1.2" fill="#FFFFFF" />
  </SvgBase>
);

export const NsEyeOffIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M3 16 C7 9, 25 9, 29 16 C25 23, 7 23, 3 16 Z" fill="#CBD5E1" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <circle cx="16" cy="16" r="4" fill="#64748B" />
    <path d="M5 27 L27 5" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
  </SvgBase>
);

export const NsChevronLeftIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="21,5 8,16 21,27 21,20.5 15.5,16 21,11.5" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </SvgBase>
);

export const NsChevronRightIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="11,5 24,16 11,27 11,20.5 16.5,16 11,11.5" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </SvgBase>
);

export const NsSearchIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="13.5" cy="13.5" r="8.5" fill="#E0F2FE" stroke={INK} strokeWidth="2.2" />
    <path d="M20 20 L28 28" stroke="#92400E" strokeWidth="4.2" strokeLinecap="round" />
    <path d="M9.5 10.5 A5 5 0 0 1 16 8.5" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
  </SvgBase>
);

export const NsGiftIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <rect x="5" y="13" width="22" height="14.5" rx="2" fill="#DC2626" stroke={INK} strokeWidth="2" />
    <rect x="3.5" y="9" width="25" height="5" rx="1.5" fill="#EF4444" stroke={INK} strokeWidth="2" />
    <rect x="14" y="9" width="4" height="18.5" fill="#FACC15" stroke={INK} strokeWidth="1.4" />
    <path d="M16 9 C11 3.5, 6 6, 10 9.5 M16 9 C21 3.5, 26 6, 22 9.5" fill="none" stroke="#FACC15" strokeWidth="2.6" strokeLinecap="round" />
  </SvgBase>
);

export const NsResetIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M25 16 A9 9 0 1 1 22 9.2" fill="none" stroke="#FACC15" strokeWidth="3.2" strokeLinecap="round" />
    <polygon points="23,4 25.5,12 17.5,11" fill="#FACC15" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
  </SvgBase>
);

export const NsPlusIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M13 5 H19 V13 H27 V19 H19 V27 H13 V19 H5 V13 H13 Z" fill="#22C55E" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </SvgBase>
);

export const NsTrashIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <rect x="6" y="7" width="20" height="3.5" rx="1.2" fill="#EF4444" stroke={INK} strokeWidth="1.8" />
    <path d="M8.5 10.5 H23.5 L22 27 H10 Z" fill="#CBD5E1" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M13 14.5 V23 M19 14.5 V23" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
  </SvgBase>
);

export const NsUploadIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M16 5 L24 14 H19 V21 H13 V14 H8 Z" fill="#38BDF8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <rect x="5" y="23.5" width="22" height="4" rx="1.5" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
  </SvgBase>
);

export const NsDownloadIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M16 22 L8 13 H13 V6 H19 V13 H24 Z" fill="#22C55E" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <rect x="5" y="23.5" width="22" height="4" rx="1.5" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
  </SvgBase>
);

export const NsEditIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M21 5 L27 11 L12 26 L5 27 L6 20 Z" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M18.5 7.5 L24.5 13.5" stroke="#DC2626" strokeWidth="2.4" />
  </SvgBase>
);

export const NsInfoIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="12.5" fill="#0284C7" stroke={INK} strokeWidth="2.1" />
    <circle cx="16" cy="10.2" r="2" fill="#FFFFFF" />
    <rect x="14.2" y="14" width="3.6" height="9.5" rx="1.4" fill="#FFFFFF" />
  </SvgBase>
);

export const NsWarningIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="16,4 28.5,26.5 3.5,26.5" fill="#FACC15" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    <rect x="14.4" y="11.5" width="3.2" height="8" rx="1.2" fill={INK} />
    <circle cx="16" cy="22.8" r="1.9" fill={INK} />
  </SvgBase>
);

export const NsTrendingUpIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M4 24 L12 15.5 L17.5 19.5 L26.5 9" fill="none" stroke="#22C55E" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    <polygon points="28,7 19.5,8.5 25.5,14.5" fill="#22C55E" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
  </SvgBase>
);

export const NsBackScrollIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <g transform="rotate(-32 16 16)">
      <rect x="6" y="10.5" width="20" height="11" rx="2.5" fill="#DC2626" stroke={INK} strokeWidth="2" />
      <rect x="11" y="10.5" width="10" height="11" fill="#FEF3C7" stroke={INK} strokeWidth="1.6" />
      <rect x="3" y="9" width="4" height="14" rx="1.8" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
      <rect x="25" y="9" width="4" height="14" rx="1.8" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
      <circle cx="16" cy="16" r="2.4" fill="#DC2626" stroke={INK} strokeWidth="1.2" />
    </g>
  </SvgBase>
);

export const NsArmorTunicIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M7 9 L12 5.5 L16 9.5 L20 5.5 L25 9 L29 15 L24 17.5 L23 27.5 H9 L8 17.5 L3 15 Z"
      fill="#2563EB"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <rect x="8.8" y="20" width="14.4" height="3.8" fill="#DC2626" stroke={INK} strokeWidth="1.4" />
    <rect x="14.2" y="20" width="3.6" height="3.8" fill="#FACC15" stroke={INK} strokeWidth="1.1" />
  </SvgBase>
);

/**
 * Maps any crafting/hunting material ID to its distinctive Classic Ninja Saga Magatama color.
 */
export function resolveMaterialMagatamaTone(materialId: string): MagatamaTone {
  const id = materialId.toLowerCase();
  if (id.includes('orochi') || id.includes('petir') || id.includes('emas') || id.includes('guntur')) return 'gold';
  if (id.includes('kitsune') || id.includes('ungu') || id.includes('sutra') || id.includes('bayang')) return 'purple';
  if (id.includes('ginkotsu') || id.includes('biru') || id.includes('air') || id.includes('es')) return 'blue';
  if (id.includes('shogun') || id.includes('bara') || id.includes('api') || id.includes('merah')) return 'red';
  if (id.includes('rimba') || id.includes('angin') || id.includes('racun') || id.includes('hijau')) return 'green';
  if (id.includes('tulang') || id.includes('besi') || id.includes('baja') || id.includes('perak')) return 'silver';
  return 'orange';
}

export const NsMaterialBadgeIcon: React.FC<NsIconProps & { materialId: string }> = ({
  materialId,
  ...p
}) => <NsMagatamaIcon tone={resolveMaterialMagatamaTone(materialId)} {...p} />;

/* ── ADDITIONAL CLASSIC NINJA SAGA UTILITY & BATTLE ICONS ── */

export const NsZapIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon
      points="18,3 7,17.5 15,17.5 13,29 25,14 16.8,14"
      fill="#FACC15"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <polygon points="17,6.5 11,15.5 15.8,15.5" fill="#FEF9C3" />
  </SvgBase>
);

export const NsDropletsIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M16 4 C10.5 11.5, 7 15.5, 7 20 C7 24.8, 11 28.5, 16 28.5 C21 28.5, 25 24.8, 25 20 C25 15.5, 21.5 11.5, 16 4 Z"
      fill="#38BDF8"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M12.2 21.5 C11.4 19.5, 12 16.8, 13.8 14.5" fill="none" stroke="#E0F2FE" strokeWidth="2.4" strokeLinecap="round" />
  </SvgBase>
);

export const NsFeatherIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M26.5 5.5 C19 6, 11.5 11, 8.5 19.5 L5.5 26.5 L12.5 23.5 C21 20.5, 26 13, 26.5 5.5 Z"
      fill="#F97316"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M7 25 L23 9" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
  </SvgBase>
);

export const NsPackageIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="16,4 27.5,10 27.5,22 16,28 4.5,22 4.5,10" fill="#D97706" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <polygon points="16,4 27.5,10 16,16 4.5,10" fill="#FDE68A" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    <line x1="16" y1="16" x2="16" y2="28" stroke={INK} strokeWidth="2" />
    <path d="M10.5 7 L21.5 13" stroke="#DC2626" strokeWidth="2.4" />
  </SvgBase>
);

export const NsArrowLeftIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M27 12.5 H14.5 V7 L4.5 16 L14.5 25 V19.5 H27 Z" fill="#FACC15" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
  </SvgBase>
);

export const NsArrowUpCircleIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="12.5" fill="#16A34A" stroke={INK} strokeWidth="2.1" />
    <path d="M16 8 L23 16 H18.5 V24 H13.5 V16 H9 Z" fill="#FEF08A" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
  </SvgBase>
);

export const NsChevronUpIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="5,21 16,8 27,21 20.5,21 16,15.5 11.5,21" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </SvgBase>
);

export const NsChevronDownIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="5,11 16,24 27,11 20.5,11 16,16.5 11.5,11" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </SvgBase>
);

export const NsRepeatIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M7 13 C7 9.5, 9.5 8, 13 8 H22" fill="none" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
    <polygon points="20,4 27,8 20,12" fill="#38BDF8" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M25 19 C25 22.5, 22.5 24, 19 24 H10" fill="none" stroke="#FACC15" strokeWidth="3.2" strokeLinecap="round" />
    <polygon points="12,20 5,24 12,28" fill="#FACC15" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
  </SvgBase>
);

export const NsPauseIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <rect x="7" y="5.5" width="6.5" height="21" rx="2" fill="#FACC15" stroke={INK} strokeWidth="2" />
    <rect x="18.5" y="5.5" width="6.5" height="21" rx="2" fill="#FACC15" stroke={INK} strokeWidth="2" />
  </SvgBase>
);

export const NsPaletteIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M16 4 C9 4, 4 9.2, 4 16 C4 22.8, 9.2 28, 16 28 C18.5 28, 20 26.5, 20 24.5 C20 23.2, 19.2 22.4, 20.5 21.4 C21.5 20.6, 23 20.8, 24.8 20.4 C27.2 19.8, 28 17.5, 28 15 C28 8.8, 22.8 4, 16 4 Z"
      fill="#FEF3C7"
      stroke={INK}
      strokeWidth="2.1"
    />
    <circle cx="11" cy="12" r="2.3" fill="#EF4444" stroke={INK} strokeWidth="1.1" />
    <circle cx="17" cy="9.5" r="2.3" fill="#FACC15" stroke={INK} strokeWidth="1.1" />
    <circle cx="22.5" cy="13.5" r="2.3" fill="#2563EB" stroke={INK} strokeWidth="1.1" />
    <circle cx="10.5" cy="18.5" r="2.3" fill="#22C55E" stroke={INK} strokeWidth="1.1" />
  </SvgBase>
);

export const NsRouletteIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="12.5" fill="#DC2626" stroke={INK} strokeWidth="2.2" />
    <path d="M16 3.5 A12.5 12.5 0 0 1 28.5 16 L16 16 Z" fill="#FACC15" />
    <path d="M16 28.5 A12.5 12.5 0 0 1 3.5 16 L16 16 Z" fill="#38BDF8" />
    <circle cx="16" cy="16" r="12.5" fill="none" stroke={INK} strokeWidth="2.2" />
    <circle cx="16" cy="16" r="4.2" fill="#FFFBEB" stroke={INK} strokeWidth="1.8" />
  </SvgBase>
);

export const NsHelpIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="16" cy="16" r="12.5" fill="#F59E0B" stroke={INK} strokeWidth="2.1" />
    <path d="M12.5 12 C12.5 9.5, 19.5 9.5, 19.5 12.5 C19.5 15, 16 15.2, 16 18" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="16" cy="22.5" r="1.9" fill="#FFFFFF" />
  </SvgBase>
);

export const NsLogOutIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M5 5.5 H16 V10 H9.5 V22 H16 V26.5 H5 Z" fill="#CBD5E1" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M14 13 H21 V8.5 L28.5 16 L21 23.5 V19 H14 Z" fill="#EF4444" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
  </SvgBase>
);

export const NsSlidersIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M5 9 H27 M5 16 H27 M5 23 H27" stroke="#CBD5E1" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="11" cy="9" r="3.4" fill="#FACC15" stroke={INK} strokeWidth="1.8" />
    <circle cx="21" cy="16" r="3.4" fill="#38BDF8" stroke={INK} strokeWidth="1.8" />
    <circle cx="13" cy="23" r="3.4" fill="#F97316" stroke={INK} strokeWidth="1.8" />
  </SvgBase>
);

export const NsLandmarkIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M3.5 9.5 Q16 5.5 28.5 9.5 L27.5 13 H4.5 Z" fill="#DC2626" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <rect x="6" y="14.5" width="20" height="3.2" fill="#EF4444" stroke={INK} strokeWidth="1.6" />
    <rect x="8.5" y="12.5" width="3.8" height="15" fill="#B91C1C" stroke={INK} strokeWidth="1.8" />
    <rect x="19.7" y="12.5" width="3.8" height="15" fill="#B91C1C" stroke={INK} strokeWidth="1.8" />
    <rect x="14.2" y="11" width="3.6" height="4.5" fill="#FACC15" stroke={INK} strokeWidth="1.3" />
  </SvgBase>
);

export const NsShieldAlertIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M16 3.5 L26.5 7.5 V15.5 C26.5 22.2, 21.8 26.6, 16 28.8 C10.2 26.6, 5.5 22.2, 5.5 15.5 V7.5 Z"
      fill="#DC2626"
      stroke={INK}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <rect x="14.4" y="9.5" width="3.2" height="8.5" rx="1.2" fill="#FEF08A" />
    <circle cx="16" cy="21.5" r="2" fill="#FEF08A" />
  </SvgBase>
);

export const NsSaveIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M5 5 H23 L27 9 V27 H5 Z" fill="#2563EB" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <rect x="9" y="5" width="11" height="7.5" fill="#E2E8F0" stroke={INK} strokeWidth="1.6" />
    <rect x="9" y="17" width="14" height="10" fill="#FEF3C7" stroke={INK} strokeWidth="1.6" />
  </SvgBase>
);

export const NsLayersIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <polygon points="16,4.5 28,11 16,17.5 4,11" fill="#FACC15" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <polyline points="4,17 16,23.5 28,17" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="4,22.5 16,28.5 28,22.5" fill="none" stroke="#F97316" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </SvgBase>
);

export const NsCameraIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M5 10 H10 L12.5 6.5 H19.5 L22 10 H27 V25.5 H5 Z" fill="#475569" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <circle cx="16" cy="17.5" r="5.2" fill="#38BDF8" stroke={INK} strokeWidth="1.8" />
    <circle cx="14.5" cy="16" r="1.5" fill="#FFFFFF" />
  </SvgBase>
);

export const NsHandSealIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path
      d="M12 16 V7 C12 5.2, 15 5.2, 15 7 V14 M15 14 V5.5 C15 3.8, 18.2 3.8, 18.2 5.5 V14 M18.2 14 V7.5 C18.2 6, 21.2 6, 21.2 7.5 V16.5 L24 14 C25.8 13, 27.5 15, 26 17 L21 25 C19.5 27.2, 17 28, 14.5 28 C10.5 28, 8 25, 8 21 V14.5 C8 13, 11.5 13, 12 15.5"
      fill="#F3C6A4"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </SvgBase>
);

export const NsGridIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <rect x="5" y="5" width="9.5" height="9.5" rx="2" fill="#FACC15" stroke={INK} strokeWidth="1.9" />
    <rect x="17.5" y="5" width="9.5" height="9.5" rx="2" fill="#38BDF8" stroke={INK} strokeWidth="1.9" />
    <rect x="5" y="17.5" width="9.5" height="9.5" rx="2" fill="#F97316" stroke={INK} strokeWidth="1.9" />
    <rect x="17.5" y="17.5" width="9.5" height="9.5" rx="2" fill="#22C55E" stroke={INK} strokeWidth="1.9" />
  </SvgBase>
);

export const NsZoomInIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="13.5" cy="13.5" r="8.5" fill="#E0F2FE" stroke={INK} strokeWidth="2.2" />
    <path d="M20 20 L28 28" stroke="#92400E" strokeWidth="4.2" strokeLinecap="round" />
    <path d="M13.5 9.5 V17.5 M9.5 13.5 H17.5" stroke="#0369A1" strokeWidth="2.5" strokeLinecap="round" />
  </SvgBase>
);

export const NsZoomOutIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <circle cx="13.5" cy="13.5" r="8.5" fill="#E0F2FE" stroke={INK} strokeWidth="2.2" />
    <path d="M20 20 L28 28" stroke="#92400E" strokeWidth="4.2" strokeLinecap="round" />
    <path d="M9.5 13.5 H17.5" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
  </SvgBase>
);

export const NsRotateCwIcon: React.FC<NsIconProps> = (p) => (
  <SvgBase {...p}>
    <path d="M7 16 A9 9 0 1 1 10 22.8" fill="none" stroke="#FACC15" strokeWidth="3.2" strokeLinecap="round" />
    <polygon points="9,28 6.5,20 14.5,21" fill="#FACC15" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
  </SvgBase>
);

/* ── DROP-IN CLASSIC NINJA SAGA EXPORTS (REPLACES ALL LUCIDE-REACT IMPORTS) ── */

export {
  NsTrendingUpIcon as Activity,
  NsWarningIcon as AlertTriangle,
  NsArrowLeftIcon as ArrowLeft,
  NsArrowUpCircleIcon as ArrowUpCircle,
  NsExamBadgeIcon as Award,
  NsEncyclopediaIcon as BookOpen,
  NsDailyCalendarIcon as CalendarCheck,
  NsCameraIcon as Camera,
  NsCheckIcon as Check,
  NsCheckIcon as CheckCircle2,
  NsChevronDownIcon as ChevronDown,
  NsChevronLeftIcon as ChevronLeft,
  NsChevronRightIcon as ChevronRight,
  NsChevronUpIcon as ChevronUp,
  NsDojoClockIcon as Clock,
  NsGoldIcon as Coins,
  NsHuntingCrosshairIcon as Crosshair,
  NsCrownIcon as Crown,
  NsRouletteIcon as Disc3,
  NsDownloadIcon as Download,
  NsDropletsIcon as Droplets,
  NsEditIcon as Edit3,
  NsEyeIcon as Eye,
  NsEyeOffIcon as EyeOff,
  NsFastForwardIcon as FastForward,
  NsFeatherIcon as Feather,
  NsEscapeSmokeIcon as Flag,
  NsJutsuFlameIcon as Flame,
  NsPotionBagIcon as FlaskConical,
  NsRepeatIcon as FlipHorizontal2,
  NsLayersIcon as FolderTree,
  NsDojoClockIcon as Gauge,
  NsGiftIcon as Gift,
  NsAcademyBookIcon as GraduationCap,
  NsGridIcon as Grid2x2,
  NsBlacksmithAnvilIcon as Hammer,
  NsHandSealIcon as Hand,
  NsHelpIcon as HelpCircle,
  NsHomeStudioIcon as Home,
  NsInfoIcon as Info,
  NsLandmarkIcon as Landmark,
  NsLayersIcon as Layers,
  NsLockIcon as Lock,
  NsLogOutIcon as LogOut,
  NsZoomInIcon as Maximize2,
  NsMenuIcon as Menu,
  NsZoomOutIcon as Minimize2,
  NsMusicIcon as Music,
  NsPackageIcon as Package,
  NsPaletteIcon as Paintbrush,
  NsPaletteIcon as Palette,
  NsPauseIcon as Pause,
  NsPetPawIcon as PawPrint,
  NsPlayIcon as Play,
  NsPlusIcon as Plus,
  NsRepeatIcon as Repeat,
  NsResetIcon as RotateCcw,
  NsRotateCwIcon as RotateCw,
  NsSaveIcon as Save,
  NsBloodlineEyeIcon as ScanEye,
  NsMissionScrollIcon as ScrollText,
  NsSearchIcon as Search,
  NsShieldIcon as Shield,
  NsShieldAlertIcon as ShieldAlert,
  NsShieldIcon as ShieldCheck,
  NsArmorTunicIcon as Shirt,
  NsShopBagIcon as ShoppingBag,
  NsRepeatIcon as Shuffle,
  NsSkullIcon as Skull,
  NsSlidersIcon as SlidersHorizontal,
  NsProfileNinjaIcon as Smile,
  NsSparkleIcon as Sparkles,
  NsStarIcon as Star,
  NsShopBagIcon as Store,
  NsArenaSwordsIcon as Swords,
  NsGridIcon as Table2,
  NsHuntingCrosshairIcon as Target,
  NsDojoClockIcon as Timer,
  NsTowerIcon as TowerControl,
  NsTrashIcon as Trash2,
  NsTrendingUpIcon as TrendingUp,
  NsTrophyIcon as Trophy,
  NsUploadIcon as Upload,
  NsProfileNinjaIcon as User,
  NsRecruitTeamIcon as Users,
  NsSoundOnIcon as Volume2,
  NsSoundOffIcon as VolumeX,
  NsCloseIcon as X,
  NsZapIcon as Zap,
  NsZoomInIcon as ZoomIn,
  NsZoomOutIcon as ZoomOut,
};

