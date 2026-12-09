import type {
  ArmorStyleType,
  BackVisualStyle,
  ElementType,
  FaceAccessoryType,
  Gender,
  HeadbandStyle,
  HeadgearType,
  WeaponVisualStyle,
} from '../../game/types';

/**
 * ============================================================================
 * MODULAR 2D RPG CHARACTER FRAMEWORK — HYBRID PAPER DOLL + SKELETAL RIG
 * ============================================================================
 * Reusable, data-driven character architecture supporting:
 *  - Exactly 4 independent primary customization groups:
 *      1. HEAD
 *      2. BODY
 *      3. PALM / WEAPON
 *      4. BACK ITEM
 *  - Formal reusable bone hierarchy (ROOT -> Pelvis/Legs + Spine/Chest/Neck/Head/Arms + Attachments)
 *  - Direction-aware 3/4 perspective (Player RIGHT, Enemy LEFT)
 *  - Weapon-specific hand grip configurations (no one-size-fits-all hand pose!)
 *  - Dynamic Z-Order Layer Manager adapting render order per state & equipment
 *  - Visual Rig Debugger overlay (bones, pivots, attachments, bounds, Z-order stack)
 */

export type CharacterFacing = 'right' | 'left';
export type PrimaryEquipmentSlot = 'head' | 'body' | 'palmWeapon' | 'backItem';
export type BodyTemplateKey =
  | 'genin_tactical'
  | 'haori_coat'
  | 'anbu_stealth'
  | 'samurai_armor'
  | 'akatsuki_cloak'
  | 'kunoichi_tactical';

// ============================================================================
// 1. JSON CHARACTER CONFIGURATION SCHEMA
// ============================================================================

export interface HeadSlotConfig {
  gender: Gender;
  skinColor: string;
  faceStyle: number;
  eyeColor: string;
  hairStyle: number;
  hairColor: string;
  hairTipColor?: string;
  faceAccessory: FaceAccessoryType;
  headbandStyle: HeadbandStyle;
  headbandColor: string;
  headgear: HeadgearType;
}

export interface BodySlotConfig {
  templateId: BodyTemplateKey;
  armorStyle: ArmorStyleType;
  primaryColor: string;
  accentColor: string;
  auraColor?: string;
  costumeId?: string;
}

export interface PalmWeaponSlotConfig {
  weaponId?: string;
  weaponStyle: WeaponVisualStyle;
  primaryColor?: string;
  accentColor?: string;
  auraColor?: string;
}

export interface BackItemSlotConfig {
  backStyle: BackVisualStyle;
  primaryColor?: string;
  accentColor?: string;
  auraColor?: string;
  offsetX?: number;
  offsetY?: number;
  rotationDeg?: number;
}

export interface ModularCharacterConfig {
  characterId: string;
  facing: CharacterFacing;
  rigType: 'hybrid';
  element: ElementType;
  equipment: {
    head: HeadSlotConfig;
    body: BodySlotConfig;
    palmWeapon: PalmWeaponSlotConfig;
    backItem: BackItemSlotConfig;
  };
  animation: {
    current: string;
    skillId?: string | null;
  };
}

// ============================================================================
// 2. WEAPON-SPECIFIC HAND GRIP & BASIC ATTACK CONFIGURATIONS
// ============================================================================

export type WeaponGripPose =
  | 'blade_forward'
  | 'kunai_reverse'
  | 'dual_blade'
  | 'polearm'
  | 'greatsword'
  | 'fan_palm'
  | 'claw_fist'
  | 'staff_guard'
  | 'shuriken_pinch'
  | 'open_guard'
  | 'mudra_seal';

export type WeaponBasicAttackStyle =
  | 'katana_cleave'
  | 'kunai_thrust'
  | 'dual_x_slash'
  | 'heavy_chop'
  | 'polearm_lunge'
  | 'fan_sweep'
  | 'claw_flurry'
  | 'shuriken_whip';

