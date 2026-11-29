import * as THREE from 'three';
import {
  FoodOrder,
  HeldToolType,
  KitchenPersistState,
  KitchenSlipSummary,
} from '../../types/game';
import { InteractionSystem } from '../interaction/InteractionSystem';
import { createPSXMaterial } from '../world/PSXMaterial';
import {
  buildBreadAndSnackStation,
  buildCuttingBoardStation,
  buildInteractiveFridge,
  buildInteractiveStove,
  buildKettleStation,
  buildServingTrayStation,
  buildTeaStation,
  buildToasterGrill,
  buildWasteBowl,
  CuttingBoardStationModel,
  InteractiveFridgeModel,
  InteractiveStoveModel,
  KettleStationModel,
  ServingTrayStationModel,
  SteamParticlePool,
  TeaStationModel,
  ToasterGrillModel,
} from '../world/KitchenProps';

export interface KitchenWorkCallbacks {
  getHeldTool: () => HeldToolType;
  setHeldTool: (tool: HeldToolType) => void;
  getPowerOutage: () => boolean;
  getActivePendingOrder: () => FoodOrder | null;
  onOrderTrayPickedUp: (order: FoodOrder) => void;
  onShowToast: (msg: string) => void;
  onTriggerAnim: (kind: 'sweep' | 'mop' | 'wipe' | 'drop') => void;
  playSound: (
    kind:
      | 'pickup'
      | 'blocked'
      | 'chop'
      | 'pour'
      | 'kettle_boil'
      | 'toaster'
      | 'plate'
      | 'fridge_open'
      | 'fridge_close',
  ) => void;
}

const DEFAULT_KITCHEN_STATE = (): KitchenPersistState => ({
  fridgeOpen: false,
  boardIngredients: [],
  boardSliced: false,
  boardSaladReady: false,
  toasterLoaded: false,
  toasterProgress: 0,
  toasterDone: false,
  stoveSoupOn: false,
  stoveSoupProgress: 0,
  stoveSoupHot: false,
  cezveState: 'empty',
  cezveProgress: 0,
  kettleState: 'docked_empty',
  kettleProgress: 0,
  cupState: 'empty',
  cupSteepProgress: 0,
  trayDishId: null,
  trayDrinkId: null,
});

const DISH_LABELS: Record<string, string> = {
  sandvic: 'Kaşarlı Kulüp Sandviç',
  tost: 'Peynirli Tost',
  corba: 'Sıcak Mercimek Çorbası',
  tatli: 'Sütlaç Tatlı Tabağı',
  salata: 'Mevsim Salata',
  atistirmalik: 'Gece Atıştırmalığı',
};

const DRINK_LABELS: Record<string, string> = {
  cay: 'Demli Çay',
  kahve: 'Türk Kahvesi',
  su: 'Cam Şişe Su',
};

export class KitchenWorkSystem {
  private scene: THREE.Scene;
  private interaction: InteractionSystem;
  private cb: KitchenWorkCallbacks;
  private state: KitchenPersistState = DEFAULT_KITCHEN_STATE();

  private fridge!: InteractiveFridgeModel;
  private stove!: InteractiveStoveModel;
  private board!: CuttingBoardStationModel;
  private toaster!: ToasterGrillModel;
  private kettle!: KettleStationModel;
  private tea!: TeaStationModel;
  private tray!: ServingTrayStationModel;
  private steamPool: SteamParticlePool;

  private fridgeAngle = 0;
  private steamAccum = 0;

  constructor(
    scene: THREE.Scene,
    interaction: InteractionSystem,
    callbacks: KitchenWorkCallbacks,
  ) {
    this.scene = scene;
    this.interaction = interaction;
    this.cb = callbacks;
    this.steamPool = new SteamParticlePool(scene, 20);
    this.buildProps();
    this.syncVisuals();
  }

