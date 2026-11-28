import * as THREE from 'three';

export interface NavNode {
  id: string;
  pos: THREE.Vector3;
  zone: string;
  neighbors: { to: string; doorId?: string }[];
}

export const HOTEL_NAV_GRAPH: NavNode[] = [
  // Exterior: Otopark & Ana Giriş Porch
  {
    id: 'park_w',
    pos: new THREE.Vector3(-3.6, 0, 22.0),
    zone: 'Otopark',
    neighbors: [{ to: 'park_mid' }, { to: 'park_sw' }],
  },
  {
    id: 'park_sw',
    pos: new THREE.Vector3(-3.6, 0, 26.5),
    zone: 'Otopark',
    neighbors: [{ to: 'park_w' }, { to: 'park_exit' }],
  },
  {
    id: 'park_e',
    pos: new THREE.Vector3(3.2, 0, 22.4),
    zone: 'Otopark',
    neighbors: [{ to: 'park_mid' }],
  },
  {
    id: 'park_exit',
    pos: new THREE.Vector3(-9.5, 0, 26.5),
    zone: 'Otopark',
    neighbors: [{ to: 'park_sw' }],
  },
  {
    id: 'park_mid',
    pos: new THREE.Vector3(0.0, 0, 15.2),
    zone: 'Otopark',
    neighbors: [{ to: 'park_w' }, { to: 'park_e' }, { to: 'porch_wait' }],
  },
  {
    id: 'porch_wait',
    pos: new THREE.Vector3(0.0, 0, 9.25),
    zone: 'Ana Giriş',
    neighbors: [
      { to: 'park_mid' },
      { to: 'porch_bell' },
      { to: 'lobby_entry', doorId: 'front_door' },
    ],
  },
  {
    id: 'porch_bell',
    pos: new THREE.Vector3(1.15, 0, 9.15),
    zone: 'Ana Giriş',
    neighbors: [{ to: 'porch_wait' }],
  },
  // 1st Floor Lobby & Reception
  {
    id: 'lobby_entry',
    pos: new THREE.Vector3(0.1, 0, 6.4),
    zone: 'Lobi',
    neighbors: [
      { to: 'porch_wait', doorId: 'front_door' },
      { to: 'lobby_center' },
    ],
  },
  {
    id: 'lobby_center',
    pos: new THREE.Vector3(0.4, 0, 4.4),
    zone: 'Lobi',
    neighbors: [
      { to: 'lobby_entry' },
      { to: 'lobby_north' },
      { to: 'recep_arch' },
      { to: 'rest_arch' },
      { to: 'stair_bot' },
    ],
  },
  {
    id: 'lobby_north',
    pos: new THREE.Vector3(0.0, 0, -0.6),
    zone: 'Lobi',
    neighbors: [{ to: 'lobby_center' }, { to: 'corr_1f_s' }],
  },
  {
    id: 'recep_arch',
    pos: new THREE.Vector3(6.3, 0, 5.45),
    zone: 'Lobi',
    neighbors: [
      { to: 'lobby_center' },
      { to: 'recep_wait_1' },
      { to: 'recep_wait_2' },
      { to: 'recep_wait_3' },
      { to: 'recep_west_lane' },
    ],
  },
  {
    id: 'recep_wait_1',
    pos: new THREE.Vector3(10.9, 0, 5.45),
    zone: 'Resepsiyon',
    neighbors: [{ to: 'recep_arch' }, { to: 'recep_wait_2' }, { to: 'recep_wait_3' }],
  },
  {
    id: 'recep_wait_2',
    pos: new THREE.Vector3(9.7, 0, 5.45),
    zone: 'Resepsiyon',
    neighbors: [{ to: 'recep_arch' }, { to: 'recep_wait_1' }],
  },
  {
    id: 'recep_wait_3',
    pos: new THREE.Vector3(12.1, 0, 5.45),
    zone: 'Resepsiyon',
    neighbors: [{ to: 'recep_arch' }, { to: 'recep_wait_1' }],
  },
  {
    id: 'recep_west_lane',
    pos: new THREE.Vector3(7.7, 0, 3.8),
    zone: 'Resepsiyon',
    neighbors: [{ to: 'recep_arch' }, { to: 'recep_office_entry' }],
  },
  {
    id: 'recep_office_entry',
    pos: new THREE.Vector3(10.8, 0, 1.3),
    zone: 'Resepsiyon',
    neighbors: [{ to: 'recep_west_lane' }],
  },
  // Restaurant & Kitchen
  {
    id: 'rest_arch',
    pos: new THREE.Vector3(-6.2, 0, 6.2),
    zone: 'Restoran',
    neighbors: [{ to: 'lobby_center' }, { to: 'rest_entry' }],
  },
  {
    id: 'rest_entry',
    pos: new THREE.Vector3(-8.0, 0, 6.2),
    zone: 'Restoran',
    neighbors: [{ to: 'rest_arch' }, { to: 'rest_aisle' }, { to: 'rest_south' }],
  },
  {
    id: 'rest_aisle',
    pos: new THREE.Vector3(-8.2, 0, 3.2),
    zone: 'Restoran',
    neighbors: [{ to: 'rest_entry' }, { to: 'rest_mid' }],
  },
  {
    id: 'rest_south',
    pos: new THREE.Vector3(-8.0, 0, 6.8),
    zone: 'Restoran',
    neighbors: [{ to: 'rest_entry' }, { to: 'rest_window' }],
  },
  {
    id: 'rest_mid',
    pos: new THREE.Vector3(-12.2, 0, 3.2),
    zone: 'Restoran',
    neighbors: [{ to: 'rest_aisle' }, { to: 'rest_window' }],
  },
  {
    id: 'rest_window',
    pos: new THREE.Vector3(-12.2, 0, 6.8),
    zone: 'Restoran',
    neighbors: [{ to: 'rest_south' }, { to: 'rest_mid' }],
  },
  // 1st Floor Corridor & North Wing & Rooms 101/102
  {
    id: 'corr_1f_s',
    pos: new THREE.Vector3(0.0, 0, -4.5),
    zone: 'Birinci Kat Koridoru',
    neighbors: [{ to: 'lobby_north' }, { to: 'corr_1f_m' }],
  },
  {
    id: 'corr_1f_m',
    pos: new THREE.Vector3(0.0, 0, -9.8),
    zone: 'Birinci Kat Koridoru',
    neighbors: [{ to: 'corr_1f_s' }, { to: 'corr_1f_n' }],
  },
  {
    id: 'corr_1f_n',
    pos: new THREE.Vector3(0.0, 0, -12.6),
    zone: 'Birinci Kat Koridoru',
    neighbors: [
      { to: 'corr_1f_m' },
      { to: 'north_s', doorId: 'north_wing_door' },
    ],
  },
  {
    id: 'north_s',
    pos: new THREE.Vector3(0.0, 0, -16.0),
    zone: 'Kuzey Kanadı',
    neighbors: [
      { to: 'corr_1f_n', doorId: 'north_wing_door' },
      { to: 'north_n' },
      { to: 'bstair_top', doorId: 'basement_top_door' },
    ],
  },
  {
    id: 'north_n',
    pos: new THREE.Vector3(0.0, 0, -19.5),
    zone: 'Kuzey Kanadı',
    neighbors: [
      { to: 'north_s' },
      { to: 'r101_door_out' },
      { to: 'r102_door_out' },
    ],
  },
  {
    id: 'r101_door_out',
    pos: new THREE.Vector3(-3.6, 0, -18.5),
    zone: 'Kuzey Kanadı',
    neighbors: [
      { to: 'north_n' },
      { to: 'r101_in', doorId: 'r101_door' },
    ],
  },
  {
    id: 'r101_in',
    pos: new THREE.Vector3(-7.4, 0, -18.5),
    zone: 'Müşteri Odası 101',
    neighbors: [{ to: 'r101_door_out', doorId: 'r101_door' }],
  },
  {
    id: 'r102_door_out',
    pos: new THREE.Vector3(3.6, 0, -20.5),
    zone: 'Kuzey Kanadı',
    neighbors: [
      { to: 'north_n' },
      { to: 'r102_in', doorId: 'r102_door' },
    ],
  },
  {
    id: 'r102_in',
    pos: new THREE.Vector3(7.2, 0, -20.5),
    zone: 'Müşteri Odası 102',
    neighbors: [{ to: 'r102_door_out', doorId: 'r102_door' }],
  },
  // 2nd Floor Stairs, Corridor & Rooms 201, 202, 203
  {
    id: 'stair_bot',
    pos: new THREE.Vector3(-5.25, 0, 5.2),
    zone: 'Lobi Merdiveni',
    neighbors: [{ to: 'lobby_center' }, { to: 'stair_mid' }],
  },
  {
    id: 'stair_mid',
    pos: new THREE.Vector3(-5.25, 1.8, 1.5),
    zone: 'Lobi Merdiveni',
    neighbors: [{ to: 'stair_bot' }, { to: 'stair_top' }],
  },
  {
    id: 'stair_top',
    pos: new THREE.Vector3(-5.25, 3.6, -1.2),
    zone: 'İkinci Kat Koridoru',
    neighbors: [{ to: 'stair_mid' }, { to: 'stair_landing' }],
  },
  {
    id: 'stair_landing',
    pos: new THREE.Vector3(-3.0, 3.6, -1.2),
    zone: 'İkinci Kat Koridoru',
    neighbors: [{ to: 'stair_top' }, { to: 'corr_2f_s' }],
  },
  {
    id: 'corr_2f_s',
    pos: new THREE.Vector3(0.0, 3.6, -1.2),
    zone: 'İkinci Kat Koridoru',
    neighbors: [{ to: 'stair_landing' }, { to: 'corr_2f_m' }],
  },
  {
    id: 'corr_2f_m',
    pos: new THREE.Vector3(0.0, 3.6, -6.0),
    zone: 'İkinci Kat Koridoru',
    neighbors: [
      { to: 'corr_2f_s' },
      { to: 'corr_2f_n' },
      { to: 'r201_in', doorId: 'r201_door' },
      { to: 'r202_in', doorId: 'r202_door' },
    ],
  },
  {
    id: 'r201_in',
    pos: new THREE.Vector3(-5.5, 3.6, -6.0),
    zone: 'Müşteri Odası 201',
    neighbors: [{ to: 'corr_2f_m', doorId: 'r201_door' }],
  },
  {
    id: 'r202_in',
    pos: new THREE.Vector3(5.5, 3.6, -6.0),
    zone: 'Müşteri Odası 202',
    neighbors: [{ to: 'corr_2f_m', doorId: 'r202_door' }],
  },
  {
    id: 'corr_2f_n',
    pos: new THREE.Vector3(0.0, 3.6, -15.0),
    zone: 'İkinci Kat Koridoru',
    neighbors: [
      { to: 'corr_2f_m' },
      { to: 'r203_in', doorId: 'r203_door' },
    ],
  },
  {
    id: 'r203_in',
    pos: new THREE.Vector3(-5.5, 3.6, -15.0),
    zone: 'Müşteri Odası 203',
    neighbors: [{ to: 'corr_2f_n', doorId: 'r203_door' }],
  },
  // Basement & Secret Tunnel
  {
    id: 'bstair_top',
    pos: new THREE.Vector3(4.1, 0, -16.0),
    zone: 'Kuzey Kanadı',
    neighbors: [
      { to: 'north_s', doorId: 'basement_top_door' },
      { to: 'bstair_mid' },
    ],
  },
  {
    id: 'bstair_mid',
    pos: new THREE.Vector3(8.5, -1.8, -16.0),
    zone: 'Bodrum Merdiveni',
    neighbors: [{ to: 'bstair_top' }, { to: 'bstair_bot' }],
  },
  {
    id: 'bstair_bot',
    pos: new THREE.Vector3(12.6, -3.6, -16.0),
    zone: 'Bodrum İniş Holü',
    neighbors: [
      { to: 'bstair_mid' },
      { to: 'boiler_door_in', doorId: 'boiler_door' },
    ],
  },
  {
    id: 'boiler_door_in',
    pos: new THREE.Vector3(9.8, -3.6, -16.0),
    zone: 'Kazan Dairesi',
    neighbors: [
      { to: 'bstair_bot', doorId: 'boiler_door' },
      { to: 'boiler_mid' },
    ],
  },
  {
    id: 'boiler_mid',
    pos: new THREE.Vector3(9.5, -3.6, -11.5),
    zone: 'Kazan Dairesi',
    neighbors: [
      { to: 'boiler_door_in' },
      { to: 'elec_door_e' },
    ],
  },
  {
    id: 'elec_door_e',
    pos: new THREE.Vector3(3.0, -3.6, -10.5),
    zone: 'Kazan Dairesi',
    neighbors: [{ to: 'boiler_mid' }, { to: 'elec_mid' }],
  },
  {
    id: 'elec_mid',
    pos: new THREE.Vector3(0.0, -3.6, -10.5),
    zone: 'Elektrik Panosu',
    neighbors: [
      { to: 'elec_door_e' },
      { to: 'arch_door_in', doorId: 'archive_door' },
    ],
  },
  {
    id: 'arch_door_in',
    pos: new THREE.Vector3(-4.2, -3.6, -10.5),
    zone: 'Eski Arşiv',
    neighbors: [
      { to: 'elec_mid', doorId: 'archive_door' },
      { to: 'arch_aisle_e' },
    ],
  },
  {
    id: 'arch_aisle_e',
    pos: new THREE.Vector3(-4.6, -3.6, -12.5),
    zone: 'Eski Arşiv',
    neighbors: [{ to: 'arch_door_in' }, { to: 'arch_south_clear' }],
  },
  {
    id: 'arch_south_clear',
    pos: new THREE.Vector3(-8.6, -3.6, -12.5),
    zone: 'Eski Arşiv',
    neighbors: [{ to: 'arch_aisle_e' }, { to: 'arch_mid' }],
  },
  {
    id: 'arch_mid',
    pos: new THREE.Vector3(-9.0, -3.6, -15.5),
    zone: 'Eski Arşiv',
    neighbors: [{ to: 'arch_south_clear' }, { to: 'sec_mid' }],
  },
  {
    id: 'sec_mid',
    pos: new THREE.Vector3(-9.0, -3.6, -22.5),
    zone: 'Gizli Servis Geçidi',
    neighbors: [{ to: 'arch_mid' }],
  },
];

