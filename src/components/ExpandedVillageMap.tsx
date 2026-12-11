import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Crown,
  Flame,
  GraduationCap,
  Hammer,
  Home,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Store,
  Swords,
  Target,
} from './sprites/NinjaSagaIcons';
import { ASSET_IMAGES, BLOODLINE_BY_ID, PET_BY_ID } from '../game/catalog';
import { resolvePlayerEquipmentVisuals } from '../game/engine';
import { normalizeHuntingProgress } from '../game/huntingSystem';
import { canExecuteKagePrestige, getPetEnhanceLevel } from '../game/reincarnationSystem';
import { soundFx } from '../game/sound';
import { STORY_CHAPTERS, normalizeStoryProgress } from '../game/storySystem';
import type { NinjaProfile, VillageBuildingId, VillageFacilityId } from '../game/types';
import {
  HOUSE_TIERS,
  VILLAGE_FACILITY_BY_ID,
  normalizeResidence,
  normalizeVillageDev,
} from '../game/villageEconomySystem';
import {
  computeVillageLifeCombatBonuses,
  getHerbPlotGrowthStatus,
  normalizeVillageLife,
} from '../game/villageLifeSystem';
import {
  BUILDING_SILHOUETTE_PATHS,
  VILLAGE_WORLD_HEIGHT,
  VILLAGE_WORLD_WIDTH,
} from '../game/villageMapOutlines';
import { PetSprite } from './sprites/CreatureSprite';
import { ShinobiSprite } from './sprites/ShinobiSprite';

export interface FortressLandmarkDef {
  id: VillageBuildingId;
  shortLabel: string;
  districtTag: string;
  description: string;
  /** Signboard anchor in 2986×1666 stitched HD world coordinates */
  signX: number;
  signY: number;
  /** Connected road graph node ID for clean pathfinding to the building door */
  doorNodeId: string;
  /** Pixel-traced building artwork silhouette contour (pure outline, zero shape fills) */
  outlinePath: string;
  accent: string;
  /** Linked village donation facility whose upgrades evolve this building visually */
  linkedFacility?: VillageFacilityId;
  icon: React.ComponentType<{ className?: string }>;
}

const WORLD_W = VILLAGE_WORLD_WIDTH; // 2986 (core fortress village)
const WORLD_H = VILLAGE_WORLD_HEIGHT; // 1666 (core fortress village)

// Seamless surrounding Ghibli wilderness expansion padding around the 2986×1666 core
// Total seamless panorama: 4706×2786 (zero blank space on ultrawide, 16:9, 4:3, and square viewports)
const EXP_PAD_X = 860;
const EXP_PAD_Y = 560;
const EXP_WORLD_W = WORLD_W + EXP_PAD_X * 2; // 4706
const EXP_WORLD_H = WORLD_H + EXP_PAD_Y * 2; // 2786

// ============================================================
// VILLAGE PAVED ROAD & BRIDGE NAVIGATION GRAPH (2986×1666)
// Calibrated 1:1 to the stitched 6-grid HD master blueprint so
// character & pet ALWAYS walk strictly on roads & wooden bridges.
// ============================================================

interface RoadNode {
  id: string;
  x: number;
  y: number;
  corridorRadius?: number;
}

const VILLAGE_ROAD_NODES: Record<string, RoadNode> = {
  // Central Fountain Plaza Ring (walks cleanly around stone fountain at 1493, 800)
  plaza_n: { id: 'plaza_n', x: 1493, y: 642, corridorRadius: 68 },
  plaza_nw: { id: 'plaza_nw', x: 1304, y: 690, corridorRadius: 64 },
  plaza_w: { id: 'plaza_w', x: 1232, y: 800, corridorRadius: 64 },
  plaza_sw: { id: 'plaza_sw', x: 1284, y: 916, corridorRadius: 66 },
  plaza_s: { id: 'plaza_s', x: 1493, y: 982, corridorRadius: 70 },
  plaza_se: { id: 'plaza_se', x: 1684, y: 916, corridorRadius: 66 },
  plaza_e: { id: 'plaza_e', x: 1756, y: 800, corridorRadius: 64 },
  plaza_ne: { id: 'plaza_ne', x: 1692, y: 690, corridorRadius: 64 },

  // North Spur (Menara Kage)
  kage_door: { id: 'kage_door', x: 1493, y: 604, corridorRadius: 52 },

  // Northwest Upper Wooden Bridge -> Pojok Kiri Dalam (Rumah Pribadi & Kebun Herbal/Koi)
  nw_bridge_se: { id: 'nw_bridge_se', x: 1175, y: 618, corridorRadius: 50 },
  nw_bridge_mid: { id: 'nw_bridge_mid', x: 1024, y: 522, corridorRadius: 38 },
  nw_bridge_nw: { id: 'nw_bridge_nw', x: 884, y: 460, corridorRadius: 48 },
  rumah_cross: { id: 'rumah_cross', x: 810, y: 418, corridorRadius: 52 },
  cottage_lane: { id: 'cottage_lane', x: 890, y: 316, corridorRadius: 48 },
  rumah_door: { id: 'rumah_door', x: 716, y: 444, corridorRadius: 52 },
  kebun_door: { id: 'kebun_door', x: 662, y: 530, corridorRadius: 54 },

  // Northeast Avenue (Kuil Prestige & Pemandian Onsen)
  ne_road_mid: { id: 'ne_road_mid', x: 1904, y: 594, corridorRadius: 54 },
  shrine_door: { id: 'shrine_door', x: 2080, y: 502, corridorRadius: 54 },
  onsen_path: { id: 'onsen_path', x: 2248, y: 540, corridorRadius: 46 },
  onsen_door: { id: 'onsen_door', x: 2378, y: 522, corridorRadius: 54 },

  // Southwest Boulevard (Arena Duel, Ruang Ujian, Akademi Jurus & Lower Bridge)
  sw_road_1: { id: 'sw_road_1', x: 1140, y: 978, corridorRadius: 54 },
  arena_door: { id: 'arena_door', x: 1106, y: 958, corridorRadius: 50 },
  sw_road_2: { id: 'sw_road_2', x: 984, y: 1052, corridorRadius: 54 },
  sw_road_3: { id: 'sw_road_3', x: 828, y: 1128, corridorRadius: 54 },
  ujian_path: { id: 'ujian_path', x: 818, y: 1028, corridorRadius: 44 },
  ujian_door: { id: 'ujian_door', x: 808, y: 956, corridorRadius: 50 },
  acad_door: { id: 'acad_door', x: 690, y: 1188, corridorRadius: 52 },
  sw_bridge_e: { id: 'sw_bridge_e', x: 600, y: 1240, corridorRadius: 46 },
  sw_bridge_mid: { id: 'sw_bridge_mid', x: 494, y: 1296, corridorRadius: 36 },
  sw_bridge_w: { id: 'sw_bridge_w', x: 392, y: 1356, corridorRadius: 46 },

  // South Main Avenue & South Main Gate Plaza (Balai Perburuan kiri & Balai Misi kanan)
  south_ave_mid: { id: 'south_ave_mid', x: 1493, y: 1140, corridorRadius: 56 },
  south_gate_plaza: { id: 'south_gate_plaza', x: 1493, y: 1288, corridorRadius: 62 },
  south_gate_arch: { id: 'south_gate_arch', x: 1493, y: 1396, corridorRadius: 50 },
  hunt_door: { id: 'hunt_door', x: 1355, y: 1278, corridorRadius: 54 },
  misi_door: { id: 'misi_door', x: 1626, y: 1278, corridorRadius: 54 },

  // Southeast Market Boulevard (Toko Shinobi, Kedai Ramen, Pedagang & Event, Bengkel Tempa)
  se_road_1: { id: 'se_road_1', x: 1840, y: 960, corridorRadius: 54 },
  toko_door: { id: 'toko_door', x: 1966, y: 988, corridorRadius: 54 },
  se_road_2: { id: 'se_road_2', x: 2082, y: 1054, corridorRadius: 54 },
  ramen_door: { id: 'ramen_door', x: 2198, y: 1106, corridorRadius: 54 },
  se_road_3: { id: 'se_road_3', x: 2318, y: 1166, corridorRadius: 54 },
  pedagang_door: { id: 'pedagang_door', x: 2218, y: 1170, corridorRadius: 54 },
  bengkel_door: { id: 'bengkel_door', x: 2436, y: 1218, corridorRadius: 54 },
  se_gate_corner: { id: 'se_gate_corner', x: 2568, y: 1278, corridorRadius: 50 },
};

const VILLAGE_ROAD_EDGES: Array<[string, string]> = [
  // Central Fountain Plaza Ring
  ['plaza_n', 'plaza_nw'],
  ['plaza_nw', 'plaza_w'],
  ['plaza_w', 'plaza_sw'],
  ['plaza_sw', 'plaza_s'],
  ['plaza_s', 'plaza_se'],
  ['plaza_se', 'plaza_e'],
  ['plaza_e', 'plaza_ne'],
  ['plaza_ne', 'plaza_n'],

  // North Spur (Menara Kage)
  ['plaza_n', 'kage_door'],

  // Northwest Upper Bridge & Riverside Residential Lane
  ['plaza_nw', 'nw_bridge_se'],
  ['nw_bridge_se', 'nw_bridge_mid'],
  ['nw_bridge_mid', 'nw_bridge_nw'],
  ['nw_bridge_nw', 'rumah_cross'],
  ['rumah_cross', 'cottage_lane'],
  ['rumah_cross', 'rumah_door'],
  ['rumah_door', 'kebun_door'],

  // Northeast Kuil & Onsen Road
  ['plaza_ne', 'ne_road_mid'],
  ['ne_road_mid', 'shrine_door'],
  ['shrine_door', 'onsen_path'],
  ['onsen_path', 'onsen_door'],

  // Southwest Academy, Exam Pavilion, Duel Arena & Lower Bridge
  ['plaza_sw', 'sw_road_1'],
  ['sw_road_1', 'arena_door'],
  ['sw_road_1', 'sw_road_2'],
  ['sw_road_2', 'sw_road_3'],
  ['sw_road_3', 'ujian_path'],
  ['ujian_path', 'ujian_door'],
  ['sw_road_3', 'acad_door'],
  ['acad_door', 'sw_bridge_e'],
  ['sw_bridge_e', 'sw_bridge_mid'],
  ['sw_bridge_mid', 'sw_bridge_w'],

  // South Avenue, Gate, Balai Perburuan & Balai Misi
  ['plaza_s', 'south_ave_mid'],
  ['south_ave_mid', 'south_gate_plaza'],
  ['south_gate_plaza', 'south_gate_arch'],
  ['south_gate_plaza', 'hunt_door'],
  ['south_gate_plaza', 'misi_door'],
  ['south_ave_mid', 'hunt_door'],
  ['south_ave_mid', 'misi_door'],

  // Southeast Market Boulevard
  ['plaza_se', 'se_road_1'],
  ['plaza_e', 'se_road_1'],
  ['se_road_1', 'toko_door'],
  ['toko_door', 'se_road_2'],
  ['se_road_2', 'ramen_door'],
  ['ramen_door', 'se_road_3'],
  ['se_road_2', 'pedagang_door'],
  ['ramen_door', 'pedagang_door'],
  ['se_road_3', 'pedagang_door'],
  ['se_road_3', 'bengkel_door'],
  ['bengkel_door', 'se_gate_corner'],
];

