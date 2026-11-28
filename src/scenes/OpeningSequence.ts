import * as THREE from 'three';
import { PlayerController } from '../game/player/PlayerController';
import { DialogueManager } from '../game/narrative/DialogueManager';
import { DIALOGUES } from '../data/dialogues';

export class OpeningSequence {
  private active = false;
  private timer = 0;
  private readonly duration = 2.6;

  public start(player: PlayerController, dialogue: DialogueManager): void {
    this.active = true;
    this.timer = 0;
    // Start right beside Semih's car driver door, looking up at Karaçam Oteli
    player.inputEnabled = false;
    player.setPose([-4.2, 0, 22.8], 0.18, 0.08);
    dialogue.enqueue(DIALOGUES.opening_arrival, true);
  }

  public update(dt: number, player: PlayerController): boolean {
    if (!this.active) return false;
    this.timer += dt;

    // Gentle camera step-out from car into playable first-person control
    const t = THREE.MathUtils.clamp(this.timer / this.duration, 0, 1);
    const smooth = t * t * (3 - 2 * t);
    player.position.x = THREE.MathUtils.lerp(-4.2, -3.3, smooth);
    player.position.z = THREE.MathUtils.lerp(22.8, 21.4, smooth);
    player.pitch = THREE.MathUtils.lerp(0.08, 0.02, smooth);
    player.yaw = THREE.MathUtils.lerp(0.18, 0.05, smooth);

    if (this.timer >= this.duration) {
      this.active = false;
      player.inputEnabled = true;
      return true; // finished opening
    }
    return false;
  }

  public isActive(): boolean {
    return this.active;
  }

  public cancel(): void {
    this.active = false;
  }
}