  private buildProps(): void {
    const steelMat = createPSXMaterial({ color: 0x82898c, roughness: 0.35, metalness: 0.78 });
    const metalMat = createPSXMaterial({ color: 0x71777a, roughness: 0.4, metalness: 0.75 });
    const woodMat = createPSXMaterial({ color: 0x452c1a, roughness: 0.8 });

    // 1. Interactive Fridge (-15.9, 0, -4.0)
    this.fridge = buildInteractiveFridge(steelMat);
    this.fridge.root.position.set(-15.9, 0, -4.0);
    this.scene.add(this.fridge.root);

    this.interaction.register({
      id: 'kit_fridge_door',
      mesh: this.fridge.doorPivot,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.8,
      getPrompt: () =>
        this.state.fridgeOpen ? '[E] Buzdolabı kapağını kapat' : '[E] Buzdolabını aç',
      onInteract: () => {
        this.state.fridgeOpen = !this.state.fridgeOpen;
        this.cb.playSound(this.state.fridgeOpen ? 'fridge_open' : 'fridge_close');
        if (this.state.fridgeOpen && this.cb.getPowerOutage()) {
          this.cb.onShowToast('Buzdolabı karanlık — elektrik kesik olduğu için soğutma çalışmıyor.');
        }
        this.syncVisuals();
      },
    });

    const registerFridgeItem = (
      id: string,
      mesh: THREE.Object3D,
      label: string,
      tool: HeldToolType,
    ) => {
      this.interaction.register({
        id,
        mesh,
        type: 'kitchen',
        enabled: false,
        maxDistance: 2.6,
        getPrompt: () => `[E] Buzdolabından ${label} al`,
        onInteract: () => {
          if (this.cb.getPowerOutage()) {
            this.cb.playSound('blocked');
            this.cb.onShowToast('Elektrik kesik! Soğuk malzemeleri kullanmadan önce elektriği aç.');
            return;
          }
          if (!this.requireEmptyHandOrReplace(tool, label)) return;
        },
      });
    };

    registerFridgeItem('kit_fridge_cheese', this.fridge.cheeseItem, 'Kaşar Peyniri', 'kit_cheese');
    registerFridgeItem('kit_fridge_meat', this.fridge.meatItem, 'Füme Et', 'kit_meat');
    registerFridgeItem('kit_fridge_veggie', this.fridge.veggieItem, 'Domates & Yeşillik', 'kit_veggie');
    registerFridgeItem('kit_fridge_dessert', this.fridge.dessertItem, 'Sütlaç Kâsesi', 'kit_dessert');
    registerFridgeItem('kit_fridge_water', this.fridge.waterItem, 'Cam Şişe Su', 'kit_water_bottle');

    // 2. Bread & Dry Snack Station (-15.75, 0.96, -5.65)
    const breadStation = buildBreadAndSnackStation(woodMat);
    breadStation.root.position.set(-15.75, 0.96, -5.65);
    this.scene.add(breadStation.root);

    this.interaction.register({
      id: 'kit_bread_box',
      mesh: breadStation.breadMesh,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () =>
        this.cb.getHeldTool() === 'kit_bread'
          ? '[E] Ekmeği kutuya geri koy'
          : '[E] Dilimlenmiş Taze Ekmek al',
      onInteract: () => {
        if (this.cb.getHeldTool() === 'kit_bread') {
          this.cb.setHeldTool('none');
          this.cb.playSound('pickup');
          return;
        }
        this.requireEmptyHandOrReplace('kit_bread', 'Taze Ekmek');
      },
    });

    this.interaction.register({
      id: 'kit_snack_jar',
      mesh: breadStation.snackMesh,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () => '[E] Gece Atıştırmalığı (Kraker & Kuruyemiş) al',
      onInteract: () => {
        this.requireEmptyHandOrReplace('kit_snack', 'Gece Atıştırmalığı');
      },
    });

    // 3. Toaster / Press Grill (-15.75, 0.96, -6.38)
    this.toaster = buildToasterGrill(metalMat);
    this.toaster.root.position.set(-15.75, 0.96, -6.38);
    this.scene.add(this.toaster.root);

    this.interaction.register({
      id: 'kit_toaster_grill',
      mesh: this.toaster.root,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () => {
        const held = this.cb.getHeldTool();
        if (this.state.toasterDone) return '[E] Kızarmış Peynirli Tostu tabağa al';
        if (this.state.toasterLoaded) {
          const pct = Math.min(99, Math.round(this.state.toasterProgress * 100));
          return `Tost pişiyor... (%${pct})`;
        }
        if (held === 'kit_raw_toast') return '[E] Tostluk ekmeği tost makinesine koy ve kapat';
        return 'Tost Makinesi (Kesme tahtasından peynirli ekmek getir)';
      },
      onInteract: () => this.interactToaster(),
    });

    // 4. Cutting Board, Knife & Clean Plates (-15.65, 0.96, -7.35)
    this.board = buildCuttingBoardStation(woodMat, metalMat);
    this.board.root.position.set(-15.65, 0.96, -7.35);
    this.scene.add(this.board.root);

    this.interaction.register({
      id: 'kit_cutting_board',
      mesh: this.board.boardMesh,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.7,
      getPrompt: () => this.getBoardPrompt(),
      onInteract: () => this.interactCuttingBoard(),
    });

    this.interaction.register({
      id: 'kit_knife_pickup',
      mesh: this.board.knifePickupMesh,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () =>
        this.cb.getHeldTool() === 'kit_knife'
          ? '[E] Mutfak bıçağını yerine bırak'
          : '[E] Mutfak bıçağını al',
      onInteract: () => {
        if (this.cb.getHeldTool() === 'kit_knife') {
          this.cb.setHeldTool('none');
          this.cb.playSound('pickup');
          this.syncVisuals();
          return;
        }
        if (this.requireEmptyHandOrReplace('kit_knife', 'Mutfak Bıçağı')) {
          this.syncVisuals();
        }
      },
    });

    this.interaction.register({
      id: 'kit_clean_plates',
      mesh: this.board.plateStackMesh,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () => {
        const held = this.cb.getHeldTool();
        if (held === 'kit_dessert') return '[E] Sütlaç kâsesini servis tabağına koy';
        if (held === 'kit_snack') return '[E] Atıştırmalığı servis tabağına koy';
        return 'Temiz Servis Tabakları (Hazır yemeği kesme tahtasından al)';
      },
      onInteract: () => {
        const held = this.cb.getHeldTool();
        if (held === 'kit_dessert') {
          this.cb.setHeldTool('kit_plate_dessert');
          this.cb.playSound('plate');
          this.cb.onShowToast('Sütlaç servis tabağına alındı. Tepsiye koyabilirsin.');
          return;
        }
        if (held === 'kit_snack') {
          this.cb.setHeldTool('kit_plate_snack');
          this.cb.playSound('plate');
          this.cb.onShowToast('Gece atıştırmalığı tabağa alındı. Tepsiye koyabilirsin.');
          return;
        }
        this.cb.onShowToast('Kesme tahtası veya tost makinesindeki hazır yemeği doğrudan tabağa alabilirsin.');
      },
    });

    // 5. Prep Waste / Reset Bowl (-15.55, 0.96, -8.35)
    const wasteBowl = buildWasteBowl(metalMat);
    wasteBowl.position.set(-15.55, 0.96, -8.35);
    this.scene.add(wasteBowl);
    this.interaction.register({
      id: 'kit_waste_bowl',
      mesh: wasteBowl,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () => {
        const held = this.cb.getHeldTool();
        if (held.startsWith('kit_')) {
          return '[E] Eldeki mutfak malzemesini / tabağı temizle ve sıfırla';
        }
        if (this.state.boardIngredients.length > 0 || this.state.trayDishId || this.state.trayDrinkId) {
          return '[E] Kesme tahtasını ve servis tepsisini temizle (Sıfırla)';
        }
        return 'Atık & Temizleme Kabı';
      },
      onInteract: () => this.interactWasteReset(),
    });

    // 6. Interactive Stove: Soup Pot + Turkish Coffee Cezve (-15.8, 0, -11.2)
    this.stove = buildInteractiveStove(steelMat);
    this.stove.root.position.set(-15.8, 0, -11.2);
    this.scene.add(this.stove.root);

    this.interaction.register({
      id: 'kit_stove_soup',
      mesh: this.stove.soupPotGroup,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.8,
      getPrompt: () => {
        if (this.state.stoveSoupHot) {
          return '[E] Sıcak Mercimek Çorbasını kâseye doldur';
        }
        if (this.state.stoveSoupOn) {
          const pct = Math.min(99, Math.round(this.state.stoveSoupProgress * 100));
          return `Mercimek çorbası kaynıyor... (%${pct})`;
        }
        return '[E] Ocak gözünü aç (Mercimek çorbasını ısıt)';
      },
      onInteract: () => this.interactSoupPot(),
    });

    this.interaction.register({
      id: 'kit_stove_cezve',
      mesh: this.stove.cezveGroup,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.8,
      getPrompt: () => {
        if (this.state.cezveState === 'empty') {
          return '[E] Cezveye su ve Türk kahvesi ekle';
        }
        if (this.state.cezveState === 'prepped') {
          return '[E] Cezveyi yakıp Türk kahvesini pişir';
        }
        if (this.state.cezveState === 'boiling') {
          const pct = Math.min(99, Math.round(this.state.cezveProgress * 100));
          return `Türk kahvesi köpürüyor... (%${pct})`;
        }
        return '[E] Pişen Türk kahvesini fincana dök';
      },
      onInteract: () => this.interactCezve(),
    });

    // 7. Kettle Dock & Electric Kettle on Island (-10.2, 0.96, -10.68)
    this.kettle = buildKettleStation(metalMat);
    this.kettle.dockRoot.position.set(-10.2, 0.96, -10.68);
    this.scene.add(this.kettle.dockRoot);

    this.interaction.register({
      id: 'kit_kettle_dock',
      mesh: this.kettle.dockRoot,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.7,
      getPrompt: () => {
        const held = this.cb.getHeldTool();
        if (held === 'kit_kettle_water') {
          return '[E] Su dolu ısıtıcıyı tabana koy ve çalıştır';
        }
        if (held === 'kit_kettle_empty') {
          return '[E] Boş ısıtıcıyı tabana geri koy';
        }
        if (this.state.kettleState === 'docked_empty') {
          return '[E] Su ısıtıcısını al (Musluktan su doldur)';
        }
        if (this.state.kettleState === 'boiling') {
          const pct = Math.min(99, Math.round(this.state.kettleProgress * 100));
          return `Su kaynıyor... (%${pct})`;
        }
        if (this.state.kettleState === 'boiled') {
          return '[E] Kaynamış su ısıtıcısını al';
        }
        return 'Su ısıtıcısı tabanı (Elde ısıtıcı var)';
      },
      onInteract: () => this.interactKettleDock(),
    });

    // 8. Tea/Coffee Caddy & Cup Spot on Island
    this.tea = buildTeaStation(woodMat);
    this.tea.caddyRoot.position.set(-10.35, 0.96, -9.98);
    this.tea.cupSpotRoot.position.set(-9.92, 0.96, -9.55);
    this.scene.add(this.tea.caddyRoot, this.tea.cupSpotRoot);

    this.interaction.register({
      id: 'kit_cups_rack',
      mesh: this.tea.cupsRackMesh,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () =>
        this.cb.getHeldTool() === 'kit_teacup_empty'
          ? '[E] Boş bardağı rafa geri bırak'
          : '[E] Temiz çay bardağı al',
      onInteract: () => {
        if (this.cb.getHeldTool() === 'kit_teacup_empty') {
          this.cb.setHeldTool('none');
          this.cb.playSound('plate');
          return;
        }
        this.requireEmptyHandOrReplace('kit_teacup_empty', 'Boş Çay Bardağı');
      },
    });

    this.interaction.register({
      id: 'kit_tea_box',
      mesh: this.tea.teaBoxMesh,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () =>
        this.cb.getHeldTool() === 'kit_teabag'
          ? '[E] Çay poşetini kutuya geri koy'
          : '[E] Rize çayı poşeti al',
      onInteract: () => {
        if (this.cb.getHeldTool() === 'kit_teabag') {
          this.cb.setHeldTool('none');
          this.cb.playSound('pickup');
          return;
        }
        this.requireEmptyHandOrReplace('kit_teabag', 'Rize Çayı Poşeti');
      },
    });

    this.interaction.register({
      id: 'kit_cup_prep_spot',
      mesh: this.tea.cupSpotRoot,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.6,
      getPrompt: () => this.getCupSpotPrompt(),
      onInteract: () => this.interactCupSpot(),
    });

    // 9. Physical Serving Tray on Island (-10.02, 0.96, -8.78)
    this.tray = buildServingTrayStation(woodMat, metalMat);
    this.tray.root.position.set(-10.02, 0.96, -8.78);
    this.scene.add(this.tray.root);

    this.interaction.register({
      id: 'kit_serving_tray',
      mesh: this.tray.root,
      type: 'kitchen',
      enabled: true,
      maxDistance: 2.8,
      getPrompt: () => this.getTrayPrompt(),
      onInteract: () => this.interactServingTray(),
    });
  }