const ROAD_ADJACENCY: Record<string, Array<{ to: string; dist: number }>> = (() => {
  const map: Record<string, Array<{ to: string; dist: number }>> = {};
  for (const id of Object.keys(VILLAGE_ROAD_NODES)) {
    map[id] = [];
  }
  for (const [a, b] of VILLAGE_ROAD_EDGES) {
    const na = VILLAGE_ROAD_NODES[a];
    const nb = VILLAGE_ROAD_NODES[b];
    if (!na || !nb) continue;
    const dist = Math.hypot(nb.x - na.x, nb.y - na.y);
    map[a].push({ to: b, dist });
    map[b].push({ to: a, dist });
  }
  return map;
})();

function projectPointToRoadNetwork(px: number, py: number): {
  x: number;
  y: number;
  nodeA: string;
  nodeB: string;
  distSq: number;
} {
  let best = {
    x: 1493,
    y: 982,
    nodeA: 'plaza_s',
    nodeB: 'plaza_s',
    distSq: Number.POSITIVE_INFINITY,
  };

  for (const [idA, idB] of VILLAGE_ROAD_EDGES) {
    const a = VILLAGE_ROAD_NODES[idA];
    const b = VILLAGE_ROAD_NODES[idB];
    if (!a || !b) continue;
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const lenSq = vx * vx + vy * vy;
    const t =
      lenSq > 0.001
        ? Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / lenSq))
        : 0;
    const projX = a.x + vx * t;
    const projY = a.y + vy * t;
    const dSq = (px - projX) * (px - projX) + (py - projY) * (py - projY);
    if (dSq < best.distSq) {
      best = { x: projX, y: projY, nodeA: idA, nodeB: idB, distSq: dSq };
    }
  }
  return best;
}

function clampToWalkableRoad(px: number, py: number): { x: number; y: number } {
  const clampedX = Math.max(120, Math.min(WORLD_W - 120, px));
  const clampedY = Math.max(160, Math.min(WORLD_H - 120, py));
  const proj = projectPointToRoadNetwork(clampedX, clampedY);
  const na = VILLAGE_ROAD_NODES[proj.nodeA];
  const nb = VILLAGE_ROAD_NODES[proj.nodeB];
  const maxCorridor = Math.max(na?.corridorRadius ?? 48, nb?.corridorRadius ?? 48);
  const dist = Math.sqrt(proj.distSq);
  if (dist <= maxCorridor) {
    return { x: clampedX, y: clampedY };
  }
  const ratio = maxCorridor / Math.max(1, dist);
  return {
    x: proj.x + (clampedX - proj.x) * ratio,
    y: proj.y + (clampedY - proj.y) * ratio,
  };
}

function findShortestNodePath(startNodeId: string, endNodeId: string): string[] {
  if (startNodeId === endNodeId) return [startNodeId];
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const unvisited = new Set<string>(Object.keys(VILLAGE_ROAD_NODES));

  for (const id of unvisited) {
    dist[id] = Number.POSITIVE_INFINITY;
    prev[id] = null;
  }
  dist[startNodeId] = 0;

  while (unvisited.size > 0) {
    let curr: string | null = null;
    let bestD = Number.POSITIVE_INFINITY;
    for (const id of unvisited) {
      if (dist[id] < bestD) {
        bestD = dist[id];
        curr = id;
      }
    }
    if (!curr || bestD === Number.POSITIVE_INFINITY) break;
    unvisited.delete(curr);
    if (curr === endNodeId) break;

    for (const edge of ROAD_ADJACENCY[curr] ?? []) {
      if (!unvisited.has(edge.to)) continue;
      const alt = bestD + edge.dist;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = curr;
      }
    }
  }

  const path: string[] = [];
  let cursor: string | null = endNodeId;
  while (cursor) {
    path.unshift(cursor);
    cursor = prev[cursor];
  }
  return path[0] === startNodeId ? path : [endNodeId];
}

function buildRoadRouteToPoint(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  explicitEndNodeId?: string
): Array<{ x: number; y: number }> {
  const startProj = projectPointToRoadNetwork(startX, startY);
  const endProj = explicitEndNodeId
    ? {
        x: VILLAGE_ROAD_NODES[explicitEndNodeId].x,
        y: VILLAGE_ROAD_NODES[explicitEndNodeId].y,
        nodeA: explicitEndNodeId,
        nodeB: explicitEndNodeId,
        distSq: 0,
      }
    : projectPointToRoadNetwork(targetX, targetY);

  const sameEdge =
    !explicitEndNodeId &&
    ((startProj.nodeA === endProj.nodeA && startProj.nodeB === endProj.nodeB) ||
      (startProj.nodeA === endProj.nodeB && startProj.nodeB === endProj.nodeA));

  if (sameEdge) {
    return [{ x: endProj.x, y: endProj.y }];
  }

  const startCandidates = Array.from(new Set([startProj.nodeA, startProj.nodeB]));
  const endCandidates = Array.from(new Set([endProj.nodeA, endProj.nodeB]));

  let bestWaypoints: Array<{ x: number; y: number }> = [{ x: endProj.x, y: endProj.y }];
  let bestCost = Number.POSITIVE_INFINITY;

  for (const sId of startCandidates) {
    const sNode = VILLAGE_ROAD_NODES[sId];
    if (!sNode) continue;
    const costToS = Math.hypot(sNode.x - startX, sNode.y - startY);
    for (const eId of endCandidates) {
      const eNode = VILLAGE_ROAD_NODES[eId];
      if (!eNode) continue;
      const nodeIds = findShortestNodePath(sId, eId);
      let pathLen = costToS + Math.hypot(endProj.x - eNode.x, endProj.y - eNode.y);
      for (let i = 0; i < nodeIds.length - 1; i++) {
        const a = VILLAGE_ROAD_NODES[nodeIds[i]];
        const b = VILLAGE_ROAD_NODES[nodeIds[i + 1]];
        pathLen += Math.hypot(b.x - a.x, b.y - a.y);
      }
      if (pathLen < bestCost) {
        bestCost = pathLen;
        const pts: Array<{ x: number; y: number }> = nodeIds.map((id) => ({
          x: VILLAGE_ROAD_NODES[id].x,
          y: VILLAGE_ROAD_NODES[id].y,
        }));
        pts.push({ x: endProj.x, y: endProj.y });
        bestWaypoints = pts;
      }
    }
  }

  const cleaned: Array<{ x: number; y: number }> = [];
  for (const pt of bestWaypoints) {
    const prevPt = cleaned.length > 0 ? cleaned[cleaned.length - 1] : { x: startX, y: startY };
    if (Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y) > 12) {
      cleaned.push(pt);
    }
  }
  return cleaned.length > 0 ? cleaned : [{ x: endProj.x, y: endProj.y }];
}

// ============================================================
// 14 LANDMARKS WITH PIXEL-TRACED ARTWORK SILHOUETTE OUTLINES
// ============================================================
export const FORTRESS_LANDMARKS: FortressLandmarkDef[] = [
  {
    id: 'rumah',
    shortLabel: 'Rumah Pribadi',
    districtTag: 'Pojok Kiri Dalam · Tepi Sungai',
    description:
      'Kediaman shinobi tepi sungai dengan interior preset: Kasur, Lemari Equip, Cermin Gaya, Kalender, Dapur, Kamar Mandi & Ruang Latihan.',
    signX: 520,
    signY: 132,
    doorNodeId: 'rumah_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.rumah,
    accent: '#059669',
    icon: Home,
  },
  {
    id: 'kebun',
    shortLabel: 'Kebun Herbal & Koi',
    districtTag: 'Tepian Sungai Barat',
    description:
      'Tanam rempah chakra dan beri makan ikan Koi di pekarangan tepi sungai untuk bonus pasif.',
    signX: 432,
    signY: 716,
    doorNodeId: 'kebun_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.kebun,
    accent: '#15803D',
    icon: Sparkles,
  },
  {
    id: 'kisah',
    shortLabel: 'Menara Kage',
    districtTag: 'Puncak Utara Desa',
    description:
      'Jalani alur cerita Shinobi Desa melewati Gerbang 3 Lapis hingga dinobatkan menjadi Kage.',
    signX: 1493,
    signY: 590,
    doorNodeId: 'kage_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.kisah,
    accent: '#D97706',
    linkedFacility: 'kuil',
    icon: Crown,
  },
  {
    id: 'reinkarnasi',
    shortLabel: 'Kuil Prestige',
    districtTag: 'Bukit Timur Laut',
    description:
      'Laksanakan Prestige Kage untuk membuka bonus permanen, Kinjutsu & kekuatan baru.',
    signX: 2335,
    signY: 44,
    doorNodeId: 'shrine_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.reinkarnasi,
    accent: '#9333EA',
    linkedFacility: 'kuil',
    icon: Sparkles,
  },
  {
    id: 'onsen',
    shortLabel: 'Pemandian Onsen',
    districtTag: 'Hutan Bambu Timur Laut',
    description:
      'Berendam gratis harian untuk pemulihan serta buff DEF, Regen & Bonus XP tempur.',
    signX: 2610,
    signY: 300,
    doorNodeId: 'onsen_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.onsen,
    accent: '#0284C7',
    linkedFacility: 'kuil',
    icon: Sparkles,
  },
  {
    id: 'ujian',
    shortLabel: 'Ruang Ujian',
    districtTag: 'Zona Latihan Barat Daya',
    description:
      'Ikuti Ujian Chunin (membuka Lv.60) dan Ujian Jounin (membuka Lv.100) resmi desa.',
    signX: 756,
    signY: 682,
    doorNodeId: 'ujian_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.ujian,
    accent: '#CA8A04',
    linkedFacility: 'akademi',
    icon: ShieldAlert,
  },
  {
    id: 'arena',
    shortLabel: 'Arena Duel',
    districtTag: 'Zona Latihan Tengah',
    description:
      'Uji build Shinobi melawan rival desa demi Trofi, Poin Arena & perlengkapan eksklusif.',
    signX: 1010,
    signY: 718,
    doorNodeId: 'arena_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.arena,
    accent: '#E11D48',
    linkedFacility: 'akademi',
    icon: Swords,
  },
  {
    id: 'akademi',
    shortLabel: 'Akademi Jurus',
    districtTag: 'Zona Latihan Barat Daya',
    description:
      'Pelajari jurus elemen, Taijutsu, Genjutsu, Kinjutsu, dan Mastery Senjata.',
    signX: 558,
    signY: 794,
    doorNodeId: 'acad_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.akademi,
    accent: '#2563EB',
    linkedFacility: 'akademi',
    icon: GraduationCap,
  },
  {
    id: 'perburuan',
    shortLabel: 'Balai Perburuan',
    districtTag: 'Gerbang Selatan · Sisi Kiri',
    description:
      'Buru Bos Monster mitologi & Elder Dragon tepat di sisi kiri Gerbang Utama desa.',
    signX: 1135,
    signY: 988,
    doorNodeId: 'hunt_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.perburuan,
    accent: '#DC2626',
    linkedFacility: 'gerbang',
    icon: Target,
  },
  {
    id: 'misi',
    shortLabel: 'Balai Misi',
    districtTag: 'Gerbang Selatan · Sisi Kanan',
    description:
      'Ambil kontrak misi Shinobi Rank D hingga Rank S tepat di sisi kanan Gerbang Utama.',
    signX: 1812,
    signY: 984,
    doorNodeId: 'misi_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.misi,
    accent: '#EA580C',
    linkedFacility: 'gerbang',
    icon: ScrollText,
  },
  {
    id: 'toko',
    shortLabel: 'Toko Shinobi',
    districtTag: 'Distrik Pasar Tenggara',
    description:
      'Beli busana Ninja Saga, senjata, headgear, ramuan, emote & kosmetik desa.',
    signX: 2025,
    signY: 604,
    doorNodeId: 'toko_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.toko,
    accent: '#C2410C',
    linkedFacility: 'pasar',
    icon: Store,
  },
  {
    id: 'ramen',
    shortLabel: 'Kedai Ramen',
    districtTag: 'Distrik Pasar Tenggara',
    description:
      'Nikmati semangkuk ramen hangat untuk buff ATK, CRIT, Boss DMG, dan Luck tempur.',
    signX: 2296,
    signY: 738,
    doorNodeId: 'ramen_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.ramen,
    accent: '#D97706',
    linkedFacility: 'pasar',
    icon: Flame,
  },
  {
    id: 'bengkel',
    shortLabel: 'Bengkel Tempa',
    districtTag: 'Distrik Tempa Tenggara',
    description:
      'Tempa set zirah monster, rancang gear kustom, dan tingkatkan senjata +∞.',
    signX: 2632,
    signY: 816,
    doorNodeId: 'bengkel_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.bengkel,
    accent: '#9A3412',
    linkedFacility: 'bengkel',
    icon: Hammer,
  },
  {
    id: 'pedagang',
    shortLabel: 'Pedagang & Event',
    districtTag: 'Alun-Alun Pasar Tenggara',
    description:
      'Tukar barang langka harian dari Pedagang Keliling & klaim milestone Event Desa.',
    signX: 2215,
    signY: 1472,
    doorNodeId: 'pedagang_door',
    outlinePath: BUILDING_SILHOUETTE_PATHS.pedagang,
    accent: '#7C3AED',
    linkedFacility: 'pasar',
    icon: Store,
  },
];

