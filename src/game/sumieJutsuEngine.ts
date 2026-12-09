import vfxFireUrl from '../assets/images/vfx_sumie_fire_1796693299383.jpg';
import vfxWaterUrl from '../assets/images/vfx_sumie_water_1796693299736.jpg';
import vfxLightningUrl from '../assets/images/vfx_sumie_lightning_1796693307294.jpg';
import vfxWindUrl from '../assets/images/vfx_sumie_wind_1796693300742.jpg';
import vfxEarthUrl from '../assets/images/vfx_sumie_earth_1796693310428.jpg';
import vfxInkUrl from '../assets/images/vfx_sumie_ink_genjutsu_1796693301061.jpg';
import type { JutsuSpritesheetSpec, JutsuVisualArchetype } from './jutsuSpritesheetAtlas';

/**
 * ============================================================================
 * SUMI-E UKIYO-E PAINTERLY JUTSU ENGINE
 * ============================================================================
 * Replaces all legacy Flash/cartoon jutsu vector effects across ALL 59 catalog
 * jutsus with authentic museum-grade Japanese sumi-e / ukiyo-e brushwork plates,
 * calligraphic kasure dry-brush strokes, shibuki ink splatters, enso circles,
 * and traditional crimson/ink kanji stamps — matching our characters, pets,
 * and original village monsters seamlessly.
 */

export type SumieVfxPlateId = 'fire' | 'water' | 'lightning' | 'wind' | 'earth' | 'ink';

type SumieJutsuMotionKind =
  | 'vortex_spin'
  | 'dragon_surge'
  | 'slash_barrage'
  | 'sky_descend'
  | 'earth_eruption'
  | 'barrier_lotus'
  | 'genjutsu_bind'
  | 'orb_comet';

const PLATE_URLS: Record<SumieVfxPlateId, string> = {
  fire: vfxFireUrl,
  water: vfxWaterUrl,
  lightning: vfxLightningUrl,
  wind: vfxWindUrl,
  earth: vfxEarthUrl,
  ink: vfxInkUrl,
};

const SUMI_INK = '#100A16';
const WASHI_PARCHMENT = '#FFF8E7';
const HANKO_RED = '#B91C1C';

const plateCanvasCache = new Map<SumieVfxPlateId, HTMLCanvasElement>();
const readyListeners = new Set<() => void>();
let platesPrewarmStarted = false;
let plateVersion = 0;

function notifySumiePlatesReady(): void {
  plateVersion += 1;
  readyListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore individual subscriber failures
    }
  });
}

export function getSumieJutsuPlateVersion(): number {
  return plateVersion;
}

export function subscribeSumieJutsuReady(cb: () => void): () => void {
  readyListeners.add(cb);
  return () => {
    readyListeners.delete(cb);
  };
}

/**
 * Extracts crisp alpha transparency from pure studio-white (#FFFFFF) brushwork plates,
 * preserving deep sumi ink outlines and rich ukiyo-e mineral pigments with zero white halos.
 */
function extractSumiePlateCanvas(img: HTMLImageElement): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, size, size);
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;

    // Pure white studio ground -> fully transparent
    if (lum > 236 && sat < 22) {
      data[i + 3] = 0;
      continue;
    }

    // Soft feather transition on parchment/off-white edge pixels
    if (lum > 196 && sat < 42) {
      const fade = Math.max(0, Math.min(1, (236 - lum) / 40));
      const satBoost = Math.min(1, sat / 38);
      const alphaNorm = Math.max(fade * fade, satBoost * 0.85);
      data[i + 3] = Math.round(alphaNorm * 255);

      // Gently pull bright edge pixels away from white paper so no milky rim shows on dark stages
      if (alphaNorm > 0.05 && alphaNorm < 0.92) {
        const darken = 0.82 + 0.18 * alphaNorm;
        data[i] = Math.round(r * darken);
        data[i + 1] = Math.round(g * darken);
        data[i + 2] = Math.round(b * darken);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function prewarmSumieJutsuPlates(): void {
  if (platesPrewarmStarted || typeof Image === 'undefined') return;
  platesPrewarmStarted = true;

  (Object.keys(PLATE_URLS) as SumieVfxPlateId[]).forEach((id) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const extracted = extractSumiePlateCanvas(img);
      if (extracted) {
        plateCanvasCache.set(id, extracted);
        notifySumiePlatesReady();
      }
    };
    img.src = PLATE_URLS[id];
  });
}

