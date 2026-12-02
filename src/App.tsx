import { useCallback, useEffect, useRef, useState } from 'react';
import { nanoid } from 'nanoid';
import { Cloud, Flower2, Share2, StickyNote } from 'lucide-react';
import { BOUQUET_PRESETS } from './art/catalog';
import { isSupabaseConfigured } from './lib/supabase';
import type {
  BouquetItem,
  FlowerSpeciesId,
  NoteCardData,
  WrapStyle,
} from './types/bouquet';
import {
  autoArrangeItems,
  createAccentItem,
  createFlowerItem,
} from './utils/autoArrange';
import { BouquetStage } from './components/BouquetStage';
import { StudioControls, type StudioTab } from './components/StudioControls';
import { NoteCardModal } from './components/NoteCardModal';
import { ShareModal } from './components/ShareModal';
import { RecipientUnwrapView } from './components/RecipientUnwrapView';

interface HistorySnapshot {
  items: BouquetItem[];
  wrapStyle: WrapStyle;
  activePresetId: string | null;
}

const MAX_UNDO_STEPS = 25;
const INITIAL_PRESET = BOUQUET_PRESETS[0];

const DEFAULT_NOTE: NoteCardData = {
  senderName: '',
  recipientName: '',
  message: 'ส่งช่อดอกไม้กระดาษช่อนี้มาให้ ขอให้วันนี้เป็นวันที่ใจฟูและยิ้มได้เยอะ ๆ นะ!',
  stock: 'cream',
  fastener: 'gingham_rose',
};

function parseSlugFromLocation(): string | null {
  if (typeof window === 'undefined') return null;
  const pathMatch = window.location.pathname.match(/^\/b\/([A-Za-z0-9_-]{8,12})\/?$/);
  if (pathMatch?.[1]) {
    return pathMatch[1];
  }
  const querySlug = new URLSearchParams(window.location.search).get('b')?.trim();
  if (querySlug && /^[A-Za-z0-9_-]{8,12}$/.test(querySlug)) {
    return querySlug;
  }
  return null;
}

function cloneItems(items: BouquetItem[]): BouquetItem[] {
  return items.map((item) => ({ ...item }));
}

