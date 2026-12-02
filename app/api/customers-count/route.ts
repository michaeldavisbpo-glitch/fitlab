import { NextResponse } from "next/server";
import { getSupabaseAdmin, ttlCache } from "@/lib/supabaseAdmin";
import { CUSTOMERS_BASE } from "@/lib/config";

const CACHE_SECONDS = 60;

// N = rows in the orders table + CUSTOMERS_BASE (lib/config.ts).
// Returns null when the orders count can't be read, so the UI shows nothing instead of a made-up number.
const loadCount = ttlCache<number | null>(CACHE_SECONDS * 1000, async () => {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;
  const { count, error } = await supabase.from("orders").select("*", { count: "exact", head: true });
  if (error || count === null) {
    console.error("customers-count query failed:", error?.message);
    return null;
  }
  return count + CUSTOMERS_BASE;
});

export async function GET() {
  let count: number | null = null;
  try {
    count = await loadCount();
  } catch (err) {
    console.error("customers-count failed:", err);
  }
  return NextResponse.json(
    { count },
    { headers: { "Cache-Control": `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=${CACHE_SECONDS}` } }
  );
}
