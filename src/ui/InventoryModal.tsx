import React, { useEffect, useMemo, useState } from 'react';
import { DOCUMENTS_DATA } from '../data/items';
import { HeldToolType, InventoryItem } from '../types/game';
import { ItemIllustration } from './ItemIllustration';
import { PsxGrainOverlay } from './PsxGrainOverlay';

interface InventoryModalProps {
  items: InventoryItem[];
  docOpen?: boolean;
  onClose: () => void;
  onOpenDocument: (docId: string) => void;
  onPlayAudioRecord?: (docId: string) => void;
  onEquipTool?: (tool: HeldToolType) => void;
  onDropItem?: (itemId: string) => void;
}

const INVENTORY_CAPACITY = 16;

export const InventoryModal: React.FC<InventoryModalProps> = ({
  items,
  docOpen = false,
  onClose,
  onOpenDocument,
  onPlayAudioRecord,
  onEquipTool,
  onDropItem,
}) => {
  const [filter, setFilter] = useState<'all' | InventoryItem['category']>('all');
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);
  const [inspectHighlight, setInspectHighlight] = useState(false);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  const selected = useMemo(
    () =>
      filteredItems.find((it) => it.id === selectedId) ??
      filteredItems[0] ??
      null,
    [filteredItems, selectedId],
  );

  const slotCount = Math.max(INVENTORY_CAPACITY, Math.ceil(filteredItems.length / 4) * 4);
  const slots = useMemo(
    () => Array.from({ length: slotCount }, (_, idx) => filteredItems[idx] ?? null),
    [filteredItems, slotCount],
  );

  const selectedDoc = selected ? DOCUMENTS_DATA[selected.id] : undefined;
  const canUse = Boolean(selected && (selected.equipTool || selectedDoc));

  const handleUseAction = () => {
    if (!selected) return;
    if (selected.equipTool && onEquipTool) {
      onEquipTool(selected.equipTool);
      onClose();
      return;
    }
    if (selectedDoc) {
      if (selectedDoc.isAudioTape && onPlayAudioRecord) {
        onPlayAudioRecord(selected.id);
        onClose();
      } else {
        onOpenDocument(selected.id);
      }
    }
  };

  const handleInspectAction = () => {
    if (!selected) return;
    setInspectHighlight((prev) => !prev);
  };

  const handleDropAction = () => {
    if (!selected || !onDropItem) return;
    onDropItem(selected.id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (docOpen) return;
      if (e.code === 'ArrowRight' || e.code === 'ArrowLeft' || e.code === 'ArrowDown' || e.code === 'ArrowUp') {
        if (filteredItems.length === 0) return;
        e.preventDefault();
        const curIdx = Math.max(0, filteredItems.findIndex((i) => i.id === selected?.id));
        const delta =
          e.code === 'ArrowRight'
            ? 1
            : e.code === 'ArrowLeft'
              ? -1
              : e.code === 'ArrowDown'
                ? 4
                : -4;
        const nextIdx = (curIdx + delta + filteredItems.length) % filteredItems.length;
        setSelectedId(filteredItems[nextIdx].id);
        setInspectHighlight(false);
      } else if (e.code === 'KeyE' && !e.repeat) {
        if (canUse) {
          e.preventDefault();
          handleUseAction();
        }
      } else if (e.code === 'KeyR' && !e.repeat) {
        if (selected) {
          e.preventDefault();
          handleInspectAction();
        }
      } else if (e.code === 'KeyQ' && !e.repeat) {
        if (selected && onDropItem) {
          e.preventDefault();
          handleDropAction();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const useLabel = selected?.equipTool
    ? '[E] KULLAN'
    : selectedDoc?.isAudioTape
      ? '[E] DİNLE'
      : selectedDoc
        ? '[E] OKU'
        : '[E] KULLAN';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-4 select-none">
      <div className="relative w-[92vw] max-w-[880px] bg-[#060507]/[0.95] border border-[#3d342b] shadow-[inset_0_0_0_1px_#1b1612] overflow-hidden">
        <PsxGrainOverlay tone="dark" scanlineOpacity={0.28} />

        <div className="relative z-10 p-5 sm:p-6 space-y-4">
          {/* Header */}
          <div className="flex items-baseline justify-between border-b border-[#26201a] pb-2.5 gap-3">
            <div className="flex items-baseline gap-4">
              <h2 className="psx-menu-font psx-menu-shadow text-base sm:text-lg font-bold tracking-[0.26em] text-[#d2ccc0] uppercase">
                ENVANTER
              </h2>
              <span className="psx-menu-font text-xs tracking-[0.14em] text-[#7f796f] uppercase tabular-nums">
                {items.length}/{INVENTORY_CAPACITY} SLOT
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="psx-menu-font psx-menu-shadow bg-transparent border-0 p-0 text-xs tracking-[0.16em] text-[#9b9489] hover:text-[#c72828] uppercase cursor-pointer"
            >
              [KAPAT / I]
            </button>
          </div>

          {/* Unboxed Text Category Tabs */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b border-[#1d1814] pb-2.5">
            {([
              ['all', 'TÜMÜ'],
              ['key', 'ANAHTARLAR'],
              ['tool', 'EKİPMAN'],
              ['evidence', 'KANIT VE BELGE'],
              ['consumable', 'SARF'],
            ] as const).map(([key, label]) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setFilter(key);
                    setInspectHighlight(false);
                  }}
                  className={`psx-menu-font psx-menu-shadow bg-transparent border-0 p-0 text-xs tracking-[0.16em] uppercase cursor-pointer transition-colors duration-75 flex items-center gap-1.5 ${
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

          {/* Left Square Slot Grid + Right Selected Item Inspector */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            {/* Square Inventory Slots */}
            <div className="md:col-span-7 bg-[#09080a]/90 border border-[#26201a] p-3">
              <div className="grid grid-cols-4 gap-2 max-h-[340px] overflow-y-auto pr-0.5">
                {slots.map((item, idx) => {
                  if (!item) {
                    return (
                      <div
                        key={`empty_${idx}`}
                        aria-hidden="true"
                        className="aspect-square bg-[#050406] border border-[#1a1613] flex items-center justify-center"
                      >
                        <span className="psx-menu-font text-[10px] text-[#26201a]">
                          ·
                        </span>
                      </div>
                    );
                  }

                  const isSelected = selected?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setInspectHighlight(false);
                      }}
                      title={item.name}
                      className={`aspect-square relative flex flex-col items-center justify-center p-1.5 border cursor-pointer transition-colors duration-75 ${
                        isSelected
                          ? 'bg-[#120808] border-[#b32222] shadow-[inset_0_0_0_1px_#661414]'
                          : 'bg-[#0a090b] border-[#2d261f] hover:border-[#594b3c]'
                      }`}
                    >
                      <ItemIllustration item={item} size="sm" />
                      <span
                        className={`psx-menu-font mt-1 w-full truncate text-center text-[9px] tracking-[0.04em] px-0.5 ${
                          isSelected ? 'text-[#d2ccc0]' : 'text-[#7f796f]'
                        }`}
                      >
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Inspector Column */}
            <div className="md:col-span-5 bg-[#09080a]/90 border border-[#26201a] p-4 flex flex-col justify-between min-h-[310px]">
              {selected ? (
                <div className="space-y-3.5">
                  <div className="flex flex-col items-center border-b border-[#221c17] pb-3 text-center">
                    <div className="bg-[#060507] border border-[#2d261f] p-2 mb-2.5">
                      <ItemIllustration item={selected} size="lg" />
                    </div>
                    <h3 className="psx-menu-font psx-menu-shadow text-sm font-bold tracking-[0.12em] text-[#b32222] uppercase leading-snug">
                      {selected.name}
                    </h3>
                  </div>

                  <p className="psx-menu-font psx-menu-shadow text-xs sm:text-[13px] leading-[1.65] text-[#d2ccc0]">
                    {selected.description}
                  </p>

                  {selected.inspectText && (
                    <div
                      className={`psx-menu-font text-xs leading-[1.6] border-l-2 pl-2.5 py-0.5 ${
                        inspectHighlight
                          ? 'border-[#b32222] text-[#d9c8ae]'
                          : 'border-[#3d342b] text-[#9b9386]'
                      }`}
                    >
                      {selected.inspectText}
                    </div>
                  )}
                </div>
              ) : (
                <div className="psx-menu-font text-xs text-[#6b655c] my-auto text-center tracking-[0.08em] uppercase">
                  BU BÖLÜMDE EŞYA YOK.
                </div>
              )}

              {/* Subtle usage hint inside inspector */}
              {selected && (
                <div className="pt-3 border-t border-[#1d1814] psx-menu-font text-[11px] text-[#7f796f] tracking-[0.06em]">
                  {selected.equipTool
                    ? 'Eline alıp doğrudan sahada kullanabilirsin.'
                    : selectedDoc?.isAudioTape
                      ? 'Kaydı alt diyalog kutusunda dinleyebilirsin.'
                      : selectedDoc
                        ? 'Belgeyi evrak ekranında inceleyebilirsin.'
                        : 'Gerektiğinde ilgili kapı veya düzenekte kullanılır.'}
                </div>
              )}
            </div>
          </div>

          {/* Bottom PS1 Pixel Controls Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#26201a] pt-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <button
                type="button"
                disabled={!canUse}
                onClick={handleUseAction}
                className={`psx-menu-font psx-menu-shadow bg-transparent border-0 p-0 text-xs tracking-[0.14em] uppercase ${
                  canUse
                    ? 'text-[#d2ccc0] hover:text-[#b32222] cursor-pointer'
                    : 'text-[#47423c] cursor-not-allowed'
                }`}
              >
                {useLabel}
              </button>

              <button
                type="button"
                disabled={!selected}
                onClick={handleInspectAction}
                className={`psx-menu-font psx-menu-shadow bg-transparent border-0 p-0 text-xs tracking-[0.14em] uppercase ${
                  selected
                    ? inspectHighlight
                      ? 'text-[#b32222] cursor-pointer'
                      : 'text-[#9b9489] hover:text-[#d2ccc0] cursor-pointer'
                    : 'text-[#47423c] cursor-not-allowed'
                }`}
              >
                [R] İNCELE
              </button>

              <button
                type="button"
                disabled={!selected || !onDropItem}
                onClick={handleDropAction}
                className={`psx-menu-font psx-menu-shadow bg-transparent border-0 p-0 text-xs tracking-[0.14em] uppercase ${
                  selected && onDropItem
                    ? 'text-[#9b9489] hover:text-[#b32222] cursor-pointer'
                    : 'text-[#47423c] cursor-not-allowed'
                }`}
              >
                [Q] BIRAK
              </button>
            </div>

            <div className="psx-menu-font text-[11px] tracking-[0.12em] text-[#6b655c] uppercase">
              [YÖN TUŞLARI] SEÇ · [I / ESC] KAPAT
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
