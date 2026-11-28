import * as THREE from 'three';
import { CollisionSystem } from '../physics/CollisionSystem';

export interface RaycastBufferProbe {
  centerBlocked: boolean;
  centerDistance: number;
  minHitDistance: number;
  recommendedAngle: number | null;
  hitNormalX: number;
  hitNormalZ: number;
  forceRecalculate: boolean;
}

export interface PathNodeLike {
  pos: THREE.Vector3;
  doorId?: string;
}

/**
 * Raycast-based navigation buffer & strict path feasibility validator.
 * Casts a multi-ray horizontal fan via THREE.Raycaster + CollisionSystem
 * to detect walls/non-traversable obstacles before collisions occur and
 * forces path recalculation if movement becomes obstructed.
 */
export class RaycastNavBuffer {
  private raycaster = new THREE.Raycaster();
  private origin = new THREE.Vector3();
  private dir = new THREE.Vector3();
  private fanAngles: number[] = [0, 0.34, -0.34, 0.68, -0.68, 1.08, -1.08];

  public evaluateForwardBuffer(
    pos: THREE.Vector3,
    desiredAngle: number,
    lookDistance: number,
    steerSide: number,
    collision: CollisionSystem,
    onStairRamp: boolean,
    actorRadius = 0.3,
    actorHeight = 1.72,
    obstacleMeshes?: THREE.Object3D[],
  ): RaycastBufferProbe {
    const checkY = pos.y;
    if (onStairRamp) {
      return {
        centerBlocked: false,
        centerDistance: lookDistance,
        minHitDistance: lookDistance,
        recommendedAngle: desiredAngle,
        hitNormalX: 0,
        hitNormalZ: 0,
        forceRecalculate: false,
      };
    }

    const s = steerSide >= 0 ? 1 : -1;
    const orderedAngles = [
      0,
      s * this.fanAngles[1],
      -s * this.fanAngles[1],
      s * this.fanAngles[3],
      -s * this.fanAngles[3],
      s * this.fanAngles[5],
      -s * this.fanAngles[5],
    ];

    let centerBlocked = false;
    let centerDistance = lookDistance;
    let minHitDistance = lookDistance;
    let bestAngle: number | null = null;
    let hitNormalX = 0;
    let hitNormalZ = 0;

    for (let i = 0; i < orderedAngles.length; i++) {
      const ang = desiredAngle + orderedAngles[i];
      const dx = Math.sin(ang);
      const dz = Math.cos(ang);

      // 1. Slab raycast against active wall/furniture/closed-door colliders (chest & waist)
      const hitLow = collision.raycastHorizontal(
        pos.x,
        checkY + 0.15,
        pos.z,
        dx,
        dz,
        lookDistance + actorRadius,
        actorHeight,
      );
      const hitHigh = collision.raycastHorizontal(
        pos.x,
        checkY + 0.85,
        pos.z,
        dx,
        dz,
        lookDistance + actorRadius,
        actorHeight,
      );

      let rayDist = lookDistance + actorRadius;
      if (hitLow && hitLow.distance < rayDist) {
        rayDist = hitLow.distance;
        if (i === 0) {
          hitNormalX = hitLow.normalX;
          hitNormalZ = hitLow.normalZ;
        }
      }
      if (hitHigh && hitHigh.distance < rayDist) {
        rayDist = hitHigh.distance;
        if (i === 0) {
          hitNormalX = hitHigh.normalX;
          hitNormalZ = hitHigh.normalZ;
        }
      }

      // 2. Optional Three.js mesh Raycaster check against static scene geometry
      if (obstacleMeshes && obstacleMeshes.length > 0) {
        this.origin.set(pos.x, checkY + 0.95, pos.z);
        this.dir.set(dx, 0, dz).normalize();
        this.raycaster.set(this.origin, this.dir);
        this.raycaster.near = 0.05;
        this.raycaster.far = lookDistance + actorRadius;
        const hits = this.raycaster.intersectObjects(obstacleMeshes, false);
        if (hits.length > 0 && hits[0].distance < rayDist) {
          rayDist = hits[0].distance;
        }
      }

      // 3. Capsule clearance margin verification along candidate ray
      const probeX = pos.x + dx * lookDistance;
      const probeZ = pos.z + dz * lookDistance;
      const segmentClear = collision.isSegmentClear(
        pos.x,
        pos.z,
        probeX,
        probeZ,
        checkY,
        actorRadius,
        actorHeight,
      );

      const effectiveDist = Math.max(0, rayDist - actorRadius);
      if (effectiveDist < minHitDistance) {
        minHitDistance = effectiveDist;
      }

      if (i === 0) {
        centerDistance = effectiveDist;
        centerBlocked = !segmentClear || effectiveDist < lookDistance * 0.72;
      }

      if (bestAngle === null && segmentClear && effectiveDist >= lookDistance * 0.82) {
        bestAngle = ang;
      }
    }

    return {
      centerBlocked,
      centerDistance,
      minHitDistance,
      recommendedAngle: bestAngle,
      hitNormalX,
      hitNormalZ,
      forceRecalculate: centerBlocked && bestAngle === null && minHitDistance < 0.75,
    };
  }
}

/**
 * Strictly validates that every step of a computed waypoint path is physically
 * traversable (no wall-corner cuts, no locked doors, valid stair floor transitions)
 * BEFORE movement initiation.
 */
export function validatePathFeasibility(
  startPos: THREE.Vector3,
  nodes: PathNodeLike[],
  collision: CollisionSystem,
  canTraverseDoor: (doorId: string) => boolean,
  radius = 0.28,
  height = 1.72,
): boolean {
  if (nodes.length === 0) return false;

  let prevX = startPos.x;
  let prevY = startPos.y;
  let prevZ = startPos.z;

  for (let i = 0; i < nodes.length; i++) {
    const step = nodes[i];
    if (step.doorId && !canTraverseDoor(step.doorId)) {
      return false;
    }

    const dy = Math.abs(step.pos.y - prevY);
    const isStairTransition = dy > 0.55;

    if (isStairTransition) {
      // Stair ramp transitions must stay within valid elevation step bounds (<= 2.2m per waypoint)
      if (dy > 2.25) return false;
      const zone = collision.getZoneInfoAt(
        (prevX + step.pos.x) * 0.5,
        (prevY + step.pos.y) * 0.5,
        (prevZ + step.pos.z) * 0.5,
      );
      if (!zone.areaName.includes('Merdiven') && dy > 1.35) {
        return false;
      }
    } else if (!step.doorId) {
      // Flat corridor/room edge must have unobstructed capsule clearance (prevents wall-corner clipping)
      const clear = collision.isSegmentClear(
        prevX,
        prevZ,
        step.pos.x,
        step.pos.z,
        (prevY + step.pos.y) * 0.5,
        radius,
        height,
      );
      if (!clear) {
        return false;
      }
    }

    prevX = step.pos.x;
    prevY = step.pos.y;
    prevZ = step.pos.z;
  }

  return true;
}
