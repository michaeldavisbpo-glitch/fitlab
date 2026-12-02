"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { products } from "@/lib/products";

interface RecentOrder {
  firstName: string;
  city: string;
  product: string;
  createdAt: string;
}

const INTERVAL_MS = 12000;
const VISIBLE_MS = 5000;
const FIRST_DELAY_MS = 6000;
const DISMISS_KEY = "fitlab-recent-orders-dismissed";

export default function RecentOrdersToast() {
  const pathname = usePathname();
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [current, setCurrent] = useState<(RecentOrder & { minutesAgo: number }) | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const indexRef = useRef(0);

  const hidden = dismissed || pathname?.startsWith("/checkout");

  useEffect(() => {
    // Dismissed earlier in this session: don't fetch, so nothing is ever shown.
    if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
    let cancelled = false;
    fetch("/api/recent-orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders?: RecentOrder[] }) => {
        if (!cancelled && Array.isArray(d.orders)) setOrders(d.orders);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (hidden || orders.length === 0) return;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const showNext = () => {
      const order = orders[indexRef.current % orders.length];
      indexRef.current += 1;
      setCurrent({ ...order, minutesAgo: (Date.now() - new Date(order.createdAt).getTime()) / 60000 });
      hideTimer = setTimeout(() => setCurrent(null), VISIBLE_MS);
    };

    const first = setTimeout(showNext, FIRST_DELAY_MS);
    const interval = setInterval(showNext, INTERVAL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [orders, hidden]);

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
    setCurrent(null);
  };

  const image = current ? products.find((p) => p.name === current.product)?.images[0] : undefined;

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)] sm:max-w-sm pointer-events-none">
      <AnimatePresence>
        {current && !hidden && (
          <motion.div
            key={`${current.createdAt}-${current.firstName}`}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            role="status"
            className="pointer-events-auto flex items-center gap-3 bg-white rounded-2xl shadow-xl border border-gray-100 p-3 pe-9 relative"
          >
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-brand-soft flex-shrink-0 flex items-center justify-center text-brand">
              {image ? (
                <Image src={image} alt="" width={96} height={96} className="w-full h-full object-cover" />
              ) : (
                <ShoppingBag className="w-5 h-5" />
              )}
            </div>
            <div className="text-sm leading-snug">
              <p className="text-gray-900">
                <span className="font-bold">{current.firstName}</span> {t.recentOrders.from} {current.city}{" "}
                {t.recentOrders.bought} <span className="font-bold">{current.product}</span>
              </p>
              <p className="text-xs text-gray-400 mt-0.5">· {t.timeAgo(current.minutesAgo)}</p>
            </div>
            <button
              onClick={dismiss}
              aria-label={t.recentOrders.dismiss}
              className="absolute top-2 end-2 p-1 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
