import * as THREE from 'three';
import { CharacterDef } from '../../types/game';
import { createPSXMaterial } from './PSXMaterial';

export interface CharacterRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
}

export type CharacterAnimPose =
  | 'idle'
  | 'walk'
  | 'run'
  | 'talk'
  | 'listen'
  | 'door_check'
  | 'knock'
  | 'phone_wait'
  | 'wave'
  | 'dead';

/**
 * Animates a CharacterRig organically without stiff robotic looping.
 */
export function animateCharacterRig(
  rig: CharacterRig,
  pose: CharacterAnimPose,
  elapsed: number,
  phaseOffset: number,
): void {
  const t = elapsed + phaseOffset;

  if (pose === 'dead') {
    rig.torso.position.y = THREE.MathUtils.lerp(rig.torso.position.y, -0.76, 0.18);
    rig.torso.rotation.x = THREE.MathUtils.lerp(rig.torso.rotation.x, Math.PI * 0.48, 0.18);
    rig.leftLeg.rotation.x = -0.15;
    rig.rightLeg.rotation.x = 0.12;
    rig.leftArm.rotation.x = -0.35;
    rig.rightArm.rotation.x = 0.25;
    rig.head.rotation.y = 0.2;
    return;
  }

  if (pose === 'walk' || pose === 'run') {
    const freq = pose === 'run' ? 11.2 : 6.4;
    const amp = pose === 'run' ? 0.72 : 0.45;
    const stride = Math.sin(t * freq);
    const bounce = Math.abs(Math.cos(t * freq)) * (pose === 'run' ? 0.05 : 0.024);

    rig.leftLeg.rotation.x = stride * amp;
    rig.rightLeg.rotation.x = -stride * amp;
    rig.leftArm.rotation.x = -stride * amp * 0.75;
    rig.rightArm.rotation.x = stride * amp * 0.75;
    rig.leftArm.rotation.z = 0.06;
    rig.rightArm.rotation.z = -0.06;
    rig.torso.position.y = bounce;
    rig.torso.rotation.x = pose === 'run' ? 0.16 : 0.04;
    rig.torso.rotation.y = stride * 0.05;
    rig.head.rotation.y = -stride * 0.04;
    rig.head.rotation.x = pose === 'run' ? -0.08 : 0.02;
    return;
  }

  // Smooth neutral stance with organic breathing / weight shifting
  rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, 0, 0.15);
  rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, 0, 0.15);
  rig.torso.position.y = Math.sin(t * 2.1) * 0.012;
  rig.torso.rotation.x = THREE.MathUtils.lerp(rig.torso.rotation.x, 0, 0.12);

  if (pose === 'talk') {
    const gesture = Math.sin(t * 4.5) * 0.18 + Math.sin(t * 2.3) * 0.08;
    rig.rightArm.rotation.x = -0.42 + gesture;
    rig.rightArm.rotation.z = -0.15;
    rig.leftArm.rotation.x = -0.15 + Math.cos(t * 3.1) * 0.08;
    rig.leftArm.rotation.z = 0.08;
    rig.head.rotation.y = Math.sin(t * 2.4) * 0.12;
    rig.head.rotation.x = Math.sin(t * 4.8) * 0.05;
    rig.torso.rotation.y = Math.sin(t * 1.9) * 0.04;
  } else if (pose === 'knock') {
    const tap = Math.sin(t * 15.0) * 0.24;
    rig.rightArm.rotation.x = -1.15 + tap;
    rig.rightArm.rotation.z = -0.1;
    rig.leftArm.rotation.x = -0.15;
    rig.leftArm.rotation.z = 0.06;
    rig.head.rotation.y = Math.sin(t * 2.0) * 0.08;
    rig.head.rotation.x = 0.04;
    rig.torso.rotation.x = 0.1;
  } else if (pose === 'phone_wait') {
    rig.rightArm.rotation.x = -1.65;
    rig.rightArm.rotation.z = -0.35;
    rig.leftArm.rotation.x = -0.22 + Math.sin(t * 1.5) * 0.05;
    rig.leftArm.rotation.z = 0.08;
    rig.head.rotation.y = Math.sin(t * 1.1) * 0.18;
    rig.head.rotation.z = -0.12;
    rig.torso.rotation.y = Math.sin(t * 0.8) * 0.06;
  } else if (pose === 'wave') {
    rig.rightArm.rotation.x = -2.2 + Math.sin(t * 7.5) * 0.25;
    rig.rightArm.rotation.z = -0.45;
    rig.leftArm.rotation.x = -0.08;
    rig.head.rotation.y = 0;
    rig.head.rotation.x = Math.sin(t * 4.0) * 0.08;
  } else if (pose === 'listen') {
    rig.leftArm.rotation.x = -0.1;
    rig.rightArm.rotation.x = -0.12;
    rig.head.rotation.y = Math.sin(t * 1.6) * 0.35;
    rig.head.rotation.z = 0.14;
    rig.torso.rotation.x = 0.08;
  } else if (pose === 'door_check') {
    const reach = 0.55 + Math.sin(t * 9) * 0.12;
    rig.rightArm.rotation.x = -reach;
    rig.rightArm.rotation.z = -0.05;
    rig.leftArm.rotation.x = -0.08;
    rig.head.rotation.y = Math.sin(t * 2.5) * 0.15;
    rig.torso.rotation.x = 0.12;
  } else {
    // Organic idle weight shift & subtle look
    rig.leftArm.rotation.x = Math.sin(t * 1.3) * 0.04;
    rig.rightArm.rotation.x = -Math.sin(t * 1.3) * 0.04;
    rig.leftArm.rotation.z = 0.05;
    rig.rightArm.rotation.z = -0.05;
    rig.head.rotation.y = Math.sin(t * 0.85) * 0.11;
    rig.head.rotation.x = Math.sin(t * 1.7) * 0.03;
    rig.head.rotation.z = 0;
    rig.torso.rotation.y = Math.sin(t * 0.7) * 0.03;
  }
}

