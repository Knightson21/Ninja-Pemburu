import type {
  BattleUnit,
  ElementType,
  JutsuDef,
  MonsterBodyPartState,
  MonsterLocomotionMode,
  MonsterPartSlot,
  MonsterPhase,
  MonsterRigSpecies,
  MonsterVariantTier,
} from './types';

export type VariantAnatomyModuleKind =
  | 'crown_horns'
  | 'dorsal_spines'
  | 'shoulder_plates'
  | 'tail_blades'
  | 'element_veins'
  | 'apex_crest';

export interface VariantAnatomyModule {
  id: string;
  kind: VariantAnatomyModuleKind;
  /** Bone inside the continuous skeletal mesh to which this anatomical growth anchors */
  boneId: string;
  /** Part-break slot that governs this module (when broken, this growth visibly shatters/detaches) */
  partSlot: MonsterPartSlot;
  /** Local offset relative to the anchored bone pivot in normalized rig units (stage 400x400) */
  offsetX: number;
  offsetY: number;
  angleOffsetDeg: number;
  scale: number;
  primaryHex: string;
  secondaryHex: string;
  emissiveHex: string;
  inkHex: string;
  /** When true, breaking `partSlot` snaps off this growth permanently */
  breakDetaches: boolean;
}

export interface OrganSignatureSpec {
  slot: MonsterPartSlot;
  organName: string;
  anchorBoneId: string;
  /** Explicit jutsu IDs driven by this anatomical organ */
  linkedJutsuIds: string[];
  /** Permanent damage reduction ratio applied to linked moves once broken (e.g. 0.30 = -30%) */
  damagePenaltyPct: number;
  /** Strips burn/freeze/stun/poison side-effects from linked moves once broken */
  stripStatusEffects: boolean;
  /** Collapses AoE sweep into narrow single-target strike once broken */
  narrowAoeToSingle: boolean;
  /** Clean tactical warning displayed during Telegraph Charge-Up */
  telegraphWarning: string;
  /** Clean tactical impact note displayed when broken */
  breakImpactText: string;
}

export interface MonsterSpeciesDNA {
  species: MonsterRigSpecies;
  displayName: string;
  taxonomyLabel: string;
  locomotionMode: MonsterLocomotionMode;
  locomotionLabel: string;
  footCount: 2 | 4;
  hasWings: boolean;
  primaryElement: ElementType;
  palette: {
    rimRgb: [number, number, number];
    veinHex: string;
    auraHex: string;
    coreGlowHex: string;
    scarGlowHex: string;
    armorPrimaryHex: string;
    armorSecondaryHex: string;
    inkHex: string;
  };
  organs: Record<MonsterPartSlot, OrganSignatureSpec>;
}

export interface MonsterShaderProfile {
  rimRgb: [number, number, number];
  rimStrength: number;
  veinRgb: [number, number, number];
  veinStrength: number;
  contrastBoost: number;
  saturationBoost: number;
  prismaticMix: number;
  scaleMultiplier: number;
}

