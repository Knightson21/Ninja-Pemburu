import React, { useMemo, useState } from 'react';
import {
  Crown,
  Feather,
  FlaskConical,
  Hammer,
  RotateCcw,
  Shirt,
  Smile,
  Sparkles,
  Swords,
  Trophy,
} from '../sprites/NinjaSagaIcons';
import {
  BLOODLINE_BY_ID,
  CONSUMABLE_CATALOG,
  EQUIPMENT_CATALOG,
  isEquipmentAllowedForGender,
} from '../../game/catalog';
import { computeNinjaStats, resolvePlayerEquipmentVisuals } from '../../game/engine';
import {
  NINJA_SAGA_HAIRS,
  getNinjaSagaHairShopMeta,
  isFreeClassicHair,
  type NinjaSagaHairDef,
} from '../../game/ninjaSagaAssetCatalog';
import { useNinjaSagaHairPreview } from '../../game/ninjaSagaSpriteExtractor';
import { getEquipmentPlusLevel } from '../../game/reincarnationSystem';
import {
  CHARACTER_EMOTES,
  COSMETIC_TITLES,
  WEAPON_AURA_SKINS,
  applyShopGoldDiscount,
  computeVillageBonuses,
  normalizeCosmetics,
  type CharacterEmoteDef,
  type CosmeticTitleDef,
  type WeaponAuraSkinDef,
} from '../../game/villageEconomySystem';
import { soundFx } from '../../game/sound';
import type { ConsumableDef, EquipmentDef, NinjaProfile } from '../../game/types';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { NpcHostBanner } from '../sprites/NpcPortrait';
import { ShinobiSprite, type ShinobiAnimState } from '../sprites/ShinobiSprite';
import { ModalShell } from '../ui/ModalShell';
import { AnimatedCounter, useVfx } from '../vfx';

interface ShopModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onOpenBlacksmith?: () => void;
  onClose: () => void;
}

type ShopCategoryTab = 'senjata' | 'badan' | 'aksesori' | 'headgear' | 'ramuan' | 'butik';
type TierFilter = 'semua' | 'level' | 'putih' | 'emas';

function hasAnyCombatStat(item: {
  bonusDamage: number;
  bonusMaxHp: number;
  bonusMaxCp: number;
  bonusCrit: number;
  bonusDodge: number;
  bonusSpeed: number;
}): boolean {
  return (
    item.bonusDamage > 0 ||
    item.bonusMaxHp > 0 ||
    item.bonusMaxCp > 0 ||
    item.bonusCrit > 0 ||
    item.bonusDodge > 0 ||
    item.bonusSpeed > 0
  );
}

const ShopEquipmentSlotCard: React.FC<{
  eq: EquipmentDef;
  displayPriceGold: number;
  owned: boolean;
  equipped: boolean;
  selected: boolean;
  meetsLevel: boolean;
  plusLevel: number;
  onSelect: () => void;
  onAction: () => void;
}> = React.memo(({ eq, displayPriceGold, owned, equipped, selected, meetsLevel, plusLevel, onSelect, onAction }) => {
  const isGold = eq.bgTier === 'emas';

  return (
    <div className="group flex flex-col items-center">
      <button
        type="button"
        onClick={onSelect}
        title={`${eq.name} (Lv.${eq.minLevel})`}
        className={`relative flex h-24 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-[#1A120B] p-1 transition-transform duration-150 hover:scale-[1.02] cursor-pointer ${
          selected
            ? 'bg-gradient-to-b from-[#3B82A6] to-[#1D4E6B] ring-2 ring-[#FACC15]'
            : 'bg-gradient-to-b from-[#2E5D7A] to-[#1B3A4D]'
        }`}
      >
        <div
          className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded border border-[#1A120B]/70 ${
            isGold
              ? 'bg-gradient-to-b from-[#FFF6B8] via-[#F5C542] to-[#C88412]'
              : 'bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#EAE2D0]'
          }`}
        >
          <span
            className={`pointer-events-none absolute left-1 top-0.5 font-mono-num text-[9.5px] font-black leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.9)] ${
              meetsLevel ? 'text-[#1A120B]' : 'text-[#B91C1C]'
            }`}
          >
            Lv.{eq.minLevel}
          </span>

          {isGold && (
            <span
              className="pointer-events-none absolute right-1 top-0.5 text-[10px] font-black leading-none text-[#78350F] drop-shadow-[0_1px_0_rgba(255,255,255,0.75)]"
              title="Item Bg Emas dengan Efek Tempur Unik"
            >
              ★
            </span>
          )}

          <div className="mt-2 transition-transform duration-150 group-hover:scale-105">
            <EquipmentItemIcon equipment={eq} plusLevel={plusLevel} size={52} />
          </div>
        </div>
      </button>

      <div className="mt-1 w-full text-center">
        <div className="truncate text-[10.5px] font-extrabold leading-tight text-[#24160B]">
          {eq.name}
        </div>
        <div className="font-mono-num text-[9.5px] font-bold text-[#7C2D12]">
          {owned ? (equipped ? 'Aktif' : 'Dimiliki') : `${displayPriceGold.toLocaleString('id-ID')} G`}
        </div>
        <button
          type="button"
          onClick={onAction}
          className={`mt-0.5 w-full rounded border-2 border-[#1A120B] py-0.5 text-[10px] font-extrabold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
            equipped
              ? 'border-[#1E3A5F] bg-[#DBEAFE] text-[#1D4ED8] shadow-inner'
              : owned
              ? 'bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110'
              : 'bg-gradient-to-b from-[#6B4426] via-[#54341C] to-[#3E2412] text-[#FDE047] shadow-[inset_0_1px_0_rgba(255,235,195,0.28)] hover:brightness-110'
          }`}
        >
          {equipped ? 'Terpasang' : owned ? 'Pasang' : 'Coba'}
        </button>
      </div>
    </div>
  );
});
ShopEquipmentSlotCard.displayName = 'ShopEquipmentSlotCard';

const ShopHeadgearSlotCard: React.FC<{
  hair: NinjaSagaHairDef;
  displayPriceGold: number;
  owned: boolean;
  equipped: boolean;
  selected: boolean;
  meetsLevel: boolean;
  onSelect: () => void;
  onAction: () => void;
}> = React.memo(({ hair, displayPriceGold, owned, equipped, selected, meetsLevel, onSelect, onAction }) => {
  const thumbUrl = useNinjaSagaHairPreview(hair.id);
  const meta = getNinjaSagaHairShopMeta(hair.id);
  const isGold = meta?.bgTier === 'emas';
  const minLv = meta?.minLevel ?? 10;

  return (
    <div className="group flex flex-col items-center">
      <button
        type="button"
        onClick={onSelect}
        title={`${hair.name} (Lv.${minLv})`}
        className={`relative flex h-24 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-[#1A120B] p-1 transition-transform duration-150 hover:scale-[1.02] cursor-pointer ${
          selected
            ? 'bg-gradient-to-b from-[#3B82A6] to-[#1D4E6B] ring-2 ring-[#FACC15]'
            : 'bg-gradient-to-b from-[#2E5D7A] to-[#1B3A4D]'
        }`}
      >
        <div
          className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded border border-[#1A120B]/70 ${
            isGold
              ? 'bg-gradient-to-b from-[#FFF6B8] via-[#F5C542] to-[#C88412]'
              : 'bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#EAE2D0]'
          }`}
        >
          <span
            className={`pointer-events-none absolute left-1 top-0.5 font-mono-num text-[9.5px] font-black leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.9)] ${
              meetsLevel ? 'text-[#1A120B]' : 'text-[#B91C1C]'
            }`}
          >
            Lv.{minLv}
          </span>
          {isGold && (
            <span className="pointer-events-none absolute right-1 top-0.5 font-mono-num text-[9px] font-black leading-none text-[#78350F]">
              6F★
            </span>
          )}
          {thumbUrl ? (
            <img
              src={thumbUrl}
              alt={hair.name}
              draggable={false}
              className="mt-2 h-14 w-auto object-contain drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] transition-transform duration-150 group-hover:scale-105"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-[#C49A45]/40" />
          )}
        </div>
      </button>

      <div className="mt-1 w-full text-center">
        <div className="truncate text-[10.5px] font-extrabold leading-tight text-[#24160B]">
          {hair.name}
        </div>
        <div className="font-mono-num text-[9.5px] font-bold text-[#7C2D12]">
          {owned ? (equipped ? 'Aktif' : 'Dimiliki') : `${displayPriceGold.toLocaleString('id-ID')} G`}
        </div>
        <button
          type="button"
          onClick={onAction}
          className={`mt-0.5 w-full rounded border-2 border-[#1A120B] py-0.5 text-[10px] font-extrabold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
            equipped
              ? 'border-[#1E3A5F] bg-[#DBEAFE] text-[#1D4ED8] shadow-inner'
              : owned
              ? 'bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110'
              : 'bg-gradient-to-b from-[#6B4426] via-[#54341C] to-[#3E2412] text-[#FDE047] shadow-[inset_0_1px_0_rgba(255,235,195,0.28)] hover:brightness-110'
          }`}
        >
          {equipped ? 'Terpasang' : owned ? 'Pasang' : 'Coba'}
        </button>
      </div>
    </div>
  );
});
ShopHeadgearSlotCard.displayName = 'ShopHeadgearSlotCard';

