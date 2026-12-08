/* Supabase client for Ashabul Jannah.
 * Isi SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY dengan nilai dari Dashboard.
 * HANYA gunakan Publishable/anon key di browser. Jangan pernah gunakan Secret/Service Role key.
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export const SUPABASE_URL = 'https://pftncrualmdqkygghksl.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_SVyB1PqNtgBEgJSbegu-Hw_NTtE7kka';

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith('https://') &&
  !SUPABASE_URL.includes('ISI_') &&
  SUPABASE_PUBLISHABLE_KEY.length > 20 &&
  !SUPABASE_PUBLISHABLE_KEY.includes('ISI_');

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    })
  : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi. Isi Project URL dan Publishable Key di js/supabase-client.js.');
  }
  return supabase;
}

export async function getAdminUser() {
  const client = requireSupabase();
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return null;
  const { data, error } = await client.from('admin_users').select('user_id,email').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  return data ? user : null;
}
