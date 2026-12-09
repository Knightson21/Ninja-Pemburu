import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crown,
  FlipHorizontal2,
  Hammer,
  Home,
  RotateCcw,
  Trophy,
} from '../sprites/NinjaSagaIcons';
import { BLOODLINE_BY_ID, MATERIAL_BY_ID, MATERIAL_CATALOG, PET_BY_ID } from '../../game/catalog';
import { resolvePlayerEquipmentVisuals } from '../../game/engine';
import { getPetEnhanceLevel } from '../../game/reincarnationSystem';
import { soundFx } from '../../game/sound';
import type {
  NinjaProfile,
  ResidenceFurniturePlacement,
  ResidenceRoomId,
} from '../../game/types';
import {
  HOUSE_FLOORS,
  HOUSE_ROOMS,
  HOUSE_TIERS,
  HOUSE_WALLPAPERS,
  HOUSE_WINDOWS,
  RESIDENCE_FURNITURE_BY_ID,
  RESIDENCE_FURNITURE_CATALOG,
  computeResidenceBonuses,
  normalizeResidence,
  type HomeStationAction,
  type HouseSurfaceStyleDef,
  type ResidenceFurnitureDef,
} from '../../game/villageEconomySystem';
import { recordVillageEventGoldSpent } from '../../game/villageLifeSystem';
import { PetSprite } from '../sprites/CreatureSprite';
import { MaterialItemIcon } from '../sprites/MaterialItemIcon';
import { ShinobiSprite } from '../sprites/ShinobiSprite';
import { useVfx } from '../vfx';

interface IsometricHouseBuilderProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  showDecorPanel?: boolean;
  onToggleDecorPanel?: (next: boolean) => void;
  onTriggerStation?: (action: HomeStationAction) => void;
}

const STATION_SHORT_LABEL: Record<HomeStationAction, string> = {
  kasur: 'Kasur',
  lemari: 'Lemari',
  cermin: 'Cermin',
  kalender: 'Kalender',
  dapur: 'Dapur',
  kamar_mandi: 'Kamar Mandi',
  ruang_latihan: 'Latihan',
};

const STATION_ACCENT_COLOR: Record<HomeStationAction, string> = {
  kasur: '#3B82F6',
  lemari: '#D97706',
  cermin: '#38BDF8',
  kalender: '#EF4444',
  dapur: '#F97316',
  kamar_mandi: '#06B6D4',
  ruang_latihan: '#22C55E',
};

/**
 * Hand-crafted Isometric SVG artwork for all Furniture items
 * (7 Interactive Preset Home Stations + 8 Classic + 10 Monster-Forged)
 */
