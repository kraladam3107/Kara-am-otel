import * as THREE from 'three';
import { createPSXMaterial } from './PSXMaterial';
import { HotelTextureLibrary } from './Textures';

/**
 * Composite 3-12 part procedural PSX furniture & environmental prop builders.
 * Every prop is grounded cleanly at y = 0 in local space unless noted.
 */

export function buildArmchair(fabricColor = 0x522224, woodMat?: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const frameMat = woodMat ?? createPSXMaterial({ color: 0x2d1c13, roughness: 0.72 });
  const fabricMat = createPSXMaterial({ color: fabricColor, roughness: 0.92, metalness: 0.02 });

  // 4 corner wooden legs
  for (const lx of [-0.38, 0.38]) {
    for (const lz of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), frameMat);
      leg.position.set(lx, 0.08, lz);
      g.add(leg);
    }
  }
  // Base apron & cushion
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.88), fabricMat);
  base.position.set(0, 0.27, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.72), fabricMat);
  cushion.position.set(0, 0.44, 0.04);
  g.add(cushion);

  // Backrest & curved top rail
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.18), fabricMat);
  back.position.set(0, 0.64, -0.35);
  back.castShadow = true;
  g.add(back);

  // Armrests with wood cap
  for (const ax of [-0.4, 0.4]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.84), fabricMat);
    arm.position.set(ax, 0.5, -0.01);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.86), frameMat);
    cap.position.set(ax, 0.67, -0.01);
    g.add(arm, cap);
  }
  return g;
}

export function buildCoffeeTable(woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const brassMat = createPSXMaterial({ color: 0x99793d, roughness: 0.35, metalness: 0.8 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.82), woodMat);
  top.position.y = 0.52;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.62), woodMat);
  shelf.position.y = 0.18;
  g.add(shelf);

  for (const lx of [-0.55, 0.55]) {
    for (const lz of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), woodMat);
      leg.position.set(lx, 0.25, lz);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.09), brassMat);
      foot.position.set(lx, 0.025, lz);
      g.add(leg, foot);
    }
  }
  return g;
}

export function buildChandelier(): THREE.Group {
  const g = new THREE.Group();
  const ironMat = createPSXMaterial({ color: 0x1e1d1b, roughness: 0.45, metalness: 0.8 });
  const brassMat = createPSXMaterial({ color: 0xb08b44, roughness: 0.35, metalness: 0.82 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffebc2,
    emissive: 0xffb85c,
    emissiveIntensity: 1.25,
    roughness: 0.3,
  });

  // Hanging chain/rod downward from y=0 (ceiling mount)
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.08, 8), brassMat);
  canopy.position.y = -0.04;
  g.add(canopy);

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 6), ironMat);
  rod.position.y = -0.7;
  g.add(rod);

  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 6, 12), ironMat);
  wheel.rotation.x = Math.PI / 2;
  wheel.position.y = -1.35;
  g.add(wheel);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bx = Math.cos(a) * 0.68;
    const bz = Math.sin(a) * 0.68;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 0.025), brassMat);
    spoke.position.set(bx * 0.5, -1.35, bz * 0.5);
    spoke.rotation.y = -a;
    g.add(spoke);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.07, 6), brassMat);
    cup.position.set(bx, -1.29, bz);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), bulbMat);
    bulb.position.set(bx, -1.2, bz);
    g.add(cup, bulb);
  }
  return g;
}

export function buildWallSconce(emissiveColor = 0xffbd70, lit = true): THREE.Group {
  const g = new THREE.Group();
  const brassMat = createPSXMaterial({ color: 0x8c6d36, roughness: 0.38, metalness: 0.78 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe6dac1,
    emissive: emissiveColor,
    emissiveIntensity: lit ? 0.95 : 0.04,
    roughness: 0.5,
  });

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.04), brassMat);
  g.add(plate);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.14), brassMat);
  arm.position.set(0, -0.02, 0.07);
  g.add(arm);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.15, 7), glassMat);
  shade.position.set(0, 0.08, 0.13);
  g.add(shade);
  return g;
}

export function buildExitSign(): THREE.Group {
  const g = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.18, 0.09),
    createPSXMaterial({ color: 0x1a1c1d, roughness: 0.6, metalness: 0.4 }),
  );
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.12, 0.02),
    new THREE.MeshStandardMaterial({
      color: 0x1b5c34,
      emissive: 0x229944,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  face.position.z = 0.045;
  const faceBack = face.clone();
  faceBack.position.z = -0.045;
  g.add(housing, face, faceBack);
  return g;
}

export function buildReceptionKeyRack(woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const brassMat = createPSXMaterial({ color: 0xc29c46, roughness: 0.35, metalness: 0.85 });
  const darkMat = createPSXMaterial({ color: 0x1a130e, roughness: 0.8 });

  const board = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 0.08), woodMat);
  g.add(board);

  // 4 rows x 4 pigeonholes + hanging room key tags
  for (let r = 0; r < 2; r++) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.18), darkMat);
    shelf.position.set(0, 0.12 - r * 0.45, 0.06);
    g.add(shelf);
    for (let c = 0; c < 5; c++) {
      const x = -0.62 + c * 0.31;
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.07), brassMat);
      hook.position.set(x, 0.3 - r * 0.45, 0.06);
      g.add(hook);
      // Leave slot 4 empty or tilted for Room 17 mystery
      if (!(r === 1 && c === 4)) {
        const tag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.02), brassMat);
        tag.position.set(x, 0.21 - r * 0.45, 0.08);
        g.add(tag);
      }
    }
  }
  return g;
}

export function buildDesktopComputer(): THREE.Group {
  const g = new THREE.Group();
  const beigeMat = createPSXMaterial({ color: 0x9c9684, roughness: 0.7 });
  const darkMat = createPSXMaterial({ color: 0x1c1e1d, roughness: 0.6 });
  const crtMat = new THREE.MeshStandardMaterial({
    color: 0x1a2c24,
    emissive: 0x2c664a,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  // Desk tower / base unit
  const desktopCase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.44), beigeMat);
  desktopCase.position.y = 0.065;
  g.add(desktopCase);

  // CRT casing + flared back + glowing screen
  const crtShell = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.32), beigeMat);
  crtShell.position.set(0, 0.31, -0.02);
  const crtBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.18), beigeMat);
  crtBack.position.set(0, 0.3, -0.22);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.27, 0.03), crtMat);
  screen.position.set(0, 0.31, 0.14);
  g.add(crtShell, crtBack, screen);

  // Keyboard & mouse
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.15), darkMat);
  kb.position.set(0, 0.015, 0.32);
  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.1), beigeMat);
  mouse.position.set(0.32, 0.015, 0.32);
  g.add(kb, mouse);
  return g;
}

