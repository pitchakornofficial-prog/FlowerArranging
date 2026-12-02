import React, { useMemo, useState } from 'react';
import {
  Eraser,
  Flower2,
  PackageOpen,
  RotateCcw,
  Sparkles,
  StickyNote,
  Wand2,
} from 'lucide-react';
import {
  BOUQUET_PRESETS,
  FLOWERS,
  TIE_STYLES,
  WASHI_PATTERNS,
  WRAP_MATERIALS,
  STICKERS,
} from '../art/catalog';
import { BotanicalThumbSvg } from '../art/BotanicalSvg';
import { StickerSvg, WashiTapeSvg } from '../art/AccentsSvg';
import type {
  BotanicalRole,
  BouquetItem,
  FlowerSpeciesId,
  NoteCardData,
  WrapStyle,
} from '../types/bouquet';
import { NoteCardEditor } from './NoteCardModal';

export type StudioTab = 'flowers' | 'wrap' | 'accents' | 'note';

export interface StudioControlsProps {
  items: BouquetItem[];
  wrapStyle: WrapStyle;
  note: NoteCardData;
  activeTab?: StudioTab;
  onTabChange?: (tab: StudioTab) => void;
  onAddFlower: (species: FlowerSpeciesId, colorVariant: string) => void;
  onAddAccent: (kind: 'sticker' | 'washi', assetId: string) => void;
  onChangeWrapStyle: (next: WrapStyle) => void;
  onChangeNote: (next: NoteCardData) => void;
  onApplyPreset: (presetId: string) => void;
  onAutoArrange: () => void;
  onUndo: () => void;
  onClear: () => void;
  canUndo: boolean;
  activePresetId?: string | null;
}

const MAX_BOUQUET_ITEMS = 60;

const TABS: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
  { id: 'flowers', label: 'ดอกไม้', icon: <Flower2 className="w-4 h-4" /> },
  { id: 'wrap', label: 'ห่อ & โบว์', icon: <PackageOpen className="w-4 h-4" /> },
  { id: 'accents', label: 'ตกแต่ง', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'note', label: 'การ์ดโน้ต', icon: <StickyNote className="w-4 h-4" /> },
];

const ROLE_FILTERS: Array<{ id: 'all' | BotanicalRole; label: string }> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'focal', label: 'ดอกเด่น' },
  { id: 'secondary', label: 'ดอกแซม' },
  { id: 'foliage', label: 'ใบไม้' },
];

