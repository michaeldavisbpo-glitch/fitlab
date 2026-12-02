"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { products } from "@/lib/products";
import Image from "next/image";
import { CheckCircle2, ChevronLeft, ChevronRight, RefreshCw, Wallet } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import ReturnsModal from "@/components/ReturnsModal";
import { SHIPPING_FEE } from "@/lib/config";
import { t, formatPrice, IS_RTL } from "@/lib/i18n";

const inputClass =
  "w-full border border-gray-200 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all";

function CheckoutForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const productId = searchParams.get("productId");
  const product = products.find((p) => p.id === productId);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isReturnsModalOpen, setIsReturnsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
  });

  useEffect(() => {
    if (!product) return;
    window.ttq?.track("InitiateCheckout", {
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

  if (!product) {
    return (
      <div className="py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">{t.checkout.noProduct}</h2>
        <Link href="/" className="text-brand hover:underline">
          {t.checkout.returnHome}
        </Link>
      </div>
    );
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // The server recomputes the total from lib/products.ts + SHIPPING_FEE; nothing price-related is sent.
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          productId: product.id,
          paymentMethod: "COD",
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        const orderTotal = product.price + SHIPPING_FEE;
        window.ttq?.track("Purchase", {
          content_type: "product",
          content_id: product.id,
          content_name: product.name,
          contents: [
            {
              content_id: product.id,
              content_name: product.name,
              content_type: "product",
              quantity: 1,
              price: Number(product.price),
            },
          ],
          value: Number(orderTotal),
          currency: "EGP",
        });

        setIsSuccess(true);
      } else {
        alert(data.message || t.checkout.failed);
      }
    } catch (error) {
      console.error("Checkout submission error:", error);
      alert(t.checkout.unexpected);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto py-24 px-4 text-center"
      >
        <div className="w-24 h-24 bg-brand-soft rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle2 className="w-12 h-12 text-brand" />
        </div>
        <h1 className="font-display font-black text-4xl text-gray-900 mb-4">{t.checkout.successTitle}</h1>
        <p className="text-lg text-gray-600 mb-8">{t.checkout.successBody(formData.name, product.name)}</p>
        <Link
          href="/"
          className="inline-block bg-brand text-white px-8 py-4 rounded-full font-bold hover:bg-brand-hover transition-colors"
        >
          {t.checkout.continueShopping}
        </Link>
      </motion.div>
    );
  }

  const BackIcon = IS_RTL ? ChevronRight : ChevronLeft;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button onClick={() => router.back()} className="inline-flex items-center gap-1 text-gray-500 hover:text-brand mb-8">
        <BackIcon className="w-4 h-4" /> {t.checkout.back}
      </button>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Forms */}
        <div className="lg:w-3/5">
          <h2 className="font-display font-bold text-2xl mb-8">{t.checkout.title}</h2>

          <form id="checkout-form" onSubmit={handleSubmit} className="space-y-10">
            <section>
              <h3 className="text-lg font-bold border-b border-gray-100 pb-2 mb-6">{t.checkout.customerDetails}</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.name}</label>
                  <input required type="text" id="name" name="name" autoComplete="name" value={formData.name} onChange={handleInputChange} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.email}</label>
                  <input required type="email" id="email" name="email" dir="ltr" autoComplete="email" value={formData.email} onChange={handleInputChange} className={`${inputClass} text-start`} />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.phone}</label>
                  <input required type="tel" id="phone" name="phone" dir="ltr" autoComplete="tel" inputMode="tel" value={formData.phone} onChange={handleInputChange} className={`${inputClass} text-start`} />
                </div>
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.city}</label>
                  <input required type="text" id="city" name="city" value={formData.city} onChange={handleInputChange} placeholder={t.checkout.cityPlaceholder} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">{t.checkout.address}</label>
                  <textarea required id="address" name="address" rows={3} autoComplete="street-address" value={formData.address} onChange={handleInputChange} className={`${inputClass} resize-none`}></textarea>
                </div>
              </div>
            </section>

            {/* Payment Method: cash on delivery only */}
            <section>
              <h3 className="text-lg font-bold border-b border-gray-100 pb-2 mb-6">{t.checkout.payment}</h3>
              <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-brand bg-brand/5 text-start">
                <Wallet className="w-6 h-6 text-brand" />
                <div>
                  <span className="block font-bold text-gray-900">{t.checkout.cod}</span>
                  <span className="block text-sm text-gray-500">{t.checkout.codSub}</span>
                </div>
              </div>
            </section>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:w-2/5">
          <div className="bg-gray-50 rounded-2xl p-6 lg:p-8 sticky top-28">
            <h3 className="font-bold text-xl mb-6">{t.checkout.summary}</h3>

            <div className="flex gap-4 border-b border-gray-200 pb-6 mb-6">
              <div className="w-24 h-24 bg-white rounded-lg overflow-hidden relative flex-shrink-0 border border-gray-100">
                <Image src={product.images[0]} alt={product.name} fill sizes="96px" className="object-cover" />
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <h4 className="font-bold text-gray-900">{product.name}</h4>
                <p className="font-medium text-gray-900 mt-1">{formatPrice(product.price)}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between text-gray-600">
                <span>{t.checkout.productPrice}</span>
                <span>{formatPrice(product.price)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{t.checkout.shipping}</span>
                <span>{formatPrice(SHIPPING_FEE)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-gray-200 pt-6 mb-8">
              <span className="font-bold text-lg text-gray-900">{t.checkout.total}</span>
              <span className="font-bold text-2xl text-gray-900">{formatPrice(product.price + SHIPPING_FEE)}</span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="w-full bg-brand hover:bg-brand-hover text-white py-5 rounded-xl font-bold text-lg transition-transform transform hover:scale-[1.02] shadow-lg disabled:opacity-70 flex justify-center items-center mb-4"
            >
              {isSubmitting ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                t.checkout.confirm
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsReturnsModalOpen(true)}
              className="w-full text-center text-sm font-semibold text-gray-500 hover:text-brand transition-colors flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4 text-brand" />
              <span>{t.product.returnsLink}</span>
            </button>
          </div>
        </div>
      </div>

      <ReturnsModal isOpen={isReturnsModalOpen} onClose={() => setIsReturnsModalOpen(false)} />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">{t.checkout.loading}</div>}>
      <CheckoutForm />
    </Suspense>
  );
}
