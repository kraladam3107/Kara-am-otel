import * as THREE from 'three';
import { CHARACTERS_DATA } from '../../data/characters';
import {
  GuestId,
  NpcBehaviorState,
  NpcPersistState,
  NpcScheduleEntry,
  NpcSchedulerPersistState,
} from '../../types/game';
import { InteractionSystem } from '../interaction/InteractionSystem';
import { CollisionSystem } from '../physics/CollisionSystem';
import { DoorController } from '../world/HotelBuilder';
import {
  findNavPath,
  findNearestNavNodeId,
  NAV_NODE_MAP,
  ROOM_WAYPOINT_MAP,
} from '../world/NavigationGraph';
import {
  animateCharacterRig,
  CharacterAnimPose,
  CharacterRig,
} from '../world/PropsAndCharacters';
import { buildLowPolyCharacter } from '../world/PropsAndCharacters';
import { RaycastNavBuffer, validatePathFeasibility } from '../world/RaycastNavBuffer';

export type DoorKnockStyle = 'normal' | 'eerie' | 'impatient' | 'gentle';

export interface GuestArrivalConfig {
  id: GuestId;
  arrivalTime: string; // '21:15'
  arrivalMinutes: number; // minutes since 21:00
  arrivalOrder: number;
  roomNumber: string;
  knockStyle: DoorKnockStyle;
  spawnNode: 'park_w' | 'park_e';
  waitSlot: [number, number, number];
  recepNode: 'recep_wait_1' | 'recep_wait_2' | 'recep_wait_3';
  minRealGapSeconds: number;
  requiresHotelEntered?: boolean;
  milestoneObjectives: string[];
}

export const NIGHT_GUEST_CONFIGS: Record<number, GuestArrivalConfig[]> = {
  1: [
    {
      id: 'emre',
      arrivalTime: '21:15',
      arrivalMinutes: 15,
      arrivalOrder: 1,
      roomNumber: '101',
      knockStyle: 'normal',
      spawnNode: 'park_w',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_1',
      minRealGapSeconds: 180,
      requiresHotelEntered: true,
      milestoneObjectives: ['obj_sweep_lobby'],
    },
    {
      id: 'berk',
      arrivalTime: '22:10',
      arrivalMinutes: 70,
      arrivalOrder: 2,
      roomNumber: '201',
      knockStyle: 'impatient',
      spawnNode: 'park_e',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_2',
      minRealGapSeconds: 240,
      requiresHotelEntered: true,
      milestoneObjectives: [
        'obj_sweep_lobby',
        'obj_mop_reception',
        'obj_wipe_tables_n1',
        'obj_empty_bin_n1',
        'obj_pms_checkin_emre',
      ],
    },
    {
      id: 'esref',
      arrivalTime: '23:35',
      arrivalMinutes: 155,
      arrivalOrder: 3,
      roomNumber: '102',
      knockStyle: 'eerie',
      spawnNode: 'park_w',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_3',
      minRealGapSeconds: 280,
      requiresHotelEntered: true,
      milestoneObjectives: [
        'obj_deliver_berk_tray',
        'obj_dump_trash_n1',
        'obj_mop_reception',
        'obj_wipe_tables_n1',
      ],
    },
  ],
  2: [
    {
      id: 'arapkavuncu',
      arrivalTime: '21:40',
      arrivalMinutes: 40,
      arrivalOrder: 1,
      roomNumber: '102',
      knockStyle: 'eerie',
      spawnNode: 'park_e',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_1',
      minRealGapSeconds: 24,
      milestoneObjectives: ['obj_prep_arap_tray', 'obj_get_bulb', 'obj_fix_corridor_bulb'],
    },
    {
      id: 'musa',
      arrivalTime: '23:00',
      arrivalMinutes: 120,
      arrivalOrder: 2,
      roomNumber: '101',
      knockStyle: 'normal',
      spawnNode: 'park_w',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_2',
      minRealGapSeconds: 250,
      milestoneObjectives: [
        'obj_deliver_arap_tray',
        'obj_take_r101_trash',
        'obj_fix_corridor_bulb',
        'obj_night2_car',
      ],
    },
  ],
  3: [
    {
      id: 'muyitdin',
      arrivalTime: '22:00',
      arrivalMinutes: 60,
      arrivalOrder: 1,
      roomNumber: '101',
      knockStyle: 'impatient',
      spawnNode: 'park_w',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_1',
      minRealGapSeconds: 24,
      milestoneObjectives: ['obj_get_fuel', 'obj_strip_dirty_sheets', 'obj_prep_umidi_tray'],
    },
    {
      id: 'umidi',
      arrivalTime: '23:30',
      arrivalMinutes: 150,
      arrivalOrder: 2,
      roomNumber: '203',
      knockStyle: 'normal',
      spawnNode: 'park_e',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_2',
      minRealGapSeconds: 260,
      milestoneObjectives: [
        'obj_fuel_generator',
        'obj_start_generator',
        'obj_run_washer_cycle',
        'obj_boiler_pressure',
      ],
    },
  ],
  4: [
    {
      id: 'memud',
      arrivalTime: '21:50',
      arrivalMinutes: 50,
      arrivalOrder: 1,
      roomNumber: '201',
      knockStyle: 'normal',
      spawnNode: 'park_w',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_1',
      minRealGapSeconds: 24,
      milestoneObjectives: [
        'obj_get_archive_key',
        'obj_sweep_north_wing',
        'obj_housekeeping_bed',
      ],
    },
    {
      id: 'adav',
      arrivalTime: '23:20',
      arrivalMinutes: 140,
      arrivalOrder: 2,
      roomNumber: '202',
      knockStyle: 'gentle',
      spawnNode: 'park_e',
      waitSlot: [0.0, 0, 9.25],
      recepNode: 'recep_wait_2',
      minRealGapSeconds: 260,
      milestoneObjectives: [
        'obj_find_memud_item',
        'obj_find_rauf_file',
        'obj_repair_phone_line',
        'obj_check_elevator',
      ],
    },
  ],
  5: [],
};

const WANDER_TARGETS = [
  'rest_mid',
  'rest_window',
  'lobby_center',
  'corr_1f_m',
  'corr_2f_m',
];

const ROOM_DOOR_ID_MAP: Record<string, string> = {
  '101': 'r101_door',
  '102': 'r102_door',
  '201': 'r201_door',
  '202': 'r202_door',
  '203': 'r203_door',
};

const ROOM_REST_SPOTS: Record<string, { pos: [number, number, number]; lookAt: [number, number, number] }> = {
  '101': { pos: [-7.6, 0, -18.8], lookAt: [-10.8, 0, -20.5] },
  '102': { pos: [7.5, 0, -20.6], lookAt: [10.8, 0, -20.8] },
  '201': { pos: [-6.2, 3.6, -4.5], lookAt: [-5.8, 3.6, -2.6] },
  '202': { pos: [6.2, 3.6, -4.5], lookAt: [6.0, 3.6, -2.6] },
  '203': { pos: [-6.2, 3.6, -17.2], lookAt: [-6.0, 3.6, -19.35] },
};

export interface GuestActor {
  id: GuestId;
  name: string;
  mesh: THREE.Group;
  visible: boolean;
  baseY: number;
  phaseOffset: number;

  // Persistent Simulation State
  state: NpcBehaviorState;
  previousState: NpcBehaviorState;
  roomNumber: string;
  recepNode: string;
  waitSlot: THREE.Vector3;
  spawnNode: 'park_w' | 'park_e';
  knockStyle: DoorKnockStyle;

  spawnPending: boolean;
  spawnDelayTimer: number;
  requiresHotelEntered: boolean;

  hasRoomKey: boolean;
  checkedIn: boolean;
  checkedOut: boolean;

  knockCount: number;
  doorWaitTimer: number;
  doorKnockCooldown: number;
  usedDoorbell: boolean;
  impatientAction: 'none' | 'checking_phone' | 'returned_to_car';

  waveTimer: number;
  knockAnimTimer: number;
  stateTimer: number;
  wanderTargetId: string;
  stepAccum: number;
  stuckTimer: number;
  steerSide: number;
  cornerPauseTimer: number;
  activeOpenedDoorId: string | null;
  waitLeaveHintSent: boolean;

  navPath: string[];
}

