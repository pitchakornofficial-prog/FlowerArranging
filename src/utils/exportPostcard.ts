import { createElement } from 'react';
import { BotanicalSvg } from '../art/BotanicalSvg';
import { PaperDefs } from '../art/PaperDefs';
import { StickerSvg, WashiTapeSvg } from '../art/AccentsSvg';
import { TieBowSvg, WrapBackSvg, WrapFrontSvg } from '../art/WrappingSvg';
import { NOTE_STOCK_MAP, WASHI_PATTERN_MAP } from '../art/catalog';
import {
  STAGE_HEIGHT,
  STAGE_WIDTH,
  type BouquetItem,
  type FlowerSpeciesId,
  type NoteCardData,
  type StickerId,
  type WashiPatternId,
  type WrapStyle,
} from '../types/bouquet';

export const POSTCARD_WIDTH = 1080;
export const POSTCARD_HEIGHT = 1350;

export interface ExportPostcardOptions {
  items: BouquetItem[];
  wrapStyle: WrapStyle;
  note: NoteCardData;
  stageSvgElement: SVGSVGElement | null;
}

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawPaperGrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const rand = createPrng(20261202);
  ctx.save();

  for (let i = 0; i < 680; i += 1) {
    const px = x + rand() * w;
    const py = y + rand() * h;
    const radius = 0.45 + rand() * 1.15;
    const warm = rand() > 0.45;
    ctx.fillStyle = warm
      ? `rgba(176, 158, 132, ${(0.05 + rand() * 0.08).toFixed(3)})`
      : `rgba(218, 206, 188, ${(0.08 + rand() * 0.1).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineCap = 'round';
  for (let i = 0; i < 95; i += 1) {
    const fx = x + rand() * w;
    const fy = y + rand() * h;
    const len = 6 + rand() * 14;
    const angle = rand() * Math.PI * 2;
    ctx.strokeStyle =
      rand() > 0.5
        ? 'rgba(255, 255, 255, 0.36)'
        : 'rgba(175, 159, 136, 0.12)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(
      fx + Math.cos(angle + 0.4) * (len * 0.5),
      fy + Math.sin(angle + 0.4) * (len * 0.5),
      fx + Math.cos(angle) * len,
      fy + Math.sin(angle) * len
    );
    ctx.stroke();
  }

  ctx.restore();
}

function sanitizeSvgForExport(stageSvgElement: SVGSVGElement): string {
  const clone = stageSvgElement.cloneNode(true) as SVGSVGElement;

  clone.querySelectorAll('[data-export-exclude="true"]').forEach((node) => {
    node.remove();
  });

  // Remove paper-grain filter & attributes so Canvas rasterization stays crisp
  clone.querySelectorAll('#paper-grain').forEach((node) => node.remove());
  clone.querySelectorAll('[filter]').forEach((el) => {
    const filterVal = el.getAttribute('filter');
    if (filterVal && filterVal.includes('paper-grain')) {
      el.removeAttribute('filter');
    }
  });

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', String(STAGE_WIDTH));
  clone.setAttribute('height', String(STAGE_HEIGHT));
  clone.setAttribute('viewBox', `0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`);
  clone.removeAttribute('class');
  clone.removeAttribute('style');

  const serializer = new XMLSerializer();
  return serializer.serializeToString(clone);
}

function loadSvgAsImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgMarkup], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('ไม่สามารถแปลงภาพช่อดอกไม้เป็นรูปภาพได้'));
    };
    img.src = url;
  });
}

function segmentTextTokens(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const SegmenterCtor = Intl.Segmenter as new (
        locales?: string | string[],
        options?: { granularity?: 'grapheme' | 'word' | 'sentence' }
      ) => { segment(input: string): Iterable<{ segment: string }> };
      const segmenter = new SegmenterCtor('th', { granularity: 'word' });
      return Array.from(segmenter.segment(text), (s) => s.segment);
    } catch {
      // Fallback below
    }
  }
  return Array.from(text);
}

function wrapThaiAndEnglishText(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const paragraphs = rawText.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (let p = 0; p < paragraphs.length; p += 1) {
    const para = paragraphs[p];
    if (!para) {
      if (lines.length < maxLines) lines.push('');
      continue;
    }

    const tokens = segmentTextTokens(para);
    let currentLine = '';

    for (const token of tokens) {
      const candidate = currentLine + token;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else if (currentLine.length > 0) {
        lines.push(currentLine.trimEnd());
        currentLine = token.trimStart();
        if (lines.length >= maxLines) break;
      } else {
        // Single long token exceeds line width: break by grapheme/character
        let chunk = '';
        for (const ch of Array.from(token)) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
            if (lines.length >= maxLines) break;
          }
        }
        currentLine = chunk;
      }

      if (lines.length >= maxLines) break;
    }

    if (currentLine.trim() && lines.length < maxLines) {
      lines.push(currentLine.trimEnd());
    }

    if (lines.length >= maxLines) break;
  }

  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    // Trim slightly if overflowing with ellipsis
    let trimmed = last;
    while (
      trimmed.length > 1 &&
      ctx.measureText(`${trimmed}…`).width > maxWidth
    ) {
      trimmed = trimmed.slice(0, -1);
    }
    const totalRaw = rawText.replace(/\s+/g, '');
    const joinedShown = lines.join('').replace(/\s+/g, '');
    if (joinedShown.length < totalRaw.length && !trimmed.endsWith('…')) {
      lines[maxLines - 1] = `${trimmed}…`;
    }
  }

  return lines;
}

function drawTornWashiStrip(
  ctx: CanvasRenderingContext2D,
  patternId: WashiPatternId,
  cx: number,
  cy: number,
  width: number,
  height: number
): void {
  const spec = WASHI_PATTERN_MAP[patternId] ?? WASHI_PATTERN_MAP.gingham_rose;
  const left = cx - width / 2;
  const right = cx + width / 2;
  const top = cy - height / 2;
  const bottom = cy + height / 2;
  const teeth = 5;
  const stepY = height / teeth;

  ctx.save();
  ctx.globalAlpha = 0.92;

  ctx.beginPath();
  ctx.moveTo(left + 3, top);
  ctx.lineTo(right - 3, top);
  for (let i = 0; i < teeth; i += 1) {
    const tipX = i % 2 === 0 ? right + 3 : right - 3;
    ctx.lineTo(tipX, top + (i + 0.5) * stepY);
    ctx.lineTo(right - (i % 2 === 0 ? 2 : 0), top + (i + 1) * stepY);
  }
  ctx.lineTo(left + 3, bottom);
  for (let i = teeth - 1; i >= 0; i -= 1) {
    const tipX = i % 2 === 0 ? left - 3 : left + 3;
    ctx.lineTo(tipX, top + (i + 0.5) * stepY);
    ctx.lineTo(left + (i % 2 === 0 ? 2 : 0), top + i * stepY);
  }
  ctx.closePath();

  // Fill base color and clip pattern inside torn silhouette
  ctx.fillStyle = spec.baseColor;
  ctx.fill();
  ctx.clip();

  if (patternId === 'gingham_rose') {
    ctx.fillStyle = spec.accentColor;
    ctx.globalAlpha = 0.34;
    for (let x = left - 8; x < right + 8; x += 16) {
      ctx.fillRect(x, top, 8, height);
    }
    for (let y = top - 8; y < bottom + 8; y += 16) {
      ctx.fillRect(left - 6, y, width + 12, 8);
    }
  } else if (patternId === 'dots_sage') {
    ctx.fillStyle = spec.accentColor;
    ctx.globalAlpha = 0.72;
    for (let x = left; x < right + 10; x += 18) {
      for (let y = top + 4; y < bottom; y += 14) {
        const shift = Math.floor((y - top) / 14) % 2 === 0 ? 0 : 9;
        ctx.beginPath();
        ctx.arc(x + shift, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (patternId === 'stripe_butter') {
    ctx.fillStyle = spec.accentColor;
    ctx.globalAlpha = 0.58;
    for (let x = left - 30; x < right + 30; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + 6, top);
      ctx.lineTo(x - 10, bottom);
      ctx.lineTo(x - 16, bottom);
      ctx.closePath();
      ctx.fill();
    }
  } else if (patternId === 'lavender_grid') {
    ctx.strokeStyle = spec.accentColor;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.58;
    for (let x = left; x <= right; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }
    for (let y = top; y <= bottom; y += 14) {
      ctx.beginPath();
      ctx.moveTo(left - 4, y);
      ctx.lineTo(right + 4, y);
      ctx.stroke();
    }
  } else {
    // kraft_plain subtle flecks
    ctx.fillStyle = '#8C6840';
    ctx.globalAlpha = 0.25;
    for (let x = left + 6; x < right - 4; x += 16) {
      ctx.beginPath();
      ctx.arc(x, top + 9, 1.1, 0, Math.PI * 2);
      ctx.arc(x + 7, top + 20, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawPinnedMiniNoteCard(
  ctx: CanvasRenderingContext2D,
  note: NoteCardData
): void {
  const stock = NOTE_STOCK_MAP[note.stock] ?? NOTE_STOCK_MAP.cream;
  const cardW = 418;
  const cardH = 304;
  const pivotX = 762;
  const pivotY = 918;

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate((-2.6 * Math.PI) / 180);

  const cardX = -cardW / 2;
  const cardY = 0;

  // Cardstock shadow
  ctx.save();
  ctx.shadowColor = 'rgba(58, 51, 44, 0.16)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 6;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.fillStyle = stock.bgColor;
  ctx.fill();
  ctx.restore();

  // Crisp paper card border
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.strokeStyle = stock.borderColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Faint stationery ruled lines inside note
  ctx.save();
  ctx.strokeStyle = stock.borderColor;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  for (let row = 0; row < 5; row += 1) {
    const lineY = cardY + 96 + row * 34;
    ctx.beginPath();
    ctx.moveTo(cardX + 26, lineY);
    ctx.lineTo(cardX + cardW - 26, lineY);
    ctx.stroke();
  }
  ctx.restore();

  // Torn washi tape pinning top center of note card
  drawTornWashiStrip(ctx, note.fastener, 0, cardY + 2, 134, 30);

  const padX = 28;
  const innerW = cardW - padX * 2;
  const recipientText = note.recipientName.trim();
  const senderText = note.senderName.trim();
  const bodyText =
    note.message.trim() || 'ส่งช่อดอกไม้กระดาษทำมือมาให้ยิ้มได้ในวันนี้';

  // Recipient header
  ctx.fillStyle = stock.accentColor;
  ctx.font = '500 22px Kanit, sans-serif';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  const toLabel = recipientText ? `ถึง ${recipientText}` : 'ถึง คนพิเศษ';
  ctx.fillText(toLabel, cardX + padX, cardY + 32, innerW);

  // Wrapped message lines
  ctx.fillStyle = stock.textColor;
  ctx.font = '400 20px Kanit, sans-serif';
  const lines = wrapThaiAndEnglishText(ctx, bodyText, innerW, 5);
  lines.forEach((line, idx) => {
    ctx.fillText(line, cardX + padX, cardY + 68 + idx * 34);
  });

  // Sender signature at bottom right
  ctx.fillStyle = stock.accentColor;
  ctx.font = '500 20px Kanit, sans-serif';
  ctx.textAlign = 'right';
  const fromLabel = senderText ? `จาก ${senderText}` : 'จาก เพื่อนของคุณ';
  ctx.fillText(fromLabel, cardX + cardW - padX, cardY + cardH - 42, innerW);

  ctx.restore();
}

async function renderFallbackStageMarkup(
  items: BouquetItem[],
  wrapStyle: WrapStyle
): Promise<string> {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const flowers = items
    .filter((item) => item.kind === 'flower')
    .slice()
    .sort((a, b) => a.zIndex - b.zIndex);
  const accents = items
    .filter((item) => item.kind !== 'flower')
    .slice()
    .sort((a, b) => a.zIndex - b.zIndex);

  const svgTree = createElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      width: STAGE_WIDTH,
      height: STAGE_HEIGHT,
      viewBox: `0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`,
    },
    createElement(PaperDefs, { exportSafe: true }),
    createElement(WrapBackSvg, { wrapStyle, exportSafe: true }),
    createElement(
      'g',
      null,
      ...flowers.map((item) =>
        createElement(
          'g',
          {
            key: item.id,
            transform: `translate(${item.x}, ${item.y}) rotate(${item.angle}) scale(${item.scale})`,
          },
          createElement(BotanicalSvg, {
            species: item.assetId as FlowerSpeciesId,
            colorVariant: item.colorVariant,
            stemBend: item.stemBend ?? 0,
            showStem: true,
            exportSafe: true,
          })
        )
      )
    ),
    createElement(WrapFrontSvg, { wrapStyle, exportSafe: true }),
    createElement(TieBowSvg, { tie: wrapStyle.tie }),
    createElement(
      'g',
      null,
      ...accents.map((item) =>
        createElement(
          'g',
          {
            key: item.id,
            transform: `translate(${item.x}, ${item.y}) rotate(${item.angle}) scale(${item.scale})`,
          },
          item.kind === 'washi'
            ? createElement(WashiTapeSvg, {
                patternId: item.assetId as WashiPatternId,
              })
            : createElement(StickerSvg, {
                stickerId: item.assetId as StickerId,
              })
        )
      )
    )
  );

  return renderToStaticMarkup(svgTree);
}

export async function renderPostcardCanvas(
  options: ExportPostcardOptions
): Promise<HTMLCanvasElement> {
  const { items, wrapStyle, note, stageSvgElement } = options;
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.all([
        document.fonts.load('300 20px Kanit'),
        document.fonts.load('400 28px Kanit'),
        document.fonts.load('500 28px Kanit'),
      ]);
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if offline font check throws
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = POSTCARD_WIDTH;
  canvas.height = POSTCARD_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('เบราว์เซอร์ไม่รองรับการสร้างภาพ Canvas');
  }

  // 1. Warm craft desk mat background (#F6F2EA)
  ctx.fillStyle = '#F6F2EA';
  ctx.fillRect(0, 0, POSTCARD_WIDTH, POSTCARD_HEIGHT);

  // 2. Postcard frame (#FFFDF9) with soft shadow
  const frameX = 48;
  const frameY = 48;
  const frameW = POSTCARD_WIDTH - frameX * 2;
  const frameH = POSTCARD_HEIGHT - frameY * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(58, 51, 44, 0.12)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 10;
  drawRoundedRectPath(ctx, frameX, frameY, frameW, frameH, 24);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.restore();

  drawRoundedRectPath(ctx, frameX, frameY, frameW, frameH, 24);
  ctx.strokeStyle = '#DDD4C6';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle dashed inner trim
  ctx.save();
  ctx.setLineDash([8, 8]);
  drawRoundedRectPath(ctx, frameX + 20, frameY + 20, frameW - 40, frameH - 40, 16);
  ctx.strokeStyle = '#E4DDD0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 3. Procedural subtle paper grain on the postcard surface
  drawPaperGrain(ctx, frameX + 12, frameY + 12, frameW - 24, frameH - 24);

  // 4. Serialized self-contained SVG of the bouquet stage
  const svgMarkup = stageSvgElement
    ? sanitizeSvgForExport(stageSvgElement)
    : await renderFallbackStageMarkup(items, wrapStyle);
  const stageImg = await loadSvgAsImage(svgMarkup);
  // Bouquet positioned slightly left-top so pinned note card sits balanced at bottom-right
  ctx.drawImage(stageImg, 96, 74, 816, 1020);

  // 5. Pinned mini Note Card in bottom-right corner
  drawPinnedMiniNoteCard(ctx, note);

  // 6. Bottom left studio stamp
  ctx.save();
  ctx.fillStyle = '#5D5247';
  ctx.font = '500 24px Kanit, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Chor Kradat • ช่อกระดาษ', 96, 1218);

  ctx.fillStyle = '#978B7D';
  ctx.font = '300 16px Kanit, sans-serif';
  ctx.fillText('ช่อดอกไม้กระดาษทำมือ • Handmade Paper Bouquet', 96, 1246);
  ctx.restore();

  return canvas;
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('ไม่สามารถสร้างไฟล์ PNG ได้'));
        }
      },
      'image/png',
      1
    );
  });
}

export async function exportPostcardBlob(
  options: ExportPostcardOptions
): Promise<Blob> {
  const canvas = await renderPostcardCanvas(options);
  return canvasToPngBlob(canvas);
}

export function downloadBlobAsPng(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