export interface ResolvedMonsterDesign {
  species: MonsterRigSpecies;
  dna: MonsterSpeciesDNA;
  starRank: number;
  variantTier: MonsterVariantTier;
  variantLabel: string;
  variantShortTag: string;
  variantAccentHex: string;
  anatomyModules: VariantAnatomyModule[];
  shaderProfile: MonsterShaderProfile;
  telegraphEnabled: boolean;
  telegraphBonusMult: number;
  enrageHpRatio: number;
  criticalHpRatio: number;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [1, 0.8, 0.4];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * Single Source of Truth for all 9 monster species:
 * Verified biological locomotion (4-legged, 2-legged, winged, serpentine, hexapod dragon),
 * elemental shader channels, and organ-to-jutsu combat bindings.
 */
export const MONSTER_DESIGN_DNA: Record<MonsterRigSpecies, MonsterSpeciesDNA> = {
  magnamaru: {
    species: 'magnamaru',
    displayName: 'Kaki Biru',
    taxonomyLabel: 'Beruang Zirah Rimba',
    locomotionMode: 'quadruped_ursine',
    locomotionLabel: '4 Kaki Semi-Bipedal',
    footCount: 4,
    hasWings: false,
    primaryElement: 'air',
    palette: {
      rimRgb: [0.36, 0.78, 1.0],
      veinHex: '#38BDF8',
      auraHex: '#0EA5E9',
      coreGlowHex: '#7DD3FC',
      scarGlowHex: '#38BDF8',
      armorPrimaryHex: '#2563EB',
      armorSecondaryHex: '#93C5FD',
      inkHex: '#0F172A',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Rahang & Moncong Baja',
        anchorBoneId: 'head',
        linkedJutsuIds: ['air_peluru_air', 'air_cambuk_air'],
        damagePenaltyPct: 0.3,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengisi tekanan air di rahang',
        breakImpactText: 'Semburan Rahang melemah -30% & kehilangan efek status',
      },
      body: {
        slot: 'body',
        organName: 'Punuk Zirah & Bahu Cakar',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['tanah_gempa_bumi', 'tai_tendangan_puting'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Mengangkat bahu untuk hempasan gempa',
        breakImpactText: 'Hempasan Gempa menyempit ke target tunggal & -32% daya',
      },
      tail: {
        slot: 'tail',
        organName: 'Kaki Belakang & Pangkal Ekor',
        anchorBoneId: 'spineBase',
        linkedJutsuIds: ['tai_tendangan_daun'],
        damagePenaltyPct: 0.25,
        stripStatusEffects: false,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menumpu kaki belakang untuk menerjang',
        breakImpactText: 'Daya tolakan serangan fisik turun -25%',
      },
    },
  },

  gosu_haraga: {
    species: 'gosu_haraga',
    displayName: 'Tanduk Embun',
    taxonomyLabel: 'Rusa Kristal Beku',
    locomotionMode: 'quadruped_cervid',
    locomotionLabel: '4 Kaki Penuh (Quadruped)',
    footCount: 4,
    hasWings: false,
    primaryElement: 'air',
    palette: {
      rimRgb: [0.62, 0.94, 1.0],
      veinHex: '#67E8F9',
      auraHex: '#06B6D4',
      coreGlowHex: '#CFFAFE',
      scarGlowHex: '#22D3EE',
      armorPrimaryHex: '#7DD3FC',
      armorSecondaryHex: '#E0F2FE',
      inkHex: '#0C2340',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Tanduk Kristal Beku',
        anchorBoneId: 'head',
        linkedJutsuIds: ['air_penjara_beku', 'bl_badai_salju'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Mengkristalkan badai es di ujung tanduk',
        breakImpactText: 'Badai Es gagal membekukan & menyempit ke 1 target (-34%)',
      },
      body: {
        slot: 'body',
        organName: 'Surai Kristal Bahu',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['tanah_golem_penghancur', 'air_kubah_perisai'],
        damagePenaltyPct: 0.28,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menghentakkan kuku depan memicu retakan beku',
        breakImpactText: 'Daya hentakan bahu & pertahanan kristal turun -28%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Embun Belakang',
        anchorBoneId: 'tail1',
        linkedJutsuIds: ['air_embun_pemulih'],
        damagePenaltyPct: 0.26,
        stripStatusEffects: false,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengibaskan embun es dari ekor',
        breakImpactText: 'Keseimbangan lari & daya serang ekor turun -26%',
      },
    },
  },

  raijinga: {
    species: 'raijinga',
    displayName: 'Surya Guntur',
    taxonomyLabel: 'Harimau Petir Puncak',
    locomotionMode: 'quadruped_feline',
    locomotionLabel: '4 Kaki Predator (Quadruped)',
    footCount: 4,
    hasWings: false,
    primaryElement: 'petir',
    palette: {
      rimRgb: [1.0, 0.88, 0.28],
      veinHex: '#FACC15',
      auraHex: '#EAB308',
      coreGlowHex: '#FEF08A',
      scarGlowHex: '#38BDF8',
      armorPrimaryHex: '#F59E0B',
      armorSecondaryHex: '#FEF08A',
      inkHex: '#13182E',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Taring & Tanduk Petir',
        anchorBoneId: 'head',
        linkedJutsuIds: ['petir_naga_kirin', 'petir_sambaran_langit'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menarik arus halilintar ke tanduk & rahang',
        breakImpactText: 'Naga Halilintar turun -32% & gagal memicu Pingsan',
      },
      body: {
        slot: 'body',
        organName: 'Surai Bermuatan Badai',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['petir_roh_dewa', 'petir_badai_langit'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Mengisi muatan penuh di surai punggung',
        breakImpactText: 'Badai Langit menyempit ke target tunggal & -34% daya',
      },
      tail: {
        slot: 'tail',
        organName: 'Cambuk Ekor Guntur',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['petir_rantai_belenggu', 'petir_tombak_halilintar'],
        damagePenaltyPct: 0.3,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Melengkungkan bilah ekor untuk tebasan kilat',
        breakImpactText: 'Sabetan Ekor kehilangan jangkauan area & -30% daya',
      },
    },
  },

  serigala_petir: {
    species: 'serigala_petir',
    displayName: 'Musang Kilat',
    taxonomyLabel: 'Satwa Kilat Semak',
    locomotionMode: 'quadruped_canid',
    locomotionLabel: '4 Kaki Lincah (Quadruped)',
    footCount: 4,
    hasWings: false,
    primaryElement: 'petir',
    palette: {
      rimRgb: [0.98, 0.85, 0.32],
      veinHex: '#FDE047',
      auraHex: '#CA8A04',
      coreGlowHex: '#67E8F9',
      scarGlowHex: '#FACC15',
      armorPrimaryHex: '#EAB308',
      armorSecondaryHex: '#FEF9C3',
      inkHex: '#151829',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Taring Statis',
        anchorBoneId: 'head',
        linkedJutsuIds: ['petir_sengatan_kilat'],
        damagePenaltyPct: 0.28,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengumpulkan percikan statis di taring',
        breakImpactText: 'Gigitan Statis melemah -28% & gagal melumpuhkan',
      },
      body: {
        slot: 'body',
        organName: 'Surai Punggung Statis',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['petir_rantai_kilat', 'petir_rantai_belenggu'],
        damagePenaltyPct: 0.3,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Menegakkan bulu punggung bermuatan listrik',
        breakImpactText: 'Rantai Kilat kehilangan loncatan area & -30% daya',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Cambuk Kilat',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['tai_tendangan_daun'],
        damagePenaltyPct: 0.26,
        stripStatusEffects: false,
        narrowAoeToSingle: false,
        telegraphWarning: 'Memutar ekor statis untuk libasan cepat',
        breakImpactText: 'Libasan ekor turun -26% daya',
      },
    },
  },

  izuchi_bara: {
    species: 'izuchi_bara',
    displayName: 'Kadal Bara',
    taxonomyLabel: 'Raptor Bara Rimba',
    locomotionMode: 'biped_raptor',
    locomotionLabel: '2 Kaki Raptor (Bipedal)',
    footCount: 2,
    hasWings: false,
    primaryElement: 'api',
    palette: {
      rimRgb: [1.0, 0.56, 0.18],
      veinHex: '#FB923C',
      auraHex: '#EA580C',
      coreGlowHex: '#FDE047',
      scarGlowHex: '#F97316',
      armorPrimaryHex: '#EA580C',
      armorSecondaryHex: '#FDE047',
      inkHex: '#1A1412',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Jambul & Rahang Bara',
        anchorBoneId: 'head',
        linkedJutsuIds: ['api_bola_api', 'api_bunga_phoenix'],
        damagePenaltyPct: 0.3,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menyalakan bara di kerongkongan raptor',
        breakImpactText: 'Semburan Bara turun -30% & tidak memicu Bakar',
      },
      body: {
        slot: 'body',
        organName: 'Sisik Punggung Bara',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['api_roda_membara'],
        damagePenaltyPct: 0.28,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Melengkungkan punggung untuk terkaman bara',
        breakImpactText: 'Terkaman Raptor melemah -28%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Sabit Bara',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['tai_tendangan_daun'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Menarik ekor panjang untuk libasan sabit api',
        breakImpactText: 'Libasan Ekor Sabit turun -32% & gagal menyapu area',
      },
    },
  },

  tengu_kecil: {
    species: 'tengu_kecil',
    displayName: 'Gagak Cadas',
    taxonomyLabel: 'Unggas Pemangsa Tebing',
    locomotionMode: 'avian_winged',
    locomotionLabel: '2 Kaki + 2 Sayap (Avian)',
    footCount: 2,
    hasWings: true,
    primaryElement: 'angin',
    palette: {
      rimRgb: [0.95, 0.72, 0.35],
      veinHex: '#34D399',
      auraHex: '#059669',
      coreGlowHex: '#FCD34D',
      scarGlowHex: '#6EE7B7',
      armorPrimaryHex: '#64748B',
      armorSecondaryHex: '#F59E0B',
      inkHex: '#111827',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Paruh Cadas',
        anchorBoneId: 'head',
        linkedJutsuIds: ['angin_bilah_topan'],
        damagePenaltyPct: 0.28,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menajamkan paruh untuk tukikan angin',
        breakImpactText: 'Tukikan Paruh melemah -28%',
      },
      body: {
        slot: 'body',
        organName: 'Sayap Bulu Tebing',
        anchorBoneId: 'wingNear',
        linkedJutsuIds: ['angin_pusaran_daun', 'angin_shuriken_topan'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Membentangkan sayap untuk pusaran angin',
        breakImpactText: 'Pusaran Sayap menyempit ke 1 target & -32% daya',
      },
      tail: {
        slot: 'tail',
        organName: 'Bulu Ekor Kemudi',
        anchorBoneId: 'tail1',
        linkedJutsuIds: ['gen_kawanan_gagak'],
        damagePenaltyPct: 0.25,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengembangkan kipas ekor untuk serangan menukik',
        breakImpactText: 'Akurasi & efek ganggu serangan turun -25%',
      },
    },
  },

  tengu_bishaten: {
    species: 'tengu_bishaten',
    displayName: 'Bayang Rimba',
    taxonomyLabel: 'Burung Hantu Sabit',
    locomotionMode: 'avian_winged',
    locomotionLabel: '2 Kaki + 2 Sayap (Avian)',
    footCount: 2,
    hasWings: true,
    primaryElement: 'angin',
    palette: {
      rimRgb: [0.22, 0.92, 0.64],
      veinHex: '#10B981',
      auraHex: '#059669',
      coreGlowHex: '#A7F3D0',
      scarGlowHex: '#34D399',
      armorPrimaryHex: '#047857',
      armorSecondaryHex: '#6EE7B7',
      inkHex: '#0A161F',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Paruh & Jambul Sabit',
        anchorBoneId: 'head',
        linkedJutsuIds: ['gen_kawanan_gagak', 'tai_jarum_beracun'],
        damagePenaltyPct: 0.3,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengunci pandangan dengan tatapan malam',
        breakImpactText: 'Serangan racun & ilusi gagal memicu efek status (-30%)',
      },
      body: {
        slot: 'body',
        organName: 'Sayap Sabit Kanopi',
        anchorBoneId: 'wingNear',
        linkedJutsuIds: ['angin_tornado_raksasa', 'angin_tebasan_badai'],
        damagePenaltyPct: 0.35,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Membentangkan sayap sabit memanggil tornado',
        breakImpactText: 'Tornado Raksasa menyempit ke 1 target & -35% daya',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Pita Malam',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['angin_pusaran_daun'],
        damagePenaltyPct: 0.26,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengayunkan bulu ekor penuh spora angin',
        breakImpactText: 'Sabetan ekor melemah -26%',
      },
    },
  },

