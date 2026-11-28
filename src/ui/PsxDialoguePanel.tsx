import React, { useEffect, useRef } from 'react';
import { DialogueChoice } from '../types/game';
import { useTypewriterText } from './useTypewriterText';

interface PsxDialoguePanelProps {
  speaker: string;
  text: string;
  lineSeq: number;
  revealed: boolean;
  choices?: DialogueChoice[];
  onTypingComplete: () => void;
  onAdvance: () => void;
  onSelectChoice?: (choiceId: string) => void;
}

const BAYER4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

const DialogueGrainCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 320;
    const h = 64;
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let frame = 0;
    let timerId: number | null = null;

    const renderNoise = () => {
      frame += 1;
      const vhsRow = frame % 17 === 0 ? (frame * 13) % h : -1;
      for (let y = 0; y < h; y++) {
        const isVhsLine = y === vhsRow;
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const bayer = BAYER4[(x & 3) + ((y & 3) << 2)];
          const n = ((x * 73856093) ^ (y * 19349663) ^ (frame * 83492791)) >>> 0;
          const rnd = (n & 255) / 255;

          if (isVhsLine && rnd > 0.45) {
            data[idx] = 140;
            data[idx + 1] = 130;
            data[idx + 2] = 122;
            data[idx + 3] = 20;
          } else if (rnd * 16 > bayer + 12.2) {
            const lum = 88 + ((n >> 9) & 35);
            data[idx] = lum;
            data[idx + 1] = lum - 5;
            data[idx + 2] = lum - 10;
            data[idx + 3] = 14;
          } else {
            data[idx] = 0;
            data[idx + 1] = 0;
            data[idx + 2] = 0;
            data[idx + 3] = 0;
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    renderNoise();
    if (!reducedMotion) {
      timerId = window.setInterval(renderNoise, 115);
    }

    return () => {
      if (timerId !== null) window.clearInterval(timerId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={64}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

export const PsxDialoguePanel: React.FC<PsxDialoguePanelProps> = ({
  speaker,
  text,
  lineSeq,
  revealed,
  choices,
  onTypingComplete,
  onAdvance,
  onSelectChoice,
}) => {
  const { shownText, isTyping } = useTypewriterText(
    text,
    lineSeq,
    revealed,
    onTypingComplete,
  );
  const hasChoices = Boolean(choices && choices.length > 0);

  return (
    <div className="fixed inset-x-0 bottom-5 sm:bottom-6 z-30 flex justify-center px-4 pointer-events-none select-none">
      <div
        role={hasChoices ? undefined : 'button'}
        tabIndex={hasChoices ? undefined : 0}
        onClick={() => {
          if (isTyping || !hasChoices) {
            onAdvance();
          }
        }}
        onKeyDown={(e) => {
          if (!hasChoices && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onAdvance();
          }
        }}
        className={`pointer-events-auto relative w-[84vw] max-w-[1140px] bg-[#060507]/[0.92] border border-[#3d342b] shadow-[inset_0_0_0_1px_#1b1612] px-6 py-4 sm:px-8 sm:py-5 overflow-hidden ${
          isTyping || !hasChoices ? 'cursor-pointer' : ''
        }`}
      >
        {/* Subtle low-res PSX dither grain, VHS interference & CRT scanlines */}
        <DialogueGrainCanvas />
        <div className="psx-scanlines pointer-events-none absolute inset-0 opacity-35" />

        <div className="relative z-10">
          {/* Dynamic Speaker Name in dark blood-red */}
          <div className="psx-menu-font psx-menu-shadow text-sm sm:text-[15px] font-bold tracking-[0.22em] text-[#b32222] uppercase mb-3">
            {speaker}
          </div>

          {/* Dialogue Body Text */}
          <p className="psx-menu-font psx-menu-shadow text-[15px] sm:text-[17px] leading-[1.6] tracking-[0.03em] text-[#d2ccc0] break-words whitespace-pre-wrap min-h-[3.2rem] pr-7">
            {shownText}
          </p>

          {/* Branching Choices (unboxed PS1 survival horror options) */}
          {hasChoices && !isTyping && (
            <div className="mt-4 pt-3 border-t border-[#221c17] space-y-1.5">
              {choices!.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectChoice?.(choice.id);
                  }}
                  className="psx-menu-font psx-menu-shadow w-full bg-transparent border-0 p-0 py-1 text-left text-sm sm:text-[15px] tracking-[0.04em] text-[#9b9489] hover:text-[#c72828] flex items-baseline gap-3 cursor-pointer transition-colors duration-75"
                >
                  <span className="text-[#b32222] font-bold shrink-0">[{idx + 1}]</span>
                  <span>{choice.text}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Bottom-right subtle blinking triangle continue indicator */}
        {!isTyping && !hasChoices && (
          <span
            aria-label="Devam Et"
            className="psx-dialogue-caret pointer-events-none absolute bottom-3 right-4 z-10 text-[#b32222] text-xs leading-none"
          >
            ▼
          </span>
        )}
      </div>
    </div>
  );
};