export function buildWallClock(textures: HotelTextureLibrary): THREE.Group {
  const g = new THREE.Group();
  const woodMat = createPSXMaterial({ color: 0x2b1b12, roughness: 0.7 });
  const faceMat = createPSXMaterial({ map: textures.clockFace, roughness: 0.5 });

  const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 14), woodMat);
  frame.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 14), faceMat);
  face.rotation.x = Math.PI / 2;
  face.position.z = 0.005;
  g.add(frame, face);
  return g;
}

export function buildFramedArt(tex: THREE.CanvasTexture, w = 1.25, h = 0.9): THREE.Group {
  const g = new THREE.Group();
  const frameMat = createPSXMaterial({ color: 0x382315, roughness: 0.6 });
  const canvasMat = createPSXMaterial({ map: tex, roughness: 0.7 });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), frameMat);
  const canvas = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, h - 0.12, 0.07), canvasMat);
  g.add(frame, canvas);
  return g;
}

export function buildPottedPlant(): THREE.Group {
  const g = new THREE.Group();
  const potMat = createPSXMaterial({ color: 0x6b3a24, roughness: 0.85 });
  const soilMat = createPSXMaterial({ color: 0x241912, roughness: 0.95 });
  const leafMat = createPSXMaterial({ color: 0x203b22, roughness: 0.82 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.38, 8), potMat);
  pot.position.y = 0.19;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 8), soilMat);
  soil.position.y = 0.37;
  g.add(pot, soil);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 5), leafMat);
    leaf.position.set(Math.cos(a) * 0.12, 0.56 + (i % 2) * 0.08, Math.sin(a) * 0.12);
    leaf.rotation.z = -Math.cos(a) * 0.48;
    leaf.rotation.x = Math.sin(a) * 0.48;
    g.add(leaf);
  }
  return g;
}

export function buildCurtainedWindow(
  textures: HotelTextureLibrary,
  w = 2.1,
  h = 1.45,
  withCurtains = true,
): THREE.Group {
  const g = new THREE.Group();
  const frameMat = createPSXMaterial({ map: textures.woodDark, roughness: 0.65 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x162433,
    emissive: 0x102030,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.45,
  });

  const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.32), glassMat);
  g.add(glass);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.07, 0.42), frameMat);
  sill.position.y = -h / 2 - 0.02;
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.08, 0.4), frameMat);
  topFrame.position.y = h / 2 + 0.02;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.06, 0.36), frameMat);
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.06, 0.36), frameMat);
  g.add(sill, topFrame, hBar, vBar);

  if (withCurtains) {
    const drapeMat = createPSXMaterial({ map: textures.curtainFabric, roughness: 0.9 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, w + 0.45, 6), frameMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, h / 2 + 0.12, -0.2);
    g.add(rod);
    for (const sx of [-w / 2 + 0.12, w / 2 - 0.12]) {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.32, h + 0.25, 0.08), drapeMat);
      drape.position.set(sx, 0, -0.2);
      g.add(drape);
    }
  }
  return g;
}

export function buildDoorFrame(
  axis: 'x' | 'z',
  width: number,
  height: number,
  mat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const jambThick = 0.11;
  const jambDepth = 0.28;

  const leftJamb = new THREE.Mesh(
    new THREE.BoxGeometry(axis === 'x' ? jambThick : jambDepth, height, axis === 'z' ? jambThick : jambDepth),
    mat,
  );
  leftJamb.position.set(
    axis === 'x' ? -width / 2 : 0,
    height / 2,
    axis === 'z' ? -width / 2 : 0,
  );
  const rightJamb = leftJamb.clone();
  rightJamb.position.set(
    axis === 'x' ? width / 2 : 0,
    height / 2,
    axis === 'z' ? width / 2 : 0,
  );
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(axis === 'x' ? width + 0.22 : jambDepth + 0.04, 0.12, axis === 'z' ? width + 0.22 : jambDepth + 0.04),
    mat,
  );
  lintel.position.set(0, height + 0.04, 0);
  g.add(leftJamb, rightJamb, lintel);
  return g;
}

export function buildDiningSet(woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const clothMat = createPSXMaterial({ color: 0x7d2929, roughness: 0.9 });
  const plateMat = createPSXMaterial({ color: 0xc8c2b2, roughness: 0.35 });

  // Tabletop & pedestal column + cross-feet
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.07, 1.3), woodMat);
  top.position.y = 0.78;
  top.castShadow = true;
  top.receiveShadow = true;
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.02, 1.18), clothMat);
  cloth.position.y = 0.825;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.72, 8), woodMat);
  col.position.y = 0.4;
  const footA = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.14), woodMat);
  footA.position.y = 0.035;
  const footB = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.85), woodMat);
  footB.position.y = 0.035;
  g.add(top, cloth, col, footA, footB);

  // Candle centerpiece
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.12, 6), plateMat);
  candle.position.set(0.32, 0.89, 0.32);
  g.add(candle);

  // Two tucked wooden dining chairs (east/west sides so player walks freely N/S)
  for (const side of [-0.74, 0.74]) {
    const chair = new THREE.Group();
    chair.position.set(side, 0, 0);
    chair.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), woodMat);
    seat.position.y = 0.46;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.05), woodMat);
    back.position.set(0, 0.71, -0.19);
    chair.add(seat, back);
    for (const lx of [-0.18, 0.18]) {
      for (const lz of [-0.18, 0.18]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.05), woodMat);
        leg.position.set(lx, 0.225, lz);
        chair.add(leg);
      }
    }
    g.add(chair);
  }
  return g;
}

export function buildKitchenStove(steelMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const darkMat = createPSXMaterial({ color: 0x1b1c1e, roughness: 0.7, metalness: 0.5 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x331610,
    emissive: 0x8a2810,
    emissiveIntensity: 0.55,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 1.3), steelMat);
  body.position.y = 0.46;
  body.castShadow = true;
  g.add(body);

  const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.92), darkMat);
  ovenDoor.position.set(0.58, 0.38, 0);
  g.add(ovenDoor);

  for (const bz of [-0.35, 0.35]) {
    for (const bx of [-0.22, 0.22]) {
      const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 10), glowMat);
      burner.position.set(bx, 0.935, bz);
      g.add(burner);
    }
  }

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.42, 1.5), steelMat);
  hood.position.set(0, 2.35, 0);
  const flue = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.45), steelMat);
  flue.position.set(-0.2, 2.95, 0);
  g.add(hood, flue);
  return g;
}