  private requireEmptyHandOrReplace(tool: HeldToolType, label: string): boolean {
    const held = this.cb.getHeldTool();
    if (held !== 'none' && held !== tool) {
      this.cb.playSound('blocked');
      this.cb.onShowToast('Elin dolu! Önce elindeki malzemeyi tezgâha koy veya [G] ile bırak.');
      return false;
    }
    this.cb.setHeldTool(tool);
    this.cb.playSound('pickup');
    this.cb.onShowToast(`${label} alındı.`);
    return true;
  }

  // Called by HotelWorkSystem when player interacts with tap_kitchen
  public handleKitchenSinkAction(): boolean {
    const held = this.cb.getHeldTool();
    if (held === 'kit_kettle_empty') {
      this.cb.setHeldTool('kit_kettle_water');
      this.cb.playSound('pour');
      this.cb.onShowToast('Su ısıtıcısı musluktan dolduruldu! Ada tezgâhtaki tabana koyup kaynat.');
      return true;
    }
    if (held === 'kit_kettle_water' || held === 'kit_kettle_hot') {
      this.cb.onShowToast('Su ısıtıcısı zaten su dolu.');
      return true;
    }
    return false;
  }

  // Called by GameEngine KeyG when holding any kit_* item
  public handleDropHeldKitchenTool(): boolean {
    const held = this.cb.getHeldTool();
    if (!held.startsWith('kit_')) return false;
    if (held === 'kit_knife') {
      this.cb.setHeldTool('none');
      this.syncVisuals();
      this.cb.playSound('pickup');
      this.cb.onShowToast('Mutfak bıçağı tezgâha bırakıldı.');
      return true;
    }
    if (held === 'kit_kettle_empty' || held === 'kit_kettle_water' || held === 'kit_kettle_hot') {
      this.state.kettleState = held === 'kit_kettle_hot' ? 'boiled' : 'docked_empty';
      this.state.kettleProgress = held === 'kit_kettle_hot' ? 1 : 0;
      this.cb.setHeldTool('none');
      this.syncVisuals();
      this.cb.playSound('pickup');
      this.cb.onShowToast('Su ısıtıcısı tabanına geri konuldu.');
      return true;
    }
    this.cb.setHeldTool('none');
    this.cb.playSound('pickup');
    this.cb.onShowToast('Eldeki mutfak malzemesi bırakıldı.');
    return true;
  }

