import type {
  ArmorStyleType,
  BackVisualStyle,
  ElementType,
  GreavesVisualStyle,
  VambraceVisualStyle,
  WeaponVisualStyle,
} from './types';
import {
  drawSkinnedShinobiBodyMesh,
  type CompiledShinobiBodyMesh,
  type DynamicBoneSocket,
  type SolvedShinobiBodyFrame,
  type SolvedSplitLimb,
} from './skinnedShinobiBodyMesh';
import {
  getWeaponGripConfig,
  resolveDynamicLayerOrder,
  type DynamicRenderLayerId,
  type WeaponGripPose,
} from '../character/core/ModularCharacterFramework';

/**
 * ============================================================================
 * ATHLETIC 6.5-HEAD SUMI-E SPLIT-LIMB & DYNAMIC Z-ORDER COSTUME COMPOSITOR
 * ============================================================================
 * Composites all 4 independent equipment groups through the Dynamic Z-Order
 * LayerManager:
 *  - Sculpted athletic 6.5-head anime arms (deltoid shoulder cap tucked cleanly
 *    inside each pure torso's armhole, tapered bicep/forearm, pleated wide kimono
 *    or tactical sleeves, elbow fold, wrist wrap, vambrace)
 *  - Detailed 5-finger anime gripping & martial-arts hands (split palm-behind /
 *    curled-fingers-over-hilt Sandwich Grip + open guard hand + ninja mudra seal!)
 *  - Sculpted athletic legs with calf taper, thigh kunai holster, greaves & tabi
 *  - Preserves 100% of the 6 pure sumi-e painted torso plates without slapping
 *    opaque boxes on top of the chest art!
 */

const SUMI_INK = '#100A16';
const SUMI_WASH = 'rgba(16, 10, 22, 0.34)';
const WARM_RIM = 'rgba(255, 241, 212, 0.38)';
const WRAP_WHITE = '#F3ECE0';
const WRAP_SHADOW = '#C9BDA8';
const GLOVE_DARK = '#252432';
const GLOVE_DARK_SHADOW = '#161520';

export interface SumieLayeringSpec {
  armorStyle: ArmorStyleType;
  outfitPrimary: string;
  outfitAccent: string;
  outfitAuraColor?: string;
  skinBase: string;
  skinShadow: string;
  element: ElementType;
  vambraceStyle?: VambraceVisualStyle;
  vambracePrimaryColor?: string;
  vambraceAccentColor?: string;
  greavesStyle?: GreavesVisualStyle;
  greavesPrimaryColor?: string;
  greavesAccentColor?: string;
  weaponStyle?: WeaponVisualStyle;
  weaponPrimaryColor?: string;
  weaponAccentColor?: string;
  weaponAuraColor?: string;
  backStyle?: BackVisualStyle;
  backPrimaryColor?: string;
  backAccentColor?: string;
  backAuraColor?: string;
  weaponSmear: number;
  vfxPhase: number;
  haoriBillow: number;
  /** Used by Dynamic Z-Order LayerManager & Mudra hand pose selection */
  frontShoulderDeg?: number;
  isCastingMudra?: boolean;
}

export interface SumieLayeringCallbacks {
  drawBackItem: (ctx: CanvasRenderingContext2D) => void;
  drawHairBack: (ctx: CanvasRenderingContext2D) => void;
  drawNeckAndHead: (ctx: CanvasRenderingContext2D) => void;
  drawWeapon: (
    ctx: CanvasRenderingContext2D,
    style: WeaponVisualStyle,
    smear: number
  ) => void;
}

