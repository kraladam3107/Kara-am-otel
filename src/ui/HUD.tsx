import React, { useEffect, useRef, useState } from 'react';
import { HudSnapshot } from '../types/game';
import { PsxDialoguePanel } from './PsxDialoguePanel';

interface HUDProps {
  hud: HudSnapshot;
  onRetryFromCatch: () => void;
  onAdvanceSubtitle?: () => void;
  onSubtitleTypingComplete?: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  hud,
  onRetryFromCatch,
  onAdvanceSubtitle,
  onSubtitleTypingComplete,
}) => {
  const [newQuestBanner, setNewQuestBanner] = useState(false);
  const prevQuestIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (hud.screen === 'menu' || hud.screen === 'nightComplete' || hud.screen === 'ending') {
      prevQuestIdRef.current = null;
      setNewQuestBanner(false);
      return;
    }
    if (hud.screen === 'playing' && hud.activeQuestId && hud.activeQuestId !== prevQuestIdRef.current) {
      prevQuestIdRef.current = hud.activeQuestId;
      setNewQuestBanner(true);
      const timer = window.setTimeout(() => setNewQuestBanner(false), 3800);
      return () => window.clearTimeout(timer);
    }
  }, [hud.activeQuestId, hud.screen]);

  const inDialogue = Boolean(hud.activeDialogue);
  const subtitleVisible = Boolean(hud.subtitle && !inDialogue && !hud.caughtByEsref);
  const dialogueActive = inDialogue || subtitleVisible;
  if (hud.screen !== 'playing' && hud.screen !== 'opening') return null;
  const noisePct = Math.round(hud.noiseLevel * 100);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none">
      {/* Wardrobe Hiding Peek Frame */}
      {hud.isHiding && !hud.caughtByEsref && (
        <>
          <div className="absolute inset-y-0 left-0 w-[18vw] bg-black/95 border-r-4 border-stone-900" />
          <div className="absolute inset-y-0 right-0 w-[18vw] bg-black/95 border-l-4 border-stone-900" />
          <div className="absolute top-0 inset-x-0 h-[10vh] bg-black/90" />
          {!dialogueActive && (
            <div className="absolute bottom-28 left-1/2 -translate-x-1/2 psx-menu-font psx-menu-shadow text-xs tracking-wider text-[#ccc5b7] uppercase text-center">
              SAKLANILIYOR: {hud.hidingSpotName} · ÇIKMAK İÇİN [E]
            </div>
          )}
        </>
      )}

      {/* Top Left: Minimal Unboxed Night / Time / Area & Single Active Objective */}
      <div className="absolute top-4 left-5 max-w-md space-y-1.5 psx-menu-font psx-menu-shadow">
        <div className="flex flex-wrap items-center gap-2 text-[11px] tracking-widest text-[#b8b0a0] uppercase tabular-nums">
          <span className="text-[#c9c0ae]">GECE {hud.night}/5</span>
          <span className="text-stone-600">|</span>
          <span>{hud.hotelHour}</span>
          <span className="text-stone-600">|</span>
          <span className="text-[#9e9688]">{hud.currentArea}</span>
          {hud.powerOutage && (
            <>
              <span className="text-stone-600">|</span>
              <span className="text-[#a83b32]">ELEKTRİK KESİK</span>
            </>
          )}
        </div>

        <div className="space-y-0.5">
          {newQuestBanner && (
            <div className="text-[10px] tracking-[0.24em] text-[#a83b32] uppercase">
              YENİ GÖREV
            </div>
          )}
          <div className="text-xs leading-snug text-[#d2ccc0]">
            ▪ {hud.activeObjectiveText}
          </div>
        </div>
      </div>

      {/* Top Right: Pointer Lock / Shortcut Hint */}
      {!dialogueActive && (
        <div className="absolute top-4 right-5 text-right space-y-1 psx-menu-font psx-menu-shadow">
          {hud.screen === 'playing' && !hud.pointerLocked && !hud.caughtByEsref && (
            <div className="text-[11px] tracking-wider text-[#cfc6b4] uppercase">
              Fareyi kilitlemek için ekrana tıklayın
            </div>
          )}
          <div className="text-[10px] tracking-widest text-stone-400 uppercase">
            [TAB] Görevler · [I] Envanter · [Q] Ses · [ESC] Duraklat
          </div>
        </div>
      )}

      {/* Night 1 Starter Control Hint */}
      {hud.starterTip && !hud.toastMessage && !hud.caughtByEsref && !dialogueActive && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 psx-menu-font psx-menu-shadow text-[11px] tracking-wider text-[#b8b0a0] text-center max-w-xl">
          {hud.starterTip}
        </div>
      )}

      {/* Minimal PS1 Bottom Text Notification (no boxes, no borders, hidden during dialogue) */}
      {hud.toastMessage && !hud.caughtByEsref && !dialogueActive && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 psx-menu-font psx-menu-shadow text-xs tracking-wider text-[#ccc5b7] text-center max-w-lg px-4">
          {hud.toastMessage}
        </div>
      )}

      {/* Center Crosshair & Unboxed Interaction Prompt */}
      {hud.screen === 'playing' && !inDialogue && !hud.isHiding && !hud.caughtByEsref && !hud.subtitle && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div
            className={`w-1.5 h-1.5 ${
              hud.interactTarget ? 'bg-[#ded8ca] scale-125' : 'bg-stone-300/65'
            }`}
          />
          {hud.interactTarget && (
            <div className="mt-5 psx-menu-font psx-menu-shadow text-xs tracking-wider text-[#d6d0c4] text-center">
              {hud.interactTarget.prompt}
            </div>
          )}
        </div>
      )}

      {/* Bottom Left & Right HUD Corner Indicators (hidden cleanly during dialogue) */}
      {!dialogueActive && (
        <>
          <div className="absolute bottom-4 left-5 psx-menu-font psx-menu-shadow space-y-0.5 text-[11px] tracking-wider uppercase tabular-nums">
            <div className="flex items-center gap-3">
              <span className={hud.flashlightOn ? 'text-[#d2ccc0]' : 'text-stone-500'}>
                [F] FENER: {hud.flashlightOn ? 'AÇIK' : 'KAPALI'}
              </span>
              <span className="text-[#9e9688]">PİL %{hud.battery}</span>
              <span className={noisePct > 65 ? 'text-[#a83b32]' : noisePct > 25 ? 'text-[#c4b496]' : 'text-[#9e9688]'}>
                SES %{noisePct}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[#8f887b]">
              <span>DAYANIKLILIK %{hud.stamina}</span>
              <span>KANIT: {hud.narrative.foundEvidence.length}</span>
              {hud.isCrouching && !hud.isHiding && <span className="text-[#c4b496]">ÇÖMELİK</span>}
              {hud.isHiding && <span className="text-[#9eb09b]">GİZLİ</span>}
            </div>
          </div>

          <div className="absolute bottom-4 right-5 psx-menu-font psx-menu-shadow text-right space-y-0.5 text-[11px] tracking-wider uppercase">
            <div className="text-[#c9c0ae]">
              ELDE: {hud.heldToolLabel}
            </div>
            {hud.heldTrayText && (
              <div className="text-[10px] text-[#b4c4ae]">{hud.heldTrayText}</div>
            )}
            <div className="text-[10px] text-stone-500">
              [1] Süpürge · [2] Paspas · [3] Bez · [G] Bırak
            </div>
          </div>
        </>
      )}

      {/* Unified PS1 Horror Dialogue Box for linear/monologue/phone lines */}
      {subtitleVisible && hud.subtitle && (
        <PsxDialoguePanel
          speaker={hud.subtitle.speaker}
          text={hud.subtitle.text}
          lineSeq={hud.dialogueLineSeq}
          revealed={hud.dialogueTextRevealed}
          onTypingComplete={() => onSubtitleTypingComplete?.()}
          onAdvance={() => onAdvanceSubtitle?.()}
        />
      )}

      {/* Caught by Eşref Overlay */}
      {hud.caughtByEsref && (
        <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center bg-black/90 p-4">
          <div className="psx-panel max-w-md w-full p-7 text-center space-y-5 border-red-900">
            <div className="text-xs tracking-[0.35em] text-red-500 uppercase">
              TEHLİKE
            </div>
            <h2 className="text-2xl tracking-[0.22em] text-red-300 uppercase">
              Eşref Seni Yakaladı
            </h2>
            <p className="text-xs text-stone-300 leading-relaxed">
              Karanlık koridorda ayak seslerini takip etti. Fenerini kapatıp çömelerek ilerleyebilir,
              gardıroplara saklanabilir veya [Q] ile dikkatini başka yöne çekebilirsin.
            </p>
            <button
              type="button"
              onClick={onRetryFromCatch}
              className="psx-btn w-full py-2.5 text-xs tracking-widest uppercase border-red-800 text-red-100 cursor-pointer"
            >
              Resepsiyon Arkasından Devam Et
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
