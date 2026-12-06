import type {
  AppearanceConfig,
  ArmorStyleType,
  ElementType,
  FaceAccessoryType,
  Gender,
  HeadbandStyle,
  HeadgearType,
} from './types';
import {
  resolveNinjaSagaCostumeId,
  resolveNinjaSagaHairId,
} from './ninjaSagaAssetCatalog';

export interface FaceStyleOption {
  id: number;
  code: string;
  name: string;
  subtitle: string;
}

export interface HairColorOption {
  id: string;
  name: string;
  hex: string;
  /** Optional second color for Kimetsu two-tone ombre tip gradient */
  tipHex?: string;
}

export interface HairStyleOption {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  /** Curated unique color options tailored specifically to this hairstyle */
  palettes: readonly HairColorOption[];
}

export interface SwatchOption {
  hex: string;
  name: string;
}

export interface FaceAccessoryOption {
  id: FaceAccessoryType;
  name: string;
  subtitle: string;
}

export interface HeadbandStyleOption {
  id: HeadbandStyle;
  name: string;
  subtitle: string;
}

export interface HeadgearOption {
  id: HeadgearType;
  name: string;
  subtitle: string;
}

export interface ArmorStyleOption {
  id: ArmorStyleType;
  name: string;
  subtitle: string;
}

/** 8 Pilihan Wajah 3/4 Khusus Shinobi Pria */
export const MALE_FACE_CATALOG: FaceStyleOption[] = [
  { id: 0, code: 'P1', name: 'Tajam Shonen', subtitle: 'Tatapan tegas & percaya diri' },
  { id: 1, code: 'P2', name: 'Dingin Stoik', subtitle: 'Mata menyipit ala elit' },
  { id: 2, code: 'P3', name: 'Ceria Semangat', subtitle: 'Mata cerah & seringai hangat' },
  { id: 3, code: 'P4', name: 'Garang Liar', subtitle: 'Alis menukik & taring berani' },
  { id: 4, code: 'P5', name: 'Tegas Veteran', subtitle: 'Sorot mantap penuh pengalaman' },
  { id: 5, code: 'P6', name: 'Senyum Licik', subtitle: 'Kelopak santai penuh siasat' },
  { id: 6, code: 'P7', name: 'Tatapan Tenang', subtitle: 'Sorot teduh & penuh kendali' },
  { id: 7, code: 'P8', name: 'Misterius Bayangan', subtitle: 'Bayangan ANBU & sorot tajam' },
];

/** 8 Pilihan Wajah 3/4 Khusus Kunoichi Wanita */
export const FEMALE_FACE_CATALOG: FaceStyleOption[] = [
  { id: 0, code: 'W1', name: 'Ceria Berbinar', subtitle: 'Mata bulat berkilau & senyum cerah' },
  { id: 1, code: 'W2', name: 'Anggun Elegan', subtitle: 'Bulu mata lentik & senyum lembut' },
  { id: 2, code: 'W3', name: 'Tajam Tsundere', subtitle: 'Mata kucing menyipit & bibir tegas' },
  { id: 3, code: 'W4', name: 'Lembut Teduh', subtitle: 'Kelopak manis & rona pipi hangat' },
  { id: 4, code: 'W5', name: 'Kunoichi Misterius', subtitle: 'Sorot memikat & tahi lalat manis' },
  { id: 5, code: 'W6', name: 'Genit Menggoda', subtitle: 'Kedipan lincah & seringai manis' },
  { id: 6, code: 'W7', name: 'Fokus Elit', subtitle: 'Alis ramping tegas siap tempur' },
  { id: 7, code: 'W8', name: 'Semangat Sakura', subtitle: 'Kilau bintang & taring mungil ceria' },
];