export function buildKitchenFridge(steelMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const sealMat = createPSXMaterial({ color: 0x202224, roughness: 0.8 });
  const handleMat = createPSXMaterial({ color: 0xb2b8bd, roughness: 0.25, metalness: 0.85 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.1, 1.2), steelMat);
  body.position.y = 1.05;
  body.castShadow = true;
  g.add(body);

  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.04, 1.16), sealMat);
  seam.position.set(0.55, 1.05, 0);
  const split = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.18), sealMat);
  split.position.set(0.56, 1.38, 0);
  const handleTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.05), handleMat);
  handleTop.position.set(0.6, 1.65, 0.42);
  const handleBot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.05), handleMat);
  handleBot.position.set(0.6, 0.9, 0.42);
  g.add(seam, split, handleTop, handleBot);
  return g;
}

export function buildWasherUnit(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = createPSXMaterial({ color: 0x9aa19e, roughness: 0.45, metalness: 0.32 });
  const darkMat = createPSXMaterial({ color: 0x1b1e21, roughness: 0.6 });
  const chromeMat = createPSXMaterial({ color: 0xb5bcc2, roughness: 0.25, metalness: 0.85 });
  const glassMat = createPSXMaterial({ color: 0x162228, roughness: 0.15, metalness: 0.55 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0xaa2622, emissive: 0x991c18, emissiveIntensity: 0.7 });

  // 4 rubber leveling feet
  for (const fx of [-0.41, 0.41]) {
    for (const fz of [-0.41, 0.41]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.04, 6), darkMat);
      foot.position.set(fx, 0.02, fz);
      g.add(foot);
    }
  }

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.94, 0.94), bodyMat);
  cabinet.position.y = 0.51;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  g.add(cabinet);

  // Top fascia panel, detergent drawer, dials, power LED
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.17, 0.06), darkMat);
  panel.position.set(0, 0.89, 0.46);
  const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.04), bodyMat);
  drawer.position.set(-0.28, 0.89, 0.48);
  const drawerPull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.03), chromeMat);
  drawerPull.position.set(-0.28, 0.87, 0.5);
  const mainDial = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 8), chromeMat);
  mainDial.rotation.x = Math.PI / 2;
  mainDial.position.set(0.18, 0.89, 0.49);
  const smallDial = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 8), chromeMat);
  smallDial.rotation.x = Math.PI / 2;
  smallDial.position.set(0.32, 0.89, 0.49);
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), ledMat);
  led.position.set(0.02, 0.91, 0.49);

  // Door assembly: dark rubber gasket + chrome outer bezel + dark porthole glass + latch
  const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.035, 6, 12), darkMat);
  gasket.position.set(0, 0.47, 0.47);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 12), chromeMat);
  bezel.position.set(0, 0.47, 0.495);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 10), glassMat);
  glass.rotation.x = Math.PI / 2;
  glass.position.set(0, 0.47, 0.48);
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.05), chromeMat);
  latch.position.set(0.29, 0.47, 0.5);

  g.add(panel, drawer, drawerPull, mainDial, smallDial, led, gasket, bezel, glass, latch);
  return g;
}

export function buildStorageRack(rustMat: THREE.Material, woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const crateMat = createPSXMaterial({ color: 0x5c462e, roughness: 0.88 });
  for (const px of [-0.38, 0.38]) {
    for (const pz of [-1.02, 1.02]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, 0.06), rustMat);
      post.position.set(px, 0.925, pz);
      g.add(post);
    }
  }
  for (const sy of [0.22, 0.9, 1.62]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 2.15), woodMat);
    shelf.position.y = sy;
    g.add(shelf);
  }
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.65), crateMat);
  box1.position.set(0, 1.11, -0.5);
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.55), rustMat);
  box2.position.set(0, 1.79, 0.4);
  g.add(box1, box2);
  return g;
}

export function buildWardrobe(woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const brassMat = createPSXMaterial({ color: 0xaa8740, roughness: 0.35, metalness: 0.82 });
  const darkSeam = createPSXMaterial({ color: 0x1a100b, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.85, 0.72), woodMat);
  body.position.y = 0.925;
  body.castShadow = true;
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.08, 0.78), woodMat);
  crown.position.y = 1.88;
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.72, 0.04), darkSeam);
  seam.position.set(0, 0.92, 0.35);
  const knobL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), brassMat);
  knobL.position.set(-0.08, 0.96, 0.38);
  const knobR = knobL.clone();
  knobR.position.x = 0.08;
  g.add(body, crown, seam, knobL, knobR);
  return g;
}

export function buildDeskAndTV(woodMat: THREE.Material, textures: HotelTextureLibrary): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.62), woodMat);
  top.position.y = 0.75;
  g.add(top);
  for (const lx of [-0.5, 0.5]) {
    for (const lz of [-0.24, 0.24]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), woodMat);
      leg.position.set(lx, 0.37, lz);
      g.add(leg);
    }
  }

  // Retro CRT TV
  const tvMat = createPSXMaterial({ color: 0x1e1f22, roughness: 0.65 });
  const screenMat = new THREE.MeshStandardMaterial({
    map: textures.tvScreen,
    emissive: 0x3b4d49,
    emissiveMap: textures.tvScreen,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const tvBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.36), tvMat);
  tvBox.position.set(-0.22, 0.97, -0.04);
  const tvGlass = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.29, 0.02), screenMat);
  tvGlass.position.set(-0.22, 0.98, 0.145);
  g.add(tvBox, tvGlass);

  // Wooden chair tucked beside desk
  const chair = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.42), woodMat);
  chair.position.set(0.28, 0.22, 0.45);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.06), woodMat);
  back.position.set(0.28, 0.65, 0.63);
  g.add(chair, back);
  return g;
}

export function buildToiletFixture(): THREE.Group {
  const g = new THREE.Group();
  const ceramic = createPSXMaterial({ color: 0xc9c6bb, roughness: 0.32 });
  const lidMat = createPSXMaterial({ color: 0xb8b4a8, roughness: 0.4 });
  const chrome = createPSXMaterial({ color: 0xb2b8bd, roughness: 0.25, metalness: 0.85 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.32, 8), ceramic);
  base.position.y = 0.16;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.15, 0.14, 8), ceramic);
  bowl.position.set(0, 0.35, 0.06);
  const seatRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 6, 10), lidMat);
  seatRing.rotation.x = Math.PI / 2;
  seatRing.position.set(0, 0.425, 0.06);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.025, 8), lidMat);
  lid.position.set(0, 0.44, 0.06);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.4, 0.18), ceramic);
  tank.position.set(0, 0.56, -0.15);
  const tankCap = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.04, 0.21), ceramic);
  tankCap.position.set(0, 0.77, -0.15);
  const flushLever = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), chrome);
  flushLever.position.set(-0.14, 0.7, -0.05);
  g.add(base, bowl, seatRing, lid, tank, tankCap, flushLever);
  return g;
}

