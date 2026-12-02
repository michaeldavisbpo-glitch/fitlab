import { AlertTriangle, Droplets, Flame, Footprints, Moon, Pill, Salad, type LucideIcon } from "lucide-react";
import Collapsible from "./Collapsible";
import { t } from "@/lib/i18n";

const ICONS: Record<string, LucideIcon> = {
  flame: Flame,
  salad: Salad,
  droplets: Droplets,
  moon: Moon,
  footprints: Footprints,
  pill: Pill,
};

export default function WellnessGuide() {
  return (
    <section id="wellness" className="py-20 md:py-24 bg-gray-50 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 md:mb-12">
          <h2 className="font-display font-black text-3xl md:text-4xl text-gray-900 tracking-tight">{t.wellness.title}</h2>
          <p className="text-gray-500 mt-2">{t.wellness.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {t.wellness.cards.map((card) => {
            const Icon = ICONS[card.icon] ?? Pill;
            return (
              <div key={card.title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="w-12 h-12 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2">{card.title}</h3>
                <p className="text-gray-600 leading-relaxed">{card.body}</p>
              </div>
            );
          })}
        </div>

        <div className="max-w-3xl mx-auto mt-16">
          <h3 className="font-display font-black text-2xl md:text-3xl text-gray-900 text-center mb-6">{t.wellness.faqTitle}</h3>
          <div className="bg-white rounded-2xl border border-gray-100 px-5 md:px-6">
            {t.wellness.faq.map((item) => (
              <Collapsible key={item.q} title={item.q}>
                <p>{item.a}</p>
              </Collapsible>
            ))}
          </div>

          <div className="mt-8 flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-900 text-sm leading-relaxed">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>{t.wellness.disclaimer}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
