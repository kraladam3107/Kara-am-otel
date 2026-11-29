import * as THREE from 'three';
import { EsrefAIState, SoundEvent } from '../../types/game';
import { SoundEngine } from '../audio/SoundEngine';
import { GuestActor } from '../characters/NPCManager';
import { LightingSystem } from '../lighting/LightingSystem';
import { CollisionSystem } from '../physics/CollisionSystem';
import { DoorController } from '../world/HotelBuilder';
import { animateCharacterRig, CharacterAnimPose, CharacterRig } from '../world/PropsAndCharacters';
import { RaycastNavBuffer, validatePathFeasibility } from '../world/RaycastNavBuffer';

interface WaypointNode {
  id: string;
  pos: THREE.Vector3;
  zone: string;
  neighbors: { to: string; doorId?: string }[];
}

const WAYPOINTS: WaypointNode[] = [
  {
    id: 'porch',
    pos: new THREE.Vector3(0, 0, 9.4),
    zone: 'Ana Giriş',
    neighbors: [{ to: 'lobby_center', doorId: 'front_door' }],
  },
  {
    id: 'lobby_center',
    pos: new THREE.Vector3(0.5, 0, 4.5),
    zone: 'Lobi',
    neighbors: [
      { to: 'porch', doorId: 'front_door' },
      { to: 'lobby_north' },
      { to: 'recep_arch' },
      { to: 'rest_arch' },
      { to: 'stair_bot' },
    ],
  },
  {
    id: 'lobby_north',
    pos: new THREE.Vector3(0, 0, -0.5),
    zone: 'Lobi',
    neighbors: [{ to: 'lobby_center' }, { to: 'corr_1f_s' }],
  },
  {
    id: 'recep_arch',
    pos: new THREE.Vector3(6.3, 0, 5.45),
    zone: 'Lobi',
    neighbors: [{ to: 'lobby_center' }, { to: 'recep_desk' }],
  },
  {
    id: 'recep_desk',
    pos: new THREE.Vector3(7.7, 0, 3.8),
    zone: 'Resepsiyon',
    neighbors: [
      { to: 'recep_arch' },
      { to: 'recep_office_entry' },
    ],
  },
  {
    id: 'recep_office_entry',
    pos: new THREE.Vector3(10.8, 0, 1.3),
    zone: 'Resepsiyon',
    neighbors: [
      { to: 'recep_desk' },
      { to: 'office_s', doorId: 'office_door' },
    ],
  },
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
    id: 'rest_window',
    pos: new THREE.Vector3(-12.2, 0, 6.8),
    zone: 'Restoran',
    neighbors: [{ to: 'rest_south' }, { to: 'rest_mid' }],
  },
  {
    id: 'rest_mid',
    pos: new THREE.Vector3(-12.2, 0, 3.2),
    zone: 'Restoran',
    neighbors: [{ to: 'rest_aisle' }, { to: 'rest_window' }, { to: 'kit_door_s' }],
  },
  {
    id: 'kit_door_s',
    pos: new THREE.Vector3(-12.5, 0, -0.8),
    zone: 'Restoran',
    neighbors: [
      { to: 'rest_mid' },
      { to: 'kit_mid', doorId: 'kitchen_door' },
    ],
  },
  {
    id: 'kit_mid',
    pos: new THREE.Vector3(-12.5, 0, -5.2),
    zone: 'Mutfak',
    neighbors: [
      { to: 'kit_door_s', doorId: 'kitchen_door' },
      { to: 'corr_w_branch', doorId: 'kit_corr_door' },
    ],
  },
  {
    id: 'corr_1f_s',
    pos: new THREE.Vector3(0, 0, -4.5),
    zone: '1. Kat Koridoru',
    neighbors: [
      { to: 'lobby_north' },
      { to: 'corr_w_branch' },
      { to: 'corr_e_branch' },
      { to: 'corr_1f_m' },
    ],
  },
  {
    id: 'corr_w_branch',
    pos: new THREE.Vector3(-5.5, 0, -4.5),
    zone: '1. Kat Koridoru',
    neighbors: [
      { to: 'corr_1f_s' },
      { to: 'kit_mid', doorId: 'kit_corr_door' },
    ],
  },
  {
    id: 'corr_e_branch',
    pos: new THREE.Vector3(5.5, 0, -4.5),
    zone: '1. Kat Koridoru',
    neighbors: [
      { to: 'corr_1f_s' },
      { to: 'office_mid', doorId: 'off_corr_door' },
    ],
  },
  {
    id: 'office_mid',
    pos: new THREE.Vector3(9.5, 0, -4.5),
    zone: 'Yönetici Ofisi',
    neighbors: [
      { to: 'corr_e_branch', doorId: 'off_corr_door' },
      { to: 'office_s' },
    ],
  },
  {
    id: 'office_s',
    pos: new THREE.Vector3(11.0, 0, -1.2),
    zone: 'Yönetici Ofisi',
    neighbors: [
      { to: 'office_mid' },
      { to: 'recep_office_entry', doorId: 'office_door' },
    ],
  },
  {
    id: 'corr_1f_m',
    pos: new THREE.Vector3(0, 0, -10.0),
    zone: '1. Kat Koridoru',
    neighbors: [
      { to: 'corr_1f_s' },
      { to: 'corr_1f_n' },
      { to: 'depo_in', doorId: 'depo_door' },
      { to: 'pers_in', doorId: 'pers_door' },
    ],
  },
  {
    id: 'depo_in',
    pos: new THREE.Vector3(-4.8, 0, -10.0),
    zone: 'Depo',
    neighbors: [{ to: 'corr_1f_m', doorId: 'depo_door' }],
  },
  {
    id: 'pers_in',
    pos: new THREE.Vector3(5.2, 0, -8.0),
    zone: 'Personel Odası',
    neighbors: [{ to: 'corr_1f_m', doorId: 'pers_door' }],
  },
  {
    id: 'corr_1f_n',
    pos: new THREE.Vector3(0, 0, -12.5),
    zone: '1. Kat Koridoru',
    neighbors: [
      { to: 'corr_1f_m' },
      { to: 'laundry_in', doorId: 'laundry_door' },
      { to: 'north_s', doorId: 'north_wing_door' },
    ],
  },
  {
    id: 'laundry_in',
    pos: new THREE.Vector3(5.2, 0, -12.0),
    zone: 'Çamaşır Odası',
    neighbors: [{ to: 'corr_1f_n', doorId: 'laundry_door' }],
  },
  {
    id: 'north_s',
    pos: new THREE.Vector3(0, 0, -16.0),
    zone: 'Kuzey Kanadı',
    neighbors: [
      { to: 'corr_1f_n', doorId: 'north_wing_door' },
      { to: 'north_n' },
      { to: 'bstair_top', doorId: 'basement_top_door' },
    ],
  },
  {
    id: 'north_n',
    pos: new THREE.Vector3(0, 0, -19.5),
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
    zone: 'Oda 101',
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
    zone: 'Oda 102',
    neighbors: [{ to: 'r102_door_out', doorId: 'r102_door' }],
  },
  // 2nd Floor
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
    zone: '2. Kat Koridoru',
    neighbors: [{ to: 'stair_mid' }, { to: 'stair_landing' }],
  },
  {
    id: 'stair_landing',
    pos: new THREE.Vector3(-3.0, 3.6, -1.2),
    zone: '2. Kat Koridoru',
    neighbors: [{ to: 'stair_top' }, { to: 'corr_2f_s' }],
  },
  {
    id: 'corr_2f_s',
    pos: new THREE.Vector3(0, 3.6, -1.2),
    zone: '2. Kat Koridoru',
    neighbors: [{ to: 'stair_landing' }, { to: 'corr_2f_m' }],
  },
  {
    id: 'corr_2f_m',
    pos: new THREE.Vector3(0, 3.6, -6.0),
    zone: '2. Kat Koridoru',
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
    zone: 'Oda 201',
    neighbors: [{ to: 'corr_2f_m', doorId: 'r201_door' }],
  },
  {
    id: 'r202_in',
    pos: new THREE.Vector3(5.5, 3.6, -6.0),
    zone: 'Oda 202',
    neighbors: [{ to: 'corr_2f_m', doorId: 'r202_door' }],
  },
  {
    id: 'corr_2f_n',
    pos: new THREE.Vector3(0, 3.6, -15.0),
    zone: '2. Kat Koridoru',
    neighbors: [
      { to: 'corr_2f_m' },
      { to: 'r203_in', doorId: 'r203_door' },
    ],
  },
  {
    id: 'r203_in',
    pos: new THREE.Vector3(-5.5, 3.6, -15.0),
    zone: 'Oda 203',
    neighbors: [{ to: 'corr_2f_n', doorId: 'r203_door' }],
  },
  // Basement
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
    pos: new THREE.Vector3(0, -3.6, -10.5),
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
    neighbors: [{ to: 'arch_south_clear' }],
  },
];