  private getBoardPrompt(): string {
    const held = this.cb.getHeldTool();
    const ings = this.state.boardIngredients;

    if (this.state.boardSliced) {
      return '[E] Kesilmiş Kaşarlı Kulüp Sandviçi tabağa al';
    }
    if (this.state.boardSaladReady) {
      return '[E] Doğranmış Mevsim Salatayı tabağa al';
    }

    if (held === 'kit_bread') {
      return ings.includes('bread')
        ? 'Kesme tahtasında zaten ekmek var'
        : '[E] Taze ekmeği kesme tahtasına koy';
    }
    if (held === 'kit_cheese') {
      if (!ings.includes('bread')) return 'Önce kesme tahtasına ekmek koymalısın';
      return ings.includes('cheese')
        ? 'Tahtada zaten kaşar peyniri var'
        : '[E] Kaşar peynirini ekmeğin üstüne koy';
    }
    if (held === 'kit_meat') {
      if (!ings.includes('bread')) return 'Önce kesme tahtasına ekmek koymalısın';
      return ings.includes('meat')
        ? 'Tahtada zaten füme et var'
        : '[E] Füme eti sandviçe ekle';
    }
    if (held === 'kit_veggie') {
      if (ings.length === 0) return '[E] Domates & yeşilliği kesme tahtasına koy (Salata için)';
      if (!ings.includes('bread')) return 'Tahtada zaten sebze var';
      return ings.includes('veggie')
        ? 'Tahtada zaten domates ve yeşillik var'
        : '[E] Domates & yeşilliği sandviçe ekle';
    }
    if (held === 'kit_knife') {
      if (ings.length === 1 && ings[0] === 'veggie') {
        return '[E] Bıçakla sebzeleri doğra (Mevsim Salata)';
      }
      if (ings.includes('bread') && ings.includes('cheese') && ings.includes('meat') && ings.includes('veggie')) {
        return '[E] Bıçakla Kaşarlı Kulüp Sandviçi kes ve hazırla';
      }
      return 'Kesmek için eksik malzeme var (Sandviç: Ekmek + Kaşar + Füme Et + Domates/Yeşillik)';
    }

    // Empty handed on cutting board:
    if (ings.includes('bread') && ings.includes('cheese') && ings.length === 2) {
      return '[E] Peynirli tostluk ekmeği al (Tost makinesine götür)';
    }
    if (ings.length === 0) {
      return 'Kesme Tahtası (Ekmek veya Salata malzemesi koy)';
    }
    const missing: string[] = [];
    if (!ings.includes('bread')) missing.push('Ekmek');
    if (!ings.includes('cheese')) missing.push('Kaşar');
    if (!ings.includes('meat')) missing.push('Füme Et');
    if (!ings.includes('veggie')) missing.push('Domates/Yeşillik');
    if (missing.length === 0) {
      return 'Sandviç malzemeleri hazır — yanındaki bıçağı alıp kes!';
    }
    return `Kesme Tahtası (Eksik: ${missing.join(', ')})`;
  }

  private interactCuttingBoard(): void {
    const held = this.cb.getHeldTool();
    const ings = this.state.boardIngredients;

    if (this.state.boardSliced) {
      if (!this.requireEmptyHandOrReplace('kit_plate_sandwich', 'Kaşarlı Kulüp Sandviç Tabağı')) return;
      this.state.boardIngredients = [];
      this.state.boardSliced = false;
      this.cb.playSound('plate');
      this.syncVisuals();
      return;
    }

    if (this.state.boardSaladReady) {
      if (!this.requireEmptyHandOrReplace('kit_plate_salad', 'Mevsim Salata Tabağı')) return;
      this.state.boardIngredients = [];
      this.state.boardSaladReady = false;
      this.cb.playSound('plate');
      this.syncVisuals();
      return;
    }

    if (held === 'kit_bread') {
      if (ings.includes('bread')) {
        this.cb.onShowToast('Kesme tahtasında zaten ekmek var.');
        return;
      }
      if (ings.includes('veggie')) {
        this.cb.playSound('blocked');
        this.cb.onShowToast('Tahtada salata sebzesi var; önce doğra veya atık kabında sıfırla.');
        return;
      }
      ings.push('bread');
      this.cb.setHeldTool('none');
      this.cb.playSound('pickup');
      this.syncVisuals();
      this.cb.onShowToast('Ekmek kesme tahtasına konuldu.');
      return;
    }

    if (held === 'kit_cheese') {
      if (!ings.includes('bread')) {
        this.cb.playSound('blocked');
        this.cb.onShowToast('Önce kesme tahtasına ekmek koymalısın.');
        return;
      }
      if (!ings.includes('cheese')) {
        ings.push('cheese');
        this.cb.setHeldTool('none');
        this.cb.playSound('pickup');
        this.syncVisuals();
        this.cb.onShowToast('Kaşar peyniri eklendi.');
      }
      return;
    }

    if (held === 'kit_meat') {
      if (!ings.includes('bread')) {
        this.cb.playSound('blocked');
        this.cb.onShowToast('Önce kesme tahtasına ekmek koymalısın.');
        return;
      }
      if (!ings.includes('meat')) {
        ings.push('meat');
        this.cb.setHeldTool('none');
        this.cb.playSound('pickup');
        this.syncVisuals();
        this.cb.onShowToast('Füme et eklendi.');
      }
      return;
    }

    if (held === 'kit_veggie') {
      if (!ings.includes('veggie')) {
        ings.push('veggie');
        this.cb.setHeldTool('none');
        this.cb.playSound('pickup');
        this.syncVisuals();
        this.cb.onShowToast(
          ings.includes('bread')
            ? 'Domates ve yeşillik eklendi. Şimdi bıçakla kes!'
            : 'Sebzeler tahtaya konuldu. Bıçakla doğrayabilirsin.',
        );
      }
      return;
    }

    if (held === 'kit_knife') {
      if (ings.length === 1 && ings[0] === 'veggie') {
        this.state.boardSaladReady = true;
        this.cb.onTriggerAnim('drop');
        this.cb.playSound('chop');
        this.cb.setHeldTool('none'); // Knife automatically returns to block after slicing
        this.syncVisuals();
        this.cb.onShowToast('Mevsim salata doğrandı! [E] ile tabağa al.');
        return;
      }
      if (
        ings.includes('bread') &&
        ings.includes('cheese') &&
        ings.includes('meat') &&
        ings.includes('veggie')
      ) {
        this.state.boardSliced = true;
        this.cb.onTriggerAnim('drop');
        this.cb.playSound('chop');
        this.cb.setHeldTool('none'); // Knife returns cleanly to block
        this.syncVisuals();
        this.cb.onShowToast('Sandviç ortadan kesildi! [E] ile tabağa al.');
        return;
      }
      this.cb.playSound('blocked');
      this.cb.onShowToast('Sandviç için Ekmek + Kaşar + Füme Et + Domates/Yeşillik gerekli.');
      return;
    }

    // Empty-handed pick up raw toast (Bread + Cheese only)
    if (held === 'none' && ings.includes('bread') && ings.includes('cheese') && ings.length === 2) {
      this.state.boardIngredients = [];
      this.cb.setHeldTool('kit_raw_toast');
      this.cb.playSound('pickup');
      this.syncVisuals();
      this.cb.onShowToast('Peynirli tostluk ekmek alındı. Tost makinesine yerleştir.');
      return;
    }

    this.cb.onShowToast(this.getBoardPrompt());
  }

