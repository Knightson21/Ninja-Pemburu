import React from 'react';
import { SKILL_ASSET_BY_ID, type SkillAssetId } from '../../game/assetRegistry';
import type { FloatingText, JutsuCategory, JutsuDeliveryMode, VfxEvent } from '../../game/types';
import { ParticleBurst, type SakugaThemeColor, Shockwave } from '../vfx/SakugaPrimitives';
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
 * Lightweight vector overlay reserved strictly for basic weapon slash & non-jutsu item heal.
 * Every jutsu & elemental skill renders its dedicated 6-frame Flash spritesheet instead.
 */
const BasicCombatStrokeSvg: React.FC<{
  category: 'slash' | 'heal';
  fromSide: 'pemain' | 'musuh';
}> = ({ category, fromSide }) => {
  const pal = LAYER_PALETTE[category];
  const flip = fromSide === 'musuh' ? 'scaleX(-1)' : undefined;

  return (
    <svg
      width="156"
      height="156"
      viewBox="0 0 156 156"
      className="relative"
      style={{ transform: flip }}
      aria-hidden="true"
    >
      {category === 'slash' ? (
        <g>
          <path
            d="M16 132 C46 72, 92 34, 142 18 C114 48, 72 86, 30 138 Z"
            fill={pal.primary}
            stroke={pal.ink}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M28 124 C56 76, 94 44, 134 26"
            stroke={pal.core}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M20 112 Q64 66 116 34"
            stroke={pal.secondary}
            strokeWidth="2.5"
            strokeDasharray="10 6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ) : (
        <g>
          <circle
            cx="78"
            cy="78"
            r="52"
            fill={pal.primary}
            opacity="0.26"
            stroke={pal.secondary}
            strokeWidth="3"
          />
          <rect
            x="68"
            y="38"
            width="20"
            height="80"
            rx="5"
            fill={pal.core}
            stroke={pal.primary}
            strokeWidth="3.5"
          />
          <rect
            x="38"
            y="68"
            width="80"
            height="20"
            rx="5"
            fill={pal.core}
            stroke={pal.primary}
            strokeWidth="3.5"
          />
        </g>
      )}
    </svg>
  );
};

/**
 * Battle Impact Explosion & Buff Aura Renderer.
 * All 59 jutsus and elemental skills play their bespoke 6-frame Flash spritesheet directly.
 */
export const VfxBurst: React.FC<VfxBurstProps> = ({
  category,
  eventKey,
  jutsuId,
  skillAssetId,
  fromSide = 'pemain',
  katakanaSfx,
}) => {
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

  return (
    <>
      <Shockwave waveKey={eventKey} theme={theme} size={category === 'slash' ? 104 : 164} />

      <ParticleBurst
        burstKey={eventKey}
        theme={theme}
        count={category === 'slash' ? 8 : 15}
        radius={category === 'slash' ? 58 : 88}
        duration={0.48}
      />

      <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 anim-vfx-burst">
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-full blur-md"
          style={{
            background: `radial-gradient(circle, ${pal.glow} 0%, transparent 70%)`,
          }}
        />
        {useJutsuSpritesheet ? (
          <JutsuSpritesheetPlayer
            jutsuId={jutsuId}
            category={sheetCategory}
            size={204}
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
          className="pointer-events-none absolute left-1/2 top-[12%] z-40 -translate-x-1/2 anim-float-damage"
        >
          <span
            className="inline-block -rotate-6 font-display text-2xl font-black italic tracking-tighter"
            style={{
              color:
                category === 'petir'
                  ? '#FEF08A'
                  : category === 'air'
                  ? '#7DD3FC'
                  : category === 'genjutsu'
                  ? '#F472B6'
                  : '#EF4444',
              textShadow:
                '2px 2px 0 #090D16, -2px -2px 0 #FFFFFF, 2px -2px 0 #FFFFFF, -2px 2px 0 #FFFFFF',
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
