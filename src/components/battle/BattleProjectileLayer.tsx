import React, { useEffect, useState } from 'react';
import type { SkillAssetId } from '../../game/assetRegistry';
import type { JutsuCategory } from '../../game/types';
import { ChakraFocusRingSvg } from './HandSealCutInBox';
import { JutsuSpritesheetPlayer } from './JutsuSpritesheetPlayer';

export interface StageProjectileEvent {
  id: string;
  kind: 'projectile' | 'cast_seal' | 'sky_strike' | 'ground_eruption' | 'genjutsu_illusion';
  fromSide: 'pemain' | 'musuh';
  category: JutsuCategory;
  jutsuId?: string;
  skillAssetId?: SkillAssetId;
  durationMs: number;
  isAoe?: boolean;
}

const PROJ_COLORS: Record<JutsuCategory, { core: string; glow: string; ring: string }> = {
  api: { core: '#FEF08A', glow: '#F97316', ring: '#EA580C' },
  air: { core: '#E0F2FE', glow: '#38BDF8', ring: '#0284C7' },
  petir: { core: '#FFFFFF', glow: '#FACC15', ring: '#38BDF8' },
  angin: { core: '#ECFDF5', glow: '#34D399', ring: '#059669' },
  tanah: { core: '#FEF3C7', glow: '#D97706', ring: '#92400E' },
  taijutsu: { core: '#FFF1F2', glow: '#FB7185', ring: '#E11D48' },
  genjutsu: { core: '#FCE7F3', glow: '#C084FC', ring: '#E11D48' },
  bloodline: { core: '#FCE7F3', glow: '#C084FC', ring: '#9333EA' },
};

