# Implementation Plan — NOVA Circuit Electronics Storefront

## 1. Objective
Build a complete, runnable frontend-only electronics storefront (**NOVA Circuit**) inspired by the verified layout geometry, UI palette, typography, density, responsive behavior, and customer experience of `https://dazzle.com.bd/`, using original branding, original AI-generated / high-fidelity product imagery, original copy, deterministic BDT seed data (seed `20261201`), and typed client-side mock services.

## 2. Phases & Acceptance Criteria

### Phase 1: Reference Browser Inspection & Measurement
- Inspect `https://dazzle.com.bd/` and representative routes (`/`, `/categories`, `/categories/phones`, `/categories/tablet`, `/brands`, `/brands/apple`, `/product/...`, `/offer`, `/offer/stock-clearance-offer`, `/pre-order`, `/cart`, `/support`, `/corporate`, `/feedback`, `/about-us`, `/career`, `/blogs`, `/terms-conditions`) using Chromium via Playwright.
- Capture viewports: `1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844`, `360×800`.
- Extract computed styles, bounding boxes, colors, typography, spacing, border radii, shadows, grid columns, sticky offsets, and responsive breakpoint transitions.
- Deliver `docs/reference/routes.csv`, `docs/reference/measurements.json`, `docs/reference/tokens.json`, `docs/reference/layouts.md`, `docs/reference/interactions.md`, `docs/reference/uncertainties.md`, and local screenshots in `docs/reference/screenshots/`.

### Phase 2: Project Scaffold, Deterministic Seed & Original Assets
- Initialize React 19 + TypeScript + Vite + React Router + Tailwind CSS v4 + Zustand + Lucide Icons + Radix UI primitives + Vitest + Playwright.
- Build deterministic PRNG seed generator (`seed=20261201`, fixed clock `2026-12-01T12:00:00+06:00`) generating:
  - 10 categories, 30+ subcategories, 210 products, 500+ sparse SKU tuples
  - 20 fictional brands, 12 campaigns (6 active, 2 scheduled, 4 expired)
  - 30 demo reviews, 20 mock orders across 4 fixture customers
  - 15 articles, 20 FAQs, 6 fictional branches, 6 delivery zones
  - 8 coupons, 4 demo gift credits, 8 care plans, 30 compatible accessory links
  - 6 job listings, 8 announcements/press entries, 15 policies, 5 sample support requests
- Generate original AI product/campaign/hero/category studio images using `image-generator` for hero products, banners, categories, and key catalog items, plus crisp deterministic SVG/procedural studio assets for remaining brand marks and secondary SKUs, tracked in `public/assets/asset-manifest.json`.
- Validate seed integrity via `scripts/validate-seed.ts` and unit tests.

### Phase 3: Design System, Shell & Core Domain/Services
- Implement `src/design/tokens.css` directly from measured reference tokens.
- Build reusable UI primitives (`C01`–`C48` and extended commerce/account primitives).
- Implement pure domain logic:
  - Sparse SKU resolver (exact tuple matching, hidden vs unavailable vs out-of-stock, compatible axis preservation)
  - Integer-paisa pricing engine (offer vs regular, care plans, bundles, coupons, gift credit as tender, shipping, EMI calculator, booking deposit cap)
  - Search ranking & URL-synchronized facet filter engine
- Implement typed async mock service layer and versioned `localStorage` persistence store (with corruption/denial fallback and state reset).

### Phase 4: Storefront Feature Modules & Routes
- Global shell: announcement ticker, header with search overlay, category menu, footer with newsletter & branches, mobile bottom navigation.
- Homepage `/` following measured section order and tabs.
- Catalog (`/categories`, `/categories/:slug`, `/categories/:slug/:subslug`), Brands (`/brands`, `/brands/:slug`), Search (`/search`), Collections (`/trending-now`, `/new-arrivals`, `/most-popular`, `/hot-deal`, `/feature-product`, `/online-exclusive`).
- Product Detail `/product/:slug`: gallery with color sync & zoom, sparse variant selectors, care plans, add-on bundles, branch availability, EMI/exchange/profit/replacement tools, delivery/points/deposit metrics, specs/description/reviews.
- Campaigns (`/offer`, `/offer/:slug`), Cart (`/cart`), Checkout (`/checkout`), Auth (`/auth/login`, `/auth/registration`), Account (`/account`, `/account/orders`, `/account/orders/:id`, `/account/addresses`, `/account/wishlist`), Compare (`/compare`), Order Tracking (`/order-tracking`).
- Services (`/pre-order`, `/trade-in`, `/support`, `/corporate`, `/feedback`, `/stores`), Content (`/blogs`, `/blogs/:slug`, `/about-us`, `/career`, `/career/:slug`, `/press-coverage`, `/announcement`, `/faq`, `/newsletter-unsubscribe`, `/sitemap`), all 15 policy routes, component gallery (`/dev/components`), and 404 (`*`).

### Phase 5: Verification, Visual QA & Packaging
- Run typecheck, lint, build, seed validation, Vitest unit tests, and Playwright E2E + visual comparison tests across 360/390/768/1024/1280/1440px.
- Compare local screenshots against reference captures, fix layout/color/spacing discrepancies, and document final comparison report.
- Generate documentation (`README.md`, route coverage matrix, component inventory, token manifest, visual comparison report, asset provenance, test logs) and create clean distributable ZIP archive.
