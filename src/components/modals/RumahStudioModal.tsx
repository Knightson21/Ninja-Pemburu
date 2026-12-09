import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Check,
  Clock,
  Coins,
  Feather,
  FlipHorizontal2,
  Hammer,
  Home,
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
  EQUIPMENT_BY_ID,
  getStarterBodyIdForGender,
  isEquipmentAllowedForGender,
} from '../../game/catalog';
import { getHairStyleOption, normalizeAppearance } from '../../game/customization';
import { countClaimableDailyItems } from '../../game/dailySystem';
import {
  calculateIdlePreview,
  computeNinjaStats,
  formatDurationId,
  resolveBestOwnedBodyForGender,
  resolvePlayerEquipmentVisuals,
} from '../../game/engine';
import { getDefaultNinjaSagaCostume } from '../../game/ninjaSagaAssetCatalog';
import { resolveEquipmentById } from '../../game/customEquipmentSystem';
import {
  getEnhancedEquipmentStats,
  getEquipmentPlusLevel,
} from '../../game/reincarnationSystem';
import {
  computeResidenceBonuses,
  type HomeStationAction,
} from '../../game/villageEconomySystem';
import {
  getActiveVillageEvent,
  normalizeVillageLife,
} from '../../game/villageLifeSystem';
import { soundFx } from '../../game/sound';
import type {
  AppearanceConfig,
  EquipmentDef,
  NinjaProfile,
  VillageBuildingId,
} from '../../game/types';
import { AppearanceCustomizerTabs } from '../sprites/AppearanceCustomizerTabs';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { ShinobiBustPortrait } from '../sprites/ShinobiBustPortrait';
import { ShinobiSprite } from '../sprites/ShinobiSprite';
import {
  ParchmentSwirlWatermark,
  RivetedCornerBrackets,
} from '../ui/NinjaSagaChrome';
import {
  ALL_SHINOBI_SHEET_ACTIONS,
  SHINOBI_ACTION_META,
  type ShinobiSheetAction,
} from '../../game/shinobiSpritesheetEngine';
import { IsometricHouseBuilder } from './IsometricHouseBuilder';

interface RumahStudioModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onOpenShop?: () => void;
  onNavigateBuilding?: (target: VillageBuildingId) => void;
  onClose: () => void;
}

type ActiveStationOverlay = null | 'lemari' | 'cermin' | 'kalender' | 'ruang_latihan';

const POSE_BUTTONS: { id: ShinobiSheetAction; label: string }[] =
  ALL_SHINOBI_SHEET_ACTIONS.map((id) => ({
    id,
    label: SHINOBI_ACTION_META[id].label,
  }));

/**
 * Direct-Entry Interactive Home Modal:
 * - Opens straight into the spacious Isometric House with all 7 preset stations
 *   (Kasur, Lemari, Cermin, Kalender, Dapur, Kamar Mandi, Ruang Latihan Pribadi).
 * - Clicking a station walks the player over and opens its focused interactive overlay.
 * - Optional "Dekorasi" toggle opens the Sims-Social furniture & upgrade drawer.
 */