export function buildHotelVan(rustMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const trimMat = createPSXMaterial({ color: 0x161719, roughness: 0.85 });
  const glassMat = createPSXMaterial({ color: 0x101820, roughness: 0.2, metalness: 0.4 });
  const chromeMat = createPSXMaterial({ color: 0x858b91, roughness: 0.35, metalness: 0.75 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.82, 4.5), rustMat);
  lower.position.y = 0.68;
  lower.castShadow = true;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.86, 3.6), rustMat);
  upper.position.set(0, 1.48, 0.42);
  upper.castShadow = true;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.16, 0.9), rustMat);
  hood.position.set(0, 1.12, -1.78);
  hood.rotation.x = 0.14;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, 0.08), glassMat);
  windshield.position.set(0, 1.48, -1.39);
  windshield.rotation.x = -0.15;
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.18, 0.2), trimMat);
  bumper.position.set(0, 0.32, -2.26);
  const roofRack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 2.8), chromeMat);
  roofRack.position.set(0, 1.95, 0.5);
  g.add(lower, upper, hood, windshield, bumper, roofRack);

  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.98, 0.98]) {
    for (const wz of [-1.38, 1.38]) {
      const w = new THREE.Mesh(wheelGeo, trimMat);
      w.position.set(wx, 0.36, wz);
      g.add(w);
    }
  }
  return g;
}

export function buildFireExtinguisher(): THREE.Group {
  const g = new THREE.Group();
  const redMat = createPSXMaterial({ color: 0x991f1f, roughness: 0.38, metalness: 0.35 });
  const darkMat = createPSXMaterial({ color: 0x161719, roughness: 0.7 });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.46, 8), redMat);
  cyl.position.y = 0.23;
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.09, 6), darkMat);
  valve.position.y = 0.5;
  const hose = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.32, 0.03), darkMat);
  hose.position.set(0.09, 0.34, 0.04);
  g.add(cyl, valve, hose);
  return g;
}

export function buildPipeRun(length: number, axis: 'x' | 'z', rustMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, length, 7), rustMat);
  if (axis === 'x') mainPipe.rotation.z = Math.PI / 2;
  else mainPipe.rotation.x = Math.PI / 2;
  g.add(mainPipe);

  const count = Math.max(2, Math.floor(length / 2.2));
  for (let i = 0; i < count; i++) {
    const t = -length / 2 + ((i + 0.5) / count) * length;
    const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 7), rustMat);
    if (axis === 'x') {
      clamp.rotation.z = Math.PI / 2;
      clamp.position.x = t;
    } else {
      clamp.rotation.x = Math.PI / 2;
      clamp.position.z = t;
    }
    g.add(clamp);
  }
  return g;
}

/**
 * 1990s PSX Industrial Service Elevator Alcove & Twin Sliding Doors
 * Local +Z faces outward into corridor; shaft recesses into -Z.
 */
export function buildServiceElevator(textures: HotelTextureLibrary): THREE.Group {
  const g = new THREE.Group();
  const frameMat = createPSXMaterial({ color: 0x3b3e40, roughness: 0.55, metalness: 0.72 });
  const rustTrimMat = createPSXMaterial({ map: textures.rustMetal, roughness: 0.7, metalness: 0.58 });
  const doorMat = createPSXMaterial({ map: textures.elevatorDoor, roughness: 0.48, metalness: 0.65 });
  const darkShaftMat = createPSXMaterial({ color: 0x0a0b0d, roughness: 0.95 });
  const rubberMat = createPSXMaterial({ color: 0x151618, roughness: 0.85 });
  const brassMat = createPSXMaterial({ color: 0x9c7c3e, roughness: 0.38, metalness: 0.82 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1b2428,
    emissive: 0x24100d,
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.5,
  });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.elevatorSign,
    emissive: 0x451814,
    emissiveMap: textures.elevatorSign,
    emissiveIntensity: 0.45,
    roughness: 0.45,
  });
  const redFaultMat = new THREE.MeshStandardMaterial({
    color: 0x8f1a1a,
    emissive: 0xd92626,
    emissiveIntensity: 1.1,
    roughness: 0.3,
  });
  const amberBtnMat = new THREE.MeshStandardMaterial({
    color: 0xb87e2e,
    emissive: 0xcc7b22,
    emissiveIntensity: 0.75,
    roughness: 0.35,
  });

  // Outer industrial steel architrave (1.92m wide x 2.54m tall)
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.52, 0.32), frameMat);
  jambL.position.set(-0.89, 1.26, 0.02);
  jambL.castShadow = true;
  const jambR = jambL.clone();
  jambR.position.x = 0.89;
  const header = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.24, 0.34), frameMat);
  header.position.set(0, 2.48, 0.03);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.05, 0.38), rustTrimMat);
  sill.position.set(0, 0.025, 0.03);
  g.add(jambL, jambR, header, sill);

  // Dark shaft cavity behind doors (recessed -0.08..-0.74)
  const shaftBack = new THREE.Mesh(new THREE.BoxGeometry(1.74, 2.42, 0.08), darkShaftMat);
  shaftBack.position.set(0, 1.21, -0.72);
  const shaftSideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.42, 0.72), darkShaftMat);
  shaftSideL.position.set(-0.83, 1.21, -0.36);
  const shaftSideR = shaftSideL.clone();
  shaftSideR.position.x = 0.83;
  const shaftCeil = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.08, 0.72), darkShaftMat);
  shaftCeil.position.set(0, 2.38, -0.36);
  g.add(shaftBack, shaftSideL, shaftSideR, shaftCeil);

  // Twin sliding ribbed elevator doors (slightly ajar 2cm at center seam!)
  for (const side of [-1, 1] as const) {
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.32, 0.07), doorMat);
    doorLeaf.position.set(side * 0.415, 1.2, -0.06);
    doorLeaf.castShadow = true;
    doorLeaf.receiveShadow = true;
    g.add(doorLeaf);

    // Rubber bumper strip facing center gap
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.32, 0.08), rubberMat);
    bumper.position.set(side * 0.02, 1.2, -0.06);
    g.add(bumper);

    // Recessed wire-mesh peephole glass + brass bezel
    const glassFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.085), frameMat);
    glassFrame.position.set(side * 0.41, 1.56, -0.055);
    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.09), glassMat);
    glassPane.position.set(side * 0.41, 1.56, -0.055);
    g.add(glassFrame, glassPane);

    // Heavy horizontal pull bar handle
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.06), brassMat);
    handle.position.set(side * 0.24, 1.06, 0.0);
    g.add(handle);
  }

  // Transom Plaque ("SERVİS ASANSÖRÜ / ARIZALI") + Mechanical Floor Dial + Fault Beacon
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.3, 0.06), signMat);
  plaque.position.set(0, 2.74, 0.08);
  g.add(plaque);

  const dialPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.06), frameMat);
  dialPlate.position.set(0, 2.48, 0.21);
  const dialFace = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 8), brassMat);
  dialFace.rotation.x = Math.PI / 2;
  dialFace.position.set(-0.08, 2.48, 0.24);
  const faultBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.05, 8), redFaultMat);
  faultBeacon.rotation.x = Math.PI / 2;
  faultBeacon.position.set(0.12, 2.48, 0.24);
  g.add(dialPlate, dialFace, faultBeacon);

  // Wall Call Button Box mounted on the right jamb
  const callBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.05), frameMat);
  callBox.position.set(0.92, 1.28, 0.17);
  const btnUp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 8), amberBtnMat);
  btnUp.rotation.x = Math.PI / 2;
  btnUp.position.set(0.92, 1.33, 0.2);
  const btnDown = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 8), brassMat);
  btnDown.rotation.x = Math.PI / 2;
  btnDown.position.set(0.92, 1.23, 0.2);
  g.add(callBox, btnUp, btnDown);

  return g;
}

