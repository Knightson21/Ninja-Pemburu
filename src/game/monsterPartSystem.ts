import type {
  BattleUnit,
  EnemyVisualType,
  MonsterBodyPartState,
  MonsterPartSlot,
  MonsterPhase,
  MonsterRigSpecies,
  StatusEffectType,
} from './types';

export interface MonsterPartBlueprint {
  slot: MonsterPartSlot;
  name: string;
  anchorX: number;
  anchorY: number;
  hpRatio: number;
  breakDebuff: StatusEffectType;
  breakNote: string;
}

export const MONSTER_PART_BLUEPRINTS: Record<MonsterRigSpecies, MonsterPartBlueprint[]> = {
  izuchi_bara: [
    {
      slot: 'head',
      name: 'Jambul Bara',
      anchorX: 68,
      anchorY: 88,
      hpRatio: 0.34,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Pertahanan Kadal Bara turun saat jambul retak',
    },
    {
      slot: 'tail',
      name: 'Ekor Sabit Rimba',
      anchorX: 196,
      anchorY: 96,
      hpRatio: 0.36,
      breakDebuff: 'lemah_serang',
      breakNote: 'Tebasan ekor sabit melemah drastis',
    },
  ],
  tengu_kecil: [
    {
      slot: 'head',
      name: 'Paruh Cadas',
      anchorX: 88,
      anchorY: 74,
      hpRatio: 0.35,
      breakDebuff: 'pingsan',
      breakNote: 'Gagak Cadas pusing sesaat saat paruh retak',
    },
    {
      slot: 'body',
      name: 'Sayap Tebing',
      anchorX: 168,
      anchorY: 96,
      hpRatio: 0.38,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Manuver udara tebing terganggu',
    },
  ],
  serigala_petir: [
    {
      slot: 'head',
      name: 'Taring Statis',
      anchorX: 76,
      anchorY: 112,
      hpRatio: 0.34,
      breakDebuff: 'lemah_serang',
      breakNote: 'Muatan petir taring Musang Kilat berkurang',
    },
    {
      slot: 'tail',
      name: 'Ekor Cambuk Kilat',
      anchorX: 196,
      anchorY: 136,
      hpRatio: 0.35,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Stabilitas listrik statis pecah',
    },
  ],
  magnamaru: [
    {
      slot: 'head',
      name: 'Kepala & Moncong Beruang',
      anchorX: 88,
      anchorY: 86,
      hpRatio: 0.28,
      breakDebuff: 'pingsan',
      breakNote: 'Moncong Kaki Biru retak & memicu pingsan',
    },
    {
      slot: 'body',
      name: 'Zirah Bahu Kaki Biru',
      anchorX: 142,
      anchorY: 108,
      hpRatio: 0.34,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Pelat punggung biru retak, pertahanan turun',
    },
    {
      slot: 'tail',
      name: 'Lengan Cakar Baja',
      anchorX: 160,
      anchorY: 152,
      hpRatio: 0.30,
      breakDebuff: 'lemah_serang',
      breakNote: 'Pelindung lengan Kaki Biru pecah, cakaran melemah',
    },
  ],
  gosu_haraga: [
    {
      slot: 'head',
      name: 'Mahkota Tanduk Kristal',
      anchorX: 102,
      anchorY: 46,
      hpRatio: 0.30,
      breakDebuff: 'pingsan',
      breakNote: 'Tanduk kristal embun patah & memicu pingsan',
    },
    {
      slot: 'body',
      name: 'Lengan Pelat Embun',
      anchorX: 162,
      anchorY: 142,
      hpRatio: 0.34,
      breakDebuff: 'lemah_serang',
      breakNote: 'Lapisan es lengan hancur, hantaman melemah',
    },
    {
      slot: 'tail',
      name: 'Punggung Kristal Beku',
      anchorX: 178,
      anchorY: 128,
      hpRatio: 0.32,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Perisai embun beku retak',
    },
  ],
  tamamitsune: [
    {
      slot: 'head',
      name: 'Mahkota Sirip Rawa',
      anchorX: 74,
      anchorY: 74,
      hpRatio: 0.28,
      breakDebuff: 'pingsan',
      breakNote: 'Sirip kepala Lembayung robek & fokus buyar',
    },
    {
      slot: 'body',
      name: 'Sisik Sutra Lembayung',
      anchorX: 138,
      anchorY: 114,
      hpRatio: 0.34,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Lapisan kabut sutra pecah, lebih rentan',
    },
    {
      slot: 'tail',
      name: 'Ekor Kipas Kabut',
      anchorX: 204,
      anchorY: 102,
      hpRatio: 0.30,
      breakDebuff: 'lemah_serang',
      breakNote: 'Kipas sutra terbelah, gelombang kabut melemah',
    },
  ],
  tengu_bishaten: [
    {
      slot: 'head',
      name: 'Jambul Malam',
      anchorX: 104,
      anchorY: 56,
      hpRatio: 0.29,
      breakDebuff: 'pingsan',
      breakNote: 'Jambul Bayang Rimba patah & memicu pusing',
    },
    {
      slot: 'body',
      name: 'Sayap Sabit Rimba',
      anchorX: 184,
      anchorY: 104,
      hpRatio: 0.34,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Sayap sabit robek, pertahanan turun',
    },
    {
      slot: 'tail',
      name: 'Ekor Pengait Gelap',
      anchorX: 182,
      anchorY: 168,
      hpRatio: 0.30,
      breakDebuff: 'lemah_serang',
      breakNote: 'Bilah ekor sabit patah, serangan turun',
    },
  ],
  raijinga: [
    {
      slot: 'head',
      name: 'Tanduk Guntur Kembar',
      anchorX: 68,
      anchorY: 72,
      hpRatio: 0.28,
      breakDebuff: 'pingsan',
      breakNote: 'Tanduk Surya Guntur patah, arus petir korslet',
    },
    {
      slot: 'body',
      name: 'Pelat Bahu Petir',
      anchorX: 136,
      anchorY: 102,
      hpRatio: 0.35,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Lempeng guntur bahu retak, pertahanan turun',
    },
    {
      slot: 'tail',
      name: 'Ekor Pecut Surya',
      anchorX: 208,
      anchorY: 92,
      hpRatio: 0.30,
      breakDebuff: 'lemah_serang',
      breakNote: 'Ujung pecut kilat putus, serangan berkurang',
    },
  ],
  naga_merah: [
    {
      slot: 'head',
      name: 'Mahkota Tanduk Urat Bumi',
      anchorX: 64,
      anchorY: 68,
      hpRatio: 0.28,
      breakDebuff: 'pingsan',
      breakNote: 'Tanduk Raja Bara patah, naga terhuyung',
    },
    {
      slot: 'body',
      name: 'Sayap & Inti Bara',
      anchorX: 174,
      anchorY: 82,
      hpRatio: 0.35,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Sayap obsidian robek & dada retak, pertahanan turun',
    },
    {
      slot: 'tail',
      name: 'Ekor Pedang Magma',
      anchorX: 208,
      anchorY: 122,
      hpRatio: 0.30,
      breakDebuff: 'lemah_serang',
      breakNote: 'Bilah magma ekor terpotong, serangan melemah',
    },
  ],
  myth_kagutsuchi: [
    {
      slot: 'head',
      name: 'Mahkota Jambul Bara',
      anchorX: 74,
      anchorY: 78,
      hpRatio: 0.27,
      breakDebuff: 'pingsan',
      breakNote: 'Jambul api Kagutsuchi retak & memicu Pingsan!',
    },
    {
      slot: 'body',
      name: 'Sayap Magma Kembar',
      anchorX: 174,
      anchorY: 72,
      hpRatio: 0.35,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Perisai kobaran sayap pecah — pertahanan turun drastis!',
    },
    {
      slot: 'tail',
      name: 'Ekor Bulu Phoenix',
      anchorX: 204,
      anchorY: 146,
      hpRatio: 0.28,
      breakDebuff: 'lemah_serang',
      breakNote: 'Bulu bara ekor rontok — semburan api melemah!',
    },
  ],
  myth_suijin: [
    {
      slot: 'head',
      name: 'Tanduk Karang Naga',
      anchorX: 72,
      anchorY: 66,
      hpRatio: 0.28,
      breakDebuff: 'pingsan',
      breakNote: 'Tanduk karang Suijin patah & fokus buyar!',
    },
    {
      slot: 'body',
      name: 'Sisik Pasang Samudra',
      anchorX: 122,
      anchorY: 136,
      hpRatio: 0.35,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Sisik pasang terkoyak — pertahanan melemah!',
    },
    {
      slot: 'tail',
      name: 'Ekor Pusaran Ombak',
      anchorX: 204,
      anchorY: 112,
      hpRatio: 0.28,
      breakDebuff: 'lemah_serang',
      breakNote: 'Pusaran ekor mereda — gelombang pasang melemah!',
    },
  ],
  myth_nue: [
    {
      slot: 'head',
      name: 'Wajah Chimera Guntur',
      anchorX: 64,
      anchorY: 108,
      hpRatio: 0.27,
      breakDebuff: 'pingsan',
      breakNote: 'Konsentrasi petir Nue korslet & Pingsan!',
    },
    {
      slot: 'body',
      name: 'Surai Awan Badai',
      anchorX: 126,
      anchorY: 88,
      hpRatio: 0.35,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Selubung awan badai terbelah — pertahanan retak!',
    },
    {
      slot: 'tail',
      name: 'Ekor Ular Halilintar',
      anchorX: 206,
      anchorY: 64,
      hpRatio: 0.29,
      breakDebuff: 'lemah_serang',
      breakNote: 'Ular ekor petir terpotong — serangan listrik turun!',
    },
  ],
  myth_kamaitachi: [
    {
      slot: 'head',
      name: 'Telinga & Topeng Badai',
      anchorX: 68,
      anchorY: 64,
      hpRatio: 0.26,
      breakDebuff: 'pingsan',
      breakNote: 'Keseimbangan topan Kamaitachi goyah & Pingsan!',
    },
    {
      slot: 'body',
      name: 'Cakar Sabit Kembar',
      anchorX: 98,
      anchorY: 132,
      hpRatio: 0.34,
      breakDebuff: 'lemah_serang',
      breakNote: 'Bilah sabit retak — sayatan angin melemah!',
    },
    {
      slot: 'tail',
      name: 'Ekor Pita Topan',
      anchorX: 206,
      anchorY: 102,
      hpRatio: 0.28,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Pita angin sobek — kelincahan & pertahanan turun!',
    },
  ],
  myth_genbu: [
    {
      slot: 'head',
      name: 'Kepala Kura-Kura Purba',
      anchorX: 54,
      anchorY: 112,
      hpRatio: 0.28,
      breakDebuff: 'pingsan',
      breakNote: 'Rahang batu Genbu retak & memicu Pingsan!',
    },
    {
      slot: 'body',
      name: 'Karapas Obsidian Giok',
      anchorX: 136,
      anchorY: 94,
      hpRatio: 0.38,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Lempeng karapas raksasa retak — zirah bumi terbuka!',
    },
    {
      slot: 'tail',
      name: 'Ular Batu Penjaga',
      anchorX: 206,
      anchorY: 68,
      hpRatio: 0.28,
      breakDebuff: 'lemah_serang',
      breakNote: 'Ular ekor batu lumpuh — gempuran tanah melemah!',
    },
  ],
  myth_daitengu: [
    {
      slot: 'head',
      name: 'Topeng Merah Daitengu',
      anchorX: 112,
      anchorY: 64,
      hpRatio: 0.27,
      breakDebuff: 'pingsan',
      breakNote: 'Topeng keramat Daitengu retak & fokus badainya buyar!',
    },
    {
      slot: 'body',
      name: 'Sayap Gagak Badai',
      anchorX: 192,
      anchorY: 82,
      hpRatio: 0.35,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Sayap hitam raksasa robek — pertahanan & angin topan menyempit!',
    },
    {
      slot: 'tail',
      name: 'Kipas Daun Keramat',
      anchorX: 54,
      anchorY: 128,
      hpRatio: 0.28,
      breakDebuff: 'lemah_serang',
      breakNote: 'Kipas daun zamrud patah — hembusan badai melemah drastis!',
    },
  ],
  myth_shuten: [
    {
      slot: 'head',
      name: 'Tanduk Emas Oni',
      anchorX: 84,
      anchorY: 58,
      hpRatio: 0.28,
      breakDebuff: 'pingsan',
      breakNote: 'Tanduk kembar Shuten Doji patah & memicu Pingsan!',
    },
    {
      slot: 'body',
      name: 'Zirah Bahu Oeyama',
      anchorX: 146,
      anchorY: 86,
      hpRatio: 0.36,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Pelat zirah hitam-emas Oeyama hancur — pertahanan terbuka!',
    },
    {
      slot: 'tail',
      name: 'Gada Vulkanik Kanabo',
      anchorX: 204,
      anchorY: 162,
      hpRatio: 0.30,
      breakDebuff: 'lemah_serang',
      breakNote: 'Duri bara Kanabo retak — hantaman brutal Oni melemah!',
    },
  ],
  elder_yamata: [
    {
      slot: 'head',
      name: 'Mahkota Kepala Utama',
      anchorX: 82,
      anchorY: 66,
      hpRatio: 0.28,
      breakDebuff: 'pingsan',
      breakNote: 'Tanduk kepala utama Orochi retak — koordinasi delapan kepala kacau!',
    },
    {
      slot: 'body',
      name: 'Sisik Kusanagi Purba',
      anchorX: 132,
      anchorY: 126,
      hpRatio: 0.37,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Urat petir sisik Elder Dragon pecah — pertahanan turun drastis!',
    },
    {
      slot: 'tail',
      name: 'Ekor Pedang Langit',
      anchorX: 214,
      anchorY: 74,
      hpRatio: 0.30,
      breakDebuff: 'lemah_serang',
      breakNote: 'Bilah ekor Kusanagi sompel — sambaran halilintar melemah!',
    },
  ],
  elder_amatsu: [
    {
      slot: 'head',
      name: 'Tanduk Awan Surgawi',
      anchorX: 64,
      anchorY: 58,
      hpRatio: 0.27,
      breakDebuff: 'pingsan',
      breakNote: 'Tanduk surgawi Amatsumagatsuchi retak & arus badai terhenti sejenak!',
    },
    {
      slot: 'body',
      name: 'Sirip Tirai Badai',
      anchorX: 146,
      anchorY: 94,
      hpRatio: 0.36,
      breakDebuff: 'lemah_tahan',
      breakNote: 'Selendang sirip badai robek — pelindung angin-air runtuh!',
    },
    {
      slot: 'tail',
      name: 'Ekor Pusaran Awan',
      anchorX: 196,
      anchorY: 178,
      hpRatio: 0.30,
      breakDebuff: 'lemah_serang',
      breakNote: 'Pusaran awan ekor terurai — badai surgawi melemah!',
    },
  ],
};

