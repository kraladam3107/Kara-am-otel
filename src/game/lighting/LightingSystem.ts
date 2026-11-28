import * as THREE from 'three';
import { SoundEngine } from '../audio/SoundEngine';

interface FlickerLight {
  id?: string;
  light: THREE.PointLight;
  fixtureMat: THREE.MeshStandardMaterial;
  baseIntensity: number;
  seed: number;
  zone: 'main' | 'north' | 'basement' | 'exterior' | 'reception' | 'corridor_bulb' | 'emergency';
}

export class LightingSystem {
  private scene: THREE.Scene;
  private flickerLights: FlickerLight[] = [];
  private flashlight: THREE.SpotLight;
  private flashlightTarget: THREE.Object3D;
  private moonlight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private lightningFlash = 0;
  private lightningCooldown = 9;
  private northPowerOn = false;
  private receptionLightsOn = true;
  private corridorBulbFixed = false;
  private emergencyLightsOn = false;
  private basementRedLights: THREE.PointLight[] = [];

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, isSoftwareGl: boolean) {
    this.scene = scene;

    // Horizon fog matched to stormy night sky
    scene.background = new THREE.Color(0x06080d);
    scene.fog = new THREE.FogExp2(0x06080d, 0.048);

    // Cool/Warm Hemisphere fill (never flat white ambient alone)
    this.hemiLight = new THREE.HemisphereLight(0x28364d, 0x16120e, 0.42);
    scene.add(this.hemiLight);

    // Cold Moonlight Directional Key Light (with shadows on GPU)
    this.moonlight = new THREE.DirectionalLight(0x7c93b8, 0.75);
    this.moonlight.position.set(-18, 28, 22);
    this.moonlight.castShadow = !isSoftwareGl;
    this.moonlight.shadow.mapSize.set(1024, 1024);
    this.moonlight.shadow.camera.near = 2;
    this.moonlight.shadow.camera.far = 75;
    const d = 28;
    this.moonlight.shadow.camera.left = -d;
    this.moonlight.shadow.camera.right = d;
    this.moonlight.shadow.camera.top = d;
    this.moonlight.shadow.camera.bottom = -d;
    this.moonlight.shadow.bias = -0.0005;
    this.moonlight.shadow.normalBias = 0.02;
    scene.add(this.moonlight);

    // Player Flashlight attached to camera
    this.flashlight = new THREE.SpotLight(0xffe9c4, 3.8, 24, Math.PI / 5.2, 0.45, 1.4);
    this.flashlight.castShadow = !isSoftwareGl;
    this.flashlight.shadow.mapSize.set(512, 512);
    this.flashlight.shadow.bias = -0.0004;
    this.flashlightTarget = new THREE.Object3D();
    this.flashlightTarget.position.set(0, 0, -5);
    camera.add(this.flashlight);
    camera.add(this.flashlightTarget);
    this.flashlight.position.set(0.18, -0.14, 0.05);
    this.flashlight.target = this.flashlightTarget;
  }

  public addCeilingLight(
    x: number,
    y: number,
    z: number,
    color: number,
    intensity: number,
    distance: number,
    zone: FlickerLight['zone'] = 'main',
    isRedEmergency = false,
    hideFixture = false,
  ): void {
    const light = new THREE.PointLight(color, intensity, distance, 1.7);
    light.position.set(x, y - 0.18, z);
    this.scene.add(light);

    const fixtureMat = new THREE.MeshStandardMaterial({
      color: 0x222422,
      emissive: color,
      emissiveIntensity: intensity > 0 ? 1.1 : 0,
      roughness: 0.4,
      metalness: 0.2,
    });
    if (!hideFixture) {
      const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.24), fixtureMat);
      fixture.position.set(x, y - 0.04, z);
      this.scene.add(fixture);
    }

    if (isRedEmergency) {
      this.basementRedLights.push(light);
    }

    this.flickerLights.push({
      light,
      fixtureMat,
      baseIntensity: intensity,
      seed: Math.random() * 100,
      zone,
    });
  }

  public addDeskLamp(
    x: number,
    y: number,
    z: number,
    color = 0xffc67d,
    intensity = 1.25,
    zone: FlickerLight['zone'] = 'main',
  ): void {
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1a, roughness: 0.5, metalness: 0.55 });
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0xd8b279,
      emissive: color,
      emissiveIntensity: 0.9,
      roughness: 0.6,
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 8), baseMat);
    base.position.set(x, y + 0.02, z);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.24, 6), baseMat);
    stem.position.set(x, y + 0.14, z);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 8, 1, true), shadeMat);
    shade.position.set(x, y + 0.28, z);
    this.scene.add(base, stem, shade);

    const light = new THREE.PointLight(color, intensity, 6.2, 1.8);
    light.position.set(x, y + 0.26, z);
    this.scene.add(light);

    this.flickerLights.push({
      light,
      fixtureMat: shadeMat,
      baseIntensity: intensity,
      seed: Math.random() * 100,
      zone,
    });
  }

  public getBrightnessAt(pos: THREE.Vector3, flashlightOn: boolean): number {
    let lightSum = flashlightOn ? 0.38 : 0.12;
    if (pos.z > 8.2 || pos.z < -23.5) {
      lightSum += 0.28; // moonlight outdoors
    }
    for (const fl of this.flickerLights) {
      if (fl.light.intensity <= 0.08) continue;
      if (Math.abs(fl.light.position.y - pos.y) > 3.6) continue;
      const dist = fl.light.position.distanceTo(pos);
      const maxD = Math.max(4, fl.light.distance);
      if (dist < maxD) {
        lightSum += (1 - dist / maxD) * Math.min(1, fl.light.intensity * 0.48);
      }
    }
    return THREE.MathUtils.clamp(lightSum, 0.22, 1.2);
  }

  public setNorthPower(on: boolean): void {
    this.northPowerOn = on;
  }

  public setReceptionLights(on: boolean): void {
    this.receptionLightsOn = on;
  }

  public setCorridorBulbFixed(fixed: boolean): void {
    this.corridorBulbFixed = fixed;
  }

  public setEmergencyLights(on: boolean): void {
    this.emergencyLightsOn = on;
  }

  public update(
    dt: number,
    elapsed: number,
    flashlightOn: boolean,
    battery: number,
    tension: number,
    sound: SoundEngine,
    isIndoors: boolean,
    menuShowcase = false,
  ): void {
    // Flashlight beam & low-battery/horror flicker
    if (!flashlightOn || battery <= 0) {
      this.flashlight.intensity = 0;
    } else {
      let beam = 3.8 * (0.45 + 0.55 * (battery / 100));
      if (tension > 0.65 && Math.sin(elapsed * 37) > 0.82) {
        beam *= 0.2;
      }
      this.flashlight.intensity = beam;
    }

    this.hemiLight.intensity = menuShowcase ? 0.86 : 0.42;

    // Lightning outside
    this.lightningCooldown -= dt;
    if (this.lightningCooldown <= 0) {
      this.lightningCooldown = 12 + Math.random() * 18;
      this.lightningFlash = 1.0;
      sound.playThunder();
    }
    const baseMoon = menuShowcase ? 1.32 : 0.75;
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.2);
      const flashVal = this.lightningFlash > 0.55 ? 3.5 : this.lightningFlash * 1.6;
      this.moonlight.intensity = baseMoon + flashVal;
      this.moonlight.color.setHex(0xb8d0ff);
    } else {
      this.moonlight.intensity = baseMoon;
      this.moonlight.color.setHex(0x7c93b8);
    }

    // Fog density slightly tighter indoors for atmospheric depth, lighter on menu showcase
    const fog = this.scene.fog as THREE.FogExp2;
    if (fog) {
      fog.density = menuShowcase ? 0.019 : isIndoors ? 0.052 : 0.042;
    }

    // Fluorescent flicker & zone states
    for (const fl of this.flickerLights) {
      if (fl.zone === 'north' && !this.northPowerOn) {
        fl.light.intensity = 0;
        fl.fixtureMat.emissiveIntensity = 0.03;
        continue;
      }
      if (fl.zone === 'reception' && !this.receptionLightsOn) {
        fl.light.intensity = 0.08;
        fl.fixtureMat.emissiveIntensity = 0.04;
        continue;
      }
      if (fl.zone === 'corridor_bulb' && !this.corridorBulbFixed) {
        const sputter = Math.sin(elapsed * 29) > 0.88 ? 0.35 : 0.04;
        fl.light.intensity = fl.baseIntensity * sputter;
        fl.fixtureMat.emissiveIntensity = sputter;
        continue;
      }
      if (fl.zone === 'emergency') {
        if (!this.emergencyLightsOn) {
          fl.light.intensity = 0;
          fl.fixtureMat.emissiveIntensity = 0.03;
        } else {
          const pulse = 0.8 + Math.sin(elapsed * 5 + fl.seed) * 0.2;
          fl.light.intensity = fl.baseIntensity * pulse;
          fl.fixtureMat.emissiveIntensity = 1.25 * pulse;
        }
        continue;
      }

      const n = Math.sin(elapsed * 19 + fl.seed) * Math.sin(elapsed * 43 + fl.seed * 1.7);
      let mult = 1.0;
      if (fl.zone === 'north' || fl.zone === 'basement') {
        mult = n > 0.72 ? 0.25 : 0.92 + n * 0.08;
      } else if (tension > 0.55 && n > 0.85) {
        mult = 0.35;
      }
      fl.light.intensity = fl.baseIntensity * mult;
      fl.fixtureMat.emissiveIntensity = mult * 1.15;
    }
  }
}
