export type GameScreenState =
  | 'menu'
  | 'opening'
  | 'playing'
  | 'paused'
  | 'nightComplete'
  | 'ending';

export type RenderQuality = 'ps1' | 'retro' | 'high';

export type GuestId =
  | 'emre'
  | 'esref'
  | 'arapkavuncu'
  | 'musa'
  | 'berk'
  | 'muyitdin'
  | 'umidi'
  | 'memud'
  | 'adav';

export type CharacterId = GuestId | 'semih' | 'kadir' | 'rauf' | 'nihat' | 'golge_17';

export type EndingType = 'A' | 'B' | 'C' | 'D';

export type QuestCategory =
  | 'ana_gorev'
  | 'yan_gorev'
  | 'temizlik'
  | 'oda_servisi'
  | 'resepsiyon'
  | 'musteri_hizmetleri'
  | 'bakim'
  | 'arastirma'
  | 'hayatta_kalma';

export type HeldToolType =
  | 'none'
  | 'broom'
  | 'mop'
  | 'cloth'
  | 'trash_bag'
  | 'food_tray'
  | 'laundry_bundle'
  | 'jerrycan'
  | 'bulb'
  | 'kit_bread'
  | 'kit_cheese'
  | 'kit_meat'
  | 'kit_veggie'
  | 'kit_dessert'
  | 'kit_snack'
  | 'kit_water_bottle'
  | 'kit_knife'
  | 'kit_raw_toast'
  | 'kit_plate_sandwich'
  | 'kit_plate_toast'
  | 'kit_plate_salad'
  | 'kit_plate_snack'
  | 'kit_plate_dessert'
  | 'kit_soup_bowl'
  | 'kit_kettle_empty'
  | 'kit_kettle_water'
  | 'kit_kettle_hot'
  | 'kit_teacup_empty'
  | 'kit_teabag'
  | 'kit_teacup_tea'
  | 'kit_coffee_cup';

export type RepairPuzzleId =
  | 'bulb_corridor'
  | 'fuse_box'
  | 'generator_fuel'
  | 'generator_start'
  | 'boiler_pressure'
  | 'water_valve'
  | 'sink_clog'
  | 'elevator_fault'
  | 'phone_line'
  | 'cctv_system'
  | 'door_lock'
  | 'heater_check'
  | 'emergency_lights'
  | 'water_tank';

export interface NarrativeState {
  esrefSuphesi: number;
  emreGuveni: number;
  berkGuveni: number;
  musaSuphesi: number;
  muyitdinSuphesi: number;
  adavGuveni: number;
  foundEvidence: string[];
  ledgerPages: number;
  ruleCompliance: number;
  semihFear: number;
  guestRelations: number;
  nightProgress: number;
}

export interface DialogueChoice {
  id: string;
  text: string;
  resultHint?: string;
  nextNodeId?: string;
  effects?: Partial<{
    esrefSuphesi: number;
    emreGuveni: number;
    berkGuveni: number;
    musaSuphesi: number;
    muyitdinSuphesi: number;
    adavGuveni: number;
    ruleCompliance: number;
    semihFear: number;
    guestRelations: number;
  }>;
  addEvidence?: string;
  setFlag?: string;
  completeObjective?: string;
  completeFoodOrder?: boolean;
  triggerEndingCheck?: GuestId | 'escape';
}

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  tone?: 'normal' | 'radio' | 'whisper' | 'internal';
  nextNodeId?: string;
  choices?: DialogueChoice[];
  onEnterFlag?: string;
  onEnterObjective?: string;
  onEnterEvidence?: string;
  onEnterDoc?: string;
}

export interface DialogueTree {
  id: string;
  startNodeId: string;
  nodes: Record<string, DialogueNode>;
}

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  mouseSensitivity: number;
  brightness: number;
  renderQuality: RenderQuality;
  fullscreen: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'key' | 'tool' | 'evidence' | 'consumable';
  description: string;
  inspectText?: string;
  usable?: boolean;
  equipTool?: HeldToolType;
  icon: string;
}

export interface QuestObjective {
  id: string;
  text: string;
  completed: boolean;
}

export interface QuestData {
  id: string;
  order: number;
  night: number;
  category: QuestCategory;
  title: string;
  description: string;
  location: string;
  requiredItems: string[];
  prerequisites: string[];
  optional?: boolean;
  failCondition?: string;
  storyImpact: string;
  rewardDescription: string;
  objectives: QuestObjective[];
  active: boolean;
  completed: boolean;
  failed?: boolean;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  duration: number;
  tone?: 'normal' | 'radio' | 'whisper' | 'internal';
}