export interface NpcUpdateContext {
  dt: number;
  elapsed: number;
  shiftMinutes: number;
  formattedHour: string;
  playerPos: THREE.Vector3;
  playerYaw: number;
  doors: Map<string, DoorController>;
  collision: CollisionSystem;
  interaction: InteractionSystem;
  flags: Record<string, boolean>;
  activeSpeakerName?: string;
  dialoguePaused: boolean;
  playerBusy?: boolean;
  esrefAIControlled: boolean;
  isObjectiveCompleted?: (objectiveId: string) => boolean;
  onAdvanceClockTo?: (targetMinutes: number) => void;
  onDoorKnock: (actor: GuestActor, style: DoorKnockStyle) => void;
  onDoorbell: (actor: GuestActor) => void;
  onGuestPhoneWait: (actor: GuestActor) => void;
  onGuestGreetAtDoor: (actor: GuestActor) => void;
  onGuestFootstep: (pos: THREE.Vector3) => void;
  onOpenDoorSound: (opening: boolean, doorPos: THREE.Vector3) => void;
  onGuestWaitingToLeave: (actor: GuestActor) => void;
}

export class NPCManager {
  private actors = new Map<GuestId, GuestActor>();
  private navBuffer = new RaycastNavBuffer();
  private onTalkCallback: (guestId: GuestId) => void;
  private night = 1;
  private hasLastPage = false;
  private completedMilestonesThisWindow = new Set<string>();
  private doorToggleCooldowns = new Map<string, number>();
  private scheduler: NpcSchedulerPersistState = {
    night: 1,
    activeEntryGuestId: null,
    lastArrivalCompletedAt: 0,
    realGapElapsed: 0,
    entries: [],
  };

  constructor(
    scene: THREE.Scene,
    interaction: InteractionSystem,
    onTalk: (guestId: GuestId) => void,
  ) {
    this.onTalkCallback = onTalk;

    const guestIds: GuestId[] = [
      'emre',
      'esref',
      'berk',
      'arapkavuncu',
      'musa',
      'muyitdin',
      'umidi',
      'memud',
      'adav',
    ];

    for (const id of guestIds) {
      const def = CHARACTERS_DATA[id];
      const mesh = buildLowPolyCharacter(def);
      mesh.visible = false;
      scene.add(mesh);

      const actor: GuestActor = {
        id,
        name: def.name,
        mesh,
        visible: false,
        baseY: 0,
        phaseOffset: Math.random() * Math.PI * 2,
        state: 'CheckedOut',
        previousState: 'OutsideHotel',
        roomNumber: def.roomNumber ?? '101',
        recepNode: 'recep_wait_1',
        waitSlot: new THREE.Vector3(0, 0, 9.25),
        spawnNode: 'park_w',
        knockStyle: 'normal',
        spawnPending: false,
        spawnDelayTimer: 0,
        requiresHotelEntered: false,
        hasRoomKey: false,
        checkedIn: false,
        checkedOut: false,
        knockCount: 0,
        doorWaitTimer: 0,
        doorKnockCooldown: 0,
        usedDoorbell: false,
        impatientAction: 'none',
        waveTimer: 0,
        knockAnimTimer: 0,
        stateTimer: 0,
        wanderTargetId: 'lobby_center',
        stepAccum: 0,
        stuckTimer: 0,
        steerSide: id.charCodeAt(0) % 2 === 0 ? 1 : -1,
        cornerPauseTimer: 0,
        activeOpenedDoorId: null,
        waitLeaveHintSent: false,
        navPath: [],
      };
      this.actors.set(id, actor);

      interaction.register({
        id: `npc_${id}`,
        mesh,
        type: 'npc',
        enabled: false,
        maxDistance: 2.95,
        getPrompt: () => {
          if (id === 'esref' && this.night === 5 && this.hasLastPage) {
            return '[E] Eşref ile yüzleş';
          }
          const knownName = actor.checkedIn || (this.night >= 2 && id === 'esref') || (this.night === 5 && id === 'adav');
          const display = knownName ? def.name : 'müşteri';
          if (actor.state === 'OutsideHotel' && actor.doorWaitTimer > 0) {
            return knownName ? `[E] Kapıdaki ${display} ile konuş` : '[E] Kapıdaki müşteriyle konuş';
          }
          return knownName ? `[E] ${display} ile konuş` : '[E] Gelen müşteriyle konuş';
        },
        onInteract: () => this.onTalkCallback(id),
      });
    }
  }

  public getActor(id: GuestId): GuestActor | undefined {
    return this.actors.get(id);
  }

  public getAllActors(): GuestActor[] {
    return Array.from(this.actors.values());
  }

  public setActorPose(
    id: GuestId,
    visible: boolean,
    x: number,
    y: number,
    z: number,
    rotY: number,
    interaction: InteractionSystem,
  ): void {
    const actor = this.actors.get(id);
    if (!actor) return;
    actor.visible = visible;
    actor.baseY = y;
    actor.mesh.visible = visible;
    actor.mesh.position.set(x, y, z);
    actor.mesh.rotation.y = rotY;
    const inter = interaction.getById(`npc_${id}`);
    if (inter) inter.enabled = visible;
  }

  public configureForNight(
    night: number,
    flags: Record<string, boolean>,
    interaction: InteractionSystem,
  ): void {
    this.night = night;
    this.hasLastPage = Boolean(flags.has_last_page);
    this.completedMilestonesThisWindow.clear();

    // Reset all actors cleanly for fresh night shift
    this.actors.forEach((a) => {
      a.visible = false;
      a.mesh.visible = false;
      a.state = 'CheckedOut';
      a.previousState = 'OutsideHotel';
      a.spawnPending = false;
      a.spawnDelayTimer = 0;
      a.hasRoomKey = false;
      a.checkedIn = false;
      a.checkedOut = false;
      a.knockCount = 0;
      a.doorWaitTimer = 0;
      a.doorKnockCooldown = 0;
      a.usedDoorbell = false;
      a.impatientAction = 'none';
      a.waveTimer = 0;
      a.knockAnimTimer = 0;
      a.stateTimer = 0;
      a.stuckTimer = 0;
      a.cornerPauseTimer = 0;
      a.activeOpenedDoorId = null;
      a.waitLeaveHintSent = false;
      a.navPath = [];
      const inter = interaction.getById(`npc_${a.id}`);
      if (inter) inter.enabled = false;
    });

    const configs = (NIGHT_GUEST_CONFIGS[night] ?? []).slice().sort((a, b) => a.arrivalOrder - b.arrivalOrder);
    const entries: NpcScheduleEntry[] = [];

    for (const cfg of configs) {
      const a = this.actors.get(cfg.id);
      if (!a) continue;

      a.roomNumber = cfg.roomNumber;
      a.knockStyle = cfg.knockStyle;
      a.spawnNode = cfg.spawnNode;
      a.waitSlot.set(cfg.waitSlot[0], cfg.waitSlot[1], cfg.waitSlot[2]);
      a.recepNode = cfg.recepNode;
      a.requiresHotelEntered = Boolean(cfg.requiresHotelEntered);

      const spawnPos = NAV_NODE_MAP.get(cfg.spawnNode)!.pos;
      a.mesh.position.copy(spawnPos);
      a.baseY = spawnPos.y;
      a.mesh.rotation.y = Math.PI;
      a.state = 'OutsideHotel';
      a.previousState = 'OutsideHotel';
      a.spawnPending = true;
      a.spawnDelayTimer = cfg.minRealGapSeconds;
      a.visible = false;
      a.mesh.visible = false;

      entries.push({
        guestId: cfg.id,
        arrivalTime: cfg.arrivalTime,
        arrivalMinutes: cfg.arrivalMinutes,
        arrivalOrder: cfg.arrivalOrder,
        spawnPoint: cfg.spawnNode,
        doorKnockTime: null,
        checkInState: 'scheduled',
        roomDestination: cfg.roomNumber,
        departureTime: null,
      });
    }

    this.scheduler = {
      night,
      activeEntryGuestId: null,
      lastArrivalCompletedAt: night === 1 ? 5 : 10,
      realGapElapsed: 0,
      entries,
    };

    // Night 2-5 Eşref controlled by EsrefAI
    if (night >= 2) {
      const esrefActor = this.actors.get('esref');
      if (esrefActor) {
        esrefActor.visible = true;
        esrefActor.mesh.visible = true;
        esrefActor.state = 'InRoom';
        esrefActor.roomNumber = '102';
        esrefActor.hasRoomKey = true;
        esrefActor.checkedIn = true;
      }
      const esrefInt = interaction.getById('npc_esref');
      if (esrefInt) {
        esrefInt.enabled = night === 2 || (night === 5 && Boolean(flags.has_last_page));
      }
    }

    // Night 5 Adav (Aysel) stayed inside hotel from Night 4 to support Semih
    if (night === 5) {
      const adav = this.actors.get('adav');
      if (adav) {
        adav.roomNumber = '202';
        adav.hasRoomKey = true;
        adav.checkedIn = true;
        adav.state = 'WalkingAround';
        adav.previousState = 'WalkingAround';
        adav.stateTimer = 18;
        adav.wanderTargetId = 'lobby_center';
        this.setActorPose('adav', true, 5.8, 3.6, -6.0, -Math.PI * 0.5, interaction);
      }
    }
  }

