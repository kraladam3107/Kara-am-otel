import * as THREE from 'three';
import { CollisionSystem } from '../physics/CollisionSystem';
import { InteractionSystem } from '../interaction/InteractionSystem';
import { LightingSystem } from '../lighting/LightingSystem';
import { createPSXMaterial } from './PSXMaterial';
import { HotelTextureLibrary } from './Textures';
import {
  buildBoilerUnit,
  buildDumpster,
  buildGeneratorUnit,
  buildRotaryPhone,
  buildSedanCar,
} from './PropsAndCharacters';
import {
  buildArmchair,
  buildBroomProp,
  buildChandelier,
  buildCoffeeTable,
  buildCorkBoardProp,
  buildCurtainedWindow,
  buildDeskAndTV,
  buildDesktopComputer,
  buildDiningSet,
  buildDoorFrame,
  buildExitSign,
  buildFireExtinguisher,
  buildFramedArt,
  buildHotelVan,
  buildKitchenFridge,
  buildKitchenStove,
  buildLedgerBookProp,
  buildNightstand,
  buildOfficeChair,
  buildPaperNoteProp,
  buildPickupModel,
  buildPipeRun,
  buildPottedPlant,
  buildReceptionKeyRack,
  buildSecretBookshelf,
  buildServiceBell,
  buildServiceElevator,
  buildStorageRack,
  buildSwitchboardProp,
  buildTapeDeck17Prop,
  buildToiletFixture,
  buildWallClock,
  buildWallSconce,
  buildWardrobe,
  buildWasherUnit,
} from './HotelProps';
import { SurfaceType } from '../audio/SoundEngine';

export interface DoorController {
  id: string;
  pivot: THREE.Group;
  collider: ReturnType<CollisionSystem['addBoxCollider']>;
  handleMesh?: THREE.Mesh;
  handleTiltTimer?: number;
  isOpen: boolean;
  locked: boolean;
  requiredKey?: string;
  targetAngle: number;
  currentAngle: number;
}

export interface HotelCallbacks {
  onInteractDoor: (door: DoorController) => void;
  onRingDoorbell?: () => void;
  onPickupItem: (itemId: string, mesh: THREE.Object3D) => void;
  onAnswerPhone: () => void;
  onReadDocument: (docId: string) => void;
  onSweepMud: (mudMesh: THREE.Object3D) => void;
  onUseBreaker: () => void;
  onToggleGenerator: () => void;
  onSlideSecretShelf: (shelfGroup: THREE.Group, collider: ReturnType<CollisionSystem['addBoxCollider']>) => void;
  onPlayTape17: (tapeMesh: THREE.Object3D) => void;
  onFinishShift: () => void;
  onInspectRoom: (roomId: string) => void;
  onInteractCar: () => void;
  onInspectUnmarkedCar: () => void;
  onInspectLedger: () => void;
  onCheckSwitchboard: () => void;
  onInspectArchiveBox: () => void;
  onPickupLastPage: (pageMesh: THREE.Object3D) => void;
  onOpenPms: () => void;
  onToggleHide: (
    spotName: string,
    peekPos: THREE.Vector3,
    peekYaw: number,
    spotPos: THREE.Vector3,
  ) => void;
}

export interface BuiltHotelWorld {
  doors: Map<string, DoorController>;
  phoneLight: THREE.PointLight;
  doorbellPos: THREE.Vector3;
  triggerDoorbellFlash: () => void;
  mudMesh: THREE.Mesh;
  unmarkedCar: THREE.Group;
  unmarkedCarCollider: ReturnType<CollisionSystem['addBoxCollider']>;
  lastPageMesh: THREE.Object3D;
  secretShelf: {
    group: THREE.Group;
    collider: ReturnType<CollisionSystem['addBoxCollider']>;
    opened: boolean;
  };
  pickupMeshes: Map<string, THREE.Object3D>;
  update: (dt: number, elapsed: number, phoneRinging: boolean) => void;
}

