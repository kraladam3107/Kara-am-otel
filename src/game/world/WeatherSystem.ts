import * as THREE from 'three';

export class WeatherSystem {
  private rainPoints: THREE.Points;
  private mistPoints: THREE.Points;
  private positions: Float32Array;
  private mistPositions: Float32Array;
  private count = 780;
  private mistCount = 110;

  constructor(scene: THREE.Scene) {
    // Wind-driven rain particles
    const geo = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.count * 3);
    for (let i = 0; i < this.count; i++) {
      this.positions[i * 3] = (Math.random() - 0.5) * 36;
      this.positions[i * 3 + 1] = Math.random() * 16;
      this.positions[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x90a8c4,
      size: 0.095,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.frustumCulled = false;
    scene.add(this.rainPoints);

    // Low forest ground mist wisps outside
    const mistGeo = new THREE.BufferGeometry();
    this.mistPositions = new Float32Array(this.mistCount * 3);
    for (let i = 0; i < this.mistCount; i++) {
      this.mistPositions[i * 3] = (Math.random() - 0.5) * 52;
      this.mistPositions[i * 3 + 1] = 0.4 + Math.random() * 1.8;
      this.mistPositions[i * 3 + 2] = (Math.random() - 0.5) * 56;
    }
    mistGeo.setAttribute('position', new THREE.BufferAttribute(this.mistPositions, 3));
    const mistMat = new THREE.PointsMaterial({
      color: 0x5c6d7d,
      size: 1.85,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    this.mistPoints = new THREE.Points(mistGeo, mistMat);
    this.mistPoints.frustumCulled = false;
    scene.add(this.mistPoints);
  }

  public update(dt: number, playerPos: THREE.Vector3, isIndoors: boolean): void {
    this.rainPoints.visible = !isIndoors;
    this.mistPoints.visible = !isIndoors;
    if (isIndoors) return;

    this.rainPoints.position.set(playerPos.x, 0, playerPos.z);

    for (let i = 0; i < this.count; i++) {
      const idx = i * 3;
      this.positions[idx + 1] -= dt * 21;
      this.positions[idx] -= dt * 2.4;
      if (this.positions[idx + 1] < 0) {
        this.positions[idx + 1] = 14 + Math.random() * 3;
        this.positions[idx] = (Math.random() - 0.5) * 36;
      }
    }
    const attr = this.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    attr.needsUpdate = true;

    for (let i = 0; i < this.mistCount; i++) {
      const idx = i * 3;
      this.mistPositions[idx] += dt * 0.45;
      if (this.mistPositions[idx] > 26) this.mistPositions[idx] = -26;
    }
    const mAttr = this.mistPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    mAttr.needsUpdate = true;
  }

  public dispose(): void {
    this.rainPoints.geometry.dispose();
    (this.rainPoints.material as THREE.Material).dispose();
    this.mistPoints.geometry.dispose();
    (this.mistPoints.material as THREE.Material).dispose();
  }
}
