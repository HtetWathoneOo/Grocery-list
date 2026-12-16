import { createClient } from '@supabase/supabase-js';
import supabaseConfig from '../supabase-config.json';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  supabaseConfig.url;

const supabasePublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  supabaseConfig.publishableKey;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Supabase configuration is missing.');
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
