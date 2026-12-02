import Link from "next/link";
import Image from "next/image";
import { Product } from "@/lib/products";
import { t, formatPrice } from "@/lib/i18n";

interface ProductCardProps {
  product: Product;
  isSoldOut?: boolean;
}

export default function ProductCard({ product, isSoldOut }: ProductCardProps) {
  const effectiveSoldOut = isSoldOut !== undefined ? isSoldOut : Boolean(product.soldOut);

  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative aspect-square bg-gray-100 rounded-2xl overflow-hidden mb-4">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 1024px) 50vw, 25vw"
        />

        <div className="absolute top-3 start-3 md:top-4 md:start-4 flex flex-col gap-2">
          {effectiveSoldOut && (
            <span className="bg-black text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
              {t.card.soldOut}
            </span>
          )}
        </div>
      </div>

      <h3 className="font-bold text-gray-900 text-sm md:text-lg mb-1 leading-snug">{product.name}</h3>
      {product.bullets[0] && (
        <p className="text-gray-500 text-xs md:text-sm mb-1.5 line-clamp-1">{product.bullets[0]}</p>
      )}
      <p className="font-semibold text-gray-900 text-sm md:text-base flex flex-wrap items-baseline gap-x-2">
        <span className="text-brand">{formatPrice(product.price)}</span>
        {product.originalPrice && (
          <span className="text-gray-400 line-through text-xs md:text-sm font-medium">
            {formatPrice(product.originalPrice)}
          </span>
        )}
      </p>
    </Link>
  );
}