export function inferMonsterRigSpeciesFromVisual(
  visualType?: EnemyVisualType,
  isBoss?: boolean
): MonsterRigSpecies | undefined {
  if (!visualType) return isBoss ? 'magnamaru' : undefined;
  switch (visualType) {
    case 'ginkotsu':
      return 'magnamaru';
    case 'kitsune_boss':
      return 'tamamitsune';
    case 'orochi_boss':
      return 'raijinga';
    case 'shogun_boss':
      return 'naga_merah';
    default:
      return isBoss ? 'magnamaru' : undefined;
  }
}

export function createMonsterBodyParts(
  species: MonsterRigSpecies,
  maxHp: number
): MonsterBodyPartState[] {
  const blueprints = MONSTER_PART_BLUEPRINTS[species] ?? MONSTER_PART_BLUEPRINTS.magnamaru;
  return blueprints.map((bp) => {
    const partMaxHp = Math.max(40, Math.round(maxHp * bp.hpRatio));
    return {
      slot: bp.slot,
      name: bp.name,
      hp: partMaxHp,
      maxHp: partMaxHp,
      broken: false,
      anchorX: bp.anchorX,
      anchorY: bp.anchorY,
      breakDebuff: bp.breakDebuff,
      breakNote: bp.breakNote,
    };
  });
}