const StageEventNode: React.FC<{ item: StageProjectileEvent }> = ({ item }) => {
  const [progress, setProgress] = useState(0);
  const pal = PROJ_COLORS[item.category] ?? PROJ_COLORS.api;

  useEffect(() => {
    let rafId = 0;
    const startTs = performance.now();
    const dur = Math.max(180, item.durationMs);

    const step = (now: number) => {
      const elapsed = Math.max(0, now - startTs);
      const t = Math.min(1, elapsed / dur);
      setProgress(t);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [item.id, item.durationMs]);

  const targetLeft = item.fromSide === 'pemain' ? 76 : 24;
  const casterLeft = item.fromSide === 'pemain' ? 22 : 78;
  const facing: 'right' | 'left' = item.fromSide === 'pemain' ? 'right' : 'left';

  // 1. Hand-seal chakra focus ring + Frame 0 telegraph of the unique jutsu spritesheet
  if (item.kind === 'cast_seal') {
    const opacity = progress < 0.78 ? 0.96 : Math.max(0, (1 - progress) / 0.22);
    const sealScale = 0.72 + progress * 0.34;
    return (
      <div
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${casterLeft}%`, top: '56%', opacity }}
      >
        <div className="relative flex items-center justify-center">
          <ChakraFocusRingSvg accentColor={pal.glow} size={136} progress={progress} />
          {item.jutsuId && (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{ transform: `scale(${sealScale.toFixed(3)})`, opacity: 0.9 }}
            >
              <JutsuSpritesheetPlayer
                jutsuId={item.jutsuId}
                category={item.category}
                size={112}
                progress={0}
                startFrame={0}
                endFrame={0}
                facing={facing}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. Sky Strike: Unique 6-frame jutsu spritesheet descending from top onto target
  if (item.kind === 'sky_strike') {
    const drop = Math.min(1, progress * 1.45);
    const fade = progress > 0.78 ? Math.max(0, (1 - progress) / 0.22) : 1;
    const beamY = -14 + drop * 58;

    return (
      <div className="pointer-events-none absolute inset-0" style={{ opacity: fade }}>
        <div
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background: `linear-gradient(180deg, ${pal.ring}55 0%, transparent 100%)`,
          }}
        />
        <div
          className="absolute -translate-x-1/2"
          style={{
            left: `${targetLeft}%`,
            top: `${beamY}%`,
            width: item.isAoe ? 240 : 196,
            height: item.isAoe ? 240 : 196,
          }}
        >
          <div className="flex h-full w-full items-center justify-center">
            <JutsuSpritesheetPlayer
              jutsuId={item.jutsuId}
              category={item.category}
              size={item.isAoe ? 232 : 192}
              progress={progress}
              startFrame={0}
              endFrame={4}
              facing={facing}
            />
          </div>
        </div>
      </div>
    );
  }

  // 3. Ground Eruption: Unique 6-frame jutsu spritesheet rising from below target
  if (item.kind === 'ground_eruption') {
    const rise = Math.min(1, progress * 1.6);
    const fade = progress > 0.78 ? Math.max(0, (1 - progress) / 0.22) : 1;

    return (
      <div
        className="pointer-events-none absolute -translate-x-1/2"
        style={{
          left: `${targetLeft}%`,
          top: '56%',
          width: item.isAoe ? 244 : 196,
          height: item.isAoe ? 220 : 188,
          opacity: fade,
          transform: `translate(-50%, -44%) scaleY(${(0.45 + rise * 0.55).toFixed(3)})`,
          transformOrigin: 'center bottom',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-1/2 h-8 w-44 -translate-x-1/2 rounded-full blur-md"
          style={{ background: `radial-gradient(circle, ${pal.glow}AA 0%, transparent 72%)` }}
        />
        <div className="flex h-full w-full items-end justify-center">
          <JutsuSpritesheetPlayer
            jutsuId={item.jutsuId}
            category={item.category}
            size={item.isAoe ? 236 : 196}
            progress={progress}
            startFrame={0}
            endFrame={4}
            facing={facing}
          />
        </div>
      </div>
    );
  }

  // 4. Genjutsu Illusion: Atmospheric crimson-indigo dim + unique 6-frame illusion spritesheet
  if (item.kind === 'genjutsu_illusion') {
    const pulse = Math.sin(progress * Math.PI);

    return (
      <div
        className="pointer-events-none absolute inset-0"
        style={{ opacity: Math.min(1, pulse * 1.48) }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(88, 28, 135, 0.24) 0%, rgba(159, 18, 57, 0.44) 68%, rgba(9, 13, 22, 0.72) 100%)',
          }}
        />
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${targetLeft}%`,
            top: '50%',
            width: item.isAoe ? 248 : 216,
            height: item.isAoe ? 248 : 216,
          }}
        >
          <div className="flex h-full w-full items-center justify-center">
            <JutsuSpritesheetPlayer
              jutsuId={item.jutsuId}
              category={item.category}
              size={item.isAoe ? 242 : 208}
              progress={progress}
              startFrame={0}
              endFrame={4}
              facing={facing}
            />
          </div>
        </div>
      </div>
    );
  }

  // 5. Projectile: Unique 6-frame jutsu spritesheet flying smoothly from caster to target
  const eased = 1 - (1 - progress) * (1 - progress);
  const startX = item.fromSide === 'pemain' ? 23 : 77;
  const endX = item.fromSide === 'pemain' ? 76 : 24;
  const curX = startX + (endX - startX) * eased;
  const arcY = Math.sin(progress * Math.PI) * -5;
  const curY = 55 + arcY;
  const dir: 1 | -1 = item.fromSide === 'pemain' ? 1 : -1;
  const fadeOut = progress > 0.88 ? Math.max(0, (1 - progress) / 0.12) : 1;

  return (
    <div
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${curX.toFixed(2)}%`,
        top: `${curY.toFixed(2)}%`,
        opacity: fadeOut,
      }}
    >
      {/* Trailing Elemental Comet Tail */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 -translate-y-1/2 rounded-full blur-sm"
        style={{
          width: item.isAoe ? 148 : 116,
          height: item.isAoe ? 32 : 22,
          right: dir === 1 ? '44%' : undefined,
          left: dir === -1 ? '44%' : undefined,
          background:
            dir === 1
              ? `linear-gradient(90deg, transparent 0%, ${pal.ring}88 45%, ${pal.glow} 85%, ${pal.core} 100%)`
              : `linear-gradient(270deg, transparent 0%, ${pal.ring}88 45%, ${pal.glow} 85%, ${pal.core} 100%)`,
        }}
      />

      {/* Glowing Core Halo */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full blur-md"
        style={{
          background: `radial-gradient(circle, ${pal.core} 0%, ${pal.glow}BB 45%, transparent 74%)`,
        }}
      />

      <JutsuSpritesheetPlayer
        jutsuId={item.jutsuId}
        category={item.category}
        size={item.isAoe ? 182 : 154}
        progress={progress}
        startFrame={1}
        endFrame={3}
        facing={facing}
      />
    </div>
  );
};

interface BattleProjectileLayerProps {
  projectiles: StageProjectileEvent[];
}

export const BattleProjectileLayer: React.FC<BattleProjectileLayerProps> = ({ projectiles }) => {
  if (projectiles.length === 0) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {projectiles.map((item) => (
        <StageEventNode key={item.id} item={item} />
      ))}
    </div>
  );
};
