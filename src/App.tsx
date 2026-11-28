/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/core/GameEngine';
import { SettingsManager } from './game/core/SettingsManager';
import { INITIAL_NARRATIVE_STATE } from './game/narrative/NarrativeSystem';
import {
  ActiveKnockModal,
  ActiveRepairModal,
  EndingSummary,
  FoodOrder,
  GameSettings,
  HudSnapshot,
  InventoryItem,
  PmsState,
  QuestData,
} from './types/game';
import { ControlsModal } from './ui/ControlsModal';
import { DialogueBox } from './ui/DialogueBox';
import { DocumentViewer } from './ui/DocumentViewer';
import { EndingModal } from './ui/EndingModal';
import { HUD } from './ui/HUD';
import { InventoryModal } from './ui/InventoryModal';
import { KitchenStationModal } from './ui/KitchenStationModal';
import { MainMenu } from './ui/MainMenu';
import { NightTransitionModal } from './ui/NightTransitionModal';
import { PauseMenu } from './ui/PauseMenu';
import { QuestJournalModal } from './ui/QuestJournalModal';
import { ReceptionComputerModal } from './ui/ReceptionComputerModal';
import { RepairPuzzleModal } from './ui/RepairPuzzleModal';
import { RoomKnockModal } from './ui/RoomKnockModal';
import { SettingsModal } from './ui/SettingsModal';

type ActiveSubModal = null | 'settings' | 'controls' | 'journal' | 'inventory';

