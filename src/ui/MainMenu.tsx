import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SaveManager } from '../game/save/SaveManager';

interface MainMenuProps {
  onNewGame: () => void;
  onContinue: () => void;
  onOpenSettings: () => void;
  onOpenControls: () => void;
  onQuit: () => void;
  quitScreen: boolean;
  onReturnFromQuit: () => void;
  subModalOpen?: boolean;
  onNavigateSound?: () => void;
  onConfirmSound?: () => void;
}

interface MenuEntry {
  id: 'new' | 'continue' | 'settings' | 'controls' | 'quit';
  label: string;
  disabled?: boolean;
  action: () => void;
}

// 4x4 Bayer threshold matrix normalized 0..15 for authentic PSX ordered dither grain
const BAYER4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

const VhsDitherOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 320;
    const h = 180;
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let frame = 0;
    let timerId: number | null = null;

    const drawFrame = () => {
      frame += 1;
      const glitchRow = frame % 19 === 0 ? (frame * 37) % h : -1;
      const glitchHeight = 2 + (frame % 3);

      for (let y = 0; y < h; y++) {
        const isGlitchBand =
          glitchRow >= 0 && y >= glitchRow && y < glitchRow + glitchHeight;
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const bayer = BAYER4[(x & 3) + ((y & 3) << 2)];
          // Fast deterministic-ish per-pixel noise mixed with Bayer matrix
          const n = ((x * 73856093) ^ (y * 19349663) ^ (frame * 83492791)) >>> 0;
          const rnd = (n & 255) / 255;

          if (isGlitchBand && rnd > 0.38) {
            const v = 130 + ((n >> 8) & 63);
            data[idx] = v;
            data[idx + 1] = v - 6;
            data[idx + 2] = v - 10;
            data[idx + 3] = 26;
          } else if (rnd * 16 > bayer + 11.4) {
            const lum = 90 + ((n >> 10) & 45);
            data[idx] = lum;
            data[idx + 1] = lum - 4;
            data[idx + 2] = lum - 8;
            data[idx + 3] = 17;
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

    drawFrame();
    if (!reducedMotion) {
      timerId = window.setInterval(drawFrame, 95);
    }

    return () => {
      if (timerId !== null) window.clearInterval(timerId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={180}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 w-full h-full opacity-55"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

export const MainMenu: React.FC<MainMenuProps> = ({
  onNewGame,
  onContinue,
  onOpenSettings,
  onOpenControls,
  onQuit,
  quitScreen,
  onReturnFromQuit,
  subModalOpen = false,
  onNavigateSound,
  onConfirmSound,
}) => {
  const hasSave = SaveManager.hasSave();

  const items: MenuEntry[] = useMemo(
    () => [
      { id: 'new', label: 'YENİ OYUN', action: onNewGame },
      { id: 'continue', label: 'DEVAM ET', disabled: !hasSave, action: onContinue },
      {
        id: 'settings',
        label: 'AYARLAR',
        action: () => {
          onConfirmSound?.();
          onOpenSettings();
        },
      },
      {
        id: 'controls',
        label: 'KONTROLLER',
        action: () => {
          onConfirmSound?.();
          onOpenControls();
        },
      },
      {
        id: 'quit',
        label: 'OYUNDAN ÇIK',
        action: () => {
          onConfirmSound?.();
          onQuit();
        },
      },
    ],
    [hasSave, onNewGame, onContinue, onOpenSettings, onOpenControls, onQuit, onConfirmSound],
  );

  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const moveSelection = useCallback(
    (delta: 1 | -1) => {
      setSelectedIndex((prev) => {
        let next = prev;
        for (let step = 0; step < items.length; step++) {
          next = (next + delta + items.length) % items.length;
          if (!items[next].disabled) break;
        }
        if (next !== prev) onNavigateSound?.();
        return next;
      });
    },
    [items, onNavigateSound],
  );

  useEffect(() => {
    if (items[selectedIndex]?.disabled) {
      setSelectedIndex(0);
    }
  }, [items, selectedIndex]);

  useEffect(() => {
    if (quitScreen || subModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        moveSelection(1);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        moveSelection(-1);
      } else if (e.code === 'Home') {
        e.preventDefault();
        setSelectedIndex(0);
        onNavigateSound?.();
      } else if (e.code === 'End') {
        e.preventDefault();
        const lastIdx = items.length - 1;
        setSelectedIndex(lastIdx);
        onNavigateSound?.();
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        const active = items[selectedIndex];
        if (active && !active.disabled) {
          active.action();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quitScreen, subModalOpen, items, selectedIndex, moveSelection, onNavigateSound]);

  useEffect(() => {
    if (!quitScreen) return;
    const onQuitKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
        e.preventDefault();
        onConfirmSound?.();
        onReturnFromQuit();
      }
    };
    window.addEventListener('keydown', onQuitKey);
    return () => window.removeEventListener('keydown', onQuitKey);
  }, [quitScreen, onReturnFromQuit, onConfirmSound]);

  if (quitScreen) {
    return (
      <div className="fixed inset-0 z-30 bg-[#040405] flex flex-col justify-center pl-10 sm:pl-16 md:pl-24 pr-8 select-none">
        <VhsDitherOverlay />
        <div className="psx-scanlines pointer-events-none fixed inset-0 opacity-45" />
        <div className="relative z-10 max-w-md space-y-6">
          <h2 className="psx-title-font psx-menu-shadow text-2xl sm:text-3xl tracking-[0.14em] text-[#c4bdb0] uppercase">
            OTURUM SONLANDIRILDI
          </h2>
          <p className="psx-menu-font psx-menu-shadow text-xs sm:text-sm leading-relaxed text-[#78726a]">
            Kaset durduruldu. Karaçam Oteli karanlıkta beklemeye devam ediyor.
          </p>
          <button
            type="button"
            onClick={() => {
              onConfirmSound?.();
              onReturnFromQuit();
            }}
            className="psx-menu-font psx-menu-shadow inline-flex items-center gap-2 bg-transparent border-0 p-0 py-2 text-sm tracking-[0.22em] text-[#b92424] hover:text-[#cf3030] uppercase cursor-pointer focus-visible:outline-1 focus-visible:outline-[#b92424]"
          >
            <span aria-hidden="true">&gt;</span>
            <span>ANA MENÜYE DÖN</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-20 select-none overflow-hidden">
      {/* SVG micro-erosion filter for raw 1998 bitmap title texture */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="psx-title-erode" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04 0.13"
              numOctaves="2"
              seed="17"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.7"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Subtle left-edge shadow scrim keeping hotel, porch light, and asphalt clearly visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(2,2,3,0.72) 0%, rgba(2,2,3,0.36) 24%, rgba(0,0,0,0) 48%)',
        }}
      />

      {/* Low-res PSX dithering grain + light VHS interference + CRT scanlines */}
      <div className="pointer-events-none fixed inset-0 opacity-45">
        <VhsDitherOverlay />
      </div>
      <div className="psx-scanlines pointer-events-none fixed inset-0 opacity-30" />

      {/* Main Content Layout: Top-left title + Left vertical raw text menu */}
      <div className="relative z-10 h-full flex flex-col justify-between pt-12 pb-14 pl-8 sm:pl-14 md:pt-16 md:pb-20 md:pl-20 pr-8">
        {/* Top-left Title Block */}
        <header className="psx-vhs-jitter inline-block w-fit">
          <h1
            className="psx-title-font psx-menu-shadow text-[3.1rem] sm:text-[4.4rem] md:text-[5.35rem] leading-[0.9] tracking-[0.09em] font-semibold text-[#d6d0c3] uppercase"
            style={{ filter: 'url(#psx-title-erode)' }}
          >
            KARAÇAM
          </h1>
          {/* Tapered dark-red slash underline matching 1990s horror title treatment */}
          <div
            aria-hidden="true"
            className="mt-2.5 h-[3px] w-full"
            style={{
              background:
                'linear-gradient(90deg, #991616 0%, #cc2222 38%, #8c1212 76%, transparent 100%)',
            }}
          />
          <p className="psx-menu-font psx-menu-shadow mt-2.5 pl-0.5 text-[11px] sm:text-xs tracking-[0.58em] text-[#9b958b] uppercase">
            17. KAYIT
          </p>
        </header>

        {/* Left-side Raw Typographic Vertical Menu */}
        <nav aria-label="Ana Menü" className="mb-4 md:mb-10">
          <ul className="flex flex-col items-start gap-2.5 sm:gap-3">
            {items.map((item, idx) => {
              const isSelected = idx === selectedIndex && !item.disabled;
              const isDisabled = Boolean(item.disabled);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={isDisabled}
                    aria-current={isSelected ? 'true' : undefined}
                    onMouseEnter={() => {
                      if (!isDisabled && selectedIndex !== idx) {
                        setSelectedIndex(idx);
                        onNavigateSound?.();
                      }
                    }}
                    onFocus={() => {
                      if (!isDisabled && selectedIndex !== idx) {
                        setSelectedIndex(idx);
                      }
                    }}
                    onClick={() => {
                      if (!isDisabled) item.action();
                    }}
                    className={`psx-menu-font psx-menu-shadow flex items-center bg-transparent border-0 p-0 py-1.5 min-h-[40px] text-left text-[15px] sm:text-base md:text-[17px] tracking-[0.24em] uppercase transition-colors duration-75 focus-visible:outline-1 focus-visible:outline-[#b92424] focus-visible:outline-offset-4 ${
                      isDisabled
                        ? 'text-[#3e3c38] cursor-not-allowed'
                        : isSelected
                          ? 'text-[#bd2626] font-bold cursor-pointer'
                          : 'text-[#847e75] hover:text-[#bd2626] cursor-pointer'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block w-5 shrink-0 text-left font-bold"
                    >
                      {isSelected ? '>' : ''}
                    </span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
};
