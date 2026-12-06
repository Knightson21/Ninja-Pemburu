import type { MissionDialogueLine, VillageBuildingId } from './types';

export type NpcSheetId = 'sheet1' | 'sheet2' | 'sheet3' | 'sheet4' | 'sheet5' | 'sheet6' | 'sheet7';

export type NpcFaction = 'kage' | 'desa' | 'shinobi' | 'musuh';

export const NPC_PORTRAIT_SHEETS: Record<NpcSheetId, string> = {
  sheet1: '/assets/aistudio/5734e401-8abd-4e01-9a76-26558fb04d0a_5afae11f.png',
  sheet2: '/assets/aistudio/3ef15c74-cfec-4d79-bc4f-fd0d68d8d544_d9cc22bf.png',
  sheet3: '/assets/aistudio/fc0eecca-37b6-4cc6-a260-d192b03b8410_89755109.png',
  sheet4: '/assets/aistudio/de68f0ed-1be1-4b36-8677-0306028e6b45_64046f8b.png',
  sheet5: '/assets/aistudio/5f1a1707-283c-4302-a77b-d4fc599b63df_19871885.png',
  sheet6: '/assets/aistudio/cd2974f1-01b1-49f5-9106-984cbd6068f8_c6d4e103.png',
  sheet7: '/assets/aistudio/55e85670-43d4-47db-95ad-9cca3893846e_223cf588.png',
};

/** Exact geometry of every uploaded Ninja Saga NPC contact sheet (8 columns x 5 rows = 1360x950) */
export const NPC_SHEET_META = {
  sheetWidth: 1360,
  sheetHeight: 950,
  cols: 8,
  rows: 5,
  cellWidth: 170,
  cellHeight: 190,
  /** Clean upper portrait height that excludes the bottom text label strip */
  cleanHeight: 152,
} as const;

export interface NpcPortraitDef {
  id: string;
  name: string;
  sheet: NpcSheetId;
  col: number;
  row: number;
  faction: NpcFaction;
  /** Optional zoom (>1) for full-body cells to frame cleanly as a bust-up portrait */
  zoom?: number;
  /** Optional horizontal pixel shift inside the 170px cell */
  offsetX?: number;
  /** Optional vertical pixel shift inside the clean 152px region */
  offsetY?: number;
  /** Flip horizontally if facing left looks better in dialogue */
  flipX?: boolean;
}