/**
 * 1990s Turkish Sedan Car (Semih's car in the parking lot) - Multi-part procedural Group
 */
export function buildSedanCar(): THREE.Group {
  const car = new THREE.Group();
  const paintMat = createPSXMaterial({ color: 0x3b4952, roughness: 0.45, metalness: 0.35 });
  const trimMat = createPSXMaterial({ color: 0x161719, roughness: 0.85, metalness: 0.1 });
  const glassMat = createPSXMaterial({ color: 0x101820, roughness: 0.15, metalness: 0.4 });
  const chromeMat = createPSXMaterial({ color: 0x9aa0a6, roughness: 0.25, metalness: 0.85 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c2,
    emissive: 0xffd27d,
    emissiveIntensity: 1.5,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0x8f1818,
    emissive: 0xaa1a1a,
    emissiveIntensity: 1.0,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 4.3), paintMat);
  body.position.set(0, 0.56, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  car.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.62, 2.15), paintMat);
  cabin.position.set(0, 1.2, 0.15);
  cabin.castShadow = true;
  car.add(cabin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.46, 2.2), glassMat);
  windshield.position.set(0, 1.18, 0.15);
  car.add(windshield);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.18, 0.22), trimMat);
  frontBumper.position.set(0, 0.32, -2.18);
  car.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.18, 0.22), trimMat);
  rearBumper.position.set(0, 0.32, 2.18);
  car.add(rearBumper);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.24, 0.08), chromeMat);
  grille.position.set(0, 0.58, -2.16);
  car.add(grille);

  for (const sx of [-0.68, 0.68]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), headlightMat);
    hl.position.set(sx, 0.6, -2.15);
    car.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), tailMat);
    tl.position.set(sx, 0.62, 2.15);
    car.add(tl);
  }

  const beamL = new THREE.SpotLight(0xffe6b0, 3.0, 22, Math.PI / 5, 0.6, 1.5);
  beamL.position.set(0, 0.65, -2.2);
  const beamTarget = new THREE.Object3D();
  beamTarget.position.set(0, 0.2, -14);
  car.add(beamL);
  car.add(beamTarget);
  beamL.target = beamTarget;

  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.26, 8);
  hubGeo.rotateZ(Math.PI / 2);
  const wheelOffsets: [number, number][] = [
    [-0.92, -1.35],
    [0.92, -1.35],
    [-0.92, 1.35],
    [0.92, 1.35],
  ];
  for (const [wx, wz] of wheelOffsets) {
    const w = new THREE.Mesh(wheelGeo, trimMat);
    w.position.set(wx, 0.34, wz);
    car.add(w);
    const hub = new THREE.Mesh(hubGeo, chromeMat);
    hub.position.set(wx, 0.34, wz);
    car.add(hub);
  }

  return car;
}