  public notifyObjectiveCompleted(objectiveId: string): void {
    this.completedMilestonesThisWindow.add(objectiveId);
  }

  public getSchedulerState(): NpcSchedulerPersistState {
    return JSON.parse(JSON.stringify(this.scheduler));
  }

  public importSchedulerState(state: NpcSchedulerPersistState): void {
    if (!state || state.night !== this.night) return;
    this.scheduler = JSON.parse(JSON.stringify(state));
    // Re-sync pending status from scheduler entries so waiting guests don't unexpectedly spawn
    for (const entry of this.scheduler.entries) {
      const a = this.actors.get(entry.guestId);
      if (!a) continue;
      if (entry.checkInState === 'scheduled' || entry.checkInState === 'waiting_car') {
        a.spawnPending = true;
        a.visible = false;
        a.mesh.visible = false;
        a.state = 'OutsideHotel';
      }
    }
  }

  public syncFlags(flags: Record<string, boolean>, interaction: InteractionSystem): void {
    this.hasLastPage = Boolean(flags.has_last_page);

    if (this.night === 5) {
      const esrefInt = interaction.getById('npc_esref');
      if (esrefInt) esrefInt.enabled = Boolean(flags.has_last_page);
    }

    // Night 3 Story Event: Ümidi disappears down to Basement secret tunnel after blackout/restoration
    if (this.night === 3) {
      const umidi = this.actors.get('umidi');
      if (umidi && flags.night3_power_restored && !flags.obj_find_umidi_done && umidi.state !== 'Missing') {
        if (umidi.checkedIn || !umidi.spawnPending) {
          umidi.state = 'Missing';
          umidi.previousState = 'Missing';
          umidi.navPath = [];
          // Story: someone pushed the archive shelf shut behind him while investigating the basement signal
          this.setActorPose('umidi', true, -9.0, -3.6, -22.5, Math.PI, interaction);
        }
      } else if (umidi && flags.obj_find_umidi_done && umidi.state === 'Missing') {
        // Rescued! Physically walks back upstairs once secret shelf is open
        umidi.state = 'WalkingToRoom';
        umidi.previousState = 'WalkingToRoom';
        umidi.hasRoomKey = true;
        umidi.checkedIn = true;
        umidi.navPath = [];
      }
    }
  }

  public enterTalkingState(guestId: GuestId): void {
    const a = this.actors.get(guestId);
    if (!a || !a.visible) return;
    if (a.state !== 'Talking') {
      a.previousState = a.state;
      a.state = 'Talking';
    }
  }

  public exitTalkingState(guestId: GuestId): void {
    const a = this.actors.get(guestId);
    if (!a) return;

    if (a.checkedOut) {
      a.state = 'LeavingHotel';
      a.navPath = [];
      return;
    }

    if (a.state === 'Talking') {
      if (
        a.checkedIn &&
        a.hasRoomKey &&
        (a.previousState === 'CheckingIn' ||
          a.previousState === 'WalkingToReception' ||
          a.previousState === 'EnteringHotel' ||
          a.previousState === 'OutsideHotel')
      ) {
        a.state = 'WalkingToRoom';
        a.navPath = [];
      } else {
        a.state = a.previousState;
      }
    }
  }

  public grantRoomKey(guestId: GuestId, newRoomNumber?: string): void {
    const a = this.actors.get(guestId);
    if (!a) return;
    if (newRoomNumber) {
      a.roomNumber = newRoomNumber;
    }
    a.hasRoomKey = true;
    a.checkedIn = true;
    a.navPath = [];

    if (a.state === 'CheckingIn' || a.state === 'WalkingToReception') {
      a.state = 'WalkingToRoom';
    } else if (a.state === 'Talking') {
      a.previousState = 'WalkingToRoom';
    } else if (a.state === 'InRoom' && newRoomNumber) {
      a.state = 'WalkingToRoom';
    }

    const entry = this.scheduler.entries.find((e) => e.guestId === guestId);
    if (entry) {
      entry.roomDestination = a.roomNumber;
      if (entry.checkInState !== 'checked_out') {
        entry.checkInState = 'completed';
      }
    }
    if (this.scheduler.activeEntryGuestId === guestId) {
      this.scheduler.activeEntryGuestId = null;
      this.scheduler.realGapElapsed = 0;
      this.completedMilestonesThisWindow.clear();
    }
  }

  public updateRoomNumber(guestId: GuestId, newRoomNumber: string): void {
    const a = this.actors.get(guestId);
    if (!a) return;
    a.roomNumber = newRoomNumber;
    a.navPath = [];
    const entry = this.scheduler.entries.find((e) => e.guestId === guestId);
    if (entry) entry.roomDestination = newRoomNumber;
    if (a.state === 'InRoom' || a.state === 'WalkingToRoom') {
      a.state = 'WalkingToRoom';
    }
  }

  public startCheckout(guestId: GuestId, departureTime?: string): boolean {
    const a = this.actors.get(guestId);
    if (!a || !a.visible || a.state === 'CheckedOut') return false;
    a.checkedOut = true;
    a.hasRoomKey = false;
    a.waitLeaveHintSent = false;
    a.navPath = [];
    const entry = this.scheduler.entries.find((e) => e.guestId === guestId);
    if (entry && departureTime) {
      entry.departureTime = departureTime;
    }
    if (this.scheduler.activeEntryGuestId === guestId) {
      this.scheduler.activeEntryGuestId = null;
      this.scheduler.realGapElapsed = 0;
    }
    if (a.state === 'Talking') {
      a.previousState = 'LeavingHotel';
    } else {
      a.state = 'LeavingHotel';
    }
    return true;
  }

  public markDead(guestId: GuestId): void {
    const a = this.actors.get(guestId);
    if (!a) return;
    a.state = 'Dead';
    a.previousState = 'Dead';
    a.navPath = [];
  }

  public forceSpawnNow(guestId: GuestId, interaction: InteractionSystem): void {
    const a = this.actors.get(guestId);
    if (!a || !a.spawnPending) return;
    this.activateSpawn(a, interaction);
  }

  private activateSpawn(a: GuestActor, interaction: InteractionSystem): void {
    a.spawnPending = false;
    const spawnPos = NAV_NODE_MAP.get(a.spawnNode)!.pos;
    a.mesh.position.copy(spawnPos);
    a.baseY = spawnPos.y;
    a.mesh.rotation.y = Math.PI;
    a.visible = true;
    a.mesh.visible = true;
    a.state = 'OutsideHotel';
    a.previousState = 'OutsideHotel';
    a.navPath = [];
    const inter = interaction.getById(`npc_${a.id}`);
    if (inter) inter.enabled = true;

    const entry = this.scheduler.entries.find((e) => e.guestId === a.id);
    if (entry) {
      entry.checkInState = 'approaching';
    }
    this.scheduler.activeEntryGuestId = a.id;
    this.scheduler.realGapElapsed = 0;
  }

  private isEntryQueueBusy(): boolean {
    if (this.scheduler.activeEntryGuestId) {
      const activeActor = this.actors.get(this.scheduler.activeEntryGuestId);
      if (
        activeActor &&
        activeActor.visible &&
        !activeActor.checkedOut &&
        !(activeActor.checkedIn && activeActor.hasRoomKey) &&
        activeActor.state !== 'CheckedOut' &&
        activeActor.state !== 'Dead'
      ) {
        return true;
      }
      // Active guest already checked in & started heading to room -> release slot!
      const entry = this.scheduler.entries.find(
        (e) => e.guestId === this.scheduler.activeEntryGuestId,
      );
      if (entry && entry.checkInState !== 'checked_out') {
        entry.checkInState = 'completed';
      }
      this.scheduler.activeEntryGuestId = null;
      this.scheduler.realGapElapsed = 0;
      this.completedMilestonesThisWindow.clear();
    }

    // Extra safety: never allow two guests in the door/reception arrival pipeline simultaneously
    for (const a of this.actors.values()) {
      if (!a.visible || a.checkedOut || a.state === 'CheckedOut' || a.state === 'Dead') continue;
      if (
        a.state === 'OutsideHotel' ||
        a.state === 'EnteringHotel' ||
        a.state === 'WalkingToReception' ||
        a.state === 'CheckingIn' ||
        (a.state === 'Talking' && !a.checkedIn)
      ) {
        return true;
      }
    }
    return false;
  }

  private isDone(ctx: NpcUpdateContext, objectiveId: string): boolean {
    if (ctx.isObjectiveCompleted) {
      return ctx.isObjectiveCompleted(objectiveId);
    }
    return this.completedMilestonesThisWindow.has(objectiveId);
  }