function getFacilityVisualStage(level: number): 0 | 1 | 2 | 3 {
  if (level >= 7) return 3;
  if (level >= 4) return 2;
  if (level >= 1) return 1;
  return 0;
}

const STAGE_LABEL_ID: Record<0 | 1 | 2 | 3, string> = {
  0: 'Standar',
  1: 'Tahap I',
  2: 'Tahap II',
  3: 'Tahap III Agung',
};

interface ExpandedVillageMapProps {
  profile: NinjaProfile;
  isModalOpen: boolean;
  onOpenBuilding: (id: VillageBuildingId) => void;
  activeEmoteText?: string | null;
  onStatusChange?: (status: VillageMapHudStatus) => void;
}

export interface VillageMapHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  toggleOverview: () => void;
  focusHero: () => void;
  toggleLabels: () => void;
}

export interface VillageMapHudStatus {
  zoomPct: number;
  isFullOverview: boolean;
  showLabels: boolean;
  totalDonatedLevels: number;
  hoveredLabel: string | null;
  hoveredDistrict: string | null;
  hoveredDescription: string | null;
  hoveredUpgradeText: string | null;
  onsenBuffText: string | null;
  ramenBuffText: string | null;
}

const MAX_ZOOM = 1.45;

export const ExpandedVillageMap = memo(
  forwardRef<VillageMapHandle, ExpandedVillageMapProps>(
    ({ profile, isModalOpen, onOpenBuilding, activeEmoteText, onStatusChange }, ref) => {
      const viewportRef = useRef<HTMLDivElement | null>(null);
      const worldLayerRef = useRef<HTMLDivElement | null>(null);
      const playerNodeRef = useRef<HTMLDivElement | null>(null);
      const petNodeRef = useRef<HTMLDivElement | null>(null);
      const routePolylineRef = useRef<SVGPolylineElement | null>(null);

      const hasInitializedZoomRef = useRef(false);
      const viewportSizeRef = useRef({ w: 1280, h: 720 });
      const [mapImageFailed, setMapImageFailed] = useState(false);
      const [showLabels, setShowLabels] = useState(true);
      const [hoveredId, setHoveredId] = useState<VillageBuildingId | null>(null);
      const [hudCam, setHudCam] = useState({ zoomPct: 45, isFullOverview: true });

      // Smooth ref-driven 60-120fps camera state (zero React re-renders during pan/zoom)
      const camRef = useRef({
        x: WORLD_W / 2,
        y: WORLD_H / 2,
        zoom: 0.43,
        tx: WORLD_W / 2,
        ty: WORLD_H / 2,
        tz: 0.43,
        vx: 0,
        vy: 0,
      });

      // Manual road-guided pathfinding movement state
      const playerRef = useRef({
        x: 1493,
        y: 982,
        facing: 'right' as 'left' | 'right',
        moving: false,
        routeQueue: [] as { x: number; y: number }[],
        pendingBuildingId: null as VillageBuildingId | null,
      });

      // Companion pet smoothly trailing along the player's actual road path
      const petRef = useRef({
        x: 1428,
        y: 982,
        facing: 'right' as 'left' | 'right',
        moving: false,
        anim: 'idle' as 'idle' | 'walk' | 'run',
        trail: [] as { x: number; y: number }[],
      });

      // Discrete sprite UI state — ONLY triggers React re-render when facing, moving, or target changes
      const [entityUi, setEntityUi] = useState({
        pFacing: 'right' as 'left' | 'right',
        pMoving: false,
        petFacing: 'right' as 'left' | 'right',
        petAnim: 'idle' as 'idle' | 'walk' | 'run',
        targetBuildingId: null as VillageBuildingId | null,
      });
      const lastEntityUiRef = useRef(entityUi);

      const dragRef = useRef({
        active: false,
        pointerId: -1,
        moved: false,
        startClientX: 0,
        startClientY: 0,
        lastClientX: 0,
        lastClientY: 0,
        lastMoveTime: 0,
        vx: 0,
        vy: 0,
      });

      const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
      const pinchRef = useRef({
        active: false,
        lastDist: 0,
        lastMidX: 0,
        lastMidY: 0,
      });

      const keysRef = useRef<Set<string>>(new Set());
      const isModalOpenRef = useRef(isModalOpen);
      isModalOpenRef.current = isModalOpen;
      const onOpenBuildingRef = useRef(onOpenBuilding);
      onOpenBuildingRef.current = onOpenBuilding;

      const villageDev = useMemo(() => normalizeVillageDev(profile.villageDev), [profile.villageDev]);
      const residence = useMemo(() => normalizeResidence(profile.residence), [profile.residence]);
      const villageLife = useMemo(() => normalizeVillageLife(profile.villageLife), [profile.villageLife]);
      const lifeBonuses = useMemo(() => computeVillageLifeCombatBonuses(profile), [profile]);
      const visuals = useMemo(() => resolvePlayerEquipmentVisuals(profile), [profile]);
      const bloodline = profile.bloodlineId ? BLOODLINE_BY_ID[profile.bloodlineId] : null;
      const storyState = useMemo(
        () => normalizeStoryProgress(profile.storyProgress),
        [profile.storyProgress]
      );
      const hunting = useMemo(() => normalizeHuntingProgress(profile), [profile]);
      const canPrestigeNow = useMemo(() => canExecuteKagePrestige(profile), [profile]);

      const facilityStages = useMemo(
        () => ({
          gerbang: getFacilityVisualStage(villageDev.facilities.gerbang ?? 0),
          pasar: getFacilityVisualStage(villageDev.facilities.pasar ?? 0),
          akademi: getFacilityVisualStage(villageDev.facilities.akademi ?? 0),
          bengkel: getFacilityVisualStage(villageDev.facilities.bengkel ?? 0),
          kuil: getFacilityVisualStage(villageDev.facilities.kuil ?? 0),
        }),
        [villageDev.facilities]
      );

      const activeOwnedPet = useMemo(
        () =>
          profile.activePetSpeciesId
            ? profile.ownedPets.find((p) => p.speciesId === profile.activePetSpeciesId) ?? null
            : null,
        [profile.activePetSpeciesId, profile.ownedPets]
      );
      const activePetSpecies = useMemo(
        () => (activeOwnedPet ? PET_BY_ID[activeOwnedPet.speciesId] ?? null : null),
        [activeOwnedPet]
      );

      const readyHerbsCount = useMemo(
        () => villageLife.garden.plots.filter((p) => getHerbPlotGrowthStatus(p).ready).length,
        [villageLife.garden.plots]
      );

      // Pure viewport-aware camera math (reads refs directly, never recreated on zoom/pan)
      const getMinZoom = useCallback(() => {
        const { w, h } = viewportSizeRef.current;
        return Math.max(w / EXP_WORLD_W, h / EXP_WORLD_H);
      }, []);

      const getOverviewZoom = useCallback(() => {
        const { w, h } = viewportSizeRef.current;
        const minZ = Math.max(w / EXP_WORLD_W, h / EXP_WORLD_H);
        const villageFit = Math.min(w / WORLD_W, h / WORLD_H) * 0.94;
        return Math.max(minZ, villageFit);
      }, []);

      const clampCamera = useCallback((cx: number, cy: number, z: number) => {
        const { w, h } = viewportSizeRef.current;
        const halfVisW = w / (2 * z);
        const halfVisH = h / (2 * z);

        const minX = -EXP_PAD_X + halfVisW;
        const maxX = WORLD_W + EXP_PAD_X - halfVisW;
        const minY = -EXP_PAD_Y + halfVisH;
        const maxY = WORLD_H + EXP_PAD_Y - halfVisH;

        return {
          x: minX >= maxX ? WORLD_W / 2 : Math.max(minX, Math.min(maxX, cx)),
          y: minY >= maxY ? WORLD_H / 2 : Math.max(minY, Math.min(maxY, cy)),
          clampedX: minX < maxX && (cx < minX || cx > maxX),
          clampedY: minY < maxY && (cy < minY || cy > maxY),
        };
      }, []);

      const applyWorldTransformNow = useCallback(() => {
        const worldEl = worldLayerRef.current;
        if (!worldEl) return;
        const { w, h } = viewportSizeRef.current;
        const cam = camRef.current;
        const worldLeft = w / 2 - cam.x * cam.zoom;
        const worldTop = h / 2 - cam.y * cam.zoom;
        worldEl.style.transform = `translate3d(${worldLeft.toFixed(2)}px, ${worldTop.toFixed(2)}px, 0) scale(${cam.zoom.toFixed(5)})`;
      }, []);

      // ResizeObserver: updates viewport ref & keeps camera seamlessly framed with zero blank space
      useEffect(() => {
        const el = viewportRef.current;
        if (!el) return;
        const update = () => {
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          viewportSizeRef.current = { w: rect.width, h: rect.height };
          const minZ = Math.max(rect.width / EXP_WORLD_W, rect.height / EXP_WORLD_H);
          const overviewZ = Math.max(
            minZ,
            Math.min(rect.width / WORLD_W, rect.height / WORLD_H) * 0.94
          );
          const cam = camRef.current;

          if (!hasInitializedZoomRef.current) {
            hasInitializedZoomRef.current = true;
            cam.zoom = overviewZ;
            cam.tz = overviewZ;
            cam.x = WORLD_W / 2;
            cam.y = WORLD_H / 2;
            cam.tx = WORLD_W / 2;
            cam.ty = WORLD_H / 2;
          } else {
            cam.tz = Math.max(minZ, Math.min(MAX_ZOOM, cam.tz));
            cam.zoom = Math.max(minZ, Math.min(MAX_ZOOM, cam.zoom));
            const clampedT = clampCamera(cam.tx, cam.ty, cam.tz);
            cam.tx = clampedT.x;
            cam.ty = clampedT.y;
            const clampedC = clampCamera(cam.x, cam.y, cam.zoom);
            cam.x = clampedC.x;
            cam.y = clampedC.y;
          }

          applyWorldTransformNow();
          setHudCam({
            zoomPct: Math.round(cam.tz * 100),
            isFullOverview: cam.tz <= overviewZ + 0.03,
          });
        };
        update();
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => ro.disconnect();
      }, [applyWorldTransformNow, clampCamera]);

      // Native passive:false wheel zoom anchored strictly to cursor world point
      useEffect(() => {
        const el = viewportRef.current;
        if (!el) return;

        const onWheel = (e: WheelEvent) => {
          e.preventDefault();
          const rect = el.getBoundingClientRect();
          const localX = e.clientX - rect.left;
          const localY = e.clientY - rect.top;
          const { w, h } = viewportSizeRef.current;
          const offX = localX - w / 2;
          const offY = localY - h / 2;

          const cam = camRef.current;
          const minZ = getMinZoom();
          const delta = Math.max(-150, Math.min(150, e.deltaY));
          const factor = Math.exp(-delta * 0.00145);
          const nextZ = Math.max(minZ, Math.min(MAX_ZOOM, cam.tz * factor));
          if (Math.abs(nextZ - cam.tz) < 0.0002) return;

          // World coordinate under cursor at target camera
          const cursorWorldX = cam.tx + offX / cam.tz;
          const cursorWorldY = cam.ty + offY / cam.tz;

          const rawTx = cursorWorldX - offX / nextZ;
          const rawTy = cursorWorldY - offY / nextZ;
          const clamped = clampCamera(rawTx, rawTy, nextZ);

          cam.vx = 0;
          cam.vy = 0;
          cam.tz = nextZ;
          cam.tx = clamped.x;
          cam.ty = clamped.y;
        };

        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
      }, [clampCamera, getMinZoom]);

      // Keyboard WASD / Arrow movement + Spacebar focus
      useEffect(() => {
        if (isModalOpen) {
          keysRef.current.clear();
          return;
        }
        const onKeyDown = (e: KeyboardEvent) => {
          const tag = (e.target as HTMLElement | null)?.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
          const k = e.key.toLowerCase();
          if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
            e.preventDefault();
            keysRef.current.add(k);
            playerRef.current.routeQueue = [];
            playerRef.current.pendingBuildingId = null;
          } else if (k === ' ') {
            e.preventDefault();
            const cam = camRef.current;
            const target = clampCamera(playerRef.current.x, playerRef.current.y, cam.tz);
            cam.vx = 0;
            cam.vy = 0;
            cam.tx = target.x;
            cam.ty = target.y;
          }
        };
        const onKeyUp = (e: KeyboardEvent) => {
          keysRef.current.delete(e.key.toLowerCase());
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () => {
          window.removeEventListener('keydown', onKeyDown);
          window.removeEventListener('keyup', onKeyUp);
        };
      }, [clampCamera, isModalOpen]);

      // Master 60–120fps GPU loop: inertial camera, smooth cursor zoom, road movement & direct DOM transforms
      useEffect(() => {
        let rafId = 0;
        let lastTime = performance.now();
        let lastHudSync = 0;
        let lastHudZoomPct = Math.round(camRef.current.tz * 100);
        let lastHudOverview = true;

        const step = (now: number) => {
          const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
          lastTime = now;

          const p = playerRef.current;
          const pet = petRef.current;
          const cam = camRef.current;
          let movedNow = false;

          if (!isModalOpenRef.current) {
            const keys = keysRef.current;
            let dx = 0;
            let dy = 0;
            if (keys.has('w') || keys.has('arrowup')) dy -= 1;
            if (keys.has('s') || keys.has('arrowdown')) dy += 1;
            if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
            if (keys.has('d') || keys.has('arrowright')) dx += 1;

            const walkSpeed = 290;
            if (dx !== 0 || dy !== 0) {
              const len = Math.hypot(dx, dy);
              const nx = p.x + (dx / len) * walkSpeed * dt;
              const ny = p.y + (dy / len) * walkSpeed * dt;
              const clamped = clampToWalkableRoad(nx, ny);
              if (Math.hypot(clamped.x - p.x, clamped.y - p.y) > 0.5) {
                if (clamped.x < p.x - 0.5) p.facing = 'left';
                else if (clamped.x > p.x + 0.5) p.facing = 'right';
                p.x = clamped.x;
                p.y = clamped.y;
                movedNow = true;
              }
            } else if (p.routeQueue.length > 0) {
              const nextWp = p.routeQueue[0];
              const vx = nextWp.x - p.x;
              const vy = nextWp.y - p.y;
              const dist = Math.hypot(vx, vy);
              const stepDist = walkSpeed * dt;

              if (dist <= stepDist + 4) {
                p.x = nextWp.x;
                p.y = nextWp.y;
                p.routeQueue.shift();
                movedNow = true;

                if (p.routeQueue.length === 0 && p.pendingBuildingId) {
                  const targetId = p.pendingBuildingId;
                  p.pendingBuildingId = null;
                  p.moving = false;
                  onOpenBuildingRef.current(targetId);
                }
              } else {
                if (vx < -1) p.facing = 'left';
                else if (vx > 1) p.facing = 'right';
                p.x += (vx / dist) * stepDist;
                p.y += (vy / dist) * stepDist;
                movedNow = true;
              }
            }
          }

          p.moving = movedNow;

          if (movedNow) {
            const lastTrail = pet.trail[pet.trail.length - 1];
            if (!lastTrail || Math.hypot(p.x - lastTrail.x, p.y - lastTrail.y) > 16) {
              pet.trail.push({ x: p.x, y: p.y });
              if (pet.trail.length > 36) pet.trail.shift();
            }
          }

          const followTarget =
            pet.trail.length > 3
              ? pet.trail[0]
              : {
                  x: p.x + (p.facing === 'right' ? -60 : 60),
                  y: p.y + 6,
                };
          const pvx = followTarget.x - pet.x;
          const pvy = followTarget.y - pet.y;
          const pDist = Math.hypot(pvx, pvy);
          let petMoved = false;
          if (pDist > 10) {
            const petSpeed = Math.min(280, Math.max(105, pDist * 4.2));
            const stepP = Math.min(pDist, petSpeed * dt);
            pet.x += (pvx / pDist) * stepP;
            pet.y += (pvy / pDist) * stepP;
            if (pvx < -1) pet.facing = 'left';
            else if (pvx > 1) pet.facing = 'right';
            pet.moving = true;
            // Smooth walk/run hysteresis so the pet trots casually nearby and gallops/soars when catching up
            if (pet.anim === 'run') {
              pet.anim = pDist < 90 ? 'walk' : 'run';
            } else {
              pet.anim = pDist > 135 ? 'run' : 'walk';
            }
            petMoved = true;
            if (pet.trail.length > 3 && pDist < 22) {
              pet.trail.shift();
            }
          } else {
            pet.moving = false;
            pet.anim = 'idle';
          }

          // Gentle auto-follow when walking zoomed in and not manually dragging/pinching
          const minZ = getMinZoom();
          if (
            movedNow &&
            !dragRef.current.active &&
            !pinchRef.current.active &&
            cam.tz > minZ + 0.04
          ) {
            const target = clampCamera(p.x, p.y, cam.tz);
            const followEase = 1 - Math.exp(-5.2 * dt);
            cam.vx = 0;
            cam.vy = 0;
            cam.tx += (target.x - cam.tx) * followEase;
            cam.ty += (target.y - cam.ty) * followEase;
          }

          // Inertial pan coasting & smooth zoom/camera interpolation
          let camDirty = false;
          if (!dragRef.current.active && !pinchRef.current.active) {
            const speed = Math.hypot(cam.vx, cam.vy);
            if (speed > 8) {
              const nextRawX = cam.tx + cam.vx * dt;
              const nextRawY = cam.ty + cam.vy * dt;
              const clamped = clampCamera(nextRawX, nextRawY, cam.tz);
              cam.tx = clamped.x;
              cam.ty = clamped.y;
              if (clamped.clampedX) cam.vx = 0;
              if (clamped.clampedY) cam.vy = 0;
              const friction = Math.exp(-7.2 * dt);
              cam.vx *= friction;
              cam.vy *= friction;
            } else if (cam.vx !== 0 || cam.vy !== 0) {
              cam.vx = 0;
              cam.vy = 0;
            }

            const dz = cam.tz - cam.zoom;
            const dxC = cam.tx - cam.x;
            const dyC = cam.ty - cam.y;

            if (Math.abs(dz) > 0.0002 || Math.abs(dxC) > 0.12 || Math.abs(dyC) > 0.12) {
              const ease = 1 - Math.exp(-15 * dt);
              cam.zoom = Math.abs(dz) <= 0.0002 ? cam.tz : cam.zoom + dz * ease;
              cam.x = Math.abs(dxC) <= 0.12 ? cam.tx : cam.x + dxC * ease;
              cam.y = Math.abs(dyC) <= 0.12 ? cam.ty : cam.y + dyC * ease;
              const clampedNow = clampCamera(cam.x, cam.y, cam.zoom);
              cam.x = clampedNow.x;
              cam.y = clampedNow.y;
              camDirty = true;
            }
          }

          if (camDirty) {
            applyWorldTransformNow();
          }

          // Direct GPU DOM updates for shinobi, companion pet, and active road route (zero React re-renders)
          if (movedNow && playerNodeRef.current) {
            playerNodeRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -86%)`;
          }
          if ((petMoved || movedNow) && petNodeRef.current) {
            petNodeRef.current.style.transform = `translate3d(${pet.x.toFixed(1)}px, ${pet.y.toFixed(1)}px, 0) translate(-50%, -82%)`;
            petNodeRef.current.style.zIndex = Math.round(pet.y) > Math.round(p.y) ? '24' : '20';
          }
          if (routePolylineRef.current) {
            if (p.routeQueue.length > 0) {
              const pts =
                `${p.x.toFixed(1)},${p.y.toFixed(1)} ` +
                p.routeQueue.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
              routePolylineRef.current.setAttribute('points', pts);
              routePolylineRef.current.style.display = '';
            } else if (routePolylineRef.current.style.display !== 'none') {
              routePolylineRef.current.style.display = 'none';
            }
          }

          // Only touch React state when discrete sprite facing/moving/target state actually changes
          const prevUi = lastEntityUiRef.current;
          if (
            prevUi.pFacing !== p.facing ||
            prevUi.pMoving !== p.moving ||
            prevUi.petFacing !== pet.facing ||
            prevUi.petAnim !== pet.anim ||
            prevUi.targetBuildingId !== p.pendingBuildingId
          ) {
            const nextUi = {
              pFacing: p.facing,
              pMoving: p.moving,
              petFacing: pet.facing,
              petAnim: pet.anim,
              targetBuildingId: p.pendingBuildingId,
            };
            lastEntityUiRef.current = nextUi;
            setEntityUi(nextUi);
          }

          // Throttled HUD zoom badge sync (~120ms, only if rounded zoom% or overview flag changed)
          if (now - lastHudSync > 120) {
            const nextZoomPct = Math.round(cam.tz * 100);
            const nextOverview = cam.tz <= getOverviewZoom() + 0.03;
            if (nextZoomPct !== lastHudZoomPct || nextOverview !== lastHudOverview) {
              lastHudZoomPct = nextZoomPct;
              lastHudOverview = nextOverview;
              lastHudSync = now;
              setHudCam({ zoomPct: nextZoomPct, isFullOverview: nextOverview });
            }
          }

          rafId = window.requestAnimationFrame(step);
        };

        rafId = window.requestAnimationFrame(step);
        return () => window.cancelAnimationFrame(rafId);
      }, [applyWorldTransformNow, clampCamera, getMinZoom, getOverviewZoom]);

      const handleLandmarkClick = useCallback((lm: FortressLandmarkDef) => {
        soundFx.playClick();
        const door = VILLAGE_ROAD_NODES[lm.doorNodeId];
        if (!door) {
          onOpenBuildingRef.current(lm.id);
          return;
        }
        const p = playerRef.current;
        const distToDoor = Math.hypot(door.x - p.x, door.y - p.y);
        if (distToDoor <= 68) {
          p.routeQueue = [];
          p.pendingBuildingId = null;
          onOpenBuildingRef.current(lm.id);
          return;
        }
        const route = buildRoadRouteToPoint(p.x, p.y, door.x, door.y, lm.doorNodeId);
        p.routeQueue = route;
        p.pendingBuildingId = lm.id;
      }, []);

      const handleViewportPointerDown = (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const onLandmark = Boolean((e.target as HTMLElement).closest('[data-landmark="true"]'));
        if (onLandmark && e.pointerType === 'mouse') return;

        activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

        // 2-finger pinch-to-zoom initialization
        if (activePointersRef.current.size === 2) {
          const pts = Array.from(activePointersRef.current.values());
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          pinchRef.current = {
            active: true,
            lastDist: Math.max(10, dist),
            lastMidX: (pts[0].x + pts[1].x) / 2,
            lastMidY: (pts[0].y + pts[1].y) / 2,
          };
          dragRef.current.active = false;
          dragRef.current.moved = true;
          camRef.current.vx = 0;
          camRef.current.vy = 0;
          return;
        }

        if (onLandmark) return;

        const cam = camRef.current;
        cam.vx = 0;
        cam.vy = 0;
        cam.tx = cam.x;
        cam.ty = cam.y;

        dragRef.current = {
          active: true,
          pointerId: e.pointerId,
          moved: false,
          startClientX: e.clientX,
          startClientY: e.clientY,
          lastClientX: e.clientX,
          lastClientY: e.clientY,
          lastMoveTime: performance.now(),
          vx: 0,
          vy: 0,
        };
      };

      const handleViewportPointerMove = (e: React.PointerEvent<HTMLElement>) => {
        if (activePointersRef.current.has(e.pointerId)) {
          activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        // Handle active 2-finger pinch-to-zoom + pan
        if (pinchRef.current.active && activePointersRef.current.size >= 2) {
          const el = viewportRef.current;
          if (!el) return;
          const pts = Array.from(activePointersRef.current.values());
          const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
          const midX = (pts[0].x + pts[1].x) / 2;
          const midY = (pts[0].y + pts[1].y) / 2;

          const rect = el.getBoundingClientRect();
          const { w, h } = viewportSizeRef.current;
          const prevOffX = pinchRef.current.lastMidX - rect.left - w / 2;
          const prevOffY = pinchRef.current.lastMidY - rect.top - h / 2;
          const nextOffX = midX - rect.left - w / 2;
          const nextOffY = midY - rect.top - h / 2;

          const cam = camRef.current;
          const minZ = getMinZoom();
          const scaleRatio = dist / pinchRef.current.lastDist;
          const nextZ = Math.max(minZ, Math.min(MAX_ZOOM, cam.zoom * scaleRatio));

          const anchorWorldX = cam.x + prevOffX / cam.zoom;
          const anchorWorldY = cam.y + prevOffY / cam.zoom;
          const clamped = clampCamera(
            anchorWorldX - nextOffX / nextZ,
            anchorWorldY - nextOffY / nextZ,
            nextZ
          );

          cam.zoom = nextZ;
          cam.tz = nextZ;
          cam.x = clamped.x;
          cam.y = clamped.y;
          cam.tx = clamped.x;
          cam.ty = clamped.y;
          cam.vx = 0;
          cam.vy = 0;

          pinchRef.current.lastDist = dist;
          pinchRef.current.lastMidX = midX;
          pinchRef.current.lastMidY = midY;
          applyWorldTransformNow();
          return;
        }

        const drag = dragRef.current;
        if (!drag.active || drag.pointerId !== e.pointerId) return;

        const totalDx = e.clientX - drag.startClientX;
        const totalDy = e.clientY - drag.startClientY;
        if (!drag.moved && Math.hypot(totalDx, totalDy) > 6) {
          drag.moved = true;
        }

        if (drag.moved) {
          const now = performance.now();
          const stepDx = e.clientX - drag.lastClientX;
          const stepDy = e.clientY - drag.lastClientY;
          const dtMove = Math.max(0.004, (now - drag.lastMoveTime) / 1000);

          const cam = camRef.current;
          const rawX = cam.x - stepDx / cam.zoom;
          const rawY = cam.y - stepDy / cam.zoom;
          const clamped = clampCamera(rawX, rawY, cam.zoom);

          cam.x = clamped.x;
          cam.y = clamped.y;
          cam.tx = clamped.x;
          cam.ty = clamped.y;

          const instVx = Math.max(-3200, Math.min(3200, -(stepDx / cam.zoom) / dtMove));
          const instVy = Math.max(-3200, Math.min(3200, -(stepDy / cam.zoom) / dtMove));
          drag.vx = drag.vx * 0.45 + instVx * 0.55;
          drag.vy = drag.vy * 0.45 + instVy * 0.55;
          drag.lastClientX = e.clientX;
          drag.lastClientY = e.clientY;
          drag.lastMoveTime = now;

          applyWorldTransformNow();
        }
      };

      const releasePointer = (e: React.PointerEvent<HTMLElement>, allowTap: boolean) => {
        activePointersRef.current.delete(e.pointerId);

        if (pinchRef.current.active) {
          if (activePointersRef.current.size < 2) {
            pinchRef.current.active = false;
          }
          return;
        }

        const drag = dragRef.current;
        if (!drag.active || drag.pointerId !== e.pointerId) return;

        const wasMoved = drag.moved;
        const timeSinceMove = performance.now() - drag.lastMoveTime;
        drag.active = false;
        drag.pointerId = -1;
        drag.moved = false;

        if (wasMoved) {
          // Hand off smoothed drag velocity for silky inertial coasting
          if (timeSinceMove < 95 && Math.hypot(drag.vx, drag.vy) > 45) {
            camRef.current.vx = drag.vx;
            camRef.current.vy = drag.vy;
          }
          return;
        }

        if (!allowTap) return;
        if ((e.target as HTMLElement).closest('[data-landmark="true"]')) return;

        const el = viewportRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const localX = e.clientX - rect.left;
        const localY = e.clientY - rect.top;
        const { w, h } = viewportSizeRef.current;
        const cam = camRef.current;
        const worldX = cam.x + (localX - w / 2) / cam.zoom;
        const worldY = cam.y + (localY - h / 2) / cam.zoom;

        const p = playerRef.current;
        p.pendingBuildingId = null;
        p.routeQueue = buildRoadRouteToPoint(p.x, p.y, worldX, worldY);
        soundFx.playClick();
      };

      const hoveredLandmark = useMemo(
        () => FORTRESS_LANDMARKS.find((l) => l.id === hoveredId) ?? null,
        [hoveredId]
      );

      const hoveredUpgradeText = useMemo(() => {
        if (!hoveredLandmark) return null;
        if (hoveredLandmark.id === 'rumah') {
          const tierInfo = HOUSE_TIERS[residence.houseTier] ?? HOUSE_TIERS[0];
          return `Upgrade Rumah: ${tierInfo.name} (Tier ${residence.houseTier + 1}/${HOUSE_TIERS.length})`;
        }
        if (hoveredLandmark.linkedFacility) {
          const facId = hoveredLandmark.linkedFacility;
          const lv = villageDev.facilities[facId] ?? 0;
          const stage = getFacilityVisualStage(lv);
          const facName = VILLAGE_FACILITY_BY_ID[facId]?.shortName ?? facId;
          return `Donasi ${facName}: Lv.${lv}/10 · Visual ${STAGE_LABEL_ID[stage]}`;
        }
        return null;
      }, [hoveredLandmark, residence.houseTier, villageDev.facilities]);

      const totalDonatedLevels = useMemo(
        () =>
          Object.values(villageDev.facilities).reduce(
            (sum, lv) => sum + (Number.isFinite(lv) ? lv : 0),
            0
          ),
        [villageDev.facilities]
      );

      useImperativeHandle(
        ref,
        () => ({
          zoomIn: () => {
            soundFx.playClick();
            const cam = camRef.current;
            const nextZ = Math.min(MAX_ZOOM, Math.round((cam.tz + 0.14) * 100) / 100);
            const clamped = clampCamera(cam.tx, cam.ty, nextZ);
            cam.vx = 0;
            cam.vy = 0;
            cam.tz = nextZ;
            cam.tx = clamped.x;
            cam.ty = clamped.y;
          },
          zoomOut: () => {
            soundFx.playClick();
            const cam = camRef.current;
            const minZ = getMinZoom();
            const nextZ = Math.max(minZ, Math.round((cam.tz - 0.14) * 100) / 100);
            const clamped = clampCamera(cam.tx, cam.ty, nextZ);
            cam.vx = 0;
            cam.vy = 0;
            cam.tz = nextZ;
            cam.tx = clamped.x;
            cam.ty = clamped.y;
          },
          toggleOverview: () => {
            soundFx.playClick();
            const cam = camRef.current;
            const overviewZ = getOverviewZoom();
            const currentlyOverview = cam.tz <= overviewZ + 0.03;
            const nextZ = currentlyOverview ? Math.max(overviewZ + 0.24, 0.72) : overviewZ;
            const clamped = clampCamera(
              currentlyOverview ? playerRef.current.x : WORLD_W / 2,
              currentlyOverview ? playerRef.current.y : WORLD_H / 2,
              nextZ
            );
            cam.vx = 0;
            cam.vy = 0;
            cam.tz = nextZ;
            cam.tx = clamped.x;
            cam.ty = clamped.y;
          },
          focusHero: () => {
            soundFx.playClick();
            const cam = camRef.current;
            const overviewZ = getOverviewZoom();
            const currentlyOverview = cam.tz <= overviewZ + 0.03;
            const targetZ = currentlyOverview ? Math.max(overviewZ + 0.22, 0.68) : cam.tz;
            const clamped = clampCamera(playerRef.current.x, playerRef.current.y, targetZ);
            cam.vx = 0;
            cam.vy = 0;
            cam.tz = targetZ;
            cam.tx = clamped.x;
            cam.ty = clamped.y;
          },
          toggleLabels: () => {
            soundFx.playClick();
            setShowLabels((prev) => !prev);
          },
        }),
        [clampCamera, getMinZoom, getOverviewZoom]
      );

      useEffect(() => {
        if (!onStatusChange) return;
        onStatusChange({
          zoomPct: hudCam.zoomPct,
          isFullOverview: hudCam.isFullOverview,
          showLabels,
          totalDonatedLevels,
          hoveredLabel: hoveredLandmark?.shortLabel ?? null,
          hoveredDistrict: hoveredLandmark?.districtTag ?? null,
          hoveredDescription: hoveredLandmark?.description ?? null,
          hoveredUpgradeText,
          onsenBuffText: lifeBonuses.onsenBuff
            ? `Onsen: ${lifeBonuses.onsenBuff.name} (${lifeBonuses.onsenBuff.remainingBattles} duel)`
            : null,
          ramenBuffText: lifeBonuses.ramenBuff
            ? `Ramen: ${lifeBonuses.ramenBuff.name} (${lifeBonuses.ramenBuff.remainingBattles} duel)`
            : null,
        });
      }, [
        hoveredLandmark,
        hoveredUpgradeText,
        hudCam.isFullOverview,
        hudCam.zoomPct,
        lifeBonuses.onsenBuff,
        lifeBonuses.ramenBuff,
        onStatusChange,
        showLabels,
        totalDonatedLevels,
      ]);

      // Sync rendered inline transform with latest ref values so rare React re-renders never jump
      const curWorldLeft = viewportSizeRef.current.w / 2 - camRef.current.x * camRef.current.zoom;
      const curWorldTop = viewportSizeRef.current.h / 2 - camRef.current.y * camRef.current.zoom;

      return (
        <main
          ref={viewportRef}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={(e) => releasePointer(e, true)}
          onPointerCancel={(e) => releasePointer(e, false)}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') {
              releasePointer(e, false);
            }
          }}
          className="relative h-full w-full touch-none select-none overflow-hidden bg-[#2A4A23] cursor-grab active:cursor-grabbing"
        >
          {/* FLAT 2D SEAMLESS 6-GRID ENHANCED HD VILLAGE WORLD (SINGLE GPU LAYER) */}
          <div
            ref={worldLayerRef}
            className="absolute top-0 left-0 origin-top-left will-change-transform"
            style={{
              width: WORLD_W,
              height: WORLD_H,
              transform: `translate3d(${curWorldLeft.toFixed(2)}px, ${curWorldTop.toFixed(2)}px, 0) scale(${camRef.current.zoom.toFixed(5)})`,
            }}
          >
            {/* SINGLE-LAYER UNIFIED WEBP HD MAP (4706×2786 EXPANDED WORLD, ZERO MASK COMPOSITING) */}
            {!mapImageFailed ? (
              <img
                src={ASSET_IMAGES.village}
                alt="Peta Desa Pemburu HD Terpadu"
                draggable={false}
                decoding="async"
                loading="eager"
                referrerPolicy="no-referrer"
                onError={() => setMapImageFailed(true)}
                className="pointer-events-none absolute max-w-none"
                style={{
                  left: -EXP_PAD_X,
                  top: -EXP_PAD_Y,
                  width: EXP_WORLD_W,
                  height: EXP_WORLD_H,
                }}
              />
            ) : (
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#7AB556] via-[#5E9743] to-[#467A34]" />
            )}

        {/* PER-BUILDING DONATION UPGRADE ARCHITECTURE (CALIBRATED TO 2986×1666) */}
        <svg
          width={WORLD_W}
          height={WORLD_H}
          viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
          className="pointer-events-none absolute inset-0 z-[8]"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="warmLanternGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="forgeMagmaGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDBA74" stopOpacity="0.82" />
              <stop offset="50%" stopColor="#EA580C" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="shrineAuraGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E9D5FF" stopOpacity="0.72" />
              <stop offset="50%" stopColor="#9333EA" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#9333EA" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="academyAuraGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#BFDBFE" stopOpacity="0.68" />
              <stop offset="55%" stopColor="#2563EB" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 1. GERBANG & TEMBOK DESA DONATION UPGRADES (Lv 1–10) */}
          {facilityStages.gerbang >= 1 && (
            <g>
              {[
                { x: 1320, y: 1412 },
                { x: 1666, y: 1412 },
                { x: 1384, y: 1200 },
                { x: 1602, y: 1200 },
              ].map((b, i) => (
                <g key={`gate_brazier_${i}`}>
                  <circle cx={b.x} cy={b.y - 10} r={42} fill="url(#warmLanternGlow)" />
                  <rect
                    x={b.x - 10}
                    y={b.y - 5}
                    width={20}
                    height={20}
                    rx={3}
                    fill="#57534E"
                    stroke="#1C1917"
                    strokeWidth={2.5}
                  />
                  <path
                    d={`M ${b.x - 9},${b.y - 6} Q ${b.x},${b.y - 36} ${b.x + 9},${b.y - 6} Z`}
                    fill="#F97316"
                    stroke="#7C2D12"
                    strokeWidth={2}
                  />
                  <path
                    d={`M ${b.x - 5},${b.y - 8} Q ${b.x},${b.y - 24} ${b.x + 5},${b.y - 8} Z`}
                    fill="#FEF08A"
                  />
                </g>
              ))}
            </g>
          )}
          {facilityStages.gerbang >= 2 && (
            <g>
              {[1240, 1746].map((sx, i) => (
                <g key={`gate_shield_${i}`}>
                  <path
                    d={`M ${sx - 15},1456 L ${sx + 15},1456 L ${sx + 12},1490 L ${sx},1502 L ${sx - 12},1490 Z`}
                    fill="#B45309"
                    stroke="#FEF08A"
                    strokeWidth={3}
                  />
                  <circle cx={sx} cy={1476} r={5} fill="#FEF08A" />
                </g>
              ))}
              {[
                { x: 148, y: 112 },
                { x: 2838, y: 112 },
                { x: 266, y: 1320 },
                { x: 2736, y: 1320 },
              ].map((wt, i) => (
                <g key={`watchtower_beacon_${i}`}>
                  <circle cx={wt.x} cy={wt.y} r={46} fill="url(#warmLanternGlow)" />
                  <circle cx={wt.x} cy={wt.y} r={9} fill="#FDE047" stroke="#92400E" strokeWidth={2.5} />
                </g>
              ))}
            </g>
          )}
          {facilityStages.gerbang >= 3 && (
            <g>
              <circle cx={1493} cy={1312} r={74} fill="url(#warmLanternGlow)" opacity={0.78} />
              <path
                d="M 1436,1322 L 1493,1278 L 1550,1322 L 1532,1330 L 1493,1302 L 1454,1330 Z"
                fill="#FACC15"
                stroke="#78350F"
                strokeWidth={3.5}
              />
              <circle cx={1493} cy={1282} r={10} fill="#FEF08A" stroke="#92400E" strokeWidth={2.5} />
              {[1396, 1590].map((bx, i) => (
                <g key={`gate_banner_${i}`}>
                  <line x1={bx} y1={1312} x2={bx} y2={1395} stroke="#451A03" strokeWidth={4.5} />
                  <path
                    d={`M ${bx - 14},1318 L ${bx + 14},1318 L ${bx + 14},1368 L ${bx},1380 L ${bx - 14},1368 Z`}
                    fill="#B91C1C"
                    stroke="#FACC15"
                    strokeWidth={2.5}
                  />
                  <circle cx={bx} cy={1344} r={6} fill="#FDE047" />
                </g>
              ))}
            </g>
          )}

          {/* 2. PASAR & DISTRIK NIAGA DONATION UPGRADES (Lv 1–10) */}
          {facilityStages.pasar >= 1 && (
            <g>
              <path
                d="M 1920,975 Q 2140,1056 2375,1152"
                fill="none"
                stroke="#451A03"
                strokeWidth={3}
              />
              {[
                { x: 1966, y: 992 },
                { x: 2046, y: 1022 },
                { x: 2128, y: 1054 },
                { x: 2212, y: 1086 },
                { x: 2296, y: 1118 },
              ].map((l, i) => (
                <g key={`market_lantern_${i}`}>
                  <circle cx={l.x} cy={l.y + 8} r={28} fill="url(#warmLanternGlow)" />
                  <ellipse
                    cx={l.x}
                    cy={l.y + 8}
                    rx={8}
                    ry={10}
                    fill={i % 2 === 0 ? '#EF4444' : '#FACC15'}
                    stroke="#1A120B"
                    strokeWidth={2}
                  />
                </g>
              ))}
            </g>
          )}
          {facilityStages.pasar >= 2 && (
            <g>
              {[
                { x: 1862, y: 840, c: '#2563EB' },
                { x: 2096, y: 912, c: '#DC2626' },
                { x: 2425, y: 1030, c: '#EA580C' },
                { x: 2028, y: 1320, c: '#7C3AED' },
                { x: 2328, y: 1315, c: '#D97706' },
              ].map((p, i) => (
                <g key={`market_flag_${i}`}>
                  <line x1={p.x} y1={p.y - 36} x2={p.x} y2={p.y + 16} stroke="#291A0D" strokeWidth={3.5} />
                  <polygon
                    points={`${p.x},${p.y - 34} ${p.x + 24},${p.y - 24} ${p.x},${p.y - 10}`}
                    fill={p.c}
                    stroke="#FEF08A"
                    strokeWidth={2}
                  />
                </g>
              ))}
            </g>
          )}
          {facilityStages.pasar >= 3 && (
            <g>
              <circle cx={1854} cy={956} r={68} fill="url(#warmLanternGlow)" opacity={0.75} />
              <rect x={1812} y={910} width={12} height={78} rx={3} fill="#B91C1C" stroke="#1A120B" strokeWidth={2.5} />
              <rect x={1888} y={910} width={12} height={78} rx={3} fill="#B91C1C" stroke="#1A120B" strokeWidth={2.5} />
              <path
                d="M 1796,916 Q 1856,892 1916,916 L 1908,930 Q 1856,912 1804,930 Z"
                fill="#D97706"
                stroke="#1A120B"
                strokeWidth={3}
              />
              <rect x={1836} y={914} width={40} height={18} rx={3} fill="#FEF08A" stroke="#78350F" strokeWidth={2} />
            </g>
          )}

          {/* 3. AKADEMI & ARENA DONATION UPGRADES (Lv 1–10) */}
          {facilityStages.akademi >= 1 && (
            <g>
              {[
                { x: 642, y: 1175, c: '#EF4444' },
                { x: 752, y: 1118, c: '#3B82F6' },
                { x: 668, y: 892, c: '#FACC15' },
                { x: 834, y: 892, c: '#22C55E' },
              ].map((a, i) => (
                <g key={`acad_lantern_${i}`}>
                  <circle cx={a.x} cy={a.y} r={30} fill="url(#academyAuraGlow)" />
                  <rect x={a.x - 7} y={a.y - 10} width={14} height={18} rx={4} fill={a.c} stroke="#1E293B" strokeWidth={2} />
                </g>
              ))}
            </g>
          )}
          {facilityStages.akademi >= 2 && (
            <g>
              <ellipse
                cx={1010}
                cy={856}
                rx={112}
                ry={78}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={4}
                strokeDasharray="14 9"
                opacity={0.86}
              />
              <ellipse
                cx={1010}
                cy={856}
                rx={64}
                ry={44}
                fill="url(#academyAuraGlow)"
                stroke="#FACC15"
                strokeWidth={2.5}
              />
            </g>
          )}
          {facilityStages.akademi >= 3 && (
            <g>
              <circle cx={582} cy={836} r={66} fill="url(#academyAuraGlow)" />
              <path
                d="M 538,850 L 582,812 L 626,850 L 608,856 L 582,834 L 556,856 Z"
                fill="#38BDF8"
                stroke="#1E3A8A"
                strokeWidth={3}
              />
              <circle cx={582} cy={822} r={9} fill="#FDE047" stroke="#1E3A8A" strokeWidth={2.5} />
            </g>
          )}

          {/* 4. BENGKEL TEMPA DONATION UPGRADES (Lv 1–10) */}
          {facilityStages.bengkel >= 1 && (
            <g>
              <circle cx={2648} cy={1065} r={68} fill="url(#forgeMagmaGlow)" />
              <circle cx={2492} cy={1185} r={30} fill="url(#warmLanternGlow)" />
              <circle cx={2492} cy={1185} r={8} fill="#FB923C" stroke="#7C2D12" strokeWidth={2} />
            </g>
          )}
          {facilityStages.bengkel >= 2 && (
            <g>
              <rect x={2538} y={1184} width={66} height={15} rx={3} fill="#78350F" stroke="#1C1917" strokeWidth={2.5} />
              {[2550, 2571, 2592].map((wx, i) => (
                <line
                  key={`forge_blade_${i}`}
                  x1={wx}
                  y1={1184}
                  x2={wx + 7}
                  y2={1152}
                  stroke="#E2E8F0"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              ))}
              <rect x={2678} y={884} width={44} height={14} rx={3} fill="#D97706" stroke="#1C1917" strokeWidth={2.5} />
            </g>
          )}
          {facilityStages.bengkel >= 3 && (
            <g>
              <circle cx={2648} cy={1065} r={124} fill="url(#forgeMagmaGlow)" />
              <path
                d="M 2662,864 L 2704,826 L 2746,864 L 2730,870 L 2704,846 L 2678,870 Z"
                fill="#F59E0B"
                stroke="#7C2D12"
                strokeWidth={3}
              />
              {[2468, 2768].map((fx, i) => (
                <g key={`forge_pillar_${i}`}>
                  <circle cx={fx} cy={1175} r={36} fill="url(#forgeMagmaGlow)" />
                  <path
                    d={`M ${fx - 9},1182 Q ${fx},1146 ${fx + 9},1182 Z`}
                    fill="#FACC15"
                    stroke="#B91C1C"
                    strokeWidth={2}
                  />
                </g>
              ))}
            </g>
          )}

          {/* 5. KUIL CHAKRA & MENARA KAGE UPGRADES (Lv 1–10) */}
          {facilityStages.kuil >= 1 && (
            <g>
              <path
                d="M 2006,274 Q 2096,318 2188,334"
                fill="none"
                stroke="#FACC15"
                strokeWidth={7}
                strokeLinecap="round"
              />
              {[
                { x: 2178, y: 204 },
                { x: 2354, y: 312 },
                { x: 1300, y: 518 },
                { x: 1692, y: 518 },
              ].map((st, i) => (
                <g key={`shrine_toro_${i}`}>
                  <circle cx={st.x} cy={st.y} r={34} fill="url(#warmLanternGlow)" />
                  <rect x={st.x - 7} y={st.y - 8} width={14} height={15} rx={3} fill="#FEF08A" stroke="#451A03" strokeWidth={2} />
                </g>
              ))}
            </g>
          )}
          {facilityStages.kuil >= 2 && (
            <g>
              <circle cx={2335} cy={180} r={104} fill="url(#shrineAuraGlow)" />
              {[1338, 1652].map((kx, i) => (
                <g key={`kage_banner_${i}`}>
                  <line x1={kx} y1={430} x2={kx} y2={550} stroke="#451A03" strokeWidth={4.5} />
                  <path
                    d={`M ${kx - 15},438 L ${kx + 15},438 L ${kx + 15},504 L ${kx},518 L ${kx - 15},504 Z`}
                    fill="#B91C1C"
                    stroke="#FACC15"
                    strokeWidth={3}
                  />
                  <circle cx={kx} cy={470} r={8} fill="#FEF08A" />
                </g>
              ))}
            </g>
          )}
          {facilityStages.kuil >= 3 && (
            <g>
              <circle cx={1493} cy={38} r={68} fill="url(#warmLanternGlow)" />
              <polygon
                points="1493,2 1506,30 1536,34 1512,52 1518,80 1493,64 1468,80 1474,52 1450,34 1480,30"
                fill="#FDE047"
                stroke="#92400E"
                strokeWidth={3}
              />
              <circle
                cx={2335}
                cy={180}
                r={118}
                fill="none"
                stroke="#E9D5FF"
                strokeWidth={3.5}
                strokeDasharray="12 10"
                opacity={0.9}
              />
            </g>
          )}

          {/* 6. RUMAH PRIBADI PERSONAL HOUSE TIER VISUALS (T0–T4) */}
          {residence.houseTier >= 1 && (
            <g>
              {[
                { x: 564, y: 478 },
                { x: 682, y: 416 },
              ].map((rl, i) => (
                <g key={`house_lantern_${i}`}>
                  <circle cx={rl.x} cy={rl.y} r={34} fill="url(#warmLanternGlow)" />
                  <circle cx={rl.x} cy={rl.y} r={7} fill="#FEF08A" stroke="#78350F" strokeWidth={2} />
                </g>
              ))}
            </g>
          )}
          {residence.houseTier >= 2 && (
            <g>
              <line x1={354} y1={288} x2={354} y2={420} stroke="#451A03" strokeWidth={4.5} />
              <path
                d="M 340,296 L 368,296 L 368,358 L 354,370 L 340,358 Z"
                fill="#059669"
                stroke="#FEF08A"
                strokeWidth={2.5}
              />
              <circle cx={354} cy={326} r={6} fill="#FEF08A" />
              <circle cx={686} cy={328} r={22} fill="#F472B6" stroke="#831843" strokeWidth={2} opacity={0.86} />
            </g>
          )}
          {residence.houseTier >= 3 && (
            <g>
              <path
                d="M 412,188 L 448,154 L 484,188 L 468,194 L 448,174 L 428,194 Z"
                fill="#FACC15"
                stroke="#78350F"
                strokeWidth={3}
              />
              <circle cx={596} cy={592} r={30} fill="url(#warmLanternGlow)" />
              <rect x={589} y={584} width={14} height={15} rx={3} fill="#FEF08A" stroke="#451A03" strokeWidth={2} />
            </g>
          )}
          {residence.houseTier >= 4 && (
            <g>
              <circle cx={518} cy={330} r={140} fill="url(#warmLanternGlow)" opacity={0.44} />
              <circle cx={448} cy={160} r={12} fill="#FEF08A" stroke="#92400E" strokeWidth={2.5} />
            </g>
          )}
        </svg>

        {/* PURE BUILDING-ARTWORK GOLDEN OUTLINE LAYER (ZERO BLUR FILTER, ZERO SHAPE FILLS!) */}
        <svg
          width={WORLD_W}
          height={WORLD_H}
          viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
          className="absolute inset-0 z-[14]"
        >
          {/* Active walking route strictly following paved village roads (updated directly in RAF) */}
          <polyline
            ref={routePolylineRef}
            points=""
            fill="none"
            stroke="#FEF08A"
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="14 12"
            opacity={0.92}
            style={{ display: 'none' }}
          />

          {/* Pixel-traced building contours: invisible hit region + zero-blur layered luminous outline */}
          {FORTRESS_LANDMARKS.map((lm) => {
            const isHovered = hoveredId === lm.id;
            const isTargeted = entityUi.targetBuildingId === lm.id;
            const showGlow = isHovered || isTargeted;
            const glowColor = isTargeted ? '#4ADE80' : '#FACC15';
            const coreColor = isTargeted ? '#ECFDF5' : '#FFFBEB';
            return (
              <g key={`outline_${lm.id}`}>
                {/* Invisible hit-testing region strictly matching real building pixels */}
                <path
                  d={lm.outlinePath}
                  data-landmark="true"
                  fill="transparent"
                  stroke="none"
                  pointerEvents="all"
                  onMouseEnter={() => setHoveredId(lm.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === lm.id ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLandmarkClick(lm);
                  }}
                  className="cursor-pointer"
                />

                {/* Visible luminous golden / emerald contour ONLY — ZERO Gaussian blur, ZERO shape fill */}
                {showGlow && (
                  <>
                    <path
                      d={lm.outlinePath}
                      fill="none"
                      stroke={glowColor}
                      strokeWidth={18}
                      strokeOpacity={0.26}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      className="pointer-events-none"
                    />
                    <path
                      d={lm.outlinePath}
                      fill="none"
                      stroke={glowColor}
                      strokeWidth={9}
                      strokeOpacity={0.88}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      className="pointer-events-none"
                    />
                    <path
                      d={lm.outlinePath}
                      fill="none"
                      stroke={coreColor}
                      strokeWidth={3}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      className="pointer-events-none"
                    />
                  </>
                )}
              </g>
            );
          })}
        </svg>

        {/* BUILDING SIGNBOARD PINS WITH UPGRADE STAGE BADGES (TOGGLEABLE FOR UNOBSTRUCTED MAP VIEW) */}
        {showLabels && FORTRESS_LANDMARKS.map((lm) => {
          const Icon = lm.icon;
          const isHovered = hoveredId === lm.id;
          const isTargeted = entityUi.targetBuildingId === lm.id;
          const showReadyHerbs = lm.id === 'kebun' && readyHerbsCount > 0;
          const showFreeOnsen = lm.id === 'onsen' && !villageLife.onsen.activeBuff;
          const isStory = lm.id === 'kisah';
          const isHunt = lm.id === 'perburuan';
          const isPrestige = lm.id === 'reinkarnasi';
          const storySub =
            profile.rank === 'Kage'
              ? 'Kage'
              : `Bab ${storyState.completedChapterIds.length}/${STORY_CHAPTERS.length}`;

          const linkedStage = lm.linkedFacility
            ? facilityStages[lm.linkedFacility]
            : lm.id === 'rumah'
            ? (Math.min(3, residence.houseTier) as 0 | 1 | 2 | 3)
            : 0;

          return (
            <button
              key={`pin_${lm.id}`}
              type="button"
              data-landmark="true"
              onMouseEnter={() => setHoveredId(lm.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === lm.id ? null : prev))}
              onClick={(e) => {
                e.stopPropagation();
                handleLandmarkClick(lm);
              }}
              style={{ left: lm.signX, top: lm.signY }}
              className={`absolute z-[18] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-colors duration-150 ${
                isHovered || isTargeted ? 'z-[28]' : ''
              }`}
              title={`${lm.shortLabel} — Klik agar shinobi berjalan lewat jalan desa ke pintu`}
            >
              <div
                className={`flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 shadow-[0_3px_0_#1A120B] ${
                  isTargeted
                    ? 'border-[#4ADE80] bg-[#14532D] text-[#FEF3C7]'
                    : isHovered
                    ? 'border-[#FACC15] bg-[#54341C] text-[#FEF3C7]'
                    : isPrestige && canPrestigeNow
                    ? 'border-[#7E22CE] bg-gradient-to-b from-[#FAF5FF] to-[#E9D5FF] text-[#1A120B]'
                    : 'border-[#1A120B] bg-gradient-to-b from-[#FAF0D7] to-[#DFC496] text-[#1A120B]'
                }`}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#1A120B]/50 text-white"
                  style={{ backgroundColor: lm.accent }}
                >
                  <Icon className="h-3 w-3" />
                </span>
                <span className="font-display text-xs font-extrabold whitespace-nowrap">
                  {lm.shortLabel}
                </span>
                {linkedStage > 0 && (
                  <span
                    className={`font-mono-num text-[10.5px] font-black whitespace-nowrap ${
                      isHovered || isTargeted ? 'text-[#FDE047]' : 'text-[#B45309]'
                    }`}
                  >
                    {'★'.repeat(linkedStage)}
                  </span>
                )}
                {isStory && (
                  <span
                    className={`font-mono-num text-[10.5px] font-extrabold whitespace-nowrap ${
                      isHovered || isTargeted ? 'text-[#FDE047]' : 'text-[#92400E]'
                    }`}
                  >
                    · {storySub}
                  </span>
                )}
                {isHunt && (
                  <span
                    className={`font-mono-num text-[10.5px] font-extrabold whitespace-nowrap ${
                      isHovered || isTargeted ? 'text-[#FCA5A5]' : 'text-[#B91C1C]'
                    }`}
                  >
                    · HR {hunting.hunterRank}
                  </span>
                )}
                {isPrestige && canPrestigeNow && (
                  <span
                    className={`font-mono-num text-[10.5px] font-extrabold whitespace-nowrap ${
                      isHovered || isTargeted ? 'text-[#E9D5FF]' : 'text-[#7E22CE]'
                    }`}
                  >
                    · SIAP
                  </span>
                )}
              </div>

              {(showReadyHerbs || showFreeOnsen || isTargeted) && (
                <span className="mt-0.5 rounded bg-[#1A120B]/88 px-1.5 py-0.5 text-[10px] font-bold text-[#FDE68A] whitespace-nowrap">
                  {isTargeted
                    ? 'Berjalan lewat jalan...'
                    : showReadyHerbs
                    ? `${readyHerbsCount} Panen Siap`
                    : 'Buff Tersedia'}
                </span>
              )}
            </button>
          );
        })}

        {/* ORIGINAL COMPANION PET SPRITE FOLLOWING ALONG THE ROAD */}
        {activeOwnedPet && activePetSpecies && (
          <div
            ref={petNodeRef}
            className="pointer-events-none absolute top-0 left-0 will-change-transform"
            style={{
              transform: `translate3d(${petRef.current.x.toFixed(1)}px, ${petRef.current.y.toFixed(1)}px, 0) translate(-50%, -82%)`,
              zIndex: Math.round(petRef.current.y) > Math.round(playerRef.current.y) ? 24 : 20,
            }}
          >
            <div className="relative flex flex-col items-center">
              <div
                className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-black/35 blur-[1.5px]"
                style={{ width: 44, height: 12 }}
              />
              <PetSprite
                petId={activePetSpecies.id}
                visualType={activePetSpecies.visualType}
                primaryColor={activePetSpecies.primaryColor}
                accentColor={activePetSpecies.accentColor}
                spriteImageUrl={activePetSpecies.spriteImageUrl}
                spriteChromaKey={activePetSpecies.spriteChromaKey}
                evolved={activeOwnedPet.evolved}
                enhanceLevel={getPetEnhanceLevel(activeOwnedPet)}
                facing={entityUi.petFacing}
                animState={entityUi.petAnim}
                size={72}
              />
            </div>
          </div>
        )}

        {/* ORIGINAL SHINOBI CHARACTER SPRITE (PROPORTIONAL TO 2986×1666 HD WORLD) */}
        <div
          ref={playerNodeRef}
          className="pointer-events-none absolute top-0 left-0 will-change-transform"
          style={{
            transform: `translate3d(${playerRef.current.x.toFixed(1)}px, ${playerRef.current.y.toFixed(1)}px, 0) translate(-50%, -86%)`,
            zIndex: 22,
          }}
        >
          <div className="relative flex flex-col items-center">
            {activeEmoteText && (
              <div className="mb-1 max-w-[220px] rounded-lg border-2 border-[#1A120B] bg-[#FFFDF5] px-2.5 py-1 text-center text-xs font-extrabold text-[#1A120B] shadow-md whitespace-nowrap">
                “{activeEmoteText}”
              </div>
            )}

            <div
              className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/38 blur-[1.5px]"
              style={{ width: 52, height: 14 }}
            />

            <ShinobiSprite
              appearance={visuals.appearance}
              bodyEquipmentId={visuals.bodyEquipmentId}
              element={profile.primaryElement}
              outfitPrimary={visuals.outfitPrimary}
              outfitAccent={visuals.outfitAccent}
              outfitAuraColor={visuals.outfitAuraColor}
              headgearPrimaryColor={visuals.headgearPrimaryColor}
              headgearAccentColor={visuals.headgearAccentColor}
              headgearAuraColor={visuals.headgearAuraColor}
              headgearTier={visuals.headgearTier}
              bodyTier={visuals.bodyTier}
              vambraceStyle={visuals.vambraceStyle}
              vambracePrimaryColor={visuals.vambracePrimaryColor}
              vambraceAccentColor={visuals.vambraceAccentColor}
              vambraceTier={visuals.vambraceTier}
              greavesStyle={visuals.greavesStyle}
              greavesPrimaryColor={visuals.greavesPrimaryColor}
              greavesAccentColor={visuals.greavesAccentColor}
              greavesTier={visuals.greavesTier}
              weaponId={visuals.weaponId}
              weaponStyle={visuals.weaponStyle}
              weaponPrimaryColor={visuals.weaponPrimaryColor}
              weaponAccentColor={visuals.weaponAccentColor}
              weaponAuraColor={visuals.weaponAuraColor}
              weaponTier={visuals.weaponTier}
              backStyle={visuals.backStyle}
              backPrimaryColor={visuals.backPrimaryColor}
              backAccentColor={visuals.backAccentColor}
              backAuraColor={visuals.backAuraColor}
              modularVisuals={visuals.modularVisuals}
              bloodlineColor={bloodline?.color}
              reincarnationCount={profile.reincarnation?.count ?? 0}
              facing={entityUi.pFacing}
              animState={entityUi.pMoving ? 'run' : 'idle'}
              size={112}
            />

            <div className="-mt-1 rounded border border-[#1A120B] bg-[#2B190B]/92 px-2 py-0.5 text-[10.5px] font-extrabold text-[#FEF3C7] shadow-sm whitespace-nowrap">
              {profile.name}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
    }
  )
);

ExpandedVillageMap.displayName = 'ExpandedVillageMap';