// Kick off background decode immediately on client module load
if (typeof window !== 'undefined') {
  prewarmSumieJutsuPlates();
}

function resolvePlateId(spec: JutsuSpritesheetSpec): SumieVfxPlateId {
  switch (spec.archetype) {
    case 'amaterasu_black_flame':
    case 'blood_moon_tsukuyomi':
    case 'crimson_tsukuyomi_moon':
    case 'shadow_crow_flock':
    case 'shattered_mirror_bind':
    case 'hypnotic_eye_spiral':
    case 'kin_puppet_strings':
    case 'black_panther_roar':
    case 'dark_lightning_wave':
    case 'shadow_clone_combo':
    case 'yinyang_seal':
      return 'ink';
    case 'ice_water_prison':
    case 'ice_crystal_mirrors':
    case 'arctic_blizzard_storm':
    case 'water_whip_lash':
    case 'healing_dew_lotus':
    case 'water_barrier_dome':
    case 'ocean_shark_missile':
    case 'tsunami_dragon_wave':
    case 'grand_ocean_blessing':
    case 'kin_dragon_tsunami':
      return 'water';
    case 'lightning_needle_spark':
    case 'thunder_spear_lance':
    case 'lightning_chain_bind':
    case 'thousand_bird_chidori':
    case 'sky_thunder_bolt':
    case 'heaven_thunder_storm':
    case 'raijin_spirit_drums':
    case 'kirin_thunder_dragon':
    case 'kin_flash_battojutsu':
    case 'kin_ancient_spirit_wave':
    case 'chakra_speed_surge':
      return 'lightning';
    case 'leaf_kick_whirl':
    case 'wind_crescent_blade':
    case 'twin_leaf_vortex':
    case 'rasen_wind_shuriken':
    case 'giant_twin_tornado':
    case 'gale_multi_slash':
    case 'storm_deflect_dome':
    case 'garuda_sky_rend':
    case 'poison_needle_rain':
      return 'wind';
    case 'stone_pillar_rise':
    case 'iron_rock_fortress':
    case 'giant_golem_fist':
    case 'mud_golem_dragon':
    case 'earthquake_fissure':
    case 'ancient_meteor_fall':
    case 'golden_sand_coffin':
    case 'desert_sand_tsunami':
    case 'kin_grand_yinyang':
      return 'earth';
    case 'fireball_orb':
    case 'phoenix_triple_blossom':
    case 'blazing_fire_wheel':
    case 'flame_dragon_coil':
    case 'phoenix_wing_spread':
    case 'hellfire_pillar_storm':
    case 'twin_solar_flare':
    case 'red_chakra_dome':
    case 'kin_immortal_phoenix':
      return 'fire';
  }
  switch (spec.category) {
    case 'api':
      return 'fire';
    case 'air':
      return 'water';
    case 'petir':
      return 'lightning';
    case 'angin':
      return 'wind';
    case 'tanah':
      return 'earth';
    default:
      return 'ink';
  }
}

