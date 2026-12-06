import {
  CX,
  CY,
  drawCrystalDiamond,
  drawJaggedBolt,
  drawKanjiBadge,
  drawRadialGlow,
  drawSmokePuff,
  drawStarburst,
  type JutsuPainterFn,
} from './jutsuCanvasHelpers';

/**
 * 15 Bespoke 6-Frame Flash Cel-Shaded Jutsu Painters:
 * - Air / Water (7)
 * - Petir / Lightning (8)
 * ZERO shared patterns; every jutsu renders a distinct 6-frame composition.
 */
export const ELEMENTS_A_JUTSU_PAINTERS = {
  /* ═══════════════════════════════════════════════════════════════════════ *
   *  AIR / WATER (7 UNIQUE DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 18. air_cambuk_air — Snapping Pressurized S-Curve Water Whip
  water_whip_lash: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 48 + f * 7, spec.core, spec.mid, f === 5 ? 0.24 : 0.52);
    if (f === 0) {
      // Coiling aqua spring before whip crack
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(CX - 16, CY + 12, 32, -Math.PI * 0.8, Math.PI * 0.9);
      ctx.stroke();
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 8;
      ctx.stroke();
      drawKanjiBadge(ctx, CX - 16, CY + 12, 16, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Flying crisp aqua droplets & splash ring
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const d = 34 + (i % 3) * 18;
        ctx.fillStyle = i % 2 ? spec.mid : spec.core;
        ctx.strokeStyle = spec.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 9, 5, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Whip snapping forward in dramatic S-curve with frothy whip crack
    const wave = Math.sin(f * 1.4) * 34;
    const tipX = 112 + f * 17;
    const tipY = CY - 26 + (f % 2 ? 12 : -10);
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(16, CY + 32);
    ctx.bezierCurveTo(56, CY - 58 + wave, 110, CY + 62 - wave, tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = spec.outer;
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.strokeStyle = spec.mid;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Whip-crack sonic water splash star at tip on Frames 3-4
    if (f >= 3) {
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.outer;
      ctx.lineWidth = 3;
      drawStarburst(ctx, tipX - 6, tipY, f === 4 ? 30 : 20, 9, 7, f * 0.6);
      ctx.fill();
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 19. air_embun_pemulih — Blooming Teal Healing Dew Lotus
  healing_dew_lotus: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.58);
    if (f === 0) {
      // Serene water ripple rings + central floating dewdrop
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? spec.core : spec.mid;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(CX, 134, 24 + i * 18, 8 + i * 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.outer;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(CX, 54);
      ctx.bezierCurveTo(CX + 24, 86, CX + 20, 114, CX, 114);
      ctx.bezierCurveTo(CX - 20, 114, CX - 24, 86, CX, 54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Rising luminescent aqua pearls
      for (const [x, y, r] of [[54, 128, 10], [88, 72, 14], [134, 112, 11], [116, 46, 8], [64, 58, 7]]) {
        ctx.fillStyle = spec.core;
        ctx.strokeStyle = spec.outer;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Blooming 6-petal teal healing lotus lifting glowing dewdrops
    const open = 0.68 + f * 0.12;
    ctx.save();
    ctx.translate(CX, CY + 14);
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI + (i / 5) * Math.PI;
      ctx.save();
      ctx.rotate(a * 0.72 * open);
      ctx.fillStyle = i % 2 === 0 ? spec.mid : spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.bezierCurveTo(-18, -14, -14, -52 * open, 0, -64 * open);
      ctx.bezierCurveTo(14, -52 * open, 18, -14, 0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Luminous healing pearl orb floating above lotus center
    ctx.fillStyle = spec.core;
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -24 - f * 5, 16 + f * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 20. air_kubah_perisai — Swirling Arched Hydro-Wall Barrier Dome
  water_barrier_dome: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY + 8, 56 + f * 6, spec.core, spec.mid, f === 5 ? 0.25 : 0.56);
    if (f === 0) {
      // Rising circular water moat ring
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(CX, 152, 68, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(CX, 146, 52, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Cascading water curtains splashing down
      for (let i = -2; i <= 2; i++) {
        ctx.strokeStyle = i % 2 ? spec.mid : spec.core;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(CX + i * 24, 62 + Math.abs(i) * 14);
        ctx.lineTo(CX + i * 28, 160);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Arched foaming waterfall barrier dome with swirling current ribbons
    const h = 54 + f * 20;
    ctx.fillStyle = 'rgba(2, 132, 199, 0.42)';
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(26, 162);
    ctx.bezierCurveTo(22, 162 - h * 1.18, 170, 162 - h * 1.18, 166, 162);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swirling horizontal hydro-stream bands across dome surface
    for (let band = 0; band < 3; band++) {
      const y = 144 - band * (h * 0.28);
      const halfW = 62 - band * 14;
      ctx.strokeStyle = band === 2 ? spec.core : spec.mid;
      ctx.lineWidth = 6 - band;
      ctx.beginPath();
      ctx.moveTo(CX - halfW, y);
      ctx.quadraticCurveTo(CX, y - 16, CX + halfW, y);
      ctx.stroke();
    }
    // Foaming wave crest at dome crown
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = spec.outer;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(CX, 162 - h * 0.9, 14 + f * 2, 0, Math.PI * 2);
    ctx.arc(CX - 18, 162 - h * 0.84, 10, 0, Math.PI * 2);
    ctx.arc(CX + 18, 162 - h * 0.84, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }) as JutsuPainterFn,

  // 21. air_penjara_beku — Frozen Crystalline Water-Sphere Prison
  ice_water_prison: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.56);
    if (f === 0) {
      // Four rising liquid tendrils closing inward to trap target
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.78;
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(CX + Math.cos(a) * 74, CY + Math.sin(a) * 74);
        ctx.quadraticCurveTo(CX + Math.cos(a + 0.5) * 42, CY + Math.sin(a + 0.5) * 42, CX + Math.cos(a) * 22, CY + Math.sin(a) * 22);
        ctx.stroke();
      }
      drawKanjiBadge(ctx, CX, CY, 18, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Shattered frost prisms & escaping bubbles
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        drawCrystalDiamond(ctx, CX + Math.cos(a) * 56, CY + Math.sin(a) * 56, 8, 16, a, spec.mid, spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: Pressurized floating water-globe prison freezing into crystalline spikes on f=3..4
    const r = 46 + f * 5;
    ctx.fillStyle = 'rgba(96, 165, 250, 0.45)';
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(CX, CY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Trapped bubbles inside the prison
    for (const [bx, by, br] of [[-22, -16, 8], [24, 14, 10], [-14, 24, 6], [18, -22, 5]]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(CX + bx, CY + by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Frost fracture lattice + outer ice spikes locking shut on Frames 3-4
    if (f >= 2) {
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(CX - r * 0.7, CY - 12);
      ctx.lineTo(CX, CY + 6);
      ctx.lineTo(CX + r * 0.75, CY - 18);
      ctx.moveTo(CX, CY + 6);
      ctx.lineTo(CX - 10, CY + r * 0.8);
      ctx.stroke();
    }
    if (f >= 3) {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.25;
        drawCrystalDiamond(ctx, CX + Math.cos(a) * (r + 8), CY + Math.sin(a) * (r + 8), 8, 17, a + Math.PI / 2, spec.accent, '#FFFFFF', spec.ink);
      }
    }
  }) as JutsuPainterFn,

  // 22. air_hiu_samudra — Razor-Jawed Hydro-Shark Missile
  ocean_shark_missile: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 7, spec.core, spec.mid, f === 5 ? 0.26 : 0.58);
    if (f === 0) {
      // Menacing shark dorsal fin slicing through an ocean wave
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(64, 126);
      ctx.quadraticCurveTo(90, 56, 124, 46);
      ctx.quadraticCurveTo(116, 92, 134, 126);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(22, 128);
      ctx.quadraticCurveTo(96, 114, 170, 128);
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Swirling hydro-vortex foam wake
      for (const [x, y, r] of [[44, 72, 14], [140, 86, 16], [88, 132, 18], [118, 52, 12]]) {
        drawSmokePuff(ctx, x, y, r, spec.core, spec.outer);
      }
      return;
    }
    // Frames 1..4: Full cel-shaded water shark missile lunging right with chomping jaws
    const sc = 0.78 + f * 0.08;
    const jawOpen = f === 3 || f === 4 ? 14 : 5;
    ctx.save();
    ctx.translate(CX + (f - 2) * 6, CY);
    ctx.scale(sc, sc);
    // Hydro jet wake tail
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-78, -14);
    ctx.lineTo(-34, -4);
    ctx.moveTo(-82, 14);
    ctx.lineTo(-36, 8);
    ctx.stroke();

    // Shark main torso + dorsal fin + forked tail
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-74, -22);
    ctx.lineTo(-48, 0);
    ctx.lineTo(-70, 26);
    ctx.lineTo(-28, 12);
    ctx.lineTo(-14, -24);
    ctx.lineTo(2, -56); // tall dorsal fin
    ctx.lineTo(20, -22);
    ctx.lineTo(72, -6); // snout tip
    ctx.lineTo(36, 4);
    ctx.lineTo(62, 14 + jawOpen); // lower jaw
    ctx.lineTo(14, 24);
    ctx.lineTo(-28, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright foam underbelly + razor teeth
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.moveTo(30, -2);
    ctx.lineTo(42, 6);
    ctx.lineTo(48, -2);
    ctx.lineTo(56, 8);
    ctx.lineTo(64, 0);
    ctx.closePath();
    ctx.fill();
    // Fierce yellow predator eye
    ctx.fillStyle = spec.accent;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(38, -10, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 23. air_naga_tsunami — Curling Tidal Wave & Finned Suiton Water Dragon
  tsunami_dragon_wave: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.6);
    if (f === 0) {
      // Swelling Ukiyo-e ocean wave crest rising
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(20, 158);
      ctx.bezierCurveTo(34, 88, 76, 44, 134, 52);
      ctx.bezierCurveTo(106, 74, 118, 108, 156, 118);
      ctx.lineTo(162, 158);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(38, 144);
      ctx.quadraticCurveTo(72, 72, 126, 62);
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Crashing foamy surf ripples
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? spec.core : spec.mid;
        ctx.lineWidth = 5.5 - i;
        ctx.beginPath();
        ctx.moveTo(22, 126 + i * 16);
        ctx.quadraticCurveTo(64, 106 + i * 14, 96, 126 + i * 16);
        ctx.quadraticCurveTo(128, 146 + i * 14, 170, 124 + i * 16);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Massive sweeping tsunami arc topped with a finned aqua Water Dragon head
    const surge = 0.76 + f * 0.08;
    ctx.save();
    ctx.translate(CX, CY + 4);
    ctx.scale(surge, surge);
    // Giant curling ocean wave body
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-78, 56);
    ctx.bezierCurveTo(-74, -46, -10, -76, 36, -34);
    ctx.bezierCurveTo(12, -16, -24, -18, -32, 18);
    ctx.bezierCurveTo(-10, 40, 44, 34, 72, 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Finned water dragon head emerging from wave crest
    ctx.fillStyle = spec.mid;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(42, -46);
    ctx.lineTo(74, -20);
    ctx.lineTo(46, -8);
    ctx.lineTo(66, 8);
    ctx.lineTo(24, 14);
    ctx.lineTo(-8, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Swept translucent fin-crest & water whiskers
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.moveTo(12, -48);
    ctx.lineTo(-14, -74);
    ctx.lineTo(-2, -42);
    ctx.lineTo(-28, -54);
    ctx.lineTo(-6, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bright aqua dragon eye
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(34, -26, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 24. air_berkah_samudra — Sacred Cerulean Ocean Pillars & Rain of Light
  grand_ocean_blessing: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 58 + f * 7, spec.core, spec.mid, f === 5 ? 0.32 : 0.62);
    if (f === 0) {
      // Sacred aqua mandala ring with kanji blessing
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(CX, CY, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(CX, CY, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      drawKanjiBadge(ctx, CX, CY, 20, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Gentle falling rain-of-light droplets
      for (let i = 0; i < 8; i++) {
        const x = 34 + i * 18;
        const y = 42 + ((i * 37) % 92);
        ctx.strokeStyle = i % 2 ? spec.accent : spec.core;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 22);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Twin spiraling cerulean water ribbons lifting an emerald-white blessing halo
    const lift = f * 7;
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(CX + dir * 48, 168);
      ctx.bezierCurveTo(CX - dir * 44, 128, CX + dir * 48, 76, CX, 38 - lift * 0.3);
      ctx.stroke();
      ctx.strokeStyle = dir === -1 ? spec.mid : spec.accent;
      ctx.lineWidth = 7.5;
      ctx.stroke();
    }
    // Radiant crown halo & sacred orb
    ctx.fillStyle = spec.core;
    ctx.strokeStyle = spec.outer;
    ctx.lineWidth = 3.8;
    drawStarburst(ctx, CX, 56, 26 + f * 4, 13, 8, f * 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(CX, 152, 58 + f * 4, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }) as JutsuPainterFn,

  /* ═══════════════════════════════════════════════════════════════════════ *
   *  PETIR / LIGHTNING (8 UNIQUE DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 25. petir_sengatan_kilat — Volley of 5 Golden Electric Needles
  lightning_needle_spark: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 48 + f * 7, spec.core, spec.mid, f === 5 ? 0.25 : 0.56);
    if (f === 0) {
      // Crackling static spark ball
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      drawStarburst(ctx, CX, CY, 34, 14, 6, 0.3);
      ctx.fill();
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 16, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Fizzling mini static zigzags
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.strokeStyle = i % 2 ? spec.mid : spec.accent;
        ctx.lineWidth = 3.2;
        drawJaggedBolt(ctx, CX + Math.cos(a) * 26, CY + Math.sin(a) * 26, CX + Math.cos(a) * 70, CY + Math.sin(a) * 70, 14, 501 + i, 4);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: 5 parallel zigzag golden lightning darts zipping right
    const shift = (f - 2) * 14;
    for (let i = 0; i < 5; i++) {
      const y = 36 + i * 30;
      const xStart = Math.max(12, 24 + shift - (i % 2) * 18);
      const xEnd = Math.min(180, xStart + 114);
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 10;
      drawJaggedBolt(ctx, xStart, y, xEnd, y, 16, 510 + i * 17 + f * 7, 5);
      ctx.stroke();
      ctx.strokeStyle = i % 2 === 0 ? spec.mid : spec.accent;
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    if (f === 4) {
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3.5;
      drawStarburst(ctx, CX + 34, CY, 44, 14, 8, 0.4);
      ctx.fill();
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 26. petir_tombak_halilintar — Double-Barbed Thunder Javelin Spear
  thunder_spear_lance: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 7, spec.core, spec.mid, f === 5 ? 0.26 : 0.62);
    if (f === 0) {
      // Condensing electric spear hilt & twin arcs
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(46, CY);
      ctx.lineTo(146, CY);
      ctx.stroke();
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(CX, CY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Residual horizontal arc lines & cyan ring
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(CX + 26, CY, 22, 54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3;
      drawJaggedBolt(ctx, 20, CY - 14, 168, CY + 14, 18, 522, 6);
      ctx.stroke();
      return;
    }
    // Frames 1..4: Piercing winged lightning lance with coiling cyan helix & sonic cone
    const thrust = (f - 2) * 10;
    ctx.save();
    ctx.translate(CX + thrust, CY);
    // Double-barbed golden lightning spearhead
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-76, 0);
    ctx.lineTo(26, -12);
    ctx.lineTo(12, -32);
    ctx.lineTo(78, 0);
    ctx.lineTo(12, 32);
    ctx.lineTo(26, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Blinding white central lance core
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.moveTo(-58, 0);
    ctx.lineTo(66, 0);
    ctx.lineTo(22, -7);
    ctx.lineTo(22, 7);
    ctx.closePath();
    ctx.fill();
    // Coiling cyan plasma helix around shaft
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-64, -18);
    ctx.bezierCurveTo(-34, 34, -6, -34, 24, 20);
    ctx.stroke();
    // Sonic shock-ring on frames 3-4
    if (f >= 3) {
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(26, 0, 14, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }) as JutsuPainterFn,

  // 27. petir_rantai_belenggu — Electrified Cross-Chains & Voltage Padlock
  lightning_chain_bind: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 6, spec.core, spec.mid, f === 5 ? 0.25 : 0.56);
    const drawChainLine = (x1: number, y1: number, x2: number, y2: number) => {
      const steps = 6;
      const dx = (x2 - x1) / steps;
      const dy = (y2 - y1) / steps;
      const ang = Math.atan2(dy, dx);
      for (let i = 0; i <= steps; i++) {
        ctx.save();
        ctx.translate(x1 + dx * i, y1 + dy * i);
        ctx.rotate(ang);
        ctx.strokeStyle = spec.ink;
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.roundRect(-10, -5, 20, 10, 5);
        ctx.stroke();
        ctx.strokeStyle = i % 2 ? spec.accent : spec.mid;
        ctx.lineWidth = 3.6;
        ctx.stroke();
        ctx.restore();
      }
    };
    if (f === 0) {
      // 4 corner electric anchor nodes charging
      for (const [x, y] of [[34, 34], [158, 34], [34, 158], [158, 158]]) {
        ctx.fillStyle = spec.mid;
        ctx.strokeStyle = spec.ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      drawKanjiBadge(ctx, CX, CY, 19, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Snapping broken chain links & sparks
      for (const [x, y, rot] of [[44, 52, 0.5], [144, 48, -0.6], [52, 142, -0.4], [140, 138, 0.7]]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-12, -6, 24, 12, 6);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }
    // Frames 1..4: Heavy crisscrossing electrified chains snapping into a high-voltage lock core
    drawChainLine(22, 26, 170, 166);
    drawChainLine(170, 26, 22, 166);
    if (f >= 2) {
      // Central voltage lock ring
      ctx.fillStyle = '#0C4A6E';
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(CX, CY, 24 + f * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Jagged lightning discharge on f=3..4
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 3.5;
      drawJaggedBolt(ctx, CX - 42, CY, CX + 42, CY, 20, 530 + f * 11, 5);
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 28. petir_seribu_burung — Chidori Screaming Cyan Plasma Orb & Bird-Flare Arcs
  thousand_bird_chidori: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 58 + f * 8, spec.core, spec.mid, f === 5 ? 0.3 : 0.72);
    if (f === 0) {
      // Blinding tight palm spark + 4 erratic wild arcs
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(CX, CY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 3;
        drawJaggedBolt(ctx, CX, CY, CX + Math.cos(a) * 58, CY + Math.sin(a) * 58, 16, 540 + i, 4);
        ctx.stroke();
      }
      return;
    }
    if (f === 5) {
      // Dispersing cyan plasma feathers & static dots
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = i % 2 ? spec.mid : spec.accent;
        ctx.lineWidth = 3;
        drawJaggedBolt(ctx, CX + Math.cos(a) * 28, CY + Math.sin(a) * 28, CX + Math.cos(a) * 74, CY + Math.sin(a) * 74, 14, 549 + i, 4);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Screaming Chidori blinding white-cyan core thrusting right with chaotic lightning web
    const r = 24 + f * 6;
    const cxShift = CX + (f - 2) * 8;
    // Wild erratic bird-like electric tendrils radiating outward
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + f * 0.45;
      const len = 58 + (i % 3) * 16;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 7;
      drawJaggedBolt(ctx, cxShift, CY, cxShift + Math.cos(a) * len, CY + Math.sin(a) * len, 22, 550 + i * 11 + f * 19, 5);
      ctx.stroke();
      ctx.strokeStyle = i % 3 === 0 ? spec.accent : spec.mid;
      ctx.lineWidth = 3.8;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    // Piercing cyan rail-core
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4;
    drawStarburst(ctx, cxShift, CY, r * 1.45, r * 0.78, 10, f * 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cxShift, CY, r * 0.76, 0, Math.PI * 2);
    ctx.fill();
  }) as JutsuPainterFn,

  // 29. petir_sambaran_langit — Colossal Single Sky-Bolt Slamming into Earth
  sky_thunder_bolt: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.65);
    if (f === 0) {
      // Dark crackling thunderhead cloud gathering overhead
      drawSmokePuff(ctx, CX - 26, 48, 22, '#334155', spec.ink);
      drawSmokePuff(ctx, CX + 24, 48, 22, '#1E293B', spec.ink);
      drawSmokePuff(ctx, CX, 42, 26, '#475569', spec.ink);
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      drawJaggedBolt(ctx, CX, 52, CX, 104, 18, 560, 4);
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Smoking electrified impact crater
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(CX, 158, 66, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
      drawSmokePuff(ctx, CX, 138, 22, '#475569', spec.ink);
      return;
    }
    // Frames 1..4: Massive vertical sky thunderbolt shattering ground
    const reachY = f === 1 ? 108 : 164;
    // Storm cloud crown
    drawSmokePuff(ctx, CX, 28, 24, '#1E293B', spec.ink);
    // Bold Flash angular thunderbolt polygon
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(CX + 16, 14);
    ctx.lineTo(CX - 30, 86);
    ctx.lineTo(CX + 4, 86);
    ctx.lineTo(CX - 18, reachY);
    ctx.lineTo(CX + 38, 72);
    ctx.lineTo(CX + 6, 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // White hot core bolt
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.moveTo(CX + 12, 24);
    ctx.lineTo(CX - 14, 82);
    ctx.lineTo(CX + 8, 82);
    ctx.lineTo(CX - 6, reachY - 12);
    ctx.lineTo(CX + 22, 76);
    ctx.closePath();
    ctx.fill();
    // Ground electric crater shock-ring on Frames 2..4
    if (f >= 2) {
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(CX, 162, 42 + f * 10, 12 + f * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 30. petir_badai_langit — Triple Synchronized Heaven Judgment Lightning Pillars
  heaven_thunder_storm: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 60 + f * 6, spec.core, spec.mid, f === 5 ? 0.3 : 0.65);
    if (f === 0) {
      // Wide storm deck spanning the entire top sky
      for (const x of [42, 96, 150]) {
        drawSmokePuff(ctx, x, 38, 24, '#1E293B', spec.ink);
      }
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 3.5;
      drawJaggedBolt(ctx, 36, 44, 156, 44, 14, 570, 6);
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Three fading ground shock rings & storm sparks
      for (const x of [42, 96, 150]) {
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(x, 158, 26, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Three towering sky lightning judgement beams (left cyan, center gold, right cyan)
    for (const x of [42, 96, 150]) {
      drawSmokePuff(ctx, x, 24, 18, '#0F172A', spec.ink);
    }
    const cols: [number, string, number][] = [
      [42, spec.accent, 14],
      [96, spec.mid, 22],
      [150, spec.accent, 14],
    ];
    for (let i = 0; i < cols.length; i++) {
      const [x, col, w] = cols[i];
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = w + 6;
      drawJaggedBolt(ctx, x, 24, x, 162, 16, 575 + i * 19 + f * 7, 6);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = w * 0.38;
      ctx.stroke();
    }
    // Overlapping judgment blast band at ground
    if (f >= 3) {
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(CX, 162, 78, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 31. petir_roh_dewa — Raijin Ring of 6 Crimson-Tomoe Thunder Spirit Drums
  raijin_spirit_drums: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 58 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.65);
    const spin = f * 0.42;
    if (f === 0) {
      // Summoning golden drum halo
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(CX, CY, 52, 0, Math.PI * 2);
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 22, spec.kanji, spec.accent, spec.mid, spec.ink);
      return;
    }
    if (f === 5) {
      // Resonating golden sonic ripples
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i % 2 ? spec.accent : spec.mid;
        ctx.lineWidth = 4 - i;
        ctx.beginPath();
        ctx.arc(CX, CY, 32 + i * 20, 0, Math.PI * 2);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Iconic Raijin halo of 6 taiko drums connected by lightning arcs around a central god-bolt
    const r = 56 + f * 3;
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(spin);
    ctx.strokeStyle = spec.mid;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const dx = Math.cos(a) * r;
      const dy = Math.sin(a) * r;
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(dx, dy, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crimson tomoe emblem on drum face
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(dx, dy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Central divine lightning roar
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(CX + 12, CY - 44);
    ctx.lineTo(CX - 22, CY + 4);
    ctx.lineTo(CX + 2, CY + 4);
    ctx.lineTo(CX - 12, CY + 46);
    ctx.lineTo(CX + 24, CY - 4);
    ctx.lineTo(CX, CY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(CX, CY, 10 + (f === 4 ? 8 : 0), 0, Math.PI * 2);
    ctx.fill();
  }) as JutsuPainterFn,

  // 32. petir_naga_kirin — Diving Lightning-Forged Antlered Kirin Beast
  kirin_thunder_dragon: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 60 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.72);
    if (f === 0) {
      // Storm cloud rift splitting open with glowing Kirin eyes
      drawSmokePuff(ctx, CX, 46, 28, '#0F172A', spec.mid);
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.moveTo(CX - 22, 46);
      ctx.lineTo(CX - 6, 52);
      ctx.lineTo(CX - 18, 56);
      ctx.closePath();
      ctx.moveTo(CX + 22, 46);
      ctx.lineTo(CX + 6, 52);
      ctx.lineTo(CX + 18, 56);
      ctx.closePath();
      ctx.fill();
      return;
    }
    if (f === 5) {
      // Electrified sky crater & jagged blue aftershocks
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(CX, 152, 70, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = i % 2 ? spec.accent : spec.core;
        ctx.lineWidth = 3;
        drawJaggedBolt(ctx, 28 + i * 32, 36, 36 + i * 30, 152, 22, 590 + i, 5);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Diving Kirin Thunder Beast angled diagonally downward with branching lightning antlers
    const sc = 0.76 + f * 0.09;
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(0.42);
    ctx.scale(sc, sc);
    // Jagged electric mane & neck bolt
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 22;
    drawJaggedBolt(ctx, -78, -22, 16, 0, 18, 595 + f, 4);
    ctx.stroke();
    ctx.strokeStyle = spec.mid;
    ctx.lineWidth = 14;
    ctx.stroke();
    // Sharp angular Kirin beast head
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, -28);
    ctx.lineTo(30, -32);
    ctx.lineTo(74, -8);
    ctx.lineTo(44, 6);
    ctx.lineTo(64, 22);
    ctx.lineTo(18, 26);
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Iconic branching golden lightning antlers!
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(8, -28);
    ctx.lineTo(-16, -64);
    ctx.lineTo(-36, -54);
    ctx.moveTo(-4, -46);
    ctx.lineTo(14, -68);
    ctx.stroke();
    // Blinding white eye & jagged plasma core
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.moveTo(22, -16);
    ctx.lineTo(42, -12);
    ctx.lineTo(28, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }) as JutsuPainterFn,
} as const;
