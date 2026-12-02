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

  reviews: {
    title: "آراء العملاء",
    subtitle: "رسائل وصلتنا من عملائنا.",
    prev: "السابق",
    next: "التالي",
    pause: "إيقاف التمرير التلقائي",
    play: "تشغيل التمرير التلقائي",
    open: (i: number) => `عرض رأي العميل رقم ${i}`,
    close: "إغلاق",
    counter: (i: number, n: number) => `${i} من ${n}`,
  },

  wellness: {
    title: "أساسيات إنقاص الوزن الصحي",
    subtitle: "خطوات بسيطة تفرق في روتينك اليومي.",
    cards: [
      {
        icon: "flame",
        title: "عجز السعرات",
        body: "الجسم بيستخدم المخزون عنده لما تاكل سعرات أقل شوية من احتياجه. قلّل بهدوء ومن غير حرمان.",
      },
      {
        icon: "salad",
        title: "البروتين والألياف",
        body: "البروتين والخضار والحبوب الكاملة بيخلّوك شبعان لفترة أطول، فبتقلّ رغبتك في السناكس.",
      },
      {
        icon: "droplets",
        title: "شرب مياه كفاية",
        body: "خلّي زجاجة مياه جنبك طول اليوم، وزوّد الكمية في الحر ومع المجهود.",
      },
      {
        icon: "moon",
        title: "النوم",
        body: "حاول تنام من 7 لـ 9 ساعات. قلة النوم ممكن تزوّد إحساسك بالجوع.",
      },
      {
        icon: "footprints",
        title: "المشي كل يوم",
        body: "مشي خفيف كل يوم بيحرّك جسمك ويحسّن مزاجك. ابدأ بالقليل وزوّد واحدة واحدة.",
      },
      {
        icon: "pill",
        title: "المكملات داعم وليست بديل",
        body: "المكمل بيساعدك جنب الأكل الصحي والحركة، لكنه مش بديل عنهم.",
      },
    ],
    faqTitle: "أسئلة شائعة",
    faq: [
      {
        q: "إزاي أستخدم الكبسولات؟",
        a: "اتبع طريقة الاستخدام المكتوبة على العبوة وفي صفحة كل منتج. مثلاً كيرفي بلس: كبسولة واحدة الصبح قبل الفطار بنص ساعة مع كوبايتين مياه، ومتاخدش أكتر من كبسولة في اليوم ولا تاخدها بالليل.",
      },
      {
        q: "مين مينفعش يستخدم المنتجات؟",
        a: "مينفعش تستخدميها لو كنتِ حامل أو مرضعة، ومينفعش لأي حد سنه أقل من 18 سنة. ولو عندك ضغط عالي أو مرض في القلب أو سكر أو مشاكل في الكلى أو الكبد أو حساسية من الكافيين أو أي مرض مزمن، اسأل دكتورك الأول. التفاصيل الكاملة موجودة في صفحة كل منتج.",
      },
      {
        q: "العبوة بتكفي قد إيه؟",
        a: "فات باسترز: 30 كبسولة تكفي شهر. فيتوشيب: 36 كبسولة تكفي 36 يوم. كيرفي بلس: 30 كبسولة بمعدل كبسولة واحدة في اليوم. فات أتاك: عدد الكبسولات مكتوب على العبوة.",
      },
      {
        q: "الشحن والتوصيل",
        a: "بنشحن لكل المحافظات، ومصاريف الشحن 70 ج.م بتتضاف على سعر المنتج. لو الشحنة اتسجلت بنبعتلك رقم التتبع على الإيميل.",
      },
      {
        q: "الدفع عند الاستلام",
        a: "أيوه، الدفع كاش عند الاستلام بس، ومفيش دفع أونلاين. افحص الطلب مع المندوب وقت الاستلام.",
      },
      {
        q: "إمتى لازم أروح للدكتور؟",
        a: "قبل ما تبدأ لو عندك أي مرض مزمن أو بتاخد أدوية بانتظام، أو لو كنتِ حامل أو مرضعة. ووقّف الاستخدام واسأل دكتور لو حسيت بأي أعراض مش طبيعية زي خفقان أو صداع شديد أو دوخة أو حساسية.",
      },
    ],
    disclaimer:
      "استشر طبيبك قبل الاستخدام لو كنتِ حامل أو مرضعة أو أقل من 18 سنة أو عندك مرض مزمن.",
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
  reviews: {
    title: "Customer Reviews",
    subtitle: "Messages from our customers.",
    prev: "Previous",
    next: "Next",
    pause: "Pause auto-scroll",
    play: "Play auto-scroll",
    open: (i) => `Open review ${i}`,
    close: "Close",
    counter: (i, n) => `${i} of ${n}`,
  },
  wellness: {
    title: "Healthy weight-loss basics",
    subtitle: "Simple steps that make a difference day to day.",
    cards: [
      { icon: "flame", title: "Calorie deficit", body: "Your body uses its stores when you eat a little less than it needs. Cut back gently, without starving." },
      { icon: "salad", title: "Protein and fiber", body: "Protein, vegetables and whole grains keep you full for longer, so you snack less." },
      { icon: "droplets", title: "Drink enough water", body: "Keep a water bottle with you all day, and drink more in the heat and when active." },
      { icon: "moon", title: "Sleep", body: "Aim for 7 to 9 hours. Too little sleep can make you feel hungrier." },
      { icon: "footprints", title: "Walk every day", body: "A light daily walk keeps you moving and lifts your mood. Start small and build up." },
      { icon: "pill", title: "Supplements support, they don't replace", body: "A supplement helps alongside healthy food and movement, not instead of them." },
    ],
    faqTitle: "FAQ",
    faq: [
      { q: "How do I take the capsules?", a: "Follow the directions on the pack and on each product page. For Curvy Plus: one capsule in the morning, half an hour before breakfast, with two glasses of water. No more than one a day, and not in the evening." },
      { q: "Who should not use the products?", a: "Not for pregnant or breastfeeding women, or anyone under 18. If you have high blood pressure, heart disease, diabetes, kidney or liver problems, a caffeine allergy or any chronic condition, ask your doctor first. Full details are on each product page." },
      { q: "How long does a pack last?", a: "Fat Busters: 30 capsules, one month. Fito Shape: 36 capsules, 36 days. Curvy Plus: 30 capsules at one a day. Fat Attack: the capsule count is printed on the pack." },
      { q: "Shipping and delivery", a: "We ship to every governorate. Shipping is 70 EGP on top of the product price. Once the shipment is registered we email you the tracking number." },
      { q: "Payment on delivery", a: "Yes, cash on delivery only, with no online payment. Inspect your order with the courier when it arrives." },
      { q: "When should I see a doctor?", a: "Before you start if you have a chronic condition or take regular medication, or if you are pregnant or breastfeeding. Stop and see a doctor if you notice anything unusual such as palpitations, a severe headache, dizziness or an allergic reaction." },
    ],
    disclaimer:
      "Consult your doctor before use if you are pregnant, breastfeeding, under 18, or have a chronic condition.",
  },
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
