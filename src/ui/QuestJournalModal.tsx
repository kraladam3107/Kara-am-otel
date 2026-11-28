import React, { useState } from 'react';
import { CHARACTERS_DATA } from '../data/characters';
import { GuestId, NarrativeState, QuestCategory, QuestData } from '../types/game';
import { PsxGrainOverlay } from './PsxGrainOverlay';

interface QuestJournalModalProps {
  quests: QuestData[];
  knownGuestIds?: string[];
  narrative: NarrativeState;
  night: number;
  onClose: () => void;
}

const GUEST_ORDER: GuestId[] = [
  'emre',
  'esref',
  'berk',
  'arapkavuncu',
  'musa',
  'muyitdin',
  'umidi',
  'memud',
  'adav',
];

const CATEGORY_LABEL: Record<QuestCategory, string> = {
  ana_gorev: 'ANA GÖREV',
  yan_gorev: 'YAN GÖREV',
  temizlik: 'TEMİZLİK',
  oda_servisi: 'ODA SERVİSİ',
  resepsiyon: 'RESEPSİYON',
  musteri_hizmetleri: 'MÜŞTERİ HİZMETLERİ',
  bakim: 'BAKIM',
  arastirma: 'ARAŞTIRMA',
  hayatta_kalma: 'HAYATTA KALMA',
};

