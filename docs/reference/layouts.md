# Reference Layout & Responsive Geometry Atlas

Measured from live Chromium captures of `https://dazzle.com.bd/` on 2026-12-01.

## 1. Global Shell
- **Desktop (`>= 1024px`)**:
  - Top white utility strip (`~34px`): `New Blogs`, `EMI Policy` (left); Hotline & `Store locations` (right).
  - Main dark obsidian-bronze header (`~84px`): Wordmark left, `Brand`, `Online Exclusive`, gold-outlined `Offer`, `Pre-Order`, wide white search input (`546×54px`, `radius: 10px`), white rounded-square Account & Cart buttons (`48×48px`), warm translucent theme/utility button.
  - Category bar inside dark rounded bottom cap (`~64px`): Gold `EXPLORE ALL` dropdown button (`#C89D66`) + white pill strip (`radius: 12px`) with all 10 categories (`Phones`, `Tablet`, `Laptop`, `Smart Watch`, `Gadget`, `Accessories`, `Sounds`, `Smart TV`, `Home Appliance`, `Monitor`).
- **Mobile (`< 1024px`, measured at `390×844` & `360×800`)**:
  - Sticky dark header (`115px` height) with rounded bottom corners: Row 1 logo + 3 icon buttons (utility, stores, cart); Row 2 search input (`40px`) + category drawer trigger.
  - Fixed floating dark pill bottom navigation (`Home`, `Offer`, `Category`, `Pre-order`, `Profile`) docked near bottom with safe-area margin; hidden on PDP where sticky purchase bar occupies the bottom dock.

## 2. Homepage (`/`) Section Sequence
1. Shared Header + Announcement Ticker (marquee strip with subtle horizontal fade).
2. Hero Banner Carousel (`radius: 20px`, 16:9 / 21:9 aspect on desktop with peeking next slide, gold elongated active pill dot).
3. `Categories` (dual-tone heading + `See all` cream button, 10 rounded-square `#F5F5F5` tiles).
4. `Flash Sale` (countdown timer in bronze pills, `Newest` / `Popular` tabs, 4–5 column product grid).
5. Promotional Pair #1 (2-column wide rounded artwork cards).
6. `Trending Now` (`Newest` / `Best Seller` / `Best Value` tabs, product grid).
7. `Clip to Cart` / Featured Showcase (2 promotional lifestyle banners).
8. `Shop by Brand` (6-column brand card grid + `See all`).
9. `New Arrivals` (`Newest` / `Popular` tabs, product grid).
10. Promotional Pair #2 (2-column wide rounded artwork cards).
11. `Popular Products`, `Daily Deals`, `Featured Products` collection strips.
12. `Latest Blog` (3–4 editorial cards with category, date, title, `See all`).
13. Five Reassurance Strip (Authenticity, Fast Delivery, Flexible EMI, Replacement Support, Transparent BDT Pricing — labeled as local demo benefits).
14. SEO Editorial Overview block (expandable/structured category & brand internal links).
15. Newsletter card + Dark/Light structured Footer (`Company`, `Help Center`, `Terms & Conditions`, `Branch Locations`, demo copyright).

## 3. Listing Pages (`/categories/:slug`, `/brands/:slug`, `/search`, collections)
- Breadcrumb (`Home > Categories > Phones`).
- Horizontal rounded brand/category chips (`All` active in `#6D3F0E`).
- Desktop 2-column split: Left sticky filter sidebar (`270px` wide, cream `#FDF8F2` collapsible headers for Budget min/max, Stock Status, Color, Storage/RAM/category-specific facets) + Right main area with category promo banner, curated `Top Selling` strip (when unfiltered), sort + count toolbar, and 4-column product grid (2-column on mobile with slide-over Filter drawer).

## 4. Product Detail Page (`/product/:slug`)
- Breadcrumb -> 2-column split (`~46%` gallery left, `~54%` details right on desktop; stacked single column on mobile).
- Left: Main white rounded gallery card (`radius: 20px`) with thumbnail strip below and click-to-zoom dialog.
- Right: Title, `By: Brand` gold link, Wishlist & Compare circle buttons, bordered summary card with bold gold offer price + struck coral regular price + Quantity stepper (`- 1 +`) + Key Specifications list; Option selectors (swatch/thumbnail tiles for Color with gold active border, pill buttons for Storage/RAM/Region); Care Plans; Service Tools row (Branch Availability, Exchange/Trade-in, EMI Calculator, Replacement Estimator); Add-on Bundles; Delivery/Points/Booking metrics.
- Below: Tabbed Description, Full Specifications table, and Demo Reviews + Related Products.
- Fixed Bottom Purchase Bar: Desktop (`Store Pickup`, `Home Delivery`, Price + EMI teaser, Qty stepper, sand `Add to cart`, dark `Buy Now`); Mobile (`Price + EMI`, `Add to cart`, `Buy Now`).
