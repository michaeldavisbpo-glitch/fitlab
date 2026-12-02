import Image from "next/image";
import { t } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/config";

export default function BrandStory() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2">
            <h2 className="font-display font-black text-4xl text-gray-900 tracking-tight mb-6">{t.brandStory.title}</h2>
            <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
              <p>{t.brandStory.p1}</p>
              <p>{t.brandStory.p2}</p>
            </div>
          </div>

          <div className="lg:w-1/2 w-full relative">
            <div className="aspect-[4/5] relative rounded-2xl overflow-hidden shadow-2xl">
              <Image src="/bck2.png" alt={SITE_NAME} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
            {/* Decorative element */}
            <div className="absolute -bottom-6 -start-6 w-48 h-48 bg-brand rounded-full -z-10 blur-3xl opacity-20"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