  private interactToaster(): void {
    if (this.state.toasterDone) {
      if (!this.requireEmptyHandOrReplace('kit_plate_toast', 'Peynirli Tost Tabağı')) return;
      this.state.toasterLoaded = false;
      this.state.toasterProgress = 0;
      this.state.toasterDone = false;
      this.cb.playSound('plate');
      this.syncVisuals();
      return;
    }

    if (this.state.toasterLoaded) {
      this.cb.onShowToast('Tost kızarıyor, biraz bekle...');
      return;
    }

    if (this.cb.getPowerOutage()) {
      this.cb.playSound('blocked');
      this.cb.onShowToast('Elektrik kesik! Tost makinesi çalışmıyor.');
      return;
    }

    if (this.cb.getHeldTool() === 'kit_raw_toast') {
      this.cb.setHeldTool('none');
      this.state.toasterLoaded = true;
      this.state.toasterProgress = 0;
      this.state.toasterDone = false;
      this.cb.playSound('pickup');
      this.syncVisuals();
      this.cb.onShowToast('Tost makinesi kapatıldı, peynir eriyor...');
      return;
    }

    this.cb.onShowToast('Önce kesme tahtasında Ekmek + Kaşar birleştirip buraya getir.');
  }

  private interactSoupPot(): void {
    if (this.state.stoveSoupHot) {
      this.requireEmptyHandOrReplace('kit_soup_bowl', 'Sıcak Mercimek Çorbası');
      return;
    }
    if (this.state.stoveSoupOn) {
      this.cb.onShowToast('Mercimek çorbası ısınıyor, buhar çıkmasını bekle.');
      return;
    }
    this.state.stoveSoupOn = true;
    this.state.stoveSoupProgress = 0;
    this.cb.playSound('pickup');
    this.syncVisuals();
    this.cb.onShowToast('Ocak yakıldı, mercimek çorbası kaynamaya başladı.');
  }

  private interactCezve(): void {
    if (this.state.cezveState === 'empty') {
      this.state.cezveState = 'prepped';
      this.cb.playSound('pour');
      this.syncVisuals();
      this.cb.onShowToast('Cezveye su ve Türk kahvesi eklendi. Şimdi ocağı yak!');
      return;
    }
    if (this.state.cezveState === 'prepped') {
      this.state.cezveState = 'boiling';
      this.state.cezveProgress = 0;
      this.cb.playSound('pickup');
      this.syncVisuals();
      this.cb.onShowToast('Türk kahvesi kısık ateşte pişiyor...');
      return;
    }
    if (this.state.cezveState === 'boiling') {
      this.cb.onShowToast('Kahve köpürüyor, birkaç saniye bekle...');
      return;
    }
    if (this.state.cezveState === 'ready') {
      if (!this.requireEmptyHandOrReplace('kit_coffee_cup', 'Türk Kahvesi')) return;
      this.state.cezveState = 'empty';
      this.state.cezveProgress = 0;
      this.cb.playSound('pour');
      this.syncVisuals();
    }
  }

  private interactKettleDock(): void {
    const held = this.cb.getHeldTool();

    if (held === 'kit_kettle_empty') {
      this.cb.setHeldTool('none');
      this.state.kettleState = 'docked_empty';
      this.state.kettleProgress = 0;
      this.cb.playSound('pickup');
      this.syncVisuals();
      this.cb.onShowToast('Boş su ısıtıcısı yerine konuldu. Önce evyeden su doldurmalısın.');
      return;
    }

    if (held === 'kit_kettle_water') {
      if (this.cb.getPowerOutage()) {
        this.cb.playSound('blocked');
        this.cb.onShowToast('Elektrik kesik! Su ısıtıcısı çalışmıyor.');
        return;
      }
      this.cb.setHeldTool('none');
      this.state.kettleState = 'boiling';
      this.state.kettleProgress = 0;
      this.cb.playSound('pickup');
      this.syncVisuals();
      this.cb.onShowToast('Su ısıtıcısı çalıştırıldı, su kaynıyor...');
      return;
    }

    if (this.state.kettleState === 'docked_empty') {
      if (!this.requireEmptyHandOrReplace('kit_kettle_empty', 'Boş Su Isıtıcısı')) return;
      this.state.kettleState = 'picked_up';
      this.syncVisuals();
      this.cb.onShowToast('Mutfak evyesinden su ısıtıcısına su doldur.');
      return;
    }

    if (this.state.kettleState === 'boiling') {
      this.cb.onShowToast('Su kaynıyor, buhar çıkmasını bekle...');
      return;
    }

    if (this.state.kettleState === 'boiled') {
      if (!this.requireEmptyHandOrReplace('kit_kettle_hot', 'Kaynamış Su Isıtıcısı')) return;
      this.state.kettleState = 'picked_up';
      this.syncVisuals();
      this.cb.onShowToast('Kaynamış suyu çay poşetli bardağa dök.');
    }
  }

  private getCupSpotPrompt(): string {
    const held = this.cb.getHeldTool();
    if (this.state.cupState === 'empty') {
      return held === 'kit_teacup_empty'
        ? '[E] Boş çay bardağını tezgâha koy'
        : 'Bardak Yeri (Raftan temiz çay bardağı al)';
    }
    if (this.state.cupState === 'has_cup') {
      return held === 'kit_teabag'
        ? '[E] Bardağa Rize çayı poşeti koy'
        : 'Bardak hazır (Çay kutusundan çay poşeti ekle)';
    }
    if (this.state.cupState === 'has_teabag') {
      return held === 'kit_kettle_hot'
        ? '[E] Kaynamış suyu bardağa dök ve çayı demle'
        : 'Çay poşeti bardakta (Kaynamış su ısıtıcısını getir)';
    }
    if (this.state.cupState === 'steeping') {
      const pct = Math.min(99, Math.round(this.state.cupSteepProgress * 100));
      return `Çay demleniyor... (%${pct})`;
    }
    return '[E] Demli Çayı al (Servis tepsisine koy)';
  }

  private interactCupSpot(): void {
    const held = this.cb.getHeldTool();
    if (this.state.cupState === 'empty') {
      if (held === 'kit_teacup_empty') {
        this.cb.setHeldTool('none');
        this.state.cupState = 'has_cup';
        this.cb.playSound('plate');
        this.syncVisuals();
        this.cb.onShowToast('Bardak yerleştirildi. Şimdi çay kutusundan Rize çayı ekle.');
      } else {
        this.cb.onShowToast('Önce bardak rafından boş çay bardağı al.');
      }
      return;
    }
    if (this.state.cupState === 'has_cup') {
      if (held === 'kit_teabag') {
        this.cb.setHeldTool('none');
        this.state.cupState = 'has_teabag';
        this.cb.playSound('pickup');
        this.syncVisuals();
        this.cb.onShowToast('Çay poşeti eklendi. Şimdi kaynamış suyu bardağa dök!');
      } else {
        this.cb.onShowToast('Rize çayı kutusundan çay poşeti al.');
      }
      return;
    }
    if (this.state.cupState === 'has_teabag') {
      if (held === 'kit_kettle_hot') {
        this.cb.setHeldTool('none');
        this.state.kettleState = 'docked_empty';
        this.state.kettleProgress = 0;
        this.state.cupState = 'steeping';
        this.state.cupSteepProgress = 0;
        this.cb.playSound('pour');
        this.syncVisuals();
        this.cb.onShowToast('Kaynar su döküldü! Çay demleniyor...');
      } else {
        this.cb.onShowToast('Su ısıtıcısında kaynamış sıcak su gerekiyor.');
      }
      return;
    }
    if (this.state.cupState === 'steeping') {
      this.cb.onShowToast('Çay henüz demleniyor...');
      return;
    }
    if (this.state.cupState === 'ready') {
      if (!this.requireEmptyHandOrReplace('kit_teacup_tea', 'Demli Çay')) return;
      this.state.cupState = 'empty';
      this.state.cupSteepProgress = 0;
      this.syncVisuals();
    }
  }