const WAYPOINT_MAP = new Map<string, WaypointNode>(WAYPOINTS.map((w) => [w.id, w]));

const PATROL_ROUTES: Record<number, string[]> = {
  2: ['north_n', 'north_s', 'corr_1f_n', 'corr_1f_m', 'north_s', 'r102_in'],
  3: ['north_n', 'corr_1f_m', 'corr_1f_s', 'lobby_north', 'corr_2f_s', 'corr_2f_m', 'north_s'],
  4: ['lobby_center', 'rest_arch', 'corr_1f_s', 'corr_1f_m', 'north_n', 'bstair_bot', 'boiler_mid', 'corr_2f_m', 'corr_2f_n'],
  5: ['lobby_center', 'corr_1f_s', 'north_s', 'bstair_bot', 'boiler_mid', 'elec_mid', 'corr_2f_m'],
};

export interface EsrefUpdateInput {
  dt: number;
  elapsed: number;
  night: number;
  flags: Record<string, boolean>;
  playerPos: THREE.Vector3;
  playerYaw: number;
  camera: THREE.PerspectiveCamera;
  flashlightOn: boolean;
  isCrouching: boolean;
  isHiding: boolean;
  hidingSpotPos: THREE.Vector3 | null;
  playerNoiseLevel: number;
  dialoguePaused: boolean;
}

export interface EsrefUpdateResult {
  tension: number;
  cameraArea: string;
  caughtPlayer: boolean;
  alertState: EsrefAIState;
}

export class EsrefAI {
  private actor: GuestActor;
  private collision: CollisionSystem;
  private lighting: LightingSystem;
  private sound: SoundEngine;
  private doors: Map<string, DoorController>;
  private navBuffer = new RaycastNavBuffer();

  public state: EsrefAIState = 'normal_waiting';
  public active = false;

  private path: { wp: WaypointNode; doorId?: string }[] = [];
  private stateTimer = 0;
  private patrolIdx = 0;
  private stepAccum = 0;
  private stuckTimer = 0;
  private steerSide = 1;
  private doorRattleCooldown = 0;

  private lastKnownPlayerPos = new THREE.Vector3();
  private soundTargetPos = new THREE.Vector3();
  private currentTargetPos = new THREE.Vector3();
  private hasSoundTarget = false;
  private suspicionMeter = 0;
  private stareDuration = 0;
  private recentSeenTimer = 0;
  private sawPlayerHide = false;
  private currentHidingTarget: THREE.Vector3 | null = null;
  private retreatCooldown = 0;
  private prevPlayerPos = new THREE.Vector3();
  private playerVel = new THREE.Vector3();

  private _eyeFrom = new THREE.Vector3();
  private _eyeTo = new THREE.Vector3();
  private _dirToPlayer = new THREE.Vector3();
  private _esrefForward = new THREE.Vector3();
  private _camForward = new THREE.Vector3();

  constructor(
    actor: GuestActor,
    collision: CollisionSystem,
    lighting: LightingSystem,
    sound: SoundEngine,
    doors: Map<string, DoorController>,
  ) {
    this.actor = actor;
    this.collision = collision;
    this.lighting = lighting;
    this.sound = sound;
    this.doors = doors;
  }

