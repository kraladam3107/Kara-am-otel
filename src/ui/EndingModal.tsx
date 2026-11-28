import React from 'react';
import { EndingSummary } from '../types/game';

interface EndingModalProps {
  summary: EndingSummary;
  onMainMenu: () => void;
  onRestart: () => void;
}

export const EndingModal: React.FC<EndingModalProps> = ({
  summary,
  onMainMenu,
  onRestart,
}) => {
  const accent =
    summary.type === 'D'
      ? 'text-amber-300 border-amber-500'
      : summary.type === 'A'
        ? 'text-emerald-300 border-emerald-600'
        : summary.type === 'B'
          ? 'text-red-400 border-red-700'
          : 'text-stone-300 border-stone-600';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4">
      <div className="psx-panel max-w-2xl w-full p-8 space-y-6">
        <div className={`border-b pb-4 ${accent}`}>
          <div className="text-[11px] tracking-[0.28em] uppercase text-stone-400">
            KARAÇAM: 17. KAYIT — SONUÇ
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-widest uppercase mt-1">
            {summary.title}
          </h2>
          <div className="text-xs tracking-wider text-stone-300 mt-1">
            {summary.subtitle}
          </div>
        </div>

        <div className="space-y-3 text-xs md:text-sm text-stone-200 leading-relaxed">
          {summary.epilogue.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 border-t border-b border-stone-800 py-4 text-[11px] uppercase tracking-wider tabular-nums">
          <div className="bg-black/50 border border-stone-800 p-2.5">
            <div className="text-stone-500">Kanıt Sayısı</div>
            <div className="text-amber-200 text-sm font-bold mt-0.5">
              {summary.narrative.foundEvidence.length}
            </div>
          </div>
          <div className="bg-black/50 border border-stone-800 p-2.5">
            <div className="text-stone-500">Adav (Aysel) Güveni</div>
            <div className="text-amber-200 text-sm font-bold mt-0.5">
              %{summary.narrative.adavGuveni}
            </div>
          </div>
          <div className="bg-black/50 border border-stone-800 p-2.5">
            <div className="text-stone-500">Eşref Şüphesi</div>
            <div className="text-amber-200 text-sm font-bold mt-0.5">
              %{summary.narrative.esrefSuphesi}
            </div>
          </div>
          <div className="bg-black/50 border border-stone-800 p-2.5">
            <div className="text-stone-500">Misafir İlişkisi</div>
            <div className="text-amber-200 text-sm font-bold mt-0.5">
              %{summary.narrative.guestRelations}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="psx-btn flex-1 py-3 text-xs tracking-[0.2em] uppercase cursor-pointer"
          >
            Yeniden Başla
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="psx-btn flex-1 py-3 text-xs tracking-[0.2em] uppercase cursor-pointer"
          >
            Ana Menüye Dön
          </button>
        </div>
      </div>
    </div>
  );
};