function hexToRgb(hex: string, fallback = '#334155'): [number, number, number] {
  const clean = (hex && /^#?[0-9a-fA-F]{3,6}$/.test(hex.trim()) ? hex.trim() : fallback).replace(
    /^#/,
    ''
  );
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function shadeHex(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  if (factor >= 1) {
    const f = factor - 1;
    return `rgb(${clamp(r + (255 - r) * f)}, ${clamp(g + (255 - g) * f)}, ${clamp(
      b + (255 - b) * f
    )})`;
  }
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

// ============================================================================
// SCULPTED ATHLETIC 6.5-HEAD ANIME LIMB & SLEEVE RENDERERS
// ============================================================================

/**
 * Draws an anatomically tapered anime limb segment with muscle/cloth swell,
 * 2-tier woodblock cel shadow, warm top-front rim highlight, and dry-brush fold.
 */
function drawAthleticLimbSegment(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r0: number,
  r1: number,
  fillColor: string,
  shadowColor: string,
  opts?: {
    swellTop?: number;
    swellBot?: number;
    flareTip?: number;
    drawFold?: boolean;
    outlineWidth?: number;
  }
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(4, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);
  const swellTop = opts?.swellTop ?? 1.12;
  const swellBot = opts?.swellBot ?? 1.06;
  const flareTip = opts?.flareTip ?? 0;
  const tipR = r1 + flareTip;

  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(angle);

  ctx.fillStyle = fillColor;
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = opts?.outlineWidth ?? 1.95;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const midRTop = Math.max(r0, tipR) * swellTop;
  const midRBot = Math.max(r0, tipR) * swellBot;

  ctx.beginPath();
  ctx.arc(0, 0, r0, Math.PI * 0.5, Math.PI * 1.5);
  ctx.bezierCurveTo(len * 0.34, -midRTop, len * 0.72, -tipR * 1.08, len, -tipR);
  ctx.arc(len, 0, tipR * 0.9, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.bezierCurveTo(len * 0.72, tipR * 1.08, len * 0.34, midRBot, 0, r0);
  ctx.closePath();
  ctx.fill();

  // 2-tier cel shadow & warm rim highlight clipped cleanly inside contour
  ctx.save();
  ctx.clip();
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.moveTo(-r0 - 2, 0.8);
  ctx.quadraticCurveTo(len * 0.5, -0.6, len + tipR + 3, 0.8);
  ctx.lineTo(len + tipR + 3, Math.max(r0, tipR) * 1.5 + 4);
  ctx.lineTo(-r0 - 2, Math.max(r0, tipR) * 1.5 + 4);
  ctx.closePath();
  ctx.fill();

  // Warm parchment edge highlight along key-light side
  ctx.strokeStyle = WARM_RIM;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(2, -r0 * 0.62);
  ctx.quadraticCurveTo(len * 0.48, -midRTop * 0.68, len - 2, -tipR * 0.62);
  ctx.stroke();

  // Interior calligraphic sumi-e cloth/muscle contour stroke
  if (opts?.drawFold !== false && len > 15) {
    ctx.strokeStyle = SUMI_INK;
    ctx.globalAlpha = 0.48;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(len * 0.25, -r0 * 0.22);
    ctx.quadraticCurveTo(len * 0.52, r0 * 0.26, len * 0.74, -r1 * 0.14);
    ctx.stroke();
  }
  ctx.restore();

  ctx.stroke();
  ctx.restore();
}

/**
 * Draws an authentic Japanese wide haori / Akatsuki kimono sleeve draping
 * naturally beneath the forearm with inner lining peek and sumi-e pleats!
 */
function drawWideKimonoForearmSleeve(
  ctx: CanvasRenderingContext2D,
  limb: SolvedSplitLimb,
  sleeveBase: string,
  sleeveShadow: string,
  liningColor: string,
  isCloak: boolean
): void {
  const dx = limb.x2 - limb.x1;
  const dy = limb.y2 - limb.y1;
  const len = Math.max(10, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);
  const drapeDrop = isCloak ? 14.5 : 12.2;

  ctx.save();
  ctx.translate(limb.x1, limb.y1);
  ctx.rotate(angle);

  // Outer draped sleeve silhouette
  ctx.fillStyle = sleeveBase;
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = 2.0;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-2, -7.2);
  ctx.quadraticCurveTo(len * 0.52, -8.2, len - 2.5, -7.8);
  ctx.lineTo(len - 1.5, drapeDrop * 0.85);
  ctx.quadraticCurveTo(len * 0.45, drapeDrop * 1.15, -3.5, 7.6);
  ctx.closePath();
  ctx.fill();

  // Deep cel shadow + lining peek at wrist opening
  ctx.save();
  ctx.clip();
  ctx.fillStyle = sleeveShadow;
  ctx.beginPath();
  ctx.rect(-5, 1.8, len + 8, drapeDrop + 6);
  ctx.fill();

  // Inner kimono / Akatsuki crimson-ochre cuff lining
  ctx.fillStyle = liningColor;
  ctx.beginPath();
  ctx.ellipse(len - 2.5, drapeDrop * 0.18, 3.6, drapeDrop * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pleat ink strokes
  ctx.strokeStyle = SUMI_INK;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(len * 0.22, 1.5);
  ctx.quadraticCurveTo(len * 0.55, drapeDrop * 0.42, len - 5, drapeDrop * 0.52);
  ctx.moveTo(len * 0.36, -2.5);
  ctx.quadraticCurveTo(len * 0.64, 0.5, len - 5, 1.2);
  ctx.stroke();
  ctx.restore();

  ctx.stroke();

  // Accent sleeve cuff trim bar
  ctx.strokeStyle = liningColor;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(len - 4.5, -6.8);
  ctx.lineTo(len - 3.6, drapeDrop * 0.72);
  ctx.stroke();

  ctx.restore();
}

function drawSumieTabiSandal(
  ctx: CanvasRenderingContext2D,
  ankleX: number,
  ankleY: number,
  footRad: number,
  primary: string,
  accent: string,
  isRear: boolean
): void {
  ctx.save();
  ctx.translate(ankleX, ankleY);
  const clampedFootAngle = Math.max(-0.55, Math.min(0.65, footRad * 0.42));
  ctx.rotate(clampedFootAngle);

  const bootFill = isRear ? shadeHex(primary, 0.30) : shadeHex(primary, 0.40);
  const soleFill = '#221814';

  // White shinobi ankle bandage wrap
  ctx.fillStyle = isRear ? WRAP_SHADOW : WRAP_WHITE;
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-5.0, -7.8, 10.0, 8.4, 2.2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = SUMI_WASH;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-4.2, -5.4);
  ctx.lineTo(4.2, -2.0);
  ctx.moveTo(-4.2, -1.6);
  ctx.lineTo(4.2, -5.0);
  ctx.stroke();

  // Split-toe shinobi tabi boot & forward athletic arch
  ctx.fillStyle = bootFill;
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = 1.9;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-5.8, -0.5);
  ctx.lineTo(4.8, -1.3);
  ctx.quadraticCurveTo(12.6, 0.2, 14.8, 4.0);
  ctx.lineTo(14.0, 6.2);
  ctx.lineTo(-6.2, 6.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Waraji sandal sole + accent strap
  ctx.fillStyle = soleFill;
  ctx.beginPath();
  ctx.roundRect(-6.8, 4.4, 22.0, 2.6, 1.1);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = isRear ? shadeHex(accent, 0.7) : accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(3.8, -0.2);
  ctx.lineTo(9.0, 4.6);
  ctx.stroke();

  ctx.restore();
}

function drawSumieArticulatedLeg(
  ctx: CanvasRenderingContext2D,
  limb: SolvedSplitLimb,
  trouserStyle: 'shinobi' | 'hakama' | 'armored' | 'stealth',
  primary: string,
  accent: string,
  greavesStyle: GreavesVisualStyle | undefined,
  greavesPrimary: string,
  greavesAccent: string,
  shinSocket: DynamicBoneSocket,
  isRear: boolean
): void {
  const trouserBase = isRear ? shadeHex(primary, 0.42) : shadeHex(primary, 0.54);
  const trouserShadow = shadeHex(primary, 0.28);

  const thighR0 = trouserStyle === 'hakama' ? 11.4 : trouserStyle === 'stealth' ? 8.6 : 9.8;
  const thighR1 = trouserStyle === 'hakama' ? 9.8 : trouserStyle === 'stealth' ? 7.0 : 8.0;
  const shinR0 = trouserStyle === 'hakama' ? 8.4 : 7.0;
  const shinR1 = 5.1;

  // 1. Sculpted Athletic Thigh
  drawAthleticLimbSegment(ctx, limb.x0, limb.y0, limb.x1, limb.y1, thighR0, thighR1, trouserBase, trouserShadow, {
    swellTop: trouserStyle === 'hakama' ? 1.22 : 1.14,
    swellBot: 1.08,
    flareTip: trouserStyle === 'hakama' ? 2.4 : 0.4,
  });

  // Tactical thigh bandage + kunai holster on near thigh
  if (!isRear && (trouserStyle === 'shinobi' || trouserStyle === 'stealth')) {
    const mx = limb.x0 * 0.5 + limb.x1 * 0.5;
    const my = limb.y0 * 0.5 + limb.y1 * 0.5;
    const thighAngle = Math.atan2(limb.y1 - limb.y0, limb.x1 - limb.x0);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(thighAngle);
    ctx.fillStyle = WRAP_WHITE;
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.roundRect(-3.6, -thighR1 * 1.06, 7.2, thighR1 * 2.12, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(-2.2, -thighR1 * 1.16, 4.6, 5.6, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2. Sculpted Athletic Calf / Shin
  const shinBase = isRear ? shadeHex(primary, 0.36) : shadeHex(primary, 0.46);
  drawAthleticLimbSegment(ctx, limb.x1, limb.y1, limb.x2, limb.y2, shinR0, shinR1, shinBase, trouserShadow, {
    swellTop: 1.14,
    swellBot: 1.02,
  });

  // 3. Dynamic Shin Greaves
  drawSumieGreave(ctx, shinSocket, greavesStyle, greavesPrimary, greavesAccent, isRear);

  // 4. Tabi Sandal & Ankle Wrap
  drawSumieTabiSandal(ctx, limb.x2, limb.y2, limb.lowerRad, primary, accent, isRear);
}

// ============================================================================
// DETAILED 5-FINGER ANIME HANDS (WEAPON-SPECIFIC SANDWICH GRIP + MUDRA + GUARD)
// ============================================================================

/**
 * Renders the BACK layer of the hand (wrist + palm base) BEHIND the weapon hilt.
 * For unarmed open guard or mudra hand-seal, draws the full sculpted 5-finger silhouette!
 */
function drawSumieSculptedHandBack(
  ctx: CanvasRenderingContext2D,
  wristX: number,
  wristY: number,
  foreAngle: number,
  gripPose: WeaponGripPose,
  skinBase: string,
  skinShadow: string,
  isRear: boolean,
  wearsGlove: boolean
): void {
  const skin = isRear ? skinShadow : skinBase;
  const gloveFill = isRear ? GLOVE_DARK_SHADOW : GLOVE_DARK;

  ctx.save();
  ctx.translate(wristX, wristY);
  ctx.rotate(foreAngle);
  ctx.strokeStyle = SUMI_INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (gripPose === 'open_guard') {
    // Expressive 5-finger martial-arts guard hand (unarmed off-hand!)
    ctx.fillStyle = wearsGlove ? gloveFill : skin;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(-2.5, -3.4);
    ctx.quadraticCurveTo(3.2, -4.4, 7.6, -3.6);
    ctx.quadraticCurveTo(10.8, -2.8, 10.6, -1.2);
    ctx.quadraticCurveTo(11.4, 0.0, 10.4, 1.3);
    ctx.quadraticCurveTo(9.8, 2.8, 7.4, 3.6);
    ctx.quadraticCurveTo(3.2, 4.4, -2.5, 3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Extended separated anime thumb (upper edge)
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(0.8, -3.2);
    ctx.quadraticCurveTo(4.2, -6.4, 7.2, -5.2);
    ctx.quadraticCurveTo(7.4, -3.6, 3.8, -2.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Individual finger separation lines (4 clean fingers!)
    if (wearsGlove) {
      // Exposed fingertip skin on fingerless shinobi glove
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.roundRect(5.2, -3.6, 5.4, 6.8, 2.0);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(6.2, -1.5);
    ctx.lineTo(10.2, -1.3);
    ctx.moveTo(6.4, 0.3);
    ctx.lineTo(10.2, 0.4);
    ctx.moveTo(5.8, 2.0);
    ctx.lineTo(8.8, 2.1);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (gripPose === 'mudra_seal') {
    // Classic Shinobi Twin-Finger Tora/Tatsu Hand Seal!
    ctx.fillStyle = wearsGlove ? gloveFill : skin;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.roundRect(-2.4, -4.0, 7.4, 8.2, 2.8);
    ctx.fill();
    ctx.stroke();

    // Raised index + middle twin fingers
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(3.4, -3.4);
    ctx.lineTo(11.8, -4.6);
    ctx.quadraticCurveTo(13.2, -3.6, 12.2, -2.2);
    ctx.lineTo(11.8, -0.8);
    ctx.quadraticCurveTo(12.6, 0.4, 10.6, 0.8);
    ctx.lineTo(4.0, 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Finger split line + tucked ring/pinky knuckles
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(4.8, -2.0);
    ctx.lineTo(11.6, -2.5);
    ctx.stroke();

    ctx.fillStyle = skinShadow;
    ctx.beginPath();
    ctx.roundRect(2.6, 0.8, 4.4, 3.6, 1.4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Armed Sandwich Grip — BACK PALM LAYER (drawn behind weapon hilt)
  ctx.fillStyle = wearsGlove ? gloveFill : skin;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-2.6, -3.8);
  ctx.quadraticCurveTo(2.4, -5.0, 6.4, -3.6);
  ctx.quadraticCurveTo(7.8, 0.0, 6.2, 3.8);
  ctx.quadraticCurveTo(1.8, 4.8, -2.6, 3.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Metallic knuckle plate on dark fingerless shinobi glove
  if (wearsGlove) {
    ctx.fillStyle = '#94A3B8';
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(-0.8, -3.0, 3.4, 5.8, 1.0);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Renders the FRONT GRIPPING FINGERS & WRAPPING THUMB directly OVER the weapon
 * hilt so the blade/polearm/kunai sits solidly inside a sculpted anime fist!
 */
function drawSumieGripFingersFront(
  ctx: CanvasRenderingContext2D,
  gripPose: WeaponGripPose,
  skinBase: string,
  skinShadow: string,
  isRear: boolean
): void {
  const skin = isRear ? skinShadow : skinBase;
  const fingerShadow = isRear ? shadeHex(skinShadow, 0.82) : skinShadow;

  ctx.save();
  ctx.strokeStyle = SUMI_INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const isHeavy = gripPose === 'greatsword' || gripPose === 'polearm';
  const fWidth = isHeavy ? 8.2 : 7.0;
  const fHeight = isHeavy ? 5.6 : 4.8;

  // 4 Curled Anime Fingers wrapping tightly across the weapon handle
  ctx.fillStyle = skin;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.roundRect(-fWidth * 0.46, -1.7, fWidth, fHeight, 2.3);
  ctx.fill();

  // Warm cel-shaded knuckle top rim highlight for anime hand readability
  if (!isRear) {
    ctx.fillStyle = 'rgba(255,248,236,0.42)';
    ctx.beginPath();
    ctx.roundRect(-fWidth * 0.38, -1.2, fWidth * 0.78, fHeight * 0.32, 1.0);
    ctx.fill();
  }

  // Subtle finger-tip shadow along underside
  ctx.fillStyle = fingerShadow;
  ctx.beginPath();
  ctx.roundRect(-fWidth * 0.44, fHeight * 0.28, fWidth * 0.96, fHeight * 0.44, 1.2);
  ctx.fill();
  ctx.stroke();

  // 3 Individual finger division creases (creates 4 crisp readable fingers!)
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = 1.15;
  const seg = fWidth / 4;
  ctx.beginPath();
  for (let i = 1; i <= 3; i++) {
    const fx = -fWidth * 0.46 + seg * i;
    ctx.moveTo(fx, -1.4);
    ctx.lineTo(fx, fHeight - 1.8);
  }
  ctx.stroke();

  // Locking Anime Thumb diagonally bracing over top of index/middle fingers
  ctx.fillStyle = skin;
  ctx.lineWidth = 1.55;
  ctx.beginPath();
  if (gripPose === 'kunai_reverse' || gripPose === 'shuriken_pinch') {
    ctx.moveTo(-4.2, -3.4);
    ctx.quadraticCurveTo(0.4, -5.2, 4.0, -2.2);
    ctx.quadraticCurveTo(2.6, -0.2, -2.8, -0.7);
  } else {
    ctx.moveTo(-3.8, -3.8);
    ctx.quadraticCurveTo(1.2, -4.9, 4.2, -1.5);
    ctx.quadraticCurveTo(2.4, 0.4, -3.0, -1.1);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawSumieArticulatedArm(
  ctx: CanvasRenderingContext2D,
  limb: SolvedSplitLimb,
  sleeveStyle: 'fitted' | 'haori_wide' | 'cloak_wide' | 'armored' | 'tactical',
  primary: string,
  accent: string,
  skinBase: string,
  skinShadow: string,
  vambraceStyle: VambraceVisualStyle | undefined,
  vambracePrimary: string,
  vambraceAccent: string,
  forearmSocket: DynamicBoneSocket,
  gripPose: WeaponGripPose,
  isRear: boolean
): void {
  const sleeveBase = isRear ? shadeHex(primary, 0.66) : primary;
  const sleeveShadow = shadeHex(primary, 0.44);
  const cuffAccent = isRear ? shadeHex(accent, 0.74) : accent;
  const skinFill = isRear ? skinShadow : skinBase;

  const isWideSleeve = sleeveStyle === 'haori_wide' || sleeveStyle === 'cloak_wide';
  const isCloak = sleeveStyle === 'cloak_wide';
  const wearsGlove =
    sleeveStyle === 'tactical' || sleeveStyle === 'fitted' || sleeveStyle === 'armored';

  // 0. Sculpted Deltoid Shoulder Cap seated cleanly inside the pure torso armhole (ZERO gaps!)
  ctx.save();
  ctx.translate(limb.x0, limb.y0);
  ctx.rotate(Math.atan2(limb.y1 - limb.y0, limb.x1 - limb.x0));
  const capR = isWideSleeve ? 9.6 : sleeveStyle === 'armored' ? 8.8 : 8.0;
  ctx.fillStyle = sleeveBase;
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(1.5, 0, capR * 1.05, capR * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 1. Athletic Upper Arm (Deltoid -> Bicep -> Elbow)
  const upperR0 = isWideSleeve ? 8.6 : sleeveStyle === 'armored' ? 7.8 : 7.1;
  const upperR1 = isWideSleeve ? 8.2 : 5.9;
  const upperFill =
    sleeveStyle === 'fitted'
      ? isRear
        ? shadeHex(primary, 0.44)
        : shadeHex(primary, 0.56)
      : sleeveBase;

  drawAthleticLimbSegment(ctx, limb.x0, limb.y0, limb.x1, limb.y1, upperR0, upperR1, upperFill, sleeveShadow, {
    swellTop: 1.14,
    swellBot: 1.04,
    flareTip: isWideSleeve ? 2.2 : 0.2,
  });

  // Short-sleeve cuff band for tactical Genin / ANBU outfits
  if (sleeveStyle === 'tactical') {
    const midX = limb.x0 * 0.35 + limb.x1 * 0.65;
    const midY = limb.y0 * 0.35 + limb.y1 * 0.65;
    const upAngle = Math.atan2(limb.y1 - limb.y0, limb.x1 - limb.x0);
    ctx.save();
    ctx.translate(midX, midY);
    ctx.rotate(upAngle);
    ctx.fillStyle = cuffAccent;
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-2.2, -upperR1 * 1.12, 4.4, upperR1 * 2.24, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2. Athletic Forearm (Wide kimono sleeve drape OR sculpted shinobi forearm)
  const foreAngle = Math.atan2(limb.y2 - limb.y1, limb.x2 - limb.x1);
  if (isWideSleeve) {
    drawWideKimonoForearmSleeve(ctx, limb, sleeveBase, sleeveShadow, cuffAccent, isCloak);
  } else {
    const foreR0 = sleeveStyle === 'armored' ? 6.2 : 5.8;
    const foreR1 = 4.2;
    const foreFill =
      sleeveStyle === 'tactical'
        ? isRear
          ? shadeHex(primary, 0.38)
          : shadeHex(primary, 0.48)
        : sleeveStyle === 'fitted'
        ? skinFill
        : sleeveBase;
    const foreShadow =
      sleeveStyle === 'fitted' ? shadeHex(skinShadow, 0.88) : sleeveShadow;

    drawAthleticLimbSegment(ctx, limb.x1, limb.y1, limb.x2, limb.y2, foreR0, foreR1, foreFill, foreShadow, {
      swellTop: 1.15,
      swellBot: 1.02,
      drawFold: sleeveStyle !== 'fitted',
    });

    // Crisp wrist bandage / shinobi arm wrap near hand
    const wristX = limb.x1 * 0.28 + limb.x2 * 0.72;
    const wristY = limb.y1 * 0.28 + limb.y2 * 0.72;
    ctx.save();
    ctx.translate(wristX, wristY);
    ctx.rotate(foreAngle);
    ctx.fillStyle = sleeveStyle === 'armored' ? cuffAccent : isRear ? WRAP_SHADOW : WRAP_WHITE;
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.roundRect(-3.6, -foreR1 * 1.14, 7.6, foreR1 * 2.28, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 3. Dynamic Forearm Vambrace Guard (when equipped)
  drawSumieVambrace(ctx, forearmSocket, vambraceStyle, vambracePrimary, vambraceAccent, isRear);

  // 4. Detailed 5-Finger Sculpted Anime Hand (Back Palm / Full Open Guard / Mudra Seal)
  drawSumieSculptedHandBack(
    ctx,
    limb.x2,
    limb.y2,
    foreAngle,
    gripPose,
    skinBase,
    skinShadow,
    isRear,
    wearsGlove
  );
}

// ============================================================================
// COMPLEMENTARY SHOULDER PAULDRONS & SUBTLE WAIST ACCENTS (PRESERVES PURE TORSO!)
// ============================================================================

function drawSumiePauldron(
  ctx: CanvasRenderingContext2D,
  socket: DynamicBoneSocket,
  armorStyle: ArmorStyleType,
  primary: string,
  accent: string,
  isRear: boolean
): void {
  const isHeavyArmor =
    armorStyle === 'zirah_samurai' ||
    armorStyle === 'zirah_tenno' ||
    armorStyle === 'zirah_naga_api' ||
    armorStyle === 'zirah_oni_besi';

  if (!isHeavyArmor) return;

  ctx.save();
  ctx.translate(socket.x, socket.y);
  ctx.rotate(socket.rad + (isRear ? -0.16 : 0.14));
  const s = socket.scale * (isRear ? 0.82 : 0.96);
  ctx.scale(isRear ? -s : s, s);

  const baseFill = isRear ? shadeHex(primary, 0.72) : primary;
  const shadowFill = shadeHex(primary, 0.54);
  const trimFill = isRear ? shadeHex(accent, 0.78) : accent;

  const tiers = armorStyle === 'zirah_tenno' || armorStyle === 'zirah_naga_api' ? 3 : 2;
  for (let i = tiers - 1; i >= 0; i--) {
    const yOff = i * 4.8 - 3.5;
    const w = 14.2 + i * 1.2;
    const h = 5.6;

    ctx.fillStyle = i === 0 ? baseFill : shadowFill;
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.48, yOff);
    ctx.quadraticCurveTo(0, yOff - 2.4, w * 0.54, yOff + 0.5);
    ctx.lineTo(w * 0.46, yOff + h);
    ctx.quadraticCurveTo(0, yOff + h - 1.4, -w * 0.52, yOff + h - 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = trimFill;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, yOff + h - 1.4);
    ctx.lineTo(w * 0.36, yOff + h - 1.2);
    ctx.stroke();
  }

  if (armorStyle === 'zirah_oni_besi' || armorStyle === 'zirah_naga_api') {
    ctx.fillStyle = trimFill;
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-2, -5.2);
    ctx.lineTo(2.4, -10.2);
    ctx.lineTo(5.2, -4.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Adds ONLY subtle dynamic waist/hip motion accessories (swaying obi knot tail
 * or tactical pouch) WITHOUT obscuring the detailed pure sumi-e torso plates!
 */
function drawComplementaryObiAccents(
  ctx: CanvasRenderingContext2D,
  frame: SolvedShinobiBodyFrame,
  mesh: CompiledShinobiBodyMesh,
  spec: SumieLayeringSpec
): void {
  const { armorStyle, outfitPrimary, outfitAccent, haoriBillow } = spec;
  const waist = frame.waistSocket;
  const swayRad = Math.max(-0.28, Math.min(0.28, haoriBillow * 0.009));

  // If the pure torso plate already has full kusazuri / coat skirt / obi tails painted,
  // add only a subtle live-billowing sash ribbon or clan pouch so motion feels alive!
  if (mesh.profile.hasDetailedPaintedChest && mesh.profile.isLongGarment) {
    if (armorStyle === 'jubah_kage' || armorStyle === 'jubah_raijin' || armorStyle === 'kimono_kitsune') {
      ctx.save();
      ctx.translate(waist.x + 5, waist.y + 4);
      ctx.rotate(waist.rad + swayRad * 1.35);
      ctx.fillStyle = shadeHex(outfitAccent, 0.9);
      ctx.strokeStyle = SUMI_INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2.2, 0);
      ctx.lineTo(3.2, 0);
      ctx.lineTo(5.2, 15.5);
      ctx.lineTo(-0.8, 13.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  // Short tactical vests (Genin / ANBU): add subtle dynamic waist pouch on hip
  if (armorStyle === 'rompi_jounin' || armorStyle === 'jubah_anbu' || armorStyle === 'baju_bayangan_anbu') {
    ctx.save();
    ctx.translate(waist.x - 10, waist.y + 3);
    ctx.rotate(waist.rad + swayRad * 0.5);
    ctx.fillStyle = shadeHex(outfitPrimary, 0.72);
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-3.6, -2.5, 7.2, 8.0, 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outfitAccent;
    ctx.fillRect(-2.0, -0.6, 4.0, 1.8);
    ctx.restore();
  }
}

// ============================================================================
// DYNAMIC FOREARM VAMBRACES & SHIN GREAVES
// ============================================================================

function drawSumieVambrace(
  ctx: CanvasRenderingContext2D,
  socket: DynamicBoneSocket,
  style: VambraceVisualStyle | undefined,
  primary: string,
  accent: string,
  isRear: boolean
): void {
  if (!style || style === 'balut_kain') return;

  ctx.save();
  ctx.translate(socket.x, socket.y);
  ctx.rotate(socket.rad);

  const halfLen = Math.min(12.5, Math.max(7.2, socket.length * 0.34));
  const halfW = 4.4 * socket.scale;
  const fill = isRear ? shadeHex(primary, 0.72) : primary;
  const trim = isRear ? shadeHex(accent, 0.78) : accent;

  ctx.fillStyle = fill;
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = 1.65;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.roundRect(-halfLen, -halfW, halfLen * 2, halfW * 2, 2.0);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = SUMI_WASH;
  ctx.fillRect(-halfLen + 1, 0.5, halfLen * 2 - 2, halfW - 1.2);

  ctx.strokeStyle = trim;
  ctx.lineWidth = 1.3;
  if (style === 'sarung_samurai' || style === 'lengan_tenno') {
    ctx.beginPath();
    ctx.moveTo(-halfLen * 0.45, -halfW + 1);
    ctx.lineTo(-halfLen * 0.45, halfW - 1);
    ctx.moveTo(halfLen * 0.35, -halfW + 1);
    ctx.lineTo(halfLen * 0.35, halfW - 1);
    ctx.stroke();
  } else if (style === 'cakar_wyvern') {
    ctx.fillStyle = trim;
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(halfLen - 2, -halfW);
    ctx.lineTo(halfLen + 4.4, -halfW - 2.0);
    ctx.lineTo(halfLen + 1, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-halfLen + 2, 0);
    ctx.lineTo(halfLen - 2, 0);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSumieGreave(
  ctx: CanvasRenderingContext2D,
  socket: DynamicBoneSocket,
  style: GreavesVisualStyle | undefined,
  primary: string,
  accent: string,
  isRear: boolean
): void {
  if (!style || style === 'sandal_shinobi') return;

  ctx.save();
  ctx.translate(socket.x, socket.y);
  ctx.rotate(socket.rad);

  const halfLen = Math.min(17.5, Math.max(9.5, socket.length * 0.32));
  const halfW = 5.2 * socket.scale;
  const fill = isRear ? shadeHex(primary, 0.72) : primary;
  const trim = isRear ? shadeHex(accent, 0.76) : accent;

  ctx.fillStyle = fill;
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-halfLen, -halfW * 0.92);
  ctx.lineTo(halfLen, -halfW * 0.74);
  ctx.lineTo(halfLen, halfW * 0.78);
  ctx.lineTo(-halfLen, halfW * 0.95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = SUMI_WASH;
  ctx.fillRect(-halfLen + 1, 0.4, halfLen * 2 - 2, halfW * 0.72);

  ctx.strokeStyle = trim;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(-halfLen * 0.4, -halfW * 0.8);
  ctx.lineTo(-halfLen * 0.4, halfW * 0.8);
  ctx.moveTo(halfLen * 0.4, -halfW * 0.72);
  ctx.lineTo(halfLen * 0.4, halfW * 0.72);
  ctx.stroke();

  if (style === 'greaves_samurai' || style === 'kaki_tenno' || style === 'sepatu_cakar') {
    ctx.fillStyle = trim;
    ctx.strokeStyle = SUMI_INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(-halfLen - 1.2, 0, 3.6, halfW * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// SUMI-E WEAPON DRY-BRUSH SMEAR
// ============================================================================

function drawSumieDryBrushSmear(
  ctx: CanvasRenderingContext2D,
  smear: number,
  accentColor: string
): void {
  if (smear <= 0.14) return;
  const alpha = Math.min(0.64, (smear - 0.1) * 0.74);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = SUMI_INK;
  ctx.lineWidth = 5.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 36, -1.15, 0.22);
  ctx.stroke();

  ctx.globalAlpha = alpha * 0.7;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 0, 41, -0.95, 0.08);
  ctx.stroke();

  ctx.globalAlpha = alpha * 0.9;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.arc(0, 0, 33, -1.0, 0.16);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// MAIN DYNAMIC Z-ORDER SUMI-E CHARACTER COMPOSITOR
// ============================================================================

export function renderSumieLayeredBodyComposite(
  ctx: CanvasRenderingContext2D,
  mesh: CompiledShinobiBodyMesh,
  frame: SolvedShinobiBodyFrame,
  dyedTexture: HTMLCanvasElement,
  spec: SumieLayeringSpec,
  callbacks: SumieLayeringCallbacks
): DynamicRenderLayerId[] {
  const zirahPrimary = spec.outfitPrimary || '#334155';
  const zirahAccent = spec.outfitAccent || '#D97706';
  const vambracePrimary = spec.vambracePrimaryColor || zirahPrimary;
  const vambraceAccent = spec.vambraceAccentColor || zirahAccent;
  const greavesPrimary = spec.greavesPrimaryColor || zirahPrimary;
  const greavesAccent = spec.greavesAccentColor || zirahAccent;
  const smearAccent = spec.weaponAccentColor || spec.weaponAuraColor || zirahAccent;

  const gripCfg = getWeaponGripConfig(spec.weaponStyle);
  const isCasting = Boolean(spec.isCastingMudra);
  const nearGripPose: WeaponGripPose = isCasting
    ? 'mudra_seal'
    : spec.weaponStyle
    ? gripCfg.gripPose
    : 'open_guard';
  const farGripPose: WeaponGripPose = isCasting
    ? 'mudra_seal'
    : gripCfg.offhandStyle
    ? gripCfg.gripPose
    : 'open_guard';

  // Resolve exact dynamic Z-order stack from bone pose & equipment
  const layerOrder = resolveDynamicLayerOrder({
    frontShoulderDeg: spec.frontShoulderDeg ?? 16,
    weaponStyle: spec.weaponStyle,
    backStyle: spec.backStyle,
    isCastingMudra: isCasting,
    isLongCloak: mesh.profile.isLongGarment,
  });

  const drawMainWeaponPass = () => {
    if (!spec.weaponStyle || isCasting) return;
    const mainWeaponStyle: WeaponVisualStyle =
      spec.weaponStyle === 'katana_ganda' ? 'katana' : spec.weaponStyle;
    ctx.save();
    ctx.translate(frame.frontHandX, frame.frontHandY);
    ctx.rotate(frame.frontHandRad);
    ctx.translate(gripCfg.gripOffsetX, gripCfg.gripOffsetY);
    ctx.scale(frame.weaponScale, frame.weaponScale);
    drawSumieDryBrushSmear(ctx, spec.weaponSmear, smearAccent);
    callbacks.drawWeapon(ctx, mainWeaponStyle, spec.weaponSmear);
    drawSumieGripFingersFront(ctx, nearGripPose, spec.skinBase, spec.skinShadow, false);
    ctx.restore();
  };

  for (const layerId of layerOrder) {
    switch (layerId) {
      case 'back_item_behind': {
        if (spec.backStyle && spec.backStyle !== 'tidak_ada') {
          ctx.save();
          ctx.translate(frame.backX, frame.backY);
          ctx.rotate(frame.backRad);
          callbacks.drawBackItem(ctx);
          ctx.restore();
        }
        break;
      }

      case 'leg_far': {
        drawSumieArticulatedLeg(
          ctx,
          frame.rearLeg,
          mesh.profile.trouserStyle,
          zirahPrimary,
          zirahAccent,
          spec.greavesStyle,
          greavesPrimary,
          greavesAccent,
          frame.rearShinSocket,
          true
        );
        break;
      }

      case 'hair_back': {
        callbacks.drawHairBack(ctx);
        break;
      }

      case 'arm_far': {
        drawSumieArticulatedArm(
          ctx,
          frame.rearArm,
          mesh.profile.sleeveStyle,
          zirahPrimary,
          zirahAccent,
          spec.skinBase,
          spec.skinShadow,
          spec.vambraceStyle,
          vambracePrimary,
          vambraceAccent,
          frame.rearForearmSocket,
          farGripPose,
          true
        );
        drawSumiePauldron(
          ctx,
          frame.rearShoulderSocket,
          spec.armorStyle,
          zirahPrimary,
          zirahAccent,
          true
        );
        break;
      }

      case 'weapon_far': {
        if (gripCfg.offhandStyle && !isCasting) {
          ctx.save();
          ctx.translate(frame.rearHandX, frame.rearHandY);
          ctx.rotate(frame.rearHandRad - 0.18);
          ctx.translate(gripCfg.gripOffsetX * 0.9, gripCfg.gripOffsetY * 0.9);
          ctx.scale(frame.weaponScale * 0.92, frame.weaponScale * 0.92);
          drawSumieDryBrushSmear(ctx, spec.weaponSmear * 0.55, smearAccent);
          callbacks.drawWeapon(ctx, gripCfg.offhandStyle, spec.weaponSmear * 0.58);
          drawSumieGripFingersFront(ctx, farGripPose, spec.skinBase, spec.skinShadow, true);
          ctx.restore();
        }
        break;
      }

      case 'weapon_near_behind': {
        drawMainWeaponPass();
        break;
      }

      case 'leg_near': {
        drawSumieArticulatedLeg(
          ctx,
          frame.frontLeg,
          mesh.profile.trouserStyle,
          zirahPrimary,
          zirahAccent,
          spec.greavesStyle,
          greavesPrimary,
          greavesAccent,
          frame.frontShinSocket,
          false
        );
        break;
      }

      case 'torso_core': {
        drawSkinnedShinobiBodyMesh(ctx, mesh, frame, dyedTexture);
        break;
      }

      case 'obi_zirah': {
        drawComplementaryObiAccents(ctx, frame, mesh, spec);
        break;
      }

      case 'head_and_hair_front': {
        callbacks.drawNeckAndHead(ctx);
        break;
      }

      case 'arm_near': {
        drawSumieArticulatedArm(
          ctx,
          frame.frontArm,
          mesh.profile.sleeveStyle,
          zirahPrimary,
          zirahAccent,
          spec.skinBase,
          spec.skinShadow,
          spec.vambraceStyle,
          vambracePrimary,
          vambraceAccent,
          frame.frontForearmSocket,
          nearGripPose,
          false
        );
        drawSumiePauldron(
          ctx,
          frame.frontShoulderSocket,
          spec.armorStyle,
          zirahPrimary,
          zirahAccent,
          false
        );
        break;
      }

      case 'weapon_near_front': {
        drawMainWeaponPass();
        break;
      }

      case 'back_item_front': {
        // Subtle front collar/scarf clasp accent for flowing cape/chain back items
        ctx.save();
        ctx.translate(frame.neckX, frame.neckY + 7);
        ctx.rotate(frame.chestSocket.rad);
        ctx.fillStyle = spec.backAccentColor || zirahAccent;
        ctx.strokeStyle = SUMI_INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-8.5, -2.0, 17.0, 4.0, 1.8);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }
    }
  }

  return layerOrder;
}
