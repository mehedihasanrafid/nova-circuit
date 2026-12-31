import rawDataset from '@/data/seed/dataset.json';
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
  Order,
  Policy,
  Product,
  ProductBadge,
  PublicSKU,
  Review,
  SeedDataset,
  ServiceInquiry,
  SKU,
} from '@/data/schemas/types';
import { toPublicSKU } from '@/domain/sku/resolver';

const dataset = rawDataset as unknown as SeedDataset;

const mediaById = new Map<string, Media>(dataset.media.map((m) => [m.id, m]));
const badgeById = new Map<string, ProductBadge>(dataset.badges.map((b) => [b.id, b]));
const brandById = new Map<string, Brand>(dataset.brands.map((b) => [b.id, b]));
const brandBySlug = new Map<string, Brand>(dataset.brands.map((b) => [b.slug, b]));
const categoryById = new Map<string, Category>(dataset.categories.map((c) => [c.id, c]));
const categoryBySlug = new Map<string, Category>(dataset.categories.map((c) => [c.slug, c]));
const productById = new Map<string, Product>(dataset.products.map((p) => [p.id, p]));
const productBySlug = new Map<string, Product>(dataset.products.map((p) => [p.slug, p]));
const internalSkuById = new Map<string, SKU>(dataset.skus.map((s) => [s.id, s]));
const carePlanById = new Map<string, CarePlan>(dataset.carePlans.map((c) => [c.id, c]));
const bundleById = new Map<string, Bundle>(dataset.bundles.map((b) => [b.id, b]));
const deliveryZoneById = new Map<string, DeliveryZone>(dataset.deliveryZones.map((z) => [z.id, z]));

const publicSkusByProduct = new Map<string, PublicSKU[]>();
for (const sku of dataset.skus) {
  const arr = publicSkusByProduct.get(sku.productId) ?? [];
  arr.push(toPublicSKU(sku));
  publicSkusByProduct.set(sku.productId, arr);
}

export const catalogRepo = {
  meta: dataset.meta,
  homeConfig: dataset.homeConfig as HomeSectionConfig,

  getMedia(id: string): Media | undefined {
    return mediaById.get(id);
  },
  getMediaSrc(id: string): string {
    return mediaById.get(id)?.src ?? '/assets/ai/prod-phone-obsidian.jpg';
  },
  getBadge(id: string): ProductBadge | undefined {
    return badgeById.get(id);
  },

  getPrimaryCategories(): Category[] {
    return dataset.categories.filter((c) => !c.parentId).sort((a, b) => a.order - b.order);
  },
  getSubcategories(parentId: string): Category[] {
    return dataset.categories.filter((c) => c.parentId === parentId).sort((a, b) => a.order - b.order);
  },
  getAllCategories(): Category[] {
    return dataset.categories;
  },
  getCategoryById(id: string): Category | undefined {
    return categoryById.get(id);
  },
  getCategoryBySlug(slug: string): Category | undefined {
    return categoryBySlug.get(slug);
  },
  getCategoriesMap(): Map<string, Category> {
    return categoryById;
  },

  getBrands(): Brand[] {
    return dataset.brands;
  },
  getBrandById(id: string): Brand | undefined {
    return brandById.get(id);
  },
  getBrandBySlug(slug: string): Brand | undefined {
    return brandBySlug.get(slug);
  },
  getBrandsMap(): Map<string, Brand> {
    return brandById;
  },

  getProducts(): Product[] {
    return dataset.products;
  },
  getProductsMap(): Map<string, Product> {
    return productById;
  },
  getProductById(id: string): Product | undefined {
    return productById.get(id);
  },
  getProductBySlug(slug: string): Product | undefined {
    return productBySlug.get(slug);
  },
  getProductsByCollection(collectionKey: string): Product[] {
    return dataset.products.filter((p) => p.published && p.collections.includes(collectionKey));
  },

  getPublicSkusForProduct(productId: string): PublicSKU[] {
    return publicSkusByProduct.get(productId) ?? [];
  },
  getPublicSkusMap(): Map<string, PublicSKU[]> {
    return publicSkusByProduct;
  },
  /** Internal repo access used only by quote engine (never expose stock counts directly in UI). */
  getInternalSkusMap(): Map<string, SKU> {
    return internalSkuById;
  },

  getCampaigns(): Campaign[] {
    return dataset.campaigns;
  },
  getCampaignBySlug(slug: string): Campaign | undefined {
    return dataset.campaigns.find((c) => c.slug === slug);
  },

  getCarePlans(): CarePlan[] {
    return dataset.carePlans;
  },
  getCarePlansMap(): Map<string, CarePlan> {
    return carePlanById;
  },
  getBundlesForSku(skuId: string): Bundle[] {
    return dataset.bundles.filter((b) => b.parentSkuId === skuId);
  },
  getBundlesMap(): Map<string, Bundle> {
    return bundleById;
  },

  getCoupons(): Coupon[] {
    return dataset.coupons;
  },
  findCoupon(code: string): Coupon | undefined {
    const norm = code.trim().toUpperCase();
    return dataset.coupons.find((c) => c.code.toUpperCase() === norm);
  },
  getGiftCredits(): GiftCredit[] {
    return dataset.giftCredits;
  },
  findGiftCredit(code: string): GiftCredit | undefined {
    const norm = code.trim().toUpperCase();
    return dataset.giftCredits.find((g) => g.code.toUpperCase() === norm);
  },

  getDeliveryZones(): DeliveryZone[] {
    return dataset.deliveryZones;
  },
  getDeliveryZoneById(id: string): DeliveryZone | undefined {
    return deliveryZoneById.get(id);
  },
  getBranches(): Branch[] {
    return dataset.branches;
  },
  getCustomers(): Customer[] {
    return dataset.customers;
  },
  getCustomerById(id: string): Customer | undefined {
    return dataset.customers.find((c) => c.id === id);
  },
  getSeedOrders(): Order[] {
    return dataset.orders;
  },
  getReviewsForProduct(productId: string): Review[] {
    return dataset.reviews.filter((r) => r.productId === productId);
  },
  getArticles(): Article[] {
    return dataset.articles;
  },
  getArticleBySlug(slug: string): Article | undefined {
    return dataset.articles.find((a) => a.slug === slug);
  },
  getFaqs(): FAQ[] {
    return dataset.faqs;
  },
  getPolicies(): Policy[] {
    return dataset.policies;
  },
  getPolicyBySlug(slug: string): Policy | undefined {
    return dataset.policies.find((p) => p.slug === slug);
  },
  getJobs(): JobListing[] {
    return dataset.jobs;
  },
  getJobBySlug(slug: string): JobListing | undefined {
    return dataset.jobs.find((j) => j.slug === slug);
  },
  getAnnouncements(kind?: 'press' | 'announcement'): Announcement[] {
    return kind ? dataset.announcements.filter((a) => a.kind === kind) : dataset.announcements;
  },
  getSeedInquiries(): ServiceInquiry[] {
    return dataset.inquiries;
  },
};
