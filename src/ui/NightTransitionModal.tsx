import React from 'react';

interface NightTransitionModalProps {
  completedNight: number;
  onNextNight: () => void;
  onMainMenu: () => void;
}

const NIGHT_OUTRO: Record<number, string> = {
  1: 'İlk gece bitti. Kayıt defterindeki 02.17 saati kendi kendine yazılmış olamaz. İkinci vardiya yaklaşıyor.',
  2: 'ArapKavuncu ve Musa’nın anlattıkları 2010 tadilatını işaret ediyor. Otoparktaki plakasız araç şafaktan önce kayboldu.',
  3: 'Ümidi’yi gizli servis geçidinden çıkardın ama santraldeki o ses hâlâ kulaklarında yankılanıyor.',
  4: 'Gerçeği artık biliyorsun: Adav, yıllardır seni korumak için gizlenen annen Aysel. Yarın son gece.',
};

export const NightTransitionModal: React.FC<NightTransitionModalProps> = ({
  completedNight,
  onNextNight,
  onMainMenu,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/90 p-4">
      <div className="psx-panel max-w-md w-full p-8 text-center space-y-6">
        <div className="text-[11px] tracking-[0.28em] text-amber-500 uppercase">
          VARDİYA DEFTERİ İMZALANDI
        </div>
        <h2 className="text-2xl tracking-[0.2em] text-amber-100 font-bold uppercase">
          GECE {completedNight} TAMAMLANDI
        </h2>
        <p className="text-xs text-stone-300 leading-relaxed">
          {NIGHT_OUTRO[completedNight] ?? 'Yeni vardiya seni bekliyor.'}
        </p>
        <div className="flex flex-col gap-3">
          {completedNight < 5 && (
            <button
              type="button"
              onClick={onNextNight}
              className="psx-btn py-3 text-xs tracking-[0.22em] uppercase cursor-pointer font-semibold"
            >
              Gece {completedNight + 1}’e Geç
            </button>
          )}
          <button
            type="button"
            onClick={onMainMenu}
            className="psx-btn py-2.5 text-xs tracking-[0.22em] uppercase cursor-pointer"
          >
            Ana Menüye Dön
          </button>
        </div>
      </div>
    </div>
  );
};
