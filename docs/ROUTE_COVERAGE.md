# Route Coverage Matrix — NOVA Circuit Storefront

All route families specified in `VISUAL_AND_ROUTE_SPEC.md` are implemented locally with zero dead links and zero external network dependencies.

| Route Pattern | Feature Module | Reference Status | Local Implementation |
|---|---|---|---|
| `/` | `HomePage` | MEASURED | Full 18-section homepage (ticker, hero carousel, 10 category tiles, flash sale w/ timer & tabs, promo pairs, trending, clip-to-cart, brands, new arrivals, popular, daily deals, featured, blogs, 5 demo reassurances, editorial block, newsletter/footer). |
| `/categories`, `/categories/:slug`, `/categories/:slug/:subslug` | `CategoriesDirectoryPage`, `CatalogListingPage` | MEASURED | All 10 primary categories + 33 subcategories, brand chips, 270px sticky filter sidebar, mobile drawer, URL-synced filters & SKU-level facet matching. |
| `/brands`, `/brands/:slug` | `BrandsDirectoryPage`, `CatalogListingPage` | MEASURED | Search + A-Z filter bar, 20 fictional brands with SVG wordmarks, brand listing. |
| `/search?search=...` | `CatalogListingPage` | MEASURED (header) / P (results) | Exact > prefix > token > alias ranking, recent searches, empty recovery. |
| `/trending-now`, `/new-arrivals`, `/most-popular`, `/hot-deal`, `/feature-product`, `/online-exclusive` | `CatalogListingPage` | MEASURED / R | Dedicated merchandising collections reusing catalog engine; non-empty seeded results. |
| `/product/:slug` | `ProductDetailPage` | MEASURED | Studio gallery + zoom lightbox + color sync, sparse SKU resolver, NOVA Care+, compatible add-on bundles, branch availability, EMI calculator, buyback estimator, delivery/points/deposit metrics, specs/description/reviews tabs, sticky desktop & mobile purchase bar. |
| `/offer`, `/offer/:slug` | `OffersDirectoryPage`, `CatalogListingPage` | MEASURED | 12 campaigns (6 active, 2 scheduled, 4 expired) with bronze countdown pills and campaign detail listings. |
| `/cart` | `CartPage` | MEASURED (empty) / P (populated) | Cart line identity (`skuId + care + bundles`), promo code & gift voucher inputs, delivery zone/speed, integer paisa quote. |
| `/checkout` | `CheckoutPage` | P (Demo) | Empty-cart guard, fictional address, delivery, COD/Demo Card/Demo MFS, simulated payment failure recovery, idempotent order confirmation. |
| `/auth/login`, `/auth/registration` | `AuthPages` | P (Demo) | Explicit fixture profile sign-in, no password persistence, safe redirect. |
| `/account`, `/account/orders`, `/account/orders/:id`, `/account/addresses`, `/account/wishlist` | `AccountPages` | P (Demo) | Fixture-isolated orders, timeline, saved addresses, wishlist, Reset Demo State button. |
| `/compare`, `/order-tracking` | `AccountPages` | P (Demo) | Side-by-side 4-product comparison; local order reference + phone suffix tracking. |
| `/pre-order`, `/trade-in`, `/support`, `/corporate`, `/feedback`, `/stores` | `ServicePages` | MEASURED / P | Validated local forms, 5 MB local attachment preview, unique inquiry IDs, trade-in auth gate & estimator, 6 fictional branches. |
| `/blogs`, `/blogs/:slug`, `/about-us`, `/career`, `/career/:slug`, `/press-coverage`, `/announcement`, `/faq`, `/newsletter-unsubscribe`, `/sitemap` | `ContentPages` | MEASURED / R | 15 original articles, 6 jobs, 8 announcements/press, 20 FAQs, local newsletter toggle, HTML & XML sitemap. |
| All 15 Policy routes (`/*-policy`, `/terms-conditions`) | `PolicyPage` | R / S | Common policy shell with sidebar index, versioned effective date, non-legal demo label. |
| `/dev/components`, `*` | `ComponentGalleryPage`, `NotFoundPage` | P | Interactive token/timer/card state atlas + 404 recovery page. |
