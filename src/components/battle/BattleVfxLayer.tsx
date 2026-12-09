import React from 'react';
import { SKILL_ASSET_BY_ID, type SkillAssetId } from '../../game/assetRegistry';
import type { FloatingText, JutsuCategory, JutsuDeliveryMode, VfxEvent } from '../../game/types';
import { ParticleBurst, type SakugaThemeColor, Shockwave } from '../vfx/SakugaPrimitives';
import { useVfx } from '../vfx/VfxContext';
import { JutsuSpritesheetPlayer } from './JutsuSpritesheetPlayer';

interface VfxBurstProps {
  category: JutsuCategory | 'heal' | 'slash';
  eventKey: number;
  jutsuId?: string;
  skillAssetId?: SkillAssetId;
  deliveryMode?: JutsuDeliveryMode;
  fromSide?: 'pemain' | 'musuh';
  katakanaSfx?: string;
}

function mapCategoryToSakugaTheme(category: JutsuCategory | 'heal' | 'slash'): SakugaThemeColor {
  switch (category) {
    case 'api':
      return 'api';
    case 'air':
      return 'air';
    case 'petir':
      return 'petir';
    case 'angin':
    case 'heal':
      return 'angin';
    case 'tanah':
      return 'tanah';
    case 'genjutsu':
      return 'genjutsu';
    case 'bloodline':
      return 'bloodline';
    case 'taijutsu':
      return 'emas';
    default:
      return 'tinta';
  }
}

const LAYER_PALETTE: Record<
  JutsuCategory | 'heal' | 'slash',
  { glow: string; primary: string; secondary: string; core: string; ink: string }
> = {
  api: {
    glow: 'rgba(234, 88, 12, 0.55)',
    primary: '#EA580C',
    secondary: '#F97316',
    core: '#FEF08A',
    ink: '#1E1008',
  },
  air: {
    glow: 'rgba(2, 132, 199, 0.52)',
    primary: '#0284C7',
    secondary: '#38BDF8',
    core: '#E0F2FE',
    ink: '#081826',
  },
  petir: {
    glow: 'rgba(234, 179, 8, 0.58)',
    primary: '#EAB308',
    secondary: '#38BDF8',
    core: '#FFFFFF',
    ink: '#0B1120',
  },
  angin: {
    glow: 'rgba(16, 185, 129, 0.52)',
    primary: '#10B981',
    secondary: '#5EEAD4',
    core: '#ECFDF5',
    ink: '#062019',
  },
  tanah: {
    glow: 'rgba(180, 83, 9, 0.50)',
    primary: '#A16207',
    secondary: '#D97706',
    core: '#FEF3C7',
    ink: '#1C1308',
  },
  taijutsu: {
    glow: 'rgba(225, 29, 72, 0.54)',
    primary: '#E11D48',
    secondary: '#FB7185',
    core: '#FFF1F2',
    ink: '#1E0810',
  },
  genjutsu: {
    glow: 'rgba(168, 85, 247, 0.62)',
    primary: '#9333EA',
    secondary: '#F43F5E',
    core: '#FCE7F3',
    ink: '#160726',
  },
  bloodline: {
    glow: 'rgba(147, 51, 234, 0.58)',
    primary: '#9333EA',
    secondary: '#DC2626',
    core: '#FCE7F3',
    ink: '#14061E',
  },
  heal: {
    glow: 'rgba(22, 163, 74, 0.48)',
    primary: '#16A34A',
    secondary: '#4ADE80',
    core: '#DCFCE7',
    ink: '#052E16',
  },
  slash: {
    glow: 'rgba(226, 232, 240, 0.45)',
    primary: '#F8FAFC',
    secondary: '#94A3B8',
    core: '#FFFFFF',
    ink: '#0B1120',
  },
};

/**
 * Calligraphic Sumi-E overlay reserved strictly for basic weapon slash & non-jutsu item heal.
 * Every jutsu & elemental skill renders its dedicated 6-frame Sumi-E Painterly spritesheet instead.
 */
