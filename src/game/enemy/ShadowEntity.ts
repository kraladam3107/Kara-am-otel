import * as THREE from 'three';
import { CHARACTERS_DATA } from '../../data/characters';
import { buildLowPolyCharacter } from '../world/PropsAndCharacters';
import { SoundEngine } from '../audio/SoundEngine';

export class ShadowEntity {
  public mesh: THREE.Group;
  private active = false;
  private appearTimer = 0;
  private stingerPlayed = false;
  private tension = 0;

  constructor(scene: THREE.Scene) {
    this.mesh = buildLowPolyCharacter(CHARACTERS_DATA.golge_17);
    this.mesh.position.set(0, 0, -21);
    this.mesh.visible = false;
    scene.add(this.mesh);
  }

  public summonAt(x: number, y: number, z: number, lookAtPos: THREE.Vector3, duration = 6): void {
    this.mesh.position.set(x, y, z);
    this.mesh.lookAt(lookAtPos.x, y, lookAtPos.z);
    this.mesh.visible = true;
    this.active = true;
    this.appearTimer = duration;
    this.stingerPlayed = false;
  }

  public update(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    camera: THREE.Camera,
    sound: SoundEngine,
  ): number {
    if (!this.active) {
      this.tension = THREE.MathUtils.damp(this.tension, 0, 2.5, dt);
      return this.tension;
    }

    this.appearTimer -= dt;
    // Subtle eerie head sway
    this.mesh.position.y += Math.sin(elapsed * 3.1) * 0.0008;

    const dist = this.mesh.position.distanceTo(playerPos);
    const targetTension = THREE.MathUtils.clamp(1.2 - dist / 14, 0.25, 1.0);
    this.tension = THREE.MathUtils.damp(this.tension, targetTension, 4, dt);

    // Check if player looks directly at the entity within 12m
    const dirToEntity = this.mesh.position.clone().sub(camera.position).normalize();
    const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const dot = dirToEntity.dot(camDir);

    if (dot > 0.85 && dist < 13 && !this.stingerPlayed) {
      this.stingerPlayed = true;
      sound.playHorrorStinger();
      this.appearTimer = Math.min(this.appearTimer, 1.8);
    }

    if (this.appearTimer <= 0 || dist < 2.2) {
      this.mesh.visible = false;
      this.active = false;
    }

    return this.tension;
  }
}