/** 10 Gaya Rambut Ikonik Ninja Saga Remastered Khusus Shinobi Pria (7 Warna Eksklusif per Gaya) */
export const MALE_HAIR_CATALOG: HairStyleOption[] = [
  {
    id: 0,
    code: 'P1',
    name: 'Runcing Genin',
    subtitle: 'Potongan runcing klasik protagonis Ninja Saga + dahi terbuka',
    palettes: [
      { id: 'kp1_bara', name: 'Bara Merah', hex: '#1B1119', tipHex: '#B91C1C' },
      { id: 'kp1_api', name: 'Arang Api', hex: '#1C1917', tipHex: '#EA580C' },
      { id: 'kp1_pekat', name: 'Hitam Pekat', hex: '#151826' },
      { id: 'kp1_crimson', name: 'Crimson Murni', hex: '#7F1D1D', tipHex: '#EF4444' },
      { id: 'kp1_besi', name: 'Besi Abu', hex: '#334155', tipHex: '#94A3B8' },
      { id: 'kp1_kastanye', name: 'Kastanye Bara', hex: '#4A2511', tipHex: '#D97706' },
      { id: 'kp1_salju', name: 'Perak Salju', hex: '#CBD5E1', tipHex: '#64748B' },
    ],
  },
  {
    id: 1,
    code: 'P2',
    name: 'Kuncir Samurai',
    subtitle: 'Mahkota tersapu rapi ke belakang + kuncir tinggi melambai',
    palettes: [
      { id: 'kp2_tinta', name: 'Tinta Ronin', hex: '#181E2E' },
      { id: 'kp2_indigo', name: 'Malam Indigo', hex: '#172554', tipHex: '#3B82F6' },
      { id: 'kp2_kastanye', name: 'Kastanye Tua', hex: '#451A03', tipHex: '#B45309' },
      { id: 'kp2_pedang', name: 'Perak Pedang', hex: '#94A3B8', tipHex: '#E2E8F0' },
      { id: 'kp2_anggur', name: 'Anggur Gelap', hex: '#3B0764', tipHex: '#9333EA' },
      { id: 'kp2_bambu', name: 'Bambu Gelap', hex: '#064E3B', tipHex: '#10B981' },
      { id: 'kp2_putih', name: 'Putih Elit', hex: '#E2E8F0' },
    ],
  },
  {
    id: 2,
    code: 'P3',
    name: 'Tersapu Angin',
    subtitle: 'Rambut panjang lurus tergerai tenang dengan poni rapi di atas alis',
    palettes: [
      { id: 'kp3_toska', name: 'Kabut Toska', hex: '#131A26', tipHex: '#2DD4BF' },
      { id: 'kp3_es', name: 'Biru Es', hex: '#1E293B', tipHex: '#38BDF8' },
      { id: 'kp3_giok', name: 'Hijau Giok', hex: '#0F2922', tipHex: '#34D399' },
      { id: 'kp3_perak', name: 'Kabut Perak', hex: '#475569', tipHex: '#CBD5E1' },
      { id: 'kp3_malam', name: 'Tinta Malam', hex: '#0F172A' },
      { id: 'kp3_lembayung', name: 'Lembayung Kabut', hex: '#2E1065', tipHex: '#A78BFA' },
      { id: 'kp3_embun', name: 'Putih Embun', hex: '#F1F5F9', tipHex: '#7DD3FC' },
    ],
  },
  {
    id: 3,
    code: 'P4',
    name: 'Kilat Jounin',
    subtitle: 'Jambul runcing tajam memancar gaya shinobi petir klasik',
    palettes: [
      { id: 'kp4_kilat', name: 'Kilat Emas', hex: '#F59E0B', tipHex: '#EA580C' },
      { id: 'kp4_petir', name: 'Petir Kuning', hex: '#EAB308', tipHex: '#FEF08A' },
      { id: 'kp4_volt', name: 'Sian Volt', hex: '#0F172A', tipHex: '#06B6D4' },
      { id: 'kp4_gandum', name: 'Pirang Gandum', hex: '#D97706' },
      { id: 'kp4_senja', name: 'Oranye Senja', hex: '#C2410C', tipHex: '#FBBF24' },
      { id: 'kp4_perak', name: 'Perak Petir', hex: '#64748B', tipHex: '#38BDF8' },
      { id: 'kp4_badai', name: 'Hitam Badai', hex: '#1E2238', tipHex: '#FACC15' },
    ],
  },
  {
    id: 4,
    code: 'P5',
    name: 'Serigala Liar',
    subtitle: 'Potongan spiky gondrong sebahu yang energik & bebas halangan mata',
    palettes: [
      { id: 'kp5_badai', name: 'Putih Badai', hex: '#E2E8F0', tipHex: '#64748B' },
      { id: 'kp5_serigala', name: 'Abu Serigala', hex: '#334155', tipHex: '#CBD5E1' },
      { id: 'kp5_topan', name: 'Hijau Topan', hex: '#14532D', tipHex: '#34D399' },
      { id: 'kp5_taring', name: 'Hitam Taring', hex: '#18181B', tipHex: '#52525B' },
      { id: 'kp5_tembaga', name: 'Tembaga Liar', hex: '#7C2D12', tipHex: '#FB923C' },
      { id: 'kp5_biru', name: 'Biru Badai', hex: '#1E3A5F', tipHex: '#60A5FA' },
      { id: 'kp5_darah', name: 'Merah Darah', hex: '#450A0A', tipHex: '#DC2626' },
    ],
  },
  {
    id: 5,
    code: 'P6',
    name: 'Belah Rapi Elit',
    subtitle: 'Sapu belakang sleek dengan kuncir rendah panjang ala klan bangsawan',
    palettes: [
      { id: 'kp6_samudra', name: 'Arus Samudra', hex: '#0F1B33', tipHex: '#1D4ED8' },
      { id: 'kp6_gagak', name: 'Hitam Gagak', hex: '#111827' },
      { id: 'kp6_biru', name: 'Biru Gelap', hex: '#1E3A8A', tipHex: '#38BDF8' },
      { id: 'kp6_mahoni', name: 'Cokelat Mahoni', hex: '#3E2114', tipHex: '#9A3412' },
      { id: 'kp6_perak', name: 'Perak Dingin', hex: '#94A3B8', tipHex: '#475569' },
      { id: 'kp6_klan', name: 'Ungu Klan', hex: '#2E1065', tipHex: '#7C3AED' },
      { id: 'kp6_putih', name: 'Putih Murni', hex: '#F8FAFC' },
    ],
  },
  {
    id: 6,
    code: 'P7',
    name: 'Jambul Tengah',
    subtitle: 'Poni belah tengah membingkai kedua sisi pipi secara bersih',
    palettes: [
      { id: 'kp7_kastanye', name: 'Kastanye Hangat', hex: '#5C3317', tipHex: '#A16207' },
      { id: 'kp7_arang', name: 'Arang Halus', hex: '#1F2436' },
      { id: 'kp7_sabak', name: 'Biru Sabak', hex: '#2B3E5E', tipHex: '#64748B' },
      { id: 'kp7_madu', name: 'Pirang Madu', hex: '#B45309', tipHex: '#FDE047' },
      { id: 'kp7_sakura', name: 'Sakura Abu', hex: '#4C1D3D', tipHex: '#F472B6' },
      { id: 'kp7_pinus', name: 'Hijau Pinus', hex: '#134E4A', tipHex: '#2DD4BF' },
      { id: 'kp7_perak', name: 'Perak Lembut', hex: '#CBD5E1' },
    ],
  },
  {
    id: 7,
    code: 'P8',
    name: 'Sapu Bayangan',
    subtitle: 'Poni menyamping asimetris melengkung memutari sudut luar mata',
    palettes: [
      { id: 'kp8_ungu', name: 'Bayangan Ungu', hex: '#1A102B', tipHex: '#7C3AED' },
      { id: 'kp8_obsidian', name: 'Obsidian Merah', hex: '#141118', tipHex: '#DC2626' },
      { id: 'kp8_hantu', name: 'Biru Hantu', hex: '#0C1E35', tipHex: '#0284C7' },
      { id: 'kp8_sunyi', name: 'Hitam Sunyi', hex: '#0D101A' },
      { id: 'kp8_putih', name: 'Putih Hantu', hex: '#E2E8F0', tipHex: '#94A3B8' },
      { id: 'kp8_zamrud', name: 'Zamrud Gelap', hex: '#052E16', tipHex: '#10B981' },
      { id: 'kp8_anggur', name: 'Merah Anggur', hex: '#500724', tipHex: '#E11D48' },
    ],
  },
  {
    id: 8,
    code: 'P9',
    name: 'Surya Kage',
    subtitle: 'Surai api tebal bertingkat megah ala pemimpin desa ninja',
    palettes: [
      { id: 'kp9_surya', name: 'Surya Rengoku', hex: '#FACC15', tipHex: '#DC2626' },
      { id: 'kp9_matahari', name: 'Matahari Oranye', hex: '#F59E0B', tipHex: '#C2410C' },
      { id: 'kp9_obsidian', name: 'Bara Obsidian', hex: '#1C1917', tipHex: '#EF4444' },
      { id: 'kp9_singa', name: 'Singa Perak', hex: '#E2E8F0', tipHex: '#38BDF8' },
      { id: 'kp9_apibiru', name: 'Api Biru', hex: '#1E3A8A', tipHex: '#22D3EE' },
      { id: 'kp9_emas', name: 'Emas Murni', hex: '#CA8A04', tipHex: '#FEF08A' },
      { id: 'kp9_crimson', name: 'Crimson Agung', hex: '#991B1B', tipHex: '#F97316' },
    ],
  },
  {
    id: 9,
    code: 'P10',
    name: 'Cepak ANBU',
    subtitle: 'Potongan pendek taktis bergerigi rapi khas pasukan rahasia',
    palettes: [
      { id: 'kp10_baja', name: 'Baja ANBU', hex: '#1E2433' },
      { id: 'kp10_abu', name: 'Abu Taktis', hex: '#475569' },
      { id: 'kp10_komandan', name: 'Perak Komandan', hex: '#CBD5E1' },
      { id: 'kp10_tanah', name: 'Cokelat Tanah', hex: '#4A3022' },
      { id: 'kp10_biru', name: 'Biru Baja', hex: '#1E3A5F', tipHex: '#60A5FA' },
      { id: 'kp10_hutan', name: 'Hijau Hutan', hex: '#1B4332' },
      { id: 'kp10_gelap', name: 'Hitam Gelap', hex: '#0F111A', tipHex: '#475569' },
    ],
  },
];

