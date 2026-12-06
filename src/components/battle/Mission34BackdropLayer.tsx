import React from 'react';
import type { Mission34SceneSpec } from '../../game/mission34Scenes';

interface Mission34BackdropLayerProps {
  scene: Mission34SceneSpec;
}

/**
 * Renders unique per-mission 3/4 Ninja Saga Classic architectural props,
 * time-of-day lighting grade, and 3/4 combat ground perspective markers
 * seamlessly over the 6 generated 3/4 master biome backdrops.
 */
export const Mission34BackdropLayer: React.FC<Mission34BackdropLayerProps> = ({ scene }) => {
  const ink = '#140E0C';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
      {/* 1. Per-mission 3/4 Time-of-Day Sky & Atmosphere Wash */}
      <div
        className="absolute inset-0"
        style={{
          background: scene.skyWashCss,
        }}
      />

      {/* 2. Grounded 3/4 Combat Floor Perspective Depth Band */}
      <div
        className="absolute inset-x-0 bottom-0 h-[36%]"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${scene.floorTintCss} 42%, rgba(16,11,9,0.42) 100%)`,
        }}
      />

      {/* 3. Bespoke 3/4 Cel-Shaded Midground Props (keeps center combat floor 100% unobstructed) */}
      <svg
        viewBox="0 0 1200 520"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full"
      >
        {/* Subtle 3/4 diagonal perspective ground guide scuffs */}
        <g opacity="0.16">
          <ellipse cx="265" cy="466" rx="145" ry="22" fill="#000000" />
          <ellipse cx="935" cy="466" rx="145" ry="22" fill="#000000" />
        </g>

        {scene.propSet === 'wooden_road_sign' && (
          <g>
            {/* Left 3/4 wooden village signpost */}
            <rect x="64" y="294" width="12" height="106" fill="#5C3A21" stroke={ink} strokeWidth="3" />
            <polygon points="44,308 118,302 128,318 118,332 44,334" fill="#9C6B3B" stroke={ink} strokeWidth="3" />
            <line x1="56" y1="318" x2="104" y2="315" stroke="#2D190C" strokeWidth="3" />
            {/* Right wooden boundary fence post */}
            <rect x="1116" y="330" width="14" height="72" fill="#5C3A21" stroke={ink} strokeWidth="3" />
            <rect x="1076" y="344" width="68" height="10" fill="#7C4D2A" stroke={ink} strokeWidth="2.5" />
          </g>
        )}

        {scene.propSet === 'torii_lanterns' && (
          <g>
            {/* Left Stone Tōrō Lantern */}
            <rect x="74" y="346" width="22" height="58" fill="#78716C" stroke={ink} strokeWidth="3" />
            <rect x="64" y="314" width="42" height="34" fill="#A8A29E" stroke={ink} strokeWidth="3" />
            <rect x="74" y="322" width="22" height="18" fill={scene.accentHex} opacity="0.88" />
            <polygon points="52,316 85,292 118,316" fill="#57534E" stroke={ink} strokeWidth="3" />
            {/* Right Stone Tōrō Lantern */}
            <rect x="1104" y="346" width="22" height="58" fill="#78716C" stroke={ink} strokeWidth="3" />
            <rect x="1094" y="314" width="42" height="34" fill="#A8A29E" stroke={ink} strokeWidth="3" />
            <rect x="1104" y="322" width="22" height="18" fill={scene.accentHex} opacity="0.88" />
            <polygon points="1082,316 1115,292 1148,316" fill="#57534E" stroke={ink} strokeWidth="3" />
          </g>
        )}

        {scene.propSet === 'clan_banners' && (
          <g>
            {/* Left Nobori Shinobi War Flag */}
            <line x1="68" y1="204" x2="68" y2="404" stroke="#44291A" strokeWidth="7" />
            <line x1="68" y1="212" x2="118" y2="212" stroke="#44291A" strokeWidth="5" />
            <path d="M72 214 L116 214 L112 332 L92 318 L72 332 Z" fill="#991B1B" stroke={ink} strokeWidth="3" />
            <circle cx="94" cy="264" r="13" fill="none" stroke="#FDE047" strokeWidth="3" />
            {/* Right Nobori War Flag */}
            <line x1="1132" y1="204" x2="1132" y2="404" stroke="#44291A" strokeWidth="7" />
            <line x1="1082" y1="212" x2="1132" y2="212" stroke="#44291A" strokeWidth="5" />
            <path d="M1084 214 L1128 214 L1128 332 L1106 318 L1088 332 Z" fill="#1E3A8A" stroke={ink} strokeWidth="3" />
            <polygon points="1106,250 1118,268 1106,284 1094,268" fill="#FDE047" />
          </g>
        )}

        {scene.propSet === 'bamboo_cluster' && (
          <g opacity="0.82">
            <rect x="26" y="0" width="16" height="420" fill="#166534" stroke={ink} strokeWidth="3" />
            <rect x="52" y="0" width="12" height="390" fill="#15803D" stroke={ink} strokeWidth="2.5" />
            <rect x="1154" y="0" width="16" height="420" fill="#166534" stroke={ink} strokeWidth="3" />
            <rect x="1134" y="0" width="11" height="385" fill="#15803D" stroke={ink} strokeWidth="2.5" />
          </g>
        )}

        {scene.propSet === 'spirit_talismans' && (
          <g>
            {/* Shimenawa sacred rope draped along top frame corners */}
            <path d="M0 44 Q180 86 360 36" fill="none" stroke="#D6B06D" strokeWidth="7" />
            <path d="M840 36 Q1020 86 1200 44" fill="none" stroke="#D6B06D" strokeWidth="7" />
            {[110, 195, 280, 920, 1005, 1090].map((x) => (
              <polygon
                key={x}
                points={`${x},54 ${x + 12},54 ${x + 6},72 ${x + 14},72 ${x + 2},94 ${x - 6},72 ${x + 2},72`}
                fill="#FEF9C3"
                stroke={ink}
                strokeWidth="2"
              />
            ))}
          </g>
        )}

        {scene.propSet === 'lava_vents' && (
          <g>
            <polygon points="24,412 68,326 112,412" fill="#292524" stroke={ink} strokeWidth="3.5" />
            <path d="M56 346 L68 326 L80 348" fill="none" stroke="#F97316" strokeWidth="5" />
            <polygon points="1088,412 1132,320 1176,412" fill="#292524" stroke={ink} strokeWidth="3.5" />
            <path d="M1120 342 L1132 320 L1144 344" fill="none" stroke="#FB923C" strokeWidth="5" />
          </g>
        )}

        {scene.propSet === 'watchtower_beacons' && (
          <g>
            {/* Iron Fire Braziers flanking fortress courtyard */}
            <path d="M62 356 L106 356 L96 392 L72 392 Z" fill="#1F2937" stroke={ink} strokeWidth="3" />
            <path d="M70 354 C68 326 84 310 84 294 C94 316 102 328 98 354 Z" fill="#F97316" stroke={ink} strokeWidth="2.5" />
            <path d="M1094 356 L1138 356 L1128 392 L1104 392 Z" fill="#1F2937" stroke={ink} strokeWidth="3" />
            <path d="M1102 354 C1100 326 1116 310 1116 294 C1126 316 1134 328 1130 354 Z" fill="#F97316" stroke={ink} strokeWidth="2.5" />
          </g>
        )}

        {scene.propSet === 'floating_runes' && (
          <g opacity="0.72">
            {[
              { x: 108, y: 162, r: 24 },
              { x: 1092, y: 158, r: 24 },
              { x: 166, y: 248, r: 16 },
              { x: 1034, y: 244, r: 16 },
            ].map((orb, idx) => (
              <g key={idx}>
                <circle cx={orb.x} cy={orb.y} r={orb.r} fill="none" stroke={scene.accentHex} strokeWidth="2.5" strokeDasharray="8 5" />
                <polygon
                  points={`${orb.x},${orb.y - orb.r * 0.65} ${orb.x + orb.r * 0.6},${orb.y + orb.r * 0.45} ${orb.x - orb.r * 0.6},${orb.y + orb.r * 0.45}`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
              </g>
            ))}
          </g>
        )}

        {scene.propSet === 'bridge_ropes' && (
          <g opacity="0.78">
            <rect x="46" y="318" width="18" height="86" fill="#64748B" stroke={ink} strokeWidth="3" />
            <rect x="1136" y="318" width="18" height="86" fill="#64748B" stroke={ink} strokeWidth="3" />
            <path d="M0 342 L55 342 M1145 342 L1200 342" stroke="#D6B06D" strokeWidth="6" />
          </g>
        )}

        {scene.propSet === 'autumn_branch' && (
          <g opacity="0.88">
            <path d="M0 78 Q120 96 226 62" fill="none" stroke="#3F261A" strokeWidth="10" strokeLinecap="round" />
            <circle cx="142" cy="76" r="22" fill="#DC2626" stroke={ink} strokeWidth="2.5" />
            <circle cx="184" cy="64" r="18" fill="#F97316" stroke={ink} strokeWidth="2.5" />
            <path d="M1200 84 Q1080 104 976 68" fill="none" stroke="#3F261A" strokeWidth="10" strokeLinecap="round" />
            <circle cx="1056" cy="80" r="22" fill="#DC2626" stroke={ink} strokeWidth="2.5" />
            <circle cx="1014" cy="68" r="18" fill="#F97316" stroke={ink} strokeWidth="2.5" />
          </g>
        )}

        {scene.propSet === 'training_posts' && (
          <g>
            {/* Classic Ninja Saga wooden sparring posts at arena edges */}
            <rect x="64" y="302" width="22" height="98" rx="4" fill="#8C5A32" stroke={ink} strokeWidth="3" />
            <circle cx="75" cy="336" r="7" fill="none" stroke="#FEF08A" strokeWidth="2.4" />
            <rect x="1114" y="302" width="22" height="98" rx="4" fill="#8C5A32" stroke={ink} strokeWidth="3" />
            <circle cx="1125" cy="336" r="7" fill="none" stroke="#FEF08A" strokeWidth="2.4" />
          </g>
        )}

        {scene.propSet === 'cursed_stakes' && (
          <g>
            <polygon points="58,404 72,276 86,404" fill="#1E1B24" stroke={ink} strokeWidth="3" />
            <line x1="65" y1="336" x2="79" y2="336" stroke="#EF4444" strokeWidth="4" />
            <polygon points="1114,404 1128,276 1142,404" fill="#1E1B24" stroke={ink} strokeWidth="3" />
            <line x1="1121" y1="336" x2="1135" y2="336" stroke="#EF4444" strokeWidth="4" />
          </g>
        )}

        {/* 4. Subtle Weather Accent Motifs */}
        {scene.weather === 'rain_streaks' && (
          <g stroke="#BAE6FD" strokeWidth="1.6" opacity="0.34">
            {[90, 210, 340, 480, 620, 760, 910, 1060].map((x, i) => (
              <line key={x} x1={x} y1={24 + (i % 3) * 40} x2={x - 36} y2={156 + (i % 3) * 40} />
            ))}
          </g>
        )}
        {scene.weather === 'snow_flakes' && (
          <g fill="#FFFFFF" opacity="0.65">
            {[110, 250, 390, 560, 720, 880, 1020, 1130].map((x, i) => (
              <circle key={x} cx={x} cy={62 + (i % 4) * 56} r={i % 2 === 0 ? 3.5 : 2.2} />
            ))}
          </g>
        )}
      </svg>

      {/* 5. Crisp Top-Left 3/4 Mission Location Caption (plain inline text, zero pills) */}
      <div className="absolute left-3 top-2.5 z-20 hidden sm:block">
        <div className="rounded bg-[#17100C]/78 px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#F6E6CC] shadow-md backdrop-blur-[2px]">
          <span>{scene.locationLabel}</span>
          <span className="mx-1.5 text-[#D9A74A]">·</span>
          <span className="text-[#FDE68A]">{scene.timeLabel}</span>
        </div>
      </div>
    </div>
  );
};