  public configureForNight(night: number, flags: Record<string, boolean>): void {
    this.path = [];
    this.suspicionMeter = 0;
    this.stareDuration = 0;
    this.stuckTimer = 0;
    this.steerSide = 1;
    this.hasSoundTarget = false;
    this.sawPlayerHide = false;
    this.recentSeenTimer = 0;
    this.retreatCooldown = 0;

    if (night === 1) {
      this.active = false;
      this.state = flags.checkedin_esref ? 'acting_guest' : 'normal_waiting';
      return;
    }

    this.active = true;
    this.actor.visible = true;
    this.actor.mesh.visible = true;

    if (night === 2) {
      this.state = 'acting_guest';
      this.stateTimer = 8;
      this.setPosition(4.1, 0, -19.2, -Math.PI * 0.5);
    } else if (night === 3) {
      this.state = 'observing_afar';
      this.stateTimer = 8;
      this.setPosition(0, 0, -17.5, 0);
    } else if (night === 4) {
      this.state = 'patrol_corridor';
      this.stateTimer = 10;
      this.setPosition(-1.2, 0, -11.5, Math.PI);
    } else {
      // Night 5
      if (flags.has_last_page) {
        this.state = 'final_chase';
        this.setPosition(0.5, 0, -4.5, Math.PI);
      } else {
        this.state = 'patrol_corridor';
        this.stateTimer = 8;
        this.setPosition(0.5, 0, -16.5, 0);
      }
    }
  }

  public setPosition(x: number, y: number, z: number, rotY = 0): void {
    this.actor.baseY = y;
    this.actor.mesh.position.set(x, y, z);
    this.actor.mesh.rotation.y = rotY;
  }

  public onLastPageCollected(): void {
    if (!this.active) return;
    this.state = 'final_chase';
    this.path = [];
    this.stuckTimer = 0;
    // Place Eşref on ground floor north corridor or lobby entrance to create dramatic intercept
    const pos = this.actor.mesh.position;
    if (pos.y < -1.5) {
      this.setPosition(0.5, 0, -5.0, 0);
    }
  }

  public emitSound(ev: SoundEvent): void {
    if (!this.active) return;
    if (this.state === 'story_retreat' || this.state === 'final_chase') return;

    const myPos = this.actor.mesh.position;
    const dist = Math.hypot(ev.x - myPos.x, ev.z - myPos.z);
    const floorDiff = Math.abs(ev.y - myPos.y);

    if (floorDiff > 4.5) return;
    if (dist <= ev.loudness) {
      this.soundTargetPos.set(ev.x, ev.y, ev.z);
      this.hasSoundTarget = true;
      this.suspicionMeter = Math.min(1, this.suspicionMeter + 0.38);

      if (this.state === 'investigating_sound') {
        this.buildPathToPoint(this.soundTargetPos);
      } else if (
        this.state !== 'close_threat' &&
        this.state !== 'checking_hiding' &&
        this.state !== 'hearing_sound'
      ) {
        this.state = 'hearing_sound';
        this.stateTimer = 0.65;
        this.path = [];
      }
    }
  }

  public triggerRetreat(): void {
    this.state = 'story_retreat';
    this.stateTimer = 14;
    this.retreatCooldown = 14;
    this.sawPlayerHide = false;
    this.suspicionMeter = 0;
    this.buildPathToWaypoint('north_n');
  }

