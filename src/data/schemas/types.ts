export type Id = string;
/** Integer paisa (100 paisa = 1 BDT). Never use floats for money. */
export type Money = number;

export type Availability = 'available' | 'out_of_stock' | 'preorder' | 'unavailable';

export interface Category {
  id: Id;
  slug: string;
  name: string;
  parentId?: Id;
  imageId: Id;
  facetKeys: string[];
  order: number;
  description: string;
}

export interface Brand {
  id: Id;
  slug: string;
  name: string;
  imageId: Id;
  categoryIds: Id[];
  tagline: string;
}

export interface Media {
  id: Id;
  src: string;
  alt: string;
  width: number;
  height: number;
  provenance: 'ai-generated' | 'procedural' | 'licensed';
  colorValueId?: Id;
}

export interface OptionValue {
  id: Id;
  label: string;
  swatch?: string;
  visible: boolean;
  order: number;
}

export interface OptionGroup {
  id: Id;
  key: string;
  label: string;
  required: boolean;
  values: OptionValue[];
  order: number;
}

export interface ProductBadge {
  id: Id;
  label: string;
  tone: 'accent' | 'dark' | 'success' | 'warning' | 'info';
  priority: number;
}

export interface Product {
  id: Id;
  slug: string;
  title: string;
  categoryIds: Id[];
  primaryCategoryId: Id;
  subcategoryId?: Id;
  brandId: Id;
  options: OptionGroup[];
  mediaIds: Id[];
  specs: Record<string, string>;
  keySpecs: string[];
  description: string;
  badgeIds: Id[];
  published: boolean;
  createdAt: string;
  popularity: number;
  collections: string[];
  warrantySummary: string;
}

/** Internal SKU record stored in seed/mock repository (never leak raw stock counts to UI). */
export interface SKU {
  id: Id;
  productId: Id;
  code: string;
  values: Record<Id, Id>;
  published: boolean;
  stock: number;
  regular: Money;
  offer: Money;
  mediaIds: Id[];
  branchStock: Record<Id, number>;
  carePlanIds: Id[];
  preorder: boolean;
  booking: Money;
  points: number;
}

/** Public DTO exposed to presentation layer — omits raw stock counts. */
export interface PublicSKU {
  id: Id;
  productId: Id;
  code: string;
  values: Record<Id, Id>;
  availability: Availability;
  maxOrderQty: number;
  regular: Money;
  offer: Money;
  mediaIds: Id[];
  branchAvailability: Record<Id, 'in_stock' | 'limited' | 'out_of_stock'>;
  carePlanIds: Id[];
  preorder: boolean;
  booking: Money;
  points: number;
}

export interface Campaign {
  id: Id;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  imageId: Id;
  startsAt: string;
  endsAt: string;
  productIds: Id[];
  priority: number;
  stackable: boolean;
  discountPercent?: number;
  ruleId?: Id;
}

export interface CarePlan {
  id: Id;
  label: string;
  durationMonths: number;
  price: Money;
  coverageSummary: string;
  exclusions: string[];
  exclusiveGroup?: string;
}

export interface Bundle {
  id: Id;
  parentSkuId: Id;
  accessorySkuId: Id;
  price: Money;
}

export interface CartLine {
  lineKey: string;
  skuId: Id;
  productId: Id;
  quantity: number;
  carePlanIds: Id[];
  bundleIds: Id[];
}

export interface Coupon {
  code: string;
  label: string;
  type: 'percent' | 'fixed';
  value: number; // percent integer (1..100) or fixed paisa
  minBasket: Money;
  maxDiscount?: Money;
  eligibleCategoryIds?: Id[];
  eligibleSkuIds?: Id[];
  startsAt: string;
  endsAt: string;
  stackableWithCampaign: boolean;
}

export interface GiftCredit {
  code: string;
  label: string;
  balance: Money;
  expiresAt: string;
}

export interface DeliveryZone {
  id: Id;
  name: string;
  areaLabel: string;
  standardFee: Money;
  expressFee: Money;
  freeThreshold: Money;
  standardDays: string;
  expressDays: string;
}

export interface Branch {
  id: Id;
  slug: string;
  name: string;
  city: string;
  address: string;
  hours: string;
  phone: string;
  services: string[];
}

