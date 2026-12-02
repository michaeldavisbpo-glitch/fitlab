import { NextResponse } from "next/server";
import { getSupabaseAdmin, ttlCache } from "@/lib/supabaseAdmin";

const CACHE_SECONDS = 60;
const WINDOW_DAYS = 30;
const LIMIT = 20;
const MIN_ORDERS = 3;

export interface RecentOrder {
  firstName: string;
  city: string;
  product: string;
  createdAt: string;
}

// Only these four fields ever leave the server. No phone, address or email.
const loadRecentOrders = ttlCache<RecentOrder[]>(CACHE_SECONDS * 1000, async () => {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("orders")
    .select("customer_name, city, product_name, created_at")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(LIMIT);

  if (error) {
    console.error("recent-orders query failed:", error.message);
    return [];
  }

  const rows: RecentOrder[] = (data || [])
    .map((row) => ({
      firstName: String(row.customer_name || "").trim().split(/\s+/)[0] || "",
      city: String(row.city || "").trim(),
      product: String(row.product_name || "").trim(),
      createdAt: String(row.created_at),
    }))
    .filter((r) => r.firstName && r.city && r.product);

  return rows.length >= MIN_ORDERS ? rows : [];
});

export async function GET() {
  let orders: RecentOrder[] = [];
  try {
    orders = await loadRecentOrders();
  } catch (err) {
    console.error("recent-orders failed:", err);
  }
  return NextResponse.json(
    { orders },
    { headers: { "Cache-Control": `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=${CACHE_SECONDS}` } }
  );
}
