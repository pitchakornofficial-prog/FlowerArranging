import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Loader2,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import type { BouquetItem, NoteCardData, WrapStyle } from '../types/bouquet';
import { saveBouquet, type SaveBouquetResult } from '../lib/bouquetRepo';
import {
  canvasToPngBlob,
  downloadBlobAsPng,
  renderPostcardCanvas,
} from '../utils/exportPostcard';

export interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  items: BouquetItem[];
  wrapStyle: WrapStyle;
  note: NoteCardData;
  stageSvgElement: SVGSVGElement | null;
  onOpenRecipientPreview?: (slug: string) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  open,
  onClose,
  items,
  wrapStyle,
  note,
  stageSvgElement,
  onOpenRecipientPreview,
}) => {
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<SaveBouquetResult | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generatePreview = useCallback(async () => {
    setIsRendering(true);
    setRenderError(null);
    try {
      const canvas = await renderPostcardCanvas({
        items,
        wrapStyle,
        note,
        stageSvgElement,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const blob = await canvasToPngBlob(canvas);
      setPreviewDataUrl(dataUrl);
      setPngBlob(blob);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถสร้างภาพการ์ดได้';
      setRenderError(msg);
    } finally {
      setIsRendering(false);
    }
  }, [items, note, stageSvgElement, wrapStyle]);

  useEffect(() => {
    if (!open) {
      return;
    }
    setSaveResult(null);
    setSaveError(null);
    setCopied(false);
    void generatePreview();
  }, [open, generatePreview]);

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

  const shareUrl =
    saveResult && typeof window !== 'undefined'
      ? `${window.location.origin}/b/${saveResult.slug}`
      : '';

  const canWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleDownloadPng = async () => {
    try {
      let blobToSave = pngBlob;
      if (!blobToSave) {
        const canvas = await renderPostcardCanvas({
          items,
          wrapStyle,
          note,
          stageSvgElement,
        });
        blobToSave = await canvasToPngBlob(canvas);
        setPngBlob(blobToSave);
      }
      const filename = saveResult
        ? `chor-kradat-${saveResult.slug}.png`
        : 'chor-kradat-postcard.png';
      downloadBlobAsPng(blobToSave, filename);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถดาวน์โหลดรูปภาพได้';
      setRenderError(msg);
    }
  };

  const handleCreateLink = async () => {
    if (items.length === 0) {
      setSaveError('กรุณาเพิ่มดอกไม้หรือของตกแต่งอย่างน้อย 1 ชิ้นก่อนสร้างลิงก์');
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      let uploadBlob = pngBlob;
      if (!uploadBlob) {
        const canvas = await renderPostcardCanvas({
          items,
          wrapStyle,
          note,
          stageSvgElement,
        });
        uploadBlob = await canvasToPngBlob(canvas);
        setPngBlob(uploadBlob);
      }

      const result = await saveBouquet(
        {
          sender_name: note.senderName,
          recipient_name: note.recipientName,
          note_message: note.message,
          note_style: {
            stock: note.stock,
            fastener: note.fastener,
          },
          wrap_style: wrapStyle,
          items,
        },
        uploadBlob
      );
      setSaveResult(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการสร้างลิงก์';
      setSaveError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback via temporary input if clipboard API is restricted
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleWebShare = async () => {
    if (!shareUrl || !canWebShare) return;
    const recipient = note.recipientName.trim();
    const sender = note.senderName.trim();
    try {
      await navigator.share({
        title: 'Chor Kradat • ช่อกระดาษ',
        text: recipient
          ? `ช่อดอกไม้กระดาษสำหรับ ${recipient}${sender ? ` จาก ${sender}` : ''}`
          : 'ส่งช่อดอกไม้กระดาษทำมือมาให้คุณ',
        url: shareUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const handleOpenPreview = () => {
    if (!saveResult) return;
    if (onOpenRecipientPreview) {
      onOpenRecipientPreview(saveResult.slug);
    } else {
      window.open(`/b/${saveResult.slug}`, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A332C]/45 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="ส่งช่อดอกไม้ให้เพื่อน"
    >
      <div
        className="paper-surface relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl p-5 sm:p-7"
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

        <div className="mb-5 pr-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEBE1] px-3 py-1 text-xs font-medium text-[#6B5D4D]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>โปสการ์ดช่อดอกไม้กระดาษ • 1080 × 1350</span>
          </div>
          <h2 className="mt-2 text-xl sm:text-2xl font-medium text-[#3A332C]">
            ส่งช่อกระดาษให้คนพิเศษ
          </h2>
          <p className="text-sm text-[#84796E]">
            บันทึกเป็นภาพโปสการ์ดหรือสร้างลิงก์แบบซองจดหมายให้เพื่อนกดเปิดอ่านการ์ดได้ทันที
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-6 items-start">
          {/* Postcard preview */}
          <div className="rounded-2xl border border-[#DDD4C6] bg-[#F6F2EA] p-3 flex flex-col items-center justify-center min-h-[320px]">
            {isRendering ? (
              <div className="flex flex-col items-center gap-2 py-16 text-sm text-[#84796E]">
                <Loader2 className="w-6 h-6 animate-spin text-[#8C6239]" />
                <span>กำลังจัดพิมพ์ภาพโปสการ์ด...</span>
              </div>
            ) : renderError ? (
              <div className="flex flex-col items-center gap-3 py-12 text-center px-4">
                <p className="text-sm text-[#B84A39]">{renderError}</p>
                <button
                  type="button"
                  onClick={() => void generatePreview()}
                  className="rounded-xl border border-[#DDD4C6] bg-[#FFFDF9] px-4 py-2 text-sm font-medium text-[#3A332C] hover:bg-[#EFEBE1] transition"
                >
                  ลองสร้างภาพอีกครั้ง
                </button>
              </div>
            ) : previewDataUrl ? (
              <img
                src={previewDataUrl}
                alt="ตัวอย่างโปสการ์ดช่อกระดาษ"
                className="w-full max-w-[340px] rounded-xl shadow-[0_6px_22px_rgba(58,51,44,0.12)] border border-[#E6DDD0]"
              />
            ) : null}
          </div>

          {/* Actions column */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F0] p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-[#6B5D4D]">
                <span>จำนวนของในช่อ</span>
                <span className="font-medium text-[#3A332C]">{items.length} ชิ้น</span>
              </div>
              <div className="flex items-center justify-between text-[#6B5D4D]">
                <span>ถึง</span>
                <span className="font-medium text-[#3A332C] truncate max-w-[180px]">
                  {note.recipientName.trim() || 'คนพิเศษ'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#6B5D4D]">
                <span>จาก</span>
                <span className="font-medium text-[#3A332C] truncate max-w-[180px]">
                  {note.senderName.trim() || 'ผู้ส่งนิรนาม'}
                </span>
              </div>
            </div>

            {/* Download PNG button */}
            <button
              type="button"
              disabled={isRendering || Boolean(renderError)}
              onClick={() => void handleDownloadPng()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#D4B48C] bg-[#FFFDF9] px-4 py-3 text-sm font-medium text-[#3A332C] shadow-[0_2px_0_rgba(58,51,44,0.08)] hover:bg-[#F7F1E6] disabled:opacity-50 active:translate-y-[1px] transition"
            >
              <Download className="w-4 h-4 text-[#8C6239]" />
              <span>บันทึกรูปการ์ด (PNG)</span>
            </button>

            {/* Create share link button */}
            {!saveResult ? (
              <button
                type="button"
                disabled={isSaving || isRendering || items.length === 0}
                onClick={() => void handleCreateLink()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3A332C] px-4 py-3.5 text-sm font-medium text-[#FFFDF9] shadow-[0_3px_0_rgba(58,51,44,0.25)] hover:bg-[#4D443B] disabled:opacity-50 active:translate-y-[1px] transition"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>กำลังพับซองและสร้างลิงก์...</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4" />
                    <span>สร้างลิงก์ส่งให้เพื่อน</span>
                  </>
                )}
              </button>
            ) : (
              <div className="rounded-2xl border border-[#C8D3C2] bg-[#F4F8F1] p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-[#3D5A3E]">
                  <Check className="w-4 h-4" />
                  <span>พร้อมส่งต่อให้เพื่อนแล้ว!</span>
                </div>

                {/* Copy link box */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label="ลิงก์ส่งช่อดอกไม้"
                    className="min-w-0 flex-1 rounded-xl border border-[#D4DEC9] bg-[#FFFDF9] px-3 py-2 text-xs text-[#3A332C] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#3A332C] px-3 py-2 text-xs font-medium text-[#FFFDF9] hover:bg-[#4D443B] transition"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>คัดลอก</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Optional Web Share + Recipient Preview */}
                <div className="flex flex-wrap gap-2">
                  {canWebShare && (
                    <button
                      type="button"
                      onClick={() => void handleWebShare()}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4DEC9] bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#3A332C] hover:bg-[#EFEBE1] transition"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>แชร์ลิงก์</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleOpenPreview}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#8C6239]/40 bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#6B4A2B] hover:bg-[#F5EDE0] transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>เปิดดูมุมมองเพื่อน</span>
                  </button>
                </div>

                {saveResult.warning && (
                  <p className="text-[11px] leading-relaxed text-[#8A6D3B] bg-[#FBF4E4] border border-[#EADBB8] rounded-lg px-2.5 py-1.5">
                    {saveResult.warning}
                  </p>
                )}
              </div>
            )}

            {saveError && (
              <p className="rounded-xl border border-[#E8C5BE] bg-[#FDF1EE] px-3 py-2 text-xs text-[#A34232]">
                {saveError}
              </p>
            )}

            {items.length === 0 && (
              <p className="text-xs text-[#84796E] text-center">
                เพิ่มดอกไม้อย่างน้อย 1 ดอกก่อนสร้างลิงก์ส่งให้เพื่อนนะคะ
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
