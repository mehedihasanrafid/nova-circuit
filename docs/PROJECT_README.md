# NOVA Circuit — Electronics Storefront (Local Frontend Simulation)

An original React + TypeScript + Vite + Tailwind CSS v4 electronics storefront faithfully modeled on the live browser-measured layout geometry, obsidian-and-bronze palette, typography, and multi-variant commerce workflows of `https://dazzle.com.bd/`, using 100% fictional branding, original AI-generated & procedural local assets, and deterministic BDT seed data.

## Quick Start
```bash
npm ci
npm run generate:seed   # Generates deterministic dataset (seed 20261201)
npm run validate:seed   # Validates all 210 products, 747 SKUs, and 51 local assets
npm run dev             # Local dev server (http://localhost:5173)
```

## Production Build & Verification
```bash
npm run typecheck       # TypeScript strict check
npm run lint            # ESLint check
npm run build           # Production build -> dist/
npm run preview         # Local preview server (http://127.0.0.1:4173)
npm run test            # Vitest unit tests (money, sparse SKU, cart quotes, filters)
npm run test:e2e        # Playwright E2E tests across 6 viewports
```

## Key Documentation
- [`docs/PLAN.md`](./PLAN.md) — Autonomous phase plan
- [`docs/ROUTE_COVERAGE.md`](./ROUTE_COVERAGE.md) — Complete route coverage matrix
- [`docs/reference/tokens.json`](./reference/tokens.json) — Measured design tokens
- [`docs/reference/layouts.md`](./reference/layouts.md) — Desktop & mobile layout atlas
- [`docs/visual-qa/COMPARISON_REPORT.md`](./visual-qa/COMPARISON_REPORT.md) — Visual fidelity comparison report
- [`docs/ASSET_PROVENANCE.md`](./ASSET_PROVENANCE.md) — Asset provenance & coverage
- [`docs/INTEGRATION_CONTRACT.md`](./INTEGRATION_CONTRACT.md) — Future API integration & continuation guide