  public update(input: EsrefUpdateInput): EsrefUpdateResult {
    const { dt, elapsed, night, flags, playerPos, playerYaw, camera } = input;

    // Velocity estimate for route cutting
    if (dt > 0.001) {
      this.playerVel.subVectors(playerPos, this.prevPlayerPos).divideScalar(dt);
      this.prevPlayerPos.copy(playerPos);
    }

    const pos = this.actor.mesh.position;
    const rig = this.actor.mesh.userData.rig as CharacterRig | undefined;

    if (!this.active || input.dialoguePaused) {
      if (rig && this.actor.visible) {
        animateCharacterRig(rig, input.dialoguePaused ? 'talk' : 'idle', elapsed, this.actor.phaseOffset);
      }
      return {
        tension: 0,
        cameraArea: this.getCameraArea(pos),
        caughtPlayer: false,
        alertState: this.state,
      };
    }

    this.stateTimer = Math.max(0, this.stateTimer - dt);
    this.recentSeenTimer = Math.max(0, this.recentSeenTimer - dt);
    this.doorRattleCooldown = Math.max(0, this.doorRattleCooldown - dt);
    this.retreatCooldown = Math.max(0, this.retreatCooldown - dt);

    // 1. Vision & Detection Check
    const canSee = this.evaluateVision(input);
    if (canSee) {
      this.lastKnownPlayerPos.copy(playerPos);
      this.recentSeenTimer = 1.1;
      if (input.isHiding && input.hidingSpotPos) {
        this.sawPlayerHide = true;
        this.currentHidingTarget = input.hidingSpotPos.clone();
      }
    } else if (input.isHiding && this.recentSeenTimer > 0 && input.hidingSpotPos) {
      // Saw Semih duck into a wardrobe right before hiding!
      this.sawPlayerHide = true;
      this.currentHidingTarget = input.hidingSpotPos.clone();
    }

    // Track if Semih hides silently with no sight
    if (input.isHiding && input.hidingSpotPos && input.playerNoiseLevel > 0.45 && pos.distanceTo(input.hidingSpotPos) < 9) {
      this.currentHidingTarget = input.hidingSpotPos.clone();
    }

    const distToPlayer = pos.distanceTo(playerPos);
    const sameFloor = Math.abs(pos.y - playerPos.y) < 1.8;

    // 2. State Transitions by Night Escalation
    if (night === 5 && flags.has_last_page && this.state !== 'story_retreat') {
      this.state = 'final_chase';
    } else if (this.state === 'story_retreat') {
      if (this.stateTimer <= 0 || (this.path.length === 0 && pos.distanceTo(WAYPOINT_MAP.get('north_n')!.pos) < 1.5)) {
        this.state = night >= 4 ? 'patrol_corridor' : 'observing_afar';
        this.stateTimer = 8;
      }
    } else if (this.state === 'acting_guest') {
      // Night 2: stays calm early, begins patrolling Kuzey Kanadı after talking to guests or time
      if (flags.talked_arapkavuncu || flags.talked_musa || this.stateTimer <= 0) {
        this.state = 'patrol_corridor';
        this.stateTimer = 9;
      }
    } else if (this.state === 'normal_waiting') {
      this.state = 'patrol_corridor';
    }

    // React to seeing Semih:
    // Nights 2 & 3: observes from shadows, grows suspicious, or withdraws into darkness (never lethal chase!)
    // Nights 4 & 5: actively stalks, checks hiding spots, and closes in for lethal pursuit
    if (this.state !== 'story_retreat' && this.state !== 'final_chase') {
      if (canSee) {
        if (night === 2) {
          if (this.state !== 'observing_afar' && this.state !== 'suspicious') {
            this.state = distToPlayer < 6 ? 'suspicious' : 'observing_afar';
            this.stateTimer = 4.5;
          }
        } else if (night === 3) {
          if (distToPlayer < 3.4 && sameFloor) {
            // Slips back into the north wing shadows if Semih approaches directly on Night 3
            this.triggerRetreat();
          } else if (this.state !== 'observing_afar' && this.state !== 'suspicious') {
            this.state = distToPlayer > 8.5 ? 'observing_afar' : 'suspicious';
            this.stateTimer = 5.0;
          }
        } else {
          // Night 4 & Night 5
          if (input.isHiding && this.currentHidingTarget) {
            this.state = 'checking_hiding';
            this.stateTimer = 4.5;
          } else if (distToPlayer < 10.5 || this.suspicionMeter > 0.65) {
            this.state = 'close_threat';
            this.stateTimer = 7;
          } else {
            this.state = 'stalking';
            this.stateTimer = 5;
          }
        }
      } else if (
        night >= 4 &&
        input.isHiding &&
        this.currentHidingTarget &&
        (this.sawPlayerHide || this.state === 'close_threat')
      ) {
        if (this.state !== 'checking_hiding' && this.state !== 'losing_player') {
          this.state = 'checking_hiding';
          this.stateTimer = 4.2;
          this.buildPathToPoint(this.currentHidingTarget);
        }
      }
    }

    // 3. Execute Current State Movement & Pose
    let moveSpeed = 0;
    let pose: CharacterAnimPose = 'idle';
    let caughtPlayer = false;

    switch (this.state) {
      case 'acting_guest': {
        pose = 'idle';
        this.facePoint(playerPos, dt, 0.04);
        break;
      }

      case 'observing_afar': {
        pose = 'idle';
        this.facePoint(playerPos, dt, 0.08);
        const beamHit =
          canSee &&
          input.flashlightOn &&
          distToPlayer < 16 &&
          this._camForward.dot(this._dirToPlayer.clone().negate()) > 0.88;
        if (beamHit && night >= 3) {
          this.suspicionMeter = Math.min(1, this.suspicionMeter + dt * 0.45);
          if (night >= 4 && this.suspicionMeter > 0.72) {
            this.state = 'cutting_route';
            this.stateTimer = 5.5;
            this.path = [];
            break;
          }
        }
        if (distToPlayer < 4.5 && night >= 4) {
          this.state = 'close_threat';
          this.stateTimer = 6;
        } else if (distToPlayer < 3.2 && night === 3) {
          this.triggerRetreat();
        } else if (this.stateTimer <= 0) {
          this.state = 'patrol_corridor';
          this.stateTimer = 9;
        }
        break;
      }

      case 'suspicious': {
        pose = 'listen';
        this.facePoint(this.lastKnownPlayerPos, dt, 0.1);
        if (this.stateTimer <= 0) {
          if (night >= 4) {
            this.state = 'searching_last_known';
            this.stateTimer = 7;
            this.buildPathToPoint(this.lastKnownPlayerPos);
          } else {
            this.state = 'patrol_corridor';
            this.stateTimer = 8;
          }
        }
        break;
      }

      case 'hearing_sound': {
        pose = 'listen';
        this.facePoint(this.soundTargetPos, dt, 0.14);
        if (this.stateTimer <= 0) {
          this.state = 'investigating_sound';
          this.stateTimer = 9;
          this.buildPathToPoint(this.soundTargetPos);
        }
        break;
      }

      case 'investigating_sound': {
        moveSpeed = night >= 4 ? 2.6 : 2.1;
        if (this.path.length === 0 && !this.hasSoundTarget) {
          pose = 'idle';
          this.state = 'losing_player';
          this.stateTimer = 3.0;
        } else {
          const res = this.followPathOrPoint(this.soundTargetPos, moveSpeed, dt, playerPos, playerYaw);
          pose = res.moved ? 'walk' : 'listen';
          if (res.arrived) {
            this.hasSoundTarget = false;
            this.state = 'losing_player';
            this.stateTimer = 3.2;
          } else if (this.stateTimer <= 0) {
            this.state = 'changing_search_zone';
            this.stateTimer = 6;
          }
        }
        break;
      }

      case 'patrol_corridor': {
        moveSpeed = night >= 4 ? 2.15 : 1.75;
        const route = PATROL_ROUTES[night] ?? PATROL_ROUTES[3];
        if (this.path.length === 0) {
          this.patrolIdx = (this.patrolIdx + 1) % route.length;
          this.buildPathToWaypoint(route[this.patrolIdx]);
        }
        const res = this.followPath(moveSpeed, dt, playerPos, playerYaw);
        pose = res.moved ? 'walk' : 'idle';
        if (night >= 4 && distToPlayer < 13 && this.stateTimer <= 0 && Math.random() < 0.45) {
          this.state = 'cutting_route';
          this.stateTimer = 7;
          this.path = [];
        }
        break;
      }

      case 'stalking': {
        moveSpeed = night >= 4 ? 2.65 : 2.15;
        if (this.path.length === 0 || this.stateTimer <= 0) {
          this.buildPathToPoint(this.lastKnownPlayerPos.lengthSq() > 0 ? this.lastKnownPlayerPos : playerPos);
          this.stateTimer = 2.0;
        }
        const res = this.followPath(moveSpeed, dt, playerPos, playerYaw);
        pose = res.moved ? 'walk' : 'listen';
        if (canSee && distToPlayer < 6.5 && night >= 4) {
          this.state = 'close_threat';
          this.stateTimer = 7;
          this.path = [];
        } else if (!canSee && distToPlayer > 14) {
          this.state = 'cutting_route';
          this.stateTimer = 6;
          this.path = [];
        }
        break;
      }

      case 'searching_last_known': {
        moveSpeed = 2.55;
        const res = this.followPathOrPoint(this.lastKnownPlayerPos, moveSpeed, dt, playerPos, playerYaw);
        pose = res.moved ? 'walk' : 'listen';
        if (res.arrived || this.stateTimer <= 0) {
          if (input.isHiding && this.currentHidingTarget && pos.distanceTo(this.currentHidingTarget) < 5) {
            this.state = 'checking_hiding';
            this.stateTimer = 4.0;
          } else {
            this.state = 'losing_player';
            this.stateTimer = 3.5;
          }
        }
        break;
      }

      case 'checking_hiding': {
        const target = this.currentHidingTarget ?? this.lastKnownPlayerPos;
        const dHide = pos.distanceTo(target);
        if (dHide > 1.35) {
          moveSpeed = 2.4;
          const res = this.followPathOrPoint(target, moveSpeed, dt, playerPos, playerYaw);
          pose = res.moved ? 'walk' : 'listen';
        } else {
          pose = 'door_check';
          this.facePoint(target, dt, 0.14);
          if (this.doorRattleCooldown <= 0) {
            this.doorRattleCooldown = 1.4;
            this.sound.playDoorRattle(pos, playerPos, playerYaw);
          }
          if (night >= 4 && this.sawPlayerHide && input.isHiding && this.stateTimer < 2.6) {
            caughtPlayer = true;
          } else if (this.stateTimer <= 0) {
            this.sawPlayerHide = false;
            this.currentHidingTarget = null;
            this.state = 'losing_player';
            this.stateTimer = 3.2;
          }
        }
        break;
      }

      case 'losing_player': {
        pose = 'listen';
        if (this.stateTimer <= 0) {
          this.state = 'changing_search_zone';
          this.stateTimer = 6;
          this.path = [];
        }
        break;
      }

      case 'changing_search_zone': {
        moveSpeed = 2.2;
        if (this.path.length === 0) {
          const zones = ['lobby_center', 'corr_1f_m', 'north_n', 'corr_2f_m', 'boiler_mid'];
          const pick = zones[Math.floor(Math.random() * zones.length)];
          this.buildPathToWaypoint(pick);
        }
        const res = this.followPath(moveSpeed, dt, playerPos, playerYaw);
        pose = res.moved ? 'walk' : 'idle';
        if (res.arrived || this.stateTimer <= 0) {
          this.state = 'patrol_corridor';
          this.stateTimer = 9;
        }
        break;
      }

      case 'cutting_route': {
        moveSpeed = night >= 4 ? 3.2 : 2.5;
        if (this.path.length === 0) {
          // Predict Semih's intercept point ahead of velocity or toward Lobby stairs
          const predicted = playerPos.clone().addScaledVector(this.playerVel, 2.5);
          const interceptWp = this.findNearestWaypoint(predicted);
          this.buildPathToWaypoint(interceptWp.id);
        }
        const res = this.followPath(moveSpeed, dt, playerPos, playerYaw);
        pose = res.moved ? (night >= 4 ? 'run' : 'walk') : 'listen';
        if (res.arrived || this.stateTimer <= 0) {
          this.state = canSee ? 'close_threat' : 'searching_last_known';
          this.stateTimer = 5;
        }
        break;
      }

      case 'close_threat': {
        moveSpeed = night >= 4 ? 3.85 : 2.9;
        const desiredPose: CharacterAnimPose = night >= 4 ? 'run' : 'walk';
        if (input.isHiding && input.hidingSpotPos) {
          this.currentHidingTarget = input.hidingSpotPos.clone();
          this.state = 'checking_hiding';
          this.stateTimer = 4.0;
          break;
        }
        let moved = false;
        if (canSee && sameFloor && distToPlayer < 7.5 && this.isMovementClear(pos, playerPos)) {
          this.path = [];
          moved = this.moveDirectlyToward(playerPos, moveSpeed, dt, playerPos, playerYaw);
        } else {
          if (this.path.length === 0 || Math.random() < dt * 1.4) {
            this.buildPathToPoint(canSee ? playerPos : this.lastKnownPlayerPos);
          }
          moved = this.followPath(moveSpeed, dt, playerPos, playerYaw).moved;
        }
        pose = moved ? desiredPose : 'listen';

        if (night >= 4 && !input.isHiding && sameFloor && distToPlayer < 1.15 && canSee) {
          caughtPlayer = true;
        } else if (!canSee && this.stateTimer <= 0) {
          this.state = 'searching_last_known';
          this.stateTimer = 6;
        }
        break;
      }

      case 'final_chase': {
        // Night 5 climax after collecting Son Sayfa!
        // Keep interaction range (2.9m) open in Lobby so player can press [E] to confront Eşref OR flee to Car
        const inLobby = playerPos.z > -2 && playerPos.z < 9 && playerPos.x > -7 && playerPos.x < 7;
        moveSpeed = inLobby && distToPlayer < 2.7 ? 1.65 : 3.95;
        const desiredPose: CharacterAnimPose = moveSpeed > 3.0 ? 'run' : 'walk';

        if (input.isHiding && input.hidingSpotPos) {
          this.currentHidingTarget = input.hidingSpotPos.clone();
          this.state = 'checking_hiding';
          this.stateTimer = 3.8;
          break;
        }

        let moved = false;
        if (sameFloor && distToPlayer < 7 && this.isMovementClear(pos, playerPos)) {
          this.path = [];
          moved = this.moveDirectlyToward(playerPos, moveSpeed, dt, playerPos, playerYaw);
        } else {
          if (this.path.length === 0 || Math.random() < dt * 1.8) {
            this.buildPathToPoint(playerPos);
          }
          moved = this.followPath(moveSpeed, dt, playerPos, playerYaw).moved;
        }
        pose = moved ? desiredPose : 'listen';

        if (!input.isHiding && sameFloor && distToPlayer < 1.05) {
          caughtPlayer = true;
        }
        break;
      }
    }

    // Clamp & update zone floor height for smooth stair climbs
    const zone = this.collision.getZoneInfoAt(pos.x, pos.y, pos.z);
    pos.y = THREE.MathUtils.damp(pos.y, zone.floorY, 14, dt);
    this.actor.baseY = pos.y;

    if (rig) {
      animateCharacterRig(rig, pose, elapsed, this.actor.phaseOffset);
    }

    // Compute horror tension (0..1)
    let tension = 0;
    if (distToPlayer < 22) {
      const prox = 1 - distToPlayer / 22;
      const stateMult =
        this.state === 'final_chase' || this.state === 'close_threat'
          ? 1.0
          : this.state === 'checking_hiding'
            ? 0.92
            : this.state === 'stalking' || this.state === 'cutting_route'
              ? 0.72
              : this.state === 'observing_afar' || this.state === 'investigating_sound'
                ? 0.45
                : 0.22;
      const sightBoost = canSee ? 0.25 : 0;
      tension = THREE.MathUtils.clamp(prox * stateMult + sightBoost, 0, 1);
    }

    return {
      tension,
      cameraArea: this.getCameraArea(pos),
      caughtPlayer,
      alertState: this.state,
    };
  }

