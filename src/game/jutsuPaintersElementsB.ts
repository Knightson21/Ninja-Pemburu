import {
  CX,
  CY,
  drawCrystalDiamond,
  drawFeather,
  drawFlameDrop,
  drawJaggedBolt,
  drawKanjiBadge,
  drawLeaf,
  drawRadialGlow,
  drawRockChunk,
  drawSixPointHex,
  drawSmokePuff,
  drawSnowflake,
  drawStarburst,
  type JutsuPainterFn,
} from './jutsuCanvasHelpers';

/**
 * 27 Bespoke 6-Frame Flash Cel-Shaded Jutsu Painters:
 * - Angin / Wind (7)
 * - Tanah / Earth (6)
 * - Bloodline (8)
 * - Kinjutsu (6)
 * ZERO shared patterns; every jutsu has its own unmistakable 6-frame visual identity.
 */
export const ELEMENTS_B_JUTSU_PAINTERS = {
  /* ═══════════════════════════════════════════════════════════════════════ *
   *  ANGIN / WIND (7 UNIQUE DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 33. angin_bilah_topan — Razor Vacuum Crescent Air-Scythe
  wind_crescent_blade: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 50 + f * 7, spec.core, spec.mid, f === 5 ? 0.24 : 0.54);
    if (f === 0) {
      // Compressed emerald air whistle arc
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(CX - 10, CY, 44, -0.9, 0.9);
      ctx.stroke();
      drawKanjiBadge(ctx, CX - 12, CY, 18, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Dissipating sleek air wisps
      for (let i = 0; i < 4; i++) {
        const y = 44 + i * 32;
        ctx.strokeStyle = i % 2 ? spec.mid : spec.core;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(28 + i * 10, y);
        ctx.quadraticCurveTo(96, y - 14, 166, y);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Razor-sharp crescent wind scythe slicing right with vacuum jet lines
    const shift = (f - 2) * 10;
    const sc = 0.8 + f * 0.08;
    ctx.save();
    ctx.translate(CX + shift, CY);
    ctx.scale(sc, sc);
    // Vacuum wake trails behind crescent
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 4;
    for (const y of [-34, 0, 34]) {
      ctx.beginPath();
      ctx.moveTo(-74, y);
      ctx.lineTo(-10, y);
      ctx.stroke();
    }
    // Bold crescent vacuum blade
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-14, -68);
    ctx.bezierCurveTo(46, -54, 70, -20, 70, 0);
    ctx.bezierCurveTo(70, 20, 46, 54, -14, 68);
    ctx.bezierCurveTo(24, 38, 36, 18, 36, 0);
    ctx.bezierCurveTo(36, -18, 24, -38, -14, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Razor white leading edge
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(8, -50);
    ctx.quadraticCurveTo(56, 0, 8, 50);
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 34. angin_pusaran_daun — Twin Intertwined Counter-Spinning Leaf Spirals
  twin_leaf_vortex: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 7, spec.core, spec.mid, f === 5 ? 0.25 : 0.54);
    if (f === 0) {
      // Twin ground air circles + lime leaves
      for (const ox of [-28, 28]) {
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(CX + ox, 144, 24, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        drawLeaf(ctx, 56 + i * 26, 118 - (i % 2) * 18, 10, i * 0.8, spec.accent, spec.ink);
      }
      return;
    }
    if (f === 5) {
      // Gently fluttering lime & emerald leaves
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        drawLeaf(ctx, CX + Math.cos(a) * 54, CY + Math.sin(a) * 52, 11, a + 0.7, i % 2 ? spec.accent : spec.mid, spec.ink);
      }
      return;
    }
    // Frames 1..4: Double-helix intertwined emerald wind ribbons lifting lime leaves
    const phase = f * 0.9;
    for (const side of [-1, 1]) {
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 14;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const t = s / 24;
        const y = 166 - t * 136;
        const x = CX + Math.sin(t * Math.PI * 3 + phase) * (20 + t * 34) * side;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = side === 1 ? spec.mid : spec.accent;
      ctx.lineWidth = 7.5;
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      const y = 158 - t * 124;
      const x = CX + Math.cos(t * Math.PI * 3 + phase) * (24 + t * 30);
      drawLeaf(ctx, x, y, 10, phase + i, i % 2 ? spec.accent : spec.mid, spec.ink);
    }
  }) as JutsuPainterFn,

  // 35. angin_shuriken_topan — Spinning 4-Blade Rasen Wind Shuriken
  rasen_wind_shuriken: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.65);
    const spin = f * 0.75;
    if (f === 0) {
      // Condensed swirling turquoise Rasengan-style core
      ctx.fillStyle = spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(CX, CY, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(CX, CY, 18, 0.2, Math.PI * 1.6);
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Whistling concentric expanding cellular wind rings
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? spec.core : spec.mid;
        ctx.lineWidth = 4.5 - i;
        ctx.setLineDash([16, 10]);
        ctx.beginPath();
        ctx.arc(CX, CY, 34 + i * 20, spin, spin + Math.PI * 1.8);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      return;
    }
    // Frames 1..4: Massive 4-blade turbine wind shuriken expanding into spherical dome on f=4
    if (f === 4) {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.34)';
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(CX, CY, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(spin);
    const sc = 0.78 + f * 0.08;
    ctx.scale(sc, sc);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(26, -24, 34, -52, 8, -78);
      ctx.quadraticCurveTo(-18, -50, -14, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.mid;
      ctx.beginPath();
      ctx.moveTo(2, -20);
      ctx.quadraticCurveTo(20, -40, 6, -64);
      ctx.quadraticCurveTo(-8, -42, -6, -20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Inner glowing cyan turbine orb
    ctx.fillStyle = spec.accent;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }) as JutsuPainterFn,

  // 36. angin_tornado_raksasa — Colossal V-Shaped Twin Tornado Funnels
  giant_twin_tornado: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.56);
    if (f === 0) {
      // Ground dust & suction swirl base
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(CX, 156, 62, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      drawSmokePuff(ctx, CX - 34, 150, 14, '#CBD5E1', spec.ink);
      drawSmokePuff(ctx, CX + 34, 150, 14, '#CBD5E1', spec.ink);
      return;
    }
    if (f === 5) {
      // Drifting horizontal wind rings & pebbles
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(CX, 46 + i * 32, 58 - i * 10, 12, 0, 0.3, Math.PI * 1.7);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Massive funnel tornado made of stacked sweeping wind-cone rings + twin side gust
    const wobble = Math.sin(f * 1.7) * 8;
    const rings = 6;
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1);
      const y = 160 - t * 124;
      const rx = 18 + t * 52 + (f === 4 ? 10 : 0);
      const ry = 8 + t * 10;
      const cxOff = CX + wobble * (t - 0.3);
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 14 - t * 2;
      ctx.beginPath();
      ctx.ellipse(cxOff, y, rx, ry, 0, 0.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.strokeStyle = i % 2 === 0 ? spec.mid : spec.outer;
      ctx.lineWidth = 8.5 - t;
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(cxOff, y, rx * 0.85, ry * 0.75, 0, Math.PI * 0.9, Math.PI * 1.7);
      ctx.stroke();
    }
    // Flying debris chunks orbiting funnel
    drawRockChunk(ctx, 32, 68 + wobble, 9, f, '#64748B', '#94A3B8', spec.ink);
    drawRockChunk(ctx, 160, 96 - wobble, 8, -f, '#64748B', '#94A3B8', spec.ink);
  }) as JutsuPainterFn,

  // 37. angin_tebasan_badai — 5-Slash Crisscrossing Gale Vacuum X-Lattice
  gale_multi_slash: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 7, spec.core, spec.mid, f === 5 ? 0.25 : 0.56);
    if (f === 0) {
      // Sharp glint cross telegraph
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.outer;
      ctx.lineWidth = 3;
      drawStarburst(ctx, CX, CY, 38, 7, 4, 0.78);
      ctx.fill();
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Fading thin white-green slash needles
      for (const [x1, y1, x2, y2] of [[24, 42, 168, 148], [168, 42, 24, 148], [20, 96, 172, 96]]) {
        ctx.strokeStyle = spec.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Progressively adding 2 -> 3 -> 5 razor vacuum cross-slashes tearing across space
    const slashes: [number, number, number, number][] = [
      [20, 32, 172, 158],
      [172, 32, 20, 158],
      [16, 98, 176, 86],
      [48, 18, 146, 174],
      [148, 18, 46, 174],
    ];
    const count = f === 1 ? 2 : f === 2 ? 3 : 5;
    for (let i = 0; i < count; i++) {
      const [x1, y1, x2, y2] = slashes[i];
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      const nx = (-dy / len) * (i === count - 1 ? 13 : 9);
      const ny = (dx / len) * (i === count - 1 ? 13 : 9);

      ctx.fillStyle = i % 2 === 0 ? spec.mid : spec.accent;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx + nx, my + ny, x2, y2);
      ctx.quadraticCurveTo(mx - nx, my - ny, x1, y1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1 + dx * 0.14, y1 + dy * 0.14);
      ctx.lineTo(x2 - dx * 0.14, y2 - dy * 0.14);
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 38. angin_tarian_badai — Turbine Wind-Vane Deflection Shield
  storm_deflect_dome: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 6, spec.core, spec.mid, f === 5 ? 0.25 : 0.56);
    const spin = f * 0.62;
    if (f === 0) {
      // Compass wind-rose seal
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(CX, CY, 44, 0, Math.PI * 2);
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 19, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Outward gentle breeze ribbons
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + spin;
        ctx.strokeStyle = spec.accent;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(CX, CY, 68, a, a + 0.55);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Spinning 6-vane emerald turbine vortex shield repelling strikes outward
    const r = 46 + f * 6;
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(spin);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.fillStyle = i % 2 === 0 ? spec.mid : spec.accent;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.bezierCurveTo(r * 0.7, -26, r * 1.15, -14, r, 24);
      ctx.bezierCurveTo(r * 0.82, 4, r * 0.52, -4, 16, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 39. angin_sayap_garuda — Golden-Trimmed Emerald Garuda Hawk Wings & Talon Rend
  garuda_sky_rend: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.6);
    if (f === 0) {
      // Golden hawk beak crest & twin emerald feathers
      for (const dir of [-1, 1]) {
        drawFeather(ctx, CX + dir * 28, CY, 30, dir * -0.7, spec.mid, spec.accent, spec.ink);
      }
      ctx.fillStyle = spec.accent;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(CX, CY - 28);
      ctx.lineTo(CX + 16, CY + 6);
      ctx.lineTo(CX, CY + 24);
      ctx.lineTo(CX - 16, CY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Drifting emerald & gold garuda feathers
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        drawFeather(ctx, CX + Math.cos(a) * 52, CY + Math.sin(a) * 50, 16, a + 0.8, spec.mid, spec.accent, spec.ink);
      }
      return;
    }
    // Frames 1..4: Sweeping angular Garuda hawk wings diving downward + golden talon wind scars
    const span = 0.7 + f * 0.1;
    ctx.save();
    ctx.translate(CX, CY - 6);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(44 * span, -58);
      ctx.lineTo(78 * span, -24);
      ctx.lineTo(54 * span, -10);
      ctx.lineTo(72 * span, 14);
      ctx.lineTo(42 * span, 14);
      ctx.lineTo(52 * span, 36);
      ctx.lineTo(0, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden Garuda wing-trim chevron
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(8, -12);
      ctx.lineTo(42 * span, -42);
      ctx.lineTo(62 * span, -20);
      ctx.stroke();
      ctx.restore();
    }
    // Three vertical wind-talon rend streaks tearing downward
    for (const ox of [-20, 0, 20]) {
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ox, 10);
      ctx.lineTo(ox * 1.4, 78);
      ctx.stroke();
    }
    ctx.restore();
  }) as JutsuPainterFn,

  /* ═══════════════════════════════════════════════════════════════════════ *
   *  TANAH / EARTH (6 UNIQUE DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 40. tanah_pilar_batu — Three Jagged Basalt Stalagmite Pillars Thrusting Upward
  stone_pillar_rise: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY + 16, 52 + f * 6, spec.core, spec.mid, f === 5 ? 0.25 : 0.5);
    if (f === 0) {
      // Trembling ground fissure line
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(22, 156);
      ctx.lineTo(66, 148);
      ctx.lineTo(96, 162);
      ctx.lineTo(130, 148);
      ctx.lineTo(170, 156);
      ctx.stroke();
      drawKanjiBadge(ctx, CX, 122, 18, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Tumbling pebbles & dust cloud
      for (const [x, y, r] of [[44, 134, 12], [86, 114, 10], [134, 132, 13], [116, 148, 9], [64, 152, 8]]) {
        drawRockChunk(ctx, x, y, r, x * 0.05, spec.mid, spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: Three sharp staggered stone spires erupting skyward
    const rise = [0.2, 0.52, 0.8, 1.0, 1.08, 0.6][f];
    const spires: [number, number, number, number][] = [
      [CX - 48, 92, 26, -0.14],
      [CX + 48, 96, 26, 0.14],
      [CX, 142, 34, 0],
    ];
    for (let i = 0; i < spires.length; i++) {
      const [px, h, w, tilt] = spires[i];
      const topY = 166 - h * rise;
      ctx.save();
      ctx.translate(px, 166);
      ctx.rotate(tilt);
      ctx.fillStyle = i === 2 ? spec.mid : spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.lineTo(-w * 0.65, -(166 - topY) * 0.72);
      ctx.lineTo(0, -(166 - topY));
      ctx.lineTo(w * 0.65, -(166 - topY) * 0.68);
      ctx.lineTo(w, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crisp cel sunlit stone facet
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.moveTo(0, -(166 - topY) + 4);
      ctx.lineTo(w * 0.56, -(166 - topY) * 0.68);
      ctx.lineTo(w * 0.82, -2);
      ctx.lineTo(2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }) as JutsuPainterFn,

  // 41. tanah_dinding_besi — Carved Oni-Relief Iron-Stone Rampart Fortress Wall
  iron_rock_fortress: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 6, spec.core, spec.accent, f === 5 ? 0.25 : 0.5);
    if (f === 0) {
      // Ground earthen seal beam
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.5;
      ctx.fillRect(26, 144, 140, 18);
      ctx.strokeRect(26, 144, 140, 18);
      drawKanjiBadge(ctx, CX, 118, 19, spec.kanji, spec.mid, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Settling stone dust clouds & iron sparks
      drawSmokePuff(ctx, 56, 142, 20, '#A8A29E', spec.ink);
      drawSmokePuff(ctx, 136, 142, 20, '#A8A29E', spec.ink);
      drawSmokePuff(ctx, CX, 134, 24, '#D6D3D1', spec.ink);
      return;
    }
    // Frames 1..4: Massive carved battlements wall with glowing amber oni-shield motif
    const h = 58 + f * 22;
    const topY = 166 - h;
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(26, 166);
    ctx.lineTo(32, topY);
    ctx.lineTo(54, topY);
    ctx.lineTo(54, topY + 14);
    ctx.lineTo(78, topY + 14);
    ctx.lineTo(78, topY);
    ctx.lineTo(114, topY);
    ctx.lineTo(114, topY + 14);
    ctx.lineTo(138, topY + 14);
    ctx.lineTo(138, topY);
    ctx.lineTo(160, topY);
    ctx.lineTo(166, 166);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Steel cross-braces & carved oni shield crest
    ctx.fillStyle = spec.mid;
    ctx.fillRect(46, topY + 28, 100, h - 38);
    ctx.strokeRect(46, topY + 28, 100, h - 38);
    // Glowing golden shield eyes / crest on wall face
    if (h > 75) {
      ctx.fillStyle = spec.accent;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(CX, topY + 38);
      ctx.lineTo(CX + 24, topY + 56);
      ctx.lineTo(CX, topY + 82);
      ctx.lineTo(CX - 24, topY + 56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (f === 4) {
      // Golden deflect flash arc across fortress front
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(34, topY + 20);
      ctx.lineTo(158, 152);
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 42. tanah_golem_penghancur — Colossal Granite Golem Clenched Magma Fist
  giant_golem_fist: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.56);
    if (f === 0) {
      // Swirling granite rocks assembling toward center
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        drawRockChunk(ctx, CX + Math.cos(a) * 52, CY + Math.sin(a) * 52, 14, a, spec.outer, spec.mid, spec.ink);
      }
      return;
    }
    if (f === 5) {
      // Flying shattered granite fist debris
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const d = 42 + (i % 2) * 24;
        drawRockChunk(ctx, CX + Math.cos(a) * d, CY + Math.sin(a) * d, 13, a + 1, i % 2 ? spec.mid : spec.outer, spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: Massive chunky clenched stone golem fist punching forward/downward
    const sc = 0.76 + f * 0.09;
    const slamX = (f - 2) * 10;
    ctx.save();
    ctx.translate(CX + slamX, CY);
    ctx.scale(sc, sc);
    // Chunky rocky wrist & knuckle silhouette
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-64, -22);
    ctx.lineTo(-22, -48);
    ctx.lineTo(44, -42);
    ctx.lineTo(66, -12);
    ctx.lineTo(58, 38);
    ctx.lineTo(18, 52);
    ctx.lineTo(-42, 42);
    ctx.lineTo(-68, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 4 sculpted boulder knuckles on right face
    ctx.fillStyle = spec.mid;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.roundRect(14, -36 + k * 21, 36, 17, 5);
      ctx.fill();
      ctx.stroke();
    }
    // Glowing amber chakra veins across fist
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(-10, -14);
    ctx.lineTo(12, 8);
    ctx.lineTo(-16, 26);
    ctx.stroke();
    if (f === 4) {
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(54, 0, 34, -1.2, 1.2);
      ctx.stroke();
    }
    ctx.restore();
  }) as JutsuPainterFn,

  // 43. tanah_naga_golem — Armored Mud & Rock Earth Dragon Spitting Boulders
  mud_golem_dragon: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 6, spec.core, spec.mid, f === 5 ? 0.25 : 0.54);
    if (f === 0) {
      // Bubbling earthen mud pit
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(CX, 146, 66, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const [x, y, r] of [[68, 134, 12], [104, 126, 15], [130, 140, 10]]) {
        ctx.fillStyle = spec.mid;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }
    if (f === 5) {
      // Tumbling mud clods & sandstone shards
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        drawRockChunk(ctx, CX + Math.cos(a) * 52, CY + Math.sin(a) * 44, 11, a, spec.outer, spec.accent, spec.ink);
      }
      return;
    }
    // Frames 1..4: Heavy armored rocky dragon head rising from mud & firing mud-boulders right
    const sc = 0.78 + f * 0.08;
    ctx.save();
    ctx.translate(CX - 8, CY + 6);
    ctx.scale(sc, sc);
    // Segmented rocky neck plates
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-74, 56);
    ctx.lineTo(-52, -16);
    ctx.lineTo(-10, -34);
    ctx.lineTo(14, 18);
    ctx.lineTo(-32, 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Craggy rectangular armored earth-dragon jaw
    ctx.fillStyle = spec.mid;
    ctx.beginPath();
    ctx.moveTo(-24, -36);
    ctx.lineTo(30, -40);
    ctx.lineTo(54, -18);
    ctx.lineTo(24, -4);
    ctx.lineTo(48, 18);
    ctx.lineTo(10, 30);
    ctx.lineTo(-22, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing amber dragon eye
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.moveTo(6, -24);
    ctx.lineTo(24, -22);
    ctx.lineTo(14, -12);
    ctx.closePath();
    ctx.fill();
    // Mud boulders launching out of dragon jaws
    drawRockChunk(ctx, 56 + f * 5, -6, 13, f * 0.8, spec.accent, spec.core, spec.ink);
    drawRockChunk(ctx, 74, 14, 10, -f * 0.6, spec.outer, spec.mid, spec.ink);
    ctx.restore();
  }) as JutsuPainterFn,

  // 44. tanah_gempa_bumi — Splitting Tectonic Magma Chasm & Seismic Shockwave
  earthquake_fissure: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY + 20, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.62);
    if (f === 0) {
      // Seismic concentric tremor rings on earth
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? spec.core : spec.mid;
        ctx.lineWidth = 4 - i;
        ctx.beginPath();
        ctx.ellipse(CX, 144, 26 + i * 22, 8 + i * 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      return;
    }
    if (f === 5) {
      // Jagged cracked canyon floor & drifting dust
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(20, 142);
      ctx.lineTo(58, 134);
      ctx.lineTo(82, 152);
      ctx.lineTo(114, 132);
      ctx.lineTo(144, 148);
      ctx.lineTo(172, 138);
      ctx.stroke();
      return;
    }
    // Frames 1..4: Ground splitting open into jagged V-chasm blasting orange seismic shockwaves upward
    const split = 10 + f * 10;
    // Glowing magma fissure beneath
    ctx.fillStyle = spec.mid;
    ctx.beginPath();
    ctx.moveTo(CX - split * 1.4, 166);
    ctx.lineTo(CX - split * 0.5, 86);
    ctx.lineTo(CX + split * 0.5, 86);
    ctx.lineTo(CX + split * 1.4, 166);
    ctx.closePath();
    ctx.fill();
    // Upward seismic light beams from fissure
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.moveTo(CX - split * 0.7, 160);
    ctx.lineTo(CX, 28 + (4 - f) * 18);
    ctx.lineTo(CX + split * 0.7, 160);
    ctx.closePath();
    ctx.fill();

    // Tilted fractured earth slabs peeling apart left & right
    for (const dir of [-1, 1]) {
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(CX + dir * split * 0.8, 166);
      ctx.lineTo(CX + dir * (split + 14), 104);
      ctx.lineTo(CX + dir * (split + 54), 118);
      ctx.lineTo(CX + dir * (split + 62), 166);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Flying rock chunks launched by quake
    drawRockChunk(ctx, 42, 68 - f * 6, 12, f, spec.accent, spec.core, spec.ink);
    drawRockChunk(ctx, 150, 72 - f * 5, 11, -f, spec.accent, spec.core, spec.ink);
  }) as JutsuPainterFn,

  // 45. tanah_meteor_kuno — Burning Volcanic Asteroid Fall & Impact Crater
  ancient_meteor_fall: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 58 + f * 7, spec.core, spec.accent, f === 5 ? 0.3 : 0.68);
    if (f === 0) {
      // Glowing atmospheric entry streak piercing down from top-left
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(26, 22);
      ctx.lineTo(124, 118);
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 4;
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Glowing volcanic crater & rising ash smoke
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(CX, 156, 72, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSmokePuff(ctx, CX, 102, 26, '#57534E', spec.ink);
      drawRockChunk(ctx, 42, 118, 10, 0.5, spec.mid, spec.core, spec.ink);
      drawRockChunk(ctx, 148, 112, 11, -0.7, spec.mid, spec.core, spec.ink);
      return;
    }
    // Frames 1..4: Massive blazing asteroid descending diagonally & detonating on f=4
    const drop = (f - 2) * 14;
    ctx.save();
    ctx.translate(CX + drop * 0.5, CY + drop * 0.5);
    ctx.rotate(0.68);
    // Atmospheric fire reentry cone behind meteor
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.moveTo(-98, 0);
    ctx.lineTo(14, -52);
    ctx.lineTo(14, 52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.lineTo(16, -32);
    ctx.lineTo(16, 32);
    ctx.closePath();
    ctx.fill();
    // Craggy scarred asteroid rock
    drawRockChunk(ctx, 16, 0, 38 + f * 3, 0.3, spec.outer, spec.mid, spec.ink);
    // Molten magma cracks across meteor face
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(22, 2);
    ctx.lineTo(8, 22);
    ctx.moveTo(22, 2);
    ctx.lineTo(42, -6);
    ctx.stroke();
    ctx.restore();
    if (f === 4) {
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 5;
      drawStarburst(ctx, CX + 12, CY + 14, 80, 44, 12, 0.2);
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  /* ═══════════════════════════════════════════════════════════════════════ *
   *  BLOODLINE (8 UNIQUE DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 46. bl_api_hitam — Amaterasu Inextinguishable Pitch-Black Demonic Flames
  amaterasu_black_flame: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.64);
    if (f === 0) {
      // Bleeding scarlet Dojutsu eye igniting black ember
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(42, CY - 10);
      ctx.quadraticCurveTo(CX, CY - 38, 150, CY - 10);
      ctx.quadraticCurveTo(CX, CY + 18, 42, CY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#050507';
      ctx.beginPath();
      ctx.arc(CX, CY - 10, 12, 0, Math.PI * 2);
      ctx.fill();
      // Crimson tear streak
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(CX + 6, CY + 6);
      ctx.lineTo(CX + 6, CY + 42);
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Lingering floating pitch-black flame embers rimmed in violet
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        drawFlameDrop(ctx, CX + Math.cos(a) * 52, CY + Math.sin(a) * 48, 10, 0, '#09090B', spec.mid, spec.accent);
      }
      return;
    }
    // Frames 1..4: Writhing demonic pitch-black flame claws edged in blazing violet & crimson
    const h = 92 + f * 18;
    const tongues: [number, number, number][] = [
      [-42, h * 0.72, -0.25],
      [42, h * 0.72, 0.25],
      [0, h, 0],
    ];
    for (const [ox, th, lean] of tongues) {
      ctx.save();
      ctx.translate(CX + ox, 166);
      ctx.rotate(lean);
      // Outer violet-crimson aura rim
      ctx.fillStyle = spec.mid;
      ctx.beginPath();
      ctx.moveTo(-32, 0);
      ctx.bezierCurveTo(-40, -th * 0.45, -16, -th * 0.75, 0, -th - 8);
      ctx.bezierCurveTo(16, -th * 0.75, 40, -th * 0.45, 32, 0);
      ctx.closePath();
      ctx.fill();
      // Pitch black inextinguishable Amaterasu core
      ctx.fillStyle = '#050507';
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.bezierCurveTo(-28, -th * 0.42, -10, -th * 0.68, 0, -th + 4);
      ctx.bezierCurveTo(10, -th * 0.68, 28, -th * 0.42, 24, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }) as JutsuPainterFn,

  // 47. bl_ilusi_bulan — Mangekyo Pinwheel Blood-Moon Illusion (59th Dedicated Archetype!)
  blood_moon_tsukuyomi: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 60 + f * 7, spec.mid, spec.accent, f === 5 ? 0.28 : 0.66);
    const spin = f * 0.68;
    if (f === 0) {
      // Awakened 3-blade crimson Mangekyo pinwheel emblem
      ctx.save();
      ctx.translate(CX, CY);
      ctx.fillStyle = spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 3);
        ctx.fillStyle = '#09090B';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -14, 14, -38);
        ctx.quadraticCurveTo(-4, -22, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    if (f === 5) {
      // Dissolving scarlet psychic wave rings
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i % 2 ? spec.accent : spec.mid;
        ctx.lineWidth = 4 - i;
        ctx.beginPath();
        ctx.arc(CX, CY, 30 + i * 22, spin, spin + Math.PI * 1.5);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Spinning Mangekyo Blood-Moon radiating black psychic needles & white void flash
    const r = 44 + f * 6;
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(spin);
    // Outer purple-crimson psychic rune ring
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Blood-red orb
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Giant spinning 3-curved Mangekyo blades inside moon
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.fillStyle = '#09090B';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(r * 0.62, -r * 0.25, r * 0.55, -r * 0.85, 0, -r * 0.94);
      ctx.bezierCurveTo(r * 0.14, -r * 0.45, -r * 0.12, -r * 0.22, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Blinding white center pupil
    ctx.fillStyle = spec.core;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 48. bl_peti_pasir — Clamping Golden Desert Sand Sarcophagus Grip
  golden_sand_coffin: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 6, spec.core, spec.mid, f === 5 ? 0.25 : 0.54);
    if (f === 0) {
      // Two swirling golden sand ribbons rising from ground
      for (const dir of [-1, 1]) {
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(CX + dir * 64, 162);
        ctx.quadraticCurveTo(CX + dir * 24, 112, CX + dir * 48, 56);
        ctx.stroke();
      }
      drawKanjiBadge(ctx, CX, CY, 19, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Cascading golden sand grains & dust puffs
      drawSmokePuff(ctx, CX - 24, 144, 18, '#FDE68A', spec.outer);
      drawSmokePuff(ctx, CX + 24, 144, 18, '#FCD34D', spec.outer);
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? spec.mid : spec.core;
        ctx.beginPath();
        ctx.arc(36 + (i * 19) % 120, 44 + ((i * 29) % 90), 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    // Frames 1..4: Twin giant curved sand palms / sarcophagus walls clamping shut and crushing on f=4!
    const gap = f === 1 ? 34 : f === 2 ? 18 : f === 3 ? 4 : 0;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(CX + dir * gap, CY);
      ctx.scale(dir, 1);
      ctx.fillStyle = spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.bezierCurveTo(46, -54, 58, -14, 52, 34);
      ctx.lineTo(32, 66);
      ctx.lineTo(0, 62);
      ctx.lineTo(14, 24);
      ctx.lineTo(14, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Carved golden desert band
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(16, -20);
      ctx.lineTo(44, -20);
      ctx.moveTo(16, 18);
      ctx.lineTo(44, 18);
      ctx.stroke();
      ctx.restore();
    }
    if (f === 4) {
      // Implosive sand-burial shock burst
      ctx.fillStyle = spec.core;
      ctx.strokeStyle = spec.outer;
      ctx.lineWidth = 3.5;
      drawStarburst(ctx, CX, CY, 62, 24, 10, 0.3);
      ctx.fill();
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 49. bl_tsunami_pasir — Colossal Curling Golden Desert Sand Wave
  desert_sand_tsunami: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 6, spec.core, spec.mid, f === 5 ? 0.26 : 0.56);
    if (f === 0) {
      // Rising desert dune swell
      ctx.fillStyle = spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(18, 162);
      ctx.quadraticCurveTo(96, 86, 174, 162);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Blowing golden sandstorm streaks & dunes
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = i % 2 ? spec.mid : spec.core;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(18, 62 + i * 28);
        ctx.quadraticCurveTo(96, 46 + i * 28, 174, 66 + i * 28);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Massive arching desert sand tsunami curling forward with tumbling sandstone rocks
    const reach = f * 12;
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(14, 166);
    ctx.bezierCurveTo(18, 68, 72, 16, 134 + reach * 0.4, 34);
    ctx.bezierCurveTo(104, 58, 114, 96, 162, 118);
    ctx.lineTo(176, 166);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright golden sand swirl bands
    ctx.fillStyle = spec.mid;
    ctx.beginPath();
    ctx.moveTo(28, 162);
    ctx.bezierCurveTo(38, 86, 84, 42, 132, 48);
    ctx.bezierCurveTo(92, 74, 98, 112, 148, 162);
    ctx.closePath();
    ctx.fill();

    // Sand crest spray & rocks
    drawRockChunk(ctx, 138, 56, 11, f, spec.accent, spec.core, spec.ink);
    drawRockChunk(ctx, 154, 92, 9, -f, spec.outer, spec.mid, spec.ink);
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(48, 128);
    ctx.quadraticCurveTo(78, 66, 124, 54);
    ctx.stroke();
  }) as JutsuPainterFn,

  // 50. bl_panther_hitam — Lunging Black Lightning Panther & Triple Violet Claw Gashes
  black_panther_roar: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.mid, spec.outer, f === 5 ? 0.25 : 0.62);
    if (f === 0) {
      // Piercing golden predator eyes glowing in dark thunder
      ctx.fillStyle = '#090714';
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(CX, CY, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.accent;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(CX + dir * 28, CY - 8);
        ctx.lineTo(CX + dir * 8, CY);
        ctx.lineTo(CX + dir * 22, CY + 6);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }
    if (f === 5) {
      // Crackling black-violet static arcs fading
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.strokeStyle = i % 2 ? spec.mid : spec.accent;
        ctx.lineWidth = 3.2;
        drawJaggedBolt(ctx, CX, CY, CX + Math.cos(a) * 68, CY + Math.sin(a) * 68, 16, 805 + i, 4);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Snarling dark-lightning panther head + triple blazing violet claw slashes
    ctx.save();
    ctx.translate(CX, CY);
    // Panther silhouette head at top-left
    ctx.fillStyle = '#0D0B1E';
    ctx.strokeStyle = spec.mid;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-48, -24);
    ctx.lineTo(-38, -56); // left ear
    ctx.lineTo(-14, -40);
    ctx.lineTo(14, -40);
    ctx.lineTo(38, -56); // right ear
    ctx.lineTo(48, -24);
    ctx.lineTo(32, 8);
    ctx.lineTo(0, 18);
    ctx.lineTo(-32, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing golden panther eyes
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.moveTo(-28, -22);
    ctx.lineTo(-10, -16);
    ctx.lineTo(-24, -12);
    ctx.closePath();
    ctx.moveTo(28, -22);
    ctx.lineTo(10, -16);
    ctx.lineTo(24, -12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Triple diagonal dark-lightning claw rends slashing across front
    const clawReach = f * 12;
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = '#050507';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(28 + i * 16, 46 - i * 10);
      ctx.quadraticCurveTo(CX + i * 12, CY + 12, 128 + clawReach * 0.6 + i * 12, 134 + i * 14);
      ctx.stroke();
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 6.5;
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 51. bl_gelombang_hitam — Horizontal Sweeping Obsidian-Violet Dark Lightning Surge
  dark_lightning_wave: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.62);
    if (f === 0) {
      // Condensing obsidian voltage sphere
      ctx.fillStyle = '#090714';
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(CX, CY, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 16, spec.kanji, spec.outer, spec.core, spec.accent);
      return;
    }
    if (f === 5) {
      // Lingering dark indigo shock ripples
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? spec.accent : spec.mid;
        ctx.lineWidth = 4 - i;
        ctx.beginPath();
        ctx.arc(CX, CY, 34 + i * 20, -1.1, 1.1);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Giant sweeping crescent dark-lightning tidal wave surging right with forked plasma
    const shift = (f - 2) * 10;
    ctx.save();
    ctx.translate(CX + shift, CY);
    // Thick obsidian wave crescent
    ctx.fillStyle = '#0C0A1E';
    ctx.strokeStyle = spec.mid;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-48, -64);
    ctx.bezierCurveTo(36, -60, 68, -24, 68, 0);
    ctx.bezierCurveTo(68, 24, 36, 60, -48, 64);
    ctx.bezierCurveTo(-4, 34, 16, 16, 16, 0);
    ctx.bezierCurveTo(16, -16, -4, -34, -48, -64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crackling cyan & lavender tendrils whipping off wave front
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = i % 2 === 0 ? spec.accent : spec.core;
      ctx.lineWidth = 3.2;
      drawJaggedBolt(ctx, -20, i * 22, 66, i * 16, 16, 860 + i * 13 + f * 7, 5);
      ctx.stroke();
    }
    ctx.restore();
  }) as JutsuPainterFn,

  // 52. bl_cermin_es — Ring of 6 Hexagonal Crystal Ice Mirrors Firing Needles Inward
  ice_crystal_mirrors: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.58);
    if (f === 0) {
      // Single crystalline frost snowflake blooming at center
      drawSnowflake(ctx, CX, CY, 44, 0.2, spec.mid, spec.ink);
      return;
    }
    if (f === 5) {
      // Drifting crystalline ice prisms & sparkling snow
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        drawCrystalDiamond(ctx, CX + Math.cos(a) * 56, CY + Math.sin(a) * 54, 7, 15, a, spec.mid, '#FFFFFF', spec.ink);
      }
      return;
    }
    // Frames 1..4: 6 tall hexagonal ice crystal mirrors surrounding center + converging cyan ice needles
    const dist = 58 - (f === 4 ? 6 : 0);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + f * 0.08;
      const mx = CX + Math.cos(a) * dist;
      const my = CY + Math.sin(a) * dist;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.78)';
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3;
      drawSixPointHex(ctx, 0, 0, 20, Math.PI / 6);
      ctx.fill();
      ctx.stroke();
      // Mirror specular diagonal reflection
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(8, 8);
      ctx.stroke();
      ctx.restore();

      // Inward ice senbon beams firing from each mirror on Frames 2..4
      if (f >= 2) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(CX + Math.cos(a) * 14, CY + Math.sin(a) * 14);
        ctx.stroke();
      }
    }
    if (f >= 3) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 3.5;
      drawStarburst(ctx, CX, CY, f === 4 ? 36 : 24, 10, 6, f * 0.4);
      ctx.fill();
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 53. bl_badai_salju — Raging Polar Blizzard Vortex with Giant Snowflakes & Icicles
  arctic_blizzard_storm: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 58 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.62);
    const spin = f * 0.58;
    if (f === 0) {
      // Swirling icy frost breeze ring
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(CX, CY, 44, 0, Math.PI * 1.6);
      ctx.stroke();
      drawSnowflake(ctx, CX, CY, 26, 0, '#FFFFFF', spec.outer);
      return;
    }
    if (f === 5) {
      // Sparkling snow flurries & frost dust
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.4;
        drawSnowflake(ctx, CX + Math.cos(a) * 52, CY + Math.sin(a) * 48, 15, a, '#FFFFFF', spec.outer);
      }
      return;
    }
    // Frames 1..4: Raging polar snowstorm spiral packed with giant snowflakes & jagged icicle shards
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(spin);
    for (let arm = 0; arm < 3; arm++) {
      ctx.save();
      ctx.rotate((arm * Math.PI * 2) / 3);
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, 1.45);
      ctx.stroke();
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    // Giant central snowflake + 4 orbiting icicle shards
    drawSnowflake(ctx, CX, CY, 34 + f * 4, spin, '#FFFFFF', spec.outer);
    for (let i = 0; i < 4; i++) {
      const a = -spin + (i * Math.PI) / 2;
      drawCrystalDiamond(ctx, CX + Math.cos(a) * 58, CY + Math.sin(a) * 58, 7, 16, a + Math.PI / 2, spec.accent, '#FFFFFF', spec.ink);
    }
  }) as JutsuPainterFn,

  /* ═══════════════════════════════════════════════════════════════════════ *
   *  KINJUTSU (6 UNIQUE FORBIDDEN MASTER DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 54. kin_battojutsu — Hyper-Speed Blue-Gold Iaijutsu Dimension-Splitting Flash Slash
  kin_flash_battojutsu: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 58 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.72);
    if (f === 0) {
      // Iconic gleaming katana hilt draw glint
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.5;
      ctx.fillRect(40, CY - 6, 44, 12);
      ctx.strokeRect(40, CY - 6, 44, 12);
      ctx.fillStyle = spec.accent;
      ctx.fillRect(82, CY - 16, 8, 32);
      ctx.strokeRect(82, CY - 16, 8, 32);
      // Blinding 4-point draw star glint
      ctx.fillStyle = '#FFFFFF';
      drawStarburst(ctx, 88, CY - 14, 34, 6, 4, 0);
      ctx.fill();
      return;
    }
    if (f === 5) {
      // Floating blue-gold iai sparks & fading horizon line
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, CY);
      ctx.lineTo(178, CY);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        drawCrystalDiamond(ctx, 28 + i * 20, CY + ((i % 2 ? -1 : 1) * (18 + (i % 3) * 12)), 4, 10, 0.5, spec.accent, '#FFFFFF', spec.ink);
      }
      return;
    }
    // Frames 1..4: Dark void band split wide open by a blinding blue-gold hyper-slash + delayed cross cleave on f=4!
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.fillRect(8, CY - 46, 176, 92);

    // Primary horizontal dimension-cleaving flash line
    const slashH = f === 1 ? 10 : f === 2 ? 22 : f === 3 ? 32 : 42;
    ctx.fillStyle = spec.mid;
    ctx.beginPath();
    ctx.moveTo(6, CY);
    ctx.quadraticCurveTo(CX, CY - slashH, 186, CY);
    ctx.quadraticCurveTo(CX, CY + slashH, 6, CY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(10, CY);
    ctx.quadraticCurveTo(CX, CY - slashH * 0.45, 182, CY);
    ctx.quadraticCurveTo(CX, CY + slashH * 0.45, 10, CY);
    ctx.closePath();
    ctx.fill();

    // Golden secondary diagonal iai cross-flash on Frames 3-4
    if (f >= 3) {
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(32, 24);
      ctx.lineTo(160, 168);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 55. kin_boneka_bayangan — Floating Marionette Crossbar & 10 Violet Chakra Puppet Threads
  kin_puppet_strings: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 6, spec.core, spec.mid, f === 5 ? 0.25 : 0.58);
    const tilt = Math.sin(f * 1.4) * 0.22;
    if (f === 0) {
      // Wooden shinobi marionette control crossbar descending from above
      ctx.save();
      ctx.translate(CX, 48);
      ctx.rotate(tilt);
      ctx.fillStyle = '#78350F';
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.5;
      ctx.fillRect(-48, -6, 96, 12);
      ctx.strokeRect(-48, -6, 96, 12);
      ctx.fillRect(-6, -24, 12, 48);
      ctx.strokeRect(-6, -24, 12, 48);
      ctx.restore();
      drawKanjiBadge(ctx, CX, 122, 19, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Unraveling floating violet chakra filaments
      for (let i = 0; i < 6; i++) {
        const x = 36 + i * 24;
        ctx.strokeStyle = i % 2 ? spec.mid : spec.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, 30);
        ctx.bezierCurveTo(x - 16, 78, x + 16, 122, x, 166);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Marionette crossbar pulling 8 taut luminous chakra threads locked onto a shadowed puppet seal!
    ctx.save();
    ctx.translate(CX, 34);
    ctx.rotate(tilt);
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3.5;
    ctx.fillRect(-52, -6, 104, 12);
    ctx.strokeRect(-52, -6, 104, 12);
    ctx.restore();

    // Taut glowing chakra strings fanning downward
    const anchors = [-44, -26, -10, 10, 26, 44];
    for (let i = 0; i < anchors.length; i++) {
      const tx = CX + anchors[i];
      const bx = CX + anchors[i] * 0.72;
      ctx.strokeStyle = i % 2 === 0 ? spec.mid : spec.core;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(tx, 38);
      ctx.lineTo(bx, 134);
      ctx.stroke();
    }
    // Shadowed cursed puppet mask / joint seal being yanked at bottom center
    ctx.fillStyle = '#1E102E';
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(CX, 126, 26 + (f === 4 ? 8 : 0), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Glowing crimson puppet X-eyes
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(CX - 14, 118);
    ctx.lineTo(CX - 4, 128);
    ctx.moveTo(CX - 4, 118);
    ctx.lineTo(CX - 14, 128);
    ctx.moveTo(CX + 4, 118);
    ctx.lineTo(CX + 14, 128);
    ctx.moveTo(CX + 14, 118);
    ctx.lineTo(CX + 4, 128);
    ctx.stroke();
  }) as JutsuPainterFn,

  // 56. kin_gelombang_roh — Ancestral Spirit Mask & Spectral Energy Beam
  kin_ancient_spirit_wave: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 58 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.68);
    if (f === 0) {
      // Glowing ancestral Kitsune/Shinobi spirit mask awakening
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(CX - 28, CY - 24);
      ctx.lineTo(CX - 22, CY - 52);
      ctx.lineTo(CX - 6, CY - 28);
      ctx.lineTo(CX + 6, CY - 28);
      ctx.lineTo(CX + 22, CY - 52);
      ctx.lineTo(CX + 28, CY - 24);
      ctx.quadraticCurveTo(CX + 26, CY + 24, CX, CY + 36);
      ctx.quadraticCurveTo(CX - 26, CY + 24, CX - 28, CY - 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.mid;
      ctx.beginPath();
      ctx.arc(CX - 10, CY - 6, 4.5, 0, Math.PI * 2);
      ctx.arc(CX + 10, CY - 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (f === 5) {
      // Ascending ethereal spirit wisps
      for (const [x, y, r] of [[44, 128, 12], [86, 62, 14], [138, 114, 13], [116, 42, 10], [64, 90, 9]]) {
        drawFlameDrop(ctx, x, y, r, 0, spec.mid, '#FFFFFF', spec.outer);
      }
      return;
    }
    // Frames 1..4: Massive surging horizontal ancestral spirit cannon flanked by orbiting ethereal wisps
    const beamH = 26 + f * 8;
    // Outer indigo spectral wave cone
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, CY - beamH * 0.45);
    ctx.lineTo(156, CY - beamH * 1.15);
    ctx.quadraticCurveTo(182, CY, 156, CY + beamH * 1.15);
    ctx.lineTo(14, CY + beamH * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Mid luminous cyan soul stream
    ctx.fillStyle = spec.mid;
    ctx.beginPath();
    ctx.moveTo(18, CY - beamH * 0.25);
    ctx.lineTo(152, CY - beamH * 0.68);
    ctx.quadraticCurveTo(174, CY, 152, CY + beamH * 0.68);
    ctx.lineTo(18, CY + beamH * 0.25);
    ctx.closePath();
    ctx.fill();
    // Blinding white soul beam core
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(20, CY - beamH * 0.22, 138, beamH * 0.44);

    // Orbiting purple-cyan spirit wisps flanking the beam
    for (const [wx, wy] of [[54, CY - beamH - 14], [116, CY - beamH - 10], [68, CY + beamH + 14], [128, CY + beamH + 10]]) {
      drawFlameDrop(ctx, wx, wy, 11, 1.57, spec.accent, '#FFFFFF', spec.ink);
    }
  }) as JutsuPainterFn,

  // 57. kin_phoenix_abadi — Divine Solar-Gold Immortal Phoenix Rising Inside Sacred Halo
  kin_immortal_phoenix: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 64 + f * 7, spec.core, spec.accent, f === 5 ? 0.34 : 0.74);
    if (f === 0) {
      // Golden rebirth magic sigil ring with forbidden kanji
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(CX, CY, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3;
      drawSixPointHex(ctx, CX, CY, 48, 0);
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 22, spec.kanji, spec.outer, spec.accent, spec.ink);
      return;
    }
    if (f === 5) {
      // Shimmering golden feathers & halo rings
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(CX, CY, 66, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        drawFeather(ctx, CX + Math.cos(a) * 52, CY + Math.sin(a) * 50, 17, a + 0.4, spec.accent, '#FFFFFF', spec.outer);
      }
      return;
    }
    // Frames 1..4: Divine Solar-Gold Immortal Phoenix ascending inside a blazing double sun-halo
    const spread = 0.72 + f * 0.1;
    // Sacred golden rebirth halo behind bird
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(CX, CY, 62 + f * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(CX, CY, 72, f * 0.3, f * 0.3 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ascending golden-crimson divine bird body + sweeping triple tail plumes
    ctx.save();
    ctx.translate(CX, CY + 4);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.fillStyle = spec.accent;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(32 * spread, -72, 76 * spread, -42, 72 * spread, 4);
      ctx.bezierCurveTo(46 * spread, -8, 32 * spread, 10, 16, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.mid;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(22 * spread, -46, 54 * spread, -24, 52 * spread, 2);
      ctx.lineTo(14, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Triple flowing golden tail plumes
    for (const ang of [-0.35, 0, 0.35]) {
      drawFeather(ctx, Math.sin(ang) * 20, 34, 24, Math.PI / 2 - ang, spec.outer, spec.accent, spec.ink);
    }
    // Radiant white-gold phoenix head & crown
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = spec.outer;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(14, -14);
    ctx.lineTo(0, 22);
    ctx.lineTo(-14, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 58. kin_tsunami_naga — Twin Abyssal Leviathan Dragons Spiraling Out of Sea Maelstrom
  kin_dragon_tsunami: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 62 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.68);
    if (f === 0) {
      // Dark abyssal whirlpool opening below
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? spec.accent : spec.mid;
        ctx.lineWidth = 6 - i;
        ctx.beginPath();
        ctx.ellipse(CX, 146, 68 - i * 16, 18 - i * 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawKanjiBadge(ctx, CX, 102, 21, spec.kanji, spec.outer, spec.core, spec.accent);
      return;
    }
    if (f === 5) {
      // Cascading abyssal foam & ocean mist clouds
      for (const [x, y, r] of [[44, 126, 20], [96, 136, 24], [148, 126, 20], [72, 74, 16], [124, 74, 16]]) {
        drawSmokePuff(ctx, x, y, r, spec.core, spec.outer);
      }
      return;
    }
    // Frames 1..4: Twin Leviathan Sea Dragons spiraling upward symmetrically out of dark ocean maelstrom
    const rise = 0.72 + f * 0.1;
    // Maelstrom base
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(CX, 158, 74, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(CX, 156);
      ctx.scale(dir, 1);
      // Spiraling serpentine water dragon body rising upward
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.bezierCurveTo(64, -36 * rise, -12, -82 * rise, 36, -118 * rise);
      ctx.stroke();
      ctx.strokeStyle = dir === -1 ? spec.outer : spec.mid;
      ctx.lineWidth = 14;
      ctx.stroke();
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 4.5;
      ctx.stroke();

      // Snapping Leviathan Dragon Head at top of coil
      ctx.translate(36, -118 * rise);
      ctx.fillStyle = spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-18, -14);
      ctx.lineTo(18, -18);
      ctx.lineTo(36, -2);
      ctx.lineTo(14, 14);
      ctx.lineTo(-14, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(8, -5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }) as JutsuPainterFn,

  // 59. kin_segel_yinyang_agung — Grand Celestial Bagua Eight-Trigram Golden Yin-Yang Sphere
  kin_grand_yinyang: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 64 + f * 7, spec.core, spec.mid, f === 5 ? 0.34 : 0.74);
    const spin = f * 0.45;
    if (f === 0) {
      // Ancient golden octagonal Bagua array awakening
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const x = CX + Math.cos(a) * 58;
        const y = CY + Math.sin(a) * 58;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 22, spec.kanji, '#18181B', spec.mid, spec.mid);
      return;
    }
    if (f === 5) {
      // Ascending golden celestial trigram bars & harmonic glow
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.2;
        ctx.save();
        ctx.translate(CX + Math.cos(a) * 62, CY + Math.sin(a) * 62);
        ctx.rotate(a + Math.PI / 2);
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-10, -4);
        ctx.lineTo(10, -4);
        ctx.moveTo(-10, 4);
        ctx.lineTo(10, 4);
        ctx.stroke();
        ctx.restore();
      }
      return;
    }
    // Frames 1..4: Grand Golden-Obsidian Yin-Yang surrounded by 8 Bagua trigram seals & heaven-earth pillar on f=4
    const r = 38 + f * 4;
    if (f === 4) {
      // Celestial heaven-earth golden light pillar
      ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
      ctx.fillRect(CX - 34, 6, 68, 180);
    }
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(-spin * 0.7);
    // 8 golden Bagua trigrams orbiting outside
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3.4;
      for (let bar = 0; bar < 3; bar++) {
        const y = -(r + 14 + bar * 6);
        if ((i + bar) % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(-12, y);
          ctx.lineTo(12, y);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(-12, y);
          ctx.lineTo(-3, y);
          ctx.moveTo(3, y);
          ctx.lineTo(12, y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.restore();

    // Inner counter-rotating Celestial Golden/Obsidian Yin-Yang Sphere
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(spin);
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true);
    ctx.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2, false);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.arc(0, -r / 2, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, r / 2, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }) as JutsuPainterFn,
} as const;
