import type {
  BouquetItem,
  BouquetRecord,
  NoteStockId,
  TieStyleId,
  WashiPatternId,
  WrapMaterialId,
} from '../types/bouquet';

const MAX_ITEMS = 60;
const MAX_SENDER_LEN = 60;
const MAX_RECIPIENT_LEN = 60;
const MAX_NOTE_LEN = 500;

export type SaveBouquetInput = Omit<
  BouquetRecord,
  'id' | 'slug' | 'open_count' | 'created_at' | 'preview_image_url'
>;

export interface SaveBouquetResult {
  token: string;
  shareUrl: string;
}

export interface FetchBouquetResult {
  bouquet: BouquetRecord | null;
  error?: string;
}

type CompactItemTuple = [
  kind: 'f' | 's' | 'w',
  assetId: string,
  colorVariant: string,
  x: number,
  y: number,
  scalePct: number,
  angle: number,
  zIndex: number,
  stemBend: number,
];

type CompactBouquetTuple = [
  version: 1,
  senderName: string,
  recipientName: string,
  noteMessage: string,
  noteStyle: [NoteStockId, WashiPatternId],
  wrapStyle: [WrapMaterialId, WrapMaterialId, TieStyleId],
  items: CompactItemTuple[],
];

function bytesToBase64Url(bytes: Uint8Array): string {
  const chunkSize = 8192;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64Url: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(b64Url)) {
    throw new Error('รหัสช่อดอกไม้ไม่ถูกต้อง');
  }
  let base64 = b64Url.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4 !== 0) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === 'undefined' || typeof Response === 'undefined') {
    return null;
  }
  try {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const stream = new Response(copy).body?.pipeThrough(
      new CompressionStream('deflate-raw')
    );
    if (!stream) return null;
    const ab = await new Response(stream).arrayBuffer();
    return new Uint8Array(ab);
  } catch {
    return null;
  }
}

async function decompressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined' || typeof Response === 'undefined') {
    throw new Error('เบราว์เซอร์นี้ไม่รองรับการเปิดรหัสช่อดอกไม้แบบบีบอัด');
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const stream = new Response(copy).body?.pipeThrough(
    new DecompressionStream('deflate-raw')
  );
  if (!stream) {
    throw new Error('ไม่สามารถถอดรหัสช่อดอกไม้ได้');
  }
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