  private getEyePos(): THREE.Vector3 {
    const p = this.actor.mesh.position;
    this._eyeFrom.set(p.x, p.y + 1.62, p.z);
    return this._eyeFrom;
  }

  private getPlayerEyePos(playerPos: THREE.Vector3, isCrouching: boolean): THREE.Vector3 {
    this._eyeTo.set(playerPos.x, playerPos.y + (isCrouching ? 0.96 : 1.56), playerPos.z);
    return this._eyeTo;
  }

  private evaluateVision(input: EsrefUpdateInput): boolean {
    if (input.isHiding) return false;

    const myEye = this.getEyePos();
    const plEye = this.getPlayerEyePos(input.playerPos, input.isCrouching);
    const dist = myEye.distanceTo(plEye);

    const baseRange = input.night >= 4 ? 19 : input.night === 3 ? 16 : 13;
    const brightness = this.lighting.getBrightnessAt(input.playerPos, input.flashlightOn);
    const crouchMult = input.isCrouching ? 0.56 : 1.0;
    const flashMult = input.flashlightOn ? 1.32 : 0.82;
    const effRange = baseRange * THREE.MathUtils.clamp(brightness, 0.3, 1.15) * crouchMult * flashMult;

    if (dist > effRange) {
      this.stareDuration = Math.max(0, this.stareDuration - input.dt);
      return false;
    }

    if (!this.collision.hasLineOfSight(myEye, plEye)) {
      this.stareDuration = Math.max(0, this.stareDuration - input.dt);
      return false;
    }

    // Check Eşref's field of view
    const rot = this.actor.mesh.rotation.y;
    this._esrefForward.set(Math.sin(rot), 0, Math.cos(rot)).normalize();
    this._dirToPlayer.subVectors(input.playerPos, this.actor.mesh.position).setY(0).normalize();
    const inFov = this._esrefForward.dot(this._dirToPlayer) > 0.28;

    // Check if Semih is staring directly at Eşref
    input.camera.getWorldDirection(this._camForward);
    const dirToEsref = this._dirToPlayer.clone().negate();
    const playerStaring = this._camForward.dot(dirToEsref) > 0.88 && dist < 15;
    if (playerStaring) {
      this.stareDuration += input.dt;
    } else {
      this.stareDuration = Math.max(0, this.stareDuration - input.dt * 0.7);
    }

    const noticedByStare = this.stareDuration > 1.15;
    const closeProximity = dist < 2.2 && Math.abs(myEye.y - plEye.y) < 1.5;

    if (inFov || noticedByStare || closeProximity) {
      this.suspicionMeter = Math.min(1, this.suspicionMeter + input.dt * 0.65);
      return true;
    }

    return false;
  }

