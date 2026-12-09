import React, { useState } from 'react';
import { ArrowLeft } from './sprites/NinjaSagaIcons';
import { ELEMENT_INFO, getStarterBodyIdForGender } from '../game/catalog';
import {
  DEFAULT_APPEARANCE,
  getElementDefaultAccent,
  getFaceStyleOption,
  getHairStyleOption,
  normalizeAppearance,
} from '../game/customization';
import { getDefaultNinjaSagaCostume } from '../game/ninjaSagaAssetCatalog';
import { soundFx } from '../game/sound';
import type { AppearanceConfig, ElementType } from '../game/types';
import { AppearanceCustomizerTabs } from './sprites/AppearanceCustomizerTabs';
import { ShinobiSprite } from './sprites/ShinobiSprite';
import { ShinobiBustPortrait } from './sprites/ShinobiBustPortrait';
import {
  ALL_SHINOBI_SHEET_ACTIONS,
  SHINOBI_ACTION_META,
  type ShinobiSheetAction,
} from '../game/shinobiSpritesheetEngine';
import { PixiCharacterAuraCanvas } from './pixi/PixiCharacterAuraCanvas';
import { EnergyEffect, ImpactButton, ParticleBurst, SakugaButton, useVfx } from './vfx';
import {
  ParchmentSwirlWatermark,
  RivetedCornerBrackets,
} from './ui/NinjaSagaChrome';

interface CharacterCreateProps {
  slotId: number;
  onCancel: () => void;
  onConfirm: (name: string, element: ElementType, appearance: AppearanceConfig) => void;
}

const ELEMENTS: ElementType[] = ['angin', 'api', 'petir', 'air', 'tanah'];