/**
 * Multi-part PSX Wooden Straw Broom (world pickup, grounded at y = 0)
 */
export function buildBroomProp(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = createPSXMaterial({ color: 0x7d5330, roughness: 0.82 });
  const darkWoodMat = createPSXMaterial({ color: 0x4f321c, roughness: 0.78 });
  const redCapMat = createPSXMaterial({ color: 0x8f2420, roughness: 0.55 });
  const metalMat = createPSXMaterial({ color: 0x676d72, roughness: 0.4, metalness: 0.75 });
  const strawMat = createPSXMaterial({ color: 0xb39356, roughness: 0.95 });
  const strawTipMat = createPSXMaterial({ color: 0x8a6d3b, roughness: 0.95 });

  // Slightly tilted assembly so bristles sit flat on y=0 and handle leans against wall
  const broomBody = new THREE.Group();
  broomBody.rotation.x = 0.13;

  // Bristle layers (wide flared sweep head)
  const bristleMain = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.075), strawMat);
  bristleMain.position.set(0, 0.08, 0);
  bristleMain.castShadow = true;
  const bristleLeft = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.082), strawTipMat);
  bristleLeft.position.set(-0.13, 0.075, 0);
  bristleLeft.rotation.z = 0.08;
  const bristleRight = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.082), strawTipMat);
  bristleRight.position.set(0.13, 0.075, 0);
  bristleRight.rotation.z = -0.08;
  const stitchBand = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.025, 0.088), redCapMat);
  stitchBand.position.set(0, 0.11, 0);

  // Wooden broom head block + metal ferrule collar
  const headBlock = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.085), darkWoodMat);
  headBlock.position.set(0, 0.19, 0);
  headBlock.castShadow = true;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.07, 7), metalMat);
  collar.position.set(0, 0.245, 0);

  // Tapered wooden handle + top hanging cap
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.02, 1.18, 7), woodMat);
  pole.position.set(0, 0.84, 0);
  pole.castShadow = true;
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.06, 7), redCapMat);
  topCap.position.set(0, 1.44, 0);

  broomBody.add(
    bristleMain,
    bristleLeft,
    bristleRight,
    stitchBand,
    headBlock,
    collar,
    pole,
    topCap,
  );
  g.add(broomBody);
  return g;
}

/**
 * Multi-part PSX Industrial Mop & Wringer Bucket (grounded at y = 0)
 */
export function buildMopAndBucketProp(): THREE.Group {
  const g = new THREE.Group();
  const blueMat = createPSXMaterial({ color: 0x265173, roughness: 0.52 });
  const darkInsideMat = createPSXMaterial({ color: 0x132433, roughness: 0.85 });
  const waterMat = createPSXMaterial({ color: 0x2e4c59, roughness: 0.15, metalness: 0.28 });
  const wringerMat = createPSXMaterial({ color: 0x9c7b2c, roughness: 0.55 });
  const metalMat = createPSXMaterial({ color: 0x868c90, roughness: 0.35, metalness: 0.78 });
  const redGripMat = createPSXMaterial({ color: 0x8c2420, roughness: 0.6 });
  const yarnMat = createPSXMaterial({ color: 0xc2beb2, roughness: 0.95 });

  // Bucket outer body + hollow upper rim + dark inner wall + soapy water surface
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.185, 0.36, 10, 1, true), blueMat);
  bucket.position.y = 0.18;
  bucket.castShadow = true;
  const bucketInner = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.175, 0.34, 10, 1, true), darkInsideMat);
  bucketInner.material.side = THREE.BackSide;
  bucketInner.position.y = 0.18;
  const bucketBase = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.03, 10), blueMat);
  bucketBase.position.y = 0.015;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 6, 10), blueMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.36;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.02, 10), waterMat);
  water.position.y = 0.25;

  // Yellow side wringer cage + wire bail handle
  const wringer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.22), wringerMat);
  wringer.position.set(-0.12, 0.4, 0);
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.01, 5, 10, Math.PI), metalMat);
  bail.position.set(0, 0.35, 0);
  bail.rotation.x = 1.15;

  // Angled Mop resting inside bucket
  const mopGroup = new THREE.Group();
  mopGroup.position.set(0.05, 0.22, 0.02);
  mopGroup.rotation.z = -0.22;
  const yarn = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 0.16, 8), yarnMat);
  yarn.position.y = 0.04;
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.06), blueMat);
  clamp.position.y = 0.13;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.18, 6), metalMat);
  stick.position.y = 0.72;
  stick.castShadow = true;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), redGripMat);
  grip.position.y = 1.28;
  mopGroup.add(yarn, clamp, stick, grip);

  g.add(bucket, bucketInner, bucketBase, rim, water, wringer, bail, mopGroup);
  return g;
}

/**
 * Open Slotted PSX Laundry Hamper filled with crumpled sheets
 */
export function buildLaundryBasketProp(): THREE.Group {
  const g = new THREE.Group();
  const plasticMat = createPSXMaterial({ color: 0x264866, roughness: 0.62 });
  const insideMat = createPSXMaterial({ color: 0x16293a, roughness: 0.85 });
  const sheetMat = createPSXMaterial({ color: 0xa6a194, roughness: 0.94 });
  const stainedMat = createPSXMaterial({ color: 0x7d7668, roughness: 0.95 });

  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.54, 10, 1, true), plasticMat);
  shell.position.y = 0.27;
  shell.castShadow = true;
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.26, 0.52, 10, 1, true), insideMat);
  inner.material.side = THREE.BackSide;
  inner.position.y = 0.27;
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10), plasticMat);
  bottom.position.y = 0.02;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.028, 6, 10), plasticMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.54;

  // Side grip ribs
  for (const sx of [-0.34, 0.34]) {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.16), plasticMat);
    grip.position.set(sx, 0.49, 0);
    g.add(grip);
  }

  // Bunched dirty hotel sheets spilling slightly over the top
  const pile1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), sheetMat);
  pile1.scale.set(1.2, 0.65, 1.1);
  pile1.position.set(-0.04, 0.48, 0.02);
  const pile2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), stainedMat);
  pile2.scale.set(1.1, 0.7, 0.95);
  pile2.position.set(0.1, 0.52, -0.05);

  g.add(shell, inner, bottom, rim, pile1, pile2);
  return g;
}

