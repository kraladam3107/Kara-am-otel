import React, { useEffect, useRef, useState } from 'react';
import { DOCUMENTS_DATA } from '../data/items';
import { PsxGrainOverlay } from './PsxGrainOverlay';

interface DocumentViewerProps {
  docId: string;
  onClose: () => void;
}

type DocArchetype =
  | 'handwritten_note'
  | 'torn_scrap'
  | 'ledger_page'
  | 'torn_ledger'
  | 'last_page'
  | 'pocket_notebook'
  | 'official_report'
  | 'industrial_notice'
  | 'corkboard'
  | 'id_badge'
  | 'polaroid'
  | 'audio_tape';

function getDocArchetype(docId: string, isAudioTape?: boolean): DocArchetype {
  if (isAudioTape) return 'audio_tape';
  switch (docId) {
    case 'mudur_notu':
      return 'handwritten_note';
    case 'parcalanmis_belge':
      return 'torn_scrap';
    case 'kayit_defteri_gece1':
      return 'ledger_page';
    case 'cop_defter_sayfasi':
      return 'torn_ledger';
    case 'son_sayfa':
      return 'last_page';
    case 'memud_kayip_defteri':
      return 'pocket_notebook';
    case 'rauf_tutanagi':
      return 'official_report';
    case 'elevator_locked_notice':
      return 'industrial_notice';
    case 'personel_panosu':
      return 'corkboard';
    case 'eski_personel_karti':
      return 'id_badge';
    case 'eski_fotograf_2010':
      return 'polaroid';
    default:
      return 'official_report';
  }
}

const PixelCassetteSvg: React.FC = () => (
  <svg
    viewBox="0 0 96 44"
    className="w-24 h-11 shrink-0 opacity-90"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="92" height="40" fill="#1d1a18" stroke="#4c4338" strokeWidth="2" />
    <rect x="8" y="6" width="80" height="14" fill="#c7bca0" />
    <rect x="12" y="9" width="38" height="2" fill="#2c241d" />
    <rect x="12" y="13" width="54" height="2" fill="#7c201e" />
    <rect x="18" y="23" width="60" height="12" fill="#0f0e0d" stroke="#3b342c" strokeWidth="1" />
    <circle cx="31" cy="29" r="5" fill="#2d2925" stroke="#8b8272" strokeWidth="1.5" />
    <circle cx="31" cy="29" r="2" fill="#0f0e0d" />
    <circle cx="65" cy="29" r="5" fill="#2d2925" stroke="#8b8272" strokeWidth="1.5" />
    <circle cx="65" cy="29" r="2" fill="#0f0e0d" />
    <rect x="38" y="26" width="20" height="6" fill="#271e1a" />
  </svg>
);

