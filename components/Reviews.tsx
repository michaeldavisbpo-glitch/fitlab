import fs from "fs";
import path from "path";
import ReviewsCarousel from "./ReviewsCarousel";
import { t } from "@/lib/i18n";

const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;

/**
 * Lists every image in public/reviews (jpg, jpeg, png, webp; any case), sorted by filename.
 * Runs on the server when the page is rendered/built, so new screenshots dropped into the folder
 * show up on the next dev reload or deploy without code changes.
 */
function getReviewImages(): string[] {
  const dir = path.join(process.cwd(), "public", "reviews");
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir);
  } catch {
    return [];
  }
  return files
    .filter((f) => IMAGE_EXT.test(f) && !f.startsWith("."))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    // Encode each name so spaces and Arabic characters form a valid URL path.
    .map((f) => `/reviews/${encodeURIComponent(f)}`);
}

export default function Reviews() {
  const images = getReviewImages();
  if (images.length === 0) return null;

  return (
    <section id="reviews" className="pt-10 pb-6 md:pt-14 md:pb-8 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 md:mb-8">
        <h2 className="font-display font-black text-3xl md:text-4xl text-gray-900 tracking-tight">{t.reviews.title}</h2>
        <p className="text-gray-500 mt-2">{t.reviews.subtitle}</p>
      </div>
      <ReviewsCarousel images={images} />
    </section>
  );
}
