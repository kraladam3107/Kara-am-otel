import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

import {
  ActiveDialogueUI,
  ActiveKnockModal,
  ActiveRepairModal,
  EndingSummary,
  FoodOrder,
  GameScreenState,
  GameSettings,
  GuestId,
  HeldToolType,
  HudSnapshot,
  InventoryItem,
  PmsState,
  QuestData,
  RepairPuzzleId,
  SaveData,
} from '../../types/game';
import { DIALOGUES, DIALOGUE_TREES } from '../../data/dialogues';
import { DOCUMENTS_DATA } from '../../data/items';
import { SoundEngine } from '../audio/SoundEngine';
import { NPCManager } from '../characters/NPCManager';
import { EsrefAI } from '../enemy/EsrefAI';
import { ShadowEntity } from '../enemy/ShadowEntity';
import { InteractionSystem } from '../interaction/InteractionSystem';
import { InventorySystem } from '../inventory/InventorySystem';
import { LightingSystem } from '../lighting/LightingSystem';
import { DialogueManager } from '../narrative/DialogueManager';
import { NarrativeSystem } from '../narrative/NarrativeSystem';
import { CollisionSystem } from '../physics/CollisionSystem';
import { HeldToolSystem } from '../player/HeldToolSystem';
import { PlayerController } from '../player/PlayerController';
import { QuestManager } from '../quests/QuestManager';
import { SaveManager } from '../save/SaveManager';
import {
  DISH_OPTIONS,
  DRINK_OPTIONS,
  HotelWorkSystem,
  PMS_RECORD_GUEST_MAP,
} from '../work/HotelWorkSystem';
import { buildKaraCamHotel, BuiltHotelWorld, DoorController } from '../world/HotelBuilder';
import { createHotelTextures, HotelTextureLibrary } from '../world/Textures';
import { WeatherSystem } from '../world/WeatherSystem';
import { OpeningSequence } from '../../scenes/OpeningSequence';

const PSXPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uBrightness: { value: 1.08 },
    uTension: { value: 0 },
    uScanlines: { value: 0.05 },
    uMenuMode: { value: 1.0 },
    uResolution: { value: new THREE.Vector2(960, 540) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uBrightness;
    uniform float uTension;
    uniform float uScanlines;
    uniform float uMenuMode;
    uniform vec2 uResolution;
    varying vec2 vUv;

    float bayer4(vec2 pos) {
      int x = int(mod(pos.x, 4.0));
      int y = int(mod(pos.y, 4.0));
      int idx = x + y * 4;
      if (idx == 0) return 0.0 / 16.0;
      if (idx == 1) return 8.0 / 16.0;
      if (idx == 2) return 2.0 / 16.0;
      if (idx == 3) return 10.0 / 16.0;
      if (idx == 4) return 12.0 / 16.0;
      if (idx == 5) return 4.0 / 16.0;
      if (idx == 6) return 14.0 / 16.0;
      if (idx == 7) return 6.0 / 16.0;
      if (idx == 8) return 3.0 / 16.0;
      if (idx == 9) return 11.0 / 16.0;
      if (idx == 10) return 1.0 / 16.0;
      if (idx == 11) return 9.0 / 16.0;
      if (idx == 12) return 15.0 / 16.0;
      if (idx == 13) return 7.0 / 16.0;
      if (idx == 14) return 13.0 / 16.0;
      return 5.0 / 16.0;
    }

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv;
      if (uMenuMode > 0.5) {
        // Subtle VHS horizontal tracking tear near random scan bands
        float band = step(0.986, rand(vec2(floor(uv.y * 95.0), floor(uTime * 11.0))));
        uv.x += band * (rand(vec2(uTime, uv.y)) - 0.5) * 0.014;
        // True low-res PS1 340x210 pixel snapping on main menu
        vec2 menuGrid = vec2(340.0, 210.0);
        uv = (floor(uv * menuGrid) + 0.5) / menuGrid;
      }

      vec4 tex = texture2D(tDiffuse, uv);
      vec3 col = tex.rgb * uBrightness * mix(1.0, 1.24, uMenuMode);

      // PS1 4x4 Bayer ordered dithering (stronger raw color quantization in menu)
      vec2 px = uv * mix(uResolution, vec2(340.0, 210.0), uMenuMode);
      float ditherAmt = mix(0.014, 0.032, uMenuMode);
      float quantLevels = mix(48.0, 26.0, uMenuMode);
      float dither = (bayer4(px) - 0.5) * ditherAmt;
      col = floor((col + dither) * quantLevels + 0.5) / quantLevels;

      // Subtle CRT scanline pass
      float scanWave = 0.5 + 0.5 * sin(px.y * 3.14159265);
      float scanStrength = max(uScanlines, uMenuMode * 0.11);
      float scanMask = 1.0 - scanStrength * (1.0 - scanWave);
      col *= scanMask;

      float grainAmp = mix(0.014 + uTension * 0.028, 0.042, uMenuMode);
      float grain = (rand(px + fract(uTime * 17.0)) - 0.5) * grainAmp;
      col += grain;

      float dist = distance(vUv, vec2(0.58, 0.48));
      float vig = smoothstep(mix(1.02, 1.28, uMenuMode), mix(0.28, 0.44, uMenuMode), dist * (0.9 + uTension * 0.22));
      col *= vig;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onOpenDocument: (docId: string) => void;
  onToggleModal: (modal: 'journal' | 'inventory' | 'pause') => void;
  onEndingReached: (summary: EndingSummary) => void;
  onOpenPms: () => void;
  onOpenKitchen: () => void;
  onOpenRepair: (modal: ActiveRepairModal) => void;
  onOpenRoomKnock: (modal: ActiveKnockModal) => void;
}

