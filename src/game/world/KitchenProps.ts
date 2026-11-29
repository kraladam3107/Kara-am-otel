import * as THREE from 'three';
import { createPSXMaterial } from './PSXMaterial';

export interface InteractiveFridgeModel {
  root: THREE.Group;
  doorPivot: THREE.Group;
  interiorLight: THREE.PointLight;
  interiorGlowMat: THREE.MeshStandardMaterial;
  cheeseItem: THREE.Group;
  meatItem: THREE.Group;
  veggieItem: THREE.Group;
  dessertItem: THREE.Group;
  waterItem: THREE.Group;
}

export interface InteractiveStoveModel {
  root: THREE.Group;
  soupBurnerMat: THREE.MeshStandardMaterial;
  coffeeBurnerMat: THREE.MeshStandardMaterial;
  soupPotGroup: THREE.Group;
  soupLiquid: THREE.Mesh;
  cezveGroup: THREE.Group;
  cezveCoffee: THREE.Mesh;
}

export interface CuttingBoardStationModel {
  root: THREE.Group;
  boardMesh: THREE.Group;
  knifePickupMesh: THREE.Group;
  plateStackMesh: THREE.Group;
  bottomBread: THREE.Mesh;
  cheeseLayer: THREE.Mesh;
  meatLayer: THREE.Mesh;
  veggieLayer: THREE.Group;
  topBread: THREE.Mesh;
  slicedLeft: THREE.Group;
  slicedRight: THREE.Group;
  saladPile: THREE.Group;
}

export interface ToasterGrillModel {
  root: THREE.Group;
  lidPivot: THREE.Group;
  redLedMat: THREE.MeshStandardMaterial;
  greenLedMat: THREE.MeshStandardMaterial;
  rawBreadMesh: THREE.Mesh;
  toastedMesh: THREE.Mesh;
}

export interface KettleStationModel {
  dockRoot: THREE.Group;
  kettleGroup: THREE.Group;
  kettleLedMat: THREE.MeshStandardMaterial;
  kettleWaterMat: THREE.MeshStandardMaterial;
}

export interface TeaStationModel {
  caddyRoot: THREE.Group;
  cupsRackMesh: THREE.Group;
  teaBoxMesh: THREE.Group;
  coffeeBoxMesh: THREE.Group;
  cupSpotRoot: THREE.Group;
  cupGlassGroup: THREE.Group;
  cupTeaBag: THREE.Mesh;
  cupLiquid: THREE.Mesh;
  cupLiquidMat: THREE.MeshStandardMaterial;
}

export interface ServingTrayStationModel {
  root: THREE.Group;
  dishSlots: Record<string, THREE.Group>;
  drinkSlots: Record<string, THREE.Group>;
}