export interface WeaponGripConfig {
  style: WeaponVisualStyle;
  label: string;
  gripPose: WeaponGripPose;
  /** Additional radian offset from forearm tangent so each weapon sits naturally in the palm */
  angleOffsetRad: number;
  /** Grip pivot offset in hand-local coordinates (px) */
  gripOffsetX: number;
  gripOffsetY: number;
  scaleMultiplier: number;
  offhandStyle?: WeaponVisualStyle;
  basicAttackStyle: WeaponBasicAttackStyle;
  /** True for weapons that sweep wide behind torso during high windup */
  canPassBehindTorsoOnWindup: boolean;
}

export const WEAPON_GRIP_CONFIGS: Record<WeaponVisualStyle, WeaponGripConfig> = {
  katana: {
    style: 'katana',
    label: 'Katana',
    gripPose: 'blade_forward',
    angleOffsetRad: -1.18,
    gripOffsetX: 2.5,
    gripOffsetY: 0.5,
    scaleMultiplier: 1.0,
    basicAttackStyle: 'katana_cleave',
    canPassBehindTorsoOnWindup: true,
  },
  pedang_api: {
    style: 'pedang_api',
    label: 'Pedang Api',
    gripPose: 'blade_forward',
    angleOffsetRad: -1.16,
    gripOffsetX: 2.5,
    gripOffsetY: 0.5,
    scaleMultiplier: 1.04,
    basicAttackStyle: 'katana_cleave',
    canPassBehindTorsoOnWindup: true,
  },
  pedang_petir: {
    style: 'pedang_petir',
    label: 'Pedang Petir',
    gripPose: 'blade_forward',
    angleOffsetRad: -1.16,
    gripOffsetX: 2.5,
    gripOffsetY: 0.5,
    scaleMultiplier: 1.04,
    basicAttackStyle: 'katana_cleave',
    canPassBehindTorsoOnWindup: true,
  },
  kunai: {
    style: 'kunai',
    label: 'Kunai',
    gripPose: 'kunai_reverse',
    angleOffsetRad: -0.95,
    gripOffsetX: 2.0,
    gripOffsetY: 0.0,
    scaleMultiplier: 0.96,
    basicAttackStyle: 'kunai_thrust',
    canPassBehindTorsoOnWindup: false,
  },
  belati_ganda: {
    style: 'belati_ganda',
    label: 'Belati Ganda',
    gripPose: 'dual_blade',
    angleOffsetRad: -1.02,
    gripOffsetX: 2.0,
    gripOffsetY: 0.0,
    scaleMultiplier: 0.96,
    offhandStyle: 'belati_ganda',
    basicAttackStyle: 'dual_x_slash',
    canPassBehindTorsoOnWindup: false,
  },
  katana_ganda: {
    style: 'katana_ganda',
    label: 'Katana Ganda',
    gripPose: 'dual_blade',
    angleOffsetRad: -1.15,
    gripOffsetX: 2.5,
    gripOffsetY: 0.5,
    scaleMultiplier: 0.98,
    offhandStyle: 'katana',
    basicAttackStyle: 'dual_x_slash',
    canPassBehindTorsoOnWindup: true,
  },
  pedang_besar: {
    style: 'pedang_besar',
    label: 'Pedang Besar',
    gripPose: 'greatsword',
    angleOffsetRad: -1.28,
    gripOffsetX: 3.0,
    gripOffsetY: 1.0,
    scaleMultiplier: 1.08,
    basicAttackStyle: 'heavy_chop',
    canPassBehindTorsoOnWindup: true,
  },
  palu_petir: {
    style: 'palu_petir',
    label: 'Palu Petir',
    gripPose: 'greatsword',
    angleOffsetRad: -1.24,
    gripOffsetX: 3.0,
    gripOffsetY: 0.8,
    scaleMultiplier: 1.06,
    basicAttackStyle: 'heavy_chop',
    canPassBehindTorsoOnWindup: true,
  },
  tombak_naga: {
    style: 'tombak_naga',
    label: 'Tombak Naga',
    gripPose: 'polearm',
    angleOffsetRad: -1.10,
    gripOffsetX: 2.0,
    gripOffsetY: 0.0,
    scaleMultiplier: 1.02,
    basicAttackStyle: 'polearm_lunge',
    canPassBehindTorsoOnWindup: true,
  },
  naginata: {
    style: 'naginata',
    label: 'Naginata',
    gripPose: 'polearm',
    angleOffsetRad: -1.12,
    gripOffsetX: 2.0,
    gripOffsetY: 0.0,
    scaleMultiplier: 1.02,
    basicAttackStyle: 'polearm_lunge',
    canPassBehindTorsoOnWindup: true,
  },
  tongkat_bo: {
    style: 'tongkat_bo',
    label: 'Tongkat Bo',
    gripPose: 'staff_guard',
    angleOffsetRad: -1.06,
    gripOffsetX: 2.0,
    gripOffsetY: 0.0,
    scaleMultiplier: 1.0,
    basicAttackStyle: 'polearm_lunge',
    canPassBehindTorsoOnWindup: true,
  },
  sabit_gelap: {
    style: 'sabit_gelap',
    label: 'Sabit Gelap',
    gripPose: 'polearm',
    angleOffsetRad: -1.20,
    gripOffsetX: 2.5,
    gripOffsetY: 0.4,
    scaleMultiplier: 1.04,
    basicAttackStyle: 'heavy_chop',
    canPassBehindTorsoOnWindup: true,
  },
  kusarigama: {
    style: 'kusarigama',
    label: 'Kusarigama',
    gripPose: 'kunai_reverse',
    angleOffsetRad: -1.10,
    gripOffsetX: 2.2,
    gripOffsetY: 0.2,
    scaleMultiplier: 0.98,
    basicAttackStyle: 'dual_x_slash',
    canPassBehindTorsoOnWindup: false,
  },
  kipas_raksasa: {
    style: 'kipas_raksasa',
    label: 'Kipas Raksasa',
    gripPose: 'fan_palm',
    angleOffsetRad: -1.22,
    gripOffsetX: 2.5,
    gripOffsetY: 0.5,
    scaleMultiplier: 1.02,
    basicAttackStyle: 'fan_sweep',
    canPassBehindTorsoOnWindup: true,
  },
  shuriken_fuma: {
    style: 'shuriken_fuma',
    label: 'Shuriken Fuma',
    gripPose: 'shuriken_pinch',
    angleOffsetRad: -0.92,
    gripOffsetX: 2.5,
    gripOffsetY: 0.0,
    scaleMultiplier: 0.96,
    basicAttackStyle: 'shuriken_whip',
    canPassBehindTorsoOnWindup: false,
  },
  cakar_besi: {
    style: 'cakar_besi',
    label: 'Cakar Besi',
    gripPose: 'claw_fist',
    angleOffsetRad: -0.32,
    gripOffsetX: 3.0,
    gripOffsetY: 0.0,
    scaleMultiplier: 0.98,
    offhandStyle: 'cakar_besi',
    basicAttackStyle: 'claw_flurry',
    canPassBehindTorsoOnWindup: false,
  },
};