export const NAV_NODE_MAP = new Map<string, NavNode>(
  HOTEL_NAV_GRAPH.map((n) => [n.id, n]),
);

export const ROOM_WAYPOINT_MAP: Record<string, string> = {
  '101': 'r101_in',
  '102': 'r102_in',
  '201': 'r201_in',
  '202': 'r202_in',
  '203': 'r203_in',
};

export type SegmentClearChecker = (
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  baseY: number,
) => boolean;

/**
 * Finds the nearest reachable NavNode to `pos`, strongly preferring same-floor
 * nodes that have an unobstructed capsule path (`isClear`) so NPCs never try
 * to start a path by walking through a wall.
 */
export function findNearestNavNodeId(
  pos: THREE.Vector3,
  isClear?: SegmentClearChecker,
): string {
  let bestClearId: string | null = null;
  let bestClearScore = Infinity;
  let bestAnyId = 'lobby_center';
  let bestAnyScore = Infinity;

  for (const n of HOTEL_NAV_GRAPH) {
    const dy = Math.abs(n.pos.y - pos.y);
    const dx = n.pos.x - pos.x;
    const dz = n.pos.z - pos.z;
    const score = dx * dx + dz * dz + dy * dy * 12;

    if (score < bestAnyScore) {
      bestAnyScore = score;
      bestAnyId = n.id;
    }

    if (isClear && dy < 1.35 && score < bestClearScore) {
      if (isClear(pos.x, pos.z, n.pos.x, n.pos.z, pos.y)) {
        bestClearScore = score;
        bestClearId = n.id;
      }
    }
  }

  return bestClearId ?? bestAnyId;
}

