import { nanoid } from 'nanoid';
import type { BouquetRecord } from '../types/bouquet';
import { supabase } from './supabase';

const BUCKET_NAME = 'bouquet-cards';
const LOCAL_STORAGE_PREFIX = 'chor-kradat:bouquet:';
const SLUG_REGEX = /^[A-Za-z0-9_-]{8,12}$/;
const MAX_PNG_BYTES = 2 * 1024 * 1024;
const MAX_ITEMS = 60;
const MAX_SENDER_LEN = 60;
const MAX_RECIPIENT_LEN = 60;
const MAX_NOTE_LEN = 500;
const MAX_PREVIEW_URL_LEN = 500;

export type SaveBouquetInput = Omit<
  BouquetRecord,
  'id' | 'slug' | 'open_count' | 'created_at' | 'preview_image_url'
>;

export interface SaveBouquetResult {
  slug: string;
  previewImageUrl: string | null;
  persistedTo: 'supabase' | 'local';
  warning?: string;
}

export interface FetchBouquetResult {
  bouquet: BouquetRecord | null;
  source: 'supabase' | 'local' | 'not_found';
  error?: string;
}

function getLocalStorageKey(slug: string): string {
  return `${LOCAL_STORAGE_PREFIX}${slug}`;
}

function sanitizeInput(input: SaveBouquetInput): SaveBouquetInput {
  return {
    sender_name: (input.sender_name ?? '').trim().slice(0, MAX_SENDER_LEN),
    recipient_name: (input.recipient_name ?? '').trim().slice(0, MAX_RECIPIENT_LEN),
    note_message: (input.note_message ?? '').slice(0, MAX_NOTE_LEN),
    note_style: {
      stock: input.note_style.stock,
      fastener: input.note_style.fastener,
    },
    wrap_style: {
      material: input.wrap_style.material,
      innerMaterial: input.wrap_style.innerMaterial,
      tie: input.wrap_style.tie,
    },
    items: Array.isArray(input.items) ? input.items.slice(0, MAX_ITEMS) : [],
  };
}

function saveLocalBouquet(record: BouquetRecord): boolean {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return false;
  }
  try {
    window.localStorage.setItem(getLocalStorageKey(record.slug), JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

function readLocalBouquet(slug: string): BouquetRecord | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(getLocalStorageKey(slug));
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      'slug' in parsed &&
      typeof parsed.slug === 'string' &&
      'items' in parsed &&
      Array.isArray(parsed.items)
    ) {
      return parsed as BouquetRecord;
    }
    return null;
  } catch {
    return null;
  }
}

async function uploadPostcardPng(
  slug: string,
  pngBlob: Blob
): Promise<{ url: string | null; warning?: string }> {
  if (!supabase || pngBlob.size === 0) {
    return { url: null };
  }
  if (pngBlob.size > MAX_PNG_BYTES) {
    return {
      url: null,
      warning: 'ขนาดภาพการ์ดเกิน 2 MB จึงไม่ได้อัปโหลดภาพตัวอย่าง',
    };
  }

  const filePath = `${slug}.png`;
  try {
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, pngBlob, {
        contentType: 'image/png',
        upsert: false,
      });

    if (uploadError) {
      return {
        url: null,
        warning: `อัปโหลดภาพการ์ดไม่สำเร็จ: ${uploadError.message}`,
      };
    }

    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
    const publicUrl =
      data?.publicUrl && data.publicUrl.length <= MAX_PREVIEW_URL_LEN
        ? data.publicUrl
        : null;

    return { url: publicUrl };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'ไม่ทราบสาเหตุ';
    return {
      url: null,
      warning: `อัปโหลดภาพการ์ดไม่สำเร็จ: ${message}`,
    };
  }
}