/** 10 Gaya Rambut Ikonik Ninja Saga Remastered Khusus Kunoichi Wanita (7 Warna Eksklusif per Gaya) */
export const FEMALE_HAIR_CATALOG: HairStyleOption[] = [
  {
    id: 0,
    code: 'W1',
    name: 'Sanggul Kunoichi',
    subtitle: 'Sanggul belakang berhias pita kupu + poni melengkung rapi',
    palettes: [
      { id: 'kw1_wisteria', name: 'Kupu Wisteria', hex: '#1B1629', tipHex: '#9333EA' },
      { id: 'kw1_sakura', name: 'Malam Sakura', hex: '#1F1726', tipHex: '#EC4899' },
      { id: 'kw1_indigo', name: 'Indigo Kupu', hex: '#172554', tipHex: '#38BDF8' },
      { id: 'kw1_plum', name: 'Plum Anggun', hex: '#581C87', tipHex: '#D8B4FE' },
      { id: 'kw1_sutera', name: 'Hitam Sutera', hex: '#141521' },
      { id: 'kw1_giok', name: 'Giok Malam', hex: '#0F2922', tipHex: '#2DD4BF' },
      { id: 'kw1_kamelia', name: 'Merah Kamelia', hex: '#450A0A', tipHex: '#F43F5E' },
    ],
  },
  {
    id: 1,
    code: 'W2',
    name: 'Hime Klasik',
    subtitle: 'Poni rata lembut di atas alis + kunci pipi lurus & gerai panjang',
    palettes: [
      { id: 'kw2_bara', name: 'Hime Bara', hex: '#1B1218', tipHex: '#EA580C' },
      { id: 'kw2_hitam', name: 'Bulan Hitam', hex: '#11131E' },
      { id: 'kw2_rubi', name: 'Malam Rubi', hex: '#1F111B', tipHex: '#E11D48' },
      { id: 'kw2_rembulan', name: 'Perak Rembulan', hex: '#CBD5E1', tipHex: '#93C5FD' },
      { id: 'kw2_ungu', name: 'Ungu Bulan', hex: '#2E1065', tipHex: '#C084FC' },
      { id: 'kw2_putri', name: 'Kastanye Putri', hex: '#4A2511', tipHex: '#D97706' },
      { id: 'kw2_salju', name: 'Putih Salju', hex: '#F8FAFC', tipHex: '#CBD5E1' },
    ],
  },
  {
    id: 2,
    code: 'W3',
    name: 'Kuncir Kuda',
    subtitle: 'High ponytail tebal melambai dinamis dengan pita kunoichi',
    palettes: [
      { id: 'kw3_delima', name: 'Merah Delima', hex: '#991B1B', tipHex: '#F87171' },
      { id: 'kw3_kilap', name: 'Hitam Kilap', hex: '#161A28', tipHex: '#475569' },
      { id: 'kw3_matahari', name: 'Pirang Matahari', hex: '#D97706', tipHex: '#FEF08A' },
      { id: 'kw3_langit', name: 'Biru Langit', hex: '#1D4ED8', tipHex: '#7DD3FC' },
      { id: 'kw3_hangat', name: 'Cokelat Hangat', hex: '#6B3E26', tipHex: '#D97706' },
      { id: 'kw3_sakura', name: 'Sakura Cerah', hex: '#DB2777', tipHex: '#FBCFE8' },
      { id: 'kw3_zamrud', name: 'Zamrud Lincah', hex: '#047857', tipHex: '#6EE7B7' },
    ],
  },
  {
    id: 3,
    code: 'W4',
    name: 'Kepang Sakura',
    subtitle: 'Kepang tebal elastis berayun manis di bahu + poni terbuka',
    palettes: [
      { id: 'kw4_sakuragiok', name: 'Sakura Giok', hex: '#F472B6', tipHex: '#4ADE80' },
      { id: 'kw4_murni', name: 'Sakura Murni', hex: '#EC4899', tipHex: '#FBCFE8' },
      { id: 'kw4_madu', name: 'Emas Madu', hex: '#CA8A04', tipHex: '#FEF08A' },
      { id: 'kw4_wisteria', name: 'Wisteria Lembut', hex: '#A855F7', tipHex: '#F0ABFC' },
      { id: 'kw4_persik', name: 'Persik Senja', hex: '#FB7185', tipHex: '#FDE047' },
      { id: 'kw4_kastanye', name: 'Kastanye Kepang', hex: '#78350F', tipHex: '#F59E0B' },
      { id: 'kw4_salju', name: 'Salju Biru', hex: '#E2E8F0', tipHex: '#38BDF8' },
    ],
  },
  {
    id: 4,
    code: 'W5',
    name: 'Bob Kunoichi',
    subtitle: 'Potongan bob membulat rapi memeluk dagu khas Ninja Saga',
    palettes: [
      { id: 'kw5_perak', name: 'Kabut Perak', hex: '#94A3B8', tipHex: '#E2E8F0' },
      { id: 'kw5_tinta', name: 'Tinta Biru', hex: '#1E293B', tipHex: '#38BDF8' },
      { id: 'kw5_kopi', name: 'Cokelat Kopi', hex: '#451A03', tipHex: '#92400E' },
      { id: 'kw5_sakura', name: 'Sakura Muda', hex: '#F472B6', tipHex: '#FCE7F3' },
      { id: 'kw5_rapi', name: 'Hitam Rapi', hex: '#141824' },
      { id: 'kw5_mint', name: 'Mint Kabut', hex: '#0F766E', tipHex: '#5EEAD4' },
      { id: 'kw5_pasir', name: 'Pirang Pasir', hex: '#B45309', tipHex: '#FDE68A' },
    ],
  },
  {
    id: 5,
    code: 'W6',
    name: 'Kuncir Kembar',
    subtitle: 'Twin-tails ikonik Ninja Saga berpita dengan ayunan lincah',
    palettes: [
      { id: 'kw6_toska', name: 'Toska Angin', hex: '#0D9488', tipHex: '#67E8F9' },
      { id: 'kw6_pita', name: 'Merah Pita', hex: '#BE123C', tipHex: '#FDA4AF' },
      { id: 'kw6_pirang', name: 'Pirang Kembar', hex: '#EAB308', tipHex: '#FEF08A' },
      { id: 'kw6_lembayung', name: 'Lembayung Manis', hex: '#7C3AED', tipHex: '#F0ABFC' },
      { id: 'kw6_hitam', name: 'Hitam Pita', hex: '#181926', tipHex: '#EC4899' },
      { id: 'kw6_laut', name: 'Biru Laut', hex: '#1E40AF', tipHex: '#60A5FA' },
      { id: 'kw6_persik', name: 'Persik Cerah', hex: '#EA580C', tipHex: '#FDBA74' },
    ],
  },
  {
    id: 6,
    code: 'W7',
    name: 'Ombak Panjang',
    subtitle: 'Rambut panjang bergelombang lembut dengan belahan samping rapi',
    palettes: [
      { id: 'kw7_wisteria', name: 'Ombak Wisteria', hex: '#6D28D9', tipHex: '#E9D5FF' },
      { id: 'kw7_samudra', name: 'Samudra Malam', hex: '#1E3A8A', tipHex: '#38BDF8' },
      { id: 'kw7_mawar', name: 'Mawar Crimson', hex: '#881337', tipHex: '#FB7185' },
      { id: 'kw7_emas', name: 'Emas Klasik', hex: '#B45309', tipHex: '#FDE047' },
      { id: 'kw7_bulan', name: 'Perak Bulan', hex: '#CBD5E1', tipHex: '#E0F2FE' },
      { id: 'kw7_ombak', name: 'Hitam Ombak', hex: '#161925' },
      { id: 'kw7_kastanye', name: 'Kastanye Lembut', hex: '#5C3317', tipHex: '#D97706' },
    ],
  },
  {
    id: 7,
    code: 'W8',
    name: 'Setengah Ikat',
    subtitle: 'Half-up berpita belakang, rapi di atas & tergerai lembut di bawah',
    palettes: [
      { id: 'kw8_kamelia', name: 'Tinta Kamelia', hex: '#1A1B2E', tipHex: '#F43F5E' },
      { id: 'kw8_kastanye', name: 'Kastanye Pita', hex: '#5C3317', tipHex: '#EA580C' },
      { id: 'kw8_mutiara', name: 'Putih Mutiara', hex: '#F1F5F9', tipHex: '#C4B5FD' },
      { id: 'kw8_malam', name: 'Biru Malam', hex: '#172554', tipHex: '#60A5FA' },
      { id: 'kw8_daun', name: 'Hijau Daun', hex: '#065F46', tipHex: '#34D399' },
      { id: 'kw8_ungu', name: 'Ungu Anggun', hex: '#4C1D95', tipHex: '#C084FC' },
      { id: 'kw8_pirang', name: 'Pirang Pita', hex: '#CA8A04', tipHex: '#FDE68A' },
    ],
  },
  {
    id: 8,
    code: 'W9',
    name: 'Kuncir Samping',
    subtitle: 'Kuncir samping panjang di bahu kiri lengkap dengan jepit bunga',
    palettes: [
      { id: 'kw9_senja', name: 'Senja Oranye', hex: '#C2410C', tipHex: '#FDE047' },
      { id: 'kw9_krim', name: 'Sakura Krim', hex: '#DB2777', tipHex: '#FDE68A' },
      { id: 'kw9_hitam', name: 'Hitam Samping', hex: '#18181B', tipHex: '#38BDF8' },
      { id: 'kw9_langit', name: 'Biru Langit', hex: '#0284C7', tipHex: '#BAE6FD' },
      { id: 'kw9_berry', name: 'Ungu Berry', hex: '#701A75', tipHex: '#F472B6' },
      { id: 'kw9_zamrud', name: 'Zamrud Segar', hex: '#059669', tipHex: '#A7F3D0' },
      { id: 'kw9_karamel', name: 'Cokelat Karamel', hex: '#78350F', tipHex: '#FBBF24' },
    ],
  },
  {
    id: 9,
    code: 'W10',
    name: 'Pixie Kunoichi',
    subtitle: 'Potongan pendek berlapis lincah ala ninja penyusup wanita',
    palettes: [
      { id: 'kw10_perak', name: 'Bayangan Perak', hex: '#334155', tipHex: '#E2E8F0' },
      { id: 'kw10_kunoichi', name: 'Hitam Kunoichi', hex: '#0F172A' },
      { id: 'kw10_rubi', name: 'Merah Rubi', hex: '#991B1B', tipHex: '#F43F5E' },
      { id: 'kw10_sian', name: 'Biru Sian', hex: '#0C4A6E', tipHex: '#22D3EE' },
      { id: 'kw10_ungu', name: 'Ungu Gelap', hex: '#3B0764', tipHex: '#A855F7' },
      { id: 'kw10_es', name: 'Putih Es', hex: '#F8FAFC', tipHex: '#7DD3FC' },
      { id: 'kw10_emas', name: 'Emas Pendek', hex: '#B45309', tipHex: '#FACC15' },
    ],
  },
];

