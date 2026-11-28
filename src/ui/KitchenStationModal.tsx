import React, { useState } from 'react';
import { DISH_OPTIONS, DRINK_OPTIONS } from '../game/work/HotelWorkSystem';
import { FoodOrder } from '../types/game';

interface KitchenStationModalProps {
  orders: FoodOrder[];
  activeTrayOrderId: string | null;
  powerOutage: boolean;
  onAssembleOrder: (orderId: string, dishId: string, drinkId: string) => void;
  onClose: () => void;
}

export const KitchenStationModal: React.FC<KitchenStationModalProps> = ({
  orders,
  activeTrayOrderId,
  powerOutage,
  onAssembleOrder,
  onClose,
}) => {
  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    pendingOrders[0]?.id ?? orders[0]?.id ?? '',
  );
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  const [pickedDish, setPickedDish] = useState<string>(selectedOrder?.dishId ?? DISH_OPTIONS[0].id);
  const [pickedDrink, setPickedDrink] = useState<string>(selectedOrder?.drinkId ?? DRINK_OPTIONS[0].id);

  const selectedDishOption = DISH_OPTIONS.find((d) => d.id === pickedDish);
  const dishBlockedByPower = Boolean(powerOutage && selectedDishOption?.requiresFridge);

  const isExactMatch =
    selectedOrder &&
    !dishBlockedByPower &&
    pickedDish === selectedOrder.dishId &&
    pickedDrink === selectedOrder.drinkId;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
      <div className="psx-panel max-w-2xl w-full p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-700 pb-3">
          <div>
            <div className="text-[10px] tracking-[0.22em] text-amber-500 uppercase">
              Mutfak Tezgâhı &amp; Sipariş Fişleri
            </div>
            <h2 className="text-lg tracking-[0.18em] text-amber-200 uppercase">
              Yemek ve İçecek Hazırlama
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="psx-btn px-3 py-1.5 text-xs uppercase cursor-pointer"
          >
            Kapat [ESC]
          </button>
        </div>

        {powerOutage && (
          <div className="border border-red-800/80 bg-red-950/35 px-3 py-2 text-xs text-red-200">
            ELEKTRİK KESİNTİSİ: Soğutmalı buzdolabı devre dışı. Soğuk ürünler için önce sigorta veya jeneratörü onarın; sıcak ocak yemekleri hazırlanabilir.
          </div>
        )}

        {/* Order Slips */}
        <div className="space-y-2">
          <div className="text-[11px] uppercase tracking-widest text-stone-400">
            Sipariş Fişleri
          </div>
          {orders.length === 0 ? (
            <div className="text-xs text-stone-500 py-4 border border-stone-800 text-center">
              Şu an bekleyen sipariş fişi yok. Resepsiyon bilgisayarından yeni sipariş oluşturabilirsin.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {orders.map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setSelectedOrderId(ord.id)}
                  className={`psx-btn p-3 text-left space-y-1 cursor-pointer ${
                    selectedOrderId === ord.id ? 'border-amber-400 bg-amber-950/40' : ''
                  }`}
                >
                  <div className="flex justify-between text-xs font-semibold text-amber-200">
                    <span>Oda {ord.roomNumber} · {ord.guestName}</span>
                    <span className="text-[10px] uppercase">
                      {ord.status === 'delivered'
                        ? 'TESLİM EDİLDİ'
                        : ord.id === activeTrayOrderId
                          ? 'TEPSİ ELİNDE'
                          : 'BEKLİYOR'}
                    </span>
                  </div>
                  <div className="text-xs text-stone-300">
                    {ord.dishName} + {ord.drinkName}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {selectedOrder && selectedOrder.status !== 'delivered' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-stone-800">
            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-wider text-amber-300">
                1. Tezgâhtan Yemek Seç
              </div>
              <div className="space-y-1.5">
                {DISH_OPTIONS.map((d) => {
                  const disabled = Boolean(powerOutage && d.requiresFridge);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setPickedDish(d.id)}
                      className={`psx-btn w-full px-3 py-1.5 text-left text-xs flex justify-between items-center disabled:opacity-40 cursor-pointer ${
                        pickedDish === d.id ? 'border-amber-400 bg-amber-950/50 text-amber-100' : ''
                      }`}
                    >
                      <span>{d.name}</span>
                      {disabled && <span className="text-[10px] text-red-400 uppercase">Dolap Kapalı</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-amber-300">
                  2. İçecek Hazırla
                </div>
                <div className="space-y-1.5">
                  {DRINK_OPTIONS.map((dr) => (
                    <button
                      key={dr.id}
                      type="button"
                      onClick={() => setPickedDrink(dr.id)}
                      className={`psx-btn w-full px-3 py-1.5 text-left text-xs cursor-pointer ${
                        pickedDrink === dr.id ? 'border-amber-400 bg-amber-950/50 text-amber-100' : ''
                      }`}
                    >
                      {dr.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 space-y-2">
                {!isExactMatch && (
                  <div className="text-[11px] text-amber-400">
                    Fişte istenen: {selectedOrder.dishName} + {selectedOrder.drinkName}
                  </div>
                )}
                <button
                  type="button"
                  disabled={!isExactMatch}
                  onClick={() => onAssembleOrder(selectedOrder.id, pickedDish, pickedDrink)}
                  className="psx-btn w-full py-2.5 text-xs uppercase tracking-widest border-emerald-500 text-emerald-200 disabled:opacity-40 cursor-pointer"
                >
                  Tepsiyi Hazırla ve Eline Al
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