export function findNavPath(
  fromPos: THREE.Vector3,
  targetNodeId: string,
  canTraverseDoor: (doorId: string) => boolean,
  isClear?: SegmentClearChecker,
): string[] {
  const startId = findNearestNavNodeId(fromPos, isClear);
  if (startId === targetNodeId) return [targetNodeId];

  const queue: string[] = [startId];
  const parent = new Map<string, string | null>();
  parent.set(startId, null);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === targetNodeId) break;
    const node = NAV_NODE_MAP.get(curr);
    if (!node) continue;

    for (const edge of node.neighbors) {
      if (parent.has(edge.to)) continue;
      if (edge.doorId && !canTraverseDoor(edge.doorId)) continue;

      const destNode = NAV_NODE_MAP.get(edge.to);
      if (!destNode) continue;

      // Strict edge feasibility validation for flat corridor/room links before path initiation
      if (
        isClear &&
        !edge.doorId &&
        Math.abs(node.pos.y - destNode.pos.y) < 0.55 &&
        !isClear(node.pos.x, node.pos.z, destNode.pos.x, destNode.pos.z, node.pos.y)
      ) {
        continue;
      }

      parent.set(edge.to, curr);
      queue.push(edge.to);
    }
  }

  if (!parent.has(targetNodeId)) return [];
  const path: string[] = [];
  let trace: string | null = targetNodeId;
  while (trace) {
    path.unshift(trace);
    trace = parent.get(trace) ?? null;
  }

  // Smooth the first node only if the actor already has a strictly clear unobstructed path to path[1]
  if (path.length >= 2 && isClear) {
    const first = NAV_NODE_MAP.get(path[0]);
    const second = NAV_NODE_MAP.get(path[1]);
    if (
      first &&
      second &&
      Math.abs(first.pos.y - fromPos.y) < 0.45 &&
      Math.abs(second.pos.y - fromPos.y) < 0.45 &&
      isClear(fromPos.x, fromPos.z, second.pos.x, second.pos.z, fromPos.y)
    ) {
      path.shift();
    }
  }

  return path;
}