export const NPC_PORTRAITS: Record<string, NpcPortraitDef> = {
  // === DESA SHINOBI CORE NPCs ===
  hokage_yudai: {
    id: 'hokage_yudai',
    name: 'Hokage Yudai',
    sheet: 'sheet1',
    col: 4,
    row: 1,
    faction: 'kage',
    zoom: 1.06,
  },
  yudai_blue: {
    id: 'yudai_blue',
    name: 'Hokage Yudai',
    sheet: 'sheet1',
    col: 1,
    row: 4,
    faction: 'kage',
    zoom: 1.06,
  },
  shin: {
    id: 'shin',
    name: 'Shin',
    sheet: 'sheet1',
    col: 1,
    row: 0,
    faction: 'shinobi',
    zoom: 1.06,
  },
  shin_blue: {
    id: 'shin_blue',
    name: 'Shin',
    sheet: 'sheet2',
    col: 7,
    row: 1,
    faction: 'shinobi',
    zoom: 1.06,
  },
  kenta: {
    id: 'kenta',
    name: 'Kenta',
    sheet: 'sheet1',
    col: 3,
    row: 0,
    faction: 'desa',
    zoom: 1.08,
  },
  mai: {
    id: 'mai',
    name: 'Mai',
    sheet: 'sheet1',
    col: 4,
    row: 0,
    faction: 'desa',
    zoom: 1.08,
  },
  aiko: {
    id: 'aiko',
    name: 'Aiko',
    sheet: 'sheet1',
    col: 5,
    row: 0,
    faction: 'desa',
    zoom: 1.08,
  },
  ken: {
    id: 'ken',
    name: 'Ken',
    sheet: 'sheet1',
    col: 6,
    row: 0,
    faction: 'shinobi',
    zoom: 1.06,
  },
  michi: {
    id: 'michi',
    name: 'Michi',
    sheet: 'sheet1',
    col: 7,
    row: 0,
    faction: 'desa',
    zoom: 1.06,
  },
  yuna: {
    id: 'yuna',
    name: 'Yuna',
    sheet: 'sheet1',
    col: 0,
    row: 1,
    faction: 'desa',
    zoom: 1.08,
  },
  chiyo: {
    id: 'chiyo',
    name: 'Chiyo',
    sheet: 'sheet1',
    col: 1,
    row: 1,
    faction: 'desa',
    zoom: 1.08,
  },
  genzu: {
    id: 'genzu',
    name: 'Genzu',
    sheet: 'sheet1',
    col: 2,
    row: 1,
    faction: 'shinobi',
    zoom: 1.08,
  },
  blackops: {
    id: 'blackops',
    name: 'Black Ops',
    sheet: 'sheet1',
    col: 3,
    row: 1,
    faction: 'shinobi',
    zoom: 1.08,
  },
  mizukage: {
    id: 'mizukage',
    name: 'Utusan Desa Air',
    sheet: 'sheet1',
    col: 4,
    row: 2,
    faction: 'kage',
    zoom: 1.06,
  },
  tsuchikage: {
    id: 'tsuchikage',
    name: 'Ida',
    sheet: 'sheet1',
    col: 6,
    row: 2,
    faction: 'kage',
    zoom: 1.06,
  },
  kazekage: {
    id: 'kazekage',
    name: 'Akina',
    sheet: 'sheet1',
    col: 1,
    row: 3,
    faction: 'kage',
    zoom: 1.55,
    offsetY: -2,
  },
  raikage: {
    id: 'raikage',
    name: 'Utusan Desa Petir',
    sheet: 'sheet3',
    col: 4,
    row: 4,
    faction: 'kage',
    zoom: 1.06,
  },
  kaiza: {
    id: 'kaiza',
    name: 'Kaiza',
    sheet: 'sheet1',
    col: 2,
    row: 3,
    faction: 'desa',
    zoom: 1.55,
    offsetY: -2,
  },
  kusuma: {
    id: 'kusuma',
    name: 'Kusuma',
    sheet: 'sheet1',
    col: 3,
    row: 3,
    faction: 'desa',
    zoom: 1.08,
  },
  rikuto: {
    id: 'rikuto',
    name: 'Rikuto',
    sheet: 'sheet1',
    col: 5,
    row: 3,
    faction: 'desa',
    zoom: 1.08,
  },
  kinta: {
    id: 'kinta',
    name: 'Kinta',
    sheet: 'sheet2',
    col: 1,
    row: 1,
    faction: 'shinobi',
    zoom: 1.08,
  },
  zuka: {
    id: 'zuka',
    name: 'Zuka',
    sheet: 'sheet2',
    col: 4,
    row: 1,
    faction: 'shinobi',
    zoom: 1.08,
  },
  yuuhi: {
    id: 'yuuhi',
    name: 'Kira & Yuuhi',
    sheet: 'sheet4',
    col: 6,
    row: 1,
    faction: 'desa',
    zoom: 1.08,
  },
  heizo: {
    id: 'heizo',
    name: 'Heizo',
    sheet: 'sheet4',
    col: 3,
    row: 2,
    faction: 'shinobi',
    zoom: 1.08,
  },
  tetua_kitab: {
    id: 'tetua_kitab',
    name: 'Tetua Penjaga Kitab',
    sheet: 'sheet3',
    col: 1,
    row: 1,
    faction: 'kage',
    zoom: 1.08,
  },
  tetua_akademi: {
    id: 'tetua_akademi',
    name: 'Tetua Akademi',
    sheet: 'sheet7',
    col: 6,
    row: 4,
    faction: 'kage',
    zoom: 1.15,
  },
  jounin_instructor: {
    id: 'jounin_instructor',
    name: 'Instruktur Jounin',
    sheet: 'sheet7',
    col: 7,
    row: 4,
    faction: 'shinobi',
    zoom: 1.08,
  },
  santa: {
    id: 'santa',
    name: 'Santa',
    sheet: 'sheet2',
    col: 5,
    row: 2,
    faction: 'desa',
    zoom: 1.08,
  },

  // === 5 DIVISION COMMANDERS (WAR ARC) ===
  tokugawa_bishi: {
    id: 'tokugawa_bishi',
    name: 'Tokugawa Bishi',
    sheet: 'sheet5',
    col: 0,
    row: 2,
    faction: 'shinobi',
    zoom: 1.08,
  },
  maeda_sanza: {
    id: 'maeda_sanza',
    name: 'Maeda Sanza',
    sheet: 'sheet5',
    col: 6,
    row: 1,
    faction: 'desa',
    zoom: 1.08,
  },
  mori_naruhisa: {
    id: 'mori_naruhisa',
    name: 'Mori Naruhisa',
    sheet: 'sheet5',
    col: 2,
    row: 2,
    faction: 'shinobi',
    zoom: 1.08,
  },
  uesugi_tatsutora: {
    id: 'uesugi_tatsutora',
    name: 'Uesugi Tatsutora',
    sheet: 'sheet5',
    col: 7,
    row: 1,
    faction: 'kage',
    zoom: 1.08,
  },
  divisi_sergap: {
    id: 'divisi_sergap',
    name: 'Komandan Sergap',
    sheet: 'sheet5',
    col: 3,
    row: 2,
    faction: 'shinobi',
    zoom: 1.08,
  },

  // === STORY VILLAINS, ENEMIES & SIX REALMS BOSSES ===
  vadar_masked: {
    id: 'vadar_masked',
    name: 'Vadar',
    sheet: 'sheet5',
    col: 1,
    row: 2,
    faction: 'musuh',
    zoom: 1.08,
  },
  vadar_awakened: {
    id: 'vadar_awakened',
    name: 'Vadar',
    sheet: 'sheet5',
    col: 0,
    row: 4,
    faction: 'musuh',
    zoom: 1.08,
  },
  kojima: {
    id: 'kojima',
    name: 'Kojima',
    sheet: 'sheet2',
    col: 3,
    row: 1,
    faction: 'musuh',
    zoom: 1.08,
  },
  tsuki: {
    id: 'tsuki',
    name: 'Tsuki',
    sheet: 'sheet4',
    col: 3,
    row: 3,
    faction: 'musuh',
    zoom: 1.55,
    offsetY: -2,
  },
  komandan_genan: {
    id: 'komandan_genan',
    name: 'Komandan Genan',
    sheet: 'sheet4',
    col: 0,
    row: 1,
    faction: 'musuh',
    zoom: 1.12,
  },
  mudo_boss: {
    id: 'mudo_boss',
    name: 'Mudo',
    sheet: 'sheet4',
    col: 1,
    row: 1,
    faction: 'musuh',
    zoom: 1.1,
  },
  mantra_maw: {
    id: 'mantra_maw',
    name: 'Mantra',
    sheet: 'sheet7',
    col: 5,
    row: 0,
    faction: 'musuh',
    zoom: 1.08,
  },
  deva_realm: {
    id: 'deva_realm',
    name: 'Deva Realm',
    sheet: 'sheet7',
    col: 6,
    row: 0,
    faction: 'musuh',
    zoom: 1.08,
  },
  alam_ilusi: {
    id: 'alam_ilusi',
    name: 'Penguasa Alam Ilusi',
    sheet: 'sheet7',
    col: 0,
    row: 1,
    faction: 'musuh',
    zoom: 1.08,
  },
  utusan_enam_alam: {
    id: 'utusan_enam_alam',
    name: 'Utusan Enam Alam',
    sheet: 'sheet7',
    col: 1,
    row: 1,
    faction: 'musuh',
    zoom: 1.08,
  },
  alam_pikiran: {
    id: 'alam_pikiran',
    name: 'Penguasa Alam Pikiran',
    sheet: 'sheet7',
    col: 2,
    row: 1,
    faction: 'musuh',
    zoom: 1.08,
  },
  alam_hewan: {
    id: 'alam_hewan',
    name: 'Penguasa Alam Hewan',
    sheet: 'sheet7',
    col: 3,
    row: 1,
    faction: 'musuh',
    zoom: 1.08,
  },
  horned_villain: {
    id: 'horned_villain',
    name: 'Raja Iblis Malam',
    sheet: 'sheet4',
    col: 1,
    row: 4,
    faction: 'musuh',
    zoom: 1.08,
  },
  sickle_assassin: {
    id: 'sickle_assassin',
    name: 'Pembunuh Bertopeng',
    sheet: 'sheet2',
    col: 3,
    row: 3,
    faction: 'musuh',
    zoom: 1.48,
    offsetY: -2,
  },
  blade_mask_villain: {
    id: 'blade_mask_villain',
    name: 'Pemegang Pedang Kanesada',
    sheet: 'sheet3',
    col: 4,
    row: 0,
    faction: 'musuh',
    zoom: 1.28,
  },
  blond_rogue: {
    id: 'blond_rogue',
    name: 'Pengintai Pemberontak',
    sheet: 'sheet3',
    col: 1,
    row: 2,
    faction: 'musuh',
    zoom: 1.32,
  },
  silver_rogue: {
    id: 'silver_rogue',
    name: 'Tahanan Pelarian',
    sheet: 'sheet3',
    col: 3,
    row: 2,
    faction: 'musuh',
    zoom: 1.32,
  },
  claw_rogue: {
    id: 'claw_rogue',
    name: 'Hanjiro',
    sheet: 'sheet3',
    col: 4,
    row: 2,
    faction: 'musuh',
    zoom: 1.32,
  },
  red_shinobi_rogue: {
    id: 'red_shinobi_rogue',
    name: 'Ninja Berjubah Merah',
    sheet: 'sheet1',
    col: 7,
    row: 1,
    faction: 'musuh',
    zoom: 1.55,
    offsetY: -2,
  },
  black_blade_rogue: {
    id: 'black_blade_rogue',
    name: 'Samurai Penyusup',
    sheet: 'sheet2',
    col: 0,
    row: 4,
    faction: 'musuh',
    zoom: 1.55,
    offsetY: -2,
  },
};