export function buildInteractiveFridge(steelMat: THREE.Material): InteractiveFridgeModel {
  const root = new THREE.Group();
  const innerMat = createPSXMaterial({ color: 0xbac2c4, roughness: 0.55, metalness: 0.1 });
  const darkMat = createPSXMaterial({ color: 0x262b2d, roughness: 0.75, metalness: 0.3 });
  const wireMat = createPSXMaterial({ color: 0x7e8588, roughness: 0.35, metalness: 0.8 });

  // Outer shell walls (open front toward +X)
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.08, 1.18), steelMat);
  back.position.set(-0.48, 1.04, 0);
  const left = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.08, 0.08), steelMat);
  left.position.set(0, 1.04, -0.55);
  const right = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.08, 0.08), steelMat);
  right.position.set(0, 1.04, 0.55);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 1.18), steelMat);
  top.position.set(0, 2.01, 0);
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.22, 1.18), darkMat);
  bottom.position.set(0, 0.11, 0);
  const innerBack = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.72, 1.02), innerMat);
  innerBack.position.set(-0.41, 1.08, 0);
  root.add(back, left, right, top, bottom, innerBack);

  // 3 Interior shelves (y = 0.52, 1.02, 1.50)
  for (const sy of [0.52, 1.02, 1.50]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.03, 1.0), wireMat);
    shelf.position.set(-0.02, sy, 0);
    root.add(shelf);
  }

  // Interior cold lamp
  const interiorGlowMat = new THREE.MeshStandardMaterial({
    color: 0xd4f0ff,
    emissive: 0xaadfff,
    emissiveIntensity: 0,
    roughness: 0.3,
  });
  const lampStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.45), interiorGlowMat);
  lampStrip.position.set(0.15, 1.91, 0);
  root.add(lampStrip);

  const interiorLight = new THREE.PointLight(0xbbe6ff, 0, 3.2, 2.0);
  interiorLight.position.set(0.28, 1.65, 0);
  root.add(interiorLight);

  // Hinged door pivot at (+0.52, 0, +0.55)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.52, 0, 0.55);

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.04, 1.12), steelMat);
  doorPanel.position.set(0, 1.04, -0.55);
  const seal = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.96, 1.06), darkMat);
  seal.position.set(-0.04, 1.04, -0.55);
  const chromeMat = createPSXMaterial({ color: 0xc2c8cb, roughness: 0.2, metalness: 0.9 });
  const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.04), chromeMat);
  handleBar.position.set(0.06, 1.15, -0.96);
  const vent = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.88), darkMat);
  vent.position.set(0.045, 0.15, -0.55);
  const magnetNote = new THREE.Mesh(
    new THREE.BoxGeometry(0.015, 0.18, 0.14),
    createPSXMaterial({ color: 0xd6c99e, roughness: 0.9 }),
  );
  magnetNote.position.set(0.045, 1.56, -0.45);
  doorPivot.add(doorPanel, seal, handleBar, vent, magnetNote);
  root.add(doorPivot);

  // Visible cold ingredients on interior shelves
  const cheeseItem = new THREE.Group();
  cheeseItem.position.set(0.02, 1.035, -0.24);
  const cheeseMat = createPSXMaterial({ color: 0xe3b848, roughness: 0.72 });
  const cheeseWedge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 3), cheeseMat);
  cheeseWedge.position.y = 0.045;
  cheeseWedge.rotation.y = 0.4;
  cheeseItem.add(cheeseWedge);
  root.add(cheeseItem);

  const meatItem = new THREE.Group();
  meatItem.position.set(0.04, 1.035, 0.22);
  const meatMat = createPSXMaterial({ color: 0x993e38, roughness: 0.78 });
  const wrapMat = createPSXMaterial({ color: 0xd8d2c0, roughness: 0.85 });
  const trayM = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.18), wrapMat);
  trayM.position.y = 0.013;
  const meatSlab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.13), meatMat);
  meatSlab.position.y = 0.05;
  meatItem.add(trayM, meatSlab);
  root.add(meatItem);

  const veggieItem = new THREE.Group();
  veggieItem.position.set(0.02, 0.535, 0.0);
  const crateMat = createPSXMaterial({ color: 0x5c4228, roughness: 0.88 });
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.44), crateMat);
  crate.position.y = 0.04;
  const tomMat = createPSXMaterial({ color: 0xb82824, roughness: 0.6 });
  const leafMat = createPSXMaterial({ color: 0x3b7a32, roughness: 0.8 });
  for (const tz of [-0.11, 0.0]) {
    const tom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0), tomMat);
    tom.position.set(0.02, 0.11, tz);
    veggieItem.add(tom);
  }
  const lettuce = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), leafMat);
  lettuce.position.set(-0.02, 0.12, 0.12);
  veggieItem.add(crate, lettuce);
  root.add(veggieItem);

  const dessertItem = new THREE.Group();
  dessertItem.position.set(0.04, 1.515, -0.22);
  const bowlMat = createPSXMaterial({ color: 0x8c5032, roughness: 0.68 });
  const pudMat = createPSXMaterial({ color: 0xe6dcc2, roughness: 0.58 });
  const bowlD = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.065, 0.08, 8), bowlMat);
  bowlD.position.y = 0.04;
  const pudTop = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 8), pudMat);
  pudTop.position.y = 0.082;
  dessertItem.add(bowlD, pudTop);
  root.add(dessertItem);

  const waterItem = new THREE.Group();
  waterItem.position.set(0.02, 1.515, 0.22);
  const glassMat = createPSXMaterial({ color: 0x7cb8cc, roughness: 0.18, metalness: 0.2 });
  const capMat = createPSXMaterial({ color: 0x204d78, roughness: 0.45 });
  for (const wz of [-0.08, 0.08]) {
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.21, 7), glassMat);
    bBody.position.set(0, 0.105, wz);
    const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.036, 0.06, 7), glassMat);
    bNeck.position.set(0, 0.23, wz);
    const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.022, 6), capMat);
    bCap.position.set(0, 0.27, wz);
    waterItem.add(bBody, bNeck, bCap);
  }
  root.add(waterItem);

  return {
    root,
    doorPivot,
    interiorLight,
    interiorGlowMat,
    cheeseItem,
    meatItem,
    veggieItem,
    dessertItem,
    waterItem,
  };
}

