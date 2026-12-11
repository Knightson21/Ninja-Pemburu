import { resolvePetRigProfile, type PetLocomotionKind } from './skinnedPetMesh';
import type { ElementType, JutsuCategory, PetSkillDef, PetSpeciesDef } from './types';

export type PetSkillDeliveryMode =
  | 'melee_pounce'
  | 'dive_strike'
  | 'shell_charge'
  | 'projectile'
  | 'sky_strike'
  | 'ground_eruption'
  | 'illusion'
  | 'support_aura';

export interface PetSkillChoreographyDef {
  delivery: PetSkillDeliveryMode;
  visualCategory: JutsuCategory;
  mappedJutsuVisualId: string;
  subtitle: string;
  impactLabel?: string;
  shakeLevel: 'ringan' | 'sedang' | 'kuat';
  triggerLightningSky?: boolean;
  isEvolutionUltimate?: boolean;
  actionVerb: string;
}

const PET_SKILL_CHOREOGRAPHY_MAP: Record<string, PetSkillChoreographyDef> = {
  // 1. INUMARU — Anjing Ninja (Angin / Quadruped)
  ps_inu_1: {
    delivery: 'melee_pounce',
    visualCategory: 'angin',
    mappedJutsuVisualId: 'angin_tebasan_badai',
    subtitle: 'Jurus Pet · Terjangan Taring',
    shakeLevel: 'ringan',
    actionVerb: 'menerjang',
  },
  ps_inu_2: {
    delivery: 'support_aura',
    visualCategory: 'taijutsu',
    mappedJutsuVisualId: 'tai_fokus_cakra',
    subtitle: 'Jurus Pet · Lolongan Semangat',
    shakeLevel: 'ringan',
    actionVerb: 'melolong menyalurkan semangat',
  },
  ps_inu_3: {
    delivery: 'melee_pounce',
    visualCategory: 'angin',
    mappedJutsuVisualId: 'angin_bilah_topan',
    subtitle: 'Jurus Pet · Cakaran Badai',
    shakeLevel: 'sedang',
    actionVerb: 'mencakar ganas',
  },
  ps_inu_4: {
    delivery: 'melee_pounce',
    visualCategory: 'angin',
    mappedJutsuVisualId: 'angin_tornado_raksasa',
    subtitle: 'Jurus Evolusi · Badai Kembar',
    impactLabel: 'BADAI SERIGALA KEMBAR!',
    shakeLevel: 'kuat',
    isEvolutionUltimate: true,
    actionVerb: 'menerjang dalam pusaran kembar',
  },

  // 2. KITSUNE — Rubah Api Suci (Api / Quadruped)
  ps_kit_1: {
    delivery: 'projectile',
    visualCategory: 'api',
    mappedJutsuVisualId: 'api_bola_api',
    subtitle: 'Jurus Pet · Api Rubah',
    shakeLevel: 'ringan',
    actionVerb: 'menyemburkan bola api',
  },
  ps_kit_2: {
    delivery: 'support_aura',
    visualCategory: 'api',
    mappedJutsuVisualId: 'air_embun_pemulih',
    subtitle: 'Jurus Pet · Api Pemulih',
    shakeLevel: 'ringan',
    actionVerb: 'menyelimuti dengan api hangat',
  },
  ps_kit_3: {
    delivery: 'sky_strike',
    visualCategory: 'api',
    mappedJutsuVisualId: 'api_bunga_phoenix',
    subtitle: 'Jurus Pet · Hujan Bara',
    shakeLevel: 'sedang',
    actionVerb: 'menghujankan bara ekor',
  },
  ps_kit_4: {
    delivery: 'sky_strike',
    visualCategory: 'api',
    mappedJutsuVisualId: 'api_matahari_jounin',
    subtitle: 'Jurus Evolusi · Ekor Sembilan',
    impactLabel: 'AMUKAN EKOR SEMBILAN!',
    shakeLevel: 'kuat',
    isEvolutionUltimate: true,
    actionVerb: 'melepaskan amukan sembilan ekor',
  },

  // 3. GENBU — Kura-kura Benteng (Tanah / Heavy Quadruped)
  ps_gen_1: {
    delivery: 'shell_charge',
    visualCategory: 'tanah',
    mappedJutsuVisualId: 'tanah_pilar_batu',
    subtitle: 'Jurus Pet · Tubrukan Cangkang',
    shakeLevel: 'sedang',
    actionVerb: 'menubruk keras',
  },
  ps_gen_2: {
    delivery: 'support_aura',
    visualCategory: 'tanah',
    mappedJutsuVisualId: 'tanah_dinding_besi',
    subtitle: 'Jurus Pet · Benteng Tempurung',
    shakeLevel: 'ringan',
    actionVerb: 'membangkitkan perisai batu',
  },
  ps_gen_3: {
    delivery: 'support_aura',
    visualCategory: 'air',
    mappedJutsuVisualId: 'air_berkah_samudra',
    subtitle: 'Jurus Pet · Mata Air Suci',
    shakeLevel: 'ringan',
    actionVerb: 'mengalirkan mata air kehidupan',
  },
  ps_gen_4: {
    delivery: 'ground_eruption',
    visualCategory: 'tanah',
    mappedJutsuVisualId: 'tanah_gempa_bumi',
    subtitle: 'Jurus Evolusi · Gempa Genbu',
    impactLabel: 'HENTAKAN GEMPA GENBU!',
    shakeLevel: 'kuat',
    isEvolutionUltimate: true,
    actionVerb: 'menghentak mengguncang bumi',
  },

  // 4. TAKA — Elang Petir Langit (Petir / Avian)
  ps_tak_1: {
    delivery: 'dive_strike',
    visualCategory: 'petir',
    mappedJutsuVisualId: 'petir_sengatan_kilat',
    subtitle: 'Jurus Pet · Tebasan Sayap Kilat',
    shakeLevel: 'ringan',
    actionVerb: 'menyambar tajam',
  },
  ps_tak_2: {
    delivery: 'sky_strike',
    visualCategory: 'petir',
    mappedJutsuVisualId: 'petir_sambaran_langit',
    subtitle: 'Jurus Pet · Jeritan Guntur',
    shakeLevel: 'sedang',
    triggerLightningSky: true,
    actionVerb: 'memekik memanggil petir',
  },
  ps_tak_3: {
    delivery: 'sky_strike',
    visualCategory: 'petir',
    mappedJutsuVisualId: 'petir_badai_langit',
    subtitle: 'Jurus Pet · Badai Bulu Listrik',
    shakeLevel: 'sedang',
    triggerLightningSky: true,
    actionVerb: 'menghujankan bulu petir',
  },
  ps_tak_4: {
    delivery: 'dive_strike',
    visualCategory: 'petir',
    mappedJutsuVisualId: 'petir_naga_kirin',
    subtitle: 'Jurus Evolusi · Sambar Garuda',
    impactLabel: 'SAMBAR LANGIT GARUDA!',
    shakeLevel: 'kuat',
    triggerLightningSky: true,
    isEvolutionUltimate: true,
    actionVerb: 'menukik bersama halilintar langit',
  },

  // 5. KURO — Kucing Bayangan Bulan (Air / Feline)
  ps_kur_1: {
    delivery: 'melee_pounce',
    visualCategory: 'air',
    mappedJutsuVisualId: 'bl_panther_hitam',
    subtitle: 'Jurus Pet · Cakar Bayangan',
    shakeLevel: 'ringan',
    actionVerb: 'menerkam secepat bayangan',
  },
  ps_kur_2: {
    delivery: 'illusion',
    visualCategory: 'genjutsu',
    mappedJutsuVisualId: 'gen_tatapan_pusing',
    subtitle: 'Jurus Pet · Tatapan Beku',
    shakeLevel: 'sedang',
    actionVerb: 'mengunci dengan tatapan ilusi',
  },
  ps_kur_3: {
    delivery: 'support_aura',
    visualCategory: 'air',
    mappedJutsuVisualId: 'air_embun_pemulih',
    subtitle: 'Jurus Pet · Kabut Pemulih',
    shakeLevel: 'ringan',
    actionVerb: 'menebarkan kabut pemulih',
  },
  ps_kur_4: {
    delivery: 'illusion',
    visualCategory: 'genjutsu',
    mappedJutsuVisualId: 'bl_ilusi_bulan',
    subtitle: 'Jurus Evolusi · Gerhana Bayangan',
    impactLabel: 'GERHANA BAYANGAN!',
    shakeLevel: 'kuat',
    isEvolutionUltimate: true,
    actionVerb: 'menyelubungi arena dalam gerhana',
  },

  // 6. BURU — Burung Pengintai (Angin / Avian)
  ps_ns_buru_1: {
    delivery: 'dive_strike',
    visualCategory: 'angin',
    mappedJutsuVisualId: 'angin_sayap_garuda',
    subtitle: 'Jurus Pet · Cakar Pengintai',
    shakeLevel: 'ringan',
    actionVerb: 'menukik menggores',
  },
  ps_ns_buru_2: {
    delivery: 'support_aura',
    visualCategory: 'angin',
    mappedJutsuVisualId: 'tai_fokus_cakra',
    subtitle: 'Jurus Pet · Sinyal Taktis',
    shakeLevel: 'ringan',
    actionVerb: 'memancarkan sinyal taktis',
  },
  ps_ns_buru_3: {
    delivery: 'projectile',
    visualCategory: 'angin',
    mappedJutsuVisualId: 'angin_shuriken_topan',
    subtitle: 'Jurus Pet · Pusaran Bulu Tajam',
    shakeLevel: 'sedang',
    actionVerb: 'melontarkan pusaran bulu baja',
  },
  ps_ns_buru_4: {
    delivery: 'dive_strike',
    visualCategory: 'angin',
    mappedJutsuVisualId: 'angin_tarian_badai',
    subtitle: 'Jurus Evolusi · Serbuan Topan',
    impactLabel: 'SERBUAN TOPAN PENGINTAI!',
    shakeLevel: 'kuat',
    isEvolutionUltimate: true,
    actionVerb: 'menerjang dalam serbuan topan',
  },

  // 7. MIKAN TANUKI — Rakun Jeruk (Tanah / Biped Beast)
  ps_ns_mikan_1: {
    delivery: 'projectile',
    visualCategory: 'tanah',
    mappedJutsuVisualId: 'tanah_pilar_batu',
    subtitle: 'Jurus Pet · Lemparan Jeruk Chakra',
    shakeLevel: 'ringan',
    actionVerb: 'melempar jeruk chakra',
  },
  ps_ns_mikan_2: {
    delivery: 'support_aura',
    visualCategory: 'air',
    mappedJutsuVisualId: 'air_embun_pemulih',
    subtitle: 'Jurus Pet · Sari Mikan Pemulih',
    shakeLevel: 'ringan',
    actionVerb: 'membagikan sari mikan hangat',
  },
  ps_ns_mikan_3: {
    delivery: 'support_aura',
    visualCategory: 'tanah',
    mappedJutsuVisualId: 'tanah_dinding_besi',
    subtitle: 'Jurus Pet · Tabuhan Benteng',
    shakeLevel: 'ringan',
    actionVerb: 'menabuh gendang pelindung',
  },
  ps_ns_mikan_4: {
    delivery: 'ground_eruption',
    visualCategory: 'tanah',
    mappedJutsuVisualId: 'tanah_golem_penghancur',
    subtitle: 'Jurus Evolusi · Guncangan Tanuki',
    impactLabel: 'GUNCANGAN TANUKI RAKSASA!',
    shakeLevel: 'kuat',
    isEvolutionUltimate: true,
    actionVerb: 'melompat menghentak arena',
  },

  // 8. MIKO KITSUNE — Pendeta Rubah (Api / Biped Beast)
  ps_ns_miko_1: {
    delivery: 'projectile',
    visualCategory: 'api',
    mappedJutsuVisualId: 'api_bola_api',
    subtitle: 'Jurus Pet · Lentera Api Kuil',
    shakeLevel: 'ringan',
    actionVerb: 'meluncurkan lentera api kuil',
  },
  ps_ns_miko_2: {
    delivery: 'support_aura',
    visualCategory: 'api',
    mappedJutsuVisualId: 'air_berkah_samudra',
    subtitle: 'Jurus Pet · Tarian Penyucian',
    shakeLevel: 'ringan',
    actionVerb: 'menari memulihkan tuannya',
  },
  ps_ns_miko_3: {
    delivery: 'ground_eruption',
    visualCategory: 'api',
    mappedJutsuVisualId: 'api_ledakan_neraka',
    subtitle: 'Jurus Pet · Segel Kobaran Rubah',
    shakeLevel: 'sedang',
    actionVerb: 'meledakkan segel kobaran rubah',
  },
  ps_ns_miko_4: {
    delivery: 'sky_strike',
    visualCategory: 'api',
    mappedJutsuVisualId: 'api_naga_membara',
    subtitle: 'Jurus Evolusi · Sembilan Jimat',
    impactLabel: 'API SURGAWI SEMBILAN JIMAT!',
    shakeLevel: 'kuat',
    isEvolutionUltimate: true,
    actionVerb: 'memanggil badai sembilan jimat api',
  },

  // 9. KARASU BIKSU — Gagak Petapa (Petir / Avian)
  ps_ns_karasu_1: {
    delivery: 'dive_strike',
    visualCategory: 'petir',
    mappedJutsuVisualId: 'petir_tombak_halilintar',
    subtitle: 'Jurus Pet · Tongkat Petir',
    shakeLevel: 'ringan',
    actionVerb: 'menyambar dengan tongkat petir',
  },
  ps_ns_karasu_2: {
    delivery: 'illusion',
    visualCategory: 'genjutsu',
    mappedJutsuVisualId: 'gen_kawanan_gagak',
    subtitle: 'Jurus Pet · Mantra Pembeku',
    shakeLevel: 'sedang',
    actionVerb: 'merapal mantra pembeku gagak',
  },
  ps_ns_karasu_3: {
    delivery: 'sky_strike',
    visualCategory: 'petir',
    mappedJutsuVisualId: 'petir_badai_langit',
    subtitle: 'Jurus Pet · Badai Sayap Hitam',
    shakeLevel: 'sedang',
    triggerLightningSky: true,
    actionVerb: 'mengibas badai sayap petir',
  },
  ps_ns_karasu_4: {
    delivery: 'sky_strike',
    visualCategory: 'petir',
    mappedJutsuVisualId: 'petir_roh_dewa',
    subtitle: 'Jurus Evolusi · Penghakiman Dewa',
    impactLabel: 'PENGHAKIMAN TONGKAT DEWA!',
    shakeLevel: 'kuat',
    triggerLightningSky: true,
    isEvolutionUltimate: true,
    actionVerb: 'menurunkan penghakiman halilintar',
  },
};