export const IsometricFurnitureSvg: React.FC<{
  item: ResidenceFurnitureDef;
  size?: number;
  flipped?: boolean;
}> = ({ item, size = 56, flipped = false }) => {
  const style: React.CSSProperties = flipped ? { transform: 'scaleX(-1)' } : {};
  const renderArt = () => {
    switch (item.id) {
      // ── 7 INTERACTIVE PRESET HOME STATIONS ──
      case 'preset_kasur':
        return (
          <g>
            {/* Wooden low futon platform */}
            <polygon points="32,16 60,30 32,46 4,32" fill="#7C4A22" stroke="#1A120B" strokeWidth="2.2" />
            <polygon points="4,32 32,46 32,52 4,38" fill="#543016" stroke="#1A120B" strokeWidth="2" />
            <polygon points="60,30 32,46 32,52 60,36" fill="#3E220E" stroke="#1A120B" strokeWidth="2" />
            {/* Mattress base */}
            <polygon points="32,14 55,26 32,39 9,27" fill="#FEF3C7" stroke="#1A120B" strokeWidth="1.8" />
            {/* Indigo quilted futon blanket */}
            <polygon points="24,20 55,26 32,40 12,30" fill="#1D4ED8" stroke="#1A120B" strokeWidth="1.9" />
            <path d="M22,25 L43,31 M18,29 L38,35" stroke="#93C5FD" strokeWidth="1.4" opacity="0.7" />
            {/* Cozy cream pillow */}
            <ellipse cx="24" cy="21" rx="8" ry="4.5" transform="rotate(-20 24 21)" fill="#FFFBEB" stroke="#1A120B" strokeWidth="1.6" />
          </g>
        );
      case 'preset_lemari':
        return (
          <g>
            {/* Isometric double-door cedar wardrobe */}
            <polygon points="14,12 36,4 52,12 52,46 30,54 14,46" fill="#6B3E26" stroke="#1A120B" strokeWidth="2.3" />
            <polygon points="14,12 30,20 52,12 36,4" fill="#925A38" stroke="#1A120B" strokeWidth="2" />
            <polygon points="30,20 52,12 52,46 30,54" fill="#522D18" stroke="#1A120B" strokeWidth="2" />
            {/* Door seam & decorative wood panels */}
            <line x1="41" y1="16" x2="41" y2="50" stroke="#1A120B" strokeWidth="1.8" />
            <line x1="30" y1="42" x2="52" y2="34" stroke="#1A120B" strokeWidth="1.6" />
            {/* Brass handles */}
            <circle cx="38.5" cy="31" r="2.2" fill="#FACC15" stroke="#1A120B" strokeWidth="1.1" />
            <circle cx="43.5" cy="29.5" r="2.2" fill="#FACC15" stroke="#1A120B" strokeWidth="1.1" />
            {/* Folded crimson haori resting on top */}
            <polygon points="24,10 37,6 44,10 31,14" fill="#DC2626" stroke="#1A120B" strokeWidth="1.4" />
          </g>
        );
      case 'preset_cermin':
        return (
          <g>
            {/* Standing mirror wooden base */}
            <polygon points="18,46 46,42 50,49 22,53" fill="#5C3A21" stroke="#1A120B" strokeWidth="2.1" />
            {/* Vertical side posts */}
            <rect x="18" y="14" width="4" height="33" rx="1.5" fill="#7C4A22" stroke="#1A120B" strokeWidth="1.8" />
            <rect x="42" y="12" width="4" height="33" rx="1.5" fill="#7C4A22" stroke="#1A120B" strokeWidth="1.8" />
            {/* Ornate bronze mirror frame */}
            <rect x="21" y="7" width="22" height="34" rx="4" fill="#B45309" stroke="#1A120B" strokeWidth="2.2" />
            {/* Reflective glass surface */}
            <rect x="24" y="10" width="16" height="28" rx="2.5" fill="#BAE6FD" stroke="#0369A1" strokeWidth="1.4" />
            {/* Diagonal glass shine */}
            <path d="M26,18 L34,11 M26,28 L39,16" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
            {/* Gold top crest */}
            <circle cx="32" cy="7" r="3" fill="#FACC15" stroke="#1A120B" strokeWidth="1.3" />
          </g>
        );
      case 'preset_kalender':
        return (
          <g>
            {/* Hanging scroll calendar board */}
            <rect x="14" y="6" width="36" height="5" rx="2" fill="#4A2511" stroke="#1A120B" strokeWidth="2" />
            <rect x="17" y="11" width="30" height="36" rx="2" fill="#FFFBEB" stroke="#1A120B" strokeWidth="2.2" />
            {/* Crimson header strip */}
            <rect x="17" y="11" width="30" height="10" fill="#DC2626" stroke="#1A120B" strokeWidth="1.8" />
            <circle cx="24" cy="16" r="1.5" fill="#FEF08A" />
            <circle cx="40" cy="16" r="1.5" fill="#FEF08A" />
            {/* Calendar grid lines */}
            <line x1="21" y1="27" x2="43" y2="27" stroke="#92400E" strokeWidth="1.2" />
            <line x1="21" y1="33" x2="43" y2="33" stroke="#92400E" strokeWidth="1.2" />
            <line x1="21" y1="39" x2="43" y2="39" stroke="#92400E" strokeWidth="1.2" />
            <line x1="28" y1="22" x2="28" y2="44" stroke="#92400E" strokeWidth="1.2" />
            <line x1="36" y1="22" x2="36" y2="44" stroke="#92400E" strokeWidth="1.2" />
            {/* Red circled event date */}
            <circle cx="32" cy="30" r="3.6" fill="none" stroke="#EF4444" strokeWidth="2.1" />
          </g>
        );
      case 'preset_dapur':
        return (
          <g>
            {/* Traditional wood & stone kitchen hearth */}
            <polygon points="32,16 58,28 32,40 6,28" fill="#8C5B35" stroke="#1A120B" strokeWidth="2.2" />
            <polygon points="6,28 32,40 32,52 6,40" fill="#57534E" stroke="#1A120B" strokeWidth="2" />
            <polygon points="58,28 32,40 32,52 58,40" fill="#44403C" stroke="#1A120B" strokeWidth="2" />
            {/* Hearth fire opening */}
            <path d="M13,42 Q18,35 23,46 Z" fill="#F97316" stroke="#1A120B" strokeWidth="1.4" />
            <path d="M16,44 Q18,39 20,45 Z" fill="#FDE047" />
            {/* Cooking pot & lid */}
            <ellipse cx="25" cy="26" rx="9" ry="5.5" fill="#1E293B" stroke="#1A120B" strokeWidth="1.8" />
            <ellipse cx="25" cy="23.5" rx="7" ry="3.5" fill="#B45309" stroke="#1A120B" strokeWidth="1.5" />
            {/* Rising steam curls */}
            <path d="M22,17 Q20,12 24,8 M28,16 Q30,11 27,7" stroke="#FEF3C7" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.85" />
            {/* Tea kettle & bowl */}
            <circle cx="43" cy="27" r="5" fill="#EA580C" stroke="#1A120B" strokeWidth="1.6" />
            <ellipse cx="36" cy="33" rx="4.5" ry="2.5" fill="#FEF3C7" stroke="#1A120B" strokeWidth="1.3" />
          </g>
        );
      case 'preset_kamar_mandi':
        return (
          <g>
            {/* Hinoki cypress wooden bath tub */}
            <polygon points="32,16 58,28 32,42 6,30" fill="#D9A05B" stroke="#1A120B" strokeWidth="2.3" />
            <polygon points="6,30 32,42 32,53 6,41" fill="#A16207" stroke="#1A120B" strokeWidth="2.1" />
            <polygon points="58,28 32,42 32,53 58,39" fill="#854D0E" stroke="#1A120B" strokeWidth="2.1" />
            {/* Warm steaming turquoise water */}
            <polygon points="32,20 51,29 32,38 13,29" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.6" />
            <path d="M22,29 Q28,26 34,29 M28,33 Q35,30 41,33" stroke="#E0F2FE" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {/* Steam wisps */}
            <path d="M24,18 Q21,12 25,7 M34,16 Q38,11 34,6 M43,19 Q46,14 42,10" stroke="#F0F9FF" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.85" />
            {/* Wooden bucket */}
            <ellipse cx="52" cy="44" rx="5.5" ry="3.2" fill="#F59E0B" stroke="#1A120B" strokeWidth="1.5" />
          </g>
        );
      case 'preset_ruang_latihan':
        return (
          <g>
            {/* Tatami mat base */}
            <polygon points="32,24 58,37 32,50 6,37" fill="#65A30D" stroke="#1A120B" strokeWidth="2.2" />
            <polygon points="32,27 52,37 32,47 12,37" fill="#84CC16" stroke="#3F6212" strokeWidth="1.4" />
            {/* Makiwara / Wooden training dummy post */}
            <rect x="28" y="10" width="8" height="29" rx="2.5" fill="#92400E" stroke="#1A120B" strokeWidth="2.1" />
            {/* Crossed practice arms */}
            <rect x="17" y="19" width="30" height="4.5" rx="2" fill="#B45309" stroke="#1A120B" strokeWidth="1.8" />
            {/* Straw rope wraps around dummy */}
            <rect x="27" y="15" width="10" height="12" rx="1.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.5" />
            <line x1="27" y1="19" x2="37" y2="19" stroke="#92400E" strokeWidth="1.3" />
            <line x1="27" y1="23" x2="37" y2="23" stroke="#92400E" strokeWidth="1.3" />
            {/* Red headband tied on dummy head */}
            <rect x="28" y="11.5" width="8" height="3" fill="#DC2626" />
            <path d="M36,13 L43,16" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
            {/* Wooden bokken resting on mat */}
            <path d="M14,41 L28,35" stroke="#5C3A21" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );

      // ── 8 CLASSIC GOLD SHOP FURNITURE ──
      case 'furn_meja_teh':
        return (
          <g>
            <polygon points="32,20 56,31 32,42 8,31" fill="#6B3E26" stroke="#1A120B" strokeWidth="2.2" />
            <polygon points="8,31 32,42 32,49 8,38" fill="#4A2511" stroke="#1A120B" strokeWidth="2" />
            <polygon points="56,31 32,42 32,49 56,38" fill="#3B1E0D" stroke="#1A120B" strokeWidth="2" />
            <ellipse cx="28" cy="27" rx="7" ry="5" fill="#15803D" stroke="#1A120B" strokeWidth="1.8" />
            <rect x="38" y="25" width="6" height="5" rx="1.5" fill="#FEF3C7" stroke="#1A120B" strokeWidth="1.5" />
          </g>
        );
      case 'furn_rak_katana':
        return (
          <g>
            <polygon points="14,44 50,44 54,50 10,50" fill="#4A2511" stroke="#1A120B" strokeWidth="2" />
            <rect x="18" y="18" width="5" height="27" fill="#6B3E26" stroke="#1A120B" strokeWidth="2" />
            <rect x="41" y="18" width="5" height="27" fill="#6B3E26" stroke="#1A120B" strokeWidth="2" />
            <path d="M8,24 Q32,19 56,22" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M10,34 Q32,30 54,33" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="16" cy="23.5" r="2.6" fill="#FACC15" stroke="#1A120B" strokeWidth="1.2" />
          </g>
        );
      case 'furn_kaligrafi':
        return (
          <g>
            <rect x="14" y="6" width="36" height="5" rx="2" fill="#3E2412" stroke="#1A120B" strokeWidth="2" />
            <rect x="17" y="11" width="30" height="38" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.2" />
            <rect x="14" y="49" width="36" height="5" rx="2" fill="#3E2412" stroke="#1A120B" strokeWidth="2" />
            <path d="M32,17 V42 M24,24 H40 M25,34 Q32,29 39,37" stroke="#1A120B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <rect x="36" y="40" width="6" height="6" fill="#DC2626" />
          </g>
        );
      case 'furn_bonsai_sakura':
        return (
          <g>
            <polygon points="18,40 46,40 42,52 22,52" fill="#1D4ED8" stroke="#1A120B" strokeWidth="2.2" />
            <path d="M32,40 Q28,30 22,24 M32,40 Q36,31 43,25" stroke="#5C3A21" strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="20" cy="21" r="10" fill="#F472B6" stroke="#1A120B" strokeWidth="2" />
            <circle cx="33" cy="14" r="11" fill="#F9A8D4" stroke="#1A120B" strokeWidth="2" />
            <circle cx="44" cy="22" r="9.5" fill="#EC4899" stroke="#1A120B" strokeWidth="2" />
          </g>
        );
      case 'furn_lentera_kertas':
        return (
          <g>
            <rect x="24" y="46" width="16" height="6" rx="2" fill="#3E2412" stroke="#1A120B" strokeWidth="2" />
            <line x1="32" y1="16" x2="32" y2="46" stroke="#3E2412" strokeWidth="4" />
            <ellipse cx="32" cy="22" rx="13" ry="14" fill="#EF4444" stroke="#1A120B" strokeWidth="2.2" />
            <ellipse cx="32" cy="22" rx="7" ry="11" fill="#FEF08A" opacity="0.65" />
          </g>
        );
      case 'furn_karpet_emas':
        return (
          <g>
            <polygon points="32,20 60,34 32,48 4,34" fill="#CA8A04" stroke="#1A120B" strokeWidth="2.4" />
            <polygon points="32,25 52,34 32,43 12,34" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" />
            <polygon points="32,30 42,34 32,38 22,34" fill="#DC2626" />
          </g>
        );
      case 'furn_patung_rubah':
        return (
          <g>
            <polygon points="18,44 46,44 50,52 14,52" fill="#64748B" stroke="#1A120B" strokeWidth="2.2" />
            <path d="M22,44 Q20,24 32,20 Q44,24 42,44 Z" fill="#A7F3D0" stroke="#1A120B" strokeWidth="2.2" />
            <polygon points="24,22 21,10 30,18" fill="#6EE7B7" stroke="#1A120B" strokeWidth="1.8" />
            <polygon points="40,22 43,10 34,18" fill="#6EE7B7" stroke="#1A120B" strokeWidth="1.8" />
            <circle cx="28" cy="26" r="1.8" fill="#7C3AED" />
            <circle cx="36" cy="26" r="1.8" fill="#7C3AED" />
          </g>
        );
      case 'furn_kolam_koi':
        return (
          <g>
            <ellipse cx="32" cy="36" rx="26" ry="15" fill="#64748B" stroke="#1A120B" strokeWidth="2.4" />
            <ellipse cx="32" cy="35" rx="21" ry="11" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.8" />
            <ellipse cx="26" cy="33" rx="5.5" ry="2.4" fill="#EF4444" stroke="#1A120B" strokeWidth="1.2" />
            <ellipse cx="38" cy="38" rx="5.5" ry="2.4" fill="#FACC15" stroke="#1A120B" strokeWidth="1.2" />
          </g>
        );

      // ── 10 MONSTER-FORGED FURNITURE ARTWORKS ──
      case 'mfurn_meja_tulang':
        return (
          <g>
            <polygon points="32,18 58,31 32,44 6,31" fill="#D6C4A1" stroke="#1A120B" strokeWidth="2.4" />
            <polygon points="32,22 50,31 32,40 14,31" fill="#92400E" opacity="0.6" />
            <rect x="13" y="34" width="6" height="15" rx="2" fill="#F5F0E1" stroke="#1A120B" strokeWidth="2" />
            <rect x="45" y="34" width="6" height="15" rx="2" fill="#F5F0E1" stroke="#1A120B" strokeWidth="2" />
            <circle cx="32" cy="31" r="4.5" fill="#FACC15" stroke="#1A120B" strokeWidth="1.5" />
          </g>
        );
      case 'mfurn_lemari_ginkotsu':
        return (
          <g>
            <polygon points="14,14 36,8 50,15 50,48 28,54 14,47" fill="#475569" stroke="#1A120B" strokeWidth="2.4" />
            <line x1="28" y1="21" x2="28" y2="54" stroke="#1A120B" strokeWidth="2" />
            <polygon points="14,14 28,21 50,15 36,8" fill="#94A3B8" stroke="#1A120B" strokeWidth="2" />
            <circle cx="38" cy="33" r="3" fill="#FACC15" stroke="#1A120B" strokeWidth="1.4" />
            <path d="M18,24 L25,27 M18,34 L25,37" stroke="#CBD5E1" strokeWidth="2.2" />
          </g>
        );
      case 'mfurn_layar_kyuubi':
        return (
          <g>
            <polygon points="8,16 24,10 24,46 8,52" fill="#FEF3C7" stroke="#9A3412" strokeWidth="2.4" />
            <polygon points="24,10 40,16 40,52 24,46" fill="#FFEDD5" stroke="#9A3412" strokeWidth="2.4" />
            <polygon points="40,16 56,10 56,46 40,52" fill="#FEF3C7" stroke="#9A3412" strokeWidth="2.4" />
            <path d="M14,36 Q24,20 34,34 Q44,18 52,34" fill="none" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="32" cy="24" r="4" fill="#F97316" />
          </g>
        );
      case 'mfurn_perapian_kagutsuchi':
        return (
          <g>
            <polygon points="32,20 58,33 32,46 6,33" fill="#334155" stroke="#1A120B" strokeWidth="2.4" />
            <polygon points="32,25 48,33 32,41 16,33" fill="#7F1D1D" stroke="#1A120B" strokeWidth="1.8" />
            <path d="M24,35 Q28,16 32,22 Q36,12 40,35 Z" fill="#F97316" stroke="#991B1B" strokeWidth="1.8" />
            <path d="M28,35 Q32,22 36,35 Z" fill="#FDE047" />
          </g>
        );
      case 'mfurn_air_mancur_genbu':
        return (
          <g>
            <ellipse cx="32" cy="40" rx="24" ry="12" fill="#14532D" stroke="#1A120B" strokeWidth="2.4" />
            <ellipse cx="32" cy="39" rx="19" ry="8.5" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.6" />
            <path d="M22,36 Q32,18 42,36 Z" fill="#16A34A" stroke="#1A120B" strokeWidth="2" />
            <path d="M32,12 Q24,24 22,36 M32,12 Q40,24 42,36" stroke="#BAE6FD" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'mfurn_lentera_nue':
        return (
          <g>
            <polygon points="22,46 42,46 46,52 18,52" fill="#312E81" stroke="#1A120B" strokeWidth="2" />
            <rect x="29" y="24" width="6" height="22" fill="#4C1D95" stroke="#1A120B" strokeWidth="2" />
            <polygon points="32,6 46,18 32,30 18,18" fill="#7C3AED" stroke="#1A120B" strokeWidth="2.2" />
            <path d="M34,11 L28,19 L34,19 L30,26" stroke="#FDE047" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'mfurn_karpet_daitengu':
        return (
          <g>
            <polygon points="32,18 60,34 32,50 4,34" fill="#065F46" stroke="#1A120B" strokeWidth="2.4" />
            <polygon points="32,23 52,34 32,45 12,34" fill="#10B981" stroke="#064E3B" strokeWidth="1.8" />
            <path d="M22,34 L32,27 L42,34 L32,41 Z" fill="#DC2626" stroke="#FEF3C7" strokeWidth="1.5" />
          </g>
        );
      case 'mfurn_takhta_shuten':
        return (
          <g>
            <polygon points="32,22 58,34 32,46 6,34" fill="#7F1D1D" stroke="#1A120B" strokeWidth="2.4" />
            <polygon points="6,34 32,46 32,52 6,40" fill="#450A0A" stroke="#1A120B" strokeWidth="2" />
            <polygon points="58,34 32,46 32,52 58,40" fill="#2B0707" stroke="#1A120B" strokeWidth="2" />
            <ellipse cx="32" cy="31" rx="10" ry="5" fill="#FACC15" stroke="#1A120B" strokeWidth="1.8" />
            <path d="M16,24 Q12,14 20,18 M48,24 Q52,14 44,18" stroke="#FDE047" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'mfurn_singgasana_yamata':
        return (
          <g>
            <polygon points="18,42 46,42 52,52 12,52" fill="#312E81" stroke="#1A120B" strokeWidth="2.4" />
            <path d="M18,44 L14,14 L24,22 L32,8 L40,22 L50,14 L46,44 Z" fill="#4338CA" stroke="#1A120B" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="22" y="34" width="20" height="10" rx="2" fill="#FACC15" stroke="#1A120B" strokeWidth="1.8" />
            <circle cx="32" cy="22" r="4" fill="#FDE047" stroke="#1A120B" strokeWidth="1.4" />
          </g>
        );
      case 'mfurn_altar_amatsu':
      default:
        return (
          <g>
            <ellipse cx="32" cy="44" rx="24" ry="10" fill="#E2E8F0" stroke="#1A120B" strokeWidth="2.4" />
            <rect x="20" y="26" width="24" height="18" rx="4" fill="#F8FAFC" stroke="#0284C7" strokeWidth="2.2" />
            <circle cx="32" cy="18" r="10" fill="#38BDF8" stroke="#1A120B" strokeWidth="2.2" />
            <path d="M14,22 Q32,10 50,22" fill="none" stroke="#E0F2FE" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="32" cy="18" r="4" fill="#FEF08A" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 64 58"
      width={size}
      height={Math.round(size * 0.9)}
      style={style}
      className="overflow-visible drop-shadow-[0_3px_2px_rgba(20,12,6,0.38)]"
      aria-hidden="true"
    >
      {renderArt()}
    </svg>
  );
};

export const IsometricHouseBuilder: React.FC<IsometricHouseBuilderProps> = ({
  profile,
  onUpdateProfile,
  showDecorPanel: controlledDecorPanel,
  onToggleDecorPanel,
  onTriggerStation,
}) => {
  const { pushToast } = useVfx();
  const residence = useMemo(() => normalizeResidence(profile.residence), [profile.residence]);
  const resBonus = useMemo(() => computeResidenceBonuses(profile), [profile]);
  const visuals = useMemo(() => resolvePlayerEquipmentVisuals(profile), [profile]);
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;
  const activeOwnedPet = useMemo(
    () =>
      profile.activePetSpeciesId
        ? profile.ownedPets.find((p) => p.speciesId === profile.activePetSpeciesId) ?? null
        : null,
    [profile.activePetSpeciesId, profile.ownedPets]
  );
  const activePetSpecies = activeOwnedPet ? PET_BY_ID[activeOwnedPet.speciesId] ?? null : null;

  const [internalDecorOpen, setInternalDecorOpen] = useState(false);
  const decorOpen = controlledDecorPanel ?? internalDecorOpen;
  const setDecorOpen = (next: boolean) => {
    if (onToggleDecorPanel) onToggleDecorPanel(next);
    else setInternalDecorOpen(next);
  };

  // Default to Visit Mode ('kunjungi') so entering the house feels immediately alive!
  const mode: 'kunjungi' | 'tata_ruang' = decorOpen ? 'tata_ruang' : 'kunjungi';

  const [panelTab, setPanelTab] = useState<'gudang' | 'tempa' | 'tema' | 'upgrade'>('gudang');
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [selectedPlacementUid, setSelectedPlacementUid] = useState<string | null>(null);
  const [hoverTile, setHoverTile] = useState<{ gx: number; gy: number } | null>(null);
  const [hoveredFurnitureUid, setHoveredFurnitureUid] = useState<string | null>(null);

  // Smooth animated walking state for Original Shinobi & Pet inside the room
  const [avatarPos, setAvatarPos] = useState<{
    gx: number;
    gy: number;
    facing: 'left' | 'right';
    moving: boolean;
  }>({ gx: 2.5, gy: 2.8, facing: 'right', moving: false });
  const [petPos, setPetPos] = useState<{ gx: number; gy: number; facing: 'left' | 'right' }>({
    gx: 1.9,
    gy: 3.1,
    facing: 'right',
  });
  const [walkGoal, setWalkGoal] = useState<{
    gx: number;
    gy: number;
    targetFurnitureUid: string | null;
  } | null>(null);
  const [interactionBubble, setInteractionBubble] = useState<string | null>(null);

  const avatarRef = useRef(avatarPos);
  avatarRef.current = avatarPos;
  const petRef = useRef(petPos);
  petRef.current = petPos;
  const walkGoalRef = useRef<{
    gx: number;
    gy: number;
    furnitureDef: ResidenceFurnitureDef | null;
    lookAtGx?: number;
    lookAtGy?: number;
  } | null>(null);
  const arrivalTriggerTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const onTriggerStationRef = useRef(onTriggerStation);
  onTriggerStationRef.current = onTriggerStation;
  const residenceRef = useRef(residence);
  residenceRef.current = residence;
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const onUpdateProfileRef = useRef(onUpdateProfile);
  onUpdateProfileRef.current = onUpdateProfile;
  const pushToastRef = useRef(pushToast);
  pushToastRef.current = pushToast;

  const activeRoomId: ResidenceRoomId = residence.activeRoomId ?? 'utama';
  const gridSize = resBonus.houseTierMeta.gridSize;
  const placements = residence.placements ?? [];
  const roomPlacements = useMemo(
    () => placements.filter((p) => p.roomId === activeRoomId),
    [placements, activeRoomId]
  );

  // Decorative count excludes the 7 built-in preset stations
  const decorativePlacedCount = useMemo(
    () =>
      placements.filter((p) => !RESIDENCE_FURNITURE_BY_ID[p.furnitureId]?.isPresetStation).length,
    [placements]
  );

  // Clear edit selection whenever decor drawer closes
  useEffect(() => {
    if (!decorOpen) {
      setSelectedFurnitureId(null);
      setSelectedPlacementUid(null);
    } else {
      walkGoalRef.current = null;
      setWalkGoal(null);
      setAvatarPos((prev) => ({ ...prev, moving: false }));
    }
  }, [decorOpen]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (arrivalTriggerTimerRef.current) window.clearTimeout(arrivalTriggerTimerRef.current);
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const showTimedBubble = (text: string) => {
    setInteractionBubble(text);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      setInteractionBubble(null);
    }, 3600);
  };

  // Smooth requestAnimationFrame walker inside the isometric room
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;

      const goal = walkGoalRef.current;
      const cur = avatarRef.current;

      if (goal) {
        const dx = goal.gx - cur.gx;
        const dy = goal.gy - cur.gy;
        const dist = Math.hypot(dx, dy);
        const speed = 3.9; // tiles per second

        if (dist <= 0.08) {
          const lookDx = (goal.lookAtGx ?? goal.gx) - goal.gx;
          const lookDy = (goal.lookAtGy ?? goal.gy) - goal.gy;
          const screenLook = lookDx - lookDy;
          const finalFacing: 'left' | 'right' =
            Math.abs(screenLook) > 0.05 ? (screenLook < 0 ? 'left' : 'right') : cur.facing;

          const landed = {
            gx: goal.gx,
            gy: goal.gy,
            facing: finalFacing,
            moving: false,
          };
          avatarRef.current = landed;
          setAvatarPos(landed);

          const arrivedDef = goal.furnitureDef;
          walkGoalRef.current = null;
          setWalkGoal(null);

          if (arrivedDef) {
            showTimedBubble(arrivedDef.interactionText);
            const action = arrivedDef.stationAction;
            const latestRes = residenceRef.current;
            const latestProf = profileRef.current;

            if (action === 'kasur' || action === 'dapur' || action === 'kamar_mandi') {
              soundFx.playCoin();
              const nextMood = Math.min(100, (latestRes.comfortMood ?? 72) + 8);
              const syncedIds = Array.from(
                new Set((latestRes.placements ?? []).map((p) => p.furnitureId))
              );
              onUpdateProfileRef.current({
                ...latestProf,
                residence: {
                  ...latestRes,
                  comfortMood: nextMood,
                  placedFurnitureIds: syncedIds,
                },
              });
              const titles: Record<'kasur' | 'dapur' | 'kamar_mandi', string> = {
                kasur: 'Istirahat di Kasur Futon',
                dapur: 'Memasak di Dapur Rumah',
                kamar_mandi: 'Berendam di Kamar Mandi Hinoki',
              };
              pushToastRef.current({
                title: titles[action],
                description: `${arrivedDef.interactionText} (Kenyamanan ${nextMood}%)`,
                tone: 'sukses',
              });
            } else if (action && onTriggerStationRef.current) {
              soundFx.playModalOpen();
              if (arrivalTriggerTimerRef.current) {
                window.clearTimeout(arrivalTriggerTimerRef.current);
              }
              arrivalTriggerTimerRef.current = window.setTimeout(() => {
                onTriggerStationRef.current?.(action);
              }, 160);
            } else {
              soundFx.playClick();
              const nextMood = Math.min(100, (latestRes.comfortMood ?? 72) + 4);
              const syncedIds = Array.from(
                new Set((latestRes.placements ?? []).map((p) => p.furnitureId))
              );
              onUpdateProfileRef.current({
                ...latestProf,
                residence: {
                  ...latestRes,
                  comfortMood: nextMood,
                  placedFurnitureIds: syncedIds,
                },
              });
            }
          }
        } else {
          const moveStep = Math.min(dist, speed * dt);
          const nx = cur.gx + (dx / dist) * moveStep;
          const ny = cur.gy + (dy / dist) * moveStep;
          const screenDx = dx - dy;
          const facing: 'left' | 'right' =
            Math.abs(screenDx) > 0.03 ? (screenDx < 0 ? 'left' : 'right') : cur.facing;

          const nextAvatar = { gx: nx, gy: ny, facing, moving: true };
          avatarRef.current = nextAvatar;
          setAvatarPos(nextAvatar);
        }
      }

      // Pet trails gently behind the Shinobi
      const petCur = petRef.current;
      const desiredPetGx = Math.max(
        0.25,
        Math.min(gridSize - 0.35, avatarRef.current.gx + (avatarRef.current.facing === 'right' ? -0.68 : 0.68))
      );
      const desiredPetGy = Math.max(
        0.25,
        Math.min(gridSize - 0.35, avatarRef.current.gy + 0.38)
      );
      const pdx = desiredPetGx - petCur.gx;
      const pdy = desiredPetGy - petCur.gy;
      const pDist = Math.hypot(pdx, pdy);
      if (pDist > 0.04) {
        const pStep = Math.min(pDist, 3.4 * dt);
        const nextPet = {
          gx: petCur.gx + (pdx / pDist) * pStep,
          gy: petCur.gy + (pdy / pDist) * pStep,
          facing: Math.abs(pdx - pdy) > 0.04 ? (pdx - pdy < 0 ? 'left' : 'right') : avatarRef.current.facing,
        } as const;
        petRef.current = nextPet;
        setPetPos(nextPet);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [gridSize]);

  const equippedWall =
    HOUSE_WALLPAPERS.find((w) => w.id === residence.equippedWallpaperId) ?? HOUSE_WALLPAPERS[0];
  const equippedFloor =
    HOUSE_FLOORS.find((f) => f.id === residence.equippedFloorId) ?? HOUSE_FLOORS[0];
  const equippedWindow =
    HOUSE_WINDOWS.find((w) => w.id === residence.equippedWindowId) ?? HOUSE_WINDOWS[0];

  const ownedHuntingTrophies = useMemo(
    () =>
      MATERIAL_CATALOG.filter(
        (m) => m.isClassicTrophy && (profile.materials[m.id] ?? 0) > 0
      ),
    [profile.materials]
  );
  const displayedTrophyDefs = useMemo(
    () =>
      residence.displayedTrophyIds
        .map((id) => MATERIAL_BY_ID[id])
        .filter((m): m is NonNullable<typeof m> => Boolean(m && (profile.materials[m.id] ?? 0) > 0)),
    [residence.displayedTrophyIds, profile.materials]
  );

  const nextHouseTier = HOUSE_TIERS[residence.houseTier + 1] ?? null;

  // Isometric projection math for SVG 680x420 canvas
  const tileW = gridSize >= 9 ? 50 : gridSize >= 8 ? 56 : 64;
  const tileH = tileW * 0.5;
  const originX = 340;
  const originY = 120;

  const isoToScreen = (gx: number, gy: number) => ({
    sx: originX + (gx - gy) * (tileW / 2),
    sy: originY + (gx + gy) * (tileH / 2),
  });

  const updateResidence = (nextRes: typeof residence, extraProfile?: Partial<NinjaProfile>) => {
    const syncedPlacedIds = Array.from(new Set((nextRes.placements ?? []).map((p) => p.furnitureId)));
    onUpdateProfile({
      ...profile,
      ...extraProfile,
      residence: {
        ...nextRes,
        placedFurnitureIds: syncedPlacedIds,
      },
    });
  };

  // Pick nearest unoccupied approach tile next to a furniture piece
  const findApproachTile = (pl: ResidenceFurniturePlacement) => {
    const occupiedSet = new Set(roomPlacements.map((p) => `${p.gx},${p.gy}`));
    const candidates: Array<{ gx: number; gy: number }> = [
      { gx: pl.gx + 1, gy: pl.gy },
      { gx: pl.gx, gy: pl.gy + 1 },
      { gx: pl.gx - 1, gy: pl.gy },
      { gx: pl.gx, gy: pl.gy - 1 },
      { gx: pl.gx + 1, gy: pl.gy + 1 },
    ].filter(
      (c) =>
        c.gx >= 0 &&
        c.gx < gridSize &&
        c.gy >= 0 &&
        c.gy < gridSize &&
        !occupiedSet.has(`${c.gx},${c.gy}`)
    );

    if (candidates.length === 0) {
      return { gx: pl.gx, gy: pl.gy };
    }
    candidates.sort(
      (a, b) =>
        Math.hypot(a.gx - avatarRef.current.gx, a.gy - avatarRef.current.gy) -
        Math.hypot(b.gx - avatarRef.current.gx, b.gy - avatarRef.current.gy)
    );
    return candidates[0];
  };

  const walkToFurniture = (pl: ResidenceFurniturePlacement) => {
    const def = RESIDENCE_FURNITURE_BY_ID[pl.furnitureId];
    if (!def) return;
    if (pl.roomId !== activeRoomId) {
      updateResidence({ ...residence, activeRoomId: pl.roomId });
    }
    soundFx.playClick();
    const approach = findApproachTile(pl);
    walkGoalRef.current = {
      gx: approach.gx,
      gy: approach.gy,
      furnitureDef: def,
      lookAtGx: pl.gx,
      lookAtGy: pl.gy,
    };
    setWalkGoal({ gx: approach.gx, gy: approach.gy, targetFurnitureUid: pl.uid });
  };

  const handleSelectRoom = (roomId: ResidenceRoomId) => {
    if (!resBonus.houseTierMeta.unlockedRooms.includes(roomId)) return;
    soundFx.playTabSwitch();
    setSelectedPlacementUid(null);
    walkGoalRef.current = null;
    setWalkGoal(null);
    updateResidence({ ...residence, activeRoomId: roomId });
  };

  const handleBuyGoldFurniture = (item: ResidenceFurnitureDef) => {
    if (residence.ownedFurnitureIds.includes(item.id) || profile.gold < item.costGold) return;
    soundFx.playCoin();
    const nextRes = {
      ...residence,
      ownedFurnitureIds: [...residence.ownedFurnitureIds, item.id],
    };
    let nextProfile: NinjaProfile = {
      ...profile,
      gold: profile.gold - item.costGold,
      residence: {
        ...nextRes,
        placedFurnitureIds: Array.from(new Set((nextRes.placements ?? []).map((p) => p.furnitureId))),
      },
    };
    nextProfile = recordVillageEventGoldSpent(nextProfile, item.costGold);
    onUpdateProfile(nextProfile);
    setSelectedFurnitureId(item.id);
    setDecorOpen(true);
    pushToast({
      title: `Membeli ${item.name}!`,
      description: 'Klik petak lantai isometrik untuk meletakkannya di ruangan.',
      tone: 'sukses',
    });
  };

  const handleForgeMonsterFurniture = (item: ResidenceFurnitureDef) => {
    if (residence.ownedFurnitureIds.includes(item.id)) return;
    if (profile.gold < item.costGold) return;
    const recipe = item.craftRecipe ?? [];
    for (const req of recipe) {
      if ((profile.materials[req.materialId] ?? 0) < req.count) return;
    }

    const nextMaterials = { ...profile.materials };
    for (const req of recipe) {
      nextMaterials[req.materialId] = Math.max(0, (nextMaterials[req.materialId] ?? 0) - req.count);
    }

    soundFx.playLevelUp();
    const nextRes = {
      ...residence,
      ownedFurnitureIds: [...residence.ownedFurnitureIds, item.id],
    };
    let nextProfile: NinjaProfile = {
      ...profile,
      gold: profile.gold - item.costGold,
      materials: nextMaterials,
      residence: {
        ...nextRes,
        placedFurnitureIds: Array.from(new Set((nextRes.placements ?? []).map((p) => p.furnitureId))),
      },
    };
    nextProfile = recordVillageEventGoldSpent(nextProfile, item.costGold);
    onUpdateProfile(nextProfile);
    setSelectedFurnitureId(item.id);
    setDecorOpen(true);
    pushToast({
      title: `Tempa Berhasil: ${item.name}!`,
      description: 'Furnitur Monster siap dipasang di grid isometrik rumahmu.',
      tone: 'levelup',
    });
  };

  const handleTileClick = (gx: number, gy: number) => {
    const existing = roomPlacements.find((p) => p.gx === gx && p.gy === gy);

    if (mode === 'kunjungi') {
      if (existing) {
        walkToFurniture(existing);
        return;
      }
      soundFx.playClick();
      walkGoalRef.current = { gx, gy, furnitureDef: null };
      setWalkGoal({ gx, gy, targetFurnitureUid: null });
      setInteractionBubble(null);
      return;
    }

    // Mode Tata Ruang (Dekorasi)
    if (selectedPlacementUid) {
      if (existing && existing.uid === selectedPlacementUid) {
        setSelectedPlacementUid(null);
        return;
      }
      if (existing) {
        soundFx.playError();
        return;
      }
      soundFx.playClick();
      const nextPlacements = placements.map((p) =>
        p.uid === selectedPlacementUid ? { ...p, gx, gy, roomId: activeRoomId } : p
      );
      updateResidence({ ...residence, placements: nextPlacements });
      setSelectedPlacementUid(null);
      return;
    }

    if (selectedFurnitureId) {
      if (existing) {
        soundFx.playError();
        return;
      }
      const alreadyPlaced = placements.find((p) => p.furnitureId === selectedFurnitureId);
      if (alreadyPlaced) {
        soundFx.playClick();
        const nextPlacements = placements.map((p) =>
          p.uid === alreadyPlaced.uid ? { ...p, gx, gy, roomId: activeRoomId } : p
        );
        updateResidence({ ...residence, placements: nextPlacements });
        setSelectedFurnitureId(null);
        return;
      }
      const targetDef = RESIDENCE_FURNITURE_BY_ID[selectedFurnitureId];
      if (!targetDef?.isPresetStation && decorativePlacedCount >= resBonus.houseTierMeta.maxFurniture) {
        soundFx.playError();
        pushToast({
          title: 'Slot Furnitur Dekorasi Penuh',
          description: `Maks ${resBonus.houseTierMeta.maxFurniture} furnitur dekorasi terpasang. Upgrade Rumah untuk kapasitas lebih besar!`,
          tone: 'gagal',
        });
        return;
      }
      soundFx.playCoin();
      const newPlacement: ResidenceFurniturePlacement = {
        uid: `pl_${selectedFurnitureId}_${Date.now()}`,
        furnitureId: selectedFurnitureId,
        roomId: activeRoomId,
        gx,
        gy,
        flipped: false,
      };
      updateResidence({ ...residence, placements: [...placements, newPlacement] });
      setSelectedFurnitureId(null);
      return;
    }

    if (existing) {
      soundFx.playClick();
      setSelectedPlacementUid(existing.uid);
    }
  };

  const handleFlipSelected = () => {
    if (!selectedPlacementUid) return;
    soundFx.playClick();
    updateResidence({
      ...residence,
      placements: placements.map((p) =>
        p.uid === selectedPlacementUid ? { ...p, flipped: !p.flipped } : p
      ),
    });
  };

  const handleStoreSelected = () => {
    if (!selectedPlacementUid) return;
    const obj = placements.find((p) => p.uid === selectedPlacementUid);
    if (obj && RESIDENCE_FURNITURE_BY_ID[obj.furnitureId]?.isPresetStation) {
      soundFx.playError();
      return;
    }
    soundFx.playClick();
    updateResidence({
      ...residence,
      placements: placements.filter((p) => p.uid !== selectedPlacementUid),
    });
    setSelectedPlacementUid(null);
  };

  const handleBuyOrEquipSurface = (
    kind: 'wall' | 'floor' | 'window',
    styleDef: HouseSurfaceStyleDef
  ) => {
    const ownedKey =
      kind === 'wall'
        ? 'ownedWallpaperIds'
        : kind === 'floor'
        ? 'ownedFloorIds'
        : 'ownedWindowIds';
    const equippedKey =
      kind === 'wall'
        ? 'equippedWallpaperId'
        : kind === 'floor'
        ? 'equippedFloorId'
        : 'equippedWindowId';
    const ownedList = residence[ownedKey] ?? [];
    const owned = ownedList.includes(styleDef.id);

    if (owned) {
      soundFx.playClick();
      updateResidence({ ...residence, [equippedKey]: styleDef.id });
      return;
    }
    if (profile.gold < styleDef.costGold) return;
    soundFx.playCoin();
    const nextRes = {
      ...residence,
      [ownedKey]: [...ownedList, styleDef.id],
      [equippedKey]: styleDef.id,
    };
    let nextProfile: NinjaProfile = {
      ...profile,
      gold: profile.gold - styleDef.costGold,
      residence: {
        ...nextRes,
        placedFurnitureIds: Array.from(new Set((nextRes.placements ?? []).map((p) => p.furnitureId))),
      },
    };
    nextProfile = recordVillageEventGoldSpent(nextProfile, styleDef.costGold);
    onUpdateProfile(nextProfile);
    pushToast({
      title: `Tema Ruangan Dipasang: ${styleDef.name}`,
      description: 'Tampilan interior kediaman langsung diperbarui!',
      tone: 'sukses',
    });
  };

  const handleUpgradeHouse = () => {
    if (!nextHouseTier || profile.gold < nextHouseTier.costGold) return;
    soundFx.playLevelUp();
    const nextRes = {
      ...residence,
      houseTier: nextHouseTier.tier,
    };
    let nextProfile: NinjaProfile = {
      ...profile,
      gold: profile.gold - nextHouseTier.costGold,
      residence: {
        ...nextRes,
        placedFurnitureIds: Array.from(new Set((nextRes.placements ?? []).map((p) => p.furnitureId))),
      },
    };
    nextProfile = recordVillageEventGoldSpent(nextProfile, nextHouseTier.costGold);
    onUpdateProfile(nextProfile);
    pushToast({
      title: `Rumah Naik ke ${nextHouseTier.name}!`,
      description: `Lantai ${nextHouseTier.gridSize}×${nextHouseTier.gridSize} · Kapasitas Idle Offline ${nextHouseTier.offlineCapHours} jam!`,
      tone: 'levelup',
    });
  };

  const handleToggleTrophy = (matId: string) => {
    const displayed = residence.displayedTrophyIds.includes(matId);
    if (displayed) {
      soundFx.playClick();
      updateResidence({
        ...residence,
        displayedTrophyIds: residence.displayedTrophyIds.filter((x) => x !== matId),
      });
      return;
    }
    if (residence.displayedTrophyIds.length >= resBonus.houseTierMeta.maxTrophies) {
      soundFx.playError();
      pushToast({
        title: 'Rak Trofi Penuh',
        description: `Maks ${resBonus.houseTierMeta.maxTrophies} trofi di Tier ini.`,
        tone: 'gagal',
      });
      return;
    }
    soundFx.playCoin();
    updateResidence({
      ...residence,
      displayedTrophyIds: [...residence.displayedTrophyIds, matId],
    });
  };

  const sortedPlacements = useMemo(
    () => [...roomPlacements].sort((a, b) => a.gx + a.gy - (b.gx + b.gy)),
    [roomPlacements]
  );

  // Quick-walk list of the 7 interactive preset stations
  const presetStationPlacements = useMemo(
    () =>
      placements
        .map((pl) => ({ pl, def: RESIDENCE_FURNITURE_BY_ID[pl.furnitureId] }))
        .filter((x): x is { pl: ResidenceFurniturePlacement; def: ResidenceFurnitureDef } =>
          Boolean(x.def?.isPresetStation && x.def?.stationAction)
        ),
    [placements]
  );

  const selectedPlacementObj = selectedPlacementUid
    ? placements.find((p) => p.uid === selectedPlacementUid) ?? null
    : null;
  const selectedPlacementDef = selectedPlacementObj
    ? RESIDENCE_FURNITURE_BY_ID[selectedPlacementObj.furnitureId] ?? null
    : null;

  const goldShopFurniture = RESIDENCE_FURNITURE_CATALOG.filter((f) => f.source === 'gold_shop');
  const monsterForgeFurniture = RESIDENCE_FURNITURE_CATALOG.filter(
    (f) => f.source === 'monster_forge'
  );

  const avatarScreen = isoToScreen(
    Math.min(gridSize - 0.3, Math.max(0, avatarPos.gx)),
    Math.min(gridSize - 0.3, Math.max(0, avatarPos.gy))
  );
  const petScreen = isoToScreen(
    Math.min(gridSize - 0.3, Math.max(0, petPos.gx)),
    Math.min(gridSize - 0.3, Math.max(0, petPos.gy))
  );

  // Wall corner points for isometric room backdrop
  const topCorner = isoToScreen(0, 0);
  const leftCorner = isoToScreen(0, gridSize);
  const rightCorner = isoToScreen(gridSize, 0);
  const wallHeight = 114;

  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
      {/* MAIN INTERACTIVE ISOMETRIC ROOM CANVAS (Full 12 cols in Visit mode, 7 cols when Decorating) */}
      <div
        className={`flex flex-col rounded-xl border-2 border-[#54341C] bg-[#3B2110] p-3 ${
          decorOpen ? 'lg:col-span-7' : 'lg:col-span-12'
        }`}
      >
        {/* Top Room Switcher + Status / Hint */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {HOUSE_ROOMS.map((room) => {
              const unlocked = resBonus.houseTierMeta.unlockedRooms.includes(room.id);
              const active = activeRoomId === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => handleSelectRoom(room.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#FACC15] bg-[#92400E] text-[#FEF3C7]'
                      : unlocked
                      ? 'border-[#7C5230] bg-[#54341C] text-[#E7CFA7] hover:bg-[#6E4425]'
                      : 'border-[#5C3A21] bg-[#2B190B] text-[#8C7055] opacity-60 cursor-not-allowed'
                  }`}
                >
                  {room.name}
                  {!unlocked ? ` (T${room.requiredTier + 1})` : ''}
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-bold text-[#E8CFA5]">
            {mode === 'kunjungi'
              ? 'Klik perabot mana saja agar karakter berjalan dan menggunakannya'
              : 'Mode Dekorasi: klik perabot untuk menggeser atau putar posisinya'}
          </div>
        </div>

        {/* Isometric Room Stage */}
        <div className="relative overflow-hidden rounded-xl border-2 border-[#1A120B] bg-gradient-to-b from-[#29180D] via-[#3A2414] to-[#23140A]">
          {/* Active Placement / Selected Furniture Floating Action Bar (Decorate Mode) */}
          {mode === 'tata_ruang' && (selectedFurnitureId || selectedPlacementObj) && (
            <div className="absolute left-2.5 top-2.5 z-30 flex flex-wrap items-center gap-1.5 rounded-lg border-2 border-[#1A120B] bg-[#FAF0D7]/95 px-2.5 py-1.5 text-[11px] font-extrabold text-[#1A120B] shadow-lg">
              {selectedFurnitureId ? (
                <>
                  <span>
                    Klik petak hijau untuk meletakkan{' '}
                    <strong className="text-[#B45309]">
                      {RESIDENCE_FURNITURE_BY_ID[selectedFurnitureId]?.name}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedFurnitureId(null)}
                    className="rounded border border-[#1A120B] bg-[#FEE2E2] px-2 py-0.5 text-[10px] text-[#991B1B] cursor-pointer"
                  >
                    Batal
                  </button>
                </>
              ) : selectedPlacementObj && selectedPlacementDef ? (
                <>
                  <span className="text-[#92400E]">{selectedPlacementDef.name}</span>
                  <span>· Klik petak kosong untuk geser</span>
                  <button
                    type="button"
                    onClick={handleFlipSelected}
                    className="inline-flex items-center gap-1 rounded border border-[#1A120B] bg-[#FEF3C7] px-2 py-0.5 text-[10px] text-[#1A120B] hover:bg-white cursor-pointer"
                  >
                    <FlipHorizontal2 className="h-3 w-3" />
                    Putar
                  </button>
                  {!selectedPlacementDef.isPresetStation && (
                    <button
                      type="button"
                      onClick={handleStoreSelected}
                      className="inline-flex items-center gap-1 rounded border border-[#1A120B] bg-[#FEE2E2] px-2 py-0.5 text-[10px] text-[#991B1B] hover:bg-white cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Simpan Gudang
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedPlacementUid(null)}
                    className="rounded border border-[#1A120B] bg-white px-2 py-0.5 text-[10px] cursor-pointer"
                  >
                    Selesai
                  </button>
                </>
              ) : null}
            </div>
          )}

          {/* Wall Mounted Trophy Rack Indicator (Top-Right) */}
          <div className="absolute right-2.5 top-2.5 z-20 rounded-lg border border-[#7C5230] bg-[#2B190B]/90 px-2.5 py-1.5">
            <div className="flex items-center gap-1 text-[9.5px] font-extrabold text-[#FDE047]">
              <Trophy className="h-3 w-3" />
              <span>
                Rak Trofi ({displayedTrophyDefs.length}/{resBonus.houseTierMeta.maxTrophies})
              </span>
            </div>
            {displayedTrophyDefs.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1 max-w-[132px]">
                {displayedTrophyDefs.slice(0, 6).map((mat) => (
                  <div
                    key={mat.id}
                    title={mat.name}
                    className="flex h-7 w-7 items-center justify-center rounded border border-[#FACC15]/70 bg-[#FFF8E6]"
                  >
                    <MaterialItemIcon material={mat} size={22} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <svg
            viewBox="0 0 680 422"
            className={`${
              decorOpen ? 'h-[350px] sm:h-[395px]' : 'h-[380px] sm:h-[455px]'
            } w-full select-none`}
          >
            {/* Left Back Wall */}
            <polygon
              points={`${topCorner.sx},${topCorner.sy - wallHeight} ${topCorner.sx},${topCorner.sy} ${leftCorner.sx},${leftCorner.sy} ${leftCorner.sx},${leftCorner.sy - wallHeight}`}
              fill={equippedWall.primaryColor}
              stroke={equippedWall.trimColor}
              strokeWidth="3"
            />
            {/* Right Back Wall */}
            <polygon
              points={`${topCorner.sx},${topCorner.sy - wallHeight} ${rightCorner.sx},${rightCorner.sy - wallHeight} ${rightCorner.sx},${rightCorner.sy} ${topCorner.sx},${topCorner.sy}`}
              fill={equippedWall.secondaryColor}
              stroke={equippedWall.trimColor}
              strokeWidth="3"
            />

            {/* Scenic Shoji Window on Left Back Wall */}
            <g>
              <polygon
                points={`${topCorner.sx - 142},${topCorner.sy - 28} ${topCorner.sx - 46},${topCorner.sy - 76} ${topCorner.sx - 46},${topCorner.sy - 14} ${topCorner.sx - 142},${topCorner.sy + 34}`}
                fill={equippedWindow.primaryColor}
                stroke={equippedWindow.trimColor}
                strokeWidth="3"
              />
              <circle
                cx={topCorner.sx - 84}
                cy={topCorner.sy - 30}
                r="13"
                fill={equippedWindow.secondaryColor}
                opacity="0.88"
              />
              {/* Shoji Lattice */}
              <line
                x1={topCorner.sx - 94}
                y1={topCorner.sy - 52}
                x2={topCorner.sx - 94}
                y2={topCorner.sy + 10}
                stroke={equippedWindow.trimColor}
                strokeWidth="2"
              />
              <line
                x1={topCorner.sx - 142}
                y1={topCorner.sy + 3}
                x2={topCorner.sx - 46}
                y2={topCorner.sy - 45}
                stroke={equippedWindow.trimColor}
                strokeWidth="2"
              />
            </g>

            {/* Isometric Floor Tiles Grid */}
            {Array.from({ length: gridSize }).map((_, gy) =>
              Array.from({ length: gridSize }).map((__, gx) => {
                const { sx, sy } = isoToScreen(gx, gy);
                const pts = `${sx},${sy} ${sx + tileW / 2},${sy + tileH / 2} ${sx},${sy + tileH} ${sx - tileW / 2},${sy + tileH / 2}`;
                const isChecker = (gx + gy) % 2 === 0;
                const isHovered = hoverTile?.gx === gx && hoverTile?.gy === gy;
                const occupied = roomPlacements.some((p) => p.gx === gx && p.gy === gy);
                const placingNow =
                  mode === 'tata_ruang' && Boolean(selectedFurnitureId || selectedPlacementUid);

                let fillCol = isChecker ? equippedFloor.primaryColor : equippedFloor.secondaryColor;
                if (isHovered && placingNow) {
                  fillCol = occupied ? '#EF4444' : '#22C55E';
                } else if (isHovered && mode === 'tata_ruang') {
                  fillCol = '#FDE047';
                } else if (isHovered) {
                  fillCol = '#FDE68A';
                }

                return (
                  <polygon
                    key={`t_${gx}_${gy}`}
                    points={pts}
                    fill={fillCol}
                    fillOpacity={isHovered ? 0.92 : 0.98}
                    stroke={equippedFloor.trimColor}
                    strokeWidth={mode === 'tata_ruang' ? 1.2 : 0.7}
                    strokeOpacity={mode === 'tata_ruang' ? 0.65 : 0.28}
                    className="cursor-pointer transition-colors duration-100"
                    onMouseEnter={() => setHoverTile({ gx, gy })}
                    onMouseLeave={() => setHoverTile(null)}
                    onClick={() => handleTileClick(gx, gy)}
                  />
                );
              })
            )}

            {/* Walk Destination Marker (Calm Emerald Ring) */}
            {mode === 'kunjungi' && walkGoal && (
              <g
                transform={`translate(${isoToScreen(walkGoal.gx, walkGoal.gy).sx}, ${
                  isoToScreen(walkGoal.gx, walkGoal.gy).sy + tileH / 2
                })`}
                className="pointer-events-none"
              >
                <ellipse
                  cx="0"
                  cy="0"
                  rx="16"
                  ry="8"
                  fill="rgba(34,197,94,0.22)"
                  stroke="#4ADE80"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              </g>
            )}

            {/* Depth-Sorted Placed Furniture */}
            {sortedPlacements.map((pl) => {
              const def = RESIDENCE_FURNITURE_BY_ID[pl.furnitureId];
              if (!def) return null;
              const { sx, sy } = isoToScreen(pl.gx, pl.gy);
              const isSelected = selectedPlacementUid === pl.uid;
              const isHovered = hoveredFurnitureUid === pl.uid;
              const isWalkTarget = walkGoal?.targetFurnitureUid === pl.uid;
              const action = def.stationAction;
              const shortLabel = action ? STATION_SHORT_LABEL[action] : null;
              const accent = action ? STATION_ACCENT_COLOR[action] : '#FACC15';

              return (
                <g
                  key={pl.uid}
                  transform={`translate(${sx - 28}, ${sy - 22})`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredFurnitureUid(pl.uid)}
                  onMouseLeave={() => setHoveredFurnitureUid(null)}
                  onClick={() => handleTileClick(pl.gx, pl.gy)}
                >
                  {(isSelected || isHovered || isWalkTarget) && (
                    <ellipse
                      cx="28"
                      cy="41"
                      rx="26"
                      ry="12"
                      fill={
                        isWalkTarget
                          ? 'rgba(34,197,94,0.32)'
                          : isSelected
                          ? 'rgba(250,204,21,0.38)'
                          : 'rgba(254,240,138,0.26)'
                      }
                      stroke={isWalkTarget ? '#4ADE80' : '#FACC15'}
                      strokeWidth="2.3"
                    />
                  )}
                  <IsometricFurnitureSvg item={def} size={56} flipped={pl.flipped} />

                  {/* Clean interactive label tag on the 7 preset home stations */}
                  {mode === 'kunjungi' && shortLabel && (
                    <g transform="translate(28, -4)" className="pointer-events-none">
                      <rect
                        x={-shortLabel.length * 3.4 - 7}
                        y="-10"
                        width={shortLabel.length * 6.8 + 14}
                        height="16"
                        rx="4"
                        fill={isHovered || isWalkTarget ? '#FEF3C7' : 'rgba(28,16,8,0.88)'}
                        stroke={isHovered || isWalkTarget ? '#1A120B' : accent}
                        strokeWidth="1.4"
                      />
                      <text
                        x="0"
                        y="1.5"
                        textAnchor="middle"
                        fontSize="8.8"
                        fontWeight="800"
                        fill={isHovered || isWalkTarget ? '#1A120B' : '#FFF7E6'}
                      >
                        {shortLabel}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Trailing Original Pet Sprite */}
            {activeOwnedPet && activePetSpecies && (
              <foreignObject
                x={petScreen.sx - 34}
                y={petScreen.sy - 46}
                width="68"
                height="68"
                className="pointer-events-none overflow-visible"
              >
                <div className="flex h-full w-full items-end justify-center">
                  <PetSprite
                    petId={activePetSpecies.id}
                    visualType={activePetSpecies.visualType}
                    primaryColor={activePetSpecies.primaryColor}
                    accentColor={activePetSpecies.accentColor}
                    spriteImageUrl={activePetSpecies.spriteImageUrl}
                    spriteChromaKey={activePetSpecies.spriteChromaKey}
                    evolved={activeOwnedPet.evolved}
                    enhanceLevel={getPetEnhanceLevel(activeOwnedPet)}
                    facing={petPos.facing}
                    animState="idle"
                    size={52}
                  />
                </div>
              </foreignObject>
            )}

            {/* Original Shinobi Sprite Standing / Walking on the Isometric Grid */}
            <foreignObject
              x={avatarScreen.sx - 88}
              y={avatarScreen.sy - 96}
              width="176"
              height="122"
              className="pointer-events-none overflow-visible"
            >
              <div className="relative flex h-full flex-col items-center justify-end">
                {interactionBubble && (
                  <div className="mb-1 max-w-[172px] rounded-lg border-2 border-[#1A120B] bg-[#FFFDF5] px-2 py-0.5 text-center text-[10px] font-extrabold leading-tight text-[#1A120B] shadow-md">
                    “{interactionBubble}”
                  </div>
                )}
                <ShinobiSprite
                  appearance={visuals.appearance}
                  bodyEquipmentId={visuals.bodyEquipmentId}
                  element={profile.primaryElement}
                  outfitPrimary={visuals.outfitPrimary}
                  outfitAccent={visuals.outfitAccent}
                  outfitAuraColor={visuals.outfitAuraColor}
                  headgearPrimaryColor={visuals.headgearPrimaryColor}
                  headgearAccentColor={visuals.headgearAccentColor}
                  headgearAuraColor={visuals.headgearAuraColor}
                  headgearTier={visuals.headgearTier}
                  bodyTier={visuals.bodyTier}
                  vambraceStyle={visuals.vambraceStyle}
                  vambracePrimaryColor={visuals.vambracePrimaryColor}
                  vambraceAccentColor={visuals.vambraceAccentColor}
                  vambraceTier={visuals.vambraceTier}
                  greavesStyle={visuals.greavesStyle}
                  greavesPrimaryColor={visuals.greavesPrimaryColor}
                  greavesAccentColor={visuals.greavesAccentColor}
                  greavesTier={visuals.greavesTier}
                  weaponId={visuals.weaponId}
                  weaponStyle={visuals.weaponStyle}
                  weaponPrimaryColor={visuals.weaponPrimaryColor}
                  weaponAccentColor={visuals.weaponAccentColor}
                  weaponAuraColor={visuals.weaponAuraColor}
                  weaponTier={visuals.weaponTier}
                  backStyle={visuals.backStyle}
                  backPrimaryColor={visuals.backPrimaryColor}
                  backAccentColor={visuals.backAccentColor}
                  backAuraColor={visuals.backAuraColor}
                  modularVisuals={visuals.modularVisuals}
                  bloodlineColor={bloodline?.color}
                  reincarnationCount={profile.reincarnation?.count ?? 0}
                  facing={avatarPos.facing}
                  animState={avatarPos.moving ? 'run' : 'idle'}
                  size={84}
                />
              </div>
            </foreignObject>
          </svg>
        </div>

        {/* Quick-Walk Strip for the 7 Preset Home Stations (Visit Mode) */}
        {mode === 'kunjungi' && presetStationPlacements.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {presetStationPlacements.map(({ pl, def }) => {
              const action = def.stationAction!;
              const isTargeting = walkGoal?.targetFurnitureUid === pl.uid;
              return (
                <button
                  key={pl.uid}
                  type="button"
                  onClick={() => walkToFurniture(pl)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    isTargeting
                      ? 'border-[#4ADE80] bg-[#166534] text-[#FEF3C7]'
                      : 'border-[#7C5230] bg-[#2B190B] text-[#FEF3C7] hover:border-[#FACC15] hover:bg-[#54341C]'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: STATION_ACCENT_COLOR[action] }}
                  />
                  <span>{STATION_SHORT_LABEL[action]}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Bottom Summary Strip: House Tier, Offline Cap, Comfort & Stat Bonuses */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#7C5230] bg-[#2B190B] px-3 py-2 text-[11px] font-bold text-[#FEF3C7]">
          <div>
            <span className="font-black text-[#FDE047]">{resBonus.houseTierMeta.name}</span>
            <span className="mx-1.5 text-[#8A653E]">·</span>
            <span>
              Dekorasi {decorativePlacedCount}/{resBonus.houseTierMeta.maxFurniture}
            </span>
            <span className="mx-1.5 text-[#8A653E]">·</span>
            <span className="text-[#7DD3FC]">
              Idle Offline {resBonus.houseTierMeta.offlineCapHours} Jam
            </span>
            <span className="mx-1.5 text-[#8A653E]">·</span>
            <span className="text-[#FDE68A]">Mood {residence.comfortMood ?? 72}%</span>
          </div>
          <div className="font-mono-num text-[#86EFAC]">
            +{resBonus.hpFlat} HP · +{resBonus.cpFlat} CP · +{resBonus.atkFlat} ATK
            {resBonus.critPct > 0 ? ` · +${resBonus.critPct}% CRIT` : ''}
            {resBonus.luckBonus > 0 ? ` · +${resBonus.luckBonus} Luck` : ''}
          </div>
        </div>
      </div>

      {/* OPTIONAL RIGHT DRAWER: CATALOG, MONSTER FORGE, THEMES & UPGRADE PANEL (5 cols when Dekorasi active) */}
      {decorOpen && (
        <div className="flex flex-col rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3 lg:col-span-5">
          {/* Sub-Tabs */}
          <div className="mb-3 grid grid-cols-2 gap-1 sm:grid-cols-4">
            {[
              { id: 'gudang' as const, label: 'Furnitur' },
              { id: 'tempa' as const, label: 'Tempa Monster' },
              { id: 'tema' as const, label: 'Dinding & Lantai' },
              { id: 'upgrade' as const, label: 'Rumah & Trofi' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundFx.playTabSwitch();
                  setPanelTab(t.id);
                }}
                className={`rounded-lg border-2 px-2 py-1.5 text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                  panelTab === t.id
                    ? 'border-[#1A120B] bg-[#3B2110] text-[#FDE047]'
                    : 'border-[#C8A575] bg-[#F2DFBA] text-[#4E311D] hover:bg-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Scrollable Panel Body */}
          <div className="max-h-[430px] space-y-2.5 overflow-y-auto pr-1">
            {panelTab === 'gudang' && (
              <>
                <div className="text-[11px] font-bold text-[#5C3A21]">
                  Beli furnitur klasik dengan Gold atau pilih barang milikmu untuk diletakkan di grid
                  isometrik. 7 perabot utama rumah tidak mengurangi batas slot dekorasi.
                </div>
                {monsterForgeFurniture.some((f) => residence.ownedFurnitureIds.includes(f.id)) && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-black text-[#92400E]">
                      Furnitur Tempa Monster Dimiliki
                    </div>
                    {monsterForgeFurniture
                      .filter((f) => residence.ownedFurnitureIds.includes(f.id))
                      .map((item) => {
                        const placed = placements.some((p) => p.furnitureId === item.id);
                        const activePick = selectedFurnitureId === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-2 rounded-lg border-2 p-2 ${
                              activePick
                                ? 'border-[#15803D] bg-[#EAF7EE]'
                                : 'border-[#B45309] bg-[#FEF3C7]'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <IsometricFurnitureSvg item={item} size={38} />
                              <div className="min-w-0">
                                <div className="truncate text-xs font-black text-[#1A120B]">
                                  {item.name}
                                </div>
                                <div className="font-mono-num text-[10px] font-bold text-[#15803D]">
                                  {item.bonusLabel}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPlacementUid(null);
                                setSelectedFurnitureId(item.id);
                              }}
                              className="rounded-md border-2 border-[#1A120B] bg-[#166534] px-2.5 py-1 text-[10.5px] font-extrabold text-[#FEF3C7] cursor-pointer whitespace-nowrap"
                            >
                              {placed ? 'Pindahkan' : 'Letakkan'}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}

                <div className="space-y-2">
                  {goldShopFurniture.map((item) => {
                    const owned = residence.ownedFurnitureIds.includes(item.id);
                    const placed = placements.some((p) => p.furnitureId === item.id);
                    const canAfford = profile.gold >= item.costGold;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-2 rounded-lg border-2 p-2 ${
                          placed
                            ? 'border-[#15803D] bg-[#EAF7EE]'
                            : owned
                            ? 'border-[#8A653E] bg-[#FFFDF7]'
                            : 'border-[#C8A575] bg-[#F2DFBA]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#1A120B]/30 bg-[#FFF8E6]">
                            <IsometricFurnitureSvg item={item} size={38} />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-black text-[#1A120B]">
                              {item.name}
                            </div>
                            <div className="font-mono-num text-[10px] font-bold text-[#15803D]">
                              {item.bonusLabel}
                            </div>
                            <div className="truncate text-[10px] text-[#5C3A21]">
                              {owned
                                ? placed
                                  ? 'Terpasang di Ruangan'
                                  : 'Di Gudang'
                                : `${item.costGold.toLocaleString('id-ID')} Gold`}
                            </div>
                          </div>
                        </div>
                        {owned ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPlacementUid(null);
                              setSelectedFurnitureId(item.id);
                            }}
                            className="rounded-md border-2 border-[#1A120B] bg-[#166534] px-2.5 py-1 text-[10.5px] font-extrabold text-[#FEF3C7] cursor-pointer whitespace-nowrap"
                          >
                            {placed ? 'Geser' : 'Letakkan'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => handleBuyGoldFurniture(item)}
                            className="rounded-md border-2 border-[#1A120B] bg-[#C13020] px-2.5 py-1 text-[10.5px] font-extrabold text-white hover:brightness-110 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                          >
                            Beli ({item.costGold.toLocaleString('id-ID')} G)
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {panelTab === 'tempa' && (
              <div className="space-y-2.5">
                <div className="rounded-lg border border-[#B45309] bg-[#FEF3C7] px-3 py-2 text-[11px] font-bold text-[#7C2D12]">
                  Tempa 10 Furnitur Eksklusif dari material bos monster Balai Perburuan! Memberi bonus
                  HP, ATK, CP, CRIT, dan Drop Luck permanen saat dipasang di rumah.
                </div>
                {monsterForgeFurniture.map((item) => {
                  const owned = residence.ownedFurnitureIds.includes(item.id);
                  const recipe = item.craftRecipe ?? [];
                  const hasAllMats = recipe.every(
                    (r) => (profile.materials[r.materialId] ?? 0) >= r.count
                  );
                  const canCraft = !owned && hasAllMats && profile.gold >= item.costGold;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl border-2 p-2.5 ${
                        owned ? 'border-[#15803D] bg-[#EAF7EE]' : 'border-[#8A653E] bg-[#FFFDF7]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#1A120B]/40 bg-[#FAF0D7]">
                          <IsometricFurnitureSvg item={item} size={44} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-xs font-black text-[#1A120B]">
                              {item.name}
                            </span>
                            <span className="whitespace-nowrap text-[10px] font-extrabold text-[#92400E]">
                              {item.monsterOriginLabel}
                            </span>
                          </div>
                          <div className="font-mono-num text-[10.5px] font-extrabold text-[#15803D]">
                            {item.bonusLabel}
                          </div>
                          <p className="mt-0.5 text-[10.5px] text-[#5C3A21]">{item.description}</p>

                          <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 font-mono-num text-[10px] font-bold">
                            {recipe.map((req) => {
                              const mat = MATERIAL_BY_ID[req.materialId];
                              const have = profile.materials[req.materialId] ?? 0;
                              return (
                                <span
                                  key={req.materialId}
                                  className={have >= req.count ? 'text-[#15803D]' : 'text-[#B91C1C]'}
                                >
                                  {mat?.name ?? req.materialId}: {have}/{req.count}
                                </span>
                              );
                            })}
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <span className="font-mono-num text-[10.5px] font-extrabold text-[#7C2D12]">
                              Biaya: {item.costGold.toLocaleString('id-ID')} Gold
                            </span>
                            {owned ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPlacementUid(null);
                                  setSelectedFurnitureId(item.id);
                                }}
                                className="inline-flex items-center gap-1 rounded-md border-2 border-[#1A120B] bg-[#166534] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#FEF3C7] cursor-pointer"
                              >
                                <Check className="h-3 w-3" />
                                Letakkan di Grid
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!canCraft}
                                onClick={() => handleForgeMonsterFurniture(item)}
                                className="inline-flex items-center gap-1 rounded-md border-2 border-[#1A120B] bg-gradient-to-b from-[#D97706] to-[#92400E] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#FEF3C7] hover:brightness-110 disabled:opacity-45 cursor-pointer"
                              >
                                <Hammer className="h-3 w-3" />
                                Tempa Furnitur
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {panelTab === 'tema' && (
              <div className="space-y-3">
                {(
                  [
                    {
                      kind: 'wall' as const,
                      title: 'Wallpaper Dinding',
                      items: HOUSE_WALLPAPERS,
                      owned: residence.ownedWallpaperIds ?? [],
                      equipped: residence.equippedWallpaperId,
                    },
                    {
                      kind: 'floor' as const,
                      title: 'Pola Lantai Isometrik',
                      items: HOUSE_FLOORS,
                      owned: residence.ownedFloorIds ?? [],
                      equipped: residence.equippedFloorId,
                    },
                    {
                      kind: 'window' as const,
                      title: 'Pemandangan Jendela',
                      items: HOUSE_WINDOWS,
                      owned: residence.ownedWindowIds ?? [],
                      equipped: residence.equippedWindowId,
                    },
                  ] as const
                ).map((sec) => (
                  <div key={sec.kind} className="space-y-1.5">
                    <div className="text-xs font-black text-[#1A120B]">{sec.title}</div>
                    {sec.items.map((st) => {
                      const isOwned = sec.owned.includes(st.id);
                      const isEq = sec.equipped === st.id;
                      return (
                        <div
                          key={st.id}
                          className={`flex items-center justify-between gap-2 rounded-lg border-2 p-2 ${
                            isEq
                              ? 'border-[#15803D] bg-[#EAF7EE]'
                              : 'border-[#C8A575] bg-[#FFFDF7]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-8 w-8 shrink-0 rounded border-2"
                              style={{
                                background: `linear-gradient(135deg, ${st.primaryColor}, ${st.secondaryColor})`,
                                borderColor: st.trimColor,
                              }}
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-black text-[#1A120B]">
                                {st.name}
                              </div>
                              <div className="truncate text-[10px] text-[#5C3A21]">
                                {st.description}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!isOwned && profile.gold < st.costGold}
                            onClick={() => handleBuyOrEquipSurface(sec.kind, st)}
                            className={`rounded-md border-2 border-[#1A120B] px-2.5 py-1 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap ${
                              isEq
                                ? 'bg-[#166534] text-[#FEF3C7]'
                                : isOwned
                                ? 'bg-[#F2DFBA] text-[#1A120B]'
                                : 'bg-[#C13020] text-white disabled:opacity-45'
                            }`}
                          >
                            {isEq
                              ? 'Dipakai'
                              : isOwned
                              ? 'Pasang'
                              : `${st.costGold.toLocaleString('id-ID')} G`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {panelTab === 'upgrade' && (
              <div className="space-y-3">
                <div className="rounded-xl border-2 border-[#B45309] bg-[#FEF3C7] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#1A120B]">
                      <Home className="h-4 w-4 text-[#B45309]" />
                      <span>Upgrade Kediaman (Tier {residence.houseTier + 1}/5)</span>
                    </div>
                    <span className="font-mono-num text-[11px] font-extrabold text-[#0369A1]">
                      Idle Offline: {resBonus.houseTierMeta.offlineCapHours} Jam
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#5C3A21]">
                    {resBonus.houseTierMeta.description}
                  </p>

                  {nextHouseTier ? (
                    <div className="mt-2.5 space-y-1.5 rounded-lg border border-[#C8A575] bg-[#FFFDF7] p-2.5">
                      <div className="flex items-center justify-between text-xs font-black text-[#1A120B]">
                        <span>Berikutnya: {nextHouseTier.name}</span>
                        <span className="font-mono-num text-[#15803D]">
                          Lantai {nextHouseTier.gridSize}×{nextHouseTier.gridSize}
                        </span>
                      </div>
                      <div className="font-mono-num text-[10.5px] font-bold text-[#4E311D]">
                        Idle Offline {nextHouseTier.offlineCapHours} Jam · Maks{' '}
                        {nextHouseTier.maxFurniture} Furnitur · {nextHouseTier.maxTrophies} Trofi · +
                        {nextHouseTier.hpPct}% HP/CP
                      </div>
                      <button
                        type="button"
                        disabled={profile.gold < nextHouseTier.costGold}
                        onClick={handleUpgradeHouse}
                        className="w-full rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#D97706] to-[#92400E] py-1.5 text-xs font-extrabold text-[#FEF3C7] hover:brightness-110 disabled:opacity-45 cursor-pointer"
                      >
                        Upgrade Rumah ({nextHouseTier.costGold.toLocaleString('id-ID')} Gold)
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-[#15803D]">
                      <Crown className="h-4 w-4" />
                      <span>Istana Shogun Maksimal Tercapai!</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-black text-[#1A120B]">
                    <span>
                      Rak Trofi Perburuan ({displayedTrophyDefs.length}/
                      {resBonus.houseTierMeta.maxTrophies})
                    </span>
                    <span className="font-mono-num text-[10px] text-[#92400E]">
                      +1.5% HP &amp; ATK / trofi
                    </span>
                  </div>
                  {ownedHuntingTrophies.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#8A653E] bg-[#F2DFBA] p-2.5 text-[11px] text-[#5C3A21]">
                      Kalahkan bos monster di Balai Perburuan untuk mengoleksi trofi pajangan dinding.
                    </div>
                  ) : (
                    ownedHuntingTrophies.map((mat) => {
                      const displayed = residence.displayedTrophyIds.includes(mat.id);
                      return (
                        <div
                          key={mat.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#8A653E] bg-[#FFFDF7] p-2"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <MaterialItemIcon material={mat} size={28} />
                            <span className="truncate text-xs font-extrabold text-[#1A120B]">
                              {mat.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleTrophy(mat.id)}
                            className={`rounded border-2 border-[#1A120B] px-2.5 py-0.5 text-[10.5px] font-extrabold cursor-pointer ${
                              displayed
                                ? 'bg-[#54341C] text-[#FDE047]'
                                : 'bg-[#F2DFBA] text-[#1A120B]'
                            }`}
                          >
                            {displayed ? 'Turunkan' : 'Pajang'}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
