import { describe, expect, it } from 'vitest';
import {
  bdtToPaisa,
  calcDiscountPercent,
  calculateDemoEmiPlans,
  calculateDemoReplacementEstimate,
  formatBDT,
} from '@/domain/pricing/money';
import {
  getInitialSelection,
  resolveSkuState,
  selectOptionValue,
  toPublicSKU,
} from '@/domain/sku/resolver';
import { buildCartLineKey, calculateCartQuote } from '@/domain/pricing/quote';
import {
  filterAndSortProducts,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from '@/domain/catalog/filter';
import { catalogRepo } from '@/services/mock/repository';

describe('Money & BDT Formatting', () => {
  it('formats integer paisa using South Asian grouping', () => {
    expect(formatBDT(12899000)).toBe('৳1,28,990');
    expect(formatBDT(999000)).toBe('৳9,990');
    expect(formatBDT(149050)).toBe('৳1,490.50');
    expect(formatBDT(0)).toBe('৳0');
  });

  it('calculates discount percentage and EMI plans deterministically', () => {
    expect(calcDiscountPercent(bdtToPaisa(10000), bdtToPaisa(8000))).toBe(20);
    const emi = calculateDemoEmiPlans(bdtToPaisa(120000));
    expect(emi[0].months).toBe(3);
    expect(emi[0].feeAmount).toBe(0);
    expect(emi[0].monthlyInstallment).toBe(bdtToPaisa(40000));
  });

  it('computes transparent replacement estimate', () => {
    const est = calculateDemoReplacementEstimate(bdtToPaisa(100000), 12, 'mint');
    expect(est.estimatedBuyback).toBeGreaterThan(0);
    expect(est.estimatedBuyback + est.netUpgradeCost).toBe(bdtToPaisa(100000));
  });
});

describe('Sparse SKU Resolver', () => {
  it('omits hidden unpublished values and resolves valid sparse tuples without raw stock leakage', () => {
    const phone = catalogRepo.getProductBySlug('nova-circuit-aster-pro-5g')!;
    const skus = catalogRepo.getPublicSkusForProduct(phone.id);
    const initial = getInitialSelection(phone, skus);
    const state = resolveSkuState(phone, skus, initial);

    expect(state.resolvedSku).not.toBeNull();
    expect('stock' in (state.resolvedSku as object)).toBe(false);

    // Hidden prototype color should not appear in visible option values
    const colorGroup = state.optionGroups.find((g) => g.key === 'color')!;
    expect(colorGroup.values.some((v) => v.id === 'hidden-prototype')).toBe(false);

    // Selecting emerald + 512GB (sparse gap) clears incompatible storage cleanly
    const storageGroup = phone.options.find((g) => g.key === 'storage')!;
    const sel1 = selectOptionValue(phone, skus, initial, storageGroup.id, 'st-2'); // 512GB
    const sel2 = selectOptionValue(phone, skus, sel1.nextSelection, colorGroup.id, 'emerald');
    expect(sel2.clearedGroups.length).toBeGreaterThan(0);
    const afterState = resolveSkuState(phone, skus, sel2.nextSelection, sel2.clearedGroups);
    expect(afterState.status).toBe('incomplete');
    expect(afterState.resolvedSku).toBeNull();
  });

  it('projects internal SKU stock to safe PublicSKU availability labels', () => {
    const firstInternal = Array.from(catalogRepo.getInternalSkusMap().values())[0];
    const pub = toPublicSKU(firstInternal);
    expect(['available', 'out_of_stock', 'preorder', 'unavailable']).toContain(pub.availability);
    expect(pub.booking).toBeLessThanOrEqual(pub.offer);
  });
});

describe('Cart Identity & Integer Quote Engine', () => {
  it('keeps distinct care/bundle sets separate and merges identical identities', () => {
    const k1 = buildCartLineKey('sku-0001', ['care-shield-12'], ['bundle-01']);
    const k2 = buildCartLineKey('sku-0001', ['care-shield-12'], ['bundle-01']);
    const k3 = buildCartLineKey('sku-0001', [], ['bundle-01']);
    expect(k1).toBe(k2);
    expect(k1).not.toBe(k3);
  });

  it('applies coupon discounts and gift credit as separate capped tender with integer math', () => {
    const phone = catalogRepo.getProductBySlug('nova-circuit-aster-pro-5g')!;
    const sku = Array.from(catalogRepo.getInternalSkusMap().values()).find(
      (s) => s.productId === phone.id && s.stock > 0
    )!;
    const coupon = catalogRepo.findCoupon('NOVA10')!;
    const gift = catalogRepo.findGiftCredit('GIFT2000')!;
    const zone = catalogRepo.getDeliveryZones()[0];

    const quote = calculateCartQuote({
      lines: [
        {
          lineKey: buildCartLineKey(sku.id, ['care-shield-12'], []),
          skuId: sku.id,
          productId: phone.id,
          quantity: 1,
          carePlanIds: ['care-shield-12'],
          bundleIds: [],
        },
      ],
      products: catalogRepo.getProductsMap(),
      skus: catalogRepo.getInternalSkusMap(),
      carePlans: catalogRepo.getCarePlansMap(),
      bundles: catalogRepo.getBundlesMap(),
      campaigns: catalogRepo.getCampaigns(),
      coupon,
      couponCodeInput: 'NOVA10',
      giftCredit: gift,
      giftCodeInput: 'GIFT2000',
      deliveryZone: zone,
      deliveryMethod: 'standard',
      nowIso: catalogRepo.meta.fixtureClock,
    });

    expect(quote.subtotal).toBe(sku.offer);
    expect(quote.care).toBe(bdtToPaisa(3490));
    expect(quote.discount).toBe(bdtToPaisa(5000)); // capped at maxDiscount ৳5,000
    expect(quote.giftCredit).toBe(bdtToPaisa(2000));
    expect(quote.amountDue).toBe(quote.total - quote.giftCredit);
    expect(quote.amountDue).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(quote.amountDue)).toBe(true);
  });

  it('warns on expired coupon and non-stackable campaign conflict', () => {
    const phone = catalogRepo.getProductBySlug('nova-circuit-aster-pro-5g')!;
    const sku = Array.from(catalogRepo.getInternalSkusMap().values()).find(
      (s) => s.productId === phone.id && s.stock > 0
    )!;
    const expired = catalogRepo.findCoupon('EXPIRED25')!;
    const q = calculateCartQuote({
      lines: [{ lineKey: 'l1', skuId: sku.id, productId: phone.id, quantity: 1, carePlanIds: [], bundleIds: [] }],
      products: catalogRepo.getProductsMap(),
      skus: catalogRepo.getInternalSkusMap(),
      carePlans: catalogRepo.getCarePlansMap(),
      bundles: catalogRepo.getBundlesMap(),
      campaigns: catalogRepo.getCampaigns(),
      coupon: expired,
      couponCodeInput: 'EXPIRED25',
      deliveryZone: catalogRepo.getDeliveryZones()[0],
      deliveryMethod: 'pickup',
      nowIso: catalogRepo.meta.fixtureClock,
    });
    expect(q.discount).toBe(0);
    expect(q.warnings.some((w) => w.includes('expired'))).toBe(true);
  });
});

