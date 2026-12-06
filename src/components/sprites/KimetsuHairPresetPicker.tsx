import React, { useEffect, useState } from 'react';
import {
  findMatchingHairPalette,
  getHairColorPalettes,
  normalizeAppearance,
} from '../../game/customization';
import {
  getKimetsuHairPresetsForGender,
  getKimetsuHairThumbDataUrl,
  resolveKimetsuHairPreset,
  type KimetsuHairPresetDef,
} from '../../game/kimetsuModularPresets';
import { soundFx } from '../../game/sound';
import type { AppearanceConfig, Gender } from '../../game/types';

interface HairPresetCardProps {
  preset: KimetsuHairPresetDef;
  hairColor: string;
  active: boolean;
  onSelect: () => void;
}

const HairPresetCard: React.FC<HairPresetCardProps> = React.memo(
  ({ preset, hairColor, active, onSelect }) => {
    const [thumbUrl, setThumbUrl] = useState<string | null>(null);

    useEffect(() => {
      let alive = true;
      getKimetsuHairThumbDataUrl(preset.gender, preset.index, hairColor).then((url) => {
        if (alive) setThumbUrl(url);
      });
      return () => {
        alive = false;
      };
    }, [preset.gender, preset.index, hairColor]);

    return (
      <button
        type="button"
        onClick={onSelect}
        title={`${preset.name} — ${preset.subtitle}`}
        className={`group flex flex-col items-center rounded-xl border-2 p-2 text-center transition-all cursor-pointer ${
          active
            ? 'border-[#1A120B] bg-[#54341C] text-[#FEF3C7] ring-2 ring-[#FACC15]'
            : 'border-[#8A653E] bg-[#F2DFBA] text-[#1A120B] hover:border-[#1A120B] hover:bg-[#FFF5DF]'
        }`}
      >
        <div
          className={`relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border ${
            active
              ? 'border-[#FACC15]/70 bg-[#2E1B0E]'
              : 'border-[#8A653E] bg-[#FAF0D7]'
          }`}
        >
          <span className="pointer-events-none absolute top-0.5 left-1 font-mono-num text-[8.5px] font-black opacity-70">
            {preset.code}
          </span>
          {thumbUrl ? (
            <img
              src={thumbUrl}
              alt={preset.name}
              draggable={false}
              className="h-14 w-14 object-contain transition-transform duration-150 group-hover:scale-105"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-[#C49A45]/35" />
          )}
        </div>
        <div className="mt-1.5 w-full truncate text-[11px] font-extrabold leading-tight">
          {preset.name}
        </div>
        <div
          className={`mt-0.5 line-clamp-1 text-[9.5px] font-semibold ${
            active ? 'text-[#FDE68A]/85' : 'text-[#6B4426]'
          }`}
        >
          {preset.subtitle}
        </div>
      </button>
    );
  }
);
HairPresetCard.displayName = 'HairPresetCard';

export interface KimetsuHairPresetPickerProps {
  appearance: AppearanceConfig;
  onChange: (next: AppearanceConfig) => void;
  showColorSwatches?: boolean;
  compact?: boolean;
}

/**
 * 100% Offline Original Kimetsu Hair Preset Picker with per-hairstyle curated palettes.
 */
export const KimetsuHairPresetPicker: React.FC<KimetsuHairPresetPickerProps> = ({
  appearance,
  onChange,
  showColorSwatches = true,
  compact = false,
}) => {
  const norm = normalizeAppearance(appearance);
  const gender: Gender = norm.gender;
  const presets = getKimetsuHairPresetsForGender(gender);
  const activePreset = resolveKimetsuHairPreset(gender, norm.hairStyle);
  const hairPalettes = getHairColorPalettes(gender, norm.hairStyle);
  const activePalette = findMatchingHairPalette(
    gender,
    norm.hairStyle,
    norm.hairColor,
    norm.hairTipColor
  );

  const patch = (partial: Partial<AppearanceConfig>) => {
    soundFx.playClick();
    onChange({ ...norm, ...partial });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold text-[#1A120B]">
            Preset Gaya Rambut Original Kimetsu ({gender === 'wanita' ? 'Wanita' : 'Pria'})
          </div>
          <div className="text-[10.5px] font-semibold text-[#6B4426]">
            100% Offline · Langsung terpasang mulus ke badan dasar berdiri 3/4 kanan
          </div>
        </div>
        <span className="rounded-md border border-[#8A653E] bg-[#EAD4A8] px-2 py-0.5 text-[10.5px] font-extrabold text-[#3A2315]">
          {activePreset.code} · {activePreset.name}
        </span>
      </div>

      <div className={`grid gap-2 ${compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'}`}>
        {presets.map((preset) => (
          <HairPresetCard
            key={preset.id}
            preset={preset}
            hairColor={norm.hairColor}
            active={activePreset.index === preset.index}
            onSelect={() => {
              const nextPalettes = getHairColorPalettes(gender, preset.index);
              const first = nextPalettes[0];
              patch({
                hairStyle: preset.index,
                hairColor: first?.hex ?? norm.hairColor,
                hairTipColor: first?.tipHex ?? '',
              });
            }}
          />
        ))}
      </div>

      {showColorSwatches && (
        <div className="rounded-lg border border-[#B89362] bg-[#F2DFBA] p-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold text-[#3A2315]">
            <span>Warna Khusus {activePreset.name}</span>
            <span className="font-mono-num text-[10px] text-[#6B4426]">
              {activePalette?.name ?? norm.hairColor}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {hairPalettes.map((swatch) => {
              const selected =
                norm.hairColor.toLowerCase() === swatch.hex.toLowerCase() &&
                (norm.hairTipColor || '').toLowerCase() === (swatch.tipHex || '').toLowerCase();
              const style = swatch.tipHex
                ? { background: `linear-gradient(135deg, ${swatch.hex} 48%, ${swatch.tipHex} 52%)` }
                : { backgroundColor: swatch.hex };
              return (
                <button
                  key={swatch.id}
                  type="button"
                  title={swatch.tipHex ? `${swatch.name} (Gradasi)` : swatch.name}
                  onClick={() =>
                    patch({
                      hairColor: swatch.hex,
                      hairTipColor: swatch.tipHex ?? '',
                    })
                  }
                  className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                    selected
                      ? 'scale-110 border-[#1A120B] ring-2 ring-[#FACC15]'
                      : 'border-[#54341C]/80 hover:scale-105'
                  }`}
                  style={style}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