function resolveMotionKind(archetype: JutsuVisualArchetype): SumieJutsuMotionKind {
  switch (archetype) {
    case 'leaf_kick_whirl':
    case 'blazing_fire_wheel':
    case 'twin_leaf_vortex':
    case 'rasen_wind_shuriken':
    case 'giant_twin_tornado':
    case 'yinyang_seal':
    case 'kin_grand_yinyang':
    case 'hypnotic_eye_spiral':
    case 'raijin_spirit_drums':
      return 'vortex_spin';

    case 'flame_dragon_coil':
    case 'phoenix_wing_spread':
    case 'tsunami_dragon_wave':
    case 'kirin_thunder_dragon':
    case 'mud_golem_dragon':
    case 'black_panther_roar':
    case 'kin_immortal_phoenix':
    case 'kin_dragon_tsunami':
    case 'ocean_shark_missile':
    case 'desert_sand_tsunami':
      return 'dragon_surge';

    case 'shadow_clone_combo':
    case 'water_whip_lash':
    case 'wind_crescent_blade':
    case 'gale_multi_slash':
    case 'garuda_sky_rend':
    case 'kin_flash_battojutsu':
    case 'thunder_spear_lance':
    case 'poison_needle_rain':
    case 'lightning_needle_spark':
      return 'slash_barrage';

    case 'hellfire_pillar_storm':
    case 'sky_thunder_bolt':
    case 'heaven_thunder_storm':
    case 'ancient_meteor_fall':
    case 'arctic_blizzard_storm':
    case 'twin_solar_flare':
      return 'sky_descend';

    case 'stone_pillar_rise':
    case 'giant_golem_fist':
    case 'earthquake_fissure':
    case 'golden_sand_coffin':
    case 'amaterasu_black_flame':
      return 'earth_eruption';

    case 'red_chakra_dome':
    case 'healing_dew_lotus':
    case 'water_barrier_dome':
    case 'grand_ocean_blessing':
    case 'storm_deflect_dome':
    case 'iron_rock_fortress':
    case 'chakra_speed_surge':
      return 'barrier_lotus';

    case 'shadow_crow_flock':
    case 'shattered_mirror_bind':
    case 'crimson_tsukuyomi_moon':
    case 'blood_moon_tsukuyomi':
    case 'ice_water_prison':
    case 'lightning_chain_bind':
    case 'ice_crystal_mirrors':
    case 'kin_puppet_strings':
    case 'dark_lightning_wave':
      return 'genjutsu_bind';

    default:
      return 'orb_comet';
  }
}

function seededRand(seed: number, idx: number): number {
  const x = Math.sin(seed * 12.9898 + idx * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Draws a tapered calligraphic Enso (brush circle) with organic thick-to-thin ink weight.
 */
function drawSumieEnsoArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startA: number,
  sweepA: number,
  maxWidth: number,
  color: string,
  alpha: number,
  kasureStreak = true
): void {
  const steps = 22;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + sweepA * t;
    const pressure = Math.sin(t * Math.PI) ** 0.65 * (0.85 + 0.15 * Math.sin(t * Math.PI * 3));
    const rOut = radius + maxWidth * 0.55 * pressure;
    const x = cx + Math.cos(a) * rOut;
    const y = cy + Math.sin(a) * rOut;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const a = startA + sweepA * t;
    const pressure = Math.sin(t * Math.PI) ** 0.8;
    const rIn = Math.max(2, radius - maxWidth * 0.45 * pressure);
    const x = cx + Math.cos(a) * rIn;
    const y = cy + Math.sin(a) * rIn;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  if (kasureStreak) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.1, maxWidth * 0.16);
    ctx.globalAlpha = alpha * 0.62;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + maxWidth * 0.62, startA + sweepA * 0.16, startA + sweepA * 0.88);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a crisp tapered calligraphic blade/whip brush stroke between two points with quadratic bend.
 */