/** Legacy default exports preserved for backward compatibility */
export const FACE_STYLE_CATALOG: FaceStyleOption[] = MALE_FACE_CATALOG;
export const HAIRSTYLE_CATALOG: HairStyleOption[] = MALE_HAIR_CATALOG;

export function getFaceStyleCatalog(gender: Gender): FaceStyleOption[] {
  return gender === 'wanita' ? FEMALE_FACE_CATALOG : MALE_FACE_CATALOG;
}

export function getHairStyleCatalog(gender: Gender): HairStyleOption[] {
  return gender === 'wanita' ? FEMALE_HAIR_CATALOG : MALE_HAIR_CATALOG;
}

export function getFaceStyleOption(gender: Gender, id: number): FaceStyleOption {
  const list = getFaceStyleCatalog(gender);
  return list[Math.abs(Math.floor(id || 0)) % list.length] ?? list[0];
}

export function getHairStyleOption(gender: Gender, id: number): HairStyleOption {
  const list = getHairStyleCatalog(gender);
  return list[Math.abs(Math.floor(id || 0)) % list.length] ?? list[0];
}

/** Returns the curated unique color palette belonging to a specific hairstyle */
export function getHairColorPalettes(gender: Gender, hairStyleId: number): readonly HairColorOption[] {
  return getHairStyleOption(gender, hairStyleId).palettes;
}

