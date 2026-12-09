import React, { useState } from 'react';
import {
  ChevronRight,
  Coins,
  HelpCircle,
  LogOut,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  User,
} from '../sprites/NinjaSagaIcons';
import {
  BLOODLINE_BY_ID,
  ELEMENT_INFO,
  MATERIAL_CATALOG,
  PET_BY_ID,
  isEquipmentAllowedForGender,
} from '../../game/catalog';
import {
  getEquippedGearPassiveBonuses,
  resolveEquipmentById,
} from '../../game/customEquipmentSystem';
import {
  applyGenderChangeToProfile,
  computeNinjaStats,
  resolvePlayerEquipmentVisuals,
  xpForNextLevel,
} from '../../game/engine';
import {
  NINJA_SAGA_HAIR_BY_ID,
  getDefaultNinjaSagaCostume,
  getNinjaSagaHairShopMeta,
} from '../../game/ninjaSagaAssetCatalog';
import { useNinjaSagaHairPreview } from '../../game/ninjaSagaSpriteExtractor';
import { normalizeHuntingProgress } from '../../game/huntingSystem';
import {
  getEnhancedEquipmentStats,
  getEquipmentPlusLevel,
  getPetEnhanceLevel,
  getPetOwnerPassiveBonuses,
  getReincarnationTitle,
} from '../../game/reincarnationSystem';
import {
  getEquippedStoryTitle,
  getStoryTitlePassiveBonuses,
} from '../../game/storySystem';
import {
  COSMETIC_TITLES,
  WEAPON_AURA_SKINS,
  getEquippedCosmeticTitle,
  getEquippedWeaponAuraSkin,
  normalizeCosmetics,
} from '../../game/villageEconomySystem';
import { soundFx } from '../../game/sound';
import type {
  ElementType,
  EquipmentDef,
  EquipmentSlot,
  Gender,
  NinjaProfile,
} from '../../game/types';
import { AppearanceCustomizerTabs } from '../sprites/AppearanceCustomizerTabs';
import { ElementEmblem } from '../sprites/ElementEmblem';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { MaterialItemIcon } from '../sprites/MaterialItemIcon';
import { ShinobiSprite } from '../sprites/ShinobiSprite';
import { ShinobiBustPortrait } from '../sprites/ShinobiBustPortrait';
import { CharacterConceptStudio } from '../sprites/CharacterConceptStudio';
import { PixiCharacterAuraCanvas } from '../pixi/PixiCharacterAuraCanvas';
import { ModalShell } from '../ui/ModalShell';
import { GoldCloudBadge } from '../ui/NinjaSagaChrome';
import {
  AnimatedCounter,
  SakugaButton,
  useVfx,
  VFX_QUALITY_LABELS,
  type VfxQuality,
} from '../vfx';

interface ProfileModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onReturnToTitle: () => void;
  onOpenShop?: () => void;
  onClose: () => void;
}

/** Exact classic Ninja Saga elemental order: Wind, Fire, Thunder, Water, Earth */
const CLASSIC_ELEMENT_ORDER: ElementType[] = ['angin', 'api', 'petir', 'air', 'tanah'];

const ELEMENT_LABEL_COLORS: Record<ElementType, string> = {
  angin: '#7DF58B',
  api: '#FF784F',
  petir: '#FFE85C',
  air: '#69CEFF',
  tanah: '#DFB178',
};

const GearBagThumb: React.FC<{
  item: EquipmentDef;
  gender: Gender;
  plusLevel: number;
}> = React.memo(({ item, plusLevel }) => {
  return <EquipmentItemIcon equipment={item} plusLevel={plusLevel} size={44} />;
});
GearBagThumb.displayName = 'GearBagThumb';

