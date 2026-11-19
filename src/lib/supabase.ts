import type { SupabaseClient } from '@supabase/supabase-js';

// Credentials come only from .env (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
// No hardcoded fallbacks, so the app can never silently connect to another project.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let clientPromise: Promise<SupabaseClient> | null = null;

/**
 * Lazily loads the Supabase SDK (~110 kB gzipped) the first time any feature
 * needs it, so it stays off the critical path of the first page load.
 * Always the same client instance.
 */
export function getSupabase(): Promise<SupabaseClient> {
  if (!clientPromise) {
    if (!supabaseUrl || !supabaseAnonKey) {
      return Promise.reject(
        new Error(
          'Missing Supabase config: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env, then restart the dev server.'
        )
      );
    }
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(supabaseUrl, supabaseAnonKey)
    );
  }
  return clientPromise;
}