export const QuestJournalModal: React.FC<QuestJournalModalProps> = ({
  quests,
  knownGuestIds = [],
  narrative,
  night,
  onClose,
}) => {
  const [tab, setTab] = useState<'active' | 'all' | 'guests'>('active');
  const [filterNight, setFilterNight] = useState<number>(night);

  const currentNightQuests = quests.filter((q) => q.night === night);
  const activeQuests = currentNightQuests.filter((q) => !q.completed && !q.failed && q.active);
  const completedQuests = quests.filter((q) => q.completed);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/76 p-4 select-none">
      <div className="relative w-[92vw] max-w-[780px] max-h-[84vh] flex flex-col bg-[#060507]/[0.95] border border-[#3d342b] shadow-[inset_0_0_0_1px_#1b1612] overflow-hidden">
        <PsxGrainOverlay tone="dark" scanlineOpacity={0.28} />

        <div className="relative z-10 p-5 sm:p-6 flex flex-col flex-1 min-h-0 space-y-4">
          {/* Unboxed Top Navigation Tabs */}
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#26201a] pb-3">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
              {([
                ['active', `GÖREV GÜNLÜĞÜ (${completedQuests.length}/${quests.length})`],
                ['all', '45 VARDİYA GÖREVİ'],
                ['guests', 'MİSAFİRLER & DURUM'],
              ] as const).map(([key, label]) => {
                const active = tab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={`psx-menu-font psx-menu-shadow bg-transparent border-0 p-0 text-xs sm:text-[13px] tracking-[0.14em] uppercase cursor-pointer flex items-center gap-1.5 transition-colors duration-75 ${
                      active
                        ? 'text-[#b32222] font-bold'
                        : 'text-[#7f796f] hover:text-[#d2ccc0]'
                    }`}
                  >
                    <span className="inline-block w-2.5 text-left">
                      {active ? '>' : ''}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="psx-menu-font psx-menu-shadow bg-transparent border-0 p-0 text-xs tracking-[0.16em] text-[#9b9489] hover:text-[#c72828] uppercase cursor-pointer shrink-0"
            >
              [KAPAT / TAB]
            </button>
          </div>

          {/* TAB 1: Active Night & Completed Quests */}
          {tab === 'active' && (
            <div className="overflow-y-auto space-y-5 pr-1.5 flex-1 min-h-0">
              <div className="space-y-3">
                <div className="psx-menu-font psx-menu-shadow text-[11px] font-bold tracking-[0.24em] text-[#b32222] uppercase">
                  AKTİF GÖREVLER — GECE {night}
                </div>

                {activeQuests.length === 0 ? (
                  <div className="psx-menu-font text-xs text-[#7f796f] border border-[#26201a] bg-[#09080a]/80 p-3.5">
                    Bu gecenin tüm aktif görevleri tamamlandı.
                  </div>
                ) : (
                  activeQuests.map((q) => (
                    <div
                      key={q.id}
                      className={`border p-3.5 space-y-2 ${
                        q.optional
                          ? 'border-[#2d261f] bg-[#09080a]/85'
                          : 'border-[#5c1e1e] bg-[#0e0808]/90'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="psx-menu-font psx-menu-shadow text-[13px] font-bold tracking-[0.06em] text-[#c73232]">
                          {q.title}
                        </span>
                        <span className="psx-menu-font text-[10px] tracking-[0.16em] text-[#7f796f] uppercase">
                          {CATEGORY_LABEL[q.category]}
                          {q.optional ? ' · İSTEĞE BAĞLI' : ''}
                        </span>
                      </div>

                      <p className="psx-menu-font text-xs leading-[1.6] text-[#d2ccc0]">
                        {q.description}
                      </p>

                      <div className="psx-menu-font text-[11px] text-[#7f796f]">
                        Konum: {q.location} · Ödül: {q.rewardDescription}
                      </div>

                      <ul className="space-y-1 pt-1 border-t border-[#1d1814]">
                        {q.objectives.map((obj) => (
                          <li
                            key={obj.id}
                            className={`psx-menu-font text-xs flex items-start gap-2 ${
                              obj.completed
                                ? 'line-through text-[#6b655c]'
                                : 'text-[#d2ccc0]'
                            }`}
                          >
                            <span
                              className={
                                obj.completed
                                  ? 'text-[#5b9e60] shrink-0 font-bold'
                                  : 'text-[#c9b04a] shrink-0 font-bold'
                              }
                            >
                              {obj.completed ? '[✓]' : '[ ]'}
                            </span>
                            <span>{obj.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                )}
              </div>

              {completedQuests.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-[#26201a]">
                  <div className="psx-menu-font psx-menu-shadow text-[11px] font-bold tracking-[0.22em] text-[#8c2424] uppercase">
                    TAMAMLANANLAR
                  </div>
                  <div className="space-y-1">
                    {completedQuests.slice(-15).map((q) => (
                      <div
                        key={q.id}
                        className="psx-menu-font text-xs text-[#6f6960] flex items-baseline gap-2 border-b border-[#191512] py-1.5 px-1"
                      >
                        <span className="text-[#5b9e60] shrink-0 font-bold">[✓]</span>
                        <span className="line-through">{q.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: All 45 Shift Quests */}
          {tab === 'all' && (
            <div className="flex flex-col flex-1 min-h-0 space-y-3">
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 border-b border-[#1d1814] pb-2">
                {[1, 2, 3, 4, 5].map((n) => {
                  const active = filterNight === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setFilterNight(n)}
                      className={`psx-menu-font psx-menu-shadow bg-transparent border-0 p-0 text-xs tracking-[0.16em] uppercase cursor-pointer flex items-center gap-1 ${
                        active
                          ? 'text-[#b32222] font-bold'
                          : 'text-[#7f796f] hover:text-[#d2ccc0]'
                      }`}
                    >
                      <span>{active ? '>' : ''}</span>
                      <span>GECE {n}</span>
                    </button>
                  );
                })}
              </div>

              <div className="overflow-y-auto space-y-2 pr-1.5 flex-1 min-h-0">
                {quests
                  .filter((q) => q.night === filterNight)
                  .map((q) => (
                    <div
                      key={q.id}
                      className={`border p-3 space-y-1 ${
                        q.completed
                          ? 'border-[#212b22] bg-[#080a08]/80'
                          : q.active
                            ? 'border-[#5c1e1e] bg-[#0e0808]/85'
                            : 'border-[#241e19] bg-[#080709]/70 opacity-70'
                      }`}
                    >
                      <div className="flex flex-wrap justify-between items-baseline gap-2">
                        <span
                          className={`psx-menu-font text-xs font-bold ${
                            q.completed
                              ? 'line-through text-[#787268]'
                              : q.active
                                ? 'text-[#c73232]'
                                : 'text-[#b8b1a4]'
                          }`}
                        >
                          <span
                            className={
                              q.completed ? 'text-[#5b9e60]' : 'text-[#c9b04a]'
                            }
                          >
                            {q.completed ? '[✓] ' : '[ ] '}
                          </span>
                          {q.title}
                        </span>
                        <span className="psx-menu-font text-[10px] uppercase tracking-[0.14em] text-[#7f796f]">
                          {CATEGORY_LABEL[q.category]}
                        </span>
                      </div>
                      <div className="psx-menu-font text-[11px] text-[#9b9386] leading-relaxed">
                        {q.storyImpact}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 3: Guests & Status */}
          {tab === 'guests' && (
            <div className="overflow-y-auto space-y-3 pr-1.5 flex-1 min-h-0">
              <div className="psx-menu-font grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] uppercase tracking-[0.12em] tabular-nums bg-[#09080a]/90 border border-[#2d261f] p-3 text-[#d2ccc0]">
                <div>KURAL UYUMU: %{narrative.ruleCompliance}</div>
                <div>MİSAFİR İLİŞKİSİ: %{narrative.guestRelations}</div>
                <div>KAYIT SAYFASI: {narrative.ledgerPages}</div>
              </div>

              {GUEST_ORDER.map((id) => {
                const g = CHARACTERS_DATA[id];
                const isNightReady = (g.arrivalNight ?? 1) <= night;
                const met = knownGuestIds.includes(id);
                return (
                  <div
                    key={id}
                    className="border border-[#26201a] bg-[#09080a]/85 p-3 space-y-1"
                  >
                    <div className="psx-menu-font flex flex-wrap justify-between gap-2 text-xs">
                      <span
                        className={
                          met
                            ? 'text-[#c73232] font-bold tracking-[0.06em]'
                            : 'text-[#9b9386] font-bold'
                        }
                      >
                        {met ? g.name : isNightReady ? 'Yeni Misafir (Tanışılmadı)' : '???'}
                      </span>
                      <span className="text-[#7f796f]">
                        {met
                          ? `Gece ${g.arrivalNight} · Oda ${g.roomNumber}`
                          : isNightReady
                            ? `Gece ${g.arrivalNight} · Bekleniyor`
                            : `Gece ${g.arrivalNight}’de gelecek`}
                      </span>
                    </div>
                    <p className="psx-menu-font text-xs text-[#b8b1a4] leading-relaxed">
                      {met
                        ? g.description
                        : isNightReady
                          ? 'Henüz resepsiyonda tanışılmadı.'
                          : 'Henüz otele giriş yapmadı.'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
