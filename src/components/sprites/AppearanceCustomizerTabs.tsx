import React from 'react';
import { Shuffle, ShoppingBag } from './NinjaSagaIcons';
import {
  EYE_COLOR_SWATCHES,
  FACE_ACCESSORY_CATALOG,
  HEADBAND_COLOR_SWATCHES,
  HEADBAND_STYLE_CATALOG,
  HEADGEAR_CATALOG,
  SKIN_COLOR_SWATCHES,
  findMatchingHairPalette,
  getFaceStyleCatalog,
  getFaceStyleOption,
  getHairColorPalettes,
  getHairStyleCatalog,
  getHairStyleOption,
  normalizeAppearance,
} from '../../game/customization';
import { soundFx } from '../../game/sound';
import type { AppearanceConfig, ElementType, Gender } from '../../game/types';
import { ShinobiSprite } from './ShinobiSprite';

export interface AppearanceCustomizerTabsProps {
  appearance: AppearanceConfig;
  element: ElementType;
  onChange: (next: AppearanceConfig) => void;
  /** Shows the 8 Headgear options (Ronin, ANBU, Samurai, Oni, Tenno, Kage) */
  showHeadgear?: boolean;
  /** Compact spacing for side-by-side Studio modals */
  compact?: boolean;
  /** Preserved for call-site compatibility */
  hasCustomCostumeEquipped?: boolean;
  /** Preserved for call-site compatibility */
  ownedHairIds?: string[];
  /** Optional shortcut to open Toko for buying Body Full, Weapon, and Back Item */
  onOpenShop?: () => void;
}

/**
 * Compact Single-View Head-Only Customizer (Zero Nested Tabs).
 * Strict 4-Slot Architecture:
 *  - Slot 1 (KEPALA): Full customization (Gender, Skin [shared w/ neck & hands],
 *    20 Original Kimetsu Hairs [10M / 10F] each with its own curated solid & two-tone
 *    ombre color palette, 8M/8F Faces + 10 Eye Colors + 8 Face Accessories,
 *    4 Headband Styles + 8 Colors, 8 Headgears).
 *  - Slots 2-4 (Body Full, Hand Weapon, Back Item): Equip-only from Toko/Bengkel
 *    with zero outfit color sliders.
 */