export interface QuoteLineDetail {
  lineKey: string;
  skuId: Id;
  productId: Id;
  title: string;
  skuCode: string;
  variantLabel: string;
  quantity: number;
  unitRegular: Money;
  unitOffer: Money;
  lineSubtotal: Money;
  careTotal: Money;
  bundleTotal: Money;
  careLabels: string[];
  bundleLabels: string[];
}

export interface Quote {
  lines: QuoteLineDetail[];
  subtotal: Money;
  care: Money;
  bundle: Money;
  discount: Money;
  shipping: Money;
  giftCredit: Money;
  total: Money;
  amountDue: Money;
  bookingMinimum: Money;
  earnedPoints: number;
  appliedCouponCode?: string;
  appliedGiftCode?: string;
  warnings: string[];
}

export interface Address {
  id: Id;
  label: string;
  recipient: string;
  phone: string;
  zoneId: Id;
  street: string;
  city: string;
  isDefault?: boolean;
}

export interface Customer {
  id: Id;
  name: string;
  email: string;
  phone: string;
  tier: 'Standard' | 'Plus' | 'Circuit Elite';
  points: number;
  addresses: Address[];
}

export interface TrackingEvent {
  timestamp: string;
  status: string;
  location: string;
  note: string;
}

export interface Order {
  id: Id;
  reference: string;
  customerId: Id;
  customerName: string;
  customerPhone: string;
  createdAt: string;
  lines: CartLine[];
  quote: Quote;
  shippingAddress: Address;
  deliveryMethod: 'standard' | 'express' | 'pickup';
  paymentMethod: 'cod' | 'demo_card' | 'demo_mfs';
  shippingStatus: 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'cod_pending' | 'paid_demo' | 'refunded_demo';
  idempotencyKey?: string;
  timeline: TrackingEvent[];
  demo: true;
}

export interface Review {
  id: Id;
  productId: Id;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  verifiedDemo: true;
}

export interface Article {
  id: Id;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  imageId: Id;
  publishedAt: string;
  readMinutes: number;
  sections: Array<{ heading: string; body: string }>;
}

export interface FAQ {
  id: Id;
  category: string;
  question: string;
  answer: string;
}

export interface Policy {
  slug: string;
  title: string;
  version: string;
  effectiveDate: string;
  summary: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
}

export interface JobListing {
  id: Id;
  slug: string;
  title: string;
  department: string;
  location: string;
  type: 'Full-time' | 'Hybrid' | 'Contract';
  summary: string;
  responsibilities: string[];
  requirements: string[];
  postedAt: string;
}

export interface Announcement {
  id: Id;
  slug: string;
  kind: 'press' | 'announcement';
  title: string;
  source: string;
  publishedAt: string;
  summary: string;
  body: string;
}

export interface ServiceInquiry {
  id: Id;
  type: 'preorder' | 'support' | 'corporate' | 'feedback' | 'trade-in' | 'career';
  createdAt: string;
  status: 'received_demo' | 'in_review_demo';
  payload: Record<string, string | number | boolean | undefined>;
}

export interface HomeSectionConfig {
  tickerItems: Array<{ id: string; text: string; to: string }>;
  heroSlides: Array<{
    id: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    to: string;
    imageId: Id;
  }>;
  promoPairOne: Array<{ id: string; title: string; subtitle: string; to: string; imageId: Id }>;
  clipBanners: Array<{ id: string; title: string; subtitle: string; to: string; imageId: Id }>;
  promoPairTwo: Array<{ id: string; title: string; subtitle: string; to: string; imageId: Id }>;
}

export interface SeedDataset {
  meta: {
    seed: number;
    fixtureClock: string;
    generatedAt: string;
    version: string;
  };
  categories: Category[];
  brands: Brand[];
  media: Media[];
  badges: ProductBadge[];
  products: Product[];
  skus: SKU[];
  campaigns: Campaign[];
  carePlans: CarePlan[];
  bundles: Bundle[];
  coupons: Coupon[];
  giftCredits: GiftCredit[];
  deliveryZones: DeliveryZone[];
  branches: Branch[];
  customers: Customer[];
  orders: Order[];
  reviews: Review[];
  articles: Article[];
  faqs: FAQ[];
  policies: Policy[];
  jobs: JobListing[];
  announcements: Announcement[];
  inquiries: ServiceInquiry[];
  homeConfig: HomeSectionConfig;
}