  private isSequentialGuestGateMet(
    cfg: GuestArrivalConfig,
    configs: GuestArrivalConfig[],
    ctx: NpcUpdateContext,
  ): boolean {
    // Previous guest in arrival order must already be checked in before next guest arrives
    if (cfg.arrivalOrder > 1) {
      const prevCfg = configs.find((c) => c.arrivalOrder === cfg.arrivalOrder - 1);
      if (prevCfg) {
        const prevActor = this.actors.get(prevCfg.id);
        if (!prevActor || !prevActor.checkedIn) {
          return false;
        }
      }
    }

    if (this.night === 1) {
      if (cfg.id === 'emre') {
        return (
          this.isDone(ctx, 'obj_answer_phone') &&
          this.isDone(ctx, 'obj_recep_lights') &&
          this.isDone(ctx, 'obj_read_note') &&
          this.isDone(ctx, 'obj_check_pms_n1') &&
          this.isDone(ctx, 'obj_sweep_lobby')
        );
      }
      if (cfg.id === 'berk') {
        const hasCleaningDone =
          this.isDone(ctx, 'obj_mop_reception') ||
          this.isDone(ctx, 'obj_empty_bin_n1') ||
          this.isDone(ctx, 'obj_wipe_tables_n1');
        return this.isDone(ctx, 'obj_pms_checkin_emre') && hasCleaningDone;
      }
      if (cfg.id === 'esref') {
        const hasDeliverOrDump =
          this.isDone(ctx, 'obj_deliver_berk_tray') ||
          this.isDone(ctx, 'obj_dump_trash_n1');
        const allCleanDone =
          this.isDone(ctx, 'obj_mop_reception') &&
          this.isDone(ctx, 'obj_empty_bin_n1') &&
          this.isDone(ctx, 'obj_dump_trash_n1') &&
          this.isDone(ctx, 'obj_wipe_tables_n1');
        const postBerkProgress =
          this.completedMilestonesThisWindow.size >= 1 &&
          (this.isDone(ctx, 'obj_mop_reception') ||
            this.isDone(ctx, 'obj_wipe_tables_n1') ||
            this.isDone(ctx, 'obj_dump_trash_n1'));
        return hasDeliverOrDump || postBerkProgress || allCleanDone;
      }
    }

    if (this.night === 2) {
      if (cfg.id === 'arapkavuncu') {
        return [
          'obj_prep_arap_tray',
          'obj_get_bulb',
          'obj_fix_corridor_bulb',
          'obj_take_clean_towel',
          'obj_collect_dirty_plates',
          'obj_take_r101_trash',
        ].some((id) => this.isDone(ctx, id));
      }
      if (cfg.id === 'musa') {
        const hasStepTask = [
          'obj_deliver_arap_tray',
          'obj_fix_corridor_bulb',
          'obj_take_r101_trash',
          'obj_night2_car',
          'obj_deliver_musa_towel',
          'obj_collect_dirty_plates',
        ].some((id) => this.isDone(ctx, id));
        return (
          hasStepTask &&
          (this.completedMilestonesThisWindow.size >= 1 ||
            this.isDone(ctx, 'obj_deliver_arap_tray') ||
            this.isDone(ctx, 'obj_night2_car'))
        );
      }
    }

    if (this.night === 3) {
      if (cfg.id === 'muyitdin') {
        return [
          'obj_get_fuel',
          'obj_fuel_generator',
          'obj_strip_dirty_sheets',
          'obj_prep_umidi_tray',
          'obj_boiler_pressure',
          'obj_water_valve',
        ].some((id) => this.isDone(ctx, id));
      }
      if (cfg.id === 'umidi') {
        const hasStepTask = [
          'obj_fuel_generator',
          'obj_start_generator',
          'obj_restore_power',
          'obj_run_washer_cycle',
          'obj_boiler_pressure',
        ].some((id) => this.isDone(ctx, id));
        return (
          hasStepTask &&
          (this.completedMilestonesThisWindow.size >= 1 ||
            this.isDone(ctx, 'obj_start_generator'))
        );
      }
    }

    if (this.night === 4) {
      if (cfg.id === 'memud') {
        return [
          'obj_get_archive_key',
          'obj_sweep_north_wing',
          'obj_housekeeping_bed',
          'obj_unclog_sink',
          'obj_wipe_bathroom',
          'obj_repair_phone_line',
          'obj_check_elevator',
        ].some((id) => this.isDone(ctx, id));
      }
      if (cfg.id === 'adav') {
        const hasStepTask = [
          'obj_find_memud_item',
          'obj_find_rauf_file',
          'obj_repair_phone_line',
          'obj_check_elevator',
          'obj_wipe_bathroom',
          'obj_housekeeping_bed',
        ].some((id) => this.isDone(ctx, id));
        return (
          hasStepTask &&
          (this.completedMilestonesThisWindow.size >= 1 ||
            this.isDone(ctx, 'obj_find_rauf_file'))
        );
      }
    }

    return cfg.milestoneObjectives.some((id) => this.isDone(ctx, id));
  }

  private stepArrivalScheduler(ctx: NpcUpdateContext): void {
    const configs = NIGHT_GUEST_CONFIGS[this.night] ?? [];
    if (configs.length === 0) return;

    const queueBusy = this.isEntryQueueBusy();
    const nextEntry = this.scheduler.entries.find(
      (e) => e.checkInState === 'scheduled' || e.checkInState === 'waiting_car',
    );
    if (!nextEntry) return;

    const cfg = configs.find((c) => c.id === nextEntry.guestId);
    const actor = this.actors.get(nextEntry.guestId);
    if (!cfg || !actor || !actor.spawnPending) return;

    // Wait inside vehicle in Otopark if another guest is still checking in / at door, or player is mid-dialogue / carrying food tray
    if (queueBusy || ctx.dialoguePaused || ctx.playerBusy) {
      if (ctx.shiftMinutes >= nextEntry.arrivalMinutes) {
        nextEntry.checkInState = 'waiting_car';
      }
      return;
    }

    if (cfg.requiresHotelEntered && !ctx.flags.enteredHotel) {
      return;
    }

    this.scheduler.realGapElapsed += ctx.dt;

    // Guests only arrive after prerequisite quest milestones & prior guest check-in are complete
    const gateMet = this.isSequentialGuestGateMet(cfg, configs, ctx);
    const minPacingWait = cfg.arrivalOrder === 1 ? 3 : 6;

    if (gateMet && this.scheduler.realGapElapsed >= minPacingWait) {
      if (ctx.shiftMinutes < cfg.arrivalMinutes) {
        ctx.onAdvanceClockTo?.(cfg.arrivalMinutes);
      }
      this.scheduler.lastArrivalCompletedAt = ctx.shiftMinutes;
      this.activateSpawn(actor, ctx.interaction);
    } else if (ctx.shiftMinutes >= nextEntry.arrivalMinutes) {
      nextEntry.checkInState = 'waiting_car';
    }
  }

