import * as THREE from 'three';
import { SoundEvent } from '../../types/game';
import { SoundEngine, SurfaceType } from '../audio/SoundEngine';
import { CollisionSystem } from '../physics/CollisionSystem';

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

export class PlayerController {
  public position = new THREE.Vector3(-4.2, 0, 22.5);
  public yaw = 0;
  public pitch = 0;

  public flashlightOn = true;
  public battery = 100;
  public stamina = 100;
  public isCrouching = false;
  public isHiding = false;
  public hidingSpotName: string | null = null;
  public hidingSpotPos: THREE.Vector3 | null = null;
  public pointerLocked = false;

  public currentArea = 'Otopark';
  public currentSurface: SurfaceType = 'asphalt';
  public isIndoors = false;
  public speedMultiplier = 1.0;
  public isMoving = false;
  public noiseLevel = 0;
  public isExhaustedRecovering = false;

  private keys = new Set<string>();
  private eyeHeight = 1.65;
  private bobTime = 0;
  private stepAccum = 0;
  private mouseSensitivity = 1.0;
  private preHidePos = new THREE.Vector3();
  private preHideYaw = 0;
  private hideCenterYaw = 0;
  private lastPointerUnlockAt = 0;
  private pointerLockRetryTimer = 0;

  private camera: THREE.PerspectiveCamera;
  private domElement: HTMLElement;
  private collision: CollisionSystem;
  private sound: SoundEngine;
  private onToggleFlashlight?: () => void;
  private onEmitSound?: (ev: SoundEvent) => void;

  public inputEnabled = false;

  constructor(
    camera: THREE.PerspectiveCamera,
    domElement: HTMLElement,
    collision: CollisionSystem,
    sound: SoundEngine,
  ) {
    this.camera = camera;
    this.domElement = domElement;
    this.collision = collision;
    this.sound = sound;
    this.bindEvents();
  }

  public setSensitivity(sens: number): void {
    this.mouseSensitivity = sens;
  }

  public setFlashlightCallback(cb: () => void): void {
    this.onToggleFlashlight = cb;
  }

  public setSoundEventCallback(cb: (ev: SoundEvent) => void): void {
    this.onEmitSound = cb;
  }

  public enterHiding(
    spotName: string,
    peekPos: THREE.Vector3,
    peekYaw: number,
    spotPos: THREE.Vector3,
  ): void {
    if (this.isHiding) return;
    this.preHidePos.copy(this.position);
    this.preHideYaw = this.yaw;
    this.isHiding = true;
    this.hidingSpotName = spotName;
    this.hidingSpotPos = spotPos.clone();
    this.hideCenterYaw = peekYaw;
    this.position.copy(peekPos);
    this.yaw = peekYaw;
    this.pitch = 0;
    this.isMoving = false;
    this.noiseLevel = 0.08;
    this.sound.playDoorCreak(false);
    this.onEmitSound?.({
      x: peekPos.x,
      y: peekPos.y,
      z: peekPos.z,
      loudness: 5.0,
      label: 'Dolap kapağı',
    });
    this.syncCamera(0);
  }

  public exitHiding(): void {
    if (!this.isHiding) return;
    this.isHiding = false;
    this.hidingSpotName = null;
    this.hidingSpotPos = null;
    this.position.copy(this.preHidePos);
    this.yaw = this.preHideYaw;
    this.sound.playDoorCreak(true);
    this.onEmitSound?.({
      x: this.position.x,
      y: this.position.y,
      z: this.position.z,
      loudness: 5.5,
      label: 'Dolap açılışı',
    });
    this.syncCamera(0);
  }

  public setPose(pos: [number, number, number], yaw: number, pitch = 0): void {
    this.isHiding = false;
    this.hidingSpotName = null;
    this.hidingSpotPos = null;
    this.isExhaustedRecovering = false;
    this.position.set(pos[0], pos[1], pos[2]);
    this.yaw = yaw;
    this.pitch = pitch;
    this.syncCamera(0);
  }

