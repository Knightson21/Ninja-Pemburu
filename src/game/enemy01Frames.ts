/**
 * Authentic frame-by-frame animation sequence for Enemy 01
 * (Orang-Orangan Latihan / Straw Training Dummy — ene_01).
 *
 * Uses exclusively the 195 uploaded PNG frames in /public/assets/aistudio/
 * (dimensions: 239 x 280 RGBA, native facing: left).
 */

export const ENEMY_01_FRAME_WIDTH = 239;
export const ENEMY_01_FRAME_HEIGHT = 280;

const A = (filename: string) => `/assets/aistudio/${filename}`;

/** All 195 ordered frames (1-indexed via frame number - 1) */
export const ENEMY_01_ALL_FRAMES: readonly string[] = [
  // 1 - 27: Idle wind sway loop (frame 27 matches frame 1)
  A('1_66506386.png'),
  A('2_29c5d617.png'),
  A('3_af1c421a.png'),
  A('4_4fe97bd6.png'),
  A('5_35787328.png'),
  A('6_acc78346.png'),
  A('7_6210ed4b.png'),
  A('8_6b416faf.png'),
  A('9_f1457d17.png'),
  A('10_2f7f74aa.png'),
  A('11_a5c19860.png'),
  A('12_fcc0e495.png'),
  A('13_124827b3.png'),
  A('14_69225c55.png'),
  A('15_5bea1a77.png'),
  A('16_e5dff4cf.png'),
  A('17_9cc5b33e.png'),
  A('18_ca923dd5.png'),
  A('19_9b55e0fc.png'),
  A('20_6b416faf.png'),
  A('21_f37b5d27.png'),
  A('22_a68f99c3.png'),
  A('23_446a5b1a.png'),
  A('24_1be11235.png'),
  A('25_575e95ce.png'),
  A('26_9395f191.png'),
  A('27_66506386.png'),

  // 28 - 47: Hit recoil + impact flash + settle
  A('28_694deef5.png'),
  A('29_694deef5.png'),
  A('30_da750ed9.png'),
  A('31_36406fc1.png'),
  A('32_da750ed9.png'),
  A('33_36406fc1.png'),
  A('34_bb5c136a.png'),
  A('35_94dea5b6.png'),
  A('36_0c6a377d.png'),
  A('37_02f29c78.png'),
  A('38_e338db99.png'),
  A('39_e338db99.png'),
  A('40_e338db99.png'),
  A('41_e338db99.png'),
  A('42_e338db99.png'),
  A('43_e338db99.png'),
  A('44_e338db99.png'),
  A('45_e338db99.png'),
  A('46_5b226709.png'),
  A('47_5b226709.png'),

  // 48 - 55: Standing rest frames
  A('48_66506386.png'),
  A('49_66506386.png'),
  A('50_66506386.png'),
  A('51_66506386.png'),
  A('52_66506386.png'),
  A('53_66506386.png'),
  A('54_66506386.png'),
  A('55_66506386.png'),

  // 56 - 100: KO Variation A — Slash cut in half + smoke poof
  A('56_b048e487.png'),
  A('57_41219def.png'),
  A('58_9bc3752e.png'),
  A('59_4f54c54f.png'),
  A('60_1cce9021.png'),
  A('61_6c80c01f.png'),
  A('62_6c80c01f.png'),
  A('63_6c80c01f.png'),
  A('64_6c80c01f.png'),
  A('65_878c9ea7.png'),
  A('66_10761839.png'),
  A('67_d7465cb4.png'),
  A('68_13f1f56a.png'),
  A('69_6c793d44.png'),
  A('70_08f566fb.png'),
  A('71_755d9728.png'),
  A('72_7d9fa9f8.png'),
  A('73_0aa48fb4.png'),
  A('74_b628fea1.png'),
  A('75_70e31431.png'),
  A('76_b7d5e85e.png'),
  A('77_f65c788f.png'),
  A('78_6b734c52.png'),
  A('79_27cf3333.png'),
  A('80_a614f5a9.png'),
  A('81_1ffdf62d.png'),
  A('82_9c40bf3e.png'),
  A('83_f9bc2969.png'),
  A('84_56501890.png'),
  A('85_17d8c01b.png'),
  A('86_4dfc564d.png'),
  A('87_2be52295.png'),
  A('88_63c0f4c4.png'),
  A('89_d2caf58c.png'),
  A('90_8f1cfcf5.png'),
  A('91_904674b0.png'),
  A('92_53fd47d3.png'),
  A('93_3470a89b.png'),
  A('94_a979fde0.png'),
  A('95_566958c6.png'),
  A('96_53656f0e.png'),
  A('97_53656f0e.png'),
  A('98_53656f0e.png'),
  A('99_53656f0e.png'),
  A('100_53656f0e.png'),

  // 101 - 129: KO Variation B — Double kunai strike + smoke poof
  A('101_2137e328.png'),
  A('102_f6e2b2a8.png'),
  A('103_d314ebcb.png'),
  A('104_8a16fadc.png'),
  A('105_23bf8f2b.png'),
  A('106_23bf8f2b.png'),
  A('107_23bf8f2b.png'),
  A('108_23bf8f2b.png'),
  A('109_23bf8f2b.png'),
  A('110_23bf8f2b.png'),
  A('111_23bf8f2b.png'),
  A('112_23bf8f2b.png'),
  A('113_23bf8f2b.png'),
  A('114_7bd5f8d0.png'),
  A('115_8bf37a39.png'),
  A('116_f18eddb1.png'),
  A('117_d2caf58c.png'),
  A('118_8f1cfcf5.png'),
  A('119_904674b0.png'),
  A('120_53fd47d3.png'),
  A('121_3470a89b.png'),
  A('122_a979fde0.png'),
  A('123_566958c6.png'),
  A('124_53656f0e.png'),
  A('125_53656f0e.png'),
  A('126_53656f0e.png'),
  A('127_53656f0e.png'),
  A('128_53656f0e.png'),
  A('129_53656f0e.png'),

  // 130 - 152: Quick shatter explosion + smoke poof
  A('130_f4a928f9.png'),
  A('131_992904b8.png'),
  A('132_3e18c753.png'),
  A('133_52754ca6.png'),
  A('134_4a466cd7.png'),
  A('135_45f204af.png'),
  A('136_7b3df05e.png'),
  A('137_8264aa04.png'),
  A('138_8264aa04.png'),
  A('139_4bfb058f.png'),
  A('140_2be52295.png'),
  A('141_63c0f4c4.png'),
  A('142_d2caf58c.png'),
  A('143_8f1cfcf5.png'),
  A('144_904674b0.png'),
  A('145_53fd47d3.png'),
  A('146_3470a89b.png'),
  A('147_a979fde0.png'),
  A('148_53656f0e.png'),
  A('149_53656f0e.png'),
  A('150_53656f0e.png'),
  A('151_53656f0e.png'),
  A('152_53656f0e.png'),

  // 153 - 195: KO Variation C — Full 3-piece shatter onto ground + smoke poof
  A('153_f4a928f9.png'),
  A('154_f4a928f9.png'),
  A('155_7c48c4f1.png'),
  A('156_7c48c4f1.png'),
  A('157_ce6cfb12.png'),
  A('158_ce6cfb12.png'),
  A('159_23b67749.png'),
  A('160_23b67749.png'),
  A('161_a18e5c63.png'),
  A('162_a18e5c63.png'),
  A('163_665e867a.png'),
  A('164_665e867a.png'),
  A('165_665e867a.png'),
  A('166_665e867a.png'),
  A('167_665e867a.png'),
  A('168_665e867a.png'),
  A('169_665e867a.png'),
  A('170_665e867a.png'),
  A('171_665e867a.png'),
  A('172_665e867a.png'),
  A('173_665e867a.png'),
  A('174_689f84e9.png'),
  A('175_213eb350.png'),
  A('176_f118bc26.png'),
  A('177_ee385752.png'),
  A('178_4a7187f0.png'),
  A('179_c1bf7833.png'),
  A('180_20d9e6ed.png'),
  A('181_fd6881f7.png'),
  A('182_576fc525.png'),
  A('183_c537947e.png'),
  A('184_53656f0e.png'),
  A('185_53656f0e.png'),
  A('186_53656f0e.png'),
  A('187_53656f0e.png'),
  A('188_53656f0e.png'),
  A('189_53656f0e.png'),
  A('190_53656f0e.png'),
  A('191_53656f0e.png'),
  A('192_53656f0e.png'),
  A('193_53656f0e.png'),
  A('194_53656f0e.png'),
  A('195_53656f0e.png'),
];