export function buildInteractiveStove(steelMat: THREE.Material): InteractiveStoveModel {
  const root = new THREE.Group();
  const darkIron = createPSXMaterial({ color: 0x1e2124, roughness: 0.8, metalness: 0.4 });
  const brassMat = createPSXMaterial({ color: 0x99653a, roughness: 0.42, metalness: 0.72 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.92, 1.24), steelMat);
  body.position.set(0, 0.46, 0);
  const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.96), darkIron);
  ovenDoor.position.set(0.535, 0.38, 0);
  const ovenHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.76), steelMat);
  ovenHandle.position.set(0.57, 0.62, 0);
  const backSplash = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 1.24), steelMat);
  backSplash.position.set(-0.49, 1.08, 0);
  root.add(body, ovenDoor, ovenHandle, backSplash);

  // Control knobs
  for (let i = -2; i <= 2; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 6), darkIron);
    knob.rotation.z = Math.PI / 2;
    knob.position.set(0.54, 0.82, i * 0.2);
    root.add(knob);
  }

  // 4 burner grates
  const burnerSpots: [number, number][] = [
    [0.2, -0.32],
    [0.2, 0.32],
    [-0.22, -0.32],
    [-0.22, 0.32],
  ];
  for (const [bx, bz] of burnerSpots) {
    const grate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.025, 8), darkIron);
    grate.position.set(bx, 0.932, bz);
    root.add(grate);
  }

  // Active glowing burner rings for Soup (front-left z=-0.32) & Cezve (front-right z=+0.32)
  const soupBurnerMat = new THREE.MeshStandardMaterial({
    color: 0x3b1812,
    emissive: 0xff5a1f,
    emissiveIntensity: 0,
    roughness: 0.4,
  });
  const soupRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 5, 10), soupBurnerMat);
  soupRing.rotation.x = Math.PI / 2;
  soupRing.position.set(0.2, 0.946, -0.32);
  root.add(soupRing);

  const coffeeBurnerMat = new THREE.MeshStandardMaterial({
    color: 0x3b1812,
    emissive: 0xff5a1f,
    emissiveIntensity: 0,
    roughness: 0.4,
  });
  const coffeeRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 5, 10), coffeeBurnerMat);
  coffeeRing.rotation.x = Math.PI / 2;
  coffeeRing.position.set(0.2, 0.946, 0.32);
  root.add(coffeeRing);

  // Soup pot on front-left burner
  const soupPotGroup = new THREE.Group();
  soupPotGroup.position.set(0.2, 0.948, -0.32);
  const potWall = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.21, 10), steelMat);
  potWall.position.y = 0.105;
  const soupLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.175, 0.02, 10),
    createPSXMaterial({ color: 0xc97428, roughness: 0.35 }),
  );
  soupLiquid.position.y = 0.17;
  const ladleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 5), steelMat);
  ladleStem.position.set(0.06, 0.22, 0.04);
  ladleStem.rotation.z = -0.35;
  for (const hz of [-0.19, 0.19]) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 0.06), darkIron);
    h.position.set(0, 0.16, hz);
    soupPotGroup.add(h);
  }
  soupPotGroup.add(potWall, soupLiquid, ladleStem);
  root.add(soupPotGroup);

  // Turkish Coffee Cezve on front-right burner
  const cezveGroup = new THREE.Group();
  cezveGroup.position.set(0.2, 0.948, 0.32);
  const cezveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.13, 8), brassMat);
  cezveBody.position.y = 0.065;
  const cezveHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.018, 0.024),
    createPSXMaterial({ color: 0x2a1810, roughness: 0.8 }),
  );
  cezveHandle.position.set(0.14, 0.115, 0);
  cezveHandle.rotation.z = 0.2;
  const cezveCoffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.062, 0.015, 8),
    createPSXMaterial({ color: 0x3b2416, roughness: 0.45 }),
  );
  cezveCoffee.position.y = 0.105;
  cezveCoffee.visible = false;
  cezveGroup.add(cezveBody, cezveHandle, cezveCoffee);
  root.add(cezveGroup);

  return {
    root,
    soupBurnerMat,
    coffeeBurnerMat,
    soupPotGroup,
    soupLiquid,
    cezveGroup,
    cezveCoffee,
  };
}

