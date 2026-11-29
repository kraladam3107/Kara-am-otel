import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PsxGrainOverlay } from './PsxGrainOverlay';

interface PauseMenuProps {
  onResume: () => void;
  onSave: () => void;
  onOpenSettings: () => void;
  onOpenControls: () => void;
  onMainMenu: () => void;
  onNavigateSound?: () => void;
  onConfirmSound?: () => void;
}

interface PauseEntry {
  id: 'resume' | 'save' | 'settings' | 'controls' | 'mainmenu';
  label: string;
  action: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onSave,
  onOpenSettings,
  onOpenControls,
  onMainMenu,
  onNavigateSound,
  onConfirmSound,
}) => {
  const items: PauseEntry[] = useMemo(
    () => [
      {
        id: 'resume',
        label: 'DEVAM ET',
        action: () => {
          onConfirmSound?.();
          onResume();
        },
      },
      {
        id: 'save',
        label: 'OYUNU KAYDET',
        action: () => {
          onConfirmSound?.();
          onSave();
        },
      },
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
        id: 'mainmenu',
        label: 'ANA MENÜYE DÖN',
        action: () => {
          onConfirmSound?.();
          onMainMenu();
        },
      },
    ],
    [onResume, onSave, onOpenSettings, onOpenControls, onMainMenu, onConfirmSound],
  );

  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const selectIndex = useCallback(
    (next: number) => {
      setSelectedIndex((prev) => {
        if (prev !== next) onNavigateSound?.();
        return next;
      });
    },
    [onNavigateSound],
  );

  const moveSelection = useCallback(
    (delta: 1 | -1) => {
      setSelectedIndex((prev) => {
        const next = (prev + delta + items.length) % items.length;
        if (next !== prev) onNavigateSound?.();
        return next;
      });
    },
    [items.length, onNavigateSound],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        moveSelection(1);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        moveSelection(-1);
      } else if (e.code === 'Home') {
        e.preventDefault();
        selectIndex(0);
      } else if (e.code === 'End') {
        e.preventDefault();
        selectIndex(items.length - 1);
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        items[selectedIndex]?.action();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [items, selectedIndex, moveSelection, selectIndex]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Duraklatma Menüsü"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#060708]/45 p-4 select-none"
    >
      {/* Subtle full-screen PS1 film grain / scanlines leaving hotel visible behind */}
      <div className="pointer-events-none fixed inset-0 opacity-65">
        <PsxGrainOverlay tone="dark" scanlineOpacity={0.14} />
      </div>

      {/* Aged dark wood / corroded metal PS1 menu panel */}
      <div className="relative w-full max-w-sm overflow-hidden bg-[#120f0c]/95 pt-7 pb-8 pl-8 pr-7 border-t-2 border-l-2 border-r border-b-2 border-t-[#3e342b] border-l-[#342b23] border-r-[#241e18] border-b-[#1c1612] shadow-[4px_5px_0_rgba(0,0,0,0.88)]">
        {/* Subtle aged wood / corroded metal texture layer */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <defs>
            <pattern id="psx-aged-grain" width="12" height="8" patternUnits="userSpaceOnUse">
              <rect x="0" y="0" width="2" height="8" fill="#2b2118" opacity="0.55" />
              <rect x="5" y="0" width="1" height="8" fill="#090706" opacity="0.6" />
              <rect x="9" y="0" width="2" height="8" fill="#231b14" opacity="0.35" />
              <rect x="0" y="3" width="12" height="1" fill="#ffffff" opacity="0.06" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#psx-aged-grain)" />
        </svg>

        <PsxGrainOverlay tone="dark" scanlineOpacity={0.22} />

        {/* Subtle inner weathered border wear */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5px] border border-[#2a221c]/80 border-r-[#1a1511]/90 border-b-[#17120e]/90"
        />

        <div className="relative z-10">
          {/* Header title */}
          <div className="pl-4 pb-3">
            <h2 className="psx-menu-font psx-menu-shadow text-lg sm:text-[19px] tracking-[0.16em] text-[#b43939] uppercase">
              DURAKLATILDI
            </h2>

            {/* Thin slightly uneven / weathered divider */}
            <svg
              aria-hidden="true"
              viewBox="0 0 260 4"
              preserveAspectRatio="none"
              className="mt-2.5 h-[3px] w-[92%] block"
            >
              <rect x="0" y="1" width="94" height="1.5" fill="#4f362e" opacity="0.92" />
              <rect x="97" y="1.5" width="66" height="1" fill="#463028" opacity="0.8" />
              <rect x="166" y="1" width="52" height="1.5" fill="#3b2821" opacity="0.68" />
              <rect x="221" y="1.5" width="24" height="1" fill="#31211b" opacity="0.45" />
            </svg>
          </div>

          {/* Unboxed plain-text PS1 vertical menu options */}
          <nav aria-label="Duraklatma Seçenekleri" className="mt-4 flex flex-col items-start gap-3.5">
            {items.map((item, idx) => {
              const selected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => selectIndex(idx)}
                  onFocus={() => selectIndex(idx)}
                  onClick={item.action}
                  aria-current={selected ? 'true' : undefined}
                  className={`psx-menu-font psx-menu-shadow group inline-flex items-center bg-transparent border-0 p-0 py-0.5 text-left text-sm sm:text-[15px] tracking-[0.13em] uppercase cursor-pointer focus:outline-none ${
                    selected
                      ? 'text-[#dfd7c8]'
                      : 'text-[#7c756b] hover:text-[#b5ada0]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block w-4 shrink-0 text-[#c22626] ${
                      selected ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    &gt;
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
};
