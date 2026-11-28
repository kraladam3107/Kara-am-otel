import * as THREE from 'three';
import { SurfaceType } from '../audio/SoundEngine';

export interface AABBCollider {
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  active: boolean;
}

export interface FloorZone {
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  baseY: number;
  surface: SurfaceType;
  indoors: boolean;
  // Optional ramp slope
  rampAxis?: 'x' | 'z';
  rampStart?: number;
  rampEnd?: number;
  rampYStart?: number;
  rampYEnd?: number;
}

export class CollisionSystem {
  private colliders: AABBCollider[] = [];
  private floorZones: FloorZone[] = [];

  public addCollider(c: Omit<AABBCollider, 'active'>, active = true): AABBCollider {
    const item: AABBCollider = { ...c, active };
    this.colliders.push(item);
    return item;
  }

  public addBoxCollider(
    id: string,
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    active = true,
  ): AABBCollider {
    return this.addCollider(
      {
        id,
        minX: cx - sx / 2,
        maxX: cx + sx / 2,
        minY: cy - sy / 2,
        maxY: cy + sy / 2,
        minZ: cz - sz / 2,
        maxZ: cz + sz / 2,
      },
      active,
    );
  }

  public addFloorZone(zone: FloorZone): void {
    this.floorZones.push(zone);
  }

  public getZoneInfoAt(x: number, y: number, z: number): {
    floorY: number;
    areaName: string;
    surface: SurfaceType;
    indoors: boolean;
  } {
    let bestZone: FloorZone | null = null;
    let bestFloorY = 0;
    let bestDiff = Infinity;
    let bestIsRamp = false;

    for (const zItem of this.floorZones) {
      if (x >= zItem.minX && x <= zItem.maxX && z >= zItem.minZ && z <= zItem.maxZ) {
        let fy = zItem.baseY;
        const isRamp = Boolean(
          zItem.rampAxis &&
            zItem.rampStart !== undefined &&
            zItem.rampEnd !== undefined &&
            zItem.rampYStart !== undefined &&
            zItem.rampYEnd !== undefined,
        );
        if (isRamp) {
          const coord = zItem.rampAxis === 'x' ? x : z;
          const t = THREE.MathUtils.clamp(
            (coord - zItem.rampStart!) / (zItem.rampEnd! - zItem.rampStart!),
            0,
            1,
          );
          fy = THREE.MathUtils.lerp(zItem.rampYStart!, zItem.rampYEnd!, t);
        }
        const diff = Math.abs(y - fy);
        if (diff >= 2.2) continue;

        const winsOverFlat = isRamp && !bestIsRamp && diff < 1.15;
        const comparableCloser = isRamp === bestIsRamp && diff < bestDiff;
        const flatBeatsFarRamp = !isRamp && bestIsRamp && bestDiff >= 1.15 && diff < bestDiff;

        if (!bestZone || winsOverFlat || comparableCloser || flatBeatsFarRamp) {
          bestDiff = diff;
          bestFloorY = fy;
          bestZone = zItem;
          bestIsRamp = isRamp;
        }
      }
    }

    if (bestZone) {
      return {
        floorY: bestFloorY,
        areaName: bestZone.name,
        surface: bestZone.surface,
        indoors: bestZone.indoors,
      };
    }

    return {
      floorY: 0,
      areaName: 'Otel Çevresi',
      surface: 'asphalt',
      indoors: false,
    };
  }

  /**
   * Resolves horizontal circle-vs-AABB collision with wall sliding.
   */
  public resolveHorizontal(
    pos: THREE.Vector3,
    radius: number,
    playerHeight: number,
  ): void {
    this.resolveHorizontalWithHit(pos, radius, playerHeight);
  }

  /**
   * Resolves horizontal circle-vs-AABB collision and reports contact + push normal.
   */
  public resolveHorizontalWithHit(
    pos: THREE.Vector3,
    radius: number,
    playerHeight: number,
  ): { collided: boolean; normalX: number; normalZ: number } {
    const feetY = pos.y + 0.35;
    const headY = pos.y + playerHeight;

    let collided = false;
    let sumNx = 0;
    let sumNz = 0;

    // Outer forest fence perimeter clamp
    if (pos.x < -30) {
      pos.x = -30;
      collided = true;
      sumNx += 1;
    } else if (pos.x > 30) {
      pos.x = 30;
      collided = true;
      sumNx -= 1;
    }
    if (pos.z < -35) {
      pos.z = -35;
      collided = true;
      sumNz += 1;
    } else if (pos.z > 36) {
      pos.z = 36;
      collided = true;
      sumNz -= 1;
    }

    for (let pass = 0; pass < 2; pass++) {
      for (const c of this.colliders) {
        if (!c.active) continue;
        if (headY <= c.minY || feetY >= c.maxY) continue;

        const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          collided = true;
          if (distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            const nx = dx / dist;
            const nz = dz / dist;
            pos.x += nx * push;
            pos.z += nz * push;
            sumNx += nx;
            sumNz += nz;
          } else {
            // Inside box fallback: push along shallowest axis
            const leftPen = Math.abs(pos.x - c.minX);
            const rightPen = Math.abs(c.maxX - pos.x);
            const frontPen = Math.abs(c.maxZ - pos.z);
            const backPen = Math.abs(pos.z - c.minZ);
            const minPen = Math.min(leftPen, rightPen, frontPen, backPen);
            if (minPen === leftPen) {
              pos.x = c.minX - radius;
              sumNx -= 1;
            } else if (minPen === rightPen) {
              pos.x = c.maxX + radius;
              sumNx += 1;
            } else if (minPen === backPen) {
              pos.z = c.minZ - radius;
              sumNz -= 1;
            } else {
              pos.z = c.maxZ + radius;
              sumNz += 1;
            }
          }
        }
      }
    }

