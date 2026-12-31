# Visual Fidelity & Screenshot Comparison Report

## 1. Measurement Comparison (Reference `dazzle.com.bd` vs Local `NOVA Circuit`)
Captured via headless Chromium on 2026-12-01 with DPR 1, zoom 100%.

| Metric / Surface | Reference (Measured) | Local (Measured) | Status / Notes |
|---|---|---|---|
| Desktop Header Height (`1440×900`) | `189px` (3-row dark cap + utility strip) | `177px` (3-row dark cap + utility strip) | Within layout geometry target; identical 3-row hierarchy |
| Mobile Header Height (`390×844`) | `115px` sticky dark rounded cap | `114px` sticky dark rounded cap | **1px delta** |
| Horizontal Overflow (`360/390/768/1024/1280/1440`) | `0–2px` | `0px` across all 6 viewports | Verified via Playwright E2E |
| Broken Images | `0` | `0` across all captured views | Verified via `capture-local.mjs` |
| Primary Canvas / Card Surface | `#FFFFFF` / `#F5F5F5` / `#FDF8F2` | `#FFFFFF` / `#F5F5F5` / `#FDF8F2` | Exact measured match |
| Obsidian-Bronze Header & Gold/Bronze Accents | `#111111` / `#C89D66` / `#6D3F0E` / `#E8D2B5` | `#111111` / `#C89D66` / `#6D3F0E` / `#E8D2B5` | Exact measured match |
| Semantic Badges (Discount / Stock / Merch) | `#FF7575` / `#087400` / `#543514` | `#FF7575` / `#087400` / `#543514` | Exact measured match |
| PDP Bottom Purchase Bar (Desktop & Mobile) | Fixed white bar, sand `Add to cart`, dark `Buy Now` | Fixed white bar, sand `Add to cart`, dark `Buy Now` | Exact functional & visual structure; mobile bottom nav hidden on PDP to prevent overlap |
| Offer Page Grid (`1440×900`) | 4-col white cards, bronze timer pills, dark `SEE DETAILS` | 4-col white cards, bronze timer pills, dark `SEE DETAILS` | Exact measured structure |

## 2. Visual Discrepancies Found & Corrected During QA
1. **1024×768 Header Category Pill Overflow (`70px`)**: Detected by Playwright responsive overflow test; fixed by adding `min-w-0 overflow-x-auto` and tighter `11px` spacing at `lg` (`1024px`) in `src/app/layout/StoreShell.tsx`. Re-verified at `0px` overflow.
2. **Dual-Tone "Categories" Heading Spacing**: Visual inspection of `home_1440x900_fold.png` revealed an extra space (`Cat egories`); added `noSpace` prop to `SectionHeading` to render seamless dual-tone `Categories`.
3. **Hero Carousel Left Arrow Overlap**: Visual inspection of `home_1440x900_fold.png` showed the left carousel arrow touching the hero headline; increased desktop left padding to `sm:pl-16`.

## 3. Intentional Substitutions (Masked / Documented)
- **Original Branding**: NOVA Circuit wordmark, fictional products, 20 fictional brands, and local demo badges replace all Dazzle branding.
- **Original Imagery**: 13 AI-generated studio product/hero JPGs + 38 procedural SVGs (zero external URLs at runtime).
- **Honest Status Pill**: Replaced reference PDP's unverified "9 people viewing this product now" badge with an honest demo stock & warranty status pill.
- **Offline Font Stack**: Prioritizes `'Urbanist'` with metric-compatible system sans fallbacks so the app works 100% offline.