  private facePoint(target: THREE.Vector3, dt: number, speed = 0.1): void {
    const pos = this.actor.mesh.position;
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    if (dx * dx + dz * dz < 0.001) return;
    const targetRot = Math.atan2(dx, dz);
    let diff = targetRot - this.actor.mesh.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.actor.mesh.rotation.y += diff * Math.min(1, speed * (dt * 60));
  }

  private isMovementClear(from: THREE.Vector3, to: THREE.Vector3): boolean {
    if (Math.abs(from.y - to.y) > 1.1) return false;
    return this.collision.isSegmentClear(from.x, from.z, to.x, to.z, from.y, 0.32, 1.78);
  }

  private moveDirectlyToward(
    target: THREE.Vector3,
    speed: number,
    dt: number,
    playerPos: THREE.Vector3,
    playerYaw: number,
  ): boolean {
    const pos = this.actor.mesh.position;
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.05) return false;

    const baseAng = Math.atan2(dx, dz);
    const onStairRamp = Math.abs(target.y - pos.y) > 0.45;
    const lookDist = Math.min(1.9, Math.max(0.75, dist));
    const checkY = onStairRamp ? Math.max(pos.y, target.y) : pos.y;

    const probe = this.navBuffer.evaluateForwardBuffer(
      new THREE.Vector3(pos.x, checkY, pos.z),
      baseAng,
      lookDist,
      this.steerSide,
      this.collision,
      onStairRamp,
      0.32,
      1.78,
    );

    const chosenAng = probe.recommendedAngle ?? baseAng;
    if (probe.recommendedAngle !== null && Math.abs(chosenAng - baseAng) > 0.05) {
      let diff = chosenAng - baseAng;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.steerSide = diff > 0 ? 1 : -1;
    }

    const dirX = Math.sin(chosenAng);
    const dirZ = Math.cos(chosenAng);
    this.facePoint(new THREE.Vector3(pos.x + dirX * 2, pos.y, pos.z + dirZ * 2), dt, 0.18);