/** Finds matching curated HairColorOption (or returns null if using a legacy/custom color) */
export function findMatchingHairPalette(
  gender: Gender,
  hairStyleId: number,
  hairColor: string,
  hairTipColor?: string
): HairColorOption | undefined {
  const palettes = getHairColorPalettes(gender, hairStyleId);
  const normBase = (hairColor || '').trim().toLowerCase();
  const normTip = (hairTipColor || '').trim().toLowerCase();
  return palettes.find(
    (p) =>
      p.hex.toLowerCase() === normBase &&
      (p.tipHex || '').toLowerCase() === normTip
  );
}

/** Legacy global 12 Warna Rambut Anime (kept for backward compatibility) */
export const HAIR_COLOR_SWATCHES: SwatchOption[] = [
  { hex: '#1E2238', name: 'Biru Arang' },
  { hex: '#0F172A', name: 'Hitam Pekat' },
  { hex: '#881337', name: 'Merah Crimson' },
  { hex: '#1E3A8A', name: 'Biru Malam' },
  { hex: '#D97706', name: 'Pirang Emas' },
  { hex: '#CBD5E1', name: 'Perak Bulan' },
  { hex: '#F8FAFC', name: 'Putih Salju' },
  { hex: '#6B3E26', name: 'Cokelat Kastanye' },
  { hex: '#065F46', name: 'Hijau Giok' },
  { hex: '#5B21B6', name: 'Ungu Lembayung' },
  { hex: '#EA580C', name: 'Oranye Api' },
  { hex: '#DB2777', name: 'Sakura Merah Muda' },
];

