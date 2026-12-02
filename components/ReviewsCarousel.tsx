"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { t, IS_RTL } from "@/lib/i18n";

const SPEED_PX_PER_SEC = 40;
const TOUCH_RESUME_MS = 1500;
const ARROW_RESUME_MS = 700;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getReduced = () => window.matchMedia(REDUCED_QUERY).matches;
const getReducedServer = () => false;

type PlayPref = "auto" | "play" | "pause";

export default function ReviewsCarousel({ images }: { images: string[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedServer);
  const [playPref, setPlayPref] = useState<PlayPref>("auto");
  const [lightbox, setLightbox] = useState<number | null>(null);

  // "auto" means: play unless the user prefers reduced motion.
  const isPlaying = playPref === "play" || (playPref === "auto" && !reduced);

  // Everything the animation loop reads lives in refs.
  const posRef = useRef(0); // distance scrolled from the start edge, always >= 0
  const hoverRef = useRef(false);
  const touchRef = useRef(false);
  const holdUntilRef = useRef(0);
  const playingRef = useRef(isPlaying);
  const lightboxOpenRef = useRef(false);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    lightboxOpenRef.current = lightbox !== null;
  }, [lightbox]);

  /** +1 when scrollLeft grows toward the end (LTR), -1 in RTL (scrollLeft goes negative). */
  const dirSign = useCallback(() => {
    const el = trackRef.current;
    return el && getComputedStyle(el).direction === "rtl" ? -1 : 1;
  }, []);

  /** Width of one full copy of the list: distance between item 0 and its duplicate. */
  const loopWidth = useCallback(() => {
    const el = trackRef.current;
    if (!el) return 0;
    const items = el.querySelectorAll<HTMLElement>("[data-review-item]");
    if (items.length < images.length * 2) return 0;
    return Math.abs(items[images.length].offsetLeft - items[0].offsetLeft);
  }, [images.length]);

  const stepWidth = useCallback(() => {
    const el = trackRef.current;
    const first = el?.querySelector<HTMLElement>("[data-review-item]");
    if (!el || !first) return 300;
    const gap = parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    return first.offsetWidth + gap;
  }, []);

  const isAutoScrolling = () =>
    playingRef.current &&
    !hoverRef.current &&
    !touchRef.current &&
    !lightboxOpenRef.current &&
    performance.now() >= holdUntilRef.current;

  // Animation loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const el = trackRef.current;
      if (el && isAutoScrolling()) {
        const loop = loopWidth();
        if (loop > 0) {
          posRef.current += SPEED_PX_PER_SEC * dt;
          if (posRef.current >= loop) posRef.current -= loop;
          el.scrollLeft = dirSign() * posRef.current;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dirSign, loopWidth]);

  // Manual scrolling (swipe, arrows, trackpad): keep our position in sync and wrap at the ends.
  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || isAutoScrolling()) return;
    const loop = loopWidth();
    let pos = Math.abs(el.scrollLeft);
    // Only wrap at the physical edges, so a swipe can keep going in either direction
    // and an in-flight smooth scroll (arrows) is not interrupted mid-way.
    const maxPos = el.scrollWidth - el.clientWidth;
    if (loop > 0 && pos >= maxPos - 1) {
      pos -= loop;
      el.scrollLeft = dirSign() * pos;
    } else if (loop > 0 && pos <= 0) {
      pos += loop;
      el.scrollLeft = dirSign() * pos;
    }
    posRef.current = pos;
  };

  const go = (delta: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    holdUntilRef.current = performance.now() + ARROW_RESUME_MS;
    const loop = loopWidth();
    const step = stepWidth();
    let pos = Math.abs(el.scrollLeft);
    // Jump to the equivalent spot in the other copy so we never hit an edge.
    if (loop > 0 && delta === -1 && pos - step < 0) pos += loop;
    if (loop > 0 && delta === 1 && pos + step > loop * 2 - el.clientWidth) pos -= loop;
    el.scrollLeft = dirSign() * pos;
    posRef.current = pos;
    el.scrollBy({ left: dirSign() * delta * step, behavior: reduced ? "auto" : "smooth" });
  };

  const onTouchStart = () => {
    clearTimeout(touchTimerRef.current);
    touchRef.current = true;
  };
  const onTouchEnd = () => {
    clearTimeout(touchTimerRef.current);
    touchTimerRef.current = setTimeout(() => {
      const el = trackRef.current;
      if (el) posRef.current = Math.abs(el.scrollLeft);
      touchRef.current = false;
    }, TOUCH_RESUME_MS);
  };

  useEffect(() => () => clearTimeout(touchTimerRef.current), []);

  // Lightbox
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const lightboxStep = useCallback(
    (delta: 1 | -1) => setLightbox((i) => (i === null ? i : (i + delta + images.length) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      // In RTL the "next" image is to the left.
      if (e.key === "ArrowLeft") lightboxStep(IS_RTL ? 1 : -1);
      if (e.key === "ArrowRight") lightboxStep(IS_RTL ? -1 : 1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, closeLightbox, lightboxStep]);

  const lbTouchX = useRef(0);

  const PrevIcon = IS_RTL ? ChevronRight : ChevronLeft;
  const NextIcon = IS_RTL ? ChevronLeft : ChevronRight;
  const loopItems = [...images, ...images];

  return (
    <div>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onMouseEnter={() => (hoverRef.current = true)}
        onMouseLeave={() => {
          const el = trackRef.current;
          if (el) posRef.current = Math.abs(el.scrollLeft);
          hoverRef.current = false;
        }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        className="flex gap-4 md:gap-6 overflow-x-auto hide-scrollbar px-4 sm:px-6 lg:px-8 pb-2 overscroll-x-contain"
      >
        {loopItems.map((src, i) => {
          const isCopy = i >= images.length;
          const index = i % images.length;
          return (
            <button
              key={`${src}-${i}`}
              type="button"
              data-review-item
              aria-hidden={isCopy || undefined}
              tabIndex={isCopy ? -1 : 0}
              onClick={() => setLightbox(index)}
              aria-label={t.reviews.open(index + 1)}
              className="relative flex-shrink-0 w-[250px] h-[210px] md:w-[340px] md:h-[280px] rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 shadow-sm cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Image src={src} alt="" fill sizes="(max-width: 768px) 250px, 340px" className="object-contain p-2" />
            </button>
          );
        })}
      </div>

      {/* Controls: in RTL the flex row starts at the right, so "previous" sits on the right. */}
      <div className="flex items-center justify-center gap-3 mt-5">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={t.reviews.prev}
          className="w-11 h-11 rounded-full bg-white border border-gray-200 text-gray-900 hover:border-brand hover:text-brand flex items-center justify-center transition-colors"
        >
          <PrevIcon className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setPlayPref(isPlaying ? "pause" : "play")}
          aria-label={isPlaying ? t.reviews.pause : t.reviews.play}
          aria-pressed={!isPlaying}
          className="w-11 h-11 rounded-full bg-brand text-white hover:bg-brand-hover flex items-center justify-center transition-colors"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={t.reviews.next}
          className="w-11 h-11 rounded-full bg-white border border-gray-200 text-gray-900 hover:border-brand hover:text-brand flex items-center justify-center transition-colors"
        >
          <NextIcon className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={t.reviews.title}
            className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center"
            onClick={closeLightbox}
            onTouchStart={(e) => (lbTouchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - lbTouchX.current;
              if (Math.abs(dx) < 50) return;
              // LTR: swipe left = next. RTL: swipe right = next.
              const next = IS_RTL ? dx > 0 : dx < 0;
              lightboxStep(next ? 1 : -1);
            }}
          >
            <div className="relative w-[92vw] h-[78vh] md:w-[80vw] md:h-[85vh]" onClick={(e) => e.stopPropagation()}>
              <Image
                key={images[lightbox]}
                src={images[lightbox]}
                alt=""
                fill
                sizes="(max-width: 768px) 92vw, 80vw"
                quality={90}
                className="object-contain"
              />
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeLightbox();
              }}
              aria-label={t.reviews.close}
              className="absolute top-4 end-4 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            >
              <X className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                lightboxStep(-1);
              }}
              aria-label={t.reviews.prev}
              className="absolute start-2 md:start-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            >
              <PrevIcon className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                lightboxStep(1);
              }}
              aria-label={t.reviews.next}
              className="absolute end-2 md:end-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            >
              <NextIcon className="w-6 h-6" />
            </button>
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-sm tabular-nums">
              {t.reviews.counter(lightbox + 1, images.length)}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