    const startX = pos.x;
    const startZ = pos.z;
    const step = Math.min(dist, speed * dt);

    pos.x += dirX * step;
    pos.z += dirZ * step;
    const hit = this.collision.resolveHorizontalWithHit(pos, 0.34, 1.78);

    if (hit.collided && (Math.abs(hit.normalX) > 0.05 || Math.abs(hit.normalZ) > 0.05)) {
      let tx = -hit.normalZ;
      let tz = hit.normalX;
      if (tx * dirX + tz * dirZ < 0) {
        tx = -tx;
        tz = -tz;
      }
      const slideCheckX = startX + tx * step * 0.72;
      const slideCheckZ = startZ + tz * step * 0.72;
      if (this.collision.isSegmentClear(startX, startZ, slideCheckX, slideCheckZ, checkY, 0.28, 1.78)) {
        pos.x = startX + tx * step * 0.72;
        pos.z = startZ + tz * step * 0.72;
        this.collision.resolveHorizontalWithHit(pos, 0.34, 1.78);
      }
    }

    const actualMoved = Math.hypot(pos.x - startX, pos.z - startZ);
    const collidedBlocked = (hit.collided && actualMoved < step * 0.45) || probe.forceRecalculate;
    if (actualMoved < step * 0.2 || collidedBlocked) {
      this.stuckTimer += dt;
      if (this.stuckTimer > 0.35 && actualMoved < step * 0.22) {
        this.steerSide *= -1;
      }
      // Force path rebuild if walking directly into a non-traversable wall/obstacle
      if (collidedBlocked && this.stuckTimer > 0.22 && this.path.length > 0) {
        const finalDest = this.path[this.path.length - 1]?.wp.id;
        this.path = [];
        this.stuckTimer = 0;
        if (finalDest) this.buildPathToWaypoint(finalDest);
      }
      return actualMoved >= step * 0.2;
    }