/**
 * Multi-part articulated low-poly human character model with distinct silhouette,
 * hair style, accessories, and limb pivots stored in `root.userData.rig`.
 */
export function buildLowPolyCharacter(def: CharacterDef): THREE.Group {
  const root = new THREE.Group();
  const coatMat = createPSXMaterial({ color: def.coatColor, roughness: 0.85, metalness: 0.05 });
  const shirtMat = createPSXMaterial({ color: def.shirtColor, roughness: 0.78, metalness: 0.05 });
  const skinMat = createPSXMaterial({ color: def.skinColor, roughness: 0.65, metalness: 0.02 });
  const hairMat = createPSXMaterial({ color: def.hairColor, roughness: 0.9, metalness: 0.02 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.2 });
  const trouserMat = createPSXMaterial({ color: 0x1b1d22, roughness: 0.88, metalness: 0.05 });
  const shoeMat = createPSXMaterial({ color: 0x111010, roughness: 0.5, metalness: 0.15 });
  const metalMat = createPSXMaterial({ color: 0x7b8287, roughness: 0.35, metalness: 0.75 });

  const torsoPivot = new THREE.Group();
  root.add(torsoPivot);

  // Legs
  const buildLeg = (sx: number): THREE.Group => {
    const legGroup = new THREE.Group();
    legGroup.position.set(sx, 0.86, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.44, 7), trouserMat);
    thigh.position.y = -0.22;
    legGroup.add(thigh);
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.054, 0.4, 7), trouserMat);
    calf.position.y = -0.62;
    legGroup.add(calf);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.22), shoeMat);
    shoe.position.set(0, -0.82, 0.04);
    legGroup.add(shoe);
    root.add(legGroup);
    return legGroup;
  };
  const leftLeg = buildLeg(-0.13);
  const rightLeg = buildLeg(0.13);

  // Torso
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.22, 8), trouserMat);
  pelvis.position.y = 0.94;
  torsoPivot.add(pelvis);

  const torsoMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.54, 8), coatMat);
  torsoMesh.position.y = 1.28;
  torsoMesh.castShadow = true;
  torsoPivot.add(torsoMesh);

  const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.24), shirtMat);
  shirtV.position.set(0, 1.36, 0.09);
  torsoPivot.add(shirtV);

  // Accessories on torso
  if (def.accessory === 'scarf') {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.04, 5, 8),
      createPSXMaterial({ color: 0x6b2828, roughness: 0.92 }),
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.set(0, 1.54, 0.02);
    torsoPivot.add(scarf);
  } else if (def.accessory === 'camera') {
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.09), shoeMat);
    camBody.position.set(0, 1.32, 0.22);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), metalMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 1.32, 0.27);
    torsoPivot.add(camBody, lens);
  } else if (def.accessory === 'toolbelt') {
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.08, 8),
      createPSXMaterial({ color: 0x4d331d, roughness: 0.7 }),
    );
    belt.position.set(0, 1.02, 0);
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.08), metalMat);
    pouch.position.set(0.18, 1.0, 0.06);
    torsoPivot.add(belt, pouch);
  }

  // Arms
  const buildArm = (sx: number): THREE.Group => {
    const armGroup = new THREE.Group();
    armGroup.position.set(sx, 1.48, 0);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.32, 6), coatMat);
    upperArm.position.y = -0.16;
    armGroup.add(upperArm);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.28, 6), coatMat);
    forearm.position.set(0, -0.42, 0.04);
    forearm.rotation.x = -0.2;
    armGroup.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 5), skinMat);
    hand.position.set(0, -0.57, 0.08);
    armGroup.add(hand);
    torsoPivot.add(armGroup);
    return armGroup;
  };
  const leftArm = buildArm(-0.26);
  const rightArm = buildArm(0.26);

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 7), skinMat);
  neck.position.y = 1.58;
  torsoPivot.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.72;
  const cranium = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), skinMat);
  cranium.scale.set(0.88, 1.08, 0.95);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.16), skinMat);
  jaw.position.set(0, -0.07, 0.02);
  headGroup.add(jaw);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 4), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.01, 0.13);
  headGroup.add(nose);

  for (const ex of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 4), eyeMat);
    eye.position.set(ex, 0.02, 0.115);
    headGroup.add(eye);
  }

  // Distinct Hairstyles
  const hairStyle = def.hairStyle ?? 'short';
  if (hairStyle === 'balding') {
    const sideHair = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 8), hairMat);
    sideHair.position.set(0, 0.01, -0.02);
    headGroup.add(sideHair);
  } else if (hairStyle === 'ponytail') {
    const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.145, 0), hairMat);
    cap.position.set(0, 0.045, -0.02);
    cap.scale.set(0.95, 0.78, 0.98);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.025, 0.22, 6), hairMat);
    tail.position.set(0, -0.02, -0.15);
    tail.rotation.x = 0.35;
    headGroup.add(cap, tail);
  } else if (hairStyle === 'hood') {
    const hood = new THREE.Mesh(new THREE.DodecahedronGeometry(0.175, 0), coatMat);
    hood.position.set(0, 0.03, -0.04);
    hood.scale.set(0.98, 1.05, 1.05);
    headGroup.add(hood);
  } else if (hairStyle === 'messy') {
    const hair = new THREE.Mesh(new THREE.DodecahedronGeometry(0.155, 0), hairMat);
    hair.position.set(0, 0.06, -0.01);
    hair.scale.set(0.96, 0.8, 1.02);
    headGroup.add(hair);
  } else {
    const hair = new THREE.Mesh(new THREE.DodecahedronGeometry(0.145, 0), hairMat);
    hair.position.set(0, 0.045, -0.02);
    hair.scale.set(0.92, 0.7, 0.95);
    headGroup.add(hair);
  }

  // Head Accessories
  if (def.accessory === 'glasses') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.02), metalMat);
    frame.position.set(0, 0.022, 0.13);
    headGroup.add(frame);
  } else if (def.accessory === 'cap') {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.14, 0.08, 8), coatMat);
    crown.position.set(0, 0.11, -0.01);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.12), coatMat);
    visor.position.set(0, 0.08, 0.14);
    headGroup.add(crown, visor);
  }

  torsoPivot.add(headGroup);

  const wScale = def.widthScale ?? 1.0;
  const hScale = def.heightScale ?? 1.0;
  root.scale.set(wScale, hScale, wScale);

  const rig: CharacterRig = {
    root,
    torso: torsoPivot,
    head: headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
  };
  root.userData.rig = rig;
  return root;
}