    const nLen = Math.hypot(sumNx, sumNz);
    return {
      collided,
      normalX: nLen > 0.001 ? sumNx / nLen : 0,
      normalZ: nLen > 0.001 ? sumNz / nLen : 0,
    };
  }

  /**
   * Checks whether a horizontal swept circle (radius) along segment (fromX, fromZ) -> (toX, toZ)
   * at floor elevation `baseY` is unobstructed by walls, closed doors, or furniture colliders.
   */
  public isSegmentClear(
    fromX: number,
    fromZ: number,
    toX: number,
    toZ: number,
    baseY: number,
    radius = 0.28,
    height = 1.72,
  ): boolean {
    const feetY = baseY + 0.38;
    const headY = baseY + height;
    const dx = toX - fromX;
    const dz = toZ - fromZ;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return true;

    const steps = Math.max(2, Math.ceil(len / 0.32));
    const rSq = radius * radius;

    for (const c of this.colliders) {
      if (!c.active) continue;
      if (headY <= c.minY || feetY >= c.maxY) continue;

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const px = fromX + dx * t;
        const pz = fromZ + dz * t;
        const cx = THREE.MathUtils.clamp(px, c.minX, c.maxX);
        const cz = THREE.MathUtils.clamp(pz, c.minZ, c.maxZ);
        const ox = px - cx;
        const oz = pz - cz;
        if (ox * ox + oz * oz < rSq) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Fast slab-method ray/segment intersection against active wall and closed-door AABBs.
   * Returns true if `from` has unobstructed line-of-sight to `to`.
   */
  public hasLineOfSight(from: THREE.Vector3, to: THREE.Vector3): boolean {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = to.z - from.z;

    for (const c of this.colliders) {
      if (!c.active) continue;
      // Ignore very low furniture (counters/tables < 1.15m tall) so crouch behind furniture works properly
      if (c.maxY - c.minY < 1.25 && c.maxY < 1.35) continue;

      let tmin = 0.02;
      let tmax = 0.98;

      const axes: [number, number, number, number][] = [
        [from.x, dx, c.minX, c.maxX],
        [from.y, dy, c.minY, c.maxY],
        [from.z, dz, c.minZ, c.maxZ],
      ];

      let hit = true;
      for (const [orig, dir, minB, maxB] of axes) {
        if (Math.abs(dir) < 1e-6) {
          if (orig < minB || orig > maxB) {
            hit = false;
            break;
          }
        } else {
          let t1 = (minB - orig) / dir;
          let t2 = (maxB - orig) / dir;
          if (t1 > t2) {
            const tmp = t1;
            t1 = t2;
            t2 = tmp;
          }
          tmin = Math.max(tmin, t1);
          tmax = Math.min(tmax, t2);
          if (tmin > tmax) {
            hit = false;
            break;
          }
        }
      }
      if (hit) return false;
    }
    return true;
  }

  /**
   * Raycasts horizontally from `origin` along unit `(dirX, dirZ)` up to `maxDist`.
   * Returns closest obstacle hit distance and horizontal outward normal, or null if clear.
   */
  public raycastHorizontal(
    originX: number,
    originY: number,
    originZ: number,
    dirX: number,
    dirZ: number,
    maxDist: number,
    actorHeight = 1.72,
  ): { distance: number; normalX: number; normalZ: number; colliderId: string } | null {
    const feetY = originY + 0.36;
    const headY = originY + actorHeight;

    let closestT = maxDist;
    let bestNx = 0;
    let bestNz = 0;
    let bestId = '';
    let hitAny = false;

    for (const c of this.colliders) {
      if (!c.active) continue;
      if (headY <= c.minY || feetY >= c.maxY) continue;

      let tmin = 0;
      let tmax = closestT;
      let nx = 0;
      let nz = 0;

      // X slab
      if (Math.abs(dirX) < 1e-6) {
        if (originX < c.minX || originX > c.maxX) continue;
      } else {
        let t1 = (c.minX - originX) / dirX;
        let t2 = (c.maxX - originX) / dirX;
        let hitNx = dirX > 0 ? -1 : 1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        if (t1 > tmin) {
          tmin = t1;
          nx = hitNx;
          nz = 0;
        }
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }

      // Z slab
      if (Math.abs(dirZ) < 1e-6) {
        if (originZ < c.minZ || originZ > c.maxZ) continue;
      } else {
        let t1 = (c.minZ - originZ) / dirZ;
        let t2 = (c.maxZ - originZ) / dirZ;
        let hitNz = dirZ > 0 ? -1 : 1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        if (t1 > tmin) {
          tmin = t1;
          nx = 0;
          nz = hitNz;
        }
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }

      if (tmin >= 0 && tmin < closestT) {
        closestT = tmin;
        bestNx = nx;
        bestNz = nz;
        bestId = c.id;
        hitAny = true;
      }
    }

    return hitAny
      ? { distance: closestT, normalX: bestNx, normalZ: bestNz, colliderId: bestId }
      : null;
  }
}