const EXACT_SPEAKER_MAP: Record<string, string> = {
  'hokage yudai': 'hokage_yudai',
  yudai: 'hokage_yudai',
  shin: 'shin',
  kenta: 'kenta',
  mai: 'mai',
  aiko: 'aiko',
  ken: 'ken',
  michi: 'michi',
  yuna: 'yuna',
  chiyo: 'chiyo',
  genzu: 'genzu',
  kaiza: 'kaiza',
  kusuma: 'kusuma',
  rikuto: 'rikuto',
  zuka: 'zuka',
  kinta: 'kinta',
  heizo: 'heizo',
  'kira & yuuhi': 'yuuhi',
  'utusan desa air': 'mizukage',
  'utusan desa petir': 'raikage',
  'tokugawa bishi': 'tokugawa_bishi',
  'maeda sanza': 'maeda_sanza',
  'mori naruhisa': 'mori_naruhisa',
  'uesugi tatsutora': 'uesugi_tatsutora',
  'tetua penjaga kitab': 'tetua_kitab',
  'tetua akademi': 'tetua_akademi',
  vadar: 'vadar_awakened',
  kojima: 'kojima',
  tsuki: 'tsuki',
  hanjiro: 'claw_rogue',
  'komandan genan': 'komandan_genan',
  'utusan enam alam': 'utusan_enam_alam',
  'penguasa alam hewan': 'alam_hewan',
  'penguasa alam ilusi': 'alam_ilusi',
  'penguasa alam pikiran': 'alam_pikiran',
  'deva realm': 'deva_realm',
  mantra: 'mantra_maw',
  'raja iblis labu malam': 'horned_villain',
  'kapten bajak laut': 'tsuchikage',
  'samurai penyusup': 'black_blade_rogue',
  'ninja berjubah merah': 'red_shinobi_rogue',
  'pengintai angin': 'blond_rogue',
  'tahanan pelarian': 'silver_rogue',
  'pemegang kanesada': 'blade_mask_villain',
  'kapten pencuri magatama': 'sickle_assassin',
  'pemimpin mata-mata': 'blackops',
  'raja sumo palu kembar': 'mudo_boss',
};