function toCompactPayload(input: SaveBouquetInput): CompactBouquetTuple {
  const safeItems = Array.isArray(input.items) ? input.items.slice(0, MAX_ITEMS) : [];
  return [
    1,
    (input.sender_name ?? '').trim().slice(0, MAX_SENDER_LEN),
    (input.recipient_name ?? '').trim().slice(0, MAX_RECIPIENT_LEN),
    (input.note_message ?? '').slice(0, MAX_NOTE_LEN),
    [input.note_style.stock, input.note_style.fastener],
    [
      input.wrap_style.material,
      input.wrap_style.innerMaterial,
      input.wrap_style.tie,
    ],
    safeItems.map((item) => [
      item.kind === 'flower' ? 'f' : item.kind === 'sticker' ? 's' : 'w',
      item.assetId,
      item.colorVariant,
      Math.round(item.x),
      Math.round(item.y),
      Math.round(item.scale * 100),
      Math.round(item.angle),
      Math.round(item.zIndex),
      Math.round(item.stemBend ?? 0),
    ]),
  ];
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function fromCompactPayload(raw: unknown): BouquetRecord | null {
  if (!Array.isArray(raw) || raw.length !== 7 || raw[0] !== 1) {
    return null;
  }

  const [
    ,
    senderName,
    recipientName,
    noteMessage,
    noteStyleTuple,
    wrapStyleTuple,
    rawItems,
  ] = raw as CompactBouquetTuple;

  if (
    typeof senderName !== 'string' ||
    typeof recipientName !== 'string' ||
    typeof noteMessage !== 'string' ||
    !Array.isArray(noteStyleTuple) ||
    noteStyleTuple.length < 2 ||
    !Array.isArray(wrapStyleTuple) ||
    wrapStyleTuple.length < 3 ||
    !Array.isArray(rawItems) ||
    rawItems.length === 0 ||
    rawItems.length > MAX_ITEMS
  ) {
    return null;
  }

  const items: BouquetItem[] = [];
  for (let i = 0; i < rawItems.length; i += 1) {
    const tuple = rawItems[i];
    if (!Array.isArray(tuple) || tuple.length < 8) {
      return null;
    }
    const [kindCode, assetId, colorVariant, x, y, scalePct, angle, zIndex, stemBend] = tuple;
    if (
      (kindCode !== 'f' && kindCode !== 's' && kindCode !== 'w') ||
      typeof assetId !== 'string' ||
      typeof colorVariant !== 'string' ||
      !isFiniteNum(x) ||
      !isFiniteNum(y) ||
      !isFiniteNum(scalePct) ||
      !isFiniteNum(angle) ||
      !isFiniteNum(zIndex)
    ) {
      return null;
    }

    items.push({
      id: `gift-item-${i}`,
      kind: kindCode === 'f' ? 'flower' : kindCode === 's' ? 'sticker' : 'washi',
      assetId,
      colorVariant,
      x,
      y,
      scale: Math.max(0.4, Math.min(2.2, scalePct / 100)),
      angle,
      zIndex,
      stemBend: isFiniteNum(stemBend) ? stemBend : 0,
      isManual: true,
    });
  }

  return {
    slug: 'gift',
    sender_name: senderName.slice(0, MAX_SENDER_LEN),
    recipient_name: recipientName.slice(0, MAX_RECIPIENT_LEN),
    note_message: noteMessage.slice(0, MAX_NOTE_LEN),
    note_style: {
      stock: noteStyleTuple[0],
      fastener: noteStyleTuple[1],
    },
    wrap_style: {
      material: wrapStyleTuple[0],
      innerMaterial: wrapStyleTuple[1],
      tie: wrapStyleTuple[2],
    },
    items,
    preview_image_url: null,
    open_count: 0,
  };
}

export async function saveBouquet(
  input: SaveBouquetInput
): Promise<SaveBouquetResult> {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error('กรุณาเพิ่มดอกไม้หรือของตกแต่งอย่างน้อย 1 ชิ้นก่อนสร้างลิงก์');
  }

  const payload = toCompactPayload(input);
  const json = JSON.stringify(payload);
  const utf8Bytes = new TextEncoder().encode(json);
  const compressed = await compressDeflateRaw(utf8Bytes);

  const token =
    compressed && compressed.length < utf8Bytes.length
      ? `z.${bytesToBase64Url(compressed)}`
      : `u.${bytesToBase64Url(utf8Bytes)}`;

  const origin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const shareUrl = `${origin}/?g=${token}`;

  return { token, shareUrl };
}

export async function fetchBouquetByToken(
  token: string
): Promise<FetchBouquetResult> {
  const clean = token.trim();
  if (!clean || clean.length > 24000) {
    return { bouquet: null, error: 'รหัสลิงก์ไม่สมบูรณ์' };
  }

  try {
    let jsonBytes: Uint8Array;
    if (clean.startsWith('z.')) {
      const compressedBytes = base64UrlToBytes(clean.slice(2));
      jsonBytes = await decompressDeflateRaw(compressedBytes);
    } else if (clean.startsWith('u.')) {
      jsonBytes = base64UrlToBytes(clean.slice(2));
    } else {
      return { bouquet: null, error: 'รูปแบบลิงก์ช่อดอกไม้ไม่ถูกต้อง' };
    }

    const jsonText = new TextDecoder().decode(jsonBytes);
    const parsed: unknown = JSON.parse(jsonText);
    const bouquet = fromCompactPayload(parsed);

    if (!bouquet) {
      return { bouquet: null, error: 'ข้อมูลช่อดอกไม้ในลิงก์เสียหายหรือไม่ครบถ้วน' };
    }

    return { bouquet };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'ไม่สามารถอ่านข้อมูลช่อดอกไม้จากลิงก์นี้ได้';
    return { bouquet: null, error: message };
  }
}