/** 10 Warna Mata Bebas (Independen dari Elemen) */
export const EYE_COLOR_SWATCHES: SwatchOption[] = [
  { hex: '#1E293B', name: 'Hitam Onyx' },
  { hex: '#DC2626', name: 'Merah Sharingan' },
  { hex: '#2563EB', name: 'Biru Langit' },
  { hex: '#D97706', name: 'Emas Amber' },
  { hex: '#10B981', name: 'Hijau Zamrud' },
  { hex: '#7C3AED', name: 'Ungu Rinne' },
  { hex: '#94A3B8', name: 'Perak Bulan' },
  { hex: '#06B6D4', name: 'Sian Petir' },
  { hex: '#EA580C', name: 'Oranye Senja' },
  { hex: '#E11D48', name: 'Rubi Merah Muda' },
];

/** 6 Warna Kulit */
export const SKIN_COLOR_SWATCHES: SwatchOption[] = [
  { hex: '#FDE8D7', name: 'Cerahkan' },
  { hex: '#F7D3B0', name: 'Hangat Klasik' },
  { hex: '#E8B892', name: 'Kuning Langsat' },
  { hex: '#D49A70', name: 'Sawo Muda' },
  { hex: '#B77B54', name: 'Sawo Matang' },
  { hex: '#8C583A', name: 'Perunggu' },
];

