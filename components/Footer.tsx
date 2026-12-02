import Link from "next/link";
import Image from "next/image";
import { products } from "@/lib/products";
import { SHIPPING_FEE, SITE_NAME } from "@/lib/config";
import { t, formatPrice } from "@/lib/i18n";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 mb-12">
          <div className="md:col-span-1">
            <Link href="/" className="inline-block mb-4" aria-label={SITE_NAME}>
              <Image src="/logo-mark.png" alt={SITE_NAME} width={364} height={480} className="h-20 w-auto" />
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">{t.footer.tagline}</p>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-4">{t.footer.shop}</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/#bestsellers" className="text-gray-500 hover:text-brand text-sm transition-colors">
                  {t.footer.allProducts}
                </Link>
              </li>
              {products.map((p) => (
                <li key={p.id}>
                  <Link href={`/product/${p.id}`} className="text-gray-500 hover:text-brand text-sm transition-colors">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-4">{t.footer.info}</h4>
            <ul className="space-y-3 text-gray-500 text-sm">
              <li>{t.footer.codInfo}</li>
              <li>{t.footer.shippingInfo(formatPrice(SHIPPING_FEE))}</li>
              <li>{t.footer.returns}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} {SITE_NAME}. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