  tamamitsune: {
    species: 'tamamitsune',
    displayName: 'Lembayung Sutra',
    taxonomyLabel: 'Leviathan Kabut Rawa',
    locomotionMode: 'serpentine_quad',
    locomotionLabel: 'Melata 4 Kaki Sirip (Serpentine)',
    footCount: 4,
    hasWings: false,
    primaryElement: 'air',
    palette: {
      rimRgb: [0.88, 0.52, 1.0],
      veinHex: '#E879F9',
      auraHex: '#C026D3',
      coreGlowHex: '#67E8F9',
      scarGlowHex: '#F472B6',
      armorPrimaryHex: '#A21CAF',
      armorSecondaryHex: '#F5D0FE',
      inkHex: '#1F1033',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Sirip Mahkota & Rahang Kabut',
        anchorBoneId: 'head',
        linkedJutsuIds: ['air_naga_tsunami', 'gen_tatapan_pusing'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menghimpun pusaran kabut bertekanan di rahang',
        breakImpactText: 'Semburan Tsunami turun -32% & gagal membingungkan',
      },
      body: {
        slot: 'body',
        organName: 'Sisik Punggung Mutiara',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['air_berkah_samudra'],
        damagePenaltyPct: 0.28,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Meliukkan tubuh memancarkan kabut pemulih',
        breakImpactText: 'Resonansi kabut tubuh melemah -28%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Sutra Rawa',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['air_hiu_samudra', 'air_cambuk_air'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Menggulung ekor sutra untuk sapuan gelombang',
        breakImpactText: 'Sapuan Ekor Sutra menyempit ke target tunggal & -34%',
      },
    },
  },

  naga_merah: {
    species: 'naga_merah',
    displayName: 'Raja Bara Purba',
    taxonomyLabel: 'Naga Urat Bumi (Elder)',
    locomotionMode: 'hexapod_dragon',
    locomotionLabel: '4 Kaki + 2 Sayap Naga',
    footCount: 4,
    hasWings: true,
    primaryElement: 'api',
    palette: {
      rimRgb: [1.0, 0.44, 0.14],
      veinHex: '#FF6B1A',
      auraHex: '#DC2626',
      coreGlowHex: '#FDE047',
      scarGlowHex: '#F97316',
      armorPrimaryHex: '#991B1B',
      armorSecondaryHex: '#FDBA74',
      inkHex: '#140908',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Mahkota Tanduk & Rahang Magma',
        anchorBoneId: 'head',
        linkedJutsuIds: ['api_matahari_jounin', 'bl_api_hitam'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Membuka rahang magma untuk semburan kawah purba',
        breakImpactText: 'Semburan Magma menyempit ke 1 target & turun -34%',
      },
      body: {
        slot: 'body',
        organName: 'Inti Dada & Sayap Magma',
        anchorBoneId: 'wingNear',
        linkedJutsuIds: ['tanah_meteor_kuno', 'api_ledakan_neraka'],
        damagePenaltyPct: 0.35,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Membentangkan sayap magma mengguncang urat bumi',
        breakImpactText: 'Meteor Kuno kehilangan jangkauan penuh & turun -35%',
      },
      tail: {
        slot: 'tail',
        organName: 'Bilah Ekor Obsidian',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['tai_segel_yinyang'],
        damagePenaltyPct: 0.3,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengayunkan bilah ekor membara dari belakang',
        breakImpactText: 'Daya hancur ekor obsidian turun -30%',
      },
    },
  },

  myth_kagutsuchi: {
    species: 'myth_kagutsuchi',
    displayName: 'Kagutsuchi · Burung Api Kawah',
    taxonomyLabel: 'Burung Api Mitologi (Api)',
    locomotionMode: 'avian_winged',
    locomotionLabel: '2 Kaki + 2 Sayap Api (Avian)',
    footCount: 2,
    hasWings: true,
    primaryElement: 'api',
    palette: {
      rimRgb: [1.0, 0.48, 0.14],
      veinHex: '#F97316',
      auraHex: '#EF4444',
      coreGlowHex: '#FDE047',
      scarGlowHex: '#FB923C',
      armorPrimaryHex: '#B91C1C',
      armorSecondaryHex: '#FACC15',
      inkHex: '#1C0A06',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Mahkota Jambul Bara',
        anchorBoneId: 'head',
        linkedJutsuIds: ['api_naga_membara'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menyalakan mahkota bara di paruh phoenix',
        breakImpactText: 'Semburan Naga Membara turun -32% & gagal membakar',
      },
      body: {
        slot: 'body',
        organName: 'Sayap Magma Kembar',
        anchorBoneId: 'wingNear',
        linkedJutsuIds: ['api_sayap_phoenix', 'api_ledakan_neraka'],
        damagePenaltyPct: 0.35,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Membentangkan sayap magma mengobarkan badai kawah',
        breakImpactText: 'Badai Sayap Phoenix menyempit ke 1 target & turun -35%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Bulu Phoenix',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['tai_fokus_cakra'],
        damagePenaltyPct: 0.28,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengibaskan ekor bara memicu kobaran susulan',
        breakImpactText: 'Intensitas kobaran ekor Kagutsuchi turun -28%',
      },
    },
  },

  myth_suijin: {
    species: 'myth_suijin',
    displayName: 'Suijin · Ular Naga Samudra',
    taxonomyLabel: 'Naga Samudra Mitologi (Air)',
    locomotionMode: 'serpentine_quad',
    locomotionLabel: 'Naga Samudra Melingkar (Serpentine)',
    footCount: 4,
    hasWings: false,
    primaryElement: 'air',
    palette: {
      rimRgb: [0.22, 0.84, 1.0],
      veinHex: '#38BDF8',
      auraHex: '#0284C7',
      coreGlowHex: '#A5F3FC',
      scarGlowHex: '#67E8F9',
      armorPrimaryHex: '#0369A1',
      armorSecondaryHex: '#BAE6FD',
      inkHex: '#081B2E',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Tanduk Karang Naga',
        anchorBoneId: 'head',
        linkedJutsuIds: ['air_naga_tsunami', 'air_penjara_beku'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Menghimpun gelombang tsunami di tanduk karang',
        breakImpactText: 'Naga Tsunami gagal membekukan & menyempit ke 1 target (-34%)',
      },
      body: {
        slot: 'body',
        organName: 'Sisik Pasang Samudra',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['air_kubah_perisai'],
        damagePenaltyPct: 0.28,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Meliukkan sisik pasang membangun benteng arus',
        breakImpactText: 'Ketahanan arus samudra Suijin melemah -28%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Pusaran Ombak',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['air_hiu_samudra'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Memutar sirip ekor memanggil pusaran ombak',
        breakImpactText: 'Serangan Hiu Samudra turun -32% & kehilangan sapuan area',
      },
    },
  },

  myth_nue: {
    species: 'myth_nue',
    displayName: 'Nue · Chimera Petir Awan',
    taxonomyLabel: 'Chimera Halilintar Mitologi (Petir)',
    locomotionMode: 'quadruped_feline',
    locomotionLabel: '4 Kaki Chimera + Ekor Ular',
    footCount: 4,
    hasWings: false,
    primaryElement: 'petir',
    palette: {
      rimRgb: [0.86, 0.54, 1.0],
      veinHex: '#FACC15',
      auraHex: '#9333EA',
      coreGlowHex: '#FEF08A',
      scarGlowHex: '#C084FC',
      armorPrimaryHex: '#581C87',
      armorSecondaryHex: '#FDE047',
      inkHex: '#130A24',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Wajah Chimera Guntur',
        anchorBoneId: 'head',
        linkedJutsuIds: ['petir_sambaran_langit'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menggeram menarik petir ke tanduk chimera',
        breakImpactText: 'Sambaran Langit turun -32% & gagal memicu Pingsan',
      },
      body: {
        slot: 'body',
        organName: 'Surai Awan Badai',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['petir_roh_dewa', 'petir_badai_langit'],
        damagePenaltyPct: 0.35,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Mengisi badai emas di awan punggung Nue',
        breakImpactText: 'Badai Langit menyempit ke 1 target & daya turun -35%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Ular Halilintar',
        anchorBoneId: 'tail3',
        linkedJutsuIds: ['petir_rantai_belenggu'],
        damagePenaltyPct: 0.30,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Ular ekor mendesis menyiapkan belenggu kilat',
        breakImpactText: 'Belenggu ular ekor kehilangan efek lumpuh & -30% daya',
      },
    },
  },

  myth_kamaitachi: {
    species: 'myth_kamaitachi',
    displayName: 'Kamaitachi · Musang Sabit Topan',
    taxonomyLabel: 'Yokai Sabit Angin Mitologi (Angin)',
    locomotionMode: 'biped_raptor',
    locomotionLabel: '2 Kaki Yokai Lincah (Bipedal)',
    footCount: 2,
    hasWings: false,
    primaryElement: 'angin',
    palette: {
      rimRgb: [0.24, 0.96, 0.72],
      veinHex: '#34D399',
      auraHex: '#10B981',
      coreGlowHex: '#CCFBF1',
      scarGlowHex: '#6EE7B7',
      armorPrimaryHex: '#047857',
      armorSecondaryHex: '#A7F3D0',
      inkHex: '#071E19',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Telinga & Topeng Badai',
        anchorBoneId: 'head',
        linkedJutsuIds: ['angin_shuriken_topan'],
        damagePenaltyPct: 0.30,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Membaca arus udara untuk lemparan shuriken topan',
        breakImpactText: 'Akurasi & daya Shuriken Topan turun -30%',
      },
      body: {
        slot: 'body',
        organName: 'Cakar Sabit Kembar',
        anchorBoneId: 'frontLegNear',
        linkedJutsuIds: ['angin_sayap_garuda', 'angin_tarian_badai'],
        damagePenaltyPct: 0.35,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Menyilangkan sabit kembar menciptakan sayatan hampa',
        breakImpactText: 'Tarian Badai menyempit ke 1 target & turun -35% daya',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Pita Topan',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['angin_tornado_raksasa'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Memutar ekor topan membangun pusaran raksasa',
        breakImpactText: 'Tornado Raksasa kehilangan sapuan penuh & -32% daya',
      },
    },
  },

  myth_genbu: {
    species: 'myth_genbu',
    displayName: 'Genbu · Kura-Kura Urat Bumi',
    taxonomyLabel: 'Penjaga Utara Mitologi (Tanah)',
    locomotionMode: 'quadruped_ursine',
    locomotionLabel: '4 Kaki Zirah Batu + Ular Ekor',
    footCount: 4,
    hasWings: false,
    primaryElement: 'tanah',
    palette: {
      rimRgb: [0.96, 0.72, 0.22],
      veinHex: '#F59E0B',
      auraHex: '#16A34A',
      coreGlowHex: '#FDE68A',
      scarGlowHex: '#FBBF24',
      armorPrimaryHex: '#166534',
      armorSecondaryHex: '#F59E0B',
      inkHex: '#111914',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Kepala Kura-Kura Purba',
        anchorBoneId: 'head',
        linkedJutsuIds: ['tanah_naga_golem'],
        damagePenaltyPct: 0.30,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Menggeram memanggil naga batu dari dalam tanah',
        breakImpactText: 'Hantaman Naga Golem turun -30% & gagal memingsankan',
      },
      body: {
        slot: 'body',
        organName: 'Karapas Obsidian Giok',
        anchorBoneId: 'spineMid',
        linkedJutsuIds: ['tanah_meteor_kuno', 'tanah_gempa_bumi', 'tanah_dinding_besi'],
        damagePenaltyPct: 0.36,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Menyalakan urat emas karapas mengguncang tektonik',
        breakImpactText: 'Gempa & Meteor Kuno menyempit ke 1 target & turun -36%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ular Batu Penjaga',
        anchorBoneId: 'tail3',
        linkedJutsuIds: ['tanah_pilar_batu'],
        damagePenaltyPct: 0.28,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Ular penjaga melilit menyiapkan semburan serpihan batu',
        breakImpactText: 'Serangan ular penjaga Genbu melemah -28%',
      },
    },
  },

