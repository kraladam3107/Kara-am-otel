import React from 'react';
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
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-black/90 border border-amber-700 px-4 py-2 text-xs tracking-wider text-amber-200 uppercase text-center">
            SAKLANILIYOR: {hud.hidingSpotName} · Çıkmak için [E]
          </div>
        </>
      )}

      {/* Top Left: Night, Time, Area & Compact Active Objectives (max 3) */}
      <div className="absolute top-4 left-4 max-w-sm space-y-2">
        <div className="bg-black/80 border border-stone-700 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs tracking-widest text-amber-300 uppercase tabular-nums">
            <span>GECE {hud.night}/5</span>
            <span className="text-stone-500">|</span>
            <span>{hud.hotelHour}</span>
            <span className="text-stone-500">|</span>
            <span className="text-stone-300">{hud.currentArea}</span>
            {hud.powerOutage && (
              <>
                <span className="text-stone-500">|</span>
                <span className="text-red-400">ELEKTRİK KESİK</span>
              </>
            )}
          </div>
        </div>

        <div className="psx-quest-box bg-black/75 border-l-2 border-amber-500 px-3 py-2 space-y-1">
          <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-amber-400 uppercase">
            <span className="flex items-center gap-1.5">
              <span className="psx-quest-beacon" />
              <span>AKTİF GÖREVLER</span>
            </span>
            <span className="text-stone-400">
              {hud.completedQuestCount}/{hud.totalQuestCount}
            </span>
          </div>
          {hud.activeQuestsSummary.length > 0 ? (
            <ul className="space-y-1">
              {hud.activeQuestsSummary.map((q, idx) => (
                <li
                  key={q.id}
                  className={`text-[11px] leading-snug flex gap-1.5 ${
                    idx === 0 && !q.optional ? 'text-amber-50 psx-quest-primary-glow' : 'text-stone-100'
                  }`}
                >
                  <span className={q.optional ? 'text-stone-400' : 'text-amber-400'}>[ ]</span>
                  <span>{q.nextObjective}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-xs text-amber-50 psx-quest-primary-glow leading-snug">
              {hud.activeObjectiveText}
            </div>
          )}
        </div>
      </div>

      {/* Top Right: Pointer Lock / Shortcut Hint */}
      {!dialogueActive && (
        <div className="absolute top-4 right-4 text-right space-y-1.5">
          {hud.screen === 'playing' && !hud.pointerLocked && !hud.caughtByEsref && (
            <div className="bg-amber-950/90 border border-amber-500 px-3 py-1.5 text-xs tracking-wider text-amber-100 uppercase">
              Fareyi kilitlemek için ekrana tıklayın
            </div>
          )}
          <div className="bg-black/75 border border-stone-800 px-2.5 py-1 text-[10px] tracking-widest text-stone-400 uppercase">
            [TAB] Görevler · [I] Envanter · [Q] Ses · [ESC] Duraklat
          </div>
        </div>
      )}

      {/* Night 1 Starter Control Hint */}
      {hud.starterTip && !hud.toastMessage && !hud.caughtByEsref && !hud.subtitle && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/85 border border-stone-700 px-4 py-1.5 text-[11px] tracking-wider text-stone-300 text-center max-w-xl">
          {hud.starterTip}
        </div>
      )}

      {/* Toast Notification */}
      {hud.toastMessage && !hud.caughtByEsref && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/90 border border-amber-700 px-4 py-2 text-xs tracking-wider text-amber-200 uppercase text-center max-w-md">
          {hud.toastMessage}
        </div>
      )}

      {/* Center Crosshair & Interaction Prompt */}
      {hud.screen === 'playing' && !inDialogue && !hud.isHiding && !hud.caughtByEsref && !hud.subtitle && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div
            className={`w-1.5 h-1.5 border ${
              hud.interactTarget
                ? 'bg-amber-300 border-amber-100 scale-125'
                : 'bg-stone-200/70 border-black/60'
            }`}
          />
          {hud.interactTarget && (
            <div className="mt-5 bg-black/85 border border-amber-700/80 px-3.5 py-1.5 text-xs tracking-wider text-amber-100">
              {hud.interactTarget.prompt}
            </div>
          )}
        </div>
      )}

      {/* Bottom Left & Right HUD Corner Indicators (hidden cleanly during dialogue) */}
      {!dialogueActive && (
        <>
          <div className="absolute bottom-4 left-4 bg-black/80 border border-stone-700 px-3 py-2 space-y-1 text-[11px] tracking-wider uppercase tabular-nums">
            <div className="flex items-center gap-3">
              <span className={hud.flashlightOn ? 'text-amber-300' : 'text-stone-500'}>
                [F] FENER: {hud.flashlightOn ? 'AÇIK' : 'KAPALI'}
              </span>
              <span className="text-stone-400">PİL %{hud.battery}</span>
              <span className={noisePct > 65 ? 'text-red-400' : noisePct > 25 ? 'text-amber-300' : 'text-stone-400'}>
                SES %{noisePct}
              </span>
            </div>
            <div className="flex items-center gap-3 text-stone-400">
              <span>DAYANIKLILIK %{hud.stamina}</span>
              <span>KANIT: {hud.narrative.foundEvidence.length}</span>
              {hud.isCrouching && !hud.isHiding && <span className="text-amber-400">ÇÖMELİK</span>}
              {hud.isHiding && <span className="text-emerald-400">GİZLİ</span>}
            </div>
          </div>

          <div className="absolute bottom-4 right-4 bg-black/80 border border-stone-700 px-3 py-2 text-right space-y-1 text-[11px] tracking-wider uppercase">
            <div className="text-amber-300">
              ELDE: {hud.heldToolLabel}
            </div>
            {hud.heldTrayText && (
              <div className="text-[10px] text-emerald-300">{hud.heldTrayText}</div>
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