export const StudioControls: React.FC<StudioControlsProps> = ({
  items,
  wrapStyle,
  note,
  activeTab: controlledTab,
  onTabChange,
  onAddFlower,
  onAddAccent,
  onChangeWrapStyle,
  onChangeNote,
  onApplyPreset,
  onAutoArrange,
  onUndo,
  onClear,
  canUndo,
  activePresetId,
}) => {
  const [internalTab, setInternalTab] = useState<StudioTab>('flowers');
  const [roleFilter, setRoleFilter] = useState<'all' | BotanicalRole>('all');
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});
  const [confirmClear, setConfirmClear] = useState(false);

  const currentTab = controlledTab ?? internalTab;
  const setCurrentTab = (tab: StudioTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  const atItemLimit = items.length >= MAX_BOUQUET_ITEMS;
  const flowerCount = useMemo(
    () => items.filter((i) => i.kind === 'flower').length,
    [items]
  );

  const visibleFlowers = useMemo(() => {
    if (roleFilter === 'all') return FLOWERS;
    return FLOWERS.filter((f) => f.role === roleFilter);
  }, [roleFilter]);

  const handleClearClick = () => {
    if (items.length === 0) return;
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    setConfirmClear(false);
    onClear();
  };

  return (
    <div className="paper-surface flex flex-col rounded-3xl overflow-hidden">
      {/* Top Starter Presets Pill Bar + Quick Studio Actions */}
      <div className="border-b border-[#E5DDD0] bg-[#FAF7F0] px-4 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#6B5D4D]">
            แบบช่อแนะนำ
          </span>
          <span className="text-[11px] text-[#84796E]">
            ในช่อ {items.length}/{MAX_BOUQUET_ITEMS} ชิ้น
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {BOUQUET_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                title={preset.descriptionTh}
                onClick={() => onApplyPreset(preset.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'border-[#8C6239] bg-[#3A332C] text-[#FFFDF9] shadow-xs'
                    : 'border-[#DDD4C6] bg-[#FFFDF9] text-[#4E443B] hover:bg-[#EFEBE1]'
                }`}
              >
                {preset.nameTh}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            disabled={flowerCount === 0}
            onClick={onAutoArrange}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9B393] bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#4E3D2C] shadow-[0_2px_0_rgba(58,51,44,0.06)] hover:bg-[#F5EDE0] disabled:opacity-45 transition"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#8C6239]" />
            <span>จัดทรงอัตโนมัติ</span>
          </button>

          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD4C6] bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#3A332C] hover:bg-[#EFEBE1] disabled:opacity-45 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ย้อนกลับ (Undo)</span>
          </button>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleClearClick}
            className={`ml-auto inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition disabled:opacity-45 ${
              confirmClear
                ? 'border-[#C95F50] bg-[#B84A39] text-[#FFFDF9]'
                : 'border-[#E6CEC9] bg-[#FFFDF9] text-[#A34232] hover:bg-[#FDF0ED]'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>{confirmClear ? 'แตะอีกครั้งเพื่อล้างช่อ' : 'ล้างช่อ'}</span>
          </button>
        </div>
      </div>

      {/* Tactile Paper Tabs */}
      <div
        role="tablist"
        aria-label="หมวดเครื่องมือจัดช่อ"
        className="grid grid-cols-4 border-b border-[#E5DDD0] bg-[#F3EEE4] p-1.5 gap-1"
      >
        {TABS.map((tab) => {
          const active = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-2xl px-2 py-2 text-[11px] sm:text-xs font-medium transition ${
                active
                  ? 'bg-[#FFFDF9] text-[#3A332C] shadow-[0_2px_0_rgba(58,51,44,0.08)] border border-[#DDD4C6]'
                  : 'text-[#786D62] hover:text-[#3A332C] hover:bg-[#FAF7F0]/70'
              }`}
            >
              {tab.icon}
              <span className="truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Panel */}
      <div className="p-4 sm:p-5 max-h-[540px] overflow-y-auto">
        {atItemLimit && (
          <div className="mb-3 rounded-xl border border-[#EADBB8] bg-[#FBF4E4] px-3 py-2 text-xs text-[#8A6D3B]">
            ใส่ดอกไม้และของตกแต่งครบ {MAX_BOUQUET_ITEMS} ชิ้นแล้ว หากต้องการเพิ่มชิ้นใหม่กรุณาลบชิ้นเดิมออกก่อนนะคะ
          </div>
        )}

        {/* TAB 1: FLOWERS */}
        {currentTab === 'flowers' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {ROLE_FILTERS.map((filter) => {
                const active = roleFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setRoleFilter(filter.id)}
                    className={`rounded-full px-3 py-1 text-xs transition ${
                      active
                        ? 'bg-[#3A332C] text-[#FFFDF9] font-medium'
                        : 'bg-[#F3EEE4] text-[#6B5D4D] hover:bg-[#EAE2D3]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {visibleFlowers.map((flower) => {
                const activeVariantId =
                  selectedColors[flower.id] ?? flower.variants[0]?.id ?? '';
                const activeVariant =
                  flower.variants.find((v) => v.id === activeVariantId) ??
                  flower.variants[0];

                return (
                  <div
                    key={flower.id}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-2.5 transition hover:border-[#C9B393] hover:bg-[#FFFDF9]"
                  >
                    <button
                      type="button"
                      disabled={atItemLimit}
                      onClick={() => onAddFlower(flower.id, activeVariantId)}
                      className="flex flex-col items-center text-center disabled:opacity-50"
                    >
                      <div className="h-16 w-16 flex items-center justify-center rounded-xl bg-[#FFFDF9] border border-[#EDE6DA] group-hover:scale-105 transition-transform">
                        <BotanicalThumbSvg
                          species={flower.id}
                          colorVariant={activeVariantId}
                        />
                      </div>
                      <span className="mt-2 text-xs font-medium text-[#3A332C]">
                        {flower.nameTh}
                      </span>
                      <span className="text-[10px] text-[#84796E]">
                        {activeVariant?.nameTh ?? flower.nameEn}
                      </span>
                    </button>

                    {/* Color variant dots */}
                    <div
                      className="mt-2.5 flex items-center justify-center gap-1.5"
                      aria-label={`เลือกสี${flower.nameTh}`}
                    >
                      {flower.variants.map((variant) => {
                        const isSelected = variant.id === activeVariantId;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            title={variant.nameTh}
                            aria-label={`${flower.nameTh} สี${variant.nameTh}`}
                            onClick={() =>
                              setSelectedColors((prev) => ({
                                ...prev,
                                [flower.id]: variant.id,
                              }))
                            }
                            className={`h-4 w-4 rounded-full border transition ${
                              isSelected
                                ? 'scale-110 border-[#3A332C] ring-2 ring-[#8C6239]/35'
                                : 'border-black/15 hover:scale-110'
                            }`}
                            style={{ backgroundColor: variant.primary }}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={atItemLimit}
                      onClick={() => onAddFlower(flower.id, activeVariantId)}
                      className="mt-2.5 w-full rounded-xl border border-[#DDD4C6] bg-[#FFFDF9] py-1 text-[11px] font-medium text-[#4E443B] hover:bg-[#3A332C] hover:text-[#FFFDF9] hover:border-[#3A332C] disabled:opacity-45 transition"
                    >
                      + เพิ่มลงช่อ
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: WRAPPING & TIES */}
        {currentTab === 'wrap' && (
          <div className="space-y-5">
            {/* Outer Wrap Paper */}
            <div>
              <h3 className="text-xs font-medium text-[#5C5145] mb-2">
                กระดาษห่อชั้นนอก
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {WRAP_MATERIALS.map((mat) => {
                  const active = wrapStyle.material === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() =>
                        onChangeWrapStyle({ ...wrapStyle, material: mat.id })
                      }
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                        active
                          ? 'border-[#8C6239] bg-[#FAF4EA] font-medium text-[#3A332C] ring-1 ring-[#8C6239]/30'
                          : 'border-[#DDD4C6] bg-[#FFFDF9] text-[#5C5145] hover:bg-[#F6F2EA]'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-lg border shadow-xs"
                        style={{
                          backgroundColor: mat.color,
                          borderColor: mat.foldColor,
                        }}
                      />
                      <span className="truncate">{mat.nameTh}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inner Tissue / Liner */}
            <div>
              <h3 className="text-xs font-medium text-[#5C5145] mb-2">
                กระดาษรองชั้นใน
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {WRAP_MATERIALS.map((mat) => {
                  const active = wrapStyle.innerMaterial === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() =>
                        onChangeWrapStyle({ ...wrapStyle, innerMaterial: mat.id })
                      }
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                        active
                          ? 'border-[#8C6239] bg-[#FAF4EA] font-medium text-[#3A332C] ring-1 ring-[#8C6239]/30'
                          : 'border-[#DDD4C6] bg-[#FFFDF9] text-[#5C5145] hover:bg-[#F6F2EA]'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-lg border shadow-xs"
                        style={{
                          backgroundColor: mat.innerColor,
                          borderColor: mat.foldColor,
                        }}
                      />
                      <span className="truncate">{mat.nameTh}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tie & Ribbon Style */}
            <div>
              <h3 className="text-xs font-medium text-[#5C5145] mb-2">
                เชือกและโบว์ผูกช่อ
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TIE_STYLES.map((tie) => {
                  const active = wrapStyle.tie === tie.id;
                  return (
                    <button
                      key={tie.id}
                      type="button"
                      onClick={() =>
                        onChangeWrapStyle({ ...wrapStyle, tie: tie.id })
                      }
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                        active
                          ? 'border-[#8C6239] bg-[#FAF4EA] font-medium text-[#3A332C] ring-1 ring-[#8C6239]/30'
                          : 'border-[#DDD4C6] bg-[#FFFDF9] text-[#5C5145] hover:bg-[#F6F2EA]'
                      }`}
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-[#DDD4C6]"
                        style={{
                          backgroundColor:
                            tie.id === 'none' ? '#FFFDF9' : tie.color,
                        }}
                      />
                      <span className="truncate">{tie.nameTh}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ACCENTS (STICKERS & WASHI) */}
        {currentTab === 'accents' && (
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-medium text-[#5C5145] mb-2">
                สติกเกอร์กระดาษ & ป้ายแท็ก (แตะเพื่อติดบนช่อ)
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {STICKERS.map((sticker) => (
                  <button
                    key={sticker.id}
                    type="button"
                    disabled={atItemLimit}
                    onClick={() => onAddAccent('sticker', sticker.id)}
                    className="flex flex-col items-center justify-center rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-2 hover:border-[#C9B393] hover:bg-[#FFFDF9] disabled:opacity-45 transition"
                  >
                    <svg
                      viewBox="-52 -34 104 68"
                      className="h-11 w-full overflow-visible"
                    >
                      <StickerSvg stickerId={sticker.id} />
                    </svg>
                    <span className="mt-1 text-[11px] text-[#4E443B] truncate max-w-full">
                      {sticker.nameTh}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-medium text-[#5C5145] mb-2">
                เทปวาชิฉีกมือ (แตะเพื่อแปะบนกระดาษห่อ)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {WASHI_PATTERNS.map((washi) => (
                  <button
                    key={washi.id}
                    type="button"
                    disabled={atItemLimit}
                    onClick={() => onAddAccent('washi', washi.id)}
                    className="flex flex-col items-center justify-center rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-2.5 hover:border-[#C9B393] hover:bg-[#FFFDF9] disabled:opacity-45 transition"
                  >
                    <svg
                      viewBox="-64 -18 128 36"
                      className="h-7 w-24 overflow-visible"
                    >
                      <WashiTapeSvg patternId={washi.id} width={112} height={26} />
                    </svg>
                    <span className="mt-1.5 text-[11px] text-[#4E443B] truncate max-w-full">
                      {washi.nameTh}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: NOTE CARD EDITOR */}
        {currentTab === 'note' && (
          <NoteCardEditor note={note} onChange={onChangeNote} showPreview />
        )}
      </div>
    </div>
  );
};
