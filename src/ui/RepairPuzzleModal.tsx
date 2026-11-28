import React, { useState } from 'react';
import { ActiveRepairModal } from '../types/game';

interface RepairPuzzleModalProps {
  modal: ActiveRepairModal;
  onSuccess: () => void;
  onClose: () => void;
}

export const RepairPuzzleModal: React.FC<RepairPuzzleModalProps> = ({
  modal,
  onSuccess,
  onClose,
}) => {
  // 1. Bulb
  const [bulbStep, setBulbStep] = useState(0);
  // 2. Fuse Box (target = 30A using 10, 12, 8, 15)
  const [fuses, setFuses] = useState<Record<string, boolean>>({
    f1: true, // 10A
    f2: false, // 12A
    f3: false, // 8A
    f4: true, // 15A
  });
  // 3. Fuel Pour
  const [fuelPct, setFuelPct] = useState(15);
  // 4. Generator Sequence (correct order: 0 -> 1 -> 2 -> 3)
  const [genStep, setGenStep] = useState(0);
  const [genErr, setGenErr] = useState('');
  // 5. Boiler Pressure (start 40, target 75)
  const [psi, setPsi] = useState(40);
  // 6. Water Valve
  const [valveTurns, setValveTurns] = useState(0);
  // 7. Sink Clog
  const [sinkStep, setSinkStep] = useState(0);
  // 8. Elevator
  const [elevStep, setElevStep] = useState(0);
  // 9. Phone Line
  const [wires, setWires] = useState<string[]>([]);
  // 10. CCTV
  const [cams, setCams] = useState([true, false, true, false]);
  // 11. Door Lock Pins
  const [pins, setPins] = useState([1, 2, 1]);
  // 12/15. Heater / Tank
  const [temp, setTemp] = useState(14);
  const [bled, setBled] = useState(false);
  // 13. Emergency Lights
  const [emSwitch, setEmSwitch] = useState([false, false]);

  const totalAmps =
    (fuses.f1 ? 10 : 0) +
    (fuses.f2 ? 12 : 0) +
    (fuses.f3 ? 8 : 0) +
    (fuses.f4 ? 15 : 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
      <div className="psx-panel max-w-md w-full p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-700 pb-3">
          <div>
            <div className="text-[10px] tracking-[0.22em] text-amber-500 uppercase">
              BAKIM &amp; ONARIM İŞLEMİ
            </div>
            <h2 className="text-base tracking-wider text-amber-200 uppercase">
              {modal.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="psx-btn px-2.5 py-1 text-xs uppercase cursor-pointer"
          >
            İptal
          </button>
        </div>

        {/* 1. CORRIDOR BULB */}
        {modal.puzzleId === 'bulb_corridor' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">
              Adım {bulbStep + 1}/3:{' '}
              {bulbStep === 0
                ? 'Yanmış eski ampulü duyundan sök.'
                : bulbStep === 1
                  ? 'Soket temas tırnağını temizle ve 60W ampulü hizala.'
                  : 'Yeni ampulü saat yönünde sıkıştır ve test et.'}
            </p>
            <button
              type="button"
              onClick={() => {
                if (bulbStep < 2) setBulbStep(bulbStep + 1);
                else onSuccess();
              }}
              className="psx-btn w-full py-2.5 uppercase tracking-widest cursor-pointer"
            >
              {bulbStep === 0 ? 'Eski Ampulü Sök' : bulbStep === 1 ? 'Yeni Ampulü Tak' : 'Lambayı Yak'}
            </button>
          </div>
        )}

        {/* 2 & 14. FUSE BOX */}
        {modal.puzzleId === 'fuse_box' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">
              30A kartuş sigorta devresini dengele. Toplam yük tam <strong className="text-amber-300">30 Amper</strong> olmalı.
            </p>
            <div className="text-sm font-mono text-center py-2 border border-stone-800 bg-black/60">
              Mevcut Yük: <span className={totalAmps === 30 ? 'text-emerald-400' : 'text-red-400'}>{totalAmps}A</span> / 30A
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['f1', 'Lobi Hattı (10A)'],
                ['f2', 'Kuzey Kanadı (12A)'],
                ['f3', 'Santral Hattı (8A)'],
                ['f4', 'Eski Kazan (15A)'],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFuses((prev) => ({ ...prev, [k]: !prev[k] }))}
                  className={`psx-btn py-2 px-2 text-xs cursor-pointer ${
                    fuses[k] ? 'border-emerald-500 bg-emerald-950/50 text-emerald-200' : 'text-stone-400'
                  }`}
                >
                  {label}: {fuses[k] ? 'AÇIK' : 'KAPALI'}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={totalAmps !== 30}
              onClick={onSuccess}
              className="psx-btn w-full py-2.5 uppercase tracking-widest border-emerald-500 text-emerald-200 disabled:opacity-40 cursor-pointer"
            >
              Ana Şalteri Kaldır
            </button>
          </div>
        )}

        {/* 3. GENERATOR FUEL */}
        {modal.puzzleId === 'generator_fuel' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">
              Depoyu yeşil seviyeye (%85 – %100) kadar dizelle doldur, taşırma!
            </p>
            <div className="w-full h-5 bg-black border border-stone-700 relative">
              <div
                className="h-full bg-amber-600 transition-all"
                style={{ width: `${fuelPct}%` }}
              />
            </div>
            <div className="text-center font-mono">Seviye: %{fuelPct}</div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFuelPct((p) => (p + 20 > 105 ? 20 : p + 20))}
                className="psx-btn flex-1 py-2 uppercase cursor-pointer"
              >
                Dizel Dök (+20%)
              </button>
              <button
                type="button"
                disabled={fuelPct < 85 || fuelPct > 100}
                onClick={onSuccess}
                className="psx-btn flex-1 py-2 uppercase border-emerald-500 text-emerald-200 disabled:opacity-40 cursor-pointer"
              >
                Kapağı Kapat
              </button>
            </div>
          </div>
        )}

        {/* 4 & 40. GENERATOR START SEQUENCE */}
        {modal.puzzleId === 'generator_start' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">
              Sırayla çalıştır: 1. Yakıt Valfi → 2. Jikle → 3. Ön Isıtma → 4. Marş.
            </p>
            {genErr && <div className="text-red-400">{genErr}</div>}
            <div className="space-y-1.5">
              {[
                { idx: 1, label: 'Jikleyi Çek' },
                { idx: 0, label: 'Yakıt Valfini Aç' },
                { idx: 3, label: 'Marş Anahtarını Çevir' },
                { idx: 2, label: 'Ön Isıtmayı Etkinleştir' },
              ].map((btn) => (
                <button
                  key={btn.idx}
                  type="button"
                  disabled={genStep > btn.idx}
                  onClick={() => {
                    if (genStep === btn.idx) {
                      setGenErr('');
                      if (btn.idx === 3) onSuccess();
                      else setGenStep(genStep + 1);
                    } else {
                      setGenErr('Yanlış sıra! Önce valf, sonra jikle ve ön ısıtma.');
                      setGenStep(0);
                    }
                  }}
                  className={`psx-btn w-full py-2 px-3 text-left cursor-pointer ${
                    genStep > btn.idx ? 'border-emerald-500 text-emerald-300' : ''
                  }`}
                >
                  {genStep > btn.idx ? '[✓] ' : '[ ] '} {btn.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 5. BOILER PRESSURE */}
        {modal.puzzleId === 'boiler_pressure' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">
              Kazan basıncını tam <strong className="text-emerald-300">75 PSI</strong> değerine getir.
            </p>
            <div className="text-lg font-mono text-center py-2 border border-stone-800 bg-black/60">
              {psi} PSI
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => setPsi((p) => p + 20)} className="psx-btn py-2 cursor-pointer">
                Vana A (+20)
              </button>
              <button type="button" onClick={() => setPsi((p) => Math.max(0, p - 15))} className="psx-btn py-2 cursor-pointer">
                Vana B (-15)
              </button>
              <button type="button" onClick={() => setPsi((p) => p + 10)} className="psx-btn py-2 cursor-pointer">
                Vana C (+10)
              </button>
            </div>
            <button
              type="button"
              disabled={psi !== 75}
              onClick={onSuccess}
              className="psx-btn w-full py-2 uppercase border-emerald-500 text-emerald-200 disabled:opacity-40 cursor-pointer"
            >
              Basıncı Kilitle
            </button>
          </div>
        )}

        {/* 6. WATER VALVE */}
        {modal.puzzleId === 'water_valve' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">Sızıntı yapan boru vanasını 3 tam tur çevirerek kapat.</p>
            <div className="text-center font-mono">Vana Konumu: {valveTurns} / 3 Tur</div>
            <button
              type="button"
              onClick={() => {
                if (valveTurns + 1 >= 3) onSuccess();
                else setValveTurns(valveTurns + 1);
              }}
              className="psx-btn w-full py-2.5 uppercase cursor-pointer"
            >
              Vanayı Sıkıştır (+1 Tur)
            </button>
          </div>
        )}

        {/* 7. SINK CLOG */}
        {modal.puzzleId === 'sink_clog' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">
              Adım {sinkStep + 1}/3:{' '}
              {sinkStep === 0
                ? 'Süzgeçteki birikmiş tortuyu temizle.'
                : sinkStep === 1
                  ? 'Pompa ile boru basıncını aç.'
                  : 'Suyu akıtarak gideri test et.'}
            </p>
            <button
              type="button"
              onClick={() => {
                if (sinkStep < 2) setSinkStep(sinkStep + 1);
                else onSuccess();
              }}
              className="psx-btn w-full py-2.5 uppercase cursor-pointer"
            >
              {sinkStep === 0 ? 'Tortuyu Temizle' : sinkStep === 1 ? 'Pompayla Aç' : 'Musluğu Test Et'}
            </button>
          </div>
        )}

        {/* 8. ELEVATOR FAULT */}
        {modal.puzzleId === 'elevator_fault' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">Asansör güvenlik rölelerini sırayla sıfırla (1 → 2 → 3):</p>
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  type="button"
                  disabled={elevStep !== i}
                  onClick={() => {
                    if (i === 2) onSuccess();
                    else setElevStep(elevStep + 1);
                  }}
                  className="psx-btn flex-1 py-2 cursor-pointer disabled:opacity-40"
                >
                  {elevStep > i ? '[✓]' : `Röle ${i + 1}`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 9. PHONE LINE */}
        {modal.puzzleId === 'phone_line' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">
              Kopuk dış hat kablolarını bağla: Kırmızı, Mavi ve Sarı uçları sırasıyla klemense tak.
            </p>
            <div className="flex gap-2">
              {['Kırmızı', 'Mavi', 'Sarı'].map((c) => {
                const done = wires.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      const next = [...wires, c];
                      setWires(next);
                      if (next.length >= 3) onSuccess();
                    }}
                    className={`psx-btn flex-1 py-2 cursor-pointer ${done ? 'border-emerald-500 text-emerald-300' : ''}`}
                  >
                    {done ? `${c} ✓` : `${c} Hattı Bağla`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 10. CCTV SYSTEM */}
        {modal.puzzleId === 'cctv_system' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">Tüm 4 kamera kanalını ÇEVRİMİÇİ konumuna getir:</p>
            <div className="grid grid-cols-2 gap-2">
              {['KAM 01 Lobi', 'KAM 02 Kuzey', 'KAM 03 Otopark', 'KAM 04 Bahçe'].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() =>
                    setCams((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                  }
                  className={`psx-btn py-2 cursor-pointer ${
                    cams[idx] ? 'border-emerald-500 text-emerald-200' : 'text-red-300'
                  }`}
                >
                  {label}: {cams[idx] ? 'AÇIK' : 'KESİK'}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!cams.every(Boolean)}
              onClick={onSuccess}
              className="psx-btn w-full py-2 uppercase border-emerald-500 text-emerald-200 disabled:opacity-40 cursor-pointer"
            >
              Kayıt Cihazını Başlat
            </button>
          </div>
        )}

        {/* 11. DOOR LOCK */}
        {modal.puzzleId === 'door_lock' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">Her üç kilit pimini seviye 3’e hizala:</p>
            <div className="grid grid-cols-3 gap-2">
              {pins.map((val, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setPins((prev) => prev.map((v, i) => (i === idx ? ((v % 3) + 1) : v)))
                  }
                  className={`psx-btn py-2 cursor-pointer ${val === 3 ? 'border-emerald-500 text-emerald-200' : ''}`}
                >
                  Pim {idx + 1}: [{val}/3]
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!pins.every((v) => v === 3)}
              onClick={onSuccess}
              className="psx-btn w-full py-2 uppercase border-emerald-500 text-emerald-200 disabled:opacity-40 cursor-pointer"
            >
              Kilidi Sıkıştır
            </button>
          </div>
        )}

        {/* 12 & 15. HEATER / WATER TANK */}
        {(modal.puzzleId === 'heater_check' || modal.puzzleId === 'water_tank') && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">Hava tahliye vanasını aç ve termostatı 22°C’ye ayarla.</p>
            <div className="flex items-center justify-between border border-stone-800 p-2 bg-black/50">
              <span>Termostat: {temp}°C</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setTemp((t) => t + 2)} className="psx-btn px-2 py-1 cursor-pointer">+2°</button>
                <button type="button" onClick={() => setBled(true)} className={`psx-btn px-2 py-1 cursor-pointer ${bled ? 'border-emerald-500' : ''}`}>
                  {bled ? 'Hava Alındı ✓' : 'Hava Al'}
                </button>
              </div>
            </div>
            <button
              type="button"
              disabled={!bled || temp < 22}
              onClick={onSuccess}
              className="psx-btn w-full py-2 uppercase border-emerald-500 text-emerald-200 disabled:opacity-40 cursor-pointer"
            >
              Kontrolü Tamamla
            </button>
          </div>
        )}

        {/* 13. EMERGENCY LIGHTS */}
        {modal.puzzleId === 'emergency_lights' && (
          <div className="space-y-3 text-xs">
            <p className="text-stone-300">Akü beslemesini ve acil durum invertörünü sırayla aç:</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEmSwitch((s) => [!s[0], s[1]])}
                className={`psx-btn flex-1 py-2 cursor-pointer ${emSwitch[0] ? 'border-emerald-500' : ''}`}
              >
                Akü Şalteri: {emSwitch[0] ? 'AÇIK' : 'KAPALI'}
              </button>
              <button
                type="button"
                disabled={!emSwitch[0]}
                onClick={() => setEmSwitch((s) => [s[0], true])}
                className={`psx-btn flex-1 py-2 cursor-pointer disabled:opacity-40 ${emSwitch[1] ? 'border-emerald-500' : ''}`}
              >
                Acil İnvertör: {emSwitch[1] ? 'AKTİF' : 'BEKLEMEDE'}
              </button>
            </div>
            <button
              type="button"
              disabled={!emSwitch[0] || !emSwitch[1]}
              onClick={onSuccess}
              className="psx-btn w-full py-2 uppercase border-red-500 text-red-200 disabled:opacity-40 cursor-pointer"
            >
              Acil Aydınlatmayı Başlat
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