const PixelPolaroidSvg: React.FC = () => (
  <svg
    viewBox="0 0 128 84"
    className="w-full h-44 sm:h-52 border border-[#5e5240] bg-[#1c1814]"
    aria-hidden="true"
  >
    {/* Dark wood reception backdrop in grainy PS1 palette */}
    <rect x="0" y="0" width="128" height="84" fill="#221c16" />
    <rect x="0" y="0" width="128" height="36" fill="#2d251d" />
    <rect x="14" y="6" width="24" height="16" fill="#3a2e22" stroke="#18120c" strokeWidth="1" />
    <rect x="44" y="8" width="40" height="10" fill="#18120d" stroke="#56442d" strokeWidth="1" />
    <rect x="92" y="6" width="22" height="18" fill="#33291e" stroke="#18120c" strokeWidth="1" />
    {/* Reception counter front */}
    <rect x="0" y="56" width="128" height="28" fill="#342317" />
    <rect x="0" y="54" width="128" height="3" fill="#4f3724" />

    {/* Silhouette 1: Kadir (left, dark jacket) */}
    <rect x="24" y="34" width="16" height="22" fill="#3b342c" />
    <rect x="27" y="21" width="10" height="11" fill="#8b765f" />
    <rect x="27" y="19" width="10" height="4" fill="#1e1813" />
    <rect x="29" y="24" width="2" height="2" fill="#251d17" />
    <rect x="33" y="24" width="2" height="2" fill="#251d17" />

    {/* Silhouette 2: Aysel (center, pale cream blouse) */}
    <rect x="54" y="36" width="14" height="20" fill="#827765" />
    <rect x="57" y="23" width="9" height="11" fill="#9a836b" />
    <rect x="55" y="21" width="13" height="8" fill="#231914" />
    <rect x="58" y="26" width="2" height="2" fill="#241b15" />
    <rect x="62" y="26" width="2" height="2" fill="#241b15" />

    {/* Silhouette 3: Rauf (right, maintenance vest) */}
    <rect x="84" y="33" width="17" height="23" fill="#464b3c" />
    <rect x="87" y="20" width="11" height="11" fill="#8f7860" />
    <rect x="87" y="18" width="11" height="4" fill="#241e18" />
    <rect x="89" y="23" width="2" height="2" fill="#241b15" />
    <rect x="94" y="23" width="2" height="2" fill="#241b15" />

    {/* Aged flash vignette & photo scratch speckles */}
    <rect x="0" y="0" width="128" height="84" fill="#705430" fillOpacity="0.18" />
    <rect x="18" y="12" width="1" height="24" fill="#cfc3a8" fillOpacity="0.22" />
    <rect x="98" y="40" width="18" height="2" fill="#16120e" fillOpacity="0.28" />
    <rect x="4" y="4" width="14" height="9" fill="#bfb193" fillOpacity="0.18" />
  </svg>
);

const PixelBadgePortraitSvg: React.FC = () => (
  <svg
    viewBox="0 0 48 58"
    className="w-20 h-24 shrink-0 border border-[#4a4134] bg-[#2a2722]"
    aria-hidden="true"
  >
    <rect x="0" y="0" width="48" height="58" fill="#2c2924" />
    <rect x="4" y="4" width="40" height="50" fill="#3b362f" />
    <rect x="12" y="34" width="24" height="20" fill="#635c50" />
    <rect x="15" y="13" width="18" height="19" fill="#8a7f6d" />
    <rect x="13" y="10" width="22" height="10" fill="#1d1916" />
    <rect x="13" y="18" width="4" height="12" fill="#1d1916" />
    <rect x="31" y="18" width="4" height="12" fill="#1d1916" />
    <rect x="19" y="20" width="3" height="2" fill="#211d18" />
    <rect x="26" y="20" width="3" height="2" fill="#211d18" />
    <rect x="21" y="27" width="6" height="2" fill="#4a3832" />
    <rect x="2" y="44" width="44" height="10" fill="#722121" fillOpacity="0.72" />
  </svg>
);

