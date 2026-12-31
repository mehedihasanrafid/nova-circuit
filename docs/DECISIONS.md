# Architecture & Engineering Decisions

## D01 — Original Storefront Identity
- Brand name: **NOVA Circuit** (configurable via `src/config/brand.ts`).
- Domain placeholder: `novacircuit.example.invalid`, support email `support@novacircuit.example.invalid`.
- All product names, SKUs, brand names, branch addresses, campaigns, and copy are 100% fictional.
- Clearly labeled as a local frontend simulation demo; no real payments, authentication, or backend calls.

## D02 — Workspace Organization
- Keep original specification files (`MASTER_PROMPT.md`, `VISUAL_AND_ROUTE_SPEC.md`, `SEED_AND_BEHAVIOR_SPEC.md`, `reference-audit/`, `capture/`) untouched in the workspace root.
- Initialize the React + TypeScript + Vite application directly in the workspace root (`package.json`, `src/`, `public/`, `scripts/`, `tests/`, `docs/`), matching the suggested layout in `MASTER_PROMPT.md`.

## D03 — Technical Stack
- React 19 + TypeScript + Vite 6 + React Router v7 + Tailwind CSS v4 + Zustand v5 + Lucide React + Radix UI primitives (`@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `@radix-ui/react-accordion`, `@radix-ui/react-checkbox`).
- Testing: Vitest + Testing Library + Playwright.
- Money stored strictly as integer paisa (`100 paisa = 1 BDT`), formatted with South Asian grouping (`৳1,28,990`).