export function buildRotaryPhone(): THREE.Group {
  const g = new THREE.Group();
  const baseMat = createPSXMaterial({ color: 0x1a191b, roughness: 0.35, metalness: 0.25 });
  const dialMat = createPSXMaterial({ color: 0xc2b8a3, roughness: 0.4, metalness: 0.1 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.26), baseMat);
  body.position.y = 0.06;
  g.add(body);

  const slope = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.16), baseMat);
  slope.position.set(0, 0.13, 0.03);
  slope.rotation.x = 0.35;
  g.add(slope);

  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 12), dialMat);
  dial.position.set(0, 0.165, 0.045);
  dial.rotation.x = 0.35;
  g.add(dial);

  const cradleL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.06), baseMat);
  cradleL.position.set(-0.07, 0.16, -0.06);
  g.add(cradleL);
  const cradleR = cradleL.clone();
  cradleR.position.x = 0.07;
  g.add(cradleR);

  const handset = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.055), baseMat);
  handset.position.set(0, 0.2, -0.06);
  g.add(handset);

  return g;
}

export function buildBoilerUnit(): THREE.Group {
  const g = new THREE.Group();
  const tankMat = createPSXMaterial({ color: 0x2c3234, roughness: 0.65, metalness: 0.72 });
  const rustMat = createPSXMaterial({ color: 0x5c3021, roughness: 0.85, metalness: 0.4 });
  const gaugeMat = new THREE.MeshStandardMaterial({
    color: 0xd8d3c4,
    emissive: 0x552211,
    emissiveIntensity: 0.5,
  });

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.3, 12), tankMat);
  tank.position.y = 1.25;
  tank.castShadow = true;
  g.add(tank);

  for (const ry of [0.5, 1.25, 2.0]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.1, 12), rustMat);
    band.position.y = ry;
    g.add(band);
  }

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 1.5, 8), rustMat);
  chimney.position.set(0, 2.8, -0.2);
  g.add(chimney);

  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 8), rustMat);
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(-1.3, 1.8, 0);
  g.add(pipe);

  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 10), gaugeMat);
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0, 1.55, 0.97);
  g.add(gauge);

  return g;
}

