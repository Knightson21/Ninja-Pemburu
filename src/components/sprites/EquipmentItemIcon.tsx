import React, { useEffect, useId, useState } from 'react';
import type { ConsumableDef, EquipmentDef } from '../../game/types';
import { getEquipmentEnhanceVisualTier } from '../../game/reincarnationSystem';
import {
  extractClassicWeaponSprite,
  getCachedClassicWeaponSync,
  isRemasteredVectorWeaponStyle,
} from '../../game/weaponSpriteExtractor';
import {
  getCasEquipmentIconSync,
  onCasAtlasReady,
  preloadCasEquipmentAtlases,
} from '../../game/casEquipmentAtlas';

interface EquipmentItemIconProps {
  equipment?: EquipmentDef;
  consumable?: ConsumableDef;
  plusLevel?: number;
  size?: number;
  className?: string;
}

const INK = '#161B28';
const GOLD_INK = '#451A03';

function shiftHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return hex;
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export const EquipmentItemIcon: React.FC<EquipmentItemIconProps> = ({
  equipment,
  consumable,
  plusLevel = 0,
  size = 54,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const isWeaponSlot =
    equipment?.slot === 'senjata' && !isRemasteredVectorWeaponStyle(equipment.visualWeapon);
  const [casIconUrl, setCasIconUrl] = useState<string | null>(() =>
    getCasEquipmentIconSync(equipment)
  );
  const [weaponIconUrl, setWeaponIconUrl] = useState<string | null>(() => {
    if (!isWeaponSlot || !equipment) return null;
    return getCachedClassicWeaponSync(equipment.id, equipment.visualWeapon)?.iconDataUrl ?? null;
  });

  useEffect(() => {
    if (!equipment) {
      setCasIconUrl(null);
      return;
    }
    const immediate = getCasEquipmentIconSync(equipment);
    if (immediate) {
      setCasIconUrl(immediate);
      return;
    }
    setCasIconUrl(null);
    void preloadCasEquipmentAtlases();
    const unsub = onCasAtlasReady(() => {
      const next = getCasEquipmentIconSync(equipment);
      if (next) setCasIconUrl(next);
    });
    return unsub;
  }, [
    equipment?.id,
    equipment?.slot,
    equipment?.visualWeapon,
    equipment?.visualHeadgear,
    equipment?.visualBack,
    equipment?.customArmorStyle,
    equipment?.ninjaSagaCostumeId,
    equipment?.visualPrimaryColor,
    equipment?.visualAccentColor,
    equipment?.name,
  ]);

  useEffect(() => {
    if (!isWeaponSlot || !equipment || casIconUrl) {
      setWeaponIconUrl(null);
      return;
    }
    const sync = getCachedClassicWeaponSync(equipment.id, equipment.visualWeapon);
    if (sync) {
      setWeaponIconUrl(sync.iconDataUrl);
      return;
    }
    let alive = true;
    extractClassicWeaponSprite(equipment.id, equipment.visualWeapon)
      .then((res) => {
        if (alive) setWeaponIconUrl(res.iconDataUrl);
      })
      .catch(() => {
        if (alive) setWeaponIconUrl(null);
      });
    return () => {
      alive = false;
    };
  }, [isWeaponSlot, equipment?.id, equipment?.visualWeapon, casIconUrl]);

  if (consumable) {
    const isHp = consumable.kind === 'heal_hp';
    const isCp = consumable.kind === 'heal_cp';
    const tier = consumable.amount >= 500 ? 3 : consumable.amount >= 250 ? 2 : 1;
    const liquid = isHp ? '#DC2626' : isCp ? '#0284C7' : '#16A34A';
    const liquidLight = isHp ? '#FCA5A5' : isCp ? '#7DD3FC' : '#86EFAC';
    const liquidDark = isHp ? '#7F1D1D' : isCp ? '#0C4A6E' : '#14532D';
    const cap = tier === 3 ? '#F59E0B' : '#92400E';

    return (
      <div
        style={{
          width: size,
          height: size,
          boxShadow: 'inset 0 0 0 2px #3B82F6, inset 0 2px 6px rgba(255,255,255,0.85), 0 2px 4px rgba(15,10,8,0.45)',
        }}
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[9px] border-2 border-[#16100C] bg-gradient-to-b from-[#FFFFFF] via-[#E8F4FF] to-[#BDD9F4] ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_1.5px_1.5px_rgba(18,12,8,0.38)]">
          <defs>
            <radialGradient id={`bg_${uid}`} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor={liquid} stopOpacity="0.34" />
              <stop offset="100%" stopColor="#090D16" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`liq_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={liquidLight} />
              <stop offset="45%" stopColor={liquid} />
              <stop offset="100%" stopColor={liquidDark} />
            </linearGradient>
          </defs>
          <rect width="64" height="64" fill={`url(#bg_${uid})`} />

          {isCp ? (
            <g>
              <rect x="17" y="18" width="30" height="28" rx="4" fill="#E0F2FE" stroke={INK} strokeWidth="1.7" />
              <rect x="17" y="34" width="30" height="12" rx="3" fill="#BAE6FD" opacity="0.65" />
              <rect x="13" y="15" width="38" height="6" rx="3" fill={cap} stroke={INK} strokeWidth="1.6" />
              <rect x="13" y="43" width="38" height="6" rx="3" fill={cap} stroke={INK} strokeWidth="1.6" />
              <circle cx="32" cy="32" r="8.8" fill={`url(#liq_${uid})`} stroke={INK} strokeWidth="1.6" />
              <path d="M27.5 32c1.8-3.8 7.2-3.8 9 0-1.8 3.8-7.2 3.8-9 0Z" fill="#FFFFFF" opacity="0.82" />
              {tier >= 2 && (
                <path d="M21 25h22M21 39h22" stroke="#0369A1" strokeWidth="1.25" strokeDasharray="3 2" />
              )}
            </g>
          ) : (
            <g>
              <rect x="27" y="9" width="10" height="7" rx="2" fill={cap} stroke={INK} strokeWidth="1.6" />
              <path
                d="M25 16h14l-1.5 7 9.5 11c2.5 3 2.5 7.5 0 11-2.2 3-5.8 5-15 5s-12.8-2-15-5c-2.5-3.5-2.5-8 0-11l9.5-11L25 16Z"
                fill="#F1F5F9"
                stroke={INK}
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              <path
                d="M18.8 36.5c4.5 2 9.5-2 13.2 0s9 2 13.2 0c2 3 1.4 6.5-.5 8.8-2.2 2.6-5.5 3.7-12.7 3.7s-10.5-1.1-12.7-3.7c-1.9-2.3-2.5-5.8-.5-8.8Z"
                fill={`url(#liq_${uid})`}
              />
              <path d="M22 38c1.2 4 3.5 7 6.5 8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.72" />
              {tier === 3 && (
                <path d="M23 23h18" stroke="#FACC15" strokeWidth="2.1" strokeLinecap="round" />
              )}
              {!isHp && (
                <path d="M32 37v8M28 41h8" stroke="#ECFDF5" strokeWidth="2.0" strokeLinecap="round" />
              )}
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (!equipment) return null;

  const enhanceTier = getEquipmentEnhanceVisualTier(plusLevel);
  const primary = equipment.visualPrimaryColor ?? (equipment.source === 'boss' ? '#7C2D12' : '#334155');
  const accent = equipment.visualAccentColor ?? (equipment.source === 'boss' ? '#F59E0B' : '#DC2626');
  const effectiveAura =
    enhanceTier.auraColor ??
    equipment.customAuraColor ??
    (equipment.source === 'boss' ? accent : equipment.source === 'arena' ? '#FACC15' : undefined);
  const darkPrimary = shiftHex(primary, -40);
  const lightPrimary = shiftHex(primary, 46);
  const darkAccent = shiftHex(accent, -36);
  const lightAccent = shiftHex(accent, 44);
  const isMastercraft = equipment.source !== 'toko' || enhanceTier.tier >= 1;

  const frameBorderColor =
    enhanceTier.tier >= 1
      ? enhanceTier.auraColor
      : equipment.source === 'boss'
      ? '#D97706'
      : equipment.source === 'arena'
      ? '#EAB308'
      : equipment.source === 'kustom'
      ? '#0EA5E9'
      : '#334155';

  const metalGrad = `url(#metal_${uid})`;
  const goldGrad = `url(#gold_${uid})`;
  const primGrad = `url(#prim_${uid})`;
  const accGrad = `url(#acc_${uid})`;

  const renderWeapon = () => {
    const style = equipment.visualWeapon ?? 'katana';
    switch (style) {
      case 'pedang_besar':
        return (
          <g transform="rotate(-40 32 32)">
            <path
              d="M25 7 L38 7 L41 18 L38 40 L25 40 L25 30 A4.5 4.5 0 0 0 25 21 Z"
              fill={metalGrad}
              stroke={INK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <rect x="33.5" y="7.5" width="4.2" height="32" fill={accGrad} opacity="0.85" />
            <circle cx="31.5" cy="14.5" r="3.1" fill="#0F172A" stroke={INK} strokeWidth="1.3" />
            <rect x="23" y="39.5" width="18" height="4.2" rx="1.2" fill={goldGrad} stroke={INK} strokeWidth="1.35" />
            <rect x="29" y="43.5" width="6" height="13.5" rx="1.4" fill={primGrad} stroke={INK} strokeWidth="1.45" />
          </g>
        );
      case 'tongkat_bo':
        return (
          <g transform="rotate(-42 32 32)">
            <rect x="29" y="6" width="6" height="52" rx="2.5" fill={primGrad} stroke={INK} strokeWidth="1.65" />
            <rect x="28" y="8" width="8" height="4.5" rx="1" fill={goldGrad} stroke={INK} strokeWidth="1.25" />
            <rect x="28" y="29" width="8" height="6" rx="1" fill={goldGrad} stroke={INK} strokeWidth="1.25" />
            <rect x="28" y="51" width="8" height="4.5" rx="1" fill={goldGrad} stroke={INK} strokeWidth="1.25" />
            <ellipse cx="32" cy="10" rx="8" ry="3.5" fill="none" stroke={effectiveAura ?? accent} strokeWidth="2.0" />
            <ellipse cx="32" cy="54" rx="8" ry="3.5" fill="none" stroke={effectiveAura ?? accent} strokeWidth="2.0" />
          </g>
        );
      case 'shuriken_fuma':
        return (
          <g>
            {[0, 90, 180, 270].map((deg) => (
              <g key={deg} transform={`rotate(${deg + 20} 32 32)`}>
                <path
                  d="M32 25 Q44 12 56 26 L46 36 Q38 33 32 34 Z"
                  fill={metalGrad}
                  stroke={INK}
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path d="M35 31 L54 26 L46 35 Z" fill={primGrad} opacity="0.82" />
              </g>
            ))}
            <circle cx="32" cy="32" r="8.2" fill={accGrad} stroke={INK} strokeWidth="1.65" />
            <circle cx="32" cy="32" r="3.6" fill="#0F172A" stroke={INK} strokeWidth="1.2" />
          </g>
        );
      case 'cakar_besi':
        return (
          <g transform="rotate(-32 32 32)">
            <rect x="22" y="37" width="20" height="14" rx="3" fill={primGrad} stroke={INK} strokeWidth="1.65" />
            <path d="M24 37 Q22 20 26 9 Q28 21 29 37 Z" fill={metalGrad} stroke={INK} strokeWidth="1.45" />
            <path d="M30 37 Q32 18 34 6 Q36 19 35 37 Z" fill={metalGrad} stroke={INK} strokeWidth="1.45" />
            <path d="M36 37 Q40 20 43 10 Q42 22 40 37 Z" fill={metalGrad} stroke={INK} strokeWidth="1.45" />
            <path d="M23 22 L33 17 L41 23" fill="none" stroke={accGrad} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'kusarigama':
        return (
          <g>
            <path
              d="M28 14 Q48 11 54 28 Q42 21 28 23 Z"
              fill={metalGrad}
              stroke={INK}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <rect x="23" y="13" width="5.8" height="32" rx="1.8" fill={primGrad} stroke={INK} strokeWidth="1.55" />
            <path
              d="M25 45 Q15 53 13 41 Q12 31 20 34"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="2.4"
              strokeDasharray="3.2 2"
            />
            <circle cx="14" cy="48" r="6" fill={accGrad} stroke={INK} strokeWidth="1.65" />
          </g>
        );
      case 'naginata':
        return (
          <g transform="rotate(-40 32 32)">
            <rect x="29.5" y="27" width="5" height="31" rx="1.5" fill={primGrad} stroke={INK} strokeWidth="1.55" />
            <rect x="28" y="23.5" width="8" height="4.5" rx="1.2" fill={goldGrad} stroke={INK} strokeWidth="1.35" />
            <path d="M29 27 Q22 33 21 40 L27 37 Z" fill={accGrad} stroke={INK} strokeWidth="1.25" />
            <path
              d="M29.5 24 Q28 11 35 4 Q40 13 34.5 24 Z"
              fill={metalGrad}
              stroke={INK}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path d="M31.5 23 Q31 13 35 6" fill="none" stroke={accGrad} strokeWidth="1.5" />
          </g>
        );
      case 'katana_ganda':
        return (
          <g>
            <g transform="rotate(-36 32 32)">
              <path d="M29 6 Q34 19 33 38 L29 38 Z" fill={metalGrad} stroke={INK} strokeWidth="1.5" />
              <path d="M29.5 8 L31.2 37" stroke={primGrad} strokeWidth="1.8" />
              <rect x="25" y="38" width="12" height="3.5" rx="1" fill={goldGrad} stroke={INK} strokeWidth="1.2" />
              <rect x="29" y="41.5" width="4.8" height="13" rx="1.2" fill="#1E293B" stroke={INK} strokeWidth="1.3" />
            </g>
            <g transform="rotate(36 32 32)">
              <path d="M29 6 Q34 19 33 38 L29 38 Z" fill={metalGrad} stroke={INK} strokeWidth="1.5" />
              <path d="M29.5 8 L31.2 37" stroke={accGrad} strokeWidth="1.8" />
              <rect x="25" y="38" width="12" height="3.5" rx="1" fill={goldGrad} stroke={INK} strokeWidth="1.2" />
              <rect x="29" y="41.5" width="4.8" height="13" rx="1.2" fill="#1E293B" stroke={INK} strokeWidth="1.3" />
            </g>
          </g>
        );
      case 'palu_petir':
        return (
          <g transform="rotate(-38 32 32)">
            <rect x="29" y="25" width="6" height="33" rx="1.8" fill={primGrad} stroke={INK} strokeWidth="1.6" />
            <rect x="15" y="9" width="34" height="18" rx="3.5" fill={primGrad} stroke={INK} strokeWidth="1.75" />
            <rect x="15" y="9" width="5.5" height="18" rx="1.5" fill={goldGrad} stroke={INK} strokeWidth="1.2" />
            <rect x="43.5" y="9" width="5.5" height="18" rx="1.5" fill={goldGrad} stroke={INK} strokeWidth="1.2" />
            <circle cx="32" cy="18" r="4.5" fill={goldGrad} stroke={INK} strokeWidth="1.25" />
            <path d="M12 10 L18 5 L25 8 M42 6 L50 11 L47 16" fill="none" stroke="#FEF08A" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'kunai':
        return (
          <g transform="rotate(-42 32 32)">
            <path d="M32 54 C37 59, 41 56, 43 52 C38 53, 35 53, 32 52 Z" fill={accGrad} stroke={INK} strokeWidth="1.05" />
            <polygon
              points="32,5 42.5,25 32,34.5 21.5,25"
              fill={metalGrad}
              stroke={INK}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <polygon points="32,7 40.5,24.5 32,31.5" fill="#FFFFFF" opacity="0.68" />
            <path d="M32 8 L32 32" stroke={GOLD_INK} strokeWidth="0.9" opacity="0.45" />
            <rect x="28.8" y="34" width="6.4" height="14" rx="1.5" fill={accGrad} stroke={INK} strokeWidth="1.4" />
            <path d="M29 37 L35 40 M35 37 L29 40 M29 42 L35 45 M35 42 L29 45" stroke={goldGrad} strokeWidth="1.0" />
            <circle cx="32" cy="53" r="4.8" fill="none" stroke={goldGrad} strokeWidth="2.8" />
            <circle cx="32" cy="53" r="4.8" fill="none" stroke={GOLD_INK} strokeWidth="0.9" />
          </g>
        );
      case 'belati_ganda':
        return (
          <g>
            <g transform="rotate(-34 32 32)">
              <path d="M27 7 L36.5 14.5 L34.5 36 L27 36 Z" fill={metalGrad} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M33.2 12 Q31.8 19 33.4 26 T32.6 34.5" fill="none" stroke={goldGrad} strokeWidth="1.05" opacity="0.85" />
              <polygon points="24,35 37,35 35,39.5 26,39.5" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.25" />
              <rect x="28" y="39.5" width="5.5" height="13.5" rx="1.5" fill={primGrad} stroke={INK} strokeWidth="1.35" />
            </g>
            <g transform="rotate(34 32 32)">
              <path d="M28.5 7 L38 14.5 L36 36 L28.5 36 Z" fill={metalGrad} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M34.6 12 Q33.2 19 34.8 26 T34 34.5" fill="none" stroke={goldGrad} strokeWidth="1.05" opacity="0.85" />
              <polygon points="25.5,35 38.5,35 36.5,39.5 27.5,39.5" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.25" />
              <rect x="29.5" y="39.5" width="5.5" height="13.5" rx="1.5" fill={primGrad} stroke={INK} strokeWidth="1.35" />
            </g>
          </g>
        );
      case 'kipas_raksasa':
        return (
          <g>
            <path
              d="M14 42 C9 21, 22 9, 39 9 C51 9, 57 20, 52 35 L30 48 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path d="M16 37 C13 22, 24 12, 39 12 C48 12, 53 20, 49 32" fill="none" stroke={goldGrad} strokeWidth="2.6" />
            <path d="M30 48 L21 15 M30 48 L36 11 M30 48 L48 18" stroke={INK} strokeWidth="1.15" opacity="0.55" />
            <circle cx="26" cy="24" r="3.6" fill={accGrad} stroke={goldGrad} strokeWidth="1.25" />
            <circle cx="36" cy="21" r="4.2" fill={accGrad} stroke={goldGrad} strokeWidth="1.25" />
            <circle cx="43" cy="30" r="3.6" fill={accGrad} stroke={goldGrad} strokeWidth="1.25" />
            <rect
              x="14"
              y="44"
              width="16"
              height="6"
              rx="2"
              transform="rotate(-38 22 47)"
              fill="#78350F"
              stroke={INK}
              strokeWidth="1.45"
            />
            <circle cx="14" cy="53" r="3" fill="none" stroke={goldGrad} strokeWidth="1.9" />
          </g>
        );
      case 'sabit_gelap':
        return (
          <g>
            <path
              d="M17 14 C37 6, 54 15, 55 31 C44 23, 35 23, 25 28 L29 21 C24 22, 20 22, 17 20 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M21 15 C36 10, 48 16, 51 26" stroke="#FFFFFF" strokeWidth="1.6" fill="none" opacity="0.86" />
            <path d="M21 15 L14 55" stroke="#1E293B" strokeWidth="4.6" strokeLinecap="round" />
            <path d="M21 15 L14 55" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
            <rect x="16" y="14" width="9" height="6" rx="1.5" transform="rotate(10 20 17)" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.25" />
            <path d="M14 53 C20 58, 26 54, 24 49" fill="none" stroke="#CBD5E1" strokeWidth="1.8" strokeDasharray="3 2" />
          </g>
        );
      case 'pedang_petir':
        return (
          <g transform="rotate(-40 32 32)">
            <polygon
              points="32,4 38,16 33.5,21 39.5,29 33.5,34 36.5,41 27.5,41 29.5,32 24.5,25 29.5,18 26.5,11"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path d="M32 7 L30 19 L34 28 L31 39" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            <polygon points="21,40 43,40 39,45 25,45" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.35" />
            <rect x="29" y="45" width="6" height="12" rx="1.5" fill="#1E3A8A" stroke={INK} strokeWidth="1.4" />
            <circle cx="32" cy="58" r="2.6" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.05" />
          </g>
        );
      case 'pedang_api':
        return (
          <g transform="rotate(-40 32 32)">
            <path
              d="M32 5 L41 16 L38.5 41 L25.5 41 L23 16 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M32 9 L36 19 L34.5 38 L29.5 38 L28 19 Z" fill={accGrad} />
            <path d="M32 13 L33.4 20 L33 36 L31 36 L30.6 20 Z" fill="#FFFFFF" opacity="0.9" />
            <path d="M19 39 L45 39 L40 45.5 L24 45.5 Z" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.4" strokeLinejoin="round" />
            <rect x="29" y="45.5" width="6" height="12" rx="1.5" fill="#451A03" stroke={INK} strokeWidth="1.4" />
          </g>
        );
      case 'tombak_naga':
        return (
          <g transform="rotate(-42 32 32)">
            <path d="M25 25 C19 29, 17 34, 20 38 C23 34, 25 30, 28 26 Z" fill="#DC2626" stroke={INK} strokeWidth="1.05" />
            <path d="M39 25 C45 29, 47 34, 44 38 C41 34, 39 30, 36 26 Z" fill="#DC2626" stroke={INK} strokeWidth="1.05" />
            <path
              d="M32 4 L40 19 L32 25.5 L24 19 Z"
              fill={metalGrad}
              stroke={INK}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path d="M32 6 L37 18.5 L32 23 Z" fill="#FEF9C3" opacity="0.78" />
            <rect x="29.5" y="25" width="5" height="33" rx="2" fill={accGrad} stroke={INK} strokeWidth="1.45" />
            <path d="M24 23 L32 29 L40 23" stroke={goldGrad} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'katana':
      default:
        return (
          <g transform="rotate(-42 32 32)">
            <path
              d="M31.5 4.5 C36.2 14.5, 36.2 28, 34.5 39.5 L29 39.5 C29 28, 29 14.5, 31.5 4.5 Z"
              fill={metalGrad}
              stroke={INK}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            {/* Mirror Cutting Edge + Carved Wavy Hamon */}
            <path d="M32.4 7.5 C34.8 16, 34.8 27, 33.8 37.5" fill="none" stroke="#FFFFFF" strokeWidth="1.15" opacity="0.9" />
            <path d="M31.8 9 Q30.5 15 32.1 21 T31.8 36" fill="none" stroke={accent} strokeWidth="1.15" opacity="0.88" />
            {/* Gold Habaki Collar + Ornate Filigree Tsuba */}
            <rect x="29" y="36.2" width="5.5" height="3.6" fill={goldGrad} stroke={GOLD_INK} strokeWidth="0.95" />
            <ellipse cx="31.8" cy="40.8" rx="9" ry="3.1" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.35" />
            <rect x="29" y="43.5" width="5.6" height="14" rx="1.5" fill={primGrad} stroke={INK} strokeWidth="1.4" />
            <path d="M29 45.8 L34.6 48.2 M34.6 45.8 L29 48.2 M29 50.5 L34.6 52.8 M34.6 50.5 L29 52.8" stroke={goldGrad} strokeWidth="1.05" />
          </g>
        );
    }
  };

  const renderHeadgear = () => {
    const style = equipment.visualHeadgear ?? 'tidak_ada';
    switch (style) {
      case 'topi_ronin':
      case 'topi_kage':
        return (
          <g>
            <path
              d="M7 38 L32 13 L57 38 Q32 45 7 38 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path d="M32 15 L52 37 Q42 40 32 41 Z" fill="#000000" opacity="0.2" />
            <path d="M13 37 Q32 42.5 51 37" stroke={goldGrad} strokeWidth="2.8" fill="none" />
            <circle cx="32" cy="15.5" r="3.4" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.2" />
            {style === 'topi_kage' && (
              <>
                <path d="M17 40 L17 52 Q32 56 47 52 L47 40" fill="#F8FAFC" stroke={INK} strokeWidth="1.5" />
                <path d="M27 45 H37 M32 43 V51" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}
          </g>
        );
      case 'topeng_anbu':
        return (
          <g>
            <path
              d="M17 15 L24 23 L40 23 L47 15 L48 36 C48 47, 39 54, 32 55 C25 54, 16 47, 16 36 Z"
              fill="#F8FAFC"
              stroke={INK}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path d="M32 23 L47 15 L48 36 C48 46, 39 53, 32 54 Z" fill="#CBD5E1" opacity="0.42" />
            <path d="M21 33 L28.5 35.5 L22 38 Z" fill={INK} />
            <path d="M43 33 L35.5 35.5 L42 38 Z" fill={INK} />
            <path d="M19 25 L26.5 29.5 M45 25 L37.5 29.5 M32 23.5 L32 32" stroke={accGrad} strokeWidth="2.1" strokeLinecap="round" />
            <path d="M25 44 Q32 48 39 44" stroke={goldGrad} strokeWidth="1.9" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'tanduk_oni':
        return (
          <g>
            <path d="M19 25 C11 17, 11 9, 18 7 C18 14, 22 19, 26 22" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.45" strokeLinejoin="round" />
            <path d="M45 25 C53 17, 53 9, 46 7 C46 14, 42 19, 38 22" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.45" strokeLinejoin="round" />
            <path
              d="M16 24 C16 17, 48 17, 48 24 L50 41 C50 50, 41 55, 32 55 C23 55, 14 50, 14 41 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
            />
            <path d="M21 34 L29 36.5 L22 39 Z" fill="#FACC15" />
            <path d="M43 34 L35 36.5 L42 39 Z" fill="#FACC15" />
            <path d="M23 46 L27 42 L32 46 L37 42 L41 46" stroke="#F8FAFC" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
          </g>
        );
      case 'helm_samurai':
        return (
          <g>
            <path
              d="M13 44 L17 24 C19 16, 45 16, 47 24 L51 44 L42 47 L42 39 L22 39 L22 47 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path d="M16 13 L32 25 L48 13 L39 28 L32 22.5 L25 28 Z" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.35" strokeLinejoin="round" />
            <circle cx="32" cy="22" r="2.6" fill={accGrad} stroke={GOLD_INK} strokeWidth="1.05" />
            <rect x="20" y="34" width="24" height="5.5" rx="1.5" fill={accGrad} stroke={INK} strokeWidth="1.3" />
          </g>
        );
      case 'helm_tenno':
        return (
          <g>
            <path
              d="M18 47 L15 27 C17 13, 47 13, 49 27 L46 47 L32 54 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path d="M20 29 L32 35 L44 29 L32 24.5 Z" fill={accGrad} stroke={INK} strokeWidth="1.3" />
            <path d="M24 29 L32 32.5 L40 29" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.88" />
            <path d="M32 13 L32 24.5" stroke={goldGrad} strokeWidth="2.1" />
          </g>
        );
      case 'tudung_bayangan':
        return (
          <g>
            <path
              d="M13 50 L16 25 C18 12, 46 12, 48 25 L51 50 Q32 55 13 50 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
            />
            <path d="M21 45 L22 27 C24 20, 40 20, 42 27 L43 45 Z" fill="#090D16" />
            <path d="M16 49 Q32 53 48 49" fill="none" stroke={goldGrad} strokeWidth="1.3" opacity="0.82" />
            <ellipse cx="27" cy="34" rx="3.1" ry="1.6" fill={accent} />
            <ellipse cx="37" cy="34" rx="3.1" ry="1.6" fill={accent} />
            <circle cx="27" cy="34" r="1.1" fill="#FFFFFF" />
            <circle cx="37" cy="34" r="1.1" fill="#FFFFFF" />
          </g>
        );
      case 'tidak_ada':
      default:
        return (
          <g>
            <path
              d="M9 29 Q32 21 55 29 L53 40 Q32 33 11 40 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
            />
            <rect x="20" y="25.5" width="24" height="13" rx="2.8" fill={metalGrad} stroke={INK} strokeWidth="1.5" />
            <path d="M26 32 Q32 28 38 32 Q32 35 26 32" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="23.5" cy="32" r="1.2" fill={INK} />
            <circle cx="40.5" cy="32" r="1.2" fill={INK} />
          </g>
        );
    }
  };

  const renderBody = () => {
    const style = equipment.customArmorStyle ?? 'standar';
    return (
      <g>
        <path
          d="M15 18 L24 12 L32 19 L40 12 L49 18 L56 30 L47 34 L45 54 L19 54 L17 34 L8 30 Z"
          fill={primGrad}
          stroke={INK}
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        {/* Woven Haori Texture Clipped inside Armor Silhouette */}
        <path
          d="M15 18 L24 12 L32 19 L40 12 L49 18 L56 30 L47 34 L45 54 L19 54 L17 34 L8 30 Z"
          fill={`url(#wave_${uid})`}
          opacity="0.55"
        />
        {style === 'jubah_akatsuki' ? (
          <>
            <path d="M21 15 L17 7 L32 12 L47 7 L43 15 Z" fill={primGrad} stroke={INK} strokeWidth="1.55" />
            <path d="M19 10 L32 13.5 L45 10" fill="none" stroke={accGrad} strokeWidth="1.8" />
            <g fill={accGrad} stroke="#F8FAFC" strokeWidth="1.1">
              <circle cx="24" cy="29" r="3" />
              <circle cx="27.5" cy="27.5" r="3.4" />
              <circle cx="31" cy="29" r="2.8" />
              <circle cx="37" cy="36" r="2.8" />
              <circle cx="40" cy="34.8" r="3.2" />
              <circle cx="43" cy="36" r="2.6" />
            </g>
          </>
        ) : style === 'zirah_naga_api' ? (
          <>
            <path d="M8 25 L16 14 L22 26 L13 30 Z" fill={primGrad} stroke={goldGrad} strokeWidth="1.45" />
            <path d="M56 25 L48 14 L42 26 L51 30 Z" fill={primGrad} stroke={goldGrad} strokeWidth="1.45" />
            <polygon points="32,21 39,29 32,37 25,29" fill={goldGrad} stroke={INK} strokeWidth="1.35" />
            <path d="M21 25 Q26 29 32 25 Q38 29 43 25" fill="none" stroke={goldGrad} strokeWidth="1.35" />
          </>
        ) : style === 'jubah_raijin' ? (
          <>
            <circle cx="32" cy="29" r="6" fill={goldGrad} stroke={INK} strokeWidth="1.45" />
            <circle cx="32" cy="26.5" r="1.4" fill={INK} />
            <circle cx="29.6" cy="30.8" r="1.4" fill={INK} />
            <circle cx="34.4" cy="30.8" r="1.4" fill={INK} />
            <path d="M19 52 L25 46 L31 52 L37 46 L44 52" fill="none" stroke="#FACC15" strokeWidth="2.0" />
          </>
        ) : style === 'zirah_oni_besi' ? (
          <>
            <path d="M12 20 Q8 12 13 8 Q16 14 18 19 Z" fill="#FEF3C7" stroke={INK} strokeWidth="1.35" />
            <path d="M52 20 Q56 12 51 8 Q48 14 46 19 Z" fill="#FEF3C7" stroke={INK} strokeWidth="1.35" />
            <line x1="20" y1="25" x2="44" y2="25" stroke={accGrad} strokeWidth="2.2" />
            <line x1="20" y1="33" x2="44" y2="33" stroke={accGrad} strokeWidth="2.2" />
            <circle cx="32" cy="29" r="4.5" fill={accGrad} stroke={INK} strokeWidth="1.35" />
          </>
        ) : style === 'kimono_kitsune' ? (
          <>
            <path d="M23 14 L38 38 M41 14 L28 30" stroke={accGrad} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M18 42 Q32 47 46 42" fill="none" stroke={goldGrad} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="32" cy="45" r="3.6" fill={goldGrad} stroke={INK} strokeWidth="1.35" />
          </>
        ) : style === 'baju_bayangan_anbu' ? (
          <>
            <rect x="20" y="13" width="24" height="7" rx="3" fill={accGrad} stroke={INK} strokeWidth="1.45" />
            <line x1="19" y1="21" x2="44" y2="41" stroke="#0F172A" strokeWidth="4.2" />
            <line x1="19" y1="21" x2="44" y2="41" stroke={accGrad} strokeWidth="1.5" />
            <circle cx="27" cy="27" r="2.1" fill="#E2E8F0" stroke={INK} strokeWidth="1.1" />
            <circle cx="35" cy="34" r="2.1" fill="#E2E8F0" stroke={INK} strokeWidth="1.1" />
          </>
        ) : style === 'zirah_samurai' || style === 'zirah_tenno' ? (
          <>
            <rect x="21" y="23" width="22" height="7" rx="1.5" fill={darkPrimary} stroke={goldGrad} strokeWidth="1.25" />
            <rect x="21" y="32" width="22" height="7" rx="1.5" fill={darkPrimary} stroke={goldGrad} strokeWidth="1.25" />
            <path d="M11 22 L20 17 L21 29 L12 31 Z" fill={accGrad} stroke={goldGrad} strokeWidth="1.25" />
            <path d="M53 22 L44 17 L43 29 L52 31 Z" fill={accGrad} stroke={goldGrad} strokeWidth="1.25" />
            <circle cx="32" cy="26.5" r="2.2" fill={goldGrad} />
          </>
        ) : style === 'rompi_jounin' ? (
          <>
            <rect x="21" y="25" width="8.5" height="10.5" rx="1.5" fill={darkPrimary} stroke={INK} strokeWidth="1.25" />
            <rect x="34.5" y="25" width="8.5" height="10.5" rx="1.5" fill={darkPrimary} stroke={INK} strokeWidth="1.25" />
            <line x1="32" y1="19" x2="32" y2="53" stroke={goldGrad} strokeWidth="1.4" />
          </>
        ) : (
          <path d="M24 14 L36 37 M40 14 L30 28" stroke={goldGrad} strokeWidth="2.0" strokeLinecap="round" />
        )}
        <rect x="18" y="41" width="28" height="6.8" rx="1.5" fill={accGrad} stroke={INK} strokeWidth="1.4" />
        <line x1="19" y1="44.4" x2="45" y2="44.4" stroke={goldGrad} strokeWidth="1.15" />
        <rect x="29" y="41.5" width="6" height="5.8" rx="1.2" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.05" />
        {style === 'jubah_kage' && (
          <path d="M19 53 L24 47.5 L29 53 L34 47.5 L39 53 L45 48.5" stroke="#DC2626" strokeWidth="2.2" fill="none" />
        )}
      </g>
    );
  };

  const renderVambrace = () => {
    const style = equipment.visualVambrace ?? 'pelat_shinobi';
    return (
      <g transform="rotate(-18 32 32)">
        <path
          d="M20 14 L44 14 L40 49 L24 49 Z"
          fill={primGrad}
          stroke={INK}
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        <rect x="21.5" y="21" width="21" height="5.2" rx="1.5" fill={accGrad} stroke={goldGrad} strokeWidth="1.2" />
        <rect x="23" y="34" width="18" height="5.2" rx="1.5" fill={accGrad} stroke={goldGrad} strokeWidth="1.2" />
        {(style === 'cakar_wyvern' || style === 'bracer_kage') && (
          <>
            <path d="M22 14 L17 5 L27 14" fill={metalGrad} stroke={INK} strokeWidth="1.3" />
            <path d="M32 14 L32 3 L36 14" fill={metalGrad} stroke={INK} strokeWidth="1.3" />
            <path d="M42 14 L47 5 L37 14" fill={metalGrad} stroke={INK} strokeWidth="1.3" />
          </>
        )}
        {style === 'lengan_tenno' && (
          <circle cx="32" cy="30" r="3.8" fill="#38BDF8" stroke={goldGrad} strokeWidth="1.25" />
        )}
      </g>
    );
  };

  const renderGreaves = () => {
    const style = equipment.visualGreaves ?? 'pelindung_betis';
    return (
      <g>
        <path
          d="M21 10 L38 10 L39 41 L52 45 C54 46, 54 53, 49 53 L19 53 L19 42 Z"
          fill={primGrad}
          stroke={INK}
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        <rect x="20.5" y="18" width="17.5" height="5.2" rx="1.5" fill={accGrad} stroke={goldGrad} strokeWidth="1.2" />
        <rect x="20.5" y="30" width="17.5" height="5.2" rx="1.5" fill={accGrad} stroke={goldGrad} strokeWidth="1.2" />
        <rect x="18" y="48.5" width="35" height="4.8" rx="1.5" fill={darkPrimary} stroke={INK} strokeWidth="1.35" />
        {style === 'sepatu_cakar' && (
          <path d="M48 45 L57 42.5 L53 50.5 Z" fill={metalGrad} stroke={INK} strokeWidth="1.3" />
        )}
        {style === 'sepatu_kage' && (
          <circle cx="29" cy="24" r="3.2" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.1" />
        )}
      </g>
    );
  };

  const renderAccessory = () => {
    const style = equipment.visualBack ?? 'gulungan';
    switch (style) {
      case 'drum_raijin':
        return (
          <g>
            <circle cx="32" cy="32" r="21" fill="none" stroke={goldGrad} strokeWidth="3.2" />
            <circle cx="32" cy="32" r="21" fill="none" stroke={INK} strokeWidth="1.1" />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const cx = 32 + Math.cos(rad) * 21;
              const cy = 32 + Math.sin(rad) * 21;
              return (
                <g key={deg}>
                  <circle cx={cx} cy={cy} r="5.6" fill={primGrad} stroke={INK} strokeWidth="1.45" />
                  <circle cx={cx} cy={cy} r="3.6" fill="#FEF9C3" stroke={goldGrad} strokeWidth="0.9" />
                  <circle cx={cx} cy={cy} r="1.4" fill={INK} />
                </g>
              );
            })}
            <path d="M22 24 L31 19 L29 29 L41 24" fill="none" stroke="#FEF08A" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'sayap_naga':
        return (
          <g>
            <path d="M32 34 Q18 12 7 18 Q10 34 15 44 Q23 39 27 46 Z" fill={primGrad} stroke={INK} strokeWidth="1.65" strokeLinejoin="round" />
            <path d="M32 34 Q46 12 57 18 Q54 34 49 44 Q41 39 37 46 Z" fill={primGrad} stroke={INK} strokeWidth="1.65" strokeLinejoin="round" />
            <path d="M32 34 Q18 14 7 18 M32 34 Q46 14 57 18" fill="none" stroke="#111827" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M21 24 L15 41 M43 24 L49 41" stroke={accGrad} strokeWidth="1.35" />
          </g>
        );
      case 'aura_pedang_terbang':
        return (
          <g>
            {[-40, -16, 16, 40].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 32 42)`}>
                <polygon points="32,7 34.5,14 34,37 30,37 29.5,14" fill={accGrad} stroke={INK} strokeWidth="1.4" />
                <rect x="27.5" y="37" width="9" height="2.8" rx="1" fill={goldGrad} stroke={INK} strokeWidth="1.1" />
                <rect x="30.4" y="40" width="3.2" height="8" fill={primGrad} stroke={INK} strokeWidth="1.1" />
              </g>
            ))}
          </g>
        );
      case 'lentera_roh':
        return (
          <g>
            {[0, 72, 144, 216, 288].map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              const cx = 32 + Math.cos(rad) * 19;
              const cy = 32 + Math.sin(rad) * 19;
              return (
                <g key={deg}>
                  <path
                    d={`M${cx} ${cy - 8} Q${cx + 6} ${cy - 1} ${cx + 4.5} ${cy + 5} Q${cx} ${cy + 8} ${cx - 4.5} ${cy + 5} Q${cx - 6} ${cy - 1} ${cx} ${cy - 8} Z`}
                    fill={accGrad}
                    stroke={INK}
                    strokeWidth="1.35"
                  />
                  <circle cx={cx} cy={cy + 1} r="2.2" fill="#E0F2FE" />
                </g>
              );
            })}
          </g>
        );
      case 'shuriken_punggung':
        return (
          <g>
            {[0, 90, 180, 270].map((deg) => (
              <g key={deg} transform={`rotate(${deg + 14} 32 32)`}>
                <path d="M32 24 Q45 11 57 25 L47 36 Q38 33 32 34 Z" fill={metalGrad} stroke={INK} strokeWidth="1.65" />
                <path d="M35 30 L55 25 L47 35 Z" fill={primGrad} opacity="0.82" />
              </g>
            ))}
            <circle cx="32" cy="32" r="8.5" fill={accGrad} stroke={INK} strokeWidth="1.65" />
            <circle cx="32" cy="32" r="3.8" fill="#0F172A" stroke={INK} strokeWidth="1.2" />
          </g>
        );
      case 'jubah_api_suci':
        return (
          <g>
            <path
              d="M11 46 C5 22, 18 9, 32 10 C46 9, 59 22, 53 46 Q46 40 46 28 C44 17, 38 16, 32 17 C26 16, 20 17, 18 28 Q18 40 11 46 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M14 40 C10 22, 20 13, 32 14 C44 13, 54 22, 50 40"
              fill="none"
              stroke={goldGrad}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        );
      case 'kendi_sake_oni':
        return (
          <g>
            <rect x="26" y="7" width="12" height="7" rx="2" fill="#92400E" stroke={INK} strokeWidth="1.5" />
            <path
              d="M23 14 C15 19, 16 28, 23 31 C12 37, 13 55, 32 56 C51 55, 52 37, 41 31 C48 28, 49 19, 41 14 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.7"
            />
            <rect x="19" y="27.5" width="26" height="6" rx="2.8" fill={goldGrad} stroke={INK} strokeWidth="1.4" />
            <rect x="28.5" y="33.5" width="7" height="12.5" rx="1" fill="#FEFCE8" stroke={INK} strokeWidth="1.3" />
            <line x1="32" y1="36" x2="32" y2="43.5" stroke="#DC2626" strokeWidth="1.4" />
          </g>
        );
      case 'sayap_kristal':
        return (
          <g>
            {[
              { x: 30, ang: -38, len: 24, side: -1 },
              { x: 30, ang: -12, len: 21, side: -1 },
              { x: 30, ang: 16, len: 17, side: -1 },
              { x: 34, ang: 38, len: 24, side: 1 },
              { x: 34, ang: 12, len: 21, side: 1 },
              { x: 34, ang: -16, len: 17, side: 1 },
            ].map((s, idx) => (
              <g key={idx} transform={`translate(${s.x}, 32) rotate(${s.ang})`}>
                <polygon
                  points={`0,0 ${s.side * s.len * 0.65},-4.5 ${s.side * s.len},0 ${s.side * s.len * 0.62},4.5`}
                  fill={primGrad}
                  stroke={INK}
                  strokeWidth="1.4"
                />
                <polygon
                  points={`0,0 ${s.side * s.len * 0.65},-4.2 ${s.side * s.len},0`}
                  fill={accGrad}
                />
              </g>
            ))}
          </g>
        );
      case 'pedang_punggung':
        return (
          <g>
            <g transform="rotate(-36 32 32)">
              <rect x="29" y="8" width="6" height="36" rx="2" fill={primGrad} stroke={INK} strokeWidth="1.5" />
              <rect x="25" y="42" width="14" height="3.8" rx="1.2" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.2" />
              <rect x="29.5" y="46" width="5" height="10" rx="1.2" fill={accGrad} stroke={INK} strokeWidth="1.3" />
            </g>
            <g transform="rotate(36 32 32)">
              <rect x="29" y="8" width="6" height="36" rx="2" fill={primGrad} stroke={INK} strokeWidth="1.5" />
              <rect x="25" y="42" width="14" height="3.8" rx="1.2" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.2" />
              <rect x="29.5" y="46" width="5" height="10" rx="1.2" fill={accGrad} stroke={INK} strokeWidth="1.3" />
            </g>
            <circle cx="32" cy="32" r="4.2" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.3" />
          </g>
        );
      case 'jubah_angin':
        return (
          <g>
            <path
              d="M17 15 Q32 10 47 15 L55 52 Q43 47 32 54 Q21 47 9 52 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path d="M17 15 Q32 23 47 15 L44 25 Q32 30 20 25 Z" fill={accGrad} stroke={INK} strokeWidth="1.35" />
            <path d="M22 33 Q32 38 42 33 M19 43 Q32 48 45 43" fill="none" stroke={goldGrad} strokeWidth="1.6" strokeLinecap="round" />
          </g>
        );
      case 'labu_pasir':
        return (
          <g>
            <rect x="27" y="7" width="10" height="7" rx="2" fill="#92400E" stroke={INK} strokeWidth="1.5" />
            <path
              d="M23 14 C16 18, 16 27, 23 31 C13 37, 13 54, 32 55 C51 54, 51 37, 41 31 C48 27, 48 18, 41 14 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
            />
            <path d="M20 31 Q32 35 44 31" fill="none" stroke={accGrad} strokeWidth="3.6" strokeLinecap="round" />
            <path d="M25 22 C28 19, 36 19, 39 22" fill="none" stroke="#FEF9C3" strokeWidth="1.5" opacity="0.7" />
            <circle cx="32" cy="43" r="4.5" fill="none" stroke={goldGrad} strokeWidth="1.6" />
          </g>
        );
      case 'kipas_perang':
        return (
          <g>
            <path
              d="M19 14 C11 22, 12 34, 22 39 C26 41, 29 44, 32 45 C35 44, 38 41, 42 39 C52 34, 53 22, 45 14 C39 10, 35 14, 32 16 C29 14, 25 10, 19 14 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.65"
            />
            <path d="M18 18 C14 25, 16 32, 23 36 M46 18 C50 25, 48 32, 41 36" fill="none" stroke={goldGrad} strokeWidth="2.1" />
            <circle cx="24" cy="25" r="3.2" fill={accGrad} stroke={INK} strokeWidth="1.2" />
            <circle cx="40" cy="25" r="3.2" fill={accGrad} stroke={INK} strokeWidth="1.2" />
            <rect x="29.5" y="42" width="5" height="16" rx="2" fill="#451A03" stroke={INK} strokeWidth="1.4" />
          </g>
        );
      case 'sayap_gagak':
        return (
          <g>
            <path
              d="M31 32 C24 18, 12 12, 6 16 C10 22, 10 27, 7 32 C12 34, 13 39, 10 44 C17 44, 23 41, 29 36 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path
              d="M33 32 C40 18, 52 12, 58 16 C54 22, 54 27, 57 32 C52 34, 51 39, 54 44 C47 44, 41 41, 35 36 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path d="M10 19 L27 32 M54 19 L37 32 M11 31 L26 35 M53 31 L38 35" stroke={accGrad} strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="32" cy="34" r="4" fill={accGrad} stroke={INK} strokeWidth="1.4" />
          </g>
        );
      case 'sayap_api':
        return (
          <g>
            <path
              d="M31 34 C24 14, 10 8, 6 15 C11 20, 8 26, 5 33 C12 35, 11 43, 12 49 C19 46, 25 42, 30 37 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path
              d="M33 34 C40 14, 54 8, 58 15 C53 20, 56 26, 59 33 C52 35, 53 43, 52 49 C45 46, 39 42, 34 37 Z"
              fill={primGrad}
              stroke={INK}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path d="M29 34 C22 21, 14 18, 11 24 C17 27, 17 34, 15 41 C21 39, 26 37, 29 34 Z" fill={accGrad} />
            <path d="M35 34 C42 21, 50 18, 53 24 C47 27, 47 34, 49 41 C43 39, 38 37, 35 34 Z" fill={accGrad} />
            <circle cx="32" cy="35" r="4.5" fill="#FEF08A" stroke={GOLD_INK} strokeWidth="1.4" />
          </g>
        );
      case 'cincin_petir':
        return (
          <g>
            <circle cx="32" cy="32" r="21" fill="none" stroke={goldGrad} strokeWidth="4.2" />
            <circle cx="32" cy="32" r="21" fill="none" stroke={INK} strokeWidth="1.1" />
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const cx = 32 + Math.cos(rad) * 21;
              const cy = 32 + Math.sin(rad) * 21;
              return (
                <g key={deg}>
                  <circle cx={cx} cy={cy} r="5.5" fill={primGrad} stroke={INK} strokeWidth="1.4" />
                  <circle cx={cx} cy={cy} r="2.2" fill={accGrad} />
                </g>
              );
            })}
            <path d="M33 21 L27 33 H33 L30 44 L38 31 H32 Z" fill={accGrad} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        );
      case 'perisai_genbu':
        return (
          <g>
            <ellipse cx="32" cy="32" rx="19" ry="23" fill={primGrad} stroke={INK} strokeWidth="1.75" />
            <ellipse cx="32" cy="32" rx="14" ry="18" fill="none" stroke={goldGrad} strokeWidth="1.9" />
            <polygon points="32,18 41,25 41,39 32,46 23,39 23,25" fill={accGrad} stroke={INK} strokeWidth="1.4" />
            <path d="M32 18 V10 M41 25 L49 22 M41 39 L49 42 M32 46 V54 M23 39 L15 42 M23 25 L15 22" stroke={INK} strokeWidth="1.4" />
          </g>
        );
      case 'ekor_kitsune':
        return (
          <g>
            {[-42, -21, 0, 21, 42].map((ang) => (
              <g key={ang} transform={`rotate(${ang} 32 48)`}>
                <path
                  d="M32 48 C26 36, 25 22, 32 10 C39 22, 38 36, 32 48 Z"
                  fill={primGrad}
                  stroke={INK}
                  strokeWidth="1.45"
                />
                <path d="M32 12 C29 19, 30 25, 32 29 C34 25, 35 19, 32 12 Z" fill={accGrad} />
              </g>
            ))}
            <circle cx="32" cy="48" r="5" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.4" />
          </g>
        );
      case 'panji_shogun':
        return (
          <g>
            <rect x="19" y="8" width="4" height="49" rx="1.5" fill="#78350F" stroke={INK} strokeWidth="1.4" />
            <rect x="23" y="10" width="24" height="3.8" rx="1.2" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.2" />
            <path d="M23 13.8 H46 V46 L34.5 41 L23 46 Z" fill={primGrad} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="34.5" cy="27" r="6.5" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.3" />
            <path d="M34.5 22 L38 27 L34.5 32 L31 27 Z" fill={primGrad} />
          </g>
        );
      case 'rantai_jiwa':
        return (
          <g>
            <circle cx="32" cy="32" r="19" fill="none" stroke={accGrad} strokeWidth="3.2" strokeDasharray="6 4" />
            <circle cx="32" cy="32" r="19" fill="none" stroke={INK} strokeWidth="1" />
            <rect x="24" y="15" width="16" height="34" rx="2.5" fill="#FEF3C7" stroke={INK} strokeWidth="1.55" />
            <path d="M28 22 H36 M32 22 V42 M27 31 H37 M29 38 H35" stroke={primGrad} strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="15" cy="24" r="3.4" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.1" />
            <circle cx="49" cy="40" r="3.4" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.1" />
          </g>
        );
      case 'gulungan':
      default:
        return (
          <g transform="rotate(-38 32 32)">
            <rect x="10" y="21" width="44" height="22" rx="4" fill={primGrad} stroke={INK} strokeWidth="1.65" />
            <rect x="19" y="21" width="26" height="22" fill={accGrad} stroke={INK} strokeWidth="1.35" />
            <rect x="6" y="18.5" width="7" height="27" rx="3" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.4" />
            <rect x="51" y="18.5" width="7" height="27" rx="3" fill={goldGrad} stroke={GOLD_INK} strokeWidth="1.4" />
            <circle cx="32" cy="32" r="5" fill={primGrad} stroke={INK} strokeWidth="1.3" />
            <path d="M30 32 H34 M32 30 V34" stroke="#FEF9C3" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );
    }
  };

  const isGoldTier =
    equipment.bgTier === 'emas' ||
    equipment.source === 'boss' ||
    equipment.source === 'arena' ||
    enhanceTier.tier >= 1;

  const innerBevel =
    enhanceTier.tier >= 1 && enhanceTier.auraColor
      ? enhanceTier.auraColor
      : isGoldTier
      ? '#D97706'
      : equipment.source === 'kustom'
      ? '#0EA5E9'
      : '#2B6CB0';

  return (
    <div
      style={{
        width: size,
        height: size,
        background: isGoldTier
          ? 'radial-gradient(circle at 46% 38%, #FFFFFF 0%, #FFFBEB 46%, #FDE68A 100%)'
          : 'radial-gradient(circle at 46% 38%, #FFFFFF 0%, #EFF6FF 48%, #BFDBFE 100%)',
        boxShadow:
          enhanceTier.tier >= 1 && enhanceTier.auraColor
            ? `inset 0 0 0 2.5px ${innerBevel}, inset 0 2px 6px rgba(255,255,255,0.9), 0 0 10px ${enhanceTier.auraColor}55`
            : `inset 0 0 0 2.2px ${innerBevel}, inset 0 2px 5px rgba(255,255,255,0.85), 0 2px 4px rgba(15,10,8,0.45)`,
      }}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[9px] border-2 border-[#16100C] ${className}`}
      aria-hidden="true"
    >
      {/* Classic Ninja Saga top glossy sheen strip */}
      <div
        className="pointer-events-none absolute inset-x-0.5 top-0.5 h-[36%] rounded-t-[6px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0) 100%)',
        }}
      />

      {casIconUrl || (isWeaponSlot && weaponIconUrl) ? (
        <img
          src={casIconUrl ?? weaponIconUrl ?? ''}
          alt={equipment.name}
          referrerPolicy="no-referrer"
          draggable={false}
          className="relative z-[1] h-[90%] w-[90%] object-contain select-none"
          style={{
            filter:
              effectiveAura && isGoldTier
                ? `drop-shadow(0 1.5px 1.5px rgba(18,12,8,0.45)) drop-shadow(0 0 4px ${effectiveAura}66)`
                : 'drop-shadow(0 1.5px 1.5px rgba(18,12,8,0.45))',
          }}
        />
      ) : (
        <svg viewBox="0 0 64 64" className="relative z-[1] h-full w-full drop-shadow-[0_1.5px_1.5px_rgba(18,12,8,0.42)]">
          <defs>
            <radialGradient id={`eqglow_${uid}`} cx="50%" cy="46%" r="56%">
              <stop offset="0%" stopColor={effectiveAura ?? accent} stopOpacity={effectiveAura ? 0.28 : 0.14} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
            <pattern id={`wave_${uid}`} width="12" height="8" patternUnits="userSpaceOnUse">
              <path
                d="M0 8 A6 6 0 0 1 12 8 M-6 4 A6 6 0 0 1 6 4 M6 4 A6 6 0 0 1 18 4"
                fill="none"
                stroke="#B45309"
                strokeWidth="0.55"
                opacity="0.16"
              />
            </pattern>
            <linearGradient id={`metal_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#E2E8F0" />
              <stop offset="65%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id={`gold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="35%" stopColor="#FACC15" />
              <stop offset="72%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <linearGradient id={`prim_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={lightPrimary} />
              <stop offset="48%" stopColor={primary} />
              <stop offset="100%" stopColor={darkPrimary} />
            </linearGradient>
            <linearGradient id={`acc_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={lightAccent} />
              <stop offset="52%" stopColor={accent} />
              <stop offset="100%" stopColor={darkAccent} />
            </linearGradient>
          </defs>

          <rect width="64" height="64" fill={`url(#eqglow_${uid})`} />
          {isMastercraft && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M5 13 V5 H13 M51 5 H59 V13 M5 51 V59 H13 M51 59 H59 V51"
                stroke={enhanceTier.tier >= 1 ? frameBorderColor : '#D97706'}
                strokeWidth="1.7"
                strokeOpacity="0.85"
              />
            </g>
          )}

          {equipment.slot === 'senjata' && renderWeapon()}
          {equipment.slot === 'kepala' && renderHeadgear()}
          {equipment.slot === 'badan' && renderBody()}
          {equipment.slot === 'vambrace' && renderVambrace()}
          {equipment.slot === 'greaves' && renderGreaves()}
          {equipment.slot === 'aksesori' && renderAccessory()}

          {enhanceTier.tier >= 1 && (
            <line
              x1="8"
              y1="54"
              x2="54"
              y2="8"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              className="anim-blade-sheen"
              opacity="0.65"
            />
          )}
        </svg>
      )}

      {/* Classic Ninja Saga gold corner seal dot for rare/gold-tier items */}
      {isGoldTier && size >= 40 && (
        <span
          className="pointer-events-none absolute top-0.5 right-0.5 z-[2] flex h-3 w-3 items-center justify-center rounded-full border border-[#16100C] bg-[#FACC15] text-[7px] font-black text-[#451A03] shadow-sm"
        >
          ★
        </span>
      )}

      {plusLevel > 0 && (
        <span
          className="font-mono-num pointer-events-none absolute right-0.5 bottom-0.5 z-[2] rounded border border-[#16100C] px-1 py-[0.5px] text-[9px] leading-none font-black tracking-tight shadow-sm"
          style={{
            backgroundColor: '#16100CEB',
            color: enhanceTier.auraColor ?? '#FDE047',
          }}
        >
          +{plusLevel}
        </span>
      )}
    </div>
  );
};
