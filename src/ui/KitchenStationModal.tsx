import React from 'react';
import { FoodOrder, KitchenSlipSummary } from '../types/game';
import { PsxGrainOverlay } from './PsxGrainOverlay';

interface KitchenStationModalProps {
  orders: FoodOrder[];
  activeTrayOrderId: string | null;
  powerOutage: boolean;
  kitchenSlip: KitchenSlipSummary | null;
  onClose: () => void;
}

export const KitchenStationModal: React.FC<KitchenStationModalProps> = ({
  orders,
  activeTrayOrderId,
  powerOutage,
  kitchenSlip,
  onClose,
}) => {
  const activeTrayOrder = activeTrayOrderId
    ? orders.find((o) => o.id === activeTrayOrderId) ?? null
    : null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
      <div className="relative max-w-xl w-full psx-paper-dossier border border-[#4a3926] p-6 sm:p-7 text-[#241a12] shadow-2xl overflow-hidden">
        <PsxGrainOverlay tone="paper" scanlineOpacity={0.14} />

        <div className="relative z-10 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#6e573b]/50 pb-3">
            <div>
              <div className="psx-menu-font text-[10px] tracking-[0.26em] text-[#6d241c] uppercase">
                KARAÇAM OTEL MUTFAĞI
              </div>
              <h2 className="psx-typewriter-font text-xl tracking-wider text-[#1e150e] uppercase">
                Mutfak Sipariş Fişi
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="psx-menu-font px-3 py-1 text-xs uppercase border border-[#4a3926] bg-[#1e1712]/90 text-[#dfd6c3] hover:bg-[#3a1f18] cursor-pointer whitespace-nowrap shrink-0"
            >
              [ESC / KAPAT]
            </button>
          </div>

          {powerOutage && (
            <div className="border border-[#752019] bg-[#5e1b16]/12 px-3 py-2 psx-typewriter-font text-xs text-[#691712]">
              ELEKTRİK KESİK: Buzdolabı, tost makinesi ve su ısıtıcısı çalışmaz. Önce sigorta panosunu veya bodrum jeneratörünü onarın; ocaktaki çorba ve cezve ısıtılabilir.
            </div>
          )}

          {kitchenSlip ? (
            <div className="space-y-4">
              {/* Ticket Summary */}
              <div className="psx-paper-torn border border-[#6e573b]/60 p-4 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#5b4730]/35 pb-2">
                  <span className="psx-typewriter-font text-base text-[#1b140e]">
                    Oda {kitchenSlip.roomNumber} · {kitchenSlip.guestName}
                  </span>
                  <span className="psx-menu-font text-[11px] uppercase tracking-wider text-[#6d241c]">
                    {kitchenSlip.dishDoneOnTray && kitchenSlip.drinkDoneOnTray
                      ? 'TEPSİ HAZIR'
                      : 'HAZIRLANIYOR'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 psx-typewriter-font text-sm">
                  <div>
                    <div className="psx-menu-font text-[10px] uppercase tracking-widest text-[#5d4b37]">
                      Yemek
                    </div>
                    <div className="text-[#1f160f]">
                      {kitchenSlip.dishName}
                    </div>
                    <div className="psx-menu-font text-[10px] text-[#4c3e2e] mt-0.5">
                      {kitchenSlip.dishDoneOnTray ? 'TAMAM (Tepside)' : 'BEKLENİYOR'}
                    </div>
                  </div>
                  <div>
                    <div className="psx-menu-font text-[10px] uppercase tracking-widest text-[#5d4b37]">
                      İçecek
                    </div>
                    <div className="text-[#1f160f]">
                      {kitchenSlip.drinkName}
                    </div>
                    <div className="psx-menu-font text-[10px] text-[#4c3e2e] mt-0.5">
                      {kitchenSlip.drinkDoneOnTray ? 'TAMAM (Tepside)' : 'BEKLENİYOR'}
                    </div>
                  </div>
                </div>
              </div>

              {kitchenSlip.trayMismatch && (
                <div className="border border-[#752019] bg-[#5e1b16]/15 px-3 py-2 psx-typewriter-font text-xs text-[#691712]">
                  UYARI: Tepside fişe uymayan bir ürün var. Atık kabıyla veya servis tepsisinde sıfırlayıp doğru siparişi yerleştirin.
                </div>
              )}

              {/* Step-by-step Physical Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="psx-menu-font text-[11px] uppercase tracking-widest text-[#563f2a] border-b border-[#6e573b]/35 pb-1">
                    Yemek Adımları
                  </div>
                  <ul className="space-y-1.5 psx-typewriter-font text-xs">
                    {kitchenSlip.dishSteps.map((step, i) => (
                      <li
                        key={i}
                        className={step.done ? 'text-[#2c4223] line-through' : 'text-[#241a12]'}
                      >
                        <span className="psx-menu-font mr-1.5">
                          {step.done ? '[X]' : '[ ]'}
                        </span>
                        {step.label}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <div className="psx-menu-font text-[11px] uppercase tracking-widest text-[#563f2a] border-b border-[#6e573b]/35 pb-1">
                    İçecek Adımları
                  </div>
                  <ul className="space-y-1.5 psx-typewriter-font text-xs">
                    {kitchenSlip.drinkSteps.map((step, i) => (
                      <li
                        key={i}
                        className={step.done ? 'text-[#2c4223] line-through' : 'text-[#241a12]'}
                      >
                        <span className="psx-menu-font mr-1.5">
                          {step.done ? '[X]' : '[ ]'}
                        </span>
                        {step.label}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-[#6e573b]/40 pt-3 psx-handwriting-font text-lg leading-snug text-[#3d2b1c]">
                Not: Malzemeleri buzdolabından ve ekmek kutusundan alıp kesme tahtası, ocak, tost makinesi veya su ısıtıcısı üzerinde elle hazırla; biten tabak ve bardağı orta adadaki servis tepsisine diz.
              </div>
            </div>
          ) : activeTrayOrder ? (
            <div className="psx-paper-torn border border-[#6e573b]/60 p-4 space-y-2">
              <div className="psx-menu-font text-[11px] uppercase tracking-widest text-[#2c4223]">
                TEPSİ ELİNDE
              </div>
              <div className="psx-typewriter-font text-sm text-[#1b140e]">
                Oda {activeTrayOrder.roomNumber} · {activeTrayOrder.guestName}
              </div>
              <div className="psx-typewriter-font text-xs text-[#3b2d20]">
                {activeTrayOrder.dishName} + {activeTrayOrder.drinkName} — Yukarı çıkıp misafirin kapısını çal ya da odadaki misafirle konuş.
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="border border-[#6e573b]/50 px-4 py-5 text-center psx-typewriter-font text-sm text-[#3d2e20]">
                Şu an bekleyen sipariş fişi yok.
              </div>
              {orders.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-[#6e573b]/35">
                  <div className="psx-menu-font text-[10px] uppercase tracking-widest text-[#5d4b37]">
                    Tamamlanan / Eski Fişler
                  </div>
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between text-xs psx-typewriter-font text-[#3a2d21] border-b border-[#6e573b]/20 py-1"
                    >
                      <span>
                        Oda {ord.roomNumber} · {ord.guestName} ({ord.dishName} + {ord.drinkName})
                      </span>
                      <span className="psx-menu-font text-[10px] uppercase">
                        {ord.status === 'delivered' ? 'TESLİM EDİLDİ' : 'BEKLİYOR'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