export function buildBreadAndSnackStation(woodMat: THREE.Material): {
  root: THREE.Group;
  breadMesh: THREE.Group;
  snackMesh: THREE.Group;
} {
  const root = new THREE.Group();
  const breadCrust = createPSXMaterial({ color: 0xa6743d, roughness: 0.88 });
  const breadCrumb = createPSXMaterial({ color: 0xdccaa1, roughness: 0.92 });
  const glassMat = createPSXMaterial({ color: 0x9eb8b2, roughness: 0.25, metalness: 0.15 });
  const snackCol = createPSXMaterial({ color: 0xb88644, roughness: 0.82 });

  // Bread box + visible loaf
  const breadMesh = new THREE.Group();
  breadMesh.position.set(0, 0, 0.16);
  const boxBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.44), woodMat);
  boxBase.position.y = 0.04;
  const boxBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.44), woodMat);
  boxBack.position.set(-0.17, 0.14, 0);
  const boxHood = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.44), woodMat);
  boxHood.position.set(-0.07, 0.24, 0);
  const loaf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.26), breadCrust);
  loaf.position.set(0.04, 0.12, 0);
  const slice = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.095, 0.25), breadCrumb);
  slice.position.set(0.16, 0.12, 0);
  breadMesh.add(boxBase, boxBack, boxHood, loaf, slice);
  root.add(breadMesh);

  // Dry snack jar
  const snackMesh = new THREE.Group();
  snackMesh.position.set(-0.08, 0, -0.24);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 8), glassMat);
  jar.position.y = 0.11;
  const nuts = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.15, 8), snackCol);
  nuts.position.y = 0.085;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.035, 8), woodMat);
  lid.position.y = 0.23;
  snackMesh.add(jar, nuts, lid);
  root.add(snackMesh);

  return { root, breadMesh, snackMesh };
}

