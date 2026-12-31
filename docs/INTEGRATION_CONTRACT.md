# Future Backend Integration Contract & AI Continuation Guide

## 1. Repository & Service Boundary
All UI components consume data through `src/services/mock/repository.ts` and `src/store/useStore.ts`. Pure domain rules live in `src/domain/`:
- `src/domain/sku/resolver.ts` — sparse SKU tuple resolution & PublicSKU projection (omits internal stock counts).
- `src/domain/pricing/money.ts` — integer-paisa BDT formatting, EMI schedules, and buyback calculations.
- `src/domain/pricing/quote.ts` — deterministic cart line identity (`skuId + sorted carePlanIds + sorted bundleIds`) and integer quote engine.
- `src/domain/catalog/filter.ts` — URL-synchronized facet filter and search ranking engine.

## 2. Replacing Mock Services with Real APIs
To connect a real backend later:
1. Swap `catalogRepo` methods with async HTTP clients (`GET /api/v1/products`, `GET /api/v1/products/:slug`, `GET /api/v1/categories`, `GET /api/v1/campaigns`).
2. Move `calculateCartQuote` and `placeDemoOrder` to server-side transactional endpoints with atomic inventory reservation and idempotency keys (`Idempotency-Key` header).
3. Replace fixture login in `src/features/account/AuthPages.tsx` with OAuth2/OIDC or session-cookie authentication; never store passwords or tokens in `localStorage`.
4. Connect payment providers (SSLCommerz / bKash / Nagad) strictly via server-verified webhooks, never trusting client redirects alone.

## 3. Running & Extending Locally
- `npm ci` — deterministic install from `package-lock.json`
- `npm run generate:seed` — regenerate deterministic dataset (`seed=20261201`)
- `npm run validate:seed` — verify referential integrity, unique tuples, and local asset paths
- `npm run dev` — start Vite dev server
- `npm run build && npm run preview` — build and serve production bundle
- `npm run test` — run Vitest unit tests
- `npm run test:e2e` — run Playwright E2E suite
