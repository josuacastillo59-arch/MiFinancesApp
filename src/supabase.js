const SUPABASE_URL = "https://wrlonbydtjewmsurjjmh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_k_FNnJpxeNRP4jXlKTGYog_kifRPCR3";

let clientPromise;

export function getSupabase() {
  if (!clientPromise) {
    clientPromise = import("https://esm.sh/@supabase/supabase-js@2").then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    }));
  }
  return clientPromise;
}