export function getWeaponGripConfig(style?: WeaponVisualStyle): WeaponGripConfig {
  return WEAPON_GRIP_CONFIGS[style ?? 'katana'] ?? WEAPON_GRIP_CONFIGS.katana;
}

// ============================================================================
// 3. COMPONENT ASSET METADATA REGISTRY
// ============================================================================

export interface ComponentAssetMetadata {
  assetId: string;
  slot: PrimaryEquipmentSlot;
  displayName: string;
  canvasSize: { w: number; h: number };
  pivot: { x: number; y: number };
  attachmentPoints: string[];
  compatibleRig: 'hybrid_6_5h';
  defaultLayer: DynamicRenderLayerId;
  directionAware: boolean;
}

export const BODY_TEMPLATE_METADATA: Record<BodyTemplateKey, ComponentAssetMetadata> = {
  genin_tactical: {
    assetId: 'body_pure_genin_tactical',
    slot: 'body',
    displayName: 'Rompi Taktis Genin / Jounin',
    canvasSize: { w: 256, h: 256 },
    pivot: { x: 0.5, y: 0.72 },
    attachmentPoints: ['Neck', 'Back_Item', 'Arm_Near', 'Arm_Far', 'Leg_Near', 'Leg_Far'],
    compatibleRig: 'hybrid_6_5h',
    defaultLayer: 'torso_core',
    directionAware: true,
  },
  haori_coat: {
    assetId: 'body_pure_haori_coat',
    slot: 'body',
    displayName: 'Haori Kage & Kimono',
    canvasSize: { w: 256, h: 256 },
    pivot: { x: 0.5, y: 0.66 },
    attachmentPoints: ['Neck', 'Back_Item', 'Arm_Near', 'Arm_Far', 'Leg_Near', 'Leg_Far'],
    compatibleRig: 'hybrid_6_5h',
    defaultLayer: 'torso_core',
    directionAware: true,
  },
  anbu_stealth: {
    assetId: 'body_pure_anbu_stealth',
    slot: 'body',
    displayName: 'Zirah Pelat ANBU',
    canvasSize: { w: 256, h: 256 },
    pivot: { x: 0.5, y: 0.76 },
    attachmentPoints: ['Neck', 'Back_Item', 'Arm_Near', 'Arm_Far', 'Leg_Near', 'Leg_Far'],
    compatibleRig: 'hybrid_6_5h',
    defaultLayer: 'torso_core',
    directionAware: true,
  },
  samurai_armor: {
    assetId: 'body_pure_samurai_armor',
    slot: 'body',
    displayName: 'Zirah Shogun / Samurai',
    canvasSize: { w: 256, h: 256 },
    pivot: { x: 0.5, y: 0.64 },
    attachmentPoints: ['Neck', 'Back_Item', 'Arm_Near', 'Arm_Far', 'Leg_Near', 'Leg_Far'],
    compatibleRig: 'hybrid_6_5h',
    defaultLayer: 'torso_core',
    directionAware: true,
  },
  akatsuki_cloak: {
    assetId: 'body_pure_akatsuki_cloak',
    slot: 'body',
    displayName: 'Jubah Kerah Tinggi Rogue',
    canvasSize: { w: 256, h: 256 },
    pivot: { x: 0.5, y: 0.58 },
    attachmentPoints: ['Neck', 'Back_Item', 'Arm_Near', 'Arm_Far', 'Leg_Near', 'Leg_Far'],
    compatibleRig: 'hybrid_6_5h',
    defaultLayer: 'torso_core',
    directionAware: true,
  },
  kunoichi_tactical: {
    assetId: 'body_pure_kunoichi_tactical',
    slot: 'body',
    displayName: 'Tunik Taktis Kunoichi',
    canvasSize: { w: 256, h: 256 },
    pivot: { x: 0.5, y: 0.65 },
    attachmentPoints: ['Neck', 'Back_Item', 'Arm_Near', 'Arm_Far', 'Leg_Near', 'Leg_Far'],
    compatibleRig: 'hybrid_6_5h',
    defaultLayer: 'torso_core',
    directionAware: true,
  },
};