export const RumahStudioModal: React.FC<RumahStudioModalProps> = ({
  profile,
  onUpdateProfile,
  onOpenShop,
  onNavigateBuilding,
  onClose,
}) => {
  useEffect(() => {
    soundFx.playModalOpen();
  }, []);

  const [showDecorPanel, setShowDecorPanel] = useState(false);
  const [activeStation, setActiveStation] = useState<ActiveStationOverlay>(null);

  // Draft states for Lemari (Equipment Swap) & Cermin (Head Customization)
  const [draftAppearance, setDraftAppearance] = useState<AppearanceConfig>(() =>
    normalizeAppearance(profile.appearance)
  );
  const [draftBodyId, setDraftBodyId] = useState<string>(profile.equipped.badan);
  const [draftWeaponId, setDraftWeaponId] = useState<string>(profile.equipped.senjata);
  const [draftAccessoryId, setDraftAccessoryId] = useState<string | undefined>(
    profile.equipped.aksesori
  );

  // Live preview controls for Lemari / Cermin / Ruang Latihan
  const [previewPose, setPreviewPose] = useState<ShinobiSheetAction>('idle');
  const [replayKey, setReplayKey] = useState<number>(0);
  const [facing, setFacing] = useState<'right' | 'left'>('right');
  const [zoom, setZoom] = useState<number>(1.04);
  const [toast, setToast] = useState<string | null>(null);

  // Sync draft state whenever opening Lemari or Cermin so it reflects latest profile
  useEffect(() => {
    if (activeStation === 'lemari' || activeStation === 'cermin') {
      setDraftAppearance(normalizeAppearance(profile.appearance));
      setDraftBodyId(profile.equipped.badan);
      setDraftWeaponId(profile.equipped.senjata);
      setDraftAccessoryId(profile.equipped.aksesori);
      setPreviewPose('idle');
    }
  }, [activeStation, profile.appearance, profile.equipped.badan, profile.equipped.senjata, profile.equipped.aksesori]);

  const residenceBonus = useMemo(() => computeResidenceBonuses(profile), [profile]);
  const claimableDaily = useMemo(() => countClaimableDailyItems(profile), [profile]);
  const activeEvent = useMemo(() => getActiveVillageEvent(), []);
  const villageLife = useMemo(() => normalizeVillageLife(profile.villageLife), [profile.villageLife]);
  const idlePreview = useMemo(() => calculateIdlePreview(profile), [profile]);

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

  const ownedBodies = useMemo(() => {
    const filtered = ownedEquipment.filter(
      (e) => e.slot === 'badan' && isEquipmentAllowedForGender(e, draftAppearance.gender)
    );
    const starterId = getStarterBodyIdForGender(draftAppearance.gender);
    if (!filtered.some((e) => e.id === starterId)) {
      const starterDef = EQUIPMENT_BY_ID[starterId];
      if (starterDef) return [starterDef, ...filtered];
    }
    return filtered;
  }, [ownedEquipment, draftAppearance.gender]);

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

  const handleTriggerStation = (action: HomeStationAction) => {
    if (
      action === 'lemari' ||
      action === 'cermin' ||
      action === 'kalender' ||
      action === 'ruang_latihan'
    ) {
      setActiveStation(action);
    }
  };

  const handleSelectBody = (item: EquipmentDef) => {
    if (!isEquipmentAllowedForGender(item, draftAppearance.gender)) {
      soundFx.playError();
      return;
    }
    soundFx.playEquip();
    setDraftBodyId(item.id);
    const nextCostumeId =
      item.ninjaSagaCostumeId ?? getDefaultNinjaSagaCostume(draftAppearance.gender);
    setDraftAppearance((prev) => ({
      ...prev,
      ninjaSagaCostumeId: nextCostumeId,
    }));
  };

  const handleAppearanceDraftChange = (nextApp: AppearanceConfig) => {
    if (nextApp.gender !== draftAppearance.gender) {
      const nextBodyId = resolveBestOwnedBodyForGender(profile, nextApp.gender);
      const nextBodyDef =
        resolveEquipmentById(profile, nextBodyId) ?? EQUIPMENT_BY_ID[nextBodyId];
      setDraftBodyId(nextBodyId);
      setDraftAppearance({
        ...nextApp,
        ninjaSagaCostumeId:
          nextBodyDef?.ninjaSagaCostumeId ?? getDefaultNinjaSagaCostume(nextApp.gender),
      });
      showToast(
        nextApp.gender === 'wanita'
          ? 'Gender diubah ke Wanita — busana disesuaikan otomatis.'
          : 'Gender diubah ke Pria — busana disesuaikan otomatis.'
      );
      return;
    }
    setDraftAppearance(nextApp);
  };

  const handleSave = () => {
    soundFx.playEquip();
    const candidateBody =
      resolveEquipmentById(profile, draftBodyId) ?? EQUIPMENT_BY_ID[draftBodyId];
    const safeBodyId =
      candidateBody && isEquipmentAllowedForGender(candidateBody, draftAppearance.gender)
        ? candidateBody.id
        : resolveBestOwnedBodyForGender(profile, draftAppearance.gender);
    const safeBodyDef =
      resolveEquipmentById(profile, safeBodyId) ?? EQUIPMENT_BY_ID[safeBodyId];
    const starterForGender = getStarterBodyIdForGender(draftAppearance.gender);
    const nextOwnedIds = Array.from(
      new Set([...profile.ownedEquipmentIds, starterForGender, safeBodyId])
    );
    const syncedCostumeId =
      safeBodyDef?.ninjaSagaCostumeId ??
      getDefaultNinjaSagaCostume(draftAppearance.gender);
    onUpdateProfile({
      ...profile,
      ownedEquipmentIds: nextOwnedIds,
      appearance: {
        ...draftAppearance,
        ninjaSagaCostumeId: syncedCostumeId,
      },
      equipped: {
        ...profile.equipped,
        badan: safeBodyId,
        senjata: draftWeaponId,
        aksesori: draftAccessoryId,
      },
    });
    showToast(
      activeStation === 'cermin'
        ? 'Penampilan Shinobi tersimpan!'
        : 'Perlengkapan dari Lemari terpasang!'
    );
    setActiveStation(null);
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

  const eventCompletedCount = activeEvent.milestones.filter((m) => {
    const val = villageLife.events.progress[m.metric] ?? 0;
    return val >= m.target || villageLife.events.claimedMilestoneIds.includes(m.id);
  }).length;
  const eventPct = Math.min(
    100,
    Math.round((eventCompletedCount / Math.max(1, activeEvent.milestones.length)) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#120904]/76 p-2 sm:p-4 backdrop-blur-[1.5px]">
      <div className="ns-wood-frame relative flex h-[92vh] max-h-[790px] w-full max-w-[1120px] flex-col rounded-xl p-[6px]">
        <RivetedCornerBrackets size="md" />
        <div className="ns-parchment-canvas relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[8px] border-2 border-[#3C2210] shadow-[inset_0_0_0_1.5px_rgba(255,241,212,0.42)]">
          <ParchmentSwirlWatermark />

          {/* Streamlined Wooden Header (Zero Upfront Tab Sprawl) */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#6B4121] bg-gradient-to-b from-[#694022] via-[#533118] to-[#3E2310] px-4 py-2.5 text-[#FEF3C7]">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#F56A4E] via-[#D43321] to-[#8F160B] text-white shadow-md">
                <Home className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-ns-title ns-outline text-lg font-bold leading-tight tracking-wide text-[#FFF4DC] sm:text-xl">
                  Rumah Pribadi · {residenceBonus.houseTierMeta.name}
                </h2>
                <p className="truncate text-[11px] font-semibold text-[#E8CFA5]">
                  Klik Kasur, Lemari, Cermin, Kalender, Dapur, Kamar Mandi, atau Ruang Latihan di dalam ruangan
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-lg border-2 border-[#1A0F07] bg-[#2D1709] px-2.5 py-1 font-mono-num text-xs font-extrabold text-[#FDE047] whitespace-nowrap">
                <Coins className="h-3.5 w-3.5" />
                {profile.gold.toLocaleString('id-ID')} G
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFx.playTabSwitch();
                  setShowDecorPanel((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1A0F07] px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  showDecorPanel
                    ? 'bg-[#FACC15] text-[#1A120B]'
                    : 'bg-[#54341C] text-[#FEF3C7] hover:bg-[#6E4425]'
                }`}
              >
                <Hammer className="h-3.5 w-3.5" />
                {showDecorPanel ? 'Selesai Dekorasi' : 'Dekorasi & Upgrade'}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFx.playModalClose();
                  onClose();
                }}
                aria-label="Tutup Rumah"
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#F76E59] via-[#D43222] to-[#91150B] text-white hover:brightness-110 cursor-pointer sm:h-9 sm:w-9"
              >
                <X className="h-4.5 w-4.5 stroke-[3]" />
              </button>
            </div>
          </div>

          {toast && (
            <div className="pointer-events-none absolute left-1/2 top-16 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-lg border-2 border-[#1A0F07] bg-[#166534] px-3.5 py-1.5 text-xs font-extrabold text-[#FEF3C7] shadow-lg">
              <Check className="h-3.5 w-3.5" />
              {toast}
            </div>
          )}

          {/* MAIN BODY: DIRECT INTERACTIVE ISOMETRIC ROOM */}
          <div className="shinobi-scroll relative z-10 min-h-0 flex-1 overflow-y-auto p-3">
            <IsometricHouseBuilder
              profile={profile}
              onUpdateProfile={onUpdateProfile}
              showDecorPanel={showDecorPanel}
              onToggleDecorPanel={setShowDecorPanel}
              onTriggerStation={handleTriggerStation}
            />
          </div>

          {/* ── FOCUSED STATION OVERLAY: LEMARI PERLENGKAPAN (EQUIPMENT SWAP) ── */}
          {activeStation === 'lemari' && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#120904]/68 p-3 backdrop-blur-[1px]">
              <div className="flex max-h-full w-full max-w-[940px] flex-col overflow-hidden rounded-xl border-2 border-[#1A120B] bg-[#FAF0D7] shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#6B4121] bg-gradient-to-b from-[#694022] to-[#3E2310] px-4 py-2 text-[#FEF3C7]">
                  <div className="flex items-center gap-2">
                    <Shirt className="h-4.5 w-4.5 text-[#FDE047]" />
                    <div>
                      <div className="font-ns-title text-base font-bold leading-tight">
                        Lemari Perlengkapan
                      </div>
                      <div className="text-[10.5px] text-[#E8CFA5]">
                        Ganti Body Full, Senjata &amp; Back Item milikmu (juga tersedia di Profil)
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onOpenShop && (
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playMedallion();
                          onOpenShop();
                        }}
                        className="ns-btn-parchment inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Toko
                      </button>
                    )}
                    {isDirty && (
                      <button
                        type="button"
                        onClick={handleReset}
                        className="ns-btn-parchment inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSave}
                      className="ns-btn-emerald ns-outline-sm inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-extrabold cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Pasang &amp; Tutup
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playModalClose();
                        setActiveStation(null);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-[#C13020] text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden p-3 lg:grid-cols-[1.35fr_0.85fr]">
                  <div className="shinobi-scroll min-h-0 space-y-3 overflow-y-auto pr-1">
                    {/* Body Full */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold text-[#3A2315]">
                        <span className="inline-flex items-center gap-1">
                          <Shirt className="h-3.5 w-3.5 text-[#7C4A22]" />
                          Body / Pakaian Full ({ownedBodies.length})
                        </span>
                        <span className="text-[#7C4A22]">{equippedBodyDef?.name ?? '-'}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                        {ownedBodies.map((item) =>
                          renderCompactGearChip(item, draftBodyId === item.id, () =>
                            handleSelectBody(item)
                          )
                        )}
                      </div>
                    </div>

                    {/* Weapon */}
                    <div className="border-t border-[#D4B382] pt-2.5">
                      <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold text-[#3A2315]">
                        <span className="inline-flex items-center gap-1">
                          <Swords className="h-3.5 w-3.5 text-[#7C4A22]" />
                          Senjata di Tangan ({ownedWeapons.length})
                        </span>
                        <span className="text-[#7C4A22]">{equippedWeaponDef?.name ?? '-'}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                        {ownedWeapons.map((item) =>
                          renderCompactGearChip(item, draftWeaponId === item.id, () => {
                            soundFx.playEquip();
                            setDraftWeaponId(item.id);
                          })
                        )}
                      </div>
                    </div>

                    {/* Back Item */}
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
                              className="rounded border border-[#1A120B] bg-[#F2DFBA] px-1.5 py-0.5 text-[10px] font-extrabold text-[#9A3412] hover:bg-white cursor-pointer"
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
                          Belum memiliki Back Item. Beli di Toko Desa untuk melengkapi koleksi.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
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
                  </div>

                  {/* Right Live Preview */}
                  <div className="flex flex-col rounded-xl border-2 border-[#54341C] bg-[#C8A575] p-3">
                    <div className="relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden rounded-lg border-2 border-[#7C532E] bg-gradient-to-b from-[#D7B98E] via-[#C9A473] to-[#B78E5A]">
                      <ShinobiSprite
                        appearance={previewVisuals.appearance}
                        bodyEquipmentId={previewVisuals.bodyEquipmentId}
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
                        animState="idle"
                        facing={facing}
                        size={220}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between rounded-lg border border-[#7C532E] bg-[#FAF0D7] px-2.5 py-1.5 font-mono-num text-[10.5px] font-extrabold text-[#3A2315]">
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
          )}

          {/* ── FOCUSED STATION OVERLAY: CERMIN KUSTOMISASI (APPEARANCE) ── */}
          {activeStation === 'cermin' && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#120904]/68 p-3 backdrop-blur-[1px]">
              <div className="flex max-h-full w-full max-w-[940px] flex-col overflow-hidden rounded-xl border-2 border-[#1A120B] bg-[#FAF0D7] shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#6B4121] bg-gradient-to-b from-[#0369A1] to-[#0C4A6E] px-4 py-2 text-[#FEF3C7]">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-[#FDE047]" />
                    <div>
                      <div className="font-ns-title text-base font-bold leading-tight">
                        Cermin Kustomisasi Shinobi
                      </div>
                      <div className="text-[10.5px] text-[#BAE6FD]">
                        Ubah Gender, Warna Kulit, Rambut, Wajah, Mata, Ikat Kepala &amp; Topi
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isDirty && (
                      <button
                        type="button"
                        onClick={handleReset}
                        className="ns-btn-parchment inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSave}
                      className="ns-btn-emerald ns-outline-sm inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-extrabold cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Simpan Gaya
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playModalClose();
                        setActiveStation(null);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-[#C13020] text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden p-3 lg:grid-cols-[1.3fr_0.85fr]">
                  <div className="shinobi-scroll min-h-0 overflow-y-auto pr-1">
                    <AppearanceCustomizerTabs
                      appearance={draftAppearance}
                      element={profile.primaryElement}
                      showHeadgear
                      compact
                      onOpenShop={onOpenShop}
                      onChange={handleAppearanceDraftChange}
                    />
                  </div>

                  <div className="flex flex-col rounded-xl border-2 border-[#54341C] bg-[#C8A575] p-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-black text-[#1A120B]">
                      <span className="truncate">
                        {profile.name} · {activeHairOpt.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          setFacing((f) => (f === 'right' ? 'left' : 'right'));
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#1A120B] bg-[#FAF0D7] text-[#2B190B] hover:bg-white cursor-pointer"
                      >
                        <FlipHorizontal2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="relative flex min-h-[250px] flex-1 items-center justify-center overflow-hidden rounded-lg border-2 border-[#7C532E] bg-gradient-to-b from-[#D7B98E] via-[#C9A473] to-[#B78E5A]">
                      <div className="absolute left-2.5 top-2.5 z-10 overflow-hidden rounded-full border-2 border-[#1A120B] bg-[#FAF0D7] shadow-md">
                        <ShinobiBustPortrait
                          appearance={previewVisuals.appearance}
                          element={profile.primaryElement}
                          outfitPrimary={previewVisuals.outfitPrimary}
                          outfitAccent={previewVisuals.outfitAccent}
                          size={54}
                          animated
                        />
                      </div>
                      <ShinobiSprite
                        appearance={previewVisuals.appearance}
                        bodyEquipmentId={previewVisuals.bodyEquipmentId}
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
                        animState="idle"
                        facing={facing}
                        size={230}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── FOCUSED STATION OVERLAY: KALENDER DESA & JADWAL HARIAN ── */}
          {activeStation === 'kalender' && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#120904]/68 p-3 backdrop-blur-[1px]">
              <div className="w-full max-w-lg overflow-hidden rounded-xl border-2 border-[#1A120B] bg-[#FAF0D7] shadow-2xl">
                <div className="flex items-center justify-between border-b-2 border-[#6B4121] bg-gradient-to-b from-[#991B1B] to-[#7F1D1D] px-4 py-2.5 text-[#FEF3C7]">
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="h-5 w-5 text-[#FDE047]" />
                    <span className="font-ns-title text-base font-bold">
                      Kalender Desa &amp; Jadwal Harian
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playModalClose();
                      setActiveStation(null);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-[#3E2310] text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-3 p-4">
                  {/* Daily Missions Status */}
                  <div className="rounded-xl border-2 border-[#8A653E] bg-[#FFFDF7] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-black text-[#1A120B]">
                          Misi Harian &amp; Roda Undian
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold text-[#5C3A21]">
                          {claimableDaily > 0
                            ? `${claimableDaily} hadiah harian siap diklaim hari ini!`
                            : 'Cek daftar tugas harian dan absen beruntun desa.'}
                        </div>
                      </div>
                      {onNavigateBuilding && (
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playMedallion();
                            onNavigateBuilding('harian');
                          }}
                          className="rounded-lg border-2 border-[#1A120B] bg-[#166534] px-3 py-1.5 text-xs font-extrabold text-[#FEF3C7] hover:brightness-110 cursor-pointer whitespace-nowrap"
                        >
                          Buka Misi Harian
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Active Village Event */}
                  <div className="rounded-xl border-2 border-[#B45309] bg-[#FEF3C7] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#7C2D12]">
                        Event Desa Aktif: {activeEvent.title}
                      </span>
                      <span className="font-mono-num text-[11px] font-extrabold text-[#92400E]">
                        {eventCompletedCount}/{activeEvent.milestones.length} Target
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#5C3A21]">
                      {activeEvent.lore}
                    </p>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-[#7C2D12] bg-[#E7CFA7]">
                      <div
                        className="h-full bg-gradient-to-r from-[#D97706] to-[#16A34A]"
                        style={{ width: `${eventPct}%` }}
                      />
                    </div>
                    {onNavigateBuilding && (
                      <div className="mt-2.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playMedallion();
                            onNavigateBuilding('pedagang');
                          }}
                          className="rounded-lg border-2 border-[#1A120B] bg-[#B45309] px-3 py-1 text-xs font-extrabold text-[#FEF3C7] hover:brightness-110 cursor-pointer"
                        >
                          Kunjungi Papan Event &amp; Pedagang
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── FOCUSED STATION OVERLAY: RUANG LATIHAN PRIBADI ── */}
          {activeStation === 'ruang_latihan' && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#120904]/68 p-3 backdrop-blur-[1px]">
              <div className="flex max-h-full w-full max-w-[780px] flex-col overflow-hidden rounded-xl border-2 border-[#1A120B] bg-[#FAF0D7] shadow-2xl">
                <div className="flex items-center justify-between border-b-2 border-[#6B4121] bg-gradient-to-b from-[#166534] to-[#14532D] px-4 py-2.5 text-[#FEF3C7]">
                  <div className="flex items-center gap-2">
                    <Swords className="h-5 w-5 text-[#FDE047]" />
                    <div>
                      <div className="font-ns-title text-base font-bold leading-tight">
                        Ruang Latihan Pribadi
                      </div>
                      <div className="text-[10.5px] text-[#BBF7D0]">
                        Uji jurus &amp; gerakan shinobi + pantau hasil Idle Dojo rumahmu
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playModalClose();
                      setActiveStation(null);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-[#3E2310] text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-[1.15fr_0.85fr]">
                  {/* Pose Tester */}
                  <div className="flex flex-col rounded-xl border-2 border-[#54341C] bg-[#C8A575] p-2.5">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-black text-[#1A120B]">Latihan Pose &amp; Gerakan</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.1).toFixed(2)))}
                          className="flex h-6 w-6 items-center justify-center rounded border border-[#1A120B] bg-[#FAF0D7] cursor-pointer"
                        >
                          <ZoomOut className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setZoom((z) => Math.min(1.25, +(z + 0.1).toFixed(2)))}
                          className="flex h-6 w-6 items-center justify-center rounded border border-[#1A120B] bg-[#FAF0D7] cursor-pointer"
                        >
                          <ZoomIn className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setFacing((f) => (f === 'right' ? 'left' : 'right'))}
                          className="flex h-6 w-6 items-center justify-center rounded border border-[#1A120B] bg-[#FAF0D7] cursor-pointer"
                        >
                          <FlipHorizontal2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex min-h-[215px] items-center justify-center overflow-hidden rounded-lg border-2 border-[#7C532E] bg-gradient-to-b from-[#D7B98E] via-[#C9A473] to-[#B78E5A]">
                      <div style={{ transform: `scale(${zoom})` }} className="transition-transform">
                        <ShinobiSprite
                          key={`latihan_${previewPose}_${replayKey}`}
                          appearance={previewVisuals.appearance}
                          bodyEquipmentId={previewVisuals.bodyEquipmentId}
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
                          size={210}
                        />
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1">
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
                          className={`rounded-md border-2 border-[#1A120B] px-2 py-0.5 text-[10px] font-extrabold cursor-pointer ${
                            previewPose === p.id
                              ? 'bg-[#54341C] text-[#FDE047]'
                              : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-white'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Private Idle Dojo Summary */}
                  <div className="flex flex-col justify-between gap-3 rounded-xl border-2 border-[#8A653E] bg-[#FFFDF7] p-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#1A120B]">
                        <Clock className="h-4 w-4 text-[#15803D]" />
                        <span>Akumulasi Latihan Idle</span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#5C3A21]">
                        Durasi terkumpul: <strong>{formatDurationId(idlePreview.cappedSeconds)}</strong>{' '}
                        (Batas rumahmu: {idlePreview.maxCapHours} jam · {idlePreview.houseTierName}).
                      </p>
                      <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#C8A575] bg-[#FAF0D7] p-2.5 font-mono-num text-xs font-extrabold">
                        <div className="text-[#15803D]">+{idlePreview.pendingXp} XP</div>
                        <div className="text-[#B45309]">+{idlePreview.pendingGold} Gold</div>
                        <div className="text-[#0369A1]">+{idlePreview.pendingTp} TP</div>
                        <div className="text-[#7E22CE]">+{idlePreview.pendingPetXp} XP Pet</div>
                      </div>
                    </div>

                    {onNavigateBuilding && (
                      <button
                        type="button"
                        onClick={() => {
                          soundFx.playMedallion();
                          onNavigateBuilding('dojo_idle');
                        }}
                        className="w-full rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#16A34A] to-[#166534] py-2 text-xs font-extrabold text-[#FEF3C7] hover:brightness-110 cursor-pointer"
                      >
                        Buka Dojo Idle &amp; Klaim Hasil
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