const OwnedHairBagCard: React.FC<{
  hairId: string;
  active: boolean;
  onEquip: () => void;
}> = React.memo(({ hairId, active, onEquip }) => {
  const hair = NINJA_SAGA_HAIR_BY_ID[hairId];
  const meta = getNinjaSagaHairShopMeta(hairId);
  const thumbUrl = useNinjaSagaHairPreview(hairId);
  if (!hair || !meta) return null;

  const isGold = meta.bgTier === 'emas';
  return (
    <button
      type="button"
      onClick={onEquip}
      className={`flex items-start gap-3 rounded-lg border-2 p-2.5 text-left transition-all cursor-pointer ${
        active
          ? 'border-[#1E40AF] bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white shadow-md'
          : isGold
          ? 'border-[#92400E] bg-gradient-to-r from-[#FFF6D6] to-[#FDE68A] text-[#1A0F07] hover:brightness-105'
          : 'border-[#5D381C] bg-[#F3E4C6] text-[#1A0F07] hover:bg-[#FAF0D7]'
      }`}
    >
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md border-2 border-[#1A0F07] ${
          isGold
            ? 'bg-gradient-to-b from-[#FFF3B0] via-[#F5C542] to-[#C88412]'
            : 'bg-gradient-to-b from-[#FFFFFF] via-[#F8F3E6] to-[#EDE2C8]'
        }`}
      >
        {thumbUrl && (
          <img
            src={thumbUrl}
            alt={hair.name}
            draggable={false}
            className="h-10 w-10 object-contain"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1 text-xs font-extrabold">
          <span className="truncate">{hair.name}</span>
          {active ? (
            <span className="text-[#FEF08A] shrink-0">Dipakai</span>
          ) : isGold ? (
            <Star className="h-3.5 w-3.5 fill-[#B45309] text-[#1A0F07] shrink-0" />
          ) : null}
        </div>
        <div
          className={`mt-0.5 font-mono-num text-[10px] font-bold ${
            active ? 'text-[#DBEAFE]' : 'text-[#5C3A21]'
          }`}
        >
          Lv.{meta.minLevel}
          {meta.bonusDamage > 0 ? ` · +${meta.bonusDamage} ATK` : ''}
          {meta.bonusMaxHp > 0 ? ` · +${meta.bonusMaxHp} HP` : ''}
          {meta.bonusMaxCp > 0 ? ` · +${meta.bonusMaxCp} CP` : ''}
          {meta.bonusCrit > 0 ? ` · +${meta.bonusCrit}% CRIT` : ''}
          {meta.bonusDodge > 0 ? ` · +${meta.bonusDodge}% HND` : ''}
        </div>
        {meta.passiveSkill && (
          <div
            className={`mt-0.5 text-[10px] font-extrabold ${
              active ? 'text-[#FEF08A]' : 'text-[#92400E]'
            }`}
          >
            ★ {meta.passiveSkill.name}: {meta.passiveSkill.description}
          </div>
        )}
      </div>
    </button>
  );
});
OwnedHairBagCard.displayName = 'OwnedHairBagCard';

const HintCircle: React.FC<{ text: string; onShow: (text: string) => void }> = ({
  text,
  onShow,
}) => (
  <button
    type="button"
    title={text}
    onClick={() => {
      soundFx.playClick();
      onShow(text);
    }}
    aria-label={text}
    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#1A0F07] bg-gradient-to-b from-[#FFE680] to-[#C88412] text-[11px] font-black text-[#1A0F07] shadow-xs hover:brightness-110 cursor-pointer"
  >
    ?
  </button>
);

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onUpdateProfile,
  onReturnToTitle,
  onOpenShop,
  onClose,
}) => {
  const { quality, setQuality, prefersReducedMotion, pushToast } = useVfx();
  const [tab, setTab] = useState<'profil' | 'tas' | 'penampilan'>('profil');
  const [portraitMode, setPortraitMode] = useState<'rig' | 'bust' | 'concept'>('rig');
  const [conceptExpanded, setConceptExpanded] = useState(false);
  const [activeHint, setActiveHint] = useState<string | null>(null);

  const stats = computeNinjaStats(profile);
  const nextXp = xpForNextLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / nextXp) * 100));
  const gearVisuals = resolvePlayerEquipmentVisuals(profile);
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;
  const reincCount = profile.reincarnation?.count ?? 0;
  const reincTitle = getReincarnationTitle(reincCount);
  const hunting = normalizeHuntingProgress(profile);
  const gearPassives = getEquippedGearPassiveBonuses(profile);
  const activeOwnedPet = profile.activePetSpeciesId
    ? profile.ownedPets.find((p) => p.speciesId === profile.activePetSpeciesId)
    : undefined;
  const activePetSpecies = activeOwnedPet ? PET_BY_ID[activeOwnedPet.speciesId] : undefined;
  const activePetBonus = getPetOwnerPassiveBonuses(activePetSpecies, activeOwnedPet);
  const equippedStoryTitle = getEquippedStoryTitle(profile);
  const storyTitleBonuses = getStoryTitlePassiveBonuses(profile);
  const cosmetics = normalizeCosmetics(profile.cosmetics);
  const equippedCosmeticTitle = getEquippedCosmeticTitle(profile);
  const equippedWeaponAura = getEquippedWeaponAuraSkin(profile);
  const ownedCosmeticTitles = COSMETIC_TITLES.filter((t) =>
    cosmetics.ownedCosmeticTitleIds.includes(t.id)
  );
  const ownedWeaponAuras = WEAPON_AURA_SKINS.filter((a) =>
    cosmetics.ownedWeaponAuraIds.includes(a.id)
  );

  const toggleCosmeticTitle = (titleId: string) => {
    const isActive = cosmetics.equippedCosmeticTitleId === titleId;
    if (isActive) {
      soundFx.playUnequip();
      onUpdateProfile({
        ...profile,
        cosmetics: { ...cosmetics, equippedCosmeticTitleId: null },
      });
      pushToast({ title: 'Gelar Eksklusif Dilepas', description: 'Gelar dinonaktifkan.', tone: 'info' });
    } else {
      soundFx.playEquip();
      const title = COSMETIC_TITLES.find((t) => t.id === titleId);
      onUpdateProfile({
        ...profile,
        cosmetics: { ...cosmetics, equippedCosmeticTitleId: titleId },
      });
      if (title) {
        pushToast({
          title: 'Gelar Eksklusif Dipasang',
          description: `${title.name} (${title.bonusText})`,
          tone: 'sukses',
        });
      }
    }
  };

  const toggleWeaponAura = (auraId: string) => {
    const isActive = cosmetics.equippedWeaponAuraId === auraId;
    if (isActive) {
      soundFx.playUnequip();
      onUpdateProfile({
        ...profile,
        cosmetics: { ...cosmetics, equippedWeaponAuraId: null },
      });
      pushToast({ title: 'Aura Senjata Dilepas', description: 'Kembali ke pendar bawaan senjata.', tone: 'info' });
    } else {
      soundFx.playEquip();
      const aura = WEAPON_AURA_SKINS.find((a) => a.id === auraId);
      onUpdateProfile({
        ...profile,
        cosmetics: { ...cosmetics, equippedWeaponAuraId: auraId },
      });
      if (aura) {
        pushToast({ title: 'Aura Senjata Dipasang', description: aura.name, tone: 'sukses' });
      }
    }
  };

  const addAttr = (el: ElementType, amount: number) => {
    const actual = Math.min(amount, profile.freeAttributePoints);
    if (actual <= 0) {
      soundFx.playError();
      return;
    }
    soundFx.playStatPoint();
    onUpdateProfile({
      ...profile,
      freeAttributePoints: profile.freeAttributePoints - actual,
      attributes: {
        ...profile.attributes,
        [el]: profile.attributes[el] + actual,
      },
    });
  };

  const resetAttributes = () => {
    const totalAllocated =
      profile.attributes.api +
      profile.attributes.air +
      profile.attributes.petir +
      profile.attributes.angin +
      profile.attributes.tanah;
    if (totalAllocated === 0) {
      soundFx.playError();
      return;
    }
    soundFx.playUnequip();
    onUpdateProfile({
      ...profile,
      freeAttributePoints: profile.freeAttributePoints + totalAllocated,
      attributes: { api: 0, air: 0, petir: 0, angin: 0, tanah: 0 },
    });
    pushToast({
      title: 'Poin Atribut Direset',
      description: `${totalAllocated} poin dikembalikan ke cadangan bebas.`,
      tone: 'info',
    });
  };

  const equipGear = (slot: EquipmentSlot, id?: string) => {
    if (slot === 'aksesori' && (!id || profile.equipped.aksesori === id)) {
      soundFx.playUnequip();
      onUpdateProfile({
        ...profile,
        equipped: {
          ...profile.equipped,
          aksesori: undefined,
        },
      });
      pushToast({
        title: 'Aksesori Dilepas',
        description: 'Back Item dilepas dari punggung Shinobi.',
        tone: 'info',
      });
      return;
    }
    if (!id) return;
    const item = resolveEquipmentById(profile, id);
    if (item && !isEquipmentAllowedForGender(item, profile.appearance.gender)) {
      soundFx.playError();
      pushToast({
        title: 'Busana Tidak Sesuai Gender',
        description: `${item.name} hanya dapat dipakai oleh karakter ${item.allowedGender === 'wanita' ? 'Wanita' : 'Pria'}.`,
        tone: 'gagal',
      });
      return;
    }
    soundFx.playEquip();
    const nextAppearance =
      slot === 'badan'
        ? {
            ...profile.appearance,
            ninjaSagaCostumeId:
              item?.ninjaSagaCostumeId ??
              getDefaultNinjaSagaCostume(profile.appearance.gender),
          }
        : profile.appearance;

    onUpdateProfile({
      ...profile,
      appearance: nextAppearance,
      equipped: {
        ...profile.equipped,
        [slot]: id,
      },
    });
    if (item) {
      pushToast({
        title: 'Perlengkapan Dipasang',
        description: `${item.name} kini aktif dipakai.`,
        tone: 'sukses',
      });
    }
  };

  const equipSpecialHair = (hairId: string) => {
    soundFx.playEquip();
    const hair = NINJA_SAGA_HAIR_BY_ID[hairId];
    onUpdateProfile({
      ...profile,
      appearance: {
        ...profile.appearance,
        ninjaSagaHairId: hairId,
      },
    });
    if (hair) {
      pushToast({
        title: 'Headgear Dipasang',
        description: `${hair.name} kini aktif dipakai.`,
        tone: 'sukses',
      });
    }
  };

  const ownedSpecialHairIds = profile.ownedHairIds ?? [];

  const folderTabs = (
    <div className="flex items-end gap-1">
      {(
        [
          {
            id: 'profil',
            label:
              profile.freeAttributePoints > 0
                ? `Profil (+${profile.freeAttributePoints})`
                : 'Profil',
          },
          { id: 'tas', label: 'Tas & Gear' },
          { id: 'penampilan', label: 'Rambut & Wajah' },
        ] as const
      ).map((t) => {
        const active = tab === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              soundFx.playTabSwitch();
              setTab(t.id);
              setConceptExpanded(false);
            }}
            className={`rounded-t-lg border-2 border-b-0 border-[#1A0F07] px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              active
                ? 'bg-gradient-to-b from-[#F4DFBA] to-[#DEBA8D] text-[#241308] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.75)]'
                : 'bg-gradient-to-b from-[#7B4D29] to-[#4E2E16] text-[#F2DCBA] hover:brightness-110'
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <ModalShell
      title="Profile"
      subtitle={`${profile.rank} · Elemen ${ELEMENT_INFO[profile.primaryElement].name}${bloodline ? ` · ${bloodline.name}` : ''}`}
      emblem={<User className="h-5 w-5 stroke-[2.6]" />}
      topTabs={folderTabs}
      onClose={onClose}
      maxWidthClass="max-w-5xl"
      rightSlot={
        <div className="flex items-center gap-1.5">
          {onOpenShop && (
            <button
              type="button"
              onClick={() => {
                soundFx.playMedallion();
                onOpenShop();
              }}
              className="ns-btn-crimson ns-outline-sm inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Toko</span>
            </button>
          )}
          <SakugaButton
            variant="cedar"
            size="sm"
            onClick={() => {
              soundFx.playModalClose();
              onReturnToTitle();
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ganti Slot</span>
          </SakugaButton>
        </div>
      }
    >
      {tab === 'profil' ? (
        portraitMode === 'concept' && conceptExpanded ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-ns-title ns-outline-sm text-base font-bold text-[#FFF5E0]">
                Studio Konsep Karakter — {profile.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  soundFx.playTabSwitch();
                  setPortraitMode('rig');
                  setConceptExpanded(false);
                }}
                className="ns-btn-wood rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer"
              >
                Kembali ke Profil 3-Kolom
              </button>
            </div>
            <CharacterConceptStudio
              gearVisuals={gearVisuals}
              element={profile.primaryElement}
              bloodlineColor={bloodline?.color}
              reincarnationCount={reincCount}
              characterName={profile.name}
              rankLabel={`${profile.rank} · Lv.${profile.level}`}
              expanded={conceptExpanded}
              onToggleExpand={() => setConceptExpanded((v) => !v)}
            />
          </div>
        ) : (
          <div className="space-y-3">
            {/* Classic 3-Column Ninja Saga Profile Layout */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
              {/* COLUMN 1 (LEFT): Name + Recessed HP/CP/XP + Agility/Crit/Dodge + Gold/TP */}
              <div className="space-y-2.5 lg:col-span-5">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <GoldCloudBadge className="h-5 w-7" />
                    <span className="font-ns-title ns-outline text-xl font-bold text-white truncate">
                      {profile.name}
                    </span>
                  </div>
                  <span className="font-ns-title ns-outline-sm shrink-0 text-xs font-bold text-[#FFE87C]">
                    {reincCount > 0 ? `P${reincCount} · ${reincTitle}` : profile.rank}
                  </span>
                </div>
                {equippedStoryTitle && (
                  <div className="flex flex-wrap items-center justify-between gap-1 px-1 text-[11px] font-extrabold">
                    <span className="text-[#78350F]">
                      ★ Gelar Cerita: {equippedStoryTitle.name}
                    </span>
                    <span className="font-mono-num text-[#15803D]">
                      {storyTitleBonuses.unlockedCount} Gelar
                      {storyTitleBonuses.atkPct > 0 ? ` · +${storyTitleBonuses.atkPct}% ATK` : ''}
                      {storyTitleBonuses.hpPct > 0 ? ` · +${storyTitleBonuses.hpPct}% HP` : ''}
                    </span>
                  </div>
                )}
                {equippedCosmeticTitle && (
                  <div className="flex flex-wrap items-center justify-between gap-1 px-1 text-[11px] font-extrabold">
                    <span style={{ color: equippedCosmeticTitle.color }}>
                      ◆ Gelar Eksklusif: {equippedCosmeticTitle.name}
                    </span>
                    <span className="font-mono-num text-[#15803D]">
                      {equippedCosmeticTitle.bonusText}
                    </span>
                  </div>
                )}

                {/* Main Recessed Vital & Combat Stats Box */}
                <div className="ns-recessed-box space-y-2 rounded-lg p-3">
                  {/* HP Bar */}
                  <div className="grid grid-cols-[44px_1fr] items-center gap-2">
                    <span className="font-ns-title ns-outline-sm text-right text-sm font-bold text-[#FFF6DE]">
                      HP:
                    </span>
                    <div className="ns-bar-track relative h-5 w-full overflow-hidden rounded-[3px]">
                      <div className="ns-bar-sheen h-full w-full bg-gradient-to-b from-[#FF5D4A] via-[#DF2A1C] to-[#981008]" />
                      <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-center font-mono-num text-xs font-extrabold text-white">
                        {stats.maxHp} / {stats.maxHp}
                      </span>
                    </div>
                  </div>

                  {/* CP Bar */}
                  <div className="grid grid-cols-[44px_1fr] items-center gap-2">
                    <span className="font-ns-title ns-outline-sm text-right text-sm font-bold text-[#FFF6DE]">
                      CP:
                    </span>
                    <div className="ns-bar-track relative h-5 w-full overflow-hidden rounded-[3px]">
                      <div className="ns-bar-sheen h-full w-full bg-gradient-to-b from-[#49C5FF] via-[#1B8BE8] to-[#0D53A1]" />
                      <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-center font-mono-num text-xs font-extrabold text-white">
                        {stats.maxCp} / {stats.maxCp}
                      </span>
                    </div>
                  </div>

                  {/* XP Bar */}
                  <div className="grid grid-cols-[44px_1fr] items-center gap-2">
                    <span className="font-ns-title ns-outline-sm text-right text-sm font-bold text-[#FFF6DE]">
                      XP:
                    </span>
                    <div className="ns-bar-track relative h-5 w-full overflow-hidden rounded-[3px]">
                      <div
                        className="ns-bar-sheen h-full bg-gradient-to-b from-[#B2EF3D] via-[#74C419] to-[#4A8A0A] transition-all duration-300"
                        style={{ width: `${Math.max(4, xpPct)}%` }}
                      />
                      <span className="ns-outline-sm pointer-events-none absolute inset-0 flex items-center justify-center font-mono-num text-xs font-extrabold text-white">
                        {profile.xp} / {nextXp}
                      </span>
                    </div>
                  </div>

                  {/* Agility / Critical / Dodge + ATK/DEF */}
                  <div className="mt-2.5 space-y-1.5 border-t border-[#754A26]/70 pt-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <HintCircle
                          text="Agility menentukan urutan giliran bertarung (dinaikkan oleh Elemen Angin & Perlengkapan)."
                          onShow={setActiveHint}
                        />
                        <span className="font-ns-title ns-outline-sm text-sm font-bold text-white">
                          Agility:
                        </span>
                        <AnimatedCounter
                          value={stats.speed}
                          className="ns-outline-sm text-sm font-extrabold text-[#FFF7E0]"
                        />
                      </div>
                      <span className="font-mono-num text-xs font-extrabold text-[#2A1508]">
                        ATK {stats.attack} · DEF {stats.defense}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <HintCircle
                        text="Critical memberi peluang serangan kritis berdaya tinggi (dinaikkan oleh Elemen Petir & Baju/Senjata)."
                        onShow={setActiveHint}
                      />
                      <span className="font-ns-title ns-outline-sm text-sm font-bold text-white">
                        Critical:
                      </span>
                      <span className="font-mono-num ns-outline-sm text-sm font-extrabold text-[#FFF7E0]">
                        {stats.critChance.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <HintCircle
                        text="Dodge memberi peluang menghindari serangan musuh sepenuhnya (dinaikkan oleh Elemen Angin & Headgear)."
                        onShow={setActiveHint}
                      />
                      <span className="font-ns-title ns-outline-sm text-sm font-bold text-white">
                        Dodge:
                      </span>
                      <span className="font-mono-num ns-outline-sm text-sm font-extrabold text-[#FFF7E0]">
                        {stats.dodgeChance.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Recessed Currency & Rank Strip (Gold, TP, Prestige, HR) */}
                <div className="ns-recessed-box rounded-lg p-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#FEF08A] via-[#F5B82E] to-[#B45309] text-[#1A0F07] shadow-xs">
                        <Coins className="h-4 w-4 stroke-[2.5]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#42230E]">
                          Gold
                        </div>
                        <AnimatedCounter
                          value={profile.gold}
                          className="ns-outline-sm text-sm font-extrabold text-[#FFE56B]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#1A0F07] bg-gradient-to-b from-[#7DD3FC] via-[#0284C7] to-[#0C4A6E] font-ns-title text-xs font-black text-white shadow-xs">
                        T
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#42230E]">
                          Talent Point
                        </div>
                        <AnimatedCounter
                          value={profile.tp}
                          className="ns-outline-sm text-sm font-extrabold text-[#B8EBFF]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#754A26]/70 pt-2 font-mono-num text-[11px] font-extrabold text-[#2A1508]">
                    <span>HR {hunting.hunterRank}</span>
                    <span>·</span>
                    <span>Menara Lt.{profile.towerBestFloor ?? 0}</span>
                    <span>·</span>
                    <span className="text-[#4C1D95]">
                      Prestige {(profile.reincarnation?.jiwaChakra ?? 0).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Gelar Eksklusif & Skin Aura Senjata Selector */}
                {(ownedCosmeticTitles.length > 0 || ownedWeaponAuras.length > 0) && (
                  <div className="ns-recessed-box space-y-2 rounded-lg p-2.5 text-[11px]">
                    {ownedCosmeticTitles.length > 0 && (
                      <div>
                        <div className="mb-1 flex items-center justify-between font-extrabold text-[#2A1508]">
                          <span>Gelar Eksklusif Dimiliki ({ownedCosmeticTitles.length})</span>
                          {equippedCosmeticTitle && (
                            <span className="text-[10px] text-[#15803D]">
                              {equippedCosmeticTitle.bonusText}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {ownedCosmeticTitles.map((t) => {
                            const active = cosmetics.equippedCosmeticTitleId === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => toggleCosmeticTitle(t.id)}
                                className={`rounded border-[1.5px] border-[#1A0F07] px-2 py-0.5 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'bg-[#4A2913] text-[#FDE047]'
                                    : 'bg-[#F0DFBE] text-[#2A1508] hover:bg-[#FFF5DF]'
                                }`}
                              >
                                {active ? '✓ ' : ''}
                                {t.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {ownedWeaponAuras.length > 0 && (
                      <div className={ownedCosmeticTitles.length > 0 ? 'border-t border-[#754A26]/40 pt-1.5' : ''}>
                        <div className="mb-1 flex items-center justify-between font-extrabold text-[#2A1508]">
                          <span>Skin Aura Senjata ({ownedWeaponAuras.length})</span>
                          {equippedWeaponAura && (
                            <span className="text-[10px] text-[#0369A1]">
                              {equippedWeaponAura.name}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {ownedWeaponAuras.map((a) => {
                            const active = cosmetics.equippedWeaponAuraId === a.id;
                            return (
                              <button
                                key={a.id}
                                type="button"
                                onClick={() => toggleWeaponAura(a.id)}
                                className={`inline-flex items-center gap-1 rounded border-[1.5px] border-[#1A0F07] px-2 py-0.5 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'bg-[#4A2913] text-[#FDE047]'
                                    : 'bg-[#F0DFBE] text-[#2A1508] hover:bg-[#FFF5DF]'
                                }`}
                              >
                                <span
                                  className="h-2.5 w-2.5 rounded-full border border-[#1A0F07]"
                                  style={{ backgroundColor: a.color }}
                                />
                                {a.name.replace('Skin Aura ', '')}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Compact Sakuga VFX Quality Selector */}
                <div className="ns-recessed-box flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2A1508]">
                    <Sparkles className="h-3.5 w-3.5 text-[#9B1C1C]" />
                    <span>VFX:</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {(['penuh', 'ringan', 'nonaktif'] as VfxQuality[]).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          soundFx.playTabSwitch();
                          setQuality(q);
                          pushToast({
                            title: `Sakuga VFX: ${VFX_QUALITY_LABELS[q]}`,
                            description:
                              q === 'penuh'
                                ? 'Semua impact frame, shockwave, dan partikel aktif.'
                                : q === 'ringan'
                                ? 'Efek halus tanpa guncangan layar keras.'
                                : 'Efek gerak dinonaktifkan untuk kenyamanan maksimal.',
                            tone: 'info',
                          });
                        }}
                        className={`rounded border-[1.5px] border-[#1A0F07] px-2 py-0.5 text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                          quality === q
                            ? 'bg-[#4A2913] text-[#FDE047]'
                            : 'bg-[#F0DFBE] text-[#2A1508] hover:bg-[#FFF5DF]'
                        }`}
                      >
                        {VFX_QUALITY_LABELS[q]}
                      </button>
                    ))}
                  </div>
                  {prefersReducedMotion && (
                    <p className="w-full text-[10px] font-bold text-[#5C2B10]">
                      Reduce Motion sistem aktif — efek gerak otomatis diringankan.
                    </p>
                  )}
                </div>
              </div>

              {/* COLUMN 2 (CENTER): Lv.X + 5 Elemental Attribute Rows + Points Left + Reset Points */}
              <div className="space-y-2 lg:col-span-4">
                <div className="flex items-center justify-between px-0.5">
                  <div className="flex items-center gap-1.5">
                    <GoldCloudBadge className="h-5 w-7" />
                    <span className="font-ns-title ns-outline text-xl font-bold text-white">
                      Lv. {profile.level}
                    </span>
                  </div>
                  {profile.freeAttributePoints >= 5 && (
                    <span className="text-[10.5px] font-extrabold text-[#4E2A10]">
                      Klik kanan / +5 cepat
                    </span>
                  )}
                </div>

                {/* 5 Classic Elemental Rows */}
                <div className="space-y-1.5">
                  {CLASSIC_ELEMENT_ORDER.map((el) => {
                    const info = ELEMENT_INFO[el];
                    const val = profile.attributes[el];
                    const canAdd = profile.freeAttributePoints > 0;
                    return (
                      <div
                        key={el}
                        className="ns-recessed-box flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5"
                      >
                        <div className="flex min-w-0 items-center gap-1.5">
                          <HintCircle
                            text={`Elemen ${info.name}: ${info.statHint}`}
                            onShow={setActiveHint}
                          />
                          <ElementEmblem category={el} size={22} />
                          <span
                            className="font-ns-title ns-outline-sm text-sm sm:text-base font-bold truncate"
                            style={{ color: ELEMENT_LABEL_COLORS[el] }}
                          >
                            {info.name}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <div className="ns-ivory-field flex h-7 w-14 items-center justify-center rounded-[3px] font-mono-num text-sm font-extrabold">
                            {val}
                          </div>

                          <button
                            type="button"
                            disabled={!canAdd}
                            title={`Tambah +1 poin ke ${info.name}`}
                            onClick={() => addAttr(el, 1)}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              if (canAdd) addAttr(el, 5);
                            }}
                            className="ns-btn-steel flex h-7 w-7 items-center justify-center rounded-[4px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            aria-label={`Tambah poin ${info.name}`}
                          >
                            <ChevronRight className="h-4.5 w-4.5 stroke-[3.2]" />
                          </button>

                          {profile.freeAttributePoints >= 5 && (
                            <button
                              type="button"
                              title={`Tambah +5 poin ke ${info.name}`}
                              onClick={() => addAttr(el, 5)}
                              className="ns-btn-wood flex h-7 items-center justify-center rounded-[4px] px-1.5 font-mono-num text-[10px] font-extrabold cursor-pointer"
                            >
                              +5
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Points Left + Classic Red Beveled Reset Points */}
                <div className="ns-recessed-box flex items-center justify-between gap-2.5 rounded-md p-2.5">
                  <div className="flex items-center gap-2">
                    <HintCircle
                      text="Setiap naik level memberimu poin atribut bebas untuk memperkuat salah satu dari 5 elemen."
                      onShow={setActiveHint}
                    />
                    <div>
                      <div className="font-ns-title ns-outline-sm text-xs font-bold text-white leading-none">
                        Points Left
                      </div>
                      <div className="mt-1 flex h-7 min-w-[60px] items-center justify-center rounded-[3px] border-[1.5px] border-[#4A2B13] bg-gradient-to-b from-[#F4E9A4] to-[#DCD07F] px-2 font-mono-num text-sm font-black text-[#1A0F07] shadow-inner">
                        {profile.freeAttributePoints}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={resetAttributes}
                    className="ns-btn-crimson ns-outline-sm inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-ns-title text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Points
                  </button>
                </div>

                {activeHint && (
                  <div className="ns-parchment-card flex items-start justify-between gap-2 rounded-md px-2.5 py-2 text-[11px] font-semibold text-[#2A1508]">
                    <div className="flex items-start gap-1.5">
                      <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#92400E]" />
                      <span>{activeHint}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveHint(null)}
                      className="text-[10px] font-extrabold text-[#921D11] cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                )}
              </div>

              {/* COLUMN 3 (RIGHT): Upright Full-Body Shinobi Standing Directly on Parchment */}
              <div className="flex flex-col items-center justify-between lg:col-span-3">
                <div className="relative flex min-h-[260px] w-full flex-col items-center justify-end pt-2">
                  {/* Subtle aura behind character on the open parchment */}
                  <PixiCharacterAuraCanvas
                    element={profile.primaryElement}
                    bloodlineColor={bloodline?.color}
                    intensity="halus"
                    className="z-[1] opacity-70"
                  />

                  {/* Soft ground shadow under feet */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 h-4 w-28 rounded-full bg-[#3A1E0A]/35 blur-[2px]"
                  />

                  <div className="relative z-10 flex items-center justify-center">
                    {portraitMode === 'rig' ? (
                      <ShinobiSprite
                        appearance={gearVisuals.appearance}
                        bodyEquipmentId={gearVisuals.bodyEquipmentId}
                        element={profile.primaryElement}
                        outfitPrimary={gearVisuals.outfitPrimary}
                        outfitAccent={gearVisuals.outfitAccent}
                        outfitAuraColor={gearVisuals.outfitAuraColor}
                        headgearPrimaryColor={gearVisuals.headgearPrimaryColor}
                        headgearAccentColor={gearVisuals.headgearAccentColor}
                        headgearAuraColor={gearVisuals.headgearAuraColor}
                        headgearTier={gearVisuals.headgearTier}
                        bodyTier={gearVisuals.bodyTier}
                        vambraceStyle={gearVisuals.vambraceStyle}
                        vambracePrimaryColor={gearVisuals.vambracePrimaryColor}
                        vambraceAccentColor={gearVisuals.vambraceAccentColor}
                        vambraceAuraColor={gearVisuals.vambraceAuraColor}
                        vambraceTier={gearVisuals.vambraceTier}
                        greavesStyle={gearVisuals.greavesStyle}
                        greavesPrimaryColor={gearVisuals.greavesPrimaryColor}
                        greavesAccentColor={gearVisuals.greavesAccentColor}
                        greavesAuraColor={gearVisuals.greavesAuraColor}
                        greavesTier={gearVisuals.greavesTier}
                        weaponId={gearVisuals.weaponId}
                        weaponStyle={gearVisuals.weaponStyle}
                        weaponPrimaryColor={gearVisuals.weaponPrimaryColor}
                        weaponAccentColor={gearVisuals.weaponAccentColor}
                        weaponAuraColor={gearVisuals.weaponAuraColor}
                        weaponTier={gearVisuals.weaponTier}
                        backStyle={gearVisuals.backStyle}
                        backPrimaryColor={gearVisuals.backPrimaryColor}
                        backAccentColor={gearVisuals.backAccentColor}
                        backAuraColor={gearVisuals.backAuraColor}
                        modularVisuals={gearVisuals.modularVisuals}
                        bloodlineColor={bloodline?.color}
                        reincarnationCount={reincCount}
                        animState="stand"
                        size={232}
                      />
                    ) : portraitMode === 'bust' ? (
                      <div className="mb-3 overflow-hidden rounded-xl border-2 border-[#4A2B13] shadow-md">
                        <ShinobiBustPortrait
                          appearance={gearVisuals.appearance}
                          element={profile.primaryElement}
                          outfitPrimary={gearVisuals.outfitPrimary}
                          outfitAccent={gearVisuals.outfitAccent}
                          bloodlineColor={bloodline?.color}
                          expression="serius"
                          size={196}
                        />
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Compact View Mode Selector below feet */}
                <div className="mt-1 flex rounded-md border-2 border-[#1A0F07] bg-[#6E4424] p-0.5 shadow-sm">
                  {(
                    [
                      { id: 'rig', label: 'Full-Body' },
                      { id: 'bust', label: 'Bust-Up' },
                      { id: 'concept', label: 'Spritesheet' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        soundFx.playTabSwitch();
                        setPortraitMode(m.id);
                        setConceptExpanded(m.id === 'concept');
                      }}
                      className={`rounded px-2 py-0.5 text-[10.5px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                        portraitMode === m.id
                          ? 'bg-[#F4DFBA] text-[#241308]'
                          : 'text-[#F4DFBA] hover:bg-[#82522D]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Pet Passive / Gold Gear Effects / Monster Set Bonuses (only when active) */}
            {(activePetBonus ||
              gearPassives.activeSkills.length > 0 ||
              gearPassives.activeSetBonuses.length > 0) && (
              <div className="ns-recessed-box grid grid-cols-1 gap-2 rounded-lg p-2.5 text-[11px] md:grid-cols-3">
                {activeOwnedPet && activePetBonus && (
                  <div className="ns-parchment-card rounded-md px-2.5 py-1.5">
                    <div className="font-extrabold text-[#0369A1]">
                      Pasif Pet · {activeOwnedPet.nickname}
                      {getPetEnhanceLevel(activeOwnedPet) > 0
                        ? ` +${getPetEnhanceLevel(activeOwnedPet)}`
                        : ''}
                    </div>
                    <div className="mt-0.5 text-[#3B2110]">
                      <strong>{activePetBonus.name}:</strong>{' '}
                      <span className="font-mono-num">{activePetBonus.summaryText}</span>
                    </div>
                  </div>
                )}

                {gearPassives.activeSkills.length > 0 && (
                  <div className="ns-parchment-card rounded-md px-2.5 py-1.5 md:col-span-2">
                    <div className="font-extrabold text-[#92400E]">
                      ★ Efek Perlengkapan Aktif
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[#3B2110]">
                      {gearPassives.activeSkills.map((ps, idx) => (
                        <span key={`${ps.id}_${idx}`}>
                          <strong>{ps.name}:</strong> {ps.description}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {gearPassives.activeSetBonuses.length > 0 && (
                  <div className="ns-parchment-card rounded-md px-2.5 py-1.5 md:col-span-3">
                    <div className="font-extrabold text-[#92400E]">Bonus Set Zirah Monster</div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[#3B2110]">
                      {gearPassives.activeSetBonuses.map((sb) => (
                        <span key={sb.setId}>
                          <strong>
                            {sb.setName} ({sb.piecesEquipped}/5):
                          </strong>{' '}
                          {sb.summary}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      ) : tab === 'penampilan' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="ns-recessed-box rounded-lg p-3 lg:col-span-8">
            <AppearanceCustomizerTabs
              appearance={profile.appearance}
              element={profile.primaryElement}
              showHeadgear
              compact
              onOpenShop={onOpenShop}
              onChange={(nextAppearance) => {
                if (nextAppearance.gender !== profile.appearance.gender) {
                  const { nextProfile } = applyGenderChangeToProfile(
                    { ...profile, appearance: nextAppearance },
                    nextAppearance.gender
                  );
                  onUpdateProfile(nextProfile);
                  pushToast({
                    title: 'Gender Diubah',
                    description:
                      nextAppearance.gender === 'wanita'
                        ? 'Busana disesuaikan otomatis ke koleksi Kunoichi (Wanita).'
                        : 'Busana disesuaikan otomatis ke koleksi Shinobi (Pria).',
                    tone: 'info',
                  });
                  return;
                }
                onUpdateProfile({
                  ...profile,
                  appearance: nextAppearance,
                });
              }}
            />
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg p-3 lg:col-span-4">
            <ShinobiSprite
              appearance={gearVisuals.appearance}
              bodyEquipmentId={gearVisuals.bodyEquipmentId}
              element={profile.primaryElement}
              outfitPrimary={gearVisuals.outfitPrimary}
              outfitAccent={gearVisuals.outfitAccent}
              outfitAuraColor={gearVisuals.outfitAuraColor}
              headgearPrimaryColor={gearVisuals.headgearPrimaryColor}
              headgearAccentColor={gearVisuals.headgearAccentColor}
              headgearAuraColor={gearVisuals.headgearAuraColor}
              headgearTier={gearVisuals.headgearTier}
              bodyTier={gearVisuals.bodyTier}
              weaponId={gearVisuals.weaponId}
              weaponStyle={gearVisuals.weaponStyle}
              weaponPrimaryColor={gearVisuals.weaponPrimaryColor}
              weaponAccentColor={gearVisuals.weaponAccentColor}
              weaponAuraColor={gearVisuals.weaponAuraColor}
              weaponTier={gearVisuals.weaponTier}
              backStyle={gearVisuals.backStyle}
              backPrimaryColor={gearVisuals.backPrimaryColor}
              backAccentColor={gearVisuals.backAccentColor}
              backAuraColor={gearVisuals.backAuraColor}
              modularVisuals={gearVisuals.modularVisuals}
              bloodlineColor={bloodline?.color}
              reincarnationCount={reincCount}
              animState="idle"
              size={220}
            />
            <span className="mt-2 font-ns-title ns-outline-sm text-base font-bold text-white">
              {profile.name}
            </span>
          </div>
        </div>
      ) : (
        /* TAB: TAS & GEAR */
        <div className="space-y-4">
          {(
            [
              { slot: 'badan', label: 'Baju Dimiliki' },
              { slot: 'senjata', label: 'Senjata Dimiliki' },
              { slot: 'aksesori', label: 'Aksesori / Back Item Dimiliki' },
            ] as { slot: EquipmentSlot; label: string }[]
          ).map(({ slot, label }) => {
            const ownedInSlot = profile.ownedEquipmentIds
              .map((id) => resolveEquipmentById(profile, id))
              .filter(
                (e): e is EquipmentDef =>
                  Boolean(
                    e &&
                      e.slot === slot &&
                      isEquipmentAllowedForGender(e, profile.appearance.gender)
                  )
              );

            return (
              <div key={slot} className="ns-recessed-box rounded-lg p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-ns-title ns-outline-sm text-sm font-bold text-[#FFF4DC]">
                    {label} ({ownedInSlot.length})
                  </h4>
                  {slot === 'aksesori' && profile.equipped.aksesori && (
                    <button
                      type="button"
                      onClick={() => equipGear('aksesori', undefined)}
                      className="rounded border border-[#1A0F07] bg-[#F3E4C6] px-2 py-0.5 text-[10px] font-extrabold text-[#7C2D12] hover:bg-white cursor-pointer whitespace-nowrap"
                    >
                      Lepas Aksesori
                    </button>
                  )}
                </div>
                {ownedInSlot.length === 0 ? (
                  <div className="mt-2 rounded-lg border border-dashed border-[#7C532E] bg-[#F3E4C6]/80 px-3 py-3 text-xs font-semibold text-[#5C3A21]">
                    Belum memiliki Back Item. Beli di Toko Desa (tab Aksesori), tempa di Pandai Besi, atau buru Bos Klasik untuk drop langka!
                  </div>
                ) : (
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {ownedInSlot.map((eq) => {
                    const active = profile.equipped[slot] === eq.id;
                    const plusLv = getEquipmentPlusLevel(profile, eq.id);
                    const eff = getEnhancedEquipmentStats(eq, plusLv);
                    const isGold = eq.bgTier === 'emas' || Boolean(eq.passiveSkill);
                    return (
                      <button
                        key={eq.id}
                        type="button"
                        onClick={() => equipGear(slot, eq.id)}
                        className={`flex items-start gap-2.5 rounded-lg border-2 p-2 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#1E40AF] bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-white shadow-md'
                            : isGold
                            ? 'border-[#92400E] bg-gradient-to-r from-[#FFF6D6] to-[#FDE68A] text-[#1A0F07] hover:brightness-105'
                            : 'border-[#5D381C] bg-[#F3E4C6] text-[#1A0F07] hover:bg-[#FAF0D7]'
                        }`}
                      >
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md border-2 border-[#1A0F07] ${
                            isGold
                              ? 'bg-gradient-to-b from-[#FFF6D6] via-[#F7D774] to-[#D99B26]'
                              : 'bg-gradient-to-b from-[#FFFFFF] via-[#F8F3E6] to-[#EDE2C8]'
                          }`}
                        >
                          <GearBagThumb
                            item={eq}
                            gender={profile.appearance.gender}
                            plusLevel={plusLv}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1 text-xs font-extrabold">
                            <span className="truncate">
                              {eq.name}
                              {plusLv > 0 && (
                                <span
                                  className={`ml-1 font-mono-num ${
                                    active ? 'text-[#FEF08A]' : 'text-[#B91C1C]'
                                  }`}
                                >
                                  +{plusLv}
                                </span>
                              )}
                            </span>
                            {active ? (
                              <span className="text-[#FEF08A] shrink-0 text-[10px]">Dipakai</span>
                            ) : isGold ? (
                              <Star className="h-3.5 w-3.5 fill-[#B45309] text-[#1A0F07] shrink-0" />
                            ) : null}
                          </div>
                          <div
                            className={`mt-0.5 font-mono-num text-[10px] font-bold ${
                              active ? 'text-[#DBEAFE]' : 'text-[#5C3A21]'
                            }`}
                          >
                            Lv.{eq.minLevel}
                            {eff.bonusDamage > 0 ? ` · +${eff.bonusDamage} ATK` : ''}
                            {eff.bonusMaxHp > 0 ? ` · +${eff.bonusMaxHp} HP` : ''}
                            {eff.bonusMaxCp > 0 ? ` · +${eff.bonusMaxCp} CP` : ''}
                            {eff.bonusCrit > 0 ? ` · +${eff.bonusCrit}% CRIT` : ''}
                            {eff.bonusDodge > 0 ? ` · +${eff.bonusDodge}% HND` : ''}
                          </div>
                          {eq.passiveSkill && (
                            <div
                              className={`mt-0.5 text-[10px] font-extrabold ${
                                active ? 'text-[#FEF08A]' : 'text-[#92400E]'
                              }`}
                            >
                              ★ {eq.passiveSkill.name}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                )}
              </div>
            );
          })}

          {/* Owned Special Headgears */}
          <div className="ns-recessed-box rounded-lg p-3">
            <div className="flex items-center justify-between">
              <h4 className="font-ns-title ns-outline-sm text-sm font-bold text-[#FFF4DC]">
                Headgear Spesial Dimiliki ({ownedSpecialHairIds.length})
              </h4>
              {onOpenShop && (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onOpenShop();
                  }}
                  className="ns-btn-crimson ns-outline-sm rounded px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                >
                  Beli di Toko
                </button>
              )}
            </div>
            {ownedSpecialHairIds.length > 0 ? (
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {ownedSpecialHairIds.map((hid) => (
                  <OwnedHairBagCard
                    key={hid}
                    hairId={hid}
                    active={profile.appearance.ninjaSagaHairId === hid}
                    onEquip={() => equipSpecialHair(hid)}
                  />
                ))}
              </div>
            ) : (
              <div className="ns-parchment-card mt-2 rounded-md px-3 py-2 text-xs font-semibold text-[#5C3A21]">
                Belum memiliki Topeng atau Headgear Animasi 6F. Kunjungi Toko Desa untuk membelinya!
              </div>
            )}
          </div>

          {/* Boss Materials */}
          <div className="ns-recessed-box rounded-lg p-3">
            <h4 className="font-ns-title ns-outline-sm text-sm font-bold text-[#FFF4DC]">
              Kantong Material Boss
            </h4>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {MATERIAL_CATALOG.map((m) => (
                <div
                  key={m.id}
                  className="ns-parchment-card flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <MaterialItemIcon material={m} size={22} />
                    <span className="font-bold text-[#241308] truncate">{m.name}</span>
                  </div>
                  <span className="font-mono-num shrink-0 font-extrabold text-[#92400E]">
                    {profile.materials[m.id] ?? 0}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
};
