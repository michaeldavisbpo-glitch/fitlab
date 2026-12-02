"use client";

import { products } from "@/lib/products";
import ProductCard from "./ProductCard";
import { useAllProductsStock } from "@/lib/useInventory";
import { t } from "@/lib/i18n";

export default function Bestsellers() {
  const stockMap = useAllProductsStock();
  const displayedProducts = products.filter((p) => p.isBestseller);

  return (
    <section id="bestsellers" className="pt-6 md:pt-12 pb-24 bg-white scroll-mt-20">
      {/* Heading: hidden on mobile so the grid sits right under the hero, visible on desktop */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="font-display font-black text-4xl text-gray-900 tracking-tight">{t.bestsellers.title}</h2>
          <p className="text-gray-500 mt-2">{t.bestsellers.subtitle}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {displayedProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {displayedProducts.map((product) => {
              const isSoldOut =
                Boolean(product.soldOut) ||
                (stockMap[product.id] !== undefined && stockMap[product.id] <= 0);
              return <ProductCard key={product.id} product={product} isSoldOut={isSoldOut} />;
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">{t.bestsellers.empty}</div>
        )}
      </div>
    </section>
  );
}