  private mapHeldDishId(held: HeldToolType): string | null {
    switch (held) {
      case 'kit_plate_sandwich':
        return 'sandvic';
      case 'kit_plate_toast':
        return 'tost';
      case 'kit_soup_bowl':
        return 'corba';
      case 'kit_plate_dessert':
        return 'tatli';
      case 'kit_plate_salad':
        return 'salata';
      case 'kit_plate_snack':
        return 'atistirmalik';
      default:
        return null;
    }
  }

  private mapHeldDrinkId(held: HeldToolType): string | null {
    switch (held) {
      case 'kit_teacup_tea':
        return 'cay';
      case 'kit_coffee_cup':
        return 'kahve';
      case 'kit_water_bottle':
        return 'su';
      default:
        return null;
    }
  }

  private getTrayPrompt(): string {
    const held = this.cb.getHeldTool();
    const order = this.cb.getActivePendingOrder();
    const dishId = this.mapHeldDishId(held);
    const drinkId = this.mapHeldDrinkId(held);

    if (dishId) {
      return `[E] ${DISH_LABELS[dishId]} servis tepsisine koy`;
    }
    if (drinkId) {
      return `[E] ${DRINK_LABELS[drinkId]} servis tepsisine koy`;
    }

    if (order && this.state.trayDishId === order.dishId && this.state.trayDrinkId === order.drinkId) {
      return `[E] Hazır Servis Tepsisini Al (Oda ${order.roomNumber} – ${order.guestName})`;
    }

    if (!order) {
      return 'Servis Tepsisi (Şu an aktif oda siparişi yok)';
    }

    if (
      (this.state.trayDishId && this.state.trayDishId !== order.dishId) ||
      (this.state.trayDrinkId && this.state.trayDrinkId !== order.drinkId)
    ) {
      return `[E] Yanlış ürün! Tepsiyi sıfırla (${order.dishName} + ${order.drinkName} gerekli)`;
    }

    const need: string[] = [];
    if (!this.state.trayDishId) need.push(order.dishName);
    if (!this.state.trayDrinkId) need.push(order.drinkName);
    return `Servis Tepsisi (Beklenen: ${need.join(' + ')})`;
  }

  private interactServingTray(): void {
    const held = this.cb.getHeldTool();
    const order = this.cb.getActivePendingOrder();
    const dishId = this.mapHeldDishId(held);
    const drinkId = this.mapHeldDrinkId(held);

    if (dishId) {
      if (order && dishId !== order.dishId) {
        this.cb.playSound('blocked');
        this.cb.onShowToast(
          `Bu sipariş için yanlış yemek! Beklenen: ${order.dishName}. (Atık kabıyla değiştirebilirsin)`,
        );
        return;
      }
      this.state.trayDishId = dishId;
      this.cb.setHeldTool('none');
      this.cb.playSound('plate');
      this.syncVisuals();
      this.cb.onShowToast(
        this.state.trayDrinkId
          ? 'Tepsi tamamen hazır! [E] ile tepsiyi al.'
          : `${DISH_LABELS[dishId]} tepsiye konuldu.`,
      );
      return;
    }

    if (drinkId) {
      if (order && drinkId !== order.drinkId) {
        this.cb.playSound('blocked');
        this.cb.onShowToast(
          `Bu sipariş için yanlış içecek! Beklenen: ${order.drinkName}.`,
        );
        return;
      }
      this.state.trayDrinkId = drinkId;
      this.cb.setHeldTool('none');
      this.cb.playSound('plate');
      this.syncVisuals();
      this.cb.onShowToast(
        this.state.trayDishId
          ? 'Tepsi tamamen hazır! [E] ile tepsiyi al.'
          : `${DRINK_LABELS[drinkId]} tepsiye konuldu.`,
      );
      return;
    }

    if (!order) {
      this.cb.playSound('blocked');
      this.cb.onShowToast('Şu an mutfakta bekleyen aktif bir sipariş fişi yok.');
      return;
    }

    if (
      (this.state.trayDishId && this.state.trayDishId !== order.dishId) ||
      (this.state.trayDrinkId && this.state.trayDrinkId !== order.drinkId)
    ) {
      this.state.trayDishId = null;
      this.state.trayDrinkId = null;
      this.syncVisuals();
      this.cb.playSound('pickup');
      this.cb.onShowToast('Hatalı tepsi temizlendi.');
      return;
    }

    if (this.state.trayDishId === order.dishId && this.state.trayDrinkId === order.drinkId) {
      this.state.trayDishId = null;
      this.state.trayDrinkId = null;
      this.syncVisuals();
      this.cb.onOrderTrayPickedUp(order);
      return;
    }

    this.cb.playSound('blocked');
    this.cb.onShowToast(
      `Sipariş eksik! Tepsiye ${order.dishName} ve ${order.drinkName} yerleştirmelisin.`,
    );
  }

  private interactWasteReset(): void {
    const held = this.cb.getHeldTool();
    if (held === 'kit_knife') {
      this.cb.setHeldTool('none');
      this.syncVisuals();
      this.cb.playSound('pickup');
      this.cb.onShowToast('Bıçak yerine bırakıldı.');
      return;
    }
    if (held === 'kit_kettle_empty' || held === 'kit_kettle_water' || held === 'kit_kettle_hot') {
      this.state.kettleState = 'docked_empty';
      this.state.kettleProgress = 0;
      this.cb.setHeldTool('none');
      this.syncVisuals();
      this.cb.playSound('pickup');
      this.cb.onShowToast('Su ısıtıcısı boşaltılıp tabanına konuldu.');
      return;
    }
    if (held.startsWith('kit_')) {
      this.cb.setHeldTool('none');
      this.cb.playSound('pickup');
      this.cb.onShowToast('Eldeki malzeme/tabak atık kabına bırakıldı.');
      return;
    }
    this.state.boardIngredients = [];
    this.state.boardSliced = false;
    this.state.boardSaladReady = false;
    this.state.trayDishId = null;
    this.state.trayDrinkId = null;
    this.syncVisuals();
    this.cb.playSound('pickup');
    this.cb.onShowToast('Kesme tahtası ve servis tepsisi temizlendi.');
  }