export const AppearanceCustomizerTabs: React.FC<AppearanceCustomizerTabsProps> = ({
  appearance,
  element,
  onChange,
  showHeadgear = false,
  compact = false,
  onOpenShop,
}) => {
  const norm = normalizeAppearance(appearance);
  const faceCatalog = getFaceStyleCatalog(norm.gender);
  const hairCatalog = getHairStyleCatalog(norm.gender);
  const activeFaceOption = getFaceStyleOption(norm.gender, norm.faceStyle);
  const activeHairOption = getHairStyleOption(norm.gender, norm.hairStyle);
  const hairPalettes = getHairColorPalettes(norm.gender, norm.hairStyle);
  const activeHairPalette = findMatchingHairPalette(
    norm.gender,
    norm.hairStyle,
    norm.hairColor,
    norm.hairTipColor
  );

  const patch = (partial: Partial<AppearanceConfig>) => {
    soundFx.playClick();
    onChange({ ...norm, ...partial });
  };

  const handleSelectHairStyle = (styleId: number) => {
    soundFx.playClick();
    const nextPalettes = getHairColorPalettes(norm.gender, styleId);
    const keepCurrent = findMatchingHairPalette(
      norm.gender,
      styleId,
      norm.hairColor,
      norm.hairTipColor
    );
    const chosen = keepCurrent ?? nextPalettes[0];
    onChange({
      ...norm,
      hairStyle: styleId,
      hairColor: chosen?.hex ?? norm.hairColor,
      hairTipColor: chosen?.tipHex ?? '',
    });
  };

  const handleSelectGender = (g: Gender) => {
    if (g === norm.gender) return;
    soundFx.playClick();
    const nextPalettes = getHairColorPalettes(g, norm.hairStyle);
    const keepCurrent = findMatchingHairPalette(
      g,
      norm.hairStyle,
      norm.hairColor,
      norm.hairTipColor
    );
    const chosen = keepCurrent ?? nextPalettes[0];
    onChange({
      ...norm,
      gender: g,
      hairColor: chosen?.hex ?? norm.hairColor,
      hairTipColor: chosen?.tipHex ?? '',
    });
  };

  const handleRandomizeHead = () => {
    soundFx.playMedallion();
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const chosenHairStyle = pick(hairCatalog);
    const chosenHairPalette = pick(chosenHairStyle.palettes);
    const faceIdx = Math.floor(Math.random() * faceCatalog.length);
    const skin = pick(SKIN_COLOR_SWATCHES).hex;
    const eyeCol = pick(EYE_COLOR_SWATCHES).hex;
    const bandCol = pick(HEADBAND_COLOR_SWATCHES).hex;
    const bandStyle = pick(HEADBAND_STYLE_CATALOG).id;
    // Favor clean faces 60% of the time, accessories 40%
    const acc =
      Math.random() < 0.6
        ? 'tidak_ada'
        : pick(FACE_ACCESSORY_CATALOG.filter((a) => a.id !== 'tidak_ada')).id;
    onChange({
      ...norm,
      skinColor: skin,
      hairStyle: chosenHairStyle.id,
      hairColor: chosenHairPalette.hex,
      hairTipColor: chosenHairPalette.tipHex ?? '',
      faceStyle: faceIdx,
      eyeColor: eyeCol,
      faceAccessory: acc,
      headbandStyle: bandStyle,
      headbandColor: bandCol,
    });
  };

  const thumbSize = compact ? 42 : 48;
  const padClass = compact ? 'p-3 space-y-3' : 'p-4 space-y-4';

  return (
    <div className={`rounded-xl border-2 border-[#8A653E] bg-[#FAF0D7] shadow-inner ${padClass}`}>
      {/* TOP BAR: Gender + Skin Tone + Quick Randomize */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b-2 border-[#C8A575] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border-2 border-[#1A120B] bg-[#C8A575] p-0.5">
            {(['pria', 'wanita'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleSelectGender(g)}
                className={`rounded-md px-3 py-1 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  norm.gender === g
                    ? 'bg-[#54341C] text-[#FDE047]'
                    : 'text-[#3A2315] hover:bg-[#DFC496]'
                }`}
              >
                {g === 'pria' ? 'Pria' : 'Wanita'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRandomizeHead}
            className="inline-flex items-center gap-1 rounded-lg border-2 border-[#1A120B] bg-[#EBD3AA] px-2.5 py-1 text-[11px] font-extrabold text-[#2B190B] hover:bg-[#FFF5DF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Acak Kepala
          </button>
        </div>

        {/* Skin Swatches (Inherited by Head, Neck & Hands) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-extrabold text-[#5C3A21] mr-0.5">Kulit:</span>
          {SKIN_COLOR_SWATCHES.map((sw) => {
            const active = norm.skinColor.toLowerCase() === sw.hex.toLowerCase();
            return (
              <button
                key={sw.hex}
                type="button"
                title={`Kulit ${sw.name}`}
                onClick={() => patch({ skinColor: sw.hex })}
                style={{ backgroundColor: sw.hex }}
                className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${
                  active
                    ? 'scale-110 border-[#1A120B] ring-2 ring-[#FACC15]'
                    : 'border-[#5C3A21] hover:scale-105'
                }`}
                aria-label={`Warna kulit ${sw.name}`}
              />
            );
          })}
        </div>
      </div>

      {/* SECTION 1: RAMBUT NINJA SAGA (10 PRIA / 10 WANITA) + PALET WARNA EKSKLUSIF PER GAYA */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#1A120B]">
            Rambut Ninja Saga ({norm.gender === 'wanita' ? '10 Wanita' : '10 Pria'})
          </span>
          <span className="text-[11px] font-bold text-[#6B4426]">
            {activeHairOption.code} · {activeHairOption.name}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {hairCatalog.map((style) => {
            const active = norm.hairStyle === style.id;
            const signaturePalette = style.palettes[0];
            const thumbHairColor = active ? norm.hairColor : signaturePalette.hex;
            const thumbHairTipColor = active
              ? norm.hairTipColor
              : (signaturePalette.tipHex ?? '');
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => handleSelectHairStyle(style.id)}
                title={`${style.name} — ${style.subtitle}`}
                className={`flex flex-col items-center rounded-lg border-2 p-1.5 text-center transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1A120B] bg-[#54341C] text-[#FEF3C7] ring-2 ring-[#FACC15]'
                    : 'border-[#8A653E] bg-[#F2DFBA] text-[#1A120B] hover:border-[#1A120B] hover:bg-[#FFF5DF]'
                }`}
              >
                <div className="flex items-center justify-center overflow-hidden rounded-md border border-[#8A653E] bg-[#DFC496]">
                  <ShinobiSprite
                    appearance={{
                      ...norm,
                      hairStyle: style.id,
                      hairColor: thumbHairColor,
                      hairTipColor: thumbHairTipColor,
                      headgear: 'tidak_ada',
                    }}
                    element={element}
                    portraitOnly
                    staticPreview
                    size={thumbSize}
                  />
                </div>
                <span className="mt-1 w-full truncate text-[10px] font-extrabold leading-tight">
                  {style.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Curated Per-Hairstyle Color Palette (Solid + Kimetsu Two-Tone Ombre) */}
        <div className="mt-2.5 rounded-lg border border-[#C8A575] bg-[#F2DFBA]/85 px-2.5 py-2">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-[11px] font-extrabold text-[#4A2E1A]">
              Warna Khusus {activeHairOption.name} ({hairPalettes.length} Pilihan)
            </span>
            <span className="text-[10.5px] font-bold text-[#6B4426]">
              {activeHairPalette
                ? `${activeHairPalette.name}${activeHairPalette.tipHex ? ' · Gradasi' : ''}`
                : 'Warna Kustom'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hairPalettes.map((sw) => {
              const active =
                norm.hairColor.toLowerCase() === sw.hex.toLowerCase() &&
                (norm.hairTipColor || '').toLowerCase() === (sw.tipHex || '').toLowerCase();
              const swatchStyle = sw.tipHex
                ? { background: `linear-gradient(135deg, ${sw.hex} 48%, ${sw.tipHex} 52%)` }
                : { backgroundColor: sw.hex };
              return (
                <button
                  key={sw.id}
                  type="button"
                  title={sw.tipHex ? `${sw.name} (Gradasi Ujung)` : sw.name}
                  onClick={() =>
                    patch({
                      hairColor: sw.hex,
                      hairTipColor: sw.tipHex ?? '',
                    })
                  }
                  style={swatchStyle}
                  className={`h-7 w-7 rounded-full border-2 cursor-pointer transition-transform ${
                    active
                      ? 'scale-110 border-[#1A120B] ring-2 ring-[#FACC15]'
                      : 'border-[#4A2E1A] hover:scale-105'
                  }`}
                  aria-label={`Warna rambut ${sw.name}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 2: WAJAH (8 GAYA) + WARNA MATA (10) + AKSESORI WAJAH (8) */}
      <div className="border-t-2 border-[#C8A575] pt-3">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#1A120B]">
            Wajah &amp; Ekspresi (8 Gaya)
          </span>
          <span className="text-[11px] font-bold text-[#6B4426]">
            {activeFaceOption.code} · {activeFaceOption.name}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
          {faceCatalog.map((face) => {
            const active = norm.faceStyle === face.id;
            return (
              <button
                key={face.id}
                type="button"
                onClick={() => patch({ faceStyle: face.id })}
                title={`${face.name} — ${face.subtitle}`}
                className={`flex flex-col items-center rounded-lg border-2 p-1 text-center transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1A120B] bg-[#54341C] text-[#FEF3C7] ring-2 ring-[#FACC15]'
                    : 'border-[#8A653E] bg-[#F2DFBA] text-[#1A120B] hover:border-[#1A120B] hover:bg-[#FFF5DF]'
                }`}
              >
                <div className="flex items-center justify-center overflow-hidden rounded border border-[#8A653E] bg-[#DFC496]">
                  <ShinobiSprite
                    appearance={{
                      ...norm,
                      faceStyle: face.id,
                      headgear: 'tidak_ada',
                    }}
                    element={element}
                    portraitOnly
                    staticPreview
                    size={compact ? 38 : 42}
                  />
                </div>
                <span className="mt-0.5 w-full truncate text-[9.5px] font-extrabold leading-tight">
                  {face.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Eye Color + Face Accessory */}
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <span className="block text-[11px] font-extrabold text-[#5C3A21]">
              Warna Mata (10 Pilihan)
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {EYE_COLOR_SWATCHES.map((sw) => {
                const active = norm.eyeColor.toLowerCase() === sw.hex.toLowerCase();
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.name}
                    onClick={() => patch({ eyeColor: sw.hex })}
                    style={{ backgroundColor: sw.hex }}
                    className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${
                      active
                        ? 'scale-110 border-[#1A120B] ring-2 ring-[#FACC15]'
                        : 'border-[#4A2E1A] hover:scale-105'
                    }`}
                    aria-label={`Warna mata ${sw.name}`}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-extrabold text-[#5C3A21]">
              Aksesori Wajah
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {FACE_ACCESSORY_CATALOG.map((acc) => {
                const active = norm.faceAccessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => patch({ faceAccessory: acc.id })}
                    title={acc.subtitle}
                    className={`rounded-md border-2 px-2 py-0.5 text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#1A120B] bg-[#54341C] text-[#FDE047]'
                        : 'border-[#8A653E] bg-[#F2DFBA] text-[#3A2315] hover:bg-[#FFF5DF]'
                    }`}
                  >
                    {acc.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: IKAT KEPALA (+ OPSIONAL PENUTUP KEPALA) */}
      <div className="border-t-2 border-[#C8A575] pt-3 space-y-2.5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <span className="block text-[11px] font-extrabold text-[#5C3A21]">
              Ikat Kepala (Hitai-ate)
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {HEADBAND_STYLE_CATALOG.map((hb) => {
                const active = norm.headbandStyle === hb.id;
                return (
                  <button
                    key={hb.id}
                    type="button"
                    onClick={() => patch({ headbandStyle: hb.id })}
                    className={`rounded-md border-2 px-2 py-0.5 text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#1A120B] bg-[#54341C] text-[#FDE047]'
                        : 'border-[#8A653E] bg-[#F2DFBA] text-[#3A2315] hover:bg-[#FFF5DF]'
                    }`}
                  >
                    {hb.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-extrabold text-[#5C3A21]">
              Warna Ikat Kepala
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {HEADBAND_COLOR_SWATCHES.map((sw) => {
                const active = norm.headbandColor.toLowerCase() === sw.hex.toLowerCase();
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.name}
                    onClick={() => patch({ headbandColor: sw.hex })}
                    style={{ backgroundColor: sw.hex }}
                    className={`h-6 w-6 rounded-full border-2 cursor-pointer transition-transform ${
                      active
                        ? 'scale-110 border-[#1A120B] ring-2 ring-[#FACC15]'
                        : 'border-[#4A2E1A] hover:scale-105'
                    }`}
                    aria-label={`Warna ikat kepala ${sw.name}`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {showHeadgear && (
          <div>
            <span className="block text-[11px] font-extrabold text-[#5C3A21]">
              Penutup Kepala &amp; Topeng (Rambut Otomatis Rapi di Bawah Topi)
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {HEADGEAR_CATALOG.map((hg) => {
                const active = norm.headgear === hg.id;
                return (
                  <button
                    key={hg.id}
                    type="button"
                    onClick={() => patch({ headgear: hg.id })}
                    title={hg.subtitle}
                    className={`rounded-md border-2 px-2 py-0.5 text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#1A120B] bg-[#54341C] text-[#FDE047]'
                        : 'border-[#8A653E] bg-[#F2DFBA] text-[#3A2315] hover:bg-[#FFF5DF]'
                    }`}
                  >
                    {hg.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* STRICT 4-SLOT ECONOMY FOOTNOTE */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#B89362] bg-[#F2DFBA] px-3 py-2 text-[11px] font-semibold text-[#5C3A21]">
        <span>
          Hanya bagian <strong>Kepala</strong> yang dikustomisasi bebas. <strong>Body (Pakaian Full)</strong>,{' '}
          <strong>Senjata</strong>, &amp; <strong>Back Item</strong> diperoleh lewat Toko Desa atau Bengkel Forge.
        </span>
        {onOpenShop && (
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              onOpenShop();
            }}
            className="inline-flex items-center gap-1 rounded-md border-2 border-[#1A120B] bg-gradient-to-b from-[#DF4937] via-[#C13020] to-[#921D11] px-2.5 py-1 text-[10px] font-extrabold text-white hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-3 w-3" />
            Buka Toko
          </button>
        )}
      </div>
    </div>
  );
};
