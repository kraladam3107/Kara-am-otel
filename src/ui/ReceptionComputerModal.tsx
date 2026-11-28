import React, { useEffect, useRef, useState } from 'react';
import { DISH_OPTIONS, DRINK_OPTIONS } from '../game/work/HotelWorkSystem';
import { FoodOrder, GuestId, PmsState } from '../types/game';

interface ReceptionComputerModalProps {
  night: number;
  pms: PmsState;
  orders: FoodOrder[];
  powerOutage: boolean;
  onSaveGame: () => void;
  onCheckInOut: (recordId: string, action: 'checkin' | 'checkout' | 'key' | 'change_room') => void;
  onAddNewGuest: (name: string, room: string) => void;
  onCreateOrder: (guestId: GuestId, guestName: string, room: string, dishId: string, drinkId: string) => void;
  onAddComplaint: (guest: string, room: string, text: string) => void;
  onResolveLostItem: (itemId: string) => void;
  onRenderCctv?: (camIndex: number, canvas: HTMLCanvasElement) => void;
  onClose: () => void;
}

type DesktopAppId = 'checkin' | 'ledger' | 'service' | 'cameras' | 'console' | 'lost';

const DESKTOP_APPS: {
  id: DesktopAppId;
  label: string;
  title: string;
  side: 'left' | 'right';
}[] = [
  { id: 'checkin', label: 'Müşteri Kayıt.exe', title: 'Karaçam Resepsiyon — Check-in / Çıkış', side: 'left' },
  { id: 'ledger', label: 'Defter_2010.txt', title: 'Not Defteri — Kayıt Çizelgesi', side: 'left' },
  { id: 'service', label: 'OdaServisi.exe', title: 'Mutfak & Oda Servisi', side: 'left' },
  { id: 'lost', label: 'KayıpEşya.fld', title: 'Kayıp Eşya & Şikâyetler', side: 'left' },
  { id: 'cameras', label: 'Kameralar.exe', title: 'Güvenlik Kameraları (CCTV)', side: 'right' },
  { id: 'console', label: 'VardiyaKonsolu.cmd', title: 'KARAÇAM-OS // Sistem Konsolu', side: 'right' },
];

const RetroIcon: React.FC<{ id: DesktopAppId | 'save' | 'exit' }> = ({ id }) => {
  switch (id) {
    case 'checkin':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
          <rect x="4" y="4" width="28" height="28" fill="#efe9d8" stroke="#1f2937" strokeWidth="2" />
          <rect x="4" y="4" width="28" height="7" fill="#000080" />
          <rect x="9" y="15" width="18" height="3" fill="#374151" />
          <rect x="9" y="21" width="12" height="3" fill="#15803d" />
          <circle cx="26" cy="24" r="3.5" fill="#d97706" />
        </svg>
      );
    case 'ledger':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
          <rect x="6" y="4" width="24" height="28" fill="#fefce8" stroke="#1f2937" strokeWidth="2" />
          <line x1="10" y1="11" x2="26" y2="11" stroke="#000080" strokeWidth="2" />
          <line x1="10" y1="16" x2="25" y2="16" stroke="#4b5563" strokeWidth="1.5" />
          <line x1="10" y1="21" x2="22" y2="21" stroke="#b91c1c" strokeWidth="1.5" />
          <line x1="10" y1="26" x2="24" y2="26" stroke="#4b5563" strokeWidth="1.5" />
        </svg>
      );
    case 'service':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
          <rect x="4" y="22" width="28" height="5" rx="1" fill="#d97706" stroke="#1f2937" strokeWidth="2" />
          <path d="M8 22 C8 12, 28 12, 28 22 Z" fill="#d1d5db" stroke="#1f2937" strokeWidth="2" />
          <circle cx="18" cy="11" r="2.5" fill="#d97706" stroke="#1f2937" strokeWidth="1.5" />
        </svg>
      );
    case 'lost':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
          <path d="M4 9 H14 L17 12 H32 V30 H4 Z" fill="#eab308" stroke="#1f2937" strokeWidth="2" />
          <rect x="7" y="15" width="22" height="12" fill="#fde047" />
        </svg>
      );
    case 'cameras':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
          <rect x="5" y="12" width="20" height="12" fill="#4b5563" stroke="#111827" strokeWidth="2" />
          <rect x="25" y="14" width="6" height="8" fill="#111827" />
          <circle cx="11" cy="18" r="2.5" fill="#ef4444" />
          <line x1="15" y1="24" x2="10" y2="31" stroke="#1f2937" strokeWidth="2.5" />
        </svg>
      );
    case 'console':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
          <rect x="4" y="6" width="28" height="24" fill="#052e16" stroke="#9ca3af" strokeWidth="2" />
          <rect x="4" y="6" width="28" height="5" fill="#000080" />
          <text x="8" y="21" fill="#4ade80" fontSize="9" fontFamily="monospace" fontWeight="bold">
            &gt;_
          </text>
        </svg>
      );
    case 'save':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
          <rect x="5" y="5" width="26" height="26" fill="#2563eb" stroke="#111827" strokeWidth="2" />
          <rect x="10" y="5" width="14" height="9" fill="#e5e7eb" />
          <rect x="9" y="19" width="18" height="12" fill="#f9fafb" />
        </svg>
      );
    case 'exit':
      return (
        <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
          <polygon points="8,10 28,10 26,31 10,31" fill="#9ca3af" stroke="#1f2937" strokeWidth="2" />
          <rect x="6" y="7" width="24" height="4" fill="#6b7280" stroke="#1f2937" strokeWidth="1.5" />
          <line x1="14" y1="15" x2="14" y2="27" stroke="#374151" strokeWidth="2" />
          <line x1="22" y1="15" x2="22" y2="27" stroke="#374151" strokeWidth="2" />
        </svg>
      );
  }
};