const INITIAL_HUD: HudSnapshot = {
  screen: 'menu',
  night: 1,
  hotelHour: '00:00',
  currentArea: 'Otopark',
  flashlightOn: true,
  battery: 100,
  stamina: 100,
  isCrouching: false,
  isHiding: false,
  hidingSpotName: null,
  noiseLevel: 0,
  caughtByEsref: false,
  esrefAlertState: 'normal_waiting',
  pointerLocked: false,
  interactTarget: null,
  activeQuestTitle: '',
  activeObjectiveText: '',
  activeQuestsSummary: [],
  completedQuestCount: 0,
  totalQuestCount: 45,
  heldTool: 'none',
  heldToolLabel: 'Boş',
  mopWetness: 100,
  heldTrayText: null,
  subtitle: null,
  activeDialogue: null,
  dialogueLineSeq: 0,
  dialogueTextRevealed: false,
  horrorTension: 0,
  powerOutage: false,
  starterTip: null,
  toastMessage: null,
  narrative: INITIAL_NARRATIVE_STATE,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const settingsMgrRef = useRef<SettingsManager | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [settings, setSettings] = useState<GameSettings>(() => {
    const mgr = new SettingsManager();
    settingsMgrRef.current = mgr;
    return mgr.get();
  });
  const [subModal, setSubModal] = useState<ActiveSubModal>(null);
  const [docId, setDocId] = useState<string | null>(null);
  const [quitScreen, setQuitScreen] = useState(false);
  const [quests, setQuests] = useState<QuestData[]>([]);
  const [knownGuests, setKnownGuests] = useState<string[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [endingSummary, setEndingSummary] = useState<EndingSummary | null>(null);

  // Simulator interactive station modals
  const [pmsOpen, setPmsOpen] = useState(false);
  const [pmsState, setPmsState] = useState<PmsState | null>(null);
  const [kitchenOpen, setKitchenOpen] = useState(false);
  const [foodOrders, setFoodOrders] = useState<FoodOrder[]>([]);
  const [activeTrayOrderId, setActiveTrayOrderId] = useState<string | null>(null);
  const [repairModal, setRepairModal] = useState<ActiveRepairModal | null>(null);
  const [knockModal, setKnockModal] = useState<ActiveKnockModal | null>(null);

  const syncPmsData = () => {
    const eng = engineRef.current;
    if (!eng) return;
    setPmsState(eng.getPmsState());
    setFoodOrders(eng.getFoodOrders());
  };

  const syncKitchenData = () => {
    const eng = engineRef.current;
    if (!eng) return;
    setFoodOrders(eng.getFoodOrders());
    setActiveTrayOrderId(eng.getActiveTrayOrderId());
  };

  useEffect(() => {
    const mount = canvasMountRef.current;
    const mgr = settingsMgrRef.current ?? new SettingsManager();
    settingsMgrRef.current = mgr;
    if (!mount) return;

    const engine = new GameEngine(mount, mgr.get(), {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onOpenDocument: (id) => setDocId(id),
      onEndingReached: (summary) => setEndingSummary(summary),
      onOpenPms: () => {
        engine.onPmsOpened();
        setPmsState(engine.getPmsState());
        setFoodOrders(engine.getFoodOrders());
        setPmsOpen(true);
      },
      onOpenKitchen: () => {
        setFoodOrders(engine.getFoodOrders());
        setActiveTrayOrderId(engine.getActiveTrayOrderId());
        setKitchenOpen(true);
      },
      onOpenRepair: (modal) => {
        setRepairModal(modal);
      },
      onOpenRoomKnock: (modal) => {
        setKnockModal(modal);
      },
      onToggleModal: (modal) => {
        if (modal === 'pause') {
          setSubModal(null);
          setDocId(null);
          setPmsOpen(false);
          setKitchenOpen(false);
          setRepairModal(null);
          setKnockModal(null);
        } else if (modal === 'journal') {
          setQuests(engine.getQuests());
          setKnownGuests(engine.getKnownGuestIds());
          setSubModal((prev) => {
            const next = prev === 'journal' ? null : 'journal';
            engine.setModalOpen(next !== null);
            return next;
          });
        } else if (modal === 'inventory') {
          setInventory(engine.getInventory());
          setSubModal((prev) => {
            const next = prev === 'inventory' ? null : 'inventory';
            engine.setModalOpen(next !== null);
            return next;
          });
        }
      },
    });

    engineRef.current = engine;
    const unsub = mgr.subscribe((next) => {
      setSettings(next);
      engine.applySettings(next);
    });

    return () => {
      unsub();
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (docId && (e.code === 'Escape' || e.code === 'KeyE')) {
        e.preventDefault();
        setDocId(null);
        const stillOpen = Boolean(subModal || pmsOpen || kitchenOpen || repairModal || knockModal);
        engineRef.current?.setModalOpen(stillOpen);
        return;
      }
      if (pmsOpen && e.code === 'Escape') {
        e.preventDefault();
        setPmsOpen(false);
        engineRef.current?.onPmsClosed();
        engineRef.current?.setModalOpen(false);
        return;
      }
      if (kitchenOpen && e.code === 'Escape') {
        e.preventDefault();
        setKitchenOpen(false);
        engineRef.current?.setModalOpen(false);
        return;
      }
      if (repairModal && e.code === 'Escape') {
        e.preventDefault();
        setRepairModal(null);
        engineRef.current?.setModalOpen(false);
        return;
      }
      if (knockModal && e.code === 'Escape') {
        e.preventDefault();
        setKnockModal(null);
        engineRef.current?.setModalOpen(false);
        return;
      }
      if (subModal === 'journal' && (e.code === 'Tab' || e.code === 'Escape')) {
        e.preventDefault();
        setSubModal(null);
        engineRef.current?.setModalOpen(false);
      } else if (subModal === 'inventory' && e.code === 'Tab') {
        e.preventDefault();
        if (engineRef.current) {
          setQuests(engineRef.current.getQuests());
          setKnownGuests(engineRef.current.getKnownGuestIds());
        }
        setSubModal('journal');
      } else if (subModal === 'inventory' && (e.code === 'KeyI' || e.code === 'Escape')) {
        e.preventDefault();
        setSubModal(null);
        engineRef.current?.setModalOpen(false);
      } else if ((subModal === 'settings' || subModal === 'controls') && e.code === 'Escape') {
        e.preventDefault();
        setSubModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subModal, docId, pmsOpen, kitchenOpen, repairModal, knockModal]);

  const anySimulatorModalOpen = Boolean(pmsOpen || kitchenOpen || repairModal || knockModal);

  const handleCloseSubModal = () => {
    setSubModal(null);
    if (hud.screen === 'playing' && !docId && !anySimulatorModalOpen) {
      engineRef.current?.setModalOpen(false);
    }
  };

  const handleCloseDoc = () => {
    setDocId(null);
    if (hud.screen === 'playing' && !subModal && !anySimulatorModalOpen) {
      engineRef.current?.setModalOpen(false);
    }
  };

  const closeAllSimModals = () => {
    if (pmsOpen) {
      engineRef.current?.onPmsClosed();
    }
    setPmsOpen(false);
    setKitchenOpen(false);
    setRepairModal(null);
    setKnockModal(null);
    if (hud.screen === 'playing' && !subModal && !docId) {
      engineRef.current?.setModalOpen(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Isolated WebGL Canvas Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Main Menu */}
      {hud.screen === 'menu' && (
        <MainMenu
          onNewGame={() => {
            setSubModal(null);
            setDocId(null);
            setEndingSummary(null);
            setPmsOpen(false);
            setKitchenOpen(false);
            setRepairModal(null);
            setKnockModal(null);
            engineRef.current?.startNewGame();
          }}
          onContinue={() => {
            setSubModal(null);
            setDocId(null);
            setEndingSummary(null);
            setPmsOpen(false);
            setKitchenOpen(false);
            setRepairModal(null);
            setKnockModal(null);
            engineRef.current?.continueGame();
          }}
          onOpenSettings={() => setSubModal('settings')}
          onOpenControls={() => setSubModal('controls')}
          onQuit={() => setQuitScreen(true)}
          quitScreen={quitScreen}
          onReturnFromQuit={() => setQuitScreen(false)}
          subModalOpen={subModal !== null}
          onNavigateSound={() => engineRef.current?.playMenuMove()}
          onConfirmSound={() => engineRef.current?.playMenuConfirm()}
        />
      )}

      {/* Active Gameplay HUD */}
      <HUD
        hud={hud}
        onRetryFromCatch={() => engineRef.current?.retryFromCatch()}
        onAdvanceSubtitle={() => engineRef.current?.advanceSubtitleDialogue()}
        onSubtitleTypingComplete={() => engineRef.current?.completeDialogueTyping()}
      />

      {/* Interactive Branching Dialogue Box */}
      {hud.screen === 'playing' &&
        hud.activeDialogue &&
        !docId &&
        !subModal &&
        !anySimulatorModalOpen && (
          <DialogueBox
            dialogue={hud.activeDialogue}
            lineSeq={hud.dialogueLineSeq}
            revealed={hud.dialogueTextRevealed}
            onTypingComplete={() => engineRef.current?.completeDialogueTyping()}
            onSelectChoice={(cid) => engineRef.current?.selectDialogueChoice(cid)}
            onAdvance={() => engineRef.current?.advanceDialogue()}
          />
        )}

      {/* Pause Menu */}
      {hud.screen === 'paused' && !subModal && (
        <PauseMenu
          onResume={() => engineRef.current?.setPaused(false)}
          onSave={() => engineRef.current?.saveCurrentGame()}
          onOpenSettings={() => setSubModal('settings')}
          onOpenControls={() => setSubModal('controls')}
          onMainMenu={() => {
            setSubModal(null);
            setPmsOpen(false);
            setKitchenOpen(false);
            setRepairModal(null);
            setKnockModal(null);
            engineRef.current?.returnToMenu();
          }}
        />
      )}

      {/* Night Complete Transition */}
      {hud.screen === 'nightComplete' && (
        <NightTransitionModal
          completedNight={hud.night}
          onNextNight={() => engineRef.current?.startNextNight()}
          onMainMenu={() => engineRef.current?.returnToMenu()}
        />
      )}

      {/* 4 Endings Modal */}
      {hud.screen === 'ending' && endingSummary && (
        <EndingModal
          summary={endingSummary}
          onRestart={() => {
            setEndingSummary(null);
            engineRef.current?.startNewGame();
          }}
          onMainMenu={() => {
            setEndingSummary(null);
            engineRef.current?.returnToMenu();
          }}
        />
      )}

      {/* Modals */}
      {subModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={(p) => settingsMgrRef.current?.update(p)}
          onClose={handleCloseSubModal}
        />
      )}

      {subModal === 'controls' && <ControlsModal onClose={handleCloseSubModal} />}

      {subModal === 'journal' && (
        <QuestJournalModal
          quests={quests}
          knownGuestIds={knownGuests}
          narrative={hud.narrative}
          night={hud.night}
          onClose={handleCloseSubModal}
        />
      )}

      {subModal === 'inventory' && (
        <InventoryModal
          items={inventory}
          docOpen={Boolean(docId)}
          onClose={handleCloseSubModal}
          onOpenDocument={(id) => setDocId(id)}
          onPlayAudioRecord={(id) => {
            setSubModal(null);
            engineRef.current?.playAudioRecordingDoc(id);
          }}
          onEquipTool={(tool) => {
            engineRef.current?.equipToolFromInventory(tool);
            handleCloseSubModal();
          }}
          onDropItem={(id) => {
            engineRef.current?.dropOrUnequipInventoryItem(id);
            setInventory(engineRef.current?.getInventory() ?? []);
          }}
        />
      )}

      {pmsOpen && pmsState && (
        <ReceptionComputerModal
          night={hud.night}
          pms={pmsState}
          orders={foodOrders}
          powerOutage={hud.powerOutage}
          onSaveGame={() => engineRef.current?.saveCurrentGame()}
          onCheckInOut={(recordId, action) => {
            engineRef.current?.pmsCheckInOut(recordId, action);
            syncPmsData();
          }}
          onAddNewGuest={(name, room) => {
            engineRef.current?.pmsAddNewGuest(name, room);
            syncPmsData();
          }}
          onCreateOrder={(guestId, guestName, room, dishId, drinkId) => {
            engineRef.current?.pmsCreateOrder(guestId, guestName, room, dishId, drinkId);
            syncPmsData();
          }}
          onAddComplaint={(guest, room, text) => {
            engineRef.current?.pmsAddComplaint(guest, room, text);
            syncPmsData();
          }}
          onResolveLostItem={(itemId) => {
            engineRef.current?.pmsResolveLostItem(itemId);
            syncPmsData();
          }}
          onRenderCctv={(camIdx, canvas) => engineRef.current?.renderCctvFeed(camIdx, canvas)}
          onClose={closeAllSimModals}
        />
      )}

      {kitchenOpen && (
        <KitchenStationModal
          orders={foodOrders}
          activeTrayOrderId={activeTrayOrderId}
          powerOutage={hud.powerOutage}
          onAssembleOrder={(orderId, dishId, drinkId) => {
            engineRef.current?.kitchenAssembleOrder(orderId, dishId, drinkId);
            syncKitchenData();
            closeAllSimModals();
          }}
          onClose={closeAllSimModals}
        />
      )}

      {repairModal && (
        <RepairPuzzleModal
          modal={repairModal}
          onSuccess={() => {
            engineRef.current?.resolveRepairModal(repairModal.puzzleId, repairModal.contextId);
            closeAllSimModals();
          }}
          onClose={closeAllSimModals}
        />
      )}

      {knockModal && (
        <RoomKnockModal
          modal={knockModal}
          onAction={(action) => {
            engineRef.current?.resolveRoomKnock(knockModal.orderId, action);
            closeAllSimModals();
          }}
          onClose={closeAllSimModals}
        />
      )}

      {docId && <DocumentViewer docId={docId} onClose={handleCloseDoc} />}
    </div>
  );
}
