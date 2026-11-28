import React, { useEffect, useRef, useState } from 'react';
import { DOCUMENTS_DATA } from '../data/items';
import { PsxGrainOverlay } from './PsxGrainOverlay';

interface DocumentViewerProps {
  docId: string;
  onClose: () => void;
}

function getDocumentCategoryLabel(docId: string, isAudioTape?: boolean): string {
  if (isAudioTape) return 'SES KAYDI';
  if (docId === 'mudur_notu') return 'TALİMATNAME';
  if (
    docId === 'kayit_defteri_gece1' ||
    docId === 'cop_defter_sayfasi' ||
    docId === 'son_sayfa' ||
    docId === 'memud_kayip_defteri'
  ) {
    return 'GÜNLÜK';
  }
  if (docId === 'parcalanmis_belge' || docId === 'elevator_locked_notice') {
    return 'NOT';
  }
  return 'OTEL BELGESİ';
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ docId, onClose }) => {
  const doc = DOCUMENTS_DATA[docId];
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const syncScrollIndicators = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollUp(el.scrollTop > 4);
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };

  useEffect(() => {
    syncScrollIndicators();
    const id = window.setTimeout(syncScrollIndicators, 30);
    return () => window.clearTimeout(id);
  }, [docId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = scrollRef.current;
      if (!el) return;
      if (e.code === 'ArrowDown') {
        e.preventDefault();
        el.scrollBy({ top: 44 });
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        el.scrollBy({ top: -44 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!doc) return null;
  const categoryLabel = getDocumentCategoryLabel(doc.id, doc.isAudioTape);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 select-none">
      <div className="relative w-[92vw] max-w-[650px] bg-[#0b0908]/[0.96] border border-[#4a3e31] shadow-[inset_0_0_0_1px_#1d1712] overflow-hidden">
        <PsxGrainOverlay tone="paper" scanlineOpacity={0.3} />

        <div className="relative z-10 p-6 sm:p-8 space-y-5">
          {/* Document Header */}
          <div className="border-b border-[#2e251d] pb-3.5 flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="psx-menu-font psx-menu-shadow text-[11px] font-bold tracking-[0.26em] text-[#b32222] uppercase">
                {categoryLabel}
              </div>
              <h2 className="psx-menu-font psx-menu-shadow text-base sm:text-lg font-bold tracking-[0.08em] text-[#d6cfc2] uppercase leading-snug">
                {doc.title}
              </h2>
              {doc.subtitle && (
                <div className="psx-menu-font text-xs tracking-[0.06em] text-[#8b8275]">
                  {doc.subtitle}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="psx-menu-font psx-menu-shadow shrink-0 bg-transparent border-0 p-0 text-xs tracking-[0.16em] text-[#9b9489] hover:text-[#c72828] uppercase cursor-pointer"
            >
              [KAPAT]
            </button>
          </div>

          {/* Scrollable Weathered Paper Text */}
          <div className="relative">
            {canScrollUp && (
              <button
                type="button"
                aria-label="Yukarı Kaydır"
                onClick={() => scrollRef.current?.scrollBy({ top: -64 })}
                className="psx-menu-font absolute right-1 -top-3 z-20 bg-transparent border-0 text-[10px] text-[#b32222] cursor-pointer"
              >
                ▲
              </button>
            )}

            <div
              ref={scrollRef}
              onScroll={syncScrollIndicators}
              className="space-y-3.5 max-h-[54vh] overflow-y-auto pr-3 psx-menu-font psx-menu-shadow text-[13px] sm:text-sm text-[#ccc5b8] leading-[1.75] tracking-[0.02em]"
            >
              {doc.body.map((para, idx) => (
                <p key={idx} className="whitespace-pre-wrap break-words">
                  {para}
                </p>
              ))}
            </div>

            {canScrollDown && (
              <button
                type="button"
                aria-label="Aşağı Kaydır"
                onClick={() => scrollRef.current?.scrollBy({ top: 64 })}
                className="psx-dialogue-caret psx-menu-font absolute right-1 -bottom-3 z-20 bg-transparent border-0 text-xs text-[#b32222] cursor-pointer"
              >
                ▼
              </button>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="border-t border-[#26201a] pt-3 flex items-center justify-between psx-menu-font text-[11px] tracking-[0.14em] text-[#7f796f] uppercase">
            <span>[▲/▼] KAYDIR</span>
            <button
              type="button"
              onClick={onClose}
              className="bg-transparent border-0 p-0 text-[#9b9489] hover:text-[#c72828] uppercase cursor-pointer"
            >
              [E / ESC] KAPAT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
