# FitLab

Arabic (RTL) storefront for weight-management supplements. Next.js, Tailwind, GSAP, Supabase, Resend, Bosta.

## Setup

1. `npm install`
2. Copy `.env.local.example` to `.env.local` and fill in the values.
3. Create the database: run `scripts/supabase-setup.sql` in the Supabase SQL editor.
4. `npm run dev`

## Where things live

- Products: `lib/products.ts` (stock in the `inventory` table under `size = 0`)
- Shipping fee, customers counter base: `lib/config.ts`
- UI text and language: `lib/i18n.ts` (set `LOCALE` to `"en"` to switch to English and LTR)
- Brand colours: `app/globals.css` (`--color-brand`)
- TikTok Pixel: loads only when `NEXT_PUBLIC_TIKTOK_PIXEL_ID` is set
