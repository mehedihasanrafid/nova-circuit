import fs from 'node:fs';
import path from 'node:path';
import { SeededRandom } from './prng.ts';
import type {
  Announcement,
  Article,
  Branch,
  Brand,
  Bundle,
  Campaign,
  CarePlan,
  Category,
  Coupon,
  Customer,
  DeliveryZone,
  FAQ,
  GiftCredit,
  HomeSectionConfig,
  JobListing,
  Media,
  OptionGroup,
  Order,
  Policy,
  Product,
  ProductBadge,
  Review,
  SeedDataset,
  ServiceInquiry,
  SKU,
} from '../src/data/schemas/types.ts';

const SEED = 20261201;
const FIXTURE_CLOCK = '2026-12-01T12:00:00+06:00';
const rng = new SeededRandom(SEED);

const bdt = (taka: number) => Math.round(taka * 100);

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

// 1. Brands (20 original fictional brands)
const BRAND_DEFS = [
  { slug: 'nova-circuit', name: 'Nova Circuit', tagline: 'Flagship Mobile & Computing', accent: '#111111' },
  { slug: 'orbit', name: 'Orbit', tagline: 'Tablets & Connected Displays', accent: '#6D3F0E' },
  { slug: 'helio', name: 'Helio', tagline: 'Ultrabooks & Creator Workstations', accent: '#1F2937' },
  { slug: 'lumen', name: 'Lumen', tagline: 'Precision Wearables & Health', accent: '#B47B2B' },
  { slug: 'ampnest', name: 'AmpNest', tagline: 'GaN Power & Fast Charging', accent: '#0F766E' },
  { slug: 'kinetix', name: 'Kinetix', tagline: 'Gaming Laptops & Peripherals', accent: '#991B1B' },
  { slug: 'vela', name: 'Vela', tagline: 'Acoustic Engineering & ANC', accent: '#1E3A8A' },
  { slug: 'solis', name: 'Solis', tagline: 'OLED & QLED Home Cinema', accent: '#3F3F46' },
  { slug: 'strata', name: 'Strata', tagline: 'Smart Home & Air Care', accent: '#065F46' },
  { slug: 'aether', name: 'Aether', tagline: 'Foldable & Ultralight Tech', accent: '#312E81' },
  { slug: 'pulsecore', name: 'PulseCore', tagline: 'Action Cameras & Drones', accent: '#9A3412' },
  { slug: 'zenithra', name: 'Zenithra', tagline: 'Creator Monitors & Studio Gear', accent: '#18181B' },
  { slug: 'voltix', name: 'Voltix', tagline: 'Power Banks & Surge Safety', accent: '#B45309' },
  { slug: 'nordik', name: 'Nordik', tagline: 'Minimalist Audio & Speakers', accent: '#334155' },
  { slug: 'croma', name: 'Croma', tagline: 'Everyday Smartphones', accent: '#4338CA' },
  { slug: 'tecton', name: 'Tecton', tagline: 'Rugged Watches & Armor Cases', accent: '#4D7C0F' },
  { slug: 'brio', name: 'Brio', tagline: 'Smart Kitchen & Appliances', accent: '#0E7490' },
  { slug: 'arca', name: 'Arca', tagline: 'Cables, Hubs & Docks', accent: '#52525B' },
  { slug: 'quanta', name: 'Quanta', tagline: 'High-Refresh Gaming Monitors', accent: '#7C2D12' },
  { slug: 'mirex', name: 'Mirex', tagline: 'Smart Gadgets & Accessories', accent: '#374151' },
] as const;

// 2. Primary Categories (exact 10 in verified order) + 32 Subcategories
const PRIMARY_CATEGORIES = [
  {
    slug: 'phones',
    name: 'Phones',
    imageSrc: '/assets/ai/prod-phone-obsidian.png',
    facetKeys: ['color', 'storage', 'region'],
    count: 45,
    priceRange: [8990, 179990] as [number, number],
    subs: ['flagship-phones', 'midrange-phones', 'budget-phones', 'foldable-phones'],
    description: 'Flagship, midrange, budget, and foldable smartphones with local demo warranty options.',
  },
  {
    slug: 'tablet',
    name: 'Tablet',
    imageSrc: '/assets/ai/prod-tablet.png',
    facetKeys: ['color', 'storage', 'connectivity'],
    count: 20,
    priceRange: [12990, 99990] as [number, number],
    subs: ['wifi-tablets', 'cellular-tablets', 'productivity-tablets'],
    description: 'Slim Wi-Fi, 5G cellular, and stylus-ready productivity tablets.',
  },
  {
    slug: 'laptop',
    name: 'Laptop',
    imageSrc: '/assets/ai/prod-laptop.png',
    facetKeys: ['color', 'ram_storage', 'region'],
    count: 25,
    priceRange: [42990, 229990] as [number, number],
    subs: ['ultrabooks', 'gaming-laptops', 'business-laptops'],
    description: 'Anodized ultrabooks, creator laptops, and high-refresh gaming machines.',
  },
  {
    slug: 'smart-watch',
    name: 'Smart Watch',
    imageSrc: '/assets/ai/prod-watch.png',
    facetKeys: ['color', 'case_size', 'connectivity'],
    count: 18,
    priceRange: [1990, 39990] as [number, number],
    subs: ['fitness-watches', 'premium-watches', 'rugged-watches'],
    description: 'Fitness, titanium flagship, and rugged GPS smart watches.',
  },
  {
    slug: 'gadget',
    name: 'Gadget',
    imageSrc: '/assets/ai/prod-gadget.png',
    facetKeys: ['color', 'kit'],
    count: 20,
    priceRange: [990, 94990] as [number, number],
    subs: ['action-cameras', 'mini-drones', 'smart-trackers'],
    description: '4K pocket cameras, compact drones, gimbals, and smart everyday gadgets.',
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    imageSrc: '/assets/ai/prod-accessory.png',
    facetKeys: ['color', 'wattage'],
    count: 30,
    priceRange: [390, 14990] as [number, number],
    subs: ['chargers', 'cables', 'cases', 'screen-protectors', 'power-banks'],
    description: 'GaN fast chargers, braided cables, protective cases, and power banks.',
  },
  {
    slug: 'sounds',
    name: 'Sounds',
    imageSrc: '/assets/ai/prod-sounds.png',
    facetKeys: ['color', 'connectivity'],
    count: 20,
    priceRange: [1190, 52990] as [number, number],
    subs: ['wireless-earbuds', 'anc-headphones', 'bluetooth-speakers'],
    description: 'True wireless ANC earbuds, studio headphones, and portable speakers.',
  },
  {
    slug: 'smart-tv',
    name: 'Smart TV',
    imageSrc: '/assets/ai/prod-tv.png',
    facetKeys: ['screen_size', 'resolution'],
    count: 10,
    priceRange: [22990, 244990] as [number, number],
    subs: ['led-tv', 'oled-tv', 'qled-tv'],
    description: '4K LED, QLED, and cinema-grade OLED smart televisions.',
  },
  {
    slug: 'home-appliance',
    name: 'Home Appliance',
    imageSrc: '/assets/ai/prod-appliance.png',
    facetKeys: ['color', 'capacity'],
    count: 12,
    priceRange: [2990, 88990] as [number, number],
    subs: ['air-care', 'smart-cleaning', 'kitchen-tech'],
    description: 'Smart HEPA air purifiers, robotic vacuums, and modern kitchen tech.',
  },
  {
    slug: 'monitor',
    name: 'Monitor',
    imageSrc: '/assets/ai/prod-monitor.png',
    facetKeys: ['screen_size', 'refresh_rate'],
    count: 10,
    priceRange: [9490, 96990] as [number, number],
    subs: ['office-monitors', 'gaming-monitors', 'creator-monitors'],
    description: 'Color-accurate 4K creator displays and high-refresh gaming monitors.',
  },
] as const;

const SUB_LABELS: Record<string, string> = {
  'flagship-phones': 'Flagship Phones',
  'midrange-phones': 'Midrange Phones',
  'budget-phones': 'Budget Phones',
  'foldable-phones': 'Foldable Phones',
  'wifi-tablets': 'Wi-Fi Tablets',
  'cellular-tablets': 'Cellular Tablets',
  'productivity-tablets': 'Productivity Tablets',
  ultrabooks: 'Ultrabooks',
  'gaming-laptops': 'Gaming Laptops',
  'business-laptops': 'Business Laptops',
  'fitness-watches': 'Fitness Watches',
  'premium-watches': 'Premium Watches',
  'rugged-watches': 'Rugged Watches',
  'action-cameras': 'Action Cameras',
  'mini-drones': 'Mini Drones',
  'smart-trackers': 'Smart Trackers',
  chargers: 'GaN Chargers',
  cables: 'USB-C Cables',
  cases: 'Armor Cases',
  'screen-protectors': 'Screen Protectors',
  'power-banks': 'Power Banks',
  'wireless-earbuds': 'Wireless Earbuds',
  'anc-headphones': 'ANC Headphones',
  'bluetooth-speakers': 'Bluetooth Speakers',
  'led-tv': '4K LED TV',
  'oled-tv': 'OLED TV',
  'qled-tv': 'QLED TV',
  'air-care': 'Air Care',
  'smart-cleaning': 'Smart Cleaning',
  'kitchen-tech': 'Kitchen Tech',
  'office-monitors': 'Office Monitors',
  'gaming-monitors': 'Gaming Monitors',
  'creator-monitors': 'Creator Monitors',
};

const COLOR_PALETTE = [
  { id: 'obsidian', label: 'Obsidian Black', swatch: '#1A1A1D', phoneImg: '/assets/ai/prod-phone-obsidian.png' },
  { id: 'champagne', label: 'Champagne Gold', swatch: '#D4AF7A', phoneImg: '/assets/ai/prod-phone-gold.png' },
  { id: 'emerald', label: 'Emerald Glass', swatch: '#1B5E4B', phoneImg: '/assets/ai/prod-phone-emerald.png' },
  { id: 'titanium', label: 'Natural Titanium', swatch: '#A6A29A', phoneImg: '/assets/ai/prod-phone-gold.png' },
  { id: 'glacier', label: 'Glacier Silver', swatch: '#DCE1E7', phoneImg: '/assets/ai/prod-phone-obsidian.png' },
];

const MODEL_ADJECTIVES = ['Aster', 'Pulse', 'Forge', 'Slate', 'Nova', 'Apex', 'Edge', 'Prime', 'Core', 'Aura', 'Vibe', 'Aero', 'Flux', 'Luma', 'Vortex'];
const MODEL_SUFFIXES = ['Pro Max', 'Pro', 'Ultra', 'Air', 'Lite', 'SE', 'Plus', '5G', 'Studio', 'Neo', 'Max', 'X'];