const RustedPaperclipSvg: React.FC = () => (
  <svg viewBox="0 0 28 48" className="w-6 h-11 opacity-85" aria-hidden="true">
    <path
      d="M10 42 V12 C10 6 19 6 19 12 V36 C19 40 13 40 13 36 V16"
      fill="none"
      stroke="#5a4332"
      strokeWidth="3"
      strokeLinecap="square"
    />
  </svg>
);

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
  const archetype = getDocArchetype(doc.id, doc.isAudioTape);
  const isDarkSurface = archetype === 'audio_tape' || archetype === 'corkboard' || archetype === 'pocket_notebook';

  const closeAction = (
    <button
      type="button"
      onClick={onClose}
      className={`psx-menu-font shrink-0 bg-transparent border-0 p-0 text-xs tracking-[0.16em] uppercase cursor-pointer ${
        isDarkSurface
          ? 'psx-menu-shadow text-[#a49c8e] hover:text-[#c72828]'
          : 'text-[#4c3e2e] hover:text-[#8c1919]'
      }`}
    >
      [KAPAT]
    </button>
  );

  const footerBar = (
    <div
      className={`pt-2.5 flex items-center justify-between psx-menu-font text-[11px] tracking-[0.14em] uppercase ${
        isDarkSurface
          ? 'border-t border-[#2d261f] text-[#837b6f]'
          : 'border-t border-[#7a6b52]/45 text-[#564836]'
      }`}
    >
      <span>[▲/▼] KAYDIR</span>
      <button
        type="button"
        onClick={onClose}
        className={`bg-transparent border-0 p-0 uppercase cursor-pointer ${
          isDarkSurface ? 'text-[#a49c8e] hover:text-[#c72828]' : 'text-[#3e3224] hover:text-[#8c1919]'
        }`}
      >
        [E / ESC] KAPAT
      </button>
    </div>
  );

  const renderScrollContent = (content: React.ReactNode) => (
    <div className="relative">
      {canScrollUp && (
        <button
          type="button"
          aria-label="Yukarı Kaydır"
          onClick={() => scrollRef.current?.scrollBy({ top: -64 })}
          className={`psx-menu-font absolute right-1 -top-3 z-20 bg-transparent border-0 text-[10px] cursor-pointer ${
            isDarkSurface ? 'text-[#c22b2b]' : 'text-[#8c1919]'
          }`}
        >
          ▲
        </button>
      )}
      <div
        ref={scrollRef}
        onScroll={syncScrollIndicators}
        className={`max-h-[55vh] overflow-y-auto pr-2 ${
          isDarkSurface ? 'psx-paper-scroll-dark' : 'psx-paper-scroll'
        }`}
      >
        {content}
      </div>
      {canScrollDown && (
        <button
          type="button"
          aria-label="Aşağı Kaydır"
          onClick={() => scrollRef.current?.scrollBy({ top: 64 })}
          className={`psx-dialogue-caret psx-menu-font absolute right-1 -bottom-3 z-20 bg-transparent border-0 text-xs cursor-pointer ${
            isDarkSurface ? 'text-[#c22b2b]' : 'text-[#8c1919]'
          }`}
        >
          ▼
        </button>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-4 select-none">
      {/* 1. HANDWRITTEN SHIFT NOTE (Nihat's counter note) */}
      {archetype === 'handwritten_note' && (
        <div className="relative w-[92vw] max-w-[590px] psx-paper-ruled border border-[#6e5f44] text-[#1f1c18] overflow-hidden -rotate-[0.4deg]">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.22} />
          <div className="relative z-10 p-6 sm:p-8 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#5b4d37]/40 pb-3">
              <div>
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#7b1e1c] uppercase">
                  RESEPSİYON NOTU
                </div>
                <h2 className="psx-typewriter-font text-base sm:text-lg font-bold tracking-[0.06em] text-[#1e1a15] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-handwriting-font text-lg text-[#3c342b] leading-tight">
                    — {doc.subtitle}
                  </div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-3 psx-handwriting-font text-xl sm:text-[22px] text-[#1c212c] leading-[1.35]">
                {doc.body.map((para, idx) => (
                  <p key={idx} className="whitespace-pre-wrap break-words">
                    {para}
                  </p>
                ))}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 2. TORN & TAPED SCRAP PAPER (Room 101 bin) */}
      {archetype === 'torn_scrap' && (
        <div className="relative w-[92vw] max-w-[570px] psx-paper-torn border border-[#5e513b] text-[#1b1713] overflow-hidden rotate-[0.6deg]">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.25} />
          {/* Masking tape strips holding torn pieces */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-12 w-24 h-6 bg-[#d4c48a]/70 border border-[#8f7c4f]/50 -rotate-3 z-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-3 w-20 h-6 bg-[#d4c48a]/65 border border-[#8f7c4f]/50 rotate-12 z-20"
          />
          <div className="relative z-10 p-6 sm:p-8 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-dashed border-[#4e4230]/55 pb-3">
              <div>
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#7c1d1d] uppercase">
                  YIRTIK KAĞIT PARÇASI
                </div>
                <h2 className="psx-typewriter-font text-base font-bold tracking-[0.06em] text-[#1f1a15] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#4b4032]">{doc.subtitle}</div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-3.5">
                {doc.body.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'psx-typewriter-font text-xs sm:text-sm text-[#3f362b] uppercase tracking-[0.04em]'
                        : 'psx-handwriting-font text-2xl text-[#1e1b18] leading-[1.35] border-t border-dashed border-[#4f4331]/40 pt-3'
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 3. AGED LEDGER PAGE (Reception Night 1) */}
      {archetype === 'ledger_page' && (
        <div className="relative w-[92vw] max-w-[640px] psx-paper-ledger border-2 border-[#594933] text-[#1b1713] overflow-hidden">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.24} />
          <div className="relative z-10 py-6 pl-14 pr-6 sm:py-7 sm:pl-16 sm:pr-8 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#6e2420]/50 pb-3">
              <div>
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#7d1b1b] uppercase">
                  KARAÇAM OTELİ · KAYIT DEFTERİ
                </div>
                <h2 className="psx-typewriter-font text-base sm:text-lg font-bold tracking-[0.05em] text-[#1b1612] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#4a3e2e]">{doc.subtitle}</div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-2.5">
                {doc.body.map((para, idx) => {
                  const isAnomaly = para.includes('02:17');
                  return (
                    <p
                      key={idx}
                      className={`whitespace-pre-wrap break-words leading-[1.55] ${
                        idx < 3
                          ? 'psx-handwriting-font text-xl sm:text-[22px] text-[#1d222c]'
                          : isAnomaly
                            ? 'psx-typewriter-font text-xs sm:text-sm text-[#781414] bg-[#8f2424]/10 px-2 py-1 border border-[#781414]/30'
                            : 'psx-menu-font text-xs sm:text-[13px] text-[#352c22]'
                      }`}
                    >
                      {para}
                    </p>
                  );
                })}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 4. DAMP TORN 2010 LEDGER LEAF (Dumpster) */}
      {archetype === 'torn_ledger' && (
        <div className="relative w-[92vw] max-w-[600px] psx-paper-torn-damp border border-[#473c2a] text-[#1a1612] overflow-hidden -rotate-[0.5deg]">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.28} />
          <div className="relative z-10 py-6 pl-12 pr-6 sm:py-7 sm:pl-14 sm:pr-8 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#4c3e2b]/50 pb-3">
              <div>
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#6d1919] uppercase">
                  NEMLİ & YIRTIK DEFTER YAPRAĞI
                </div>
                <h2 className="psx-typewriter-font text-base font-bold tracking-[0.05em] text-[#1a1511] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#3f3528]">{doc.subtitle}</div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-3">
                {doc.body.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === doc.body.length - 1
                        ? 'psx-handwriting-font text-2xl text-[#6c1616] leading-[1.35]'
                        : 'psx-typewriter-font text-xs sm:text-sm text-[#241e18] leading-[1.6]'
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 5. MISSING LAST LEDGER PAGE (Room 17) */}
      {archetype === 'last_page' && (
        <div className="relative w-[92vw] max-w-[650px] psx-paper-ledger border-2 border-[#4d3724] text-[#1a1511] overflow-hidden">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.26} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-5 border-2 border-[#7b1919]/60 px-2 py-1 psx-typewriter-font text-[10px] tracking-[0.18em] text-[#7b1919]/75 uppercase -rotate-6"
          >
            SON YAPRAK · 2010
          </div>
          <div className="relative z-10 py-6 pl-14 pr-6 sm:py-7 sm:pl-16 sm:pr-8 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#6e2420]/55 pb-3">
              <div className="pr-24">
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#7a1616] uppercase">
                  ORİJİNAL ARŞİV YAPRAĞI
                </div>
                <h2 className="psx-typewriter-font text-base sm:text-lg font-bold tracking-[0.05em] text-[#1a1410] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#483b2c]">{doc.subtitle}</div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-3">
                {doc.body.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === doc.body.length - 1
                        ? 'psx-handwriting-font text-2xl sm:text-[26px] text-[#6d1616] leading-[1.35] border-t border-[#7a1616]/35 pt-3'
                        : 'psx-typewriter-font text-xs sm:text-sm text-[#241e18] leading-[1.68]'
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 6. MEMUD'S LEATHER POCKET NOTEBOOK (Room 201) */}
      {archetype === 'pocket_notebook' && (
        <div className="relative w-[92vw] max-w-[610px] psx-paper-leather border-2 border-[#3c2d23] p-3 sm:p-4 overflow-hidden">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.22} />
          <div className="relative z-10 psx-paper-ruled border border-[#5e4d37] p-5 sm:p-6 space-y-4 text-[#1b1713]">
            <div className="flex items-start justify-between gap-4 border-b border-[#5b4d37]/50 pb-3">
              <div>
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#5e2a1f] uppercase">
                  DERİ MUHASEBE CEP DEFTERİ
                </div>
                <h2 className="psx-typewriter-font text-base font-bold tracking-[0.05em] text-[#1a1511] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#4b3f30]">{doc.subtitle}</div>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="psx-menu-font shrink-0 bg-transparent border-0 p-0 text-xs tracking-[0.16em] text-[#4c3e2e] hover:text-[#8c1919] uppercase cursor-pointer"
              >
                [KAPAT]
              </button>
            </div>
            {renderScrollContent(
              <div className="space-y-3">
                {doc.body.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'psx-typewriter-font text-xs sm:text-sm text-[#352c22]'
                        : 'psx-handwriting-font text-2xl text-[#1c212c] leading-[1.35]'
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>,
            )}
            <div className="pt-2.5 flex items-center justify-between psx-menu-font text-[11px] tracking-[0.14em] uppercase border-t border-[#7a6b52]/45 text-[#564836]">
              <span>[▲/▼] KAYDIR</span>
              <button
                type="button"
                onClick={onClose}
                className="bg-transparent border-0 p-0 text-[#3e3224] hover:text-[#8c1919] uppercase cursor-pointer"
              >
                [E / ESC] KAPAT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. OFFICIAL ARCHIVE REPORT (Rauf 2010 Incident Report) */}
      {archetype === 'official_report' && (
        <div className="relative w-[92vw] max-w-[650px] psx-paper-dossier border border-[#5e523f] text-[#1c1814] overflow-hidden">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.25} />
          <div className="pointer-events-none absolute top-3 left-4 z-20">
            <RustedPaperclipSvg />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-6 z-20 border-2 border-[#821b1b]/70 px-2.5 py-1 psx-typewriter-font text-[11px] tracking-[0.16em] text-[#821b1b]/80 uppercase -rotate-6"
          >
            GİZLİ // ARŞİV 2010
          </div>
          <div className="relative z-10 p-6 sm:p-8 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#5b4d3a]/55 pb-3 pl-6">
              <div className="pr-28">
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#6d201c] uppercase">
                  RESMÎ OTEL EVRAKI
                </div>
                <h2 className="psx-typewriter-font text-base sm:text-lg font-bold tracking-[0.05em] text-[#1b1713] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#4b4032]">{doc.subtitle}</div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-3">
                {doc.body.map((para, idx) => {
                  const isMarginNote = para.includes('Memud');
                  return (
                    <p
                      key={idx}
                      className={
                        isMarginNote
                          ? 'psx-handwriting-font text-xl sm:text-[22px] text-[#222938] leading-[1.35] border-l-2 border-[#7b1e1c]/50 pl-3'
                          : 'psx-typewriter-font text-xs sm:text-[13px] text-[#231d17] leading-[1.7]'
                      }
                    >
                      {para}
                    </p>
                  );
                })}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 8. INDUSTRIAL SEALED NOTICE (Service Elevator) */}
      {archetype === 'industrial_notice' && (
        <div className="relative w-[92vw] max-w-[630px] psx-paper-industrial border-2 border-[#474239] text-[#1a1815] overflow-hidden">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.26} />
          <div className="h-2.5 w-full psx-hazard-stripe opacity-80" aria-hidden="true" />
          <div className="relative z-10 p-6 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#3f382e]/60 pb-3">
              <div>
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#781b1b] uppercase">
                  TEKNİK BAKIM UYARISI
                </div>
                <h2 className="psx-typewriter-font text-base sm:text-lg font-bold tracking-[0.06em] text-[#1b1814] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#453e33]">{doc.subtitle}</div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-3 psx-typewriter-font text-xs sm:text-[13px] text-[#211d18] leading-[1.7]">
                {doc.body.map((para, idx) => (
                  <p key={idx} className="whitespace-pre-wrap break-words">
                    {para}
                  </p>
                ))}
              </div>,
            )}
            {footerBar}
          </div>
          <div className="h-2 w-full psx-hazard-stripe opacity-75" aria-hidden="true" />
        </div>
      )}

      {/* 9. CORKBOARD BULLETIN (Staff Room) */}
      {archetype === 'corkboard' && (
        <div className="relative w-[92vw] max-w-[650px] psx-paper-cork border-4 border-[#2b1c11] text-[#d6cec0] overflow-hidden">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.25} />
          <div className="relative z-10 p-5 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-4 pb-1">
              <div>
                <div className="psx-menu-font psx-menu-shadow text-[11px] tracking-[0.22em] text-[#c78750] uppercase">
                  PERSONEL ODASI MANTAR PANOSU
                </div>
                <h2 className="psx-typewriter-font psx-menu-shadow text-base sm:text-lg font-bold tracking-[0.08em] text-[#e1d9c8] uppercase">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#b5a996]">{doc.subtitle}</div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-4 py-1">
                {doc.body.map((para, idx) => {
                  const isRedWarning = idx > 0;
                  return (
                    <div
                      key={idx}
                      className={`relative p-4 border ${
                        isRedWarning
                          ? 'bg-[#cfc2a0] border-[#785e3e] text-[#6d1414] rotate-[0.6deg]'
                          : 'bg-[#cdc1a2] border-[#6e5c42] text-[#1f1b16] -rotate-[0.4deg]'
                      } shadow-[0_6px_14px_rgba(0,0,0,0.55)]`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#8f1f1f] border border-[#2a0a0a]"
                      />
                      <p
                        className={
                          isRedWarning
                            ? 'psx-handwriting-font text-2xl pt-2 leading-[1.35]'
                            : 'psx-typewriter-font text-xs sm:text-sm pt-2 leading-[1.65]'
                        }
                      >
                        {para}
                      </p>
                    </div>
                  );
                })}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 10. 2010 LAMINATED STAFF ID BADGE (Aysel Karahan) */}
      {archetype === 'id_badge' && (
        <div className="relative w-[92vw] max-w-[590px] psx-paper-laminate border-2 border-[#6a5d43] text-[#1a1612] overflow-hidden">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.22} />
          <div className="relative z-10 p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b-2 border-[#6d201c]/55 pb-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-block w-8 h-2.5 bg-[#1b1713] border border-[#5e503a]"
                />
                <div>
                  <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#7a1b1b] uppercase">
                    KARAÇAM OTELİ · PERSONEL KİMLİK KARTI
                  </div>
                  <h2 className="psx-typewriter-font text-base font-bold tracking-[0.06em] text-[#1b1712] uppercase">
                    {doc.title}
                  </h2>
                </div>
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start bg-[#d8ccb0]/45 border border-[#736449]/60 p-3.5">
                  <PixelBadgePortraitSvg />
                  <div className="space-y-1.5 min-w-0">
                    {doc.subtitle && (
                      <div className="psx-menu-font text-[11px] uppercase tracking-[0.08em] text-[#5e513c]">
                        {doc.subtitle}
                      </div>
                    )}
                    {doc.body.slice(0, 2).map((para, idx) => (
                      <p
                        key={idx}
                        className="psx-typewriter-font text-xs sm:text-sm text-[#1a1612] leading-[1.55]"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
                {doc.body.slice(2).map((para, idx) => (
                  <div
                    key={idx}
                    className="border-t border-dashed border-[#5c4e38]/60 pt-3 psx-handwriting-font text-2xl text-[#6e1717] leading-[1.35]"
                  >
                    {para}
                  </div>
                ))}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 11. FADED 2010 POLAROID PHOTO */}
      {archetype === 'polaroid' && (
        <div className="relative w-[92vw] max-w-[540px] psx-paper-polaroid border border-[#6e5f45] text-[#1d1915] overflow-hidden rotate-[0.4deg]">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.25} />
          <div className="relative z-10 p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="psx-typewriter-font text-[10px] tracking-[0.22em] text-[#6d221c] uppercase">
                  ESKİ POLAROID FOTOĞRAF
                </div>
                <h2 className="psx-typewriter-font text-sm sm:text-base font-bold tracking-[0.05em] text-[#1c1813] uppercase mt-0.5">
                  {doc.title}
                </h2>
                {doc.subtitle && (
                  <div className="psx-menu-font text-xs text-[#4d4233]">{doc.subtitle}</div>
                )}
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="space-y-4">
                <div className="bg-[#ded4bd] p-2.5 pb-4 border border-[#7c6e53]/65 shadow-[inset_0_0_16px_rgba(40,28,14,0.25)]">
                  <PixelPolaroidSvg />
                </div>
                <div className="space-y-2">
                  {doc.body.map((para, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === doc.body.length - 1
                          ? 'psx-handwriting-font text-2xl text-[#1e2330] leading-[1.35] border-t border-dashed border-[#5e503b]/50 pt-2.5'
                          : 'psx-menu-font text-xs sm:text-[13px] text-[#352d24] leading-[1.6]'
                      }
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}

      {/* 12. ANALOG AUDIO TAPE / MINIDV TRANSCRIPT */}
      {archetype === 'audio_tape' && (
        <div className="relative w-[92vw] max-w-[640px] psx-paper-tape border border-[#4a3f32] text-[#d6cfc2] overflow-hidden">
          <PsxGrainOverlay tone="paper" scanlineOpacity={0.32} />
          <div className="relative z-10 p-5 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#342c24] pb-3.5">
              <div className="flex items-start gap-4 min-w-0">
                <PixelCassetteSvg />
                <div className="min-w-0 space-y-0.5">
                  <div className="psx-menu-font psx-menu-shadow text-[11px] font-bold tracking-[0.24em] text-[#b32222] uppercase">
                    MANYETİK SES KAYDI
                  </div>
                  <h2 className="psx-typewriter-font psx-menu-shadow text-base sm:text-lg font-bold tracking-[0.06em] text-[#dfd7c7] uppercase leading-snug">
                    {doc.title}
                  </h2>
                  {doc.subtitle && (
                    <div className="psx-menu-font text-xs text-[#918778]">{doc.subtitle}</div>
                  )}
                </div>
              </div>
              {closeAction}
            </div>
            {renderScrollContent(
              <div className="psx-tape-jcard border border-[#61523c] p-4 sm:p-5 space-y-3 text-[#1d1813]">
                {doc.body.map((para, idx) => {
                  const isBracketNote = para.trim().startsWith('[');
                  return (
                    <p
                      key={idx}
                      className={`whitespace-pre-wrap break-words leading-[1.62] ${
                        isBracketNote
                          ? 'psx-menu-font text-xs text-[#544636] italic'
                          : 'psx-typewriter-font text-xs sm:text-[13px] text-[#1b1611]'
                      }`}
                    >
                      {para}
                    </p>
                  );
                })}
              </div>,
            )}
            {footerBar}
          </div>
        </div>
      )}
    </div>
  );
};