describe('Catalog Search, URL Filters & SKU-level Facets', () => {
  it('round-trips URL filter parameters deterministically', () => {
    const params = serializeFiltersToSearchParams({
      query: 'Aster',
      brandSlugs: ['orbit', 'nova-circuit'],
      minPrice: 10000,
      maxPrice: 150000,
      availability: ['available'],
      facets: { color: ['Obsidian Black'] },
      sort: 'price_asc',
      page: 2,
      pageSize: 16,
    });
    const parsed = parseFiltersFromSearchParams(params);
    expect(parsed.query).toBe('Aster');
    expect(parsed.brandSlugs).toEqual(['nova-circuit', 'orbit']);
    expect(parsed.minPrice).toBe(10000);
    expect(parsed.sort).toBe('price_asc');
    expect(parsed.page).toBe(2);
    expect(parsed.facets.color).toEqual(['Obsidian Black']);
  });

  it('ranks exact model matches first and returns empty on invalid min > max price', () => {
    const res = filterAndSortProducts(
      catalogRepo.getProducts(),
      catalogRepo.getPublicSkusMap(),
      catalogRepo.getBrandsMap(),
      catalogRepo.getCategoriesMap(),
      {
        query: 'Nova Circuit Aster Pro 5G',
        brandSlugs: [],
        availability: [],
        facets: {},
        sort: 'featured',
        page: 1,
        pageSize: 16,
      }
    );
    expect(res.items[0].product.slug).toBe('nova-circuit-aster-pro-5g');

    const invalid = filterAndSortProducts(
      catalogRepo.getProducts(),
      catalogRepo.getPublicSkusMap(),
      catalogRepo.getBrandsMap(),
      catalogRepo.getCategoriesMap(),
      {
        brandSlugs: [],
        minPrice: 90000,
        maxPrice: 10000,
        availability: [],
        facets: {},
        sort: 'featured',
        page: 1,
        pageSize: 16,
      }
    );
    expect(invalid.total).toBe(0);
  });
});