  public update(ctx: NpcUpdateContext): void {
    const { dt, elapsed, playerPos, doors, collision, interaction } = ctx;

    // 0. Advance sequential Arrival Scheduler (at most 1 guest entering/checking-in at a time)
    this.stepArrivalScheduler(ctx);

    // 1. Update each NPC state machine
    this.actors.forEach((a) => {
      if (a.id === 'esref' && ctx.esrefAIControlled) return;

      // Waiting inside car in Otopark until their scheduled arrival slot opens
      if (a.spawnPending) {
        return;
      }

      if (!a.visible || a.state === 'CheckedOut') return;

      const rig = a.mesh.userData.rig as CharacterRig | undefined;
      const inter = interaction.getById(`npc_${a.id}`);
      if (inter) {
        inter.enabled = a.visible && a.state !== 'Dead';
      }

      if (ctx.dialoguePaused || a.state === 'Talking') {
        const talkingPose: CharacterAnimPose =
          a.state === 'Talking' ||
          Boolean(
            ctx.activeSpeakerName &&
              ctx.activeSpeakerName.toLowerCase().includes(a.name.split(' ')[0].toLowerCase()),
          )
            ? 'talk'
            : 'idle';
        if (a.state === 'Talking') {
          this.facePoint(a, playerPos, dt, 0.14);
        }
        if (rig) {
          animateCharacterRig(rig, talkingPose, elapsed, a.phaseOffset);
        }
        return;
      }

      if (a.state === 'Dead') {
        if (rig) animateCharacterRig(rig, 'dead', elapsed, a.phaseOffset);
        return;
      }

      let pose: CharacterAnimPose = 'idle';
      const frontDoor = doors.get('front_door');
      const frontOpen = Boolean(frontDoor && frontDoor.isOpen && !frontDoor.locked);

      switch (a.state) {
        case 'OutsideHotel': {
          pose = this.stepOutsideHotel(a, ctx, frontOpen);
          break;
        }
        case 'EnteringHotel': {
          pose = this.stepEnteringHotel(a, ctx, frontOpen);
          break;
        }
        case 'WalkingToReception': {
          pose = this.stepFollowNav(
            a,
            a.recepNode,
            1.75,
            ctx,
            () => {
              a.state = 'CheckingIn';
              a.mesh.rotation.y = Math.PI;
            },
          );
          break;
        }
        case 'CheckingIn': {
          pose = 'idle';
          // Face Semih across the reception counter (or directly at counter desk center if Semih is away)
          const behindDeskTarget =
            playerPos.x >= 6.8 && playerPos.z <= 8.2 && Math.abs(playerPos.y - a.baseY) < 1.5
              ? playerPos
              : new THREE.Vector3(11.0, 0, 2.6);
          this.facePoint(a, behindDeskTarget, dt, 0.1);
          if (a.checkedIn && a.hasRoomKey) {
            a.state = 'WalkingToRoom';
            a.navPath = [];
          }
          break;
        }
        case 'WalkingToRoom': {
          const targetRoomNode = ROOM_WAYPOINT_MAP[a.roomNumber] ?? 'r101_in';
          pose = this.stepFollowNav(
            a,
            targetRoomNode,
            1.68,
            ctx,
            () => {
              a.state = 'InRoom';
              a.stateTimer = 42 + Math.random() * 24;
              this.closeGuestRoomDoorIfClear(a, ctx);
            },
          );
          break;
        }
        case 'InRoom': {
          const restSpot = ROOM_REST_SPOTS[a.roomNumber];
          this.closeGuestRoomDoorIfClear(a, ctx);

          if (restSpot) {
            const targetSpot = new THREE.Vector3(...restSpot.pos);
            const distToSpot = Math.hypot(
              a.mesh.position.x - targetSpot.x,
              a.mesh.position.z - targetSpot.z,
            );
            if (distToSpot > 0.35) {
              pose = this.moveTowardPoint(a, targetSpot, 1.35, ctx).moved ? 'walk' : 'idle';
              this.closeGuestRoomDoorIfClear(a, ctx);
            } else {
              pose = 'idle';
              const nearDistSq =
                (playerPos.x - a.mesh.position.x) ** 2 + (playerPos.z - a.mesh.position.z) ** 2;
              if (nearDistSq < 12.25 && Math.abs(playerPos.y - a.baseY) < 1.5) {
                this.facePoint(a, playerPos, dt, 0.08);
              } else {
                const lookTarget = new THREE.Vector3(
                  restSpot.lookAt[0] + Math.sin(elapsed * 0.22 + a.phaseOffset) * 0.45,
                  restSpot.lookAt[1],
                  restSpot.lookAt[2] + Math.cos(elapsed * 0.22 + a.phaseOffset) * 0.45,
                );
                this.facePoint(a, lookTarget, dt, 0.04);
              }
            }
          } else {
            pose = 'idle';
          }

          a.stateTimer -= dt;
          if (a.stateTimer <= 0) {
            // Cycle realistically to Lobby/Restoran/Corridors or Reception (never despawn!)
            const goReception = Math.random() < 0.25;
            if (goReception) {
              a.state = 'OrderingFood';
              a.wanderTargetId = a.recepNode;
              a.stateTimer = 18;
            } else {
              a.state = 'WalkingAround';
              a.wanderTargetId =
                WANDER_TARGETS[Math.floor(Math.random() * WANDER_TARGETS.length)];
              a.stateTimer = 22;
            }
            a.navPath = [];
            a.stuckTimer = 0;
          }
          break;
        }
        case 'WalkingAround': {
          const targetPos = NAV_NODE_MAP.get(a.wanderTargetId)?.pos;
          if (
            targetPos &&
            Math.hypot(a.mesh.position.x - targetPos.x, a.mesh.position.z - targetPos.z) < 1.15 &&
            Math.abs(a.mesh.position.y - targetPos.y) < 1.4
          ) {
            pose = 'idle';
            this.facePlayerIfNear(a, playerPos, dt, 6.0);
            a.stateTimer -= dt;
            if (a.stateTimer <= 0) {
              a.state = 'WalkingToRoom';
              a.navPath = [];
              a.stuckTimer = 0;
            }
          } else {
            pose = this.stepFollowNav(a, a.wanderTargetId, 1.5, ctx);
          }
          break;
        }
        case 'OrderingFood': {
          const targetPos = NAV_NODE_MAP.get(a.wanderTargetId)?.pos;
          if (
            targetPos &&
            Math.hypot(a.mesh.position.x - targetPos.x, a.mesh.position.z - targetPos.z) < 1.15 &&
            Math.abs(a.mesh.position.y - targetPos.y) < 1.4
          ) {
            pose = 'idle';
            this.facePoint(a, new THREE.Vector3(11.0, 0, 4.2), dt, 0.08);
            this.facePlayerIfNear(a, playerPos, dt, 4.5);
            a.stateTimer -= dt;
            if (a.stateTimer <= 0) {
              a.state = 'WalkingToRoom';
              a.navPath = [];
              a.stuckTimer = 0;
            }
          } else {
            pose = this.stepFollowNav(a, a.wanderTargetId, 1.55, ctx);
          }
          break;
        }
        case 'LeavingHotel': {
          pose = this.stepLeavingHotel(a, ctx, frontDoor);
          break;
        }
        case 'Missing': {
          pose = 'idle';
          this.facePlayerIfNear(a, playerPos, dt, 7.0);
          break;
        }
      }

      // Snap/damp Y to floor zone so stairs & floors are always grounded
      const zone = collision.getZoneInfoAt(a.mesh.position.x, a.mesh.position.y, a.mesh.position.z);
      a.mesh.position.y = THREE.MathUtils.damp(a.mesh.position.y, zone.floorY, 14, dt);
      a.baseY = a.mesh.position.y;

      if (rig) {
        animateCharacterRig(rig, pose, elapsed, a.phaseOffset);
      }
    });

    // 2. Pairwise NPC-to-NPC & NPC-to-Player collision separation (prevent clipping/overlapping)
    this.resolveCharacterSeparation(playerPos, collision);
  }

