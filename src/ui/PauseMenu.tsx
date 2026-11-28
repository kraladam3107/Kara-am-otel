import React from 'react';

interface PauseMenuProps {
  onResume: () => void;
  onSave: () => void;
  onOpenSettings: () => void;
  onOpenControls: () => void;
  onMainMenu: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onSave,
  onOpenSettings,
  onOpenControls,
  onMainMenu,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4">
      <div className="psx-panel max-w-sm w-full p-7 space-y-5">
        <h2 className="text-center text-lg tracking-[0.25em] text-amber-200 uppercase border-b border-stone-700 pb-3">
          Duraklatıldı
        </h2>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="psx-btn py-2.5 text-xs tracking-[0.2em] uppercase cursor-pointer"
          >
            Devam Et
          </button>
          <button
            type="button"
            onClick={onSave}
            className="psx-btn py-2.5 text-xs tracking-[0.2em] uppercase cursor-pointer"
          >
            Oyunu Kaydet
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="psx-btn py-2.5 text-xs tracking-[0.2em] uppercase cursor-pointer"
          >
            Ayarlar
          </button>
          <button
            type="button"
            onClick={onOpenControls}
            className="psx-btn py-2.5 text-xs tracking-[0.2em] uppercase cursor-pointer"
          >
            Kontroller
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="psx-btn py-2.5 text-xs tracking-[0.2em] uppercase cursor-pointer text-red-300"
          >
            Ana Menüye Dön
          </button>
        </div>
      </div>
    </div>
  );
};