export default function App() {
  const [recipientSlug, setRecipientSlug] = useState<string | null>(() =>
    parseSlugFromLocation()
  );

  const [items, setItems] = useState<BouquetItem[]>(() =>
    cloneItems(INITIAL_PRESET.items)
  );
  const [wrapStyle, setWrapStyle] = useState<WrapStyle>(() => ({
    ...INITIAL_PRESET.wrapStyle,
  }));
  const [note, setNote] = useState<NoteCardData>(DEFAULT_NOTE);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    INITIAL_PRESET.id
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StudioTab>('flowers');
  const [arrangeSeed, setArrangeSeed] = useState<number>(1);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const stageSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setRecipientSlug(parseSlugFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const pushHistory = useCallback(() => {
    setHistory((prev) => {
      const next = [
        ...prev,
        {
          items: cloneItems(items),
          wrapStyle: { ...wrapStyle },
          activePresetId,
        },
      ];
      return next.slice(-MAX_UNDO_STEPS);
    });
  }, [activePresetId, items, wrapStyle]);

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setItems(cloneItems(last.items));
      setWrapStyle({ ...last.wrapStyle });
      setActivePresetId(last.activePresetId);
      setSelectedId(null);
      return prev.slice(0, -1);
    });
  }, []);

  const handleAddFlower = useCallback(
    (species: FlowerSpeciesId, colorVariant: string) => {
      if (items.length >= 60) return;
      pushHistory();
      const newFlower = createFlowerItem(species, colorVariant, items);
      setItems((prev) => [...prev, newFlower]);
      setSelectedId(newFlower.id);
      setActivePresetId(null);
    },
    [items, pushHistory]
  );

  const handleAddAccent = useCallback(
    (kind: 'sticker' | 'washi', assetId: string) => {
      if (items.length >= 60) return;
      pushHistory();
      const newAccent = createAccentItem(kind, assetId, items);
      setItems((prev) => [...prev, newAccent]);
      setSelectedId(newAccent.id);
      setActivePresetId(null);
    },
    [items, pushHistory]
  );

  const handleUpdateItem = useCallback(
    (id: string, patch: Partial<BouquetItem>) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
    },
    []
  );

  const handleDeleteItem = useCallback(
    (id: string) => {
      pushHistory();
      setItems((prev) => prev.filter((item) => item.id !== id));
      setSelectedId((curr) => (curr === id ? null : curr));
      setActivePresetId(null);
    },
    [pushHistory]
  );

  const handleDuplicateItem = useCallback(
    (id: string) => {
      if (items.length >= 60) return;
      const source = items.find((i) => i.id === id);
      if (!source) return;
      pushHistory();
      const maxZ = items.reduce(
        (max, curr) =>
          (curr.kind === 'flower') === (source.kind === 'flower')
            ? Math.max(max, curr.zIndex)
            : max,
        source.zIndex
      );
      const clone: BouquetItem = {
        ...source,
        id: `item-${nanoid(8)}`,
        x: Math.min(540, source.x + 22),
        y: Math.min(680, source.y + 14),
        zIndex: maxZ + 1,
        isManual: true,
      };
      setItems((prev) => [...prev, clone]);
      setSelectedId(clone.id);
      setActivePresetId(null);
    },
    [items, pushHistory]
  );

  const handleLayerShift = useCallback(
    (id: string, direction: 'up' | 'down') => {
      const target = items.find((i) => i.id === id);
      if (!target) return;
      pushHistory();

      const samePlane = items
        .filter((i) => (i.kind === 'flower') === (target.kind === 'flower'))
        .slice()
        .sort((a, b) => a.zIndex - b.zIndex);

      const idx = samePlane.findIndex((i) => i.id === id);
      if (idx === -1) return;

      const swapIdx = direction === 'up' ? idx + 1 : idx - 1;
      if (swapIdx < 0 || swapIdx >= samePlane.length) return;

      const reordered = samePlane.slice();
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(swapIdx, 0, moved);

      const baseZ = target.kind === 'flower' ? 1 : 100;
      const zLookup = new Map<string, number>();
      reordered.forEach((item, orderIdx) => {
        zLookup.set(item.id, baseZ + orderIdx);
      });

      setItems((prev) =>
        prev.map((item) => {
          const nextZ = zLookup.get(item.id);
          return nextZ !== undefined ? { ...item, zIndex: nextZ } : item;
        })
      );
    },
    [items, pushHistory]
  );

  const handleChangeWrapStyle = useCallback(
    (next: WrapStyle) => {
      pushHistory();
      setWrapStyle(next);
      setActivePresetId(null);
    },
    [pushHistory]
  );

  const handleApplyPreset = useCallback(
    (presetId: string) => {
      const preset = BOUQUET_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      pushHistory();
      setItems(cloneItems(preset.items));
      setWrapStyle({ ...preset.wrapStyle });
      setActivePresetId(preset.id);
      setSelectedId(null);
    },
    [pushHistory]
  );

  const handleAutoArrange = useCallback(() => {
    if (items.length === 0) return;
    pushHistory();
    const nextSeed = arrangeSeed + 1;
    setArrangeSeed(nextSeed);
    setItems((prev) => autoArrangeItems(prev, nextSeed, true));
    setSelectedId(null);
  }, [arrangeSeed, items.length, pushHistory]);

  const handleClear = useCallback(() => {
    if (items.length === 0) return;
    pushHistory();
    setItems([]);
    setSelectedId(null);
    setActivePresetId(null);
  }, [items.length, pushHistory]);

  const openRecipientRoute = useCallback((slug: string) => {
    setShareModalOpen(false);
    setNoteModalOpen(false);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', `/b/${slug}`);
    }
    setRecipientSlug(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const returnToStudio = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
    }
    setRecipientSlug(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (recipientSlug) {
    return (
      <RecipientUnwrapView slug={recipientSlug} onCreateOwn={returnToStudio} />
    );
  }

  return (
    <div className="min-h-screen paper-desk-grid flex flex-col">
      {/* Minimal Paper Header */}
      <header className="sticky top-0 z-30 border-b border-[#DDD4C6] bg-[#FFFDF9]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#D4B48C] bg-[#FAF4EA] text-[#8C6239] shadow-xs">
              <Flower2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-medium tracking-tight text-[#3A332C]">
                  Chor Kradat
                </h1>
                <span className="rounded-full border border-[#E5DDD0] bg-[#EFEBE1] px-2.5 py-0.5 text-[11px] font-medium text-[#6B5D4D]">
                  ช่อกระดาษ
                </span>
              </div>
              <p className="hidden sm:block text-xs text-[#84796E]">
                สตูดิโอจัดช่อดอกไม้กระดาษมินิมอล เขียนโน้ต และแชร์ให้เพื่อน
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setNoteModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[#DDD4C6] bg-[#FFFDF9] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#3A332C] hover:bg-[#FAF4EA] transition"
            >
              <StickyNote className="h-4 w-4 text-[#8C6239]" />
              <span>เขียนโน้ต</span>
              {note.message.trim().length > 0 && (
                <span
                  className="h-2 w-2 rounded-full bg-[#6B8E6E]"
                  aria-label="มีข้อความโน้ตแล้ว"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                setShareModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#3A332C] px-4 py-2 text-xs sm:text-sm font-medium text-[#FFFDF9] shadow-xs hover:bg-[#4D443B] transition"
            >
              <Share2 className="h-4 w-4" />
              <span>ส่งต่อ &amp; แชร์รูป</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Craft Studio Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:py-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Stage: Paper Bouquet Canvas */}
          <section className="lg:col-span-7 flex flex-col gap-3">
            <div className="paper-surface relative rounded-3xl p-3 sm:p-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F2EA] px-3 py-1 text-xs text-[#6B5D4D]">
                  คลิกดอกไม้หรือของตกแต่งเพื่อลาก หมุน ย่อ-ขยาย หรือสลับเลเยอร์
                </span>
                <span className="text-xs text-[#84796E]">
                  {items.length}/60 ชิ้น
                </span>
              </div>

              <div className="mx-auto w-full max-w-[520px]">
                <BouquetStage
                  items={items}
                  wrapStyle={wrapStyle}
                  note={note}
                  selectedId={selectedId}
                  onSelectItem={setSelectedId}
                  onUpdateItem={handleUpdateItem}
                  onDeleteItem={handleDeleteItem}
                  onDuplicateItem={handleDuplicateItem}
                  onLayerShift={handleLayerShift}
                  interactive
                  svgRef={stageSvgRef}
                />
              </div>

              {/* Compact Pinned Note Summary Pill */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-[#DDD4C6] bg-[#FAF7F0] px-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#6B5D4D]">
                    การ์ดแนบช่อ: ถึง {note.recipientName.trim() || 'คนพิเศษ'} • จาก{' '}
                    {note.senderName.trim() || 'เพื่อนของคุณ'}
                  </p>
                  <p className="truncate text-xs text-[#84796E]">
                    {note.message.trim() || 'ยังไม่ได้เขียนข้อความในโน้ต'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNoteModalOpen(true)}
                  className="shrink-0 rounded-xl border border-[#DDD4C6] bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#3A332C] hover:bg-[#EFEBE1] transition"
                >
                  แก้ไขการ์ด
                </button>
              </div>
            </div>
          </section>

          {/* Right Panel: Paper Craft Materials & Controls */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20">
            <StudioControls
              items={items}
              wrapStyle={wrapStyle}
              note={note}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onAddFlower={handleAddFlower}
              onAddAccent={handleAddAccent}
              onChangeWrapStyle={handleChangeWrapStyle}
              onChangeNote={setNote}
              onApplyPreset={handleApplyPreset}
              onAutoArrange={handleAutoArrange}
              onUndo={handleUndo}
              onClear={handleClear}
              canUndo={history.length > 0}
              activePresetId={activePresetId}
            />
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E5DDD0] bg-[#FAF7F0] px-4 py-3 text-xs text-[#84796E]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span>Chor Kradat (ช่อกระดาษ) • สตูดิโอจัดช่อดอกไม้กระดาษเล่นกับเพื่อน</span>
          <span className="inline-flex items-center gap-1.5">
            <Cloud className="h-3.5 w-3.5 text-[#6B8E6E]" />
            {isSupabaseConfigured
              ? 'เชื่อมต่อ Supabase พร้อมสร้างลิงก์แชร์แล้ว'
              : 'โหมดบันทึกในเครื่อง (ยังไม่ได้ตั้งค่า Supabase)'}
          </span>
        </div>
      </footer>

      {/* Modals */}
      <NoteCardModal
        open={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        note={note}
        onChange={setNote}
      />

      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        items={items}
        wrapStyle={wrapStyle}
        note={note}
        stageSvgElement={stageSvgRef.current}
        onOpenRecipientPreview={openRecipientRoute}
      />
    </div>
  );
}