export interface DocumentContent {
  id: string;
  title: string;
  subtitle?: string;
  body: string[];
  isAudioTape?: boolean;
}

export interface InteractableTarget {
  id: string;
  prompt: string;
  type:
    | 'door'
    | 'item'
    | 'phone'
    | 'note'
    | 'switch'
    | 'sweep'
    | 'mop'
    | 'wipe'
    | 'trash'
    | 'dumpster'
    | 'kitchen'
    | 'laundry'
    | 'generator'
    | 'repair'
    | 'pms'
    | 'tape'
    | 'bed'
    | 'bathroom'
    | 'car'
    | 'npc';
  distance: number;
}

export interface FoodOrder {
  id: string;
  questId?: string;
  guestId: GuestId;
  guestName: string;
  roomNumber: string;
  dishId: string;
  dishName: string;
  drinkId: string;
  drinkName: string;
  status: 'pending' | 'prepared' | 'delivered' | 'dirty_waiting' | 'collected';
  knockCount: number;
  createdAt: number;
}

export interface PmsGuestRecord {
  id: string;
  guestName: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  status: 'bekleniyor' | 'konaklıyor' | 'çıkış' | 'tutarsız';
  keyIssued: boolean;
  balance: number;
  complaint?: string;
  notes: string;
}

export interface PmsLostItem {
  id: string;
  itemName: string;
  foundLocation: string;
  ownerName: string;
  returned: boolean;
}

export interface PmsState {
  records: PmsGuestRecord[];
  lostItems: PmsLostItem[];
  complaints: { id: string; guest: string; room: string; text: string; time: string }[];
  camerasOnline: boolean;
  phoneLineRepaired: boolean;
  receptionLightsOn: boolean;
  esrefCameraArea?: string;
}

export type EsrefAIState =
  | 'normal_waiting'
  | 'acting_guest'
  | 'patrol_corridor'
  | 'observing_afar'
  | 'suspicious'
  | 'hearing_sound'
  | 'investigating_sound'
  | 'searching_last_known'
  | 'stalking'
  | 'checking_hiding'
  | 'losing_player'
  | 'changing_search_zone'
  | 'cutting_route'
  | 'close_threat'
  | 'story_retreat'
  | 'final_chase';

export interface SoundEvent {
  x: number;
  y: number;
  z: number;
  loudness: number;
  label: string;
}

export interface RoomPersistState {
  bedStep: number;
  bathSinkClogged: boolean;
  bathWiped: boolean;
  bathRestocked: boolean;
  towelDelivered: boolean;
  clueFound: boolean;
}

export interface WorkPersistState {
  clearedWorkIds: string[];
  emptiedBinIds: string[];
  cleanedRoomIds: string[];
  roomStates?: Record<string, RoomPersistState>;
  repairedIds: string[];
  washerCycleState: 'empty' | 'loaded' | 'running' | 'done';
  cleanTowelsStocked: boolean;
  dirtyPlatesPickedUp?: number;
  collectedDirtyPlateIds?: string[];
  powerOutage?: boolean;
  emptyRoomPhoneAnswered?: boolean;
  pms: PmsState;
  orders: FoodOrder[];
  heldTool: HeldToolType;
  mopWetness: number;
  trayOrderId: string | null;
  kitchenState?: KitchenPersistState;
}

export interface KitchenPersistState {
  fridgeOpen: boolean;
  boardIngredients: string[];
  boardSliced: boolean;
  boardSaladReady: boolean;
  toasterLoaded: boolean;
  toasterProgress: number;
  toasterDone: boolean;
  stoveSoupOn: boolean;
  stoveSoupProgress: number;
  stoveSoupHot: boolean;
  cezveState: 'empty' | 'prepped' | 'boiling' | 'ready';
  cezveProgress: number;
  kettleState: 'docked_empty' | 'picked_up' | 'boiling' | 'boiled';
  kettleProgress: number;
  cupState: 'empty' | 'has_cup' | 'has_teabag' | 'steeping' | 'ready';
  cupSteepProgress: number;
  trayDishId: string | null;
  trayDrinkId: string | null;
}

export interface KitchenSlipSummary {
  orderId: string;
  roomNumber: string;
  guestName: string;
  dishId: string;
  dishName: string;
  drinkId: string;
  drinkName: string;
  dishDoneOnTray: boolean;
  drinkDoneOnTray: boolean;
  dishSteps: { label: string; done: boolean }[];
  drinkSteps: { label: string; done: boolean }[];
  trayMismatch: boolean;
  powerOutage: boolean;
}