  public lockPointer(): void {
    if (document.pointerLockElement === this.domElement) return;
    if (this.pointerLockRetryTimer) {
      window.clearTimeout(this.pointerLockRetryTimer);
      this.pointerLockRetryTimer = 0;
    }

    const elapsedSinceUnlock = performance.now() - this.lastPointerUnlockAt;
    if (this.lastPointerUnlockAt > 0 && elapsedSinceUnlock < 1150) {
      const waitMs = Math.ceil(1150 - elapsedSinceUnlock);
      this.pointerLockRetryTimer = window.setTimeout(() => {
        this.pointerLockRetryTimer = 0;
        if (this.inputEnabled && document.pointerLockElement !== this.domElement) {
          this.requestPointerLockSafe();
        }
      }, waitMs);
      return;
    }

    this.requestPointerLockSafe();
  }

  private requestPointerLockSafe(): void {
    if (document.pointerLockElement === this.domElement) return;
    try {
      const res = this.domElement.requestPointerLock() as unknown as Promise<void> | undefined;
      if (res && typeof res.catch === 'function') {
        res.catch(() => {
          // Ignore Chromium pointer lock cooldown / gesture rejections cleanly
        });
      }
    } catch {
      // Ignore synchronous pointer lock rejections cleanly
    }
  }

  public unlockPointer(): void {
    if (this.pointerLockRetryTimer) {
      window.clearTimeout(this.pointerLockRetryTimer);
      this.pointerLockRetryTimer = 0;
    }
    if (document.pointerLockElement) {
      this.lastPointerUnlockAt = performance.now();
      try {
        document.exitPointerLock();
      } catch {
        // ignore
      }
    }
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.inputEnabled) return;
    if (e.code === 'KeyF' && !e.repeat) {
      this.flashlightOn = !this.flashlightOn;
      this.sound.playFlashlightClick();
      this.onToggleFlashlight?.();
    }
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onBlur = () => {
    this.keys.clear();
  };