const BasicCombatStrokeSvg: React.FC<{
  category: 'slash' | 'heal';
  fromSide: 'pemain' | 'musuh';
}> = ({ category, fromSide }) => {
  const pal = LAYER_PALETTE[category];
  const flip = fromSide === 'musuh' ? 'scaleX(-1)' : undefined;

  return (
    <svg
      width="168"
      height="168"
      viewBox="0 0 168 168"
      className="relative overflow-visible"
      style={{ transform: flip }}
      aria-hidden="true"
    >
      {category === 'slash' ? (
        <g>
          {/* Tapered Sumi-E Dry-Brush Blade Crescent */}
          <path
            d="M14 142 C44 80, 96 34, 154 14 C122 50, 74 96, 34 150 C25 149, 19 146, 14 142 Z"
            fill="#100A16"
            opacity="0.92"
          />
          {/* Steel-Parchment Razor Edge */}
          <path
            d="M24 134 C54 80, 98 42, 144 22 C116 52, 74 90, 38 138 Z"
            fill="#FFF8E7"
          />
          {/* Kasure Dry-Brush Split Trailing Bristle */}
          <path
            d="M18 118 Q68 68 134 26"
            stroke="#100A16"
            strokeWidth="2.8"
            strokeDasharray="18 6 9 5"
            strokeLinecap="round"
            fill="none"
            opacity="0.78"
          />
          {/* Flung Shibuki Sumi-Ink Droplets */}
          <ellipse cx="142" cy="36" rx="5.5" ry="2.2" transform="rotate(-38 142 36)" fill="#100A16" />
          <ellipse cx="116" cy="24" rx="4" ry="1.8" transform="rotate(-44 116 24)" fill="#100A16" />
          <ellipse cx="62" cy="116" rx="4.6" ry="2" transform="rotate(-42 62 116)" fill="#100A16" />
          <circle cx="152" cy="28" r="2.2" fill="#FFF8E7" />
        </g>
      ) : (
        <g>
          {/* Sumi-E Enso Emerald Healing Brush Ring */}
          <path
            d="M84 22 C122 22, 148 52, 146 88 C144 124, 114 148, 78 146 C44 144, 20 116, 22 80 C24 52, 44 30, 70 24"
            fill="none"
            stroke="#100A16"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d="M86 25 C120 26, 144 54, 142 86 C140 120, 112 142, 80 141 C48 140, 26 114, 28 82"
            fill="none"
            stroke={pal.primary}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Sumi-E Botanical Lotus Petals */}
          <path
            d="M84 40 C98 62, 98 88, 84 112 C70 88, 70 62, 84 40 Z"
            fill={pal.core}
            stroke="#100A16"
            strokeWidth="2.8"
          />
          <path
            d="M84 110 C62 96, 48 80, 44 62 C64 68, 76 84, 84 110 Z"
            fill={pal.secondary}
            stroke="#100A16"
            strokeWidth="2.5"
          />
          <path
            d="M84 110 C106 96, 120 80, 124 62 C104 68, 92 84, 84 110 Z"
            fill={pal.secondary}
            stroke="#100A16"
            strokeWidth="2.5"
          />
          <circle cx="84" cy="84" r="6" fill="#FFF8E7" stroke="#100A16" strokeWidth="2.2" />
        </g>
      )}
    </svg>
  );
};

/**
 * Battle Impact Explosion & Buff Aura Renderer.
 * All 59 jutsus and elemental skills play their bespoke 6-frame Sumi-E Painterly spritesheet directly.
 */