  private stepOutsideHotel(
    a: GuestActor,
    ctx: NpcUpdateContext,
    frontOpen: boolean,
  ): CharacterAnimPose {
    const { dt, playerPos } = ctx;
    const pos = a.mesh.position;

    // 1. If guest is greeting & waving before stepping in
    if (a.waveTimer > 0) {
      a.waveTimer -= dt;
      this.facePoint(a, playerPos.z < 12 ? playerPos : new THREE.Vector3(0, 0, 7.8), dt, 0.14);
      if (a.waveTimer <= 0) {
        a.state = 'EnteringHotel';
        a.navPath = [];
      }
      return 'wave';
    }

    // 2. If another guest is currently stepping through the doorway, hold on porch cleanly
    const someoneEntering = Array.from(this.actors.values()).some(
      (o) => o.id !== a.id && o.visible && o.state === 'EnteringHotel' && o.mesh.position.z > 7.2,
    );

    // 3. If door is open & unlocked and guest is near porch (or walked back to car & Semih opened door / came out)
    const distToDoor = Math.hypot(pos.x - a.waitSlot.x, pos.z - a.waitSlot.z);
    if (frontOpen && !someoneEntering && (distToDoor < 2.2 || pos.distanceTo(playerPos) < 7.5)) {
      a.impatientAction = 'none';
      a.waveTimer = 0.85;
      ctx.onGuestGreetAtDoor(a);
      return 'wave';
    }

    // 4. If guest got tired & walked back toward Otopark waiting near car
    if (a.impatientAction === 'returned_to_car') {
      const carWaitSpot = new THREE.Vector3(
        a.spawnNode === 'park_w' ? -2.2 : 2.2,
        0,
        15.2,
      );
      if (Math.hypot(pos.x - carWaitSpot.x, pos.z - carWaitSpot.z) > 0.7) {
        return this.moveTowardPoint(a, carWaitSpot, 1.45, ctx).moved ? 'walk' : 'idle';
      }
      this.facePoint(a, new THREE.Vector3(0, 0, 8), dt, 0.08);
      if (frontOpen || pos.distanceTo(playerPos) < 5.5) {
        a.impatientAction = 'none';
        a.doorWaitTimer = 0;
      }
      return 'idle';
    }

    // 5. Walk from Otopark toward Porch wait spot (preventing entry through closed door!)
    if (pos.z > 15.8) {
      const midTarget = new THREE.Vector3(0, 0, 14.8);
      return this.moveTowardPoint(a, midTarget, 1.78, ctx).moved ? 'walk' : 'idle';
    }

    if (distToDoor > 0.55) {
      const moved = this.moveTowardPoint(a, a.waitSlot, 1.72, ctx).moved;
      // Safety clamp: never cross front_door line z < 9.0 while closed/locked
      if (!frontOpen && pos.z < 9.0) pos.z = 9.0;
      return moved ? 'walk' : 'idle';
    }

    // 6. Arrived at Porch outside closed/locked door -> Knock & Ring Doorbell loop
    if (!frontOpen && pos.z < 9.0) pos.z = 9.0;
    this.facePoint(a, new THREE.Vector3(0, 0, 7.6), dt, 0.12);

    a.doorWaitTimer += dt;
    a.doorKnockCooldown = Math.max(0, a.doorKnockCooldown - dt);

    if (a.knockAnimTimer > 0) {
      a.knockAnimTimer -= dt;
      return 'knock';
    }

    if (a.doorKnockCooldown <= 0) {
      const entry = this.scheduler.entries.find((e) => e.guestId === a.id);
      if (a.knockCount === 0) {
        a.knockCount = 1;
        a.knockAnimTimer = 1.05;
        a.doorKnockCooldown = 6.5;
        if (entry) {
          entry.checkInState = 'at_door';
          if (!entry.doorKnockTime) entry.doorKnockTime = ctx.formattedHour;
        }
        ctx.onDoorKnock(a, a.knockStyle);
        return 'knock';
      }
      if (a.knockCount === 1) {
        a.knockCount = 2;
        a.usedDoorbell = true;
        a.knockAnimTimer = 0.85;
        a.doorKnockCooldown = 8.0;
        ctx.onDoorbell(a);
        return 'knock';
      }
      if (a.knockCount === 2) {
        a.knockCount = 3;
        a.knockAnimTimer = 1.05;
        a.doorKnockCooldown = 10.0;
        ctx.onDoorKnock(a, a.knockStyle);
        return 'knock';
      }
    }

    // Long wait reaction after 28s unanswered
    if (a.doorWaitTimer > 28 && a.impatientAction === 'none') {
      if (a.id === 'esref' || a.id === 'arapkavuncu') {
        a.impatientAction = 'returned_to_car';
      } else {
        a.impatientAction = 'checking_phone';
        ctx.onGuestPhoneWait(a);
      }
    }

    if (a.impatientAction === 'checking_phone') {
      return 'phone_wait';
    }

    return 'idle';
  }

  private stepEnteringHotel(
    a: GuestActor,
    ctx: NpcUpdateContext,
    frontOpen: boolean,
  ): CharacterAnimPose {
    const pos = a.mesh.position;
    if (!frontOpen && pos.z >= 8.1) {
      // Door was closed before they crossed! Go back to waiting outside
      a.state = 'OutsideHotel';
      a.doorKnockCooldown = 1.5;
      return 'idle';
    }
    const entry = this.scheduler.entries.find((e) => e.guestId === a.id);
    if (entry && entry.checkInState !== 'completed' && entry.checkInState !== 'checked_out') {
      entry.checkInState = 'in_progress';
    }
    const insideTarget = new THREE.Vector3(0.2, 0, 6.2);
    if (Math.hypot(pos.x - insideTarget.x, pos.z - insideTarget.z) > 0.55) {
      const moved = this.moveTowardPoint(a, insideTarget, 1.7, ctx).moved;
      if (!moved && a.stuckTimer > 1.2) {
        a.state = 'WalkingToReception';
        a.navPath = [];
        a.stuckTimer = 0;
      }
      return moved ? 'walk' : 'idle';
    }
    a.state = 'WalkingToReception';
    a.navPath = [];
    a.stuckTimer = 0;
    return 'walk';
  }

  private stepLeavingHotel(
    a: GuestActor,
    ctx: NpcUpdateContext,
    frontDoor?: DoorController,
  ): CharacterAnimPose {
    const pos = a.mesh.position;

    // 1. If still inside lobby/hotel before front_door
    if (pos.z < 7.8) {
      if (pos.z < 5.2 || Math.abs(pos.x) > 1.8 || Math.abs(pos.y) > 1.0) {
        return this.stepFollowNav(a, 'lobby_entry', 1.65, ctx);
      }
      // At lobby_entry right inside front_door: check if locked or closed
      if (frontDoor) {
        if (frontDoor.locked) {
          this.facePoint(a, new THREE.Vector3(0, 0, 8.2), ctx.dt, 0.12);
          if (!a.waitLeaveHintSent) {
            a.waitLeaveHintSent = true;
            ctx.onGuestWaitingToLeave(a);
          }
          return 'idle';
        }
        if (!frontDoor.isOpen) {
          frontDoor.isOpen = true;
          frontDoor.targetAngle = -Math.PI * 0.48;
          frontDoor.collider.active = false;
          frontDoor.handleTiltTimer = 0.4;
          a.activeOpenedDoorId = 'front_door';
          this.doorToggleCooldowns.set('front_door', ctx.elapsed);
          ctx.onOpenDoorSound(true, frontDoor.pivot.position);
        }
      }
      return this.moveTowardPoint(a, new THREE.Vector3(0, 0, 9.25), 1.6, ctx).moved ? 'walk' : 'idle';
    }

    // Gently close front_door behind leaving guest if they opened it and doorway is clear
    if (
      a.activeOpenedDoorId === 'front_door' &&
      frontDoor &&
      frontDoor.isOpen &&
      pos.z > 10.2
    ) {
      const pDoor = Math.hypot(
        ctx.playerPos.x - frontDoor.pivot.position.x,
        ctx.playerPos.z - frontDoor.pivot.position.z,
      );
      const otherNpcNear = Array.from(this.actors.values()).some(
        (o) =>
          o.id !== a.id &&
          o.visible &&
          o.state !== 'CheckedOut' &&
          Math.hypot(
            o.mesh.position.x - frontDoor.pivot.position.x,
            o.mesh.position.z - frontDoor.pivot.position.z,
          ) < 2.6,
      );
      if (pDoor > 2.4 && !otherNpcNear) {
        frontDoor.isOpen = false;
        frontDoor.targetAngle = 0;
        frontDoor.collider.active = true;
        this.doorToggleCooldowns.set('front_door', ctx.elapsed);
        ctx.onOpenDoorSound(false, frontDoor.pivot.position);
      }
      a.activeOpenedDoorId = null;
    }

    // 2. Now outside! Follow Otopark graph cleanly around parked cars to park_exit
    const exitPos = NAV_NODE_MAP.get('park_exit')!.pos;
    if (Math.hypot(pos.x - exitPos.x, pos.z - exitPos.z) > 0.9) {
      return this.stepFollowNav(a, 'park_exit', 1.68, ctx);
    }

    // Reached Otopark departure point -> cleanly CheckedOut
    a.state = 'CheckedOut';
    a.visible = false;
    a.mesh.visible = false;
    const entry = this.scheduler.entries.find((e) => e.guestId === a.id);
    if (entry) {
      entry.checkInState = 'checked_out';
      if (!entry.departureTime) entry.departureTime = ctx.formattedHour;
    }
    const inter = ctx.interaction.getById(`npc_${a.id}`);
    if (inter) inter.enabled = false;
    return 'idle';
  }

