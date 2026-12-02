/**
 * UI strings. To switch the site to English, set LOCALE to "en".
 * Layout direction (rtl/ltr), the <html lang>, number formatting and
 * directional icons all follow from this one value.
 * Product content lives in lib/products.ts.
 */
export type Locale = "ar" | "en";

export const LOCALE: Locale = "ar";

export const DIR: "rtl" | "ltr" = LOCALE === "ar" ? "rtl" : "ltr";
export const IS_RTL = DIR === "rtl";

const ar = {
  siteTitle: "FitLab | مكملات التحكم في الوزن",
  siteDescription: "FitLab: مكملات غذائية لدعم التحكم في الوزن. الدفع عند الاستلام والشحن لجميع المحافظات.",
  currency: "ج.م",

  nav: {
    home: "الرئيسية",
    products: "المنتجات",
    checkout: "إتمام الطلب",
    openMenu: "فتح القائمة",
  },

  hero: {
    shopNow: "اطلب الآن",
    goToSlide: (i: number, name: string) => `الانتقال للشريحة ${i}: ${name}`,
  },

  bestsellers: {
    title: "الأكثر مبيعاً",
    subtitle: "منتجاتنا الأكثر طلباً.",
    empty: "لا توجد منتجات حالياً.",
  },

  card: {
    soldOut: "نفدت الكمية",
    bestseller: "الأكثر مبيعاً",
  },

  customers: {
    label: "عميل سعيد",
    sub: "اختاروا FitLab",
  },

  recentOrders: {
    bought: "اشترى",
    from: "من",
    dismiss: "إغلاق",
  },

  brandStory: {
    title: "FitLab",
    p1: "متجر FitLab يجمع لك مكملات غذائية مختارة لدعم التحكم في الوزن في مكان واحد.",
    p2: "اطلب بسهولة، وادفع عند الاستلام، ونوصّل لجميع المحافظات.",
  },

  product: {
    back: "العودة للرئيسية",
    buyNow: "اطلب الآن",
    soldOut: "نفدت الكمية",
    soldOutAlert: "هذا المنتج نفد من المخزون",
    description: "الوصف",
    ingredients: "المكونات",
    howToUse: "طريقة الاستخدام",
    notSuitableFor: "لا يُستخدم في الحالات التالية",
    disclaimer:
      "استشر طبيبك قبل الاستخدام لو كنتِ حامل أو مرضعة أو أقل من 18 سنة أو عندك مرض مزمن.",
    shipping: (fee: string) => `شحن ${fee}`,
    cod: "الدفع عند الاستلام",
    returnsLink: "سياسة الاسترجاع والاستبدال",
  },

  returns: {
    title: "سياسة الاسترجاع والاستبدال",
    body: "افحص الطلب مع المندوب عند الاستلام. المنتجات المفتوحة لا يمكن استرجاعها أو استبدالها.",
    ok: "تمام",
    close: "إغلاق",
  },

  checkout: {
    loading: "جاري تحميل صفحة الطلب...",
    noProduct: "لم يتم اختيار منتج",
    returnHome: "العودة للرئيسية",
    back: "رجوع",
    title: "إتمام الطلب",
    customerDetails: "بيانات العميل",
    name: "الاسم بالكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الموبايل",
    city: "المدينة / المحافظة",
    cityPlaceholder: "مثال: القاهرة، الجيزة، الإسكندرية، المنصورة",
    address: "عنوان التوصيل",
    payment: "طريقة الدفع",
    cod: "الدفع عند الاستلام",
    codSub: "ادفع نقداً عند استلام طلبك",
    summary: "ملخص الطلب",
    productPrice: "سعر المنتج",
    shipping: "الشحن",
    total: "الإجمالي",
    confirm: "تأكيد الطلب",
    failed: "تعذر إتمام الطلب. حاول مرة أخرى.",
    unexpected: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    successTitle: "تم تأكيد طلبك",
    successBody: (name: string, product: string) =>
      `شكراً ${name}! تم استلام طلبك لـ ${product}. ستدفع عند الاستلام.`,
    continueShopping: "متابعة التسوق",
  },

  footer: {
    tagline: "مكملات غذائية لدعم التحكم في الوزن. الدفع عند الاستلام والشحن لجميع المحافظات.",
    shop: "المتجر",
    allProducts: "كل المنتجات",
    info: "معلومات",
    codInfo: "الدفع عند الاستلام",
    shippingInfo: (fee: string) => `الشحن ${fee}`,
    returns: "سياسة الاسترجاع والاستبدال",
    rights: "جميع الحقوق محفوظة.",
  },

  timeAgo: (minutes: number) => {
    const m = Math.max(1, Math.floor(minutes));
    if (m < 60) return `منذ ${arCount(m, "دقيقة", "دقيقتين", "دقائق")}`;
    const h = Math.floor(m / 60);
    if (h < 24) return `منذ ${arCount(h, "ساعة", "ساعتين", "ساعات")}`;
    const d = Math.floor(h / 24);
    return `منذ ${arCount(d, "يوم", "يومين", "أيام")}`;
  },
};

