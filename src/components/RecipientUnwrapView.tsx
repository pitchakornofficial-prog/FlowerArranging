import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  Flower2,
  Loader2,
  MailOpen,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { fetchBouquetBySlug } from '../lib/bouquetRepo';
import type { BouquetRecord, NoteCardData, WrapStyle } from '../types/bouquet';
import { downloadBlobAsPng, exportPostcardBlob } from '../utils/exportPostcard';
import { BouquetStage } from './BouquetStage';
import { TactileNoteCard } from './NoteCardModal';

export interface RecipientUnwrapViewProps {
  slug: string;
  onCreateOwn: () => void;
}

type EnvelopeStage = 'sealed' | 'opening' | 'revealed';

const DEFAULT_WRAP_STYLE: WrapStyle = {
  material: 'kraft',
  innerMaterial: 'saa_cream',
  tie: 'twine_jute',
};

const noop = () => {};

export const RecipientUnwrapView: React.FC<RecipientUnwrapViewProps> = ({
  slug,
  onCreateOwn,
}) => {
  const [bouquet, setBouquet] = useState<BouquetRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);
  const [envelopeStage, setEnvelopeStage] = useState<EnvelopeStage>('sealed');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const stageSvgRef = useRef<SVGSVGElement | null>(null);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFoundError(null);
    setEnvelopeStage('sealed');

    fetchBouquetBySlug(slug)
      .then((res) => {
        if (!active) return;
        if (res.bouquet) {
          setBouquet(res.bouquet);
        } else {
          setBouquet(null);
          setNotFoundError(res.error ?? null);
        }
      })
      .catch((err) => {
        if (!active) return;
        setBouquet(null);
        setNotFoundError(err instanceof Error ? err.message : null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
        openTimerRef.current = null;
      }
    };
  }, [slug]);

  const noteData: NoteCardData = useMemo(() => {
    if (!bouquet) {
      return {
        senderName: '',
        recipientName: '',
        message: '',
        stock: 'cream',
        fastener: 'gingham_rose',
      };
    }
    return {
      senderName: bouquet.sender_name ?? '',
      recipientName: bouquet.recipient_name ?? '',
      message: bouquet.note_message ?? '',
      stock: bouquet.note_style?.stock ?? 'cream',
      fastener: bouquet.note_style?.fastener ?? 'gingham_rose',
    };
  }, [bouquet]);

  const wrapStyle: WrapStyle = useMemo<WrapStyle>(
    () => bouquet?.wrap_style ?? DEFAULT_WRAP_STYLE,
    [bouquet]
  );

  const handleOpenEnvelope = useCallback(() => {
    if (envelopeStage !== 'sealed') return;
    setEnvelopeStage('opening');
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    openTimerRef.current = window.setTimeout(() => {
      setEnvelopeStage('revealed');
      openTimerRef.current = null;
    }, 620);
  }, [envelopeStage]);

  const handleReplay = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setEnvelopeStage('sealed');
  }, []);

  const handleDownloadPng = async () => {
    if (!bouquet || isDownloading) return;
    setIsDownloading(true);
    setDownloadError(null);
    try {
      const blob = await exportPostcardBlob({
        items: bouquet.items,
        wrapStyle,
        note: noteData,
        stageSvgElement: stageSvgRef.current,
      });
      downloadBlobAsPng(blob, `chor-kradat-${bouquet.slug}.png`);
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : 'ไม่สามารถบันทึกรูปภาพได้'
      );
    } finally {
      setIsDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen paper-desk-grid flex items-center justify-center p-6">
        <div className="paper-surface w-full max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#EFEBE1] text-[#8C6239]">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <h2 className="text-lg font-medium text-[#3A332C]">
            กำลังแกะห่อช่อกระดาษ...
          </h2>
          <p className="mt-1.5 text-sm text-[#84796E]">
            รอสักครู่ กำลังหยิบช่อดอกไม้และการ์ดข้อความของคุณขึ้นมา
          </p>
        </div>
      </div>
    );
  }

  if (!bouquet) {
    return (
      <div className="min-h-screen paper-desk-grid flex items-center justify-center p-6">
        <div className="paper-surface w-full max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#E5DDD0] bg-[#FAF7F0] text-[#8C6239]">
            <Flower2 className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-medium text-[#3A332C]">
            ไม่พบช่อดอกไม้นี้
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#84796E]">
            ลิงก์นี้อาจไม่สมบูรณ์ หรือเป็นช่อที่ถูกบันทึกไว้เฉพาะในเบราว์เซอร์ของผู้ส่ง
          </p>
          {notFoundError && (
            <p className="mt-2 text-xs text-[#A5988B]">{notFoundError}</p>
          )}
          <button
            type="button"
            onClick={onCreateOwn}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#3A332C] px-6 py-3 text-sm font-medium text-[#FFFDF9] shadow-[0_3px_0_rgba(58,51,44,0.22)] hover:bg-[#4D443B] transition"
          >
            <Sparkles className="h-4 w-4" />
            <span>จัดช่อดอกไม้ของคุณเอง</span>
          </button>
        </div>
      </div>
    );
  }

  const senderLabel = noteData.senderName.trim() || 'เพื่อนของคุณ';
  const recipientLabel = noteData.recipientName.trim();
  const isFlapOpen = envelopeStage === 'opening' || envelopeStage === 'revealed';
  const isRevealed = envelopeStage === 'revealed';

  return (
    <div className="min-h-screen paper-desk-grid px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        {/* Top studio header bar */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[#DDD4C6] bg-[#FFFDF9] text-[#8C6239] shadow-xs">
              <Flower2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-medium text-[#3A332C]">
                Chor Kradat • ช่อกระดาษ
              </p>
              <p className="text-xs text-[#84796E]">
                {recipientLabel
                  ? `ช่อดอกไม้สำหรับ ${recipientLabel}`
                  : 'มีคนส่งช่อดอกไม้กระดาษทำมือมาให้คุณ'}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD4C6] bg-[#FFFDF9] px-3 py-1.5 text-xs text-[#786D62]">
            <Eye className="h-3.5 w-3.5 text-[#8C6239]" />
            <span>เปิดอ่านแล้ว {bouquet.open_count} ครั้ง</span>
          </div>
        </header>

        {/* Main 2-column showcase: Wrapped Bouquet + Interactive 3D Envelope */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-6 lg:gap-8 items-center">
          {/* Wrapped paper bouquet stage */}
          <div className="paper-surface relative rounded-3xl p-4 sm:p-6">
            <BouquetStage
              items={bouquet.items}
              wrapStyle={wrapStyle}
              note={noteData}
              selectedId={null}
              onSelectItem={noop}
              onUpdateItem={noop}
              onDeleteItem={noop}
              onDuplicateItem={noop}
              onLayerShift={noop}
              interactive={false}
              svgRef={stageSvgRef}
            />
          </div>

          {/* Interactive 3D Craft Envelope + Sliding Note Card */}
          <div className="flex flex-col items-center justify-center space-y-6">
            <div className="w-full max-w-md">
              {/* Revealed sliding card smoothly rises out */}
              <div
                className={`transition-all duration-700 ease-out ${
                  isRevealed
                    ? 'translate-y-0 opacity-100 scale-100 mb-4'
                    : 'translate-y-8 opacity-0 scale-95 h-0 overflow-hidden pointer-events-none'
                }`}
              >
                <TactileNoteCard note={noteData} />
              </div>

              {/* 3D Craft Envelope */}
              <div
                className={`envelope-perspective relative mx-auto w-full transition-all duration-700 ${
                  isRevealed ? 'max-w-[320px] opacity-90 scale-95' : 'max-w-[400px]'
                }`}
              >
                <div
                  className={`relative w-full rounded-2xl border border-[#CCA97E] bg-[#DFC29D] shadow-[0_10px_28px_rgba(58,51,44,0.14)] transition-all duration-500 ${
                    isRevealed ? 'h-36' : 'h-60 sm:h-64'
                  }`}
                >
                  {/* Inner paper pocket lining */}
                  <div className="absolute inset-x-2.5 top-2 bottom-3 rounded-xl bg-[#FAF4E8] border border-[#E6DAC5]" />

                  {/* Peek of note card inside envelope while opening */}
                  <div
                    className={`absolute inset-x-6 top-4 bottom-6 rounded-xl border border-[#E4DBC9] bg-[#FFFDF7] shadow-xs transition-transform duration-500 ${
                      envelopeStage === 'opening' ? '-translate-y-6' : 'translate-y-0'
                    }`}
                  />

                  {/* Left & right diagonal folded envelope flaps */}
                  <svg
                    viewBox="0 0 400 240"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl"
                    aria-hidden="true"
                  >
                    {/* Left fold */}
                    <polygon
                      points="0,0 205,132 0,240"
                      fill="#D8B88F"
                      stroke="#C9A67B"
                      strokeWidth={1.5}
                    />
                    {/* Right fold */}
                    <polygon
                      points="400,0 195,132 400,240"
                      fill="#D4B288"
                      stroke="#C9A67B"
                      strokeWidth={1.5}
                    />
                    {/* Bottom pocket fold */}
                    <polygon
                      points="0,240 164,122 236,122 400,240"
                      fill="#E5CBA8"
                      stroke="#C8A478"
                      strokeWidth={1.5}
                    />
                  </svg>

                  {/* Top 3D hinged triangular envelope flap */}
                  <div
                    className={`envelope-flap absolute inset-x-0 top-0 h-[58%] ${
                      isFlapOpen ? 'envelope-flap-open z-0' : 'z-20'
                    }`}
                  >
                    <svg
                      viewBox="0 0 400 140"
                      preserveAspectRatio="none"
                      className="h-full w-full drop-shadow-[0_3px_4px_rgba(58,51,44,0.14)]"
                      aria-hidden="true"
                    >
                      <path
                        d="M 2,0 L 398,0 L 214,128 Q 200,138 186,128 Z"
                        fill="#ECD4B4"
                        stroke="#C8A478"
                        strokeWidth={1.8}
                      />
                    </svg>
                  </div>

                  {/* Breathing wax/sticker seal button (visible when sealed) */}
                  {envelopeStage === 'sealed' && (
                    <button
                      type="button"
                      onClick={handleOpenEnvelope}
                      className="seal-breathe group absolute inset-0 z-30 flex flex-col items-center justify-center p-4 focus:outline-none"
                      aria-label={`แตะเพื่อเปิดอ่านการ์ดจาก ${senderLabel}`}
                    >
                      <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#FFFDF9] bg-[#C9665B] shadow-[0_6px_16px_rgba(58,51,44,0.22)] transition-transform group-hover:scale-105">
                        <MailOpen className="h-7 w-7 text-[#FFFDF9]" />
                      </span>

                      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#DDD4C6] bg-[#FFFDF9]/95 px-4 py-2 text-xs sm:text-sm font-medium text-[#3A332C] shadow-[0_3px_0_rgba(58,51,44,0.08)]">
                        <Sparkles className="h-3.5 w-3.5 text-[#C9665B]" />
                        <span>แตะเพื่อเปิดอ่านการ์ดจาก {senderLabel}</span>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="w-full max-w-md space-y-2.5 pt-2">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={() => void handleDownloadPng()}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-[#D4B48C] bg-[#FFFDF9] px-4 py-3 text-sm font-medium text-[#3A332C] shadow-[0_2px_0_rgba(58,51,44,0.08)] hover:bg-[#F7F1E6] disabled:opacity-55 transition"
                >
                  {isDownloading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#8C6239]" />
                  ) : (
                    <Download className="h-4 w-4 text-[#8C6239]" />
                  )}
                  <span>บันทึกรูปเก็บไว้ (PNG)</span>
                </button>

                {isRevealed && (
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#DDD4C6] bg-[#FFFDF9] px-4 py-3 text-sm font-medium text-[#5C5145] hover:bg-[#EFEBE1] transition"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>เปิดดูอีกครั้ง</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onCreateOwn}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3A332C] px-5 py-3.5 text-sm font-medium text-[#FFFDF9] shadow-[0_3px_0_rgba(58,51,44,0.22)] hover:bg-[#4D443B] transition"
              >
                <Flower2 className="h-4 w-4" />
                <span>จัดช่อส่งกลับให้เพื่อน</span>
              </button>

              {downloadError && (
                <p className="rounded-xl border border-[#E8C5BE] bg-[#FDF1EE] px-3 py-2 text-center text-xs text-[#A34232]">
                  {downloadError}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