  private stepFollowNav(
    a: GuestActor,
    targetNodeId: string,
    speed: number,
    ctx: NpcUpdateContext,
    onArrive?: () => void,
  ): CharacterAnimPose {
    const pos = a.mesh.position;
    const { doors, playerPos, collision } = ctx;

    const isClear = (fx: number, fz: number, tx: number, tz: number, y: number) =>
      collision.isSegmentClear(fx, fz, tx, tz, y, 0.28, 1.72);

    const canTraverseDoor = (doorId: string) => {
      if (doorId === 'front_door') {
        const fd = doors.get('front_door');
        return Boolean(fd && !fd.locked && (fd.isOpen || a.state === 'LeavingHotel'));
      }
      const d = doors.get(doorId);
      if (!d) return true;
      if (!d.locked) return true;
      // Guest with room key can unlock their own room door
      if (a.hasRoomKey && doorId === `r${a.roomNumber}_door`) return true;
      return false;
    };

    const buildValidatedPath = (): string[] => {
      const candidate = findNavPath(pos, targetNodeId, canTraverseDoor, isClear);
      if (candidate.length === 0) return [];
      const edgeNodes = candidate
        .map((id) => {
          const n = NAV_NODE_MAP.get(id);
          return n ? { pos: n.pos } : null;
        })
        .filter((n): n is { pos: THREE.Vector3 } => n !== null);
      if (
        edgeNodes.length === 0 ||
        !validatePathFeasibility(pos, edgeNodes, collision, canTraverseDoor, 0.28, 1.72)
      ) {
        // Retry directly from nearest guaranteed-clear node without smoothing shortcut
        const raw = findNavPath(pos, targetNodeId, canTraverseDoor);
        return raw;
      }
      return candidate;
    };

    if (a.navPath.length === 0 || a.navPath[a.navPath.length - 1] !== targetNodeId) {
      a.navPath = buildValidatedPath();
    }

    if (a.navPath.length === 0) {
      return 'idle';
    }

    // Brief corner pause before sharp turns if triggered
    if (a.cornerPauseTimer > 0) {
      a.cornerPauseTimer = Math.max(0, a.cornerPauseTimer - ctx.dt);
      const lookNode = NAV_NODE_MAP.get(a.navPath[0]);
      if (lookNode) this.facePoint(a, lookNode.pos, ctx.dt, 0.12);
      return 'idle';
    }

    // Dynamic path pruning: skip intermediate same-floor waypoint if next one is already clear
    if (a.navPath.length >= 2) {
      const n0 = NAV_NODE_MAP.get(a.navPath[0]);
      const n1 = NAV_NODE_MAP.get(a.navPath[1]);
      if (
        n0 &&
        n1 &&
        Math.abs(n0.pos.y - pos.y) < 0.45 &&
        Math.abs(n1.pos.y - pos.y) < 0.45 &&
        isClear(pos.x, pos.z, n1.pos.x, n1.pos.z, pos.y)
      ) {
        a.navPath.shift();
      }
    }

    const nextId = a.navPath[0];
    const nextNode = NAV_NODE_MAP.get(nextId);
    if (!nextNode) {
      a.navPath.shift();
      return 'idle';
    }

    // Collect door IDs that actually lie on the upcoming path (prevents opening unrelated hallway doors)
    const pathDoorIds = new Set<string>();
    const ownRoomDoorId = ROOM_DOOR_ID_MAP[a.roomNumber];
    if (ownRoomDoorId) pathDoorIds.add(ownRoomDoorId);
    const maxCheck = Math.min(a.navPath.length, 4);
    for (let i = 0; i < maxCheck; i++) {
      const node = NAV_NODE_MAP.get(a.navPath[i]);
      if (!node) continue;
      for (const nb of node.neighbors) {
        if (nb.doorId && a.navPath.includes(nb.to)) {
          pathDoorIds.add(nb.doorId);
        }
      }
    }

    // Auto-open interior unlocked/keyed doors along path when approaching
    doors.forEach((door, dId) => {
      if (dId === 'front_door') return; // guests never force front_door from outside
      const dDoor = Math.hypot(
        pos.x - door.pivot.position.x,
        pos.z - door.pivot.position.z,
      );
      const yDoor = Math.abs(pos.y - door.pivot.position.y);
      const lastToggle = this.doorToggleCooldowns.get(dId) ?? -99;
      if (
        yDoor < 1.5 &&
        !door.isOpen &&
        dDoor < 2.15 &&
        pathDoorIds.has(dId) &&
        ctx.elapsed - lastToggle > 1.25
      ) {
        const canPass = !door.locked || (a.hasRoomKey && dId === `r${a.roomNumber}_door`);
        if (canPass) {
          door.locked = false;
          door.isOpen = true;
          door.targetAngle = -Math.PI * 0.48;
          door.collider.active = false;
          door.handleTiltTimer = 0.4;
          a.activeOpenedDoorId = dId;
          this.doorToggleCooldowns.set(dId, ctx.elapsed);
          ctx.onOpenDoorSound(true, door.pivot.position);
        }
      } else if (a.activeOpenedDoorId === dId && door.isOpen && dDoor > 1.85 && yDoor < 1.5) {
        // Gently close interior door behind them if neither player nor another NPC is in the doorway
        const pDoor = Math.hypot(
          playerPos.x - door.pivot.position.x,
          playerPos.z - door.pivot.position.z,
        );
        const otherNpcNear = Array.from(this.actors.values()).some(
          (o) =>
            o.id !== a.id &&
            o.visible &&
            o.state !== 'CheckedOut' &&
            Math.abs(o.mesh.position.y - door.pivot.position.y) < 1.5 &&
            Math.hypot(
              o.mesh.position.x - door.pivot.position.x,
              o.mesh.position.z - door.pivot.position.z,
            ) < 1.9,
        );
        if (pDoor > 1.75 && !otherNpcNear && ctx.elapsed - lastToggle > 1.25) {
          door.isOpen = false;
          door.targetAngle = 0;
          door.collider.active = true;
          this.doorToggleCooldowns.set(dId, ctx.elapsed);
          ctx.onOpenDoorSound(false, door.pivot.position);
        }
        a.activeOpenedDoorId = null;
      }
    });

    const horizDist = Math.hypot(pos.x - nextNode.pos.x, pos.z - nextNode.pos.z);
    const vertDist = Math.abs(pos.y - nextNode.pos.y);
    const isStairEnd =
      nextId === 'stair_top' || nextId === 'bstair_top' || nextId === 'bstair_bot';
    const maxVertTol = isStairEnd ? 0.45 : 2.1;

    if (horizDist < 0.62 && vertDist < maxVertTol) {
      const prevPos = nextNode.pos;
      a.navPath.shift();
      a.stuckTimer = 0;
      if (a.navPath.length === 0) {
        onArrive?.();
        return 'idle';
      }
      // Subtle pause when turning a >75 deg corner inside corridors
      const upcoming = NAV_NODE_MAP.get(a.navPath[0]);
      if (upcoming && Math.abs(upcoming.pos.y - pos.y) < 0.4) {
        const vx1 = prevPos.x - pos.x;
        const vz1 = prevPos.z - pos.z;
        const vx2 = upcoming.pos.x - prevPos.x;
        const vz2 = upcoming.pos.z - prevPos.z;
        const l1 = Math.hypot(vx1, vz1);
        const l2 = Math.hypot(vx2, vz2);
        if (l1 > 0.2 && l2 > 0.4 && (vx1 * vx2 + vz1 * vz2) / (l1 * l2) < 0.22) {
          a.cornerPauseTimer = 0.14;
        }
      }
      return 'walk';
    }

    const moveResult = this.moveTowardPoint(a, nextNode.pos, speed, ctx);
    if (!moveResult.moved || moveResult.shouldRecalculate) {
      if (moveResult.shouldRecalculate) {
        // Obstacle/wall collision or raycast buffer block detected -> immediate forced path recalculation
        a.navPath = buildValidatedPath();
        a.stuckTimer = 0;
      } else if (a.stuckTimer > 1.65) {
        // Wedged against a doorframe or furniture corner -> snap recovery toward nearest clear same-floor node
        const safeNodeId = findNearestNavNodeId(pos, isClear);
        const safeNode = NAV_NODE_MAP.get(safeNodeId);
        if (safeNode && safeNodeId !== nextId && Math.abs(safeNode.pos.y - pos.y) < 1.35) {
          this.moveTowardPoint(a, safeNode.pos, speed, ctx);
        }
        a.navPath = buildValidatedPath();
        a.stuckTimer = 0;
      } else if (a.stuckTimer > 0.5) {
        a.navPath = buildValidatedPath();
        a.stuckTimer = 0.15;
      }
      return moveResult.moved ? 'walk' : 'idle';
    }
    return 'walk';
  }

  private moveTowardPoint(
    a: GuestActor,
    target: THREE.Vector3,
    speed: number,
    ctx: NpcUpdateContext,
  ): { moved: boolean; shouldRecalculate: boolean } {
    const pos = a.mesh.position;
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.04) return { moved: false, shouldRecalculate: false };

    const baseAng = Math.atan2(dx, dz);
    const onStairRamp = Math.abs(target.y - pos.y) > 0.45;
    const lookDist = Math.min(1.85, Math.max(0.75, dist));
    const checkY = onStairRamp ? Math.max(pos.y, target.y) : pos.y;

    const probe = this.navBuffer.evaluateForwardBuffer(
      new THREE.Vector3(pos.x, checkY, pos.z),
      baseAng,
      lookDist,
      a.steerSide,
      ctx.collision,
      onStairRamp,
      0.3,
      1.72,
    );

    const chosenAng = probe.recommendedAngle ?? baseAng;
    if (probe.recommendedAngle !== null && Math.abs(chosenAng - baseAng) > 0.05) {
      let diff = chosenAng - baseAng;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      a.steerSide = diff > 0 ? 1 : -1;
    }

