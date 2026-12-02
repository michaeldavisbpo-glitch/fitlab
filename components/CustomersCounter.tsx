"use client";

import { useEffect, useRef, useState } from "react";
import { Users } from "lucide-react";
import { t } from "@/lib/i18n";

const DURATION_MS = 1800;

export default function CustomersCounter() {
  const [target, setTarget] = useState<number | null>(null);
  const [display, setDisplay] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/customers-count")
      .then((r) => (r.ok ? r.json() : { count: null }))
      .then((d: { count: number | null }) => {
        if (!cancelled && typeof d.count === "number" && d.count > 0) setTarget(d.count);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (target === null || !sectionRef.current) return;
    const el = sectionRef.current;
    let raf = 0;

    const run = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDisplay(target);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / DURATION_MS);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(Math.round(target * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target]);

  // Nothing to show until there is a real number.
  if (target === null) return null;

  return (
    <section ref={sectionRef} className="bg-brand-soft py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center gap-3">
        <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-brand shadow-sm">
          <Users className="w-7 h-7" />
        </div>
        <p className="font-display font-black text-4xl md:text-5xl text-gray-900">
          <bdi dir="ltr" className="text-brand tabular-nums">+{display.toLocaleString("en-US")}</bdi>{" "}
          {t.customers.label}
        </p>
        <p className="text-gray-500">{t.customers.sub}</p>
      </div>
    </section>
  );
}
