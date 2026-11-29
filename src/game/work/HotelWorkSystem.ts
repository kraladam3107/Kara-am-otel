import * as THREE from 'three';
import {
  FoodOrder,
  GuestId,
  HeldToolType,
  KitchenSlipSummary,
  PmsState,
  RepairPuzzleId,
  RoomPersistState,
  WorkPersistState,
} from '../../types/game';
import { InteractionSystem } from '../interaction/InteractionSystem';
import {
  buildCleanShelfUnit,
  buildCleanTowelStacks,
  buildLaundryBasketProp,
  buildMopAndBucketProp,
  buildNightstand,
  buildPickupModel,
  buildUtilitySink,
} from '../world/HotelProps';
import { buildRotaryPhone } from '../world/PropsAndCharacters';
import { createPSXMaterial } from '../world/PSXMaterial';
import { KitchenWorkSystem } from './KitchenWorkSystem';

export interface WorkCallbacks {
  onShowToast: (msg: string) => void;
  onCompleteObjective: (objId: string) => void;
  isObjectiveUnlocked?: (objId: string) => boolean;
  isObjectiveCompleted?: (objId: string) => boolean;
  isQuestActive?: (questId: string) => boolean;
  onAdjustStats: (effects: {
    ruleCompliance?: number;
    guestRelations?: number;
    semihFear?: number;
    berkGuveni?: number;
    adavGuveni?: number;
  }) => void;
  onGiveItem: (itemId: string, openDoc?: boolean) => void;
  onConsumeItem: (itemId: string) => void;
  hasItem: (itemId: string) => boolean;
  onEquipTool: (tool: HeldToolType) => void;
  onTriggerAnim: (kind: 'sweep' | 'mop' | 'wipe' | 'drop') => void;
  onOpenKitchen: () => void;
  onOpenRepair: (puzzleId: RepairPuzzleId, title: string, contextId?: string) => void;
  onOpenRoomKnock: (order: FoodOrder, doorId: string) => void;
  onOpenDoorById?: (doorId: string) => void;
  onTrayAssembledFromKitchen?: (order: FoodOrder) => void;
  onLightingChange: (patch: {
    receptionLights?: boolean;
    corridorBulbFixed?: boolean;
    emergencyLights?: boolean;
  }) => void;
  onTriggerHorror: (eventId: 'footprints' | 'forest_watcher' | 'corridor_shadow' | 'ghost_plate') => void;
  playSound: (
    kind:
      | 'sweep'
      | 'mop'
      | 'wipe'
      | 'trash'
      | 'knock'
      | 'cook'
      | 'washer'
      | 'water'
      | 'repair'
      | 'switch'
      | 'switch_off'
      | 'pickup'
      | 'locked'
      | 'chop'
      | 'pour'
      | 'kettle_boil'
      | 'toaster'
      | 'plate'
      | 'fridge_open'
      | 'fridge_close',
  ) => void;
}

interface CleanPatch {
  id: string;
  kind: 'sweep' | 'mop' | 'wipe';
  zone: string;
  mesh: THREE.Group;
  progress: number; // 0..100
  cleaned: boolean;
}

interface TrashBin {
  id: string;
  roomLabel: string;
  group: THREE.Group;
  lid: THREE.Mesh;
  bagMesh: THREE.Mesh;
  lidOpen: boolean;
  emptied: boolean;
  refillTimer: number;
  clueItem?: string;
}

interface RoomHousekeeping {
  roomNumber: string;
  bedGroup: THREE.Group;
  sheetMesh: THREE.Mesh;
  pillowL: THREE.Mesh;
  pillowR: THREE.Mesh;
  waterBottle: THREE.Mesh;
  bedStep: number; // 0: dirty, 1: stripped, 2: clean sheet, 3: done
  bathSinkClogged: boolean;
  bathWiped: boolean;
  bathRestocked: boolean;
  towelDelivered: boolean;
  clueFound: boolean;
  shiftedProp?: THREE.Object3D;
}

export const DISH_OPTIONS: { id: string; name: string; requiresFridge?: boolean }[] = [
  { id: 'corba', name: 'Sıcak Mercimek Çorbası' },
  { id: 'sandvic', name: 'Kaşarlı Kulüp Sandviç', requiresFridge: true },
  { id: 'tost', name: 'Peynirli Tost' },
  { id: 'salata', name: 'Mevsim Salata', requiresFridge: true },
  { id: 'tatli', name: 'Sütlaç Tatlı Tabağı', requiresFridge: true },
  { id: 'atistirmalik', name: 'Gece Atıştırmalığı' },
];

export const DRINK_OPTIONS = [
  { id: 'cay', name: 'Demli Çay' },
  { id: 'kahve', name: 'Türk Kahvesi' },
  { id: 'su', name: 'Cam Şişe Su' },
];

export const PMS_RECORD_GUEST_MAP: Record<string, GuestId> = {
  rec_emre: 'emre',
  rec_berk: 'berk',
  rec_esref: 'esref',
  rec_arapkavuncu: 'arapkavuncu',
  rec_musa: 'musa',
  rec_muyitdin: 'muyitdin',
  rec_umidi: 'umidi',
  rec_memud: 'memud',
  rec_adav: 'adav',
};

export function createInitialPmsState(): PmsState {
  return {
    records: [
      {
        id: 'rec_emre',
        guestName: 'Emre Yılmaz',
        roomNumber: '101',
        checkIn: '21:15',
        checkOut: '02:17 (?!) — Tutarsız',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 1450,
        notes: 'Gece 1 ilk gelen misafir. Çıkış saati elle 02:17 yazılmış.',
      },
      {
        id: 'rec_berk',
        guestName: 'Berk Kaya',
        roomNumber: '201',
        checkIn: '22:10',
        checkOut: '—',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 1800,
        notes: 'Belgesel çekimi için el kamerasıyla geldi.',
      },
      {
        id: 'rec_esref',
        guestName: 'Eşref K.',
        roomNumber: '102',
        checkIn: '23:35',
        checkOut: '—',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 0,
        notes: 'Eski bakım sorumlusu. Ücret muafiyeti (Nihat onayı).',
      },
      {
        id: 'rec_rauf_2010',
        guestName: 'Rauf Demirci (2010 Arşivi)',
        roomNumber: '17',
        checkIn: '14.11.2010',
        checkOut: 'SİLİNMİŞ KAYIT',
        status: 'tutarsız',
        keyIssued: false,
        balance: 0,
        notes: 'Resmî planda oda 17 yok. Saat 02:17’de kayıt dondurulmuş.',
      },
    ],
    lostItems: [
      {
        id: 'lost_1',
        itemName: 'Paslı Liste Dışı Anahtar',
        foundLocation: '1. Kat Koridoru',
        ownerName: 'Bilinmiyor (Musa?)',
        returned: false,
      },
    ],
    complaints: [],
    camerasOnline: false,
    phoneLineRepaired: false,
    receptionLightsOn: false,
  };
}

export class HotelWorkSystem {
  private scene: THREE.Scene;
  private interaction: InteractionSystem;
  private cb: WorkCallbacks;

  private patches = new Map<string, CleanPatch>();
  private bins = new Map<string, TrashBin>();
  private rooms = new Map<string, RoomHousekeeping>();
  private dirtyPlates = new Map<string, THREE.Group>();
  private pickupToolMeshes = new Map<string, THREE.Object3D>();
  private repairedIds = new Set<string>();

  private dumpsterLid!: THREE.Mesh;
  private dumpsterOpen = false;

  private washerDrum!: THREE.Mesh;
  private washerState: 'empty' | 'loaded' | 'running' | 'done' = 'empty';
  private washerTimer = 0;
  private cleanShelfTowels!: THREE.Group;
  private cleanTowelsStocked = false;

  private eerieFootprintsGroup = new THREE.Group();
  private forestWatcherGroup = new THREE.Group();
  private corridorShadowGroup = new THREE.Group();
  private ghostPlateGroup = new THREE.Group();
  private emptyRoomPhoneRinging = false;
  private emptyRoomPhoneAnswered = false;
  private emptyRoomPhoneLight!: THREE.PointLight;
  private dirtyPlatesPickedUp = 0;
  private collectedDirtyPlateIds = new Set<string>();
  private horrorEventTimer = 0;
  private activeHorrorKind: string | null = null;
  private kitchen!: KitchenWorkSystem;

  public mopWetness = 100;
  public heldTool: HeldToolType = 'none';
  public heldTrashSourceBinId: string | null = null;
  public heldLaundryRoom: string | null = null;
  public trayOrderId: string | null = null;
  public orders: FoodOrder[] = [];
  public pms: PmsState = createInitialPmsState();
  public currentNight = 1;
  public powerOutage = false;

  public setPowerOutage(out: boolean): void {
    this.powerOutage = out;
    if (out) {
      this.pms.camerasOnline = false;
    }
  }

  constructor(
    scene: THREE.Scene,
    interaction: InteractionSystem,
    cb: WorkCallbacks,
  ) {
    this.scene = scene;
    this.interaction = interaction;
    this.cb = cb;
    this.buildWorldWorkObjects();
  }

  private isUnlocked(objId: string): boolean {
    return this.cb.isObjectiveUnlocked ? this.cb.isObjectiveUnlocked(objId) : true;
  }

  private isCompleted(objId: string): boolean {
    return this.cb.isObjectiveCompleted ? this.cb.isObjectiveCompleted(objId) : false;
  }

  private blockLockedAction(msg = 'Önce aktif görevi tamamla.'): void {
    this.cb.playSound('locked');
    this.cb.onShowToast(msg);
  }

