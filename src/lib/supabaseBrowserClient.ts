import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// One shared browser client: several components use auth, and separate
// instances would race each other over the stored session and URL callbacks.
let client: SupabaseClient | null = null;

export function getSupabaseBrowserClient() {
  if (client) return client;

  // IMPORTANT: In Next.js client bundles, env vars are only inlined when referenced directly.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL. Set it in .env (or .env.local) and restart the dev server.",
    );
  }
  if (!anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_ANON_KEY. Set it in .env (or .env.local) and restart the dev server.",
    );
  }

  client = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return client;
}