/**
 * Open 4-Post Linen Shelving Rack + Stacked Folded Hotel Towels
 */
export function buildCleanShelfUnit(woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const metalMat = createPSXMaterial({ color: 0x3b3e40, roughness: 0.65, metalness: 0.6 });

  for (const px of [-0.26, 0.26]) {
    for (const pz of [-0.66, 0.66]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.65, 0.055), metalMat);
      post.position.set(px, 0.825, pz);
      post.castShadow = true;
      g.add(post);
    }
  }
  for (const sy of [0.16, 0.72, 1.24, 1.64]) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 1.38), woodMat);
    plank.position.y = sy;
    plank.castShadow = true;
    plank.receiveShadow = true;
    g.add(plank);
  }
  // Back cross brace bar
  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 1.32), metalMat);
  brace.position.set(0.27, 0.96, 0);
  g.add(brace);
  return g;
}

export function buildCleanTowelStacks(): THREE.Group {
  const g = new THREE.Group();
  const creamMat = createPSXMaterial({ color: 0xd9d5c9, roughness: 0.92 });
  const sageMat = createPSXMaterial({ color: 0x76857a, roughness: 0.92 });
  const whiteMat = createPSXMaterial({ color: 0xe6e3da, roughness: 0.9 });

  const stacks: [number, number, number, number, THREE.Material][] = [
    [0, 0.78, -0.35, 3, creamMat],
    [0, 0.78, 0.28, 2, sageMat],
    [0, 1.3, -0.25, 3, whiteMat],
    [0, 1.3, 0.34, 2, creamMat],
  ];
  for (const [sx, sy, sz, layers, mat] of stacks) {
    for (let i = 0; i < layers; i++) {
      const towel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.065, 0.44), mat);
      towel.position.set(sx, sy + i * 0.07, sz);
      towel.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.04;
      g.add(towel);
    }
  }
  return g;
}

/**
 * Multi-part PSX Utility / Kitchen Sink (counterMounted = flush on top of prep table; false = wall-mounted utility sink with legs)
 */
export function buildUtilitySink(counterMounted: boolean): THREE.Group {
  const g = new THREE.Group();
  const steelMat = createPSXMaterial({ color: 0x9aa2a6, roughness: 0.3, metalness: 0.78 });
  const basinDarkMat = createPSXMaterial({ color: 0x293033, roughness: 0.45, metalness: 0.55 });
  const chromeMat = createPSXMaterial({ color: 0xc8ced1, roughness: 0.2, metalness: 0.88 });
  const redTapMat = createPSXMaterial({ color: 0x992622, roughness: 0.4 });
  const blueTapMat = createPSXMaterial({ color: 0x265c8a, roughness: 0.4 });

  const baseY = counterMounted ? 0 : 0.84;

  // Basin outer rim & recessed basin walls
  const rimF = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.06), steelMat);
  rimF.position.set(0, baseY + 0.07, 0.24);
  const rimB = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.26, 0.07), steelMat);
  rimB.position.set(0, baseY + 0.13, -0.24);
  const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.44), steelMat);
  rimL.position.set(-0.33, baseY + 0.07, 0);
  const rimR = rimL.clone();
  rimR.position.x = 0.33;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.44), basinDarkMat);
  floor.position.set(0, baseY + 0.015, 0);
  const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 8), chromeMat);
  drain.position.set(0, baseY + 0.036, 0);
  g.add(rimF, rimB, rimL, rimR, floor, drain);

  // Arched Gooseneck Faucet + Hot/Cold Knobs
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.22, 7), chromeMat);
  stem.position.set(0, baseY + 0.24, -0.21);
  const spoutArch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.18), chromeMat);
  spoutArch.position.set(0, baseY + 0.34, -0.13);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.06, 7), chromeMat);
  nozzle.position.set(0, baseY + 0.31, -0.05);
  const knobHot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 6), redTapMat);
  knobHot.position.set(-0.11, baseY + 0.17, -0.2);
  const knobCold = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 6), blueTapMat);
  knobCold.position.set(0.11, baseY + 0.17, -0.2);
  g.add(stem, spoutArch, nozzle, knobHot, knobCold);

  if (!counterMounted) {
    for (const lx of [-0.31, 0.31]) {
      for (const lz of [-0.21, 0.21]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.84, 6), steelMat);
        leg.position.set(lx, 0.42, lz);
        g.add(leg);
      }
    }
    const trap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 7), chromeMat);
    trap.position.set(0, 0.52, -0.1);
    g.add(trap);
  }
  return g;
}

/**
 * Multi-part PSX World Pickup Models (never plain cubes!)
 */
