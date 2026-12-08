import { createBrowserClient } from '@supabase/ssr';

let client;

/**
 * Browser Supabase client (singleton). Uses only the public anon key; everything
 * it can do is limited by Row-Level Security in supabase/schema.sql.
 */
export function getSupabaseBrowserClient() {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }

  client = createBrowserClient(url, anonKey);
  return client;
}