function drawKasureBrushStroke(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  width: number,
  color: string,
  alpha: number
): void {
  const steps = 14;
  const leftPts: Array<[number, number]> = [];
  const rightPts: Array<[number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    const tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
    const ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    const half = width * 0.5 * Math.sin(t * Math.PI) ** 0.72;
    leftPts.push([px + nx * half, py + ny * half]);
    rightPts.push([px - nx * half, py - ny * half]);
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i < leftPts.length; i++) {
    ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  }
  for (let i = rightPts.length - 1; i >= 0; i--) {
    ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws authentic Japanese shibuki ink splatter droplets radiating around impact/motion center.
 */
function drawShibukiSplatters(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  count: number,
  seed: number,
  frameIdx: number,
  primaryColor: string,
  accentColor: string,
  alpha: number
): void {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const baseAngle = (Math.PI * 2 * i) / count + seededRand(seed, i + 7) * 0.75 + frameIdx * 0.24;
    const dist = radius * (0.45 + seededRand(seed, i + 31) * 0.72) + frameIdx * 4.5;
    const px = cx + Math.cos(baseAngle) * dist;
    const py = cy + Math.sin(baseAngle) * dist;
    const r = 1.6 + seededRand(seed, i + 59) * 3.8;
    const stretch = 1.2 + seededRand(seed, i + 83) * 1.6;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(baseAngle);
    ctx.globalAlpha = alpha * (0.55 + seededRand(seed, i + 101) * 0.45);
    ctx.fillStyle = i % 3 === 0 ? SUMI_INK : i % 3 === 1 ? primaryColor : accentColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * stretch, r * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draws a subtle calligraphic Kanji hanko/brush stamp anchored to telegraph & peak frames.
 */
function drawSumieKanjiCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  kanji: string,
  scale: number,
  alpha: number,
  isCrimsonStamp: boolean
): void {
  if (!kanji || alpha <= 0.04) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  if (isCrimsonStamp) {
    // Traditional vermilion hanko seal square with distressed brush border
    ctx.fillStyle = HANKO_RED;
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-17, -17, 34, 34, 4);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 22px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = WASHI_PARCHMENT;
    ctx.fillText(kanji, 0, 1.5);
  } else {
    ctx.font = '900 34px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = WASHI_PARCHMENT;
    ctx.strokeText(kanji, 0, 1);
    ctx.fillStyle = SUMI_INK;
    ctx.fillText(kanji, 0, 1);
  }
  ctx.restore();
}

/**
 * Draws the transparent painted sumi-e brushwork plate (or rich calligraphic fallback while loading)
 * with frame-specific scale, rotation, directional skew, and elemental tint glaze.
 */
function drawPaintedSumiePlate(
  ctx: CanvasRenderingContext2D,
  plateId: SumieVfxPlateId,
  spec: JutsuSpritesheetSpec,
  cx: number,
  cy: number,
  drawSize: number,
  rotRad: number,
  scaleX: number,
  scaleY: number,
  alpha: number
): void {
  const plate = plateCanvasCache.get(plateId);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);
  ctx.scale(scaleX, scaleY);
  ctx.globalAlpha = alpha;

  if (plate) {
    const half = drawSize * 0.5;
    ctx.drawImage(plate, -half, -half, drawSize, drawSize);

    // Subtle mineral-pigment accent glaze to distinguish jutsus sharing the same elemental plate
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = alpha * 0.16;
    ctx.fillStyle = spec.mid;
    ctx.fillRect(-half, -half, drawSize, drawSize);
  } else {
    // Instant synchronous calligraphic brushwork fallback before ~20ms plate decode completes
    const r = drawSize * 0.34;
    drawSumieEnsoArc(ctx, 0, 0, r, -0.4, Math.PI * 1.68, 18, SUMI_INK, alpha * 0.9);
    drawSumieEnsoArc(ctx, 0, 0, r * 0.84, 0.2, Math.PI * 1.45, 11, spec.mid, alpha * 0.85, false);
    drawSumieEnsoArc(ctx, 0, 0, r * 0.62, -0.9, Math.PI * 1.2, 6, spec.core, alpha * 0.8, false);
  }

  ctx.restore();
}

/**
 * Main 6-frame Sumi-E Ukiyo-E Painterly Jutsu Frame Renderer.
 * Called for ALL 59 jutsus across Battle Projectiles, Battle Impacts, Cast Telegraphs, and Academy Previews.
 */