export class GameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private psxPass: ShaderPass | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;

  private textures: HotelTextureLibrary;
  private collision: CollisionSystem;
  private interaction: InteractionSystem;
  private lighting: LightingSystem;
  private weather: WeatherSystem;
  private sound: SoundEngine;
  private player: PlayerController;
  private heldTool: HeldToolSystem;
  private work: HotelWorkSystem;
  private inventory: InventorySystem;
  private quests: QuestManager;
  private dialogue: DialogueManager;
  private narrative: NarrativeSystem;
  private npcs: NPCManager;
  private esrefAI: EsrefAI;
  private shadowEntity: ShadowEntity;
  private opening: OpeningSequence;
  private hotel: BuiltHotelWorld;

  private screen: GameScreenState = 'menu';
  private settings: GameSettings;
  private callbacks: EngineCallbacks;

  private night = 1;
  private shiftMinutes = 0;
  private flags: Record<string, boolean> = {};
  private phoneRinging = false;
  private toastMessage: string | null = null;
  private toastTimer = 0;
  private hudSyncTimer = 0;
  private horrorTension = 0;
  private menuCamTime = 0;
  private activeDialogue: ActiveDialogueUI | null = null;
  private activeSpeakerGuestId: GuestId | null = null;
  private dialogueLineSeq = 0;
  private dialogueTextRevealed = false;
  private dialogueLineStartedAt = 0;
  private modalOpen = false;
  private caughtByEsref = false;
  private distractionCooldown = 0;
  private cctvTarget: THREE.WebGLRenderTarget | null = null;
  private cctvCamera: THREE.PerspectiveCamera | null = null;
  private cctvBuffer: Uint8Array | null = null;
  private cctvFillLight: THREE.PointLight | null = null;

  constructor(
    container: HTMLElement,
    initialSettings: GameSettings,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.settings = initialSettings;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && initialSettings.renderQuality === 'high',
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = initialSettings.brightness;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );
    this.applyQualitySettings(initialSettings);

    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      72,
      (container.clientWidth || window.innerWidth) /
        (container.clientHeight || window.innerHeight),
      0.1,
      110,
    );
    this.scene.add(this.camera);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.psxPass = new ShaderPass(PSXPostShader);
      this.composer.addPass(this.psxPass);
    }

    this.sound = new SoundEngine(initialSettings);
    this.textures = createHotelTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.collision = new CollisionSystem();
    this.interaction = new InteractionSystem();
    this.lighting = new LightingSystem(this.scene, this.camera, this.isSoftwareGl);
    this.weather = new WeatherSystem(this.scene);
    this.inventory = new InventorySystem();
    this.quests = new QuestManager();
    this.dialogue = new DialogueManager();
    this.narrative = new NarrativeSystem();
    this.opening = new OpeningSequence();
    this.player = new PlayerController(
      this.camera,
      this.renderer.domElement,
      this.collision,
      this.sound,
    );
    this.player.setSensitivity(initialSettings.mouseSensitivity);
    this.shadowEntity = new ShadowEntity(this.scene);

    this.hotel = buildKaraCamHotel(
      this.scene,
      this.textures,
      this.collision,
      this.interaction,
      this.lighting,
      {
        onInteractDoor: (door) => this.handleDoorInteract(door),
        onRingDoorbell: () => {
          this.sound.playSpatialDoorbell(
            this.hotel.doorbellPos,
            this.player.position,
            this.player.yaw,
          );
          this.esrefAI?.emitSound({
            x: this.hotel.doorbellPos.x,
            y: this.hotel.doorbellPos.y,
            z: this.hotel.doorbellPos.z,
            loudness: 13,
            label: 'Ana kapı zili',
          });
        },
        onPickupItem: (id, mesh) => this.handlePickupItem(id, mesh),
        onAnswerPhone: () => this.handleAnswerPhone(),
        onReadDocument: (docId) => this.handleReadDocument(docId),
        onSweepMud: (mudMesh) => this.handleSweepMud(mudMesh),
        onUseBreaker: () => this.handleUseBreaker(),
        onToggleGenerator: () => this.handleToggleGenerator(),
        onSlideSecretShelf: (grp, col) => this.handleSlideSecretShelf(grp, col),
        onPlayTape17: (tapeMesh) => this.handlePlayTape17(tapeMesh),
        onFinishShift: () => this.handleFinishShift(),
        onInspectRoom: (roomId) => this.handleInspectRoom(roomId),
        onInteractCar: () => this.handleInteractCar(),
        onInspectUnmarkedCar: () => this.handleInspectUnmarkedCar(),
        onInspectLedger: () => this.handleInspectLedger(),
        onCheckSwitchboard: () => this.handleCheckSwitchboard(),
        onInspectArchiveBox: () => this.handleInspectArchiveBox(),
        onPickupLastPage: (pageMesh) => this.handlePickupLastPage(pageMesh),
        onOpenPms: () => {
          this.setModalOpen(true);
          this.callbacks.onOpenPms();
        },
        onToggleHide: (spotName, peekPos, peekYaw, spotPos) => {
          if (this.player.isHiding) {
            this.player.exitHiding();
          } else {
            this.player.enterHiding(spotName, peekPos, peekYaw, spotPos);
          }
          this.pushHudSnapshot();
        },
      },
    );

    this.heldTool = new HeldToolSystem(this.camera);
    this.work = new HotelWorkSystem(this.scene, this.interaction, {
      onShowToast: (msg) => this.showToast(msg),
      onCompleteObjective: (objId) => {
        this.completeObjectiveAndNotify(objId);
        if (objId === 'obj_recep_lights') {
          this.flags.obj_recep_lights_done = true;
        }
        if (objId === 'obj_deliver_umidi_tray') {
          this.flags.umidi_order_delivered = true;
          this.npcs.syncFlags(this.flags, this.interaction);
        }
        if (objId === 'obj_take_r101_trash' && this.inventory.hasItem('cop_defter_sayfasi')) {
          this.completeObjectiveAndNotify('obj_night2_clue');
        }
      },
      isObjectiveUnlocked: (objId) => this.quests.isObjectiveUnlocked(objId),
      isObjectiveCompleted: (objId) => this.quests.isObjectiveCompleted(objId),
      isQuestActive: (questId) => this.quests.isQuestActive(questId),
      onAdjustStats: (eff) => this.narrative.applyEffects(eff),
      onGiveItem: (itemId, openDoc) => {
        this.inventory.addItem(itemId);
        if (itemId !== 'temiz_havlu' && itemId !== 'paspas_kova' && itemId !== 'temizlik_bezi' && itemId !== 'yedek_ampul' && itemId !== 'yakit_bidonu') {
          this.narrative.addEvidence(itemId);
        }
        if (itemId === 'eski_personel_karti' || itemId === 'eski_fotograf_2010' || itemId === 'parcalanmis_belge' || itemId === 'memud_kayip_defteri') {
          this.showToast('Önemli bir kanıt bulundu!');
        }
        if (openDoc && DOCUMENTS_DATA[itemId]) {
          this.setModalOpen(true);
          this.callbacks.onOpenDocument(itemId);
        }
      },
      onConsumeItem: (itemId) => this.inventory.removeItem(itemId),
      hasItem: (itemId) => this.inventory.hasItem(itemId),
      onEquipTool: (tool) => {
        this.work.heldTool = tool;
        this.heldTool.setTool(tool);
        this.pushHudSnapshot();
      },
      onTriggerAnim: (kind) => this.heldTool.triggerAction(kind),
      onOpenKitchen: () => {
        this.setModalOpen(true);
        this.callbacks.onOpenKitchen();
      },
      onOpenRepair: (puzzleId, title, contextId) => {
        this.setModalOpen(true);
        this.callbacks.onOpenRepair({ puzzleId, title, contextId });
      },
      onOpenRoomKnock: (order, doorId) => {
        this.setModalOpen(true);
        this.callbacks.onOpenRoomKnock({
          orderId: order.id,
          roomNumber: order.roomNumber,
          guestName: order.guestName,
          doorId,
        });
      },
      onOpenDoorById: (doorId) => {
        const door = this.hotel.doors.get(doorId);
        if (door && !door.locked && !door.isOpen) {
          door.isOpen = true;
          door.targetAngle = -Math.PI * 0.48;
          door.collider.active = false;
          door.handleTiltTimer = 0.35;
          this.sound.playDoorCreak(true);
        }
      },
      onTrayAssembledFromKitchen: (ord) => {
        this.heldTool.setTrayContents(ord.dishName, ord.drinkName);
        this.showToast(`Tepsi hazır! Oda ${ord.roomNumber}’e (${ord.guestName}) götür.`);
        this.pushHudSnapshot();
      },
      onLightingChange: (patch) => {
        if (patch.receptionLights !== undefined) this.lighting.setReceptionLights(patch.receptionLights);
        if (patch.corridorBulbFixed !== undefined) this.lighting.setCorridorBulbFixed(patch.corridorBulbFixed);
        if (patch.emergencyLights !== undefined) this.lighting.setEmergencyLights(patch.emergencyLights);
      },
      onTriggerHorror: (eventId) => {
        this.narrative.adjustFear(8);
        if (eventId === 'forest_watcher' || eventId === 'corridor_shadow') {
          this.sound.playCreepySfx();
        }
      },
      playSound: (kind) => {
        if (kind === 'sweep') this.sound.playSweep();
        else if (kind === 'mop') this.sound.playMopSquish();
        else if (kind === 'wipe') this.sound.playWipeSqueak();
        else if (kind === 'trash') this.sound.playTrashRustle();
        else if (kind === 'knock') this.sound.playDoorKnock();
        else if (kind === 'cook') this.sound.playCookPrep();
        else if (kind === 'washer') this.sound.playWasherHum();
        else if (kind === 'water') this.sound.playWaterSplash();
        else if (kind === 'repair') this.sound.playRepairSuccess();
        else if (kind === 'switch') this.sound.playSwitchClick(true);
        else if (kind === 'switch_off') this.sound.playSwitchClick(false);
        else if (kind === 'pickup') this.sound.playPickup();
        else if (kind === 'locked') this.sound.playActionBlocked();
        else if (kind === 'chop') this.sound.playChop();
        else if (kind === 'pour') this.sound.playPourLiquid();
        else if (kind === 'kettle_boil') this.sound.playKettleBoil();
        else if (kind === 'toaster') this.sound.playToasterDone();
        else if (kind === 'plate') this.sound.playPlateClink();
        else if (kind === 'fridge_open') this.sound.playFridgeDoor(true);
        else if (kind === 'fridge_close') this.sound.playFridgeDoor(false);

        if (kind === 'knock' || kind === 'washer' || kind === 'repair' || kind === 'trash') {
          this.esrefAI?.emitSound({
            x: this.player.position.x,
            y: this.player.position.y,
            z: this.player.position.z,
            loudness: kind === 'knock' ? 11 : 9,
            label: 'Otel işi sesi',
          });
        }
      },
    });

    this.npcs = new NPCManager(this.scene, this.interaction, (guestId) =>
      this.handleTalkToGuest(guestId),
    );
    const esrefActor = this.npcs.getActor('esref');
    if (!esrefActor) {
      throw new Error('Esref actor missing from NPCManager');
    }
    this.esrefAI = new EsrefAI(
      esrefActor,
      this.collision,
      this.lighting,
      this.sound,
      this.hotel.doors,
    );
    this.player.setSoundEventCallback((ev) => this.esrefAI.emitSound(ev));

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onGlobalKeyDown);
    window.addEventListener('pointerdown', this.onFirstGesture, { passive: true });
    window.addEventListener('keydown', this.onFirstGesture, { passive: true });
    this.renderer.domElement.addEventListener('click', this.onCanvasClick);

    this.pushHudSnapshot();
    this.startLoop();
  }

  private onFirstGesture = () => {
    this.sound.init();
    if (this.screen === 'menu') {
      this.sound.setMenuMusicWanted(true);
    }
  };

  private onCanvasClick = (e: MouseEvent) => {
    this.sound.init();
    if (this.screen === 'playing' && !this.activeDialogue) {
      if (this.player.pointerLocked && e.button === 0) {
        const target = this.interaction.update(this.camera);
        this.work.tryLeftClickSwing(target?.id);
      } else {
        this.player.lockPointer();
      }
    }
  };

  private onGlobalKeyDown = (e: KeyboardEvent) => {
    if (this.activeDialogue && this.screen === 'playing') {
      const choices = this.activeDialogue.node.choices;
      if (!this.dialogueTextRevealed && (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.advanceDialogue();
        return;
      }
      if (choices && choices.length > 0) {
        if (e.code === 'Digit1' && choices[0]) {
          this.selectDialogueChoice(choices[0].id);
        } else if (e.code === 'Digit2' && choices[1]) {
          this.selectDialogueChoice(choices[1].id);
        } else if (e.code === 'Digit3' && choices[2]) {
          this.selectDialogueChoice(choices[2].id);
        }
      } else if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.advanceDialogue();
      }
      return;
    }

    if (this.modalOpen || this.caughtByEsref) {
      return;
    }

    const currentSub = this.dialogue.getCurrent();
    if (
      currentSub &&
      (this.screen === 'opening' || this.screen === 'playing') &&
      (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') &&
      !e.repeat
    ) {
      e.preventDefault();
      this.advanceSubtitleDialogue();
      return;
    }

    if (this.screen === 'playing') {
      if (e.code === 'KeyE' && !e.repeat) {
        if (this.player.isHiding) {
          this.player.exitHiding();
          this.pushHudSnapshot();
        } else {
          this.interaction.triggerInteract();
        }
      } else if (e.code === 'KeyQ' && !e.repeat && !this.player.isHiding) {
        if (this.distractionCooldown <= 0) {
          this.distractionCooldown = 3.0;
          this.sound.playDistractionClatter();
          this.esrefAI.emitSound({
            x: this.player.position.x,
            y: this.player.position.y,
            z: this.player.position.z,
            loudness: 20,
            label: 'Metal anahtar şıngırtısı',
          });
          this.showToast('Dikkat dağıtıcı ses çıkardın!');
        }
      } else if (e.code === 'Digit1' && !e.repeat) {
        this.equipFromShortcut('broom', 'supurge');
      } else if (e.code === 'Digit2' && !e.repeat) {
        this.equipFromShortcut('mop', 'paspas_kova');
      } else if (e.code === 'Digit3' && !e.repeat) {
        this.equipFromShortcut('cloth', 'temizlik_bezi');
      } else if (e.code === 'KeyG' && !e.repeat) {
        if (this.work.handleDropHeldKitchenTool()) {
          this.pushHudSnapshot();
        } else if (this.work.heldTool === 'trash_bag' || this.work.heldTool === 'food_tray') {
          this.showToast('Elindeki poşet veya tepsiyi ilgili noktaya teslim etmelisin.');
        } else {
          if (
            this.work.heldTool === 'broom' &&
            !this.flags.broomShadowSeen &&
            (this.player.currentArea === 'Depo' ||
              this.player.currentArea === 'Çamaşır Odası' ||
              this.player.currentArea === 'Birinci Kat Koridoru')
          ) {
            this.flags.broomShadowSeen = true;
            this.work.triggerCorridorShadowNearStorage();
          }
          this.work.heldTool = 'none';
          this.heldTool.setTool('none');
        }
      } else if (e.code === 'Tab') {
        e.preventDefault();
        this.player.unlockPointer();
        this.callbacks.onToggleModal('journal');
      } else if (e.code === 'KeyI' && !e.repeat) {
        this.player.unlockPointer();
        this.callbacks.onToggleModal('inventory');
      } else if (e.code === 'Escape' && !e.repeat) {
        this.setPaused(true);
        this.callbacks.onToggleModal('pause');
      }
    } else if (this.screen === 'paused' && e.code === 'Escape' && !e.repeat) {
      this.setPaused(false);
      this.callbacks.onToggleModal('pause');
    }
  };

  private equipFromShortcut(tool: HeldToolType, requiredItemId: string): void {
    if (!this.inventory.hasItem(requiredItemId)) {
      this.showToast('Bu ekipmanı henüz almadın.');
      return;
    }
    this.work.heldTool = tool;
    this.heldTool.setTool(tool);
    this.sound.playPickup();
  }

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
    this.applyQualitySettings(this.settings);
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private onContextRestored = (): void => {
    this.applyQualitySettings(this.settings);
  };

  public playMenuMove(): void {
    this.sound.playMenuMove();
  }

  public playMenuConfirm(): void {
    this.sound.playUiClick();
  }

  public applySettings(newSettings: GameSettings): void {
    this.settings = newSettings;
    this.sound.applyVolumes(newSettings);
    this.player.setSensitivity(newSettings.mouseSensitivity);
    this.renderer.toneMappingExposure = Math.max(1.06, newSettings.brightness * 1.08);
    if (this.psxPass) {
      this.psxPass.uniforms.uBrightness.value = Math.max(1.04, newSettings.brightness * 1.06);
    }
    this.applyQualitySettings(newSettings);
  }

  private applyQualitySettings(settings: GameSettings): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    let ratio = 1;
    if (!this.isSoftwareGl) {
      ratio =
        settings.renderQuality === 'ps1'
          ? 0.7
          : settings.renderQuality === 'retro'
            ? 0.9
            : Math.min(window.devicePixelRatio, 2);
    }
    this.renderer.setPixelRatio(ratio);
    if (this.composer) {
      this.composer.setPixelRatio(ratio);
      this.composer.setSize(w, h);
    }
    if (this.psxPass) {
      const resScale =
        settings.renderQuality === 'ps1'
          ? 0.68
          : settings.renderQuality === 'retro'
            ? 0.88
            : 1.0;
      this.psxPass.uniforms.uScanlines.value =
        settings.renderQuality === 'ps1'
          ? 0.055
          : settings.renderQuality === 'retro'
            ? 0.022
            : 0.0;
      this.psxPass.uniforms.uResolution.value.set(
        Math.max(480, Math.floor(w * resScale)),
        Math.max(270, Math.floor(h * resScale)),
      );
    }
  }

  // =========================================================================
  // GAME FLOW: NEW GAME / CONTINUE / NIGHT PROGRESSION / SAVE
  // =========================================================================
  public startNewGame(): void {
    this.sound.init();
    this.sound.stopMenuMusic();
    this.sound.stopDialogueVoice();
    this.sound.playUiClick();
    this.night = 1;
    this.shiftMinutes = 5; // 21:05
    this.flags = {};
    this.phoneRinging = false;
    this.activeDialogue = null;
    this.modalOpen = false;
    this.caughtByEsref = false;
    this.narrative.reset();
    this.inventory.reset(['el_feneri', 'kadir_kaseti', 'anahtar_17']);
    this.quests.reset(1);
    this.lighting.setNorthPower(false);
    this.lighting.setReceptionLights(false);
    this.lighting.setCorridorBulbFixed(false);
    this.lighting.setEmergencyLights(false);
    this.resetWorldObjects();
    this.work.resetAll();
    this.heldTool.setTool('none', true);
    this.configureNightWorldState();

    this.screen = 'opening';
    this.opening.start(this.player, this.dialogue);
    if (DIALOGUES.opening_arrival[0]) {
      this.beginLineTyping(
        DIALOGUES.opening_arrival[0].speaker,
        DIALOGUES.opening_arrival[0].text,
      );
    }
    this.player.lockPointer();
    this.pushHudSnapshot();
  }

  public continueGame(): boolean {
    const save = SaveManager.load();
    if (!save) return false;
    this.sound.init();
    this.sound.stopMenuMusic();
    this.sound.stopDialogueVoice();
    this.sound.playUiClick();
    this.night = save.night;
    this.shiftMinutes = save.shiftMinutes ?? (this.night === 1 ? 5 : 10);
    this.phoneRinging = Boolean(save.phoneRinging);
    this.flags = { ...save.flags };
    this.activeDialogue = null;
    this.activeSpeakerGuestId = null;
    this.modalOpen = false;
    this.caughtByEsref = false;
    this.narrative.load(save.narrative);
    this.inventory.reset(save.inventoryIds);
    this.quests.loadCompletedObjectives(save.completedObjectives, save.night);
    this.resetWorldObjects();
    this.work.resetAll();
    this.work.configureForNight(this.night);
    if (save.workState) {
      this.work.importState(save.workState);
      this.heldTool.setTool(save.workState.heldTool ?? 'none', true);
    }

    if (this.flags.mudSwept) {
      this.hotel.mudMesh.visible = false;
    }
    if (this.flags.has_last_page) {
      this.hotel.lastPageMesh.visible = false;
    }
    if (this.flags.northPowerOn) {
      this.lighting.setNorthPower(true);
    }
    if (this.flags.secretShelfOpened) {
      this.hotel.secretShelf.opened = true;
      this.hotel.secretShelf.collider.active = false;
      this.hotel.secretShelf.group.position.x = -6.9;
    }

    this.configureNightWorldState(true);
    for (const id of save.unlockedDoors) {
      const d = this.hotel.doors.get(id);
      if (d) d.locked = false;
    }
    for (const itemId of save.inventoryIds) {
      const m = this.hotel.pickupMeshes.get(itemId);
      if (m) m.visible = false;
    }
    if (save.npcStates && save.npcStates.length > 0) {
      this.npcs.importStates(save.npcStates, this.interaction);
      if (save.schedulerState) {
        this.npcs.importSchedulerState(save.schedulerState);
      }
      this.npcs.syncFlags(this.flags, this.interaction);
    }

    this.player.setPose(save.playerPosition, save.playerYaw);
    this.player.inputEnabled = true;
    this.screen = 'playing';
    this.player.lockPointer();
    this.showToast(`Gece ${this.night} kaydı yüklendi.`);
    this.pushHudSnapshot();
    return true;
  }

  public startNextNight(): void {
    this.night = Math.min(5, this.night + 1);
    this.narrative.setNight(this.night);
    this.shiftMinutes = 10; // 21:10
    this.phoneRinging = false;
    this.activeDialogue = null;
    this.activeSpeakerGuestId = null;
    this.flags.frontDoorLatchedThisNight = false;
    this.quests.reset(this.night);
    this.work.configureForNight(this.night);
    this.configureNightWorldState(false);

    this.player.setPose([9.5, 0, 3.0], Math.PI / 2);
    this.player.inputEnabled = true;
    this.screen = 'playing';

    if (this.night === 2) this.enqueueSubtitleLines(DIALOGUES.night2_start, true);
    if (this.night === 3) this.enqueueSubtitleLines(DIALOGUES.night3_start, true);
    if (this.night === 4) this.enqueueSubtitleLines(DIALOGUES.night4_start, true);
    if (this.night === 5) this.enqueueSubtitleLines(DIALOGUES.night5_start, true);

    this.player.lockPointer();
    this.saveCurrentGame();
    this.pushHudSnapshot();
  }

  private configureNightWorldState(isResume = false): void {
    // Night 2+ unmarked car in Otopark
    const showUnmarked = this.night === 2;
    this.hotel.unmarkedCar.visible = showUnmarked;
    this.hotel.unmarkedCarCollider.active = showUnmarked;
    const carInt = this.interaction.getById('unmarked_car_int');
    if (carInt) carInt.enabled = showUnmarked;

    // Night 3 blackout initially until restored, Night 5 storm blackout until generator restored
    if (this.night === 3) {
      const out = !this.flags.night3_power_restored;
      this.lighting.setNorthPower(!out);
      this.work.setPowerOutage(out);
    } else if (this.night === 5) {
      const out = !this.flags.night5_power_restored;
      this.lighting.setNorthPower(!out);
      this.work.setPowerOutage(out);
    } else {
      this.work.setPowerOutage(false);
    }

    // Engage front door night-latch when starting Nights 2-4 indoors
    if (!isResume) {
      const frontDoor = this.hotel.doors.get('front_door');
      if (frontDoor) {
        const shouldLatch = this.night >= 2 && this.night <= 4;
        frontDoor.locked = shouldLatch;
        frontDoor.isOpen = false;
        frontDoor.targetAngle = 0;
        frontDoor.currentAngle = 0;
        frontDoor.collider.active = true;
      }
    }

    this.npcs.configureForNight(this.night, this.flags, this.interaction);
    this.npcs.syncFlags(this.flags, this.interaction);
    this.esrefAI.configureForNight(this.night, this.flags);
  }

  public retryFromCatch(): void {
    if (!this.caughtByEsref) return;
    this.caughtByEsref = false;
    this.player.setPose([9.5, 0, 3.0], Math.PI / 2);
    this.esrefAI.setPosition(0.5, 0, -18.5, 0);
    this.esrefAI.triggerRetreat();
    this.player.inputEnabled = this.screen === 'playing' && !this.modalOpen && !this.activeDialogue;
    if (this.player.inputEnabled) {
      this.player.lockPointer();
    }
    this.showToast('Resepsiyon arkasına sığındın. Dikkatli ol.');
    this.pushHudSnapshot();
  }

  public saveCurrentGame(silent = false): boolean {
    const unlockedDoors: string[] = [];
    this.hotel.doors.forEach((d, id) => {
      if (!d.locked) unlockedDoors.push(id);
    });
    const data: SaveData = {
      version: 6,
      night: this.night,
      hotelHour: this.formatHour(),
      shiftMinutes: this.shiftMinutes,
      phoneRinging: this.phoneRinging,
      playerPosition: [
        this.player.position.x,
        this.player.position.y,
        this.player.position.z,
      ],
      playerYaw: this.player.yaw,
      inventoryIds: this.inventory.getItemIds(),
      completedObjectives: this.quests.getCompletedObjectiveIds(),
      unlockedDoors,
      flags: { ...this.flags },
      narrative: this.narrative.getState(),
      workState: this.work.exportState(),
      npcStates: this.npcs.exportStates(),
      schedulerState: this.npcs.getSchedulerState(),
      timestamp: Date.now(),
    };
    const ok = SaveManager.save(data);
    if (!silent) {
      this.showToast(ok ? 'Oyun kaydedildi.' : 'Kayıt başarısız.');
    }
    return ok;
  }

  public setPaused(paused: boolean): void {
    if (
      this.screen === 'menu' ||
      this.screen === 'nightComplete' ||
      this.screen === 'ending'
    ) {
      return;
    }
    if (paused) {
      const wasPaused = this.screen === 'paused';
      this.screen = 'paused';
      this.player.inputEnabled = false;
      this.player.clearKeys();
      this.player.unlockPointer();
      this.sound.stopPhoneRing();
      this.sound.stopDialogueVoice();
      if (!wasPaused) {
        this.sound.playPauseMenuOpen();
      }
    } else {
      this.sound.stopPauseMenuAudio();
      this.screen = 'playing';
      this.player.inputEnabled = !this.activeDialogue;
      if (!this.activeDialogue) this.player.lockPointer();
    }
    this.pushHudSnapshot();
  }

  public returnToMenu(): void {
    this.opening.cancel();
    this.dialogue.clear();
    this.activeDialogue = null;
    this.modalOpen = false;
    this.sound.stopPhoneRing();
    this.sound.stopDialogueVoice();
    this.sound.stopPauseMenuAudio();
    this.sound.setMenuMusicWanted(true);
    this.player.inputEnabled = false;
    this.player.clearKeys();
    this.player.unlockPointer();
    this.screen = 'menu';
    this.pushHudSnapshot();
  }

  public getQuests(): QuestData[] {
    return this.quests.getAllQuests().map((q) => this.formatQuestDynamic(q));
  }

  public getKnownGuestIds(): GuestId[] {
    const all: GuestId[] = [
      'emre',
      'esref',
      'berk',
      'arapkavuncu',
      'musa',
      'muyitdin',
      'umidi',
      'memud',
      'adav',
    ];
    return all.filter((id) => this.isGuestKnown(id));
  }

  public getInventory(): InventoryItem[] {
    return this.inventory.getItems();
  }

  public setModalOpen(isOpen: boolean): void {
    this.modalOpen = isOpen;
    this.player.inputEnabled = !isOpen && !this.activeDialogue && this.screen === 'playing';
    if (isOpen) {
      this.player.clearKeys();
      this.player.unlockPointer();
    } else if (this.screen === 'playing' && !this.activeDialogue) {
      this.player.lockPointer();
    }
  }

  private resetWorldObjects(): void {
    this.hotel.doors.forEach((d) => {
      d.isOpen = false;
      d.targetAngle = 0;
      d.currentAngle = 0;
      d.collider.active = true;
      if (d.requiredKey && d.requiredKey !== 'imkansiz_anahtar') {
        d.locked = true;
      }
    });
    this.hotel.pickupMeshes.forEach((m) => {
      m.visible = true;
    });
    this.hotel.mudMesh.visible = true;
    const mudInt = this.interaction.getById('sweep_lobby_mud');
    if (mudInt) mudInt.enabled = true;
    this.hotel.lastPageMesh.visible = true;
    this.hotel.secretShelf.opened = false;
    this.hotel.secretShelf.collider.active = true;
    this.hotel.secretShelf.group.position.x = -9.0;
  }

  // =========================================================================
  // SUBTITLE & INTERACTIVE BRANCHING DIALOGUE SYSTEM
  // =========================================================================
  private beginLineTyping(speaker: string, text: string): void {
    this.dialogueLineSeq += 1;
    this.dialogueTextRevealed = false;
    this.dialogueLineStartedAt = performance.now();
    this.sound.playCharacterVoiceCue(speaker, text.length);
  }

  public completeDialogueTyping(): void {
    if (this.dialogueTextRevealed) return;
    this.dialogueTextRevealed = true;
    this.sound.stopDialogueVoice();
    this.pushHudSnapshot();
  }

  private enqueueSubtitleLines(lines: (typeof DIALOGUES)['opening_arrival'], interrupt = false): void {
    const first = this.dialogue.enqueue(lines, interrupt);
    if (first && !this.activeDialogue) {
      this.beginLineTyping(first.speaker, first.text);
    }
    this.pushHudSnapshot();
  }

  public playAudioRecordingDoc(docId: string): void {
    const doc = DOCUMENTS_DATA[docId];
    if (!doc) return;

    const lines = doc.body.map((raw) => {
      const trimmed = raw.trim();
      const colonIdx = trimmed.indexOf(':');
      if (!trimmed.startsWith('[') && colonIdx > 0 && colonIdx < 32) {
        const subSpeaker = trimmed.slice(0, colonIdx).trim();
        const bodyText = trimmed.slice(colonIdx + 1).trim();
        return {
          speaker: `${doc.title} · ${subSpeaker}`,
          text: bodyText,
          duration: Math.max(3.6, Math.min(6.5, bodyText.length * 0.055)),
          tone: 'radio' as const,
        };
      }
      return {
        speaker: doc.subtitle ? `${doc.title} (${doc.subtitle})` : doc.title,
        text: trimmed,
        duration: Math.max(3.4, Math.min(6.2, trimmed.length * 0.055)),
        tone: 'radio' as const,
      };
    });

    this.sound.playPickup();
    this.setModalOpen(false);
    this.enqueueSubtitleLines(lines, true);
  }

  public advanceSubtitleDialogue(): void {
    if (!this.dialogue.getCurrent()) return;
    if (!this.dialogueTextRevealed && performance.now() - this.dialogueLineStartedAt > 110) {
      this.dialogueTextRevealed = true;
      this.sound.stopDialogueVoice();
      this.pushHudSnapshot();
      return;
    }
    this.sound.stopDialogueVoice();
    const next = this.dialogue.advance();
    if (next) {
      this.beginLineTyping(next.speaker, next.text);
    } else {
      this.dialogueTextRevealed = false;
      this.sound.playUiClick();
    }
    this.pushHudSnapshot();
  }

  private startDialogueTree(treeId: string, speakerGuestId?: GuestId): void {
    const tree = DIALOGUE_TREES[treeId];
    if (!tree) return;
    const startNode = tree.nodes[tree.startNodeId];
    if (!startNode) return;

    this.activeSpeakerGuestId = speakerGuestId ?? null;
    if (this.activeSpeakerGuestId) {
      this.npcs.enterTalkingState(this.activeSpeakerGuestId);
    }

    this.activeDialogue = { treeId, node: startNode };
    this.player.inputEnabled = false;
    this.player.clearKeys();
    this.player.unlockPointer();
    this.applyDialogueNodeEffects(startNode);
    this.pushHudSnapshot();
  }

  public selectDialogueChoice(choiceId: string): void {
    if (!this.activeDialogue) return;
    const { treeId, node } = this.activeDialogue;
    const choice = node.choices?.find((c) => c.id === choiceId);
    if (!choice) return;

    this.sound.stopDialogueVoice();
    this.narrative.applyEffects(choice.effects);
    if (choice.addEvidence) {
      this.inventory.addItem(choice.addEvidence);
      this.narrative.addEvidence(choice.addEvidence);
    }
    if (choice.setFlag) {
      this.flags[choice.setFlag] = true;
    }
    if (choice.completeObjective) {
      this.completeObjectiveAndNotify(choice.completeObjective);
    }
    if (choice.completeFoodOrder && this.activeSpeakerGuestId) {
      this.deliverFoodTrayInDialogue(this.activeSpeakerGuestId);
    }
    if (choice.triggerEndingCheck) {
      this.sound.playUiClick();
      this.activeDialogue = null;
      this.activeSpeakerGuestId = null;
      this.triggerFinalEnding(choice.triggerEndingCheck);
      return;
    }

    const tree = DIALOGUE_TREES[treeId];
    if (choice.nextNodeId && tree.nodes[choice.nextNodeId]) {
      const nextNode = tree.nodes[choice.nextNodeId];
      this.activeDialogue = { treeId, node: nextNode };
      this.applyDialogueNodeEffects(nextNode);
    } else {
      this.sound.playUiClick();
      this.closeActiveDialogue();
    }
    this.pushHudSnapshot();
  }

  private deliverFoodTrayInDialogue(guestId: GuestId): void {
    if (this.work.heldTool !== 'food_tray' || !this.work.trayOrderId) return;
    const order = this.work.orders.find((o) => o.id === this.work.trayOrderId);
    if (!order || order.guestId !== guestId) return;
    this.work.completeOrderDelivery(order);
  }

  public advanceDialogue(): void {
    if (!this.activeDialogue) return;
    const { treeId, node } = this.activeDialogue;
    if (!this.dialogueTextRevealed && performance.now() - this.dialogueLineStartedAt > 110) {
      this.dialogueTextRevealed = true;
      this.sound.stopDialogueVoice();
      this.pushHudSnapshot();
      return;
    }
    if (node.choices && node.choices.length > 0) return;
    this.sound.stopDialogueVoice();
    const tree = DIALOGUE_TREES[treeId];
    if (node.nextNodeId && tree.nodes[node.nextNodeId]) {
      const nextNode = tree.nodes[node.nextNodeId];
      this.activeDialogue = { treeId, node: nextNode };
      this.applyDialogueNodeEffects(nextNode);
    } else {
      this.sound.playUiClick();
      this.closeActiveDialogue();
    }
    this.pushHudSnapshot();
  }

  private applyDialogueNodeEffects(node: ActiveDialogueUI['node']): void {
    this.beginLineTyping(node.speaker, node.text);
    if (node.onEnterFlag) this.flags[node.onEnterFlag] = true;
    if (node.onEnterEvidence) {
      this.narrative.addEvidence(node.onEnterEvidence);
      if (this.inventory.addItem(node.onEnterEvidence)) {
        this.sound.playPickup();
        const item = this.inventory.getItems().find((i) => i.id === node.onEnterEvidence);
        if (item) {
          this.showToast(`${item.name} envantere eklendi.`);
        }
      }
    }
    if (node.onEnterObjective) this.completeObjectiveAndNotify(node.onEnterObjective);
    if (node.onEnterDoc) {
      this.handleReadDocument(node.onEnterDoc);
    }
  }

  private completeObjectiveAndNotify(objectiveId: string): boolean {
    const changed = this.quests.completeObjective(objectiveId);
    if (changed) {
      this.npcs.notifyObjectiveCompleted(objectiveId);
    }
    return changed;
  }

  private syncPmsCheckInForGuest(guestId: GuestId): void {
    const actor = this.npcs.getActor(guestId);
    if (!actor || actor.checkedIn || actor.checkedOut) return;
    const recEntry = Object.entries(PMS_RECORD_GUEST_MAP).find(
      ([, gId]) => gId === guestId,
    );
    if (recEntry) {
      const rec = this.work.pms.records.find((r) => r.id === recEntry[0]);
      if (rec && rec.status === 'bekleniyor') {
        rec.status = 'konaklıyor';
        rec.keyIssued = true;
        rec.checkIn = this.formatHour();
      }
      this.npcs.grantRoomKey(guestId, rec?.roomNumber);
    } else {
      this.npcs.grantRoomKey(guestId);
    }
  }

  private closeActiveDialogue(): void {
    this.sound.stopDialogueVoice();
    this.activeDialogue = null;
    this.player.inputEnabled = this.screen === 'playing';
    if (this.screen === 'playing') {
      this.player.lockPointer();
    }

    // Grant room keys & walk guests to rooms on check-in dialogue completion (Emre waits for PMS check-in!)
    if (this.flags.checkedin_berk) this.syncPmsCheckInForGuest('berk');
    if (this.flags.checkedin_esref && this.night === 1) this.syncPmsCheckInForGuest('esref');
    if (this.flags.talked_arapkavuncu) this.syncPmsCheckInForGuest('arapkavuncu');
    if (this.flags.talked_musa) this.syncPmsCheckInForGuest('musa');
    if (this.flags.talked_muyitdin) this.syncPmsCheckInForGuest('muyitdin');
    if (this.flags.talked_umidi) this.syncPmsCheckInForGuest('umidi');
    if (this.flags.talked_memud) this.syncPmsCheckInForGuest('memud');
    if (this.flags.talked_adav_1) this.syncPmsCheckInForGuest('adav');

    if (this.night === 1) {
      if (this.flags.checkedin_emre) {
        this.completeObjectiveAndNotify('obj_night1_checkin');
      }
      if (this.flags.checkedin_berk) {
        this.completeObjectiveAndNotify('obj_talk_berk_n1');
      }
      if (this.flags.checkedin_esref) {
        this.completeObjectiveAndNotify('obj_talk_esref_n1');
      }
    }
    if (this.night === 2) {
      if (this.flags.talked_arapkavuncu) {
        this.completeObjectiveAndNotify('obj_talk_arapkavuncu_n2');
      }
      if (this.flags.talked_musa) {
        this.completeObjectiveAndNotify('obj_night2_guests');
      }
      if (
        this.quests.isObjectiveCompleted('obj_take_r101_trash') &&
        this.inventory.hasItem('cop_defter_sayfasi')
      ) {
        this.completeObjectiveAndNotify('obj_night2_clue');
      }
    }
    if (this.night === 3) {
      if (this.flags.talked_muyitdin) {
        this.completeObjectiveAndNotify('obj_talk_muyitdin_n3');
      }
      if (this.flags.talked_umidi) {
        this.completeObjectiveAndNotify('obj_night3_talk');
      }
    }
    if (this.night === 4) {
      if (this.flags.talked_memud) {
        this.completeObjectiveAndNotify('obj_talk_memud_n4');
      }
      if (this.flags.talked_adav_1) {
        this.completeObjectiveAndNotify('obj_night4_guests');
      }
    }

    if (this.activeSpeakerGuestId) {
      this.npcs.exitTalkingState(this.activeSpeakerGuestId);
      this.activeSpeakerGuestId = null;
    }
    this.npcs.syncFlags(this.flags, this.interaction);

    const queuedSub = this.dialogue.getCurrent();
    if (queuedSub) {
      this.beginLineTyping(queuedSub.speaker, queuedSub.text);
    }
  }

  private handleTalkToGuest(guestId: GuestId): void {
    const actor = this.npcs.getActor(guestId);
    if (
      actor &&
      actor.state === 'OutsideHotel' &&
      this.hotel.doors.get('front_door')?.locked
    ) {
      this.showToast(`${actor.name} dışarıda bekliyor — önce ana giriş kapısının kilidini açıp kapıyı aç.`);
      return;
    }

    if (this.work.heldTool === 'food_tray' && this.work.trayOrderId) {
      const order = this.work.orders.find((o) => o.id === this.work.trayOrderId);
      if (order) {
        if (order.guestId === guestId) {
          const foodTreeMap: Partial<Record<GuestId, string>> = {
            berk: 'berk_n1_food',
            arapkavuncu: 'arap_n2_food',
            umidi: 'umidi_n3_food',
            adav: 'adav_n4_food',
          };
          const treeId = foodTreeMap[guestId];
          if (treeId) {
            this.startDialogueTree(treeId, guestId);
          } else {
            this.work.completeOrderDelivery(order);
            this.pushHudSnapshot();
          }
          return;
        }
        this.showToast(`Elindeki tepsi Oda ${order.roomNumber} (${order.guestName}) için hazırlanmış.`);
        return;
      }
    }

    if (this.night === 1) {
      if (guestId === 'emre') {
        if (!this.flags.checkedin_emre) {
          this.startDialogueTree('emre_n1', 'emre');
        } else if (
          !this.flags.talked_emre_hall_n1 &&
          (this.shiftMinutes >= 55 || this.flags.checkedin_berk || this.flags.checkedin_esref)
        ) {
          this.flags.talked_emre_hall_n1 = true;
          this.startDialogueTree('emre_n1_hall', 'emre');
        } else {
          this.enqueueSubtitleLines(
            [
              {
                speaker: 'Emre',
                text: 'Anahtarımı aldım Semih, 101 numarada eşyalarımı yerleştiriyorum. İyi nöbetler.',
                duration: 3.4,
              },
            ],
            true,
          );
        }
      } else if (guestId === 'berk') {
        if (!this.flags.checkedin_berk) {
          this.startDialogueTree('berk_n1', 'berk');
        } else if (!this.flags.talked_berk_tape_n1) {
          this.flags.talked_berk_tape_n1 = true;
          this.startDialogueTree('berk_n1_tape', 'berk');
        } else {
          this.enqueueSubtitleLines(
            [
              {
                speaker: 'Berk',
                text: 'Kaset meselesini aramızda tut Semih. Yukarıda 201’deyim.',
                duration: 3.4,
              },
            ],
            true,
          );
        }
      } else if (guestId === 'esref') {
        if (!this.flags.checkedin_esref) {
          this.startDialogueTree('esref_n1', 'esref');
        } else {
          this.enqueueSubtitleLines(
            [
              {
                speaker: 'Eşref',
                text: 'İşine bak evlat, fırtına daha yeni başlıyor.',
                duration: 3.4,
              },
            ],
            true,
          );
        }
      }
    } else if (this.night === 2) {
      if (guestId === 'arapkavuncu') {
        if (!this.flags.talked_arapkavuncu) {
          this.startDialogueTree('arapkavuncu_n2', 'arapkavuncu');
        } else {
          this.enqueueSubtitleLines(
            [{ speaker: 'ArapKavuncu', text: 'Dışarıdaki plakasız arabaya dikkat et yeğenim.', duration: 3.3 }],
            true,
          );
        }
      } else if (guestId === 'musa') {
        if (!this.flags.talked_musa) {
          this.startDialogueTree('musa_n2', 'musa');
        } else {
          this.enqueueSubtitleLines(
            [{ speaker: 'Musa', text: 'O paslı yedek anahtarı kaybetme, 101’de dinleniyorum.', duration: 3.3 }],
            true,
          );
        }
      } else if (guestId === 'esref') {
        this.enqueueSubtitleLines([
          {
            speaker: 'Eşref',
            text: 'Kuzey kanadı nem kokuyor evlat. Bu saatte buralarda dolaşma.',
            duration: 3.8,
          },
        ], true);
      }
    } else if (this.night === 3) {
      if (guestId === 'muyitdin') {
        if (!this.flags.talked_muyitdin) {
          this.startDialogueTree('muyitdin_n3', 'muyitdin');
        } else {
          this.enqueueSubtitleLines(
            [{ speaker: 'Muyitdin', text: 'Sigortayı ve jeneratörü kontrol etmeyi unutma.', duration: 3.3 }],
            true,
          );
        }
      } else if (guestId === 'umidi') {
        if (this.flags.night3_power_restored && !this.flags.obj_find_umidi_done) {
          this.flags.obj_find_umidi_done = true;
          this.startDialogueTree('umidi_rescue_n3', 'umidi');
        } else if (!this.flags.talked_umidi) {
          this.startDialogueTree('umidi_n3', 'umidi');
        } else {
          this.enqueueSubtitleLines(
            [{ speaker: 'Ümidi', text: 'Frekans bodrum yönünden geliyor, birazdan ineceğim.', duration: 3.3 }],
            true,
          );
        }
      }
    } else if (this.night === 4) {
      if (guestId === 'memud') {
        if (!this.flags.talked_memud) {
          this.startDialogueTree('memud_n4', 'memud');
        } else {
          this.enqueueSubtitleLines(
            [{ speaker: 'Memud', text: '2010 dosyalarını arşivden çıkarmadan gerçeği göremezsin.', duration: 3.3 }],
            true,
          );
        }
      } else if (guestId === 'adav') {
        if (this.flags.obj_find_rauf_file_done) {
          this.startDialogueTree('adav_n4_reveal', 'adav');
        } else if (!this.flags.talked_adav_1) {
          this.startDialogueTree('adav_n4_first', 'adav');
        } else {
          this.enqueueSubtitleLines(
            [{ speaker: 'Adav', text: 'Yukarıda 202 numaradayım Semih. Arşivdeki belgelere bakmayı unutma.', duration: 3.4 }],
            true,
          );
        }
      }
    } else if (this.night === 5) {
      if (
        guestId === 'esref' &&
        this.flags.has_last_page &&
        this.quests.isQuestActive('q45_confront_esref')
      ) {
        this.startDialogueTree('final_confrontation', 'esref');
      } else if (guestId === 'adav') {
        this.enqueueSubtitleLines([
          {
            speaker: 'Aysel (Adav)',
            text: 'Semih, 17 numaradaki son sayfayı almadan buradan çıkma. Arkandayım.',
            duration: 4.0,
          },
        ], true);
      } else if (guestId === 'esref') {
        this.enqueueSubtitleLines([
          {
            speaker: 'Eşref',
            text: 'Bu gece elektrikler geri gelmeyecek Semih. Odanın dışına çıkmaman senin için iyi olur.',
            duration: 4.0,
          },
        ], true);
      }
    }
  }

  // =========================================================================
  // GAMEPLAY INTERACTION HANDLERS
  // =========================================================================
  private handleDoorInteract(door: DoorController): void {
    let unlockedNow = false;
    if (door.locked) {
      // Semih (the night clerk) can always unlock the front entrance night-latch on first [E]
      if (door.id === 'front_door') {
        door.locked = false;
        door.handleTiltTimer = 0.4;
        this.sound.playDoorHandleAndUnlock();
        this.showToast('Ana giriş kapısı kilidi açıldı — açmak için tekrar [E]');
        return;
      }

      const hasArchiveAccess =
        door.id === 'archive_door' &&
        (this.inventory.hasItem('liste_disi_anahtar') ||
          this.inventory.hasItem('arsiv_anahtari'));

      if (hasArchiveAccess || (door.requiredKey && this.inventory.hasItem(door.requiredKey))) {
        door.locked = false;
        door.handleTiltTimer = 0.4;
        unlockedNow = true;
        this.showToast('Kilit anahtarla açıldı.');
      } else {
        this.sound.playLockedDoor();
        if (door.id === 'r217_door') {
          this.showToast('Kapı içeriden mühürlenmiş.');
        } else if (door.requiredKey === 'anahtar_17') {
          this.showToast('Kilitli. Üzerinde 17 yazan anahtar gerekli.');
        } else if (door.id === 'archive_door') {
          this.showToast('Eski Arşiv kilitli. Liste dışı veya arşiv anahtarı gerekli.');
        } else {
          this.showToast('Kilitli. Resepsiyon Anahtarlığı gerekli.');
        }
        return;
      }
    }

    door.isOpen = !door.isOpen;
    door.targetAngle = door.isOpen ? -Math.PI * 0.48 : 0;
    door.collider.active = !door.isOpen;
    door.handleTiltTimer = 0.35;
    if (unlockedNow) {
      this.sound.playDoorUnlockThenOpen();
    } else {
      this.sound.playDoorCreak(door.isOpen);
    }
    this.esrefAI.emitSound({
      x: door.pivot.position.x,
      y: door.pivot.position.y,
      z: door.pivot.position.z,
      loudness: 11.5,
      label: 'Kapı gıcırtısı',
    });

    if (door.id === 'front_door' && door.isOpen && !this.flags.enteredHotel) {
      this.flags.enteredHotel = true;
      if (this.completeObjectiveAndNotify('obj_enter_hotel')) {
        this.phoneRinging = true;
        this.showToast('Resepsiyondaki telefon çalıyor!');
      }
    }
    if (door.id === 'r17_door' && !door.locked) {
      this.completeObjectiveAndNotify('obj_open_room_17');
    }
    if (
      door.id === 'front_door' &&
      this.night === 5 &&
      this.flags.has_last_page &&
      this.quests.isObjectiveUnlocked('obj_check_escape_route')
    ) {
      this.completeObjectiveAndNotify('obj_check_escape_route');
    }
  }

  private handleAnswerPhone(): void {
    if (this.night === 5 && this.quests.isObjectiveUnlocked('obj_call_help_n5')) {
      if (this.work.pms.phoneLineRepaired) {
        this.sound.playRepairSuccess();
        this.flags.jandarma_called = true;
        this.completeObjectiveAndNotify('obj_call_help_n5');
        this.showToast('Jandarma hattına ulaşıldı! Devriye yola çıktı.');
      } else {
        this.sound.playActionBlocked();
        this.completeObjectiveAndNotify('obj_call_help_n5');
        this.showToast('Hat ölü! Gece 4’te telefon bağlantı kutusunu onarmadın.');
      }
      this.pushHudSnapshot();
      return;
    }

    if (this.night === 1 && !this.quests.isObjectiveCompleted('obj_enter_hotel')) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }

    if (!this.phoneRinging && this.flags.answeredPhone) {
      this.showToast('Hatta sadece yağmur hışırtısı var.');
      return;
    }
    this.phoneRinging = false;
    this.flags.answeredPhone = true;
    this.sound.playPickup();
    this.enqueueSubtitleLines(DIALOGUES.phone_call_1, true);
    this.completeObjectiveAndNotify('obj_answer_phone');
    this.pushHudSnapshot();
  }

  private handlePickupItem(itemId: string, mesh: THREE.Object3D): void {
    const reqObjMap: Record<string, string> = {
      resepsiyon_anahtari: 'obj_read_note',
      mudur_notu: 'obj_read_note',
      supurge: 'obj_get_broom',
      yedek_sigorta: 'obj_get_fuse',
      arsiv_anahtari: 'obj_get_archive_key',
    };
    const reqObj = reqObjMap[itemId];
    if (reqObj && !this.quests.isObjectiveUnlocked(reqObj)) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }

    if (this.inventory.addItem(itemId)) {
      mesh.visible = false;
      this.sound.playPickup();
      if (itemId === 'resepsiyon_anahtari') {
        this.showToast('Resepsiyon Anahtarlığı alındı.');
        this.checkNoteAndKeyObjective();
      } else if (itemId === 'mudur_notu') {
        this.narrative.addEvidence('mudur_notu');
        this.checkNoteAndKeyObjective();
      } else if (itemId === 'supurge') {
        this.work.heldTool = 'broom';
        this.heldTool.setTool('broom');
        this.showToast('Ahşap Saplı Süpürge alındı ve eline verildi! Lobi kirlerini süpür.');
        this.completeObjectiveAndNotify('obj_get_broom');
      } else if (itemId === 'yedek_sigorta') {
        this.showToast('30A Yedek Sigorta alındı.');
        this.completeObjectiveAndNotify('obj_get_fuse');
      } else if (itemId === 'arsiv_anahtari') {
        this.showToast('Paslı Arşiv Anahtarı alındı.');
        this.completeObjectiveAndNotify('obj_get_archive_key');
      }
    }
  }

  private checkNoteAndKeyObjective(): void {
    if (
      this.inventory.hasItem('resepsiyon_anahtari') &&
      this.inventory.hasItem('mudur_notu')
    ) {
      this.completeObjectiveAndNotify('obj_read_note');
    }
  }

  private handleReadDocument(docId: string): void {
    if (DOCUMENTS_DATA[docId]?.isAudioTape) {
      this.playAudioRecordingDoc(docId);
      return;
    }
    this.sound.playPickup();
    if (docId === 'cop_defter_sayfasi') {
      this.inventory.addItem('cop_defter_sayfasi');
      this.narrative.addEvidence('cop_defter_sayfasi');
      if (
        this.night === 2 &&
        this.quests.isObjectiveUnlocked('obj_night2_clue') &&
        this.quests.isObjectiveCompleted('obj_take_r101_trash')
      ) {
        this.completeObjectiveAndNotify('obj_night2_clue');
      }
    }
    this.setModalOpen(true);
    this.callbacks.onOpenDocument(docId);
  }

  private handleSweepMud(mudMesh: THREE.Object3D): void {
    if (!this.quests.isObjectiveUnlocked('obj_sweep_lobby')) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }
    if (!this.inventory.hasItem('supurge')) {
      this.showToast('Çamaşır Odası’ndan süpürgeyi almalısın.');
      return;
    }
    this.sound.playSweep();
    mudMesh.visible = false;
    this.flags.mudSwept = true;
    const mudInt = this.interaction.getById('sweep_lobby_mud');
    if (mudInt) mudInt.enabled = false;
    this.completeObjectiveAndNotify('obj_sweep_lobby');
    this.showToast('Lobi zemini temizlendi.');
  }

  private handleInspectLedger(): void {
    this.sound.playPickup();
    this.narrative.addEvidence('kayit_defteri_gece1');
    if (
      this.night === 1 &&
      this.quests.isObjectiveUnlocked('obj_inspect_ledger_n1') &&
      this.quests.isObjectiveCompleted('obj_wipe_tables_n1')
    ) {
      this.completeObjectiveAndNotify('obj_inspect_ledger_n1');
      this.narrative.adjustFear(8);
    }
    this.setModalOpen(true);
    this.callbacks.onOpenDocument('kayit_defteri_gece1');
  }

  private handleInteractCar(): void {
    if (this.night === 5) {
      if (!this.quests.isQuestActive('q45_confront_esref')) {
        this.sound.playActionBlocked();
        this.showToast('Önce aktif görevi tamamla.');
        return;
      }
      this.startDialogueTree(
        this.flags.has_last_page ? 'car_escape_with_page' : 'car_escape_n5',
      );
      return;
    }
    this.playAudioRecordingDoc('kadir_kaseti');
  }

  private handleInspectUnmarkedCar(): void {
    if (!this.quests.isObjectiveUnlocked('obj_night2_car')) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }
    this.sound.playPickup();
    this.narrative.addEvidence('plakasiz_arac');
    this.narrative.adjustFear(10);
    this.completeObjectiveAndNotify('obj_night2_car');
    this.showToast('Plakası sökülmüş siyah sedan. Motoru hâlâ sıcak...');
  }

  private handleUseBreaker(): void {
    if (!this.quests.isObjectiveUnlocked('obj_restore_power')) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }
    if (!this.inventory.hasItem('yedek_sigorta')) {
      this.showToast('Depodan 30A Yedek Sigorta bulmalısın.');
      this.sound.playActionBlocked();
      return;
    }
    this.setModalOpen(true);
    this.callbacks.onOpenRepair({
      puzzleId: 'fuse_box',
      title: 'Elektrik Panosu & 30A Sigorta Devresi',
      contextId: 'breaker_main',
    });
  }

  private handleToggleGenerator(): void {
    if (
      !this.quests.isObjectiveUnlocked('obj_start_generator') &&
      !this.quests.isObjectiveUnlocked('obj_stabilize_gen_n5')
    ) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }
    if (this.night === 3 && !this.quests.isObjectiveCompleted('obj_fuel_generator')) {
      this.sound.playActionBlocked();
      this.showToast('Önce jeneratörün yakıt girişinden dizel doldurmalısın!');
      return;
    }
    this.setModalOpen(true);
    this.callbacks.onOpenRepair({
      puzzleId: 'generator_start',
      title: 'Dizel Jeneratör Çalıştırma Sırası',
      contextId: 'gen_main',
    });
  }

  private handleCheckSwitchboard(): void {
    if (!this.quests.isObjectiveUnlocked('obj_check_switchboard')) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }
    this.inventory.addItem('umidi_radyo_kaseti');
    this.narrative.addEvidence('umidi_radyo_kaseti');
    this.completeObjectiveAndNotify('obj_check_switchboard');
    this.playAudioRecordingDoc('umidi_radyo_kaseti');
    this.showToast('Ümidi kayıp! Eski arşivdeki gizli geçide bak.');
  }

  private handleInspectArchiveBox(): void {
    if (!this.quests.isObjectiveUnlocked('obj_find_rauf_file')) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }
    if (!this.inventory.hasItem('arsiv_anahtari')) {
      this.sound.playLockedDoor();
      this.showToast('2010 kutusu kilitli! Yönetici ofisinden Arşiv Anahtarını al.');
      return;
    }
    this.sound.playPickup();
    this.inventory.addItem('rauf_tutanagi');
    this.narrative.addEvidence('rauf_tutanagi');
    this.flags.obj_find_rauf_file_done = true;
    this.completeObjectiveAndNotify('obj_find_rauf_file');
    this.npcs.syncFlags(this.flags, this.interaction);
    this.setModalOpen(true);
    this.callbacks.onOpenDocument('rauf_tutanagi');
  }

  private handleSlideSecretShelf(
    _grp: THREE.Group,
    collider: ReturnType<CollisionSystem['addBoxCollider']>,
  ): void {
    this.sound.playDoorCreak(true);
    collider.active = false;
    this.flags.secretShelfOpened = true;
    this.enqueueSubtitleLines(DIALOGUES.secret_17_discovered, true);
    this.showToast('Arşiv rafının arkasında gizli servis geçidi açıldı!');
  }

  private handlePlayTape17(tapeMesh: THREE.Object3D): void {
    if (!this.quests.isObjectiveUnlocked('obj_find_secret_17')) {
      this.sound.playActionBlocked();
      this.showToast('Önce aktif görevi tamamla.');
      return;
    }
    tapeMesh.visible = false;
    this.inventory.addItem('onyedinci_kayit_kaseti');
    this.narrative.addEvidence('onyedinci_kayit_kaseti');
    this.narrative.adjustFear(15);
    this.sound.playHorrorStinger();
    this.completeObjectiveAndNotify('obj_find_secret_17');
    this.playAudioRecordingDoc('onyedinci_kayit_kaseti');
    this.shadowEntity.summonAt(-9.0, -3.6, -24.5, this.player.position, 8);
  }

  private handlePickupLastPage(pageMesh: THREE.Object3D): void {
    if (
      !this.quests.isObjectiveUnlocked('obj_find_last_page') ||
      !this.quests.isObjectiveCompleted('obj_find_secret_17')
    ) {
      this.sound.playActionBlocked();
      this.showToast('Önce 17. Kayıt kasetini dinle.');
      return;
    }
    pageMesh.visible = false;
    this.flags.has_last_page = true;
    this.inventory.addItem('son_sayfa');
    this.narrative.addEvidence('son_sayfa');
    this.completeObjectiveAndNotify('obj_find_last_page');
    this.npcs.syncFlags(this.flags, this.interaction);
    this.esrefAI.onLastPageCollected();
    this.sound.playHorrorStinger();
    this.setModalOpen(true);
    this.callbacks.onOpenDocument('son_sayfa');
    this.showToast('Son Sayfa alındı! Eşref peşinde — lobiye çıkıp yüzleş ya da arabanla kaç!');
  }

  private handleInspectRoom(roomId: string): void {
    this.sound.playPickup();
    this.flags[`inspected_${roomId}`] = true;
    this.showToast(`${roomId.replace('_', ' ').toUpperCase()} kontrol edildi.`);
  }

  private handleFinishShift(): void {
    const objId = `obj_finish_shift_${this.night}`;
    if (this.night === 1 && !this.quests.isObjectiveCompleted('obj_inspect_ledger_n1')) {
      this.showToast('Önce resepsiyon kayıt defterindeki 02.17 kaydını incele.');
      return;
    }
    if (this.night === 2 && !this.quests.isObjectiveCompleted('obj_pms_compare_n2')) {
      this.showToast('Önce resepsiyon bilgisayarından eski kayıtları karşılaştır.');
      return;
    }
    if (this.night === 3 && !this.quests.isObjectiveCompleted('obj_find_umidi')) {
      this.showToast('Önce kaybolan Ümidi’yi gizli servis geçidinde bul.');
      return;
    }
    if (this.night === 4 && !this.quests.isObjectiveCompleted('obj_night4_adav_talk')) {
      this.showToast('Önce 2010 tutanağını bulup Adav ile yüzleş.');
      return;
    }
    if (this.night === 5) {
      this.showToast('Son gece bitmedi! Lobiye dönüp yüzleş ya da arabana git.');
      return;
    }

    this.quests.completeObjective(objId);
    this.sound.playPickup();
    this.saveCurrentGame(true);
    this.screen = 'nightComplete';
    this.player.inputEnabled = false;
    this.player.unlockPointer();
    this.pushHudSnapshot();
  }

  private triggerFinalEnding(choice: GuestId | 'escape'): void {
    this.quests.completeObjective('obj_final_confrontation');
    const summary = this.narrative.resolveEnding(choice, this.flags);
    this.screen = 'ending';
    this.player.inputEnabled = false;
    this.player.clearKeys();
    this.player.unlockPointer();
    this.pushHudSnapshot();
    this.callbacks.onEndingReached(summary);
  }

  private showToast(msg: string): void {
    this.toastMessage = msg;
    this.toastTimer = 3.0;
  }

  private formatHour(): string {
    const totalMins = (21 * 60 + Math.floor(this.shiftMinutes)) % 1440;
    const hh = Math.floor(totalMins / 60);
    const mm = totalMins % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  private isGuestKnown(guestId: GuestId): boolean {
    if (guestId === 'emre') return Boolean(this.flags.checkedin_emre) || this.night > 1;
    if (guestId === 'berk') return Boolean(this.flags.checkedin_berk) || this.night > 1;
    if (guestId === 'esref') return Boolean(this.flags.checkedin_esref) || this.night > 1;
    if (guestId === 'arapkavuncu') return Boolean(this.flags.talked_arapkavuncu) || this.night > 2;
    if (guestId === 'musa') return Boolean(this.flags.talked_musa) || this.night > 2;
    if (guestId === 'muyitdin') return Boolean(this.flags.talked_muyitdin) || this.night > 3;
    if (guestId === 'umidi') return Boolean(this.flags.talked_umidi) || this.night > 3;
    if (guestId === 'memud') return Boolean(this.flags.talked_memud) || this.night > 4;
    if (guestId === 'adav') return Boolean(this.flags.talked_adav_1) || this.night > 4;
    return false;
  }

  private formatObjectiveText(objId: string, fallback: string): string {
    switch (objId) {
      case 'obj_night1_checkin':
        return 'Resepsiyona gelen ilk müşteriyle konuş';
      case 'obj_pms_checkin_emre':
        return this.isGuestKnown('emre')
          ? 'Bilgisayardan Emre’nin check-in ve oda anahtarı kaydını onayla'
          : fallback;
      case 'obj_talk_berk_n1':
        return 'Kapıya gelen ikinci müşteriyle konuş ve kaydını yap';
      case 'obj_prep_berk_tray':
        return this.isGuestKnown('berk')
          ? 'Mutfakta Berk için Sandviç ve Çay tepsisini hazırla'
          : fallback;
      case 'obj_deliver_berk_tray':
        return this.isGuestKnown('berk')
          ? 'Tepsiyi Oda 201’deki Berk’e teslim et'
          : fallback;
      case 'obj_talk_esref_n1':
        return 'Gece gelen son müşteriyle konuş ve anahtarını ver';
      case 'obj_talk_arapkavuncu_n2':
        return 'Kapıya gelen ilk müşteriyle konuş ve odasına yerleştir';
      case 'obj_deliver_arap_tray':
        return this.isGuestKnown('arapkavuncu')
          ? 'Yemek tepsisini ArapKavuncu’ya veya Oda 102 kapısına teslim et'
          : fallback;
      case 'obj_night2_guests':
        return 'Gece gelen ikinci müşteriyle konuş ve liste dışı anahtarı al';
      case 'obj_deliver_musa_towel':
        return this.isGuestKnown('musa')
          ? 'Temiz havluyu Oda 101’e veya Musa’ya teslim et'
          : fallback;
      case 'obj_night2_clue':
        return 'Çöpten çıkan yırtık defter sayfasını incele';
      case 'obj_talk_muyitdin_n3':
        return 'Kapıya gelen müşteriyle konuş ve odasına yerleştir';
      case 'obj_night3_talk':
        return 'Gece gelen ikinci müşteriyle konuş ve odasına yerleştir';
      case 'obj_prep_umidi_tray':
        return this.isGuestKnown('umidi')
          ? 'Mutfakta Ümidi için Çorba ve Kahve tepsisini hazırla'
          : fallback;
      case 'obj_deliver_umidi_tray':
        return this.isGuestKnown('umidi')
          ? 'Siparişi Ümidi’ye veya Oda 203’e ulaştır'
          : fallback;
      case 'obj_find_umidi':
        return this.isGuestKnown('umidi')
          ? 'Eski arşiv rafının arkasındaki gizli geçitte Ümidi’yi bul'
          : fallback;
      case 'obj_talk_memud_n4':
        return 'Kapıya gelen ilk müşteriyle konuş ve odasına yerleştir';
      case 'obj_night4_guests':
        return 'Gece gelen ikinci müşteriyle konuş ve odasına yerleştir';
      case 'obj_find_memud_item':
        return this.isGuestKnown('memud')
          ? 'Oda 201’de Memud’un kayıp muhasebe defterini bul'
          : fallback;
      case 'obj_prep_adav_drink':
        return this.isGuestKnown('adav')
          ? 'Mutfakta Adav için Çay ve Tatlı tepsisini hazırla'
          : fallback;
      case 'obj_deliver_adav_drink':
        return this.isGuestKnown('adav')
          ? 'İçeceği Adav’a veya Oda 202’ye teslim et'
          : fallback;
      case 'obj_night4_adav_talk':
        return this.isGuestKnown('adav')
          ? 'Belgeyi bulduktan sonra Adav ile tekrar konuş'
          : fallback;
      default:
        return fallback;
    }
  }

  private formatQuestDynamic(q: QuestData): QuestData {
    let title = q.title;
    let description = q.description;
    if (q.id === 'q07_emre_checkin' && this.isGuestKnown('emre')) {
      title = '5. Emre’yi Karşıla ve Check-in Yap';
    } else if (q.id === 'q08_berk_food' && this.isGuestKnown('berk')) {
      title = '6. Berk’i Karşıla ve Odasına Yemek Götür';
      description = 'Mutfak tezgâhından Berk’in (Oda 201) sandviç ve çay siparişini tepsiye hazırla, ikinci kata çıkıp kapıyı çal ve teslim et.';
    } else if (q.id === 'q11_deliver_arapkavuncu' && this.isGuestKnown('arapkavuncu')) {
      title = '12. ArapKavuncu’ya Yemek Teslim Et';
      description = 'Hazırladığın tepsiyi ArapKavuncu’ya (Oda 102) götür. Kapıyı çaldığında içeriden gelen fısıltıya dikkat et.';
    } else if (q.id === 'q12_musa_towel' && this.isGuestKnown('musa')) {
      title = '14. Musa’yı Karşıla ve Oda 101’e Havlu Götür';
    } else if (q.id === 'q22_umidi_order' && this.isGuestKnown('umidi')) {
      title = '26. Ümidi’yi Karşıla ve Siparişini Götür';
    } else if (q.id === 'q31_memud_lost_item' && this.isGuestKnown('memud')) {
      title = '31. Memud’un Kayıp Eşyasını Bul';
    } else if (q.id === 'q32_adav_drink' && this.isGuestKnown('adav')) {
      title = '33. Adav’ı Karşıla ve Odasına İçecek Götür';
    } else if (q.id === 'q36_find_secret_passage' && this.isGuestKnown('adav')) {
      description = '2010 tutanağını bulduktan sonra Adav ile yüzleş ve Personel Odası’ndan Gece 4 vardiyasını kapat.';
    }
    return {
      ...q,
      title,
      description,
      objectives: q.objectives.map((o) => ({
        ...o,
        text: this.formatObjectiveText(o.id, o.text),
      })),
    };
  }

  private pushHudSnapshot(): void {
    const activeQuest = this.quests.getActiveQuest();
    const trayOrder = this.work.trayOrderId
      ? this.work.orders.find((o) => o.id === this.work.trayOrderId)
      : null;

    const firstPending = activeQuest?.objectives.find((o) => !o.completed);
    const objectiveText = firstPending
      ? this.formatObjectiveText(firstPending.id, firstPending.text)
      : this.quests.getCurrentObjectiveText();

    const summary = this.quests.getActiveQuestsSummary(3).map((q) => {
      const full = this.quests.getAllQuests().find((item) => item.id === q.id);
      const pending = full?.objectives.find((o) => !o.completed);
      return {
        ...q,
        title: full ? this.formatQuestDynamic(full).title : q.title,
        nextObjective: pending
          ? this.formatObjectiveText(pending.id, pending.text)
          : q.nextObjective,
      };
    });

    this.callbacks.onHudUpdate({
      screen: this.screen,
      night: this.night,
      hotelHour: this.formatHour(),
      currentArea: this.player.currentArea,
      flashlightOn: this.player.flashlightOn,
      battery: Math.round(this.player.battery),
      stamina: Math.round(this.player.stamina),
      isCrouching: this.player.isCrouching,
      isHiding: this.player.isHiding,
      hidingSpotName: this.player.hidingSpotName,
      noiseLevel: this.player.noiseLevel,
      caughtByEsref: this.caughtByEsref,
      esrefAlertState: this.esrefAI.state,
      pointerLocked: this.player.pointerLocked,
      interactTarget:
        this.screen === 'playing' && !this.activeDialogue && !this.player.isHiding && !this.caughtByEsref
          ? this.interaction.update(this.camera)
          : null,
      activeQuestId: activeQuest ? activeQuest.id : null,
      activeQuestTitle: activeQuest ? activeQuest.title : 'Vardiya Tamamlandı',
      activeObjectiveText: objectiveText,
      activeQuestsSummary: summary,
      completedQuestCount: this.quests.getCompletedCount(),
      totalQuestCount: this.quests.getTotalCount(),
      heldTool: this.work.heldTool,
      heldToolLabel: this.heldTool.getLabel(this.work.mopWetness),
      mopWetness: Math.round(this.work.mopWetness),
      heldTrayText: trayOrder
        ? `Oda ${trayOrder.roomNumber} (${trayOrder.guestName}): ${trayOrder.dishName} + ${trayOrder.drinkName}`
        : null,
      kitchenSlip: this.work.getKitchenSlipSummary(),
      subtitle: this.dialogue.getCurrent(),
      activeDialogue: this.activeDialogue,
      dialogueLineSeq: this.dialogueLineSeq,
      dialogueTextRevealed: this.dialogueTextRevealed,
      horrorTension: this.horrorTension,
      powerOutage: this.work.powerOutage,
      starterTip:
        this.night === 1 && !this.flags.enteredHotel
          ? 'Kontroller: [WASD] Yürü · [Shift] Koş · [C] Çömel · [F] Fener · [E] Etkileşim & Diyalog Geçişi'
          : null,
      toastMessage: this.toastMessage,
      narrative: this.narrative.getState(),
    });
  }

  public renderCctvFeed(camIndex: number, targetCanvas: HTMLCanvasElement): void {
    if (this.disposed) return;
    const width = 256;
    const height = 160;
    if (targetCanvas.width !== width) targetCanvas.width = width;
    if (targetCanvas.height !== height) targetCanvas.height = height;

    if (!this.cctvTarget) {
      this.cctvTarget = new THREE.WebGLRenderTarget(width, height, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
      });
    }
    if (!this.cctvCamera) {
      this.cctvCamera = new THREE.PerspectiveCamera(68, width / height, 0.2, 60);
    }
    if (!this.cctvBuffer) {
      this.cctvBuffer = new Uint8Array(width * height * 4);
    }
    if (!this.cctvFillLight) {
      this.cctvFillLight = new THREE.PointLight(0xaadbb8, 1.35, 22);
      this.scene.add(this.cctvFillLight);
    }

    const presets: { pos: [number, number, number]; look: [number, number, number] }[] = [
      // KAM 01 - Lobi & Resepsiyon
      { pos: [6.4, 2.95, 6.4], look: [1.5, 1.1, 1.5] },
      // KAM 02 - Kuzey Kanadı
      { pos: [1.5, 2.9, -2.8], look: [0.0, 1.1, -15.0] },
      // KAM 03 - Otopark & Ana Giriş
      { pos: [-4.6, 4.1, 9.2], look: [0.2, 1.0, 18.0] },
      // KAM 04 - Arka Bahçe & Konteyner
      { pos: [-11.5, 3.6, -13.5], look: [-18.5, 0.9, -18.5] },
    ];
    const preset = presets[Math.max(0, Math.min(presets.length - 1, camIndex))];

    this.cctvCamera.position.set(...preset.pos);
    this.cctvCamera.lookAt(...preset.look);
    this.cctvCamera.updateMatrixWorld();

    this.cctvFillLight.position.set(preset.pos[0], preset.pos[1] - 0.3, preset.pos[2]);
    this.cctvFillLight.visible = true;

    const prevTarget = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.cctvTarget);
    this.renderer.clear();
    this.renderer.render(this.scene, this.cctvCamera);
    this.renderer.readRenderTargetPixels(
      this.cctvTarget,
      0,
      0,
      width,
      height,
      this.cctvBuffer,
    );
    this.renderer.setRenderTarget(prevTarget);
    this.cctvFillLight.visible = false;

    const ctx2d = targetCanvas.getContext('2d');
    if (!ctx2d) return;
    const imgData = ctx2d.createImageData(width, height);
    const dst = imgData.data;
    const src = this.cctvBuffer;

    for (let y = 0; y < height; y++) {
      const srcY = height - 1 - y;
      const scanMul = y % 3 === 0 ? 0.84 : 1.0;
      for (let x = 0; x < width; x++) {
        const sIdx = (srcY * width + x) * 4;
        const dIdx = (y * width + x) * 4;
        const luma = Math.min(
          255,
          (0.299 * src[sIdx] + 0.587 * src[sIdx + 1] + 0.114 * src[sIdx + 2]) * 1.45 * scanMul,
        );
        dst[dIdx] = Math.min(255, Math.floor(luma * 0.48));
        dst[dIdx + 1] = Math.min(255, Math.floor(luma * 1.05));
        dst[dIdx + 2] = Math.min(255, Math.floor(luma * 0.56));
        dst[dIdx + 3] = 255;
      }
    }
    ctx2d.putImageData(imgData, 0, 0);
  }

  // =========================================================================
  // SIMULATOR UI ACTIONS (PMS, KITCHEN, REPAIR PUZZLES, ROOM KNOCK)
  // =========================================================================
  public getPmsState(): PmsState {
    return JSON.parse(JSON.stringify(this.work.pms));
  }

  public getFoodOrders(): FoodOrder[] {
    const visible = this.work.orders.filter(
      (o) =>
        !o.questId ||
        o.status !== 'pending' ||
        this.quests.isQuestActive(o.questId),
    );
    return JSON.parse(JSON.stringify(visible));
  }

  public getActiveTrayOrderId(): string | null {
    return this.work.trayOrderId;
  }

  public onPmsOpened(): void {
    this.sound.playComputerOpen();
    if (this.night === 1) {
      if (
        this.quests.isObjectiveUnlocked('obj_check_pms_n1') &&
        this.quests.isObjectiveCompleted('obj_read_note')
      ) {
        this.completeObjectiveAndNotify('obj_check_pms_n1');
      } else if (this.quests.isObjectiveUnlocked('obj_read_note') && !this.quests.isObjectiveCompleted('obj_read_note')) {
        this.showToast('Önce masa üzerindeki Nihat’ın notunu ve servis anahtarlarını al.');
      }
    }
    if (this.night === 2 && this.quests.isObjectiveUnlocked('obj_pms_compare_n2')) {
      this.completeObjectiveAndNotify('obj_pms_compare_n2');
    }
    this.pushHudSnapshot();
  }

  public onPmsClosed(): void {
    this.sound.playComputerClose();
  }

  public pmsCheckInOut(
    recordId: string,
    action: 'checkin' | 'checkout' | 'key' | 'change_room',
  ): void {
    const rec = this.work.pms.records.find((r) => r.id === recordId);
    if (!rec) return;
    this.sound.playUiClick();
    const mappedGuestId = PMS_RECORD_GUEST_MAP[rec.id];

    if (action === 'checkin') {
      rec.status = 'konaklıyor';
      rec.keyIssued = true;
      rec.checkIn = this.formatHour();
      if (rec.id === 'rec_emre') {
        if (
          this.quests.isObjectiveUnlocked('obj_pms_checkin_emre') &&
          this.quests.isObjectiveCompleted('obj_night1_checkin')
        ) {
          this.flags.checkedin_emre = true;
          this.completeObjectiveAndNotify('obj_pms_checkin_emre');
        }
      } else if (rec.id === 'rec_berk') {
        this.flags.checkedin_berk = true;
      } else if (rec.id === 'rec_esref') {
        this.flags.checkedin_esref = true;
      }
      if (mappedGuestId) {
        this.npcs.grantRoomKey(mappedGuestId, rec.roomNumber);
      }
      this.narrative.applyEffects({ ruleCompliance: 4 });
      this.showToast(`${rec.guestName} check-in yapıldı, Oda ${rec.roomNumber} anahtarı verildi.`);
    } else if (action === 'checkout') {
      rec.status = 'çıkış';
      rec.checkOut = this.formatHour();
      rec.keyIssued = false;
      if (mappedGuestId) {
        this.npcs.startCheckout(mappedGuestId, rec.checkOut);
        this.showToast(`${rec.guestName} çıkış işlemi yapıldı, otelden ayrılıyor.`);
      } else {
        this.showToast(`${rec.guestName} çıkış işlemi yapıldı.`);
      }
    } else if (action === 'key') {
      rec.keyIssued = !rec.keyIssued;
      if (rec.id === 'rec_emre' && rec.keyIssued) {
        rec.status = 'konaklıyor';
        if (
          this.quests.isObjectiveUnlocked('obj_pms_checkin_emre') &&
          this.quests.isObjectiveCompleted('obj_night1_checkin')
        ) {
          this.flags.checkedin_emre = true;
          this.completeObjectiveAndNotify('obj_pms_checkin_emre');
        }
      }
      if (mappedGuestId && rec.keyIssued) {
        this.npcs.grantRoomKey(mappedGuestId, rec.roomNumber);
      }
      this.showToast(rec.keyIssued ? `Oda ${rec.roomNumber} anahtarı verildi.` : 'Anahtar teslim alındı.');
    } else if (action === 'change_room') {
      const rooms = ['101', '102', '201', '202', '203'];
      const next = rooms[(rooms.indexOf(rec.roomNumber) + 1) % rooms.length];
      rec.roomNumber = next;
      if (mappedGuestId) {
        this.npcs.updateRoomNumber(mappedGuestId, next);
      }
      this.showToast(`${rec.guestName} -> Oda ${next} olarak güncellendi.`);
    }
    this.pushHudSnapshot();
  }

  public pmsAddNewGuest(name: string, room: string): void {
    this.sound.playUiClick();
    this.work.pms.records.push({
      id: `rec_${Date.now()}`,
      guestName: name,
      roomNumber: room,
      checkIn: this.formatHour(),
      checkOut: '—',
      status: 'konaklıyor',
      keyIssued: true,
      balance: 1400,
      notes: 'Resepsiyondan elle kaydedildi.',
    });
    this.narrative.applyEffects({ ruleCompliance: 3 });
    this.showToast(`${name} (Oda ${room}) sisteme kaydedildi.`);
    this.pushHudSnapshot();
  }

  public pmsCreateOrder(
    guestId: GuestId,
    guestName: string,
    roomNumber: string,
    dishId: string,
    drinkId: string,
  ): void {
    const dish = DISH_OPTIONS.find((d) => d.id === dishId) ?? DISH_OPTIONS[0];
    const drink = DRINK_OPTIONS.find((d) => d.id === drinkId) ?? DRINK_OPTIONS[0];
    this.work.orders.push({
      id: `ord_${Date.now()}`,
      guestId,
      guestName,
      roomNumber,
      dishId: dish.id,
      dishName: dish.name,
      drinkId: drink.id,
      drinkName: drink.name,
      status: 'pending',
      knockCount: 0,
      createdAt: Date.now(),
    });
    this.sound.playUiClick();
    this.showToast(`Mutfağa yeni sipariş fişi gönderildi: Oda ${roomNumber}`);
    this.pushHudSnapshot();
  }

  public pmsAddComplaint(guest: string, room: string, text: string): void {
    this.sound.playUiClick();
    this.work.pms.complaints.push({
      id: `cmp_${Date.now()}`,
      guest,
      room,
      text,
      time: this.formatHour(),
    });
    this.narrative.applyEffects({ guestRelations: 3 });
    this.showToast('Müşteri şikâyeti kaydedildi.');
    this.pushHudSnapshot();
  }

  public pmsResolveLostItem(itemId: string): void {
    const it = this.work.pms.lostItems.find((i) => i.id === itemId);
    if (!it) return;
    it.returned = true;
    this.sound.playPickup();
    if (this.quests.isObjectiveUnlocked('obj_find_memud_item')) {
      this.completeObjectiveAndNotify('obj_find_memud_item');
    }
    this.showToast(`${it.itemName} teslim edildi olarak işaretlendi.`);
    this.pushHudSnapshot();
  }

  public kitchenAssembleOrder(orderId: string, dishId: string, drinkId: string): void {
    const ord = this.work.assembleTrayOrder(orderId);
    if (!ord) return;
    const dish = DISH_OPTIONS.find((d) => d.id === dishId)?.name ?? ord.dishName;
    const drink = DRINK_OPTIONS.find((d) => d.id === drinkId)?.name ?? ord.drinkName;
    this.heldTool.setTrayContents(dish, drink);
    this.showToast(`Tepsi hazır! Oda ${ord.roomNumber}’e (${ord.guestName}) götür.`);
    this.pushHudSnapshot();
  }

  public resolveRepairModal(puzzleId: RepairPuzzleId, contextId?: string): void {
    this.work.completeRepair(puzzleId, contextId);
    if (puzzleId === 'fuse_box') {
      this.flags.northPowerOn = true;
      this.flags.night3_power_restored = true;
      this.lighting.setNorthPower(true);
      this.work.setPowerOutage(false);
      this.enqueueSubtitleLines(DIALOGUES.power_restored, true);
      this.npcs.syncFlags(this.flags, this.interaction);
    } else if (puzzleId === 'generator_start') {
      this.flags.generatorChecked = true;
      if (this.night === 5) {
        this.flags.night5_power_restored = true;
        this.work.setPowerOutage(false);
        this.lighting.setNorthPower(true);
      }
    }
    this.pushHudSnapshot();
  }

  public resolveRoomKnock(orderId: string, action: 'knock_again' | 'wait' | 'report'): void {
    const order = this.work.orders.find((o) => o.id === orderId);
    if (!order) return;
    if (action === 'knock_again' || action === 'wait') {
      if (action === 'wait') {
        this.narrative.applyEffects({ guestRelations: 5 });
      }
      this.work.completeOrderDelivery(order);
    } else {
      this.work.trayOrderId = null;
      this.work.heldTool = 'none';
      this.heldTool.setTool('none');
      order.status = 'delivered';
      this.narrative.applyEffects({ guestRelations: -5, ruleCompliance: 5 });
      this.showToast('Durum resepsiyona bildirildi.');
    }
    this.pushHudSnapshot();
  }

  public equipToolFromInventory(tool: HeldToolType): void {
    this.work.heldTool = tool;
    this.heldTool.setTool(tool);
    this.sound.playPickup();
    this.pushHudSnapshot();
  }

  public dropOrUnequipInventoryItem(itemId: string): void {
    const item = this.inventory.getItems().find((i) => i.id === itemId);
    if (!item) return;

    if (item.equipTool && this.work.heldTool === item.equipTool) {
      this.work.heldTool = 'none';
      this.heldTool.setTool('none');
      this.sound.playUiClick();
      this.showToast(`${item.name} çantaya geri bırakıldı.`);
      this.pushHudSnapshot();
      return;
    }

    this.sound.playActionBlocked();
    this.showToast('Bu eşya vardiya boyunca gerekli, tamamen atılamaz.');
    this.pushHudSnapshot();
  }

  // =========================================================================
  // MAIN SIMULATION LOOP (with Software WebGL afterDraw Guard)
  // =========================================================================
  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;

      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;

      if (this.screen === 'menu') {
        this.menuCamTime += dt * 0.08;
        const cx = 10.6 + Math.sin(this.menuCamTime) * 1.4;
        const cz = 18.8 + Math.cos(this.menuCamTime * 0.7) * 0.8;
        this.camera.position.set(cx, 2.35, cz);
        this.camera.lookAt(-1.6, 3.05, 7.6);
        this.weather.update(dt, this.camera.position, false);
        this.lighting.update(dt, elapsed, false, 100, 0.1, this.sound, false, true);
      } else {
        if (this.screen === 'opening') {
          const done = this.opening.update(dt, this.player);
          if (done) {
            this.screen = 'playing';
          }
        }

        this.distractionCooldown = Math.max(0, this.distractionCooldown - dt);
        this.player.speedMultiplier = this.heldTool.getSpeedMultiplier();
        this.player.update(dt);
        this.heldTool.update(dt, this.player.isMoving);
        this.work.update(dt);
        this.hotel.update(dt, elapsed, this.phoneRinging);

        // Night 1: auto-latch entrance door once Semih enters Reception & turns on lights or answers phone
        if (
          this.night === 1 &&
          this.flags.enteredHotel &&
          !this.flags.frontDoorLatchedThisNight &&
          (this.flags.answeredPhone || this.flags.obj_recep_lights_done) &&
          this.player.position.z < 5.2
        ) {
          const frontDoor = this.hotel.doors.get('front_door');
          const guestCrossing = this.npcs
            .getAllActors()
            .some(
              (a) =>
                a.visible &&
                a.state === 'EnteringHotel' &&
                a.mesh.position.z >= 6.4 &&
                a.mesh.position.z <= 9.6,
            );
          if (frontDoor && !guestCrossing) {
            this.flags.frontDoorLatchedThisNight = true;
            frontDoor.locked = true;
            frontDoor.isOpen = false;
            frontDoor.targetAngle = 0;
            frontDoor.collider.active = true;
            this.sound.playDoorHandleAndUnlock();
            this.showToast('Gece sürgüsü kilitlendi. Dışarıdan gelen misafirler için [E] ile kapıyı aç.');
          }
        }

        const activeSpeaker =
          this.activeDialogue?.node.speaker ?? this.dialogue.getCurrent()?.speaker;
        this.npcs.update({
          dt,
          elapsed,
          shiftMinutes: this.shiftMinutes,
          formattedHour: this.formatHour(),
          playerPos: this.player.position,
          playerYaw: this.player.yaw,
          doors: this.hotel.doors,
          collision: this.collision,
          interaction: this.interaction,
          flags: this.flags,
          activeSpeakerName: activeSpeaker,
          dialoguePaused:
            this.screen !== 'playing' ||
            Boolean(this.activeDialogue) ||
            this.modalOpen ||
            this.caughtByEsref,
          playerBusy: this.work.heldTool === 'food_tray',
          esrefAIControlled: this.esrefAI.active,
          isObjectiveCompleted: (objectiveId) => this.quests.isObjectiveCompleted(objectiveId),
          onAdvanceClockTo: (targetMinutes) => {
            if (targetMinutes > this.shiftMinutes) {
              this.shiftMinutes = targetMinutes;
            }
          },
          onDoorKnock: (actor, style) => {
            const frontDoorPos = new THREE.Vector3(0, 1.2, 8.0);
            this.sound.playSpatialDoorKnock(
              frontDoorPos,
              this.player.position,
              this.player.yaw,
              style,
            );
            this.esrefAI?.emitSound({
              x: 0,
              y: 1.2,
              z: 8.0,
              loudness: 14,
              label: 'Ana kapı tıklatması',
            });
            if (actor.knockCount === 1) {
              this.showToast('Ana giriş kapısı çalınıyor...');
            }
          },
          onDoorbell: (actor) => {
            this.hotel.triggerDoorbellFlash();
            this.sound.playSpatialDoorbell(
              this.hotel.doorbellPos,
              this.player.position,
              this.player.yaw,
            );
            this.esrefAI?.emitSound({
              x: this.hotel.doorbellPos.x,
              y: this.hotel.doorbellPos.y,
              z: this.hotel.doorbellPos.z,
              loudness: 15,
              label: 'Ana kapı zili',
            });
            const guestLabel = this.isGuestKnown(actor.id) ? actor.name : 'bir misafir';
            this.showToast(`Kapı zili çalıyor — dışarıda ${guestLabel} bekliyor!`);
          },
          onGuestPhoneWait: (actor) => {
            this.sound.playSpatialDoorbell(
              this.hotel.doorbellPos,
              this.player.position,
              this.player.yaw,
            );
            const guestLabel = this.isGuestKnown(actor.id) ? actor.name : 'Kapıdaki misafir';
            this.showToast(`${guestLabel} hâlâ dışarıda bekliyor ve resepsiyonu arıyor!`);
          },
          onGuestGreetAtDoor: (actor) => {
            const guestLabel = this.isGuestKnown(actor.id) ? actor.name : 'Misafir';
            this.showToast(`${guestLabel}: "İyi geceler, fırtınada dışarıda kaldık!"`);
          },
          onGuestFootstep: (pos) => {
            this.sound.playNpcFootstep(pos, this.player.position, this.player.yaw);
          },
          onOpenDoorSound: (opening, doorPos) => {
            this.sound.playNpcDoorCreak(opening, doorPos, this.player.position, this.player.yaw);
          },
          onGuestWaitingToLeave: (actor) => {
            this.showToast(`${actor.name} çıkış yapmak için ana kapının açılmasını bekliyor.`);
          },
        });

        this.weather.update(dt, this.player.position, this.player.isIndoors);
        this.dialogue.update(dt);

        if (this.toastTimer > 0) {
          this.toastTimer -= dt;
          if (this.toastTimer <= 0) this.toastMessage = null;
        }

        if (this.screen === 'playing') {
          this.shiftMinutes = Math.min(540, this.shiftMinutes + dt * 0.25);
          this.sound.playPhoneRingTick(dt, this.phoneRinging);

          // Night 5 paced story tension beats (never fires simultaneously at start)
          if (this.night === 5) {
            if (this.shiftMinutes >= 25 && !this.flags.n5_beat_2125) {
              this.flags.n5_beat_2125 = true;
              this.sound.playCreepySfx();
              this.showToast('Kuzey koridorundan metalik bir sürtünme sesi geldi...');
            }
            if (this.shiftMinutes >= 65 && !this.flags.n5_beat_2205 && !this.flags.has_last_page) {
              this.flags.n5_beat_2205 = true;
              this.esrefAI.emitSound({
                x: this.player.position.x,
                y: this.player.position.y,
                z: this.player.position.z,
                loudness: 16,
                label: 'Fırtına uğultusu',
              });
            }
          }
        }

        const shadowTension = this.shadowEntity.update(
          dt,
          elapsed,
          this.player.position,
          this.camera,
          this.sound,
        );

        const esrefRes = this.esrefAI.update({
          dt,
          elapsed,
          night: this.night,
          flags: this.flags,
          playerPos: this.player.position,
          playerYaw: this.player.yaw,
          camera: this.camera,
          flashlightOn: this.player.flashlightOn,
          isCrouching: this.player.isCrouching,
          isHiding: this.player.isHiding,
          hidingSpotPos: this.player.hidingSpotPos,
          playerNoiseLevel: this.player.noiseLevel,
          dialoguePaused:
            this.screen !== 'playing' ||
            Boolean(this.activeDialogue) ||
            this.modalOpen ||
            this.caughtByEsref,
        });

        this.work.pms.esrefCameraArea = esrefRes.cameraArea;
        this.horrorTension = Math.max(shadowTension, esrefRes.tension);

        if (esrefRes.caughtPlayer && !this.caughtByEsref && this.screen === 'playing') {
          this.caughtByEsref = true;
          this.player.inputEnabled = false;
          this.player.clearKeys();
          this.player.unlockPointer();
          this.sound.playDeathSfx();
          this.pushHudSnapshot();
        }

        this.sound.setEnvironmentMix(this.player.isIndoors, this.horrorTension);
        this.sound.updateAmbienceTick(
          dt,
          this.player.position,
          this.player.yaw,
          this.player.isIndoors,
          this.horrorTension,
          this.player.stamina,
          this.player.isMoving,
          this.player.isExhaustedRecovering,
        );
        this.lighting.update(
          dt,
          elapsed,
          this.player.flashlightOn,
          this.player.battery,
          this.horrorTension,
          this.sound,
          this.player.isIndoors,
        );

        this.hudSyncTimer += dt;
        if (this.hudSyncTimer >= 0.08) {
          this.hudSyncTimer = 0;
          this.pushHudSnapshot();
        }
      }

      if (this.psxPass) {
        this.psxPass.uniforms.uTime.value = elapsed;
        this.psxPass.uniforms.uTension.value = this.horrorTension;
        this.psxPass.uniforms.uMenuMode.value = this.screen === 'menu' ? 1.0 : 0.0;
      }

      if (this.composer && !this.isSoftwareGl) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }

      if (this.isSoftwareGl) {
        this.afterDraw(() => tick());
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(() => tick());
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onGlobalKeyDown);
    window.removeEventListener('pointerdown', this.onFirstGesture);
    window.removeEventListener('keydown', this.onFirstGesture);
    this.renderer.domElement.removeEventListener('click', this.onCanvasClick);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.cctvTarget?.dispose();
    this.player.dispose();
    this.weather.dispose();
    this.textures.dispose();
    this.sound.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

export { DOCUMENTS_DATA };
