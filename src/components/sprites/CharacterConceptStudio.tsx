import React, { useEffect, useState } from 'react';
import {
  FlipHorizontal2,
  Maximize2,
  Minimize2,
  RotateCw,
  ScanEye,
} from './NinjaSagaIcons';
import maleConceptArt from '../../assets/images/kimetsu_player_male_sheet_1796423003097.jpg';
import femaleConceptArt from '../../assets/images/kimetsu_player_female_sheet_1796423005476.jpg';
import type { resolvePlayerEquipmentVisuals } from '../../game/engine';
import {
  ALL_SHINOBI_SHEET_ACTIONS,
  SHINOBI_ACTION_META,
  type ShinobiSheetAction,
} from '../../game/shinobiSpritesheetEngine';
import type { ElementType, Gender } from '../../game/types';
import { soundFx } from '../../game/sound';
import { ShinobiSprite, ShinobiSpritesheetStripPreview } from './ShinobiSprite';

interface CharacterConceptStudioProps {
  gearVisuals: ReturnType<typeof resolvePlayerEquipmentVisuals>;
  element: ElementType;
  bloodlineColor?: string;
  reincarnationCount?: number;
  characterName: string;
  rankLabel: string;
  expanded?: boolean;
  onToggleExpand?: () => void;
}

type StudioDisplayMode = 'live_sheet' | 'illustration';