    this.stuckTimer = Math.max(0, this.stuckTimer - dt * 2.0);
    this.stepAccum += actualMoved;
    const stride = speed > 3.0 ? 1.45 : 1.25;
    if (this.stepAccum >= stride) {
      this.stepAccum = 0;
      this.sound.playEsrefFootstep(pos, playerPos, playerYaw, speed > 3.0);
    }
    return true;
  }

  private followPathOrPoint(
    exactTarget: THREE.Vector3,
    speed: number,
    dt: number,
    playerPos: THREE.Vector3,
    playerYaw: number,
  ): { arrived: boolean; moved: boolean } {
    const pos = this.actor.mesh.position;
    this.currentTargetPos.copy(exactTarget);
    if (
      Math.abs(pos.y - exactTarget.y) < 1.1 &&
      pos.distanceTo(exactTarget) < 5.5 &&
      this.isMovementClear(pos, exactTarget)
    ) {
      if (Math.hypot(pos.x - exactTarget.x, pos.z - exactTarget.z) < 0.7) {
        return { arrived: true, moved: false };
      }
      const moved = this.moveDirectlyToward(exactTarget, speed, dt, playerPos, playerYaw);
      return { arrived: false, moved };
    }
    if (this.path.length === 0) {
      this.buildPathToPoint(exactTarget);
    }
    return this.followPath(speed, dt, playerPos, playerYaw);
  }

  private followPath(
    speed: number,
    dt: number,
    playerPos: THREE.Vector3,
    playerYaw: number,
  ): { arrived: boolean; moved: boolean } {
    if (this.path.length === 0) return { arrived: true, moved: false };

    const pos = this.actor.mesh.position;

    // Smooth path forward when next-next waypoint has no closed door and clear capsule LOS
    if (this.path.length >= 2 && !this.path[0].doorId && !this.path[1].doorId) {
      const p0 = this.path[0].wp.pos;
      const p1 = this.path[1].wp.pos;
      if (
        Math.abs(p0.y - pos.y) < 0.45 &&
        Math.abs(p1.y - pos.y) < 0.45 &&
        this.collision.isSegmentClear(pos.x, pos.z, p1.x, p1.z, pos.y, 0.32, 1.78)
      ) {
        this.path.shift();
      }
    }

    const next = this.path[0];

    // Check door before entering next waypoint
    if (next.doorId) {
      const door = this.doors.get(next.doorId);
      if (door) {
        const dDoor = Math.hypot(
          pos.x - door.pivot.position.x,
          pos.z - door.pivot.position.z,
        );
        if (door.locked) {
          // Blocked by locked door! Rattle and abort path cleanly
          if (this.doorRattleCooldown <= 0 && dDoor < 3.2) {
            this.doorRattleCooldown = 5.5;
            this.sound.playDoorRattle(pos, playerPos, playerYaw);
          }
          this.path = [];
          this.stuckTimer = 0;
          return { arrived: true, moved: false };
        }
        if (!door.isOpen && dDoor < 2.35 && Math.abs(pos.y - door.pivot.position.y) < 1.5) {
          door.isOpen = true;
          door.targetAngle = -Math.PI * 0.48;
          door.collider.active = false;
          this.sound.playNpcDoorCreak(true, door.pivot.position, playerPos, playerYaw);
        }
      }
    }

    // Proactively open unlocked interior doors only when walking directly through them
    this.doors.forEach((door, dId) => {
      if (dId === 'front_door' || door.locked || door.isOpen) return;
      const yDoor = Math.abs(pos.y - door.pivot.position.y);
      const dDoor = Math.hypot(
        pos.x - door.pivot.position.x,
        pos.z - door.pivot.position.z,
      );
      if (yDoor < 1.4 && dDoor < 1.45) {
        door.isOpen = true;
        door.targetAngle = -Math.PI * 0.48;
        door.collider.active = false;
        this.sound.playNpcDoorCreak(true, door.pivot.position, playerPos, playerYaw);
      }
    });

    const horizDist = Math.hypot(pos.x - next.wp.pos.x, pos.z - next.wp.pos.z);
    const vertDist = Math.abs(pos.y - next.wp.pos.y);
    const isStairEnd =
      next.wp.id === 'stair_top' || next.wp.id === 'bstair_top' || next.wp.id === 'bstair_bot';
    const maxVertTol = isStairEnd ? 0.48 : 2.1;

    if (horizDist < 0.65 && vertDist < maxVertTol) {
      this.path.shift();
      this.stuckTimer = 0;
      return { arrived: this.path.length === 0, moved: true };
    }

    const moved = this.moveDirectlyToward(next.wp.pos, speed, dt, playerPos, playerYaw);
    if (!moved) {
      if (this.stuckTimer > 1.75) {
        // Wedged on furniture/railing -> pull toward nearest clear same-floor waypoint and rebuild
        const safeWp = this.findNearestWaypoint(pos);
        if (safeWp.id !== next.wp.id && Math.abs(safeWp.pos.y - pos.y) < 1.35) {
          this.moveDirectlyToward(safeWp.pos, speed, dt, playerPos, playerYaw);
        }
        const finalDest = this.path[this.path.length - 1]?.wp.id;
        this.path = [];
        this.stuckTimer = 0;
        if (finalDest) this.buildPathToWaypoint(finalDest);
      } else if (this.stuckTimer > 0.55) {
        const finalDest = this.path[this.path.length - 1]?.wp.id;
        this.stuckTimer = 0.2;
        if (finalDest) this.buildPathToWaypoint(finalDest);
      }
    }
    return { arrived: false, moved };
  }

  private findNearestWaypoint(targetPos: THREE.Vector3): WaypointNode {
    let bestClear: WaypointNode | null = null;
    let bestClearScore = Infinity;
    let bestAny = WAYPOINTS[0];
    let bestAnyScore = Infinity;

    for (const wp of WAYPOINTS) {
      const horiz = Math.hypot(wp.pos.x - targetPos.x, wp.pos.z - targetPos.z);
      const dy = Math.abs(wp.pos.y - targetPos.y);
      const score = horiz + dy * 4.5;
      if (score < bestAnyScore) {
        bestAnyScore = score;
        bestAny = wp;
      }
      if (
        dy < 1.35 &&
        score < bestClearScore &&
        this.collision.isSegmentClear(targetPos.x, targetPos.z, wp.pos.x, wp.pos.z, targetPos.y, 0.3, 1.78)
      ) {
        bestClearScore = score;
        bestClear = wp;
      }
    }
    return bestClear ?? bestAny;
  }

  private buildPathToPoint(targetPos: THREE.Vector3): void {
    this.currentTargetPos.copy(targetPos);
    const endWp = this.findNearestWaypoint(targetPos);
    this.buildPathToWaypoint(endWp.id);
  }

  private buildPathToWaypoint(targetId: string): void {
    const pos = this.actor.mesh.position;
    const startWp = this.findNearestWaypoint(pos);
    if (startWp.id === targetId) {
      this.path = [{ wp: startWp }];
      return;
    }

    const canTraverseDoor = (doorId: string) => {
      const door = this.doors.get(doorId);
      return !(door && door.locked);
    };

    // BFS shortest path respecting locked doors & strict edge obstacle feasibility
    const queue: string[] = [startWp.id];
    const visited = new Set<string>([startWp.id]);
    const parent = new Map<string, { prevId: string; doorId?: string }>();

    let found = false;
    while (queue.length > 0) {
      const curId = queue.shift()!;
      if (curId === targetId) {
        found = true;
        break;
      }
      const node = WAYPOINT_MAP.get(curId);
      if (!node) continue;

      for (const edge of node.neighbors) {
        if (visited.has(edge.to)) continue;
        if (edge.doorId && !canTraverseDoor(edge.doorId)) continue;
        const destWp = WAYPOINT_MAP.get(edge.to);
        if (!destWp) continue;
        if (
          !edge.doorId &&
          Math.abs(node.pos.y - destWp.pos.y) < 0.55 &&
          !this.collision.isSegmentClear(node.pos.x, node.pos.z, destWp.pos.x, destWp.pos.z, node.pos.y, 0.3, 1.78)
        ) {
          continue;
        }
        visited.add(edge.to);
        parent.set(edge.to, { prevId: curId, doorId: edge.doorId });
        queue.push(edge.to);
      }
    }

    if (!found) {
      this.path = [];
      return;
    }

    const built: { wp: WaypointNode; doorId?: string }[] = [];
    let trace: string | undefined = targetId;
    while (trace && trace !== startWp.id) {
      const p = parent.get(trace);
      const wp = WAYPOINT_MAP.get(trace);
      if (!p || !wp) break;
      built.unshift({ wp, doorId: p.doorId });
      trace = p.prevId;
    }

    // Smooth first waypoint only if Eşref already has strictly clear unobstructed path to built[1]
    if (built.length >= 2 && !built[0].doorId && !built[1].doorId) {
      const first = built[0].wp;
      const second = built[1].wp;
      if (
        Math.abs(first.pos.y - pos.y) < 0.45 &&
        Math.abs(second.pos.y - pos.y) < 0.45 &&
        this.collision.isSegmentClear(pos.x, pos.z, second.pos.x, second.pos.z, pos.y, 0.32, 1.78)
      ) {
        built.shift();
      }
    }

    const valid = validatePathFeasibility(
      pos,
      built.map((b) => ({ pos: b.wp.pos, doorId: b.doorId })),
      this.collision,
      canTraverseDoor,
      0.3,
      1.78,
    );
    this.path = valid ? built : [{ wp: startWp }, ...built];
  }

  private getCameraArea(pos: THREE.Vector3): string {
    if (pos.z > 8.2) return 'KAM 03 — OTOPARK / GİRİŞ (Eşref Görüldü!)';
    if (pos.y < -1.5) return 'BODRUM KATI (Kamera Kör Noktası)';
    if (pos.y > 2.2) return '2. KAT KORİDORU (Kamera Kör Noktası)';
    if (pos.z >= -2.2 && pos.x >= -7 && pos.x <= 15) {
      return 'KAM 01 — LOBİ / RESEPSİYON (Hareket Algılandı!)';
    }
    if (pos.z <= -14) {
      return 'KAM 02 — KUZEY KANADI (Eşref Kamerada!)';
    }
    return '1. KAT KORİDORU';
  }
}
