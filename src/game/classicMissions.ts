import type { EnemySpriteId } from './assetRegistry';
import type {
  BattleBackdrop,
  ElementType,
  EnemyTemplate,
  EnemyVisualType,
  MissionCategory,
  MissionDef,
  MissionDialogueLine,
  NinjaRank,
} from './types';

interface CompactEnemySpec {
  name: string;
  spriteId: EnemySpriteId;
  element: ElementType;
  role?: 'normal' | 'fast' | 'tank' | 'elite' | 'boss' | 'dummy';
  levelOffset?: number;
}

interface CompactMissionSpec {
  id: string;
  missionCode: string;
  rank: MissionDef['rank'];
  category?: MissionCategory;
  arcName: string;
  clientName: string;
  clientRole: string;
  title: string;
  minLevel: number;
  requiredRank?: NinjaRank;
  description: string;
  backdrop: BattleBackdrop;
  enemies: CompactEnemySpec[];
  rewardScale?: { xp?: number; gold?: number; tp?: number };
  rewardScrolls?: number;
  dropMaterialId?: string;
  dropChance?: number;
  intro: MissionDialogueLine[];
  outro: MissionDialogueLine[];
}

const ELEMENT_JUTSU_POOL: Record<ElementType, { low: string[]; mid: string[]; high: string[] }> = {
  api: {
    low: ['api_bola_api'],
    mid: ['api_bola_api', 'api_bunga_phoenix', 'tai_tendangan_daun'],
    high: ['api_naga_membara', 'api_ledakan_neraka', 'api_sayap_phoenix'],
  },
  air: {
    low: ['air_cambuk_air'],
    mid: ['air_cambuk_air', 'air_penjara_beku', 'air_embun_pemulih'],
    high: ['air_hiu_samudra', 'air_naga_tsunami', 'air_penjara_beku'],
  },
  petir: {
    low: ['petir_sengatan_kilat'],
    mid: ['petir_sengatan_kilat', 'petir_tombak_halilintar', 'petir_rantai_belenggu'],
    high: ['petir_seribu_burung', 'petir_badai_langit', 'petir_roh_dewa'],
  },
  angin: {
    low: ['angin_bilah_topan'],
    mid: ['angin_bilah_topan', 'angin_pusaran_daun', 'tai_seribu_bayangan'],
    high: ['angin_shuriken_topan', 'angin_pusaran_daun', 'gen_kawanan_gagak'],
  },
  tanah: {
    low: ['tai_tendangan_daun'],
    mid: ['tai_tendangan_daun', 'tai_perisai_cakra_merah', 'tai_jarum_beracun'],
    high: ['tai_perisai_cakra_merah', 'tai_segel_yinyang', 'gen_belenggu_cermin'],
  },
};

function inferVisualType(spriteId: EnemySpriteId, role: CompactEnemySpec['role']): EnemyVisualType {
  if (
    role === 'boss' ||
    spriteId === 'ene_100' ||
    spriteId === 'ene_119' ||
    spriteId === 'ene_vadar_spirit' ||
    spriteId === 'ene_mantra_sixrealms' ||
    spriteId === 'ene_kojima_snake' ||
    spriteId === 'ene_undead_skeleton' ||
    spriteId === 'ene_bull_general' ||
    spriteId === 'ene_kage_illusion' ||
    spriteId === 'ene_realm_illusion' ||
    spriteId === 'ene_realm_defense'
  ) {
    return 'shogun_boss';
  }
  if (spriteId === 'ene_114' || spriteId === 'ene_115') return 'ginkotsu';
  if (
    spriteId === 'ene_03' ||
    spriteId === 'ene_07' ||
    spriteId === 'ene_08' ||
    spriteId === 'ene_10' ||
    spriteId === 'ene_111' ||
    spriteId === 'ene_evil_monk' ||
    spriteId === 'ene_cursed_samurai'
  ) {
    return 'samurai';
  }
  if (
    spriteId === 'ene_02' ||
    spriteId === 'ene_06' ||
    spriteId === 'ene_107' ||
    spriteId === 'ene_108' ||
    spriteId === 'ene_112' ||
    spriteId === 'ene_113' ||
    spriteId === 'ene_pirate_ninja' ||
    spriteId === 'ene_dire_wolf'
  ) {
    return 'bandit';
  }
  return 'shinobi';
}

function buildEnemy(
  missionId: string,
  idx: number,
  baseLevel: number,
  enemyCount: number,
  spec: CompactEnemySpec
): EnemyTemplate {
  const level = Math.max(1, baseLevel + (spec.levelOffset ?? 0));
  const role = spec.role ?? 'normal';

  // Strict passive training dummy (Enemy 01) — never attacks back
  if (role === 'dummy' || spec.spriteId === 'ene_01') {
    return {
      id: `${missionId}_e${idx + 1}`,
      name: spec.name,
      level,
      element: spec.element,
      visualType: 'bandit',
      maxHp: 90 + level * 15,
      maxCp: 0,
      attack: 0,
      defense: 2,
      speed: 4,
      critChance: 0,
      dodgeChance: 0,
      jutsuIds: [],
      spriteId: 'ene_01',
      spriteScale: 1.05,
      cannotAttack: true,
    };
  }

  // Smooth Ninja Saga progression curve from Lv.1 to Lv.65+
  const packFactor = enemyCount >= 3 ? 0.78 : enemyCount === 2 ? 0.9 : 1.08;
  const roleHp =
    role === 'boss' ? 1.65 : role === 'tank' ? 1.32 : role === 'elite' ? 1.24 : role === 'fast' ? 0.88 : 1;
  const roleAtk =
    role === 'boss' ? 1.22 : role === 'elite' ? 1.12 : role === 'fast' ? 1.04 : role === 'tank' ? 0.94 : 1;
  const roleDef = role === 'tank' ? 1.35 : role === 'boss' ? 1.2 : role === 'fast' ? 0.82 : 1;
  const roleSpd = role === 'fast' ? 1.22 : role === 'boss' ? 1.08 : role === 'tank' ? 0.82 : 1;

  const baseHp = 85 + level * 32 + Math.pow(level, 1.45) * 4.2;
  const baseCp = 45 + level * 9;
  const baseAtk = 14 + level * 4.4 + Math.pow(level, 1.18) * 0.55;
  const baseDef = 5 + level * 1.9;
  const baseSpd = 10 + Math.round(level * 0.85);

  const pool = ELEMENT_JUTSU_POOL[spec.element];
  const jutsuIds =
    level >= 32 ? pool.high : level >= 12 ? pool.mid : level >= 3 ? pool.low : [];

  return {
    id: `${missionId}_e${idx + 1}`,
    name: spec.name,
    level,
    element: spec.element,
    visualType: inferVisualType(spec.spriteId, role),
    isBoss: role === 'boss',
    maxHp: Math.round(baseHp * packFactor * roleHp),
    maxCp: Math.round(baseCp * (role === 'boss' ? 1.4 : 1)),
    attack: Math.round(baseAtk * roleAtk),
    defense: Math.round(baseDef * roleDef),
    speed: Math.round(baseSpd * roleSpd),
    critChance: Math.min(34, 4 + Math.floor(level * 0.32) + (role === 'fast' || role === 'boss' ? 5 : 0)),
    dodgeChance: Math.min(26, 3 + Math.floor(level * 0.22) + (role === 'fast' ? 6 : 0)),
    jutsuIds,
    spriteId: spec.spriteId,
    spriteScale: role === 'boss' ? 1.18 : 1.04,
  };
}

function buildMission(spec: CompactMissionSpec): MissionDef {
  const lv = spec.minLevel;
  const category = spec.category ?? 'peringkat';

  const baseXp = Math.round(68 + lv * 34 + Math.pow(lv, 1.45) * 3.8);
  const baseGold = Math.round(90 + lv * 46 + Math.pow(lv, 1.38) * 5.2);
  const baseTp = Math.round(9 + lv * 2.2 + (spec.rank === 'S' ? 28 : spec.rank === 'A' ? 16 : spec.rank === 'B' ? 8 : 0));

  const xpMult = (spec.rewardScale?.xp ?? 1) * (category === 'event_spesial' ? 1.2 : category === 'harian' ? 1.1 : 1);
  const goldMult = (spec.rewardScale?.gold ?? 1) * (category === 'event_spesial' ? 1.25 : category === 'harian' ? 1.15 : 1);
  const tpMult = (spec.rewardScale?.tp ?? 1) * (category === 'latihan_tp' ? 2.4 : category === 'event_spesial' ? 1.25 : 1);

  return {
    id: spec.id,
    missionCode: spec.missionCode,
    rank: spec.rank,
    category,
    arcName: spec.arcName,
    clientName: spec.clientName,
    clientRole: spec.clientRole,
    title: spec.title,
    minLevel: spec.minLevel,
    requiredRank: spec.requiredRank,
    description: spec.description,
    backdrop: spec.backdrop,
    enemies: spec.enemies.map((e, i) => buildEnemy(spec.id, i, spec.minLevel, spec.enemies.length, e)),
    rewardXp: Math.round(baseXp * xpMult),
    rewardGold: Math.round(baseGold * goldMult),
    rewardTp: Math.round(baseTp * tpMult),
    rewardScrolls: spec.rewardScrolls,
    dropMaterialId: spec.dropMaterialId,
    dropChance: spec.dropChance,
    introDialogue: spec.intro,
    outroDialogue: spec.outro,
  };
}

const npc = (speaker: string, role: string, text: string): MissionDialogueLine => ({
  speaker,
  role,
  text,
  tone: 'npc',
});

const enemyLine = (speaker: string, text: string): MissionDialogueLine => ({
  speaker,
  role: 'Target Misi',
  text,
  tone: 'enemy',
});