const FALLBACK_JUTSU_BY_ELEMENT: Record<ElementType, string> = {
  api: 'api_bola_api',
  air: 'air_peluru_air',
  petir: 'petir_sambaran_langit',
  angin: 'angin_tebasan_badai',
  tanah: 'tanah_gempa_bumi',
};

export function resolvePetSkillChoreography(
  skill: PetSkillDef,
  species?: PetSpeciesDef | null
): PetSkillChoreographyDef {
  const exact = PET_SKILL_CHOREOGRAPHY_MAP[skill.id];
  if (exact) return exact;

  const elem: ElementType = species?.element ?? 'angin';
  const profile = resolvePetRigProfile(species?.id, species?.visualType, species?.spriteImageUrl);

  if (skill.target === 'pemilik' || (skill.damageMultiplier <= 0 && skill.healPercent)) {
    return {
      delivery: 'support_aura',
      visualCategory: elem,
      mappedJutsuVisualId: 'air_embun_pemulih',
      subtitle: 'Jurus Pet · Dukungan Roh',
      shakeLevel: 'ringan',
      actionVerb: 'menyalurkan dukungan chakra',
    };
  }

  const isAoe = skill.target === 'semua_musuh';
  const isUltimate = skill.unlockLevel >= 10;
  let delivery: PetSkillDeliveryMode = 'projectile';
  if (isAoe) {
    delivery = elem === 'tanah' ? 'ground_eruption' : 'sky_strike';
  } else if (profile.locomotion === 'avian') {
    delivery = 'dive_strike';
  } else if (profile.locomotion === 'heavy_quadruped') {
    delivery = 'shell_charge';
  } else {
    delivery = 'melee_pounce';
  }

  return {
    delivery,
    visualCategory: elem,
    mappedJutsuVisualId: FALLBACK_JUTSU_BY_ELEMENT[elem],
    subtitle: isUltimate ? 'Jurus Evolusi Pet' : 'Jurus Spesial Pet',
    impactLabel: isUltimate ? `${skill.name.toUpperCase()}!` : undefined,
    shakeLevel: isUltimate ? 'kuat' : isAoe ? 'sedang' : 'ringan',
    triggerLightningSky: elem === 'petir' && (isAoe || isUltimate),
    isEvolutionUltimate: isUltimate,
    actionVerb: getPetBasicAttackVerb(profile.locomotion),
  };
}

export function isPetMeleeDelivery(delivery: PetSkillDeliveryMode): boolean {
  return delivery === 'melee_pounce' || delivery === 'dive_strike' || delivery === 'shell_charge';
}

export function getPetBasicAttackVerb(locomotion: PetLocomotionKind): string {
  switch (locomotion) {
    case 'avian':
      return 'menyambar tajam';
    case 'heavy_quadruped':
      return 'menubruk keras';
    case 'feline':
      return 'mencakar secepat kilat';
    case 'biped_beast':
      return 'melompat menghantam';
    default:
      return 'menerjang';
  }
}
