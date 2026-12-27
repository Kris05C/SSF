export function getSupabaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return url && url.startsWith("https://") ? url : null;
}

export function getSupabaseAnonKey(): string | null {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim();
  return key && key.length > 20 ? key : null;
}

export function getSupabaseServiceRoleKey(): string | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return key && key.length > 20 ? key : null;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}

const BACKOFF_MS = 60_000;
let supabaseUnavailableUntil = 0;

export function isSupabaseBackoffActive(): boolean {
  return Date.now() < supabaseUnavailableUntil;
}

export function markSupabaseUnavailableTemporarily(): void {
  supabaseUnavailableUntil = Date.now() + BACKOFF_MS;
}

export function clearSupabaseBackoff(): void {
  supabaseUnavailableUntil = 0;
}