    const dirX = Math.sin(chosenAng);
    const dirZ = Math.cos(chosenAng);
    const faceTarget = new THREE.Vector3(pos.x + dirX * 2, pos.y, pos.z + dirZ * 2);
    this.facePoint(a, faceTarget, ctx.dt, 0.18);

    const startX = pos.x;
    const startZ = pos.z;
    const step = Math.min(dist, speed * ctx.dt);

    pos.x += dirX * step;
    pos.z += dirZ * step;
    const hit = ctx.collision.resolveHorizontalWithHit(pos, 0.3, 1.72);

    // Wall-tangent slide if collision occurred
    if (hit.collided && (Math.abs(hit.normalX) > 0.05 || Math.abs(hit.normalZ) > 0.05)) {
      let tx = -hit.normalZ;
      let tz = hit.normalX;
      if (tx * dirX + tz * dirZ < 0) {
        tx = -tx;
        tz = -tz;
      }
      const slideCheckX = startX + tx * step * 0.72;
      const slideCheckZ = startZ + tz * step * 0.72;
      if (ctx.collision.isSegmentClear(startX, startZ, slideCheckX, slideCheckZ, checkY, 0.26, 1.72)) {
        pos.x = startX + tx * step * 0.72;
        pos.z = startZ + tz * step * 0.72;
        ctx.collision.resolveHorizontalWithHit(pos, 0.3, 1.72);
      }
    }

    const actualMoved = Math.hypot(pos.x - startX, pos.z - startZ);
    const collidedBlocked = (hit.collided && actualMoved < step * 0.45) || probe.forceRecalculate;

    if (actualMoved < step * 0.2 || collidedBlocked) {
      a.stuckTimer += ctx.dt;
      if (a.stuckTimer > 0.35 && actualMoved < step * 0.22) {
        a.steerSide *= -1;
      }
      return {
        moved: actualMoved >= step * 0.2,
        shouldRecalculate: collidedBlocked && a.stuckTimer > 0.22,
      };
    }

    a.stuckTimer = Math.max(0, a.stuckTimer - ctx.dt * 2.0);
    a.stepAccum += actualMoved;
    if (a.stepAccum >= 1.1) {
      a.stepAccum = 0;
      ctx.onGuestFootstep(pos);
    }
    return { moved: true, shouldRecalculate: false };
  }

  private closeGuestRoomDoorIfClear(a: GuestActor, ctx: NpcUpdateContext): void {
    const doorId = a.activeOpenedDoorId ?? ROOM_DOOR_ID_MAP[a.roomNumber];
    if (!doorId || doorId === 'front_door') return;
    const door = ctx.doors.get(doorId);
    if (!door || !door.isOpen) return;

    const aDoor = Math.hypot(
      a.mesh.position.x - door.pivot.position.x,
      a.mesh.position.z - door.pivot.position.z,
    );
    const pDoor = Math.hypot(
      ctx.playerPos.x - door.pivot.position.x,
      ctx.playerPos.z - door.pivot.position.z,
    );
    const otherNpcNear = Array.from(this.actors.values()).some(
      (o) =>
        o.id !== a.id &&
        o.visible &&
        o.state !== 'CheckedOut' &&
        Math.abs(o.mesh.position.y - door.pivot.position.y) < 1.5 &&
        Math.hypot(
          o.mesh.position.x - door.pivot.position.x,
          o.mesh.position.z - door.pivot.position.z,
        ) < 1.65,
    );
    if (aDoor > 1.35 && pDoor > 1.45 && !otherNpcNear) {
      door.isOpen = false;
      door.targetAngle = 0;
      door.collider.active = true;
      this.doorToggleCooldowns.set(doorId, ctx.elapsed);
      ctx.onOpenDoorSound(false, door.pivot.position);
      if (a.activeOpenedDoorId === doorId) {
        a.activeOpenedDoorId = null;
      }
    }
  }

  private facePoint(a: GuestActor, target: THREE.Vector3, dt: number, speed = 0.1): void {
    const pos = a.mesh.position;
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    if (dx * dx + dz * dz < 0.001) return;
    const targetRot = Math.atan2(dx, dz);
    let diff = targetRot - a.mesh.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    a.mesh.rotation.y += diff * Math.min(1, speed * Math.max(1, dt * 60));
  }

  private facePlayerIfNear(
    a: GuestActor,
    playerPos: THREE.Vector3,
    dt: number,
    maxDist: number,
  ): void {
    const dx = playerPos.x - a.mesh.position.x;
    const dz = playerPos.z - a.mesh.position.z;
    if (dx * dx + dz * dz < maxDist * maxDist && Math.abs(playerPos.y - a.baseY) < 1.5) {
      this.facePoint(a, playerPos, dt, 0.08);
    }
  }

  private resolveCharacterSeparation(
    playerPos: THREE.Vector3,
    collision: CollisionSystem,
  ): void {
    const active = Array.from(this.actors.values()).filter(
      (a) => a.visible && a.state !== 'CheckedOut' && a.state !== 'Dead',
    );
    const minNpcDist = 0.85;
    for (let i = 0; i < active.length; i++) {
      const a = active[i];
      for (let j = i + 1; j < active.length; j++) {
        const b = active[j];
        if (Math.abs(a.mesh.position.y - b.mesh.position.y) > 1.5) continue;
        const dx = b.mesh.position.x - a.mesh.position.x;
        const dz = b.mesh.position.z - a.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.001 && dist < minNpcDist) {
          const push = (minNpcDist - dist) * 0.45;
          const nx = dx / dist;
          const nz = dz / dist;
          a.mesh.position.x -= nx * push;
          a.mesh.position.z -= nz * push;
          b.mesh.position.x += nx * push;
          b.mesh.position.z += nz * push;
          collision.resolveHorizontalWithHit(a.mesh.position, 0.3, 1.72);
          collision.resolveHorizontalWithHit(b.mesh.position, 0.3, 1.72);
        }
      }

      // Keep NPCs from walking into Semih's personal space (except during dialogue / reception desk hold)
      if (
        a.state !== 'Talking' &&
        a.state !== 'CheckingIn' &&
        Math.abs(a.mesh.position.y - playerPos.y) < 1.5
      ) {
        const dx = a.mesh.position.x - playerPos.x;
        const dz = a.mesh.position.z - playerPos.z;
        const dist = Math.hypot(dx, dz);
        const minPlayerDist = 0.85;
        if (dist > 0.001 && dist < minPlayerDist) {
          const push = (minPlayerDist - dist) * 0.7;
          a.mesh.position.x += (dx / dist) * push;
          a.mesh.position.z += (dz / dist) * push;
          collision.resolveHorizontalWithHit(a.mesh.position, 0.3, 1.72);
        }
      }
    }
  }

  public exportStates(): NpcPersistState[] {
    const out: NpcPersistState[] = [];
    this.actors.forEach((a) => {
      out.push({
        id: a.id,
        state: a.state === 'Talking' ? a.previousState : a.state,
        previousState: a.previousState,
        position: [a.mesh.position.x, a.mesh.position.y, a.mesh.position.z],
        yaw: a.mesh.rotation.y,
        roomNumber: a.roomNumber,
        hasRoomKey: a.hasRoomKey,
        checkedIn: a.checkedIn,
        checkedOut: a.checkedOut,
        knockCount: a.knockCount,
        doorWaitTimer: a.doorWaitTimer,
        usedDoorbell: a.usedDoorbell,
        impatientAction: a.impatientAction,
        stateTimer: a.stateTimer,
        visible: a.visible,
      });
    });
    return out;
  }

  public importStates(
    states: NpcPersistState[],
    interaction: InteractionSystem,
  ): void {
    for (const s of states) {
      const a = this.actors.get(s.id);
      if (!a) continue;
      a.state = s.state;
      a.previousState = s.previousState;
      a.mesh.position.set(s.position[0], s.position[1], s.position[2]);
      a.baseY = s.position[1];
      a.mesh.rotation.y = s.yaw;
      a.roomNumber = s.roomNumber;
      a.hasRoomKey = s.hasRoomKey;
      a.checkedIn = s.checkedIn;
      a.checkedOut = s.checkedOut;
      a.knockCount = s.knockCount;
      a.doorWaitTimer = s.doorWaitTimer;
      a.usedDoorbell = s.usedDoorbell;
      a.impatientAction = s.impatientAction;
      a.stateTimer = s.stateTimer;
      a.visible = s.visible;
      a.mesh.visible = s.visible;
      a.spawnPending = false;
      a.stuckTimer = 0;
      a.cornerPauseTimer = 0;
      a.navPath = [];
      const inter = interaction.getById(`npc_${s.id}`);
      if (inter) inter.enabled = s.visible && s.state !== 'Dead' && s.state !== 'CheckedOut';
    }
  }
}
