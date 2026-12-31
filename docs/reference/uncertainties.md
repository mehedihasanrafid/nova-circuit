# Reference Uncertainties & Explicit Substitutions

| Area | Status | Notes / Local Implementation Decision |
|---|---|---|
| Live Cart populated state | UNVERIFIED | Reference `/cart` rendered empty without mutating live session; populated cart line table designed to match measured card/border/button tokens. |
| Live Checkout & Auth screens | UNVERIFIED | Reference checkout/login are gated/shell states; implemented clean local demo checkout, demo login/registration, and fixture account pages matching measured palette and radii. |
| Exact EMI & Replacement math | UNVERIFIED | Reference formulas are not exposed; implemented transparent fictional demo schedules with clear "Demo simulation" labels. |
| Real-time viewer counter | DELIBERATELY OMITTED | Reference PDP showed "9 people viewing this product now"; per `MASTER_PROMPT.md`, omitted fake real-time viewer claims and replaced with honest demo stock/warranty status pill. |
| Font offline availability | SUBSTITUTED FALLBACK | Reference uses `Urbanist` webfont; CSS stack prioritizes `'Urbanist', 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif` so offline local runs have zero broken external font requests. |
| Branding & Product Artwork | ORIGINAL | All logos, hero banners, promo art, category tiles, and product images are original NOVA Circuit assets; no Dazzle assets or URLs are used anywhere. |