/** 8 Aksesori Wajah 3/4 (Termasuk Topeng Besi Menpo & Penutup Mata khas musuh elit) */
export const FACE_ACCESSORY_CATALOG: FaceAccessoryOption[] = [
  { id: 'tidak_ada', name: 'Tanpa Aksesori', subtitle: 'Wajah bersih alami' },
  { id: 'masker', name: 'Masker Shinobi', subtitle: 'Penutup wajah kain gelap' },
  { id: 'menpo_besi', name: 'Topeng Besi Menpo', subtitle: 'Pelindung rahang besi samurai' },
  { id: 'pelindung_mata', name: 'Penutup Mata Elit', subtitle: 'Penutup mata shinobi veteran' },
  { id: 'luka_mata', name: 'Bekas Luka Mata', subtitle: 'Sayatan vertikal di mata' },
  { id: 'luka_pipi', name: 'Bekas Luka Pipi', subtitle: 'Goresan silang di pipi' },
  { id: 'tanda_klan', name: 'Tanda Klan', subtitle: 'Garis rubah khas klan' },
  { id: 'perban_hidung', name: 'Perban Hidung', subtitle: 'Plester batang hidung' },
];

/** 4 Gaya Ikat Kepala */
export const HEADBAND_STYLE_CATALOG: HeadbandStyleOption[] = [
  { id: 'dahi', name: 'Dahi Klasik', subtitle: 'Pelat logam miring 3/4' },
  { id: 'miring', name: 'Miring Pemberontak', subtitle: 'Menyerong tajam di kening' },
  { id: 'leher', name: 'Pelindung Leher', subtitle: 'Dikalungkan di leher' },
  { id: 'tanpa', name: 'Tanpa Ikat Kepala', subtitle: 'Tampilkan rambut penuh' },
];

/** 8 Penutup Kepala & Topeng (Ronin, ANBU, Samurai, Bayangan, Oni, Tenno Void, Topi Kage) */
export const HEADGEAR_CATALOG: HeadgearOption[] = [
  { id: 'tidak_ada', name: 'Standar', subtitle: 'Tanpa topi atau helm' },
  { id: 'topi_ronin', name: 'Topi Kasa Ronin', subtitle: 'Topi jerami lebar pengembara' },
  { id: 'topeng_anbu', name: 'Topeng Rubah ANBU', subtitle: 'Topeng porselen pasukan rahasia' },
  { id: 'helm_samurai', name: 'Helm Kabuto Samurai', subtitle: 'Helm zirah bertanduk emas' },
  { id: 'tudung_bayangan', name: 'Tudung Bayangan', subtitle: 'Tudung penyusup serba gelap' },
  { id: 'tanduk_oni', name: 'Tanduk Oni', subtitle: 'Tanduk iblis & ikat besi' },
  { id: 'helm_tenno', name: 'Helm Tenno Void', subtitle: 'Visor biomekanis futuristik bercahaya' },
  { id: 'topi_kage', name: 'Topi Agung Kage', subtitle: 'Topi upacara calon Kage Daun Merah' },
];

/** 6 Gaya Zirah & Lapisan Seragam (Ninja Saga, AQW & Tenno) */
export const ARMOR_STYLE_CATALOG: ArmorStyleOption[] = [
  { id: 'standar', name: 'Seragam Shinobi', subtitle: 'Tunik tempur ringan klasik' },
  { id: 'rompi_jounin', name: 'Rompi Taktis Jounin', subtitle: 'Rompi berlapis kantong gulungan' },
  { id: 'zirah_samurai', name: 'Zirah Samurai', subtitle: 'Pelindung dada & bahu berlapis' },
  { id: 'jubah_anbu', name: 'Zirah Ringan ANBU', subtitle: 'Pelindung dada & sabuk silang elit' },
  { id: 'zirah_tenno', name: 'Zirah Tenno Void', subtitle: 'Pelat biomekanis + selendang energi' },
  { id: 'jubah_kage', name: 'Jubah Agung Kage', subtitle: 'Mantel putih-merah berlapis emas Kage' },
];

/** 8 Warna Bandana / Ikat Kepala */
export const HEADBAND_COLOR_SWATCHES: SwatchOption[] = [
  { hex: '#C82318', name: 'Merah Daun' },
  { hex: '#1E3A8A', name: 'Biru Laut' },
  { hex: '#15803D', name: 'Hijau Rimba' },
  { hex: '#1E293B', name: 'Hitam ANBU' },
  { hex: '#B45309', name: 'Emas Gurun' },
  { hex: '#6D28D9', name: 'Ungu Bayangan' },
  { hex: '#0F766E', name: 'Toska Kabut' },
  { hex: '#E2E8F0', name: 'Putih Awan' },
];

