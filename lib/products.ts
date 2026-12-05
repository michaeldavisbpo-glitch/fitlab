export interface Product {
  id: string;
  name: string;
  description: string;
  /** Short highlights shown next to the buy button. */
  bullets: string[];
  ingredients?: string[];
  howToUse?: string[];
  notSuitableFor?: string[];
  price: number;
  /** Shown struck through for display only. Checkout, emails, Bosta and tracking use `price`. */
  originalPrice?: number;
  images: string[];
  /** Always empty: stock is tracked in the inventory table under size = 0. */
  sizes: number[];
  isBestseller?: boolean;
  soldOut?: boolean;
  /** SKU in the TikTok catalog. When unset, tracking falls back to `id`. */
  tiktokId?: string;
}

export const products: Product[] = [
  {
    id: "fat-busters",
    tiktokId: "1",
    name: "فات باسترز – جولدن لاين",
    description:
      "مكمل غذائي من Golden Line لدعم التحكم في الوزن وتقليل الشهية. 30 كبسولة بتركيز 1200 مجم تكفي شهر.",
    bullets: [
      "تقليل الشهية",
      "دعم معدل الحرق على مدار اليوم",
      "عبوة معدنية أنيقة",
      "شحن لجميع المحافظات",
    ],
    price: 1500,
    originalPrice: 2000,
    images: ["/fatbuster.png"],
    sizes: [],
    isBestseller: true,
  },
  {
    id: "fat-attack",
    tiktokId: "2",
    name: "فات أتاك",
    description: "كبسولات بخلاصة الصمغ العربي لدعم حرق الدهون وتقليل الشهية، إصدار جديد.",
    bullets: ["خلاصة الصمغ العربي", "تقليل الشهية", "دعم حرق الدهون"],
    price: 1500,
    originalPrice: 2000,
    images: ["/fatattack.png"],
    sizes: [],
    isBestseller: true,
  },
  {
    id: "fito-shape",
    name: "فيتوشيب – الشكل الجديد",
    description: "36 كبسولة تكفي 36 يوم، لدعم تقليل الشهية ورفع معدل الأيض.",
    bullets: ["تقليل الشهية", "دعم الأيض", "36 كبسولة"],
    price: 1500,
    originalPrice: 2000,
    images: ["/fitoshape.png"],
    sizes: [],
    isBestseller: true,
  },
  {
    id: "curvy-plus",
    name: "كيرفي بلس – Herbal Max",
    description: "30 كبسولة (5 علب × 6 كبسولات)، 400 مجم للكبسولة، حلال.",
    bullets: [
      "دعم الشبع وتقليل الشهية",
      "دعم تصريف السوائل والانتفاخ",
      "دعم الأيض",
      "عبوات صغيرة سهلة الحمل",
    ],
    ingredients: [
      "توت بري 220 مجم",
      "كروميوم 150 مكجم",
      "جارسينيا كامبوجيا 80 مجم",
      "جيمنيما 60 مجم",
      "صمغ الغوار وألياف",
      "قهوة خضراء وشاي أخضر",
      "زعرور",
      "ميثيل سيليلوز ومنثول",
    ],
    howToUse: [
      "كبسولة واحدة صباحاً قبل الفطار بنصف ساعة مع كوبين من الماء",
      "نفس الميعاد يومياً",
      "2.5-3 لتر ماء يومياً",
      "وجبات متوازنة وغنية بالبروتين والألياف",
      "لا تتجاوز كبسولة يومياً ولا تؤخذ مساءً",
    ],
    notSuitableFor: [
      "الحمل والرضاعة",
      "أقل من 18 سنة",
      "ضغط مرتفع",
      "أمراض القلب",
      "السكري",
      "قصور الكلى أو الكبد",
      "حساسية الكافيين",
    ],
    price: 1500,
    originalPrice: 2000,
    images: ["/curvyplus.png"],
    sizes: [],
    isBestseller: true,
  },
];

/** Inventory rows for these products use size = 0. */
export const INVENTORY_SIZE = 0;