export async function saveBouquet(
  input: SaveBouquetInput,
  pngBlob?: Blob | null
): Promise<SaveBouquetResult> {
  const sanitized = sanitizeInput(input);
  const nowIso = new Date().toISOString();

  if (sanitized.items.length === 0) {
    const slug = nanoid(10);
    saveLocalBouquet({
      slug,
      ...sanitized,
      preview_image_url: null,
      open_count: 0,
      created_at: nowIso,
    });
    return {
      slug,
      previewImageUrl: null,
      persistedTo: 'local',
      warning: 'ต้องมีดอกไม้หรือของตกแต่งอย่างน้อย 1 ชิ้นก่อนบันทึกลงคลาวด์',
    };
  }

  if (!supabase) {
    const slug = nanoid(10);
    saveLocalBouquet({
      slug,
      ...sanitized,
      preview_image_url: null,
      open_count: 0,
      created_at: nowIso,
    });
    return {
      slug,
      previewImageUrl: null,
      persistedTo: 'local',
      warning: 'ยังไม่ได้ตั้งค่า Supabase จึงบันทึกช่อดอกไม้ไว้ในเบราว์เซอร์นี้ชั่วคราว',
    };
  }

  let lastErrorMessage = 'ไม่สามารถบันทึกช่อดอกไม้ลงฐานข้อมูลได้';
  let fallbackSlug = nanoid(10);

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const slug = attempt === 0 ? fallbackSlug : nanoid(10);
    fallbackSlug = slug;

    let previewImageUrl: string | null = null;
    let uploadWarning: string | undefined;

    if (pngBlob) {
      const uploadResult = await uploadPostcardPng(slug, pngBlob);
      previewImageUrl = uploadResult.url;
      uploadWarning = uploadResult.warning;
    }

    try {
      const { error: insertError } = await supabase.from('bouquets').insert({
        slug,
        sender_name: sanitized.sender_name,
        recipient_name: sanitized.recipient_name,
        note_message: sanitized.note_message,
        note_style: sanitized.note_style,
        wrap_style: sanitized.wrap_style,
        items: sanitized.items,
        preview_image_url: previewImageUrl,
        open_count: 0,
      });

      if (!insertError) {
        saveLocalBouquet({
          slug,
          ...sanitized,
          preview_image_url: previewImageUrl,
          open_count: 0,
          created_at: nowIso,
        });
        return {
          slug,
          previewImageUrl,
          persistedTo: 'supabase',
          ...(uploadWarning ? { warning: uploadWarning } : {}),
        };
      }

      lastErrorMessage = insertError.message;

      if (insertError.code === '23505' && attempt === 0) {
        continue;
      }
      break;
    } catch (err) {
      lastErrorMessage = err instanceof Error ? err.message : lastErrorMessage;
      break;
    }
  }

  saveLocalBouquet({
    slug: fallbackSlug,
    ...sanitized,
    preview_image_url: null,
    open_count: 0,
    created_at: nowIso,
  });

  return {
    slug: fallbackSlug,
    previewImageUrl: null,
    persistedTo: 'local',
    warning: `บันทึกบนคลาวด์ไม่สำเร็จ (${lastErrorMessage}) จึงบันทึกสำรองไว้ในเครื่องนี้แทน`,
  };
}

export async function fetchBouquetBySlug(slug: string): Promise<FetchBouquetResult> {
  const cleanSlug = slug.trim();
  if (!SLUG_REGEX.test(cleanSlug)) {
    return { bouquet: null, source: 'not_found' };
  }

  let supabaseErrorMessage: string | undefined;

  if (supabase) {
    try {
      const { data, error } = await supabase.rpc('get_bouquet_by_slug', {
        p_slug: cleanSlug,
      });

      if (!error) {
        const row = Array.isArray(data) ? data[0] : data;
        if (row && typeof row === 'object' && 'slug' in row) {
          return {
            bouquet: row as BouquetRecord,
            source: 'supabase',
          };
        }
      } else {
        supabaseErrorMessage = error.message;
      }
    } catch (err) {
      supabaseErrorMessage =
        err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อ Supabase ได้';
    }
  }

  const localBouquet = readLocalBouquet(cleanSlug);
  if (localBouquet) {
    const updatedLocal: BouquetRecord = {
      ...localBouquet,
      open_count: (localBouquet.open_count ?? 0) + 1,
    };
    saveLocalBouquet(updatedLocal);
    return {
      bouquet: updatedLocal,
      source: 'local',
    };
  }

  return {
    bouquet: null,
    source: 'not_found',
    ...(supabaseErrorMessage ? { error: supabaseErrorMessage } : {}),
  };
}