export function buildCuttingBoardStation(
  woodMat: THREE.Material,
  metalMat: THREE.Material,
): CuttingBoardStationModel {
  const root = new THREE.Group();
  const boardWood = createPSXMaterial({ color: 0x7c5734, roughness: 0.85 });
  const ceramicMat = createPSXMaterial({ color: 0xd9d4c5, roughness: 0.45 });
  const breadCrust = createPSXMaterial({ color: 0xa87842, roughness: 0.88 });
  const cheeseMat = createPSXMaterial({ color: 0xe3b848, roughness: 0.68 });
  const meatMat = createPSXMaterial({ color: 0x993e38, roughness: 0.78 });
  const tomMat = createPSXMaterial({ color: 0xc22a24, roughness: 0.58 });
  const greenMat = createPSXMaterial({ color: 0x3b7a32, roughness: 0.82 });

  // Cutting board
  const boardMesh = new THREE.Group();
  const boardSlab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.036, 0.62), boardWood);
  boardSlab.position.y = 0.018;
  boardMesh.add(boardSlab);

  // Layered sandwich preview on board
  const bottomBread = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.026, 0.22), breadCrust);
  bottomBread.position.set(0, 0.049, 0);
  bottomBread.visible = false;

  const cheeseLayer = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.2), cheeseMat);
  cheeseLayer.position.set(0, 0.071, 0);
  cheeseLayer.visible = false;

  const meatLayer = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.2), meatMat);
  meatLayer.position.set(0, 0.089, 0);
  meatLayer.visible = false;

  const veggieLayer = new THREE.Group();
  veggieLayer.position.set(0, 0.105, 0);
  const lettuceLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.22), greenMat);
  const tom1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.014, 7), tomMat);
  tom1.position.set(-0.04, 0.01, -0.04);
  const tom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.014, 7), tomMat);
  tom2.position.set(0.04, 0.01, 0.04);
  veggieLayer.add(lettuceLeaf, tom1, tom2);
  veggieLayer.visible = false;

  const topBread = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.026, 0.22), breadCrust);
  topBread.position.set(0, 0.128, 0);
  topBread.visible = false;

  // Sliced halves preview (shown after knife cut!)
  const slicedLeft = new THREE.Group();
  slicedLeft.position.set(-0.06, 0.036, -0.06);
  const halfL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.085, 0.22), breadCrust);
  halfL.position.y = 0.042;
  const fillL = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.035, 0.21), cheeseMat);
  fillL.position.y = 0.042;
  slicedLeft.add(halfL, fillL);
  slicedLeft.rotation.y = 0.12;
  slicedLeft.visible = false;

  const slicedRight = new THREE.Group();
  slicedRight.position.set(0.07, 0.036, 0.06);
  const halfR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.085, 0.22), breadCrust);
  halfR.position.y = 0.042;
  const fillR = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.035, 0.21), tomMat);
  fillR.position.y = 0.042;
  slicedRight.add(halfR, fillR);
  slicedRight.rotation.y = -0.1;
  slicedRight.visible = false;

  // Chopped salad pile
  const saladPile = new THREE.Group();
  saladPile.position.set(0, 0.04, 0);
  for (let i = 0; i < 4; i++) {
    const chunk = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.045, 0),
      i % 2 === 0 ? greenMat : tomMat,
    );
    chunk.position.set(((i % 2) - 0.5) * 0.1, 0.03, (Math.floor(i / 2) - 0.5) * 0.1);
    saladPile.add(chunk);
  }
  saladPile.visible = false;

  boardMesh.add(
    bottomBread,
    cheeseLayer,
    meatLayer,
    veggieLayer,
    topBread,
    slicedLeft,
    slicedRight,
    saladPile,
  );
  root.add(boardMesh);

  // Removable Kitchen Knife resting beside cutting board
  const knifePickupMesh = new THREE.Group();
  knifePickupMesh.position.set(0.04, 0.015, 0.44);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.045), metalMat);
  blade.position.x = -0.05;
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.032), woodMat);
  handle.position.x = 0.12;
  knifePickupMesh.add(blade, handle);
  root.add(knifePickupMesh);

  // Clean ceramic plates stack north of cutting board
  const plateStackMesh = new THREE.Group();
  plateStackMesh.position.set(-0.02, 0, -0.58);
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.022, 10), ceramicMat);
    p.position.y = 0.011 + i * 0.024;
    plateStackMesh.add(p);
  }
  root.add(plateStackMesh);

  return {
    root,
    boardMesh,
    knifePickupMesh,
    plateStackMesh,
    bottomBread,
    cheeseLayer,
    meatLayer,
    veggieLayer,
    topBread,
    slicedLeft,
    slicedRight,
    saladPile,
  };
}

export function buildToasterGrill(metalMat: THREE.Material): ToasterGrillModel {
  const root = new THREE.Group();
  const darkIron = createPSXMaterial({ color: 0x26292c, roughness: 0.65, metalness: 0.5 });
  const bakelite = createPSXMaterial({ color: 0x1a1715, roughness: 0.85 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.36), metalMat);
  base.position.y = 0.035;
  const plateLower = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.28), darkIron);
  plateLower.position.set(0.02, 0.078, 0);
  root.add(base, plateLower);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(-0.15, 0.09, 0);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.36), metalMat);
  lid.position.set(0.15, 0.025, 0);
  const lidHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.22), bakelite);
  lidHandle.position.set(0.35, 0.02, 0);
  lidPivot.add(lid, lidHandle);
  lidPivot.rotation.z = 0.62; // Start open
  root.add(lidPivot);

  const redLedMat = new THREE.MeshStandardMaterial({ color: 0x441111, emissive: 0xcc2222, emissiveIntensity: 0.1 });
  const greenLedMat = new THREE.MeshStandardMaterial({ color: 0x153a18, emissive: 0x35c245, emissiveIntensity: 0.1 });
  const redLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), redLedMat);
  redLed.position.set(0.17, 0.04, -0.1);
  const greenLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), greenLedMat);
  greenLed.position.set(0.17, 0.04, -0.05);
  root.add(redLed, greenLed);

  const rawBreadMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.04, 0.2),
    createPSXMaterial({ color: 0xd9c598, roughness: 0.88 }),
  );
  rawBreadMesh.position.set(0.02, 0.105, 0);
  rawBreadMesh.visible = false;

  const toastedMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.032, 0.2),
    createPSXMaterial({ color: 0x9e6328, roughness: 0.78 }),
  );
  toastedMesh.position.set(0.02, 0.102, 0);
  toastedMesh.visible = false;
  root.add(rawBreadMesh, toastedMesh);

  return { root, lidPivot, redLedMat, greenLedMat, rawBreadMesh, toastedMesh };
}