/**
 * Resolves any NPC client name or mission dialogue speaker to an authentic Ninja Saga portrait.
 */
export function resolveNpcPortrait(
  speakerName: string | undefined,
  tone?: MissionDialogueLine['tone']
): NpcPortraitDef {
  const raw = (speakerName ?? '').trim().toLowerCase();

  if (raw && EXACT_SPEAKER_MAP[raw]) {
    return NPC_PORTRAITS[EXACT_SPEAKER_MAP[raw]];
  }

  // Keyword matching fallback for any variant or dynamic speaker names
  if (raw.includes('yudai') || raw.includes('hokage') || raw.includes('kage')) {
    return NPC_PORTRAITS.hokage_yudai;
  }
  if (raw.includes('vadar')) return NPC_PORTRAITS.vadar_awakened;
  if (raw.includes('mantra')) return NPC_PORTRAITS.mantra_maw;
  if (raw.includes('deva')) return NPC_PORTRAITS.deva_realm;
  if (raw.includes('hewan')) return NPC_PORTRAITS.alam_hewan;
  if (raw.includes('ilusi')) return NPC_PORTRAITS.alam_ilusi;
  if (raw.includes('pikiran')) return NPC_PORTRAITS.alam_pikiran;
  if (raw.includes('enam alam')) return NPC_PORTRAITS.utusan_enam_alam;
  if (raw.includes('kojima') || raw.includes('orochi')) return NPC_PORTRAITS.kojima;
  if (raw.includes('tsuki')) return NPC_PORTRAITS.tsuki;
  if (raw.includes('genan')) return NPC_PORTRAITS.komandan_genan;
  if (raw.includes('hanjiro')) return NPC_PORTRAITS.claw_rogue;
  if (raw.includes('shin')) return NPC_PORTRAITS.shin;
  if (raw.includes('kenta')) return NPC_PORTRAITS.kenta;
  if (raw.includes('mai')) return NPC_PORTRAITS.mai;
  if (raw.includes('aiko')) return NPC_PORTRAITS.aiko;
  if (raw.includes('ken')) return NPC_PORTRAITS.ken;
  if (raw.includes('michi')) return NPC_PORTRAITS.michi;
  if (raw.includes('yuna')) return NPC_PORTRAITS.yuna;
  if (raw.includes('chiyo')) return NPC_PORTRAITS.chiyo;
  if (raw.includes('genzu')) return NPC_PORTRAITS.genzu;
  if (raw.includes('kusuma')) return NPC_PORTRAITS.kusuma;
  if (raw.includes('kaiza')) return NPC_PORTRAITS.kaiza;
  if (raw.includes('rikuto')) return NPC_PORTRAITS.rikuto;
  if (raw.includes('zuka')) return NPC_PORTRAITS.zuka;
  if (raw.includes('kinta')) return NPC_PORTRAITS.kinta;
  if (raw.includes('santa') || raw.includes('natal')) return NPC_PORTRAITS.santa;
  if (raw.includes('tokugawa')) return NPC_PORTRAITS.tokugawa_bishi;
  if (raw.includes('maeda')) return NPC_PORTRAITS.maeda_sanza;
  if (raw.includes('mori')) return NPC_PORTRAITS.mori_naruhisa;
  if (raw.includes('uesugi')) return NPC_PORTRAITS.uesugi_tatsutora;
  if (raw.includes('tetua')) return NPC_PORTRAITS.tetua_kitab;
  if (raw.includes('petir') || raw.includes('raikage')) return NPC_PORTRAITS.raikage;
  if (raw.includes('air') || raw.includes('mizukage')) return NPC_PORTRAITS.mizukage;
  if (raw.includes('angin') || raw.includes('kazekage')) return NPC_PORTRAITS.kazekage;
  if (raw.includes('labu') || raw.includes('iblis')) return NPC_PORTRAITS.horned_villain;

  if (tone === 'enemy') {
    return NPC_PORTRAITS.sickle_assassin;
  }

  return NPC_PORTRAITS.shin;
}

