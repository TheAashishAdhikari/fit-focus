/** Shared public env resolution for browser client and proxy (must stay in sync). */

export function getPublicSupabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || undefined;
}

/** Supports legacy anon key and newer publishable key from the Supabase dashboard. */
export function getPublicSupabaseKey(): string | undefined {
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return anon || publishable || undefined;
}

export function hasPublicSupabaseConfig(): boolean {
  return Boolean(getPublicSupabaseUrl() && getPublicSupabaseKey());
}
