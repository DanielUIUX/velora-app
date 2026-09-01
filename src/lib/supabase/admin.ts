import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

  if (!url) {
    throw new Error("Lipsește NEXT_PUBLIC_SUPABASE_URL din mediul serverului.");
  }

  if (!serviceKey) {
    throw new Error(
      "Lipsește SUPABASE_SERVICE_ROLE_KEY (sau SUPABASE_SECRET_KEY) din mediul serverului."
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