export function paintSumieJutsuFrame(
  ctx: CanvasRenderingContext2D,
  frameIdx: number,
  spec: JutsuSpritesheetSpec,
  size = 192
): void {
  const cx = size * 0.5;
  const cy = size * 0.5;
  const plateId = resolvePlateId(spec);
  const motion = resolveMotionKind(spec.archetype);
  const f = Math.max(0, Math.min(5, frameIdx));
  const seedAngle = (seededRand(spec.seed, 1) - 0.5) * 0.48;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft parchment/ink mineral wash core (never plastic neon blur!)
  const washR = [44, 62, 74, 84, 88, 66][f];
  const washAlpha = [0.22, 0.3, 0.36, 0.42, 0.28, 0.14][f];
  const washGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, washR);
  washGrad.addColorStop(0, spec.core);
  washGrad.addColorStop(0.55, spec.mid);
  washGrad.addColorStop(1, 'rgba(16, 10, 22, 0)');
  ctx.save();
  ctx.globalAlpha = washAlpha;
  ctx.fillStyle = washGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, washR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ============================================================================
  // CHOREOGRAPHY BY ARCHETYPE FAMILY (6-Frame Anime Pacing: Segel -> Ledak -> Sisa)
  // ============================================================================

  if (motion === 'vortex_spin') {
    const spin = f * 0.72 + seedAngle;
    const plateSize = [96, 134, 160, 178, 166, 128][f];
    const plateAlpha = [0.68, 0.92, 0.98, 1.0, 0.84, 0.48][f];

    // Outer double calligraphic Enso vortex
    drawSumieEnsoArc(ctx, cx, cy, 34 + f * 9, spin, Math.PI * 1.55, 11 - f * 0.8, SUMI_INK, 0.86 - f * 0.08);
    drawSumieEnsoArc(ctx, cx, cy, 28 + f * 7.5, -spin * 1.25, Math.PI * 1.35, 7, spec.mid, 0.82 - f * 0.09);

    drawPaintedSumiePlate(ctx, plateId, spec, cx, cy, plateSize, spin, 1, 1, plateAlpha);

    // Spiraling dry-brush blades
    for (let i = 0; i < 3; i++) {
      const a = spin + (Math.PI * 2 * i) / 3;
      const r1 = 18 + f * 6;
      const r2 = 52 + f * 7;
      drawKasureBrushStroke(
        ctx,
        cx + Math.cos(a) * r1,
        cy + Math.sin(a) * r1,
        cx + Math.cos(a + 0.65) * ((r1 + r2) * 0.62),
        cy + Math.sin(a + 0.65) * ((r1 + r2) * 0.62),
        cx + Math.cos(a + 1.15) * r2,
        cy + Math.sin(a + 1.15) * r2,
        f >= 4 ? 6 : 10,
        i === 0 ? WASHI_PARCHMENT : SUMI_INK,
        0.78 - f * 0.08
      );
    }

    drawShibukiSplatters(ctx, cx, cy, 42 + f * 7, 10 + f * 2, spec.seed, f, spec.outer, spec.accent, 0.85 - f * 0.08);
  } else if (motion === 'dragon_surge') {
    const lungeX = [-26, -10, 8, 16, 6, -4][f];
    const waveY = Math.sin(f * 1.15 + spec.seed) * 10;
    const plateSize = [110, 146, 174, 188, 170, 132][f];
    const plateAlpha = [0.72, 0.94, 1.0, 1.0, 0.82, 0.45][f];

    // Undulating dragon-spine dry-brush ink wake sweeping from left to right
    drawKasureBrushStroke(
      ctx,
      16,
      cy + 28 - f * 4,
      cx - 10,
      cy - 34 + waveY,
      size - 16,
      cy - 6 + waveY * 0.5,
      20 - f * 1.8,
      SUMI_INK,
      0.88 - f * 0.09
    );
    drawKasureBrushStroke(
      ctx,
      22,
      cy + 22 - f * 3,
      cx - 4,
      cy - 24 + waveY,
      size - 20,
      cy - 4 + waveY * 0.5,
      11,
      spec.mid,
      0.86 - f * 0.1
    );

    drawPaintedSumiePlate(
      ctx,
      plateId,
      spec,
      cx + lungeX,
      cy + waveY * 0.4,
      plateSize,
      seedAngle * 0.4 + (f - 2) * 0.08,
      1.12,
      0.92,
      plateAlpha
    );

    // Impact Enso roar ring on peak frames 3-4
    if (f >= 3) {
      drawSumieEnsoArc(ctx, cx + 10, cy, 46 + (f - 3) * 18, -0.8, Math.PI * 1.65, 10, SUMI_INK, 0.78 - (f - 3) * 0.22);
    }
    drawShibukiSplatters(ctx, cx + lungeX * 0.5, cy, 46 + f * 6, 11 + f * 2, spec.seed, f, spec.outer, spec.core, 0.86 - f * 0.08);
  } else if (motion === 'slash_barrage') {
    const slashCount = f === 0 ? 1 : f <= 2 ? 2 : f <= 4 ? 3 : 2;
    const plateSize = [94, 132, 158, 174, 162, 118][f];
    const plateAlpha = [0.64, 0.88, 0.96, 1.0, 0.78, 0.42][f];

    drawPaintedSumiePlate(
      ctx,
      plateId,
      spec,
      cx + (f - 2) * 5,
      cy,
      plateSize,
      -0.35 + f * 0.14 + seedAngle,
      1.14,
      0.86,
      plateAlpha
    );

    // Crisscrossing Kimetsu-style calligraphic dry-brush katana arcs
    for (let s = 0; s < slashCount; s++) {
      const a = -0.62 + s * 0.78 + (f % 2 === 0 ? 0.12 : -0.18) + seedAngle;
      const r = 74 + s * 6;
      const x0 = cx - Math.cos(a) * r;
      const y0 = cy - Math.sin(a) * r;
      const x1 = cx + Math.cos(a) * r;
      const y1 = cy + Math.sin(a) * r;
      const bendX = cx + Math.cos(a + Math.PI * 0.5) * (24 + s * 8);
      const bendY = cy + Math.sin(a + Math.PI * 0.5) * (24 + s * 8);

      drawKasureBrushStroke(ctx, x0, y0, bendX, bendY, x1, y1, 16 - s * 2, SUMI_INK, 0.92 - f * 0.08);
      drawKasureBrushStroke(ctx, x0 + 2, y0 + 2, bendX, bendY, x1 - 2, y1 - 2, 8 - s, spec.mid, 0.9 - f * 0.09);
      drawKasureBrushStroke(ctx, x0 + 6, y0 + 4, bendX, bendY, x1 - 6, y1 - 4, 3.2, WASHI_PARCHMENT, 0.88 - f * 0.1);
    }

    drawShibukiSplatters(ctx, cx, cy, 48 + f * 7, 12 + f * 2, spec.seed, f, spec.outer, spec.accent, 0.88 - f * 0.09);
  } else if (motion === 'sky_descend') {
    const dropY = [-44, -22, -4, 10, 14, 16][f];
    const plateSize = [106, 138, 168, 184, 174, 130][f];
    const plateAlpha = [0.7, 0.92, 1.0, 1.0, 0.82, 0.44][f];

    // Vertical descending calligraphic thunder/fire pillar strokes
    for (let k = -1; k <= 1; k++) {
      const ox = k * 24 + (seededRand(spec.seed, k + 10) - 0.5) * 10;
      drawKasureBrushStroke(
        ctx,
        cx + ox - 8,
        8,
        cx + ox + (k % 2 === 0 ? 14 : -14),
        cy + dropY * 0.4,
        cx + ox + 4,
        Math.min(size - 14, cy + 54 + dropY),
        k === 0 ? 18 : 10,
        k === 0 ? SUMI_INK : spec.outer,
        0.88 - f * 0.08
      );
      if (k === 0) {
        drawKasureBrushStroke(
          ctx,
          cx + ox - 4,
          12,
          cx + ox + 10,
          cy + dropY * 0.4,
          cx + ox + 2,
          Math.min(size - 16, cy + 50 + dropY),
          6.5,
          spec.core,
          0.9 - f * 0.1
        );
      }
    }

    drawPaintedSumiePlate(ctx, plateId, spec, cx, cy + dropY * 0.65, plateSize, seedAngle * 0.4, 0.94, 1.14, plateAlpha);

    // Ground impact brush ring on frames 3-5
    if (f >= 2) {
      ctx.save();
      ctx.translate(cx, size - 34);
      ctx.scale(1.35, 0.42);
      drawSumieEnsoArc(ctx, 0, 0, 34 + (f - 2) * 15, -0.3, Math.PI * 1.82, 12, SUMI_INK, 0.85 - (f - 2) * 0.18);
      drawSumieEnsoArc(ctx, 0, 0, 28 + (f - 2) * 13, 0.4, Math.PI * 1.55, 6, spec.accent, 0.8 - (f - 2) * 0.18, false);
      ctx.restore();
    }

    drawShibukiSplatters(ctx, cx, cy + 16, 44 + f * 7, 10 + f * 2, spec.seed, f, spec.outer, spec.accent, 0.84 - f * 0.08);
  } else if (motion === 'earth_eruption') {
    const riseY = [34, 18, 2, -8, -4, 4][f];
    const plateSize = [104, 142, 172, 188, 172, 134][f];
    const plateAlpha = [0.74, 0.94, 1.0, 1.0, 0.84, 0.48][f];

    // Ground tectonic ink fracture base
    ctx.save();
    ctx.translate(cx, size - 26);
    ctx.scale(1.4, 0.38);
    drawSumieEnsoArc(ctx, 0, 0, 32 + f * 8, 0.1, Math.PI * 1.85, 13, SUMI_INK, 0.88 - f * 0.09);
    ctx.restore();

    // Upward erupting brush monoliths
    for (let k = -1; k <= 1; k++) {
      const ox = k * 28;
      drawKasureBrushStroke(
        ctx,
        cx + ox,
        size - 16,
        cx + ox * 1.2,
        cy + 14 + riseY,
        cx + ox * 1.45,
        28 + Math.abs(k) * 20 + riseY,
        k === 0 ? 22 : 13,
        k === 0 ? SUMI_INK : spec.outer,
        0.86 - f * 0.08
      );
    }

    drawPaintedSumiePlate(ctx, plateId, spec, cx, cy + riseY * 0.55, plateSize, seedAngle * 0.35, 1.04, 1.08, plateAlpha);
    drawShibukiSplatters(ctx, cx, cy, 46 + f * 7, 12 + f * 2, spec.seed, f, SUMI_INK, spec.mid, 0.88 - f * 0.08);
  } else if (motion === 'barrier_lotus') {
    const r = [34, 48, 60, 68, 72, 66][f];
    const plateSize = [92, 126, 152, 170, 158, 122][f];
    const plateAlpha = [0.65, 0.86, 0.95, 1.0, 0.82, 0.46][f];

    // Protective concentric Enso sumi-e dome rings
    drawSumieEnsoArc(ctx, cx, cy, r, -Math.PI * 0.8 + f * 0.35, Math.PI * 1.78, 11, SUMI_INK, 0.86 - f * 0.08);
    drawSumieEnsoArc(ctx, cx, cy, r * 0.82, Math.PI * 0.2 - f * 0.42, Math.PI * 1.62, 6.5, spec.mid, 0.88 - f * 0.09);
    drawSumieEnsoArc(ctx, cx, cy, r * 0.64, -f * 0.3, Math.PI * 1.45, 3.5, WASHI_PARCHMENT, 0.82 - f * 0.1, false);

    drawPaintedSumiePlate(ctx, plateId, spec, cx, cy, plateSize, f * 0.22 + seedAngle, 1, 1, plateAlpha);
    drawShibukiSplatters(ctx, cx, cy, r * 0.85, 8 + f * 2, spec.seed, f, spec.mid, spec.core, 0.78 - f * 0.08);
  } else if (motion === 'genjutsu_bind') {
    const plateSize = [104, 138, 166, 184, 170, 128][f];
    const plateAlpha = [0.7, 0.9, 0.98, 1.0, 0.82, 0.46][f];

    // Crimson/indigo ukiyo-e blood moon or hypnotic seal disc
    ctx.save();
    ctx.globalAlpha = [0.45, 0.72, 0.85, 0.9, 0.65, 0.32][f];
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 32 + f * 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawSumieEnsoArc(ctx, cx, cy, 42 + f * 6, -0.5 + f * 0.45, Math.PI * 1.75, 11, SUMI_INK, 0.92 - f * 0.08);
    drawPaintedSumiePlate(ctx, plateId, spec, cx, cy, plateSize, -f * 0.28 + seedAngle, 1, 1, plateAlpha);

    // Binding sumi ink ribbons / crow feathers
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI * 2 * i) / 4 + f * 0.36;
      drawKasureBrushStroke(
        ctx,
        cx + Math.cos(a) * 18,
        cy + Math.sin(a) * 18,
        cx + Math.cos(a + 0.55) * 58,
        cy + Math.sin(a + 0.55) * 58,
        cx + Math.cos(a + 1.05) * (66 + f * 4),
        cy + Math.sin(a + 1.05) * (66 + f * 4),
        8.5,
        i % 2 === 0 ? SUMI_INK : spec.outer,
        0.84 - f * 0.09
      );
    }
    drawShibukiSplatters(ctx, cx, cy, 44 + f * 7, 11 + f * 2, spec.seed, f, SUMI_INK, spec.accent, 0.85 - f * 0.09);
  } else {
    // 'orb_comet' — roaring calligraphic elemental comet expanding into ink blossom impact
    const shiftX = [-22, -8, 6, 10, 4, 0][f];
    const plateSize = [98, 136, 166, 186, 174, 130][f];
    const plateAlpha = [0.72, 0.92, 1.0, 1.0, 0.84, 0.46][f];

    // Comet dry-brush ink wake behind the orb
    if (f <= 3) {
      drawKasureBrushStroke(ctx, 12, cy + 12, cx - 18, cy - 10, cx + shiftX + 34, cy, 20, SUMI_INK, 0.84);
      drawKasureBrushStroke(ctx, 18, cy + 6, cx - 12, cy - 4, cx + shiftX + 28, cy, 11, spec.mid, 0.88);
    }

    drawPaintedSumiePlate(ctx, plateId, spec, cx + shiftX, cy, plateSize, f * 0.32 + seedAngle, 1.06, 0.98, plateAlpha);

    // Impact Enso ring burst on detonation frames 3-5
    if (f >= 3) {
      drawSumieEnsoArc(ctx, cx, cy, 46 + (f - 3) * 16, -0.4 + f * 0.3, Math.PI * 1.72, 12 - (f - 3) * 2, SUMI_INK, 0.88 - (f - 3) * 0.22);
      drawSumieEnsoArc(ctx, cx, cy, 38 + (f - 3) * 14, 0.6 - f * 0.2, Math.PI * 1.5, 6, spec.accent, 0.82 - (f - 3) * 0.22, false);
    }

    drawShibukiSplatters(ctx, cx + shiftX * 0.4, cy, 42 + f * 8, 10 + f * 2, spec.seed, f, spec.outer, spec.accent, 0.86 - f * 0.08);
  }

  // Traditional Kanji Telegraph (Frame 0) & Crimson Hanko Impact Seal (Frame 3)
  if (f === 0) {
    drawSumieKanjiCrest(ctx, cx, cy, spec.kanji, 1.05, 0.88, false);
  } else if (f === 3) {
    drawSumieKanjiCrest(ctx, size - 32, 32, spec.kanji, 0.82, 0.9, true);
  }

  ctx.restore();
}
