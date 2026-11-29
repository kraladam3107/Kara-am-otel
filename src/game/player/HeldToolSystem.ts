import * as THREE from 'three';
import { HeldToolType } from '../../types/game';
import { createPSXMaterial } from '../world/PSXMaterial';

export class HeldToolSystem {
  private pivot = new THREE.Group();
  private models = new Map<HeldToolType, THREE.Group>();
  private trayFoodGroup = new THREE.Group();

  private activeTool: HeldToolType = 'none';
  private equipLift = 1; // 1 = hidden down, 0 = raised in hand
  private actionTimer = 0;
  private actionDuration = 0.42;
  private actionType: 'sweep' | 'mop' | 'wipe' | 'drop' = 'sweep';
  private swayTime = 0;

  constructor(camera: THREE.PerspectiveCamera) {
    this.pivot.position.set(0.32, -0.34, -0.5);
    camera.add(this.pivot);

    this.buildAllTools();
    this.setTool('none', true);
  }

  private buildAllTools(): void {
    const woodMat = createPSXMaterial({ color: 0x7c5432, roughness: 0.85, metalness: 0.05 });
    const metalMat = createPSXMaterial({ color: 0x7d8488, roughness: 0.35, metalness: 0.78 });
    const bristleMat = createPSXMaterial({ color: 0xb69963, roughness: 0.95, metalness: 0 });
    const redMat = createPSXMaterial({ color: 0x992622, roughness: 0.65, metalness: 0.15 });
    const cottonMat = createPSXMaterial({ color: 0xc8c5b8, roughness: 0.95, metalness: 0 });
    const blueClothMat = createPSXMaterial({ color: 0x3b6e8c, roughness: 0.88, metalness: 0 });
    const bagMat = createPSXMaterial({ color: 0x16171a, roughness: 0.42, metalness: 0.12 });
    const trayMat = createPSXMaterial({ color: 0x543622, roughness: 0.55, metalness: 0.15 });

    // 1. BROOM (6-part composite matching world straw broom)
    const broom = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.72, 6), woodMat);
    handle.position.set(0.02, -0.03, -0.14);
    handle.rotation.x = 0.78;
    broom.add(handle);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 6), redMat);
    topCap.position.set(0.02, 0.23, 0.12);
    topCap.rotation.x = 0.78;
    broom.add(topCap);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.025, 0.05, 6), metalMat);
    collar.position.set(0.02, -0.25, -0.36);
    collar.rotation.x = 0.78;
    broom.add(collar);

    const headBlock = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.045, 0.065), woodMat);
    headBlock.position.set(0.02, -0.29, -0.4);
    headBlock.rotation.x = 0.78;
    broom.add(headBlock);

    const stitchBand = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.02, 0.06), redMat);
    stitchBand.position.set(0.02, -0.315, -0.425);
    stitchBand.rotation.x = 0.78;
    broom.add(stitchBand);

    const bristles = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.055), bristleMat);
    bristles.position.set(0.02, -0.35, -0.46);
    bristles.rotation.x = 0.78;
    broom.add(bristles);
    this.registerModel('broom', broom);

    // 2. MOP (4-part composite)
    const mop = new THREE.Group();
    const mopStick = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.7, 6), metalMat);
    mopStick.position.set(0.02, -0.03, -0.14);
    mopStick.rotation.x = 0.78;
    mop.add(mopStick);

    const mopGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.09, 6), redMat);
    mopGrip.position.set(0.02, 0.21, 0.1);
    mopGrip.rotation.x = 0.78;
    mop.add(mopGrip);

    const mopClamp = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.055), blueClothMat);
    mopClamp.position.set(0.02, -0.25, -0.36);
    mopClamp.rotation.x = 0.78;
    mop.add(mopClamp);

    const mopStrands = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.13, 7), cottonMat);
    mopStrands.position.set(0.02, -0.31, -0.42);
    mopStrands.rotation.x = 0.78;
    mop.add(mopStrands);
    this.registerModel('mop', mop);

    // 3. CLOTH & SPRAY (4-part composite)
    const cloth = new THREE.Group();
    const rag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.16), blueClothMat);
    rag.position.set(-0.04, 0.02, -0.05);
    rag.rotation.set(0.2, 0.3, -0.15);
    cloth.add(rag);
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.12), cottonMat);
    fold.position.set(-0.03, 0.045, -0.05);
    fold.rotation.set(0.18, 0.3, -0.1);
    cloth.add(fold);
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.14, 7), metalMat);
    bottle.position.set(0.08, 0.04, -0.02);
    cloth.add(bottle);
    const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.028, 0.028), redMat);
    trigger.position.set(0.09, 0.12, -0.02);
    cloth.add(trigger);
    this.registerModel('cloth', cloth);

    // 4. TRASH BAG (4-part composite)
    const trash = new THREE.Group();
    const sackMain = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), bagMat);
    sackMain.scale.set(0.95, 1.15, 0.92);
    sackMain.position.set(-0.02, -0.04, -0.06);
    trash.add(sackMain);
    const sackNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.09, 6), bagMat);
    sackNeck.position.set(-0.02, 0.15, -0.06);
    trash.add(sackNeck);
    const tieBand = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.01, 5, 8), redMat);
    tieBand.rotation.x = Math.PI / 2;
    tieBand.position.set(-0.02, 0.14, -0.06);
    trash.add(tieBand);
    this.registerModel('trash_bag', trash);

    // 5. FOOD TRAY (held in center-left/front with live 3D dishes)
    const tray = new THREE.Group();
    tray.position.set(-0.24, 0.02, -0.04);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.28), trayMat);
    tray.add(base);
    const rimF = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.02), trayMat);
    rimF.position.set(0, 0.015, 0.13);
    tray.add(rimF);
    const rimB = rimF.clone();
    rimB.position.z = -0.13;
    tray.add(rimB);
    tray.add(this.trayFoodGroup);
    this.setTrayContents('Çorba', 'Çay');
    this.registerModel('food_tray', tray);

    // 6. LAUNDRY BUNDLE (folded sheets & towels)
    const laundry = new THREE.Group();
    laundry.position.set(-0.22, -0.04, -0.02);
    const sheet1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.24), cottonMat);
    laundry.add(sheet1);
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.2), blueClothMat);
    towel.position.y = 0.065;
    towel.rotation.y = 0.08;
    laundry.add(towel);
    const sheet2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, 0.18), cottonMat);
    sheet2.position.y = 0.12;
    laundry.add(sheet2);
    this.registerModel('laundry_bundle', laundry);

    // 7. FUEL JERRYCAN
    const can = new THREE.Group();
    const canBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.22), redMat);
    canBody.position.set(0, -0.02, -0.05);
    can.add(canBody);
    const canRib = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.14, 0.14), redMat);
    canRib.position.set(0, -0.02, -0.05);
    can.add(canRib);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.1, 6), metalMat);
    spout.position.set(0, 0.14, -0.12);
    spout.rotation.x = -0.5;
    can.add(spout);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.12), redMat);
    grip.position.set(0, 0.13, -0.02);
    can.add(grip);
    this.registerModel('jerrycan', can);

    // 8. SPARE LIGHTBULB
    const bulb = new THREE.Group();
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.019, 0.04, 8), metalMat);
    socket.position.set(-0.02, -0.02, -0.04);
    bulb.add(socket);
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 7),
      new THREE.MeshStandardMaterial({
        color: 0xffebb0,
        emissive: 0x664411,
        emissiveIntensity: 0.45,
        roughness: 0.2,
      }),
    );
    glass.scale.set(1, 1.15, 1);
    glass.position.set(-0.02, 0.035, -0.04);
    bulb.add(glass);
    this.registerModel('bulb', bulb);

    // 9. KITCHEN INGREDIENTS & UTENSILS
    const plateMat = createPSXMaterial({ color: 0xddd7c8, roughness: 0.4 });
    const breadCrust = createPSXMaterial({ color: 0xa8763e, roughness: 0.88 });
    const cheeseMat = createPSXMaterial({ color: 0xe3b848, roughness: 0.72 });
    const meatMat = createPSXMaterial({ color: 0x993e38, roughness: 0.78 });
    const tomMat = createPSXMaterial({ color: 0xc22a24, roughness: 0.58 });
    const greenMat = createPSXMaterial({ color: 0x3b7a32, roughness: 0.82 });
    const glassMat = createPSXMaterial({ color: 0x9fc7d4, roughness: 0.18, metalness: 0.15 });
    const darkPlastic = createPSXMaterial({ color: 0x1c1e20, roughness: 0.72 });

    // Bread
    const kitBread = new THREE.Group();
    const bLoaf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 0.18), breadCrust);
    bLoaf.position.set(-0.02, 0.02, -0.04);
    kitBread.add(bLoaf);
    this.registerModel('kit_bread', kitBread);

    // Cheese
    const kitCheese = new THREE.Group();
    const cWedge = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.055, 3), cheeseMat);
    cWedge.position.set(-0.02, 0.02, -0.04);
    kitCheese.add(cWedge);
    this.registerModel('kit_cheese', kitCheese);

    // Meat
    const kitMeat = new THREE.Group();
    const mSlab = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.12), meatMat);
    mSlab.position.set(-0.02, 0.02, -0.04);
    kitMeat.add(mSlab);
    this.registerModel('kit_meat', kitMeat);

    // Veggie
    const kitVeggie = new THREE.Group();
    const vLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), greenMat);
    vLeaf.position.set(-0.04, 0.03, -0.05);
    const vTom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.038, 0), tomMat);
    vTom.position.set(0.02, 0.04, -0.03);
    kitVeggie.add(vLeaf, vTom);
    this.registerModel('kit_veggie', kitVeggie);

    // Knife
    const kitKnife = new THREE.Group();
    const kHandle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.12), woodMat);
    kHandle.position.set(-0.02, 0.01, -0.02);
    kHandle.rotation.x = 0.55;
    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.042, 0.2), metalMat);
    kBlade.position.set(-0.02, 0.1, -0.13);
    kBlade.rotation.x = 0.55;
    kitKnife.add(kHandle, kBlade);
    this.registerModel('kit_knife', kitKnife);

    // Raw Toast Assembly
    const kitRawToast = new THREE.Group();
    const rtBread = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.14), breadCrust);
    rtBread.position.set(-0.04, 0.02, -0.05);
    const rtCheese = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.015, 0.13), cheeseMat);
    rtCheese.position.set(-0.04, 0.042, -0.05);
    kitRawToast.add(rtBread, rtCheese);
    this.registerModel('kit_raw_toast', kitRawToast);

    // Snack & Dessert
    const kitSnack = new THREE.Group();
    const snBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.04, 8), plateMat);
    const snFood = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045, 0), breadCrust);
    snFood.position.y = 0.035;
    kitSnack.add(snBowl, snFood);
    kitSnack.position.set(-0.04, 0.01, -0.05);
    this.registerModel('kit_snack', kitSnack);

    const kitDessert = new THREE.Group();
    const dsBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.052, 0.06, 8),
      createPSXMaterial({ color: 0x8c5032, roughness: 0.65 }),
    );
    const dsTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.015, 8),
      createPSXMaterial({ color: 0xe6dcc2, roughness: 0.5 }),
    );
    dsTop.position.y = 0.032;
    kitDessert.add(dsBowl, dsTop);
    kitDessert.position.set(-0.04, 0.01, -0.05);
    this.registerModel('kit_dessert', kitDessert);

    // Plated dishes helper
    const makePlated = (toolId: HeldToolType, topBuilder: (g: THREE.Group) => void) => {
      const g = new THREE.Group();
      g.position.set(-0.08, 0.01, -0.06);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.085, 0.02, 10), plateMat);
      g.add(p);
      topBuilder(g);
      this.registerModel(toolId, g);
    };

    makePlated('kit_plate_sandwich', (g) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.13), breadCrust);
      sw.position.y = 0.035;
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.015, 0.135), cheeseMat);
      ch.position.y = 0.035;
      g.add(sw, ch);
    });

    makePlated('kit_plate_toast', (g) => {
      const ts = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.032, 0.13),
        createPSXMaterial({ color: 0x9e6328, roughness: 0.78 }),
      );
      ts.position.y = 0.026;
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.012, 0.135), cheeseMat);
      ch.position.y = 0.026;
      g.add(ts, ch);
    });

    makePlated('kit_plate_salad', (g) => {
      const gr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), greenMat);
      gr.position.y = 0.045;
      const tm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.03, 0), tomMat);
      tm.position.set(0.03, 0.055, 0.02);
      g.add(gr, tm);
    });

    makePlated('kit_plate_snack', (g) => {
      const ck = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.11), breadCrust);
      ck.position.y = 0.024;
      g.add(ck);
    });

    makePlated('kit_plate_dessert', (g) => {
      const db = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.052, 0.058, 8),
        createPSXMaterial({ color: 0x8c5032, roughness: 0.65 }),
      );
      db.position.y = 0.038;
      const dt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.014, 8),
        createPSXMaterial({ color: 0xe6dcc2, roughness: 0.5 }),
      );
      dt.position.y = 0.068;
      g.add(db, dt);
    });

    makePlated('kit_soup_bowl', (g) => {
      const sb = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.06, 0.065, 10), plateMat);
      sb.position.y = 0.042;
      const sl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.076, 0.076, 0.014, 10),
        createPSXMaterial({ color: 0xc97428, roughness: 0.35 }),
      );
      sl.position.y = 0.068;
      g.add(sb, sl);
    });

    // Kettle variants
    const buildKettleHeld = (hasWater: boolean, isHot: boolean): THREE.Group => {
      const g = new THREE.Group();
      g.position.set(-0.04, -0.04, -0.06);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.17, 10), metalMat);
      body.position.y = 0.085;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.075, 0.02, 10), darkPlastic);
      lid.position.y = 0.175;
      const handleK = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.12, 0.04), darkPlastic);
      handleK.position.set(0, 0.1, 0.1);
      g.add(body, lid, handleK);
      if (hasWater) {
        const w = new THREE.Mesh(
          new THREE.BoxGeometry(0.015, 0.1, 0.015),
          createPSXMaterial({ color: isHot ? 0xc4e8f7 : 0x5687a3, roughness: 0.2 }),
        );
        w.position.set(-0.08, 0.09, 0);
        g.add(w);
      }
      return g;
    };
    this.registerModel('kit_kettle_empty', buildKettleHeld(false, false));
    this.registerModel('kit_kettle_water', buildKettleHeld(true, false));
    this.registerModel('kit_kettle_hot', buildKettleHeld(true, true));

    // Tea cup & bag & coffee cup & water bottle
    const buildCupHeld = (liquidColor?: number): THREE.Group => {
      const g = new THREE.Group();
      g.position.set(-0.05, 0.01, -0.05);
      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.014, 10), plateMat);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.08, 8), glassMat);
      cup.position.y = 0.045;
      g.add(saucer, cup);
      if (liquidColor !== undefined) {
        const liq = new THREE.Mesh(
          new THREE.CylinderGeometry(0.031, 0.026, 0.055, 8),
          createPSXMaterial({ color: liquidColor, roughness: 0.25 }),
        );
        liq.position.y = 0.042;
        g.add(liq);
      }
      return g;
    };
    this.registerModel('kit_teacup_empty', buildCupHeld());
    this.registerModel('kit_teacup_tea', buildCupHeld(0x7c1d18));
    this.registerModel('kit_coffee_cup', buildCupHeld(0x2c1b10));

    const kitTeabag = new THREE.Group();
    const tb = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.055, 0.015),
      createPSXMaterial({ color: 0x8c241d, roughness: 0.85 }),
    );
    tb.position.set(-0.02, 0.02, -0.04);
    kitTeabag.add(tb);
    this.registerModel('kit_teabag', kitTeabag);

    const kitWaterBottle = new THREE.Group();
    const wb = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.18, 7), glassMat);
    wb.position.set(-0.02, 0.02, -0.04);
    const wc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.02, 6),
      createPSXMaterial({ color: 0x204d78, roughness: 0.45 }),
    );
    wc.position.set(-0.02, 0.12, -0.04);
    kitWaterBottle.add(wb, wc);
    this.registerModel('kit_water_bottle', kitWaterBottle);
  }

  private registerModel(type: HeldToolType, group: THREE.Group): void {
    group.visible = false;
    this.pivot.add(group);
    this.models.set(type, group);
  }

  public setTrayContents(dishName: string, drinkName: string): void {
    while (this.trayFoodGroup.children.length > 0) {
      const child = this.trayFoodGroup.children[0];
      this.trayFoodGroup.remove(child);
    }

    const plateMat = createPSXMaterial({ color: 0xe2ddd2, roughness: 0.35 });
    const foodMat = createPSXMaterial({
      color: dishName.includes('Çorba')
        ? 0xc96828
        : dishName.includes('Salata')
          ? 0x4b873b
          : dishName.includes('Tatlı')
            ? 0x6b3524
            : 0xc29b59,
      roughness: 0.7,
    });
    const cupMat = createPSXMaterial({
      color: drinkName.includes('Su') ? 0x99c2d6 : 0xd6cfc2,
      roughness: 0.25,
    });
    const liquidMat = createPSXMaterial({
      color: drinkName.includes('Kahve')
        ? 0x2b1b12
        : drinkName.includes('Çay')
          ? 0x7d2312
          : 0x7ab4cc,
      roughness: 0.2,
    });

    // Main plate / bowl
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.022, 10), plateMat);
    plate.position.set(-0.07, 0.024, 0.0);
    this.trayFoodGroup.add(plate);

    const meal = new THREE.Mesh(
      dishName.includes('Çorba')
        ? new THREE.CylinderGeometry(0.068, 0.05, 0.035, 10)
        : new THREE.BoxGeometry(0.11, 0.038, 0.085),
      foodMat,
    );
    meal.position.set(-0.07, 0.044, 0.0);
    this.trayFoodGroup.add(meal);

    // Drink cup / glass
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.075, 8), cupMat);
    cup.position.set(0.1, 0.05, -0.03);
    this.trayFoodGroup.add(cup);

    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 8), liquidMat);
    liquid.position.set(0.1, 0.084, -0.03);
    this.trayFoodGroup.add(liquid);
  }

  public setTool(tool: HeldToolType, instant = false): void {
    if (this.activeTool === tool && !instant) return;
    this.activeTool = tool;
    this.models.forEach((grp, key) => {
      grp.visible = key === tool;
    });
    this.equipLift = instant ? 0 : 0.35;
  }

  public getTool(): HeldToolType {
    return this.activeTool;
  }

  public triggerAction(kind: 'sweep' | 'mop' | 'wipe' | 'drop'): void {
    this.actionType = kind;
    this.actionDuration = kind === 'drop' ? 0.35 : 0.44;
    this.actionTimer = this.actionDuration;
  }

  public getSpeedMultiplier(): number {
    if (this.activeTool === 'food_tray' || this.activeTool === 'kit_soup_bowl' || this.activeTool === 'kit_kettle_hot') {
      return 0.86;
    }
    if (this.activeTool === 'trash_bag') return 0.88;
    if (this.activeTool === 'laundry_bundle') return 0.9;
    return 1.0;
  }

  public getLabel(mopWetness = 100): string {
    switch (this.activeTool) {
      case 'broom':
        return 'Ahşap Saplı Süpürge';
      case 'mop':
        return `Paspas (Islaklık %${Math.round(mopWetness)})`;
      case 'cloth':
        return 'Temizlik Bezi';
      case 'trash_bag':
        return 'Bağlı Çöp Poşeti';
      case 'food_tray':
        return 'Oda Servisi Tepsisi';
      case 'laundry_bundle':
        return 'Çamaşır / Havlu Seti';
      case 'jerrycan':
        return 'Dizel Yakıt Bidonu';
      case 'bulb':
        return 'Yedek Ampul (60W)';
      case 'kit_bread':
        return 'Dilimlenmiş Taze Ekmek';
      case 'kit_cheese':
        return 'Kaşar Peyniri';
      case 'kit_meat':
        return 'Füme Et';
      case 'kit_veggie':
        return 'Domates & Yeşillik';
      case 'kit_dessert':
        return 'Sütlaç Kâsesi';
      case 'kit_snack':
        return 'Kraker & Kuruyemiş';
      case 'kit_water_bottle':
        return 'Cam Şişe Su';
      case 'kit_knife':
        return 'Mutfak Bıçağı';
      case 'kit_raw_toast':
        return 'Tostluk Ekmek (Peynirli)';
      case 'kit_plate_sandwich':
        return 'Tabakta Kaşarlı Kulüp Sandviç';
      case 'kit_plate_toast':
        return 'Tabakta Peynirli Tost';
      case 'kit_plate_salad':
        return 'Tabakta Mevsim Salata';
      case 'kit_plate_snack':
        return 'Gece Atıştırmalığı Tabağı';
      case 'kit_plate_dessert':
        return 'Sütlaç Tatlı Tabağı';
      case 'kit_soup_bowl':
        return 'Sıcak Mercimek Çorbası';
      case 'kit_kettle_empty':
        return 'Boş Su Isıtıcısı';
      case 'kit_kettle_water':
        return 'Su Dolu Isıtıcı';
      case 'kit_kettle_hot':
        return 'Kaynamış Su Isıtıcısı';
      case 'kit_teacup_empty':
        return 'Boş Çay Bardağı';
      case 'kit_teabag':
        return 'Rize Çayı Poşeti';
      case 'kit_teacup_tea':
        return 'Demli Çay';
      case 'kit_coffee_cup':
        return 'Fincanda Türk Kahvesi';
      default:
        return 'Boş';
    }
  }

  public update(dt: number, isMoving: boolean): void {
    if (this.activeTool === 'none') return;

    this.equipLift = THREE.MathUtils.damp(this.equipLift, 0, 10, dt);

    if (isMoving) {
      this.swayTime += dt * 7.5;
    } else {
      this.swayTime += dt * 1.6;
    }

    const swayAmp = isMoving ? 0.018 : 0.004;
    let ox = Math.cos(this.swayTime * 0.5) * swayAmp;
    let oy = Math.sin(this.swayTime) * swayAmp - this.equipLift;
    let oz = 0;
    let rx = 0;
    let ry = 0;
    let rz = 0;

    if (this.actionTimer > 0) {
      this.actionTimer = Math.max(0, this.actionTimer - dt);
      const p = 1 - this.actionTimer / this.actionDuration;
      const wave = Math.sin(p * Math.PI * 2);
      const bell = Math.sin(p * Math.PI);

      if (this.actionType === 'sweep') {
        ox += wave * 0.22;
        oy -= bell * 0.08;
        oz -= bell * 0.14;
        ry += wave * 0.45;
        rz += wave * 0.25;
      } else if (this.actionType === 'mop') {
        ox += wave * 0.18;
        oy -= bell * 0.1;
        oz -= bell * 0.18;
        rx -= bell * 0.25;
        rz += wave * 0.22;
      } else if (this.actionType === 'wipe') {
        ox += Math.cos(p * Math.PI * 2) * 0.12;
        oy += Math.sin(p * Math.PI * 2) * 0.08;
        oz -= bell * 0.12;
      } else if (this.actionType === 'drop') {
        oy -= bell * 0.2;
        oz -= bell * 0.22;
        rx -= bell * 0.45;
      }
    }

    this.pivot.position.set(0.32 + ox, -0.34 + oy, -0.5 + oz);
    this.pivot.rotation.set(rx, ry, rz);
  }
}