// ============================================================================
// 4. DYNAMIC Z-ORDER LAYER MANAGER
// ============================================================================

export type DynamicRenderLayerId =
  | 'back_item_behind'
  | 'leg_far'
  | 'hair_back'
  | 'weapon_far'
  | 'arm_far'
  | 'weapon_near_behind'
  | 'leg_near'
  | 'torso_core'
  | 'obi_zirah'
  | 'head_and_hair_front'
  | 'arm_near'
  | 'weapon_near_front'
  | 'back_item_front';

export const LAYER_DISPLAY_LABELS: Record<DynamicRenderLayerId, string> = {
  back_item_behind: 'Z01 · Back Item (Belakang)',
  leg_far: 'Z02 · Kaki Jauh (Far Leg)',
  hair_back: 'Z03 · Rambut Belakang (Hair Back)',
  weapon_far: 'Z04 · Senjata Tangan Jauh',
  arm_far: 'Z05 · Lengan Jauh (Far Arm)',
  weapon_near_behind: 'Z06 · Senjata Utama (Windup Belakang)',
  leg_near: 'Z07 · Kaki Dekat (Near Leg)',
  torso_core: 'Z08 · Torso Murni Sumi-E',
  obi_zirah: 'Z09 · Sabuk Obi & Detail Zirah',
  head_and_hair_front: 'Z10 · Leher, Wajah & Rambut Depan',
  arm_near: 'Z11 · Lengan Dekat (Near Arm)',
  weapon_near_front: 'Z12 · Senjata Utama & Genggaman',
  back_item_front: 'Z13 · Aksen Back Item Depan',
};