export function buildKettleStation(metalMat: THREE.Material): KettleStationModel {
  const dockRoot = new THREE.Group();
  const darkPlastic = createPSXMaterial({ color: 0x1d1f21, roughness: 0.72 });

  // Heating dock
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.03, 10), darkPlastic);
  basePlate.position.y = 0.015;
  const kettleLedMat = new THREE.MeshStandardMaterial({
    color: 0x4a1414,
    emissive: 0xe63522,
    emissiveIntensity: 0,
  });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.016, 0.024), kettleLedMat);
  led.position.set(-0.11, 0.025, 0);
  dockRoot.add(basePlate, led);

  // Removable Kettle
  const kettleGroup = new THREE.Group();
  kettleGroup.position.set(0, 0.03, 0);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.22, 10), metalMat);
  body.position.y = 0.11;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.095, 0.025, 10), darkPlastic);
  lid.position.y = 0.23;
  const spout = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.06), metalMat);
  spout.position.set(0, 0.18, 0.11);
  spout.rotation.x = 0.45;
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, 0.05), darkPlastic);
  handle.position.set(0, 0.13, -0.125);
  const kettleWaterMat = new THREE.MeshStandardMaterial({
    color: 0x628ea6,
    emissive: 0x3b6882,
    emissiveIntensity: 0.1,
    roughness: 0.2,
  });
  const waterGauge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.015), kettleWaterMat);
  waterGauge.position.set(-0.1, 0.12, 0);
  kettleGroup.add(body, lid, spout, handle, waterGauge);
  dockRoot.add(kettleGroup);

  return { dockRoot, kettleGroup, kettleLedMat, kettleWaterMat };
}

export function buildTeaStation(woodMat: THREE.Material): TeaStationModel {
  const caddyRoot = new THREE.Group();
  const ceramicMat = createPSXMaterial({ color: 0xdcd6c4, roughness: 0.45 });
  const glassMat = createPSXMaterial({ color: 0xb7d4db, roughness: 0.18, metalness: 0.15 });
  const teaTinMat = createPSXMaterial({ color: 0x821e1b, roughness: 0.6 });
  const coffeeTinMat = createPSXMaterial({ color: 0x4b2e1e, roughness: 0.65 });

  // Clean glasses/cups rack
  const cupsRackMesh = new THREE.Group();
  cupsRackMesh.position.set(-0.08, 0, -0.2);
  const trayBase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.28), woodMat);
  trayBase.position.y = 0.012;
  cupsRackMesh.add(trayBase);
  for (const [cx, cz] of [
    [-0.06, -0.07],
    [0.06, -0.07],
    [-0.06, 0.07],
    [0.06, 0.07],
  ]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.03, 0.095, 8), glassMat);
    c.position.set(cx, 0.07, cz);
    cupsRackMesh.add(c);
  }
  caddyRoot.add(cupsRackMesh);

  // Rize Çay Tin
  const teaBoxMesh = new THREE.Group();
  teaBoxMesh.position.set(-0.08, 0, 0.14);
  const teaCan = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.14), teaTinMat);
  teaCan.position.y = 0.08;
  const teaLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.146, 0.025, 0.146),
    createPSXMaterial({ color: 0xc29e4c, roughness: 0.4 }),
  );
  teaLid.position.y = 0.165;
  teaBoxMesh.add(teaCan, teaLid);
  caddyRoot.add(teaBoxMesh);

  // Türk Kahvesi Tin
  const coffeeBoxMesh = new THREE.Group();
  coffeeBoxMesh.position.set(-0.08, 0, 0.34);
  const cCan = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.15, 8), coffeeTinMat);
  cCan.position.y = 0.075;
  const cLid = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.022, 8), woodMat);
  cLid.position.y = 0.158;
  coffeeBoxMesh.add(cCan, cLid);
  caddyRoot.add(coffeeBoxMesh);

  // Cup Preparation Spot on Island
  const cupSpotRoot = new THREE.Group();
  const spotPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.008, 10),
    createPSXMaterial({ color: 0x3b2c20, roughness: 0.85 }),
  );
  spotPad.position.y = 0.004;
  cupSpotRoot.add(spotPad);

  const cupGlassGroup = new THREE.Group();
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.045, 0.015, 10), ceramicMat);
  saucer.position.y = 0.014;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.095, 8), glassMat);
  glass.position.y = 0.068;
  cupGlassGroup.add(saucer, glass);
  cupGlassGroup.visible = false;

  const cupTeaBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.04, 0.028),
    createPSXMaterial({ color: 0x3b2618, roughness: 0.9 }),
  );
  cupTeaBag.position.y = 0.05;
  cupTeaBag.visible = false;

  const cupLiquidMat = new THREE.MeshStandardMaterial({
    color: 0xb88644,
    roughness: 0.25,
    metalness: 0.05,
  });
  const cupLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.029, 0.065, 8), cupLiquidMat);
  cupLiquid.position.y = 0.06;
  cupLiquid.visible = false;

  cupGlassGroup.add(cupTeaBag, cupLiquid);
  cupSpotRoot.add(cupGlassGroup);

  return {
    caddyRoot,
    cupsRackMesh,
    teaBoxMesh,
    coffeeBoxMesh,
    cupSpotRoot,
    cupGlassGroup,
    cupTeaBag,
    cupLiquid,
    cupLiquidMat,
  };
}

