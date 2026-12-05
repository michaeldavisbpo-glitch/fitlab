import type { Product } from "@/lib/products";

export interface TikTokLineItem {
  product: Product;
  quantity: number;
}

/** TikTok catalog SKU if set, otherwise the product slug. */
export function tiktokContentId(product: Product): string {
  return product.tiktokId ?? product.id;
}

export function buildTikTokContents(items: TikTokLineItem[]) {
  return items.map(({ product, quantity }) => ({
    content_id: tiktokContentId(product),
    content_type: "product" as const,
    content_name: product.name,
    quantity,
    price: Number(product.price),
  }));
}

/**
 * Params for ViewContent / AddToCart / InitiateCheckout / Purchase.
 * `value` is the sum of price x quantity plus `extra` (e.g. shipping on Purchase).
 */
export function buildTikTokEventParams(items: TikTokLineItem[], extra = 0) {
  const subtotal = items.reduce((sum, { product, quantity }) => sum + Number(product.price) * quantity, 0);
  return {
    contents: buildTikTokContents(items),
    content_type: "product" as const,
    value: subtotal + extra,
    currency: "EGP" as const,
  };
}