export type NpcBehaviorState =
  | 'OutsideHotel'
  | 'EnteringHotel'
  | 'WalkingToReception'
  | 'CheckingIn'
  | 'WalkingToRoom'
  | 'InRoom'
  | 'WalkingAround'
  | 'Talking'
  | 'OrderingFood'
  | 'LeavingHotel'
  | 'CheckedOut'
  | 'Missing'
  | 'Dead';

export interface NpcPersistState {
  id: GuestId;
  state: NpcBehaviorState;
  previousState: NpcBehaviorState;
  position: [number, number, number];
  yaw: number;
  roomNumber: string;
  hasRoomKey: boolean;
  checkedIn: boolean;
  checkedOut: boolean;
  knockCount: number;
  doorWaitTimer: number;
  usedDoorbell: boolean;
  impatientAction: 'none' | 'checking_phone' | 'returned_to_car';
  stateTimer: number;
  visible: boolean;
}

export type NpcScheduleCheckInState =
  | 'scheduled'
  | 'waiting_car'
  | 'approaching'
  | 'at_door'
  | 'in_progress'
  | 'completed'
  | 'checked_out';

export interface NpcScheduleEntry {
  guestId: GuestId;
  arrivalTime: string;
  arrivalMinutes: number;
  arrivalOrder: number;
  spawnPoint: 'park_w' | 'park_e';
  doorKnockTime: string | null;
  checkInState: NpcScheduleCheckInState;
  roomDestination: string;
  departureTime: string | null;
}

export interface NpcSchedulerPersistState {
  night: number;
  activeEntryGuestId: GuestId | null;
  lastArrivalCompletedAt: number;
  realGapElapsed: number;
  entries: NpcScheduleEntry[];
}

export interface SaveData {
  version: number;
  night: number;
  hotelHour: string;
  shiftMinutes?: number;
  phoneRinging?: boolean;
  playerPosition: [number, number, number];
  playerYaw: number;
  inventoryIds: string[];
  completedObjectives: string[];
  unlockedDoors: string[];
  flags: Record<string, boolean>;
  narrative: NarrativeState;
  workState?: WorkPersistState;
  npcStates?: NpcPersistState[];
  schedulerState?: NpcSchedulerPersistState;
  timestamp: number;
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  role: string;
  arrivalNight?: number;
  roomNumber?: string;
  coatColor: number;
  shirtColor: number;
  skinColor: number;
  hairColor: number;
  heightScale?: number;
  widthScale?: number;
  hairStyle?: 'short' | 'parted' | 'balding' | 'ponytail' | 'hood' | 'messy';
  accessory?: 'none' | 'glasses' | 'camera' | 'cap' | 'apron' | 'scarf' | 'toolbelt';
  description: string;
  secret?: string;
  relationships?: string[];
}

export interface ActiveDialogueUI {
  treeId: string;
  node: DialogueNode;
}

export interface ActiveRepairModal {
  puzzleId: RepairPuzzleId;
  title: string;
  contextId?: string;
}

export interface ActiveKnockModal {
  orderId: string;
  roomNumber: string;
  guestName: string;
  doorId: string;
}

export interface EndingSummary {
  type: EndingType;
  title: string;
  subtitle: string;
  epilogue: string[];
  narrative: NarrativeState;
}

export interface HudSnapshot {
  screen: GameScreenState;
  night: number;
  hotelHour: string;
  currentArea: string;
  flashlightOn: boolean;
  battery: number;
  stamina: number;
  isCrouching: boolean;
  isHiding: boolean;
  hidingSpotName: string | null;
  noiseLevel: number;
  caughtByEsref: boolean;
  esrefAlertState: EsrefAIState;
  pointerLocked: boolean;
  interactTarget: InteractableTarget | null;
  activeQuestId: string | null;
  activeQuestTitle: string;
  activeObjectiveText: string;
  activeQuestsSummary: {
    id: string;
    title: string;
    nextObjective: string;
    optional?: boolean;
  }[];
  completedQuestCount: number;
  totalQuestCount: number;
  heldTool: HeldToolType;
  heldToolLabel: string;
  mopWetness: number;
  heldTrayText: string | null;
  kitchenSlip?: KitchenSlipSummary | null;
  subtitle: DialogueLine | null;
  activeDialogue: ActiveDialogueUI | null;
  dialogueLineSeq: number;
  dialogueTextRevealed: boolean;
  horrorTension: number;
  powerOutage: boolean;
  starterTip: string | null;
  toastMessage: string | null;
  narrative: NarrativeState;
}
