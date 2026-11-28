import React, { useState } from 'react';
import { ActiveKnockModal } from '../types/game';

interface RoomKnockModalProps {
  modal: ActiveKnockModal;
  onAction: (action: 'knock_again' | 'wait' | 'report') => void;
  onClose: () => void;
}

export const RoomKnockModal: React.FC<RoomKnockModalProps> = ({
  modal,
  onAction,
  onClose,
}) => {
  const [statusText, setStatusText] = useState(
    `Oda ${modal.roomNumber} kapısını çaldın. İçeriden hafif bir ayak sesi geldi ama kapı hemen açılmadı.`,
  );
  const [waited, setWaited] = useState(false);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
      <div className="psx-panel max-w-md w-full p-6 space-y-4">
        <div className="text-[10px] tracking-[0.22em] text-amber-500 uppercase">
          ODA SERVİSİ · ODA {modal.roomNumber} ({modal.guestName})
        </div>
        <p className="text-sm text-stone-200 leading-relaxed">{statusText}</p>

        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => onAction('knock_again')}
            className="psx-btn w-full py-2.5 px-3 text-left text-xs cursor-pointer"
          >
            [1] Kapıyı tekrar çal ve seslen
          </button>
          <button
            type="button"
            onClick={() => {
              if (!waited) {
                setWaited(true);
                setStatusText(
                  'Bir süre kapının önünde bekledin. Kapı deliğindeki gölge kıpırdadı: "Semih... İçeri bırakma, kapının önüne koy."',
                );
              } else {
                onAction('wait');
              }
            }}
            className="psx-btn w-full py-2.5 px-3 text-left text-xs cursor-pointer"
          >
            [2] {waited ? 'Siparişi kapının önüne bırak ve teslim et' : 'Bir süre sessizce bekle'}
          </button>
          <button
            type="button"
            onClick={() => {
              onAction('report');
              onClose();
            }}
            className="psx-btn w-full py-2.5 px-3 text-left text-xs text-stone-400 cursor-pointer"
          >
            [3] Resepsiyona dönüp durumu bildir
          </button>
        </div>
      </div>
    </div>
  );
};