  myth_daitengu: {
    species: 'myth_daitengu',
    displayName: 'Daitengu Kurohane · Raja Gagak Badai',
    taxonomyLabel: 'Yokai Agung Mitologi (Angin)',
    locomotionMode: 'avian_winged',
    locomotionLabel: '2 Kaki Pendekar + Sayap Badai Hitam',
    footCount: 2,
    hasWings: true,
    primaryElement: 'angin',
    palette: {
      rimRgb: [0.14, 0.86, 0.58],
      veinHex: '#10B981',
      auraHex: '#047857',
      coreGlowHex: '#6EE7B7',
      scarGlowHex: '#EF4444',
      armorPrimaryHex: '#065F46',
      armorSecondaryHex: '#DC2626',
      inkHex: '#0D1914',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Topeng Merah Daitengu',
        anchorBoneId: 'head',
        linkedJutsuIds: ['gen_kawanan_gagak', 'angin_shuriken_topan'],
        damagePenaltyPct: 0.30,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Topeng merah berpendar memanggil kawanan gagak badai',
        breakImpactText: 'Ilusi gagak & shuriken topan turun -30% & gagal membingungkan',
      },
      body: {
        slot: 'body',
        organName: 'Sayap Gagak Badai',
        anchorBoneId: 'wingNear',
        linkedJutsuIds: ['angin_sayap_garuda', 'angin_tarian_badai'],
        damagePenaltyPct: 0.36,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Membentangkan sayap hitam raksasa membelah langit puncak',
        breakImpactText: 'Sayap Garuda & Tarian Badai menyempit ke 1 target & turun -36%',
      },
      tail: {
        slot: 'tail',
        organName: 'Kipas Daun Keramat',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['angin_tornado_raksasa'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Mengayunkan kipas daun zamrud memicu badai gunung',
        breakImpactText: 'Tornado Raksasa kehilangan sapuan penuh & turun -34%',
      },
    },
  },

