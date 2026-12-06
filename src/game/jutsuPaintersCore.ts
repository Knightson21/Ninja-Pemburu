import {
  CX,
  CY,
  drawFeather,
  drawFlameDrop,
  drawKanjiBadge,
  drawLeaf,
  drawRadialGlow,
  drawSixPointHex,
  drawSmokePuff,
  drawSpeedStreaks,
  drawStarburst,
  seededRand,
  type JutsuPainterFn,
} from './jutsuCanvasHelpers';

/**
 * 17 Bespoke 6-Frame Flash Cel-Shaded Jutsu Painters:
 * - Taijutsu (6)
 * - Genjutsu (4)
 * - Api / Fire (7)
 * Every single jutsu has its own dedicated 6-frame progression (Frame 0..5) with ZERO shared patterns.
 */
export const CORE_JUTSU_PAINTERS = {
  /* ═══════════════════════════════════════════════════════════════════════ *
   *  TAIJUTSU (6 UNIQUE DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 1. tai_tendangan_daun — Spinning emerald leaf heel-kick whirlwind
  leaf_kick_whirl: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 48 + f * 9, spec.core, spec.mid, f === 5 ? 0.28 : 0.52);
    const spin = f * 0.85;
    if (f === 0) {
      // Coiled foot charge ring + 3 swirling leaves
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(CX, CY, 38, -0.4, Math.PI * 1.4);
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 19, spec.kanji, spec.outer, spec.core, spec.ink);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.3;
        drawLeaf(ctx, CX + Math.cos(a) * 52, CY + Math.sin(a) * 52, 11, a + 1.1, spec.mid, spec.ink);
      }
      return;
    }
    if (f === 5) {
      // Drifting green maple leaves & fading kick rings
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(CX, CY, 68, 28, -0.25, 0, Math.PI * 1.7);
      ctx.stroke();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        const d = 38 + (i % 3) * 16;
        drawLeaf(ctx, CX + Math.cos(a) * d, CY + Math.sin(a) * d, 10, a + 0.8, i % 2 ? spec.mid : spec.outer, spec.ink);
      }
      return;
    }
    // Frames 1..4: Multi-band emerald hurricane kick crescent + blazing boot smear
    const rx = 46 + f * 8;
    const ry = 22 + f * 4;
    for (let layer = 0; layer < 3; layer++) {
      ctx.save();
      ctx.translate(CX, CY + (layer - 1) * 20);
      ctx.rotate(-0.22 + layer * 0.14);
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 14 - layer * 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx - layer * 6, ry, 0, spin, spin + Math.PI * 1.45);
      ctx.stroke();
      ctx.strokeStyle = layer === 1 ? spec.core : spec.mid;
      ctx.lineWidth = 8 - layer * 1.5;
      ctx.stroke();
      ctx.restore();
    }
    // High-impact scarlet-gold heel spark on peak/impact
    if (f >= 3) {
      ctx.fillStyle = spec.accent;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.2;
      drawStarburst(ctx, CX + 28, CY - 8, f === 4 ? 38 : 26, 13, 8, spin);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.core;
      ctx.beginPath();
      ctx.arc(CX + 28, CY - 8, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // Orbiting leaves around the kick arc
    for (let i = 0; i < 6; i++) {
      const a = spin + (i * Math.PI) / 3;
      drawLeaf(ctx, CX + Math.cos(a) * (rx + 8), CY + Math.sin(a) * (ry + 18), 11, a + 1.4, spec.mid, spec.ink);
    }
  }) as JutsuPainterFn,

  // 2. tai_seribu_bayangan — Shadow Clone multi-angle ninja ambush blitz
  shadow_clone_combo: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 6, spec.core, spec.outer, f === 5 ? 0.25 : 0.45);
    if (f === 0) {
      // Iconic white ninja substitution smoke poof + shadow kanji
      drawSmokePuff(ctx, CX - 22, CY + 10, 22, '#F8FAFC', spec.ink);
      drawSmokePuff(ctx, CX + 22, CY - 8, 24, '#E2E8F0', spec.ink);
      drawKanjiBadge(ctx, CX, CY, 18, spec.kanji, '#1E1B24', spec.accent, spec.mid);
      return;
    }
    if (f === 5) {
      // Disappearing clone smoke rings
      for (const [x, y, r] of [[48, 56, 18], [142, 62, 16], [96, 136, 20], [54, 134, 13], [140, 128, 14]]) {
        drawSmokePuff(ctx, x, y, r, '#F1F5F9', spec.ink);
      }
      return;
    }
    // Frames 1..4: 3 converging stylized ninja clone silhouettes dashing in from 3 angles
    const converge = f === 1 ? 0.35 : f === 2 ? 0.65 : f === 3 ? 0.92 : 1.0;
    const starts: [number, number, number][] = [
      [24, 34, 0.72],
      [168, 38, 2.42],
      [28, 156, -0.68],
    ];
    for (let i = 0; i < starts.length; i++) {
      const [sx, sy, ang] = starts[i];
      const px = sx + (CX - sx) * converge * 0.74;
      const py = sy + (CY - sy) * converge * 0.74;
      // Crimson-white dash streak trail
      ctx.strokeStyle = i === 1 ? spec.accent : spec.mid;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Silhouette shinobi clone head + scarf tail
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = '#18181B';
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Kunai thrust forward
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(30, -5);
      ctx.lineTo(38, 0);
      ctx.lineTo(30, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Central combo impact explosion on frames 3-4
    if (f >= 3) {
      ctx.fillStyle = f === 4 ? spec.accent : spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.8;
      drawStarburst(ctx, CX, CY, f === 4 ? 54 : 36, 18, 10, f * 0.4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(CX, CY, f === 4 ? 22 : 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }) as JutsuPainterFn,

  // 3. tai_fokus_cakra — Supersonic Chakra Pulse & +SP Speed Boost
  chakra_speed_surge: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 8, spec.core, spec.mid, f === 5 ? 0.25 : 0.56);
    if (f === 0) {
      // Ground pulsing rings drawing chakra upward
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? spec.core : spec.mid;
        ctx.lineWidth = 4 - i;
        ctx.beginPath();
        ctx.ellipse(CX, 146 - i * 16, 56 - i * 12, 14 - i * 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawKanjiBadge(ctx, CX, CY - 8, 19, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Floating cyan speed chevrons rising gently
      for (let i = 0; i < 5; i++) {
        const x = 42 + i * 27;
        const y = 136 - (i % 3) * 28;
        ctx.strokeStyle = i % 2 ? spec.accent : spec.mid;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x - 10, y + 8);
        ctx.lineTo(x, y - 6);
        ctx.lineTo(x + 10, y + 8);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Rising supersonic azure energy pillars + bold +SP chevron burst
    const lift = f * 10;
    for (let i = 0; i < 7; i++) {
      const x = 32 + i * 21;
      const h = 76 + (i % 3) * 26;
      const yBot = 166 - (i % 2) * 14;
      ctx.strokeStyle = i % 2 === 0 ? spec.mid : spec.core;
      ctx.lineWidth = i === 3 ? 9 : 4.5;
      ctx.beginPath();
      ctx.moveTo(x, yBot);
      ctx.lineTo(x, Math.max(18, yBot - h - lift * 0.4));
      ctx.stroke();
    }
    // Upward winged sonic chevrons
    for (let k = 0; k < 2; k++) {
      const cy = 124 - k * 34 - f * 4;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(CX - 54, cy + 20);
      ctx.lineTo(CX, cy - 14);
      ctx.lineTo(CX + 54, cy + 20);
      ctx.stroke();
      ctx.strokeStyle = k === 0 ? spec.mid : spec.accent;
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    if (f >= 3) {
      ctx.font = '900 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = spec.ink;
      ctx.strokeText('+SP', CX, CY);
      ctx.fillStyle = spec.accent;
      ctx.fillText('+SP', CX, CY);
    }
  }) as JutsuPainterFn,

  // 4. tai_perisai_cakra_merah — Hexagonal Crimson Chakra Lattice Barrier
  red_chakra_dome: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 58 + f * 6, spec.core, spec.mid, f === 5 ? 0.25 : 0.55);
    const r = [32, 52, 66, 72, 76, 80][f];
    if (f === 0) {
      // Center sealing diamond & triangle
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      drawSixPointHex(ctx, CX, CY, 42, Math.PI / 6);
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 19, spec.kanji, spec.outer, spec.accent, spec.ink);
      return;
    }
    if (f === 5) {
      // Dissolving floating hex armor tiles
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.3;
        ctx.fillStyle = spec.mid;
        ctx.strokeStyle = spec.ink;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.72;
        drawSixPointHex(ctx, CX + Math.cos(a) * 60, CY + Math.sin(a) * 60, 14, a);
        ctx.fill();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return;
    }
    // Translucent crimson dome shell + interlocking hexagonal honeycomb shield
    ctx.fillStyle = spec.outer;
    ctx.globalAlpha = 0.34;
    ctx.beginPath();
    ctx.arc(CX, CY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 7 honeycomb barrier hex plates
    const offsets: [number, number][] = [[0, 0]];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + f * 0.08;
      offsets.push([Math.cos(a) * (r * 0.52), Math.sin(a) * (r * 0.52)]);
    }
    for (const [ox, oy] of offsets) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.strokeStyle = f === 4 ? spec.accent : '#FCA5A5';
      ctx.lineWidth = 2.8;
      drawSixPointHex(ctx, CX + ox, CY + oy, r * 0.27, Math.PI / 6);
      ctx.fill();
      ctx.stroke();
    }
    // Bold cel-shaded rim + deflection flash arc on Frame 4
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(CX, CY, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = spec.mid;
    ctx.lineWidth = 4.2;
    ctx.stroke();
    if (f >= 3) {
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(CX, CY, r + 6, -0.7, 0.7);
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 5. tai_jarum_beracun — Venom-Dripping Senbon Barrage & Toxic Cloud Burst
  poison_needle_rain: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 48 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.48);
    if (f === 0) {
      // Fan of 5 primed senbon needles coated in neon-lime venom
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.translate(CX - 18, CY + 24);
        ctx.rotate(-0.65 + i * 0.22);
        ctx.strokeStyle = spec.ink;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.lineTo(44, 0);
        ctx.stroke();
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.fillStyle = spec.core;
        ctx.beginPath();
        ctx.arc(44, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return;
    }
    if (f === 5) {
      // Rising purple-green toxic venom bubbles
      const bubbles: [number, number, number][] = [
        [52, 134, 14], [84, 114, 18], [126, 128, 15], [104, 72, 12], [68, 64, 9], [142, 78, 10],
      ];
      for (const [bx, by, br] of bubbles) {
        ctx.fillStyle = br > 13 ? spec.mid : spec.core;
        ctx.strokeStyle = spec.ink;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    // Frames 1..4: High-velocity diagonal senbon barrage + toxic splash burst on f=4
    const shift = (f - 2) * 14;
    for (let i = 0; i < 9; i++) {
      const nx = 34 + (i % 3) * 44 + shift * 0.6;
      const ny = 36 + Math.floor(i / 3) * 42 + (i % 2) * 12;
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(0.24);
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(24, 0);
      ctx.stroke();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Glowing green venom tip
      ctx.fillStyle = spec.core;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(16, -4.5);
      ctx.lineTo(16, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (f >= 3) {
      // Poison splat & bubbling venom aura
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.4;
      drawStarburst(ctx, CX + 14, CY, f === 4 ? 50 : 34, 22, 9, f * 0.3);
      ctx.fill();
      ctx.stroke();
      for (const [ox, oy, br] of [[-12, -10, 9], [16, 8, 11], [2, -22, 7], [-18, 16, 8]]) {
        ctx.fillStyle = spec.core;
        ctx.beginPath();
        ctx.arc(CX + 14 + ox, CY + oy, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }) as JutsuPainterFn,

  // 6. tai_segel_yinyang — Harmonious Emerald-Gold Yin-Yang Healing Seal
  yinyang_seal: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.54);
    const rot = f * 0.58;
    if (f === 0) {
      // Twin orbiting yin/yang koi droplets converging
      for (const dir of [-1, 1]) {
        ctx.fillStyle = dir === -1 ? '#18181B' : '#FFFFFF';
        ctx.strokeStyle = spec.mid;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(CX + dir * 42, CY, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(CX, CY, 50, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      return;
    }
    if (f === 5) {
      // Tranquil rising green healing crosses & harmony orbs
      for (const [x, y, s] of [[48, 66, 11], [142, 58, 10], [96, 42, 13], [62, 132, 9], [134, 126, 11]]) {
        ctx.fillStyle = spec.mid;
        ctx.strokeStyle = spec.ink;
        ctx.lineWidth = 2;
        ctx.fillRect(x - s * 0.28, y - s, s * 0.56, s * 2);
        ctx.fillRect(x - s, y - s * 0.28, s * 2, s * 0.56);
        ctx.strokeRect(x - s * 0.28, y - s, s * 0.56, s * 2);
      }
      return;
    }
    // Frames 1..4: Crisp spinning Taijitu + emerald healing petals + golden halo
    const r = 38 + f * 6;
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(rot);
    // 6 emerald lotus leaves behind Yin-Yang
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.fillStyle = spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, -r - 10, 10, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Taijitu disk
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4;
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
    ctx.beginPath();
    ctx.arc(0, -r / 2, r * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, r / 2, r * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }) as JutsuPainterFn,

  /* ═══════════════════════════════════════════════════════════════════════ *
   *  GENJUTSU (4 UNIQUE DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 7. gen_tatapan_pusing — Concentric Hypnotic Slit Eye & Vertigo Spiral
  hypnotic_eye_spiral: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 6, spec.core, spec.outer, f === 5 ? 0.25 : 0.56);
    const spin = f * 0.65;
    if (f === 0) {
      // Narrow awakening scarlet eye slit + faint spiral
      ctx.fillStyle = spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(32, CY);
      ctx.quadraticCurveTo(CX, CY - 16, 160, CY);
      ctx.quadraticCurveTo(CX, CY + 16, 32, CY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.ink;
      ctx.beginPath();
      ctx.arc(CX, CY, 8, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (f === 5) {
      // Lingering vertigo spiral waves
      ctx.save();
      ctx.translate(CX, CY);
      ctx.rotate(spin);
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let t = 0; t < 44; t++) {
        const a = t * 0.35;
        const rr = t * 1.7;
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }
    // Frames 1..4: Hypnotic concentric spiral rings + giant crimson Sharingan-style almond eye
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(-spin);
    for (let ring = 0; ring < 3; ring++) {
      ctx.strokeStyle = ring % 2 ? spec.accent : spec.mid;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, 52 + ring * 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    const openY = 26 + f * 9;
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(22, CY);
    ctx.bezierCurveTo(54, CY - openY * 1.35, 138, CY - openY * 1.35, 170, CY);
    ctx.bezierCurveTo(138, CY + openY * 1.35, 54, CY + openY * 1.35, 22, CY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner spinning tomoe iris
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(spin);
    ctx.fillStyle = spec.outer;
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      ctx.fillStyle = spec.ink;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 18, Math.sin(a) * 18, 5.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = spec.ink;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-6, -6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }) as JutsuPainterFn,

  // 8. gen_kawanan_gagak — Swirling Murder of Ink-Black Crows & Crimson Feathers
  shadow_crow_flock: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 7, spec.mid, spec.outer, f === 5 ? 0.25 : 0.5);
    const drawCrow = (x: number, y: number, sc: number, flap: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#0D0B14';
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-26, flap * 10);
      ctx.quadraticCurveTo(-10, -20 - flap * 8, 0, -4);
      ctx.quadraticCurveTo(10, -20 - flap * 8, 26, flap * 10);
      ctx.quadraticCurveTo(12, 6, 4, 14);
      ctx.lineTo(0, 22);
      ctx.lineTo(-4, 14);
      ctx.quadraticCurveTo(-12, 6, -26, flap * 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing red crow eye
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(3, -1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    if (f === 0) {
      // Single ominous crow perched over crimson mist + feathers
      ctx.fillStyle = spec.mid;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(CX, CY, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      drawCrow(CX, CY, 1.15, -0.4, 0);
      return;
    }
    if (f === 5) {
      // Scattering black & scarlet crow feathers
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.3;
        const d = 32 + (i % 3) * 20;
        drawFeather(ctx, CX + Math.cos(a) * d, CY + Math.sin(a) * d, 13, a + 0.6, '#14111C', spec.mid, spec.core);
      }
      return;
    }
    // Frames 1..4: Crimson moon disk behind 5 diving/orbiting crows
    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3.5;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(CX, CY, 44 + f * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;

    const flock: [number, number, number, number][] = [
      [-42 + f * 5, -34, 0.95, 0.2],
      [34 - f * 4, -38, 0.85, -0.25],
      [4, 4, 1.25, 0.08],
      [-36, 32, 0.9, -0.18],
      [40, 28, 0.82, 0.3],
    ];
    for (let i = 0; i < flock.length; i++) {
      const [ox, oy, sc, rot] = flock[i];
      const flap = Math.sin(f * 1.9 + i) * 0.8;
      drawCrow(CX + ox, CY + oy, sc, flap, rot);
    }
  }) as JutsuPainterFn,

  // 9. gen_belenggu_cermin — Fractured Amethyst Dimensional Mirror Cage
  shattered_mirror_bind: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 7, spec.core, spec.mid, f === 5 ? 0.25 : 0.54);
    const r = 48 + f * 5;
    if (f === 0) {
      // Pristine floating amethyst mirror frame
      ctx.fillStyle = 'rgba(139, 92, 246, 0.35)';
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(CX, CY - 54);
      ctx.lineTo(CX + 44, CY - 18);
      ctx.lineTo(CX + 34, CY + 52);
      ctx.lineTo(CX - 34, CY + 52);
      ctx.lineTo(CX - 44, CY - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY + 4, 18, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Twinkling shattered violet glass splinters flying outward
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const d = 46 + (i % 2) * 20;
        ctx.save();
        ctx.translate(CX + Math.cos(a) * d, CY + Math.sin(a) * d);
        ctx.rotate(a + 0.5);
        ctx.fillStyle = i % 2 ? spec.mid : spec.core;
        ctx.strokeStyle = spec.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(10, 6);
        ctx.lineTo(-8, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      return;
    }
    // Frames 1..4: Cracked pentagonal mental mirror shattering outward on Frame 4
    const explode = f === 4 ? 14 : f === 3 ? 5 : 0;
    const panels: [number, number, number, number][] = [
      [0, -1, 0, -r],
      [1, -0.4, r * 0.9, -r * 0.3],
      [0.7, 0.9, r * 0.65, r * 0.95],
      [-0.7, 0.9, -r * 0.65, r * 0.95],
      [-1, -0.4, -r * 0.9, -r * 0.3],
    ];
    for (let i = 0; i < panels.length; i++) {
      const next = panels[(i + 1) % panels.length];
      const [dx, dy, x1, y1] = panels[i];
      const [, , x2, y2] = next;
      ctx.save();
      ctx.translate(dx * explode, dy * explode);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(76, 29, 149, 0.78)' : 'rgba(192, 132, 252, 0.56)';
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(CX + x1, CY + y1);
      ctx.lineTo(CX + x2, CY + y2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Locked crimson eye / mental chain cross at center
    ctx.fillStyle = spec.accent;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(CX, CY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spec.ink;
    ctx.beginPath();
    ctx.arc(CX, CY, 7, 0, Math.PI * 2);
    ctx.fill();
  }) as JutsuPainterFn,

  // 10. gen_bulan_merah — Crimson Eclipse Horizon & Inverted Sky Grid
  crimson_tsukuyomi_moon: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 64 + f * 6, spec.mid, spec.outer, f === 5 ? 0.3 : 0.65);
    if (f === 0) {
      // Thin scarlet eclipse crescent awakening
      ctx.fillStyle = spec.mid;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(CX, CY, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F0714';
      ctx.beginPath();
      ctx.arc(CX + 14, CY - 4, 38, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (f === 5) {
      // Eerie crimson eclipse corona ring fading
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(CX, CY, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      return;
    }
    // Frames 1..4: Colossal Blood Moon with inverted dark dimension grid & horizon bars
    const r = 46 + f * 6;
    ctx.fillStyle = '#18050E';
    ctx.strokeStyle = spec.mid;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(CX, CY, r + 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = spec.mid;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(CX, CY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inverted dark Tsuki dimension cross-stripes
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, r - 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = '#11040A';
    ctx.lineWidth = 5;
    for (let y = CY - 48; y <= CY + 48; y += 24) {
      ctx.beginPath();
      ctx.moveTo(CX - r, y);
      ctx.lineTo(CX + r, y);
      ctx.stroke();
    }
    // Tall dark silhouetted cross-spire in center
    ctx.fillStyle = '#090206';
    ctx.fillRect(CX - 5, CY - r, 10, r * 2);
    ctx.fillRect(CX - 34, CY - 14, 68, 9);
    ctx.restore();

    if (f >= 3) {
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(CX, CY, r + 16, f * 0.4, f * 0.4 + Math.PI * 1.4);
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  /* ═══════════════════════════════════════════════════════════════════════ *
   *  API / FIRE (7 UNIQUE DESIGNS)
   * ═══════════════════════════════════════════════════════════════════════ */

  // 11. api_bola_api — Classic Katon Roaring Comet Fireball
  fireball_orb: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 50 + f * 8, spec.core, spec.mid, f === 5 ? 0.3 : 0.65);
    if (f === 0) {
      // Compressed blazing ember ignition sphere
      drawFlameDrop(ctx, CX, CY - 6, 28, 0, spec.outer, spec.core, spec.ink);
      drawKanjiBadge(ctx, CX, CY + 6, 15, spec.kanji, spec.mid, spec.ink, spec.ink);
      return;
    }
    if (f === 5) {
      // Curling smoke + orange floating sparks
      drawSmokePuff(ctx, CX - 18, CY + 8, 22, '#3F3F46', spec.ink);
      drawSmokePuff(ctx, CX + 20, CY - 12, 18, '#52525B', spec.ink);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        drawFlameDrop(ctx, CX + Math.cos(a) * 56, CY + Math.sin(a) * 50, 7, a, spec.mid, spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: Horizontal roaring fireball comet with flame tongues & spiral core
    const r = 34 + f * 7;
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(CX - r * 1.5, CY);
    ctx.bezierCurveTo(CX - r * 0.8, CY - r * 1.25, CX + r * 0.9, CY - r * 1.15, CX + r * 1.1, CY);
    ctx.bezierCurveTo(CX + r * 0.9, CY + r * 1.15, CX - r * 0.8, CY + r * 1.25, CX - r * 1.5, CY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright orange blaze
    ctx.fillStyle = spec.mid;
    ctx.beginPath();
    ctx.arc(CX + r * 0.24, CY, r * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Rotating flame tongue arcs inside orb
    ctx.save();
    ctx.translate(CX + r * 0.28, CY);
    ctx.rotate(f * 0.7);
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 4.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, (i * Math.PI * 2) / 3, (i * Math.PI * 2) / 3 + 1.1);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.arc(CX + r * 0.34, CY, r * 0.36, 0, Math.PI * 2);
    ctx.fill();

    if (f === 4) {
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 4;
      drawStarburst(ctx, CX + 12, CY, 74, 42, 10, 0.2);
      ctx.stroke();
    }
  }) as JutsuPainterFn,

  // 12. api_bunga_phoenix — Triple Staggered Phoenix Fire Blossoms + Hidden Shuriken
  phoenix_triple_blossom: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 52 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.56);
    if (f === 0) {
      // 3 compact fire flower buds blooming outward
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
        drawFlameDrop(ctx, CX + Math.cos(a) * 26, CY + Math.sin(a) * 26, 14, a + Math.PI / 2, spec.outer, spec.core, spec.ink);
      }
      return;
    }
    if (f === 5) {
      // Fluttering incandescent fire petals
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const d = 34 + (i % 3) * 18;
        drawLeaf(ctx, CX + Math.cos(a) * d, CY + Math.sin(a) * d, 11, a + 0.5, i % 2 ? spec.mid : spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: Three curving comet trails with fiery blossom heads & metallic glint
    const shift = (f - 2) * 10;
    const comets: [number, number, number, number][] = [
      [CX - 8 + shift, CY - 40, 20, -18],
      [CX + 30 + shift, CY, 26, 0],
      [CX - 10 + shift, CY + 40, 19, 18],
    ];
    for (const [px, py, pr, curve] of comets) {
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(16, py + curve);
      ctx.quadraticCurveTo(px - 36, py - curve * 0.5, px, py);
      ctx.stroke();
      ctx.strokeStyle = spec.core;
      ctx.lineWidth = 3;
      ctx.stroke();

      // 5-petal blossom fireball head
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.2;
      drawStarburst(ctx, px, py, pr * 1.25, pr * 0.72, 5, f * 0.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = spec.core;
      ctx.beginPath();
      ctx.arc(px + 3, py, pr * 0.44, 0, Math.PI * 2);
      ctx.fill();
    }
  }) as JutsuPainterFn,

  // 13. api_roda_membara — Blazing Saw-Toothed Fire Chakram Wheel
  blazing_fire_wheel: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.62);
    const rot = f * 0.72;
    if (f === 0) {
      // Igniting flaming rim
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(CX, CY, 38, 0, Math.PI * 2);
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 19, spec.kanji, spec.outer, spec.core, spec.ink);
      return;
    }
    if (f === 5) {
      // Ground scorch track + spinning ember sparks
      ctx.strokeStyle = spec.outer;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(20, 148);
      ctx.lineTo(172, 148);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = rot + (i * Math.PI) / 4;
        drawFlameDrop(ctx, CX + Math.cos(a) * 58, CY + Math.sin(a) * 58, 8, a + 1.2, spec.mid, spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: High-RPM curved saw-flame wheel with inner hub & scorching ground sparks
    const r = 46 + f * 6;
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(rot);
    // 8 swept curved flame saw blades
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a0 = (i * Math.PI) / 4;
      const a1 = a0 + 0.35;
      const a2 = a0 + Math.PI / 4;
      if (i === 0) ctx.moveTo(Math.cos(a0) * (r * 0.72), Math.sin(a0) * (r * 0.72));
      ctx.quadraticCurveTo(
        Math.cos(a1) * (r * 1.32),
        Math.sin(a1) * (r * 1.32),
        Math.cos(a2) * (r * 0.72),
        Math.sin(a2) * (r * 0.72)
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright ring + 4 fiery spokes
    ctx.strokeStyle = spec.mid;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * (r * 0.6), Math.sin(a) * (r * 0.6));
      ctx.stroke();
    }
    ctx.fillStyle = spec.core;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 14. api_naga_membara — Roaring Horned Eastern Fire Dragon Coil
  flame_dragon_coil: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 54 + f * 7, spec.core, spec.mid, f === 5 ? 0.28 : 0.62);
    if (f === 0) {
      // Coiling flame ribbon summoning the dragon
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(26, 140);
      ctx.bezierCurveTo(60, 42, 130, 148, 162, 56);
      ctx.stroke();
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 9;
      ctx.stroke();
      drawKanjiBadge(ctx, CX, CY, 19, spec.kanji, spec.outer, spec.accent, spec.ink);
      return;
    }
    if (f === 5) {
      // Lingering dragon embers & curling flame whiskers
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(28, 126);
      ctx.bezierCurveTo(72, 64, 124, 134, 166, 70);
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        drawFlameDrop(ctx, 36 + i * 20, 74 + Math.sin(i * 1.4) * 34, 8, -0.4, spec.mid, spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: Fierce horned Crimson Fire Dragon lunging right with open roaring jaws
    const sc = 0.78 + f * 0.08;
    ctx.save();
    ctx.translate(CX + (f - 2) * 5, CY);
    ctx.scale(sc, sc);
    // Serpentine flame tail
    ctx.fillStyle = spec.outer;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-76, 26);
    ctx.bezierCurveTo(-54, -34, -18, 36, 12, -8);
    ctx.lineTo(14, 16);
    ctx.bezierCurveTo(-18, 52, -46, -6, -72, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Upper jaw & roaring snout
    ctx.fillStyle = spec.mid;
    ctx.beginPath();
    ctx.moveTo(-10, -28);
    ctx.lineTo(32, -32);
    ctx.lineTo(64, -14);
    ctx.lineTo(42, -2);
    ctx.lineTo(20, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lower jaw roaring open
    ctx.beginPath();
    ctx.moveTo(2, 8);
    ctx.lineTo(54, 16);
    ctx.lineTo(24, 28);
    ctx.lineTo(-8, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Golden swept horns & flame whiskers
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.moveTo(8, -28);
    ctx.lineTo(-22, -56);
    ctx.lineTo(-2, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = spec.core;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(42, -16);
    ctx.quadraticCurveTo(22, -46, -12, -38);
    ctx.stroke();
    // Blazing fire breath core inside jaws
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.ellipse(46, 5, 18 + (f === 4 ? 10 : 0), 9, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Fierce dragon eye
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(24, -14, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }) as JutsuPainterFn,

  // 15. api_sayap_phoenix — Wide Sweeping Fiery Phoenix Wings
  phoenix_wing_spread: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 56 + f * 7, spec.core, spec.mid, f === 5 ? 0.3 : 0.62);
    if (f === 0) {
      // Rising twin flame plumes
      for (const dir of [-1, 1]) {
        drawFeather(ctx, CX + dir * 24, CY + 6, 32, dir * -0.9, spec.outer, spec.core, spec.ink);
      }
      drawKanjiBadge(ctx, CX, CY + 12, 17, spec.kanji, spec.mid, spec.ink, spec.ink);
      return;
    }
    if (f === 5) {
      // Drifting fiery phoenix wing feathers
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const d = 36 + (i % 2) * 24;
        drawFeather(ctx, CX + Math.cos(a) * d, CY + Math.sin(a) * d, 16, a + 0.5, spec.mid, spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: Symmetrical layered Phoenix Wings spreading dramatically wide
    const spread = 0.65 + f * 0.12;
    ctx.save();
    ctx.translate(CX, CY + 6);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      // Outer flame wing feathers
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(28 * spread, -68, 78 * spread, -48, 78 * spread, -8);
      ctx.lineTo(56 * spread, -2);
      ctx.lineTo(72 * spread, 16);
      ctx.lineTo(44 * spread, 18);
      ctx.lineTo(54 * spread, 36);
      ctx.quadraticCurveTo(24 * spread, 34, 0, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mid cel-shaded orange feathers
      ctx.fillStyle = spec.mid;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(22 * spread, -44, 56 * spread, -28, 56 * spread, 2);
      ctx.lineTo(28 * spread, 16);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Central phoenix crest & bright white-gold breast core
    ctx.fillStyle = spec.accent;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(14, -8);
    ctx.lineTo(0, 42);
    ctx.lineTo(-14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = spec.core;
    ctx.beginPath();
    ctx.ellipse(0, -2, 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }) as JutsuPainterFn,

  // 16. api_ledakan_neraka — Triple Volcanic Hellfire Geyser Columns
  hellfire_pillar_storm: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY + 16, 56 + f * 7, spec.core, spec.outer, f === 5 ? 0.3 : 0.65);
    if (f === 0) {
      // Glowing magma fissures cracking the floor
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
      ctx.moveTo(36, 152);
      ctx.lineTo(74, 144);
      ctx.lineTo(96, 156);
      ctx.lineTo(124, 144);
      ctx.lineTo(156, 152);
      ctx.stroke();
      return;
    }
    if (f === 5) {
      // Smoking volcanic crater + falling lava drops
      ctx.fillStyle = '#27272A';
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(CX, 158, 66, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (const [x, y, r] of [[52, 92, 16], [136, 86, 18], [96, 62, 20]]) {
        drawSmokePuff(ctx, x, y, r, '#3F3F46', spec.ink);
      }
      for (let i = 0; i < 6; i++) {
        drawFlameDrop(ctx, 44 + i * 21, 128 - (i % 3) * 20, 7, Math.PI, spec.mid, spec.core, spec.ink);
      }
      return;
    }
    // Frames 1..4: Three erupting hellfire pillars rising from cracked lava earth
    const rise = [0.2, 0.55, 0.82, 1.0, 1.08, 0.6][f];
    const cols: [number, number, number][] = [
      [CX - 46, 98 * rise, 22],
      [CX + 46, 94 * rise, 22],
      [CX, 144 * rise, 34],
    ];
    for (const [px, ph, pw] of cols) {
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px - pw, 168);
      ctx.bezierCurveTo(px - pw * 1.15, 168 - ph * 0.45, px - pw * 0.5, 168 - ph * 0.85, px, 168 - ph);
      ctx.bezierCurveTo(px + pw * 0.5, 168 - ph * 0.85, px + pw * 1.15, 168 - ph * 0.45, px + pw, 168);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = spec.mid;
      ctx.beginPath();
      ctx.moveTo(px - pw * 0.58, 166);
      ctx.quadraticCurveTo(px, 168 - ph * 0.78, px + pw * 0.58, 166);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = spec.core;
      ctx.beginPath();
      ctx.ellipse(px, 168 - ph * 0.34, pw * 0.32, ph * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ground lava blast ring
    ctx.fillStyle = spec.core;
    ctx.strokeStyle = spec.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(CX, 166, 74, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }) as JutsuPainterFn,

  // 17. api_matahari_jounin — Binary Twin Solar Flares & Supernova Cross
  twin_solar_flare: ((ctx, f, spec) => {
    drawRadialGlow(ctx, CX, CY, 60 + f * 7, spec.core, spec.mid, f === 5 ? 0.32 : 0.7);
    const orbit = f * 0.78;
    if (f === 0) {
      // Binary solar seeds orbiting a bright flare arc
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(CX, CY, 42, 0, Math.PI * 2);
      ctx.stroke();
      for (const a of [0, Math.PI]) {
        ctx.fillStyle = spec.core;
        ctx.strokeStyle = spec.outer;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(CX + Math.cos(a) * 42, CY + Math.sin(a) * 42, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }
    if (f === 5) {
      // Blinding golden sunbeam rays dissipating
      ctx.strokeStyle = spec.mid;
      ctx.lineWidth = 4;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(CX + Math.cos(a) * 26, CY + Math.sin(a) * 26);
        ctx.lineTo(CX + Math.cos(a) * 76, CY + Math.sin(a) * 76);
        ctx.stroke();
      }
      return;
    }
    // Frames 1..4: Two massive blazing suns spiraling closer until supernova merge on f=4
    const dist = f === 4 ? 14 : 38 - f * 6;
    const sunR = 24 + f * 5;
    // Coronal plasma bridge linking the twin suns
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(CX, CY, dist + 14, orbit, orbit + Math.PI);
    ctx.stroke();

    for (const side of [0, Math.PI]) {
      const sx = CX + Math.cos(orbit + side) * dist;
      const sy = CY + Math.sin(orbit + side) * dist;
      ctx.fillStyle = spec.outer;
      ctx.strokeStyle = spec.ink;
      ctx.lineWidth = 3.6;
      drawStarburst(ctx, sx, sy, sunR * 1.45, sunR * 0.92, 12, orbit);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.mid;
      ctx.beginPath();
      ctx.arc(sx, sy, sunR * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = spec.core;
      ctx.beginPath();
      ctx.arc(sx, sy, sunR * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    if (f === 4) {
      // Blinding cross-flare nova
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(CX, 12);
      ctx.lineTo(CX + 12, CY - 12);
      ctx.lineTo(180, CY);
      ctx.lineTo(CX + 12, CY + 12);
      ctx.lineTo(CX, 180);
      ctx.lineTo(CX - 12, CY + 12);
      ctx.lineTo(12, CY);
      ctx.lineTo(CX - 12, CY - 12);
      ctx.closePath();
      ctx.fill();
    }
  }) as JutsuPainterFn,
} as const;

void seededRand;
void drawSpeedStreaks;