const CLASSIC_MISSION_SPECS: CompactMissionSpec[] = [
  // =========================================================================
  // 1. MISI RANK D — PEMULA & AKADEMI DESA API (16 MISI · LV 1–9)
  // =========================================================================
  {
    id: 'm_d0',
    missionCode: 'M-01',
    rank: 'D',
    arcName: 'Ujian Akademi',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Ujian Akhir Akademi: Boneka Jerami',
    minLevel: 1,
    description:
      'Latih serangan kunai, ninjutsu, dan pengelolaan cakra menghadapi boneka jerami latihan yang pasif.',
    backdrop: 'arena',
    enemies: [{ name: 'Orang-Orangan Latihan', spriteId: 'ene_01', element: 'tanah', role: 'dummy' }],
    rewardScale: { xp: 0.9, gold: 0.95, tp: 1 },
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername]! Sebentar lagi kamu akan menghadapi ujian akhir akademi. Mari kita lihat apa saja yang sudah kamu pelajari di sini.'),
      npc('Shin', 'Instruktur Akademi', 'Ambil kunai ini! Latih serangan biasa dan jurus dasar ninjutsu pada boneka jerami di depanmu—boneka ini tidak akan menyerang balik.'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Selamat, [playername]! Kamu lulus ujian akhir akademi dan resmi siap mengemban misi desa sebagai seorang Genin!'),
    ],
  },
  {
    id: 'm_d1',
    missionCode: 'M-02',
    rank: 'D',
    arcName: 'Ujian Akademi',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Uji Kloning Bayangan Shin',
    minLevel: 1,
    description:
      'Shin ingin menguji kesiapanmu setelah lulus akademi dengan duel melawan kloning bayangannya.',
    backdrop: 'arena',
    enemies: [{ name: 'Kloning Bayangan Shin', spriteId: 'ene_shin_clone', element: 'api', role: 'normal' }],
    intro: [
      npc('Shin', 'Instruktur Akademi', 'Kamu [playername], benar kan? Meskipun kamu baru lulus ujian akhir, masih banyak hal yang harus kamu kuasai.'),
      npc('Shin', 'Instruktur Akademi', 'Coba kalahkan kloning bayanganku ini! Ingat, melarikan diri bukanlah jalan seorang shinobi sejati.'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Aku melihat potensi besar dalam dirimu, [playername]. Terus asah jurus lamamu dan pelajari jurus baru di setiap misi!'),
    ],
  },
  {
    id: 'm_d2',
    missionCode: 'M-03',
    rank: 'D',
    arcName: 'Tugas Desa Api',
    clientName: 'Kenta',
    clientRole: 'Pandai Besi Desa Api',
    title: 'Senjata Curian Pandai Besi Kenta',
    minLevel: 2,
    description:
      'Senjata pusaka tempaan Kenta dicuri bandit di gerbang desa. Kejar dan rebut kembali senjatanya.',
    backdrop: 'forest',
    enemies: [
      { name: 'Bandit Gada Api', spriteId: 'ene_02', element: 'api' },
      { name: 'Bandit Tudung Hijau', spriteId: 'ene_112', element: 'tanah', role: 'fast' },
    ],
    dropMaterialId: 'mat_tulang_monster',
    dropChance: 0.35,
    intro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Halo [playername]! Aku Kenta, pandai besi terkenal di Desa Api. Kudengar kamu murid baru berbakat dari akademi.'),
      npc('Kenta', 'Pandai Besi Desa Api', 'Senjata berhargaku baru saja dicuri oleh kawanan bandit. Maukah kamu merebutnya kembali untukku?'),
    ],
    outro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Senjata berhargaku akhirnya kembali utuh! Terima kasih banyak, [playername]!'),
    ],
  },
  {
    id: 'm_d_tanuki',
    missionCode: 'M-04',
    rank: 'D',
    arcName: 'Tugas Desa Api',
    clientName: 'Mai',
    clientRole: 'Penenun Sutra Desa',
    title: 'Sutra Emas Milik Mai',
    minLevel: 3,
    description:
      'Sekelompok kunoichi pencuri dan boneka tanuki pengalih mengambil Sutra Emas termahal milik keluarga Mai.',
    backdrop: 'forest',
    enemies: [
      { name: 'Kunoichi Pencuri Sutra', spriteId: 'ene_09', element: 'api' },
      { name: 'Boneka Tanuki Kloning', spriteId: 'ene_102', element: 'angin', role: 'fast' },
    ],
    dropMaterialId: 'mat_kulit_sisik',
    dropChance: 0.35,
    intro: [
      npc('Mai', 'Penenun Sutra Desa', 'Hai [playername]! Aku Mai. Dulu aku seorang ninja sepertimu, tapi kini meneruskan usaha tenun pakaian ninja keluargaku.'),
      npc('Mai', 'Penenun Sutra Desa', 'Kemarin sekelompok kunoichi mencuri Sutra Emas termahal dari rumahku! Tolong rebut kembali untukku, ya!'),
    ],
    outro: [
      npc('Mai', 'Penenun Sutra Desa', 'Terima kasih banyak, [playername]! Sekarang aku bisa kembali menenun jubah emas pesanan para shinobi.'),
    ],
  },
  {
    id: 'm_d3',
    missionCode: 'M-05',
    rank: 'D',
    arcName: 'Tugas Desa Api',
    clientName: 'Aiko',
    clientRole: 'Adik Hokage Yudai',
    title: 'Makhluk Misterius di Malam Desa',
    minLevel: 4,
    description:
      'Sosok buas berkeliaran di dalam desa tadi malam hingga membuat warga panik. Usir pengacau tersebut.',
    backdrop: 'forest',
    enemies: [
      { name: 'Makhluk Buas Malam', spriteId: 'ene_dire_wolf', element: 'angin' },
      { name: 'Serigala Liar Malam', spriteId: 'ene_dire_wolf', element: 'angin', role: 'fast' },
    ],
    intro: [
      npc('Aiko', 'Adik Hokage Yudai', 'Jadi kamu [playername]! Aku Aiko, adik bungsu Hokage Yudai.'),
      npc('Aiko', 'Adik Hokage Yudai', 'Semalam sosok liar terlihat berkeliaran di desa hingga warga ketakutan. Bisakah kamu menemukannya dan mengusirnya?'),
    ],
    outro: [
      npc('Aiko', 'Adik Hokage Yudai', 'Terima kasih, [playername]! Sekarang penduduk desa bisa tidur dengan nyenyak lagi malam ini.'),
    ],
  },
  {
    id: 'm_d6',
    missionCode: 'M-06',
    rank: 'D',
    arcName: 'Lab Rahasia Ken',
    clientName: 'Ken',
    clientRole: 'Adik Laki-Laki Hokage',
    title: 'Lab Bawah Tanah: Boneka Mayat Hidup',
    minLevel: 4,
    description:
      'Ken menantangmu menguji Boneka Mayat Hidup buatannya di laboratorium bawah tanah rahasia.',
    backdrop: 'arena',
    enemies: [
      { name: 'Boneka Mayat Hidup Ken', spriteId: 'ene_undead_skeleton', element: 'tanah', role: 'tank' },
      { name: 'Boneka Tanuki Pengawal', spriteId: 'ene_102', element: 'angin' },
    ],
    intro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Hei [playername]! Aku adik Hokage. Suatu hari aku bakal memimpin seluruh negeri—haha, bercanda!'),
      npc('Ken', 'Adik Laki-Laki Hokage', 'Jangan bilang siapa-siapa ya. Ayo ikut ke lab rahasia bawah tanahku dan tantang Boneka Mayat Hidup ciptaanku!'),
    ],
    outro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Hebat! Kamu berhasil meruntuhkan Boneka Mayat Hidupku. Tunggu sampai kamu bertemu ciptaanku yang lebih kuat nanti!'),
    ],
  },
  {
    id: 'm_d7',
    missionCode: 'M-07',
    rank: 'D',
    arcName: 'Tugas Desa Api',
    clientName: 'Michi',
    clientRole: 'Kepala Perawat Desa',
    title: 'Pengantaran Obat Darurat Michi',
    minLevel: 5,
    description:
      'Kota tetangga mengalami krisis obat-obatan. Kawal kiriman obat dari Michi menembus hadangan penyamun.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penyamun Jalanan', spriteId: 'ene_112', element: 'tanah' },
      { name: 'Penyamun Cakar Hutan', spriteId: 'ene_06', element: 'api' },
    ],
    intro: [
      npc('Michi', 'Kepala Perawat Desa', 'Halo [playername]! Aku Michi, kepala perawat di desa ini.'),
      npc('Michi', 'Kepala Perawat Desa', 'Tolong bantu kami mengantarkan pasokan obat ke kota tetangga. Mereka sedang mengalami kekurangan obat dan jalannya rawan bandit.'),
    ],
    outro: [
      npc('Michi', 'Kepala Perawat Desa', 'Obatnya tiba dengan selamat! Terima kasih banyak, [playername]—aku tahu aku selalu bisa mengandalkanmu.'),
    ],
  },
  {
    id: 'm_d8',
    missionCode: 'M-08',
    rank: 'D',
    arcName: 'Tugas Desa Api',
    clientName: 'Yuna',
    clientRole: 'Koki Kedai Dango & Ramen',
    title: 'Pengantaran Dango Festival Yuna',
    minLevel: 5,
    description:
      'Antarkan kotak Dango buatan Yuna kepada ayahnya di festival kota tetangga tanpa direbut perampok lapar.',
    backdrop: 'forest',
    enemies: [
      { name: 'Preman Festival', spriteId: 'ene_02', element: 'api' },
      { name: 'Pencopet Belati', spriteId: 'ene_108', element: 'angin', role: 'fast' },
    ],
    intro: [
      npc('Yuna', 'Koki Kedai Dango', '[playername], aku Yuna! Aku pembuat Dango, Onigiri, dan Ramen paling enak di desa.'),
      npc('Yuna', 'Koki Kedai Dango', 'Sedang ada festival di kota sebelah. Bisakah kamu mengantarkan Dango hangat ini ke ayahku di sana? Hati-hati dengan preman jalanan!'),
    ],
    outro: [
      npc('Yuna', 'Koki Kedai Dango', 'Ayahku senang sekali menerima Dango-nya masih hangat! Lain kali mampirlah mencicipi ramen buatanku, [playername]!'),
    ],
  },
  {
    id: 'm_d9',
    missionCode: 'M-09',
    rank: 'D',
    arcName: 'Tugas Desa Api',
    clientName: 'Chiyo',
    clientRole: 'Kolektor Senjata Desa',
    title: 'Kunai Mutiara Milik Chiyo',
    minLevel: 6,
    description:
      'Kunai bertatahkan mutiara langka milik Chiyo dirampas penyusup bayangan. Lacak dan ambil kembali.',
    backdrop: 'forest',
    enemies: [
      { name: 'Kunoichi Kunai Biru', spriteId: 'ene_104', element: 'air' },
      { name: 'Kunoichi Bayangan', spriteId: 'ene_05', element: 'angin', role: 'fast' },
    ],
    intro: [
      npc('Chiyo', 'Kolektor Senjata', '[playername], tolong bantu aku! Kunai Mutiara kesayanganku dicuri saat aku baru pulang dari pasar.'),
      npc('Chiyo', 'Kolektor Senjata', 'Pelakunya berlari ke arah hutan timur dengan gerak yang sangat lincah. Mohon bawa kembali kunai itu!'),
    ],
    outro: [
      npc('Chiyo', 'Kolektor Senjata', 'Kunai Mutiaraku kembali berkilau di tanganku! Kerja bagus sekali, [playername]!'),
    ],
  },
  {
    id: 'm_d10',
    missionCode: 'M-10',
    rank: 'D',
    arcName: 'Kuil Desa Api',
    clientName: 'Genzu',
    clientRole: 'Biksu Putih Penjaga Kuil',
    title: 'Biksu Pengembara di Kuil Suci',
    minLevel: 6,
    description:
      'Biksu pengembara gadungan menduduki kuil pinggir desa dan mengusir para biksu putih. Bantu Genzu memulihkan kuil.',
    backdrop: 'arena',
    enemies: [
      { name: 'Biksu Jahat Kuil', spriteId: 'ene_evil_monk', element: 'tanah' },
      { name: 'Biksu Pengembara', spriteId: 'ene_evil_monk', element: 'tanah' },
    ],
    intro: [
      npc('Genzu', 'Biksu Putih Kuil', 'Salam damai, [playername]. Aku Genzu. Sekelompok biksu pengembara palsu telah menduduki kuil kami dan membuat keributan.'),
      npc('Genzu', 'Biksu Putih Kuil', 'Tolong bantu kami mengusir mereka agar ketenangan kuil kembali terjaga.'),
    ],
    outro: [
      npc('Genzu', 'Biksu Putih Kuil', 'Kuil kembali damai berkat keberanianmu, [playername]. Semoga restu selalu menyertaimu.'),
    ],
  },
  {
    id: 'm_d11',
    missionCode: 'M-11',
    rank: 'D',
    arcName: 'Keamanan Desa Api',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Pemeras Pelabuhan Desa Api',
    minLevel: 7,
    description:
      'Para nelayan dan pedagang pelabuhan dipalak kawanan pemeras bersenjata. Hentikan aksi mereka.',
    backdrop: 'forest',
    enemies: [
      { name: 'Kepala Pemeras Dermaga', spriteId: 'ene_pirate_ninja', element: 'air', role: 'tank' },
      { name: 'Awak Pemeras Pelabuhan', spriteId: 'ene_pirate_ninja', element: 'air' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], aku menerima laporan bahwa gerombolan pemeras menakut-nakuti para pedagang di pelabuhan.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Pergilah ke dermaga dan beri mereka pelajaran agar tidak berani mengganggu warga lagi!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Pelabuhan kembali ramai dan aman. Kamu semakin layak menyandang ikat kepala Desa Api, [playername].'),
    ],
  },
  {
    id: 'm_d12',
    missionCode: 'M-12',
    rank: 'D',
    arcName: 'Keamanan Desa Api',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Serbuan Bajak Laut Ninja',
    minLevel: 7,
    description:
      'Kapal bajak laut ninja merapat diam-diam di pesisir untuk menjarah gudang rempah desa.',
    backdrop: 'forest',
    enemies: [
      { name: 'Kapten Bajak Laut Ninja', spriteId: 'ene_pirate_ninja', element: 'air' },
      { name: 'Pengintai Bajak Laut', spriteId: 'ene_108', element: 'angin', role: 'fast' },
    ],
    dropMaterialId: 'mat_tulang_monster',
    dropChance: 0.35,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Darurat di pesisir, [playername]! Kawanan bajak laut ninja mendarat dan mencoba merampok gudang perbekalan kita.'),
      enemyLine('Kapten Bajak Laut', 'Hahaha! Bocah akademi mau menghentikan kami? Rampas semua barangnya!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Para bajak laut kabur kembali ke laut! Kerja cepat dan tepat, [playername].'),
    ],
  },
  {
    id: 'm_d13',
    missionCode: 'M-13',
    rank: 'D',
    arcName: 'Keamanan Desa Api',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Surat Rahasia Pasukan Anbu',
    minLevel: 8,
    description:
      'Antarkan dokumen sandi rahasia milik unit Anbu melintasi hutan yang dipenuhi penyadap bayangan.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penyadap Bayangan', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Shinobi Sai Penyergap', spriteId: 'ene_105', element: 'petir' },
    ],
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], ini tugas rahasia. Pasukan Anbu butuh kurir gesit untuk membawa surat sandi ini ke pos perbatasan.'),
      npc('Shin', 'Instruktur Akademi', 'Jangan sampai surat ini jatuh ke tangan mata-mata desa lain!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Surat sandi diterima utuh oleh komandan pos. Kemampuanmu berkembang pesat, [playername].'),
    ],
  },
  {
    id: 'm_d14',
    missionCode: 'M-14',
    rank: 'D',
    arcName: 'Keamanan Desa Api',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Penyusup Samurai Perbatasan',
    minLevel: 8,
    description:
      'Dua samurai pengembara menerobos pos penjagaan utara tanpa izin resmi. Hentikan langkah mereka.',
    backdrop: 'arena',
    enemies: [
      { name: 'Samurai Zirah Merah', spriteId: 'ene_07', element: 'api', role: 'tank' },
      { name: 'Ronin Topi Jerami', spriteId: 'ene_08', element: 'angin' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], pengintai melaporkan ada samurai tak dikenal menerobos perbatasan utara desa.'),
      enemyLine('Samurai Penyusup', 'Minggir, ninja kecil! Kami hanya berurusan dengan pendekar sejati!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Para samurai itu akhirnya mundur dan menghormati wilayah kita. Hebat sekali, [playername]!'),
    ],
  },
  {
    id: 'm_d15',
    missionCode: 'M-15',
    rank: 'D',
    arcName: 'Keamanan Desa Api',
    clientName: 'Michi',
    clientRole: 'Kepala Perawat Desa',
    title: 'Penyelamatan Ramuan Penawar Racun',
    minLevel: 9,
    description:
      'Beberapa warga terkena kabut racun di pinggir hutan. Rebut ramuan penawar dari pencuri bertopeng.',
    backdrop: 'forest',
    enemies: [
      { name: 'Shinobi Racun Biru', spriteId: 'ene_04', element: 'air' },
      { name: 'Pembunuh Jubah Cokelat', spriteId: 'ene_109', element: 'tanah' },
    ],
    intro: [
      npc('Michi', 'Kepala Perawat Desa', '[playername], gawat! Sekelompok ninja racun merampas persediaan penawar racun kami di klinik lapangan!'),
      npc('Michi', 'Kepala Perawat Desa', 'Pasien di desa sangat membutuhkannya. Tolong rebut kembali secepatnya!'),
    ],
    outro: [
      npc('Michi', 'Kepala Perawat Desa', 'Syukurlah, penawarnya berhasil kembali tepat waktu! Kamu baru saja menyelamatkan banyak nyawa, [playername].'),
    ],
  },
  {
    id: 'm_d16',
    missionCode: 'M-16',
    rank: 'D',
    arcName: 'Keamanan Desa Api',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Pertahanan Desa di Malam Hari',
    minLevel: 9,
    description:
      'Sekawanan penyusup memanfaatkan gelapnya malam untuk menyabotase menara pengawas desa.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Bandit Pembakar', spriteId: 'ene_02', element: 'api' },
      { name: 'Kunoichi Penyusup', spriteId: 'ene_09', element: 'api', role: 'fast' },
      { name: 'Pengintai Malam', spriteId: 'ene_112', element: 'tanah' },
    ],
    dropMaterialId: 'mat_kulit_sisik',
    dropChance: 0.4,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Lonceng darurat berbunyi, [playername]! Penyusup mencoba menyusup ke gerbang selatan malam ini.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Tunjukkan hasil latihanmu dan lindungi kedamaian Desa Api!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Seluruh penyusup berhasil dipukul mundur! Kamu kini siap melangkah ke Misi Rank C yang lebih menantang.'),
    ],
  },

  // =========================================================================
  // 2. MISI RANK C — GULUNGAN PENJAGA & LIMA DESA (18 MISI · LV 10–19)
  // =========================================================================
  {
    id: 'm_c1',
    missionCode: 'M-17',
    rank: 'C',
    arcName: 'Penyelamatan Putri',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Penculikan Putri Takara',
    minLevel: 10,
    description:
      'Putri Takara diculik oleh sindikat ninja bayaran saat berkunjung ke Desa Api. Selamatkan sang putri.',
    backdrop: 'forest',
    enemies: [
      { name: 'Shinobi Sai Kembar', spriteId: 'ene_105', element: 'petir' },
      { name: 'Pembunuh Jubah Cokelat', spriteId: 'ene_109', element: 'tanah', role: 'tank' },
    ],
    dropMaterialId: 'mat_tulang_monster',
    dropChance: 0.4,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], ini misi darurat Rank C! Putri Takara diculik saat perjalanan menuju istana.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Lacak jejak para penculik di ngarai timur dan pastikan Putri Takara selamat tanpa lecet sedikit pun!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Putri Takara berhasil diselamatkan dengan selamat! Kerajaan mengirimkan pujian khusus atas aksimu, [playername].'),
    ],
  },
  {
    id: 'm_c_gurun',
    missionCode: 'M-18',
    rank: 'C',
    arcName: 'Jalur Perdagangan',
    clientName: 'Kenta',
    clientRole: 'Pandai Besi Desa Api',
    title: 'Pengawalan Karavan Jalur Gurun',
    minLevel: 10,
    description:
      'Kawal karavan bijih besi dan rempah milik Kenta melewati ngarai gurun yang dikuasai perampok bilah ganda.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Perampok Gurun Bilah Ganda', spriteId: 'ene_107', element: 'tanah' },
      { name: 'Pengintai Belati Mungil', spriteId: 'ene_108', element: 'angin', role: 'fast' },
    ],
    dropMaterialId: 'mat_besi_ginkotsu',
    dropChance: 0.36,
    intro: [
      npc('Kenta', 'Pandai Besi Desa Api', '[playername], pengiriman logam tempaku harus melintasi jalur gurun hari ini.'),
      npc('Kenta', 'Pandai Besi Desa Api', 'Perampok gurun terkenal sangat ganas. Kawal karavan ini sampai tiba di bengkel!'),
    ],
    outro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Semua peti besi sampai dengan utuh! Ini imbalan yang pantas untuk pengawal tangguh sepertimu.'),
    ],
  },
  {
    id: 'm_c2',
    missionCode: 'M-19',
    rank: 'C',
    arcName: 'Jalur Perdagangan',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Sapu Markas Samurai Liar',
    minLevel: 11,
    description:
      'Samurai bayaran mendirikan kamp liar di bukit perbatasan. Bubarkan komplotan mereka sebelum meluas.',
    backdrop: 'arena',
    enemies: [
      { name: 'Samurai Zirah Merah', spriteId: 'ene_07', element: 'api', role: 'tank' },
      { name: 'Ronin Topi Jerami', spriteId: 'ene_08', element: 'angin', role: 'fast' },
    ],
    dropMaterialId: 'mat_besi_ginkotsu',
    dropChance: 0.35,
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], markas samurai liar yang mengacaukan jalur utara akhirnya ditemukan.'),
      npc('Shin', 'Instruktur Akademi', 'Hati-hati dengan tebasan katana lebar mereka. Serang dengan strategi elemen yang tepat!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Markas mereka sudah kosong dan jalur utara kembali aman. Kerja yang sangat solid, [playername]!'),
    ],
  },
  {
    id: 'm_c20',
    missionCode: 'M-20',
    rank: 'C',
    arcName: 'Gulungan Penjaga',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Pencurian Gulungan Penjaga Desa',
    minLevel: 11,
    description:
      'Tiga ninja berjubah merah menyusup ke ruang arsip dan mencuri Gulungan Penjaga! Cegat pelarian mereka.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Kunoichi Jubah Merah', spriteId: 'ene_11', element: 'api', role: 'elite' },
      { name: 'Penyusup Bayangan Merah', spriteId: 'ene_05', element: 'angin', role: 'fast' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername]! Bencana besar—tiga ninja berjubah merah baru saja membobol brankas dan mencuri Gulungan Penjaga!'),
      enemyLine('Ninja Berjubah Merah', 'Terlambat, shinobi Desa Api! Rahasia gulungan ini akan menjadi milik kami!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Mereka berhasil kabur dengan salinan peta, tapi kamu menemukan cincin berlambang aneh yang jatuh. Kita harus menyelidikinya!'),
    ],
  },
  {
    id: 'm_c21',
    missionCode: 'M-21',
    rank: 'C',
    arcName: 'Gulungan Penjaga',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Jejak Cincin Tiga Ninja Merah',
    minLevel: 12,
    description:
      'Lacak pemilik cincin misterius yang terjatuh dari komplotan pencuri Gulungan Penjaga di hutan kabut.',
    backdrop: 'forest',
    enemies: [
      { name: 'Kunoichi Cakar Merah', spriteId: 'ene_11', element: 'api' },
      { name: 'Pengawal Jubah Cokelat', spriteId: 'ene_109', element: 'tanah' },
    ],
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], lambang pada cincin itu mengarah ke tempat persembunyian di tepi danau barat.'),
      npc('Shin', 'Instruktur Akademi', 'Ayo periksa lokasi itu dan desak mereka membocorkan siapa dalang di balik pencurian Gulungan Penjaga!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Ternyata mereka berhubungan dengan komplotan antar-desa! Kita harus segera melapor pada Hokage Yudai.'),
    ],
  },
  {
    id: 'm_c22',
    missionCode: 'M-22',
    rank: 'C',
    arcName: 'Gulungan Penjaga',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Utusan Rahasia Desa Air',
    minLevel: 12,
    description:
      'Utusan dari Desa Air datang membawa peringatan, namun disergap ninja kabut di jembatan perbatasan.',
    backdrop: 'forest',
    enemies: [
      { name: 'Shinobi Racun Biru', spriteId: 'ene_04', element: 'air' },
      { name: 'Penombak Trisula Air', spriteId: 'ene_10', element: 'air', role: 'tank' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], utusan diplomatik dari Desa Air diserang sebelum sempat tiba di kantor Kage.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Segera selamatkan sang utusan dan bawa pesannya kemari dengan aman!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Terima kasih, [playername]. Utusan Desa Air mengatakan desa mereka juga sedang terancam serangan!'),
    ],
  },
  {
    id: 'm_c23',
    missionCode: 'M-23',
    rank: 'C',
    arcName: 'Gulungan Penjaga',
    clientName: 'Utusan Desa Air',
    clientRole: 'Diplomat Desa Air',
    title: 'Pertahanan Pesisir Desa Air',
    minLevel: 13,
    description:
      'Bantu sekutu Desa Air memukul mundur pasukan penyusup yang menyerang menara mercusuar mereka.',
    backdrop: 'arena',
    enemies: [
      { name: 'Penombak Kabut Gelap', spriteId: 'ene_10', element: 'air' },
      { name: 'Penyembur Kabut Racun', spriteId: 'ene_04', element: 'air' },
    ],
    intro: [
      npc('Utusan Desa Air', 'Diplomat Desa Air', '[playername], atas nama Desa Air aku berterima kasih atas bantuan dari Desa Api!'),
      npc('Utusan Desa Air', 'Diplomat Desa Air', 'Pasukan penyusup sudah mengepung dermaga timur kami. Mari kita patahkan pengepungan mereka!'),
    ],
    outro: [
      npc('Utusan Desa Air', 'Diplomat Desa Air', 'Mercusuar Desa Air berhasil dipertahankan! Aliansi antara Desa Api dan Desa Air kini semakin kuat.'),
    ],
  },
  {
    id: 'm_c24',
    missionCode: 'M-24',
    rank: 'C',
    arcName: 'Gulungan Penjaga',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Perang Saudara Desa Tanah',
    minLevel: 13,
    description:
      'Faksi radikal di Desa Tanah memicu bentrokan di perbatasan batu. Redam pasukan garis depan mereka.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Brute Gada Desa Tanah', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
      { name: 'Pembunuh Cadas', spriteId: 'ene_109', element: 'tanah' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], konflik internal di Desa Tanah mulai merembet ke jalur perdagangan kita.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Hentikan pasukan pemberontak tanah sebelum desa-desa kecil ikut terseret perang!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Pasukan pemberontak berhasil diredam. Diplomasi dengan Desa Tanah kini bisa kembali dilanjutkan.'),
    ],
  },
  {
    id: 'm_c25',
    missionCode: 'M-25',
    rank: 'C',
    arcName: 'Gulungan Penjaga',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Serangan Mendadak Desa Angin',
    minLevel: 14,
    description:
      'Regu pengintai elemen angin melancarkan serangan kilat di bukit barat. Hentikan manuver mereka.',
    backdrop: 'forest',
    enemies: [
      { name: 'Rogue Daun Sai Hijau', spriteId: 'ene_110', element: 'angin', role: 'fast' },
      { name: 'Ronin Badai', spriteId: 'ene_08', element: 'angin' },
    ],
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], angin di bukit barat terasa mencurigakan—regu serbu cepat dari padang angin baru saja menerobos!'),
      enemyLine('Pengintai Angin', 'Gerakanmu terlalu lambat untuk mengejar badai kami!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Hebat, [playername]! Refleksmu bahkan mampu menandingi kecepatan shinobi elemen angin.'),
    ],
  },
  {
    id: 'm_c26',
    missionCode: 'M-26',
    rank: 'C',
    arcName: 'Kisah Pedagang Desa',
    clientName: 'Kaiza',
    clientRole: 'Pedagang Antar-Desa',
    title: 'Pengawalan Pedagang Kaiza',
    minLevel: 14,
    description:
      'Pedagang Kaiza membawa pesanan mahal untuk klien penting namun selalu diintai bandit lembah.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penyamun Cakar Lembah', spriteId: 'ene_06', element: 'api' },
      { name: 'Perampok Bilah Ganda', spriteId: 'ene_107', element: 'tanah' },
    ],
    intro: [
      npc('Kaiza', 'Pedagang Antar-Desa', '[playername]! Paket pesananku untuk klien Desa Angin belum juga sampai karena bandit menghadang jalur utama!'),
      npc('Kaiza', 'Pedagang Antar-Desa', 'Tolong kawal aku melewati lembah ini—barang-barang ini sangat mahal nilainya.'),
    ],
    outro: [
      npc('Kaiza', 'Pedagang Antar-Desa', 'Akhirnya sampai dengan selamat! Terima kasih banyak, [playername], kamu pengawal terbaik di desa ini!'),
    ],
  },
  {
    id: 'm_c27',
    missionCode: 'M-27',
    rank: 'C',
    arcName: 'Kisah Pedagang Desa',
    clientName: 'Kusuma',
    clientRole: 'Pemilik Toko Desa',
    title: 'Usir Preman Toko Kusuma',
    minLevel: 15,
    description:
      'Kawanan preman bertubuh kekar mengacau di depan toko Kusuma dan menakuti para pelanggan.',
    backdrop: 'arena',
    enemies: [
      { name: 'Preman Gada Api', spriteId: 'ene_02', element: 'api' },
      { name: 'Brute Gada Kembar', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
    ],
    intro: [
      npc('Kusuma', 'Pemilik Toko Desa', '[playername], tolong! Sekelompok preman besar menghalangi pintu tokoku sejak pagi dan memaksa meminta uang keamanan!'),
      npc('Kusuma', 'Pemilik Toko Desa', 'Para pelanggan takut mendekat. Tolong usir mereka dari sini!'),
    ],
    outro: [
      npc('Kusuma', 'Pemilik Toko Desa', 'Tokoku ramai kembali! Terima kasih sebesar-besarnya, [playername]!'),
    ],
  },
  {
    id: 'm_c28',
    missionCode: 'M-28',
    rank: 'C',
    arcName: 'Kisah Pedagang Desa',
    clientName: 'Michi',
    clientRole: 'Kepala Perawat Desa',
    title: 'Penyelamatan Norobi di Hutan Kabut',
    minLevel: 15,
    description:
      'Norobi, pencari herbal desa, hilang kontak saat mengumpulkan tanaman obat di hutan kabut.',
    backdrop: 'forest',
    enemies: [
      { name: 'Kunoichi Bayangan Hutan', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Rogue Sai Hijau', spriteId: 'ene_110', element: 'angin' },
    ],
    intro: [
      npc('Michi', 'Kepala Perawat Desa', '[playername], Norobi belum kembali sejak kemarin sore setelah pergi mencari akar obat di hutan kabut!'),
      npc('Michi', 'Kepala Perawat Desa', 'Aku khawatir dia dicegat ninja liar. Tolong temukan dan bawa Norobi pulang dengan selamat!'),
    ],
    outro: [
      npc('Michi', 'Kepala Perawat Desa', 'Norobi sudah kembali dan hanya mengalami luka ringan. Terima kasih banyak, [playername]!'),
    ],
  },
  {
    id: 'm_c29',
    missionCode: 'M-29',
    rank: 'C',
    arcName: 'Pemburuan Pelarian',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Pemburuan Ninja Pemberontak',
    minLevel: 16,
    description:
      'Dua shinobi yang membelot dari pos penjagaan mencuri peta rute patroli. Tangkap mereka sebelum menyeberangi batas.',
    backdrop: 'forest',
    enemies: [
      { name: 'Rogue Daun Sai Hijau', spriteId: 'ene_110', element: 'angin' },
      { name: 'Shinobi Sai Kembar', spriteId: 'ene_105', element: 'petir', role: 'fast' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], para ninja pemberontak terlihat berkumpul di lereng timur.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Jika peta patroli kita bocor, seluruh pos perbatasan akan terancam. Hentikan mereka sekarang!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Peta patroli berhasil diamankan. Kecepatan bertindakmu patut diacungi jempol, [playername].'),
    ],
  },
  {
    id: 'm_c30',
    missionCode: 'M-30',
    rank: 'C',
    arcName: 'Pemburuan Pelarian',
    clientName: 'Genzu',
    clientRole: 'Biksu Putih Penjaga Kuil',
    title: 'Tahanan Pelarian Berbahaya',
    minLevel: 16,
    description:
      'Seorang tahanan kelas berat kabur dari penjara bawah tanah dan bersembunyi di jurang utara.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Pelarian Zirah Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
      { name: 'Kaki Tangan Pelarian', spriteId: 'ene_109', element: 'tanah' },
    ],
    dropMaterialId: 'mat_taring_statis',
    dropChance: 0.38,
    intro: [
      npc('Genzu', 'Biksu Putih Kuil', '[playername]! Seorang tahanan berbahaya berhasil merusak segel penjara dan kabur ke arah jurang.'),
      enemyLine('Tahanan Pelarian', 'Jangan harap kalian bisa mengurungku lagi di sel dingin itu!'),
    ],
    outro: [
      npc('Genzu', 'Biksu Putih Kuil', 'Tahanan itu berhasil dilumpuhkan dan dikembalikan ke sel. Desa bisa bernapas lega berkat dirimu.'),
    ],
  },
  {
    id: 'm_c31',
    missionCode: 'M-31',
    rank: 'C',
    arcName: 'Lab Rahasia Ken',
    clientName: 'Ken',
    clientRole: 'Adik Laki-Laki Hokage',
    title: 'Boneka Terkutuk Karya Ken',
    minLevel: 17,
    description:
      'Eksperimen boneka baru Ken lepas kendali dan kerasukan aura gelap di laboratoriumnya! Bantu ia menghentikannya.',
    backdrop: 'arena',
    enemies: [
      { name: 'Boneka Mayat Kerasukan', spriteId: 'ene_undead_skeleton', element: 'tanah', role: 'tank' },
      { name: 'Boneka Tanuki Liar', spriteId: 'ene_102', element: 'angin' },
      { name: 'Boneka Terkutuk Gelap', spriteId: 'ene_undead_skeleton', element: 'tanah', role: 'fast' },
    ],
    intro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Gawat, [playername]! Boneka buatanku kali ini benar-benar lepas kendali dan menghancurkan isi lab!'),
      npc('Ken', 'Adik Laki-Laki Hokage', 'Jangan beritahu Kakak Yudai dulu, tolong bantu aku merubuhkan boneka-boneka terkutuk ini sekarang!'),
    ],
    outro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Fiuh... nyaris saja! Terima kasih, [playername]. Lain kali aku janji akan memasang segel pengaman ganda!'),
    ],
  },
  {
    id: 'm_c32',
    missionCode: 'M-32',
    rank: 'C',
    arcName: 'Jalur Perdagangan',
    clientName: 'Kenta',
    clientRole: 'Pandai Besi Desa Api',
    title: 'Penyamun Gurun Cakar Besi',
    minLevel: 17,
    description:
      'Penyamun bercakar baja meneror tambang bijih di gurun selatan. Rebut kembali akses tambang.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Penyamun Cakar Besi', spriteId: 'ene_06', element: 'api', role: 'elite' },
      { name: 'Perampok Gurun Ganda', spriteId: 'ene_107', element: 'tanah' },
    ],
    intro: [
      npc('Kenta', 'Pandai Besi Desa Api', '[playername], beberapa bandit telah menduduki gua tambang kita! Pasokan senjata desa bisa terganggu jika dibiarkan.'),
      npc('Kenta', 'Pandai Besi Desa Api', 'Pukul mundur komplotan Cakar Besi dari mulut tambang!'),
    ],
    outro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Para penambang sudah bisa bekerja kembali! Semangat tempurmu makin tajam saja, [playername].'),
    ],
  },
  {
    id: 'm_c33',
    missionCode: 'M-33',
    rank: 'C',
    arcName: 'Jalur Perdagangan',
    clientName: 'Kenta',
    clientRole: 'Pandai Besi Desa Api',
    title: 'Ekspedisi Batu Putih untuk Kenta',
    minLevel: 18,
    description:
      'Kenta membutuhkan Batu Putih langka di bukit batu untuk menempa katana khusus, namun dijaga kawanan bandit.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Brute Penjaga Tambang', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
      { name: 'Pengintai Bukit Batu', spriteId: 'ene_108', element: 'angin', role: 'fast' },
    ],
    dropMaterialId: 'mat_paruh_cadas',
    dropChance: 0.4,
    intro: [
      npc('Kenta', 'Pandai Besi Desa Api', '[playername], aku butuh sebongkah Batu Putih murni dari lereng utara untuk proyek tempaan terbaruku.'),
      npc('Kenta', 'Pandai Besi Desa Api', 'Tempat itu dijaga para preman berat. Maukah kamu mengambilkannya untukku?'),
    ],
    outro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Kualitas Batu Putih ini luar biasa! Dengan ini, senjata para shinobi desa akan jauh lebih kuat!'),
    ],
  },
  {
    id: 'm_c34',
    missionCode: 'M-34',
    rank: 'C',
    arcName: 'Penyelamatan Shin',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Selamatkan Shin dari Pembunuh Bayaran',
    minLevel: 19,
    description:
      'Instruktur Shin disergap tiga pembunuh bayaran saat pulang dari patroli malam. Bergegaslah menolongnya!',
    backdrop: 'forest',
    enemies: [
      { name: 'Kunoichi Bayangan Elit', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Kunoichi Bilah Senja', spriteId: 'ene_12', element: 'petir' },
      { name: 'Kapten Pembunuh Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
    ],
    dropMaterialId: 'mat_ekor_kitsune',
    dropChance: 0.42,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], darurat! Sinyal suar dari Shin baru saja menyala di lembah barat—dia dikepung pembunuh bayaran!'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Berangkatlah sekarang juga dan bawa gurumu pulang dengan selamat!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Hampir saja aku kewalahan... terima kasih, [playername]. Murid akademiku kini sudah melampaui ekspektasiku dan siap menjadi Chunin!'),
    ],
  },

  // =========================================================================
  // 3. MISI RANK B — CHUNIN, KANESADA, RIKUTO & HANJIRO (18 MISI · LV 20–32)
  // =========================================================================
  {
    id: 'm_b1',
    missionCode: 'M-35',
    rank: 'B',
    arcName: 'Operasi Chunin',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Kejar Pencuri Gulungan Rahasia',
    minLevel: 20,
    requiredRank: 'Chunin',
    description:
      'Mata-mata racun dan kunoichi bayangan melarikan diri membawa salinan jutsu terlarang desa.',
    backdrop: 'forest',
    enemies: [
      { name: 'Shinobi Racun Biru', spriteId: 'ene_04', element: 'air', role: 'elite' },
      { name: 'Kunoichi Bayangan Hitam', spriteId: 'ene_05', element: 'angin', role: 'fast' },
    ],
    dropMaterialId: 'mat_ekor_kitsune',
    dropChance: 0.45,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Selamat datang di jajaran Chunin, [playername]. Tugas pertamamu di Rank B tidak bisa dianggap remeh.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Sepasang mata-mata elit baru saja mencuri salinan gulungan rahasia. Hentikan mereka sebelum keluar dari hutan!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Gulungan rahasia kembali aman di tangan kita. Kamu membuktikan dirimu layak menyandang rompi Chunin!'),
    ],
  },
  {
    id: 'm_b_labu',
    missionCode: 'M-36',
    rank: 'B',
    arcName: 'Pedang Terkutuk Kanesada',
    clientName: 'Kenta',
    clientRole: 'Pandai Besi Desa Api',
    title: 'Bisikan Pedang Terkutuk Kanesada',
    minLevel: 20,
    requiredRank: 'Chunin',
    description:
      'Pedang legendaris Kanesada yang disimpan di gudang kuno mengeluarkan aura gelap dan menarik pendekar liar.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Samurai Terkutuk', spriteId: 'ene_cursed_samurai', element: 'api', role: 'tank' },
      { name: 'Kunoichi Cakar Merah', spriteId: 'ene_11', element: 'api', role: 'fast' },
    ],
    dropMaterialId: 'mat_jambul_bara',
    dropChance: 0.42,
    intro: [
      npc('Kenta', 'Pandai Besi Desa Api', '[playername], pernah dengar tentang pedang terkutuk Kanesada? Semalam aura hitamnya bangkit dan membuat para pendekar sekitar menjadi beringas!'),
      npc('Kenta', 'Pandai Besi Desa Api', 'Tolong periksa kuil penyimpanan pedang itu sebelum kutukannya merasuk lebih jauh!'),
    ],
    outro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Para pendekar yang dirasuki sudah sadar kembali, tapi pedang Kanesada sendiri telah dicuri orang misterius!'),
    ],
  },
  {
    id: 'm_b2',
    missionCode: 'M-37',
    rank: 'B',
    arcName: 'Pedang Terkutuk Kanesada',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Penjaga Lembah Api & Jejak Kanesada',
    minLevel: 21,
    requiredRank: 'Chunin',
    description:
      'Ikuti jejak panas energi pedang Kanesada hingga ke Lembah Api yang dijaga pendekar berdarah panas.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Penjaga Lembah Api', spriteId: 'ene_11', element: 'api', role: 'elite' },
      { name: 'Samurai Terkutuk Merah', spriteId: 'ene_cursed_samurai', element: 'api', role: 'tank' },
    ],
    dropMaterialId: 'mat_ekor_kitsune',
    dropChance: 0.45,
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], suhu di Lembah Api melonjak drastis. Pemegang pedang Kanesada pasti bersembunyi di balik kawah!'),
      npc('Shin', 'Instruktur Akademi', 'Hati-hati dengan serangan beruntun elemen api mereka!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Kita berhasil menerobos garis pertahanan Lembah Api. Sarang utama pemegang Kanesada sudah di depan mata!'),
    ],
  },
  {
    id: 'm_b38',
    missionCode: 'M-38',
    rank: 'B',
    arcName: 'Pedang Terkutuk Kanesada',
    clientName: 'Kenta',
    clientRole: 'Pandai Besi Desa Api',
    title: 'Pemurnian Bilah Terkutuk Kanesada',
    minLevel: 22,
    requiredRank: 'Chunin',
    description:
      'Hadapi pendekar elit yang dikuasai Kanesada dan segel kembali kutukan pedang tersebut bersama Kenta.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Pemegang Kanesada', spriteId: 'ene_cursed_samurai', element: 'api', role: 'boss' },
      { name: 'Samurai Pengawal Merah', spriteId: 'ene_07', element: 'api' },
      { name: 'Kunoichi Bilah Senja', spriteId: 'ene_12', element: 'petir', role: 'fast' },
    ],
    dropMaterialId: 'mat_sisik_orochi',
    dropChance: 0.42,
    intro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Itu dia pedang Kanesada! Pemegangnya sudah kehilangan akal sehat karena haus darah dari bilah itu.'),
      enemyLine('Pemegang Kanesada', 'Kekuatan Kanesada tak terkalahkan! Akan kutebas semua yang berani mendekat!'),
    ],
    outro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Segel pemurnian berhasil! Kutukan Kanesada telah diredam. Kamu benar-benar pahlawan sejati, [playername]!'),
    ],
  },
  {
    id: 'm_b39',
    missionCode: 'M-39',
    rank: 'B',
    arcName: 'Konspirasi Desa Hujan',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Undangan Tuan Tanah Desa Hujan',
    minLevel: 22,
    requiredRank: 'Chunin',
    description:
      'Tuan Tanah Rikuto dari Desa Hujan mengundang perwakilan Desa Api, namun rombonganmu disergap di jalan basah.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penombak Desa Hujan', spriteId: 'ene_10', element: 'air' },
      { name: 'Shinobi Racun Hujan', spriteId: 'ene_04', element: 'air' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], Tuan Tanah Rikuto dari Desa Hujan meminta pembicaraan diplomatik mendesak.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Namun firasatku tidak tenang. Berangkatlah dan tetap waspada sepanjang perjalanan!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Serangan di tengah jalan tadi bukan kebetulan. Ada faksi gelap di Desa Hujan yang tidak menginginkan perdamaian.'),
    ],
  },
  {
    id: 'm_b40',
    missionCode: 'M-40',
    rank: 'B',
    arcName: 'Konspirasi Desa Hujan',
    clientName: 'Rikuto',
    clientRole: 'Tuan Tanah Desa Hujan',
    title: 'Pengkhianatan di Istana Rikuto',
    minLevel: 23,
    requiredRank: 'Chunin',
    description:
      'Pengawal bayangan di kediaman Rikuto ternyata berkhianat dan berencana menggulingkan perjanjian damai.',
    backdrop: 'arena',
    enemies: [
      { name: 'Komandan Kabut Racun', spriteId: 'ene_04', element: 'air', role: 'elite' },
      { name: 'Penombak Trisula Elit', spriteId: 'ene_10', element: 'air', role: 'tank' },
      { name: 'Pembunuh Bayangan', spriteId: 'ene_05', element: 'angin', role: 'fast' },
    ],
    intro: [
      npc('Rikuto', 'Tuan Tanah Desa Hujan', '[playername]! Para pengawalku sendiri berbalik menyerang dan mencoba merampas stempel perjanjian!'),
      npc('Rikuto', 'Tuan Tanah Desa Hujan', 'Tolong lindungi istana dan gagalkan rencana kudeta mereka!'),
    ],
    outro: [
      npc('Rikuto', 'Tuan Tanah Desa Hujan', 'Desa Hujan berutang budi padamu, [playername]. Perjanjian damai dengan Desa Api resmi ditandatangani!'),
    ],
  },
  {
    id: 'm_b41',
    missionCode: 'M-41',
    rank: 'B',
    arcName: 'Pencurian Magatama',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Pencurian Magatama Pusaka',
    minLevel: 24,
    requiredRank: 'Chunin',
    description:
      'Permata suci Magatama yang menjaga keseimbangan cakra kuil dicuri pada malam badai petir.',
    backdrop: 'forest',
    enemies: [
      { name: 'Kunoichi Bilah Senja', spriteId: 'ene_12', element: 'petir', role: 'fast' },
      { name: 'Rogue Daun Sai Hijau', spriteId: 'ene_110', element: 'angin' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], pusaka Magatama desa baru saja raib dari altar kuil utama!'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Kejar para pencuri itu sebelum mereka keluar dari ngarai petir!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Mereka berhasil kabur membawa Magatama, tapi kita sudah melacak lokasi persembunyian ketua mereka!'),
    ],
  },
  {
    id: 'm_b42',
    missionCode: 'M-42',
    rank: 'B',
    arcName: 'Pencurian Magatama',
    clientName: 'Genzu',
    clientRole: 'Biksu Putih Penjaga Kuil',
    title: 'Rebut Kembali Magatama Suci',
    minLevel: 24,
    requiredRank: 'Chunin',
    description:
      'Serbu markas rahasia komplotan pencuri Magatama dan kembalikan permata suci tersebut ke kuil.',
    backdrop: 'arena',
    enemies: [
      { name: 'Kapten Rogue Zirah Hijau', spriteId: 'ene_111', element: 'api', role: 'boss' },
      { name: 'Pengawal Zirah Putih', spriteId: 'ene_03', element: 'petir' },
    ],
    dropMaterialId: 'mat_kristal_beku_murni',
    dropChance: 0.42,
    intro: [
      npc('Genzu', 'Biksu Putih Kuil', 'Aura Magatama terasa sangat kuat di balik gerbang batu ini, [playername].'),
      enemyLine('Kapten Pencuri Magatama', 'Permata ini akan membangkitkan kekuatan tak terbatas! Jangan ganggu ritualku!'),
    ],
    outro: [
      npc('Genzu', 'Biksu Putih Kuil', 'Magatama kembali bersinar murni! Keseimbangan cakra desa terselamatkan berkat keberanianmu.'),
    ],
  },
  {
    id: 'm_b43',
    missionCode: 'M-43',
    rank: 'B',
    arcName: 'Pertukaran Desa',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Latih Tanding Pertukaran Lima Desa',
    minLevel: 25,
    requiredRank: 'Chunin',
    description:
      'Desa Api menjadi tuan rumah pertukaran shinobi muda antar-desa. Tunjukkan kehormatan desamu di arena.',
    backdrop: 'arena',
    enemies: [
      { name: 'Perwakilan Desa Angin', spriteId: 'ene_village_wind', element: 'angin', role: 'fast' },
      { name: 'Perwakilan Desa Api', spriteId: 'ene_village_fire', element: 'api' },
      { name: 'Perwakilan Desa Petir', spriteId: 'ene_12', element: 'petir' },
    ],
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], kamu terpilih mewakili Desa Api dalam pertandingan persahabatan antar-desa!'),
      npc('Shin', 'Instruktur Akademi', 'Tunjukkan teknik terbaikmu dengan sportif dan buat Hokage Yudai bangga!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Penonton bersorak untukmu, [playername]! Para utusan dari desa lain kagum melihat kemampuanmu.'),
    ],
  },
  {
    id: 'm_b44',
    missionCode: 'M-44',
    rank: 'B',
    arcName: 'Ancaman Hutan Gelap',
    clientName: 'Aiko',
    clientRole: 'Adik Hokage Yudai',
    title: 'Perburuan Taring Serigala Hutan',
    minLevel: 26,
    requiredRank: 'Chunin',
    description:
      'Pemburu ilegal memburu satwa langka dan mengacaukan ekosistem hutan utara. Hentikan gerombolan mereka.',
    backdrop: 'forest',
    enemies: [
      { name: 'Serigala Alfa Hutan', spriteId: 'ene_dire_wolf', element: 'angin', role: 'elite' },
      { name: 'Serigala Taring Rimba', spriteId: 'ene_dire_wolf', element: 'angin' },
      { name: 'Pengintai Pemburu', spriteId: 'ene_109', element: 'tanah' },
    ],
    intro: [
      npc('Aiko', 'Adik Hokage Yudai', '[playername], tim penjaga satwa melaporkan banyak hewan langka menghilang karena pemburu liar bersenjata.'),
      npc('Aiko', 'Adik Hokage Yudai', 'Ikuti jejak kaki mereka di hutan utara dan hentikan perburuan ilegal ini!'),
    ],
    outro: [
      npc('Aiko', 'Adik Hokage Yudai', 'Para pemburu sudah ditangkap dan hewan-hewan itu berhasil dilepaskan kembali ke alam. Terima kasih, [playername]!'),
    ],
  },
  {
    id: 'm_b45',
    missionCode: 'M-45',
    rank: 'B',
    arcName: 'Ancaman Hutan Gelap',
    clientName: 'Michi',
    clientRole: 'Kepala Perawat Desa',
    title: 'Ninja Hantu Genjutsu Nyanyian',
    minLevel: 26,
    requiredRank: 'Chunin',
    description:
      'Nyanyian misterius di malam hari membuat para penjaga jatuh tertidur dalam genjutsu. Ungkap sumber ilusinya.',
    backdrop: 'forest',
    enemies: [
      { name: 'Kunoichi Ilusi Bayangan', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Ninja Hantu Bertopeng', spriteId: 'ene_realm_illusion', element: 'air' },
      { name: 'Kunoichi Senja', spriteId: 'ene_12', element: 'petir' },
    ],
    intro: [
      npc('Michi', 'Kepala Perawat Desa', '[playername], beberapa shinobi ditemukan pingsan tanpa luka—mereka hanya ingat mendengar nyanyian aneh di hutan.'),
      npc('Michi', 'Kepala Perawat Desa', 'Itu pasti ulah Ninja Hantu pengguna genjutsu suara! Fokuskan cakramu dan patahkan ilusi mereka!'),
    ],
    outro: [
      npc('Michi', 'Kepala Perawat Desa', 'Ilusi nyanyian telah lenyap dan semua penjaga yang pingsan sudah sadar kembali. Luar biasa, [playername]!'),
    ],
  },
  {
    id: 'm_b46',
    missionCode: 'M-46',
    rank: 'B',
    arcName: 'Perang Perbatasan',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Perang Samurai di Perbatasan Timur',
    minLevel: 27,
    requiredRank: 'Chunin',
    description:
      'Pasukan samurai pemberontak mencoba mengambil alih benteng perbatasan timur. Pertahankan garis depan!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Panglima Samurai Merah', spriteId: 'ene_07', element: 'api', role: 'tank' },
      { name: 'Ronin Pedang Angin', spriteId: 'ene_08', element: 'angin', role: 'fast' },
      { name: 'Ksatria Zirah Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], klan samurai pemberontak mengerahkan pasukan besar ke benteng perbatasan timur!'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Jangan biarkan mereka menembus pertahanan kita!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Benteng timur tetap berdiri kokoh! Semangat juangmu menginspirasi seluruh prajurit di perbatasan.'),
    ],
  },
  {
    id: 'm_b47',
    missionCode: 'M-47',
    rank: 'B',
    arcName: 'Ancaman Hutan Gelap',
    clientName: 'Michi',
    clientRole: 'Kepala Perawat Desa',
    title: 'Bunga Malam & Komplotan Racun',
    minLevel: 28,
    requiredRank: 'Chunin',
    description:
      'Komplotan ninja beracun memanen Bunga Malam terlarang untuk membuat racun massal di jurang selatan.',
    backdrop: 'forest',
    enemies: [
      { name: 'Ahli Racun Biru', spriteId: 'ene_04', element: 'air', role: 'elite' },
      { name: 'Kunoichi Cakar Berbisa', spriteId: 'ene_11', element: 'api' },
      { name: 'Pengintai Bayangan', spriteId: 'ene_05', element: 'angin', role: 'fast' },
    ],
    dropMaterialId: 'mat_sisik_orochi',
    dropChance: 0.44,
    intro: [
      npc('Michi', 'Kepala Perawat Desa', '[playername], Bunga Malam hanya mekar sekali setahun dan sarinya bisa menjadi racun mematikan jika disalahgunakan.'),
      npc('Michi', 'Kepala Perawat Desa', 'Komplotan ninja racun sedang memanennya di jurang selatan. Hentikan mereka sebelum terlambat!'),
    ],
    outro: [
      npc('Michi', 'Kepala Perawat Desa', 'Racun mereka berhasil dimusnahkan sebelum sempat disebarkan. Terima kasih atas ketangkasanmu, [playername]!'),
    ],
  },
  {
    id: 'm_b48',
    missionCode: 'M-48',
    rank: 'B',
    arcName: 'Jaringan Mata-Mata',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Bongkar Markas Pemimpin Mata-Mata',
    minLevel: 28,
    requiredRank: 'Chunin',
    description:
      'Pemimpin jaringan mata-mata yang menyusup ke Desa Api akhirnya terlacak di gudang tua pelabuhan.',
    backdrop: 'arena',
    enemies: [
      { name: 'Pemimpin Mata-Mata', spriteId: 'ene_03', element: 'petir', role: 'boss' },
      { name: 'Agen Sai Kembar', spriteId: 'ene_105', element: 'petir' },
      { name: 'Rogue Daun Pengawal', spriteId: 'ene_110', element: 'angin', role: 'fast' },
    ],
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], kita akhirnya menemukan dalang kebocoran intelijen desa selama ini.'),
      enemyLine('Pemimpin Mata-Mata', 'Cukup cerdik bisa menemukanku di sini... tapi tidak akan kubiarkan kau pulang hidup-hidup!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Jaringan mata-mata telah dilumpuhkan hingga ke akarnya! Desa Api jauh lebih aman sekarang.'),
    ],
  },
  {
    id: 'm_b49',
    missionCode: 'M-49',
    rank: 'B',
    arcName: 'Pertahanan Desa Salju',
    clientName: 'Zuka',
    clientRole: 'Komandan Desa Salju',
    title: 'Serangan Balasan Desa Salju Zuka',
    minLevel: 29,
    requiredRank: 'Chunin',
    description:
      'Bantu Zuka mempertahankan Desa Salju dari pasukan penyerbu yang mengincar kristal salju abadi.',
    backdrop: 'arena',
    enemies: [
      { name: 'Penombak Es Desa Salju', spriteId: 'ene_snow_ninja', element: 'air', role: 'tank' },
      { name: 'Shinobi Badai Salju', spriteId: 'ene_snow_ninja', element: 'air', role: 'fast' },
      { name: 'Kapten Penyerbu Salju', spriteId: 'ene_10', element: 'air', role: 'elite' },
    ],
    dropMaterialId: 'mat_pelat_es_embun',
    dropChance: 0.45,
    intro: [
      npc('Zuka', 'Komandan Desa Salju', '[playername], terima kasih sudah datang menembus badai salju! Musuh mengepung desa kami sejak fajar.'),
      npc('Zuka', 'Komandan Desa Salju', 'Ayo kita usir mereka bersama dan tunjukkan kekuatan aliansi kita!'),
    ],
    outro: [
      npc('Zuka', 'Komandan Desa Salju', 'Desa Salju terselamatkan! Kapan pun Desa Api butuh bantuan, aku dan pasukanku siap membalas budi!'),
    ],
  },
  {
    id: 'm_b50',
    missionCode: 'M-50',
    rank: 'B',
    arcName: 'Pemberontakan Hanjiro',
    clientName: 'Ken',
    clientRole: 'Adik Laki-Laki Hokage',
    title: 'Kebangkitan Pasukan Tengkorak Hidup',
    minLevel: 30,
    requiredRank: 'Chunin',
    description:
      'Jutsu terlarang membangkitkan pasukan tengkorak di pemakaman tua sebagai pengalih perhatian pelarian penjara!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Komandan Tengkorak Hidup', spriteId: 'ene_undead_skeleton', element: 'tanah', role: 'elite' },
      { name: 'Prajurit Tengkorak Katana', spriteId: 'ene_undead_skeleton', element: 'tanah' },
      { name: 'Bayangan Tengkorak', spriteId: 'ene_undead_skeleton', element: 'tanah', role: 'fast' },
    ],
    intro: [
      npc('Ken', 'Adik Laki-Laki Hokage', '[playername], ini bukan bonekaku! Seseorang memakai kinjutsu terlarang untuk membangkitkan pasukan arwah di pemakaman utara!'),
      npc('Ken', 'Adik Laki-Laki Hokage', 'Hancurkan pemanggilnya sebelum kekacauan ini menyebar ke pusat desa!'),
    ],
    outro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Pasukan arwah lenyap... tapi ternyata ini pengalihan! Kriminal buronan Hanjiro baru saja kabur dari penjara!'),
    ],
  },
  {
    id: 'm_b51',
    missionCode: 'M-51',
    rank: 'B',
    arcName: 'Pemberontakan Hanjiro',
    clientName: 'Genzu',
    clientRole: 'Biksu Putih Penjaga Kuil',
    title: 'Pelarian Hanjiro: Pengejaran Hutan',
    minLevel: 31,
    requiredRank: 'Chunin',
    description:
      'Hanjiro kabur bersama pengikut setianya menuju ngarai gelap. Bantu Genzu menghadang barisan belakangnya.',
    backdrop: 'forest',
    enemies: [
      { name: 'Pengikut Hanjiro Sai', spriteId: 'ene_110', element: 'angin', role: 'fast' },
      { name: 'Letnan Pemberontak', spriteId: 'ene_111', element: 'api', role: 'elite' },
    ],
    intro: [
      npc('Genzu', 'Biksu Putih Kuil', '[playername]! Hanjiro melarikan diri ke arah ngarai barat. Kira dan Yuuhi sudah menyusul di depan.'),
      npc('Genzu', 'Biksu Putih Kuil', 'Kita harus menerobos barisan pengikutnya agar tidak kehilangan jejak Hanjiro!'),
    ],
    outro: [
      npc('Genzu', 'Biksu Putih Kuil', 'Jalan terbuka! Kira dan Yuuhi sudah berhasil menyudutkan Hanjiro di puncak tebing!'),
    ],
  },
  {
    id: 'm_b52',
    missionCode: 'M-52',
    rank: 'B',
    arcName: 'Pemberontakan Hanjiro',
    clientName: 'Kira & Yuuhi',
    clientRole: 'Skuad Pengejar Desa',
    title: 'Penyergapan Terakhir Hanjiro',
    minLevel: 32,
    requiredRank: 'Chunin',
    description:
      'Hadapi Hanjiro sang pemberontak legendaris dan pengawal elitnya dalam pertarungan penentuan di puncak ngarai.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Hanjiro sang Pemberontak', spriteId: 'ene_hanjiro', element: 'api', role: 'boss' },
      { name: 'Pengawal Zirah Putih', spriteId: 'ene_03', element: 'petir' },
      { name: 'Kunoichi Bilah Senja', spriteId: 'ene_12', element: 'petir', role: 'fast' },
    ],
    dropMaterialId: 'mat_topeng_shogun',
    dropChance: 0.48,
    intro: [
      npc('Kira & Yuuhi', 'Skuad Pengejar Desa', '[playername], akhirnya kamu tiba! Hanjiro jauh lebih kuat dari yang kami duga!'),
      enemyLine('Hanjiro', 'Kalian pikir segel penjara dan bocah-bocah desa bisa menghentikanku? Rasakan amarahku!'),
    ],
    outro: [
      npc('Kira & Yuuhi', 'Skuad Pengejar Desa', 'Hanjiro akhirnya berhasil diringkus kembali! Hokage Yudai pasti akan merekomendasikanmu untuk Ujian Jounin!'),
    ],
  },

  // =========================================================================
  // 4. MISI RANK A — JOUNIN, KOJIMA & PERANG VADAR (16 MISI · LV 33–47)
  // =========================================================================
  {
    id: 'm_a1',
    missionCode: 'M-53',
    rank: 'A',
    arcName: 'Operasi Jounin',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Serbuan Klan Pedang Kabut',
    minLevel: 33,
    requiredRank: 'Jounin',
    description:
      'Tiga pendekar elit Klan Pedang Kabut memblokade jalur strategis menuju desa. Tembus formasi mereka.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penombak Trisula Elit', spriteId: 'ene_10', element: 'air', role: 'tank' },
      { name: 'Shinobi Racun Kabut', spriteId: 'ene_04', element: 'air' },
      { name: 'Pendekar Zirah Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
    ],
    dropMaterialId: 'mat_sisik_orochi',
    dropChance: 0.5,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Sebagai Jounin baru, [playername], kini kamu memikul tugas paling krusial bagi keselamatan desa.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Klan Pedang Kabut membentangkan kabut tebal di lembah timur. Patahkan blokade mereka!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Kabut telah tersingkap dan jalur timur terbuka kembali. Benar-benar kekuatan seorang Jounin sejati!'),
    ],
  },
  {
    id: 'm_a_benteng',
    missionCode: 'M-54',
    rank: 'A',
    arcName: 'Operasi Jounin',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Benteng Brutal Gada Kembar',
    minLevel: 34,
    requiredRank: 'Jounin',
    description:
      'Benteng batu pemberontak dijaga prajurit gada kembar dan pegulat raksasa berlapis baja. Runtuhkan gerbangnya!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Brute Gada Kembar', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
      { name: 'Kapten Rogue Zirah Hijau', spriteId: 'ene_111', element: 'api', role: 'elite' },
      { name: 'Raja Sumo Palu Kembar', spriteId: 'ene_115', element: 'tanah', role: 'boss' },
    ],
    dropMaterialId: 'mat_pelat_bahu_biru',
    dropChance: 0.5,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], benteng pemberontak di gunung selatan mulai menimbun senjata berat.'),
      enemyLine('Raja Sumo Palu Kembar', 'Bumi akan bergetar di bawah paluku! Maju kalau berani, Jounin!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Benteng Brutal telah runtuh! Prestasi tempurmu kini tersohor hingga ke desa-desa tetangga.'),
    ],
  },
  {
    id: 'm_a2',
    missionCode: 'M-55',
    rank: 'A',
    arcName: 'Operasi Jounin',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Duel Kuil Guntur Kuno',
    minLevel: 35,
    requiredRank: 'Jounin',
    description:
      'Petir tak berhenti menyambar Kuil Guntur Kuno akibat ulah Raksasa Flail Petir yang membangkitkan segel badai.',
    backdrop: 'arena',
    enemies: [
      { name: 'Kunoichi Bilah Senja', spriteId: 'ene_12', element: 'petir', role: 'fast' },
      { name: 'Raksasa Flail Petir', spriteId: 'ene_114', element: 'petir', role: 'boss' },
    ],
    dropMaterialId: 'mat_tanduk_guntur',
    dropChance: 0.48,
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], segel petir di Kuil Guntur Kuno mengalami lonjakan energi ekstrem!'),
      npc('Shin', 'Instruktur Akademi', 'Waspadai hantaman bola petir raksasa yang bisa melumpuhkanmu dalam sekejap!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Badai petir mereda dan langit kembali cerah. Kemampuanmu mengelola pertarungan tingkat tinggi sungguh mengagumkan!'),
    ],
  },
  {
    id: 'm_a3',
    missionCode: 'M-56',
    rank: 'A',
    arcName: 'Gulungan Orochi',
    clientName: 'Ken',
    clientRole: 'Adik Laki-Laki Hokage',
    title: 'Invasi Boneka Mati di Desa',
    minLevel: 36,
    requiredRank: 'Jounin',
    description:
      'Gelombang boneka mati tak dikenal menyerbu gerbang desa secara serentak untuk mencuri Gulungan Orochi!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Boneka Mayat Tempur', spriteId: 'ene_undead_skeleton', element: 'tanah', role: 'tank' },
      { name: 'Boneka Terkutuk Gelap', spriteId: 'ene_undead_skeleton', element: 'tanah' },
      { name: 'Boneka Tanuki Gelap', spriteId: 'ene_102', element: 'angin', role: 'fast' },
    ],
    intro: [
      npc('Ken', 'Adik Laki-Laki Hokage', '[playername]! Ini bukan boneka buatanku—puluhan boneka mati berseragam asing sedang menyerbu alun-alun!'),
      npc('Ken', 'Adik Laki-Laki Hokage', 'Mereka pasti dikendalikan oleh dalang kinjutsu dari luar desa! Hancurkan semuanya!'),
    ],
    outro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Boneka-bonekanya hancur, tapi dua penyusup bernama Kojima dan Tsuki baru saja membawa kabur Gulungan Orochi!'),
    ],
  },
  {
    id: 'm_a4',
    missionCode: 'M-57',
    rank: 'A',
    arcName: 'Gulungan Orochi',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Jejak Kojima & Gulungan Orochi',
    minLevel: 37,
    requiredRank: 'Jounin',
    description:
      'Kejar Kojima yang melarikan diri membawa Gulungan Orochi menuju kawah gunung berapi.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Kojima Pengendali Ular', spriteId: 'ene_kojima_snake', element: 'air', role: 'boss' },
      { name: 'Shinobi Racun Pengawal', spriteId: 'ene_04', element: 'air' },
      { name: 'Kunoichi Cakar Merah', spriteId: 'ene_11', element: 'api', role: 'fast' },
    ],
    dropMaterialId: 'mat_sisik_orochi',
    dropChance: 0.52,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], Gulungan Orochi menyimpan rahasia kebangkitan ular raksasa. Kojima tidak boleh membukanya!'),
      enemyLine('Kojima', 'Heh, anjing penjaga Hokage datang juga? Coba hentikan ritual Orochi jika kau sanggup!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Kojima terluka dan mundur, tetapi Tsuki membawa potongan terakhir segel ke kuil ular!'),
    ],
  },
  {
    id: 'm_a58',
    missionCode: 'M-58',
    rank: 'A',
    arcName: 'Gulungan Orochi',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Penyergapan Tsuki di Kuil Ular',
    minLevel: 38,
    requiredRank: 'Jounin',
    description:
      'Kalahkan Tsuki dan pasukan bayangannya di Kuil Ular untuk merebut kembali Gulungan Orochi sepenuhnya.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Tsuki sang Pengendali', spriteId: 'ene_tsuki', element: 'air', role: 'boss' },
      { name: 'Kunoichi Bayangan Elit', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Kunoichi Bilah Senja', spriteId: 'ene_12', element: 'petir' },
    ],
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], Tsuki sudah merapal mantra pembuka segel di altar Kuil Ular!'),
      enemyLine('Tsuki', 'Gulungan Orochi sudah hampir terbuka. Kalian datang tepat waktu untuk menjadi tumbal pertamanya!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Gulungan Orochi berhasil direbut kembali dan disegel ulang! Desa Api kembali terselamatkan berkat dirimu!'),
    ],
  },
  {
    id: 'm_a59',
    missionCode: 'M-59',
    rank: 'A',
    arcName: 'Aliansi Lima Desa',
    clientName: 'Utusan Desa Petir',
    clientRole: 'Komandan Gunung Raikage',
    title: 'Operasi Gabungan Bandit Gunung Raikage',
    minLevel: 39,
    requiredRank: 'Jounin',
    description:
      'Bantu pasukan Desa Petir menyapu sindikat bandit bersenjata berat di puncak Gunung Raikage.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Brute Gunung Raikage', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
      { name: 'Raksasa Flail Petir', spriteId: 'ene_114', element: 'petir', role: 'boss' },
      { name: 'Samurai Bayaran', spriteId: 'ene_07', element: 'api' },
    ],
    dropMaterialId: 'mat_surai_petir_emas',
    dropChance: 0.48,
    intro: [
      npc('Utusan Desa Petir', 'Komandan Raikage', '[playername], terima kasih atas bantuan cepat dari Desa Api! Bandit gunung ini mencuri persenjataan petir kami.'),
      npc('Utusan Desa Petir', 'Komandan Raikage', 'Mari kita gempur puncak gunung bersama dan akhiri teror mereka!'),
    ],
    outro: [
      npc('Utusan Desa Petir', 'Komandan Raikage', 'Puncak Gunung Raikage bersih! Reputasimu sebagai Jounin Desa Api sungguh bukan isapan jempol!'),
    ],
  },
  {
    id: 'm_a60',
    missionCode: 'M-60',
    rank: 'A',
    arcName: 'Aliansi Lima Desa',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Konspirasi Kabut Desa Air & Hujan',
    minLevel: 40,
    requiredRank: 'Jounin',
    description:
      'Agen rahasia berusaha mengadu domba Desa Air dan Desa Hujan dengan menyamar sebagai shinobi Desa Api.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penombak Penyamar', spriteId: 'ene_10', element: 'air' },
      { name: 'Ahli Racun Penyamar', spriteId: 'ene_04', element: 'air' },
      { name: 'Kapten Adu Domba', spriteId: 'ene_111', element: 'api', role: 'elite' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], seseorang menyamar memakai ikat kepala Desa Api dan menyerang patroli Desa Air!'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Tangkap para penyamar itu hidup-hidup agar kesalahpahaman antar-desa segera berakhir!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Bukti penyamaran sudah diserahkan kepada para Kage. Namun aku curiga ada dalang besar yang sedang menyiapkan perang...'),
    ],
  },
  {
    id: 'm_a61',
    missionCode: 'M-61',
    rank: 'A',
    arcName: 'Aliansi Lima Desa',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Misi Diplomasi Darurat Desa Tanah',
    minLevel: 40,
    requiredRank: 'Jounin',
    description:
      'Banyak ninja tanah terlihat bergerak mencurigakan di hutan perbatasan. Selidiki rencana mereka sebelum perang pecah.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Brute Perbatasan Tanah', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
      { name: 'Raja Sumo Penjaga', spriteId: 'ene_115', element: 'tanah', role: 'boss' },
      { name: 'Komandan Zirah Putih', spriteId: 'ene_03', element: 'petir' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], banyak ninja Desa Tanah hilir mudik di hutan—sepertinya mereka sedang merencanakan sesuatu.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Ikuti pergerakan mereka dan cari tahu siapa yang menghasut perbatasan kita!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Gawat! Mereka semua ternyata dimanipulasi oleh pasukan misterius dari luar desa. Perang besar sebentar lagi meletus!'),
    ],
  },
  {
    id: 'm_a62',
    missionCode: 'M-62',
    rank: 'A',
    arcName: 'Perang Jounin vs Vadar',
    clientName: 'Tokugawa Bishi',
    clientRole: 'Kapten Divisi Intelijen',
    title: 'Perang Jounin: Divisi Intelijen',
    minLevel: 41,
    requiredRank: 'Jounin',
    description:
      'Pasukan musuh misterius mulai menyerang! Bergabunglah dengan Kapten Tokugawa Bishi untuk menggali informasi musuh.',
    backdrop: 'forest',
    enemies: [
      { name: 'Pengintai Pasukan Vadar', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Rogue Pasukan Gelap', spriteId: 'ene_110', element: 'angin' },
      { name: 'Kunoichi Intel Musuh', spriteId: 'ene_12', element: 'petir', role: 'elite' },
    ],
    intro: [
      npc('Tokugawa Bishi', 'Kapten Divisi Intelijen', '[playername], musuh misterius sedang menyerang kita dan perang segera pecah. Kita belum punya cukup informasi tentang kekuatan mereka.'),
      npc('Tokugawa Bishi', 'Kapten Divisi Intelijen', 'Bantu Divisi Intelijen menyergap pengintai mereka dan rebut gulungan sandi tempur mereka!'),
    ],
    outro: [
      npc('Tokugawa Bishi', 'Kapten Divisi Intelijen', 'Data intel berhasil didapat! Jumlah pasukan mereka sangat besar dan bergerak menuju garis depan timur.'),
    ],
  },
  {
    id: 'm_a63',
    missionCode: 'M-63',
    rank: 'A',
    arcName: 'Perang Jounin vs Vadar',
    clientName: 'Michi',
    clientRole: 'Kapten Divisi Medis',
    title: 'Perang Jounin: Konvoi Senjata & Medis',
    minLevel: 42,
    requiredRank: 'Jounin',
    description:
      'Antarkan pasokan senjata dan obat ke garis depan tepat waktu sebelum pasukan kita kehabisan logistik.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penyerbu Konvoi', spriteId: 'ene_06', element: 'api' },
      { name: 'Kapten Penyergap', spriteId: 'ene_111', element: 'api', role: 'elite' },
      { name: 'Shinobi Racun Musuh', spriteId: 'ene_04', element: 'air' },
    ],
    intro: [
      npc('Michi', 'Kapten Divisi Medis', 'Cepat, [playername]! Kita harus mengantarkan pasokan senjata dan obat-obatan ke garis depan tepat waktu!'),
      npc('Michi', 'Kapten Divisi Medis', 'Hati-hati, musuh pasti mengincar konvoi logistik kita di tengah jalan!'),
    ],
    outro: [
      npc('Michi', 'Kapten Divisi Medis', 'Semua senjata dan obat berhasil tiba di tenda garis depan! Pasukan kita kembali bersemangat!'),
    ],
  },
  {
    id: 'm_a64',
    missionCode: 'M-64',
    rank: 'A',
    arcName: 'Perang Jounin vs Vadar',
    clientName: 'Maeda Sanza',
    clientRole: 'Kapten Divisi Serangan Mendadak',
    title: 'Perang Jounin: Divisi Serangan Mendadak',
    minLevel: 43,
    requiredRank: 'Jounin',
    description:
      'Bergerak cepat bersama Maeda Sanza menggempur kamp komandan musuh dan mematahkan formasi Genan.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Komandan Genan', spriteId: 'ene_genan', element: 'petir', role: 'boss' },
      { name: 'Samurai Garis Depan', spriteId: 'ene_07', element: 'api', role: 'tank' },
      { name: 'Kunoichi Penyerbu', spriteId: 'ene_11', element: 'api', role: 'fast' },
    ],
    intro: [
      npc('Maeda Sanza', 'Kapten Serangan Mendadak', '[playername], kita masih belum tahu tujuan utama musuh. Divisi Serangan Mendadak akan menerobos garis depan sekarang!'),
      enemyLine('Komandan Genan', 'Jadi kalian pasukan elit Desa Api? Jangan harap bisa menembus barikadeku!'),
    ],
    outro: [
      npc('Maeda Sanza', 'Kapten Serangan Mendadak', 'Genan tumbang! Namun bala bantuan musuh yang lebih kuat datang dari sayap belakang—kita harus segera melapor ke Kage!'),
    ],
  },
  {
    id: 'm_a65',
    missionCode: 'M-65',
    rank: 'A',
    arcName: 'Perang Jounin vs Vadar',
    clientName: 'Mori Naruhisa',
    clientRole: 'Kapten Divisi Sensor',
    title: 'Perang Jounin: Pertahanan Divisi Sensor',
    minLevel: 44,
    requiredRank: 'Jounin',
    description:
      'Musuh menyelinap menyerang Divisi Sensor dari belakang! Lindungi Mori Naruhisa sambil memanggil bala bantuan.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penyusup Malam Vadar', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Kunoichi Petir Musuh', spriteId: 'ene_12', element: 'petir' },
      { name: 'Raksasa Flail Petir', spriteId: 'ene_114', element: 'petir', role: 'boss' },
    ],
    intro: [
      npc('Mori Naruhisa', 'Kapten Divisi Sensor', '[playername]! Musuh menyelinap dan menyerang kami dari belakang! Divisi Sensor tidak dirancang untuk pertarungan jarak dekat.'),
      npc('Mori Naruhisa', 'Kapten Divisi Sensor', 'Tahan serangan mereka sementara kami mengirim sinyal bantuan ke garis depan!'),
    ],
    outro: [
      npc('Mori Naruhisa', 'Kapten Divisi Sensor', 'Terima kasih, [playername]! Radar sensor kami akhirnya mendeteksi pemimpin asli mereka: sepupu Hokage Yudai sendiri—Vadar!'),
    ],
  },
  {
    id: 'm_a66',
    missionCode: 'M-66',
    rank: 'A',
    arcName: 'Perang Jounin vs Vadar',
    clientName: 'Uesugi Tatsutora',
    clientRole: 'Kapten Divisi Serangan Berat',
    title: 'Perang Jounin: Divisi Serangan Berat',
    minLevel: 45,
    requiredRank: 'Jounin',
    description:
      'Maju di garis depan bersama Kapten Uesugi Tatsutora menghancurkan benteng baja pasukan Vadar.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Brute Zirah Vadar', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
      { name: 'Raksasa Palu Perang', spriteId: 'ene_115', element: 'tanah', role: 'boss' },
      { name: 'Kapten Elit Vadar', spriteId: 'ene_111', element: 'api', role: 'elite' },
    ],
    dropMaterialId: 'mat_mahkota_urat_bumi',
    dropChance: 0.5,
    intro: [
      npc('Uesugi Tatsutora', 'Kapten Serangan Berat', '[playername], rakyat terlalu lama menderita karena perang ini. Aku ingin mengakhirinya secepat mungkin!'),
      npc('Uesugi Tatsutora', 'Kapten Serangan Berat', 'Ayo kita hancurkan gerbang terakhir pasukan Vadar dengan seluruh kekuatan kita!'),
    ],
    outro: [
      npc('Uesugi Tatsutora', 'Kapten Serangan Berat', 'Pertahanan terakhir musuh hancur! Jalan menuju puncak altar tempat Vadar menunggu telah terbuka!'),
    ],
  },
  {
    id: 'm_a67',
    missionCode: 'M-67',
    rank: 'A',
    arcName: 'Perang Jounin vs Vadar',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Serangan Malam Topeng Banteng Vadar',
    minLevel: 46,
    requiredRank: 'Jounin',
    description:
      'Pasukan bertopeng banteng milik Vadar menyergap kamp malam Desa Api. Patahkan serangan mendadak mereka!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Jenderal Topeng Banteng', spriteId: 'ene_bull_general', element: 'tanah', role: 'boss' },
      { name: 'Raksasa Petir Vadar', spriteId: 'ene_114', element: 'petir', role: 'elite' },
      { name: 'Pemanggil Segel Vadar', spriteId: 'ene_100', element: 'api' },
    ],
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Dia pasti sepupuku, Vadar... sejak kecil bakatnya luar biasa dan impiannya selalu ingin menjadi Kage.'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Pasukan Topeng Bantengnya menyerang malam ini! Bertahanlah bersama aku, [playername]!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Pasukan Topeng Banteng berhasil dipatahkan. Sekarang tidak ada jalan mundur—kita harus menghentikan Vadar secara langsung!'),
    ],
  },
  {
    id: 'm_a68',
    missionCode: 'M-68',
    rank: 'A',
    arcName: 'Perang Jounin vs Vadar',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Kinjutsu Penyatuan Roh: Duel Vadar',
    minLevel: 47,
    requiredRank: 'Jounin',
    description:
      'Vadar membangkitkan Kinjutsu Penyatuan Roh! Bertahanlah dan kalahkan Vadar hingga segel Hokage Yudai selesai!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Vadar (Penyatuan Roh)', spriteId: 'ene_vadar_spirit', element: 'api', role: 'boss' },
      { name: 'Roh Petir Terikat', spriteId: 'ene_114', element: 'petir', role: 'elite' },
      { name: 'Bayangan Vadar', spriteId: 'ene_cursed_samurai', element: 'api' },
    ],
    rewardScale: { xp: 1.35, gold: 1.35, tp: 1.4 },
    rewardScrolls: 1,
    dropMaterialId: 'mat_sayap_obsidian_bara',
    dropChance: 0.55,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Vadar! Hentikan semua ini sebelum terlambat! Mengapa kau mempelajari Kinjutsu Penyatuan Roh dan melepaskan kekuatan terlarang ini?!'),
      enemyLine('Vadar', 'Yudai, cukup omong kosongnya! Aku benci desa ini—mari kita akhiri semuanya sekarang juga!'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Segelnya belum selesai, [playername]! Tolong tahan dia sedikit lebih lama!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Segel berhasil mengunci kekuatan Vadar! Perang Jounin Spesial telah berakhir... Desa Api berutang segalanya padamu, [playername]!'),
    ],
  },

  // =========================================================================
  // 5. MISI RANK S — KITAB KINJUTSU, ENAM ALAM & MANTRA (10 MISI · LV 48–65)
  // =========================================================================
  {
    id: 'm_s1',
    missionCode: 'M-69',
    rank: 'S',
    arcName: 'Kitab Rahasia Kinjutsu',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Organisasi Bulan Hitam & Perisai Segel',
    minLevel: 48,
    requiredRank: 'Jounin',
    description:
      'Lindungi Perisai Segel suci dari serbuan Organisasi Bulan Hitam yang mengincar Kitab Rahasia Kinjutsu.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Pemanggil Bulan Hitam', spriteId: 'ene_realm_illusion', element: 'air', role: 'boss' },
      { name: 'Algojo Zirah Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
      { name: 'Kunoichi Darah Bulan', spriteId: 'ene_11', element: 'api', role: 'fast' },
    ],
    dropMaterialId: 'mat_topeng_shogun',
    dropChance: 0.65,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], terima kasih sudah datang melindungi Perisai Segel. Organisasi Bulan Hitam kini mengincar Kitab Rahasia Kinjutsu!'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Mulai dari sini, ujian dan ancaman yang kamu hadapi akan jauh lebih berat. Bersiaplah!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Perisai Segel masih berdiri! Namun musuh baru saja menguji pertahanan kita—kamu harus menjalani latihan Jurus Rahasia!'),
    ],
  },
  {
    id: 'm_s70',
    missionCode: 'M-70',
    rank: 'S',
    arcName: 'Kitab Rahasia Kinjutsu',
    clientName: 'Tetua Penjaga Kitab',
    clientRole: 'Penjaga Kuil Rahasia',
    title: 'Ujian Pertama Kitab Rahasia Kinjutsu',
    minLevel: 50,
    requiredRank: 'Jounin',
    description:
      'Hokage Yudai sibuk mempertahankan desa. Jalani latihan Jurus Rahasia tahap pertama di bawah bimbingan Tetua.',
    backdrop: 'arena',
    enemies: [
      { name: 'Penjaga Kuil Api', spriteId: 'ene_111', element: 'api', role: 'elite' },
      { name: 'Penjaga Kuil Petir', spriteId: 'ene_114', element: 'petir', role: 'boss' },
      { name: 'Kunoichi Penjaga', spriteId: 'ene_12', element: 'petir', role: 'fast' },
    ],
    intro: [
      npc('Tetua Penjaga Kitab', 'Penjaga Kuil Rahasia', '[playername], aku membawa pesan dari Kage. Beliau sedang sibuk menjaga perbatasan desa sehingga menitipkan pelatihanmu padaku.'),
      npc('Tetua Penjaga Kitab', 'Penjaga Kuil Rahasia', 'Buktikan ketahanan cakramu dengan mengalahkan tiga penjaga bayangan kuil ini!'),
    ],
    outro: [
      npc('Tetua Penjaga Kitab', 'Penjaga Kuil Rahasia', 'Selamat! Kamu menyelesaikan tahap pertama latihan Kinjutsu. Tidak ada waktu bersantai—masih ada ancaman di luar sana!'),
    ],
  },
  {
    id: 'm_s71',
    missionCode: 'M-71',
    rank: 'S',
    arcName: 'Kitab Rahasia Kinjutsu',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Serbuan Pencuri Kitab Terlarang',
    minLevel: 52,
    requiredRank: 'Jounin',
    description:
      'Sosok misterius menerobos ruang pelatihan dan menuntut Kitab Rahasia Kinjutsu dengan ancaman kekerasan!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Utusan Enam Alam', spriteId: 'ene_realm_illusion', element: 'air', role: 'boss' },
      { name: 'Pembunuh Bayangan', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Kunoichi Cakar Merah', spriteId: 'ene_11', element: 'api', role: 'elite' },
    ],
    intro: [
      enemyLine('Utusan Enam Alam', 'Dengar baik-baik! Serahkan Kitab Rahasia Kinjutsu itu jika kau tidak ingin warga desa terluka!'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Jangan biarkan mereka menyentuh kitab itu sedikit pun, [playername]!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Kita berhasil mengusir mereka untuk sementara, tapi mereka hanya pion dari kekuatan besar bernama Enam Alam!'),
    ],
  },
  {
    id: 'm_s72',
    missionCode: 'M-72',
    rank: 'S',
    arcName: 'Kitab Rahasia Kinjutsu',
    clientName: 'Tetua Penjaga Kitab',
    clientRole: 'Penjaga Kuil Rahasia',
    title: 'Ujian Akhir Jurus Rahasia',
    minLevel: 54,
    requiredRank: 'Jounin',
    description:
      'Ujian puncak pelatihan Jurus Rahasia—kerahkan seluruh teknik dan elemen yang telah kamu pelajari.',
    backdrop: 'arena',
    enemies: [
      { name: 'Avatar Pedang Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
      { name: 'Avatar Guntur', spriteId: 'ene_114', element: 'petir', role: 'boss' },
      { name: 'Avatar Gunung', spriteId: 'ene_115', element: 'tanah', role: 'tank' },
    ],
    rewardScrolls: 1,
    intro: [
      npc('Tetua Penjaga Kitab', 'Penjaga Kuil Rahasia', 'Dengarkan baik-baik, [playername]! Ini adalah ujian akhir Jurus Rahasia. Gunakan seluruh ilmu yang sudah kamu latih!'),
      npc('Tetua Penjaga Kitab', 'Penjaga Kuil Rahasia', 'Jika kamu lulus ujian ini, kamu akan mampu menandingi para penguasa Enam Alam!'),
    ],
    outro: [
      npc('Tetua Penjaga Kitab', 'Penjaga Kuil Rahasia', 'Luar biasa! Kamu resmi menamatkan latihan Kitab Rahasia. Sekarang bergegaslah—Enam Alam telah mulai menyerang desa!'),
    ],
  },
  {
    id: 'm_s73',
    missionCode: 'M-73',
    rank: 'S',
    arcName: 'Enam Alam & Mantra',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Invasi Alam Hewan (Animal Realm)',
    minLevel: 56,
    requiredRank: 'Jounin',
    description:
      'Penguasa Alam Hewan melepaskan gerombolan raksasa di distrik selatan desa. Lindungi warga yang terjebak!',
    backdrop: 'forest',
    enemies: [
      { name: 'Alfa Buas Alam Hewan', spriteId: 'ene_dire_wolf', element: 'angin', role: 'boss' },
      { name: 'Serigala Panggilan', spriteId: 'ene_dire_wolf', element: 'angin', role: 'tank' },
      { name: 'Tanuki Kloning Raksasa', spriteId: 'ene_102', element: 'angin', role: 'fast' },
    ],
    dropMaterialId: 'mat_mahkota_urat_bumi',
    dropChance: 0.58,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Warga berteriak meminta tolong di distrik selatan! Mundurlah semua—[playername] dan aku akan menghadapi monster panggilan ini!'),
      enemyLine('Penguasa Alam Hewan', 'Tampaknya kalian harus menumbangkan pasukan buasku lebih dulu!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Alam Hewan berhasil dipatahkan! Tapi asap hitam mengepul dari distrik barat—kita harus segera bergerak!'),
    ],
  },
  {
    id: 'm_s74',
    missionCode: 'M-74',
    rank: 'S',
    arcName: 'Enam Alam & Mantra',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Labirin Alam Ilusi (Illusion Realm)',
    minLevel: 58,
    requiredRank: 'Jounin',
    description:
      'Distrik barat luluh lantak diselimuti aura tak manusiawi. Waspadai jebakan penyamaran penguasa Alam Ilusi!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Penguasa Alam Ilusi', spriteId: 'ene_realm_illusion', element: 'air', role: 'boss' },
      { name: 'Bayangan Tipuan', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Roh Topeng Ilusi', spriteId: 'ene_tsuki', element: 'air', role: 'elite' },
    ],
    intro: [
      npc('Shin', 'Instruktur Akademi', 'Sial, kita terlambat—mereka sudah menghancurkan distrik ini! Tunggu, [playername]... sosok yang minta tolong itu bukan aura manusia!'),
      enemyLine('Penguasa Alam Ilusi', 'Hahaha! Terjebak dalam ilusiku? Mata kalian tidak bisa membedakan mana yang nyata!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Kabut ilusi pecah berkeping-keping! Penguasa Alam Ilusi tumbang di tanganmu, [playername]!'),
    ],
  },
  {
    id: 'm_s75',
    missionCode: 'M-75',
    rank: 'S',
    arcName: 'Enam Alam & Mantra',
    clientName: 'Genzu',
    clientRole: 'Biksu Putih Penjaga Kuil',
    title: 'Benteng Alam Pertahanan Mutlak',
    minLevel: 59,
    requiredRank: 'Jounin',
    description:
      'Para shinobi desa kewalahan karena jurus biasa seolah tak mempan menembus zirah Alam Pertahanan. Temukan celahnya!',
    backdrop: 'arena',
    enemies: [
      { name: 'Titan Alam Pertahanan', spriteId: 'ene_realm_defense', element: 'tanah', role: 'boss' },
      { name: 'Brute Pelindung Baja', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
      { name: 'Samurai Zirah Mutlak', spriteId: 'ene_cursed_samurai', element: 'api', role: 'tank' },
    ],
    intro: [
      npc('Genzu', 'Biksu Putih Kuil', '[playername], bertahanlah! Pasukan kita kehabisan napas—serangan biasa seolah tak mampu menembus pertahanan raksasa itu!'),
      npc('Genzu', 'Biksu Putih Kuil', 'Gunakan jurus terkuatmu dan hancurkan perisai hidup Alam Pertahanan!'),
    ],
    outro: [
      npc('Genzu', 'Biksu Putih Kuil', 'Zirah tak tertembus itu akhirnya retak dan hancur! Kamu menyelamatkan seluruh regu pertahanan kita!'),
    ],
  },
  {
    id: 'm_s76',
    missionCode: 'M-76',
    rank: 'S',
    arcName: 'Enam Alam & Mantra',
    clientName: 'Michi',
    clientRole: 'Kepala Perawat Desa',
    title: 'Teror Alam Pengisap Pikiran',
    minLevel: 61,
    requiredRank: 'Jounin',
    description:
      'Penguasa Alam Pikiran mencoba menguras ingatan para shinobi demi menemukan letak Kitab Rahasia Kinjutsu!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Penguasa Alam Pikiran', spriteId: 'ene_realm_illusion', element: 'air', role: 'boss' },
      { name: 'Roh Tengkorak Pengisap', spriteId: 'ene_undead_skeleton', element: 'tanah', role: 'elite' },
      { name: 'Shinobi Racun Mental', spriteId: 'ene_04', element: 'air' },
    ],
    intro: [
      enemyLine('Penguasa Alam Pikiran', 'Akan kukuras pikiran kalian satu per satu sampai tahu di mana Kitab Rahasia Kinjutsu disembunyikan!'),
      npc('Michi', 'Kepala Perawat Desa', '[playername], cepat hentikan dia sebelum ingatan para penjaga habis terkuras!'),
    ],
    outro: [
      npc('Michi', 'Kepala Perawat Desa', 'Tekanan di kepala kami langsung hilang! Lokasi Kitab Rahasia tetap aman untuk saat ini!'),
    ],
  },
  {
    id: 'm_s77',
    missionCode: 'M-77',
    rank: 'S',
    arcName: 'Enam Alam & Mantra',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Menara Iblis Lima Elemen: Alam Deva',
    minLevel: 63,
    requiredRank: 'Jounin',
    description:
      'Hokage Yudai terluka parah saat melindungi Kitab! Hadapi Alam Deva di Menara Iblis demi nasib seluruh desa.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Deva Realm (Penguasa Langit)', spriteId: 'ene_mantra_sixrealms', element: 'petir', role: 'boss' },
      { name: 'Dewa Petir Menara', spriteId: 'ene_114', element: 'petir', role: 'elite' },
      { name: 'Komandan Menara Iblis', spriteId: 'ene_bull_general', element: 'tanah', role: 'elite' },
    ],
    rewardScrolls: 1,
    dropMaterialId: 'mat_sayap_obsidian_bara',
    dropChance: 0.65,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Uhuk... aku gagal menghentikan mereka... mereka merebut gulungannya. Nasib desa kini berada di pundakmu, [playername]!'),
      enemyLine('Deva Realm', 'Hah! Kau berani menantangku di Menara Iblis Lima Elemen?! Rasakan penghakiman Alam Deva!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Kamu benar-benar mengalahkan Deva Realm?! Tapi sosok sejati di balik Enam Alam—Mantra—kini menampakkan diri!'),
    ],
  },
  {
    id: 'm_s78',
    missionCode: 'M-78',
    rank: 'S',
    arcName: 'Enam Alam & Mantra',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Puncak Enam Alam: Bos Legendaris Mantra',
    minLevel: 65,
    requiredRank: 'Jounin',
    description:
      'Pertarungan klimaks melawan Mantra, dalang sejati Enam Alam dan pencuri Kitab Kinjutsu. Selamatkan dunia shinobi!',
    backdrop: 'volcano',
    enemies: [
      { name: 'Mantra (Dalang Enam Alam)', spriteId: 'ene_mantra_sixrealms', element: 'petir', role: 'boss', levelOffset: 2 },
      { name: 'Kloning Ilusi Mantra', spriteId: 'ene_realm_illusion', element: 'air', role: 'boss' },
      { name: 'Kloning Pertahanan Mantra', spriteId: 'ene_realm_defense', element: 'tanah', role: 'boss' },
    ],
    rewardScale: { xp: 1.6, gold: 1.6, tp: 1.8 },
    rewardScrolls: 2,
    dropMaterialId: 'mat_bilah_ekor_magma',
    dropChance: 0.75,
    intro: [
      enemyLine('Mantra', 'Hmm... jadi kau yang mengalahkan Deva Realm dan seluruh kloning bayanganku? Kejutan yang menyenangkan.'),
      enemyLine('Mantra', 'Tapi kau belum melihat kejutan terbaikku! Tunjukkan apakah kau pantas menyandang gelar legenda shinobi, [playername]!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Mantra telah tumbang dan Kitab Rahasia Kinjutsu kembali aman! Namamu, [playername], akan terukir selamanya dalam sejarah Desa Api!'),
    ],
  },

  // =========================================================================
  // 6. LATIHAN TP — GULUNGAN POIN BAKAT (8 MISI · LV 5–50)
  // =========================================================================
  {
    id: 'm_tp1',
    missionCode: 'TP-01',
    rank: 'D',
    category: 'latihan_tp',
    arcName: 'Latihan TP Klasik',
    clientName: 'Ken',
    clientRole: 'Adik Laki-Laki Hokage',
    title: 'Latihan TP: Uji Boneka Tempur Ken',
    minLevel: 5,
    description:
      'Kalahkan boneka tempur khusus racikan Ken untuk mendapatkan Poin Bakat (TP) berlipat bagi pemula.',
    backdrop: 'arena',
    enemies: [
      { name: 'Boneka Jerami Tempur', spriteId: 'ene_116', element: 'tanah', role: 'tank' },
      { name: 'Boneka Tanuki Kloning', spriteId: 'ene_102', element: 'angin' },
    ],
    intro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Hei [playername]! Butuh banyak TP untuk melatih bakat? Coba kalahkan boneka latihan edisi spesialku ini!'),
    ],
    outro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Mantap! Ambil bonus TP ini—semakin kuat bakatmu, semakin hebat jurus-jurusmu!'),
    ],
  },
  {
    id: 'm_tp2',
    missionCode: 'TP-02',
    rank: 'C',
    category: 'latihan_tp',
    arcName: 'Latihan TP Klasik',
    clientName: 'Shin',
    clientRole: 'Instruktur Akademi',
    title: 'Latihan TP: Sparring Senjata Rahasia',
    minLevel: 10,
    description:
      'Latih tanding tiga lawan sekaligus bersama murid senior akademi untuk menimba TP dengan cepat.',
    backdrop: 'arena',
    enemies: [
      { name: 'Genin Shuriken Raksasa', spriteId: 'ene_103', element: 'angin' },
      { name: 'Kunoichi Kunai Biru', spriteId: 'ene_104', element: 'air' },
      { name: 'Shinobi Sai Kembar', spriteId: 'ene_105', element: 'petir', role: 'fast' },
    ],
    intro: [
      npc('Shin', 'Instruktur Akademi', '[playername], latihan senjata berkelompok adalah cara tercepat mempertajam naluri tempur dan mengumpulkan TP!'),
    ],
    outro: [
      npc('Shin', 'Instruktur Akademi', 'Refleksmu makin terasah! Gunakan TP yang kamu peroleh di Balai Bakat Desa.'),
    ],
  },
  {
    id: 'm_tp3',
    missionCode: 'TP-03',
    rank: 'C',
    category: 'latihan_tp',
    arcName: 'Latihan TP Klasik',
    clientName: 'Genzu',
    clientRole: 'Biksu Putih Penjaga Kuil',
    title: 'Latihan TP: Uji Stamina Hutan Bambu',
    minLevel: 16,
    description:
      'Latihan ketahanan cakra melawan pengembara hutan demi membuka potensi bakat terpendam.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penyamun Cakar Latih', spriteId: 'ene_06', element: 'api' },
      { name: 'Ronin Hutan Bambu', spriteId: 'ene_08', element: 'angin', role: 'fast' },
      { name: 'Pembunuh Cokelat', spriteId: 'ene_109', element: 'tanah' },
    ],
    intro: [
      npc('Genzu', 'Biksu Putih Kuil', '[playername], kekuatan sejati lahir dari ketenangan pikiran di tengah kepungan lawan. Mulailah latihan TP-mu!'),
    ],
    outro: [
      npc('Genzu', 'Biksu Putih Kuil', 'Aliran cakramu kini jauh lebih stabil. Terimalah imbalan TP hasil kerja kerasmu!'),
    ],
  },
  {
    id: 'm_tp4',
    missionCode: 'TP-04',
    rank: 'B',
    category: 'latihan_tp',
    arcName: 'Gulungan Rahasia TP',
    clientName: 'Tetua Akademi',
    clientRole: 'Penguji Gulungan TP',
    title: 'Gulungan Rahasia TP I: Uji Tiga Elemen',
    minLevel: 22,
    description:
      'Adaptasi langsung misi Gulungan TP klasik: hadapi trio elemen Api, Air, dan Petir untuk panen TP besar.',
    backdrop: 'arena',
    enemies: [
      { name: 'Penguji Elemen Api', spriteId: 'ene_09', element: 'api' },
      { name: 'Penguji Elemen Air', spriteId: 'ene_10', element: 'air', role: 'tank' },
      { name: 'Penguji Elemen Petir', spriteId: 'ene_12', element: 'petir', role: 'fast' },
    ],
    intro: [
      npc('Tetua Akademi', 'Penguji Gulungan TP', 'Selamat datang di Gulungan Rahasia TP tahap pertama, [playername]! Taklukkan harmoni tiga elemen untuk meraih TP besar!'),
    ],
    outro: [
      npc('Tetua Akademi', 'Penguji Gulungan TP', 'Luar biasa! Poin Bakatmu bertambah pesat—lanjutkan ke Gulungan TP berikutnya jika sudah siap!'),
    ],
  },
  {
    id: 'm_tp5',
    missionCode: 'TP-05',
    rank: 'B',
    category: 'latihan_tp',
    arcName: 'Gulungan Rahasia TP',
    clientName: 'Tetua Akademi',
    clientRole: 'Penguji Gulungan TP',
    title: 'Gulungan Rahasia TP II: Penempaan Cakra',
    minLevel: 28,
    description:
      'Uji pengendalian status racun, bara, dan kecepatan tinggi bersama para instruktur elit desa.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Instruktur Zirah Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
      { name: 'Instruktur Kabut Biru', spriteId: 'ene_04', element: 'air' },
      { name: 'Instruktur Cakar Merah', spriteId: 'ene_11', element: 'api', role: 'fast' },
    ],
    intro: [
      npc('Tetua Akademi', 'Penguji Gulungan TP', 'Di Gulungan TP tahap kedua ini, para instruktur tidak akan menahan diri. Tunjukkan tekadmu, [playername]!'),
    ],
    outro: [
      npc('Tetua Akademi', 'Penguji Gulungan TP', 'Penguasaan cakramu meningkat tajam! Nikmati hasil panen TP dari latihan ini!'),
    ],
  },
  {
    id: 'm_tp6',
    missionCode: 'TP-06',
    rank: 'A',
    category: 'latihan_tp',
    arcName: 'Gulungan Rahasia TP',
    clientName: 'Tetua Akademi',
    clientRole: 'Penguji Gulungan TP',
    title: 'Gulungan Rahasia TP III: Formasi Bayangan',
    minLevel: 35,
    description:
      'Simulasi penyergapan tiga shinobi bayangan berkecepatan tinggi dengan hadiah TP tingkat Jounin.',
    backdrop: 'forest',
    enemies: [
      { name: 'Master Bayangan Hitam', spriteId: 'ene_05', element: 'angin', role: 'fast' },
      { name: 'Master Sai Hijau', spriteId: 'ene_110', element: 'angin', role: 'fast' },
      { name: 'Kapten Bayangan Hijau', spriteId: 'ene_111', element: 'api', role: 'elite' },
    ],
    intro: [
      npc('Tetua Akademi', 'Penguji Gulungan TP', '[playername], Gulungan TP tahap ketiga menguji kemampuanmu membaca serangan kilat dari segala arah!'),
    ],
    outro: [
      npc('Tetua Akademi', 'Penguji Gulungan TP', 'Sempurna! Tidak banyak Jounin yang sanggup menembus Formasi Bayangan secepat kamu.'),
    ],
  },
  {
    id: 'm_tp7',
    missionCode: 'TP-07',
    rank: 'A',
    category: 'latihan_tp',
    arcName: 'Gulungan Rahasia TP',
    clientName: 'Tetua Akademi',
    clientRole: 'Penguji Gulungan TP',
    title: 'Gulungan Rahasia TP IV: Ujian Tiga Raksasa',
    minLevel: 42,
    description:
      'Hadapi tiga petarung raksasa penghancur tanah dan petir dalam ujian fisik dan mental berhadiah TP melimpah.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Raksasa Gada Kembar', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
      { name: 'Raksasa Flail Petir', spriteId: 'ene_114', element: 'petir', role: 'boss' },
      { name: 'Raja Sumo Palu', spriteId: 'ene_115', element: 'tanah', role: 'boss' },
    ],
    intro: [
      npc('Tetua Akademi', 'Penguji Gulungan TP', 'Hanya shinobi terkuat yang sanggup bertahan di Gulungan TP keempat ini. Buktikan daya tahanmu, [playername]!'),
    ],
    outro: [
      npc('Tetua Akademi', 'Penguji Gulungan TP', 'Tiga raksasa tumbang sekaligus! Kamu layak menerima limpahan TP tertinggi akademi!'),
    ],
  },
  {
    id: 'm_tp8',
    missionCode: 'TP-08',
    rank: 'S',
    category: 'latihan_tp',
    arcName: 'Gulungan Rahasia TP',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Puncak Pelatihan TP Kage',
    minLevel: 50,
    description:
      'Latihan puncak langsung di bawah pengawasan Hokage Yudai dengan imbalan TP terbesar di seluruh Balai Misi.',
    backdrop: 'arena',
    enemies: [
      { name: 'Ilusi Segel Kage', spriteId: 'ene_kage_illusion', element: 'api', role: 'boss' },
      { name: 'Avatar Halilintar', spriteId: 'ene_genan', element: 'petir', role: 'elite' },
      { name: 'Avatar Pedang Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
    ],
    rewardScale: { tp: 1.25 },
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], jika kamu ingin menyempurnakan seluruh bakat dan garis darahmu, kalahkan simulasi puncak Kage ini!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Luar biasa, [playername]! Bakatmu kini telah mencapai tingkat legendaris!'),
    ],
  },

  // =========================================================================
  // 7. MISI HARIAN TEMPUR — BONUS PERDANA +50% TIAP HARI (6 MISI · LV 3–40)
  // =========================================================================
  {
    id: 'm_day1',
    missionCode: 'HR-01',
    rank: 'D',
    category: 'harian',
    arcName: 'Kontrak Harian Desa',
    clientName: 'Yuna',
    clientRole: 'Koki Kedai Ramen',
    title: 'Harian: Antar Ramen Hangat Yuna',
    minLevel: 3,
    description:
      'Bantu Yuna mengantarkan pesanan ramen harian sebelum kuahnya dingin—usir bandit yang mencoba mencurinya!',
    backdrop: 'forest',
    enemies: [
      { name: 'Pencuri Ramen', spriteId: 'ene_108', element: 'angin', role: 'fast' },
      { name: 'Preman Lapar', spriteId: 'ene_112', element: 'tanah' },
    ],
    intro: [
      npc('Yuna', 'Koki Kedai Ramen', 'Pagi, [playername]! Pesanan ramen hari ini membludak! Tolong bantu antar mangkuk ini sebelum dingin, ya!'),
    ],
    outro: [
      npc('Yuna', 'Koki Kedai Ramen', 'Tepat waktu dan masih mengepul hangat! Terima kasih, [playername], ini upah harian dan bonus dariku!'),
    ],
  },
  {
    id: 'm_day2',
    missionCode: 'HR-02',
    rank: 'C',
    category: 'harian',
    arcName: 'Kontrak Harian Desa',
    clientName: 'Kinta',
    clientRole: 'Pemuda Desa Api',
    title: 'Harian: Mawar Kinta untuk Aoi',
    minLevel: 8,
    description:
      'Kinta ingin memetik mawar langka di tepi hutan untuk Aoi, tetapi kawanan bandit selalu menghadang jalannya.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penyamun Cakar Hutan', spriteId: 'ene_06', element: 'api' },
      { name: 'Bandit Gada Api', spriteId: 'ene_02', element: 'api' },
    ],
    intro: [
      npc('Kinta', 'Pemuda Desa Api', 'Ssst, [playername]! Aku mau memetik mawar terindah untuk Aoi, tapi bukit bunganya dijaga bandit galak. Bantu aku dong!'),
    ],
    outro: [
      npc('Kinta', 'Pemuda Desa Api', 'Mawarnya masih segar sempurna! Terima kasih banyak, [playername], semoga Aoi menyukainya!'),
    ],
  },
  {
    id: 'm_day3',
    missionCode: 'HR-03',
    rank: 'C',
    category: 'harian',
    arcName: 'Kontrak Harian Desa',
    clientName: 'Kusuma',
    clientRole: 'Pemilik Toko Desa',
    title: 'Harian: Bersihkan Gorong-Gorong Desa',
    minLevel: 14,
    description:
      'Terowongan bawah tanah desa kembali dipenuhi tikus pengganggu dan penyusup kecil. Bantu bersihkan hari ini!',
    backdrop: 'arena',
    enemies: [
      { name: 'Pengintai Gorong-Gorong', spriteId: 'ene_108', element: 'angin', role: 'fast' },
      { name: 'Boneka Tanuki Liar', spriteId: 'ene_102', element: 'angin' },
      { name: 'Penyamun Bawah Tanah', spriteId: 'ene_112', element: 'tanah' },
    ],
    intro: [
      npc('Kusuma', 'Pemilik Toko Desa', '[playername], aku baru mulai membersihkan gorong-gorong desa dari pengganggu, tapi jumlah mereka terlalu banyak. Maukah kamu membantuku?'),
    ],
    outro: [
      npc('Kusuma', 'Pemilik Toko Desa', 'Gorong-gorong kembali bersih dan gudang makananku aman! Terima kasih sudah turun tangan hari ini!'),
    ],
  },
  {
    id: 'm_day4',
    missionCode: 'HR-04',
    rank: 'B',
    category: 'harian',
    arcName: 'Kontrak Harian Desa',
    clientName: 'Ken',
    clientRole: 'Adik Laki-Laki Hokage',
    title: 'Harian: Uji Tempur Boneka Brute Ken',
    minLevel: 20,
    description:
      'Bantu Ken menguji ketahanan Boneka Brute generasi terbarunya dalam sesi kalibrasi harian.',
    backdrop: 'arena',
    enemies: [
      { name: 'Boneka Jerami Berat', spriteId: 'ene_116', element: 'tanah', role: 'tank' },
      { name: 'Brute Gada Latih', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
    ],
    intro: [
      npc('Ken', 'Adik Laki-Laki Hokage', '[playername], pas banget kamu datang! Aku butuh petarung handal untuk mengetes kalibrasi Boneka Brute hari ini!'),
    ],
    outro: [
      npc('Ken', 'Adik Laki-Laki Hokage', 'Data pengujiannya keren banget! Ini upah harianmu—datang lagi besok untuk tes berikutnya!'),
    ],
  },
  {
    id: 'm_day5',
    missionCode: 'HR-05',
    rank: 'B',
    category: 'harian',
    arcName: 'Kontrak Harian Desa',
    clientName: 'Kenta',
    clientRole: 'Pandai Besi Desa Api',
    title: 'Harian: Pengawalan Logistik Tambang',
    minLevel: 30,
    description:
      'Kawal kereta bijih harian dari tambang gunung menuju bengkel Kenta di tengah serangan samurai liar.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Samurai Penghadang', spriteId: 'ene_07', element: 'api', role: 'tank' },
      { name: 'Perampok Gunung', spriteId: 'ene_107', element: 'tanah' },
      { name: 'Kapten Bandit Tambang', spriteId: 'ene_111', element: 'api', role: 'elite' },
    ],
    dropMaterialId: 'mat_besi_ginkotsu',
    dropChance: 0.45,
    intro: [
      npc('Kenta', 'Pandai Besi Desa Api', '[playername], kiriman bijih harian kita selalu jadi incaran perampok di tikungan gunung. Kawal kereta ini sampai bengkel!'),
    ],
    outro: [
      npc('Kenta', 'Pandai Besi Desa Api', 'Logistik tambang tiba tanpa kurang satu batu pun! Kerja keras harianmu sangat berarti bagi desa!'),
    ],
  },
  {
    id: 'm_day6',
    missionCode: 'HR-06',
    rank: 'A',
    category: 'harian',
    arcName: 'Kontrak Harian Desa',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Harian: Patroli Perbatasan Lima Desa',
    minLevel: 40,
    description:
      'Patroli keamanan harian tingkat elit di persimpangan Lima Desa untuk menghalau penyusup berbahaya.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Jounin Liar Putih', spriteId: 'ene_03', element: 'petir', role: 'elite' },
      { name: 'Kunoichi Bilah Senja', spriteId: 'ene_12', element: 'petir', role: 'fast' },
      { name: 'Raksasa Flail Petir', spriteId: 'ene_114', element: 'petir', role: 'boss' },
    ],
    dropMaterialId: 'mat_tanduk_guntur',
    dropChance: 0.5,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', '[playername], persimpangan Lima Desa selalu rawan penyusup kuat. Lakukan patroli harianmu dan pastikan perbatasan tetap tenang!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Perbatasan aman terkendali hari ini! Terima kasih atas dedikasi harianmu, [playername].'),
    ],
  },

  // =========================================================================
  // 8. EVENT SPESIAL MUSIMAN KLASIK NINJA SAGA (8 MISI · LV 5–45)
  // =========================================================================
  {
    id: 'm_ev1',
    missionCode: 'EV-01',
    rank: 'D',
    category: 'event_spesial',
    arcName: 'Event Musiman Desa',
    clientName: 'Yuna',
    clientRole: 'Panitia Festival Hanami',
    title: 'Event: Festival Bunga Sakura Hanami',
    minLevel: 5,
    description:
      'Bunga sakura sedang mekar penuh! Usir kawanan tanuki jahil yang mencuri bekal piknik warga di taman Hanami.',
    backdrop: 'forest',
    enemies: [
      { name: 'Tanuki Pencuri Bekal', spriteId: 'ene_102', element: 'angin', role: 'fast' },
      { name: 'Kunoichi Jahil Festival', spriteId: 'ene_104', element: 'air' },
    ],
    intro: [
      npc('Yuna', 'Panitia Festival Hanami', 'Selamat merayakan Festival Hanami, [playername]! Sayangnya para pengacau mencuri kotak bento dan dango warga di bawah pohon sakura!'),
      npc('Yuna', 'Panitia Festival Hanami', 'Tolong usir mereka dengan lembut agar piknik bunga sakura kembali meriah!'),
    ],
    outro: [
      npc('Yuna', 'Panitia Festival Hanami', 'Hore! Bekal Hanami kembali aman dan semua orang bisa menikmati kelopak sakura sambil bersantap!'),
    ],
  },
  {
    id: 'm_ev2',
    missionCode: 'EV-02',
    rank: 'C',
    category: 'event_spesial',
    arcName: 'Event Musiman Desa',
    clientName: 'Mai',
    clientRole: 'Panitia Hari Valentine',
    title: 'Event: Misi Cokelat Hari Valentine',
    minLevel: 10,
    description:
      'Sekelompok kunoichi pencemburu merampas keranjang cokelat Valentine warga desa! Rebut kembali sebelum sore.',
    backdrop: 'arena',
    enemies: [
      { name: 'Kunoichi Pencuri Cokelat', spriteId: 'ene_09', element: 'api' },
      { name: 'Kunoichi Bayangan Cemburu', spriteId: 'ene_05', element: 'angin', role: 'fast' },
    ],
    intro: [
      npc('Mai', 'Panitia Hari Valentine', 'Selamat Hari Valentine, [playername]! Kotak cokelat buatan para warga baru saja direbut kunoichi usil di alun-alun!'),
      npc('Mai', 'Panitia Hari Valentine', 'Ayo rebut kembali cokelatnya agar suasana Valentine desa tetap manis!'),
    ],
    outro: [
      npc('Mai', 'Panitia Hari Valentine', 'Semua cokelat Valentine berhasil diselamatkan! Ini hadiah spesial Valentine untukmu, [playername]!'),
    ],
  },
  {
    id: 'm_ev3',
    missionCode: 'EV-03',
    rank: 'C',
    category: 'event_spesial',
    arcName: 'Event Musiman Desa',
    clientName: 'Aiko',
    clientRole: 'Panitia Paskah Desa',
    title: 'Event: Perburuan Telur Paskah Emas',
    minLevel: 14,
    description:
      'Telur Paskah Emas berhadiah besar disembunyikan di hutan, namun gerombolan jahil mencoba memborong semuanya.',
    backdrop: 'forest',
    enemies: [
      { name: 'Boneka Tanuki Paskah', spriteId: 'ene_102', element: 'angin' },
      { name: 'Pengintai Telur', spriteId: 'ene_108', element: 'angin', role: 'fast' },
      { name: 'Penyamun Keranjang', spriteId: 'ene_112', element: 'tanah' },
    ],
    intro: [
      npc('Aiko', 'Panitia Paskah Desa', '[playername]! Festival Telur Paskah sudah dimulai, tapi para pengacau mencuri Telur Emas sebelum anak-anak sempat mencarinya!'),
    ],
    outro: [
      npc('Aiko', 'Panitia Paskah Desa', 'Telur Paskah Emas berhasil ditemukan! Anak-anak desa pasti bersorak gembira hari ini!'),
    ],
  },
  {
    id: 'm_ev4',
    missionCode: 'EV-04',
    rank: 'B',
    category: 'event_spesial',
    arcName: 'Event Musiman Desa',
    clientName: 'Michi',
    clientRole: 'Panitia Hari Ibu',
    title: 'Event: Kejutan Karangan Bunga Hari Ibu',
    minLevel: 18,
    description:
      'Kawal kiriman bunga anyelir segar dari pegunungan demi kejutan Hari Ibu bagi seluruh ibu di Desa Api.',
    backdrop: 'forest',
    enemies: [
      { name: 'Penyamun Bukit Bunga', spriteId: 'ene_06', element: 'api' },
      { name: 'Pembunuh Cokelat', spriteId: 'ene_109', element: 'tanah' },
      { name: 'Shinobi Sai Kembar', spriteId: 'ene_105', element: 'petir', role: 'fast' },
    ],
    intro: [
      npc('Michi', 'Panitia Hari Ibu', '[playername], kami menyiapkan karangan bunga anyelir untuk merayakan Hari Ibu, tapi bandit menghadang jalur gunung!'),
      npc('Michi', 'Panitia Hari Ibu', 'Tolong lindungi bunga-bunga ini agar tiba masih segar di desa!'),
    ],
    outro: [
      npc('Michi', 'Panitia Hari Ibu', 'Bunga anyelirnya tiba dengan indah dan harum! Hari Ibu di desa berlangsung hangat berkat bantuanmu!'),
    ],
  },
  {
    id: 'm_ev5',
    missionCode: 'EV-05',
    rank: 'B',
    category: 'event_spesial',
    arcName: 'Event Musiman Desa',
    clientName: 'Chiyo',
    clientRole: 'Pembawa Acara Karnaval',
    title: 'Event: Karnaval Besar Desa Shinobi',
    minLevel: 24,
    description:
      'Arena Karnaval tahunan dibuka! Kalahkan tim bintang tamu karnaval demi memenangkan hadiah panggung utama.',
    backdrop: 'arena',
    enemies: [
      { name: 'Ronin Akrobat Karnaval', spriteId: 'ene_08', element: 'angin', role: 'fast' },
      { name: 'Kunoichi Panggung', spriteId: 'ene_09', element: 'api' },
      { name: 'Brute Panggung Utama', spriteId: 'ene_113', element: 'tanah', role: 'tank' },
    ],
    rewardScrolls: 1,
    intro: [
      npc('Chiyo', 'Pembawa Acara Karnaval', 'Selamat datang di Karnaval Besar Desa Shinobi, [playername]! Buktikan aksimu di panggung utama dan rebut hadiah besarnya!'),
    ],
    outro: [
      npc('Chiyo', 'Pembawa Acara Karnaval', 'Tepuk tangan meriah untuk sang juara panggung karnaval, [playername]! Ini hadiah spesial karnaval untukmu!'),
    ],
  },
  {
    id: 'm_ev6',
    missionCode: 'EV-06',
    rank: 'B',
    category: 'event_spesial',
    arcName: 'Event Musiman Desa',
    clientName: 'Yuna',
    clientRole: 'Koki Jamuan Thanksgiving',
    title: 'Event: Jamuan Kalkun Thanksgiving',
    minLevel: 30,
    description:
      'Yuna menyiapkan makan malam kalkun besar untuk seluruh desa, namun bahan utamanya dibajak perampok rakus!',
    backdrop: 'forest',
    enemies: [
      { name: 'Tanuki Pencuri Jamuan', spriteId: 'ene_102', element: 'angin' },
      { name: 'Perampok Rakus', spriteId: 'ene_107', element: 'tanah' },
      { name: 'Raja Sumo Lapar', spriteId: 'ene_115', element: 'tanah', role: 'boss' },
    ],
    intro: [
      npc('Yuna', 'Koki Jamuan Thanksgiving', '[playername], aku sedang menyiapkan jamuan makan malam kalkun untuk semua orang, tapi aku butuh bantuanmu!'),
      npc('Yuna', 'Koki Jamuan Thanksgiving', 'Kawanan perampok rakus mencoba merampas seluruh persediaan pesta di gudang selatan!'),
    ],
    outro: [
      npc('Yuna', 'Koki Jamuan Thanksgiving', 'Pesta Thanksgiving terselamatkan! Ayo duduk bersama semua warga dan nikmati kalkun panggang hangatnya!'),
    ],
  },
  {
    id: 'm_ev7',
    missionCode: 'EV-07',
    rank: 'A',
    category: 'event_spesial',
    arcName: 'Event Musiman Desa',
    clientName: 'Ken',
    clientRole: 'Pemandu Malam Halloween',
    title: 'Event: Malam Halloween Raja Iblis Labu',
    minLevel: 36,
    description:
      'Malam Halloween tiba! Raja Iblis Labu Malam memimpin pasukan labu sabit menghantui gerbang desa.',
    backdrop: 'volcano',
    enemies: [
      { name: 'Shinobi Labu Sabit', spriteId: 'ene_117', element: 'api', role: 'elite' },
      { name: 'Ninja Labu Bayangan', spriteId: 'ene_118', element: 'angin', role: 'fast' },
      { name: 'Raja Iblis Labu Malam', spriteId: 'ene_119', element: 'api', role: 'boss' },
    ],
    rewardScrolls: 1,
    dropMaterialId: 'mat_jambul_bara',
    dropChance: 0.55,
    intro: [
      npc('Ken', 'Pemandu Malam Halloween', 'Trick or Treat, [playername]! Malam Halloween kali ini benar-benar menyeramkan—Raja Iblis Labu muncul di gerbang desa!'),
      enemyLine('Raja Iblis Labu Malam', 'Hihihi! Serahkan seluruh permen desa atau hadapi hujan labu berapi!'),
    ],
    outro: [
      npc('Ken', 'Pemandu Malam Halloween', 'Raja Iblis Labu kabur ketakutan! Seluruh permen dan hadiah Halloween desa kini jadi milik kita!'),
    ],
  },
  {
    id: 'm_ev8',
    missionCode: 'EV-08',
    rank: 'S',
    category: 'event_spesial',
    arcName: 'Event Musiman Desa',
    clientName: 'Hokage Yudai',
    clientRole: 'Pemimpin Desa Api',
    title: 'Event: Malam Natal Selamatkan Hadiah Sinterklas',
    minLevel: 45,
    description:
      'Kereta hadiah Natal dicegat gerombolan kegelapan di lembah salju. Rebut kembali karung hadiah untuk seluruh anak desa!',
    backdrop: 'arena',
    enemies: [
      { name: 'Raksasa Pencuri Natal', spriteId: 'ene_114', element: 'petir', role: 'elite' },
      { name: 'Penyerbu Salju Natal', spriteId: 'ene_snow_ninja', element: 'air' },
      { name: 'Tuan Kegelapan Musim Dingin', spriteId: 'ene_vadar_spirit', element: 'api', role: 'boss' },
    ],
    rewardScale: { xp: 1.35, gold: 1.4, tp: 1.5 },
    rewardScrolls: 2,
    dropMaterialId: 'mat_kristal_beku_murni',
    dropChance: 0.65,
    intro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Selamat Malam Natal, [playername]! Namun kita punya masalah—gerombolan gelap mencuri seluruh karung hadiah untuk anak-anak desa!'),
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Rebut kembali hadiah-hadiah itu sebelum fajar Natal menyingsing!'),
    ],
    outro: [
      npc('Hokage Yudai', 'Pemimpin Desa Api', 'Karung hadiah kembali utuh tepat saat lonceng Natal berdentang! Selamat Natal dan terima kasih, [playername]!'),
    ],
  },
];

export const CLASSIC_MISSION_CATALOG: MissionDef[] = CLASSIC_MISSION_SPECS.map(buildMission);