/** Arabic counted noun: 1 → singular, 2 → dual, 3–10 → plural, 11+ → singular accusative form. */
function arCount(n: number, one: string, two: string, few: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n <= 10) return `${n} ${few}`;
  return `${n} ${one}`;
}

type Dict = typeof ar;

const en: Dict = {
  siteTitle: "FitLab | Weight-management supplements",
  siteDescription: "FitLab: supplements to support weight management. Cash on delivery, shipping to every governorate.",
  currency: "EGP",
  nav: { home: "Home", products: "Products", checkout: "Checkout", openMenu: "Open menu" },
  hero: { shopNow: "Order now", goToSlide: (i, name) => `Go to slide ${i}: ${name}` },
  bestsellers: { title: "BESTSELLERS", subtitle: "Our most ordered products.", empty: "No products right now." },
  card: { soldOut: "Sold Out", bestseller: "Bestseller" },
  customers: { label: "happy customers", sub: "chose FitLab" },
  recentOrders: { bought: "bought", from: "from", dismiss: "Dismiss" },
  brandStory: {
    title: "FitLab",
    p1: "FitLab brings selected weight-management supplements together in one place.",
    p2: "Order easily, pay on delivery, and we ship to every governorate.",
  },
  product: {
    back: "Back to Home",
    buyNow: "Order now",
    soldOut: "Sold Out",
    soldOutAlert: "This product is sold out",
    description: "Description",
    ingredients: "Ingredients",
    howToUse: "How to use",
    notSuitableFor: "Not suitable for",
    disclaimer:
      "Consult your doctor before use if you are pregnant, breastfeeding, under 18, or have a chronic condition.",
    shipping: (fee) => `${fee} shipping`,
    cod: "Cash on delivery",
    returnsLink: "Returns & Exchange Policy",
  },
  returns: {
    title: "Returns & Exchange Policy",
    body: "Inspect your order with the courier on delivery. Opened products cannot be returned or exchanged.",
    ok: "Got it",
    close: "Close",
  },
  checkout: {
    loading: "Loading checkout...",
    noProduct: "No product selected",
    returnHome: "Return to Home",
    back: "Back",
    title: "CHECKOUT",
    customerDetails: "Customer Details",
    name: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    city: "City",
    cityPlaceholder: "e.g. Cairo, Giza, Alexandria, Mansoura",
    address: "Delivery Address",
    payment: "Payment Method",
    cod: "Cash on Delivery",
    codSub: "Pay when you receive",
    summary: "Order Summary",
    productPrice: "Product price",
    shipping: "Shipping",
    total: "Total",
    confirm: "Confirm Order",
    failed: "Failed to place order. Please try again.",
    unexpected: "An unexpected error occurred. Please try again.",
    successTitle: "ORDER CONFIRMED",
    successBody: (name, product) =>
      `Thank you, ${name}! Your order for ${product} has been received. You will pay on delivery.`,
    continueShopping: "Continue Shopping",
  },
  footer: {
    tagline: "Supplements to support weight management. Cash on delivery, shipping to every governorate.",
    shop: "Shop",
    allProducts: "All products",
    info: "Info",
    codInfo: "Cash on delivery",
    shippingInfo: (fee) => `${fee} shipping`,
    returns: "Returns & Exchange Policy",
    rights: "All rights reserved.",
  },
  timeAgo: (minutes) => {
    const m = Math.max(1, Math.floor(minutes));
    if (m < 60) return `${m} min ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} h ago`;
    const d = Math.floor(h / 24);
    return `${d} ${d === 1 ? "day" : "days"} ago`;
  },
};

export const t: Dict = LOCALE === "ar" ? ar : en;

/** Western digits are the norm on Egyptian e-commerce sites, so format with en-US. */
export function formatPrice(value: number): string {
  return `${value.toLocaleString("en-US")} ${t.currency}`;
}