export const VfxBurst: React.FC<VfxBurstProps> = ({
  category,
  eventKey,
  jutsuId,
  skillAssetId,
  fromSide = 'pemain',
  katakanaSfx,
}) => {
  const { effectiveQuality } = useVfx();
  const pal = LAYER_PALETTE[category] ?? LAYER_PALETTE.slash;
  const theme = mapCategoryToSakugaTheme(category);
  const resolvedKatakana =
    katakanaSfx ??
    (skillAssetId ? SKILL_ASSET_BY_ID[skillAssetId]?.katakanaSfx : undefined) ??
    (category === 'slash'
      ? 'シャッ'
      : category === 'heal'
      ? undefined
      : category === 'genjutsu'
      ? 'ギラッ'
      : 'ゴッ');

  const useJutsuSpritesheet = Boolean(jutsuId) || (category !== 'slash' && category !== 'heal');
  const isSupportJutsu = Boolean(jutsuId) && category === 'heal';
  const sheetCategory: JutsuCategory =
    category === 'heal' || category === 'slash' ? 'taijutsu' : category;
  const particleCount =
    effectiveQuality === 'ringan'
      ? category === 'slash'
        ? 5
        : 8
      : category === 'slash'
      ? 9
      : 16;

  return (
    <>
      {effectiveQuality === 'penuh' && (
        <Shockwave waveKey={eventKey} theme={theme} size={category === 'slash' ? 112 : 172} />
      )}

      {effectiveQuality !== 'nonaktif' && (
        <ParticleBurst
          burstKey={eventKey}
          theme={theme}
          count={particleCount}
          radius={category === 'slash' ? 62 : 94}
          duration={0.48}
        />
      )}

      <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 anim-vfx-burst">
        {/* Subtle Grounded Sumi-Ink & Mineral Wash Halo (Zero Neon Plastic Blur) */}
        <div
          aria-hidden="true"
          className="absolute -inset-4 rounded-full"
          style={{
            background: `radial-gradient(circle, rgba(16,10,22,0.34) 0%, ${pal.glow} 42%, transparent 72%)`,
          }}
        />
        {useJutsuSpritesheet ? (
          <JutsuSpritesheetPlayer
            jutsuId={jutsuId}
            category={sheetCategory}
            size={212}
            startFrame={isSupportJutsu ? 1 : 3}
            endFrame={5}
            fps={11}
            facing={fromSide === 'musuh' ? 'left' : 'right'}
            className="relative"
          />
        ) : (
          <BasicCombatStrokeSvg
            category={category === 'heal' ? 'heal' : 'slash'}
            fromSide={fromSide}
          />
        )}
      </div>

      {resolvedKatakana && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[11%] z-40 -translate-x-1/2 anim-float-damage"
        >
          <span
            className="inline-block -rotate-6 font-display text-2xl font-black italic tracking-tighter"
            style={{
              color: '#FFF8E7',
              textShadow: `3px 3px 0 #100A16, -2px -2px 0 #100A16, 2px -2px 0 #100A16, -2px 2px 0 #100A16, 0 0 8px ${pal.primary}`,
            }}
          >
            {resolvedKatakana}
          </span>
        </div>
      )}
    </>
  );
};

interface UnitOverlayProps {
  unitUid: string;
  floats: FloatingText[];
  vfxList: VfxEvent[];
}

export const UnitBattleEffects: React.FC<UnitOverlayProps> = ({ unitUid, floats, vfxList }) => {
  const unitFloats = floats.filter((f) => f.targetUid === unitUid);
  const unitVfx = vfxList.filter((v) => v.targetUid === unitUid);

  return (
    <>
      {unitVfx.map((v, idx) => (
        <VfxBurst
          key={v.id}
          category={v.category}
          eventKey={idx + v.id.length}
          jutsuId={v.jutsuId}
          skillAssetId={v.skillAssetId}
          deliveryMode={v.deliveryMode}
          fromSide={v.fromSide}
          katakanaSfx={v.katakanaSfx}
        />
      ))}
      {unitFloats.map((f, idx) => {
        const toneClass =
          f.tone === 'crit'
            ? 'text-2xl text-[#FEF08A] drop-shadow-[0_2px_0_#991B1B]'
            : f.tone === 'damage'
            ? 'text-xl text-[#FECACA] drop-shadow-[0_2px_0_#450A0A]'
            : f.tone === 'heal'
            ? 'text-lg text-[#86EFAC] drop-shadow-[0_2px_0_#14532D]'
            : f.tone === 'cp'
            ? 'text-base text-[#93C5FD] drop-shadow-[0_2px_0_#1E3A8A]'
            : f.tone === 'dodge'
            ? 'text-base text-[#E2E8F0] drop-shadow-[0_2px_0_#0F172A]'
            : 'text-sm text-[#FDE68A] drop-shadow-[0_2px_0_#090D16]';

        return (
          <div
            key={f.id}
            style={{ top: `${18 - idx * 14}%` }}
            className={`pointer-events-none absolute left-1/2 z-40 whitespace-nowrap font-display font-extrabold tracking-tight anim-float-damage ${toneClass}`}
          >
            {f.text}
          </div>
        );
      })}
    </>
  );
};