export function buildServingTrayStation(
  woodMat: THREE.Material,
  metalMat: THREE.Material,
): ServingTrayStationModel {
  const root = new THREE.Group();
  const trayWood = createPSXMaterial({ color: 0x3a2416, roughness: 0.72 });
  const ceramicMat = createPSXMaterial({ color: 0xd9d4c5, roughness: 0.45 });
  const brassMat = createPSXMaterial({ color: 0xb59148, roughness: 0.35, metalness: 0.8 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.62), trayWood);
  base.position.y = 0.0125;
  root.add(base);
  for (const [rx, rz, rw, rd] of [
    [-0.23, 0, 0.02, 0.62],
    [0.23, 0, 0.02, 0.62],
    [0, -0.3, 0.48, 0.02],
    [0, 0.3, 0.48, 0.02],
  ]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.045, rd), brassMat);
    rim.position.set(rx, 0.025, rz);
    root.add(rim);
  }

  // Left slot: Dishes (z = -0.12)
  const dishSlots: Record<string, THREE.Group> = {};
  const makePlateDish = (id: string, buildTop: (g: THREE.Group) => void) => {
    const g = new THREE.Group();
    g.position.set(0, 0.025, -0.12);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.11, 0.022, 10), ceramicMat);
    plate.position.y = 0.011;
    g.add(plate);
    buildTop(g);
    g.visible = false;
    dishSlots[id] = g;
    root.add(g);
  };

  makePlateDish('sandvic', (g) => {
    const bread = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.055, 0.16),
      createPSXMaterial({ color: 0xb5864c, roughness: 0.85 }),
    );
    bread.position.y = 0.048;
    const cheese = new THREE.Mesh(
      new THREE.BoxGeometry(0.165, 0.016, 0.165),
      createPSXMaterial({ color: 0xe3b848, roughness: 0.7 }),
    );
    cheese.position.y = 0.048;
    const tom = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.014, 0.14),
      createPSXMaterial({ color: 0xb82824, roughness: 0.6 }),
    );
    tom.position.y = 0.062;
    g.add(bread, cheese, tom);
  });

  makePlateDish('tost', (g) => {
    const toast = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.036, 0.15),
      createPSXMaterial({ color: 0x9e6328, roughness: 0.78 }),
    );
    toast.position.y = 0.04;
    const melted = new THREE.Mesh(
      new THREE.BoxGeometry(0.155, 0.014, 0.155),
      createPSXMaterial({ color: 0xe3b848, roughness: 0.55 }),
    );
    melted.position.y = 0.04;
    g.add(toast, melted);
  });

  makePlateDish('corba', (g) => {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.08, 10), ceramicMat);
    bowl.position.y = 0.06;
    const soup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.015, 10),
      createPSXMaterial({ color: 0xc97428, roughness: 0.35 }),
    );
    soup.position.y = 0.092;
    g.add(bowl, soup);
  });

  makePlateDish('tatli', (g) => {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.065, 0.075, 8),
      createPSXMaterial({ color: 0x8c5032, roughness: 0.65 }),
    );
    cup.position.y = 0.056;
    const pud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.02, 8),
      createPSXMaterial({ color: 0xe6dcc2, roughness: 0.5 }),
    );
    pud.position.y = 0.09;
    g.add(cup, pud);
  });

  makePlateDish('salata', (g) => {
    const greens = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.08, 0),
      createPSXMaterial({ color: 0x3b7a32, roughness: 0.85 }),
    );
    greens.position.y = 0.065;
    const tom = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.04, 0),
      createPSXMaterial({ color: 0xc22a24, roughness: 0.6 }),
    );
    tom.position.set(0.04, 0.08, 0.03);
    g.add(greens, tom);
  });

  makePlateDish('atistirmalik', (g) => {
    const crackers = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.03, 0.13),
      createPSXMaterial({ color: 0xb88644, roughness: 0.82 }),
    );
    crackers.position.y = 0.036;
    g.add(crackers);
  });

  // Right slot: Drinks (z = +0.16)
  const drinkSlots: Record<string, THREE.Group> = {};
  const makeDrink = (id: string, buildFn: (g: THREE.Group) => void) => {
    const g = new THREE.Group();
    g.position.set(0.02, 0.025, 0.16);
    buildFn(g);
    g.visible = false;
    drinkSlots[id] = g;
    root.add(g);
  };

  makeDrink('cay', (g) => {
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.045, 0.015, 10), ceramicMat);
    saucer.position.y = 0.008;
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.032, 0.095, 8),
      createPSXMaterial({ color: 0x7c1d18, roughness: 0.2 }),
    );
    glass.position.y = 0.06;
    g.add(saucer, glass);
  });

  makeDrink('kahve', (g) => {
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.045, 0.015, 10), ceramicMat);
    saucer.position.y = 0.008;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.065, 8), ceramicMat);
    cup.position.y = 0.048;
    const cof = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.012, 8),
      createPSXMaterial({ color: 0x2c1b10, roughness: 0.4 }),
    );
    cof.position.y = 0.075;
    g.add(saucer, cup, cof);
  });

  makeDrink('su', (g) => {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.045, 0.21, 7),
      createPSXMaterial({ color: 0x7cb8cc, roughness: 0.18 }),
    );
    bottle.position.y = 0.105;
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.022, 6),
      createPSXMaterial({ color: 0x204d78, roughness: 0.45 }),
    );
    cap.position.y = 0.22;
    g.add(bottle, cap);
  });

  // Unused param lint guard if woodMat/metalMat used lightly
  void woodMat;
  void metalMat;

  return { root, dishSlots, drinkSlots };
}