export function buildPickupModel(
  itemId: 'resepsiyon_anahtari' | 'arsiv_anahtari' | 'yedek_sigorta' | 'temizlik_bezi' | 'yedek_ampul' | 'yakit_bidonu',
): THREE.Group {
  const g = new THREE.Group();

  if (itemId === 'resepsiyon_anahtari' || itemId === 'arsiv_anahtari') {
    const isRusty = itemId === 'arsiv_anahtari';
    const keyMat = createPSXMaterial({
      color: isRusty ? 0x7d5834 : 0xc99f42,
      roughness: isRusty ? 0.65 : 0.28,
      metalness: 0.82,
    });
    const tagMat = createPSXMaterial({
      color: isRusty ? 0x3b2219 : 0x5c1f1f,
      roughness: 0.72,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 5, 10), keyMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.04, 0.014, 0);
    g.add(ring);

    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.12), tagMat);
    tag.position.set(-0.11, 0.012, 0.02);
    tag.rotation.y = 0.25;
    g.add(tag);

    for (let i = 0; i < 2; i++) {
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.016), keyMat);
      shaft.position.set(0.04, 0.012, i === 0 ? -0.025 : 0.03);
      shaft.rotation.y = i === 0 ? -0.3 : 0.35;
      const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.024), keyMat);
      teeth.position.set(0.085, 0.012, i === 0 ? -0.045 : 0.05);
      teeth.rotation.y = i === 0 ? -0.3 : 0.35;
      g.add(shaft, teeth);
    }
    return g;
  }

  if (itemId === 'yedek_sigorta') {
    const ceramicMat = createPSXMaterial({ color: 0xd6d0be, roughness: 0.45 });
    const brassMat = createPSXMaterial({ color: 0xc29a42, roughness: 0.28, metalness: 0.85 });
    const wireMat = new THREE.MeshStandardMaterial({ color: 0xd98a2b, emissive: 0x66380a, emissiveIntensity: 0.4 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 8), ceramicMat);
    body.rotation.z = Math.PI / 2;
    body.position.y = 0.045;
    const capL = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 8), brassMat);
    capL.rotation.z = Math.PI / 2;
    capL.position.set(-0.085, 0.045, 0);
    const capR = capL.clone();
    capR.position.x = 0.085;
    const wire = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.015), wireMat);
    wire.position.set(0, 0.09, 0);
    g.add(body, capL, capR, wire);
    return g;
  }

  if (itemId === 'temizlik_bezi') {
    const blueClothMat = createPSXMaterial({ color: 0x356987, roughness: 0.9 });
    const lightClothMat = createPSXMaterial({ color: 0x99aeb8, roughness: 0.9 });
    const bottleMat = createPSXMaterial({ color: 0xbfc6c9, roughness: 0.35, metalness: 0.2 });
    const nozzleMat = createPSXMaterial({ color: 0x992622, roughness: 0.5 });

    const rag1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.22), blueClothMat);
    rag1.position.set(-0.04, 0.015, 0);
    rag1.rotation.y = 0.2;
    const rag2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.17), lightClothMat);
    rag2.position.set(-0.03, 0.04, 0.01);
    rag2.rotation.y = -0.15;
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.15, 7), bottleMat);
    bottle.position.set(0.11, 0.075, -0.02);
    const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.035), nozzleMat);
    trigger.position.set(0.12, 0.165, -0.02);
    g.add(rag1, rag2, bottle, trigger);
    return g;
  }

  if (itemId === 'yedek_ampul') {
    const boxMat = createPSXMaterial({ color: 0x8a6d43, roughness: 0.88 });
    const brassMat = createPSXMaterial({ color: 0xb8933e, roughness: 0.32, metalness: 0.82 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffebb0,
      emissive: 0x8a5c18,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.14), boxMat);
    sleeve.position.y = 0.03;
    const screwBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.045, 8), brassMat);
    screwBase.position.y = 0.08;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 7), glassMat);
    globe.scale.set(1, 1.18, 1);
    globe.position.y = 0.145;
    g.add(sleeve, screwBase, globe);
    return g;
  }

  // 'yakit_bidonu' (Red steel diesel jerrycan)
  const redSteelMat = createPSXMaterial({ color: 0x8f201d, roughness: 0.55, metalness: 0.38 });
  const darkCapMat = createPSXMaterial({ color: 0x1c1e20, roughness: 0.65 });
  const nozzleMat = createPSXMaterial({ color: 0xb58d33, roughness: 0.35, metalness: 0.72 });

  const canBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.32), redSteelMat);
  canBody.position.y = 0.18;
  canBody.castShadow = true;
  const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.2), redSteelMat);
  ribL.position.y = 0.18;
  const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 0.2), redSteelMat);
  handleBar.position.set(0, 0.385, 0.03);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.04, 7), darkCapMat);
  cap.position.set(0, 0.375, -0.09);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.024, 0.12, 6), nozzleMat);
  spout.position.set(0, 0.42, -0.14);
  spout.rotation.x = -0.55;
  g.add(canBody, ribL, handleBar, cap, spout);
  return g;
}

export type PaperPropVariant = 'note' | 'torn' | 'last_page' | 'stack' | 'archive';

export function buildPaperNoteProp(
  textures: HotelTextureLibrary,
  variant: PaperPropVariant = 'note',
): THREE.Group {
  const g = new THREE.Group();

  if (variant === 'torn') {
    const tornMat = createPSXMaterial({ map: textures.paperTorn2010, roughness: 0.94 });
    const halfA = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.009, 0.16), tornMat);
    halfA.position.set(-0.01, 0.005, -0.07);
    halfA.rotation.y = -0.08;
    const halfB = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.009, 0.17), tornMat);
    halfB.position.set(0.015, 0.008, 0.075);
    halfB.rotation.set(0.05, 0.14, -0.04);
    const curl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.07), tornMat);
    curl.position.set(0.09, 0.016, 0.12);
    curl.rotation.set(0.22, 0.35, -0.2);
    g.add(halfA, halfB, curl);
    return g;
  }

  if (variant === 'last_page') {
    const lastMat = createPSXMaterial({ map: textures.paperLastPage, roughness: 0.9 });
    const sealMat = createPSXMaterial({ color: 0x731d1d, roughness: 0.85 });
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.014, 0.37), lastMat);
    sheet.position.y = 0.007;
    const crease = new THREE.Mesh(new THREE.BoxGeometry(0.292, 0.006, 0.02), lastMat);
    crease.position.set(0, 0.016, 0);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.014, 0.09), lastMat);
    flap.position.set(-0.095, 0.015, 0.13);
    flap.rotation.set(0.16, -0.25, 0.14);
    const stampSpot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.03), sealMat);
    stampSpot.position.set(0.065, 0.015, -0.11);
    stampSpot.rotation.y = -0.18;
    g.add(sheet, crease, flap, stampSpot);
    return g;
  }

  if (variant === 'stack') {
    const stackMat = createPSXMaterial({ map: textures.paperStack, roughness: 0.9 });
    const folderMat = createPSXMaterial({ color: 0x6b563a, roughness: 0.88 });
    const clipMat = createPSXMaterial({ color: 0x7a7266, metalness: 0.65, roughness: 0.45 });
    const bottomFolder = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.41), folderMat);
    bottomFolder.position.set(0, 0.008, 0);
    const page1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.36), stackMat);
    page1.position.set(-0.01, 0.02, 0.005);
    page1.rotation.y = 0.08;
    const page2 = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.01, 0.35), stackMat);
    page2.position.set(0.012, 0.031, -0.008);
    page2.rotation.y = -0.11;
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.008, 0.055), clipMat);
    clip.position.set(-0.095, 0.039, -0.13);
    g.add(bottomFolder, page1, page2, clip);
    return g;
  }

  const mat = createPSXMaterial({
    map: variant === 'archive' ? textures.paperArchiveDoc : textures.paperNote,
    roughness: 0.88,
  });
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.34), mat);
  sheet.position.y = 0.006;
  const curl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.016, 0.08), mat);
  curl.position.set(0.09, 0.014, 0.13);
  curl.rotation.set(0.18, 0.3, -0.15);
  g.add(sheet, curl);

  if (variant === 'note') {
    // Low-poly wooden pen/pencil resting crookedly beside Nihat's note
    const penBodyMat = createPSXMaterial({ color: 0x202836, roughness: 0.55 });
    const brassMat = createPSXMaterial({ color: 0xb08a3d, roughness: 0.35, metalness: 0.8 });
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.19, 6), penBodyMat);
    pen.rotation.set(Math.PI / 2, 0, -0.35);
    pen.position.set(-0.06, 0.02, 0.04);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.025, 6), brassMat);
    tip.rotation.set(-Math.PI / 2, 0, 0.35);
    tip.position.set(-0.098, 0.02, -0.055);
    g.add(pen, tip);
  }
  return g;
}

