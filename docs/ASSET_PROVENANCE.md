# Asset Provenance & Coverage Report

Full machine-readable manifest: [`public/assets/asset-manifest.json`](../public/assets/asset-manifest.json).

- **Total Local Assets**: 51 (zero external URLs or hotlinked reference images)
- **AI-Generated Studio Photography & Banners (`provenance: "ai-generated"`)**: 13 high-resolution JPGs stored in `public/assets/ai/`:
  - `prod-phone-obsidian.jpg`, `prod-phone-gold.jpg`, `prod-phone-emerald.jpg`
  - `prod-tablet.jpg`, `prod-laptop.jpg`, `prod-watch.jpg`, `prod-gadget.jpg`, `prod-accessory.jpg`, `prod-sounds.jpg`, `prod-monitor.jpg`
  - `hero-launch.jpg`, `hero-flagship.jpg`, `promo-clearance.jpg`
- **Procedural Studio Illustrations (`provenance: "procedural"`)**: 3 explicit SVG fallbacks stored in `public/assets/procedural/` (`prod-tv.svg`, `prod-appliance.svg`, `promo-audio.svg`) created after image-generation quota (`HTTP 429 RESOURCE_EXHAUSTED`) was reached during batch generation; clearly labeled as procedural illustrations rather than AI photography.
- **Procedural Brand Wordmarks (`provenance: "procedural"`)**: 20 original SVG wordmarks in `public/assets/brands/*.svg`.
- **Procedural Editorial Article Covers (`provenance: "procedural"`)**: 15 original SVG covers in `public/assets/editorial/*.svg`.