export interface LayerResolutionInput {
  frontShoulderDeg: number;
  weaponStyle?: WeaponVisualStyle;
  backStyle?: BackVisualStyle;
  isCastingMudra?: boolean;
  isLongCloak?: boolean;
}

/**
 * Dynamically calculates the exact Z-order stack based on bone pose,
 * weapon category, and garment drape (e.g. weapon tucks behind torso during
 * high overhead batto windup, then snaps cleanly in front on cleave!).
 */
export function resolveDynamicLayerOrder(input: LayerResolutionInput): DynamicRenderLayerId[] {
  const grip = getWeaponGripConfig(input.weaponStyle);
  const weaponBehindTorso =
    grip.canPassBehindTorsoOnWindup && input.frontShoulderDeg >= 118 && !input.isCastingMudra;
  const backHasFrontWrap =
    input.backStyle === 'jubah_angin' ||
    input.backStyle === 'jubah_api_suci' ||
    input.backStyle === 'rantai_jiwa';

  const stack: DynamicRenderLayerId[] = [
    'back_item_behind',
    'leg_far',
    'hair_back',
    'arm_far',
    'weapon_far',
  ];

  if (weaponBehindTorso) {
    stack.push('weapon_near_behind');
  }

  // Near leg always tucks cleanly beneath coat hems, kusazuri tassets, and obi tails
  stack.push('leg_near', 'torso_core', 'obi_zirah', 'head_and_hair_front', 'arm_near');

  if (!weaponBehindTorso) {
    stack.push('weapon_near_front');
  }

  if (backHasFrontWrap) {
    stack.push('back_item_front');
  }

  return stack;
}

// ============================================================================
// 5. FORMAL BONE HIERARCHY & VISUAL RIG DEBUGGER OVERLAY
// ============================================================================

export type FormalBoneId =
  | 'ROOT'
  | 'Pelvis'
  | 'Spine'
  | 'Chest'
  | 'Neck'
  | 'Head'
  | 'Leg_Near'
  | 'Knee_Near'
  | 'Foot_Near'
  | 'Leg_Far'
  | 'Knee_Far'
  | 'Foot_Far'
  | 'Arm_Near'
  | 'Elbow_Near'
  | 'Hand_Near'
  | 'Arm_Far'
  | 'Elbow_Far'
  | 'Hand_Far';

export interface BoneDebugNode {
  id: FormalBoneId;
  parentId: FormalBoneId | null;
  x: number;
  y: number;
  rotRad: number;
  group: 'core' | 'near' | 'far' | 'head';
}

export interface AttachmentDebugNode {
  id: 'Weapon_Near' | 'Weapon_Far' | 'Back_Item' | 'Head_Socket';
  x: number;
  y: number;
  rotRad: number;
  active: boolean;
}