export function buildWasteBowl(metalMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.11, 10), metalMat);
  bowl.position.y = 0.055;
  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.09, 0.09, 10),
    createPSXMaterial({ color: 0x262624, roughness: 0.9 }),
  );
  inner.position.y = 0.068;
  g.add(bowl, inner);
  return g;
}

export interface SteamParticle {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  origin: THREE.Vector3;
}

export class SteamParticlePool {
  private particles: SteamParticle[] = [];
  private mat: THREE.MeshStandardMaterial;

  constructor(scene: THREE.Scene, count = 18) {
    this.mat = new THREE.MeshStandardMaterial({
      color: 0xd9e0e3,
      roughness: 1,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const geo = new THREE.DodecahedronGeometry(0.038, 0);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, this.mat);
      m.visible = false;
      scene.add(m);
      this.particles.push({
        mesh: m,
        life: 0,
        maxLife: 0.9,
        origin: new THREE.Vector3(),
      });
    }
  }

  public emit(originX: number, originY: number, originZ: number): void {
    const slot = this.particles.find((p) => !p.mesh.visible);
    if (!slot) return;
    slot.origin.set(
      originX + (Math.random() - 0.5) * 0.06,
      originY,
      originZ + (Math.random() - 0.5) * 0.06,
    );
    slot.mesh.position.copy(slot.origin);
    slot.mesh.scale.setScalar(0.6);
    slot.mesh.visible = true;
    slot.life = 0;
    slot.maxLife = 0.75 + Math.random() * 0.35;
  }

  public update(dt: number): void {
    for (const p of this.particles) {
      if (!p.mesh.visible) continue;
      p.life += dt;
      const t = p.life / p.maxLife;
      if (t >= 1) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.position.y = p.origin.y + t * 0.42;
      p.mesh.position.x = p.origin.x + Math.sin(p.life * 6.5) * 0.025;
      p.mesh.scale.setScalar(0.6 + t * 1.15);
    }
  }
}