  private onMouseMove = (e: MouseEvent) => {
    if (!this.inputEnabled || !this.pointerLocked) return;
    const scale = 0.0021 * this.mouseSensitivity;
    this.yaw -= e.movementX * scale;
    if (this.isHiding) {
      // Allow subtle peek left/right while hidden inside wardrobe
      const delta = this.yaw - this.hideCenterYaw;
      this.yaw = this.hideCenterYaw + THREE.MathUtils.clamp(delta, -0.45, 0.45);
      this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * scale, -0.4, 0.4);
      return;
    }
    this.pitch -= e.movementY * scale;
    this.pitch = THREE.MathUtils.clamp(this.pitch, -1.42, 1.42);
  };

  private onPointerLockChange = () => {
    const wasLocked = this.pointerLocked;
    this.pointerLocked = document.pointerLockElement === this.domElement;
    if (wasLocked && !this.pointerLocked) {
      this.lastPointerUnlockAt = performance.now();
    }
  };

  private onPointerLockError = () => {
    this.lastPointerUnlockAt = performance.now();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('pointerlockerror', this.onPointerLockError);
  }

  public clearKeys(): void {
    this.keys.clear();
  }

  public update(dt: number): void {
    if (this.isHiding) {
      this.isMoving = false;
      this.isCrouching = true;
      this.stamina = Math.min(100, this.stamina + dt * 18);
      if (this.stamina >= 50) {
        this.isExhaustedRecovering = false;
      }
      this.noiseLevel = Math.max(0, this.noiseLevel - dt * 2.2);
      this.eyeHeight = THREE.MathUtils.damp(this.eyeHeight, 1.38, 10, dt);
      this.syncCamera(0);
      return;
    }

    // Allow crouch toggle/hold via ControlLeft or KeyC
    const wantCrouch =
      this.keys.has('ControlLeft') ||
      this.keys.has('ControlRight') ||
      this.keys.has('KeyC');
    this.isCrouching = this.inputEnabled && wantCrouch;

    const targetEye = this.isCrouching ? 1.02 : 1.65;
    this.eyeHeight = THREE.MathUtils.damp(this.eyeHeight, targetEye, 11, dt);

    // Horizontal movement
    let forwardInput = 0;
    let strafeInput = 0;
    if (this.inputEnabled) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forwardInput += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forwardInput -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafeInput += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafeInput -= 1;
    }

    const isMoving = forwardInput !== 0 || strafeInput !== 0;
    this.isMoving = isMoving;
    const wantSprint =
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) &&
      !this.isCrouching &&
      isMoving &&
      this.stamina > 5;

    if (wantSprint) {
      this.stamina = Math.max(0, this.stamina - dt * 22);
      if (this.stamina <= 5) {
        this.isExhaustedRecovering = true;
      }
    } else {
      this.stamina = Math.min(100, this.stamina + dt * 15);
      if (this.stamina <= 5) {
        this.isExhaustedRecovering = true;
      } else if (this.stamina >= 50) {
        this.isExhaustedRecovering = false;
      }
    }

    if (this.flashlightOn && this.inputEnabled) {
      this.battery = Math.max(12, this.battery - dt * 0.14);
    }

    const targetNoise = !isMoving ? 0 : wantSprint ? 0.95 : this.isCrouching ? 0.22 : 0.55;
    this.noiseLevel = THREE.MathUtils.damp(this.noiseLevel, targetNoise, 8, dt);

    const baseSpeed = this.isCrouching ? 2.1 : wantSprint ? 5.3 : 3.4;
    const speed = baseSpeed * this.speedMultiplier;

    if (isMoving) {
      _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      _move
        .set(0, 0, 0)
        .addScaledVector(_forward, forwardInput)
        .addScaledVector(_right, strafeInput)
        .normalize();

      this.position.addScaledVector(_move, speed * dt);
      this.collision.resolveHorizontal(
        this.position,
        0.34,
        this.isCrouching ? 1.15 : 1.78,
      );

      // Head bob + footsteps
      const bobFreq = wantSprint ? 13.5 : this.isCrouching ? 6.5 : 9.2;
      this.bobTime += dt * bobFreq;
      this.stepAccum += speed * dt;
      const stepStride = wantSprint ? 1.55 : 1.35;
      if (this.stepAccum >= stepStride) {
        this.stepAccum = 0;
        this.sound.playFootstep(this.currentSurface, wantSprint, this.isIndoors);
        this.onEmitSound?.({
          x: this.position.x,
          y: this.position.y,
          z: this.position.z,
          loudness: wantSprint ? 14.5 : this.isCrouching ? 2.4 : 6.8,
          label: wantSprint ? 'Koşu adımları' : 'Adım sesi',
        });
      }
    } else {
      this.bobTime = 0;
      this.stepAccum = 0.7;
    }

    // Vertical floor/stairs tracking
    const zone = this.collision.getZoneInfoAt(
      this.position.x,
      this.position.y,
      this.position.z,
    );
    this.position.y = THREE.MathUtils.damp(this.position.y, zone.floorY, 18, dt);
    this.currentArea = zone.areaName;
    this.currentSurface = zone.surface;
    this.isIndoors = zone.indoors;

    this.syncCamera(isMoving ? (wantSprint ? 0.048 : 0.025) : 0);
  }

  private syncCamera(bobAmp: number): void {
    const bobY = bobAmp > 0 ? Math.sin(this.bobTime) * bobAmp : 0;
    const bobX = bobAmp > 0 ? Math.cos(this.bobTime * 0.5) * bobAmp * 0.45 : 0;

    this.camera.position.set(
      this.position.x + bobX,
      this.position.y + this.eyeHeight + bobY,
      this.position.z,
    );
    _euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(_euler);
  }

  public dispose(): void {
    if (this.pointerLockRetryTimer) {
      window.clearTimeout(this.pointerLockRetryTimer);
      this.pointerLockRetryTimer = 0;
    }
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    document.removeEventListener('pointerlockerror', this.onPointerLockError);
  }
}