const sliceFrames = (start1Based: number, end1Based: number): readonly string[] =>
  ENEMY_01_ALL_FRAMES.slice(start1Based - 1, end1Based);

export const ENEMY_01_STATIC_PREVIEW = ENEMY_01_ALL_FRAMES[0];

/** Seamless upright swaying idle (frames 1..26) */
export const ENEMY_01_IDLE_FRAMES = sliceFrames(1, 26);

/** Snappy hit recoil with classic anime white/black flash (frames 28..38) */
export const ENEMY_01_HIT_FRAMES = sliceFrames(28, 38);

/** Gentle dazed tilt wobble when stunned (without white flash) */
export const ENEMY_01_STUNNED_FRAMES: readonly string[] = [
  ENEMY_01_ALL_FRAMES[27], // 28
  ENEMY_01_ALL_FRAMES[28], // 29
  ENEMY_01_ALL_FRAMES[33], // 34
  ENEMY_01_ALL_FRAMES[34], // 35
  ENEMY_01_ALL_FRAMES[35], // 36
  ENEMY_01_ALL_FRAMES[36], // 37
  ENEMY_01_ALL_FRAMES[35], // 36
  ENEMY_01_ALL_FRAMES[34], // 35
];

/** Authentic Ninja Saga KO clips (3-piece shatter, cut-in-half slash, double kunai pin) */
export const ENEMY_01_DEAD_CLIPS: readonly (readonly string[])[] = [
  sliceFrames(153, 184), // 3-piece shatter onto ground + smoke poof -> vanish
  sliceFrames(56, 96),   // Horizontal slash cut in half + smoke poof -> vanish
  sliceFrames(101, 124), // Double kunai hit + smoke poof -> vanish
];

let preloaded = false;
const preloadedImages: HTMLImageElement[] = [];

/** Preloads unique Enemy 01 PNG URLs once into browser memory for flicker-free playback. */
export function preloadEnemy01Frames(): void {
  if (preloaded || typeof window === 'undefined') return;
  preloaded = true;
  const uniqueUrls = new Set<string>([
    ...ENEMY_01_IDLE_FRAMES,
    ...ENEMY_01_HIT_FRAMES,
    ...ENEMY_01_STUNNED_FRAMES,
    ...ENEMY_01_DEAD_CLIPS.flat(),
  ]);
  uniqueUrls.forEach((url) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    preloadedImages.push(img);
  });
}
