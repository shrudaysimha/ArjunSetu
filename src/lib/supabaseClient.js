import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only initialize Supabase once Member 2's real URL is pasted in .env
export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  supabaseUrl.startsWith('http') &&
  Boolean(supabaseAnonKey) &&
  supabaseAnonKey !== 'paste_member_2_anon_key_here';

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;