import React, { useEffect } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import {
  NOTE_STOCKS,
  NOTE_STOCK_MAP,
  WASHI_PATTERNS,
  WASHI_PATTERN_MAP,
} from '../art/catalog';
import { WashiTapeSvg } from '../art/AccentsSvg';
import type { NoteCardData, NoteStockId, WashiPatternId } from '../types/bouquet';

export const MAX_NAME_LENGTH = 60;
export const MAX_MESSAGE_LENGTH = 500;

export interface TactileNoteCardProps {
  note: NoteCardData;
  compact?: boolean;
  className?: string;
}

export const TactileNoteCard: React.FC<TactileNoteCardProps> = ({
  note,
  compact = false,
  className = '',
}) => {
  const stock = NOTE_STOCK_MAP[note.stock] ?? NOTE_STOCK_MAP.cream;
  const recipient = note.recipientName.trim();
  const sender = note.senderName.trim();
  const message = note.message.trim();

  return (
    <div
      className={`relative rounded-2xl border-2 transition-colors ${
        compact ? 'px-5 pt-7 pb-5' : 'px-6 pt-8 pb-6'
      } ${className}`}
      style={{
        backgroundColor: stock.bgColor,
        borderColor: stock.borderColor,
        color: stock.textColor,
        boxShadow:
          '0 4px 0 rgba(58, 51, 44, 0.08), 0 12px 24px rgba(58, 51, 44, 0.08)',
      }}
    >
      {/* Top torn washi tape fastener */}
      <div
        className="pointer-events-none absolute left-1/2 -top-4 -translate-x-1/2"
        aria-hidden="true"
      >
        <svg
          viewBox="-64 -18 128 36"
          className="h-8 w-28 overflow-visible drop-shadow-[0_2px_2px_rgba(58,51,44,0.14)]"
        >
          <WashiTapeSvg patternId={note.fastener} width={116} height={26} />
        </svg>
      </div>

      {/* Subtle stationery ruled background lines */}
      <div
        className="rounded-xl px-1 py-1"
        style={{
          backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent 27px, ${stock.borderColor}66 28px)`,
        }}
      >
        <p
          className="text-xs sm:text-sm font-medium tracking-wide"
          style={{ color: stock.accentColor }}
        >
          ถึง {recipient || 'คนพิเศษ'}
        </p>

        <p
          className={`mt-2 whitespace-pre-wrap break-words leading-7 ${
            compact ? 'min-h-[84px] text-sm' : 'min-h-[112px] text-sm sm:text-base'
          }`}
          style={{ color: stock.textColor }}
        >
          {message || 'ส่งช่อดอกไม้กระดาษทำมือมาให้ยิ้มได้ในวันนี้'}
        </p>

        <p
          className="mt-4 text-right text-xs sm:text-sm font-medium"
          style={{ color: stock.accentColor }}
        >
          จาก {sender || 'เพื่อนของคุณ'}
        </p>
      </div>
    </div>
  );
};

export interface NoteCardEditorProps {
  note: NoteCardData;
  onChange: (next: NoteCardData) => void;
  showPreview?: boolean;
}

export const NoteCardEditor: React.FC<NoteCardEditorProps> = ({
  note,
  onChange,
  showPreview = true,
}) => {
  const handleStockSelect = (stock: NoteStockId) => {
    onChange({ ...note, stock });
  };

  const handleFastenerSelect = (fastener: WashiPatternId) => {
    onChange({ ...note, fastener });
  };

  return (
    <div className="space-y-5">
      {showPreview && (
        <div className="pt-3">
          <div className="mb-3 flex items-center justify-between text-xs text-[#84796E]">
            <span>ตัวอย่างการ์ดโน้ต</span>
            <span>ฟอนต์ Kanit • กระดาษการ์ด 250gsm</span>
          </div>
          <TactileNoteCard note={note} compact />
        </div>
      )}

      {/* Paper stock picker */}
      <div>
        <label className="block text-xs font-medium text-[#5C5145] mb-2">
          เนื้อกระดาษการ์ด
        </label>
        <div className="grid grid-cols-2 gap-2">
          {NOTE_STOCKS.map((stock) => {
            const active = note.stock === stock.id;
            return (
              <button
                key={stock.id}
                type="button"
                onClick={() => handleStockSelect(stock.id)}
                className={`relative flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                  active
                    ? 'border-[#8C6239] bg-[#FAF4EA] font-medium text-[#3A332C] ring-1 ring-[#8C6239]/30'
                    : 'border-[#DDD4C6] bg-[#FFFDF9] text-[#5C5145] hover:bg-[#F6F2EA]'
                }`}
              >
                <span
                  className="h-5 w-5 shrink-0 rounded-md border shadow-xs"
                  style={{
                    backgroundColor: stock.bgColor,
                    borderColor: stock.borderColor,
                  }}
                />
                <span className="truncate">{stock.nameTh}</span>
                {active && (
                  <Check className="ml-auto h-3.5 w-3.5 shrink-0 text-[#8C6239]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Washi fastener picker */}
      <div>
        <label className="block text-xs font-medium text-[#5C5145] mb-2">
          เทปวาชิแปะหัวการ์ด
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {WASHI_PATTERNS.map((washi) => {
            const active = note.fastener === washi.id;
            const swatch = WASHI_PATTERN_MAP[washi.id];
            return (
              <button
                key={washi.id}
                type="button"
                onClick={() => handleFastenerSelect(washi.id)}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                  active
                    ? 'border-[#8C6239] bg-[#FAF4EA] font-medium text-[#3A332C] ring-1 ring-[#8C6239]/30'
                    : 'border-[#DDD4C6] bg-[#FFFDF9] text-[#5C5145] hover:bg-[#F6F2EA]'
                }`}
              >
                <span
                  className="h-3.5 w-6 shrink-0 rounded-xs border border-black/10"
                  style={{
                    backgroundColor: swatch.baseColor,
                    backgroundImage: `linear-gradient(135deg, ${swatch.accentColor}66 25%, transparent 25%, transparent 50%, ${swatch.accentColor}66 50%, ${swatch.accentColor}66 75%, transparent 75%, transparent)`,
                    backgroundSize: '8px 8px',
                  }}
                />
                <span className="truncate">{washi.nameTh}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Text inputs */}
      <div className="space-y-3.5">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="note-recipient-input"
              className="text-xs font-medium text-[#5C5145]"
            >
              ถึง (ชื่อเพื่อน)
            </label>
            <span className="text-[11px] text-[#84796E]">
              {note.recipientName.length}/{MAX_NAME_LENGTH}
            </span>
          </div>
          <input
            id="note-recipient-input"
            type="text"
            maxLength={MAX_NAME_LENGTH}
            value={note.recipientName}
            onChange={(e) =>
              onChange({
                ...note,
                recipientName: e.target.value.slice(0, MAX_NAME_LENGTH),
              })
            }
            placeholder="เช่น น้องมิ้นต์, พี่บอส, เพื่อนรัก"
            className="w-full rounded-xl border border-[#DDD4C6] bg-[#FFFDF9] px-3 py-2 text-sm text-[#3A332C] placeholder:text-[#B5AAA0] focus:border-[#8C6239] focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="note-message-input"
              className="text-xs font-medium text-[#5C5145]"
            >
              ข้อความในใจ
            </label>
            <span className="text-[11px] text-[#84796E]">
              {note.message.length}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
          <textarea
            id="note-message-input"
            rows={4}
            maxLength={MAX_MESSAGE_LENGTH}
            value={note.message}
            onChange={(e) =>
              onChange({
                ...note,
                message: e.target.value.slice(0, MAX_MESSAGE_LENGTH),
              })
            }
            placeholder="เขียนคำอวยพรหรือความในใจสั้นๆ ให้คนรับยิ้มออก..."
            className="w-full resize-none rounded-xl border border-[#DDD4C6] bg-[#FFFDF9] px-3 py-2 text-sm leading-relaxed text-[#3A332C] placeholder:text-[#B5AAA0] focus:border-[#8C6239] focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="note-sender-input"
              className="text-xs font-medium text-[#5C5145]"
            >
              จาก (ชื่อคุณ)
            </label>
            <span className="text-[11px] text-[#84796E]">
              {note.senderName.length}/{MAX_NAME_LENGTH}
            </span>
          </div>
          <input
            id="note-sender-input"
            type="text"
            maxLength={MAX_NAME_LENGTH}
            value={note.senderName}
            onChange={(e) =>
              onChange({
                ...note,
                senderName: e.target.value.slice(0, MAX_NAME_LENGTH),
              })
            }
            placeholder="เช่น เตย, คนเดิมที่เอาใจช่วยเสมอ"
            className="w-full rounded-xl border border-[#DDD4C6] bg-[#FFFDF9] px-3 py-2 text-sm text-[#3A332C] placeholder:text-[#B5AAA0] focus:border-[#8C6239] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};

export interface NoteCardModalProps {
  open: boolean;
  onClose: () => void;
  note: NoteCardData;
  onChange: (next: NoteCardData) => void;
}

export const NoteCardModal: React.FC<NoteCardModalProps> = ({
  open,
  onClose,
  note,
  onChange,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A332C]/45 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="เขียนการ์ดโน้ตแนบช่อ"
    >
      <div
        className="paper-surface relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่าง"
          className="absolute right-4 top-4 rounded-full border border-[#DDD4C6] bg-[#FFFDF9] p-2 text-[#84796E] hover:bg-[#EFEBE1] hover:text-[#3A332C] transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-4 pr-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEBE1] px-3 py-1 text-xs font-medium text-[#6B5D4D]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>เขียนการ์ดโน้ตแนบช่อ</span>
          </div>
          <h2 className="mt-2 text-xl font-medium text-[#3A332C]">
            ฝากข้อความถึงคนพิเศษ
          </h2>
        </div>

        <NoteCardEditor note={note} onChange={onChange} showPreview />

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-[#3A332C] px-6 py-2.5 text-sm font-medium text-[#FFFDF9] hover:bg-[#4D443B] transition"
          >
            บันทึกการ์ด
          </button>
        </div>
      </div>
    </div>
  );
};