function writeBrandSvg(slug: string, name: string, accent: string): string {
  const dir = path.resolve('public/assets/brands');
  ensureDir(dir);
  const filePath = path.join(dir, `${slug}.svg`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80" width="240" height="80">
  <rect width="240" height="80" rx="12" fill="none"/>
  <rect x="24" y="24" width="32" height="32" rx="8" fill="${accent}"/>
  <text x="40" y="46" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">${name.slice(0, 1)}</text>
  <text x="68" y="47" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.03em" fill="#111111">${name}</text>
</svg>`;
  fs.writeFileSync(filePath, svg);
  return `/assets/brands/${slug}.svg`;
}

function writeEditorialSvg(filename: string, title: string, subtitle: string, bgStart: string, bgEnd: string): string {
  const dir = path.resolve('public/assets/editorial');
  ensureDir(dir);
  const filePath = path.join(dir, filename);
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 44);
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 56);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgStart}"/>
      <stop offset="100%" stop-color="${bgEnd}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#g)"/>
  <circle cx="670" cy="95" r="160" fill="#C89D66" fill-opacity="0.16"/>
  <circle cx="110" cy="390" r="120" fill="#FFFFFF" fill-opacity="0.06"/>
  <rect x="48" y="48" width="128" height="30" rx="15" fill="#C89D66" fill-opacity="0.25"/>
  <text x="112" y="68" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#F6DFC0">NOVA JOURNAL</text>
  <text x="48" y="230" font-family="system-ui, sans-serif" font-size="34" font-weight="800" fill="#FFFFFF">${safeTitle}</text>
  <text x="48" y="274" font-family="system-ui, sans-serif" font-size="18" font-weight="400" fill="#D1D5DB">${safeSub}</text>
</svg>`;
  fs.writeFileSync(filePath, svg);
  return `/assets/editorial/${filename}`;
}

function generate() {
  const media: Media[] = [];
  const mediaIndex = new Map<string, Media>();

  function addMedia(m: Media): Media {
    if (!mediaIndex.has(m.id)) {
      media.push(m);
      mediaIndex.set(m.id, m);
    }
    return m;
  }

  // Register AI-generated core images + explicitly labeled procedural fallbacks
  const aiCatalogAssets: Array<{
    id: string;
    src: string;
    alt: string;
    width: number;
    height: number;
    provenance: 'ai-generated' | 'procedural';
    colorValueId?: string;
  }> = [
    { id: 'media-phone-obsidian', src: '/assets/ai/prod-phone-obsidian.jpg', alt: 'NOVA Circuit Obsidian Smartphone studio view', width: 1024, height: 1024, provenance: 'ai-generated', colorValueId: 'obsidian' },
    { id: 'media-phone-gold', src: '/assets/ai/prod-phone-gold.jpg', alt: 'NOVA Circuit Champagne Gold Smartphone studio view', width: 1024, height: 1024, provenance: 'ai-generated', colorValueId: 'champagne' },
    { id: 'media-phone-emerald', src: '/assets/ai/prod-phone-emerald.jpg', alt: 'NOVA Circuit Emerald Smartphone studio view', width: 1024, height: 1024, provenance: 'ai-generated', colorValueId: 'emerald' },
    { id: 'media-tablet', src: '/assets/ai/prod-tablet.jpg', alt: 'Orbit Slate Pro Tablet studio view', width: 1024, height: 1024, provenance: 'ai-generated' },
    { id: 'media-laptop', src: '/assets/ai/prod-laptop.jpg', alt: 'Helio Forge Ultrabook Laptop studio view', width: 1024, height: 1024, provenance: 'ai-generated' },
    { id: 'media-watch', src: '/assets/ai/prod-watch.jpg', alt: 'Lumen Pulse Titanium Smart Watch studio view', width: 1024, height: 1024, provenance: 'ai-generated' },
    { id: 'media-gadget', src: '/assets/ai/prod-gadget.jpg', alt: 'PulseCore 4K Pocket Camera studio view', width: 1024, height: 1024, provenance: 'ai-generated' },
    { id: 'media-accessory', src: '/assets/ai/prod-accessory.jpg', alt: 'AmpNest 65W GaN Charger studio view', width: 1024, height: 1024, provenance: 'ai-generated' },
    { id: 'media-sounds', src: '/assets/ai/prod-sounds.jpg', alt: 'Vela ANC Wireless Earbuds studio view', width: 1024, height: 1024, provenance: 'ai-generated' },
    { id: 'media-tv', src: '/assets/procedural/prod-tv.svg', alt: 'Solis 65-inch OLED Smart TV procedural studio illustration', width: 800, height: 800, provenance: 'procedural' },
    { id: 'media-appliance', src: '/assets/procedural/prod-appliance.svg', alt: 'Strata Smart HEPA Air Purifier procedural studio illustration', width: 800, height: 800, provenance: 'procedural' },
    { id: 'media-monitor', src: '/assets/ai/prod-monitor.jpg', alt: 'Zenithra 32-inch 4K Creator Monitor studio view', width: 1024, height: 1024, provenance: 'ai-generated' },
    { id: 'media-hero-launch', src: '/assets/ai/hero-launch.jpg', alt: 'NOVA Circuit Seasonal Electronics Launch Showcase', width: 1344, height: 768, provenance: 'ai-generated' },
    { id: 'media-hero-flagship', src: '/assets/ai/hero-flagship.jpg', alt: 'NOVA Circuit Flagship Foldable Smartphone Showcase', width: 1344, height: 768, provenance: 'ai-generated' },
    { id: 'media-promo-clearance', src: '/assets/ai/promo-clearance.jpg', alt: 'NOVA Circuit Seasonal Clearance Devices', width: 1344, height: 768, provenance: 'ai-generated' },
    { id: 'media-promo-audio', src: '/assets/procedural/promo-audio.svg', alt: 'Vela Wireless Audio Collection Procedural Banner', width: 1344, height: 768, provenance: 'procedural' },
  ];

  for (const a of aiCatalogAssets) {
    addMedia(a);
  }

  // Categories + Subcategories
  const categories: Category[] = [];
  const catMediaMap: Record<string, string> = {
    phones: 'media-phone-obsidian',
    tablet: 'media-tablet',
    laptop: 'media-laptop',
    'smart-watch': 'media-watch',
    gadget: 'media-gadget',
    accessories: 'media-accessory',
    sounds: 'media-sounds',
    'smart-tv': 'media-tv',
    'home-appliance': 'media-appliance',
    monitor: 'media-monitor',
  };

  PRIMARY_CATEGORIES.forEach((cat, idx) => {
    const catId = `cat-${cat.slug}`;
    categories.push({
      id: catId,
      slug: cat.slug,
      name: cat.name,
      imageId: catMediaMap[cat.slug],
      facetKeys: [...cat.facetKeys],
      order: idx + 1,
      description: cat.description,
    });
    cat.subs.forEach((subSlug, sIdx) => {
      categories.push({
        id: `sub-${subSlug}`,
        slug: subSlug,
        name: SUB_LABELS[subSlug] ?? subSlug,
        parentId: catId,
        imageId: catMediaMap[cat.slug],
        facetKeys: [...cat.facetKeys],
        order: sIdx + 1,
        description: `${SUB_LABELS[subSlug] ?? subSlug} in the NOVA Circuit demo catalog.`,
      });
    });
  });

  // Brands (20)
  const brands: Brand[] = BRAND_DEFS.map((b, i) => {
    const src = writeBrandSvg(b.slug, b.name, b.accent);
    const m = addMedia({
      id: `media-brand-${b.slug}`,
      src,
      alt: `${b.name} wordmark`,
      width: 240,
      height: 80,
      provenance: 'procedural',
    });
    const assignedCats = PRIMARY_CATEGORIES.filter((_, cIdx) => (cIdx + i) % 3 === 0 || i < 4).map(
      (c) => `cat-${c.slug}`
    );
    return {
      id: `brand-${b.slug}`,
      slug: b.slug,
      name: b.name,
      imageId: m.id,
      categoryIds: assignedCats.length > 0 ? assignedCats : ['cat-phones'],
      tagline: b.tagline,
    };
  });

  // Branches (6 fictional branches)
  const branches: Branch[] = [
    {
      id: 'br-gulshan',
      slug: 'gulshan-avenue-demo',
      name: 'NOVA Circuit Flagship — Gulshan Hub (Demo)',
      city: 'Dhaka',
      address: 'Level 4, Plot 18, Circuit Square, Gulshan Avenue, Dhaka 1212 (Fictional)',
      hours: '10:30 AM – 8:30 PM (Closed Tuesday)',
      phone: '+880 1700-000101',
      services: ['Live Device Bar', 'Express Pickup', 'Demo Trade-In Desk', 'Care+ Service'],
    },
    {
      id: 'br-dhanmondi',
      slug: 'dhanmondi-plaza-demo',
      name: 'NOVA Circuit — Dhanmondi Plaza (Demo)',
      city: 'Dhaka',
      address: 'Level 3, Road 27, Satmasjid Arcade, Dhanmondi, Dhaka 1209 (Fictional)',
      hours: '10:30 AM – 8:30 PM (Daily)',
      phone: '+880 1700-000102',
      services: ['Express Pickup', 'Demo EMI Desk', 'Accessory Bar'],
    },
    {
      id: 'br-uttara',
      slug: 'uttara-sector-7-demo',
      name: 'NOVA Circuit — Uttara Sector 7 (Demo)',
      city: 'Dhaka',
      address: 'Level 2, Lakeview Galleria, Sector 7, Uttara, Dhaka 1230 (Fictional)',
      hours: '10:30 AM – 8:30 PM (Closed Wednesday)',
      phone: '+880 1700-000103',
      services: ['Express Pickup', 'Care+ Service'],
    },
    {
      id: 'br-chattogram',
      slug: 'chattogram-gec-demo',
      name: 'NOVA Circuit — Chattogram GEC (Demo)',
      city: 'Chattogram',
      address: 'Level 2, Harbor Point, GEC Circle, Chattogram 4000 (Fictional)',
      hours: '11:00 AM – 8:30 PM (Daily)',
      phone: '+880 1700-000104',
      services: ['Express Pickup', 'Demo Trade-In Desk'],
    },
    {
      id: 'br-sylhet',
      slug: 'sylhet-zindabazar-demo',
      name: 'NOVA Circuit — Sylhet Central (Demo)',
      city: 'Sylhet',
      address: 'Floor 3, Surma Tech Plaza, Zindabazar, Sylhet 3100 (Fictional)',
      hours: '11:00 AM – 8:00 PM (Closed Friday)',
      phone: '+880 1700-000105',
      services: ['Express Pickup', 'Accessory Bar'],
    },
    {
      id: 'br-rajshahi',
      slug: 'rajshahi-shaheb-bazar-demo',
      name: 'NOVA Circuit — Rajshahi Hub (Demo)',
      city: 'Rajshahi',
      address: 'Level 2, Padma Arcade, Shaheb Bazar, Rajshahi 6100 (Fictional)',
      hours: '11:00 AM – 8:00 PM (Daily)',
      phone: '+880 1700-000106',
      services: ['Express Pickup', 'Demo EMI Desk'],
    },
  ];

  // Delivery Zones (6)
  const deliveryZones: DeliveryZone[] = [
    { id: 'zone-dhaka-metro', name: 'Dhaka Metro', areaLabel: 'Inside Dhaka City Corp.', standardFee: bdt(80), expressFee: bdt(180), freeThreshold: bdt(15000), standardDays: '1–2 business days', expressDays: '4–6 hours (Demo)' },
    { id: 'zone-dhaka-sub', name: 'Dhaka Suburbs', areaLabel: 'Savar, Gazipur, Narayanganj, Keraniganj', standardFee: bdt(120), expressFee: bdt(250), freeThreshold: bdt(25000), standardDays: '2–3 business days', expressDays: 'Same/Next day (Demo)' },
    { id: 'zone-chattogram', name: 'Chattogram Metro', areaLabel: 'Chattogram City Areas', standardFee: bdt(140), expressFee: bdt(280), freeThreshold: bdt(30000), standardDays: '2–3 business days', expressDays: '1–2 business days' },
    { id: 'zone-sylhet', name: 'Sylhet Division', areaLabel: 'Sylhet City & Major Upazilas', standardFee: bdt(150), expressFee: bdt(300), freeThreshold: bdt(35000), standardDays: '2–4 business days', expressDays: '1–2 business days' },
    { id: 'zone-rajshahi', name: 'Rajshahi & Khulna', areaLabel: 'Rajshahi, Khulna, Bogura, Jashore', standardFee: bdt(160), expressFee: bdt(320), freeThreshold: bdt(35000), standardDays: '3–4 business days', expressDays: '2 business days' },
    { id: 'zone-nationwide', name: 'Nationwide Standard', areaLabel: 'All Other Districts in Bangladesh', standardFee: bdt(180), expressFee: bdt(360), freeThreshold: bdt(40000), standardDays: '3–5 business days', expressDays: '2–3 business days' },
  ];

  // Badges
  const badges: ProductBadge[] = [
    { id: 'badge-hot', label: 'Hot Product', tone: 'dark', priority: 1 },
    { id: 'badge-top', label: 'Top Selling', tone: 'dark', priority: 2 },
    { id: 'badge-demand', label: 'High Demand', tone: 'dark', priority: 3 },
    { id: 'badge-new', label: 'New Arrival', tone: 'accent', priority: 4 },
    { id: 'badge-exclusive', label: 'Online Exclusive', tone: 'info', priority: 5 },
  ];

  // Care Plans (8)
  const carePlans: CarePlan[] = [
    { id: 'care-shield-12', label: 'NOVA Care+ 1-Year Screen & Drop Shield', durationMonths: 12, price: bdt(3490), coverageSummary: 'Covers 1 accidental screen replacement & liquid diagnostics (demo terms).', exclusions: ['Intentional damage', 'Lost or stolen device'], exclusiveGroup: 'screen-care' },
    { id: 'care-shield-24', label: 'NOVA Care+ 2-Year Total Protection', durationMonths: 24, price: bdt(5990), coverageSummary: 'Covers 2 accidental repairs, battery health swap & express loaner (demo terms).', exclusions: ['Unauthorized third-party repair'], exclusiveGroup: 'screen-care' },
    { id: 'care-warranty-12', label: 'Extended Official Demo Warranty (+12 Mo)', durationMonths: 12, price: bdt(2490), coverageSummary: 'Extends hardware defect warranty by 12 months.', exclusions: ['Physical impact', 'Consumable cables'], exclusiveGroup: 'warranty-ext' },
    { id: 'care-warranty-24', label: 'Extended Official Demo Warranty (+24 Mo)', durationMonths: 24, price: bdt(4290), coverageSummary: 'Extends hardware defect warranty by 24 months with priority bench.', exclusions: ['Physical impact'], exclusiveGroup: 'warranty-ext' },
    { id: 'care-laptop-pro', label: 'Helio Pro 2-Year Laptop Care+', durationMonths: 24, price: bdt(7490), coverageSummary: 'Covers motherboard, display hinge, and thermal service.', exclusions: ['Software data loss'], exclusiveGroup: 'laptop-care' },
    { id: 'care-watch-12', label: 'Wearable Sapphire & Seal Care (12 Mo)', durationMonths: 12, price: bdt(1290), coverageSummary: 'Covers glass cracks and gasket resealing.', exclusions: ['Strap wear'], exclusiveGroup: 'accessory-care' },
    { id: 'care-audio-12', label: 'Audio Replacement Guarantee (12 Mo)', durationMonths: 12, price: bdt(990), coverageSummary: 'One-time replacement for driver or charging case fault.', exclusions: ['Lost single earbud'], exclusiveGroup: 'accessory-care' },
    { id: 'care-power-12', label: 'Surge & Power Replacement Plan (12 Mo)', durationMonths: 12, price: bdt(390), coverageSummary: 'Instant swap for voltage surge or port failure.', exclusions: ['Cut cable insulation'], exclusiveGroup: 'accessory-care' },
  ];

  // Products (210) & Sparse SKUs (500+)
  const products: Product[] = [];
  const skus: SKU[] = [];
  let prodCounter = 1;
  let skuCounter = 1;

  // Featured canonical example products from SEED_AND_BEHAVIOR_SPEC.md
  const HERO_SEEDS: Array<{
    catSlug: string;
    subSlug: string;
    brandSlug: string;
    title: string;
    slug: string;
    regularBdt: number;
    offerBdt: number;
    collections: string[];
  }> = [
    { catSlug: 'phones', subSlug: 'flagship-phones', brandSlug: 'nova-circuit', title: 'Nova Circuit Aster Pro 5G', slug: 'nova-circuit-aster-pro-5g', regularBdt: 128990, offerBdt: 109990, collections: ['flash-sale', 'trending-now', 'most-popular', 'feature-product'] },
    { catSlug: 'tablet', subSlug: 'productivity-tablets', brandSlug: 'orbit', title: 'Orbit Slate 11 Pro', slug: 'orbit-slate-11-pro', regularBdt: 29990, offerBdt: 26990, collections: ['flash-sale', 'new-arrivals', 'feature-product'] },
    { catSlug: 'laptop', subSlug: 'ultrabooks', brandSlug: 'helio', title: 'Helio Forge 14 OLED Ultrabook', slug: 'helio-forge-14-oled-ultrabook', regularBdt: 94990, offerBdt: 87990, collections: ['trending-now', 'most-popular', 'online-exclusive'] },
    { catSlug: 'smart-watch', subSlug: 'premium-watches', brandSlug: 'lumen', title: 'Lumen Pulse Titanium Watch', slug: 'lumen-pulse-titanium-watch', regularBdt: 9990, offerBdt: 7990, collections: ['flash-sale', 'hot-deal', 'new-arrivals'] },
    { catSlug: 'accessories', subSlug: 'chargers', brandSlug: 'ampnest', title: 'AmpNest 30W GaN Compact Charger', slug: 'ampnest-30w-gan-compact-charger', regularBdt: 1790, offerBdt: 1490, collections: ['hot-deal', 'most-popular'] },
  ];

  const usedSlugs = new Set<string>();

  for (const cat of PRIMARY_CATEGORIES) {
    const catId = `cat-${cat.slug}`;
    const heroForCat = HERO_SEEDS.filter((h) => h.catSlug === cat.slug);
    const catBrands = brands.filter((b) => b.categoryIds.includes(catId));
    const brandPool = catBrands.length > 0 ? catBrands : brands.slice(0, 5);

    for (let i = 0; i < cat.count; i++) {
      const hero = heroForCat[i];
      const brand = hero
        ? brands.find((b) => b.slug === hero.brandSlug)!
        : brandPool[i % brandPool.length];
      const subSlug = hero ? hero.subSlug : cat.subs[i % cat.subs.length];

      let title: string;
      let slug: string;
      if (hero) {
        title = hero.title;
        slug = hero.slug;
      } else {
        const adj = MODEL_ADJECTIVES[(prodCounter + i) % MODEL_ADJECTIVES.length];
        const suf = MODEL_SUFFIXES[(prodCounter * 3 + i) % MODEL_SUFFIXES.length];
        const gen = 10 + ((prodCounter + i) % 9);
        title = `${brand.name} ${adj} ${gen} ${suf}`;
        slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (usedSlugs.has(slug)) slug = `${slug}-${prodCounter}`;
      }
      usedSlugs.add(slug);

      const productId = `prod-${String(prodCounter).padStart(3, '0')}`;
      const [minP, maxP] = cat.priceRange;
      const baseRegularBdt = hero
        ? hero.regularBdt
        : Math.round((minP + rng.next() * (maxP - minP)) / 100) * 100 - 10;
      const discountPct = hero ? 0 : rng.chance(0.78) ? rng.int(5, 28) : 0;
      const baseOfferBdt = hero
        ? hero.offerBdt
        : discountPct > 0
          ? Math.max(100, Math.round((baseRegularBdt * (100 - discountPct)) / 100 / 10) * 10)
          : baseRegularBdt;

      // Build category-specific option groups + sparse SKU tuples
      const options: OptionGroup[] = [];
      const productMediaIds: string[] = [catMediaMap[cat.slug]];
      if (cat.slug === 'phones') {
        productMediaIds.push('media-phone-gold', 'media-phone-emerald');
      }

      const skuTuples: Array<{
        values: Record<string, string>;
        priceDeltaBdt: number;
        mediaIds: string[];
        stock: number;
        preorder: boolean;
      }> = [];

      if (cat.slug === 'phones') {
        const colors = COLOR_PALETTE.slice(0, 3);
        const storages = ['128GB / 8GB', '256GB / 12GB', '512GB / 16GB'];
        const regions = ['Official BD', 'International'];
        options.push(
          {
            id: `${productId}-opt-color`,
            key: 'color',
            label: 'Color',
            required: true,
            order: 1,
            values: [
              ...colors.map((c, idx) => ({ id: c.id, label: c.label, swatch: c.swatch, visible: true, order: idx + 1 })),
              { id: 'hidden-prototype', label: 'Prototype Red', swatch: '#DC2626', visible: false, order: 99 },
            ],
          },
          {
            id: `${productId}-opt-storage`,
            key: 'storage',
            label: 'RAM & Storage',
            required: true,
            order: 2,
            values: storages.map((s, idx) => ({ id: `st-${idx}`, label: s, visible: true, order: idx + 1 })),
          },
          {
            id: `${productId}-opt-region`,
            key: 'region',
            label: 'Region',
            required: true,
            order: 3,
            values: regions.map((r, idx) => ({ id: `reg-${idx}`, label: r, visible: true, order: idx + 1 })),
          }
        );

        // Intentionally sparse matrix: omit emerald+512GB and champagne+International on some SKUs to exercise sparse resolver!
        colors.forEach((col, cIdx) => {
          storages.forEach((_, sIdx) => {
            if (cIdx === 2 && sIdx === 2) return; // sparse gap
            const rIdx = (cIdx + sIdx) % 2;
            const mediaForCol =
              col.id === 'champagne'
                ? ['media-phone-gold', 'media-phone-obsidian']
                : col.id === 'emerald'
                  ? ['media-phone-emerald', 'media-phone-obsidian']
                  : ['media-phone-obsidian', 'media-phone-gold'];
            skuTuples.push({
              values: {
                [`${productId}-opt-color`]: col.id,
                [`${productId}-opt-storage`]: `st-${sIdx}`,
                [`${productId}-opt-region`]: `reg-${rIdx}`,
              },
              priceDeltaBdt: sIdx * 9000 + rIdx * 2000,
              mediaIds: mediaForCol,
              stock: cIdx === 2 && sIdx === 1 && i % 3 === 0 ? 0 : rng.int(2, 18),
              preorder: cIdx === 2 && sIdx === 1 && i % 6 === 0,
            });
          });
        });
      } else if (cat.slug === 'laptop') {
        const colors = [COLOR_PALETTE[0], COLOR_PALETTE[4]];
        const configs = ['16GB / 512GB SSD', '24GB / 1TB SSD'];
        options.push(
          {
            id: `${productId}-opt-color`,
            key: 'color',
            label: 'Finish',
            required: true,
            order: 1,
            values: colors.map((c, idx) => ({ id: c.id, label: c.label, swatch: c.swatch, visible: true, order: idx + 1 })),
          },
          {
            id: `${productId}-opt-ram`,
            key: 'ram_storage',
            label: 'Memory & Storage',
            required: true,
            order: 2,
            values: configs.map((s, idx) => ({ id: `cfg-${idx}`, label: s, visible: true, order: idx + 1 })),
          }
        );
        colors.forEach((col, cIdx) => {
          configs.forEach((_, sIdx) => {
            if (cIdx === 1 && sIdx === 1 && i % 2 === 0) return; // sparse gap
            skuTuples.push({
              values: { [`${productId}-opt-color`]: col.id, [`${productId}-opt-ram`]: `cfg-${sIdx}` },
              priceDeltaBdt: sIdx * 18000,
              mediaIds: ['media-laptop'],
              stock: rng.int(2, 12),
              preorder: false,
            });
          });
        });
      } else if (cat.slug === 'tablet') {
        const storages = ['128GB', '256GB'];
        const nets = ['Wi-Fi', '5G Cellular'];
        options.push(
          {
            id: `${productId}-opt-storage`,
            key: 'storage',
            label: 'Storage',
            required: true,
            order: 1,
            values: storages.map((s, idx) => ({ id: `st-${idx}`, label: s, visible: true, order: idx + 1 })),
          },
          {
            id: `${productId}-opt-conn`,
            key: 'connectivity',
            label: 'Network',
            required: true,
            order: 2,
            values: nets.map((s, idx) => ({ id: `net-${idx}`, label: s, visible: true, order: idx + 1 })),
          }
        );
        storages.forEach((_, sIdx) => {
          nets.forEach((_, nIdx) => {
            if (sIdx === 0 && nIdx === 1 && i % 2 === 1) return;
            skuTuples.push({
              values: { [`${productId}-opt-storage`]: `st-${sIdx}`, [`${productId}-opt-conn`]: `net-${nIdx}` },
              priceDeltaBdt: sIdx * 6000 + nIdx * 8000,
              mediaIds: ['media-tablet'],
              stock: rng.int(3, 15),
              preorder: false,
            });
          });
        });
      } else if (cat.slug === 'accessories' && i % 3 === 0) {
        // Zero-option single-SKU accessory (e.g. AmpNest 30W charger)
        skuTuples.push({
          values: {},
          priceDeltaBdt: 0,
          mediaIds: ['media-accessory'],
          stock: rng.int(5, 25),
          preorder: false,
        });
      } else {
        // 2-variant option group (color or size)
        const isSizeCat = cat.slug === 'smart-tv' || cat.slug === 'monitor';
        const vals = isSizeCat
          ? [
              { id: 'sz-1', label: cat.slug === 'smart-tv' ? '55 Inch 4K' : '27 Inch QHD', visible: true, order: 1 },
              { id: 'sz-2', label: cat.slug === 'smart-tv' ? '65 Inch 4K' : '32 Inch 4K', visible: true, order: 2 },
            ]
          : [
              { id: 'obsidian', label: 'Obsidian Black', swatch: '#1A1A1D', visible: true, order: 1 },
              { id: 'glacier', label: 'Glacier Silver', swatch: '#DCE1E7', visible: true, order: 2 },
            ];
        const optId = `${productId}-opt-main`;
        options.push({
          id: optId,
          key: isSizeCat ? 'screen_size' : 'color',
          label: isSizeCat ? 'Screen Size' : 'Color',
          required: true,
          order: 1,
          values: vals,
        });
        vals.forEach((v, idx) => {
          skuTuples.push({
            values: { [optId]: v.id },
            priceDeltaBdt: idx * (isSizeCat ? 15000 : 0),
            mediaIds: [catMediaMap[cat.slug]],
            stock: idx === 1 && i % 7 === 0 ? 0 : rng.int(2, 20),
            preorder: idx === 1 && i % 11 === 0,
          });
        });
      }

      const eligibleCare =
        cat.slug === 'phones' || cat.slug === 'tablet'
          ? ['care-shield-12', 'care-shield-24', 'care-warranty-12']
          : cat.slug === 'laptop'
            ? ['care-laptop-pro', 'care-warranty-24']
            : cat.slug === 'smart-watch'
              ? ['care-watch-12']
              : cat.slug === 'sounds'
                ? ['care-audio-12']
                : ['care-power-12', 'care-warranty-12'];

      // Create SKUs
      skuTuples.forEach((t, tIdx) => {
        const reg = bdt(baseRegularBdt + t.priceDeltaBdt);
        const off = Math.min(reg, bdt(baseOfferBdt + t.priceDeltaBdt));
        const stock = t.stock;
        const branchStock: Record<string, number> = {};
        let remaining = stock;
        branches.forEach((br, bIdx) => {
          if (remaining <= 0) {
            branchStock[br.id] = 0;
          } else if (bIdx === branches.length - 1) {
            branchStock[br.id] = remaining;
            remaining = 0;
          } else {
            const alloc = Math.min(remaining, rng.int(0, Math.max(1, Math.ceil(remaining / 2))));
            branchStock[br.id] = alloc;
            remaining -= alloc;
          }
        });
        const booking = Math.min(off, bdt(Math.max(500, Math.round((off / 100) * 0.1 / 100) * 100)));
        skus.push({
          id: `sku-${String(skuCounter).padStart(4, '0')}`,
          productId,
          code: `NC-${cat.slug.slice(0, 3).toUpperCase()}-${String(prodCounter).padStart(3, '0')}-${tIdx + 1}`,
          values: t.values,
          published: true,
          stock,
          regular: reg,
          offer: off,
          mediaIds: t.mediaIds,
          branchStock,
          carePlanIds: eligibleCare,
          preorder: t.preorder,
          booking,
          points: Math.max(10, Math.floor(off / 10000)),
        });
        skuCounter++;
      });

      const prodCollections = hero
        ? hero.collections
        : [
            ...(i < 3 ? ['flash-sale'] : []),
            ...(i % 4 === 0 ? ['trending-now'] : []),
            ...(i % 5 === 0 ? ['new-arrivals'] : []),
            ...(i % 6 === 0 ? ['most-popular'] : []),
            ...(discountPct >= 15 ? ['hot-deal'] : []),
            ...(i % 7 === 0 ? ['feature-product'] : []),
            ...(i % 8 === 0 ? ['online-exclusive'] : []),
          ];

      const prodBadges: string[] = [];
      if (prodCollections.includes('flash-sale')) prodBadges.push('badge-hot');
      else if (prodCollections.includes('most-popular')) prodBadges.push('badge-top');
      else if (prodCollections.includes('trending-now')) prodBadges.push('badge-demand');
      else if (prodCollections.includes('new-arrivals')) prodBadges.push('badge-new');
      else if (prodCollections.includes('online-exclusive')) prodBadges.push('badge-exclusive');

      const dayOffset = (prodCounter * 3) % 90;
      const createdDate = new Date(Date.parse('2026-11-30T10:00:00Z') - dayOffset * 86400000).toISOString();

      products.push({
        id: productId,
        slug,
        title,
        categoryIds: [catId, `sub-${subSlug}`],
        primaryCategoryId: catId,
        subcategoryId: `sub-${subSlug}`,
        brandId: brand.id,
        options,
        mediaIds: productMediaIds,
        specs: {
          Brand: brand.name,
          Category: cat.name,
          Series: SUB_LABELS[subSlug] ?? subSlug,
          Warranty: '12 Months NOVA Demo Service Warranty',
          Display: cat.slug === 'phones' ? '6.78" LTPO AMOLED, 120Hz, 3000 nits' : cat.slug === 'laptop' ? '14.2" 2.8K OLED, 120Hz, 100% DCI-P3' : 'Precision Calibrated Panel / Module',
          Processor: cat.slug === 'phones' ? 'Octa-Core 4nm Flagship SoC' : cat.slug === 'laptop' ? '12-Core Hybrid Performance CPU' : 'Smart Low-Power Controller',
          Battery: cat.slug === 'phones' ? '5500 mAh, 80W Wired / 50W Wireless' : cat.slug === 'laptop' ? '72Wh, 100W USB-C PD' : 'Optimized Long-Life Power',
          Connectivity: 'Wi-Fi 6E, Bluetooth 5.4, USB-C',
        },
        keySpecs: [
          `Engineered by ${brand.name} — ${SUB_LABELS[subSlug] ?? cat.name}`,
          cat.slug === 'phones' ? 'Display: 6.78" 120Hz AMOLED, Gorilla Armor Glass' : `Category: ${cat.name} Flagship Demo Build`,
          'Connectivity: Wi-Fi 6E, Bluetooth 5.4, Multi-Region Support',
          'Demo Coverage: Eligible for NOVA Care+ & Local Branch Pickup',
        ],
        description: `${title} is a fictional NOVA Circuit demo product designed to test multi-variant SKU selection, transparent BDT pricing, care plans, compatible bundles, and responsive storefront workflows.`,
        badgeIds: prodBadges,
        published: true,
        createdAt: createdDate,
        popularity: 1000 - prodCounter * 2 + rng.int(0, 150),
        collections: prodCollections,
        warrantySummary: '1-Year NOVA Circuit Demo Service Warranty',
      });

      prodCounter++;
    }
  }

  // Compatible accessory bundles (30 links)
  const phoneSkus = skus.filter((s) => s.code.startsWith('NC-PHO-')).slice(0, 20);
  const accSkus = skus.filter((s) => s.code.startsWith('NC-ACC-') || s.code.startsWith('NC-SOU-')).slice(0, 15);
  const bundles: Bundle[] = [];
  for (let i = 0; i < 30; i++) {
    const parent = phoneSkus[i % phoneSkus.length];
    const acc = accSkus[i % accSkus.length];
    bundles.push({
      id: `bundle-${String(i + 1).padStart(2, '0')}`,
      parentSkuId: parent.id,
      accessorySkuId: acc.id,
      price: Math.max(bdt(250), Math.round(acc.offer * 0.85)),
    });
  }

  // Campaigns (12: 6 active, 2 scheduled, 4 expired relative to 2026-12-01T12:00:00+06:00)
  const campaignDefs: Array<{
    slug: string;
    title: string;
    subtitle: string;
    description: string;
    imageId: string;
    startsAt: string;
    endsAt: string;
    catSlug?: string;
    stackable: boolean;
    discountPercent: number;
  }> = [
    { slug: 'stock-clearance-offer', title: 'Winter Stock Clearance Offer', subtitle: 'Free Home Delivery | Demo EMI Available', description: 'Up to 35% off selected flagship phones, tablets, and laptops in our seasonal clearance.', imageId: 'media-promo-clearance', startsAt: '2026-11-15T00:00:00+06:00', endsAt: '2026-12-30T23:59:59+06:00', stackable: false, discountPercent: 25 },
    { slug: 'the-best-deals-in-the-country-on-official-products', title: 'Best Deals on Official Demo Tech', subtitle: 'Verified Demo Warranty & Instant Dispatch', description: 'Curated flagship devices with transparent BDT pricing and flexible demo installment plans.', imageId: 'media-hero-launch', startsAt: '2026-11-20T00:00:00+06:00', endsAt: '2026-12-28T23:59:59+06:00', catSlug: 'phones', stackable: true, discountPercent: 18 },
    { slug: 'protect-your-phone-up-to-80-off', title: 'Protect Your Device — Up to 50% Off', subtitle: 'Cases, GaN Chargers & Screen Shields', description: 'Pair your smartphone with AmpNest GaN chargers and Tacton armor accessories.', imageId: 'media-hero-flagship', startsAt: '2026-11-25T00:00:00+06:00', endsAt: '2026-12-25T23:59:59+06:00', catSlug: 'accessories', stackable: true, discountPercent: 40 },
    { slug: 'latest-earbuds-up-to-50-off', title: 'Latest Wireless Audio — Up to 45% Off', subtitle: 'ANC Earbuds, Studio Headphones & Speakers', description: 'Upgrade your everyday sound with Vela and Nordik acoustic gear.', imageId: 'media-promo-audio', startsAt: '2026-11-18T00:00:00+06:00', endsAt: '2026-12-26T23:59:59+06:00', catSlug: 'sounds', stackable: true, discountPercent: 35 },
    { slug: 'all-latest-smartwatches-up-to-30-off', title: 'Smart Watches & Fitness — Up to 30% Off', subtitle: 'Titanium, GPS & Everyday Health Trackers', description: 'Lumen and Tecton smart watches with Sapphire Care+ add-ons.', imageId: 'media-promo-clearance', startsAt: '2026-11-10T00:00:00+06:00', endsAt: '2026-12-22T23:59:59+06:00', catSlug: 'smart-watch', stackable: true, discountPercent: 30 },
    { slug: 'online-exclusive-up-to-50-off', title: 'Online Exclusive Drops — Up to 40% Off', subtitle: 'Web-Only Demo Bundles & Bonus Points', description: 'Exclusive laptops, creator monitors, and smart home essentials available online.', imageId: 'media-hero-launch', startsAt: '2026-11-28T00:00:00+06:00', endsAt: '2026-12-31T23:59:59+06:00', catSlug: 'laptop', stackable: false, discountPercent: 20 },
    // 2 Scheduled
    { slug: 'new-year-creator-week', title: 'New Year Creator Week (Upcoming)', subtitle: 'Starts Jan 1, 2027', description: 'Upcoming savings on Helio ultrabooks and Zenithra 4K monitors.', imageId: 'media-hero-flagship', startsAt: '2027-01-01T00:00:00+06:00', endsAt: '2027-01-15T23:59:59+06:00', catSlug: 'monitor', stackable: true, discountPercent: 15 },
    { slug: 'smart-home-spring-fest', title: 'Smart Home Refresh (Upcoming)', subtitle: 'Starts Jan 20, 2027', description: 'Scheduled showcase for Strata air care and Solis OLED TVs.', imageId: 'media-promo-audio', startsAt: '2027-01-20T00:00:00+06:00', endsAt: '2027-02-05T23:59:59+06:00', catSlug: 'home-appliance', stackable: true, discountPercent: 20 },
    // 4 Expired
    { slug: 'limited-time-offer', title: 'November Flash Drop (Ended)', subtitle: 'Campaign concluded', description: 'This limited-time flash campaign has ended. Browse active deals instead.', imageId: 'media-promo-clearance', startsAt: '2026-11-01T00:00:00+06:00', endsAt: '2026-11-15T23:59:59+06:00', catSlug: 'phones', stackable: false, discountPercent: 22 },
    { slug: 'autumn-audio-weekend', title: 'Autumn Audio Weekend (Ended)', subtitle: 'Campaign concluded', description: 'Expired audio promotion preserved for campaign state verification.', imageId: 'media-promo-audio', startsAt: '2026-10-10T00:00:00+06:00', endsAt: '2026-10-18T23:59:59+06:00', catSlug: 'sounds', stackable: true, discountPercent: 25 },
    { slug: 'back-to-campus-laptops', title: 'Campus Computing Fest (Ended)', subtitle: 'Campaign concluded', description: 'Expired student laptop and tablet offer.', imageId: 'media-hero-launch', startsAt: '2026-09-01T00:00:00+06:00', endsAt: '2026-09-30T23:59:59+06:00', catSlug: 'laptop', stackable: true, discountPercent: 15 },
    { slug: 'monsoon-gadget-fest', title: 'Monsoon Gadget Fest (Ended)', subtitle: 'Campaign concluded', description: 'Expired gadget and smart watch campaign.', imageId: 'media-hero-flagship', startsAt: '2026-08-01T00:00:00+06:00', endsAt: '2026-08-20T23:59:59+06:00', catSlug: 'gadget', stackable: true, discountPercent: 20 },
  ];

  const campaigns: Campaign[] = campaignDefs.map((c, idx) => {
    const pool = c.catSlug
      ? products.filter((p) => p.primaryCategoryId === `cat-${c.catSlug}`).slice(0, 16)
      : products.slice(0, 20);
    return {
      id: `camp-${String(idx + 1).padStart(2, '0')}`,
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      imageId: c.imageId,
      startsAt: c.startsAt,
      endsAt: c.endsAt,
      productIds: pool.map((p) => p.id),
      priority: idx + 1,
      stackable: c.stackable,
      discountPercent: c.discountPercent,
    };
  });

  // Coupons (8)
  const coupons: Coupon[] = [
    { code: 'NOVA10', label: '10% Off Storewide (Max ৳5,000)', type: 'percent', value: 10, minBasket: bdt(5000), maxDiscount: bdt(5000), startsAt: '2026-11-01T00:00:00+06:00', endsAt: '2027-01-31T23:59:59+06:00', stackableWithCampaign: true },
    { code: 'SAVE1500', label: '৳1,500 Off Orders Over ৳20,000', type: 'fixed', value: bdt(1500), minBasket: bdt(20000), startsAt: '2026-11-01T00:00:00+06:00', endsAt: '2027-01-31T23:59:59+06:00', stackableWithCampaign: true },
    { code: 'AUDIO20', label: '20% Off Sounds (Max ৳3,000)', type: 'percent', value: 20, minBasket: bdt(2000), maxDiscount: bdt(3000), eligibleCategoryIds: ['cat-sounds'], startsAt: '2026-11-01T00:00:00+06:00', endsAt: '2027-01-31T23:59:59+06:00', stackableWithCampaign: true },
    { code: 'ACC500', label: '৳500 Off Accessories', type: 'fixed', value: bdt(500), minBasket: bdt(1200), eligibleCategoryIds: ['cat-accessories'], startsAt: '2026-11-01T00:00:00+06:00', endsAt: '2027-01-31T23:59:59+06:00', stackableWithCampaign: true },
    { code: 'NOSTACK15', label: '15% Off (Non-Stackable With Flash)', type: 'percent', value: 15, minBasket: bdt(10000), maxDiscount: bdt(8000), startsAt: '2026-11-01T00:00:00+06:00', endsAt: '2027-01-31T23:59:59+06:00', stackableWithCampaign: false },
    { code: 'EXPIRED25', label: 'Expired November Promo', type: 'percent', value: 25, minBasket: bdt(1000), startsAt: '2026-10-01T00:00:00+06:00', endsAt: '2026-11-20T23:59:59+06:00', stackableWithCampaign: true },
    { code: 'FUTURE500', label: 'Upcoming 2027 Promo', type: 'fixed', value: bdt(500), minBasket: bdt(3000), startsAt: '2027-01-01T00:00:00+06:00', endsAt: '2027-02-01T23:59:59+06:00', stackableWithCampaign: true },
    { code: 'VIP5000', label: '৳5,000 Off Flagship Orders Over ৳80,000', type: 'fixed', value: bdt(5000), minBasket: bdt(80000), startsAt: '2026-11-01T00:00:00+06:00', endsAt: '2027-01-31T23:59:59+06:00', stackableWithCampaign: true },
  ];

  // Gift Credits (4)
  const giftCredits: GiftCredit[] = [
    { code: 'GIFT2000', label: 'Demo Gift Credit (৳2,000)', balance: bdt(2000), expiresAt: '2027-06-30T23:59:59+06:00' },
    { code: 'GIFT10000', label: 'Circuit Elite Gift Voucher (৳10,000)', balance: bdt(10000), expiresAt: '2027-06-30T23:59:59+06:00' },
    { code: 'GIFTZERO', label: 'Redeemed Demo Voucher (৳0)', balance: 0, expiresAt: '2027-06-30T23:59:59+06:00' },
    { code: 'GIFTOLD', label: 'Expired Demo Voucher', balance: bdt(5000), expiresAt: '2026-10-01T23:59:59+06:00' },
  ];

  // Fixture Customers (4)
  const customers: Customer[] = [
    {
      id: 'cust-01',
      name: 'Nadia Rahman (Demo)',
      email: 'nadia.demo@example.invalid',
      phone: '+880 1711-000101',
      tier: 'Circuit Elite',
      points: 4850,
      addresses: [
        { id: 'addr-01', label: 'Home (Demo)', recipient: 'Nadia Rahman', phone: '+880 1711-000101', zoneId: 'zone-dhaka-metro', street: 'House 12, Road 9, Banani, Dhaka', city: 'Dhaka', isDefault: true },
        { id: 'addr-02', label: 'Studio (Demo)', recipient: 'Nadia Rahman', phone: '+880 1711-000101', zoneId: 'zone-dhaka-metro', street: 'Level 5, Tech Park, Karwan Bazar, Dhaka', city: 'Dhaka' },
      ],
    },
    {
      id: 'cust-02',
      name: 'Tanvir Ahmed (Demo)',
      email: 'tanvir.demo@example.invalid',
      phone: '+880 1711-000202',
      tier: 'Plus',
      points: 1620,
      addresses: [
        { id: 'addr-03', label: 'Primary (Demo)', recipient: 'Tanvir Ahmed', phone: '+880 1711-000202', zoneId: 'zone-chattogram', street: 'Apt 4B, Nasirabad Housing, Chattogram', city: 'Chattogram', isDefault: true },
      ],
    },
    {
      id: 'cust-03',
      name: 'Farhana Kabir (Demo)',
      email: 'farhana.demo@example.invalid',
      phone: '+880 1711-000303',
      tier: 'Standard',
      points: 420,
      addresses: [
        { id: 'addr-04', label: 'Residence (Demo)', recipient: 'Farhana Kabir', phone: '+880 1711-000303', zoneId: 'zone-sylhet', street: 'Plot 7, Amberkhana, Sylhet', city: 'Sylhet', isDefault: true },
      ],
    },
    {
      id: 'cust-04',
      name: 'Rafiq Hasan (Demo)',
      email: 'rafiq.demo@example.invalid',
      phone: '+880 1711-000404',
      tier: 'Plus',
      points: 2150,
      addresses: [
        { id: 'addr-05', label: 'Office (Demo)', recipient: 'Rafiq Hasan', phone: '+880 1711-000404', zoneId: 'zone-dhaka-sub', street: 'Sector 4, Uttara North, Dhaka', city: 'Dhaka', isDefault: true },
      ],
    },
  ];

  // Mock Orders (20 across 4 fixture customers)
  const statuses: Order['shippingStatus'][] = ['delivered', 'out_for_delivery', 'shipped', 'processing', 'confirmed'];
  const orders: Order[] = [];
  for (let i = 0; i < 20; i++) {
    const cust = customers[i % customers.length];
    const prod = products[i * 5];
    const sku = skus.find((s) => s.productId === prod.id)!;
    const status = statuses[i % statuses.length];
    const ref = `NC-2026-${String(1001 + i)}`;
    const createdAt = new Date(Date.parse('2026-11-30T10:00:00Z') - i * 2 * 86400000).toISOString();
    orders.push({
      id: `ord-${String(i + 1).padStart(3, '0')}`,
      reference: ref,
      customerId: cust.id,
      customerName: cust.name,
      customerPhone: cust.phone,
      createdAt,
      lines: [
        {
          lineKey: `${sku.id}::care[]::bundle[]`,
          skuId: sku.id,
          productId: prod.id,
          quantity: 1,
          carePlanIds: [],
          bundleIds: [],
        },
      ],
      quote: {
        lines: [
          {
            lineKey: `${sku.id}::care[]::bundle[]`,
            skuId: sku.id,
            productId: prod.id,
            title: prod.title,
            skuCode: sku.code,
            variantLabel: 'Standard Demo Spec',
            quantity: 1,
            unitRegular: sku.regular,
            unitOffer: sku.offer,
            lineSubtotal: sku.offer,
            careTotal: 0,
            bundleTotal: 0,
            careLabels: [],
            bundleLabels: [],
          },
        ],
        subtotal: sku.offer,
        care: 0,
        bundle: 0,
        discount: 0,
        shipping: 0,
        giftCredit: 0,
        total: sku.offer,
        amountDue: sku.offer,
        bookingMinimum: sku.booking,
        earnedPoints: sku.points,
        warnings: [],
      },
      shippingAddress: cust.addresses[0],
      deliveryMethod: i % 3 === 0 ? 'express' : 'standard',
      paymentMethod: i % 2 === 0 ? 'cod' : 'demo_mfs',
      shippingStatus: status,
      paymentStatus: status === 'delivered' ? 'paid_demo' : 'cod_pending',
      timeline: [
        { timestamp: createdAt, status: 'Order Placed (Demo)', location: 'NOVA Circuit Online', note: 'Demo order recorded locally.' },
        ...(status !== 'confirmed' ? [{ timestamp: createdAt, status: 'Quality Check & Packed', location: 'Dhaka Central Fulfillment (Demo)', note: 'Serial & demo warranty logged.' }] : []),
        ...(status === 'shipped' || status === 'out_for_delivery' || status === 'delivered' ? [{ timestamp: createdAt, status: 'Dispatched', location: cust.addresses[0].city, note: 'Handed to demo courier partner.' }] : []),
        ...(status === 'delivered' ? [{ timestamp: createdAt, status: 'Delivered', location: cust.addresses[0].street, note: 'Signed by recipient (demo).' }] : []),
      ],
      demo: true,
    });
  }

  // Reviews (30 clearly labeled demo reviews)
  const reviewTitles = ['Crisp display and fast charging', 'Great BDT value for daily work', 'Solid build quality and thermals', 'Impressive battery longevity', 'Clean packaging and quick demo delivery'];
  const reviews: Review[] = Array.from({ length: 30 }, (_, idx) => {
    const prod = products[idx % 15];
    return {
      id: `rev-${String(idx + 1).padStart(2, '0')}`,
      productId: prod.id,
      authorName: `${customers[idx % customers.length].name.split(' ')[0]} (Demo Reviewer)`,
      rating: 4 + (idx % 2),
      title: reviewTitles[idx % reviewTitles.length],
      body: `Fictional demo review for ${prod.title}. Tested camera, battery, and everyday responsiveness under simulated conditions.`,
      createdAt: new Date(Date.parse('2026-11-28T09:00:00Z') - idx * 86400000).toISOString(),
      verifiedDemo: true,
    };
  });

  // Articles (15)
  const articleTopics = [
    ['Buying Guide', 'How to Choose a Flagship Smartphone in 2026', 'Compare LTPO displays, battery efficiency, and regional SIM bands.'],
    ['Audio', 'Active Noise Cancellation Explained for Commuters', 'Understanding hybrid ANC, transparency modes, and codec latency.'],
    ['Computing', 'OLED vs IPS Laptops for Creative Workflows', 'Color gamut, sustained brightness, and battery trade-offs compared.'],
    ['Wearables', 'Smart Watch Health Sensors: What Matters Most', 'Dual-band GPS, sapphire crystal durability, and multi-day battery tips.'],
    ['Charging', 'Why GaN Fast Chargers Run Cooler and Smaller', 'A practical guide to USB-C PD 3.1 wattage and cable ratings.'],
    ['Home Cinema', 'OLED vs QLED Smart TVs for Bright Living Rooms', 'Peak luminance, contrast ratio, and 120Hz gaming ports explained.'],
    ['Tablets', 'Turning a 12-Inch Tablet into a Travel Workstation', 'Keyboard folios, low-latency styluses, and external monitor output.'],
    ['Monitors', '27-Inch QHD vs 32-Inch 4K for Desk Ergonomics', 'Pixel density, scaling, and refresh rates for hybrid work and gaming.'],
    ['Air Care', 'Selecting a HEPA Air Purifier by Room Size', 'Understanding CADR ratings, filter stages, and quiet night modes.'],
    ['Gadgets', 'Pocket 4K Action Cameras for Weekend Creators', 'Stabilization, low-light sensors, and quick-release mount ecosystems.'],
    ['Trade-In', 'Preparing Your Old Device for a Smooth Trade-In', 'Checklist for backups, battery health, and cosmetic grading.'],
    ['Care+', 'When Extended Hardware Protection Makes Sense', 'Comparing screen shield coverage against standard manufacturer terms.'],
    ['EMI Guide', 'Understanding Transparent Monthly Installments', 'How to evaluate tenure, processing fees, and total repayment.'],
    ['Accessories', 'Essential USB-C Hubs and Travel Power Kits', 'Avoiding voltage drops with certified multi-port adapters.'],
    ['Store News', 'Inside the NOVA Circuit Demo Experience Bar', 'How hands-on testing stations help buyers compare screens side by side.'],
  ];

  const articles: Article[] = articleTopics.map(([category, title, excerpt], idx) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const imgSrc = writeEditorialSvg(
      `article-${idx + 1}.svg`,
      title,
      excerpt,
      idx % 2 === 0 ? '#181410' : '#1E242B',
      idx % 2 === 0 ? '#3D2914' : '#2D3748'
    );
    const m = addMedia({
      id: `media-article-${idx + 1}`,
      src: imgSrc,
      alt: title,
      width: 800,
      height: 450,
      provenance: 'procedural',
    });
    return {
      id: `art-${String(idx + 1).padStart(2, '0')}`,
      slug,
      category,
      title,
      excerpt,
      imageId: m.id,
      publishedAt: new Date(Date.parse('2026-11-29T08:00:00Z') - idx * 3 * 86400000).toISOString().slice(0, 10),
      readMinutes: 4 + (idx % 4),
      sections: [
        { heading: 'Overview', body: `${excerpt} This original NOVA Circuit editorial guide provides neutral, practical criteria for comparing hardware specifications.` },
        { heading: 'Key Factors to Compare', body: 'Focus on sustained real-world performance, port selection, thermal stability, and after-sales service clarity rather than headline numbers alone.' },
        { heading: 'Demo Storefront Note', body: 'All product examples, prices in BDT, and warranty references in this article belong to the fictional NOVA Circuit demo catalog.' },
      ],
    };
  });

  // FAQs (20)
  const faqs: FAQ[] = [
    ['Orders', 'Is NOVA Circuit a real online store?', 'No. NOVA Circuit is a local frontend simulation built to demonstrate a complete electronics storefront experience with fictional BDT data.'],
    ['Orders', 'How do I place a demo order?', 'Add any sellable SKU to your cart, open Checkout, select a fictional address and simulated payment method, and confirm. No real payment is processed.'],
    ['Orders', 'Can I track my demo order?', 'Yes. Visit /order-tracking and enter any order reference (such as NC-2026-1001) along with the matching demo phone suffix.'],
    ['Orders', 'Why is my checkout blocked when the cart is empty?', 'Empty-cart checkout is intentionally blocked so every order contains at least one validated sellable SKU.'],
    ['Products', 'How do sparse product variants work?', 'Only real published SKU tuples can be purchased. Incompatible combinations automatically adjust or show an explicit unavailable state.'],
    ['Products', 'Why does an item show Offer Price and Regular Price?', 'The Offer Price applies to cash/card/MFS demo orders, while Regular Price is used as the principal for demo EMI installment plans.'],
    ['Products', 'What is NOVA Care+?', 'NOVA Care+ is a fictional protection plan add-on that can be selected per eligible SKU on the product detail page.'],
    ['Products', 'Do add-on bundles stay in my cart if I remove the main device?', 'No. Compatible bundle add-ons are attached to their parent cart line and are removed automatically if the parent item is removed.'],
    ['Payments', 'Are credit card numbers or OTPs collected?', 'Never. Demo payment methods (COD, Demo Card, Demo MFS) simulate confirmation without requesting real payment credentials.'],
    ['Payments', 'How do coupons and gift vouchers differ?', 'Coupons reduce the eligible merchandise subtotal before shipping; Gift Credits act as tender after the order total and cap at amount due.'],
    ['Payments', 'How does the EMI calculator work?', 'It uses a transparent fictional fee schedule across 3 to 24 months to show principal, demo fee, monthly payment, and total repayment.'],
    ['Delivery', 'How are delivery fees calculated?', 'Fees depend on the selected fictional delivery zone, delivery speed (Standard vs Express), and free-shipping threshold.'],
    ['Delivery', 'Can I pick up a demo order from a branch?', 'Yes. Choose Store Pickup during checkout to waive delivery fees and pick from 6 fictional branches.'],
    ['Delivery', 'Do branch availability indicators show exact stock counts?', 'No. Public UI only displays status labels (In Stock, Limited, Out of Stock) to keep raw inventory private.'],
    ['Services', 'How does Pre-Order work?', 'Submit a sourcing request on /pre-order. It creates a local demo inquiry ID rather than charging you immediately.'],
    ['Services', 'How does Trade-In work?', 'Sign in with a demo fixture profile, select your fictional device condition, and review an instant simulated estimate.'],
    ['Services', 'Can I upload attachments on the Feedback page?', 'Yes. Local image or PDF files up to 5 MB are validated and previewed strictly in your browser with zero network upload.'],
    ['Account', 'How does demo sign-in work?', 'Select one of the 4 fictional fixture accounts or create a local session on /auth/login. No passwords are stored.'],
    ['Account', 'Where is my cart and order history saved?', 'In a versioned browser localStorage store with automatic fallback and a one-click reset control.'],
    ['Privacy', 'Does this storefront send any data to external servers?', 'No. All catalog, cart, checkout, and service workflows run 100% locally in your browser.'],
  ].map(([category, question, answer], idx) => ({
    id: `faq-${String(idx + 1).padStart(2, '0')}`,
    category,
    question,
    answer,
  }));

  // All 15 Policy routes
  const POLICY_SLUGS: Array<[string, string, string]> = [
    ['product-disclaimer-policy', 'Product Disclaimer Policy', 'Explains how fictional demo specifications, pricing, and imagery are presented.'],
    ['membership-policy', 'Membership Policy', 'Outlines NOVA Circuit demo membership tiers (Standard, Plus, Circuit Elite).'],
    ['pre-order-policy', 'Pre-Order Policy', 'Details how sourcing inquiries, optional demo deposits, and timelines work.'],
    ['affiliate-policy', 'Affiliate Policy', 'Sample affiliate disclosure for this local storefront demonstration.'],
    ['cookies-policy', 'Cookies & Local Storage Policy', 'Explains versioned browser localStorage used for cart, wishlist, and demo sessions.'],
    ['data-protection-policy', 'Data Protection Policy', 'Confirms zero external transmission of personal or payment information.'],
    ['loyalty-program-policy', 'Loyalty Program Policy', 'Describes how demo purchase points are calculated on qualifying orders.'],
    ['terms-conditions', 'Terms & Conditions', 'General demo terms governing the simulated NOVA Circuit storefront.'],
    ['refund-policy', 'Refund Policy', 'Fictional refund timelines and eligibility criteria for demo orders.'],
    ['privacy-policy', 'Privacy Policy', 'Explains local-only browser storage and fictional fixture identity usage.'],
    ['warranty-policy', 'Warranty Policy', 'Sample hardware warranty and NOVA Care+ demo coverage guidelines.'],
    ['exchange-policy', 'Exchange & Trade-In Policy', 'Simulated device exchange grading and valuation disclaimer.'],
    ['delivery-policy', 'Delivery Policy', 'Fictional delivery zones, standard/express windows, and branch pickup rules.'],
    ['emi-policy', 'EMI Policy', 'Transparent demo installment calculation rules and non-binding notice.'],
    ['cancellation-policy', 'Cancellation Policy', 'How simulated orders can be cancelled prior to dispatch.'],
  ];

  const policies: Policy[] = POLICY_SLUGS.map(([slug, title, summary]) => ({
    slug,
    title,
    version: '1.0-demo',
    effectiveDate: '2026-12-01',
    summary,
    sections: [
      {
        heading: '1. Non-Legal Demo Notice',
        paragraphs: [
          `This ${title} is original sample copy created exclusively for the NOVA Circuit local frontend simulation. It does not constitute a binding legal agreement or commercial guarantee.`,
        ],
      },
      {
        heading: '2. Scope & Simulated Rules',
        paragraphs: [
          summary,
          'All monetary values are denominated in fictional BDT (integer paisa internally), and all workflows execute locally in your browser without contacting any real retailer or payment processor.',
        ],
      },
      {
        heading: '3. Questions & Local Reset',
        paragraphs: [
          'You may submit a local demo inquiry through /support or clear your simulated local state at any time from your demo account page.',
        ],
      },
    ],
  }));

  // Jobs (6)
  const jobs: JobListing[] = [
    { id: 'job-01', slug: 'frontend-commerce-engineer', title: 'Senior Frontend Commerce Engineer (Demo)', department: 'Engineering', location: 'Dhaka (Hybrid)', type: 'Hybrid', summary: 'Build high-craft TypeScript storefront experiences and design systems.', responsibilities: ['Own responsive catalog and PDP architecture', 'Maintain WCAG 2.2 AA accessibility standards', 'Write deterministic Vitest and Playwright coverage'], requirements: ['4+ years React & TypeScript', 'Strong CSS layout and performance intuition'], postedAt: '2026-11-22' },
    { id: 'job-02', slug: 'product-merchandising-lead', title: 'Catalog & Merchandising Lead (Demo)', department: 'Merchandising', location: 'Dhaka', type: 'Full-time', summary: 'Curate seasonal collections, sparse SKU taxonomies, and campaign calendars.', responsibilities: ['Manage category facet architecture', 'Coordinate launch campaigns and bundles'], requirements: ['3+ years electronics retail merchandising', 'Strong analytical skills'], postedAt: '2026-11-24' },
    { id: 'job-03', slug: 'content-writer', title: 'Tech Editorial Content Writer (Demo)', department: 'Content', location: 'Remote / Dhaka', type: 'Hybrid', summary: 'Author clear buying guides, hardware explainers, and product copy.', responsibilities: ['Write weekly buying guides and product specs', 'Maintain neutral, accurate technical tone'], requirements: ['Portfolio of consumer electronics writing', 'Clear editorial structure'], postedAt: '2026-11-25' },
    { id: 'job-04', slug: 'customer-care-specialist', title: 'Care+ Support Specialist (Demo)', department: 'Support', location: 'Chattogram', type: 'Full-time', summary: 'Assist customers with warranty diagnostics, trade-in grading, and branch pickups.', responsibilities: ['Resolve support tickets promptly', 'Coordinate branch pickup reservations'], requirements: ['2+ years consumer tech support', 'Empathetic communication'], postedAt: '2026-11-26' },
    { id: 'job-05', slug: 'supply-chain-coordinator', title: 'Branch Inventory Coordinator (Demo)', department: 'Operations', location: 'Dhaka', type: 'Full-time', summary: 'Balance multi-branch stock availability and fulfillment SLAs.', responsibilities: ['Monitor regional stock distribution', 'Optimize express delivery routing'], requirements: ['Experience in retail logistics', 'Spreadsheet and ERP proficiency'], postedAt: '2026-11-27' },
    { id: 'job-06', slug: 'ui-visual-designer', title: 'Visual & Industrial Asset Designer (Demo)', department: 'Design', location: 'Dhaka (Hybrid)', type: 'Contract', summary: 'Craft cohesive product photography direction and seasonal campaign visuals.', responsibilities: ['Design campaign banners and packaging graphics', 'Maintain brand token consistency'], requirements: ['Strong portfolio in commerce visual design', 'Mastery of Figma and studio lighting'], postedAt: '2026-11-28' },
  ];

  // Announcements & Press (8)
  const announcements: Announcement[] = [
    { id: 'ann-01', slug: 'gulshan-experience-bar-opening', kind: 'announcement', title: 'NOVA Circuit Opens Gulshan Live Experience Hub (Demo)', source: 'NOVA Circuit Newsroom', publishedAt: '2026-11-28', summary: 'Hands-on testing stations for phones, laptops, and ANC audio.', body: 'Our fictional flagship hub in Gulshan features calibrated display walls, acoustic booths, and an instant pickup counter.' },
    { id: 'ann-02', slug: 'winter-clearance-schedule', kind: 'announcement', title: 'Winter Clearance & Online Exclusive Calendar Announced', source: 'NOVA Circuit Merchandising', publishedAt: '2026-11-25', summary: 'Six active seasonal offers live through December 2026.', body: 'Explore transparent BDT discounts, stackable promo codes, and compatible accessory bundles across 10 categories.' },
    { id: 'ann-03', slug: 'care-plus-expansion', kind: 'announcement', title: 'Expanded NOVA Care+ Coverage Across Laptops & Wearables', source: 'NOVA Circuit Services', publishedAt: '2026-11-20', summary: 'New 24-month protection options now available at SKU selection.', body: 'Customers can now review clear coverage terms and exclusions directly on every eligible product page.' },
    { id: 'ann-04', slug: 'sylhet-rajshahi-pickup', kind: 'announcement', title: 'Same-Day Demo Branch Pickup Launches in Sylhet & Rajshahi', source: 'NOVA Circuit Operations', publishedAt: '2026-11-15', summary: 'Six fictional branches now support live availability checks.', body: 'Check branch availability status on any product detail page before placing a store pickup order.' },
    { id: 'ann-05', slug: 'techpulse-review-storefront', kind: 'press', title: 'TechPulse Digest Highlights NOVA Circuit Transparent BDT Pricing (Demo)', source: 'TechPulse Digest (Fictional)', publishedAt: '2026-11-26', summary: 'Praise for integer-accurate quotes and zero-surprise checkout.', body: 'Industry observers highlighted the clear distinction between offer prices, regular EMI principals, and gift credits.' },
    { id: 'ann-06', slug: 'dhaka-circuit-weekly-feature', kind: 'press', title: 'Inside the Minimalist Design Language of NOVA Circuit', source: 'Circuit Weekly (Fictional)', publishedAt: '2026-11-19', summary: 'How warm obsidian-and-bronze accents elevate electronics discovery.', body: 'A look at typography, sparse SKU clarity, and mobile-first ergonomics in modern commerce.' },
    { id: 'ann-07', slug: 'green-packaging-pledge', kind: 'press', title: 'NOVA Circuit Adopts 100% Recyclable Demo Parcel Sleeves', source: 'EcoRetail Journal (Fictional)', publishedAt: '2026-11-12', summary: 'Eliminating single-use foam inserts across simulated deliveries.', body: 'All six regional fulfillment hubs now use molded fiber trays for smartphones and wearables.' },
    { id: 'ann-08', slug: 'creator-monitor-benchmark', kind: 'press', title: 'Zenithra 32-Inch 4K Monitor Tops Fictional Creator Benchmarks', source: 'StudioGear Review (Fictional)', publishedAt: '2026-11-05', summary: 'Factory-calibrated color accuracy at accessible BDT pricing.', body: 'Reviewed for color consistency, USB-C power delivery, and ergonomic aluminum stand design.' },
  ];

  // Sample Support Inquiries (5)
  const inquiries: ServiceInquiry[] = [
    { id: 'INQ-DEMO-1001', type: 'support', createdAt: '2026-11-28T10:15:00+06:00', status: 'in_review_demo', payload: { name: 'Nadia Rahman', email: 'nadia.demo@example.invalid', product: 'Nova Circuit Aster Pro 5G', message: 'Confirming NOVA Care+ activation steps.' } },
    { id: 'INQ-DEMO-1002', type: 'preorder', createdAt: '2026-11-27T14:20:00+06:00', status: 'received_demo', payload: { name: 'Tanvir Ahmed', productName: 'Helio Forge 16 Studio Max', subject: 'Custom 32GB RAM inquiry' } },
    { id: 'INQ-DEMO-1003', type: 'corporate', createdAt: '2026-11-26T11:00:00+06:00', status: 'in_review_demo', payload: { company: 'Apex Digital Labs (Fictional)', contactName: 'Rafiq Hasan', email: 'rafiq.demo@example.invalid', meetingDate: '2026-12-08' } },
    { id: 'INQ-DEMO-1004', type: 'feedback', createdAt: '2026-11-25T16:40:00+06:00', status: 'received_demo', payload: { name: 'Farhana Kabir', subject: 'Smooth branch pickup experience', description: 'Loved the clear stock status indicator.' } },
    { id: 'INQ-DEMO-1005', type: 'trade-in', createdAt: '2026-11-24T09:30:00+06:00', status: 'received_demo', payload: { deviceModel: 'Nova Circuit Aster 14', condition: 'good', estimatedValueBdt: 38500 } },
  ];

  // Home configuration
  const homeConfig: HomeSectionConfig = {
    tickerItems: [
      { id: 'tick-1', text: 'NOVA Circuit Aster Pro 5G — Ready Demo Stock & Express Dhaka Delivery', to: '/product/nova-circuit-aster-pro-5g' },
      { id: 'tick-2', text: 'Winter Clearance Offer — Up to 35% Off Selected Phones, Tablets & Laptops', to: '/offer/stock-clearance-offer' },
      { id: 'tick-3', text: 'Demo Trade-In Estimator — Upgrade Your Old Device with Transparent Valuation', to: '/trade-in' },
      { id: 'tick-4', text: 'Use Code NOVA10 for 10% Off Storewide (Local Frontend Simulation)', to: '/offer' },
    ],
    heroSlides: [
      {
        id: 'hero-1',
        eyebrow: 'SEASONAL LAUNCH SHOWCASE',
        title: 'Next-Gen Smart Devices, Up to 40% Off',
        subtitle: 'Explore flagship smartphones, titanium watches, and ANC audio across 6 demo hubs.',
        ctaLabel: 'Explore Active Offers',
        to: '/offer/stock-clearance-offer',
        imageId: 'media-hero-launch',
      },
      {
        id: 'hero-2',
        eyebrow: 'FLAGSHIP ARCHITECTURE',
        title: 'Nova Circuit Aster Pro 5G',
        subtitle: 'Titanium frame, 120Hz LTPO AMOLED, sparse multi-region SKUs & NOVA Care+ ready.',
        ctaLabel: 'Shop Aster Pro 5G',
        to: '/product/nova-circuit-aster-pro-5g',
        imageId: 'media-hero-flagship',
      },
      {
        id: 'hero-3',
        eyebrow: 'ACOUSTIC PRECISION',
        title: 'Vela Studio & Wireless Audio Fest',
        subtitle: 'Save up to 45% on hybrid ANC earbuds, headphones, and minimalist speakers.',
        ctaLabel: 'Shop Audio Deals',
        to: '/offer/latest-earbuds-up-to-50-off',
        imageId: 'media-promo-audio',
      },
    ],
    promoPairOne: [
      { id: 'p1-a', title: 'Winter Stock Clearance', subtitle: 'Up to 35% off flagship phones & tablets', to: '/offer/stock-clearance-offer', imageId: 'media-promo-clearance' },
      { id: 'p1-b', title: 'Vela Wireless Audio Fest', subtitle: 'ANC earbuds & speakers up to 45% off', to: '/offer/latest-earbuds-up-to-50-off', imageId: 'media-promo-audio' },
    ],
    clipBanners: [
      { id: 'clip-1', title: 'Helio Forge 14 OLED', subtitle: 'Ultralight creator performance — Online Exclusive', to: '/product/helio-forge-14-oled-ultrabook', imageId: 'media-hero-flagship' },
      { id: 'clip-2', title: 'AmpNest GaN Charging Kit', subtitle: 'Compact 30W–100W fast chargers & braided cables', to: '/categories/accessories', imageId: 'media-hero-launch' },
    ],
    promoPairTwo: [
      { id: 'p2-a', title: 'Smart Watches & Fitness', subtitle: 'Titanium GPS & sapphire wearables', to: '/categories/smart-watch', imageId: 'media-promo-clearance' },
      { id: 'p2-b', title: '4K Creator & Gaming Monitors', subtitle: 'Color-accurate displays for desk setups', to: '/categories/monitor', imageId: 'media-promo-audio' },
    ],
  };

  const dataset: SeedDataset = {
    meta: {
      seed: SEED,
      fixtureClock: FIXTURE_CLOCK,
      generatedAt: FIXTURE_CLOCK,
      version: '1.0.0',
    },
    categories,
    brands,
    media,
    badges,
    products,
    skus,
    campaigns,
    carePlans,
    bundles,
    coupons,
    giftCredits,
    deliveryZones,
    branches,
    customers,
    orders,
    reviews,
    articles,
    faqs,
    policies,
    jobs,
    announcements,
    inquiries,
    homeConfig,
  };

  ensureDir(path.resolve('src/data/seed'));
  fs.writeFileSync(path.resolve('src/data/seed/dataset.json'), JSON.stringify(dataset, null, 2));

  // Asset manifest
  ensureDir(path.resolve('public/assets'));
  const manifest = {
    generatedAt: FIXTURE_CLOCK,
    totalAssets: media.length,
    aiGeneratedCount: media.filter((m) => m.provenance === 'ai-generated').length,
    proceduralCount: media.filter((m) => m.provenance === 'procedural').length,
    assets: media.map((m) => ({
      id: m.id,
      path: m.src,
      alt: m.alt,
      width: m.width,
      height: m.height,
      provenance: m.provenance,
      colorValueId: m.colorValueId ?? null,
    })),
  };
  fs.writeFileSync(path.resolve('public/assets/asset-manifest.json'), JSON.stringify(manifest, null, 2));

  // Local sitemap.xml
  const staticUrls = [
    '/', '/categories', '/brands', '/offer', '/pre-order', '/trending-now', '/new-arrivals',
    '/most-popular', '/hot-deal', '/feature-product', '/online-exclusive', '/trade-in',
    '/support', '/corporate', '/feedback', '/stores', '/blogs', '/about-us', '/career',
    '/press-coverage', '/announcement', '/faq', '/sitemap',
    ...PRIMARY_CATEGORIES.map((c) => `/categories/${c.slug}`),
    ...brands.map((b) => `/brands/${b.slug}`),
    ...campaigns.map((c) => `/offer/${c.slug}`),
    ...policies.map((p) => `/${p.slug}`),
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${staticUrls
    .map((u) => `  <url><loc>https://novacircuit.example.invalid${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.resolve('public/sitemap.xml'), sitemapXml);

  console.log(
    `Generated deterministic seed dataset: ${products.length} products, ${skus.length} sparse SKUs, ${categories.length} categories/subcategories, ${brands.length} brands, ${campaigns.length} campaigns, ${orders.length} orders.`
  );
}

generate();