  private buildWorldWorkObjects(): void {
    const woodMat = createPSXMaterial({ color: 0x614027, roughness: 0.85 });
    const metalMat = createPSXMaterial({ color: 0x5c6366, roughness: 0.45, metalness: 0.72 });
    const plasticMat = createPSXMaterial({ color: 0x264866, roughness: 0.65 });
    const brassMat = createPSXMaterial({ color: 0xb89548, roughness: 0.35, metalness: 0.8 });
    const ceramicMat = createPSXMaterial({ color: 0xd8d5cc, roughness: 0.3 });

    // 1. RECEPTION LIGHT SWITCH (Night 1 Task 1)
    const switchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.14), ceramicMat);
    switchPlate.position.set(14.86, 1.38, 5.4);
    const switchLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.04, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xff5522 }),
    );
    switchLed.position.set(0, 0.06, 0);
    switchPlate.add(switchLed);
    this.scene.add(switchPlate);
    this.interaction.register({
      id: 'work_recep_lights',
      mesh: switchPlate,
      type: 'switch',
      enabled: true,
      getPrompt: () =>
        this.pms.receptionLightsOn
          ? '[E] Resepsiyon ışıklarını kapat'
          : '[E] Resepsiyonun ışıklarını aç',
      onInteract: () => this.toggleReceptionLights(),
    });

    // 2. TOOL PICKUPS: Mop & Bucket (Çamaşır Odası), Cloth (Mutfak), Bulb & Fuel (Depo)
    this.addMopAndBucket(4.1, 0, -13.1);
    this.addToolPickup('temizlik_bezi', 'Mikrofiber Temizlik Bezini al', -10.2, 0.96, -8.08, 'cloth');
    this.addToolPickup('yedek_ampul', 'Yedek Koridor Ampulünü (60W) al', -6.45, 0.93, -11.4, 'bulb');
    this.addToolPickup('yakit_bidonu', 'Dizel Yakıt Bidonunu al', -7.1, 0, -6.9, 'jerrycan');

    // Water Taps (Çamaşır Odası & Mutfak Evyesi)
    this.addWaterSink('tap_laundry', 'Çamaşırhane Musluğu (Paspası ıslat)', 4.2, 0, -10.35, false, Math.PI);
    this.addWaterSink('tap_kitchen', 'Mutfak Evyesi (Tabak yıka / Paspas ıslat)', -15.75, 0.96, -9.2, true, Math.PI / 2);

    // 3. SWEEP PATCHES (Lobi, 1. Kat Koridoru, Kuzey Kanadı)
    this.addCleanPatch('sweep_lobby_mud', 'sweep', 'Lobi', 1.2, 0.03, 5.1, 'mud');
    this.addCleanPatch('sweep_lobby_leaves', 'sweep', 'Lobi', -0.9, 0.03, 6.2, 'leaves');
    this.addCleanPatch('sweep_lobby_paper', 'sweep', 'Lobi', 3.1, 0.03, 4.1, 'paper');
    this.addCleanPatch('sweep_corr_dust', 'sweep', 'Koridor', 0.2, 0.03, -7.2, 'dust');
    this.addCleanPatch('sweep_corr_litter', 'sweep', 'Koridor', -0.9, 0.03, -11.4, 'litter');
    this.addCleanPatch('sweep_north_1', 'sweep', 'Kuzey', 0.0, 0.03, -16.2, 'leaves');
    this.addCleanPatch('sweep_north_2', 'sweep', 'Kuzey', -1.1, 0.03, -20.1, 'mud');

    // 4. MOP PUDDLES (Resepsiyon & Ana Giriş)
    this.addCleanPatch('mop_recep_1', 'mop', 'Resepsiyon', 9.0, 0.025, 5.8, 'puddle');
    this.addCleanPatch('mop_recep_2', 'mop', 'Resepsiyon', 10.6, 0.025, 6.6, 'puddle');
    this.addCleanPatch('mop_entry_1', 'mop', 'Giriş', 0.0, 0.035, 9.1, 'puddle');

    // 5. TABLE & WINDOW WIPE TARGETS (Restoran & Lobi)
    this.addCleanPatch('wipe_table_1', 'wipe', 'Restoran', -14.5, 0.85, 5.2, 'stain');
    this.addCleanPatch('wipe_table_2', 'wipe', 'Restoran', -10.0, 0.85, 5.2, 'stain');
    this.addCleanPatch('wipe_table_3', 'wipe', 'Restoran', -14.5, 0.85, 1.2, 'stain');
    this.addCleanPatch('wipe_window_lobby', 'wipe', 'Lobi Camı', -4.2, 1.85, 7.82, 'window');

    // 6. PHYSICAL TRASH BINS (Lobi, Resepsiyon, Restoran, Mutfak, Rooms 101/102/201/202/203)
    this.addTrashBin('bin_lobby', 'Lobi', 5.8, 0, 6.6);
    this.addTrashBin('bin_recep', 'Resepsiyon', 8.3, 0, 6.8);
    this.addTrashBin('bin_rest', 'Restoran', -7.8, 0, 1.5);
    this.addTrashBin('bin_kit', 'Mutfak', -8.7, 0, -11.5);
    this.addTrashBin('bin_101', 'Oda 101', -5.7, 0, -15.2, 'parcalanmis_belge');
    this.addTrashBin('bin_102', 'Oda 102', 10.2, 0, -18.7);
    this.addTrashBin('bin_201', 'Oda 201', -3.8, 3.6, -2.8);
    this.addTrashBin('bin_202', 'Oda 202', 3.8, 3.6, -2.8);
    this.addTrashBin('bin_203', 'Oda 203', -3.8, 3.6, -10.8);

    // 7. INTERACTIVE DUMPSTER DROP ZONE (Çöp Konteyneri Alanı)
    const dumpPivot = new THREE.Group();
    dumpPivot.position.set(-18.6, 1.32, -16.5);
    this.dumpsterLid = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.08, 2.1),
      createPSXMaterial({ color: 0x1a1c1d, roughness: 0.75 }),
    );
    dumpPivot.add(this.dumpsterLid);
    this.scene.add(dumpPivot);
    this.interaction.register({
      id: 'work_dumpster_drop',
      mesh: dumpPivot,
      type: 'dumpster',
      enabled: true,
      maxDistance: 3.1,
      getPrompt: () => {
        if (!this.dumpsterOpen) return '[E] Çöp konteynerinin kapağını aç';
        if (this.heldTool === 'trash_bag') return '[E] Çöp poşetini konteynere bırak';
        return '[E] Çöp konteynerinin kapağını kapat';
      },
      onInteract: () => this.interactDumpster(),
    });

    // 8. KITCHEN PREP STATION (WALL ORDER BOARD + PHYSICAL 3D COOKING SYSTEM) & DIRTY PLATES
    const orderBoard = new THREE.Group();
    orderBoard.position.set(-16.86, 1.54, -7.5);
    const boardBacking = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.92), woodMat);
    const ticketMat = createPSXMaterial({ color: 0xd6cfb8, roughness: 0.9 });
    const railMat = createPSXMaterial({ color: 0x82888c, metalness: 0.7, roughness: 0.35 });
    const clipRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.86), railMat);
    clipRail.position.set(0.02, 0.24, 0);
    orderBoard.add(boardBacking, clipRail);
    for (let ti = 0; ti < 3; ti++) {
      const slip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.18), ticketMat);
      slip.position.set(0.035, 0.06, -0.26 + ti * 0.26);
      slip.rotation.x = (ti - 1) * 0.05;
      orderBoard.add(slip);
    }
    this.scene.add(orderBoard);

    this.interaction.register({
      id: 'work_kitchen_station',
      mesh: orderBoard,
      type: 'kitchen',
      enabled: true,
      maxDistance: 3.0,
      getPrompt: () => '[E] Mutfak Sipariş Fişlerini İncele',
      onInteract: () => this.cb.onOpenKitchen(),
    });

    this.kitchen = new KitchenWorkSystem(this.scene, this.interaction, {
      getHeldTool: () => this.heldTool,
      setHeldTool: (tool) => this.cb.onEquipTool(tool),
      getPowerOutage: () => this.powerOutage,
      getActivePendingOrder: () => this.getActivePendingKitchenOrder(),
      onOrderTrayPickedUp: (order) => {
        const assembled = this.assembleTrayOrder(order.id);
        if (assembled) {
          this.cb.onTrayAssembledFromKitchen?.(assembled);
        }
      },
      onShowToast: (msg) => this.cb.onShowToast(msg),
      onTriggerAnim: (kind) => this.cb.onTriggerAnim(kind),
      playSound: (kind) => {
        if (kind === 'blocked') {
          this.cb.playSound('locked');
        } else {
          this.cb.playSound(kind);
        }
      },
    });

    this.addDirtyPlate('dirty_rest_1', -10.0, 0.83, 1.2, 'Restoran Masası');
    this.addDirtyPlate('dirty_corr_201', -2.15, 3.62, -7.0, 'Oda 201 Kapı Önü');

    // 9. LAUNDRY ROOM: Basket, Animated Washer, Clean Shelf
    const basket = buildLaundryBasketProp();
    basket.position.set(6.4, 0, -13.1);
    this.scene.add(basket);
    this.interaction.register({
      id: 'work_laundry_basket',
      mesh: basket,
      type: 'laundry',
      enabled: true,
      getPrompt: () =>
        this.heldTool === 'laundry_bundle'
          ? '[E] Kirli çarşafları çamaşır sepetine bırak'
          : '[E] Kirli çamaşır sepetini kontrol et',
      onInteract: () => this.interactLaundryBasket(),
    });

    this.washerDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.06, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b4952, roughness: 0.3, metalness: 0.6 }),
    );
    this.washerDrum.rotation.x = Math.PI / 2;
    this.washerDrum.position.set(9.6, 0.51, -12.3);
    this.scene.add(this.washerDrum);
    this.interaction.register({
      id: 'work_washer_machine',
      mesh: this.washerDrum,
      type: 'laundry',
      enabled: true,
      getPrompt: () => {
        if (this.washerState === 'empty') return '[E] Çamaşır makinesine kirli çarşaf yükle';
        if (this.washerState === 'loaded') return '[E] Çamaşır makinesini çalıştır';
        if (this.washerState === 'running') return 'Yıkama devam ediyor...';
        return '[E] Temiz çamaşırları makineden çıkar';
      },
      onInteract: () => this.interactWasher(),
    });

    const cleanShelf = buildCleanShelfUnit(woodMat);
    cleanShelf.position.set(10.45, 0, -11.0);
    this.scene.add(cleanShelf);
    this.cleanShelfTowels = buildCleanTowelStacks();
    this.cleanShelfTowels.position.set(10.45, 0, -11.0);
    this.cleanShelfTowels.visible = false;
    this.scene.add(this.cleanShelfTowels);
    this.interaction.register({
      id: 'work_clean_towel_shelf',
      mesh: cleanShelf,
      type: 'laundry',
      enabled: true,
      getPrompt: () =>
        !this.cleanTowelsStocked && this.heldTool === 'laundry_bundle'
          ? '[E] Temiz havluları rafa yerleştir'
          : '[E] Temiz otel havlusu al',
      onInteract: () => this.interactCleanShelf(),
    });

    // 10. GUEST ROOM HOUSEKEEPING, BATHROOMS, KNOCK POINTS & CLUES
    this.buildRoomHousekeeping('101', -9.2, 0, -20.5, -5.8, -16.2, -4.85, -18.5, 'r101_door', 'eski_fotograf_2010', 0);
    this.buildRoomHousekeeping('102', 9.2, 0, -21.2, 6.2, -22.2, 4.85, -20.5, 'r102_door', 'kayip_oda_anahtari', 0);
    this.buildRoomHousekeeping('201', -8.8, 3.6, -6.2, -9.8, -9.2, -2.85, -6.0, 'r201_door', 'memud_kayip_defteri', Math.PI / 2);
    this.buildRoomHousekeeping('202', 8.8, 3.6, -6.2, 9.8, -9.2, 2.85, -6.0, 'r202_door', undefined, -Math.PI / 2);
    this.buildRoomHousekeeping('203', -8.8, 3.6, -15.2, -9.8, -19.0, -2.85, -15.0, 'r203_door', 'eski_fotograf_2010', Math.PI / 2);

    // 11. MAINTENANCE & REPAIR FIXTURES (covering all 15 mechanics!)
    this.addRepairFixture('repair_corridor_bulb', 'bulb_corridor', '1. Kat Koridor Lambasını Değiştir', 2.86, 1.38, -11.5, -Math.PI / 2);
    this.addRepairFixture('repair_elevator', 'elevator_fault', 'Servis Asansörü Arıza Panosu', 3.78, 1.38, -3.14, Math.PI);
    this.addRepairFixture('repair_heater', 'heater_check', 'Koridor Kalorifer & Vana Kontrolü', -2.84, 0.56, -8.0, Math.PI / 2);
    this.addRepairFixture('repair_emergency_lights', 'emergency_lights', 'Acil Durum Aydınlatma Panosu', -2.86, 1.42, -2.7, Math.PI / 2);
    this.addRepairFixture('repair_phone_line', 'phone_line', 'Eski Telefon Hattı Bağlantı Kutusu', 8.3, 1.35, 0.16, 0);
    this.addRepairFixture('repair_cctv', 'cctv_system', 'Güvenlik Kamerası (CCTV) Konsolu', 14.78, 1.35, -4.5, -Math.PI / 2);
    this.addRepairFixture('repair_front_lock', 'door_lock', 'Giriş Kapısı Kilit Mekanizması', 1.25, 1.15, 7.82, Math.PI);
    this.addRepairFixture('repair_gen_fuel', 'generator_fuel', 'Dizel Jeneratör Yakıt Girişi', 6.32, -2.55, -3.5, Math.PI / 2);
    this.addRepairFixture('repair_boiler_pressure', 'boiler_pressure', 'Kazan Dairesi Basınç Göstergesi', 6.5, -2.05, -11.82, 0);
    this.addRepairFixture('repair_water_valve', 'water_valve', 'Ana Su Kesme Vanası', 3.4, -2.1, -15.8, Math.PI / 2);
    this.addRepairFixture('repair_water_tank', 'water_tank', 'Bodrum Su Deposu Kontrol Vanası', 3.3, -2.1, -9.6, Math.PI / 2);

    // 12. HORROR MICRO-EVENT ENTITIES (Footprints, Forest Watcher, Corridor Shadow, Ghost Plate)
    this.buildHorrorProps();
  }

  private addMopAndBucket(x: number, y: number, z: number): void {
    const g = buildMopAndBucketProp();
    g.position.set(x, y, z);
    this.scene.add(g);
    this.pickupToolMeshes.set('paspas_kova', g);

    this.interaction.register({
      id: 'pickup_paspas_kova',
      mesh: g,
      type: 'item',
      enabled: true,
      getPrompt: () => '[E] Paspas ve Su Kovasını al',
      onInteract: () => {
        if (!this.isUnlocked('obj_get_mop')) {
          this.blockLockedAction();
          return;
        }
        g.visible = false;
        this.mopWetness = 100;
        this.cb.onGiveItem('paspas_kova');
        this.cb.onEquipTool('mop');
        this.cb.onCompleteObjective('obj_get_mop');
        this.cb.playSound('pickup');
        this.cb.onShowToast('Paspas alındı (%100 ıslak). Lekelere [E] ile paspas yap.');
      },
    });
  }

  private addToolPickup(
    itemId: 'temizlik_bezi' | 'yedek_ampul' | 'yakit_bidonu',
    prompt: string,
    x: number,
    y: number,
    z: number,
    equip: HeldToolType,
  ): void {
    const mesh = buildPickupModel(itemId);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.pickupToolMeshes.set(itemId, mesh);

    this.interaction.register({
      id: `work_pickup_${itemId}`,
      mesh,
      type: 'item',
      enabled: true,
      getPrompt: () => `[E] ${prompt}`,
      onInteract: () => {
        if (itemId === 'temizlik_bezi') {
          if (!this.isUnlocked('obj_get_cloth') || (this.currentNight === 1 && !this.isCompleted('obj_talk_esref_n1'))) {
            this.blockLockedAction(
              this.currentNight === 1 && this.isUnlocked('obj_get_cloth')
                ? 'Önce gece gelen son müşteriyle konuş.'
                : 'Önce aktif görevi tamamla.',
            );
            return;
          }
        } else if (itemId === 'yedek_ampul') {
          if (!this.isUnlocked('obj_get_bulb')) {
            this.blockLockedAction();
            return;
          }
        } else if (itemId === 'yakit_bidonu') {
          if (!this.isUnlocked('obj_get_fuel') || (this.currentNight === 3 && !this.isCompleted('obj_talk_muyitdin_n3'))) {
            this.blockLockedAction(
              this.currentNight === 3 && this.isUnlocked('obj_get_fuel')
                ? 'Önce kapıya gelen müşteriyle konuş.'
                : 'Önce aktif görevi tamamla.',
            );
            return;
          }
        }
        mesh.visible = false;
        this.cb.onGiveItem(itemId);
        this.cb.onEquipTool(equip);
        this.cb.playSound('pickup');
        if (itemId === 'temizlik_bezi') this.cb.onCompleteObjective('obj_get_cloth');
        if (itemId === 'yedek_ampul') this.cb.onCompleteObjective('obj_get_bulb');
        if (itemId === 'yakit_bidonu') this.cb.onCompleteObjective('obj_get_fuel');
      },
    });
  }

  private addWaterSink(
    id: string,
    label: string,
    x: number,
    y: number,
    z: number,
    acceptsDirtyPlates: boolean,
    rotY = 0,
  ): void {
    const sink = buildUtilitySink(acceptsDirtyPlates);
    sink.position.set(x, y, z);
    sink.rotation.y = rotY;
    this.scene.add(sink);

    this.interaction.register({
      id: `work_${id}`,
      mesh: sink,
      type: 'mop',
      enabled: true,
      getPrompt: () => {
        if (id === 'tap_kitchen' && this.heldTool === 'kit_kettle_empty') {
          return '[E] Mutfak Evyesi: Su ısıtıcısını suyla doldur';
        }
        if (acceptsDirtyPlates && this.dirtyPlatesPickedUp > 0) {
          return `[E] Toplanan kirli tabakları evyede yıka (${this.dirtyPlatesPickedUp})`;
        }
        return `[E] ${label}`;
      },
      onInteract: () => {
        if (id === 'tap_kitchen' && this.kitchen.handleKitchenSinkAction()) {
          return;
        }
        this.cb.playSound('water');
        if (acceptsDirtyPlates && this.dirtyPlatesPickedUp > 0) {
          this.dirtyPlatesPickedUp = 0;
          this.cb.onCompleteObjective('obj_collect_dirty_plates');
          this.cb.onAdjustStats({ ruleCompliance: 5 });
          this.cb.onShowToast('Kirli tabaklar yıkandı (+5 Kural Uyumu).');
          return;
        }
        this.mopWetness = 100;
        this.cb.onShowToast('Musluktan su dolduruldu. Paspas ıslaklığı %100.');
      },
    });
  }

  private addCleanPatch(
    id: string,
    kind: 'sweep' | 'mop' | 'wipe',
    zone: string,
    x: number,
    y: number,
    z: number,
    visualType: 'mud' | 'leaves' | 'paper' | 'dust' | 'litter' | 'puddle' | 'stain' | 'window',
  ): void {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);

    const colorMap: Record<typeof visualType, number> = {
      mud: 0x3b2a1c,
      leaves: 0x6b4723,
      paper: 0xc9c2ae,
      dust: 0x706c64,
      litter: 0x4b5861,
      puddle: 0x223845,
      stain: 0x452819,
      window: 0x8ea3ab,
    };
    const mat = createPSXMaterial({
      color: colorMap[visualType],
      roughness: visualType === 'puddle' ? 0.14 : 0.9,
      metalness: visualType === 'puddle' ? 0.42 : 0.02,
      transparent: true,
      opacity: visualType === 'window' ? 0.24 : 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    if (visualType === 'window') {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.9, 0.03), mat);
      grp.add(pane);
    } else if (visualType === 'puddle') {
      for (let i = 0; i < 4; i++) {
        const lobe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28 + (i % 2) * 0.12, 0.31 + (i % 2) * 0.12, 0.012, 9),
          mat,
        );
        lobe.position.set((i - 1.5) * 0.18, 0.004 * i, ((i % 2) - 0.5) * 0.22);
        grp.add(lobe);
      }
    } else if (visualType === 'paper' || visualType === 'litter') {
      const accentMat = createPSXMaterial({ color: 0x918873, roughness: 0.9 });
      for (let i = 0; i < 4; i++) {
        const sheet = new THREE.Mesh(
          i % 2 === 0 ? new THREE.BoxGeometry(0.22, 0.014, 0.28) : new THREE.DodecahedronGeometry(0.08, 0),
          i % 2 === 0 ? mat : accentMat,
        );
        sheet.position.set((i - 1.5) * 0.17, i % 2 === 0 ? 0.008 : 0.05, ((i % 2) - 0.5) * 0.19);
        sheet.rotation.set(0, i * 0.85, i % 2 === 0 ? 0 : 0.4);
        grp.add(sheet);
      }
    } else if (visualType === 'leaves') {
      const leafAltMat = createPSXMaterial({ color: 0x4f3518, roughness: 0.92 });
      for (let i = 0; i < 6; i++) {
        const leaf = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.04, 0.015, 5),
          i % 2 === 0 ? mat : leafAltMat,
        );
        leaf.position.set(Math.cos(i * 1.1) * 0.26, 0.006 + i * 0.002, Math.sin(i * 1.3) * 0.24);
        leaf.rotation.y = i * 0.9;
        grp.add(leaf);
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const clump = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14 + (i % 2) * 0.09, 0.18 + (i % 2) * 0.1, 0.014, 7),
          mat,
        );
        clump.position.set((i - 2) * 0.14, 0.004 * (i % 3), ((i % 2) - 0.5) * 0.18);
        clump.rotation.y = i * 0.7;
        grp.add(clump);
      }
    }
    this.scene.add(grp);

    const patch: CleanPatch = { id, kind, zone, mesh: grp, progress: 0, cleaned: false };
    this.patches.set(id, patch);

    this.interaction.register({
      id: `work_${id}`,
      mesh: grp,
      type: kind,
      enabled: true,
      maxDistance: 2.8,
      getPrompt: () => {
        if (kind === 'sweep') return `[E / Sol Tık] ${zone} zeminini süpür (%${patch.progress})`;
        if (kind === 'mop') return `[E / Sol Tık] ${zone} zeminini paspasla (%${patch.progress})`;
        return `[E / Sol Tık] ${zone} lekesini sil (%${patch.progress})`;
      },
      onInteract: () => this.performCleanStroke(patch),
    });
  }

  private addTrashBin(
    id: string,
    roomLabel: string,
    x: number,
    y: number,
    z: number,
    clueItem?: string,
  ): void {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const bodyMat = createPSXMaterial({ color: 0x383c40, roughness: 0.55, metalness: 0.42 });
    const darkMat = createPSXMaterial({ color: 0x222528, roughness: 0.6, metalness: 0.35 });
    const chromeMat = createPSXMaterial({ color: 0x868c90, roughness: 0.35, metalness: 0.78 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.45, 10), bodyMat);
    body.position.y = 0.225;
    body.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.015, 6, 10), chromeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.44;
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.07), chromeMat);
    pedal.position.set(0, 0.025, 0.2);
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.04), darkMat);
    hinge.position.set(0, 0.44, -0.2);
    group.add(body, rim, pedal, hinge);

    const bagMesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.16, 0),
      createPSXMaterial({ color: 0x131416, roughness: 0.45 }),
    );
    bagMesh.position.y = 0.34;
    group.add(bagMesh);

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.215, 0.055, 10),
      darkMat,
    );
    lid.position.y = 0.46;
    const lidHandle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.03), chromeMat);
    lidHandle.position.set(0, 0.035, 0.06);
    lid.add(lidHandle);
    group.add(lid);
    this.scene.add(group);

    const bin: TrashBin = {
      id,
      roomLabel,
      group,
      lid,
      bagMesh,
      lidOpen: false,
      emptied: false,
      refillTimer: 0,
      clueItem,
    };
    this.bins.set(id, bin);

    this.interaction.register({
      id: `work_${id}`,
      mesh: group,
      type: 'trash',
      enabled: true,
      getPrompt: () => {
        if (bin.emptied) return `${roomLabel} çöp kutusu boş`;
        if (!bin.lidOpen) return `[E] ${roomLabel} çöp kutusunun kapağını aç`;
        return `[E] Çöp poşetini bağla ve çıkar`;
      },
      onInteract: () => this.interactTrashBin(bin),
    });
  }

  private addDirtyPlate(id: string, x: number, y: number, z: number, label: string): void {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    const porcelain = createPSXMaterial({ color: 0xc2bcb0, roughness: 0.4 });
    const sauceMat = createPSXMaterial({ color: 0x5c2e1b, roughness: 0.8 });
    const metalMat = createPSXMaterial({ color: 0x8e9499, roughness: 0.3, metalness: 0.8 });

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.025, 10), porcelain);
    plate.position.y = 0.0125;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.015, 5, 10), porcelain);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.024;
    const residue = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.008, 7), sauceMat);
    residue.position.set(0.02, 0.025, -0.01);
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 0.18), metalMat);
    fork.position.set(-0.08, 0.032, 0.02);
    fork.rotation.y = 0.35;

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.095, 8), createPSXMaterial({ color: 0x8c7b6b }));
    cup.position.set(0.18, 0.048, 0.06);
    const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 4, 7), createPSXMaterial({ color: 0x8c7b6b }));
    cupHandle.position.set(0.225, 0.05, 0.06);
    grp.add(plate, rim, residue, fork, cup, cupHandle);
    this.scene.add(grp);
    this.dirtyPlates.set(id, grp);

    this.interaction.register({
      id: `work_${id}`,
      mesh: grp,
      type: 'kitchen',
      enabled: true,
      getPrompt: () => `[E] Kirli tabağı topla (${label})`,
      onInteract: () => {
        if (!this.isUnlocked('obj_collect_dirty_plates')) {
          this.blockLockedAction();
          return;
        }
        grp.visible = false;
        const inter = this.interaction.getById(`work_${id}`);
        if (inter) inter.enabled = false;
        this.collectedDirtyPlateIds.add(id);
        this.dirtyPlatesPickedUp += 1;
        this.cb.playSound('pickup');
        this.cb.onShowToast('Kirli tabaklar toplandı. Mutfak evyesine götürüp yıka.');
      },
    });
  }

  private buildRoomHousekeeping(
    roomNumber: string,
    bedX: number,
    y: number,
    bedZ: number,
    bathX: number,
    bathZ: number,
    doorOutsideX: number,
    doorOutsideZ: number,
    doorId: string,
    clueItem?: string,
    rotY = 0,
  ): void {
    const ceramic = createPSXMaterial({ color: 0xc9c7be, roughness: 0.3 });
    const dirtySheetMat = createPSXMaterial({ color: 0x6f6c64, roughness: 0.95 });
    const brass = createPSXMaterial({ color: 0xa68542, metalness: 0.75, roughness: 0.35 });

    // Bed overlay sheet + pillows + water bottle on nightstand
    const bedGroup = new THREE.Group();
    bedGroup.position.set(bedX, y, bedZ);
    bedGroup.rotation.y = rotY;
    const sheetMesh = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.05, 1.88), dirtySheetMat);
    sheetMesh.position.set(0, 0.63, 0.02);
    bedGroup.add(sheetMesh);

    const pillowL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.34), dirtySheetMat);
    pillowL.position.set(-0.28, 0.71, -0.68);
    pillowL.rotation.y = 0.35;
    bedGroup.add(pillowL);

    const pillowR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.34), dirtySheetMat);
    pillowR.position.set(0.28, 0.71, -0.68);
    pillowR.rotation.y = -0.25;
    bedGroup.add(pillowR);

    const waterBottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.2, 7),
      createPSXMaterial({ color: 0x66a3bf, roughness: 0.2, transparent: true, opacity: 0.8 }),
    );
    waterBottle.position.set(0.95, 0.56, -0.75);
    bedGroup.add(waterBottle);
    this.scene.add(bedGroup);

    // Bathroom Sink + Mirror + Soap/Paper Station
    const bathGroup = new THREE.Group();
    bathGroup.position.set(bathX, y, bathZ);
    const woodFrame = createPSXMaterial({ color: 0x422918, roughness: 0.72 });
    const mirrorGlass = createPSXMaterial({ color: 0x5c6d73, roughness: 0.14, metalness: 0.85 });
    const drainDark = createPSXMaterial({ color: 0x1e2224, roughness: 0.7 });

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.72, 8), ceramic);
    ped.position.y = 0.36;
    const basinOuter = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.46), ceramic);
    basinOuter.position.y = 0.78;
    const basinWell = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.34), drainDark);
    basinWell.position.set(0, 0.855, 0.01);
    const tapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.14, 6), brass);
    tapBase.position.set(0, 0.93, -0.17);
    const tapSpout = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 0.12), brass);
    tapSpout.position.set(0, 0.99, -0.12);
    const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.12, 7), createPSXMaterial({ color: 0x265445 }));
    soapPump.position.set(0.2, 0.92, -0.15);

    const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.05), woodFrame);
    mirrorFrame.position.set(0, 1.48, -0.2);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.06), mirrorGlass);
    mirror.position.set(0, 1.48, -0.19);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.03, 0.12), woodFrame);
    shelf.position.set(0, 1.12, -0.16);
    bathGroup.add(ped, basinOuter, basinWell, tapBase, tapSpout, soapPump, mirrorFrame, mirror, shelf);
    this.scene.add(bathGroup);

    // Subtle shifted wooden stool for Night 2 horror event in Room 101 (grounded at y = 0)
    let shiftedProp: THREE.Object3D | undefined;
    if (roomNumber === '101') {
      const stool = new THREE.Group();
      const stoolMat = createPSXMaterial({ color: 0x52341e, roughness: 0.78 });
      const stoolSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), stoolMat);
      stoolSeat.position.y = 0.43;
      stool.add(stoolSeat);
      for (const lx of [-0.16, 0.16]) {
        for (const lz of [-0.16, 0.16]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), stoolMat);
          leg.position.set(lx, 0.21, lz);
          stool.add(leg);
        }
      }
      stool.position.set(-7.5, y, -18.5);
      this.scene.add(stool);
      shiftedProp = stool;
    }

    const room: RoomHousekeeping = {
      roomNumber,
      bedGroup,
      sheetMesh,
      pillowL,
      pillowR,
      waterBottle,
      bedStep: 0,
      bathSinkClogged: true,
      bathWiped: false,
      bathRestocked: false,
      towelDelivered: false,
      clueFound: false,
      shiftedProp,
    };
    this.rooms.set(roomNumber, room);

    // Bed interaction
    this.interaction.register({
      id: `work_bed_${roomNumber}`,
      mesh: bedGroup,
      type: 'bed',
      enabled: true,
      getPrompt: () => {
        if (
          roomNumber === '201' &&
          this.isUnlocked('obj_find_memud_item') &&
          !this.isCompleted('obj_find_memud_item') &&
          !room.clueFound
        ) {
          return '[E] Oda 201: Yatak çevresinde Memud’un kayıp defterini ara';
        }
        if (room.bedStep === 0) return `[E] Oda ${roomNumber}: Kirli çarşafı çıkar (ve yatak altına bak)`;
        if (room.bedStep === 1) return `[E] Oda ${roomNumber}: Temiz çarşafı yerleştir`;
        if (room.bedStep === 2) return `[E] Oda ${roomNumber}: Yastıkları ve su şişesini düzenle`;
        return `Oda ${roomNumber} yatağı tertemiz`;
      },
      onInteract: () => this.interactRoomBed(room, clueItem),
    });

    // Bathroom interaction
    this.interaction.register({
      id: `work_bath_${roomNumber}`,
      mesh: bathGroup,
      type: 'bathroom',
      enabled: true,
      getPrompt: () => {
        if (room.bathSinkClogged) return `[E] Oda ${roomNumber} Banyo: Tıkanmış lavaboyu aç`;
        if (!room.bathWiped) return `[E] Oda ${roomNumber} Banyo: Lavabo ve aynayı sil`;
        if (!room.bathRestocked) return `[E] Oda ${roomNumber} Banyo: Sabun, tuvalet kâğıdı ve havlu ekle`;
        return `Oda ${roomNumber} banyosu temiz`;
      },
      onInteract: () => this.interactRoomBath(room),
    });

    // Door Delivery / Knock plaque mounted cleanly on corridor-side door jamb
    const knockMarker = new THREE.Group();
    knockMarker.position.set(doorOutsideX, y + 1.35, doorOutsideZ - 0.9);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.12), brass);
    const knockerRing = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 5, 8), createPSXMaterial({ color: 0x2b241c }));
    knockerRing.rotation.y = Math.PI / 2;
    knockerRing.position.set(roomNumber === '102' || roomNumber === '202' ? -0.035 : 0.035, -0.02, 0);
    knockMarker.add(plaque, knockerRing);
    this.scene.add(knockMarker);
    this.interaction.register({
      id: `work_door_knock_${roomNumber}`,
      mesh: knockMarker,
      type: 'npc',
      enabled: true,
      maxDistance: 2.8,
      getPrompt: () => {
        if (this.heldTool === 'food_tray') return `[E] Oda ${roomNumber} kapısını çal (Yemeği teslim et)`;
        if (this.heldTool === 'laundry_bundle') return `[E] Oda ${roomNumber}’e temiz havlu bırak`;
        return `[E] Oda ${roomNumber} kapısını çal`;
      },
      onInteract: () => this.interactRoomDoorService(roomNumber, doorId),
    });
  }

  private addRepairFixture(
    id: string,
    puzzleId: RepairPuzzleId,
    title: string,
    x: number,
    y: number,
    z: number,
    rotY = 0,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const steelMat = createPSXMaterial({ color: 0x4b5154, roughness: 0.55, metalness: 0.7 });
    const darkMat = createPSXMaterial({ color: 0x1a1c1e, roughness: 0.72, metalness: 0.45 });
    const brassMat = createPSXMaterial({ color: 0xb89548, roughness: 0.35, metalness: 0.82 });
    const redMat = createPSXMaterial({ color: 0x99221e, roughness: 0.48, metalness: 0.3 });
    const amberLed = new THREE.MeshStandardMaterial({ color: 0xd98026, emissive: 0xb55e14, emissiveIntensity: 0.8 });
    const redLed = new THREE.MeshStandardMaterial({ color: 0xb02222, emissive: 0xc82424, emissiveIntensity: 0.9 });

    if (puzzleId === 'heater_check') {
      const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.14), steelMat);
      g.add(radiator);
      for (let i = -3; i <= 3; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.18), darkMat);
        fin.position.x = i * 0.095;
        g.add(fin);
      }
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 6), steelMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(0.45, -0.18, 0);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 5, 8), redMat);
      wheel.position.set(0.46, -0.1, 0.08);
      g.add(pipe, wheel);
    } else if (puzzleId === 'water_valve' || puzzleId === 'water_tank') {
      const pipeV = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.65, 8), steelMat);
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 8), brassMat);
      flange.rotation.x = Math.PI / 2;
      flange.position.z = 0.05;
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 6, 10), redMat);
      wheel.position.z = 0.11;
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.02), redMat);
      hub.position.z = 0.11;
      g.add(pipeV, flange, wheel, hub);
    } else if (puzzleId === 'boiler_pressure') {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 6), brassMat);
      pipe.position.y = -0.15;
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 10), brassMat);
      bezel.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10), createPSXMaterial({ color: 0xd9d2be, roughness: 0.4 }));
      face.rotation.x = Math.PI / 2;
      const needle = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.1, 0.01), redMat);
      needle.position.set(0.02, 0.03, 0.045);
      needle.rotation.z = -0.45;
      g.add(pipe, bezel, face, needle);
    } else if (puzzleId === 'generator_fuel') {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 8), redMat);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 8), darkMat);
      cap.position.y = 0.09;
      const warning = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.03), brassMat);
      warning.position.set(0, -0.1, 0.12);
      g.add(collar, cap, warning);
    } else if (puzzleId === 'cctv_system') {
      const shell = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.32), darkMat);
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.24, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x1a2c24, emissive: 0x265c42, emissiveIntensity: 0.65 }),
      );
      screen.position.set(0, 0.02, 0.155);
      const rec = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.02), redLed);
      rec.position.set(0.15, -0.13, 0.165);
      g.add(shell, screen, rec);
    } else if (puzzleId === 'door_lock') {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.05), brassMat);
      const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.06), darkMat);
      bolt.position.set(0.02, 0.06, 0.03);
      const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), brassMat);
      cylinder.rotation.x = Math.PI / 2;
      cylinder.position.set(0, -0.06, 0.04);
      g.add(plate, bolt, cylinder);
    } else if (puzzleId === 'emergency_lights') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.14), redMat);
      for (const sx of [-0.11, 0.11]) {
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.09, 8), amberLed);
        lamp.position.set(sx, 0.16, 0.02);
        g.add(lamp);
      }
      g.add(box);
    } else {
      // Electrical junction panel (elevator_fault, bulb_corridor, phone_line)
      const isWood = puzzleId === 'phone_line';
      const cabinetMat = isWood ? createPSXMaterial({ color: 0x4d311c, roughness: 0.78 }) : steelMat;
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.12), cabinetMat);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.03), isWood ? darkMat : steelMat);
      door.position.z = 0.06;
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.03), brassMat);
      latch.position.set(0.11, 0, 0.08);
      const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.45, 6), steelMat);
      conduit.position.set(-0.08, 0.4, 0);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), puzzleId === 'elevator_fault' ? redLed : amberLed);
      led.position.set(0.08, 0.12, 0.085);
      g.add(box, door, latch, conduit, led);
    }

    this.scene.add(g);

    this.interaction.register({
      id: `work_${id}`,
      mesh: g,
      type: 'repair',
      enabled: true,
      getPrompt: () =>
        this.repairedIds.has(id) ? `${title} (Onarıldı)` : `[E] ${title}`,
      onInteract: () => {
        const repairObjMap: Partial<Record<RepairPuzzleId, string>> = {
          bulb_corridor: 'obj_fix_corridor_bulb',
          generator_fuel: 'obj_fuel_generator',
          boiler_pressure: 'obj_boiler_pressure',
          water_valve: 'obj_water_valve',
          elevator_fault: 'obj_check_elevator',
          heater_check: 'obj_check_heater_tank',
          water_tank: 'obj_check_heater_tank',
          phone_line: 'obj_repair_phone_line',
          door_lock: 'obj_fix_front_lock',
          emergency_lights: 'obj_enable_emergency_lights',
          cctv_system: 'obj_fix_cctv',
        };
        const reqObj = repairObjMap[puzzleId];
        if (!this.repairedIds.has(id) && reqObj && !this.isUnlocked(reqObj)) {
          this.blockLockedAction();
          return;
        }
        if (puzzleId === 'bulb_corridor' && !this.cb.hasItem('yedek_ampul') && !this.repairedIds.has(id)) {
          this.cb.playSound('locked');
          this.cb.onShowToast('Önce Depo’dan Yedek Koridor Ampulü (60W) almalısın.');
          return;
        }
        if (puzzleId === 'generator_fuel' && !this.cb.hasItem('yakit_bidonu') && !this.repairedIds.has(id)) {
          this.cb.playSound('locked');
          this.cb.onShowToast('Önce Depo’dan Dizel Yakıt Bidonu almalısın.');
          return;
        }
        if (puzzleId === 'cctv_system' && this.powerOutage) {
          this.cb.playSound('locked');
          this.cb.onShowToast('Elektrik kesik! CCTV sistemini açmak için önce bodrum jeneratörünü çalıştır.');
          return;
        }
        this.cb.onOpenRepair(puzzleId, title, id);
      },
    });
  }

  private buildHorrorProps(): void {
    // Wet eerie footprints behind Lobby sweep
    this.eerieFootprintsGroup.visible = false;
    const fpMat = createPSXMaterial({
      color: 0x191512,
      roughness: 0.25,
      transparent: true,
      opacity: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    for (let i = 0; i < 6; i++) {
      const fp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.28), fpMat);
      fp.position.set(1.2 + (i % 2 === 0 ? -0.14 : 0.14), 0.025, 4.8 - i * 0.65);
      this.eerieFootprintsGroup.add(fp);
    }
    this.scene.add(this.eerieFootprintsGroup);

    // Forest Watcher silhouette outside fence when dumping trash
    const silMat = createPSXMaterial({ color: 0x090a0d, roughness: 0.95 });
    const fwLegs = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 0.22), silMat);
    fwLegs.position.y = 0.425;
    const fwCoat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.26), silMat);
    fwCoat.position.y = 1.15;
    const fwHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), silMat);
    fwHead.position.y = 1.62;
    this.forestWatcherGroup.add(fwLegs, fwCoat, fwHead);
    this.forestWatcherGroup.position.set(-24.5, 0, -24.5);
    this.forestWatcherGroup.visible = false;
    this.scene.add(this.forestWatcherGroup);

    // Corridor Shadow at end of North Wing
    this.corridorShadowGroup.add(fwLegs.clone(), fwCoat.clone(), fwHead.clone());
    this.corridorShadowGroup.position.set(0, 0, -22.2);
    this.corridorShadowGroup.visible = false;
    this.scene.add(this.corridorShadowGroup);

    // Ghost Plate on Kitchen island on Night 3
    const gpPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.12, 0.025, 10),
      createPSXMaterial({ color: 0xe2ddd2 }),
    );
    gpPlate.position.y = 0.0125;
    const gpNote = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.01, 0.12),
      createPSXMaterial({ color: 0x8f1a1a }),
    );
    gpNote.position.y = 0.03;
    this.ghostPlateGroup.add(gpPlate, gpNote);
    this.ghostPlateGroup.position.set(-10.52, 0.96, -9.25);
    this.ghostPlateGroup.visible = false;
    this.scene.add(this.ghostPlateGroup);

    // Empty Room 202 Ringing Phone Horror Event
    const roomPhoneGroup = new THREE.Group();
    roomPhoneGroup.position.set(10.0, 3.6, -4.4);
    const phoneTable = buildNightstand(createPSXMaterial({ color: 0x452b1a, roughness: 0.75 }));
    const rotaryPhone = buildRotaryPhone();
    rotaryPhone.position.set(0, 0.605, 0);
    rotaryPhone.rotation.y = -Math.PI / 2;
    roomPhoneGroup.add(phoneTable, rotaryPhone);
    this.scene.add(roomPhoneGroup);

    this.emptyRoomPhoneLight = new THREE.PointLight(0xff3322, 0, 2.2);
    this.emptyRoomPhoneLight.position.set(10.0, 4.45, -4.4);
    this.scene.add(this.emptyRoomPhoneLight);

    this.interaction.register({
      id: 'work_empty_room_phone',
      mesh: rotaryPhone,
      type: 'phone',
      enabled: true,
      getPrompt: () =>
        this.emptyRoomPhoneRinging
          ? '[E] Boş odada çalan telefonu cevapla'
          : '[E] Oda 202 telefonunu kontrol et',
      onInteract: () => {
        if (this.emptyRoomPhoneRinging && !this.emptyRoomPhoneAnswered) {
          this.emptyRoomPhoneRinging = false;
          this.emptyRoomPhoneAnswered = true;
          this.emptyRoomPhoneLight.intensity = 0;
          this.cb.playSound('pickup');
          this.cb.onAdjustStats({ semihFear: 10 });
          this.cb.onShowToast('Ahizeden boğuk bir fısıltı geldi: "Semih... 17 numaralı sayfayı gördün mü?"');
        } else {
          this.cb.playSound('switch');
          this.cb.onShowToast('Hatta sadece kesik bir parazit var.');
        }
      },
    });
  }

  // =========================================================================
  // PHYSICAL WORK ACTIONS
  // =========================================================================
  private toggleReceptionLights(): void {
    if (!this.pms.receptionLightsOn && this.currentNight === 1 && !this.isCompleted('obj_answer_phone')) {
      this.blockLockedAction('Önce resepsiyonda çalan telefonu cevapla.');
      return;
    }
    this.pms.receptionLightsOn = !this.pms.receptionLightsOn;
    this.cb.playSound(this.pms.receptionLightsOn ? 'switch' : 'switch_off');
    this.cb.onLightingChange({ receptionLights: this.pms.receptionLightsOn });
    if (this.pms.receptionLightsOn) {
      this.cb.onCompleteObjective('obj_recep_lights');
      this.cb.onShowToast('Resepsiyon ışıkları açıldı.');
    }
  }

  public performCleanStroke(patch: CleanPatch): void {
    if (patch.cleaned) return;

    if (patch.id.startsWith('sweep_lobby') && !this.isUnlocked('obj_sweep_lobby')) {
      this.blockLockedAction();
      return;
    }
    if (patch.id.startsWith('mop_recep') && !this.isUnlocked('obj_mop_reception')) {
      this.blockLockedAction();
      return;
    }
    if (
      patch.id.startsWith('wipe_table') &&
      (!this.isUnlocked('obj_wipe_tables_n1') || !this.isCompleted('obj_get_cloth'))
    ) {
      this.blockLockedAction();
      return;
    }
    if (patch.id.startsWith('sweep_north') && !this.isUnlocked('obj_sweep_north_wing')) {
      this.blockLockedAction();
      return;
    }

    if (patch.kind === 'sweep') {
      if (!this.cb.hasItem('supurge')) {
        this.cb.playSound('locked');
        this.cb.onShowToast('Çamaşır Odası’ndan Ahşap Saplı Süpürge’yi almalısın.');
        return;
      }
      this.cb.onEquipTool('broom');
      this.cb.onTriggerAnim('sweep');
      this.cb.playSound('sweep');
    } else if (patch.kind === 'mop') {
      if (!this.cb.hasItem('paspas_kova')) {
        this.cb.playSound('locked');
        this.cb.onShowToast('Çamaşır Odası’ndan Paspas ve Su Kovasını almalısın.');
        return;
      }
      if (this.mopWetness <= 0) {
        this.cb.playSound('locked');
        this.cb.onShowToast('Paspas kurudu! Çamaşırhane veya Mutfak musluğunda ıslat.');
        return;
      }
      this.cb.onEquipTool('mop');
      this.cb.onTriggerAnim('mop');
      this.cb.playSound('mop');
      this.mopWetness = Math.max(0, this.mopWetness - 25);
    } else {
      if (!this.cb.hasItem('temizlik_bezi')) {
        this.cb.playSound('locked');
        this.cb.onShowToast('Mutfak adasından Temizlik Bezini almalısın.');
        return;
      }
      this.cb.onEquipTool('cloth');
      this.cb.onTriggerAnim('wipe');
      this.cb.playSound('wipe');
    }

    patch.progress = Math.min(100, patch.progress + 50);
    const scale = Math.max(0.1, 1 - patch.progress / 100);
    patch.mesh.scale.set(scale, 1, scale);

    if (patch.progress >= 100) {
      patch.cleaned = true;
      patch.mesh.visible = false;
      const inter = this.interaction.getById(`work_${patch.id}`);
      if (inter) inter.enabled = false;
      this.cb.onAdjustStats({ ruleCompliance: 3 });

      const lobbyPatchIds = ['sweep_lobby_mud', 'sweep_lobby_leaves', 'sweep_lobby_paper'];
      const lobbyDoneCount = lobbyPatchIds.filter((k) => this.patches.get(k)?.cleaned).length;
      const allLobbyDone = lobbyDoneCount === lobbyPatchIds.length;

      if (patch.id.startsWith('sweep_lobby')) {
        if (allLobbyDone) {
          this.cb.onCompleteObjective('obj_sweep_lobby');
          this.eerieFootprintsGroup.visible = true;
          this.cb.onTriggerHorror('footprints');
          this.cb.onShowToast('Lobi tamamen süpürüldü... Ama arkanda taze ıslak ayak izleri belirdi!');
        } else {
          this.cb.onShowToast(`Lobi süpürülüyor (${lobbyDoneCount}/${lobbyPatchIds.length} leke temizlendi).`);
        }
      } else if (patch.id.startsWith('mop_recep')) {
        const recepDoneCount = ['mop_recep_1', 'mop_recep_2'].filter(
          (k) => this.patches.get(k)?.cleaned,
        ).length;
        if (recepDoneCount >= 2) {
          this.cb.onCompleteObjective('obj_mop_reception');
          this.cb.onShowToast('Resepsiyon zemini paspaslandı (+8 Kural Uyumu).');
          this.cb.onAdjustStats({ ruleCompliance: 5 });
        } else {
          this.cb.onShowToast(`Resepsiyon paspaslanıyor (${recepDoneCount}/2 leke temizlendi).`);
        }
      } else if (patch.id.startsWith('wipe_table')) {
        const wipedCount = ['wipe_table_1', 'wipe_table_2', 'wipe_table_3'].filter(
          (k) => this.patches.get(k)?.cleaned,
        ).length;
        if (wipedCount >= 2) {
          this.cb.onCompleteObjective('obj_wipe_tables_n1');
          this.cb.onShowToast('Restoran masaları tertemiz oldu (+6 Kural Uyumu).');
          this.cb.onAdjustStats({ ruleCompliance: 6 });
        } else {
          this.cb.onShowToast(`Restoran masası silindi (${wipedCount}/2 masa).`);
        }
      } else if (patch.id.startsWith('sweep_north')) {
        const northDoneCount = ['sweep_north_1', 'sweep_north_2'].filter(
          (k) => this.patches.get(k)?.cleaned,
        ).length;
        if (northDoneCount >= 2) {
          this.cb.onCompleteObjective('obj_sweep_north_wing');
          this.corridorShadowGroup.visible = true;
          this.activeHorrorKind = 'corridor_shadow';
          this.horrorEventTimer = 3.2;
          this.cb.onTriggerHorror('corridor_shadow');
          this.cb.onShowToast('Kuzey kanadının sonunda bir gölge belirdi!');
        } else {
          this.cb.onShowToast(`Kuzey kanadı süpürülüyor (${northDoneCount}/2 öbek).`);
        }
      } else {
        this.cb.onShowToast(`${patch.zone} temizlendi.`);
      }
    }
  }

  public tryLeftClickSwing(targetId?: string): boolean {
    if (targetId && targetId.startsWith('work_')) {
      const key = targetId.replace('work_', '');
      const patch = this.patches.get(key);
      if (patch && !patch.cleaned) {
        this.performCleanStroke(patch);
        return true;
      }
    }
    if (this.heldTool === 'broom') {
      this.cb.onTriggerAnim('sweep');
      this.cb.playSound('sweep');
      return true;
    }
    if (this.heldTool === 'mop') {
      this.cb.onTriggerAnim('mop');
      this.cb.playSound('mop');
      return true;
    }
    if (this.heldTool === 'cloth') {
      this.cb.onTriggerAnim('wipe');
      this.cb.playSound('wipe');
      return true;
    }
    return false;
  }

  private interactTrashBin(bin: TrashBin): void {
    if (bin.emptied) return;
    if (bin.id === 'bin_101') {
      if (!this.isUnlocked('obj_take_r101_trash')) {
        this.blockLockedAction();
        return;
      }
    } else if (!this.isUnlocked('obj_empty_bin_n1')) {
      this.blockLockedAction();
      return;
    }

    if (!bin.lidOpen) {
      bin.lidOpen = true;
      bin.lid.rotation.x = -1.1;
      bin.lid.position.set(0, 0.54, -0.14);
      this.cb.playSound('trash');
      return;
    }
    if (this.heldTool === 'trash_bag') {
      this.cb.onShowToast('Elinde zaten bir çöp poşeti var. Önce arka bahçedeki konteynere at.');
      return;
    }

    bin.emptied = true;
    bin.refillTimer = 0;
    bin.bagMesh.visible = false;
    this.heldTrashSourceBinId = bin.id;
    this.cb.playSound('trash');
    this.cb.onEquipTool('trash_bag');
    this.cb.onCompleteObjective('obj_empty_bin_n1');

    if (bin.clueItem) {
      this.cb.onGiveItem(bin.clueItem, true);
    }
    this.cb.onShowToast('Çöp poşeti bağlandı! Arka bahçedeki konteynere götür.');
  }

  private interactDumpster(): void {
    if (
      !this.dumpsterOpen &&
      this.heldTool !== 'trash_bag' &&
      !this.isUnlocked('obj_dump_trash_n1') &&
      !this.isUnlocked('obj_take_r101_trash')
    ) {
      this.blockLockedAction();
      return;
    }

    if (!this.dumpsterOpen) {
      this.dumpsterOpen = true;
      this.dumpsterLid.rotation.z = 1.15;
      this.dumpsterLid.position.set(-0.55, 0.5, 0);
      this.cb.playSound('switch');
      return;
    }

    if (this.heldTool === 'trash_bag') {
      this.cb.onTriggerAnim('drop');
      this.cb.playSound('trash');
      this.cb.onEquipTool('none');
      this.cb.onAdjustStats({ ruleCompliance: 5 });
      if (this.heldTrashSourceBinId === 'bin_101') {
        this.cb.onCompleteObjective('obj_take_r101_trash');
      } else {
        this.cb.onCompleteObjective('obj_dump_trash_n1');
      }
      this.heldTrashSourceBinId = null;

      // Eerie forest watcher event
      this.forestWatcherGroup.visible = true;
      this.activeHorrorKind = 'forest_watcher';
      this.horrorEventTimer = 3.6;
      this.cb.onTriggerHorror('forest_watcher');
      this.cb.onShowToast('Çöp konteynere bırakıldı. Ağaçların arasında bir siluet kıpırdadı!');
    } else {
      this.dumpsterOpen = false;
      this.dumpsterLid.rotation.z = 0;
      this.dumpsterLid.position.set(0, 0, 0);
      this.cb.playSound('switch_off');
    }
  }

  private interactRoomBed(room: RoomHousekeeping, clueItem?: string): void {
    // Night 4 Quest 31: Memud's lost ledger in Room 201 works even if Room 201 bed was already stripped/made earlier
    if (
      room.roomNumber === '201' &&
      this.isUnlocked('obj_find_memud_item') &&
      !this.isCompleted('obj_find_memud_item') &&
      !room.clueFound
    ) {
      room.clueFound = true;
      this.cb.playSound('pickup');
      this.cb.onGiveItem('memud_kayip_defteri', true);
      this.cb.onCompleteObjective('obj_find_memud_item');
      return;
    }

    if (room.bedStep === 0) {
      const canStripForSheets = this.isUnlocked('obj_strip_dirty_sheets');
      const canStripForBedMake =
        this.isUnlocked('obj_housekeeping_bed') &&
        (this.currentNight !== 4 || this.isCompleted('obj_talk_memud_n4'));
      const canSearchLostKey =
        room.roomNumber === '102' && this.isUnlocked('obj_find_hidden_room_key');

      if (!canStripForSheets && !canStripForBedMake && !canSearchLostKey) {
        this.blockLockedAction(
          this.currentNight === 4 && this.isUnlocked('obj_housekeeping_bed')
            ? 'Önce kapıya gelen müşteriyle konuş.'
            : 'Önce aktif görevi tamamla.',
        );
        return;
      }

      room.bedStep = 1;
      room.sheetMesh.visible = false;
      this.cb.onEquipTool('laundry_bundle');
      this.heldLaundryRoom = room.roomNumber;
      this.cb.playSound('pickup');
      this.cb.onCompleteObjective('obj_strip_dirty_sheets');

      if (clueItem === 'kayip_oda_anahtari' && canSearchLostKey && !room.clueFound) {
        room.clueFound = true;
        this.cb.onGiveItem('kayip_oda_anahtari', false);
        this.cb.onCompleteObjective('obj_find_hidden_room_key');
      } else if (clueItem === 'eski_fotograf_2010' && canStripForBedMake && !room.clueFound) {
        room.clueFound = true;
        this.cb.onGiveItem('eski_fotograf_2010', true);
      } else {
        this.cb.onShowToast(`Oda ${room.roomNumber} kirli çarşafları alındı.`);
      }
      return;
    }

    if (room.bedStep === 1) {
      if (!this.isUnlocked('obj_housekeeping_bed') || (this.currentNight === 4 && !this.isCompleted('obj_talk_memud_n4'))) {
        this.blockLockedAction();
        return;
      }
      room.bedStep = 2;
      room.sheetMesh.visible = true;
      room.sheetMesh.material = createPSXMaterial({ color: 0xe3dfd5, roughness: 0.85 });
      this.cb.playSound('pickup');
      this.cb.onShowToast('Temiz çarşaf serildi.');
      return;
    }

    if (room.bedStep === 2) {
      if (!this.isUnlocked('obj_housekeeping_bed') || (this.currentNight === 4 && !this.isCompleted('obj_talk_memud_n4'))) {
        this.blockLockedAction();
        return;
      }
      room.bedStep = 3;
      const cleanMat = createPSXMaterial({ color: 0xe8e5dc, roughness: 0.85 });
      room.pillowL.material = cleanMat;
      room.pillowR.material = cleanMat;
      room.pillowL.rotation.y = 0;
      room.pillowR.rotation.y = 0;
      room.waterBottle.scale.set(1.1, 1.1, 1.1);
      this.cb.playSound('repair');
      this.cb.onAdjustStats({ ruleCompliance: 6, guestRelations: 4 });
      this.cb.onCompleteObjective('obj_housekeeping_bed');
      if (clueItem === 'eski_fotograf_2010' && !room.clueFound) {
        room.clueFound = true;
        this.cb.onGiveItem('eski_fotograf_2010', true);
      } else {
        this.cb.onShowToast(`Oda ${room.roomNumber} yatağı ve su şişesi düzenlendi.`);
      }
    }
  }

  private interactRoomBath(room: RoomHousekeeping): void {
    if (!this.isUnlocked('obj_unclog_sink')) {
      this.blockLockedAction();
      return;
    }
    if (room.bathSinkClogged) {
      this.cb.onOpenRepair('sink_clog', `Oda ${room.roomNumber} Tıkanmış Lavabo`, room.roomNumber);
      return;
    }
    if (!room.bathWiped) {
      if (!this.cb.hasItem('temizlik_bezi')) {
        this.cb.onShowToast('Mutfaktan Temizlik Bezini almalısın.');
        return;
      }
      room.bathWiped = true;
      this.cb.onEquipTool('cloth');
      this.cb.onTriggerAnim('wipe');
      this.cb.playSound('wipe');
      this.cb.onShowToast('Lavabo ve ayna parlatıldı.');
      return;
    }
    if (!room.bathRestocked) {
      room.bathRestocked = true;
      this.cb.playSound('pickup');
      this.cb.onAdjustStats({ guestRelations: 8, ruleCompliance: 6 });
      this.cb.onCompleteObjective('obj_wipe_bathroom');
      this.cb.onShowToast(`Oda ${room.roomNumber} banyosuna sabun, tuvalet kâğıdı ve havlu eklendi.`);
    }
  }

  private interactLaundryBasket(): void {
    if (this.heldTool === 'laundry_bundle') {
      if (!this.isUnlocked('obj_drop_laundry_basket')) {
        this.blockLockedAction();
        return;
      }
      this.cb.onTriggerAnim('drop');
      this.cb.onEquipTool('none');
      this.cb.playSound('pickup');
      this.cb.onCompleteObjective('obj_drop_laundry_basket');
      if (this.washerState === 'empty') {
        this.washerState = 'loaded';
        this.cb.onShowToast('Kirli çarşaflar çamaşırhaneye bırakıldı.');
      } else {
        this.cb.onShowToast('Kirli çarşaflar sepete bırakıldı.');
      }
      return;
    }
    this.cb.onShowToast('Kirli çamaşır sepeti. Odalardan toplanan çarşafları buraya getir.');
  }

  private interactWasher(): void {
    if (this.washerState === 'empty') {
      if (!this.isUnlocked('obj_drop_laundry_basket') && !this.isUnlocked('obj_run_washer_cycle')) {
        this.blockLockedAction();
        return;
      }
      if (this.heldTool === 'laundry_bundle') {
        this.cb.onEquipTool('none');
        this.cb.onCompleteObjective('obj_drop_laundry_basket');
      }
      this.washerState = 'loaded';
      this.cb.playSound('pickup');
      this.cb.onShowToast('Çamaşırlar makineye yüklendi.');
      return;
    }
    if (this.washerState === 'loaded') {
      if (!this.isUnlocked('obj_run_washer_cycle')) {
        this.blockLockedAction();
        return;
      }
      this.washerState = 'running';
      this.washerTimer = 4.5;
      this.cb.playSound('washer');
      this.cb.onShowToast('Çamaşır makinesi çalışıyor (4 saniye)...');
      return;
    }
    if (this.washerState === 'done') {
      if (!this.isUnlocked('obj_run_washer_cycle')) {
        this.blockLockedAction();
        return;
      }
      this.washerState = 'empty';
      this.cb.onEquipTool('laundry_bundle');
      this.cb.onCompleteObjective('obj_run_washer_cycle');
      this.cb.playSound('pickup');
      if (this.currentNight >= 3 && !this.cb.hasItem('eski_personel_karti')) {
        this.cb.onGiveItem('eski_personel_karti', true);
        this.cb.onShowToast('Makinenin içinden 2010 yılına ait eski personel yaka kartı çıktı!');
      } else {
        this.cb.onShowToast('Temiz çamaşırlar çıkarıldı. Temiz rafa yerleştir.');
      }
    }
  }

  private interactCleanShelf(): void {
    if (!this.cleanTowelsStocked && this.heldTool === 'laundry_bundle') {
      if (!this.isUnlocked('obj_stock_clean_shelf')) {
        this.blockLockedAction();
        return;
      }
      this.cleanTowelsStocked = true;
      this.cleanShelfTowels.visible = true;
      this.cb.onTriggerAnim('drop');
      this.cb.onEquipTool('none');
      this.cb.playSound('pickup');
      this.cb.onAdjustStats({ ruleCompliance: 6 });
      this.cb.onCompleteObjective('obj_stock_clean_shelf');
      this.cb.onShowToast('Temiz havlular rafa yerleştirildi (+6 Kural Uyumu).');
      return;
    }
    if (
      !this.isUnlocked('obj_take_clean_towel') ||
      (this.currentNight === 2 && !this.isCompleted('obj_night2_guests'))
    ) {
      this.blockLockedAction(
        this.currentNight === 2 && this.isUnlocked('obj_take_clean_towel')
          ? 'Önce gece gelen ikinci müşteriyle konuş.'
          : 'Önce aktif görevi tamamla.',
      );
      return;
    }
    this.cb.onGiveItem('temiz_havlu');
    this.cb.onEquipTool('laundry_bundle');
    this.cb.playSound('pickup');
    this.cb.onCompleteObjective('obj_take_clean_towel');
    this.cb.onShowToast('Temiz otel havlusu alındı.');
  }

  private interactRoomDoorService(roomNumber: string, doorId: string): void {
    // 1. Towel delivery (Night 2 Musa)
    if (this.heldTool === 'laundry_bundle') {
      this.cb.onTriggerAnim('drop');
      this.cb.onEquipTool('none');
      this.cb.playSound('knock');
      if (roomNumber === '101') {
        const r = this.rooms.get('101');
        if (r) {
          r.towelDelivered = true;
          if (r.shiftedProp) {
            r.shiftedProp.position.set(-9.5, 0, -19.0);
            r.shiftedProp.rotation.y = 0.6;
          }
        }
        this.cb.onCompleteObjective('obj_deliver_musa_towel');
        this.cb.onAdjustStats({ guestRelations: 8 });
        this.cb.onShowToast('Musa’nın odasına temiz havlu bırakıldı. Odadaki sandalye yer değiştirmiş...');
      } else {
        this.cb.onShowToast(`Oda ${roomNumber}’e temiz havlu bırakıldı.`);
      }
      return;
    }

    // 2. Food Tray delivery
    if (this.heldTool === 'food_tray' && this.trayOrderId) {
      const order = this.orders.find((o) => o.id === this.trayOrderId);
      if (!order) return;
      this.cb.playSound('knock');

      if (order.roomNumber !== roomNumber) {
        this.cb.onAdjustStats({ guestRelations: -10 });
        this.cb.onShowToast(`Yanlış oda! Bu sipariş Oda ${order.roomNumber} için (${order.guestName}).`);
        return;
      }

      if (roomNumber === '102' && order.knockCount === 0) {
        order.knockCount = 1;
        this.cb.onOpenRoomKnock(order, doorId);
        return;
      }

      this.cb.onOpenDoorById?.(doorId);
      this.completeOrderDelivery(order);
      return;
    }

    this.cb.playSound('knock');
    this.cb.onShowToast(`Oda ${roomNumber} kapısını çaldın. İçeriden ses gelmedi.`);
  }

  public completeOrderDelivery(order: FoodOrder): void {
    order.status = 'delivered';
    this.trayOrderId = null;
    this.cb.onTriggerAnim('drop');
    this.cb.onEquipTool('none');
    this.cb.playSound('pickup');
    this.cb.onAdjustStats({ guestRelations: 10 });

    if (order.guestId === 'berk') {
      this.cb.onCompleteObjective('obj_deliver_berk_tray');
      this.cb.onAdjustStats({ berkGuveni: 12 });
      this.cb.onShowToast('Berk yemeği aldı: "Eyvallah Semih! 02:17 kasetini sonra izleteceğim."');
    } else if (order.guestId === 'arapkavuncu') {
      this.cb.onCompleteObjective('obj_deliver_arap_tray');
      this.cb.onAdjustStats({ semihFear: 8 });
      this.cb.onShowToast('Kapı aralığından fısıltı: "Teşekkürler... Semih." Tepsiyi içeri çekti.');
    } else if (order.guestId === 'umidi') {
      this.cb.onCompleteObjective('obj_deliver_umidi_tray');
      this.cb.onShowToast('Ümidi kahvesini aldı: "Santral sinyali yine güçlendi, dikkatli ol."');
    } else if (order.guestId === 'adav') {
      this.cb.onCompleteObjective('obj_deliver_adav_drink');
      this.cb.onAdjustStats({ adavGuveni: 15 });
      this.cb.onShowToast('Adav sıcak çayı aldı: "Tıpkı babanın demlediği gibi kokuyor..."');
    } else {
      this.cb.onShowToast(`${order.guestName} siparişini teslim aldı.`);
    }
  }

  public assembleTrayOrder(orderId: string): FoodOrder | null {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) return null;
    if (order.questId && this.cb.isQuestActive && !this.cb.isQuestActive(order.questId)) {
      this.blockLockedAction();
      return null;
    }
    if (order.guestId === 'berk' && !this.isCompleted('obj_talk_berk_n1')) {
      this.blockLockedAction('Önce kapıya gelen ikinci müşteriyle konuş.');
      return null;
    }
    if (order.guestId === 'arapkavuncu' && !this.isCompleted('obj_talk_arapkavuncu_n2')) {
      this.blockLockedAction('Önce kapıya gelen müşteriyle konuş.');
      return null;
    }
    if (order.guestId === 'umidi' && !this.isCompleted('obj_night3_talk')) {
      this.blockLockedAction('Önce kapıya gelen ikinci müşteriyle konuş.');
      return null;
    }
    if (order.guestId === 'adav' && !this.isCompleted('obj_night4_guests')) {
      this.blockLockedAction('Önce kapıya gelen ikinci müşteriyle konuş.');
      return null;
    }

    order.status = 'prepared';
    this.trayOrderId = order.id;
    this.cb.playSound('cook');
    this.cb.onEquipTool('food_tray');

    if (order.guestId === 'berk') this.cb.onCompleteObjective('obj_prep_berk_tray');
    if (order.guestId === 'arapkavuncu') this.cb.onCompleteObjective('obj_prep_arap_tray');
    if (order.guestId === 'umidi') {
      this.cb.onCompleteObjective('obj_prep_umidi_tray');
      this.ghostPlateGroup.visible = true;
      this.cb.onTriggerHorror('ghost_plate');
    }
    if (order.guestId === 'adav') this.cb.onCompleteObjective('obj_prep_adav_drink');
    return order;
  }

  public completeRepair(puzzleId: RepairPuzzleId, contextId?: string): void {
    this.cb.playSound('repair');
    if (contextId && contextId.startsWith('repair_')) {
      this.repairedIds.add(contextId);
    }

    switch (puzzleId) {
      case 'bulb_corridor':
        this.cb.onConsumeItem('yedek_ampul');
        this.cb.onEquipTool('none');
        this.cb.onLightingChange({ corridorBulbFixed: true });
        this.cb.onCompleteObjective('obj_fix_corridor_bulb');
        this.cb.onAdjustStats({ ruleCompliance: 6 });
        this.cb.onShowToast('Koridor lambası değiştirildi!');
        break;
      case 'generator_fuel':
        this.cb.onConsumeItem('yakit_bidonu');
        this.cb.onEquipTool('none');
        this.cb.onCompleteObjective('obj_fuel_generator');
        this.cb.onShowToast('Jeneratör dizel yakıtla dolduruldu!');
        break;
      case 'generator_start':
        this.cb.onCompleteObjective('obj_start_generator');
        this.cb.onCompleteObjective('obj_stabilize_gen_n5');
        this.cb.onShowToast('Dizel jeneratör tam güçte çalışıyor!');
        break;
      case 'fuse_box':
        this.cb.onCompleteObjective('obj_restore_power');
        this.cb.onShowToast('Sigorta devreleri dengelendi ve kuzey elektriği açıldı!');
        break;
      case 'boiler_pressure':
        this.cb.onCompleteObjective('obj_boiler_pressure');
        this.cb.onAdjustStats({ ruleCompliance: 4 });
        this.cb.onShowToast('Kazan basıncı güvenli yeşil aralığa ayarlandı.');
        break;
      case 'water_valve':
        this.cb.onCompleteObjective('obj_water_valve');
        this.cb.onAdjustStats({ ruleCompliance: 4 });
        this.cb.onShowToast('Sızıntı yapan su vanası kapatıldı.');
        break;
      case 'sink_clog': {
        if (contextId) {
          const r = this.rooms.get(contextId);
          if (r) r.bathSinkClogged = false;
        }
        this.cb.onCompleteObjective('obj_unclog_sink');
        this.cb.onShowToast('Lavabo tıkanıklığı açıldı! Şimdi bezi alıp banyoyu sil.');
        break;
      }
      case 'elevator_fault':
        this.cb.onCompleteObjective('obj_check_elevator');
        this.cb.onAdjustStats({ ruleCompliance: 4 });
        this.cb.onShowToast('Servis asansörü röleleri kontrol edildi.');
        break;
      case 'heater_check':
      case 'water_tank':
        this.cb.onCompleteObjective('obj_check_heater_tank');
        this.cb.onAdjustStats({ ruleCompliance: 4 });
        this.cb.onShowToast('Isıtıcı ve su deposu değerleri normal.');
        break;
      case 'phone_line':
        this.pms.phoneLineRepaired = true;
        this.cb.onCompleteObjective('obj_repair_phone_line');
        this.cb.onShowToast('Dış telefon hattı onarıldı! Son gece yardım çağrılabilir.');
        break;
      case 'cctv_system':
        this.pms.camerasOnline = true;
        this.cb.onCompleteObjective('obj_fix_cctv');
        this.cb.onShowToast('Güvenlik kameraları açıldı! Resepsiyon PC’den izleyebilirsin.');
        break;
      case 'door_lock':
        this.cb.onCompleteObjective('obj_fix_front_lock');
        this.cb.onAdjustStats({ ruleCompliance: 5 });
        this.cb.onShowToast('Ana giriş kapısı kilidi sağlamlaştırıldı.');
        break;
      case 'emergency_lights':
        this.cb.onLightingChange({ emergencyLights: true });
        this.cb.onCompleteObjective('obj_enable_emergency_lights');
        this.cb.onShowToast('Acil durum ışıkları devreye girdi!');
        break;
    }
  }

  public configureForNight(night: number): void {
    this.currentNight = night;
    // Refill trash bins each new night
    this.bins.forEach((b) => {
      b.emptied = false;
      b.refillTimer = 0;
      b.lidOpen = false;
      b.lid.rotation.x = 0;
      b.lid.position.set(0, 0.46, 0);
      b.bagMesh.visible = true;
    });
    this.emptyRoomPhoneRinging = night === 2 || night === 4;
    this.emptyRoomPhoneAnswered = false;
    if (!this.emptyRoomPhoneRinging) {
      this.emptyRoomPhoneLight.intensity = 0;
    }

    if (night === 1) {
      this.ensureOrder({
        id: 'ord_berk_n1',
        questId: 'q08_berk_food',
        guestId: 'berk',
        guestName: 'Berk Kaya',
        roomNumber: '201',
        dishId: 'sandvic',
        dishName: 'Kaşarlı Kulüp Sandviç',
        drinkId: 'cay',
        drinkName: 'Demli Çay',
        status: 'pending',
        knockCount: 0,
        createdAt: Date.now(),
      });
    } else if (night === 2) {
      this.ensurePmsRecord({
        id: 'rec_arapkavuncu',
        guestName: 'ArapKavuncu',
        roomNumber: '102',
        checkIn: '21:40',
        checkOut: '—',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 1400,
        notes: 'Fırtına yüzünden gece konaklaması için geldi.',
      });
      this.ensurePmsRecord({
        id: 'rec_musa',
        guestName: 'Musa Usta',
        roomNumber: '101',
        checkIn: '23:00',
        checkOut: '—',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 0,
        notes: 'Nihat Bey tarafından kilit bakımı için çağrıldı.',
      });
      this.ensureOrder({
        id: 'ord_arap_n2',
        questId: 'q10_breakfast_tray',
        guestId: 'arapkavuncu',
        guestName: 'ArapKavuncu',
        roomNumber: '102',
        dishId: 'tost',
        dishName: 'Peynirli Tost',
        drinkId: 'cay',
        drinkName: 'Demli Çay',
        status: 'pending',
        knockCount: 0,
        createdAt: Date.now(),
      });
      this.pms.receptionLightsOn = true;
      this.cb.onLightingChange({ receptionLights: true });
    } else if (night === 3) {
      this.ensurePmsRecord({
        id: 'rec_muyitdin',
        guestName: 'Muyitdin',
        roomNumber: '101',
        checkIn: '22:00',
        checkOut: '—',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 1400,
        notes: 'Eski tesisat ve kazan teknisyeni.',
      });
      this.ensurePmsRecord({
        id: 'rec_umidi',
        guestName: 'Ümidi',
        roomNumber: '203',
        checkIn: '23:30',
        checkOut: '—',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 1550,
        notes: 'Radyo frekansı ve eski santral sinyallerini araştırıyor.',
      });
      this.ensureOrder({
        id: 'ord_umidi_n3',
        questId: 'q22_umidi_order',
        guestId: 'umidi',
        guestName: 'Ümidi',
        roomNumber: '203',
        dishId: 'corba',
        dishName: 'Sıcak Mercimek Çorbası',
        drinkId: 'kahve',
        drinkName: 'Türk Kahvesi',
        status: 'pending',
        knockCount: 0,
        createdAt: Date.now(),
      });
    } else if (night === 4) {
      this.ensurePmsRecord({
        id: 'rec_memud',
        guestName: 'Memud',
        roomNumber: '201',
        checkIn: '21:50',
        checkOut: '—',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 1650,
        notes: 'Devir öncesi eski kayıt defterlerini inceliyor.',
      });
      this.ensurePmsRecord({
        id: 'rec_adav',
        guestName: 'Adav (Aysel)',
        roomNumber: '202',
        checkIn: '23:20',
        checkOut: '—',
        status: 'bekleniyor',
        keyIssued: false,
        balance: 1750,
        notes: 'Gece 4 misafiri. Adını tam yazdırmadı.',
      });
      this.ensureOrder({
        id: 'ord_adav_n4',
        questId: 'q32_adav_drink',
        guestId: 'adav',
        guestName: 'Adav (Aysel)',
        roomNumber: '202',
        dishId: 'tatli',
        dishName: 'Sütlaç Tatlı Tabağı',
        drinkId: 'cay',
        drinkName: 'Demli Çay',
        status: 'pending',
        knockCount: 0,
        createdAt: Date.now(),
      });
    }
  }

  private ensurePmsRecord(rec: PmsState['records'][number]): void {
    if (!this.pms.records.some((r) => r.id === rec.id)) {
      this.pms.records.push(rec);
    }
  }

  private ensureOrder(order: FoodOrder): void {
    if (!this.orders.some((o) => o.id === order.id)) {
      this.orders.push(order);
    }
  }

  public resetAll(): void {
    this.repairedIds.clear();
    this.mopWetness = 100;
    this.heldTool = 'none';
    this.heldTrashSourceBinId = null;
    this.heldLaundryRoom = null;
    this.trayOrderId = null;
    this.dirtyPlatesPickedUp = 0;
    this.collectedDirtyPlateIds.clear();
    this.powerOutage = false;
    this.orders = [];
    this.pms = createInitialPmsState();
    this.washerState = 'empty';
    this.cleanTowelsStocked = false;
    if (this.cleanShelfTowels) this.cleanShelfTowels.visible = false;
    this.eerieFootprintsGroup.visible = false;
    this.forestWatcherGroup.visible = false;
    this.corridorShadowGroup.visible = false;
    this.ghostPlateGroup.visible = false;
    this.emptyRoomPhoneRinging = false;
    this.emptyRoomPhoneAnswered = false;
    this.emptyRoomPhoneLight.intensity = 0;

    this.patches.forEach((p) => {
      p.progress = 0;
      p.cleaned = false;
      p.mesh.visible = true;
      p.mesh.scale.set(1, 1, 1);
      const inter = this.interaction.getById(`work_${p.id}`);
      if (inter) inter.enabled = true;
    });
    this.pickupToolMeshes.forEach((m) => {
      m.visible = true;
    });
    this.dirtyPlates.forEach((m, id) => {
      m.visible = true;
      const inter = this.interaction.getById(`work_${id}`);
      if (inter) inter.enabled = true;
    });
    this.rooms.forEach((r) => {
      r.bedStep = 0;
      r.sheetMesh.visible = true;
      r.bathSinkClogged = true;
      r.bathWiped = false;
      r.bathRestocked = false;
      r.towelDelivered = false;
      r.clueFound = false;
    });
    this.kitchen?.importState(undefined);
    this.configureForNight(1);
  }

  private getActivePendingKitchenOrder(): FoodOrder | null {
    const isOrderReady = (o: FoodOrder): boolean => {
      if (o.status !== 'pending') return false;
      if (!o.questId) return true;
      if (this.cb.isQuestActive && !this.cb.isQuestActive(o.questId)) return false;
      if (o.guestId === 'berk' && !this.isCompleted('obj_talk_berk_n1')) return false;
      if (o.guestId === 'arapkavuncu' && !this.isCompleted('obj_talk_arapkavuncu_n2')) return false;
      if (o.guestId === 'umidi' && !this.isCompleted('obj_night3_talk')) return false;
      if (o.guestId === 'adav' && !this.isCompleted('obj_night4_guests')) return false;
      return true;
    };
    return this.orders.find(isOrderReady) ?? null;
  }

  public handleDropHeldKitchenTool(): boolean {
    return this.kitchen.handleDropHeldKitchenTool();
  }

  public getKitchenSlipSummary(): KitchenSlipSummary | null {
    return this.kitchen.getKitchenSlipSummary();
  }

  public exportState(): WorkPersistState {
    const clearedWorkIds: string[] = [];
    this.patches.forEach((p, id) => {
      if (p.cleaned) clearedWorkIds.push(id);
    });
    const emptiedBinIds: string[] = [];
    this.bins.forEach((b, id) => {
      if (b.emptied) emptiedBinIds.push(id);
    });
    const cleanedRoomIds: string[] = [];
    const roomStates: Record<string, RoomPersistState> = {};
    this.rooms.forEach((r, id) => {
      if (r.bedStep >= 3) cleanedRoomIds.push(id);
      roomStates[id] = {
        bedStep: r.bedStep,
        bathSinkClogged: r.bathSinkClogged,
        bathWiped: r.bathWiped,
        bathRestocked: r.bathRestocked,
        towelDelivered: r.towelDelivered,
        clueFound: r.clueFound,
      };
    });

    return {
      clearedWorkIds,
      emptiedBinIds,
      cleanedRoomIds,
      roomStates,
      repairedIds: Array.from(this.repairedIds),
      washerCycleState: this.washerState === 'running' ? 'done' : this.washerState,
      cleanTowelsStocked: this.cleanTowelsStocked,
      dirtyPlatesPickedUp: this.dirtyPlatesPickedUp,
      collectedDirtyPlateIds: Array.from(this.collectedDirtyPlateIds),
      powerOutage: this.powerOutage,
      emptyRoomPhoneAnswered: this.emptyRoomPhoneAnswered,
      pms: JSON.parse(JSON.stringify(this.pms)),
      orders: JSON.parse(JSON.stringify(this.orders)),
      heldTool: this.heldTool,
      mopWetness: this.mopWetness,
      trayOrderId: this.trayOrderId,
      kitchenState: this.kitchen.exportState(),
    };
  }

  public importState(state: WorkPersistState): void {
    if (!state) return;
    this.pms = state.pms ?? createInitialPmsState();
    this.orders = state.orders ?? [];
    this.mopWetness = state.mopWetness ?? 100;
    this.heldTool = state.heldTool ?? 'none';
    this.trayOrderId = state.trayOrderId ?? null;
    this.washerState = state.washerCycleState ?? 'empty';
    this.cleanTowelsStocked = Boolean(state.cleanTowelsStocked);
    if (this.cleanShelfTowels) this.cleanShelfTowels.visible = this.cleanTowelsStocked;
    this.dirtyPlatesPickedUp = state.dirtyPlatesPickedUp ?? 0;
    this.collectedDirtyPlateIds = new Set(state.collectedDirtyPlateIds ?? []);
    this.powerOutage = Boolean(state.powerOutage);
    this.emptyRoomPhoneAnswered = Boolean(state.emptyRoomPhoneAnswered);
    if (this.emptyRoomPhoneAnswered) {
      this.emptyRoomPhoneRinging = false;
      this.emptyRoomPhoneLight.intensity = 0;
    }

    for (const plateId of this.collectedDirtyPlateIds) {
      const m = this.dirtyPlates.get(plateId);
      if (m) m.visible = false;
      const inter = this.interaction.getById(`work_${plateId}`);
      if (inter) inter.enabled = false;
    }

    this.repairedIds = new Set(state.repairedIds ?? []);
    for (const id of state.clearedWorkIds ?? []) {
      const p = this.patches.get(id);
      if (p) {
        p.cleaned = true;
        p.progress = 100;
        p.mesh.visible = false;
        const inter = this.interaction.getById(`work_${id}`);
        if (inter) inter.enabled = false;
      }
    }
    for (const id of state.emptiedBinIds ?? []) {
      const b = this.bins.get(id);
      if (b) {
        b.emptied = true;
        b.refillTimer = 0;
        b.bagMesh.visible = false;
      }
    }

    const cleanMat = createPSXMaterial({ color: 0xe8e5dc, roughness: 0.85 });
    const applyCleanBedVisuals = (r: RoomHousekeeping) => {
      if (r.bedStep === 1) {
        r.sheetMesh.visible = false;
      } else if (r.bedStep >= 2) {
        r.sheetMesh.visible = true;
        r.sheetMesh.material = cleanMat;
      }
      if (r.bedStep >= 3) {
        r.pillowL.material = cleanMat;
        r.pillowR.material = cleanMat;
        r.pillowL.rotation.y = 0;
        r.pillowR.rotation.y = 0;
        r.waterBottle.scale.set(1.1, 1.1, 1.1);
      }
    };

    if (state.roomStates) {
      Object.entries(state.roomStates).forEach(([roomNo, rs]) => {
        const r = this.rooms.get(roomNo);
        if (!r) return;
        r.bedStep = rs.bedStep;
        r.bathSinkClogged = rs.bathSinkClogged;
        r.bathWiped = rs.bathWiped;
        r.bathRestocked = rs.bathRestocked;
        r.towelDelivered = rs.towelDelivered;
        r.clueFound = rs.clueFound;
        applyCleanBedVisuals(r);
        if (r.towelDelivered && r.shiftedProp) {
          r.shiftedProp.position.set(-9.5, 0, -19.0);
          r.shiftedProp.rotation.y = 0.6;
        }
      });
    } else {
      for (const roomNo of state.cleanedRoomIds ?? []) {
        const r = this.rooms.get(roomNo);
        if (r) {
          r.bedStep = 3;
          applyCleanBedVisuals(r);
        }
      }
    }

    this.pickupToolMeshes.forEach((mesh, itemId) => {
      if (this.cb.hasItem(itemId)) {
        mesh.visible = false;
      }
    });
    this.cb.onLightingChange({
      receptionLights: this.pms.receptionLightsOn,
      corridorBulbFixed: this.repairedIds.has('repair_corridor_bulb'),
      emergencyLights: this.repairedIds.has('repair_emergency_lights'),
    });
    this.kitchen?.importState(state.kitchenState);
  }

  public triggerCorridorShadowNearStorage(): void {
    this.corridorShadowGroup.visible = true;
    this.activeHorrorKind = 'corridor_shadow';
    this.horrorEventTimer = 3.2;
    this.cb.onTriggerHorror('corridor_shadow');
    this.cb.onShowToast('Süpürgeyi bırakırken koridorun sonunda karanlık bir siluet belirdi...');
  }

  public update(dt: number): void {
    this.kitchen?.update(dt);

    if (this.washerState === 'running') {
      this.washerTimer -= dt;
      this.washerDrum.rotation.y += dt * 16;
      if (this.washerTimer <= 0) {
        this.washerState = 'done';
        this.cb.playSound('repair');
        this.cb.onShowToast('Çamaşır makinesi durdu! Temiz çamaşırları çıkarabilirsin.');
      }
    }

    if (this.emptyRoomPhoneRinging) {
      const pulse = Math.sin(performance.now() * 0.014) > 0.25 ? 1.1 : 0;
      this.emptyRoomPhoneLight.intensity = pulse;
    }

    if (this.horrorEventTimer > 0) {
      this.horrorEventTimer -= dt;
      if (this.horrorEventTimer <= 0) {
        if (this.activeHorrorKind === 'forest_watcher') {
          this.forestWatcherGroup.visible = false;
        }
        if (this.activeHorrorKind === 'corridor_shadow') {
          this.corridorShadowGroup.visible = false;
        }
        this.activeHorrorKind = null;
      }
    }
  }
}