export const CharacterConceptStudio: React.FC<CharacterConceptStudioProps> = ({
  gearVisuals,
  element,
  bloodlineColor,
  reincarnationCount = 0,
  characterName,
  rankLabel,
  expanded = false,
  onToggleExpand,
}) => {
  const [displayMode, setDisplayMode] = useState<StudioDisplayMode>('live_sheet');
  const [conceptGender, setConceptGender] = useState<Gender>(gearVisuals.appearance.gender);
  const [studioAction, setStudioAction] = useState<ShinobiSheetAction>('idle');
  const [facing, setFacing] = useState<'right' | 'left'>('right');
  const [showSilhouette, setShowSilhouette] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [imgError, setImgError] = useState<Record<Gender, boolean>>({
    pria: false,
    wanita: false,
  });

  useEffect(() => {
    setConceptGender(gearVisuals.appearance.gender);
  }, [gearVisuals.appearance.gender]);

  const activeConceptSrc = conceptGender === 'wanita' ? femaleConceptArt : maleConceptArt;
  const activeImageBroken = imgError[conceptGender];
  const showingIllustration = displayMode === 'illustration' && !activeImageBroken;
  const spriteSize = expanded ? 300 : 210;

  const handleSelectAction = (nextAction: ShinobiSheetAction) => {
    soundFx.playClick();
    setStudioAction(nextAction);
    setReplayKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col">
      {/* Studio Top Control Bar */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#C8A575] pb-2">
        <div className="flex items-center gap-1.5">
          <div className="flex rounded-lg border border-[#8A653E] bg-[#DFC496] p-0.5">
            {(
              [
                { id: 'live_sheet', label: 'Spritesheet Kimetsu' },
                { id: 'illustration', label: 'Sheet Referensi 6×4' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setDisplayMode(mode.id);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  displayMode === mode.id
                    ? 'bg-[#54341C] text-[#FACC15]'
                    : 'text-[#5C3A21] hover:text-[#1A120B]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {showingIllustration && (
            <div className="flex rounded-lg border border-[#8A653E] bg-[#F5E6C8] p-0.5">
              {(
                [
                  { id: 'pria', label: 'Pria' },
                  { id: 'wanita', label: 'Wanita' },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setConceptGender(g.id);
                  }}
                  className={`rounded px-2 py-0.5 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                    conceptGender === g.id
                      ? 'bg-[#B91C1C] text-white'
                      : 'text-[#5C3A21] hover:bg-[#E7D3AA]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!showingIllustration && (
            <>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setFacing((f) => (f === 'right' ? 'left' : 'right'));
                }}
                title="Balik Arah"
                className="inline-flex items-center gap-1 rounded border border-[#8A653E] bg-[#F5E6C8] px-2 py-1 text-[11px] font-bold text-[#3E2411] hover:bg-[#EAD4A8] cursor-pointer whitespace-nowrap shrink-0"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                Balik
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setShowSilhouette((s) => !s);
                }}
                title="Cek Siluet"
                className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                  showSilhouette
                    ? 'border-[#1A120B] bg-[#1A120B] text-[#FACC15]'
                    : 'border-[#8A653E] bg-[#F5E6C8] text-[#3E2411] hover:bg-[#EAD4A8]'
                }`}
              >
                <ScanEye className="h-3.5 w-3.5" />
                Siluet
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setReplayKey((k) => k + 1);
                }}
                title="Putar Ulang Strip"
                className="inline-flex items-center gap-1 rounded border border-[#8A653E] bg-[#F5E6C8] px-2 py-1 text-[11px] font-bold text-[#3E2411] hover:bg-[#EAD4A8] cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          {onToggleExpand && (
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                onToggleExpand();
              }}
              title={expanded ? 'Perkecil Pratinjau' : 'Perbesar Pratinjau'}
              className="inline-flex items-center gap-1 rounded border border-[#8A653E] bg-[#F5E6C8] px-2 py-1 text-[11px] font-bold text-[#3E2411] hover:bg-[#EAD4A8] cursor-pointer whitespace-nowrap shrink-0"
            >
              {expanded ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Stage Canvas */}
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-[#7C5332] bg-gradient-to-b from-[#FAF0D7] via-[#F2DFB8] to-[#DFC08A] px-3 py-4 ${
          expanded ? 'min-h-[340px]' : 'min-h-[240px]'
        }`}
      >
        {showingIllustration ? (
          <img
            src={activeConceptSrc}
            alt={`Konsep Shinobi ${conceptGender}`}
            onError={() =>
              setImgError((prev) => ({
                ...prev,
                [conceptGender]: true,
              }))
            }
            className={`w-auto rounded-lg object-contain ${
              expanded ? 'max-h-[320px]' : 'max-h-[220px]'
            }`}
          />
        ) : (
          <div className="flex flex-col items-center">
            <ShinobiSprite
              key={`concept_${studioAction}_${replayKey}`}
              appearance={gearVisuals.appearance}
              outfitPrimary={gearVisuals.outfitPrimary}
              outfitAccent={gearVisuals.outfitAccent}
              weaponId={gearVisuals.weaponId}
              weaponStyle={gearVisuals.weaponStyle}
              weaponPrimaryColor={gearVisuals.weaponPrimaryColor}
              weaponAccentColor={gearVisuals.weaponAccentColor}
              weaponAuraColor={gearVisuals.weaponAuraColor}
              backStyle={gearVisuals.backStyle}
              backPrimaryColor={gearVisuals.backPrimaryColor}
              backAccentColor={gearVisuals.backAccentColor}
              backAuraColor={gearVisuals.backAuraColor}
              outfitAuraColor={gearVisuals.outfitAuraColor}
              bloodlineColor={bloodlineColor}
              element={element}
              facing={facing}
              animState={studioAction}
              size={spriteSize}
              silhouetteMode={showSilhouette}
              reincarnationCount={reincarnationCount}
            />
            <div className="mt-1 text-center">
              <div className="font-display text-sm font-black text-[#2B170B]">
                {characterName}
              </div>
              <div className="text-[11px] font-bold text-[#6B4423]">
                {rankLabel} · Kimetsu Offline {SHINOBI_ACTION_META[studioAction].label}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 8-Action Seamless Offline Spritesheet Selector & Strip Preview */}
      {!showingIllustration && (
        <div className="mt-2.5 space-y-2">
          <div className="grid grid-cols-4 gap-1">
            {ALL_SHINOBI_SHEET_ACTIONS.map((act) => {
              const meta = SHINOBI_ACTION_META[act];
              const active = studioAction === act;
              return (
                <button
                  key={act}
                  type="button"
                  onClick={() => handleSelectAction(act)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#54341C] bg-[#54341C] text-[#FACC15]'
                      : 'border-[#B8925C] bg-[#F5E6C8] text-[#4A2B13] hover:bg-[#EAD4A8]'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          <ShinobiSpritesheetStripPreview
            action={studioAction}
            onSelectAction={handleSelectAction}
            spec={{
              appearance: gearVisuals.appearance,
              outfitPrimary: gearVisuals.outfitPrimary,
              outfitAccent: gearVisuals.outfitAccent,
              outfitAuraColor: gearVisuals.outfitAuraColor,
              weaponId: gearVisuals.weaponId,
              weaponStyle: gearVisuals.weaponStyle,
              weaponPrimaryColor: gearVisuals.weaponPrimaryColor,
              weaponAccentColor: gearVisuals.weaponAccentColor,
              weaponAuraColor: gearVisuals.weaponAuraColor,
              backStyle: gearVisuals.backStyle,
              backPrimaryColor: gearVisuals.backPrimaryColor,
              backAccentColor: gearVisuals.backAccentColor,
              backAuraColor: gearVisuals.backAuraColor,
              bloodlineColor,
              element,
              reincarnationCount,
            }}
          />
        </div>
      )}
    </div>
  );
};
