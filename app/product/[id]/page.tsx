"use client";

import { products, INVENTORY_SIZE } from "@/lib/products";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, RefreshCw, Truck, Wallet } from "lucide-react";
import ProductGallery from "@/components/ProductGallery";
import ReturnsModal from "@/components/ReturnsModal";
import Collapsible from "@/components/Collapsible";
import { getSupabaseClient, supabase } from "@/lib/supabaseClient";
import { SHIPPING_FEE } from "@/lib/config";
import { t, formatPrice, IS_RTL } from "@/lib/i18n";

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2">
          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand flex-shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const product = products.find((p) => p.id === id);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isReturnsModalOpen, setIsReturnsModalOpen] = useState(false);
  const [stock, setStock] = useState<number | null>(null);

  const productId = product?.id;

  useEffect(() => {
    if (!product) return;
    window.ttq?.track("ViewContent", {
      content_type: "product",
      content_id: product.id,
      content_name: product.name,
      value: Number(product.price),
      currency: "EGP",
      contents: [
        {
          content_id: product.id,
          content_name: product.name,
          content_type: "product",
          quantity: 1,
          price: Number(product.price),
        },
      ],
    });
  }, [product]);

  useEffect(() => {
    if (!productId) return;
    async function fetchStock() {
      try {
        const client = getSupabaseClient() || supabase;
        if (!client) return;

        const { data, error } = await client
          .from("inventory")
          .select("stock")
          .eq("product_id", productId)
          .eq("size", INVENTORY_SIZE)
          .maybeSingle();

        if (error) {
          console.error("Error fetching inventory stock from Supabase:", error.message || error);
          return;
        }
        if (data) setStock(data.stock);
      } catch (err: unknown) {
        console.error("Exception fetching inventory stock from Supabase:", err);
      }
    }

    fetchStock();
  }, [productId]);

  if (!product) {
    notFound();
  }

  const isProductSoldOut = Boolean(product.soldOut) || (stock !== null && stock <= 0);

  const handleBuyNow = () => {
    if (isProductSoldOut) {
      alert(t.product.soldOutAlert);
      return;
    }

    window.ttq?.track("AddToCart", {
      content_type: "product",
      content_id: product.id,
      content_name: product.name,
      value: Number(product.price),
      currency: "EGP",
      contents: [
        {
          content_id: product.id,
          content_name: product.name,
          content_type: "product",
          quantity: 1,
          price: Number(product.price),
        },
      ],
    });

    router.push(`/checkout?${new URLSearchParams({ productId: product.id }).toString()}`);
  };

  const BackIcon = IS_RTL ? ArrowRight : ArrowLeft;

  return (
    <div className="bg-white min-h-screen pt-8 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-brand mb-8 transition-colors">
          <BackIcon className="w-4 h-4" />
          {t.product.back}
        </Link>

        <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">
          {/* Image Gallery */}
          <motion.div
            initial={{ opacity: 0, x: IS_RTL ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:w-1/2"
          >
            <ProductGallery
              images={product.images}
              name={product.name}
              activeImageIndex={selectedImageIndex}
              onActiveIndexChange={setSelectedImageIndex}
            />
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: IS_RTL ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:w-1/2 flex flex-col justify-center"
          >
            <h1 className="font-display font-black text-3xl md:text-4xl text-gray-900 mb-3 leading-tight">{product.name}</h1>
            <p className="text-2xl font-bold mb-6 flex flex-wrap items-baseline gap-x-3">
              <span className="text-brand">{formatPrice(product.price)}</span>
              {product.originalPrice && (
                <span className="text-gray-400 line-through text-lg font-medium">{formatPrice(product.originalPrice)}</span>
              )}
            </p>

            {/* Highlights */}
            <ul className="space-y-3 mb-8">
              {product.bullets.map((b) => (
                <li key={b} className="flex items-center gap-3 text-gray-700">
                  <span className="w-6 h-6 rounded-full bg-brand/10 text-brand flex items-center justify-center flex-shrink-0">
                    <Check className="w-4 h-4" />
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {isProductSoldOut ? (
              <button
                disabled
                className="w-full bg-gray-200 text-gray-400 py-5 rounded-full font-bold text-lg cursor-not-allowed mb-4"
              >
                {t.product.soldOut}
              </button>
            ) : (
              <button
                onClick={handleBuyNow}
                className="w-full py-5 rounded-full font-bold text-lg transition-transform transform mb-4 bg-brand hover:bg-brand-hover text-white hover:scale-[1.02] shadow-lg"
              >
                {t.product.buyNow}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsReturnsModalOpen(true)}
              className="w-full text-center text-sm font-semibold text-gray-500 hover:text-brand transition-colors mb-6 flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4 text-brand" />
              <span>{t.product.returnsLink}</span>
            </button>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 py-6 border-y border-gray-100">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-brand">
                  <Truck className="w-5 h-5" />
                </div>
                <span>{t.product.shipping(formatPrice(SHIPPING_FEE))}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-brand">
                  <Wallet className="w-5 h-5" />
                </div>
                <span>{t.product.cod}</span>
              </div>
            </div>

            {/* Details */}
            <div className="mt-2">
              {product.description && (
                <Collapsible title={t.product.description} defaultOpen>
                  <p className="whitespace-pre-line">{product.description}</p>
                </Collapsible>
              )}
              {product.ingredients && product.ingredients.length > 0 && (
                <Collapsible title={t.product.ingredients}>
                  <BulletList items={product.ingredients} />
                </Collapsible>
              )}
              {product.howToUse && product.howToUse.length > 0 && (
                <Collapsible title={t.product.howToUse}>
                  <BulletList items={product.howToUse} />
                </Collapsible>
              )}
              {product.notSuitableFor && product.notSuitableFor.length > 0 && (
                <Collapsible title={t.product.notSuitableFor}>
                  <BulletList items={product.notSuitableFor} />
                </Collapsible>
              )}
            </div>

            {/* Medical note: shown on every product page */}
            <div className="mt-6 flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-900 text-sm leading-relaxed">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p>{t.product.disclaimer}</p>
            </div>
          </motion.div>
        </div>
      </div>

      <ReturnsModal isOpen={isReturnsModalOpen} onClose={() => setIsReturnsModalOpen(false)} />
    </div>
  );
}