export interface ComponentBoundsDebug {
  slot: PrimaryEquipmentSlot;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RigDebugSnapshot {
  facing: CharacterFacing;
  templateId: BodyTemplateKey;
  bones: BoneDebugNode[];
  attachments: AttachmentDebugNode[];
  bounds: ComponentBoundsDebug[];
  layerOrder: DynamicRenderLayerId[];
}

export interface RigDebugOptions {
  showBones?: boolean;
  showPivots?: boolean;
  showAttachments?: boolean;
  showBounds?: boolean;
  showLabels?: boolean;
}

/**
 * Renders the visual Rig Debugger directly in un-mirrored 256x256 stage space
 * so every label, joint dot, bone vector, attachment diamond, and bounding box
 * remains crisp and legible for BOTH Right-facing and Left-facing characters.
 */
export function drawRigDebugOverlay(
  ctx: CanvasRenderingContext2D,
  snapshot: RigDebugSnapshot,
  options: RigDebugOptions
): void {
  const { showBones, showPivots, showAttachments, showBounds, showLabels } = options;
  if (!showBones && !showPivots && !showAttachments && !showBounds) return;

  const mirrorX = (x: number) => (snapshot.facing === 'left' ? 256 - x : x);
  const byId = new Map<FormalBoneId, BoneDebugNode>();
  for (const b of snapshot.bones) byId.set(b.id, b);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Component Bounding Boxes
  if (showBounds) {
    const slotColors: Record<PrimaryEquipmentSlot, string> = {
      head: '#38BDF8',
      body: '#22C55E',
      palmWeapon: '#F59E0B',
      backItem: '#C084FC',
    };
    for (const box of snapshot.bounds) {
      const bx = snapshot.facing === 'left' ? 256 - (box.x + box.w) : box.x;
      ctx.save();
      ctx.strokeStyle = slotColors[box.slot];
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(bx, box.y, box.w, box.h);
      if (showLabels !== false) {
        ctx.fillStyle = slotColors[box.slot];
        ctx.font = 'bold 7.5px monospace';
        ctx.fillText(box.slot.toUpperCase(), bx + 2, Math.max(9, box.y - 2));
      }
      ctx.restore();
    }
  }

  // 2. Skeletal Bone Hierarchy Lines
  if (showBones) {
    const groupColor: Record<BoneDebugNode['group'], string> = {
      core: '#FACC15',
      head: '#38BDF8',
      near: '#4ADE80',
      far: '#F472B6',
    };
    for (const bone of snapshot.bones) {
      if (!bone.parentId) continue;
      const parent = byId.get(bone.parentId);
      if (!parent) continue;
      const x0 = mirrorX(parent.x);
      const y0 = parent.y;
      const x1 = mirrorX(bone.x);
      const y1 = bone.y;

      ctx.strokeStyle = 'rgba(10, 10, 18, 0.85)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      ctx.strokeStyle = groupColor[bone.group];
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }

  // 3. Joint Pivots
  if (showPivots) {
    for (const bone of snapshot.bones) {
      const px = mirrorX(bone.x);
      const py = bone.y;
      const isRoot = bone.id === 'ROOT' || bone.id === 'Pelvis';

      ctx.fillStyle = isRoot ? '#FACC15' : '#FFFFFF';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(px, py, isRoot ? 3.5 : 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (isRoot) {
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(px - 6, py);
        ctx.lineTo(px + 6, py);
        ctx.moveTo(px, py - 6);
        ctx.lineTo(px, py + 6);
        ctx.stroke();
      }
    }
  }

  // 4. Equipment Attachment Diamonds
  if (showAttachments) {
    for (const att of snapshot.attachments) {
      if (!att.active) continue;
      const ax = mirrorX(att.x);
      const ay = att.y;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.fillStyle = att.id.startsWith('Weapon')
        ? '#FB923C'
        : att.id === 'Back_Item'
        ? '#C084FC'
        : '#38BDF8';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -4.5);
      ctx.lineTo(4.5, 0);
      ctx.lineTo(0, 4.5);
      ctx.lineTo(-4.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (showLabels !== false) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(6, -6, att.id.length * 4.5 + 4, 10);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 7px monospace';
        ctx.fillText(att.id, 8, 1.5);
      }
      ctx.restore();
    }
  }

  // Facing indicator badge (un-mirrored!)
  if (showLabels !== false) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fillRect(6, 6, 86, 14);
    ctx.fillStyle = snapshot.facing === 'right' ? '#4ADE80' : '#FB7185';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText(`RIG: ${snapshot.facing.toUpperCase()} 3/4`, 10, 15.5);
  }

  ctx.restore();
}