  myth_shuten: {
    species: 'myth_shuten',
    displayName: 'Shuten Doji · Oni Agung Oeyama',
    taxonomyLabel: 'Yokai Agung Mitologi (Api)',
    locomotionMode: 'biped_raptor',
    locomotionLabel: '2 Kaki Panglima Oni + Gada Kanabo',
    footCount: 2,
    hasWings: false,
    primaryElement: 'api',
    palette: {
      rimRgb: [0.98, 0.34, 0.16],
      veinHex: '#EF4444',
      auraHex: '#B91C1C',
      coreGlowHex: '#FDE047',
      scarGlowHex: '#F97316',
      armorPrimaryHex: '#1C1917',
      armorSecondaryHex: '#F59E0B',
      inkHex: '#1A0B09',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Tanduk Emas Oni',
        anchorBoneId: 'head',
        linkedJutsuIds: ['api_matahari_jounin', 'tai_fokus_cakra'],
        damagePenaltyPct: 0.30,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Tanduk emas menyala meluapkan aura murka Oni Oeyama',
        breakImpactText: 'Semburan Matahari & buff murka Oni melemah -30%',
      },
      body: {
        slot: 'body',
        organName: 'Zirah Bahu Oeyama',
        anchorBoneId: 'chest',
        linkedJutsuIds: ['api_ledakan_neraka', 'bl_api_hitam'],
        damagePenaltyPct: 0.35,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Menghantamkan dada zirah meledakkan lautan api neraka',
        breakImpactText: 'Ledakan Neraka menyempit ke 1 target & turun -35%',
      },
      tail: {
        slot: 'tail',
        organName: 'Gada Vulkanik Kanabo',
        anchorBoneId: 'tail2',
        linkedJutsuIds: ['tanah_gempa_bumi', 'api_naga_membara'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Mengangkat gada Kanabo membara menghancurkan bumi',
        breakImpactText: 'Hantaman Kanabo turun -34% & gagal membakar',
      },
    },
  },