  public update(dt: number): void {
    // 1. Animate Fridge Door
    const targetFridge = this.state.fridgeOpen ? Math.PI * 0.56 : 0;
    this.fridgeAngle = THREE.MathUtils.damp(this.fridgeAngle, targetFridge, 8, dt);
    this.fridge.doorPivot.rotation.y = this.fridgeAngle;
    const powerOn = !this.cb.getPowerOutage();
    this.fridge.interiorLight.intensity = this.state.fridgeOpen && powerOn ? 0.72 : 0;
    this.fridge.interiorGlowMat.emissiveIntensity = this.state.fridgeOpen && powerOn ? 0.85 : 0;

    // 2. Animate Toaster
    const targetLid = this.state.toasterLoaded && !this.state.toasterDone ? 0.04 : 0.62;
    this.toaster.lidPivot.rotation.z = THREE.MathUtils.damp(this.toaster.lidPivot.rotation.z, targetLid, 10, dt);
    if (this.state.toasterLoaded && !this.state.toasterDone) {
      if (!powerOn) {
        this.toaster.redLedMat.emissiveIntensity = 0;
      } else {
        this.state.toasterProgress = Math.min(1, this.state.toasterProgress + dt / 3.4);
        this.toaster.redLedMat.emissiveIntensity = 1.0;
        if (this.state.toasterProgress >= 1) {
          this.state.toasterDone = true;
          this.cb.playSound('toaster');
          this.cb.onShowToast('Tost makinesi öttü! Peynirli Tost hazır.');
          this.syncVisuals();
        }
      }
    }

    // 3. Animate Stove Soup Pot
    if (this.state.stoveSoupOn && !this.state.stoveSoupHot) {
      this.state.stoveSoupProgress = Math.min(1, this.state.stoveSoupProgress + dt / 3.5);
      if (this.state.stoveSoupProgress >= 1) {
        this.state.stoveSoupHot = true;
        this.cb.playSound('kettle_boil');
        this.cb.onShowToast('Mercimek çorbası kaynadı! Kâseye doldurabilirsin.');
        this.syncVisuals();
      }
    }

    // 4. Animate Cezve Turkish Coffee
    if (this.state.cezveState === 'boiling') {
      this.state.cezveProgress = Math.min(1, this.state.cezveProgress + dt / 3.5);
      if (this.state.cezveProgress >= 1) {
        this.state.cezveState = 'ready';
        this.cb.playSound('kettle_boil');
        this.cb.onShowToast('Türk kahvesi köpürdü ve hazır! Fincana dökebilirsin.');
        this.syncVisuals();
      }
    }

    // 5. Animate Electric Kettle
    if (this.state.kettleState === 'boiling') {
      if (powerOn) {
        this.state.kettleProgress = Math.min(1, this.state.kettleProgress + dt / 3.8);
        if (this.state.kettleProgress >= 1) {
          this.state.kettleState = 'boiled';
          this.cb.playSound('kettle_boil');
          this.cb.onShowToast('Su ısıtıcısı kaynadı! Sıcak suyu çay bardağına dök.');
          this.syncVisuals();
        }
      }
    }

    // 6. Animate Cup Tea Steeping
    if (this.state.cupState === 'steeping') {
      this.state.cupSteepProgress = Math.min(1, this.state.cupSteepProgress + dt / 2.6);
      // Interpolate liquid color from pale amber (0xc4954b) to rich crimson tea (0x781812)
      this.tea.cupLiquidMat.color.setRGB(
        THREE.MathUtils.lerp(0.77, 0.47, this.state.cupSteepProgress),
        THREE.MathUtils.lerp(0.58, 0.09, this.state.cupSteepProgress),
        THREE.MathUtils.lerp(0.29, 0.07, this.state.cupSteepProgress),
      );
      if (this.state.cupSteepProgress >= 1) {
        this.state.cupState = 'ready';
        this.cb.playSound('toaster');
        this.cb.onShowToast('Demli çay hazır! Bardağı alıp servis tepsisine koy.');
        this.syncVisuals();
      }
    }

    // 7. Steam Particles
    this.steamAccum += dt;
    if (this.steamAccum >= 0.24) {
      this.steamAccum = 0;
      if (this.state.kettleState === 'boiling' || this.state.kettleState === 'boiled') {
        this.steamPool.emit(-10.2, 1.24, -10.58);
      }
      if (this.state.stoveSoupOn || this.state.stoveSoupHot) {
        this.steamPool.emit(-15.6, 1.15, -11.52);
      }
      if (this.state.cezveState === 'boiling' || this.state.cezveState === 'ready') {
        this.steamPool.emit(-15.6, 1.1, -10.88);
      }
      if (this.state.cupState === 'steeping' || this.state.cupState === 'ready') {
        this.steamPool.emit(-9.92, 1.08, -9.55);
      }
    }
    this.steamPool.update(dt);
  }

  private syncVisuals(): void {
    // Enable cold shelf items only when fridge door is open
    const fridgeItemIds = [
      'kit_fridge_cheese',
      'kit_fridge_meat',
      'kit_fridge_veggie',
      'kit_fridge_dessert',
      'kit_fridge_water',
    ];
    for (const id of fridgeItemIds) {
      const it = this.interaction.getById(id);
      if (it) it.enabled = this.state.fridgeOpen;
    }

    // Knife resting visibility
    this.board.knifePickupMesh.visible = this.cb.getHeldTool() !== 'kit_knife';

    // Cutting board layers
    const ings = this.state.boardIngredients;
    const isSliced = this.state.boardSliced;
    const isSalad = this.state.boardSaladReady;
    this.board.bottomBread.visible = !isSliced && !isSalad && ings.includes('bread');
    this.board.cheeseLayer.visible = !isSliced && !isSalad && ings.includes('cheese');
    this.board.meatLayer.visible = !isSliced && !isSalad && ings.includes('meat');
    this.board.veggieLayer.visible = !isSliced && !isSalad && ings.includes('veggie');
    this.board.topBread.visible =
      !isSliced &&
      !isSalad &&
      ings.includes('bread') &&
      ings.includes('cheese') &&
      ings.includes('meat') &&
      ings.includes('veggie');
    this.board.slicedLeft.visible = isSliced;
    this.board.slicedRight.visible = isSliced;
    this.board.saladPile.visible = isSalad;

    // Toaster
    this.toaster.rawBreadMesh.visible = this.state.toasterLoaded && !this.state.toasterDone;
    this.toaster.toastedMesh.visible = this.state.toasterDone;
    this.toaster.redLedMat.emissiveIntensity =
      this.state.toasterLoaded && !this.state.toasterDone ? 1.0 : 0.08;
    this.toaster.greenLedMat.emissiveIntensity = this.state.toasterDone ? 1.1 : 0.06;

    // Stove
    this.stove.soupBurnerMat.emissiveIntensity =
      this.state.stoveSoupOn || this.state.stoveSoupHot ? 1.0 : 0;
    this.stove.coffeeBurnerMat.emissiveIntensity =
      this.state.cezveState === 'boiling' ? 1.0 : 0;
    this.stove.cezveCoffee.visible = this.state.cezveState !== 'empty';

    // Kettle
    const kettleOnDock = this.state.kettleState !== 'picked_up';
    this.kettle.kettleGroup.visible = kettleOnDock;
    this.kettle.kettleLedMat.emissiveIntensity = this.state.kettleState === 'boiling' ? 1.1 : 0;
    this.kettle.kettleWaterMat.emissiveIntensity =
      this.state.kettleState === 'boiling' || this.state.kettleState === 'boiled' ? 0.55 : 0.1;

    // Cup Spot
    this.tea.cupGlassGroup.visible = this.state.cupState !== 'empty';
    this.tea.cupTeaBag.visible =
      this.state.cupState === 'has_teabag' ||
      this.state.cupState === 'steeping' ||
      this.state.cupState === 'ready';
    this.tea.cupLiquid.visible =
      this.state.cupState === 'steeping' || this.state.cupState === 'ready';

    // Physical Tray Slots
    Object.entries(this.tray.dishSlots).forEach(([k, g]) => {
      g.visible = this.state.trayDishId === k;
    });
    Object.entries(this.tray.drinkSlots).forEach(([k, g]) => {
      g.visible = this.state.trayDrinkId === k;
    });
  }