export interface BuildingNpcHost {
  portraitId: string;
  name: string;
  role: string;
  greeting: string;
}

/** Authentic Ninja Saga classic hosts for each Village Building modal */
export const BUILDING_NPC_HOSTS: Partial<Record<VillageBuildingId, BuildingNpcHost>> = {
  misi: {
    portraitId: 'hokage_yudai',
    name: 'Hokage Yudai',
    role: 'Pemimpin Desa Shinobi',
    greeting:
      'Pilih gulungan misi yang sesuai dengan kemampuanmu, Shinobi. Setiap kontrak akan mengasah pengalaman dan kehormatan desa.',
  },
  toko: {
    portraitId: 'mai',
    name: 'Mai',
    role: 'Penjaga Toko Perlengkapan Desa',
    greeting:
      'Selamat datang! Lihat koleksi pakaian, senjata, dan headgear klasik kami — klik barang untuk langsung mencobanya di pratinjau.',
  },
  bengkel: {
    portraitId: 'kenta',
    name: 'Kenta',
    role: 'Pandai Besi Utama Desa',
    greeting:
      'Bawa material buruanmu ke tungku! Aku siap menempa zirah monster, merancang gear kustom, dan memperkuat senjatamu tanpa batas.',
  },
  akademi: {
    portraitId: 'shin',
    name: 'Shin',
    role: 'Instruktur Akademi Jurus',
    greeting:
      'Kuasai elemen dasarmu terlebih dahulu, lalu susun hingga 8 jurus terbaik ke dalam bilah tempur sebelum berangkat misi.',
  },
  ujian: {
    portraitId: 'genzu',
    name: 'Genzu',
    role: 'Penguji Resmi Chunin & Jounin',
    greeting:
      'Ujian kenaikan pangkat bukan sekadar kekuatan mentah — buktikan penguasaan segel tangan, taktik, dan ketahanan mentalmu.',
  },
  kisah: {
    portraitId: 'hokage_yudai',
    name: 'Hokage Yudai',
    role: 'Menara Kage Desa Pemburu',
    greeting:
      'Perjalanan menuju gelar Kage dimulai dari sini. Tuntaskan tiap bab kisah desa hingga sang Naga Badai Merah berhasil ditaklukkan.',
  },
  perburuan: {
    portraitId: 'ken',
    name: 'Ken',
    role: 'Kepala Balai Perburuan',
    greeting:
      'Pecahkan bagian tubuh monster besar untuk membuka peluang drop material langka dan naikkan Hunter Rank milikmu.',
  },
  pet: {
    portraitId: 'aiko',
    name: 'Aiko',
    role: 'Perawat & Pelatih Pet Desa',
    greeting:
      'Rekan Pet yang setia akan selalu menemanimu di medan tempur maupun latihan idle. Rawat dan evolusikan mereka hingga tahap puncak!',
  },
  harian: {
    portraitId: 'michi',
    name: 'Michi',
    role: 'Petugas Harian & Kesehatan Desa',
    greeting:
      'Jangan lupa catat absensi harian, putar Roda Keberuntungan, dan selesaikan kontrak harian untuk bonus melimpah setiap hari.',
  },
  rekrut: {
    portraitId: 'kinta',
    name: 'Kinta',
    role: 'Komandan Pos Rekrutmen Tim',
    greeting:
      'Shinobi bijak tidak selalu bertarung sendirian. Rekrut hingga dua rekan tempur untuk memperkuat formasi misimu.',
  },
};