export function buildLedgerBookProp(textures: HotelTextureLibrary): THREE.Group {
  const g = new THREE.Group();
  const coverMat = createPSXMaterial({ map: textures.bookCover, roughness: 0.65 });
  const pagesMat = createPSXMaterial({ color: 0xc9be9f, roughness: 0.9 });
  const brassMat = createPSXMaterial({ color: 0xb08a3d, roughness: 0.35, metalness: 0.8 });
  const ribbonMat = createPSXMaterial({ color: 0x7a1c1c, roughness: 0.85 });

  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.038, 0.46), pagesMat);
  pages.position.y = 0.022;
  const topCover = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.48), coverMat);
  topCover.position.y = 0.046;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.056, 0.48), coverMat);
  spine.position.set(-0.17, 0.028, 0);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.06), brassMat);
  clasp.position.set(0.19, 0.028, 0);
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.006, 0.1), ribbonMat);
  ribbon.position.set(0.04, 0.02, 0.25);
  ribbon.rotation.y = 0.2;
  g.add(pages, topCover, spine, clasp, ribbon);
  return g;
}

export function buildCorkBoardProp(textures: HotelTextureLibrary, woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const corkMat = createPSXMaterial({ map: textures.corkBoard, roughness: 0.92 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.0, 0.06), woodMat);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.86, 0.075), corkMat);
  g.add(frame, board);
  return g;
}

export function buildSwitchboardProp(rustMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const woodMat = createPSXMaterial({ color: 0x2b1b12, roughness: 0.72 });
  const brassMat = createPSXMaterial({ color: 0xa6833c, roughness: 0.35, metalness: 0.8 });
  const wireMat = createPSXMaterial({ color: 0x6b221e, roughness: 0.8 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0xaa2818, emissive: 0xcc3318, emissiveIntensity: 0.7 });

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.76, 0.76), woodMat);
  const jackFace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.64), rustMat);
  jackFace.position.set(0.11, 0.04, 0);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.72), woodMat);
  ledge.position.set(0.14, -0.26, 0);
  g.add(cabinet, jackFace, ledge);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.03, 6), brassMat);
      socket.rotation.z = Math.PI / 2;
      socket.position.set(0.14, 0.2 - row * 0.14, -0.21 + col * 0.14);
      g.add(socket);
    }
  }
  const cord = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.025), wireMat);
  cord.position.set(0.18, -0.1, -0.07);
  cord.rotation.x = 0.22;
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.05), ledMat);
  lamp.position.set(0.15, 0.28, 0.24);
  g.add(cord, lamp);
  return g;
}

export function buildTapeDeck17Prop(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = createPSXMaterial({ color: 0x1a1a1d, roughness: 0.55, metalness: 0.4 });
  const cassetteMat = createPSXMaterial({ color: 0x2a2729, roughness: 0.45 });
  const labelMat = createPSXMaterial({ color: 0xd4cbb4, roughness: 0.85 });
  const recMat = new THREE.MeshStandardMaterial({ color: 0x991f1f, emissive: 0xcc2222, emissiveIntensity: 1.0 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.26), bodyMat);
  chassis.position.y = 0.05;
  const windowBay = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.14), cassetteMat);
  windowBay.position.set(-0.04, 0.105, -0.02);
  const label = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.01, 0.05), labelMat);
  label.position.set(-0.04, 0.12, -0.04);
  for (const sx of [-0.09, 0.01]) {
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 8), labelMat);
    spool.position.set(sx, 0.12, 0.01);
    g.add(spool);
  }
  const recLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.02), recMat);
  recLed.position.set(0.12, 0.105, 0.07);
  g.add(chassis, windowBay, label, recLed);
  return g;
}

export function buildSecretBookshelf(woodMat: THREE.Material, rustMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const folderRed = createPSXMaterial({ color: 0x5c2420, roughness: 0.85 });
  const folderBeige = createPSXMaterial({ color: 0xa69b80, roughness: 0.88 });
  const folderDark = createPSXMaterial({ color: 0x26292d, roughness: 0.85 });

  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.4, 0.06), woodMat);
  backPanel.position.set(0, 1.2, -0.19);
  g.add(backPanel);
  for (const sx of [-0.84, 0.84]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.4, 0.44), woodMat);
    side.position.set(sx, 1.2, 0);
    g.add(side);
  }
  for (const sy of [0.1, 0.65, 1.2, 1.75, 2.34]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.06, 0.44), woodMat);
    shelf.position.set(0, sy, 0);
    g.add(shelf);
  }
  // Dusty binders & archive boxes
  const binderMats = [folderRed, folderBeige, folderDark];
  for (let s = 0; s < 3; s++) {
    const y = 0.25 + s * 0.55;
    for (let b = 0; b < 6; b++) {
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.26), binderMats[(s + b) % 3]);
      book.position.set(-0.62 + b * 0.14, y, 0.02);
      g.add(book);
    }
    const archiveBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.3), rustMat);
    archiveBox.position.set(0.45, y, 0.02);
    g.add(archiveBox);
  }
  return g;
}

export function buildNightstand(woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const brassMat = createPSXMaterial({ color: 0xaa8740, roughness: 0.35, metalness: 0.82 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.55), woodMat);
  body.position.y = 0.32;
  body.castShadow = true;
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.05, 0.59), woodMat);
  top.position.y = 0.58;
  for (const lx of [-0.22, 0.22]) {
    for (const lz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.05), woodMat);
      leg.position.set(lx, 0.05, lz);
      g.add(leg);
    }
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), brassMat);
  knob.position.set(0, 0.42, 0.29);
  g.add(body, top, knob);
  return g;
}

export function buildOfficeChair(woodMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const seatMat = createPSXMaterial({ color: 0x3b1f1e, roughness: 0.86 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), seatMat);
  seat.position.y = 0.47;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.06), woodMat);
  back.position.set(0, 0.73, -0.2);
  g.add(seat, back);
  for (const lx of [-0.19, 0.19]) {
    for (const lz of [-0.19, 0.19]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.05), woodMat);
      leg.position.set(lx, 0.23, lz);
      g.add(leg);
    }
  }
  return g;
}

export function buildServiceBell(): THREE.Group {
  const g = new THREE.Group();
  const brassMat = createPSXMaterial({ color: 0xc29c46, roughness: 0.28, metalness: 0.85 });
  const darkMat = createPSXMaterial({ color: 0x1a1816, roughness: 0.7 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.02, 10), darkMat);
  base.position.y = 0.01;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), brassMat);
  dome.position.y = 0.02;
  const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.025, 6), brassMat);
  plunger.position.y = 0.08;
  g.add(base, dome, plunger);
  return g;
}