export function buildKaraCamHotel(
  scene: THREE.Scene,
  textures: HotelTextureLibrary,
  collision: CollisionSystem,
  interaction: InteractionSystem,
  lighting: LightingSystem,
  callbacks: HotelCallbacks,
): BuiltHotelWorld {
  const doors = new Map<string, DoorController>();
  const pickupMeshes = new Map<string, THREE.Object3D>();

  // Shared PSX Materials
  const matLobbyWall = createPSXMaterial({ map: textures.wallpaperLobby, roughness: 0.9, metalness: 0.02 });
  const matCorrWall = createPSXMaterial({ map: textures.wallpaperCorridor, roughness: 0.88, metalness: 0.02 });
  const matNorthWall = createPSXMaterial({ map: textures.wallpaperNorth, roughness: 0.92, metalness: 0.02 });
  const matRoomWarm = createPSXMaterial({ map: textures.wallpaperRoomWarm, roughness: 0.9, metalness: 0.02 });
  const matRoomCold = createPSXMaterial({ map: textures.wallpaperRoomCold, roughness: 0.9, metalness: 0.02 });
  const matExtTimber = createPSXMaterial({ map: textures.exteriorTimber, roughness: 0.9, metalness: 0.04 });
  const matExtStone = createPSXMaterial({ map: textures.exteriorStone, roughness: 0.95, metalness: 0.02 });
  const matRoofShingle = createPSXMaterial({ map: textures.roofShingle, roughness: 0.88, metalness: 0.08 });
  const matWoodFloor = createPSXMaterial({ map: textures.woodFloor, roughness: 0.78, metalness: 0.04 });
  const matWoodDark = createPSXMaterial({ map: textures.woodDark, roughness: 0.65, metalness: 0.08 });
  const matCarpetLobby = createPSXMaterial({
    map: textures.carpetLobby,
    roughness: 0.95,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const matCarpetCorr = createPSXMaterial({
    map: textures.carpetCorridor,
    roughness: 0.95,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const matCarpetRoom = createPSXMaterial({
    map: textures.carpetRoom,
    roughness: 0.95,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const matTileCheck = createPSXMaterial({ map: textures.tileCheckered, roughness: 0.45, metalness: 0.1 });
  const matTileKitchen = createPSXMaterial({ map: textures.tileKitchen, roughness: 0.55, metalness: 0.08 });
  const matConcrete = createPSXMaterial({ map: textures.concreteBasement, roughness: 0.92, metalness: 0.05 });
  const matBrick = createPSXMaterial({ map: textures.brickSecret, roughness: 0.95, metalness: 0.02 });
  const matAsphalt = createPSXMaterial({ map: textures.asphaltWet, roughness: 0.35, metalness: 0.18 });
  const matGrass = createPSXMaterial({ map: textures.grassMud, roughness: 0.95, metalness: 0.0 });
  const matRust = createPSXMaterial({ map: textures.rustMetal, roughness: 0.72, metalness: 0.65 });
  const matCeiling = createPSXMaterial({ map: textures.ceilingTile, roughness: 0.9, metalness: 0.02 });
  const matFabricBed = createPSXMaterial({ map: textures.fabricBed, roughness: 0.92, metalness: 0.0 });

  const addBox = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    collideId?: string,
    castShadow = false,
    receiveShadow = true,
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    scene.add(mesh);
    if (collideId) {
      collision.addBoxCollider(collideId, x, y, z, w, h, d, true);
    }
    return mesh;
  };

  const addWall = (
    id: string,
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    yBase: number,
    height: number,
    mat: THREE.Material,
    doorOffset?: number,
    doorWidth = 1.6,
    doorHeight = 2.35,
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const thick = 0.24;
    const isX = Math.abs(dx) >= Math.abs(dz);

    if (doorOffset === undefined) {
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;
      const w = isX ? len : thick;
      const d = isX ? thick : len;
      addBox(cx, yBase + height / 2, cz, w, height, d, mat, id, true, true);
      return;
    }

    const leftLen = doorOffset - doorWidth / 2;
    const rightStart = doorOffset + doorWidth / 2;
    const rightLen = len - rightStart;

    if (leftLen > 0.05) {
      const frac = leftLen / 2 / len;
      const cx = x1 + dx * frac;
      const cz = z1 + dz * frac;
      addBox(
        cx,
        yBase + height / 2,
        cz,
        isX ? leftLen : thick,
        height,
        isX ? thick : leftLen,
        mat,
        `${id}_L`,
        true,
        true,
      );
    }
    if (rightLen > 0.05) {
      const frac = (rightStart + rightLen / 2) / len;
      const cx = x1 + dx * frac;
      const cz = z1 + dz * frac;
      addBox(
        cx,
        yBase + height / 2,
        cz,
        isX ? rightLen : thick,
        height,
        isX ? thick : rightLen,
        mat,
        `${id}_R`,
        true,
        true,
      );
    }
    const transomH = height - doorHeight;
    if (transomH > 0.05) {
      const frac = doorOffset / len;
      const cx = x1 + dx * frac;
      const cz = z1 + dz * frac;
      addBox(
        cx,
        yBase + doorHeight + transomH / 2,
        cz,
        isX ? doorWidth : thick,
        transomH,
        isX ? thick : doorWidth,
        mat,
        `${id}_T`,
        true,
        true,
      );
    }
  };

  const addDoor = (
    id: string,
    x: number,
    yBase: number,
    z: number,
    axis: 'x' | 'z',
    width = 1.5,
    locked = false,
    requiredKey?: string,
    isMetal = false,
    label = 'Kapı',
  ) => {
    const frame = buildDoorFrame(axis, width, 2.34, isMetal ? matRust : matWoodDark);
    frame.position.set(x, yBase, z);
    scene.add(frame);

    const pivot = new THREE.Group();
    pivot.position.set(
      axis === 'x' ? x - width / 2 : x,
      yBase,
      axis === 'z' ? z - width / 2 : z,
    );

    const doorMat = isMetal ? matRust : matWoodDark;
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(
        axis === 'x' ? width - 0.06 : 0.1,
        2.28,
        axis === 'z' ? width - 0.06 : 0.1,
      ),
      doorMat,
    );
    leaf.position.set(
      axis === 'x' ? width / 2 : 0,
      1.14,
      axis === 'z' ? width / 2 : 0,
    );
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    pivot.add(leaf);

    const handleMat = createPSXMaterial({ color: 0xb89548, roughness: 0.3, metalness: 0.85 });
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.14), handleMat);
    handle.position.set(
      axis === 'x' ? width - 0.22 : 0,
      1.05,
      axis === 'z' ? width - 0.22 : 0,
    );
    pivot.add(handle);
    scene.add(pivot);

    const col = collision.addBoxCollider(
      `door_col_${id}`,
      x,
      yBase + 1.14,
      z,
      axis === 'x' ? width : 0.22,
      2.28,
      axis === 'z' ? width : 0.22,
      true,
    );

    const controller: DoorController = {
      id,
      pivot,
      collider: col,
      handleMesh: handle,
      handleTiltTimer: 0,
      isOpen: false,
      locked,
      requiredKey,
      targetAngle: 0,
      currentAngle: 0,
    };
    doors.set(id, controller);

    interaction.register({
      id: `door_${id}`,
      mesh: pivot,
      type: 'door',
      enabled: true,
      maxDistance: 3.05,
      getPrompt: () => {
        if (controller.isOpen) return `[E] ${label} kapat`;
        if (controller.locked) {
          if (id === 'front_door') return `[E] ${label} kilidini aç`;
          return `[E] ${label} (Kilitli)`;
        }
        return `[E] ${label} aç`;
      },
      onInteract: () => callbacks.onInteractDoor(controller),
    });
  };

  const addFloorRoom = (
    name: string,
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    y: number,
    mat: THREE.Material,
    surface: SurfaceType,
    indoors = true,
    hasCeiling = true,
    ceilingY = y + 3.4,
  ) => {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;

    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), mat);
    floorMesh.position.set(cx, y - 0.04, cz);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    if (hasCeiling) {
      const ceilMesh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.1, d + 0.04), matCeiling);
      ceilMesh.position.set(cx, ceilingY + 0.05, cz);
      ceilMesh.castShadow = true;
      ceilMesh.receiveShadow = true;
      scene.add(ceilMesh);
    }

    collision.addFloorZone({
      name,
      minX,
      maxX,
      minZ,
      maxZ,
      baseY: y,
      surface,
      indoors,
    });
  };

  const addBed = (x: number, y: number, z: number, rotY = 0, roomInspectId?: string) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 2.05), matWoodDark);
    frame.position.y = 0.22;
    g.add(frame);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.24, 1.95), matFabricBed);
    mattress.position.y = 0.5;
    g.add(mattress);
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.12, 0.42),
      createPSXMaterial({ color: 0x9b978a, roughness: 0.9 }),
    );
    pillow.position.set(0, 0.65, -0.72);
    g.add(pillow);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.95, 0.1), matWoodDark);
    headboard.position.set(0, 0.52, -1.0);
    g.add(headboard);
    scene.add(g);

    const bw = Math.abs(Math.cos(rotY)) > 0.5 ? 1.4 : 2.05;
    const bd = Math.abs(Math.cos(rotY)) > 0.5 ? 2.05 : 1.4;
    collision.addBoxCollider(`bed_${x}_${z}`, x, y + 0.45, z, bw, 0.9, bd, true);

    if (roomInspectId) {
      interaction.register({
        id: `inspect_${roomInspectId}`,
        mesh: g,
        type: 'bed',
        enabled: true,
        getPrompt: () => '[E] Odayı ve yatağı kontrol et',
        onInteract: () => callbacks.onInspectRoom(roomInspectId),
      });
    }
  };

  const addPickupItem = (
    itemId: string,
    label: string,
    x: number,
    y: number,
    z: number,
    color: number,
    size: [number, number, number],
  ) => {
    let mesh: THREE.Object3D;
    if (itemId === 'supurge') {
      mesh = buildBroomProp();
      mesh.position.set(x, y, z);
    } else if (
      itemId === 'resepsiyon_anahtari' ||
      itemId === 'arsiv_anahtari' ||
      itemId === 'yedek_sigorta'
    ) {
      mesh = buildPickupModel(itemId);
      mesh.position.set(x, y, z);
    } else {
      const mat = createPSXMaterial({ color, roughness: 0.45, metalness: 0.35 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
      box.position.set(x, y, z);
      box.castShadow = true;
      mesh = box;
    }
    scene.add(mesh);
    pickupMeshes.set(itemId, mesh);

    interaction.register({
      id: `pickup_${itemId}`,
      mesh,
      type: 'item',
      enabled: true,
      getPrompt: () => `[E] ${label}`,
      onInteract: () => callbacks.onPickupItem(itemId, mesh),
    });
    return mesh;
  };

  const addWallSconce = (x: number, y: number, z: number, rotY: number, color = 0xffbd70, lit = true) => {
    const s = buildWallSconce(color, lit);
    s.position.set(x, y, z);
    s.rotation.y = rotY;
    scene.add(s);
  };

  // =========================================================================
  // 1 & 2. EXTERIOR TERRAIN, OTOPARK & ANA GİRİŞ + ARKA BAHÇE + ÇÖP ALANI
  // =========================================================================
  const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), matGrass);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.set(0, -0.05, -5);
  outerGround.receiveShadow = true;
  scene.add(outerGround);

  // Parking lot asphalt (Otopark)
  addFloorRoom('Otopark', -24, 24, 10.5, 36, 0, matAsphalt, 'asphalt', false, false);
  const stripeMat = createPSXMaterial({
    color: 0x8b8e8c,
    roughness: 0.85,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  for (const sx of [-9, -3, 3, 9]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 4.5), stripeMat);
    line.position.set(sx, 0.015, 22);
    scene.add(line);
  }

  // Semih's Car in Parking Lot
  const semihCar = buildSedanCar();
  semihCar.position.set(-5.8, 0, 22.8);
  semihCar.rotation.y = 0.14;
  scene.add(semihCar);
  collision.addBoxCollider('car_semih', -5.8, 0.8, 22.8, 2.2, 1.6, 4.5, true);
  interaction.register({
    id: 'semih_car_int',
    mesh: semihCar,
    type: 'car',
    enabled: true,
    maxDistance: 3.1,
    getPrompt: () => '[E] Arabanı / Kadir’in kasetini kontrol et',
    onInteract: () => callbacks.onInteractCar(),
  });

  // Unmarked Black Sedan (Night 2 event in Parking Lot)
  const unmarkedCar = buildSedanCar();
  unmarkedCar.position.set(3.2, 0, 24.5);
  unmarkedCar.rotation.y = -0.22;
  unmarkedCar.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (m && m.color && m.color.getHex() === 0x3b4952) {
        (child as THREE.Mesh).material = createPSXMaterial({ color: 0x141518, roughness: 0.35, metalness: 0.45 });
      }
      if (m && m.emissiveIntensity > 0) {
        (child as THREE.Mesh).material = createPSXMaterial({ color: 0x1a1c20, roughness: 0.3 });
      }
    }
  });
  unmarkedCar.visible = false;
  scene.add(unmarkedCar);
  const unmarkedCarCollider = collision.addBoxCollider('car_unmarked', 3.2, 0.8, 24.5, 2.2, 1.6, 4.5, false);
  interaction.register({
    id: 'unmarked_car_int',
    mesh: unmarkedCar,
    type: 'car',
    enabled: false,
    maxDistance: 3.1,
    getPrompt: () => '[E] Plakasız siyah aracı incele',
    onInteract: () => callbacks.onInspectUnmarkedCar(),
  });

  // Abandoned composite hotel van
  const hotelVan = buildHotelVan(matRust);
  hotelVan.position.set(8.5, 0, 20.5);
  hotelVan.rotation.y = -0.15;
  scene.add(hotelVan);
  collision.addBoxCollider('van_park', 8.5, 0.95, 20.5, 2.2, 1.9, 4.6, true);

  // Parking lot street lamp with lantern head
  addBox(-11, 2.5, 16, 0.18, 5.0, 0.18, matRust, 'lamp_post');
  addBox(-11, 5.05, 16, 0.55, 0.14, 0.55, matRust);
  lighting.addCeilingLight(-11, 5.0, 16, 0xffc988, 2.6, 19, 'exterior');

  // Ana Giriş (Main Entrance Porch)
  addFloorRoom('Ana Giriş', -4.2, 4.2, 8.0, 10.6, 0.02, matTileCheck, 'tile', false, true, 3.6);
  addBox(-3.8, 1.8, 10.3, 0.36, 3.6, 0.36, matExtStone, 'porch_col_L', true);
  addBox(3.8, 1.8, 10.3, 0.36, 3.6, 0.36, matExtStone, 'porch_col_R', true);
  // Porch pitched overhang fascia
  addBox(0, 3.85, 9.4, 8.6, 0.35, 2.8, matRoofShingle);

  // Main Hotel Neon Sign ("KARAÇAM OTELİ")
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.signMain,
    emissive: 0xd96b27,
    emissiveMap: textures.signMain,
    emissiveIntensity: 0.95,
    roughness: 0.4,
  });
  const signMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.25, 0.18), signMat);
  signMesh.position.set(0, 4.5, 10.65);
  scene.add(signMesh);
  lighting.addCeilingLight(0, 3.5, 9.6, 0xffaa66, 2.2, 13, 'exterior');

  // Backyard (Arka Bahçe) & Dumpster Area
  addFloorRoom('Çöp Konteyneri Alanı', -23, -12, -22, -13, 0, matAsphalt, 'asphalt', false, false);
  addFloorRoom('Arka Bahçe', -24, 16, -35, -22, 0, matGrass, 'asphalt', false, false);
  addFloorRoom('Arka Bahçe', -12, -5, -26, -22, 0, matGrass, 'asphalt', false, false);
  addFloorRoom('Arka Bahçe', -5, 12, -26, -23, 0, matGrass, 'asphalt', false, false);

  const dumpster1 = buildDumpster();
  dumpster1.position.set(-19.5, 0, -16.5);
  dumpster1.rotation.y = Math.PI / 2;
  scene.add(dumpster1);
  collision.addBoxCollider('dumpster_1', -19.5, 0.7, -16.5, 1.5, 1.4, 2.2, true);

  const dumpster2 = buildDumpster();
  dumpster2.position.set(-19.5, 0, -19.2);
  dumpster2.rotation.y = Math.PI / 2;
  scene.add(dumpster2);
  collision.addBoxCollider('dumpster_2', -19.5, 0.7, -19.2, 1.5, 1.4, 2.2, true);
  lighting.addCeilingLight(-17.2, 3.0, -13.3, 0xdbe699, 1.6, 11, 'exterior');

  const tornPage = buildPaperNoteProp(textures, 'torn');
  tornPage.position.set(-17.8, 0.01, -17.6);
  tornPage.rotation.y = 0.4;
  scene.add(tornPage);
  interaction.register({
    id: 'read_cop_defter',
    mesh: tornPage,
    type: 'note',
    enabled: true,
    getPrompt: () => '[E] Yırtık kayıt sayfasını oku',
    onInteract: () => callbacks.onReadDocument('cop_defter_sayfasi'),
  });

  // Perimeter wooden fences with posts
  for (let x = -28; x <= 28; x += 4) {
    addBox(x, 0.75, 35.5, 3.9, 1.4, 0.14, matWoodDark);
    addBox(x - 1.9, 0.85, 35.5, 0.2, 1.7, 0.22, matWoodDark);
    addBox(x, 0.75, -34.5, 3.9, 1.4, 0.14, matWoodDark);
    addBox(x - 1.9, 0.85, -34.5, 0.2, 1.7, 0.22, matWoodDark);
  }
  for (let z = -34; z <= 35; z += 4) {
    addBox(-29.5, 0.75, z, 0.14, 1.4, 3.9, matWoodDark);
    addBox(29.5, 0.75, z, 0.14, 1.4, 3.9, matWoodDark);
  }

  // Dense InstancedMesh Pine Forest Perimeter (~96 trees, zero draw-call bloat)
  const treeCoords: [number, number][] = [];
  for (let x = -34; x <= 34; x += 6) {
    if (Math.abs(x) > 4) treeCoords.push([x, 38 + (Math.abs(x * 7) % 4)]);
    treeCoords.push([x, -37 - (Math.abs(x * 5) % 4)]);
    if (Math.abs(x) > 8) treeCoords.push([x, 45 + (Math.abs(x * 3) % 5)]);
    treeCoords.push([x, -44 - (Math.abs(x * 11) % 5)]);
  }
  for (let z = -34; z <= 34; z += 6) {
    treeCoords.push([-32 - (Math.abs(z * 3) % 4), z]);
    treeCoords.push([32 + (Math.abs(z * 7) % 4), z]);
    treeCoords.push([-39 - (Math.abs(z * 5) % 5), z]);
    treeCoords.push([39 + (Math.abs(z * 9) % 5), z]);
  }
  const treeCount = treeCoords.length;
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.18, 0.28, 3.0, 6),
    createPSXMaterial({ color: 0x2b1d14, roughness: 0.95 }),
    treeCount,
  );
  const cone1Inst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.85, 2.9, 7),
    createPSXMaterial({ color: 0x132419, roughness: 0.9 }),
    treeCount,
  );
  const cone2Inst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.4, 2.5, 7),
    createPSXMaterial({ color: 0x162b1d, roughness: 0.9 }),
    treeCount,
  );
  const cone3Inst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.95, 2.1, 7),
    createPSXMaterial({ color: 0x193121, roughness: 0.9 }),
    treeCount,
  );
  const dummy = new THREE.Object3D();
  const cTint = new THREE.Color();
  treeCoords.forEach(([tx, tz], idx) => {
    const s = 0.85 + ((Math.abs(tx * 7 + tz * 13) % 35) / 100);
    const ry = ((tx * 19 + tz * 23) % 628) / 100;
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(s, s, s);
    dummy.position.set(tx, 1.5 * s, tz);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 2.6 * s, tz);
    dummy.updateMatrix();
    cone1Inst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 4.1 * s, tz);
    dummy.updateMatrix();
    cone2Inst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 5.4 * s, tz);
    dummy.updateMatrix();
    cone3Inst.setMatrixAt(idx, dummy.matrix);

    const shade = 0.82 + ((idx * 37) % 30) / 100;
    cTint.setRGB(shade, shade, shade);
    cone1Inst.setColorAt(idx, cTint);
    cone2Inst.setColorAt(idx, cTint);
    cone3Inst.setColorAt(idx, cTint);
  });
  for (const im of [trunkInst, cone1Inst, cone2Inst, cone3Inst]) {
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
    scene.add(im);
  }

  // Pale PSX moon in the stormy night sky above the eastern pines
  const moonGroup = new THREE.Group();
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 14),
    new THREE.MeshBasicMaterial({ color: 0x9aa2af, fog: false }),
  );
  const moonHalo = new THREE.Mesh(
    new THREE.CircleGeometry(4.4, 16),
    new THREE.MeshBasicMaterial({
      color: 0x626c7d,
      transparent: true,
      opacity: 0.14,
      fog: false,
      depthWrite: false,
    }),
  );
  moonHalo.position.z = -0.1;
  moonGroup.add(moonHalo, moonDisc);
  moonGroup.position.set(-4, 19, -28);
  moonGroup.lookAt(10.6, 2.35, 18.8);
  scene.add(moonGroup);

  // =========================================================================
  // 3. LOBİ (2-STORY ATRIUM), RESEPSİYON, RESTORAN, MUTFAK
  // =========================================================================
  // Lobi (X: -7..7, Z: -2..8), ceiling at y = 7.0 over open 2-story atrium!
  addFloorRoom('Lobi', -7, 7, -2, 8, 0, matTileCheck, 'tile', true, false);
  // 2F atrium ceiling over Lobby (X: -7..7, Z: 1..8) + East 2F Lobby ceiling (X: 3..7, Z: -2..1)
  addBox(0, 7.1, 4.5, 14.04, 0.2, 7.04, matCeiling, undefined, true, true);
  addBox(5.0, 7.1, -0.5, 4.04, 0.2, 3.04, matCeiling, undefined, true, true);
  // Atrium upper timber crossbeams
  for (const bz of [2.5, 5.5]) {
    addBox(0, 6.85, bz, 13.8, 0.26, 0.28, matWoodDark);
  }
  // 2nd floor edge fascia beam between X: -3..3 at z = 1 (separating 2F corridor floor from atrium)
  addBox(0, 3.48, 1.0, 6.0, 0.28, 0.22, matWoodDark);

  // Lobi 2F Atrium Perimeter Walls (y = 3.6..7.0)
  addWall('lobby_2f_south', -7, 8, 7, 8, 3.6, 3.4, matLobbyWall);
  addWall('lobby_2f_east', 7, -2, 7, 8, 3.6, 3.4, matLobbyWall);
  addWall('lobby_2f_west', -7, 1, -7, 8, 3.6, 3.4, matLobbyWall);
  addWall('cor2f_east_atrium', 3, -2, 3, 1, 3.6, 3.4, matCorrWall);
  // 2F Atrium upper windows on South wall
  for (const wx of [-4.2, 0, 4.2]) {
    const win = buildCurtainedWindow(textures, 2.0, 1.5, true);
    win.position.set(wx, 5.3, 8.0);
    scene.add(win);
  }

  // Grand Wrought-Iron Chandelier suspended in Lobby Atrium
  const chandelier = buildChandelier();
  chandelier.position.set(0.5, 7.0, 4.2);
  scene.add(chandelier);
  lighting.addCeilingLight(0.5, 5.65, 4.2, 0xffe2b3, 2.35, 16, 'main', false, true);

  // Lobi ornate rug (polygonOffset prevents z-fighting)
  const lobbyRug = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.025, 5.4), matCarpetLobby);
  lobbyRug.position.set(0.5, 0.018, 3.2);
  lobbyRug.receiveShadow = true;
  scene.add(lobbyRug);

  const mudMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.1, 0.1),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  mudMesh.position.set(1.2, 0.036, 5.1);
  scene.add(mudMesh);

  // Composite Lobi Seating Armchairs, Coffee Table & Potted Plants (Northeast Lobby Nook, keeping center spine open)
  const chair1 = buildArmchair(0x522224, matWoodDark);
  chair1.position.set(2.8, 0, 0.4);
  chair1.rotation.y = Math.PI * 0.46;
  scene.add(chair1);
  collision.addBoxCollider('lobby_chair_1', 2.8, 0.45, 0.4, 1.0, 0.9, 0.95, true);

  const chair2 = buildArmchair(0x522224, matWoodDark);
  chair2.position.set(5.6, 0, 0.4);
  chair2.rotation.y = -Math.PI * 0.46;
  scene.add(chair2);
  collision.addBoxCollider('lobby_chair_2', 5.6, 0.45, 0.4, 1.0, 0.9, 0.95, true);

  const lTable = buildCoffeeTable(matWoodDark);
  lTable.position.set(4.2, 0, 0.4);
  scene.add(lTable);
  collision.addBoxCollider('lobby_table', 4.2, 0.28, 0.4, 1.32, 0.56, 0.82, true);

  const mugMat = createPSXMaterial({ color: 0x8f342c, roughness: 0.35 });
  addBox(3.98, 0.58, 0.35, 0.28, 0.05, 0.36, createPSXMaterial({ color: 0x2f4338 }));
  addBox(4.45, 0.61, 0.44, 0.1, 0.12, 0.1, mugMat);

  const plantL = buildPottedPlant();
  plantL.position.set(-2.3, 0, 7.2);
  const plantR = buildPottedPlant();
  plantR.position.set(2.3, 0, 7.2);
  scene.add(plantL, plantR);

  // Lobby Paintings, Wall Clock & Sconces
  const lobbyClock = buildWallClock(textures);
  lobbyClock.position.set(-1.9, 2.45, -1.84);
  scene.add(lobbyClock);
  const lobbyArt = buildFramedArt(textures.paintingHotel, 1.4, 1.0);
  lobbyArt.position.set(3.2, 2.0, -1.84);
  scene.add(lobbyArt);
  addWallSconce(-1.6, 2.1, -1.82, 0);
  addWallSconce(1.6, 2.1, -1.82, 0);

  const exitFront = buildExitSign();
  exitFront.position.set(0, 2.65, 7.82);
  scene.add(exitFront);

  // Grand Staircase in Lobby (X: -6.7..-3.8, Z: 4.5 down to -1.5, Y: 0..3.6)
  for (let s = 0; s < 12; s++) {
    const stepY = (s + 0.5) * 0.3;
    const stepZ = 4.25 - s * 0.5;
    addBox(-5.25, stepY / 2, stepZ, 2.7, stepY, 0.52, matWoodDark);
  }
  // Angled staircase handrail + balusters along X = -3.82 (with collision blocker so player stays on stairs)
  const stairStringer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 6.8), matWoodDark);
  stairStringer.position.set(-3.82, 1.85, 1.5);
  stairStringer.rotation.x = Math.atan2(3.6, 6.0);
  scene.add(stairStringer);
  const stairHandrail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 6.9), matWoodDark);
  stairHandrail.position.set(-3.82, 2.72, 1.5);
  stairHandrail.rotation.x = Math.atan2(3.6, 6.0);
  scene.add(stairHandrail);
  for (let s = 0; s < 12; s += 2) {
    const stepTop = (s + 1) * 0.3;
    const stepZ = 4.25 - s * 0.5;
    addBox(-3.82, stepTop + 0.45, stepZ, 0.07, 0.9, 0.07, matWoodDark);
  }
  collision.addBoxCollider('stair_rail_inner', -3.82, 1.85, 2.125, 0.14, 3.7, 4.95, true);
  lighting.addCeilingLight(-5.25, 6.85, 1.5, 0xffe0b2, 1.45, 11, 'main');
  collision.addFloorZone({
    name: 'Lobi Merdiveni',
    minX: -6.8,
    maxX: -3.7,
    minZ: -1.5,
    maxZ: 4.75,
    baseY: 0,
    surface: 'wood',
    indoors: true,
    rampAxis: 'z',
    rampStart: 4.5,
    rampEnd: -1.5,
    rampYStart: 0,
    rampYEnd: 3.6,
  });

  // Lobby South Front Wall with Entrance Double Doors (z = 8)
  addWall('lobby_south', -7, 8, 7, 8, 0, 3.4, matLobbyWall, 7.0, 1.9);
  addDoor('front_door', 0, 0, 8, 'x', 1.8, false, undefined, false, 'Otel Ana Kapısı');

  // Exterior Doorbell Button
  const doorbellPos = new THREE.Vector3(1.32, 1.35, 8.15);
  const bellPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.24, 0.06),
    createPSXMaterial({ color: 0xb89548, roughness: 0.35, metalness: 0.8 }),
  );
  bellPlate.position.copy(doorbellPos);
  scene.add(bellPlate);

  const bellBtnMat = new THREE.MeshStandardMaterial({
    color: 0xf2c96d,
    emissive: 0xd98a2b,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const bellBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 8), bellBtnMat);
  bellBtn.rotation.x = Math.PI / 2;
  bellBtn.position.set(1.32, 1.35, 8.19);
  scene.add(bellBtn);

  const doorbellLight = new THREE.PointLight(0xffb85c, 0.25, 2.5);
  doorbellLight.position.set(1.32, 1.35, 8.28);
  scene.add(doorbellLight);
  let doorbellFlashTimer = 0;

  interaction.register({
    id: 'front_doorbell',
    mesh: bellPlate,
    type: 'switch',
    enabled: true,
    maxDistance: 2.4,
    getPrompt: () => '[E] Kapı zilini çal',
    onInteract: () => {
      doorbellFlashTimer = 1.4;
      callbacks.onRingDoorbell?.();
    },
  });

  // Lobby North / East / West Ground Walls (3.6m tall so zero seam gap under 2F landing!)
  addWall('lobby_north', -7, -2, 7, -2, 0, 3.6, matLobbyWall, 7.0, 2.2);
  addWall('lobby_east', 7, -2, 7, 8, 0, 3.6, matLobbyWall, 6.0, 4.6);
  addWall('lobby_west', -7, -2, -7, 8, 0, 3.6, matLobbyWall, 8.2, 2.2);

  // Rainy exterior glass windows with curtains on Ground South walls
  const addWindow = (wx: number, wy: number, wz: number, withCurtains = true) => {
    const win = buildCurtainedWindow(textures, 2.1, 1.45, withCurtains);
    win.position.set(wx, wy, wz);
    scene.add(win);
  };
  addWindow(-4.2, 1.85, 8.0, true);
  addWindow(4.2, 1.85, 8.0, true);
  addWindow(-12.0, 1.85, 8.0, true);
  addWindow(11.0, 1.85, 8.0, true);

  // Resepsiyon (X: 7..15, Z: 0..8)
  addFloorRoom('Resepsiyon', 7, 15, 0, 8, 0, matTileCheck, 'tile', true, true);
  addBox(11.0, 0.55, 4.2, 4.2, 1.1, 0.8, matWoodDark, 'recep_counter', true);
  addBox(13.0, 0.55, 2.6, 0.8, 1.1, 4.0, matWoodDark, 'recep_counter_side', true);
  addBox(11.0, 1.13, 4.2, 4.32, 0.06, 0.9, matWoodDark);
  const recepStack = buildPaperNoteProp(textures, 'stack');
  recepStack.position.set(12.85, 1.16, 2.4);
  recepStack.rotation.y = 0.14;
  scene.add(recepStack);
  addBox(12.9, 1.16, 1.85, 0.1, 0.12, 0.1, mugMat);
  lighting.addDeskLamp(13.0, 1.16, 3.3, 0xffc67d, 1.3, 'reception');

  // Key Rack & "RESEPSİYON" Wall Sign
  const keyRack = buildReceptionKeyRack(matWoodDark);
  keyRack.position.set(14.82, 1.65, 3.1);
  keyRack.rotation.y = -Math.PI / 2;
  scene.add(keyRack);

  const recSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.45, 0.08),
    createPSXMaterial({ map: textures.signReception, roughness: 0.4 }),
  );
  recSign.position.set(11.5, 2.3, 0.16);
  scene.add(recSign);

  const phone = buildRotaryPhone();
  phone.position.set(10.0, 1.16, 4.2);
  scene.add(phone);
  const phoneLight = new THREE.PointLight(0xff4422, 0, 2.5);
  phoneLight.position.set(10.0, 1.4, 4.2);
  scene.add(phoneLight);

  interaction.register({
    id: 'reception_phone',
    mesh: phone,
    type: 'phone',
    enabled: true,
    getPrompt: () => '[E] Telefonu cevapla',
    onInteract: () => callbacks.onAnswerPhone(),
  });

  // Composite CRT Desktop Computer on Reception Counter (Interactive PMS)
  const pmsPc = buildDesktopComputer();
  pmsPc.position.set(12.2, 1.16, 4.2);
  pmsPc.rotation.y = Math.PI;
  scene.add(pmsPc);
  interaction.register({
    id: 'reception_pms_pc',
    mesh: pmsPc,
    type: 'pms',
    enabled: true,
    getPrompt: () => '[E] Otel Bilgisayarını (PMS) aç',
    onInteract: () => callbacks.onOpenPms(),
  });

  addPickupItem('resepsiyon_anahtari', 'Resepsiyon Anahtarlığını al', 11.2, 1.16, 4.2, 0xd4a946, [0.18, 0.05, 0.24]);
  const noteMesh = buildPaperNoteProp(textures, 'note');
  noteMesh.position.set(10.6, 1.16, 4.25);
  noteMesh.rotation.y = -0.1;
  scene.add(noteMesh);
  interaction.register({
    id: 'read_mudur_notu',
    mesh: noteMesh,
    type: 'note',
    enabled: true,
    getPrompt: () => '[E] Nihat’ın Vardiya Notunu oku',
    onInteract: () => {
      callbacks.onPickupItem('mudur_notu', noteMesh);
      callbacks.onReadDocument('mudur_notu');
    },
  });

  const ledgerMesh = buildLedgerBookProp(textures);
  ledgerMesh.position.set(9.4, 1.16, 4.18);
  scene.add(ledgerMesh);
  interaction.register({
    id: 'reception_ledger',
    mesh: ledgerMesh,
    type: 'note',
    enabled: true,
    getPrompt: () => '[E] Kayıt Defterini incele',
    onInteract: () => callbacks.onInspectLedger(),
  });

  const recepBell = buildServiceBell();
  recepBell.position.set(10.32, 1.16, 4.46);
  scene.add(recepBell);

  const recepChair = buildOfficeChair(matWoodDark);
  recepChair.position.set(12.1, 0, 3.25);
  scene.add(recepChair);

  const switchboardMesh = buildSwitchboardProp(matRust);
  switchboardMesh.position.set(7.24, 1.5, 0.85);
  scene.add(switchboardMesh);
  collision.addBoxCollider('switchboard_col', 7.25, 1.5, 0.85, 0.24, 0.76, 0.76, true);
  interaction.register({
    id: 'old_switchboard',
    mesh: switchboardMesh,
    type: 'tape',
    enabled: true,
    getPrompt: () => '[E] Eski santral hattını dinle',
    onInteract: () => callbacks.onCheckSwitchboard(),
  });

  lighting.addCeilingLight(11.2, 3.4, 4.2, 0xffdfb0, 1.85, 10, 'reception');
  addWall('recep_south', 7, 8, 15, 8, 0, 3.4, matLobbyWall);
  addWall('recep_east', 15, 0, 15, 8, 0, 3.4, matLobbyWall);
  addWall('recep_north', 7, 0, 15, 0, 0, 3.4, matLobbyWall, 4.0, 1.6);
  addDoor('office_door', 11, 0, 0, 'x', 1.5, false, undefined, false, 'Yönetici Ofisi Kapısı');

  // Restoran (X: -17..-7, Z: -2..8)
  addFloorRoom('Restoran', -17, -7, -2, 8, 0, matWoodFloor, 'wood', true, true);
  addWall('rest_south', -17, 8, -7, 8, 0, 3.4, matLobbyWall);
  addWall('rest_west', -17, -2, -17, 8, 0, 3.4, matLobbyWall);
  addWall('rest_north', -17, -2, -7, -2, 0, 3.4, matLobbyWall, 4.5, 1.6);
  addDoor('kitchen_door', -12.5, 0, -2, 'x', 1.5, false, undefined, false, 'Mutfak Kapısı');

  const tablePositions: [number, number][] = [
    [-14.5, 5.2], [-10.0, 5.2], [-14.5, 1.2], [-10.0, 1.2],
  ];
  for (const [tx, tz] of tablePositions) {
    const dining = buildDiningSet(matWoodDark);
    dining.position.set(tx, 0, tz);
    scene.add(dining);
    collision.addBoxCollider(`rest_table_${tx}_${tz}`, tx, 0.42, tz, 1.65, 0.85, 1.32, true);
  }
  const restMenu = buildFramedArt(textures.menuBoard, 1.2, 0.9);
  restMenu.position.set(-16.82, 1.85, 3.0);
  restMenu.rotation.y = Math.PI / 2;
  scene.add(restMenu);
  const restArt = buildFramedArt(textures.paintingMountain, 1.3, 0.95);
  restArt.position.set(-9.2, 1.9, -1.82);
  scene.add(restArt);
  addWallSconce(-16.82, 2.0, 5.2, Math.PI / 2);
  addWallSconce(-16.82, 2.0, 0.8, Math.PI / 2);
  lighting.addCeilingLight(-12.0, 3.4, 3.2, 0xffc88a, 1.75, 12, 'main');

  // Mutfak (X: -17..-8, Z: -13..-2)
  addFloorRoom('Mutfak', -17, -8, -13, -2, 0, matTileKitchen, 'tile', true, true);
  addWall('kit_west', -17, -13, -17, -2, 0, 3.4, matTileKitchen);
  addWall('kit_north', -17, -13, -8, -13, 0, 3.4, matTileKitchen, 4.0, 1.6);
  addDoor('kitchen_back_door', -13, 0, -13, 'x', 1.5, false, undefined, true, 'Arka Çıkış Kapısı');

  const steelMat = createPSXMaterial({ color: 0x82898c, roughness: 0.35, metalness: 0.78 });
  addBox(-15.8, 0.48, -7.5, 1.2, 0.96, 4.5, steelMat, 'kit_prep', true);
  // Colliders for interactive fridge & stove (visual interactive 3D models built by KitchenWorkSystem)
  collision.addBoxCollider('kit_fridge', -15.9, 1.05, -4.0, 1.1, 2.1, 1.2, true);
  collision.addBoxCollider('kit_stove', -15.8, 0.48, -11.2, 1.15, 0.96, 1.3, true);
  addBox(-10.2, 0.48, -9.5, 1.2, 0.96, 3.2, steelMat, 'kit_island', true);
  const kitExtinguisher = buildFireExtinguisher();
  kitExtinguisher.position.set(-8.35, 0, -12.3);
  scene.add(kitExtinguisher);
  const exitKit = buildExitSign();
  exitKit.position.set(-13, 2.6, -12.82);
  scene.add(exitKit);
  lighting.addCeilingLight(-12.5, 3.4, -7.5, 0xd8ebd8, 1.9, 11, 'main');

  // =========================================================================
  // 4. BİRİNCİ KAT KORİDORU, YÖNETİCİ OFİSİ, PERSONEL, ÇAMAŞIR, DEPO
  // =========================================================================
  addFloorRoom('Birinci Kat Koridoru', -3, 3, -14, -2, 0, matWoodFloor, 'wood', true, true);
  addFloorRoom('Birinci Kat Koridoru', -8, -3, -6, -3, 0, matWoodFloor, 'wood', true, true);
  addFloorRoom('Birinci Kat Koridoru', 3, 7, -6, -3, 0, matWoodFloor, 'wood', true, true);

  const corrRunner = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.025, 11.4), matCarpetCorr);
  corrRunner.position.set(0, 0.018, -8);
  scene.add(corrRunner);

  addWallSconce(-2.82, 2.0, -7.0, Math.PI / 2);
  addWallSconce(2.82, 2.0, -9.2, -Math.PI / 2);
  const corrExtinguisher = buildFireExtinguisher();
  corrExtinguisher.position.set(2.68, 0, -13.3);
  scene.add(corrExtinguisher);

  lighting.addCeilingLight(0, 3.4, -5.0, 0xdbe0c8, 1.55, 10, 'main');
  lighting.addCeilingLight(0, 3.4, -11.5, 0xdbe0c8, 1.55, 10, 'corridor_bulb');
  lighting.addCeilingLight(0.5, 3.3, -1.2, 0xbb2211, 1.2, 11, 'emergency', true);
  lighting.addCeilingLight(0, 3.3, -8.5, 0xbb2211, 1.2, 11, 'emergency', true);
  lighting.addCeilingLight(0, 3.3, -18.5, 0xbb2211, 1.2, 11, 'emergency', true);

  addWall('corr_west_branch_N', -8, -3, -3, -3, 0, 3.4, matCorrWall);
  addWall('corr_west_branch_S', -8, -6, -3, -6, 0, 3.4, matCorrWall);
  addWall('kit_east_south', -8, -3, -8, -2, 0, 3.4, matCorrWall);
  addWall('kit_east_door_wall', -8, -6, -8, -3, 0, 3.4, matCorrWall, 1.5, 1.55);
  addWall('kit_east_north', -8, -13, -8, -6, 0, 3.4, matCorrWall);
  addDoor('kit_corr_door', -8, 0, -4.5, 'z', 1.5, false, undefined, false, 'Mutfak Servis Kapısı');

  // East Service Branch with recessed 3D Service Elevator at (5.05, 0, -2.96)
  addWall('corr_east_branch_S', 3, -3, 7, -3, 0, 3.4, matCorrWall, 2.05, 1.82, 2.52);
  addWall('corr_east_branch_N', 3, -6, 7, -6, 0, 3.4, matCorrWall);
  addWall('corr_west_lobby_stub', -3, -3, -3, -2, 0, 3.4, matCorrWall);
  addWall('corr_east_lobby_stub', 3, -3, 3, -2, 0, 3.4, matCorrWall);

  const serviceElevator = buildServiceElevator(textures);
  serviceElevator.position.set(5.05, 0, -2.96);
  serviceElevator.rotation.y = Math.PI;
  scene.add(serviceElevator);
  collision.addBoxCollider('elevator_doors_col', 5.05, 1.25, -2.8, 1.86, 2.5, 0.48, true);
  interaction.register({
    id: 'service_elevator_doors',
    mesh: serviceElevator,
    type: 'door',
    enabled: true,
    maxDistance: 2.8,
    getPrompt: () => '[E] Servis Asansörü Kapısı (Arızalı)',
    onInteract: () => {
      callbacks.onReadDocument('elevator_locked_notice');
    },
  });

  // Yönetici Ofisi (X: 7..15, Z: -6..0) - Clean boundary aligned at Z=-6 with Personel Odası
  addFloorRoom('Yönetici Ofisi', 7, 15, -6, 0, 0, matWoodFloor, 'wood', true, true);
  addWall('off_east', 15, -6, 15, 0, 0, 3.4, matLobbyWall);
  addWall('off_north', 7, -6, 15, -6, 0, 3.4, matLobbyWall);
  addWall('off_west_1', 7, -3, 7, 0, 0, 3.4, matLobbyWall);
  addWall('off_west_door', 7, -6, 7, -3, 0, 3.4, matLobbyWall, 1.5, 1.55);
  addDoor('off_corr_door', 7, 0, -4.5, 'z', 1.5, false, undefined, false, 'Ofis Koridor Kapısı');

  addBox(12.2, 0.42, -4.2, 2.2, 0.84, 1.1, matWoodDark, 'mgr_desk', true);
  const mgrStack = buildPaperNoteProp(textures, 'stack');
  mgrStack.position.set(11.5, 0.84, -4.25);
  mgrStack.rotation.y = -0.22;
  scene.add(mgrStack);
  addBox(11.6, 0.91, -3.85, 0.1, 0.12, 0.1, mugMat);
  const offChair = buildOfficeChair(matWoodDark);
  offChair.position.set(12.2, 0, -5.05);
  scene.add(offChair);
  lighting.addDeskLamp(12.9, 0.84, -4.35, 0xffc478, 1.25, 'main');
  addBox(14.3, 0.7, -1.5, 0.9, 1.4, 0.9, matRust, 'mgr_safe', true);
  const offPainting = buildFramedArt(textures.paintingMountain, 1.2, 0.88);
  offPainting.position.set(12.2, 1.9, -5.82);
  scene.add(offPainting);
  addPickupItem('arsiv_anahtari', 'Paslı Arşiv Anahtarlığını al', 12.1, 0.84, -4.1, 0x8f6b3a, [0.16, 0.04, 0.22]);
  lighting.addCeilingLight(11.0, 3.4, -3.0, 0xffd59e, 1.5, 9, 'main');

  // Depo (X: -8..-3, Z: -14..-6)
  addFloorRoom('Depo', -8, -3, -14, -6, 0, matConcrete, 'tile', true, true);
  addWall('depo_east', -3, -14, -3, -6, 0, 3.4, matCorrWall, 4.0, 1.5);
  addWall('depo_west', -8, -14, -8, -6, 0, 3.4, matConcrete);
  // Split north wall at Z=-14 cleanly against r101_south (-11..-5) so zero coplanar Z-fighting!
  addBox(-6.5, 1.7, -13.94, 3.0, 3.4, 0.12, matConcrete, 'depo_north_concrete', true, true);
  addWall('depo_north_east', -5, -14, -3, -14, 0, 3.4, matConcrete);
  addDoor('depo_door', -3, 0, -10, 'z', 1.45, true, 'resepsiyon_anahtari', false, 'Depo Kapısı');

  addBox(-7.1, 0.55, -8.2, 1.0, 1.1, 1.2, matWoodDark, 'depo_crate_1', true);
  const depoRack = buildStorageRack(matRust, matWoodDark);
  depoRack.position.set(-7.0, 0, -12.2);
  scene.add(depoRack);
  collision.addBoxCollider('depo_shelf', -7.0, 0.9, -12.2, 0.9, 1.8, 2.2, true);
  addPickupItem('yedek_sigorta', 'Yedek Sigortayı al (30A)', -6.55, 0.93, -12.15, 0xd9c273, [0.22, 0.12, 0.14]);
  lighting.addCeilingLight(-5.5, 3.4, -10.0, 0xcfd6c5, 1.3, 8, 'main');

  // Personel Odası (X: 3..11, Z: -10..-6)
  addFloorRoom('Personel Odası', 3, 11, -10, -6, 0, matWoodFloor, 'wood', true, true);
  addWall('pers_west', 3, -10, 3, -6, 0, 3.4, matCorrWall, 2.0, 1.5);
  addWall('pers_east', 11, -10, 11, -6, 0, 3.4, matCorrWall);
  addWall('pers_north', 3, -10, 11, -10, 0, 3.4, matCorrWall);
  addDoor('pers_door', 3, 0, -8, 'z', 1.45, true, 'resepsiyon_anahtari', false, 'Personel Odası Kapısı');

  addBox(7.2, 0.4, -8.0, 1.6, 0.8, 1.0, matWoodDark, 'pers_table', true);
  const persChair = buildOfficeChair(matWoodDark);
  persChair.position.set(7.2, 0, -8.85);
  scene.add(persChair);
  lighting.addDeskLamp(7.75, 0.8, -8.1, 0xffd08a, 1.15, 'main');
  addBox(6.65, 0.86, -7.85, 0.1, 0.12, 0.1, mugMat);

  // Frozen 14 Kasım 2010 calendar
  const calMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.65, 0.48),
    createPSXMaterial({ map: textures.calendar2010, roughness: 0.8 }),
  );
  calMesh.position.set(10.84, 1.75, -9.2);
  scene.add(calMesh);

  const persLockerMesh = addBox(10.3, 1.0, -8.0, 0.8, 2.0, 2.4, matRust, 'pers_lockers', true);
  interaction.register({
    id: 'hide_pers_lockers',
    mesh: persLockerMesh,
    type: 'door',
    enabled: true,
    getPrompt: () => '[E] Soyunma dolabına saklan',
    onInteract: () =>
      callbacks.onToggleHide(
        'Personel Soyunma Dolabı',
        new THREE.Vector3(9.55, 0, -8.0),
        Math.PI / 2,
        new THREE.Vector3(10.3, 0, -8.0),
      ),
  });
  const corkBoard = buildCorkBoardProp(textures, matWoodDark);
  corkBoard.position.set(7.2, 1.65, -6.15);
  scene.add(corkBoard);
  interaction.register({
    id: 'read_personel_pano',
    mesh: corkBoard,
    type: 'note',
    enabled: true,
    getPrompt: () => '[E] Personel İlan Panosunu oku',
    onInteract: () => callbacks.onReadDocument('personel_panosu'),
  });

  const logbook = buildLedgerBookProp(textures);
  logbook.position.set(7.2, 0.8, -8.0);
  scene.add(logbook);
  interaction.register({
    id: 'finish_shift_book',
    mesh: logbook,
    type: 'note',
    enabled: true,
    getPrompt: () => '[E] Vardiya Defterini İmzala (Geceyi Bitir)',
    onInteract: () => callbacks.onFinishShift(),
  });
  lighting.addCeilingLight(7.0, 3.4, -8.0, 0xffdfb3, 1.5, 9, 'main');

  // Çamaşır Odası (X: 3..11, Z: -14..-10)
  addFloorRoom('Çamaşır Odası', 3, 11, -14, -10, 0, matTileKitchen, 'tile', true, true);
  addWall('laundry_west', 3, -14, 3, -10, 0, 3.4, matCorrWall, 2.0, 1.5);
  addWall('laundry_east', 11, -14, 11, -10, 0, 3.4, matCorrWall);
  // Split north wall at Z=-14 cleanly against bstair_south_top (5..14) so ZERO diagonal Z-fighting!
  addWall('laundry_north_w', 3, -14, 5, -14, 0, 3.4, matCorrWall);
  addBox(8.0, 1.7, -13.94, 6.0, 3.4, 0.12, matCorrWall, 'laundry_north_e', true, true);
  addDoor('laundry_door', 3, 0, -12, 'z', 1.45, true, 'resepsiyon_anahtari', false, 'Çamaşır Odası Kapısı');

  const washer1 = buildWasherUnit();
  washer1.position.set(9.6, 0, -12.8);
  const washer2 = buildWasherUnit();
  washer2.position.set(8.2, 0, -12.8);
  scene.add(washer1, washer2);
  collision.addBoxCollider('washer_1', 9.6, 0.5, -12.8, 1.0, 1.0, 1.0, true);
  collision.addBoxCollider('washer_2', 8.2, 0.5, -12.8, 1.0, 1.0, 1.0, true);
  addPickupItem('supurge', 'Ahşap Saplı Süpürgeyi al', 5.2, 0, -13.45, 0x8c633a, [0.16, 1.4, 0.16]);
  lighting.addCeilingLight(7.0, 3.4, -12.0, 0xd8e8dc, 1.5, 9, 'main');

  // =========================================================================
  // 5. KUZEY KANADI, MÜŞTERİ ODALARI (101, 102) VE BODRUM MERDİVENİ
  // =========================================================================
  addFloorRoom('Kuzey Kanadı', -5, 5, -23, -14, 0, matWoodFloor, 'wood', true, true);
  addWall('north_wing_entry', -5, -14, 5, -14, 0, 3.4, matNorthWall, 5.0, 1.9);
  addDoor('north_wing_door', 0, 0, -14, 'x', 1.8, false, undefined, false, 'Kuzey Kanadı Kapısı');
  addWall('north_wing_back', -5, -23, 5, -23, 0, 3.4, matNorthWall, 5.0, 1.6);
  addDoor('north_back_door', 0, 0, -23, 'x', 1.5, false, undefined, true, 'Arka Bahçe Kapısı');

  const northRunner = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.025, 8.2), matCarpetCorr);
  northRunner.position.set(0, 0.018, -18.5);
  scene.add(northRunner);
  addWallSconce(-4.82, 2.0, -16.5, Math.PI / 2, 0x99b3c4);
  addWallSconce(4.82, 2.0, -18.5, -Math.PI / 2, 0x99b3c4);
  const exitNorth = buildExitSign();
  exitNorth.position.set(0, 2.6, -22.82);
  scene.add(exitNorth);
  lighting.addCeilingLight(0, 3.4, -18.5, 0x8ea6b8, 1.6, 11, 'north');

  // Müşteri Odası 101 (X: -11..-5, Z: -23..-14)
  addFloorRoom('Müşteri Odası 101', -11, -5, -23, -14, 0, matWoodFloor, 'carpet', true, true);
  addWall('r101_east', -5, -23, -5, -14, 0, 3.4, matRoomWarm, 4.5, 1.5);
  addWall('r101_west', -11, -23, -11, -14, 0, 3.4, matRoomWarm);
  addWall('r101_north', -11, -23, -5, -23, 0, 3.4, matRoomWarm);
  // Split south wall cleanly against depo_north (-8..-3, Z=-14)
  addWall('r101_south_w', -11, -14, -8, -14, 0, 3.4, matRoomWarm);
  addBox(-6.5, 1.7, -14.06, 3.0, 3.4, 0.12, matRoomWarm, 'r101_south_e', true, true);
  addDoor('r101_door', -5, 0, -18.5, 'z', 1.45, false, undefined, false, 'Oda 101 Kapısı');
  addBed(-9.2, 0, -20.5, 0, 'oda_101');
  const r101Nightstand = buildNightstand(matWoodDark);
  r101Nightstand.position.set(-10.3, 0, -21.8);
  scene.add(r101Nightstand);
  collision.addBoxCollider('r101_nightstand', -10.3, 0.3, -21.8, 0.55, 0.6, 0.55, true);
  lighting.addDeskLamp(-10.3, 0.6, -21.8, 0xffc688, 0.95, 'north');

  const r101Rug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 3.2), matCarpetRoom);
  r101Rug.position.set(-7.8, 0.015, -18.8);
  scene.add(r101Rug);
  const r101Desk = buildDeskAndTV(matWoodDark, textures);
  r101Desk.position.set(-6.6, 0, -22.45);
  scene.add(r101Desk);
  collision.addBoxCollider('r101_desk', -6.6, 0.55, -22.45, 1.15, 1.1, 0.68, true);
  const r101Toilet = buildToiletFixture();
  r101Toilet.position.set(-6.2, 0, -14.55);
  r101Toilet.rotation.y = Math.PI;
  scene.add(r101Toilet);
  const r101Art = buildFramedArt(textures.paintingMountain, 1.1, 0.8);
  r101Art.position.set(-9.2, 1.75, -22.84);
  scene.add(r101Art);

  const r101Wardrobe = buildWardrobe(matWoodDark);
  r101Wardrobe.position.set(-9.5, 0, -15.5);
  r101Wardrobe.rotation.y = Math.PI / 2;
  scene.add(r101Wardrobe);
  collision.addBoxCollider('r101_wardrobe', -9.5, 0.9, -15.5, 1.0, 1.8, 0.75, true);
  interaction.register({
    id: 'hide_r101_wardrobe',
    mesh: r101Wardrobe,
    type: 'door',
    enabled: true,
    getPrompt: () => '[E] Oda 101 gardırobuna saklan',
    onInteract: () =>
      callbacks.onToggleHide(
        'Oda 101 Gardırobu',
        new THREE.Vector3(-8.8, 0, -15.5),
        -Math.PI / 2,
        new THREE.Vector3(-9.5, 0, -15.5),
      ),
  });
  lighting.addCeilingLight(-8.0, 3.4, -18.5, 0xffd2a6, 1.2, 8, 'north');

  // Müşteri Odası 102 (X: 5..11, Z: -23..-18)
  addFloorRoom('Müşteri Odası 102', 5, 11, -23, -18, 0, matWoodFloor, 'carpet', true, true);
  addWall('r102_west', 5, -23, 5, -18, 0, 3.4, matRoomCold, 2.5, 1.5);
  addWall('r102_east', 11, -23, 11, -18, 0, 3.4, matRoomCold);
  addWall('r102_north', 5, -23, 11, -23, 0, 3.4, matRoomCold);
  // Split south wall cleanly against bstair_north (5..14, Z=-18)
  addBox(8.0, 1.7, -18.06, 6.0, 3.4, 0.12, matRoomCold, 'r102_south_split', true, true);
  addDoor('r102_door', 5, 0, -20.5, 'z', 1.45, false, undefined, false, 'Oda 102 Kapısı');
  addBed(9.2, 0, -21.2, 0, 'oda_102');

  const r102Rug = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 2.2), matCarpetRoom);
  r102Rug.position.set(7.4, 0.015, -20.5);
  scene.add(r102Rug);
  const r102Toilet = buildToiletFixture();
  r102Toilet.position.set(7.2, 0, -22.55);
  scene.add(r102Toilet);
  const r102Art = buildFramedArt(textures.paintingHotel, 1.0, 0.75);
  r102Art.position.set(10.82, 1.75, -20.8);
  r102Art.rotation.y = -Math.PI / 2;
  scene.add(r102Art);

  // Relocated wardrobe clear of bin_102 (10.2, 0, -18.7)!
  const r102Wardrobe = buildWardrobe(matWoodDark);
  r102Wardrobe.position.set(6.8, 0, -18.55);
  r102Wardrobe.rotation.y = Math.PI;
  scene.add(r102Wardrobe);
  collision.addBoxCollider('r102_wardrobe', 6.8, 0.9, -18.55, 1.0, 1.8, 0.75, true);
  interaction.register({
    id: 'hide_r102_wardrobe',
    mesh: r102Wardrobe,
    type: 'door',
    enabled: true,
    getPrompt: () => '[E] Oda 102 gardırobuna saklan',
    onInteract: () =>
      callbacks.onToggleHide(
        'Oda 102 Gardırobu',
        new THREE.Vector3(6.8, 0, -19.45),
        0,
        new THREE.Vector3(6.8, 0, -18.55),
      ),
  });
  lighting.addCeilingLight(8.0, 3.4, -20.5, 0xffd2a6, 1.2, 8, 'north');

  // Bodrum Merdiven Boşluğu (X: 5..14, Z: -18..-14) - Non-overlapping split skins against Laundry & Oda 102
  addWall('bstair_west', 5, -18, 5, -14, 0, 3.4, matConcrete, 2.0, 1.5);
  addBox(8.0, 1.7, -14.06, 6.0, 3.4, 0.12, matConcrete, 'bstair_south_top_w', true, true);
  addBox(8.0, -0.2, -14.0, 6.0, 0.4, 0.24, matConcrete, 'bstair_south_slab', true, true);
  addWall('bstair_south_top_e', 11, -14, 14, -14, -0.4, 3.8, matConcrete);
  addWall('bstair_south_land', 11.5, -14, 14, -14, -3.6, 3.2, matConcrete);
  addWall('bstair_south_b_w', 5, -14, 8.2, -14, -3.6, 3.2, matConcrete);
  addBox(8.0, 1.7, -17.94, 6.0, 3.4, 0.12, matConcrete, 'bstair_north_split', true, true);
  addBox(8.25, -0.2, -18.0, 6.5, 0.4, 0.24, matConcrete, 'bstair_north_slab', true, true);
  addWall('bstair_north_mid', 11, -18, 11.5, -18, 0, 3.4, matConcrete);
  addWall('bstair_north_e', 11.5, -18, 14, -18, -3.6, 7.0, matConcrete);
  addWall('bstair_east', 14, -18, 14, -14, -3.6, 7.0, matConcrete);
  addBox(9.5, 3.5, -16, 9.0, 0.2, 4.0, matCeiling, undefined, true, true);
  addDoor('basement_top_door', 5, 0, -16, 'z', 1.45, false, undefined, true, 'Bodrum İniş Kapısı');

  for (let s = 0; s < 12; s++) {
    const stepX = 5.75 + s * 0.5;
    const stepY = -0.15 - s * 0.3;
    addBox(stepX, stepY - 0.15, -16, 0.52, 0.3, 3.6, matConcrete);
  }
  collision.addFloorZone({
    name: 'Bodrum Merdiveni',
    minX: 5.0,
    maxX: 11.5,
    minZ: -18.0,
    maxZ: -14.0,
    baseY: 0,
    surface: 'metal',
    indoors: true,
    rampAxis: 'x',
    rampStart: 5.5,
    rampEnd: 11.5,
    rampYStart: 0,
    rampYEnd: -3.6,
  });
  addFloorRoom('Bodrum İniş Holü', 11.5, 14, -18, -14, -3.6, matConcrete, 'metal', true, false);
  lighting.addCeilingLight(9.0, 2.2, -16, 0xaa3322, 1.2, 9, 'basement', true);

  // =========================================================================
  // 6. İKİNCİ KAT KORİDORU VE MÜŞTERİ ODALARI (201, 202, 203, Mühürlü 217)
  // =========================================================================
  // 2F Landing strictly north of top step (Z: -2..-1.0) so stairs Z: -1.0..4.5 stay 100% open overhead!
  addFloorRoom('İkinci Kat Koridoru', -7, -3, -2, -1.0, 3.6, matWoodFloor, 'wood', true, true, 7.0);
  addBox(-5.0, 7.05, 0.0, 4.04, 0.1, 2.04, matCeiling, undefined, true, true);
  addBox(-5.0, 3.56, -1.0, 4.0, 0.1, 0.14, matWoodDark);
  addFloorRoom('İkinci Kat Koridoru', -3, 3, -21, 1, 3.6, matWoodFloor, 'wood', true, true, 7.0);
  const runner2F = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.025, 20.5), matCarpetCorr);
  runner2F.position.set(0, 3.618, -10.5);
  scene.add(runner2F);

  // Open Balcony Overlook above Lobby (X: -3.7..3 at z = 0.92) with carved rail & balusters!
  addBox(-0.35, 4.55, 0.92, 6.7, 0.1, 0.16, matWoodDark);
  addBox(-0.35, 3.68, 0.92, 6.7, 0.12, 0.16, matWoodDark);
  for (let bx = -3.3; bx <= 2.7; bx += 0.6) {
    addBox(bx, 4.12, 0.92, 0.08, 0.84, 0.08, matWoodDark);
  }
  collision.addBoxCollider('balcony_rail', -0.35, 4.1, 0.92, 6.7, 1.0, 0.18, true);

  // 2F stairwell safety rail ONLY along z = -0.9..0.92 so X: -5.25 -> 0 at z = -1.2 is 100% OPEN!
  addBox(-3.7, 4.55, 0.0, 0.12, 0.1, 1.85, matWoodDark);
  addBox(-3.7, 3.68, 0.0, 0.12, 0.12, 1.85, matWoodDark);
  for (const bz of [-0.85, -0.3, 0.28, 0.85]) {
    addBox(-3.7, 4.12, bz, 0.08, 0.84, 0.08, matWoodDark);
  }
  collision.addBoxCollider('stair2f_rail', -3.7, 4.1, 0.0, 0.16, 1.0, 1.85, true);
  addWall('cor2f_west_front', -7, -2, -7, 1, 3.6, 3.4, matCorrWall);
  addWall('cor2f_north', -3, -21, 3, -21, 3.6, 3.4, matNorthWall);
  // Close NW 2F corridor gap (-3, -21..-20)
  addWall('cor2f_nw_close', -3, -21, -3, -20, 3.6, 3.4, matNorthWall);

  addWallSconce(-2.82, 5.5, -11.0, Math.PI / 2);
  addWallSconce(2.82, 5.5, -11.0, -Math.PI / 2);
  const f2Extinguisher = buildFireExtinguisher();
  f2Extinguisher.position.set(2.68, 3.6, -20.2);
  scene.add(f2Extinguisher);

  lighting.addCeilingLight(0, 7.0, -4.5, 0xdde0c5, 1.4, 10, 'main');
  lighting.addCeilingLight(0, 7.0, -14.5, 0x99aab8, 1.4, 10, 'north');

  // Oda 201 (X: -11..-3, Z: -10..-2, y = 3.6)
  addFloorRoom('Müşteri Odası 201', -11, -3, -10, -2, 3.6, matWoodFloor, 'carpet', true, true, 7.0);
  addWall('r201_east', -3, -10, -3, -2, 3.6, 3.4, matRoomWarm, 4.0, 1.5);
  addWall('r201_west', -11, -10, -11, -2, 3.6, 3.4, matRoomWarm);
  addWall('r201_south', -11, -2, -3, -2, 3.6, 3.4, matRoomWarm);
  addWall('r201_north', -11, -10, -3, -10, 3.6, 3.4, matRoomWarm);
  addDoor('r201_door', -3, 3.6, -6, 'z', 1.45, false, undefined, false, 'Oda 201 Kapısı');
  addBed(-8.8, 3.6, -6.2, Math.PI / 2, 'oda_201');
  const r201Nightstand = buildNightstand(matWoodDark);
  r201Nightstand.position.set(-9.8, 3.6, -4.8);
  scene.add(r201Nightstand);
  collision.addBoxCollider('r201_nightstand', -9.8, 3.9, -4.8, 0.55, 0.6, 0.55, true);
  lighting.addDeskLamp(-9.8, 4.2, -4.8, 0xffc688, 1.0, 'main');

  const r201Rug = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.02, 2.8), matCarpetRoom);
  r201Rug.position.set(-6.0, 3.615, -6.0);
  scene.add(r201Rug);
  const r201Desk = buildDeskAndTV(matWoodDark, textures);
  r201Desk.position.set(-5.8, 3.6, -2.6);
  r201Desk.rotation.y = Math.PI;
  scene.add(r201Desk);
  collision.addBoxCollider('r201_desk', -5.8, 4.15, -2.6, 1.15, 1.1, 0.68, true);
  const r201Toilet = buildToiletFixture();
  r201Toilet.position.set(-10.45, 3.6, -9.2);
  r201Toilet.rotation.y = Math.PI / 2;
  scene.add(r201Toilet);
  const r201Art = buildFramedArt(textures.paintingMountain, 1.2, 0.85);
  r201Art.position.set(-10.82, 5.35, -6.2);
  r201Art.rotation.y = Math.PI / 2;
  scene.add(r201Art);

  const r201Wardrobe = buildWardrobe(matWoodDark);
  r201Wardrobe.position.set(-9.8, 3.6, -3.2);
  r201Wardrobe.rotation.y = Math.PI / 2;
  scene.add(r201Wardrobe);
  collision.addBoxCollider('r201_wardrobe', -9.8, 4.5, -3.2, 0.75, 1.8, 1.0, true);
  interaction.register({
    id: 'hide_r201_wardrobe',
    mesh: r201Wardrobe,
    type: 'door',
    enabled: true,
    getPrompt: () => '[E] Oda 201 gardırobuna saklan',
    onInteract: () =>
      callbacks.onToggleHide(
        'Oda 201 Gardırobu',
        new THREE.Vector3(-9.1, 3.6, -3.2),
        -Math.PI / 2,
        new THREE.Vector3(-9.8, 3.6, -3.2),
      ),
  });
  lighting.addCeilingLight(-7.0, 7.0, -6.0, 0xffd2a6, 1.1, 8, 'main');

  // Oda 202 (X: 3..11, Z: -10..-2, y = 3.6)
  addFloorRoom('Müşteri Odası 202', 3, 11, -10, -2, 3.6, matWoodFloor, 'carpet', true, true, 7.0);
  addWall('r202_west', 3, -10, 3, -2, 3.6, 3.4, matRoomWarm, 4.0, 1.5);
  addWall('r202_east', 11, -10, 11, -2, 3.6, 3.4, matRoomWarm);
  addWall('r202_south', 3, -2, 11, -2, 3.6, 3.4, matRoomWarm);
  addWall('r202_north', 3, -10, 11, -10, 3.6, 3.4, matRoomWarm);
  addDoor('r202_door', 3, 3.6, -6, 'z', 1.45, false, undefined, false, 'Oda 202 Kapısı');
  addBed(8.8, 3.6, -6.2, -Math.PI / 2, 'oda_202');

  const r202Rug = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.02, 2.8), matCarpetRoom);
  r202Rug.position.set(6.0, 3.615, -6.0);
  scene.add(r202Rug);
  const r202Desk = buildDeskAndTV(matWoodDark, textures);
  r202Desk.position.set(6.0, 3.6, -2.6);
  r202Desk.rotation.y = Math.PI;
  scene.add(r202Desk);
  collision.addBoxCollider('r202_desk', 6.0, 4.15, -2.6, 1.15, 1.1, 0.68, true);
  const r202Toilet = buildToiletFixture();
  r202Toilet.position.set(10.45, 3.6, -9.2);
  r202Toilet.rotation.y = -Math.PI / 2;
  scene.add(r202Toilet);
  const r202Art = buildFramedArt(textures.paintingHotel, 1.2, 0.85);
  r202Art.position.set(10.82, 5.35, -6.2);
  r202Art.rotation.y = -Math.PI / 2;
  scene.add(r202Art);

  const r202Wardrobe = buildWardrobe(matWoodDark);
  r202Wardrobe.position.set(9.8, 3.6, -3.2);
  r202Wardrobe.rotation.y = -Math.PI / 2;
  scene.add(r202Wardrobe);
  collision.addBoxCollider('r202_wardrobe', 9.8, 4.5, -3.2, 0.75, 1.8, 1.0, true);
  interaction.register({
    id: 'hide_r202_wardrobe',
    mesh: r202Wardrobe,
    type: 'door',
    enabled: true,
    getPrompt: () => '[E] Oda 202 gardırobuna saklan',
    onInteract: () =>
      callbacks.onToggleHide(
        'Oda 202 Gardırobu',
        new THREE.Vector3(9.1, 3.6, -3.2),
        Math.PI / 2,
        new THREE.Vector3(9.8, 3.6, -3.2),
      ),
  });
  lighting.addCeilingLight(7.0, 7.0, -6.0, 0xffd2a6, 1.1, 8, 'main');

  // Oda 203 (X: -11..-3, Z: -20..-10, y = 3.6)
  addFloorRoom('Müşteri Odası 203', -11, -3, -20, -10, 3.6, matWoodFloor, 'carpet', true, true, 7.0);
  addWall('r203_east', -3, -20, -3, -10, 3.6, 3.4, matRoomCold, 5.0, 1.5);
  addWall('r203_west', -11, -20, -11, -10, 3.6, 3.4, matRoomCold);
  addWall('r203_north', -11, -20, -3, -20, 3.6, 3.4, matRoomCold);
  addDoor('r203_door', -3, 3.6, -15, 'z', 1.45, false, undefined, false, 'Oda 203 Kapısı');
  addBed(-8.8, 3.6, -15.2, Math.PI / 2, 'oda_203');

  const r203Rug = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.02, 3.0), matCarpetRoom);
  r203Rug.position.set(-6.0, 3.615, -15.0);
  scene.add(r203Rug);
  const r203Wardrobe = buildWardrobe(matWoodDark);
  r203Wardrobe.position.set(-9.8, 3.6, -11.4);
  r203Wardrobe.rotation.y = Math.PI / 2;
  scene.add(r203Wardrobe);
  collision.addBoxCollider('r203_wardrobe', -9.8, 4.5, -11.4, 0.75, 1.8, 1.0, true);
  const r203Desk = buildDeskAndTV(matWoodDark, textures);
  r203Desk.position.set(-6.0, 3.6, -19.35);
  scene.add(r203Desk);
  collision.addBoxCollider('r203_desk', -6.0, 4.15, -19.35, 1.15, 1.1, 0.68, true);
  const r203Toilet = buildToiletFixture();
  r203Toilet.position.set(-10.45, 3.6, -19.0);
  r203Toilet.rotation.y = Math.PI / 2;
  scene.add(r203Toilet);
  lighting.addCeilingLight(-7.0, 7.0, -15.0, 0xa8bac7, 1.0, 8, 'north');

  // East 2nd Floor Locked Mystery Room (Oda 217 — full enclosed shell X: 3..11, Z: -21..-10)
  addFloorRoom('Mühürlü Oda 217', 3, 11, -21, -10, 3.6, matWoodFloor, 'wood', true, true, 7.0);
  addWall('r217_west', 3, -21, 3, -10, 3.6, 3.4, matNorthWall, 5.5, 1.5);
  addWall('r217_east', 11, -21, 11, -10, 3.6, 3.4, matNorthWall);
  addWall('r217_north', 3, -21, 11, -21, 3.6, 3.4, matNorthWall);
  addDoor('r217_door', 3, 3.6, -15.5, 'z', 1.45, true, 'imkansiz_anahtar', false, 'Mühürlü Oda 217');
  // Red wax/warning seal planks across sealed Room 217 door
  const sealPlank = addBox(2.85, 4.85, -15.5, 0.05, 0.14, 1.35, matWoodDark);
  sealPlank.rotation.x = 0.12;

  // =========================================================================
  // 6B. FULL 2-STORY EXTERIOR FACADE SHELL, STONE PLINTH & GABLED ROOF
  // =========================================================================
  // Stone plinth foundation skirting around perimeter ground walls
  addBox(-12.0, 0.45, 8.14, 10.2, 0.9, 0.12, matExtStone);
  addBox(11.0, 0.45, 8.14, 8.2, 0.9, 0.12, matExtStone);
  addBox(-17.14, 0.45, -2.5, 0.12, 0.9, 21.2, matExtStone);
  addBox(15.14, 0.45, 1.0, 0.12, 0.9, 14.2, matExtStone);

  // Exterior timber siding skins & 2F structural facade enclosures over Restoran/Mutfak & Resepsiyon/Ofis & North Wing
  // West Wing upper shell (X: -17..-11, Z: -13..8, y: 3.4..7.2)
  addWall('ext_w_upper_w', -17, -13, -17, 8, 3.4, 3.8, matExtTimber);
  addWall('ext_w_upper_s', -17, 8, -7, 8, 3.4, 3.8, matExtTimber);
  addWall('ext_w_upper_n', -17, -13, -11, -13, 3.4, 3.8, matExtTimber);
  addWall('ext_w_upper_e', -11, -13, -11, -10, 3.4, 3.8, matExtTimber);
  addBox(-14, 7.1, -2.5, 6.24, 0.2, 21.24, matCeiling, undefined, true, true);

  // East Wing upper shell (X: 11..15, Z: -6..8, y: 3.4..7.2)
  addWall('ext_e_upper_e', 15, -6, 15, 8, 3.4, 3.8, matExtTimber);
  addWall('ext_e_upper_s', 7, 8, 15, 8, 3.4, 3.8, matExtTimber);
  addWall('ext_e_upper_n', 11, -6, 15, -6, 3.4, 3.8, matExtTimber);
  addBox(13, 7.1, 1.0, 4.24, 0.2, 14.24, matCeiling, undefined, true, true);

  // North Rear upper shell (Z: -23..-20, X: -11..11, y: 3.4..7.2)
  addWall('ext_n_upper_n', -11, -23, 11, -23, 3.4, 3.8, matExtTimber);
  addWall('ext_n_upper_w', -11, -23, -11, -20, 3.4, 3.8, matExtTimber);
  addWall('ext_n_upper_e', 11, -23, 11, -21, 3.4, 3.8, matExtTimber);
  addBox(0, 7.1, -21.5, 22.24, 0.2, 3.24, matCeiling, undefined, true, true);

  // Exterior corner timber pilasters & south upper windows
  for (const [px, pz] of [[-17.1, 8.1], [-7.0, 8.1], [7.0, 8.1], [15.1, 8.1], [-17.1, -13.1], [15.1, -6.1], [-11.1, -23.1], [11.1, -23.1]]) {
    addBox(px, 3.6, pz, 0.34, 7.2, 0.34, matWoodDark, undefined, true, true);
  }
  addWindow(-12.0, 5.2, 8.0, true);
  addWindow(11.0, 5.2, 8.0, true);

  // Main Gabled Mountain Lodge Roof (y = 7.2..10.4) - casts shadows so moonlight never leaks indoors!
  addBox(-1.0, 7.35, -7.5, 34.0, 0.4, 32.5, matRoofShingle, undefined, true, true);
  const roofSlopeL = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.35, 32.8), matRoofShingle);
  roofSlopeL.position.set(-9.2, 8.9, -7.5);
  roofSlopeL.rotation.z = 0.24;
  roofSlopeL.castShadow = true;
  roofSlopeL.receiveShadow = true;
  const roofSlopeR = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.35, 32.8), matRoofShingle);
  roofSlopeR.position.set(7.2, 8.9, -7.5);
  roofSlopeR.rotation.z = -0.24;
  roofSlopeR.castShadow = true;
  roofSlopeR.receiveShadow = true;
  const roofRidge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 33.0), matWoodDark);
  roofRidge.position.set(-1.0, 11.1, -7.5);
  roofRidge.castShadow = true;
  scene.add(roofSlopeL, roofSlopeR, roofRidge);

  // =========================================================================
  // 7. BODRUM: KAZAN DAİRESİ, JENERATÖR, ELEKTRİK PANOSU, ARŞİV, GİZLİ GEÇİT, BÖLÜM 17
  // =========================================================================
  const BY = -3.6;
  const BH = 3.2;

  // Enclosed basement chase north of Elektrik Panosu (X: -3..3, Z: -18..-14) so zero exterior void shows
  addFloorRoom('Bodrum Tesisat Bölmesi', -3, 3, -18, -14, BY, matConcrete, 'metal', true, true, BY + BH);
  addWall('bstair_chase_n', -3, -18, 3, -18, BY, BH, matConcrete);

  // Kazan Dairesi (X: 3..11.5, Z: -18..-8)
  addFloorRoom('Kazan Dairesi', 3, 11.5, -18, -8, BY, matConcrete, 'metal', true, true, BY + BH);
  addWall('boiler_east', 11.5, -18, 11.5, -8, BY, BH, matConcrete, 2.0, 1.6);
  addWall('boiler_north', 3, -18, 11.5, -18, BY, BH, matConcrete);
  addDoor('boiler_door', 11.5, BY, -16, 'z', 1.5, false, undefined, true, 'Kazan Dairesi Kapısı');

  const boiler = buildBoilerUnit();
  boiler.position.set(6.5, BY, -12.85);
  scene.add(boiler);
  collision.addBoxCollider('boiler_col', 6.5, BY + 1.4, -12.85, 2.1, 2.8, 1.9, true);
  const pipeBoiler = buildPipeRun(8.0, 'z', matRust);
  pipeBoiler.position.set(3.25, BY + 2.6, -13.0);
  const pipeCeil = buildPipeRun(7.5, 'x', matRust);
  pipeCeil.position.set(7.2, BY + 2.75, -12.0);
  scene.add(pipeBoiler, pipeCeil);
  lighting.addCeilingLight(7.5, BY + BH, -12.5, 0xff7744, 1.55, 10, 'basement', true);

  // Jeneratör Odası (X: 3..11.5, Z: -8..-1)
  addFloorRoom('Jeneratör Odası', 3, 11.5, -8, -1, BY, matConcrete, 'metal', true, true, BY + BH);
  addWall('gen_divide', 3, -8, 11.5, -8, BY, BH, matConcrete, 4.2, 1.6);
  addWall('gen_east', 11.5, -8, 11.5, -1, BY, BH, matConcrete);
  addWall('gen_south', 3, -1, 11.5, -1, BY, BH, matConcrete);
  addWall('gen_west', 3, -8, 3, -1, BY, BH, matConcrete);
  addDoor('gen_door', 7.2, BY, -8, 'x', 1.5, false, undefined, true, 'Jeneratör Odası Kapısı');

  const generator = buildGeneratorUnit();
  generator.position.set(7.5, BY, -3.5);
  scene.add(generator);
  collision.addBoxCollider('gen_col', 7.5, BY + 0.7, -3.5, 2.1, 1.4, 1.3, true);
  interaction.register({
    id: 'toggle_generator',
    mesh: generator,
    type: 'generator',
    enabled: true,
    getPrompt: () => '[E] Dizel Jeneratörü kontrol et',
    onInteract: () => callbacks.onToggleGenerator(),
  });
  lighting.addCeilingLight(7.5, BY + BH, -4.5, 0xcfd68b, 1.3, 9, 'basement');

  // Elektrik Panosu Bölmesi (X: -3..3, Z: -14..-7)
  addFloorRoom('Elektrik Panosu', -3, 3, -14, -7, BY, matConcrete, 'metal', true, true, BY + BH);
  addWall('elec_east', 3, -18, 3, -8, BY, BH, matConcrete, 7.5, 1.8);
  addWall('elec_south', -3, -7, 3, -7, BY, BH, matConcrete);
  addWall('elec_north', -3, -14, 3, -14, BY, BH, matConcrete);

  const breakerBox = addBox(0, BY + 1.45, -7.2, 1.2, 1.3, 0.25, matRust, 'breaker_col', true);
  const breakerLever = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.35, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xb52b2b, emissive: 0x550e0e }),
  );
  breakerLever.position.set(0.32, BY + 1.45, -7.35);
  scene.add(breakerLever);
  const bExtinguisher = buildFireExtinguisher();
  bExtinguisher.position.set(2.55, BY, -7.55);
  scene.add(bExtinguisher);

  interaction.register({
    id: 'main_breaker_panel',
    mesh: breakerBox,
    type: 'switch',
    enabled: true,
    getPrompt: () => '[E] Elektrik Panosunu aç / Sigortayı tak',
    onInteract: () => callbacks.onUseBreaker(),
  });
  lighting.addCeilingLight(0, BY + BH, -10.5, 0xbb3322, 1.3, 8, 'basement', true);

  // Eski Arşiv (X: -11..-3, Z: -18..-7)
  addFloorRoom('Eski Arşiv', -11, -3, -18, -7, BY, matConcrete, 'tile', true, true, BY + BH);
  addWall('arch_east', -3, -18, -3, -7, BY, BH, matConcrete, 7.5, 1.6);
  addWall('arch_west', -11, -18, -11, -7, BY, BH, matConcrete);
  addWall('arch_south', -11, -7, -3, -7, BY, BH, matConcrete);
  addWall('arch_north', -11, -18, -3, -18, BY, BH, matConcrete, 2.0, 1.6);
  addDoor('archive_door', -3, BY, -10.5, 'z', 1.5, true, 'liste_disi_anahtar', true, 'Eski Arşiv Kapısı');

  const archRack1 = buildStorageRack(matRust, matWoodDark);
  archRack1.position.set(-6.5, BY, -10.0);
  archRack1.scale.set(0.9, 1.15, 1.45);
  const archRack2 = buildStorageRack(matRust, matWoodDark);
  archRack2.position.set(-6.5, BY, -15.0);
  archRack2.scale.set(0.9, 1.15, 1.45);
  scene.add(archRack1, archRack2);
  collision.addBoxCollider('arch_shelf_1', -6.5, BY + 1.1, -10.0, 0.7, 2.2, 3.2, true);
  collision.addBoxCollider('arch_shelf_2', -6.5, BY + 1.1, -15.0, 0.7, 2.2, 3.2, true);
  const archiveBoxMesh = addBox(-9.5, BY + 0.45, -12.5, 0.75, 0.9, 0.85, matRust, 'arch_box_2010', true);
  interaction.register({
    id: 'archive_box_2010',
    mesh: archiveBoxMesh,
    type: 'note',
    enabled: true,
    getPrompt: () => '[E] 2010 Arşiv Kutusunu aç',
    onInteract: () => callbacks.onInspectArchiveBox(),
  });
  lighting.addCeilingLight(-7.0, BY + BH, -12.5, 0xbfd1c8, 1.4, 10, 'basement');

  // Sliding Secret Bookshelf (multi-shelf loaded archive bookcase)
  const secretShelfGroup = buildSecretBookshelf(matWoodDark, matRust);
  secretShelfGroup.position.set(-9.0, BY, -17.85);
  scene.add(secretShelfGroup);
  const secretShelfCol = collision.addBoxCollider('secret_shelf_col', -9.0, BY + 1.2, -17.85, 1.8, 2.4, 0.5, true);

  const secretShelfState = {
    group: secretShelfGroup,
    collider: secretShelfCol,
    opened: false,
  };

  interaction.register({
    id: 'secret_archive_shelf',
    mesh: secretShelfGroup,
    type: 'door',
    enabled: true,
    getPrompt: () => (secretShelfState.opened ? 'Gizli geçit açık' : '[E] Çizik izli arşiv rafını kenara it'),
    onInteract: () => {
      if (!secretShelfState.opened) {
        secretShelfState.opened = true;
        callbacks.onSlideSecretShelf(secretShelfGroup, secretShelfCol);
      }
    },
  });

  // Gizli Servis Geçidi (X: -10.5..-7.5, Z: -26..-18, y = -3.6)
  addFloorRoom('Gizli Servis Geçidi', -10.5, -7.5, -26, -18, BY, matBrick, 'tile', true, true, BY + 2.8);
  addWall('sec_west', -10.5, -26, -10.5, -18, BY, 2.8, matBrick);
  addWall('sec_east', -7.5, -26, -7.5, -18, BY, 2.8, matBrick);
  lighting.addCeilingLight(-9.0, BY + 2.8, -22.0, 0x8a2822, 1.1, 8, 'basement', true);

  // 17 Numaralı Gizli Bölüm (X: -11..-2, Z: -33..-26, y = -3.6)
  addFloorRoom('17 Numaralı Gizli Bölüm', -11, -2, -33, -26, BY, matBrick, 'wood', true, true, BY + 3.0);
  addWall('r17_south', -11, -26, -2, -26, BY, 3.0, matBrick, 2.0, 1.6);
  addWall('r17_west', -11, -33, -11, -26, BY, 3.0, matBrick);
  addWall('r17_east', -2, -33, -2, -26, BY, 3.0, matBrick);
  addWall('r17_north', -11, -33, -2, -33, BY, 3.0, matBrick);
  addDoor('r17_door', -9.0, BY, -26, 'x', 1.5, true, 'anahtar_17', true, '17 Numaralı Bölüm Kapısı');

  const sign17 = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.5, 0.08),
    createPSXMaterial({ map: textures.signRoom17 }),
  );
  sign17.position.set(-6.5, BY + 2.1, -32.8);
  scene.add(sign17);

  addBox(-6.5, BY + 0.42, -30.5, 1.8, 0.84, 0.9, matWoodDark, 'r17_desk', true);
  const tapeMesh = buildTapeDeck17Prop();
  tapeMesh.position.set(-6.5, BY + 0.84, -30.5);
  scene.add(tapeMesh);
  interaction.register({
    id: 'tape_17_player',
    mesh: tapeMesh,
    type: 'tape',
    enabled: true,
    getPrompt: () => '[E] "17. KAYIT" kasetini al ve dinle',
    onInteract: () => callbacks.onPlayTape17(tapeMesh),
  });

  const lastPageMesh = buildPaperNoteProp(textures, 'last_page');
  lastPageMesh.position.set(-5.8, BY + 0.84, -30.4);
  lastPageMesh.rotation.y = 0.12;
  scene.add(lastPageMesh);
  interaction.register({
    id: 'last_page_17',
    mesh: lastPageMesh,
    type: 'item',
    enabled: true,
    getPrompt: () => '[E] Kayıt Defterinin Son Sayfasını al',
    onInteract: () => callbacks.onPickupLastPage(lastPageMesh),
  });

  addBox(-3.0, BY + 1.25, -31.8, 1.1, 2.1, 0.14, createPSXMaterial({ color: 0x3b484f, roughness: 0.15, metalness: 0.9 }), 'r17_mirror', true);
  lighting.addCeilingLight(-6.5, BY + 3.0, -29.5, 0xcc2b2b, 1.8, 11, 'basement', true);

  return {
    doors,
    phoneLight,
    doorbellPos,
    triggerDoorbellFlash: () => {
      doorbellFlashTimer = 1.5;
    },
    mudMesh,
    unmarkedCar,
    unmarkedCarCollider,
    lastPageMesh,
    secretShelf: secretShelfState,
    pickupMeshes,
    update: (dt: number, elapsed: number, phoneRinging: boolean) => {
      doors.forEach((door) => {
        door.currentAngle = THREE.MathUtils.damp(door.currentAngle, door.targetAngle, 9, dt);
        door.pivot.rotation.y = door.currentAngle;
        if (door.handleMesh) {
          if (door.handleTiltTimer && door.handleTiltTimer > 0) {
            door.handleTiltTimer = Math.max(0, door.handleTiltTimer - dt);
            door.handleMesh.rotation.z = THREE.MathUtils.damp(door.handleMesh.rotation.z, -0.45, 18, dt);
          } else {
            door.handleMesh.rotation.z = THREE.MathUtils.damp(door.handleMesh.rotation.z, 0, 12, dt);
          }
        }
      });

      if (secretShelfState.opened) {
        secretShelfGroup.position.x = THREE.MathUtils.damp(
          secretShelfGroup.position.x,
          -6.9,
          4.5,
          dt,
        );
      }

      phoneLight.intensity = phoneRinging ? (Math.sin(elapsed * 14) > 0 ? 1.8 : 0.1) : 0;

      if (doorbellFlashTimer > 0) {
        doorbellFlashTimer = Math.max(0, doorbellFlashTimer - dt);
        const pulse = Math.sin(elapsed * 22) > 0 ? 1.8 : 0.7;
        doorbellLight.intensity = pulse;
        bellBtnMat.emissiveIntensity = 1.8;
      } else {
        doorbellLight.intensity = 0.25;
        bellBtnMat.emissiveIntensity = 0.45;
      }
    },
  };
}