export const ShopModal: React.FC<ShopModalProps> = ({
  profile,
  onUpdateProfile,
  onOpenBlacksmith,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const [activeTab, setActiveTab] = useState<ShopCategoryTab>('badan');
  const [tierFilter, setTierFilter] = useState<TierFilter>('semua');
  const [previewPose, setPreviewPose] = useState<ShinobiAnimState>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [previewBodyId, setPreviewBodyId] = useState<string | null>(null);
  const [previewWeaponId, setPreviewWeaponId] = useState<string | null>(null);
  const [previewAccessoryId, setPreviewAccessoryId] = useState<string | null>(null);
  const [previewHairId, setPreviewHairId] = useState<string | null>(null);
  const [previewAuraColor, setPreviewAuraColor] = useState<string | null>(null);
  const [previewEmoteBubble, setPreviewEmoteBubble] = useState<{
    text: string;
    color: string;
  } | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentDef | null>(null);
  const [selectedHair, setSelectedHair] = useState<NinjaSagaHairDef | null>(null);
  const [selectedConsumable, setSelectedConsumable] = useState<ConsumableDef | null>(null);

  const ownedHairIds = profile.ownedHairIds ?? [];
  const villageBonus = useMemo(() => computeVillageBonuses(profile), [profile]);
  const cosmetics = useMemo(() => normalizeCosmetics(profile.cosmetics), [profile.cosmetics]);
  const disc = (gold: number) => applyShopGoldDiscount(gold, profile);

  const shopWeapons = useMemo(
    () =>
      EQUIPMENT_CATALOG.filter((e) => e.source === 'toko' && e.slot === 'senjata').sort(
        (a, b) => a.minLevel - b.minLevel || a.priceGold - b.priceGold
      ),
    []
  );

  const shopBodies = useMemo(
    () =>
      EQUIPMENT_CATALOG.filter(
        (e) =>
          e.source === 'toko' &&
          e.slot === 'badan' &&
          isEquipmentAllowedForGender(e, profile.appearance.gender)
      ).sort((a, b) => a.minLevel - b.minLevel || a.priceGold - b.priceGold),
    [profile.appearance.gender]
  );

  const shopAccessories = useMemo(
    () =>
      EQUIPMENT_CATALOG.filter((e) => e.source === 'toko' && e.slot === 'aksesori').sort(
        (a, b) => a.minLevel - b.minLevel || a.priceGold - b.priceGold
      ),
    []
  );

  const shopHeadgears = useMemo(
    () =>
      NINJA_SAGA_HAIRS.filter((h) => !isFreeClassicHair(h.id)).sort((a, b) => {
        const ma = getNinjaSagaHairShopMeta(a.id);
        const mb = getNinjaSagaHairShopMeta(b.id);
        return (ma?.minLevel ?? 10) - (mb?.minLevel ?? 10) || (ma?.priceGold ?? 0) - (mb?.priceGold ?? 0);
      }),
    []
  );

  const visibleEquipments = useMemo(() => {
    const list =
      activeTab === 'senjata'
        ? shopWeapons
        : activeTab === 'aksesori'
        ? shopAccessories
        : shopBodies;
    return list.filter((eq) => {
      if (tierFilter === 'level' && eq.minLevel > profile.level) return false;
      if (tierFilter === 'putih' && eq.bgTier !== 'putih') return false;
      if (tierFilter === 'emas' && eq.bgTier !== 'emas') return false;
      return true;
    });
  }, [activeTab, shopWeapons, shopAccessories, shopBodies, tierFilter, profile.level]);

  const visibleHeadgears = useMemo(() => {
    return shopHeadgears.filter((h) => {
      const meta = getNinjaSagaHairShopMeta(h.id);
      if (!meta) return false;
      if (tierFilter === 'level' && meta.minLevel > profile.level) return false;
      if (tierFilter === 'putih' && meta.bgTier !== 'putih') return false;
      if (tierFilter === 'emas' && meta.bgTier !== 'emas') return false;
      return true;
    });
  }, [shopHeadgears, tierFilter, profile.level]);

  const virtualProfile: NinjaProfile = useMemo(
    () => ({
      ...profile,
      appearance: {
        ...profile.appearance,
        ninjaSagaHairId: previewHairId ?? profile.appearance.ninjaSagaHairId,
      },
      equipped: {
        ...profile.equipped,
        badan: previewBodyId ?? profile.equipped.badan,
        senjata: previewWeaponId ?? profile.equipped.senjata,
        aksesori: previewAccessoryId ?? profile.equipped.aksesori,
      },
    }),
    [profile, previewBodyId, previewWeaponId, previewAccessoryId, previewHairId]
  );

  const baseStats = useMemo(() => computeNinjaStats(profile), [profile]);
  const previewStats = useMemo(() => computeNinjaStats(virtualProfile), [virtualProfile]);
  const previewVisuals = useMemo(() => resolvePlayerEquipmentVisuals(virtualProfile), [virtualProfile]);
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;

  const hasPreview = Boolean(
    previewBodyId || previewWeaponId || previewAccessoryId || previewHairId || previewAuraColor || previewEmoteBubble
  );

  const handleSelectEquipment = (eq: EquipmentDef) => {
    if (!isEquipmentAllowedForGender(eq, profile.appearance.gender)) return;
    soundFx.playClick();
    setSelectedEquipment(eq);
    setSelectedHair(null);
    setSelectedConsumable(null);
    if (eq.slot === 'badan') setPreviewBodyId(eq.id);
    if (eq.slot === 'senjata') setPreviewWeaponId(eq.id);
    if (eq.slot === 'aksesori') setPreviewAccessoryId(eq.id);
  };

  const handleSelectHair = (hair: NinjaSagaHairDef) => {
    soundFx.playClick();
    setSelectedHair(hair);
    setSelectedEquipment(null);
    setSelectedConsumable(null);
    setPreviewHairId(hair.id);
  };

  const handleSelectConsumable = (item: ConsumableDef) => {
    soundFx.playClick();
    setSelectedConsumable(item);
    setSelectedEquipment(null);
    setSelectedHair(null);
  };

  const handleResetPreview = () => {
    soundFx.playUnequip();
    setPreviewBodyId(null);
    setPreviewWeaponId(null);
    setPreviewAccessoryId(null);
    setPreviewHairId(null);
    setPreviewAuraColor(null);
    setPreviewEmoteBubble(null);
    setPreviewPose('idle');
    setSelectedEquipment(null);
    setSelectedHair(null);
    setSelectedConsumable(null);
  };

  const handleBuyOrEquipEquipment = (eq: EquipmentDef) => {
    if (!isEquipmentAllowedForGender(eq, profile.appearance.gender)) {
      soundFx.playError();
      return;
    }
    const owned = profile.ownedEquipmentIds.includes(eq.id);
    if (owned) {
      if (profile.equipped[eq.slot] === eq.id) return;
      soundFx.playEquip();
      onUpdateProfile({
        ...profile,
        equipped: {
          ...profile.equipped,
          [eq.slot]: eq.id,
        },
        appearance:
          eq.slot === 'badan' && eq.ninjaSagaCostumeId
            ? { ...profile.appearance, ninjaSagaCostumeId: eq.ninjaSagaCostumeId }
            : profile.appearance,
      });
      if (eq.slot === 'badan') setPreviewBodyId(null);
      if (eq.slot === 'senjata') setPreviewWeaponId(null);
      if (eq.slot === 'aksesori') setPreviewAccessoryId(null);
      setFeedback(`${eq.name} kini terpasang.`);
      pushToast({ title: 'Perlengkapan Dipasang', description: `${eq.name} aktif dipakai.`, tone: 'info' });
      return;
    }

    const price = disc(eq.priceGold);
    if (profile.level < eq.minLevel || profile.gold < price) return;
    soundFx.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - price,
      ownedEquipmentIds: [...profile.ownedEquipmentIds, eq.id],
      equipped: {
        ...profile.equipped,
        [eq.slot]: eq.id,
      },
      appearance:
        eq.slot === 'badan' && eq.ninjaSagaCostumeId
          ? { ...profile.appearance, ninjaSagaCostumeId: eq.ninjaSagaCostumeId }
          : profile.appearance,
    });
    if (eq.slot === 'badan') setPreviewBodyId(null);
    if (eq.slot === 'senjata') setPreviewWeaponId(null);
    if (eq.slot === 'aksesori') setPreviewAccessoryId(null);
    setFeedback(`Berhasil membeli & memasang ${eq.name}!`);
    pushToast({
      title: 'Pembelian Berhasil',
      description: `${eq.name} kini tersimpan di koleksi & langsung dipakai.`,
      tone: 'sukses',
    });
  };

  const handleBuyOrEquipHair = (hair: NinjaSagaHairDef) => {
    const meta = getNinjaSagaHairShopMeta(hair.id);
    if (!meta) return;
    const owned = ownedHairIds.includes(hair.id);
    if (owned) {
      if (profile.appearance.ninjaSagaHairId === hair.id) return;
      soundFx.playEquip();
      onUpdateProfile({
        ...profile,
        appearance: {
          ...profile.appearance,
          ninjaSagaHairId: hair.id,
        },
      });
      setPreviewHairId(null);
      setFeedback(`${hair.name} kini dipasang.`);
      pushToast({ title: 'Headgear Dipasang', description: `${hair.name} aktif dipakai.`, tone: 'info' });
      return;
    }

    const price = disc(meta.priceGold);
    if (profile.level < meta.minLevel || profile.gold < price) return;
    soundFx.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - price,
      ownedHairIds: [...ownedHairIds, hair.id],
      appearance: {
        ...profile.appearance,
        ninjaSagaHairId: hair.id,
      },
    });
    setPreviewHairId(null);
    setFeedback(`Berhasil membeli & memasang ${hair.name}!`);
    pushToast({
      title: 'Headgear Dibeli!',
      description: `${hair.name} kini aktif dipakai dan tersimpan di Rumah.`,
      tone: 'sukses',
    });
  };

  const handleBuyConsumable = (item: ConsumableDef, qty: number) => {
    const unitPrice = disc(item.priceGold);
    const total = unitPrice * qty;
    if (profile.gold < total) return;
    soundFx.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - total,
      consumables: {
        ...profile.consumables,
        [item.id]: (profile.consumables[item.id] ?? 0) + qty,
      },
    });
    setFeedback(`Membeli ${qty}x ${item.name}.`);
    pushToast({ title: 'Ramuan Ditambahkan', description: `+${qty} ${item.name}`, tone: 'sukses' });
  };

  const handleBuyOrToggleAura = (skin: WeaponAuraSkinDef) => {
    const owned = cosmetics.ownedWeaponAuraIds.includes(skin.id);
    const equipped = cosmetics.equippedWeaponAuraId === skin.id;
    if (owned) {
      if (equipped) {
        soundFx.playUnequip();
        setPreviewAuraColor(null);
        onUpdateProfile({
          ...profile,
          cosmetics: { ...cosmetics, equippedWeaponAuraId: null },
        });
        setFeedback(`${skin.name} dilepas.`);
      } else {
        soundFx.playEquip();
        setPreviewAuraColor(null);
        onUpdateProfile({
          ...profile,
          cosmetics: { ...cosmetics, equippedWeaponAuraId: skin.id },
        });
        setFeedback(`${skin.name} kini memancar di senjatamu!`);
        pushToast({ title: 'Aura Senjata Aktif', description: skin.name, tone: 'sukses' });
      }
      return;
    }
    const costGold = disc(skin.costGold);
    if (profile.gold < costGold || profile.tp < skin.costTp) {
      soundFx.playError();
      return;
    }
    soundFx.playLevelUp();
    setPreviewAuraColor(null);
    onUpdateProfile({
      ...profile,
      gold: profile.gold - costGold,
      tp: profile.tp - skin.costTp,
      cosmetics: {
        ...cosmetics,
        ownedWeaponAuraIds: [...cosmetics.ownedWeaponAuraIds, skin.id],
        equippedWeaponAuraId: skin.id,
      },
    });
    setFeedback(`Berhasil membeli & memasang ${skin.name}!`);
    pushToast({ title: 'Skin Aura Dibuka!', description: skin.name, tone: 'sukses' });
  };

  const handleBuyOrPreviewEmote = (emote: CharacterEmoteDef) => {
    const owned = cosmetics.ownedEmoteIds.includes(emote.id);
    setPreviewPose(emote.pose);
    setPreviewEmoteBubble({ text: emote.speechText, color: emote.accentColor });
    if (owned) {
      soundFx.playMedallion();
      setFeedback(`Memperagakan emote: ${emote.name}`);
      return;
    }
    const costGold = disc(emote.costGold);
    if (profile.gold < costGold || profile.tp < emote.costTp) {
      soundFx.playError();
      return;
    }
    soundFx.playCoin();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - costGold,
      tp: profile.tp - emote.costTp,
      cosmetics: {
        ...cosmetics,
        ownedEmoteIds: [...cosmetics.ownedEmoteIds, emote.id],
      },
    });
    setFeedback(`Emote ${emote.name} dibuka! Kini dapat dipakai di Desa & Rumah.`);
    pushToast({ title: 'Emote Baru Dibuka!', description: emote.name, tone: 'sukses' });
  };

  const handleBuyOrToggleTitle = (title: CosmeticTitleDef) => {
    const owned = cosmetics.ownedCosmeticTitleIds.includes(title.id);
    const equipped = cosmetics.equippedCosmeticTitleId === title.id;
    if (owned) {
      if (equipped) {
        soundFx.playUnequip();
        onUpdateProfile({
          ...profile,
          cosmetics: { ...cosmetics, equippedCosmeticTitleId: null },
        });
        setFeedback(`Gelar ${title.name} dilepas.`);
      } else {
        soundFx.playEquip();
        onUpdateProfile({
          ...profile,
          cosmetics: { ...cosmetics, equippedCosmeticTitleId: title.id },
        });
        setFeedback(`Gelar "${title.name}" kini aktif (${title.bonusText})!`);
        pushToast({ title: 'Gelar Dipasang', description: `${title.name} (${title.bonusText})`, tone: 'sukses' });
      }
      return;
    }
    const costGold = disc(title.costGold);
    if (profile.gold < costGold || profile.tp < title.costTp) {
      soundFx.playError();
      return;
    }
    soundFx.playLevelUp();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - costGold,
      tp: profile.tp - title.costTp,
      cosmetics: {
        ...cosmetics,
        ownedCosmeticTitleIds: [...cosmetics.ownedCosmeticTitleIds, title.id],
        equippedCosmeticTitleId: title.id,
      },
    });
    setFeedback(`Gelar Eksklusif "${title.name}" dimiliki & dipasang!`);
    pushToast({ title: 'Gelar Eksklusif Dibeli!', description: `${title.name} (${title.bonusText})`, tone: 'sukses' });
  };

  const selectedHairMeta = selectedHair ? getNinjaSagaHairShopMeta(selectedHair.id) : null;

  const statCompareRows = [
    { label: 'ATK', base: baseStats.attack, next: previewStats.attack, suffix: '' },
    { label: 'HP', base: baseStats.maxHp, next: previewStats.maxHp, suffix: '' },
    { label: 'CP', base: baseStats.maxCp, next: previewStats.maxCp, suffix: '' },
    { label: 'CRIT', base: baseStats.critChance, next: previewStats.critChance, suffix: '%' },
    { label: 'Hindar', base: baseStats.dodgeChance, next: previewStats.dodgeChance, suffix: '%' },
    { label: 'SPD', base: baseStats.speed, next: previewStats.speed, suffix: '' },
  ];

  return (
    <ModalShell
      title="Toko Perlengkapan Shinobi"
      subtitle="Beli Baju, Senjata, Headgear Spesial & Ramuan. Klik item untuk pratinjau langsung di kanan!"
      maxWidthClass="max-w-6xl"
      onClose={onClose}
      rightSlot={
        <div className="flex items-center gap-3">
          {onOpenBlacksmith && (
            <button
              type="button"
              onClick={() => {
                soundFx.playMedallion();
                onOpenBlacksmith();
              }}
              className="hidden sm:inline-flex items-center gap-1 rounded-md border-2 border-[#1A120B] bg-[#FAF0D7] px-2.5 py-1 text-[11px] font-extrabold text-[#3A2315] hover:bg-white cursor-pointer whitespace-nowrap"
            >
              <Hammer className="h-3.5 w-3.5 text-[#9A3412]" />
              Ke Bengkel
            </button>
          )}
          <div className="flex items-center gap-2.5 font-mono-num text-sm font-extrabold whitespace-nowrap">
            <span className="text-[#FDE047]">
              <AnimatedCounter value={profile.gold} suffix=" G" />
            </span>
            <span className="text-[#7DD3FC]">
              <AnimatedCounter value={profile.tp} suffix=" TP" />
            </span>
          </div>
        </div>
      }
    >
      <NpcHostBanner buildingId="toko" className="mb-3" />

      {villageBonus.shopDiscountPct > 0 && (
        <div className="mb-2.5 flex items-center justify-between rounded-lg border border-[#15803D] bg-[#EAF7EE] px-3 py-1.5 text-[11px] font-extrabold text-[#14532D]">
          <span>Diskon Pasar Desa aktif (Tier {villageBonus.tier}): seluruh harga Gold dipotong {villageBonus.shopDiscountPct}%</span>
          <span className="font-mono-num">-{villageBonus.shopDiscountPct}% Gold</span>
        </div>
      )}

      {feedback && (
        <div className="mb-3 rounded-lg border-2 border-[#15803D] bg-[#EAF7EE] px-3.5 py-2 text-xs font-bold text-[#14532D]">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#8A653E] pb-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'badan', label: `Baju (${shopBodies.length})`, icon: Shirt },
              { id: 'senjata', label: `Senjata (${shopWeapons.length})`, icon: Swords },
              { id: 'aksesori', label: `Aksesori (${shopAccessories.length})`, icon: Feather },
              { id: 'headgear', label: `Headgear (${shopHeadgears.length})`, icon: Crown },
              { id: 'ramuan', label: `Ramuan (${CONSUMABLE_CATALOG.length})`, icon: FlaskConical },
              { id: 'butik', label: 'Butik & Gelar', icon: Sparkles },
            ] as {
              id: ShopCategoryTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
            }[]
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundFx.playTabSwitch();
                  setActiveTab(t.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1A120B] px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-gradient-to-b from-[#6B4426] to-[#3E2412] text-[#FDE047] shadow-sm'
                    : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-[#FFF9EB]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {t.label}
              </button>
            );
          })}
        </div>

        {activeTab !== 'ramuan' && activeTab !== 'butik' && (
          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'level', label: `≤ Lv.${profile.level}` },
                { id: 'putih', label: 'Bg Putih' },
                { id: 'emas', label: 'Bg Emas ★' },
              ] as { id: TierFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  soundFx.playTabSwitch();
                  setTierFilter(f.id);
                }}
                className={`rounded-md border border-[#1A120B] px-2 py-1 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap ${
                  tierFilter === f.id
                    ? 'bg-[#54341C] text-[#FDE047]'
                    : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-[#FFF9EB]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {activeTab === 'badan' && (
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-0.5 text-[11px] font-bold text-[#5C3A21]">
              <span>
                {profile.appearance.gender === 'wanita'
                  ? 'Koleksi Busana Kunoichi · Khusus Wanita'
                  : 'Koleksi Busana Shinobi · Khusus Pria'}
              </span>
              <span className="font-mono-num text-[#7C4A22]">
                {visibleEquipments.length} / {shopBodies.length} busana ditampilkan
              </span>
            </div>
          )}
          {activeTab === 'butik' ? (
            <div className="shinobi-scroll max-h-[540px] overflow-y-auto space-y-3 pr-1">
              {/* 1. SKIN AURA SENJATA */}
              <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3 shadow-inner space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4B382] pb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#1A120B]">
                    <Sparkles className="h-4 w-4 text-[#B45309]" />
                    <span>Skin Aura Senjata ({cosmetics.ownedWeaponAuraIds.length}/{WEAPON_AURA_SKINS.length})</span>
                  </div>
                  <span className="text-[10.5px] font-bold text-[#6B4426]">
                    Klik kartu untuk coba aura langsung di rig kanan
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {WEAPON_AURA_SKINS.map((skin) => {
                    const owned = cosmetics.ownedWeaponAuraIds.includes(skin.id);
                    const equipped = cosmetics.equippedWeaponAuraId === skin.id;
                    const priceG = disc(skin.costGold);
                    const canBuy = profile.gold >= priceG && profile.tp >= skin.costTp;
                    return (
                      <div
                        key={skin.id}
                        onClick={() => {
                          soundFx.playClick();
                          setPreviewAuraColor(skin.color);
                        }}
                        className={`flex flex-col justify-between rounded-lg border-2 p-2.5 cursor-pointer transition-colors ${
                          equipped
                            ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                            : previewAuraColor === skin.color
                            ? 'border-[#1A120B] bg-[#FFF8DC] ring-2 ring-[#FACC15]'
                            : 'border-[#8A653E] bg-[#FFFDF7] hover:bg-[#FFF8E6]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="h-4 w-4 shrink-0 rounded-full border-2 border-[#1A120B]"
                                style={{
                                  backgroundColor: skin.color,
                                  boxShadow: `0 0 8px ${skin.color}`,
                                }}
                              />
                              <span className="truncate text-xs font-black text-[#1A120B]">
                                {skin.name}
                              </span>
                            </div>
                            {equipped && (
                              <span className="text-[10px] font-extrabold text-[#1D4ED8] whitespace-nowrap">
                                Aktif
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[10.5px] leading-snug text-[#5C3A21]">
                            {skin.description}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#E5D0AA] pt-2">
                          <span className="font-mono-num text-[10px] font-extrabold text-[#7C2D12]">
                            {owned
                              ? equipped
                                ? 'Terpasang di Senjata'
                                : 'Dimiliki'
                              : `${priceG.toLocaleString('id-ID')} G · ${skin.costTp} TP`}
                          </span>
                          <button
                            type="button"
                            disabled={!owned && !canBuy}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBuyOrToggleAura(skin);
                            }}
                            className={`rounded-md border-2 border-[#1A120B] px-2.5 py-0.5 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                              equipped
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : owned
                                ? 'bg-[#166534] text-[#FEF3C7]'
                                : 'bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] text-white'
                            }`}
                          >
                            {equipped ? 'Lepas' : owned ? 'Pasang' : 'Beli & Pakai'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. EMOTE KARAKTER */}
              <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3 shadow-inner space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4B382] pb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#1A120B]">
                    <Smile className="h-4 w-4 text-[#0369A1]" />
                    <span>Emote Karakter ({cosmetics.ownedEmoteIds.length}/{CHARACTER_EMOTES.length})</span>
                  </div>
                  <span className="text-[10.5px] font-bold text-[#6B4426]">
                    Dapat diperagakan di Peta Desa &amp; Kediaman Pribadi
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CHARACTER_EMOTES.map((em) => {
                    const owned = cosmetics.ownedEmoteIds.includes(em.id);
                    const priceG = disc(em.costGold);
                    const canBuy = profile.gold >= priceG && profile.tp >= em.costTp;
                    return (
                      <div
                        key={em.id}
                        onClick={() => {
                          soundFx.playClick();
                          setPreviewPose(em.pose);
                          setPreviewEmoteBubble({ text: em.speechText, color: em.accentColor });
                        }}
                        className="flex flex-col justify-between rounded-lg border-2 border-[#8A653E] bg-[#FFFDF7] p-2.5 cursor-pointer hover:bg-[#FFF8E6]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-[#1A120B]">{em.name}</span>
                            <span
                              className="text-[10px] font-extrabold whitespace-nowrap"
                              style={{ color: em.accentColor }}
                            >
                              Pose: {em.pose.toUpperCase()}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10.5px] italic font-bold text-[#4E311D]">
                            “{em.speechText}”
                          </div>
                          <p className="mt-0.5 text-[10px] text-[#5C3A21]">{em.description}</p>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#E5D0AA] pt-2">
                          <span className="font-mono-num text-[10px] font-extrabold text-[#7C2D12]">
                            {owned
                              ? 'Sudah Dimiliki'
                              : `${priceG.toLocaleString('id-ID')} G · ${em.costTp} TP`}
                          </span>
                          <button
                            type="button"
                            disabled={!owned && !canBuy}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBuyOrPreviewEmote(em);
                            }}
                            className={`rounded-md border-2 border-[#1A120B] px-2.5 py-0.5 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                              owned
                                ? 'bg-[#54341C] text-[#FDE047]'
                                : 'bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] text-white'
                            }`}
                          >
                            {owned ? 'Peragakan' : 'Beli Emote'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. GELAR EKSKLUSIF */}
              <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-3 shadow-inner space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4B382] pb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-black text-[#1A120B]">
                    <Trophy className="h-4 w-4 text-[#B45309]" />
                    <span>Gelar Eksklusif ({cosmetics.ownedCosmeticTitleIds.length}/{COSMETIC_TITLES.length})</span>
                  </div>
                  <span className="text-[10.5px] font-bold text-[#6B4426]">
                    Memberikan bonus stat &amp; Gold saat dipasang
                  </span>
                </div>
                <div className="space-y-2">
                  {COSMETIC_TITLES.map((title) => {
                    const owned = cosmetics.ownedCosmeticTitleIds.includes(title.id);
                    const equipped = cosmetics.equippedCosmeticTitleId === title.id;
                    const priceG = disc(title.costGold);
                    const canBuy = profile.gold >= priceG && profile.tp >= title.costTp;
                    return (
                      <div
                        key={title.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 p-2.5 ${
                          equipped
                            ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                            : 'border-[#8A653E] bg-[#FFFDF7]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="font-display text-xs font-black"
                              style={{ color: title.color }}
                            >
                              ★ {title.name}
                            </span>
                            <span className="font-mono-num text-[10.5px] font-extrabold text-[#15803D]">
                              {title.bonusText}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10.5px] text-[#5C3A21]">{title.description}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {!owned && (
                            <span className="font-mono-num text-[10.5px] font-extrabold text-[#7C2D12] whitespace-nowrap">
                              {priceG.toLocaleString('id-ID')} G · {title.costTp} TP
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={!owned && !canBuy}
                            onClick={() => handleBuyOrToggleTitle(title)}
                            className={`rounded-md border-2 border-[#1A120B] px-3 py-1 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                              equipped
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : owned
                                ? 'bg-[#166534] text-[#FEF3C7]'
                                : 'bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] text-white'
                            }`}
                          >
                            {equipped ? 'Lepas' : owned ? 'Pasang' : 'Beli & Pakai'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : activeTab === 'ramuan' ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CONSUMABLE_CATALOG.map((item) => {
                const qty = profile.consumables[item.id] ?? 0;
                const active = selectedConsumable?.id === item.id;
                const unitGold = disc(item.priceGold);
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectConsumable(item)}
                    className={`flex flex-col justify-between rounded-xl border-2 p-3 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1A120B] bg-[#FFF8DC] ring-2 ring-[#D97706]'
                        : 'border-[#8A653E] bg-[#FAF0D7] hover:bg-[#FFFDF7]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#2E5D7A] to-[#1B3A4D] p-1">
                        <div className="flex h-full w-full items-center justify-center rounded border border-[#1A120B]/70 bg-[#FFFDF8]">
                          <EquipmentItemIcon consumable={item} size={40} />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="font-mono-num text-[#9A3412]">{unitGold.toLocaleString('id-ID')} Gold</span>
                          <span className="font-mono-num text-[#4E311D]">Tas: {qty}</span>
                        </div>
                        <div className="mt-0.5 font-display text-sm font-extrabold text-[#1A120B]">
                          {item.name}
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#5C3A21]">{item.description}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-1.5 border-t border-[#D4B382] pt-2.5">
                      <button
                        type="button"
                        disabled={profile.gold < unitGold}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBuyConsumable(item, 1);
                        }}
                        className="flex-1 rounded-md border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] py-1 text-[11px] font-extrabold text-white hover:brightness-110 disabled:opacity-45 cursor-pointer"
                      >
                        Beli 1
                      </button>
                      <button
                        type="button"
                        disabled={profile.gold < unitGold * 5}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBuyConsumable(item, 5);
                        }}
                        className="flex-1 rounded-md border-2 border-[#1A120B] bg-gradient-to-b from-[#6B4426] to-[#3E2412] py-1 text-[11px] font-extrabold text-[#FDE047] hover:brightness-110 disabled:opacity-45 cursor-pointer"
                      >
                        Beli 5
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="shinobi-scroll max-h-[540px] overflow-y-auto rounded-xl border-2 border-[#6B4426] bg-[#C8A575]/75 p-2.5 shadow-inner">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#9F774B] pb-1.5 text-[10.5px] font-bold text-[#3A2315]">
                <span>
                  Bg Putih = Standar · <strong className="text-[#92400E]">Bg Emas ★ = Efek Tempur Unik</strong>
                </span>
                <span className="font-mono-num">
                  Levelmu: Lv.{profile.level}
                </span>
              </div>

              {activeTab === 'headgear' ? (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {visibleHeadgears.map((hair) => {
                    const meta = getNinjaSagaHairShopMeta(hair.id);
                    const owned = ownedHairIds.includes(hair.id);
                    const equipped = profile.appearance.ninjaSagaHairId === hair.id;
                    const selected = selectedHair?.id === hair.id || previewHairId === hair.id;
                    const meetsLevel = profile.level >= (meta?.minLevel ?? 10);
                    return (
                      <ShopHeadgearSlotCard
                        key={hair.id}
                        hair={hair}
                        displayPriceGold={disc(meta?.priceGold ?? 1000)}
                        owned={owned}
                        equipped={equipped}
                        selected={selected}
                        meetsLevel={meetsLevel}
                        onSelect={() => handleSelectHair(hair)}
                        onAction={() => {
                          handleSelectHair(hair);
                          if (owned && !equipped) handleBuyOrEquipHair(hair);
                        }}
                      />
                    );
                  })}
                  {visibleHeadgears.length === 0 && (
                    <div className="col-span-full rounded-lg border border-[#8A653E] bg-[#FAF0D7] py-8 text-center text-xs font-bold text-[#5C3A21]">
                      Tidak ada headgear pada filter ini.
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {visibleEquipments.map((eq) => {
                    const owned = profile.ownedEquipmentIds.includes(eq.id);
                    const equipped = profile.equipped[eq.slot] === eq.id;
                    const selected =
                      selectedEquipment?.id === eq.id ||
                      (eq.slot === 'badan' && previewBodyId === eq.id) ||
                      (eq.slot === 'senjata' && previewWeaponId === eq.id) ||
                      (eq.slot === 'aksesori' && previewAccessoryId === eq.id);
                    const meetsLevel = profile.level >= eq.minLevel;
                    return (
                      <ShopEquipmentSlotCard
                        key={eq.id}
                        eq={eq}
                        displayPriceGold={disc(eq.priceGold)}
                        owned={owned}
                        equipped={equipped}
                        selected={selected}
                        meetsLevel={meetsLevel}
                        plusLevel={owned ? getEquipmentPlusLevel(profile, eq.id) : 0}
                        onSelect={() => handleSelectEquipment(eq)}
                        onAction={() => {
                          handleSelectEquipment(eq);
                          if (owned && !equipped) handleBuyOrEquipEquipment(eq);
                        }}
                      />
                    );
                  })}
                  {visibleEquipments.length === 0 && (
                    <div className="col-span-full rounded-lg border border-[#8A653E] bg-[#FAF0D7] py-8 text-center text-xs font-bold text-[#5C3A21]">
                      Tidak ada perlengkapan pada filter ini.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="flex flex-col justify-between rounded-xl border-2 border-[#1A120B] bg-[#C8A575] p-3.5 text-[#1A120B] shadow-inner lg:sticky lg:top-0 lg:col-span-5 lg:self-start">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-extrabold text-[#2B190B]">
                {profile.name} · Lv.{profile.level}
              </span>
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'idle', label: 'Siaga' },
                    { id: 'run', label: 'Lari' },
                    { id: 'attack', label: 'Serang' },
                    { id: 'cast', label: 'Jurus' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setPreviewPose(p.id);
                      setPreviewEmoteBubble(null);
                    }}
                    className={`rounded border border-[#1A120B] px-2 py-0.5 text-[10px] font-extrabold cursor-pointer ${
                      previewPose === p.id
                        ? 'bg-[#54341C] text-[#FDE047]'
                        : 'bg-[#FAF0D7] text-[#3A2315]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
                {hasPreview && (
                  <button
                    type="button"
                    onClick={handleResetPreview}
                    title="Reset pratinjau ke perlengkapan terpasang"
                    className="inline-flex items-center gap-0.5 rounded border border-[#1A120B] bg-[#FEE2E2] px-1.5 py-0.5 text-[10px] font-extrabold text-[#991B1B] hover:brightness-95 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="relative mt-2 flex flex-col items-center justify-center rounded-lg border-2 border-[#8A653E] bg-gradient-to-b from-[#DFC496] via-[#D2B07B] to-[#C09A63] py-3">
              {previewEmoteBubble && (
                <div
                  className="mb-1 max-w-[220px] rounded-lg border-2 bg-[#FFFDF7] px-2.5 py-1 text-center text-[10.5px] font-extrabold text-[#1A120B] shadow-md"
                  style={{ borderColor: previewEmoteBubble.color }}
                >
                  “{previewEmoteBubble.text}”
                </div>
              )}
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
                weaponAuraColor={previewAuraColor ?? previewVisuals.weaponAuraColor}
                backStyle={previewVisuals.backStyle}
                backPrimaryColor={previewVisuals.backPrimaryColor}
                backAccentColor={previewVisuals.backAccentColor}
                backAuraColor={previewVisuals.backAuraColor}
                bloodlineColor={bloodline?.color}
                reincarnationCount={profile.reincarnation?.count ?? 0}
                animState={previewPose}
                size={196}
              />
            </div>

            {selectedEquipment ? (
              <div className="mt-3 rounded-lg border-2 border-[#8A653E] bg-[#FAF0D7] p-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-extrabold text-[#1A120B]">
                      {selectedEquipment.name}
                    </div>
                    <div className="mt-0.5 font-mono-num text-[11px] font-bold text-[#6B4426]">
                      Min Lv.{selectedEquipment.minLevel} ·{' '}
                      {selectedEquipment.bgTier === 'emas' ? 'Bg Emas (Premium)' : 'Bg Putih (Standar)'}
                    </div>
                  </div>
                  <div className="font-mono-num shrink-0 text-xs font-extrabold text-[#9A3412]">
                    {disc(selectedEquipment.priceGold).toLocaleString('id-ID')} Gold
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-[#4E311D]">{selectedEquipment.description}</p>

                {hasAnyCombatStat(selectedEquipment) ? (
                  <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 font-mono-num text-[11px] font-extrabold text-[#15803D]">
                    {selectedEquipment.bonusDamage > 0 && <span>+{selectedEquipment.bonusDamage} ATK</span>}
                    {selectedEquipment.bonusMaxHp > 0 && <span>+{selectedEquipment.bonusMaxHp} HP</span>}
                    {selectedEquipment.bonusMaxCp > 0 && <span>+{selectedEquipment.bonusMaxCp} CP</span>}
                    {selectedEquipment.bonusCrit > 0 && <span>+{selectedEquipment.bonusCrit}% CRIT</span>}
                    {selectedEquipment.bonusDodge > 0 && <span>+{selectedEquipment.bonusDodge}% Hindar</span>}
                    {selectedEquipment.bonusSpeed > 0 && <span>+{selectedEquipment.bonusSpeed} SPD</span>}
                  </div>
                ) : (
                  <div className="mt-2 text-[11px] font-bold text-[#6B4426]">
                    Item Kosmetik Klasik — tanpa tambahan stat tempur.
                  </div>
                )}

                {selectedEquipment.passiveSkill && (
                  <div className="mt-2 rounded-md border border-[#C88412] bg-gradient-to-r from-[#FFF6C8] to-[#FCE48B] px-2.5 py-1.5 text-[11px] text-[#3A2315]">
                    <div className="flex items-center gap-1 font-extrabold text-[#92400E]">
                      <Sparkles className="h-3 w-3 shrink-0" />
                      Efek Unik · {selectedEquipment.passiveSkill.name}
                    </div>
                    <div className="mt-0.5">{selectedEquipment.passiveSkill.description}</div>
                  </div>
                )}
              </div>
            ) : selectedHair && selectedHairMeta ? (
              <div className="mt-3 rounded-lg border-2 border-[#8A653E] bg-[#FAF0D7] p-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-extrabold text-[#1A120B]">
                      {selectedHair.name}
                    </div>
                    <div className="mt-0.5 font-mono-num text-[11px] font-bold text-[#6B4426]">
                      Min Lv.{selectedHairMeta.minLevel} ·{' '}
                      {selectedHairMeta.bgTier === 'emas'
                        ? 'Bg Emas (Animasi 6-Frame)'
                        : 'Bg Putih (Topeng Spesial)'}
                    </div>
                  </div>
                  <div className="font-mono-num shrink-0 text-xs font-extrabold text-[#9A3412]">
                    {disc(selectedHairMeta.priceGold).toLocaleString('id-ID')} Gold
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-[#4E311D]">{selectedHairMeta.description}</p>

                {hasAnyCombatStat(selectedHairMeta) ? (
                  <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 font-mono-num text-[11px] font-extrabold text-[#15803D]">
                    {selectedHairMeta.bonusDamage > 0 && <span>+{selectedHairMeta.bonusDamage} ATK</span>}
                    {selectedHairMeta.bonusMaxHp > 0 && <span>+{selectedHairMeta.bonusMaxHp} HP</span>}
                    {selectedHairMeta.bonusMaxCp > 0 && <span>+{selectedHairMeta.bonusMaxCp} CP</span>}
                    {selectedHairMeta.bonusCrit > 0 && <span>+{selectedHairMeta.bonusCrit}% CRIT</span>}
                    {selectedHairMeta.bonusDodge > 0 && <span>+{selectedHairMeta.bonusDodge}% Hindar</span>}
                    {selectedHairMeta.bonusSpeed > 0 && <span>+{selectedHairMeta.bonusSpeed} SPD</span>}
                  </div>
                ) : (
                  <div className="mt-2 text-[11px] font-bold text-[#6B4426]">
                    Topeng Kosmetik Klasik — tanpa tambahan stat tempur.
                  </div>
                )}

                {selectedHairMeta.passiveSkill && (
                  <div className="mt-2 rounded-md border border-[#C88412] bg-gradient-to-r from-[#FFF6C8] to-[#FCE48B] px-2.5 py-1.5 text-[11px] text-[#3A2315]">
                    <div className="flex items-center gap-1 font-extrabold text-[#92400E]">
                      <Sparkles className="h-3 w-3 shrink-0" />
                      Efek Unik · {selectedHairMeta.passiveSkill.name}
                    </div>
                    <div className="mt-0.5">{selectedHairMeta.passiveSkill.description}</div>
                  </div>
                )}
              </div>
            ) : selectedConsumable ? (
              <div className="mt-3 rounded-lg border-2 border-[#8A653E] bg-[#FAF0D7] p-3 text-xs">
                <div className="font-display text-sm font-extrabold text-[#1A120B]">
                  {selectedConsumable.name}
                </div>
                <p className="mt-1 text-[11px] text-[#4E311D]">{selectedConsumable.description}</p>
                <div className="mt-1.5 font-mono-num text-[11px] font-bold text-[#9A3412]">
                  Harga: {disc(selectedConsumable.priceGold).toLocaleString('id-ID')} Gold · Dimiliki:{' '}
                  {profile.consumables[selectedConsumable.id] ?? 0}
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-lg border-2 border-[#8A653E] bg-[#FAF0D7] p-3 text-center text-xs font-semibold text-[#5C3A21]">
                {activeTab === 'butik'
                  ? 'Klik Skin Aura Senjata atau Emote di kiri untuk melihat efeknya langsung pada rig karakter!'
                  : 'Pilih Baju, Senjata, atau Headgear di kiri untuk melihat tampilan & selisih statnya di sini.'}
              </div>
            )}

            <div className="mt-2.5 grid grid-cols-3 gap-x-2 gap-y-1 rounded-lg border-2 border-[#8A653E] bg-[#FAF0D7] px-3 py-2 font-mono-num text-[11px]">
              {statCompareRows.map((row) => {
                const delta = row.next - row.base;
                return (
                  <div key={row.label} className="flex items-center justify-between gap-1">
                    <span className="font-bold text-[#5C3A21]">{row.label}</span>
                    <span className="font-extrabold text-[#1A120B]">
                      {row.next}
                      {row.suffix}
                      {delta !== 0 && (
                        <span className={delta > 0 ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                          {delta > 0 ? `+${delta}` : delta}
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            {selectedEquipment && (() => {
              const owned = profile.ownedEquipmentIds.includes(selectedEquipment.id);
              const equipped = profile.equipped[selectedEquipment.slot] === selectedEquipment.id;
              const meetsLv = profile.level >= selectedEquipment.minLevel;
              const priceGold = disc(selectedEquipment.priceGold);
              const canAfford = profile.gold >= priceGold;
              return (
                <button
                  type="button"
                  disabled={equipped || (!owned && (!meetsLv || !canAfford))}
                  onClick={() => handleBuyOrEquipEquipment(selectedEquipment)}
                  className={`flex-1 rounded-lg border-2 border-[#1A120B] py-2 text-xs font-extrabold transition-all whitespace-nowrap ${
                    equipped
                      ? 'border-[#1E3A5F] bg-[#DBEAFE] text-[#1D4ED8] cursor-default'
                      : 'bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                  }`}
                >
                  {equipped
                    ? 'Terpasang'
                    : owned
                    ? 'Pasang Sekarang'
                    : !meetsLv
                    ? `Butuh Lv.${selectedEquipment.minLevel}`
                    : !canAfford
                    ? 'Gold Kurang'
                    : `Beli (${priceGold.toLocaleString('id-ID')} G)`}
                </button>
              );
            })()}

            {selectedHair && selectedHairMeta && (() => {
              const owned = ownedHairIds.includes(selectedHair.id);
              const equipped = profile.appearance.ninjaSagaHairId === selectedHair.id;
              const meetsLv = profile.level >= selectedHairMeta.minLevel;
              const priceGold = disc(selectedHairMeta.priceGold);
              const canAfford = profile.gold >= priceGold;
              return (
                <button
                  type="button"
                  disabled={equipped || (!owned && (!meetsLv || !canAfford))}
                  onClick={() => handleBuyOrEquipHair(selectedHair)}
                  className={`flex-1 rounded-lg border-2 border-[#1A120B] py-2 text-xs font-extrabold transition-all whitespace-nowrap ${
                    equipped
                      ? 'border-[#1E3A5F] bg-[#DBEAFE] text-[#1D4ED8] cursor-default'
                      : 'bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer'
                  }`}
                >
                  {equipped
                    ? 'Terpasang'
                    : owned
                    ? 'Pasang Sekarang'
                    : !meetsLv
                    ? `Butuh Lv.${selectedHairMeta.minLevel}`
                    : !canAfford
                    ? 'Gold Kurang'
                    : `Beli (${priceGold.toLocaleString('id-ID')} G)`}
                </button>
              );
            })()}

            <button
              type="button"
              disabled={!hasPreview && !selectedEquipment && !selectedHair && !selectedConsumable}
              onClick={handleResetPreview}
              className="inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] px-4 py-2 text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </aside>
      </div>
    </ModalShell>
  );
};