  elder_yamata: {
    species: 'elder_yamata',
    displayName: 'Yamata no Orochi · Elder Dragon Delapan Kepala',
    taxonomyLabel: 'Elder Dragon Mitologi (Petir)',
    locomotionMode: 'quadruped_feline',
    locomotionLabel: '4 Kaki Elder Dragon + Delapan Kepala & Ekor Pedang',
    footCount: 4,
    hasWings: false,
    primaryElement: 'petir',
    palette: {
      rimRgb: [0.68, 0.42, 0.98],
      veinHex: '#FACC15',
      auraHex: '#7C3AED',
      coreGlowHex: '#93C5FD',
      scarGlowHex: '#FDE047',
      armorPrimaryHex: '#312E81',
      armorSecondaryHex: '#EAB308',
      inkHex: '#0F0B1F',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Mahkota Kepala Utama',
        anchorBoneId: 'head',
        linkedJutsuIds: ['petir_naga_kirin', 'petir_rantai_belenggu'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Delapan kepala serempak mengaum menarik halilintar langit',
        breakImpactText: 'Naga Kirin & Rantai Belenggu turun -32% & gagal melumpuhkan',
      },
      body: {
        slot: 'body',
        organName: 'Sisik Kusanagi Purba',
        anchorBoneId: 'spineMid',
        linkedJutsuIds: ['petir_badai_langit', 'petir_roh_dewa'],
        damagePenaltyPct: 0.36,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Urat emas di sisik Elder Dragon meluapkan badai guntur penuh',
        breakImpactText: 'Badai Langit menyempit ke 1 target & turun -36%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Pedang Langit',
        anchorBoneId: 'tail3',
        linkedJutsuIds: ['petir_sambaran_langit', 'tai_segel_yinyang'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Bilah Kusanagi di ujung ekor membelah arus petir',
        breakImpactText: 'Tebasan ekor Kusanagi melemah -34%',
      },
    },
  },

  elder_amatsu: {
    species: 'elder_amatsu',
    displayName: 'Amatsumagatsuchi · Elder Dragon Badai Surgawi',
    taxonomyLabel: 'Elder Dragon Puncak (Air)',
    locomotionMode: 'serpentine_quad',
    locomotionLabel: 'Naga Langit Melayang + Tirai Awan Badai',
    footCount: 2,
    hasWings: true,
    primaryElement: 'air',
    palette: {
      rimRgb: [0.22, 0.78, 0.98],
      veinHex: '#38BDF8',
      auraHex: '#0284C7',
      coreGlowHex: '#E0F2FE',
      scarGlowHex: '#FDE047',
      armorPrimaryHex: '#E2E8F0',
      armorSecondaryHex: '#0EA5E9',
      inkHex: '#0C1A2B',
    },
    organs: {
      head: {
        slot: 'head',
        organName: 'Tanduk Awan Surgawi',
        anchorBoneId: 'head',
        linkedJutsuIds: ['air_penjara_beku', 'bl_badai_salju'],
        damagePenaltyPct: 0.32,
        stripStatusEffects: true,
        narrowAoeToSingle: false,
        telegraphWarning: 'Tanduk surgawi menghisap udara dingin membentuk badai pembeku',
        breakImpactText: 'Penjara Beku & Badai Salju turun -32% & gagal membekukan',
      },
      body: {
        slot: 'body',
        organName: 'Sirip Tirai Badai',
        anchorBoneId: 'wingNear',
        linkedJutsuIds: ['air_naga_tsunami', 'air_kubah_perisai'],
        damagePenaltyPct: 0.38,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Tirai awan surgawi menggulung memanggil tsunami langit',
        breakImpactText: 'Naga Tsunami menyempit ke 1 target & turun -38%',
      },
      tail: {
        slot: 'tail',
        organName: 'Ekor Pusaran Awan',
        anchorBoneId: 'tail3',
        linkedJutsuIds: ['air_hiu_samudra', 'angin_tornado_raksasa'],
        damagePenaltyPct: 0.34,
        stripStatusEffects: true,
        narrowAoeToSingle: true,
        telegraphWarning: 'Ekor pusaran awan memutar topan air bertekanan ekstrem',
        breakImpactText: 'Serangan pusaran ekor Amatsumagatsuchi melemah -34%',
      },
    },
  },
};

export function resolveVariantTierFromStar(
  starRank = 1,
  explicitTier?: MonsterVariantTier
): MonsterVariantTier {
  if (explicitTier) return explicitTier;
  const s = Math.max(1, Math.floor(starRank));
  if (s >= 21) return 'legenda';
  if (s >= 16) return 'apex';
  if (s >= 11) return 'tetua';
  if (s >= 6) return 'alfa';
  return 'standar';
}

const VARIANT_META: Record<
  MonsterVariantTier,
  {
    label: string;
    shortTag: string;
    accentHex: string;
    rimStrength: number;
    veinStrength: number;
    contrastBoost: number;
    saturationBoost: number;
    prismaticMix: number;
    scaleMultiplier: number;
    telegraphBonusMult: number;
  }
> = {
  standar: {
    label: 'Standar',
    shortTag: 'Standar',
    accentHex: '#D97706',
    rimStrength: 0.24,
    veinStrength: 0.08,
    contrastBoost: 1.0,
    saturationBoost: 1.02,
    prismaticMix: 0,
    scaleMultiplier: 1.0,
    telegraphBonusMult: 1.18,
  },
  alfa: {
    label: 'Varian Alfa',
    shortTag: 'Alfa',
    accentHex: '#EF4444',
    rimStrength: 0.42,
    veinStrength: 0.26,
    contrastBoost: 1.05,
    saturationBoost: 1.08,
    prismaticMix: 0,
    scaleMultiplier: 1.03,
    telegraphBonusMult: 1.24,
  },
  tetua: {
    label: 'Varian Tetua',
    shortTag: 'Tetua',
    accentHex: '#A855F7',
    rimStrength: 0.56,
    veinStrength: 0.42,
    contrastBoost: 1.09,
    saturationBoost: 1.12,
    prismaticMix: 0.06,
    scaleMultiplier: 1.05,
    telegraphBonusMult: 1.28,
  },
  apex: {
    label: 'Varian Apex',
    shortTag: 'Apex',
    accentHex: '#38BDF8',
    rimStrength: 0.72,
    veinStrength: 0.62,
    contrastBoost: 1.14,
    saturationBoost: 1.16,
    prismaticMix: 0.14,
    scaleMultiplier: 1.07,
    telegraphBonusMult: 1.34,
  },
  legenda: {
    label: 'Legenda Prismatik',
    shortTag: 'Legenda',
    accentHex: '#F472B6',
    rimStrength: 0.85,
    veinStrength: 0.78,
    contrastBoost: 1.18,
    saturationBoost: 1.2,
    prismaticMix: 0.36,
    scaleMultiplier: 1.09,
    telegraphBonusMult: 1.4,
  },
};

/**
 * Generates bone-anchored anatomical upgrades for Alfa / Tetua / Apex / Legenda tiers.
 * Each growth locks directly to the deformed skeletal bone matrix and shatters when its partSlot breaks.
 */
function buildVariantAnatomyModules(
  dna: MonsterSpeciesDNA,
  tier: MonsterVariantTier
): VariantAnatomyModule[] {
  if (tier === 'standar') return [];

  const p = dna.palette;
  const mods: VariantAnatomyModule[] = [];

  // Alfa+ (★6+): Secondary crown horns on head + dorsal spine ridge along mid-back
  mods.push({
    id: `${dna.species}_alfa_horns`,
    kind: 'crown_horns',
    boneId: 'head',
    partSlot: 'head',
    offsetX: 2,
    offsetY: -18,
    angleOffsetDeg: -10,
    scale: tier === 'alfa' ? 0.86 : tier === 'tetua' ? 1.0 : 1.16,
    primaryHex: p.armorPrimaryHex,
    secondaryHex: p.armorSecondaryHex,
    emissiveHex: p.veinHex,
    inkHex: p.inkHex,
    breakDetaches: true,
  });

  mods.push({
    id: `${dna.species}_alfa_dorsal`,
    kind: 'dorsal_spines',
    boneId: 'spineMid',
    partSlot: 'body',
    offsetX: 0,
    offsetY: -20,
    angleOffsetDeg: 4,
    scale: tier === 'alfa' ? 0.85 : 1.05,
    primaryHex: p.armorPrimaryHex,
    secondaryHex: p.armorSecondaryHex,
    emissiveHex: p.veinHex,
    inkHex: p.inkHex,
    breakDetaches: true,
  });

  // Tetua+ (★11+): Layered shoulder armor plates + tail blade spikes
  if (tier === 'tetua' || tier === 'apex' || tier === 'legenda') {
    mods.push({
      id: `${dna.species}_tetua_shoulder`,
      kind: 'shoulder_plates',
      boneId: dna.hasWings ? 'wingNear' : 'chest',
      partSlot: 'body',
      offsetX: -6,
      offsetY: -8,
      angleOffsetDeg: -14,
      scale: tier === 'tetua' ? 0.92 : 1.12,
      primaryHex: p.armorPrimaryHex,
      secondaryHex: p.armorSecondaryHex,
      emissiveHex: p.coreGlowHex,
      inkHex: p.inkHex,
      breakDetaches: true,
    });

    mods.push({
      id: `${dna.species}_tetua_tailblade`,
      kind: 'tail_blades',
      boneId: 'tail2',
      partSlot: 'tail',
      offsetX: 10,
      offsetY: -6,
      angleOffsetDeg: 18,
      scale: tier === 'tetua' ? 0.9 : 1.15,
      primaryHex: p.armorPrimaryHex,
      secondaryHex: p.armorSecondaryHex,
      emissiveHex: p.veinHex,
      inkHex: p.inkHex,
      breakDetaches: true,
    });
  }

  // Apex+ (★16+): Asymmetric Apex crest & intense glowing chakra veins
  if (tier === 'apex' || tier === 'legenda') {
    mods.push({
      id: `${dna.species}_apex_crest`,
      kind: 'apex_crest',
      boneId: 'head',
      partSlot: 'head',
      offsetX: 8,
      offsetY: -26,
      angleOffsetDeg: -22,
      scale: tier === 'legenda' ? 1.2 : 1.06,
      primaryHex: p.coreGlowHex,
      secondaryHex: p.veinHex,
      emissiveHex: tier === 'legenda' ? '#F472B6' : p.coreGlowHex,
      inkHex: p.inkHex,
      breakDetaches: true,
    });
  }

  return mods;
}

export function resolveMonsterDesign(
  species: MonsterRigSpecies,
  starRank = 1,
  explicitTier?: MonsterVariantTier,
  isLargeOrBoss = true
): ResolvedMonsterDesign {
  const dna = MONSTER_DESIGN_DNA[species] ?? MONSTER_DESIGN_DNA.magnamaru;
  const tier = resolveVariantTierFromStar(starRank, explicitTier);
  const meta = VARIANT_META[tier];

  return {
    species,
    dna,
    starRank: Math.max(1, Math.floor(starRank)),
    variantTier: tier,
    variantLabel: meta.label,
    variantShortTag: meta.shortTag,
    variantAccentHex: meta.accentHex,
    anatomyModules: buildVariantAnatomyModules(dna, tier),
    shaderProfile: {
      rimRgb: dna.palette.rimRgb,
      rimStrength: meta.rimStrength,
      veinRgb: hexToRgbNorm(dna.palette.veinHex),
      veinStrength: meta.veinStrength,
      contrastBoost: meta.contrastBoost,
      saturationBoost: meta.saturationBoost,
      prismaticMix: meta.prismaticMix,
      scaleMultiplier: meta.scaleMultiplier,
    },
    telegraphEnabled: isLargeOrBoss || tier !== 'standar',
    telegraphBonusMult: meta.telegraphBonusMult,
    enrageHpRatio: tier === 'apex' || tier === 'legenda' ? 0.65 : 0.6,
    criticalHpRatio: 0.3,
  };
}

/**
 * Resolves which anatomical organ (`head`, `body`, or `tail`) powers a given jutsu.
 */
export function resolveJutsuOrganSlot(
  species: MonsterRigSpecies,
  jutsu: JutsuDef
): MonsterPartSlot {
  const dna = MONSTER_DESIGN_DNA[species] ?? MONSTER_DESIGN_DNA.magnamaru;
  for (const slot of ['head', 'body', 'tail'] as const) {
    if (dna.organs[slot].linkedJutsuIds.includes(jutsu.id)) {
      return slot;
    }
  }
  if (jutsu.target === 'semua_musuh') {
    return dna.hasWings ? 'body' : 'tail';
  }
  if (jutsu.category === 'taijutsu') {
    return 'tail';
  }
  if (jutsu.healPercent || jutsu.target === 'diri' || jutsu.target === 'semua_sekutu') {
    return 'body';
  }
  return 'head';
}

/**
 * Determines whether an enemy's chosen signature jutsu should enter a 1-turn
 * anatomical Telegraph Charge-Up state before firing.
 */
export function isJutsuTelegraphCandidate(
  unit: BattleUnit,
  jutsu: JutsuDef
): boolean {
  if (!unit.monsterRigSpecies) return false;
  if (unit.activeTelegraph) return false;
  if (jutsu.target === 'diri' || jutsu.target === 'semua_sekutu') return false;

  const design = resolveMonsterDesign(
    unit.monsterRigSpecies,
    unit.starRank ?? 1,
    unit.variantTier,
    unit.kind === 'boss' || unit.monsterSize === 'large'
  );
  if (!design.telegraphEnabled) return false;

  const organSlot = resolveJutsuOrganSlot(unit.monsterRigSpecies, jutsu);
  const matchingPart = unit.bodyParts?.find((p) => p.slot === organSlot);
  // Only intact organs can charge a full signature telegraph
  if (matchingPart && matchingPart.broken) return false;

  const isSignaturePower =
    jutsu.target === 'semua_musuh' || jutsu.damageMultiplier >= 1.55 || jutsu.cooldown >= 3;
  return isSignaturePower;
}

export interface BrokenOrganPenaltyResult {
  organSlot: MonsterPartSlot;
  organName: string;
  isBroken: boolean;
  damageMult: number;
  stripStatuses: boolean;
  forceSingleTarget: boolean;
  penaltyNote?: string;
}

/**
 * Computes real mechanical consequences when a monster attempts to use a jutsu
 * whose powering anatomical organ (`head` / `body` / `tail`) has been destroyed.
 */
export function evaluateBrokenOrganPenalty(
  species: MonsterRigSpecies | undefined,
  jutsu: JutsuDef,
  bodyParts?: MonsterBodyPartState[]
): BrokenOrganPenaltyResult {
  if (!species || !bodyParts || bodyParts.length === 0) {
    return {
      organSlot: 'head',
      organName: 'Organ',
      isBroken: false,
      damageMult: 1,
      stripStatuses: false,
      forceSingleTarget: false,
    };
  }
  const dna = MONSTER_DESIGN_DNA[species] ?? MONSTER_DESIGN_DNA.magnamaru;
  const organSlot = resolveJutsuOrganSlot(species, jutsu);
  const organSpec = dna.organs[organSlot];
  const partState = bodyParts.find((p) => p.slot === organSlot);

  if (!partState || !partState.broken) {
    return {
      organSlot,
      organName: organSpec.organName,
      isBroken: false,
      damageMult: 1,
      stripStatuses: false,
      forceSingleTarget: false,
    };
  }

  return {
    organSlot,
    organName: organSpec.organName,
    isBroken: true,
    damageMult: Math.max(0.55, 1 - organSpec.damagePenaltyPct),
    stripStatuses: organSpec.stripStatusEffects,
    forceSingleTarget: organSpec.narrowAoeToSingle && jutsu.target === 'semua_musuh',
    penaltyNote: `${organSpec.organName} pecah! ${organSpec.breakImpactText}`,
  };
}

/**
 * Computes phase-aware shader intensity multipliers for Normal -> Amukan -> Kritis.
 */
export function resolvePhaseShaderFactors(phase: MonsterPhase): {
  veinBoost: number;
  rimBoost: number;
  pulseRate: number;
} {
  if (phase === 'critical') {
    return { veinBoost: 1.75, rimBoost: 1.45, pulseRate: 5.4 };
  }
  if (phase === 'rage') {
    return { veinBoost: 1.38, rimBoost: 1.24, pulseRate: 3.6 };
  }
  return { veinBoost: 0.72, rimBoost: 0.9, pulseRate: 1.8 };
}