export function getMonsterPhase(hp: number, maxHp: number): MonsterPhase {
  if (maxHp <= 0) return 'normal';
  const ratio = hp / maxHp;
  if (ratio <= 0.25) return 'critical';
  if (ratio <= 0.5) return 'rage';
  return 'normal';
}

export function getMonsterPhaseAtkMultiplier(phase?: MonsterPhase): number {
  if (phase === 'critical') return 1.32;
  if (phase === 'rage') return 1.2;
  return 1.0;
}

export function applyDamageToMonsterParts(
  unit: BattleUnit,
  damage: number,
  isAoe: boolean
): {
  nextParts: MonsterBodyPartState[] | undefined;
  nextFocusedSlot: MonsterPartSlot | undefined;
  newlyBrokenParts: MonsterBodyPartState[];
} {
  if (!unit.bodyParts || unit.bodyParts.length === 0 || damage <= 0) {
    return {
      nextParts: unit.bodyParts,
      nextFocusedSlot: unit.focusedPartSlot,
      newlyBrokenParts: [],
    };
  }

  const activeFocus =
    unit.focusedPartSlot && unit.bodyParts.some((p) => p.slot === unit.focusedPartSlot && !p.broken)
      ? unit.focusedPartSlot
      : unit.bodyParts.find((p) => !p.broken)?.slot;

  const newlyBrokenParts: MonsterBodyPartState[] = [];

  const nextParts = unit.bodyParts.map((part) => {
    if (part.broken) return part;
    const isFocused = part.slot === activeFocus;
    const partDamage = isFocused
      ? Math.round(damage * 1.08)
      : isAoe
      ? Math.round(damage * 0.36)
      : Math.round(damage * 0.14);

    if (partDamage <= 0) return part;
    const nextHp = Math.max(0, part.hp - partDamage);
    const brokenNow = nextHp === 0;
    const updated: MonsterBodyPartState = {
      ...part,
      hp: nextHp,
      broken: brokenNow,
    };
    if (brokenNow) {
      newlyBrokenParts.push(updated);
    }
    return updated;
  });

  const nextFocusedSlot =
    nextParts.find((p) => p.slot === activeFocus && !p.broken)?.slot ??
    nextParts.find((p) => !p.broken)?.slot;

  return {
    nextParts,
    nextFocusedSlot,
    newlyBrokenParts,
  };
}