export const ReceptionComputerModal: React.FC<ReceptionComputerModalProps> = ({
  night,
  pms,
  orders,
  powerOutage,
  onSaveGame,
  onCheckInOut,
  onAddNewGuest,
  onCreateOrder,
  onAddComplaint,
  onResolveLostItem,
  onRenderCctv,
  onClose,
}) => {
  const [activeApp, setActiveApp] = useState<DesktopAppId>('checkin');
  const [selectedCam, setSelectedCam] = useState(0);
  const cctvCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRoom, setNewRoom] = useState('101');
  const [orderGuest, setOrderGuest] = useState('Berk Kaya|berk|201');
  const [orderDish, setOrderDish] = useState(DISH_OPTIONS[1].id);
  const [orderDrink, setOrderDrink] = useState(DRINK_OPTIONS[0].id);
  const [compGuest, setCompGuest] = useState('Emre Yılmaz');
  const [compText, setCompText] = useState('');
  const [consoleCmd, setConsoleCmd] = useState('');
  const [consoleLog, setConsoleLog] = useState<string[]>([
    `KARAÇAM OTEL YÖNETİM TERMİNALİ v1.98 (GECE ${night}/5)`,
    '--------------------------------------------------',
    '> OTEL SİSTEMİ ÇEVRİMİÇİ. VERİTABANI BAĞLANTISI: OK',
    '> UYARI: 2010 ARŞİV KAYITLARINDA ZAMAN DAMGASI UYUŞMAZLIĞI TESPİT EDİLDİ.',
    '> KOMUT YAZIN: DURUM | ODALAR | KAYDET | TEMIZLE',
  ]);

  useEffect(() => {
    if (activeApp !== 'cameras' || powerOutage || !pms.camerasOnline || !onRenderCctv) {
      return;
    }
    const draw = () => {
      if (cctvCanvasRef.current) {
        onRenderCctv(selectedCam, cctvCanvasRef.current);
      }
    };
    draw();
    const timer = window.setInterval(draw, 180);
    return () => window.clearInterval(timer);
  }, [activeApp, selectedCam, powerOutage, pms.camerasOnline, onRenderCctv]);

  const activeMeta = DESKTOP_APPS.find((a) => a.id === activeApp) ?? DESKTOP_APPS[0];

  const handleConsoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = consoleCmd.trim();
    if (!raw) return;
    const upper = raw.toUpperCase();
    const next = [...consoleLog, `C:\\KARACAM> ${raw}`];

    if (upper === 'TEMIZLE' || upper === 'CLS') {
      setConsoleLog(['KARAÇAM-OS // KOMUT EKRANI TEMİZLENDİ.']);
      setConsoleCmd('');
      return;
    }
    if (upper === 'DURUM') {
      next.push(
        `GECE: ${night}/5 | AKTİF KAYIT: ${pms.records.length} | SİPARİŞ: ${orders.length} | CCTV: ${
          powerOutage ? 'KESİK' : pms.camerasOnline ? 'AÇIK' : 'KAPALI'
        }`,
      );
    } else if (upper === 'ODALAR') {
      pms.records.forEach((r) => {
        next.push(`ODA ${r.roomNumber}: ${r.guestName} [${r.status.toUpperCase()}]`);
      });
    } else if (upper === 'KAYDET') {
      onSaveGame();
      next.push('VARDİYA KAYDI DİSKE YAZILDI.');
    } else if (upper.includes('17')) {
      next.push('HATA 403: BÖLÜM 17 KAYITLARI 14.11.2010 TARİHİNDE ARŞİVE KİLİTLENDİ.');
    } else {
      next.push('BİLİNMEYEN KOMUT. KULLANILABİLİR: DURUM, ODALAR, KAYDET, TEMIZLE');
    }
    setConsoleLog(next.slice(-14));
    setConsoleCmd('');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#06080a]/92 p-3 sm:p-5 select-none">
      {/* Retro CRT Bezel Frame */}
      <div className="w-full max-w-5xl h-[86vh] bg-[#2a2926] border-4 border-[#4d4a42] shadow-[0_24px_60px_rgba(0,0,0,0.95)] p-2.5 flex flex-col">
        {/* Desktop Screen Surface (Win95/98 Classic Teal Grid Wallpaper) */}
        <div
          className="relative flex-1 flex flex-col overflow-hidden border-2 border-[#111315]"
          style={{
            backgroundColor: '#2c5b6e',
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0), linear-gradient(135deg, #244f61 25%, #2b5a6e 25%, #2b5a6e 50%, #244f61 50%, #244f61 75%, #2b5a6e 75%)',
            backgroundSize: '18px 18px, 36px 36px',
            fontFamily: '"Courier New", ui-monospace, monospace',
          }}
        >
          {/* Top Desktop Workspace Area */}
          <div className="relative flex-1 flex justify-between p-3 gap-3 overflow-hidden">
            {/* Left Desktop Icons Column */}
            <div className="hidden sm:flex flex-col gap-3 w-24 shrink-0 z-10">
              {DESKTOP_APPS.filter((a) => a.side === 'left').map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setActiveApp(app.id);
                    setStartMenuOpen(false);
                  }}
                  className={`flex flex-col items-center p-1.5 text-center cursor-pointer border ${
                    activeApp === app.id
                      ? 'bg-[#000080]/75 border-dotted border-white text-white'
                      : 'border-transparent hover:bg-black/25 text-white'
                  }`}
                >
                  <RetroIcon id={app.id} />
                  <span className="mt-1 text-[10px] leading-tight font-bold drop-shadow-[1px_1px_0_#000]">
                    {app.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Active Retro Win95 Window */}
            <div className="flex-1 flex flex-col bg-[#c0c0c0] text-[#111] border-t-2 border-l-2 border-white border-r-2 border-b-2 border-[#404040] shadow-[4px_4px_0_rgba(0,0,0,0.45)] overflow-hidden max-w-3xl mx-auto w-full">
              {/* Classic Navy Title Bar */}
              <div className="bg-gradient-to-r from-[#000080] to-[#1066a8] text-white px-2.5 py-1 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wide truncate">
                  <span className="inline-block w-2.5 h-2.5 bg-amber-300 border border-black" />
                  <span>{activeMeta.title}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={onSaveGame}
                    className="bg-[#c0c0c0] text-black text-[10px] font-bold px-2 py-0.5 border-t border-l border-white border-r border-b border-[#404040] hover:bg-[#d4d4d4] cursor-pointer"
                    title="Vardiya Kaydet"
                  >
                    Kaydet
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="bg-[#c0c0c0] text-black text-xs font-bold w-5 h-5 flex items-center justify-center border-t border-l border-white border-r border-b border-[#404040] hover:bg-red-200 cursor-pointer"
                    title="Bilgisayarı Kapat [ESC]"
                  >
                    X
                  </button>
                </div>
              </div>

              {/* Mobile / Compact Quick App Strip */}
              <div className="flex sm:hidden flex-wrap gap-1 bg-[#b5b5b5] border-b border-[#808080] p-1">
                {DESKTOP_APPS.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setActiveApp(app.id)}
                    className={`px-2 py-1 text-[10px] font-bold border cursor-pointer ${
                      activeApp === app.id
                        ? 'bg-[#000080] text-white border-black'
                        : 'bg-[#c0c0c0] text-black border-white'
                    }`}
                  >
                    {app.label.split('.')[0]}
                  </button>
                ))}
              </div>

              {/* Classic Menu Strip */}
              <div className="bg-[#c0c0c0] border-b border-[#808080] px-2.5 py-1 flex items-center justify-between text-[11px] text-black shrink-0">
                <div className="flex items-center gap-4">
                  <span className="font-bold">Gece {night}/5</span>
                  <span>Aktif Kayıt: {pms.records.length}</span>
                  {powerOutage && (
                    <span className="bg-red-700 text-white px-1.5 py-0.5 text-[10px] font-bold">
                      ELEKTRİK KESİK
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[#333]">[ESC] Bilgisayardan Çık</span>
              </div>

              {/* Window Content Area */}
              <div className="flex-1 overflow-y-auto p-3 bg-[#d4d0c8] space-y-3">
                {/* APP 1: CHECK-IN / CHECK-OUT (CLEAN CARDS) */}
                {activeApp === 'checkin' && (
                  <div className="space-y-3">
                    <div className="bg-[#fffde7] border border-[#808080] px-3 py-2 text-xs text-[#222]">
                      <b>Hızlı İşlem:</b> Resepsiyona gelen müşteriler için <b>Check-in Yap</b> ve{' '}
                      <b>Anahtar Ver</b> butonlarına basın; misafirler otomatik olarak odasına yerleşir.
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {pms.records.map((rec) => {
                        const isBad = rec.status === 'tutarsız';
                        const isActive = rec.status === 'konaklıyor';
                        return (
                          <div
                            key={rec.id}
                            className={`bg-white border-2 p-2.5 space-y-2 ${
                              isBad
                                ? 'border-red-700 bg-red-50'
                                : isActive
                                  ? 'border-emerald-700'
                                  : 'border-[#808080]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-bold text-black">
                                  {rec.guestName}
                                </div>
                                <div className="text-[11px] text-[#444]">
                                  Oda <b>{rec.roomNumber}</b> · Hesap: <b>{rec.balance}₺</b>
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-bold uppercase px-1.5 py-0.5 border ${
                                  isBad
                                    ? 'bg-red-700 text-white border-red-900'
                                    : isActive
                                      ? 'bg-emerald-700 text-white border-emerald-900'
                                      : rec.status === 'çıkış'
                                        ? 'bg-stone-500 text-white border-stone-700'
                                        : 'bg-amber-200 text-black border-amber-600'
                                }`}
                              >
                                {rec.status}
                              </span>
                            </div>

                            <div className="text-[11px] text-[#333] bg-[#f3f2ee] px-2 py-1 border border-[#ccc]">
                              Giriş: {rec.checkIn} · Çıkış: {rec.checkOut} · Anahtar:{' '}
                              <b>{rec.keyIssued ? 'Verildi' : 'Bekliyor'}</b>
                            </div>

                            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                              <button
                                type="button"
                                onClick={() => onCheckInOut(rec.id, 'checkin')}
                                className="bg-[#c0c0c0] hover:bg-[#d5d5d5] text-black font-bold text-[11px] py-1 px-2 border-t border-l border-white border-r border-b border-[#404040] cursor-pointer"
                              >
                                Check-in Yap
                              </button>
                              <button
                                type="button"
                                onClick={() => onCheckInOut(rec.id, 'key')}
                                className="bg-[#c0c0c0] hover:bg-[#d5d5d5] text-black font-bold text-[11px] py-1 px-2 border-t border-l border-white border-r border-b border-[#404040] cursor-pointer"
                              >
                                {rec.keyIssued ? 'Anahtarı Al' : 'Anahtar Ver'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onCheckInOut(rec.id, 'change_room')}
                                className="bg-[#c0c0c0] hover:bg-[#d5d5d5] text-black text-[11px] py-1 px-2 border-t border-l border-white border-r border-b border-[#404040] cursor-pointer"
                              >
                                Oda Değiştir
                              </button>
                              <button
                                type="button"
                                onClick={() => onCheckInOut(rec.id, 'checkout')}
                                className="bg-[#c0c0c0] hover:bg-[#edd5d5] text-black text-[11px] py-1 px-2 border-t border-l border-white border-r border-b border-[#404040] cursor-pointer"
                              >
                                Check-out
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* New Guest Walk-In Box */}
                    <div className="bg-[#e8e5dc] border border-[#808080] p-2.5 space-y-2">
                      <div className="text-[11px] font-bold uppercase text-[#111]">
                        + Yeni Müşteri Ekle
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="Müşteri Adı Soyadı"
                          className="flex-1 min-w-[160px] bg-white border-2 border-inset border-[#808080] px-2 py-1 text-xs text-black outline-none"
                        />
                        <select
                          value={newRoom}
                          onChange={(e) => setNewRoom(e.target.value)}
                          className="bg-white border-2 border-[#808080] px-2 py-1 text-xs text-black"
                        >
                          <option value="101">Oda 101</option>
                          <option value="102">Oda 102</option>
                          <option value="201">Oda 201</option>
                          <option value="202">Oda 202</option>
                          <option value="203">Oda 203</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (newName.trim()) {
                              onAddNewGuest(newName.trim(), newRoom);
                              setNewName('');
                            }
                          }}
                          className="bg-[#c0c0c0] hover:bg-[#d5d5d5] text-black font-bold text-xs px-3 py-1 border-t border-l border-white border-r border-b border-[#404040] cursor-pointer"
                        >
                          Kaydet
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* APP 2: LEDGER / ANOMALY LOG */}
                {activeApp === 'ledger' && (
                  <div className="space-y-3 text-xs">
                    <div className="bg-[#fff1f0] border-2 border-red-700 p-2.5 text-red-950 space-y-1">
                      <div className="font-bold uppercase">
                        [!] TUTARSIZ ZAMAN DAMGASI TESPİT EDİLDİ
                      </div>
                      <p>
                        2010 yılından kalan eski veritabanı satırı Gece {night} kayıtlarıyla çakışıyor.
                        Oda 101 için &quot;02:17&quot; çıkış kaydı resepsiyon şifresi girilmeden eklenmiş.
                      </p>
                    </div>
                    <div className="bg-white border-2 border-[#808080] overflow-x-auto">
                      <table className="w-full text-left border-collapse text-black">
                        <thead>
                          <tr className="bg-[#000080] text-white">
                            <th className="p-2 border border-[#808080]">Oda</th>
                            <th className="p-2 border border-[#808080]">Müşteri</th>
                            <th className="p-2 border border-[#808080]">Giriş</th>
                            <th className="p-2 border border-[#808080]">Çıkış</th>
                            <th className="p-2 border border-[#808080]">Hesap</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pms.records.map((r) => (
                            <tr key={r.id} className="even:bg-[#f4f3ef]">
                              <td className="p-2 border border-[#ccc] font-bold">{r.roomNumber}</td>
                              <td className="p-2 border border-[#ccc]">{r.guestName}</td>
                              <td className="p-2 border border-[#ccc]">{r.checkIn}</td>
                              <td className="p-2 border border-[#ccc] text-red-700 font-bold">
                                {r.checkOut}
                              </td>
                              <td className="p-2 border border-[#ccc]">{r.balance}₺</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* APP 3: ROOM SERVICE */}
                {activeApp === 'service' && (
                  <div className="space-y-3 text-xs text-black">
                    <div className="bg-white border-2 border-[#808080] p-3 space-y-2">
                      <div className="font-bold uppercase text-[#000080] border-b border-[#ccc] pb-1">
                        Aktif Oda Servisi Fişleri
                      </div>
                      {orders.length === 0 ? (
                        <div className="text-[#555] py-2">Bekleyen oda servisi siparişi yok.</div>
                      ) : (
                        orders.map((o) => (
                          <div
                            key={o.id}
                            className="flex items-center justify-between border-b border-[#e5e5e5] py-1.5"
                          >
                            <span>
                              <b>Oda {o.roomNumber}</b> ({o.guestName}) — {o.dishName} + {o.drinkName}
                            </span>
                            <span className="uppercase font-bold px-2 py-0.5 bg-amber-200 border border-amber-600 text-[10px]">
                              {o.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="bg-[#e8e5dc] border-2 border-[#808080] p-3 space-y-2">
                      <div className="font-bold uppercase">Mutfağa Yeni Sipariş Fişi Kes</div>
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={orderGuest}
                          onChange={(e) => setOrderGuest(e.target.value)}
                          className="bg-white border-2 border-[#808080] px-2 py-1"
                        >
                          <option value="Berk Kaya|berk|201">Berk Kaya (201)</option>
                          <option value="ArapKavuncu|arapkavuncu|102">ArapKavuncu (102)</option>
                          <option value="Ümidi|umidi|203">Ümidi (203)</option>
                          <option value="Adav|adav|202">Adav (202)</option>
                        </select>
                        <select
                          value={orderDish}
                          onChange={(e) => setOrderDish(e.target.value)}
                          className="bg-white border-2 border-[#808080] px-2 py-1"
                        >
                          {DISH_OPTIONS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={orderDrink}
                          onChange={(e) => setOrderDrink(e.target.value)}
                          className="bg-white border-2 border-[#808080] px-2 py-1"
                        >
                          {DRINK_OPTIONS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const [gName, gId, room] = orderGuest.split('|');
                            onCreateOrder(gId as GuestId, gName, room, orderDish, orderDrink);
                          }}
                          className="bg-[#c0c0c0] hover:bg-[#d5d5d5] font-bold px-3 py-1 border-t border-l border-white border-r border-b border-[#404040] cursor-pointer"
                        >
                          Mutfağa Gönder
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* APP 4: LOST ITEMS & COMPLAINTS */}
                {activeApp === 'lost' && (
                  <div className="space-y-3 text-xs text-black">
                    <div className="bg-white border-2 border-[#808080] p-3 space-y-2">
                      <div className="font-bold uppercase text-[#000080] border-b border-[#ccc] pb-1">
                        Kayıp Eşya Kayıtları
                      </div>
                      {pms.lostItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between border-b border-[#e5e5e5] py-1.5 gap-2"
                        >
                          <div>
                            <b>{item.itemName}</b>
                            <span className="text-[#555]">
                              {' '}
                              · {item.foundLocation} ({item.ownerName})
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={item.returned}
                            onClick={() => onResolveLostItem(item.id)}
                            className="bg-[#c0c0c0] disabled:opacity-45 font-bold px-2.5 py-1 text-[11px] border-t border-l border-white border-r border-b border-[#404040] cursor-pointer"
                          >
                            {item.returned ? 'Teslim Edildi' : 'Teslim Et'}
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white border-2 border-[#808080] p-3 space-y-2">
                      <div className="font-bold uppercase text-[#000080] border-b border-[#ccc] pb-1">
                        Müşteri Şikâyeti Kaydet
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={compGuest}
                          onChange={(e) => setCompGuest(e.target.value)}
                          className="w-36 bg-white border-2 border-[#808080] px-2 py-1"
                          placeholder="Müşteri"
                        />
                        <input
                          type="text"
                          value={compText}
                          onChange={(e) => setCompText(e.target.value)}
                          className="flex-1 min-w-[160px] bg-white border-2 border-[#808080] px-2 py-1"
                          placeholder="Şikâyet açıklaması..."
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (compText.trim()) {
                              onAddComplaint(compGuest, '101', compText.trim());
                              setCompText('');
                            }
                          }}
                          className="bg-[#c0c0c0] font-bold px-3 py-1 border-t border-l border-white border-r border-b border-[#404040] cursor-pointer"
                        >
                          Ekle
                        </button>
                      </div>
                      {pms.complaints.map((c) => (
                        <div
                          key={c.id}
                          className="text-[11px] bg-[#fffbeb] border-l-4 border-amber-600 px-2 py-1"
                        >
                          [{c.time}] <b>{c.guest}:</b> {c.text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* APP 5: LIVE CCTV CAMERAS */}
                {activeApp === 'cameras' && (() => {
                  const cams = [
                    {
                      title: 'KAM 01 — LOBİ / RESEPSİYON',
                      status: pms.esrefCameraArea?.includes('KAM 01')
                        ? 'UYARI · Eşref lobi kamerasında!'
                        : 'Temiz · Olağan dışı hareket yok',
                      alert: Boolean(pms.esrefCameraArea?.includes('KAM 01')),
                    },
                    {
                      title: 'KAM 02 — KUZEY KANADI',
                      status: pms.esrefCameraArea?.includes('KAM 02')
                        ? 'UYARI · Eşref Kuzey Kanadında!'
                        : 'Hareket yok · Bölüm 17 kapalı',
                      alert: Boolean(pms.esrefCameraArea?.includes('KAM 02')),
                    },
                    {
                      title: 'KAM 03 — OTOPARK',
                      status: pms.esrefCameraArea?.includes('KAM 03')
                        ? 'UYARI · Ana giriş önünde gölge!'
                        : 'Yağmurlu gece · Dış giriş izleniyor',
                      alert: Boolean(pms.esrefCameraArea?.includes('KAM 03')),
                    },
                    {
                      title: 'KAM 04 — ARKA BAHÇE',
                      status: 'Konteyner alanı · Çevre izleniyor',
                      alert: false,
                    },
                  ];
                  const activeCam = cams[selectedCam] ?? cams[0];
                  return (
                    <div className="space-y-2.5 text-xs">
                      <div className="bg-white border-2 border-[#808080] px-2.5 py-2 flex items-center justify-between text-black">
                        <span className="font-bold uppercase">CCTV AĞ DURUMU</span>
                        <span
                          className={`font-bold px-2 py-0.5 ${
                            !powerOutage && pms.camerasOnline
                              ? 'bg-emerald-700 text-white'
                              : 'bg-red-700 text-white'
                          }`}
                        >
                          {powerOutage
                            ? 'ELEKTRİK KESİK'
                            : pms.camerasOnline
                              ? 'ÇEVRİMİÇİ'
                              : 'BAĞLANTI KESİK'}
                        </span>
                      </div>

                      {!powerOutage && pms.camerasOnline ? (
                        <div className="space-y-2.5">
                          {/* Live 3D CCTV Feed Monitor */}
                          <div className="bg-[#050d06] border-4 border-[#404040] p-2">
                            <div className="relative w-full aspect-[16/10] max-h-[245px] bg-black overflow-hidden border border-emerald-800">
                              <canvas
                                ref={cctvCanvasRef}
                                width={256}
                                height={160}
                                className="w-full h-full object-cover [image-rendering:pixelated]"
                              />
                              <div className="absolute top-2 left-2.5 bg-black/70 px-2 py-0.5 text-[11px] font-mono font-bold text-emerald-300 border border-emerald-700/60">
                                {activeCam.title}
                              </div>
                              <div
                                className={`absolute top-2 right-2.5 px-2 py-0.5 text-[11px] font-mono font-bold ${
                                  activeCam.alert
                                    ? 'bg-red-900/90 text-red-200 border border-red-400'
                                    : 'bg-black/70 text-emerald-300'
                                }`}
                              >
                                ● CANLI
                              </div>
                              <div className="absolute bottom-2 left-2.5 right-2.5 bg-black/70 px-2 py-1 text-[11px] font-mono text-emerald-200 flex items-center justify-between">
                                <span>{activeCam.status}</span>
                                <span>GECE {night}/5</span>
                              </div>
                            </div>
                          </div>

                          {/* Camera Channel Selector Grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {cams.map((c, idx) => (
                              <button
                                key={c.title}
                                type="button"
                                onClick={() => setSelectedCam(idx)}
                                className={`text-left p-2 font-mono border-2 cursor-pointer transition-colors ${
                                  selectedCam === idx
                                    ? 'bg-[#0b2e13] border-emerald-400 text-emerald-200'
                                    : c.alert
                                      ? 'bg-[#210909] border-red-500 text-red-300 hover:bg-[#330d0d]'
                                      : 'bg-[#09120b] border-emerald-800 text-emerald-400 hover:bg-[#0e1f13]'
                                }`}
                              >
                                <div className="text-[11px] font-bold">
                                  KAM 0{idx + 1} {selectedCam === idx ? '▶' : ''}
                                </div>
                                <div className="text-[10px] truncate opacity-85">
                                  {c.title.split('—')[1]?.trim()}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-[#090d0b] border-2 border-[#404040] text-emerald-400 p-8 text-center font-mono">
                          SİNYAL YOK — Elektrik kesik veya CCTV hattı devre dışı. Bodrumdaki jeneratör ve elektrik panosunu açın.
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* APP 6: GREEN PHOSPHOR TERMINAL CONSOLE (LIKE SCREENSHOT 5) */}
                {activeApp === 'console' && (
                  <div className="bg-[#041407] border-4 border-[#6c695f] p-3.5 font-mono text-xs text-[#4ade80] space-y-2.5">
                    <div className="border border-[#22c55e]/60 p-2.5 space-y-1 min-h-[200px] max-h-[250px] overflow-y-auto">
                      {consoleLog.map((line, i) => (
                        <div key={i} className="leading-snug break-words">
                          {line}
                        </div>
                      ))}
                    </div>
                    <form onSubmit={handleConsoleSubmit} className="flex gap-2">
                      <span className="self-center font-bold text-[#86efac]">&gt;</span>
                      <input
                        type="text"
                        value={consoleCmd}
                        onChange={(e) => setConsoleCmd(e.target.value)}
                        placeholder="KOMUT GİRİN (DURUM / ODALAR / KAYDET)..."
                        className="flex-1 bg-black/70 border border-[#22c55e]/70 px-2.5 py-1.5 text-xs text-[#86efac] outline-none"
                      />
                      <button
                        type="submit"
                        className="border border-[#4ade80] bg-[#0a3614] px-3 py-1 text-xs uppercase font-bold cursor-pointer"
                      >
                        Çalıştır
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>

            {/* Right Desktop Icons Column */}
            <div className="hidden sm:flex flex-col justify-between w-24 shrink-0 z-10">
              <div className="flex flex-col gap-3">
                {DESKTOP_APPS.filter((a) => a.side === 'right').map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      setActiveApp(app.id);
                      setStartMenuOpen(false);
                    }}
                    className={`flex flex-col items-center p-1.5 text-center cursor-pointer border ${
                      activeApp === app.id
                        ? 'bg-[#000080]/75 border-dotted border-white text-white'
                        : 'border-transparent hover:bg-black/25 text-white'
                    }`}
                  >
                    <RetroIcon id={app.id} />
                    <span className="mt-1 text-[10px] leading-tight font-bold drop-shadow-[1px_1px_0_#000]">
                      {app.label}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onSaveGame}
                  className="flex flex-col items-center p-1.5 text-center cursor-pointer border border-transparent hover:bg-black/25 text-white"
                >
                  <RetroIcon id="save" />
                  <span className="mt-1 text-[10px] leading-tight font-bold drop-shadow-[1px_1px_0_#000]">
                    Vardiya.sav
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex flex-col items-center p-1.5 text-center cursor-pointer border border-transparent hover:bg-black/25 text-white"
              >
                <RetroIcon id="exit" />
                <span className="mt-1 text-[10px] leading-tight font-bold drop-shadow-[1px_1px_0_#000]">
                  Çıkış
                </span>
              </button>
            </div>
          </div>

          {/* Start Menu Popup */}
          {startMenuOpen && (
            <div className="absolute bottom-9 left-1 z-30 w-52 bg-[#c0c0c0] border-t-2 border-l-2 border-white border-r-2 border-b-2 border-[#404040] shadow-xl p-1 text-xs text-black">
              <div className="bg-[#000080] text-white font-bold px-2 py-1.5 mb-1">
                KARAÇAM OS ’98
              </div>
              {DESKTOP_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setActiveApp(app.id);
                    setStartMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 hover:bg-[#000080] hover:text-white cursor-pointer"
                >
                  {app.label}
                </button>
              ))}
              <div className="border-t border-[#808080] my-1" />
              <button
                type="button"
                onClick={onClose}
                className="w-full text-left px-2 py-1.5 font-bold hover:bg-red-700 hover:text-white cursor-pointer"
              >
                Bilgisayarı Kapat
              </button>
            </div>
          )}

          {/* Classic Win95 Bottom Taskbar */}
          <div className="h-9 bg-[#c0c0c0] border-t-2 border-white px-1.5 flex items-center justify-between gap-2 text-xs text-black shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => setStartMenuOpen((prev) => !prev)}
                className="bg-[#c0c0c0] font-bold px-2.5 py-1 border-t-2 border-l-2 border-white border-r-2 border-b-2 border-[#404040] active:border-t-[#404040] cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <span className="inline-block w-2.5 h-2.5 bg-[#008080] border border-black" />
                <span>Başlat</span>
              </button>

              {DESKTOP_APPS.slice(0, 4).map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setActiveApp(app.id)}
                  className={`px-2.5 py-1 text-[11px] truncate max-w-[140px] cursor-pointer border-2 ${
                    activeApp === app.id
                      ? 'bg-[#e2e0da] font-bold border-t-[#404040] border-l-[#404040] border-r-white border-b-white'
                      : 'bg-[#c0c0c0] border-t-white border-l-white border-r-[#404040] border-b-[#404040]'
                  }`}
                >
                  {app.label.replace(/\.\w+$/, '')}
                </button>
              ))}
            </div>

            <div className="bg-[#c0c0c0] border-t border-l border-[#808080] border-r border-b border-white px-2.5 py-1 text-[11px] font-bold shrink-0">
              GECE {night}/5
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
