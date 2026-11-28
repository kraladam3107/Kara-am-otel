import * as THREE from 'three';
import { InteractableTarget } from '../../types/game';

export interface InteractiveObject {
  id: string;
  mesh: THREE.Object3D;
  type: InteractableTarget['type'];
  getPrompt: () => string;
  onInteract: () => void;
  maxDistance?: number;
  enabled: boolean;
}

const _rayCenter = new THREE.Vector2(0, 0);

export class InteractionSystem {
  private raycaster = new THREE.Raycaster();
  private interactables: InteractiveObject[] = [];
  private hitMeshes: THREE.Object3D[] = [];
  private currentTarget: InteractableTarget | null = null;
  private currentObj: InteractiveObject | null = null;

  public register(obj: InteractiveObject): void {
    this.interactables.push(obj);
    obj.mesh.traverse((child) => {
      child.userData.interactableId = obj.id;
    });
    this.hitMeshes.push(obj.mesh);
  }

  public getById(id: string): InteractiveObject | undefined {
    return this.interactables.find((i) => i.id === id);
  }

  public update(camera: THREE.Camera): InteractableTarget | null {
    this.raycaster.setFromCamera(_rayCenter, camera);
    this.raycaster.far = 3.2;

    const hits = this.raycaster.intersectObjects(this.hitMeshes, true);
    this.currentTarget = null;
    this.currentObj = null;

    for (const hit of hits) {
      let node: THREE.Object3D | null = hit.object;
      let id: string | undefined;
      while (node) {
        if (node.userData.interactableId) {
          id = node.userData.interactableId as string;
          break;
        }
        node = node.parent;
      }
      if (!id) continue;
      const item = this.interactables.find((i) => i.id === id);
      if (!item || !item.enabled) continue;
      const limit = item.maxDistance ?? 2.75;
      if (hit.distance > limit) continue;

      this.currentObj = item;
      this.currentTarget = {
        id: item.id,
        prompt: item.getPrompt(),
        type: item.type,
        distance: hit.distance,
      };
      break;
    }

    return this.currentTarget;
  }

  public triggerInteract(): boolean {
    if (this.currentObj && this.currentObj.enabled) {
      this.currentObj.onInteract();
      return true;
    }
    return false;
  }
}