export const CharacterCreate: React.FC<CharacterCreateProps> = ({
  slotId,
  onCancel,
  onConfirm,
}) => {
  const { pushToast } = useVfx();
  const [name, setName] = useState('');
  const [element, setElement] = useState<ElementType>('angin');
  const [elementBurstKey, setElementBurstKey] = useState(0);
  const [appearance, setAppearance] = useState<AppearanceConfig>(() => ({
    ...DEFAULT_APPEARANCE,
    outfitAccentColor: getElementDefaultAccent('angin'),
  }));
  const [error, setError] = useState<string | null>(null);
  const [errorShakeKey, setErrorShakeKey] = useState(0);
  const [previewPose, setPreviewPose] = useState<ShinobiSheetAction>('idle');
  const [poseReplayKey, setPoseReplayKey] = useState(0);
  const [stageView, setStageView] = useState<'rig' | 'bust'>('rig');

  const normApp = normalizeAppearance(appearance);
  // Strict 4-Slot Rule: Starter character wears fixed Seragam Genin Pemula (no body color customizer)
  const starterApp: AppearanceConfig = {
    ...normApp,
    armorStyle: 'standar',
    headgear: 'tidak_ada',
    ninjaSagaCostumeId: getDefaultNinjaSagaCostume(normApp.gender),
  };
  const STARTER_OUTFIT_PRIMARY = '#28364A';
  const STARTER_OUTFIT_ACCENT = '#C82318';
  const activeEl = ELEMENT_INFO[element];

  const handleElementSelect = (nextEl: ElementType) => {
    soundFx.playStatPoint();
    setElement(nextEl);
    setElementBurstKey((k) => k + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      soundFx.playError();
      setError('Nama Shinobi minimal 2 huruf.');
      setErrorShakeKey((k) => k + 1);
      pushToast({
        title: 'Nama Belum Valid',
        description: 'Isi nama Shinobi minimal 2 huruf sebelum mendaftar.',
        tone: 'gagal',
      });
      return;
    }
    soundFx.playLevelUp();
    onConfirm(trimmed, element, {
      ...starterApp,
      outfitPrimaryColor: STARTER_OUTFIT_PRIMARY,
      outfitAccentColor: STARTER_OUTFIT_ACCENT,
    });
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#1C1008] p-4 sm:p-6">
      <div className="ns-wood-frame relative w-full max-w-6xl rounded-2xl p-[6px]">
        <RivetedCornerBrackets size="lg" />
        <div className="ns-parchment-canvas relative overflow-hidden rounded-[10px] border-2 border-[#3C2210]">
          <ParchmentSwirlWatermark />
          {/* Classic Ninja Saga Walnut Wood Header */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#1A0F07] bg-gradient-to-b from-[#694022] via-[#533118] to-[#3E2310] px-6 py-4 text-[#FEF3C7]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-bold text-[#F5D6A3]">
                <span>Pendaftaran Akademi Shinobi</span>
                <span aria-hidden="true">·</span>
                <span>Slot {slotId + 1}</span>
                <span aria-hidden="true">·</span>
                <span className="font-extrabold text-[#FFE56B]">
                  Elemen {activeEl.name}
                </span>
              </div>
              <h1 className="mt-0.5 font-ns-title ns-outline text-2xl font-bold tracking-tight text-[#FFF4DC]">
                {name.trim() || 'Buat Shinobi Baru'}
              </h1>
            </div>

            <SakugaButton
              variant="cedar"
              size="sm"
              onClick={() => {
                soundFx.playModalClose();
                onCancel();
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </SakugaButton>
          </div>

          {/* 2-Column Classic Ninja Saga Parchment Layout */}
          <form
            onSubmit={handleSubmit}
            className="relative z-10 grid grid-cols-1 items-stretch gap-5 p-5 sm:p-6 lg:grid-cols-12"
          >
          {/* Left 3.7-Head Modern Ninja Saga Articulated Preview Stage */}
          <div className="flex flex-col justify-between lg:col-span-4">
            <EnergyEffect theme={element} intensity="sedang">
              <div className="relative flex min-h-[440px] flex-col items-center justify-between overflow-hidden rounded-xl border-2 border-[#5D3C20] bg-gradient-to-b from-[#D7B789] via-[#CCA673] to-[#BC925C] px-4 py-5 shadow-[inset_0_3px_10px_rgba(45,24,10,0.24)]">
                {/* 3.7-Head Modern Ninja Saga Proportion Ruler Lines */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-6 left-3 flex flex-col justify-between border-l border-[#6B4426]/45 pl-2 text-[10px] font-mono-num text-[#5A3A1E]"
                >
                  <span>3.7 Kepala</span>
                  <span>Ninja Saga</span>
                  <span>Sendi 2D</span>
                  <span>3/4 Kanan</span>
                  <span>0 cm</span>
                </div>

                <div className="pointer-events-none absolute inset-x-10 top-12 bottom-16 flex flex-col justify-between">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div key={line} className="w-full border-t border-dashed border-[#6B4426]/25" />
                  ))}
                </div>

                <PixiCharacterAuraCanvas element={element} intensity="sedang" className="z-[2]" />

                {/* Stage View Switcher */}
                <div className="relative z-10 flex w-full flex-wrap items-center justify-end gap-1.5">
                  <div className="flex rounded-lg border-2 border-[#1A120B] bg-[#C8A575] p-0.5">
                    {(
                      [
                        { id: 'rig', label: 'Full-Body' },
                        { id: 'bust', label: 'Bust-Up' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          soundFx.playTabSwitch();
                          setStageView(m.id);
                        }}
                        className={`rounded-md px-2.5 py-1 text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                          stageView === m.id
                            ? 'bg-[#54341C] text-[#FDE047]'
                            : 'text-[#3A2315] hover:bg-[#DFC496]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live 3/4 Shinobi Full-Body or Bust-Up */}
                <div className="relative z-10 mt-1 flex flex-1 items-center justify-center w-full">
                  <ParticleBurst burstKey={elementBurstKey} theme={element} count={12} radius={86} />
                  {stageView === 'rig' ? (
                    <>
                      <ShinobiSprite
                        key={`create_pose_${previewPose}_${poseReplayKey}`}
                        appearance={starterApp}
                        bodyEquipmentId={getStarterBodyIdForGender(starterApp.gender)}
                        element={element}
                        outfitPrimary={STARTER_OUTFIT_PRIMARY}
                        outfitAccent={STARTER_OUTFIT_ACCENT}
                        weaponId="w_kunai_pemula"
                        weaponStyle="kunai"
                        animState={previewPose}
                        size={268}
                      />

                      <div className="absolute right-0 bottom-1 flex flex-col items-center">
                        <div className="relative flex h-[78px] w-[78px] items-center justify-center overflow-hidden rounded-full border-2 border-[#1A120B] bg-gradient-to-b from-[#5E3A1F] to-[#2A170B] shadow-md ring-2 ring-[#C99C59]">
                          <ShinobiSprite
                            appearance={starterApp}
                            element={element}
                            outfitPrimary={STARTER_OUTFIT_PRIMARY}
                            outfitAccent={STARTER_OUTFIT_ACCENT}
                            portraitOnly
                            staticPreview
                            size={80}
                          />
                        </div>
                        <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#3F2411]">
                          Bust-Up
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="overflow-hidden rounded-xl border-2 border-[#5D3C20] shadow-lg ring-2 ring-[#C99C59]/70">
                      <ShinobiBustPortrait
                        appearance={starterApp}
                        element={element}
                        outfitPrimary={STARTER_OUTFIT_PRIMARY}
                        outfitAccent={STARTER_OUTFIT_ACCENT}
                        expression="serius"
                        size={230}
                      />
                    </div>
                  )}
                </div>

                {/* Live 8-Action Spritesheet Preview Bar */}
                {stageView === 'rig' && (
                  <div className="relative z-10 mt-1 flex w-full flex-wrap items-center justify-center gap-1.5">
                    {ALL_SHINOBI_SHEET_ACTIONS.map((actionId) => {
                      const meta = SHINOBI_ACTION_META[actionId];
                      const active = previewPose === actionId;
                      return (
                        <button
                          key={actionId}
                          type="button"
                          onClick={() => {
                            if (actionId === 'attack') soundFx.playSlash();
                            else if (actionId === 'run') soundFx.playSprintDash();
                            else if (actionId === 'dodge') soundFx.playBackhop();
                            else soundFx.playClick();
                            setPreviewPose(actionId);
                            setPoseReplayKey((k) => k + 1);
                          }}
                          className={`rounded-md border-2 border-[#1A120B] px-2 py-1 text-[10px] font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#54341C] text-[#FDE047]'
                              : 'bg-[#FAF0D7] text-[#3A2315] hover:bg-white'
                          }`}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Character Spec Footer inside Stage */}
                <div className="relative z-10 mt-2.5 w-full rounded-lg border-2 border-[#1A120B] bg-[#432612] px-3.5 py-2.5 text-[#FEF3C7]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-black truncate">
                      {name.trim() || 'Shinobi Baru'}
                    </span>
                    <span className="text-xs font-extrabold text-[#FDE047] whitespace-nowrap">
                      {starterApp.gender === 'wanita' ? 'Kunoichi' : 'Shinobi'} · {activeEl.name}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-[#F5D6A3]">
                    Wajah:{' '}
                    <span className="text-white">
                      {getFaceStyleOption(starterApp.gender, starterApp.faceStyle ?? 0).name}
                    </span>{' '}
                    · Rambut:{' '}
                    <span className="text-white">
                      {getHairStyleOption(starterApp.gender, starterApp.hairStyle ?? 0).name}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#EBD3AA]">{activeEl.statHint}</p>
                </div>
              </div>
            </EnergyEffect>

            <div className="mt-4 rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-4 text-xs text-[#3A2315]">
              <div className="font-display text-sm font-black text-[#1A120B]">
                Perlengkapan &amp; Bekal Awal
              </div>
              <div className="mt-1.5 space-y-1 font-medium text-[#5C3A21]">
                <div>· 350 Gold, 20 Poin Bakat, 3 Poin Atribut Bebas</div>
                <div>· Seragam Genin Pemula &amp; Kunai Besi (Baju &amp; Senjata lanjut di Toko)</div>
                <div>· 2 Jurus Awal (Tendangan Badai Daun + Jurus {activeEl.name})</div>
                <div>· 4 Ramuan HP Kecil &amp; 3 Gulungan Cakra Kecil</div>
              </div>
            </div>
          </div>

          {/* Right Customization Grid */}
          <div className="flex flex-col justify-between space-y-4 lg:col-span-8">
            <div className="space-y-4">
              {/* 01. Identity & Primary Element */}
              <div className="rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] p-4 shadow-inner">
                <div className="mb-3 flex items-center justify-between border-b-2 border-[#C8A575] pb-2">
                  <h2 className="font-display text-sm font-black text-[#1A120B]">
                    01. Nama &amp; Elemen Dasar Shinobi
                  </h2>
                  <span className="text-xs font-bold text-[#7C4A22]">Wajib diisi</span>
                </div>

                <div
                  key={errorShakeKey}
                  className={error ? 'sakuga-error-shake' : ''}
                >
                  <label htmlFor="ninja-name" className="block text-xs font-extrabold text-[#3A2315]">
                    Nama Shinobi
                  </label>
                  <input
                    id="ninja-name"
                    type="text"
                    maxLength={18}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError(null);
                    }}
                    placeholder="Contoh: Ren Kurogane, Hikaru, Kazuya..."
                    className={`mt-1.5 h-11 w-full rounded-lg border-2 bg-[#FFF8E7] px-3.5 text-sm font-bold text-[#1A120B] placeholder:text-[#8A653E] focus:bg-white focus:outline-none ${
                      error ? 'border-[#DC2626]' : 'border-[#8A653E] focus:border-[#1A120B]'
                    }`}
                  />
                  {error && <p className="mt-1 text-xs font-bold text-[#B91C1C]">{error}</p>}
                </div>

                {/* 5 Elemental Choice */}
                <div className="mt-3.5">
                  <span className="block text-xs font-extrabold text-[#3A2315]">
                    Elemen Utama (Jurus &amp; Aura Senjata)
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {ELEMENTS.map((el) => {
                      const info = ELEMENT_INFO[el];
                      const active = element === el;
                      return (
                        <button
                          key={el}
                          type="button"
                          onClick={() => handleElementSelect(el)}
                          className={`flex flex-col items-start rounded-lg border-2 p-2.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1A120B] bg-[#54341C] text-[#FEF3C7] ring-2 ring-[#FACC15]'
                              : 'border-[#8A653E] bg-[#F2DFBA] text-[#1A120B] hover:bg-[#FFF5DF]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-[#1A120B]/40"
                              style={{ backgroundColor: info.color }}
                            />
                            <span className="text-xs font-extrabold">{info.name}</span>
                          </div>
                          <span
                            className={`mt-1 text-[10px] leading-snug ${
                              active ? 'text-[#F5D6A3]' : 'text-[#6B4426]'
                            }`}
                          >
                            Unggul vs {ELEMENT_INFO[info.strongAgainst].name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 02. Classic Hair, Face & Starter Outfit Customizer (ownedHairIds=[] — classic hairs only) */}
              <AppearanceCustomizerTabs
                appearance={starterApp}
                element={element}
                ownedHairIds={[]}
                onChange={setAppearance}
              />
            </div>

            <div className="pt-1">
              <ImpactButton type="submit" theme={element} size="lg" className="w-full">
                Mulai Petualangan di Desa Shinobi
              </ImpactButton>
            </div>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};