export function buildGeneratorUnit(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = createPSXMaterial({ color: 0x4b5c3b, roughness: 0.55, metalness: 0.55 });
  const frameMat = createPSXMaterial({ color: 0x1b1c1e, roughness: 0.7, metalness: 0.8 });
  const copperMat = createPSXMaterial({ color: 0x996136, roughness: 0.35, metalness: 0.85 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.18, 1.2), frameMat);
  base.position.y = 0.09;
  g.add(base);

  const engine = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 0.9), bodyMat);
  engine.position.y = 0.66;
  engine.castShadow = true;
  g.add(engine);

  const dynamo = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.65, 10), copperMat);
  dynamo.rotation.z = Math.PI / 2;
  dynamo.position.set(0.85, 0.62, 0);
  g.add(dynamo);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 8), frameMat);
  exhaust.position.set(-0.5, 1.55, 0.25);
  g.add(exhaust);

  return g;
}

export function buildDumpster(): THREE.Group {
  const g = new THREE.Group();
  const binMat = createPSXMaterial({ color: 0x223b2c, roughness: 0.78, metalness: 0.35 });
  const lidMat = createPSXMaterial({ color: 0x171819, roughness: 0.85, metalness: 0.15 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 1.35), binMat);
  body.position.y = 0.68;
  body.castShadow = true;
  g.add(body);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.1, 1.45), binMat);
  rim.position.y = 1.25;
  g.add(rim);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 1.38), lidMat);
  lid.position.set(0, 1.34, -0.1);
  lid.rotation.x = -0.18;
  g.add(lid);

  for (const wx of [-0.8, 0.8]) {
    for (const wz of [-0.5, 0.5]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 8), lidMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.1, wz);
      g.add(wheel);
    }
  }

  return g;
}

export function buildPineTree(): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = createPSXMaterial({ color: 0x2d1f16, roughness: 0.95, metalness: 0 });
  const needleMat = createPSXMaterial({ color: 0x132419, roughness: 0.9, metalness: 0 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.0, 6), trunkMat);
  trunk.position.y = 1.5;
  g.add(trunk);

  const cones: [number, number, number][] = [
    [2.6, 1.8, 2.8],
    [4.1, 1.4, 2.5],
    [5.4, 0.95, 2.1],
  ];
  for (const [y, r, h] of cones) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), needleMat);
    c.position.y = y;
    g.add(c);
  }
  return g;
}
