import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function readEnvString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidSupabaseUrl(url: string): boolean {
  if (!url || url.includes('your-project-ref')) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidSupabaseKey(key: string): boolean {
  if (!key || key.includes('your_key_here') || key.includes('your-anon-key')) {
    return false;
  }
  return key.length > 0;
}

const supabaseUrl = readEnvString(import.meta.env.VITE_SUPABASE_URL);
const supabaseKey =
  readEnvString(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  readEnvString(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const isSupabaseConfigured: boolean =
  isValidSupabaseUrl(supabaseUrl) && isValidSupabaseKey(supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  : null;
