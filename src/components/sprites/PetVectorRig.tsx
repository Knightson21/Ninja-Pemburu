import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  getCachedPetMeshSync,
  loadCompiledPetMesh,
  renderSkinnedPetCanvas,
  resolvePetRigProfile,
  solvePetSkeletonPose,
  type CompiledPetMesh,
  type PetRigAnimState,
} from '../../game/skinnedPetMesh';
import type { PetVisualType } from '../../game/types';

export interface PetVectorRigProps {
  petId?: string;
  visualType: PetVisualType;
  spriteImageUrl: string;
  primaryColor: string;
  accentColor: string;
  evolved?: boolean;
  enhanceLevel?: number;
  facing?: 'right' | 'left';
  animState?: PetRigAnimState;
  size?: number;
  staticPreview?: boolean;
  hitFlash?: boolean;
  silhouetteMode?: boolean;
  drawGroundShadow?: boolean;
  className?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * 60 FPS Multi-Bone Skeletal Deformation Pet Renderer (Village Monster Style).
 * Powers ALL 9 Pets (5 Core Village Pets + 4 Classic Boss-Drop Pets) with continuous
 * rib breathing, articulated leg stride / avian wing flapping, tail whip waves,
 * dynamic attack pounces, and elemental evolution auras.
 */
export const PetVectorRig: React.FC<PetVectorRigProps> = ({
  petId,
  visualType,
  spriteImageUrl,
  primaryColor,
  accentColor,
  evolved = false,
  enhanceLevel = 0,
  facing = 'right',
  animState = 'idle',
  size = 112,
  staticPreview = false,
  hitFlash = false,
  silhouetteMode = false,
  drawGroundShadow = true,
  className = '',
}) => {
  const profile = useMemo(
    () => resolvePetRigProfile(petId, visualType, spriteImageUrl),
    [petId, visualType, spriteImageUrl]
  );
  const cacheKey = `${profile.key}|${spriteImageUrl}|${profile.removeWhiteBg ? 'wbg' : 'png'}`;

  const [mesh, setMesh] = useState<CompiledPetMesh | null>(() => getCachedPetMeshSync(cacheKey));
  const [failed, setFailed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animStateRef = useRef<PetRigAnimState>(animState);
  const actionStartMsRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : 0
  );
  const hitFlashRef = useRef<boolean>(hitFlash);
  const silhouetteRef = useRef<boolean>(silhouetteMode);
  const facingRef = useRef<'right' | 'left'>(facing);

  hitFlashRef.current = hitFlash;
  silhouetteRef.current = silhouetteMode;
  facingRef.current = facing;

  useEffect(() => {
    if (animStateRef.current !== animState) {
      animStateRef.current = animState;
      actionStartMsRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
  }, [animState]);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    const hit = getCachedPetMeshSync(cacheKey);
    if (hit) {
      setMesh(hit);
      return () => {
        alive = false;
      };
    }
    loadCompiledPetMesh(spriteImageUrl, profile).then((compiled) => {
      if (!alive) return;
      if (compiled) {
        setMesh(compiled);
      } else {
        setFailed(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [cacheKey, spriteImageUrl, profile]);

  const isAction = animState === 'attack' || animState === 'cast';
  const auraColor =
    enhanceLevel >= 10
      ? '#FACC15'
      : enhanceLevel >= 5
      ? '#C084FC'
      : enhanceLevel >= 1
      ? '#38BDF8'
      : accentColor;
  const showAura = Boolean((evolved || enhanceLevel > 0 || isAction) && animState !== 'dead');

  // 60 FPS continuous skeletal LBS mesh deformation loop
  useEffect(() => {
    if (!mesh) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr =
      typeof window !== 'undefined' ? Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)) : 2;
    const pixelW = Math.max(96, Math.round(size * dpr));
    const pixelH = Math.max(96, Math.round(size * dpr));
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }

    const drawFrame = (timeSec: number, actionSec: number) => {
      const pose = solvePetSkeletonPose(mesh, animStateRef.current, timeSec, actionSec);
      renderSkinnedPetCanvas(ctx, mesh, pose, pixelW, pixelH, {
        facing: facingRef.current,
        hitFlash: hitFlashRef.current,
        silhouetteMode: silhouetteRef.current,
        evolved,
        auraColor,
        drawGroundShadow,
      });
    };

    if (staticPreview || prefersReducedMotion()) {
      drawFrame(0, 0);
      return;
    }

    const originMs = performance.now();
    drawFrame(0, 0);

    let rafId = 0;
    const tick = (nowMs: number) => {
      const timeSec = Math.max(0, (nowMs - originMs) / 1000);
      const actionSec = Math.max(0, (nowMs - actionStartMsRef.current) / 1000);
      drawFrame(timeSec, actionSec);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [mesh, size, staticPreview, evolved, auraColor, facing, hitFlash, silhouetteMode, drawGroundShadow]);

  const filterCss =
    animState === 'hit'
      ? 'brightness(2.1) saturate(0.25)'
      : evolved
      ? `drop-shadow(0 0 7px ${auraColor}) drop-shadow(0 3px 5px rgba(0,0,0,0.42))`
      : 'drop-shadow(0 3px 5px rgba(0,0,0,0.42))';

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none pointer-events-none ${className}`}
      style={{ width: size, height: size }}
      data-pet-rig={profile.key}
      data-pet-locomotion={profile.locomotion}
      data-pet-anim={animState}
    >
      {/* Stage 2 Evolution / Bond Chakra Ring */}
      {showAura && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-full anim-chakra-glow"
            style={{
              background: `radial-gradient(circle at 50% 58%, ${auraColor}44 0%, ${auraColor}12 58%, transparent 78%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full border-2 border-dashed anim-chakra-glow"
            style={{
              width: Math.round(size * (evolved ? 0.84 : 0.74)),
              height: Math.max(12, Math.round(size * 0.15)),
              borderColor: auraColor,
              boxShadow: `0 0 11px ${auraColor}`,
              opacity: 0.78,
            }}
          />
        </>
      )}

      {mesh ? (
        <canvas
          ref={canvasRef}
          className="relative z-10 block h-full w-full"
          style={{
            filter: filterCss,
            willChange: 'transform',
          }}
        />
      ) : failed ? (
        <div
          className="relative z-10 flex h-[78%] w-[78%] items-center justify-center rounded-xl border border-[#8A653E]/60 bg-[#1B120C]/80 text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]"
          style={{ boxShadow: `0 0 10px ${primaryColor}55` }}
        >
          {visualType}
        </div>
      ) : (
        <div
          className="relative z-10 h-[70%] w-[70%] rounded-full opacity-25 animate-pulse"
          style={{
            background: `radial-gradient(circle, ${primaryColor} 0%, transparent 72%)`,
          }}
        />
      )}
    </div>
  );
};
