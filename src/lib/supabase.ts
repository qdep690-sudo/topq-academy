import { createClient } from '@supabase/supabase-js';

// Credentials come only from .env (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
// No hardcoded fallbacks, so the app can never silently connect to another project.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase config: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env, then restart the dev server.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
