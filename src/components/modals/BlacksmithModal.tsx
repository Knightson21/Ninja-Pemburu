import React, { useMemo, useState } from 'react';
import {
  Hammer,
  Paintbrush,
  Shuffle,
  Skull,
  Sparkles,
  Trash2,
} from '../sprites/NinjaSagaIcons';
import {
  BLOODLINE_BY_ID,
  EQUIPMENT_CATALOG,
  MATERIAL_BY_ID,
  isEquipmentAllowedForGender,
} from '../../game/catalog';
import {
  CUSTOM_ARMOR_MODELS,
  CUSTOM_COLOR_SWATCHES,
  CUSTOM_FORGE_CATALYSTS,
  CUSTOM_WEAPON_MODELS,
  OUTLANDERS_PASSIVE_SKILLS,
  SLOT_LABELS,
  buildCustomEquipmentDef,
  previewCustomEquipmentStats,
  resolveEquipmentById,
  type CustomDesignDraft,
  type CustomDesignSlot,
} from '../../game/customEquipmentSystem';
import { resolvePlayerEquipmentVisuals } from '../../game/engine';
import {
  getBulkEquipmentEnhanceCost,
  getEnhancedEquipmentStats,
  getEquipmentPlusLevel,
} from '../../game/reincarnationSystem';
import {
  MAX_EQUIPMENT_QUALITY_TIER,
  applyForgeGoldDiscount,
  getEquipmentQualityMeta,
  getEquipmentQualityTier,
  getEquipmentQualityUpgradeCost,
} from '../../game/villageEconomySystem';
import { soundFx } from '../../game/sound';
import type { EquipmentDef, NinjaProfile } from '../../game/types';
import { EquipmentItemIcon } from '../sprites/EquipmentItemIcon';
import { NpcHostBanner } from '../sprites/NpcPortrait';
import { ShinobiSprite } from '../sprites/ShinobiSprite';
import { ModalShell } from '../ui/ModalShell';
import { AnimatedCounter, useVfx } from '../vfx';
import {
  ClassicEnhanceWorkbench,
  ClassicForgeWorkbench,
} from './ClassicForgeWorkbench';

interface BlacksmithModalProps {
  profile: NinjaProfile;
  onUpdateProfile: (next: NinjaProfile) => void;
  onClose: () => void;
}

type BlacksmithTab = 'monster' | 'atelier' | 'tempa';

const RANDOM_NAMES: Record<CustomDesignSlot, string[]> = {
  kepala: ['Topeng Rimba Bara', 'Mahkota Tanduk Pemburu'],
  badan: [
    'Zirah Sisik Rimba',
    'Mantel Penjaga Rimba',
    'Haori Desa Pemburu',
    'Rompi Taktis Rimba',
    'Zirah Surya Guntur',
  ],
  vambrace: ['Vambrace Cakar Kaki Biru'],
  greaves: ['Greaves Langkah Surya'],
  senjata: [
    'Katana Cakar Kaki Biru',
    'Bilah Kilat Surya',
    'Pedang Raja Bara',
    'Sabit Bayang Rimba',
    'Tombak Petir Penjaga',
  ],
};