/** 8 Warna Kain Utama Baju Awal */
export const OUTFIT_PRIMARY_SWATCHES: SwatchOption[] = [
  { hex: '#2C3545', name: 'Slate Shinobi' },
  { hex: '#1E2430', name: 'Hitam ANBU' },
  { hex: '#1E3A5F', name: 'Biru Samudra' },
  { hex: '#5E1B24', name: 'Merah Ronin' },
  { hex: '#1B4332', name: 'Hijau Jounin' },
  { hex: '#3B2854', name: 'Ungu Malam' },
  { hex: '#4A3B32', name: 'Cokelat Tanah' },
  { hex: '#C25E28', name: 'Oranye Api' },
];

/** 6 Warna Aksen Kerah & Sabuk Awal */
export const OUTFIT_ACCENT_SWATCHES: SwatchOption[] = [
  { hex: '#C82318', name: 'Merah Darah' },
  { hex: '#D9A74A', name: 'Emas Gulungan' },
  { hex: '#10B981', name: 'Zamrud Angin' },
  { hex: '#2EA8E6', name: 'Sian Chakra' },
  { hex: '#F97316', name: 'Oranye Bara' },
  { hex: '#9333EA', name: 'Ungu Klan' },
];

export const DEFAULT_APPEARANCE: Required<AppearanceConfig> = {
  gender: 'pria',
  hairStyle: 0,
  hairColor: '#1B1119',
  hairTipColor: '#B91C1C',
  skinColor: '#F7D3B0',
  headbandColor: '#C82318',
  faceStyle: 0,
  eyeColor: '',
  faceAccessory: 'tidak_ada',
  headbandStyle: 'dahi',
  headgear: 'tidak_ada',
  armorStyle: 'standar',
  outfitPrimaryColor: '#2C3545',
  outfitAccentColor: '#C82318',
  ninjaSagaCostumeId: 'set_01_0',
  ninjaSagaHairId: '01_0',
  ninjaSagaShowBackScroll: true,
};

export function normalizeAppearance(
  raw?: Partial<AppearanceConfig> | null
): Required<AppearanceConfig> {
  const gender: Gender = raw?.gender === 'wanita' ? 'wanita' : 'pria';
  const hairStyleNum =
    typeof raw?.hairStyle === 'number' && raw.hairStyle >= 0 && raw.hairStyle <= 9
      ? Math.floor(raw.hairStyle)
      : 0;
  const faceStyleNum =
    typeof raw?.faceStyle === 'number' && raw.faceStyle >= 0 && raw.faceStyle <= 7
      ? Math.floor(raw.faceStyle)
      : 0;

  const defaultPalette = getHairStyleOption(gender, hairStyleNum).palettes[0];

  return {
    gender,
    hairStyle: hairStyleNum,
    hairColor: raw?.hairColor || defaultPalette?.hex || DEFAULT_APPEARANCE.hairColor,
    hairTipColor:
      raw?.hairTipColor !== undefined
        ? raw.hairTipColor
        : raw?.hairColor
        ? ''
        : defaultPalette?.tipHex ?? '',
    skinColor: raw?.skinColor || DEFAULT_APPEARANCE.skinColor,
    headbandColor: raw?.headbandColor || DEFAULT_APPEARANCE.headbandColor,
    faceStyle: faceStyleNum,
    eyeColor: raw?.eyeColor ?? '',
    faceAccessory: raw?.faceAccessory ?? 'tidak_ada',
    headbandStyle: raw?.headbandStyle ?? 'dahi',
    headgear: raw?.headgear ?? 'tidak_ada',
    armorStyle: raw?.armorStyle ?? 'standar',
    outfitPrimaryColor: raw?.outfitPrimaryColor || DEFAULT_APPEARANCE.outfitPrimaryColor,
    outfitAccentColor: raw?.outfitAccentColor || DEFAULT_APPEARANCE.outfitAccentColor,
    ninjaSagaCostumeId: resolveNinjaSagaCostumeId(raw?.ninjaSagaCostumeId, gender),
    ninjaSagaHairId: resolveNinjaSagaHairId(raw?.ninjaSagaHairId, gender, hairStyleNum),
    ninjaSagaShowBackScroll: raw?.ninjaSagaShowBackScroll ?? true,
  };
}

export function getElementDefaultAccent(element: ElementType): string {
  switch (element) {
    case 'api':
      return '#EA580C';
    case 'air':
      return '#2EA8E6';
    case 'petir':
      return '#D9A74A';
    case 'angin':
      return '#10B981';
    case 'tanah':
      return '#B45309';
  }
}
