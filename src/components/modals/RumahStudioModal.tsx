import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Feather,
  FlipHorizontal2,
  RotateCcw,
  Save,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
  X,
  ZoomIn,
  ZoomOut,
} from '../sprites/NinjaSagaIcons';
import {
  getHairStyleOption,
  normalizeAppearance,
} from '../../game/customization';
import {
  computeNinjaStats,
  resolvePlayerEquipmentVisuals,
} from '../../game/engine';
import { getDefaultNinjaSagaCostume } from '../../game/ninjaSagaAssetCatalog';
import { resolveEquipmentById } from '../../game/customEquipmentSystem';
import {
  getEnhancedEquipmentStats,
  getEquipmentPlusLevel,
} from '../../game/reincarnationSystem';
import { soundFx } from '../../game/sound';
import type {
  AppearanceConfig,
  EquipmentDef,
  NinjaProfile,
} from '../../game/types';
import { AppearanceCustomizerTabs } from '../sprites/AppearanceCustomizerTabs';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { ShinobiBustPortrait } from '../sprites/ShinobiBustPortrait';
import {
  ShinobiSprite,
  ShinobiSpritesheetStripPreview,
} from '../sprites/ShinobiSprite';
import {
  ParchmentSwirlWatermark,
  RivetedCornerBrackets,
} from '../ui/NinjaSagaChrome';
import {
  ALL_SHINOBI_SHEET_ACTIONS,
  SHINOBI_ACTION_META,
  type ShinobiSheetAction,
} from '../../game/shinobiSpritesheetEngine';

interface RumahStudioModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onOpenShop?: () => void;
  onClose: () => void;
}

const POSE_BUTTONS: { id: ShinobiSheetAction; label: string }[] =
  ALL_SHINOBI_SHEET_ACTIONS.map((id) => ({
    id,
    label: SHINOBI_ACTION_META[id].label,
  }));

/**
 * Compact 2-Section Studio Modal (No Nested Multi-Tab Sprawl).
 * Strict 4-Slot Architecture:
 *  - Section A (Swap-Only Equipment): Owned Body Full (Toko/Forge), Owned Hand
 *    Weapon (Toko/Forge), and Owned Back Item (Toko-only, + Lepas). ZERO color sliders!
 *  - Section B (Head Customization): Full Head customizer (Gender, Skin, 12 Kimetsu
 *    Hairs, 8M/8F Faces, Eye Colors, Face Accessories, Headband, 8 Headgears).
 */
