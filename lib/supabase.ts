import { getSupabaseConfig } from "@/utils/supabase/config";
import { createClient } from "@/utils/supabase/client";

export function isSupabaseConfigured() {
  return getSupabaseConfig() !== null;
}

export function getSupabaseClient() {
  return createClient();
}