  public getKitchenSlipSummary(): KitchenSlipSummary | null {
    const order = this.cb.getActivePendingOrder();
    if (!order) return null;

    const held = this.cb.getHeldTool();
    const ings = this.state.boardIngredients;
    const dishDone = this.state.trayDishId === order.dishId;
    const drinkDone = this.state.trayDrinkId === order.drinkId;

    const dishSteps: { label: string; done: boolean }[] = [];
    if (order.dishId === 'sandvic') {
      dishSteps.push(
        { label: 'Ekmek kutusundan ekmek al & kesme tahtasına koy', done: dishDone || this.state.boardSliced || ings.includes('bread') },
        { label: 'Buzdolabından Kaşar, Füme Et & Domates ekle', done: dishDone || this.state.boardSliced || (ings.includes('cheese') && ings.includes('meat') && ings.includes('veggie')) },
        { label: 'Mutfak bıçağını alıp sandviçi kes & tabağa al', done: dishDone || held === 'kit_plate_sandwich' || this.state.boardSliced },
        { label: 'Sandviç tabağını ada tezgâhtaki servis tepsisine koy', done: dishDone },
      );
    } else if (order.dishId === 'tost') {
      dishSteps.push(
        { label: 'Kesme tahtasında Ekmek + Kaşar Peyniri birleştir', done: dishDone || this.state.toasterLoaded || this.state.toasterDone || held === 'kit_raw_toast' || held === 'kit_plate_toast' || (ings.includes('bread') && ings.includes('cheese')) },
        { label: 'Tost makinesine koyup kızart', done: dishDone || this.state.toasterDone || held === 'kit_plate_toast' },
        { label: 'Kızaran peynirli tostu servis tepsisine koy', done: dishDone },
      );
    } else if (order.dishId === 'corba') {
      dishSteps.push(
        { label: 'Ocaktaki mercimek çorbası tenceresini ısıt', done: dishDone || this.state.stoveSoupHot || held === 'kit_soup_bowl' },
        { label: 'Sıcak çorbayı kâseye alıp servis tepsisine koy', done: dishDone },
      );
    } else if (order.dishId === 'tatli') {
      dishSteps.push(
        { label: 'Buzdolabından Sütlaç kâsesini al & tabağa yerleştir', done: dishDone || held === 'kit_plate_dessert' },
        { label: 'Sütlaç tabağını servis tepsisine koy', done: dishDone },
      );
    } else if (order.dishId === 'salata') {
      dishSteps.push(
        { label: 'Buzdolabından Domates & Yeşillik alıp tahtaya koy', done: dishDone || this.state.boardSaladReady || held === 'kit_plate_salad' || ings.includes('veggie') },
        { label: 'Bıçakla doğra ve salata tabağını tepsiye koy', done: dishDone },
      );
    } else {
      dishSteps.push(
        { label: 'Kuru gıda kavanozundan atıştırmalık alıp tabakla', done: dishDone || held === 'kit_plate_snack' },
        { label: 'Atıştırmalık tabağını servis tepsisine koy', done: dishDone },
      );
    }

    const drinkSteps: { label: string; done: boolean }[] = [];
    if (order.drinkId === 'cay') {
      drinkSteps.push(
        { label: 'Su ısıtıcısını evyeden doldur & tabanda kaynat', done: drinkDone || held === 'kit_teacup_tea' || this.state.kettleState === 'boiled' || held === 'kit_kettle_hot' || this.state.cupState === 'steeping' || this.state.cupState === 'ready' },
        { label: 'Bardak yerine boş çay bardağı & Rize çayı poşeti koy', done: drinkDone || held === 'kit_teacup_tea' || this.state.cupState === 'has_teabag' || this.state.cupState === 'steeping' || this.state.cupState === 'ready' },
        { label: 'Kaynar suyu dök, demlenmesini bekle & tepsiye koy', done: drinkDone },
      );
    } else if (order.drinkId === 'kahve') {
      drinkSteps.push(
        { label: 'Ocaktaki cezveye su & kahve ekleyip pişir', done: drinkDone || held === 'kit_coffee_cup' || this.state.cezveState === 'ready' },
        { label: 'Pişen Türk kahvesini fincanla servis tepsisine koy', done: drinkDone },
      );
    } else {
      drinkSteps.push(
        { label: 'Buzdolabından Cam Şişe Su al & servis tepsisine koy', done: drinkDone },
      );
    }

    const trayMismatch =
      (this.state.trayDishId !== null && this.state.trayDishId !== order.dishId) ||
      (this.state.trayDrinkId !== null && this.state.trayDrinkId !== order.drinkId);

    return {
      orderId: order.id,
      roomNumber: order.roomNumber,
      guestName: order.guestName,
      dishId: order.dishId,
      dishName: order.dishName,
      drinkId: order.drinkId,
      drinkName: order.drinkName,
      dishDoneOnTray: dishDone,
      drinkDoneOnTray: drinkDone,
      dishSteps,
      drinkSteps,
      trayMismatch,
      powerOutage: this.cb.getPowerOutage(),
    };
  }

  public exportState(): KitchenPersistState {
    return {
      ...this.state,
      boardIngredients: [...this.state.boardIngredients],
    };
  }

  public importState(saved?: KitchenPersistState): void {
    this.state = saved
      ? {
          ...DEFAULT_KITCHEN_STATE(),
          ...saved,
          boardIngredients: [...(saved.boardIngredients ?? [])],
        }
      : DEFAULT_KITCHEN_STATE();
    this.fridgeAngle = this.state.fridgeOpen ? Math.PI * 0.56 : 0;
    this.syncVisuals();
  }
}