export const BlacksmithModal: React.FC<BlacksmithModalProps> = ({
  profile,
  onUpdateProfile,
  onClose,
}) => {
  const { pushToast } = useVfx();
  const [tab, setTab] = useState<BlacksmithTab>('monster');
  const [previewPose, setPreviewPose] = useState<'stand' | 'idle' | 'attack' | 'cast'>('stand');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmDeleteCustomId, setConfirmDeleteCustomId] = useState<string | null>(null);

  const [draft, setDraft] = useState<CustomDesignDraft>({
    name: 'Katana Taring Pemburu',
    slot: 'senjata',
    headModel: 'tanduk_oni',
    armorModel: 'zirah_samurai',
    vambraceModel: 'cakar_wyvern',
    greavesModel: 'sepatu_cakar',
    weaponModel: 'katana',
    primaryColor: '#1E293B',
    accentColor: '#DC2626',
    auraColor: '#FACC15',
    catalystTier: 1,
    passiveSkillId: OUTLANDERS_PASSIVE_SKILLS[0].id,
  });

  const monsterForgeGear = useMemo(
    () =>
      EQUIPMENT_CATALOG.filter(
        (e) =>
          e.source === 'boss' &&
          (e.slot === 'badan' || e.slot === 'senjata' || e.slot === 'aksesori') &&
          isEquipmentAllowedForGender(e, profile.appearance.gender)
      ),
    [profile.appearance.gender]
  );

  const gearVisuals = useMemo(() => resolvePlayerEquipmentVisuals(profile), [profile]);
  const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;

  const forgeableOwnedGear = useMemo(
    () =>
      profile.ownedEquipmentIds
        .map((id) => resolveEquipmentById(profile, id))
        .filter(
          (eq): eq is EquipmentDef =>
            eq !== undefined &&
            (eq.slot === 'badan' || eq.slot === 'senjata' || eq.slot === 'aksesori') &&
            isEquipmentAllowedForGender(eq, profile.appearance.gender)
        ),
    [profile]
  );

  const equipOwned = (eq: EquipmentDef) => {
    if (!isEquipmentAllowedForGender(eq, profile.appearance.gender)) {
      soundFx.playError();
      return;
    }
    soundFx.playEquip();
    onUpdateProfile({
      ...profile,
      equipped: {
        ...profile.equipped,
        [eq.slot]: eq.id,
      },
    });
    setFeedback(`${eq.name} kini dipakai.`);
    pushToast({
      title: 'Perlengkapan Dipasang',
      description: `${eq.name} aktif dipakai.`,
      tone: 'info',
    });
  };

  const craftMonsterEquipment = (eq: EquipmentDef) => {
    if (!isEquipmentAllowedForGender(eq, profile.appearance.gender)) {
      soundFx.playError();
      return;
    }
    if (profile.ownedEquipmentIds.includes(eq.id)) return;
    const forgePrice = applyForgeGoldDiscount(eq.priceGold, profile);
    if (profile.gold < forgePrice || profile.level < eq.minLevel) return;
    const recipe = eq.craftRecipe ?? [];
    if (!recipe.every((r) => (profile.materials[r.materialId] ?? 0) >= r.count)) return;

    const nextMaterials = { ...profile.materials };
    for (const r of recipe) {
      nextMaterials[r.materialId] = (nextMaterials[r.materialId] ?? 0) - r.count;
    }

    soundFx.playForge();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - forgePrice,
      materials: nextMaterials,
      ownedEquipmentIds: [...profile.ownedEquipmentIds, eq.id],
      equipped: {
        ...profile.equipped,
        [eq.slot]: eq.id,
      },
    });
    setFeedback(`Set Monster ${eq.name} berhasil ditempa dan dipakai!`);
    pushToast({
      title: 'Penempaan Monster Berhasil!',
      description: `${eq.name} kini terpasang dengan efek tempur aktif.`,
      tone: 'levelup',
    });
  };

  const customPreview = previewCustomEquipmentStats(draft);
  const catalyst = customPreview.catalyst;
  const hasCustomMats = catalyst.materials.every(
    (m) => (profile.materials[m.materialId] ?? 0) >= m.count
  );
  const meetsCustomLv = profile.level >= catalyst.minLevel;
  const canForgeCustom =
    meetsCustomLv && hasCustomMats && profile.gold >= catalyst.goldCost && draft.name.trim().length > 0;

  const handleForgeCustomDesign = () => {
    if (!canForgeCustom) return;
    const created = buildCustomEquipmentDef(draft, profile.appearance.gender);
    const nextMaterials = { ...profile.materials };
    for (const m of catalyst.materials) {
      nextMaterials[m.materialId] = (nextMaterials[m.materialId] ?? 0) - m.count;
    }

    soundFx.playForge();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - catalyst.goldCost,
      materials: nextMaterials,
      customEquipments: [created, ...(profile.customEquipments ?? [])],
      ownedEquipmentIds: [...profile.ownedEquipmentIds, created.id],
      equipped: {
        ...profile.equipped,
        [created.slot]: created.id,
      },
    });

    setFeedback(`Karya Kustom "${created.name}" berhasil ditempa dan langsung terpasang!`);
    pushToast({
      title: 'Karya Atelier Selesai!',
      description: `${created.name} kini aktif dipakai.`,
      tone: 'levelup',
    });
  };

  const deleteCustomEquipment = (customId: string) => {
    const eq = profile.customEquipments?.find((c) => c.id === customId);
    if (!eq || profile.equipped[eq.slot] === customId) return;
    soundFx.playUnequip();
    onUpdateProfile({
      ...profile,
      ownedEquipmentIds: profile.ownedEquipmentIds.filter((id) => id !== customId),
      customEquipments: (profile.customEquipments ?? []).filter((c) => c.id !== customId),
    });
    setConfirmDeleteCustomId(null);
    setFeedback(`Desain kustom "${eq.name}" dibongkar dari rak bengkel.`);
  };

  const enhanceEquipment = (eq: EquipmentDef, qty: number) => {
    const currentPlus = getEquipmentPlusLevel(profile, eq.id);
    const totalCost = applyForgeGoldDiscount(
      getBulkEquipmentEnhanceCost(eq, currentPlus, qty),
      profile
    );
    if (profile.gold < totalCost) return;
    const nextPlus = currentPlus + qty;
    soundFx.playForge();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - totalCost,
      equipmentEnhancements: {
        ...(profile.equipmentEnhancements ?? {}),
        [eq.id]: nextPlus,
      },
    });
    setFeedback(`${eq.name} berhasil ditempa menjadi +${nextPlus}!`);
    pushToast({
      title: `Tempa Berhasil: ${eq.name} +${nextPlus}`,
      description: 'Stat perlengkapan meningkat permanen.',
      tone: 'levelup',
    });
  };

  const upgradeEquipmentQuality = (eq: EquipmentDef) => {
    const currentTier = getEquipmentQualityTier(profile, eq.id);
    if (currentTier >= MAX_EQUIPMENT_QUALITY_TIER) return;
    const cost = getEquipmentQualityUpgradeCost(eq, currentTier, profile);
    if (profile.gold < cost) {
      soundFx.playError();
      return;
    }
    const nextTier = currentTier + 1;
    const nextMeta = getEquipmentQualityMeta(nextTier);
    soundFx.playLevelUp();
    onUpdateProfile({
      ...profile,
      gold: profile.gold - cost,
      equipmentQuality: {
        ...(profile.equipmentQuality ?? {}),
        [eq.id]: nextTier,
      },
    });
    setFeedback(
      `Kualitas ${eq.name} naik ke ${nextMeta.name} (${Math.round(nextMeta.statMultiplier * 100)}% stat)!`
    );
    pushToast({
      title: `Kualitas Naik: ${nextMeta.name}!`,
      description: `${eq.name} kini bertingkat ${nextMeta.name} dengan pengganda stat permanen.`,
      tone: 'levelup',
    });
  };

  return (
    <ModalShell
      title="Bengkel Pandai Besi"
      subtitle="Tempa Set Monster, rancang Baju & Senjata kustom, dan tingkatkan +∞ di tungku desa."
      maxWidthClass="max-w-6xl"
      onClose={onClose}
      rightSlot={
        <div className="font-mono-num text-sm font-extrabold text-[#FDE047] whitespace-nowrap">
          <AnimatedCounter value={profile.gold} suffix=" Gold" />
        </div>
      }
    >
      <NpcHostBanner buildingId="bengkel" className="mb-3" />

      {feedback && (
        <div className="mb-3 rounded-lg border-2 border-[#15803D] bg-[#EAF7EE] px-3.5 py-2 text-xs font-bold text-[#14532D]">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b-2 border-[#8A653E] pb-3">
        {(
          [
            { id: 'monster', label: 'Tempa Set Monster', icon: Skull },
            { id: 'atelier', label: 'Atelier Desain Kustom', icon: Paintbrush },
            { id: 'tempa', label: 'Tempa & Kualitas', icon: Hammer },
          ] as {
            id: BlacksmithTab;
            label: string;
            icon: React.ComponentType<{ className?: string }>;
          }[]
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundFx.playTabSwitch();
                setTab(t.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1A120B] px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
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

      {tab === 'monster' && (
        <div className="mt-4">
          <ClassicForgeWorkbench
            profile={profile}
            recipes={monsterForgeGear}
            onCraft={craftMonsterEquipment}
            onEquip={equipOwned}
            headerTitle="Bengkel Set Monster & Pusaka Klasik"
            headerSubtitle="Pilih resep di kiri, cek kebutuhan bahan Magatama & perbandingan stat, lalu tempa langsung di tungku."
          />
        </div>
      )}

      {tab === 'atelier' && (
        <div className="mt-4 space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-4 rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-4 lg:col-span-7">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-extrabold text-[#1A120B]">1. Slot Karya</label>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'badan', label: 'Baju' },
                        { id: 'senjata', label: 'Senjata' },
                      ] as { id: CustomDesignSlot; label: string }[]
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          setDraft((d) => ({ ...d, slot: s.id, name: RANDOM_NAMES[s.id][0] }));
                        }}
                        className={`rounded-md border-2 border-[#1A120B] py-1.5 text-xs font-extrabold cursor-pointer ${
                          draft.slot === s.id
                            ? 'bg-[#54341C] text-[#FDE047]'
                            : 'bg-[#FFF9EB] text-[#2B190B] hover:bg-white'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#1A120B]" htmlFor="atelier-name">
                    2. Nama Karya
                  </label>
                  <div className="mt-1.5 flex gap-1.5">
                    <input
                      id="atelier-name"
                      type="text"
                      maxLength={32}
                      value={draft.name}
                      onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      className="w-full rounded-md border-2 border-[#8A653E] bg-[#FFFDF7] px-2.5 py-1.5 text-xs font-bold text-[#1A120B] focus:border-[#1A120B] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const pool = RANDOM_NAMES[draft.slot];
                        soundFx.playClick();
                        setDraft((d) => ({
                          ...d,
                          name: pool[Math.floor(Math.random() * pool.length)],
                        }));
                      }}
                      title="Acak Nama"
                      className="inline-flex shrink-0 items-center justify-center rounded-md border-2 border-[#1A120B] bg-[#DFC496] px-2.5 text-[#1A120B] hover:bg-[#EFE0C3] cursor-pointer"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold text-[#1A120B]">
                  3. Model Siluet ({SLOT_LABELS[draft.slot]})
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {draft.slot === 'badan'
                    ? CUSTOM_ARMOR_MODELS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            setDraft((d) => ({ ...d, armorModel: m.id }));
                          }}
                          className={`rounded-lg border-2 px-2.5 py-1.5 text-left cursor-pointer ${
                            draft.armorModel === m.id
                              ? 'border-[#1A120B] bg-[#FFF2B2]'
                              : 'border-[#B89362] bg-[#FFFDF7] hover:bg-[#FFF9EB]'
                          }`}
                        >
                          <div className="text-xs font-extrabold text-[#1A120B]">{m.name}</div>
                          <div className="text-[10px] text-[#5C3A21]">{m.roleNote}</div>
                        </button>
                      ))
                    : CUSTOM_WEAPON_MODELS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            setDraft((d) => ({ ...d, weaponModel: m.id }));
                          }}
                          className={`rounded-lg border-2 px-2.5 py-1.5 text-left cursor-pointer ${
                            draft.weaponModel === m.id
                              ? 'border-[#1A120B] bg-[#FFF2B2]'
                              : 'border-[#B89362] bg-[#FFFDF7] hover:bg-[#FFF9EB]'
                          }`}
                        >
                          <div className="text-xs font-extrabold text-[#1A120B]">{m.name}</div>
                          <div className="text-[10px] text-[#5C3A21]">{m.roleNote}</div>
                        </button>
                      ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(
                  [
                    { key: 'primaryColor' as const, label: 'Warna Utama' },
                    { key: 'accentColor' as const, label: 'Warna Aksen' },
                    { key: 'auraColor' as const, label: 'Aura Chakra' },
                  ] as const
                ).map(({ key, label }) => (
                  <div key={key}>
                    <div className="text-[11px] font-extrabold text-[#1A120B]">{label}</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {CUSTOM_COLOR_SWATCHES.map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          title={sw.name}
                          onClick={() => {
                            soundFx.playClick();
                            setDraft((d) => ({ ...d, [key]: sw.hex }));
                          }}
                          className={`h-6 w-6 rounded border-2 cursor-pointer ${
                            draft[key] === sw.hex
                              ? 'scale-110 border-[#1A120B] ring-2 ring-[#C13020]'
                              : 'border-[#6B4426]'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <div className="text-xs font-extrabold text-[#1A120B]">4. Katalis Material</div>
                <div className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {CUSTOM_FORGE_CATALYSTS.map((cat) => {
                    const active = draft.catalystTier === cat.tier;
                    const okMats = cat.materials.every(
                      (m) => (profile.materials[m.materialId] ?? 0) >= m.count
                    );
                    return (
                      <button
                        key={cat.tier}
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          setDraft((d) => ({ ...d, catalystTier: cat.tier }));
                        }}
                        className={`rounded-lg border-2 px-3 py-2 text-left cursor-pointer ${
                          active
                            ? 'border-[#1A120B] bg-[#FFF2B2]'
                            : 'border-[#B89362] bg-[#FFFDF7] hover:bg-[#FFF9EB]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#1A120B]">
                          <span>
                            Tier {cat.tier} · {cat.name.replace(/\s*\(Tier \d\)/, '')}
                          </span>
                          <span className="font-mono-num text-[#9A3412]">
                            {cat.goldCost.toLocaleString('id-ID')}G
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between text-[10px]">
                          <span className="text-[#5C3A21]">Min Lv.{cat.minLevel}</span>
                          <span className={okMats ? 'font-bold text-[#15803D]' : 'text-[#B91C1C]'}>
                            {okMats ? 'Bahan Siap' : 'Bahan Kurang'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold text-[#1A120B]">5. Efek Pasif Kustom</div>
                <div className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {OUTLANDERS_PASSIVE_SKILLS.map((ps) => (
                    <button
                      key={ps.id}
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setDraft((d) => ({ ...d, passiveSkillId: ps.id }));
                      }}
                      className={`rounded-lg border-2 px-2.5 py-2 text-left cursor-pointer ${
                        draft.passiveSkillId === ps.id
                          ? 'border-[#1A120B] bg-[#FFF2B2]'
                          : 'border-[#B89362] bg-[#FFFDF7] hover:bg-[#FFF9EB]'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-[#92400E]">{ps.name}</div>
                      <div className="text-[10px] text-[#5C3A21]">{ps.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <aside className="flex flex-col justify-between rounded-xl border-2 border-[#1A120B] bg-[#C8A575] p-3.5 text-[#1A120B] lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-extrabold text-[#2B190B]">
                    Pratinjau Karya
                  </span>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: 'stand', label: 'Tegak' },
                        { id: 'idle', label: 'Siaga' },
                        { id: 'attack', label: 'Serang' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          setPreviewPose(p.id);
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
                  </div>
                </div>

                <div className="mt-2 flex flex-col items-center justify-center rounded-lg border-2 border-[#8A653E] bg-gradient-to-b from-[#DFC496] via-[#D2B07B] to-[#C09A63] py-4">
                  <ShinobiSprite
                    appearance={{
                      ...gearVisuals.appearance,
                      ninjaSagaCostumeId:
                        draft.slot === 'badan' ? undefined : gearVisuals.appearance.ninjaSagaCostumeId,
                      armorStyle:
                        draft.slot === 'badan' ? draft.armorModel : gearVisuals.appearance.armorStyle,
                    }}
                    bodyEquipmentId={draft.slot === 'badan' ? undefined : gearVisuals.bodyEquipmentId}
                    element={profile.primaryElement}
                    outfitPrimary={draft.slot === 'badan' ? draft.primaryColor : gearVisuals.outfitPrimary}
                    outfitAccent={draft.slot === 'badan' ? draft.accentColor : gearVisuals.outfitAccent}
                    outfitAuraColor={draft.slot === 'badan' ? draft.auraColor : gearVisuals.outfitAuraColor}
                    weaponId={draft.slot === 'senjata' ? undefined : gearVisuals.weaponId}
                    weaponStyle={draft.slot === 'senjata' ? draft.weaponModel : gearVisuals.weaponStyle}
                    weaponPrimaryColor={
                      draft.slot === 'senjata' ? draft.primaryColor : gearVisuals.weaponPrimaryColor
                    }
                    weaponAccentColor={
                      draft.slot === 'senjata' ? draft.accentColor : gearVisuals.weaponAccentColor
                    }
                    weaponAuraColor={
                      draft.slot === 'senjata' ? draft.auraColor : gearVisuals.weaponAuraColor
                    }
                    backStyle={gearVisuals.backStyle}
                    backPrimaryColor={gearVisuals.backPrimaryColor}
                    backAccentColor={gearVisuals.backAccentColor}
                    backAuraColor={gearVisuals.backAuraColor}
                    bloodlineColor={bloodline?.color}
                    reincarnationCount={profile.reincarnation?.count ?? 0}
                    animState={previewPose}
                    size={188}
                  />
                  <div className="mt-1 text-center font-display text-sm font-extrabold text-[#1A120B]">
                    {draft.name.trim() || 'Nama Karya Kustom'}
                  </div>
                </div>

                <div className="mt-3 rounded-lg border-2 border-[#8A653E] bg-[#FAF0D7] p-3 text-xs">
                  <div className="grid grid-cols-3 gap-1.5 font-mono-num text-[11px] font-extrabold text-[#15803D]">
                    <span>+{customPreview.bonusDamage} ATK</span>
                    <span>+{customPreview.bonusMaxHp} HP</span>
                    <span>+{customPreview.bonusMaxCp} CP</span>
                    <span>+{customPreview.bonusCrit}% CRIT</span>
                    <span>+{customPreview.bonusDodge}% Hindar</span>
                    <span>+{customPreview.bonusSpeed} SPD</span>
                  </div>
                  <div className="mt-2 border-t border-[#D4B382] pt-2 text-[11px] text-[#3A2315]">
                    <strong className="text-[#92400E]">{customPreview.passiveSkill.name}:</strong>{' '}
                    {customPreview.passiveSkill.description}
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-lg border-2 border-[#8A653E] bg-[#FAF0D7] p-3 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span>
                    Biaya:{' '}
                    <span className="font-mono-num text-[#9A3412]">
                      {catalyst.goldCost.toLocaleString('id-ID')} Gold
                    </span>
                  </span>
                  <span className="font-mono-num text-[#5C3A21]">Min Lv.{catalyst.minLevel}</span>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-2.5 text-[11px]">
                  {catalyst.materials.map((m) => {
                    const have = profile.materials[m.materialId] ?? 0;
                    return (
                      <span
                        key={m.materialId}
                        className={`font-mono-num font-bold ${
                          have >= m.count ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {MATERIAL_BY_ID[m.materialId]?.name} ({have}/{m.count})
                      </span>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={!canForgeCustom}
                  onClick={handleForgeCustomDesign}
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] py-2 text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {!meetsCustomLv
                    ? `Butuh Lv.${catalyst.minLevel}`
                    : !hasCustomMats
                    ? 'Material Belum Cukup'
                    : profile.gold < catalyst.goldCost
                    ? 'Gold Tidak Cukup'
                    : 'Tempa & Pasang Karya Kustom'}
                </button>
              </div>
            </aside>
          </div>

          {(profile.customEquipments?.length ?? 0) > 0 && (
            <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-4">
              <h3 className="font-display text-sm font-extrabold text-[#1A120B]">
                Koleksi Karya Kustommu ({profile.customEquipments?.length ?? 0})
              </h3>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                {(profile.customEquipments ?? []).map((eq) => {
                  const equipped = profile.equipped[eq.slot] === eq.id;
                  const plusLv = getEquipmentPlusLevel(profile, eq.id);
                  const eff = getEnhancedEquipmentStats(eq, plusLv);
                  return (
                    <div
                      key={eq.id}
                      className="flex items-center justify-between gap-2 rounded-lg border-2 border-[#B89362] bg-[#FFFDF7] p-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <EquipmentItemIcon equipment={eq} plusLevel={plusLv} size={42} />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-extrabold text-[#1A120B]">
                            {eq.name} {plusLv > 0 ? `+${plusLv}` : ''}
                          </div>
                          <div className="font-mono-num text-[11px] text-[#5C3A21]">
                            {SLOT_LABELS[eq.slot]} · +{eff.bonusDamage} ATK · +{eff.bonusMaxHp} HP
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {equipped ? (
                          <span className="rounded border-2 border-[#1E3A5F] bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1D4ED8]">
                            Terpasang
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => equipOwned(eq)}
                              className="rounded border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] to-[#921D11] px-2.5 py-0.5 text-[11px] font-extrabold text-white cursor-pointer"
                            >
                              Pasang
                            </button>
                            {confirmDeleteCustomId === eq.id ? (
                              <button
                                type="button"
                                onClick={() => deleteCustomEquipment(eq.id)}
                                className="rounded border-2 border-[#1A120B] bg-[#991B1B] px-2 py-0.5 text-[10px] font-extrabold text-white cursor-pointer"
                              >
                                Hapus?
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCustomId(eq.id)}
                                className="rounded border border-[#8A653E] bg-[#FAF0D7] p-1 text-[#6B4426] hover:text-[#B91C1C] cursor-pointer"
                                aria-label={`Hapus ${eq.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'tempa' && (
        <div className="mt-4">
          <ClassicEnhanceWorkbench
            profile={profile}
            ownedGear={forgeableOwnedGear}
            onEnhance={enhanceEquipment}
            onUpgradeQuality={upgradeEquipmentQuality}
            onEquip={equipOwned}
          />
        </div>
      )}
    </ModalShell>
  );
};