export const RumahStudioModal: React.FC<RumahStudioModalProps> = ({
  profile,
  onUpdateProfile,
  onOpenShop,
  onClose,
}) => {
  useEffect(() => {
    soundFx.playModalOpen();
  }, []);

  const [draftAppearance, setDraftAppearance] = useState<AppearanceConfig>(() =>
    normalizeAppearance(profile.appearance)
  );
  const [draftBodyId, setDraftBodyId] = useState<string>(profile.equipped.badan);
  const [draftWeaponId, setDraftWeaponId] = useState<string>(profile.equipped.senjata);
  const [draftAccessoryId, setDraftAccessoryId] = useState<string | undefined>(
    profile.equipped.aksesori
  );

  const [previewPose, setPreviewPose] = useState<ShinobiSheetAction>('idle');
  const [replayKey, setReplayKey] = useState<number>(0);
  const [facing, setFacing] = useState<'right' | 'left'>('right');
  const [zoom, setZoom] = useState<number>(1.04);
  const [showSheetInspector, setShowSheetInspector] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const previewProfile = useMemo<NinjaProfile>(
    () => ({
      ...profile,
      appearance: draftAppearance,
      equipped: {
        ...profile.equipped,
        badan: draftBodyId,
        senjata: draftWeaponId,
        aksesori: draftAccessoryId,
      },
    }),
    [profile, draftAppearance, draftBodyId, draftWeaponId, draftAccessoryId]
  );

  const previewVisuals = useMemo(
    () => resolvePlayerEquipmentVisuals(previewProfile),
    [previewProfile]
  );
  const previewStats = useMemo(
    () => computeNinjaStats(previewProfile),
    [previewProfile]
  );

  const ownedEquipment = useMemo<EquipmentDef[]>(
    () =>
      profile.ownedEquipmentIds
        .map((id) => resolveEquipmentById(profile, id))
        .filter((eq): eq is EquipmentDef => eq !== undefined),
    [profile]
  );

  const ownedBodies = useMemo(
    () => ownedEquipment.filter((e) => e.slot === 'badan'),
    [ownedEquipment]
  );
  const ownedWeapons = useMemo(
    () => ownedEquipment.filter((e) => e.slot === 'senjata'),
    [ownedEquipment]
  );
  const ownedAccessories = useMemo(
    () => ownedEquipment.filter((e) => e.slot === 'aksesori'),
    [ownedEquipment]
  );

  const equippedBodyDef = resolveEquipmentById(previewProfile, draftBodyId);
  const equippedWeaponDef = resolveEquipmentById(previewProfile, draftWeaponId);
  const equippedAccessoryDef = draftAccessoryId
    ? resolveEquipmentById(previewProfile, draftAccessoryId)
    : undefined;
  const activeHairOpt = getHairStyleOption(
    draftAppearance.gender,
    draftAppearance.hairStyle ?? 0
  );

  const isDirty = useMemo(() => {
    const baseApp = JSON.stringify(normalizeAppearance(profile.appearance));
    const curApp = JSON.stringify(draftAppearance);
    return (
      baseApp !== curApp ||
      draftBodyId !== profile.equipped.badan ||
      draftWeaponId !== profile.equipped.senjata ||
      (draftAccessoryId ?? '') !== (profile.equipped.aksesori ?? '')
    );
  }, [profile, draftAppearance, draftBodyId, draftWeaponId, draftAccessoryId]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleSelectBody = (item: EquipmentDef) => {
    soundFx.playEquip();
    setDraftBodyId(item.id);
    const nextCostumeId =
      item.ninjaSagaCostumeId ?? getDefaultNinjaSagaCostume(draftAppearance.gender);
    setDraftAppearance((prev) => ({
      ...prev,
      ninjaSagaCostumeId: nextCostumeId,
    }));
  };

  const handleSave = () => {
    soundFx.playEquip();
    const syncedCostumeId =
      equippedBodyDef?.ninjaSagaCostumeId ??
      getDefaultNinjaSagaCostume(draftAppearance.gender);
    onUpdateProfile({
      ...profile,
      appearance: {
        ...draftAppearance,
        ninjaSagaCostumeId: syncedCostumeId,
      },
      equipped: {
        ...profile.equipped,
        badan: draftBodyId,
        senjata: draftWeaponId,
        aksesori: draftAccessoryId,
      },
    });
    showToast('Gaya Kepala & Perlengkapan Shinobi tersimpan!');
  };

  const handleReset = () => {
    soundFx.playUnequip();
    setDraftAppearance(normalizeAppearance(profile.appearance));
    setDraftBodyId(profile.equipped.badan);
    setDraftWeaponId(profile.equipped.senjata);
    setDraftAccessoryId(profile.equipped.aksesori);
    setPreviewPose('idle');
    showToast('Dikembalikan ke setelan terakhir.');
  };

  const renderCompactGearChip = (
    item: EquipmentDef,
    isEquipped: boolean,
    onSelect: () => void
  ) => {
    const plusLv = getEquipmentPlusLevel(profile, item.id);
    const enhanced = getEnhancedEquipmentStats(item, plusLv);
    const isGold = item.bgTier === 'emas' || Boolean(item.passiveSkill);
    const topStat =
      enhanced.bonusDamage > 0
        ? `ATK +${enhanced.bonusDamage}`
        : enhanced.bonusMaxHp > 0
        ? `HP +${enhanced.bonusMaxHp}`
        : enhanced.bonusSpeed > 0
        ? `SPD +${enhanced.bonusSpeed}`
        : enhanced.bonusCrit > 0
        ? `CRIT +${enhanced.bonusCrit}%`
        : 'Kosmetik';

    return (
      <button
        key={item.id}
        type="button"
        onClick={onSelect}
        title={
          item.passiveSkill
            ? `${item.name} — ${topStat} | ★ ${item.passiveSkill.name}: ${item.passiveSkill.description}`
            : `${item.name} — ${topStat}`
        }
        className={`flex items-center gap-2 rounded-lg border-2 p-1.5 text-left transition-all cursor-pointer ${
          isEquipped
            ? 'border-[#1A120B] bg-[#54341C] text-[#FEF3C7] ring-2 ring-[#FACC15]'
            : isGold
            ? 'border-[#B45309] bg-gradient-to-b from-[#FFF6D6] to-[#F4D98B] text-[#2B190B] hover:brightness-105'
            : 'border-[#8A653E] bg-[#F2DFBA] text-[#2B190B] hover:border-[#1A120B] hover:bg-[#FFF5DF]'
        }`}
      >
        <div
          className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#1A120B]/50 ${
            isGold ? 'bg-[#FEF3C7]' : 'bg-[#FFFDF6]'
          }`}
        >
          <EquipmentItemIcon equipment={item} plusLevel={plusLv} size={34} />
          {isGold && (
            <Star className="pointer-events-none absolute -right-1 -top-1 h-3 w-3 fill-[#F59E0B] text-[#1A120B]" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[11px] font-extrabold leading-tight">
            {item.name}
            {plusLv > 0 ? ` +${plusLv}` : ''}
          </div>
          <div
            className={`truncate font-mono-num text-[9.5px] font-bold ${
              isEquipped ? 'text-[#FDE68A]' : 'text-[#6B4426]'
            }`}
          >
            {topStat}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#120904]/76 p-2 sm:p-4 backdrop-blur-[1.5px]">
      <div className="ns-wood-frame relative flex h-[92vh] max-h-[780px] w-full max-w-[1120px] flex-col rounded-xl p-[6px]">
        <RivetedCornerBrackets size="md" />
        <div className="ns-parchment-canvas relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[8px] border-2 border-[#3C2210] shadow-[inset_0_0_0_1.5px_rgba(255,241,212,0.42)]">
          <ParchmentSwirlWatermark />

          {/* Header Bar */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#6B4121] bg-gradient-to-b from-[#694022] via-[#533118] to-[#3E2310] px-4 py-2.5 text-[#FEF3C7]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#F56A4E] via-[#D43321] to-[#8F160B] text-white shadow-md">
                <Shirt className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-ns-title ns-outline text-lg sm:text-xl font-bold tracking-wide text-[#FFF4DC] leading-tight">
                  Rumah &amp; Studio Shinobi
                </h2>
                <p className="truncate text-[11px] font-semibold text-[#E8CFA5]">
                  Panel Ringkas · Kustomisasi Kepala + Ganti Body Full, Senjata &amp; Back Item Dimiliki
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onOpenShop && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playMedallion();
                    onOpenShop();
                  }}
                  className="ns-btn-parchment inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Toko
                </button>
              )}
              {isDirty && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="ns-btn-parchment inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={handleSave}
                className="ns-btn-emerald ns-outline-sm inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                <Save className="h-3.5 w-3.5" />
                Simpan
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playModalClose();
                  onClose();
                }}
                aria-label="Tutup Rumah"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#F76E59] via-[#D43222] to-[#91150B] text-white hover:brightness-110 cursor-pointer"
              >
                <X className="h-4.5 w-4.5 stroke-[3]" />
              </button>
            </div>
          </div>

          {toast && (
            <div className="pointer-events-none absolute left-1/2 top-16 z-30 -translate-x-1/2 rounded-lg border-2 border-[#1A0F07] bg-[#166534] px-3.5 py-1.5 text-xs font-extrabold text-[#FEF3C7] shadow-lg flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5" />
              {toast}
            </div>
          )}

          {/* Main 2-Column Layout: Left Compact Controls | Right Live 60 FPS Preview */}
          <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1.35fr_0.9fr] gap-3 p-3 overflow-hidden">
            {/* LEFT COLUMN: Single-View Fast Panel (No Multi-Tab Sprawl!) */}
            <div className="shinobi-scroll min-h-0 overflow-y-auto pr-1 space-y-3">
              {/* BLOCK 1: OWNED 3-SLOT SWAP (BODY FULL / WEAPON / BACK ITEM — NO COLOR SLIDERS) */}
              <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3 shadow-inner space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#C8A575] pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#1A120B]">
                    <Swords className="h-4 w-4 text-[#92400E]" />
                    <span>Ganti Perlengkapan Dimiliki (Beli Toko / Forge)</span>
                  </div>
                  <span className="text-[10px] font-bold text-[#6B4426]">
                    Pasang utuh tanpa kustom warna
                  </span>
                </div>

                {/* Slot 2: Body / Pakaian Full */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold text-[#3A2315]">
                    <span className="inline-flex items-center gap-1">
                      <Shirt className="h-3.5 w-3.5 text-[#7C4A22]" />
                      Body / Pakaian Full ({ownedBodies.length})
                    </span>
                    <span className="text-[#7C4A22]">{equippedBodyDef?.name ?? '-'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {ownedBodies.map((item) =>
                      renderCompactGearChip(item, draftBodyId === item.id, () =>
                        handleSelectBody(item)
                      )
                    )}
                  </div>
                </div>

                {/* Slot 3: Senjata di Tangan */}
                <div className="border-t border-[#D4B382] pt-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold text-[#3A2315]">
                    <span className="inline-flex items-center gap-1">
                      <Swords className="h-3.5 w-3.5 text-[#7C4A22]" />
                      Senjata di Tangan ({ownedWeapons.length})
                    </span>
                    <span className="text-[#7C4A22]">{equippedWeaponDef?.name ?? '-'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {ownedWeapons.map((item) =>
                      renderCompactGearChip(item, draftWeaponId === item.id, () => {
                        soundFx.playEquip();
                        setDraftWeaponId(item.id);
                      })
                    )}
                  </div>
                </div>

                {/* Slot 4: Back Item (Beli Toko) */}
                <div className="border-t border-[#D4B382] pt-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold text-[#3A2315]">
                    <span className="inline-flex items-center gap-1">
                      <Feather className="h-3.5 w-3.5 text-[#7C4A22]" />
                      Back Item ({ownedAccessories.length})
                    </span>
                    <div className="flex items-center gap-2">
                      {draftAccessoryId && (
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playUnequip();
                            setDraftAccessoryId(undefined);
                          }}
                          className="rounded border border-[#1A120B] bg-[#F2DFBA] px-1.5 py-0.5 text-[10px] font-extrabold text-[#9A3412] hover:bg-white cursor-pointer whitespace-nowrap"
                        >
                          Lepas
                        </button>
                      )}
                      <span className="text-[#7C4A22]">
                        {equippedAccessoryDef?.name ?? 'Kosong'}
                      </span>
                    </div>
                  </div>
                  {ownedAccessories.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#8A653E] bg-[#F2DFBA]/70 px-3 py-2 text-[11px] font-semibold text-[#6B4426]">
                      Belum memiliki Back Item. Beli Gulungan, Sayap, Kipas Perang, atau Ekor Kitsune di Toko Desa.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {ownedAccessories.map((item) =>
                        renderCompactGearChip(item, draftAccessoryId === item.id, () => {
                          if (draftAccessoryId === item.id) {
                            soundFx.playUnequip();
                            setDraftAccessoryId(undefined);
                          } else {
                            soundFx.playEquip();
                            setDraftAccessoryId(item.id);
                          }
                        })
                      )}
                    </div>
                  )}
                </div>

                {/* Active Passive Highlight */}
                {(equippedBodyDef?.passiveSkill ||
                  equippedWeaponDef?.passiveSkill ||
                  equippedAccessoryDef?.passiveSkill) && (
                  <div className="rounded-lg border border-[#B45309] bg-[#FEF3C7] px-2.5 py-1.5 text-[10.5px] font-bold text-[#78350F] space-y-0.5">
                    {equippedBodyDef?.passiveSkill && (
                      <div>
                        ★ Baju: <strong>{equippedBodyDef.passiveSkill.name}</strong> —{' '}
                        {equippedBodyDef.passiveSkill.description}
                      </div>
                    )}
                    {equippedWeaponDef?.passiveSkill && (
                      <div>
                        ★ Senjata: <strong>{equippedWeaponDef.passiveSkill.name}</strong> —{' '}
                        {equippedWeaponDef.passiveSkill.description}
                      </div>
                    )}
                    {equippedAccessoryDef?.passiveSkill && (
                      <div>
                        ★ Back: <strong>{equippedAccessoryDef.passiveSkill.name}</strong> —{' '}
                        {equippedAccessoryDef.passiveSkill.description}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* BLOCK 2: SLOT 1 — KUSTOMISASI KEPALA (COMPACT SINGLE-VIEW) */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 px-1 text-xs font-black text-[#2B190B]">
                  <Sparkles className="h-4 w-4 text-[#B45309]" />
                  <span>Kustomisasi Kepala (Kulit, Rambut, Wajah, Mata, Ikat Kepala &amp; Topi)</span>
                </div>
                <AppearanceCustomizerTabs
                  appearance={draftAppearance}
                  element={profile.primaryElement}
                  showHeadgear
                  compact
                  onOpenShop={onOpenShop}
                  onChange={setDraftAppearance}
                />
              </div>
            </div>

            {/* RIGHT COLUMN: Live 3.7-Head 60 FPS Preview Stage */}
            <div className="flex min-h-0 flex-col rounded-xl border-2 border-[#54341C] bg-[#C8A575] p-3 shadow-inner">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-black text-[#1A120B]">
                    {profile.name}
                  </div>
                  <div className="truncate text-[10px] font-bold text-[#4E311D]">
                    {equippedBodyDef?.name ?? 'Seragam Genin'} · {activeHairOpt.name}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setZoom((z) => Math.max(0.85, +(z - 0.1).toFixed(2)));
                    }}
                    title="Perkecil"
                    className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#1A120B] bg-[#FAF0D7] text-[#2B190B] hover:bg-white cursor-pointer"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(2)));
                    }}
                    title="Perbesar"
                    className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#1A120B] bg-[#FAF0D7] text-[#2B190B] hover:bg-white cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setFacing((f) => (f === 'right' ? 'left' : 'right'));
                    }}
                    title="Balik Arah"
                    className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#1A120B] bg-[#FAF0D7] text-[#2B190B] hover:bg-white cursor-pointer"
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden rounded-xl border-2 border-[#7C532E] bg-gradient-to-b from-[#D7B98E] via-[#C9A473] to-[#B78E5A]">
                <div className="absolute left-2.5 top-2.5 z-10 flex flex-col items-center">
                  <div className="overflow-hidden rounded-full border-2 border-[#1A120B] bg-[#FAF0D7] shadow-md">
                    <ShinobiBustPortrait
                      appearance={previewVisuals.appearance}
                      element={profile.primaryElement}
                      outfitPrimary={previewVisuals.outfitPrimary}
                      outfitAccent={previewVisuals.outfitAccent}
                      size={56}
                      animated
                    />
                  </div>
                  <span className="mt-0.5 text-[9px] font-extrabold text-[#3A2315]">
                    Bust-Up
                  </span>
                </div>

                <div
                  className="transition-transform duration-150"
                  style={{ transform: `scale(${zoom})` }}
                >
                  <ShinobiSprite
                    key={`rumah_pose_${previewPose}_${replayKey}`}
                    appearance={previewVisuals.appearance}
                    element={profile.primaryElement}
                    outfitPrimary={previewVisuals.outfitPrimary}
                    outfitAccent={previewVisuals.outfitAccent}
                    outfitAuraColor={previewVisuals.outfitAuraColor}
                    weaponId={previewVisuals.weaponId}
                    weaponStyle={previewVisuals.weaponStyle}
                    weaponPrimaryColor={previewVisuals.weaponPrimaryColor}
                    weaponAccentColor={previewVisuals.weaponAccentColor}
                    weaponAuraColor={previewVisuals.weaponAuraColor}
                    backStyle={previewVisuals.backStyle}
                    backPrimaryColor={previewVisuals.backPrimaryColor}
                    backAccentColor={previewVisuals.backAccentColor}
                    backAuraColor={previewVisuals.backAuraColor}
                    weaponTier={previewVisuals.weaponTier}
                    bodyTier={previewVisuals.bodyTier}
                    animState={previewPose}
                    facing={facing}
                    size={248}
                  />
                </div>
              </div>

              {/* Action Pose Test Bar + Collapsible 6x6 Spritesheet Inspector */}
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#3A2315]">
                    Uji Animasi 60 FPS (3.7 Kepala · 100% Offline)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setShowSheetInspector((v) => !v);
                    }}
                    className={`rounded border-2 border-[#1A120B] px-2 py-0.5 text-[10px] font-extrabold cursor-pointer whitespace-nowrap ${
                      showSheetInspector
                        ? 'bg-[#54341C] text-[#FDE047]'
                        : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-white'
                    }`}
                  >
                    {showSheetInspector ? 'Tutup Sheet 6×6' : 'Lihat Sheet 6×6'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1">
                  {POSE_BUTTONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        if (p.id === 'attack') soundFx.playSlash();
                        else if (p.id === 'run') soundFx.playSprintDash();
                        else if (p.id === 'dodge') soundFx.playBackhop();
                        else soundFx.playTabSwitch();
                        setPreviewPose(p.id);
                        setReplayKey((k) => k + 1);
                      }}
                      className={`rounded-md border-2 border-[#1A120B] px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        previewPose === p.id
                          ? 'bg-[#54341C] text-[#FDE047]'
                          : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {showSheetInspector && (
                  <ShinobiSpritesheetStripPreview
                    action={previewPose}
                    onSelectAction={(next) => {
                      setPreviewPose(next);
                      setReplayKey((k) => k + 1);
                    }}
                    spec={{
                      appearance: previewVisuals.appearance,
                      element: profile.primaryElement,
                      outfitPrimary: previewVisuals.outfitPrimary,
                      outfitAccent: previewVisuals.outfitAccent,
                      outfitAuraColor: previewVisuals.outfitAuraColor,
                      weaponId: previewVisuals.weaponId,
                      weaponStyle: previewVisuals.weaponStyle,
                      weaponPrimaryColor: previewVisuals.weaponPrimaryColor,
                      weaponAccentColor: previewVisuals.weaponAccentColor,
                      weaponAuraColor: previewVisuals.weaponAuraColor,
                      backStyle: previewVisuals.backStyle,
                      backPrimaryColor: previewVisuals.backPrimaryColor,
                      backAccentColor: previewVisuals.backAccentColor,
                      backAuraColor: previewVisuals.backAuraColor,
                    }}
                  />
                )}
              </div>

              {/* Compact Equipped 3-Slot & Combat Stats Summary */}
              <div className="mt-2 grid grid-cols-3 gap-2 rounded-lg border-2 border-[#7C532E] bg-[#FAF0D7] px-2.5 py-2 text-[11px]">
                <div className="min-w-0">
                  <div className="text-[9px] font-extrabold uppercase text-[#7C4A22]">Body Full</div>
                  <div className="truncate font-extrabold text-[#1A120B]">
                    {equippedBodyDef?.name ?? '-'}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] font-extrabold uppercase text-[#7C4A22]">Senjata</div>
                  <div className="truncate font-extrabold text-[#1A120B]">
                    {equippedWeaponDef?.name ?? '-'}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] font-extrabold uppercase text-[#7C4A22]">Back Item</div>
                  <div className="truncate font-extrabold text-[#1A120B]">
                    {equippedAccessoryDef?.name ?? 'Kosong'}
                  </div>
                </div>
                <div className="col-span-3 flex items-center justify-between border-t border-[#D4B382] pt-1.5 font-mono-num text-[10px] font-extrabold text-[#3A2315]">
                  <span>HP {previewStats.maxHp}</span>
                  <span>CP {previewStats.maxCp}</span>
                  <span>ATK {previewStats.attack}</span>
                  <span>CRIT {previewStats.critChance}%</span>
                  <span>SPD {previewStats.speed}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
