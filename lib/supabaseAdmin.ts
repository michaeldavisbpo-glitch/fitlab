// Server-only: uses the service role key. Never import this from a client component.
import { createClient, SupabaseClient } from "@supabase/supabase-js";

let adminClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
  if (adminClient) return adminClient;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) {
    console.warn("SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing.");
    return null;
  }
  adminClient = createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
  return adminClient;
}

/** Tiny per-instance TTL cache for server routes. */
export function ttlCache<T>(ttlMs: number, load: () => Promise<T>) {
  let value: T | undefined;
  let expires = 0;
  let pending: Promise<T> | null = null;
  return async (): Promise<T> => {
    if (value !== undefined && Date.now() < expires) return value;
    if (!pending) {
      pending = load()
        .then((v) => {
          value = v;
          expires = Date.now() + ttlMs;
          return v;
        })
        .finally(() => {
          pending = null;
        });
    }
    return pending;
  };
}
