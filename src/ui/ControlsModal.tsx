import React from 'react';

interface ControlsModalProps {
  onClose: () => void;
}

const CONTROL_ROWS: [string, string][] = [
  ['W / A / S / D', 'İleri, sola, geri ve sağa yürüme'],
  ['Mouse', 'Birinci şahıs kamera bakışı'],
  ['Sol Tık', 'Elindeki süpürge, paspas veya bezle temizlik yap'],
  ['1 / 2 / 3', 'Süpürge, paspas veya temizlik bezini eline al'],
  ['G', 'Elindeki temizlik ekipmanını bırak'],
  ['SHIFT', 'Koşma (Dayanıklılık tüketir ve gürültü çıkarır)'],
  ['CTRL / C', 'Çömelme (Sessiz ve düşük görünürlük)'],
  ['E', 'Etkileşim (Kapı, dolaba saklanma, eşya, bilgisayar, tamir)'],
  ['Q', 'Dikkat dağıtıcı metal ses çıkar'],
  ['F', 'El fenerini aç / kapat'],
  ['TAB', 'Görev günlüğü ve 45 vardiya görevi'],
  ['I', 'Envanter ve kanıtlar'],
  ['ESC', 'Duraklatma menüsü'],
];

export const ControlsModal: React.FC<ControlsModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/90 p-4 select-none">
      <div className="psx-scanlines pointer-events-none fixed inset-0 opacity-35" />
      <div className="relative z-10 bg-[#08080a] border border-[#24211e] max-w-lg w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#1d1b19] pb-3">
          <h2 className="psx-title-font text-xl tracking-[0.22em] text-[#c9c2b4] uppercase">
            KONTROLLER
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="psx-menu-font bg-transparent border-0 p-1 text-xs tracking-[0.2em] text-[#847e75] hover:text-[#bd2626] uppercase cursor-pointer"
          >
            &gt; KAPAT
          </button>
        </div>

        <div className="psx-menu-font divide-y divide-[#171614] text-xs">
          {CONTROL_ROWS.map(([key, desc]) => (
            <div key={key} className="flex items-baseline justify-between py-2.5 gap-6">
              <span className="text-[#c9c2b4] tracking-[0.14em] font-bold shrink-0">
                {key}
              </span>
              <span className="text-[#7c766d] text-right leading-snug">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
