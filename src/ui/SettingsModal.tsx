import React from 'react';
import { GameSettings, RenderQuality } from '../types/game';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (partial: Partial<GameSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onChange,
  onClose,
}) => {
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        onChange({ fullscreen: true });
      } else {
        await document.exitFullscreen();
        onChange({ fullscreen: false });
      }
    } catch {
      onChange({ fullscreen: !settings.fullscreen });
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/90 p-4 select-none">
      <div className="psx-scanlines pointer-events-none fixed inset-0 opacity-35" />
      <div className="relative z-10 bg-[#08080a] border border-[#24211e] max-w-lg w-full p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#1d1b19] pb-3">
          <h2 className="psx-title-font text-xl tracking-[0.22em] text-[#c9c2b4] uppercase">
            AYARLAR
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="psx-menu-font bg-transparent border-0 p-1 text-xs tracking-[0.2em] text-[#847e75] hover:text-[#bd2626] uppercase cursor-pointer"
          >
            &gt; KAPAT
          </button>
        </div>

        <div className="psx-menu-font space-y-4 text-xs tracking-[0.14em] uppercase">
          <label className="block space-y-1.5">
            <div className="flex justify-between text-[#a8a296] tabular-nums">
              <span>Ana Ses</span>
              <span>%{Math.round(settings.masterVolume * 100)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.masterVolume}
              onChange={(e) => onChange({ masterVolume: Number(e.target.value) })}
              className="w-full accent-[#a82424] cursor-pointer"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-[#a8a296] tabular-nums">
              <span>Müzik / Atmosfer</span>
              <span>%{Math.round(settings.musicVolume * 100)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.musicVolume}
              onChange={(e) => onChange({ musicVolume: Number(e.target.value) })}
              className="w-full accent-[#a82424] cursor-pointer"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-[#a8a296] tabular-nums">
              <span>Efekt Sesleri</span>
              <span>%{Math.round(settings.sfxVolume * 100)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.sfxVolume}
              onChange={(e) => onChange({ sfxVolume: Number(e.target.value) })}
              className="w-full accent-[#a82424] cursor-pointer"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-[#a8a296] tabular-nums">
              <span>Fare Hassasiyeti</span>
              <span>{settings.mouseSensitivity.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="2.5"
              step="0.1"
              value={settings.mouseSensitivity}
              onChange={(e) => onChange({ mouseSensitivity: Number(e.target.value) })}
              className="w-full accent-[#a82424] cursor-pointer"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-[#a8a296] tabular-nums">
              <span>Parlaklık</span>
              <span>{Math.round(settings.brightness * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.6"
              step="0.05"
              value={settings.brightness}
              onChange={(e) => onChange({ brightness: Number(e.target.value) })}
              className="w-full accent-[#a82424] cursor-pointer"
            />
          </label>

          <div className="space-y-2 pt-1">
            <div className="text-[#a8a296]">Görüntü Kalitesi</div>
            <div className="flex flex-wrap items-center gap-5">
              {([
                ['ps1', 'PS1 Düşük'],
                ['retro', 'Retro Orta'],
                ['high', 'Yüksek'],
              ] as [RenderQuality, string][]).map(([val, label]) => {
                const active = settings.renderQuality === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onChange({ renderQuality: val })}
                    className={`bg-transparent border-0 p-0 py-1 text-xs tracking-[0.16em] uppercase cursor-pointer ${
                      active
                        ? 'text-[#bd2626] font-bold'
                        : 'text-[#777168] hover:text-[#c9c2b4]'
                    }`}
                  >
                    {active ? `> ${label}` : label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#1d1b19]">
            <span className="text-[#a8a296]">Tam Ekran</span>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="bg-transparent border-0 p-0 py-1 text-xs tracking-[0.16em] text-[#847e75] hover:text-[#bd2626] uppercase cursor-pointer"
            >
              &gt; {document.fullscreenElement ? 'Pencereye Dön' : 'Tam Ekran Yap'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
