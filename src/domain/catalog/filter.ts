import type { Brand, Category, Product, PublicSKU } from '@/data/schemas/types';
import { isSellable, summarizeProductSkus } from '@/domain/sku/resolver';

export type SortKey = 'featured' | 'newest' | 'popular' | 'price_asc' | 'price_desc' | 'discount';

export interface CatalogFilterState {
  query?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  brandSlugs: string[];
  minPrice?: number; // in BDT (taka)
  maxPrice?: number; // in BDT (taka)
  availability: Array<'available' | 'preorder' | 'out_of_stock'>;
  facets: Record<string, string[]>; // key (e.g. 'color', 'storage', 'ram') -> selected labels
  sort: SortKey;
  page: number;
  pageSize: number;
}

const SEARCH_ALIASES: Record<string, string[]> = {
  mobile: ['phone', 'smartphone'],
  smartphone: ['phone'],
  earphone: ['earbuds', 'sounds', 'headphones'],
  headset: ['headphones', 'sounds'],
  tv: ['smart tv', 'oled', 'qled'],
  watch: ['smart watch', 'smartwatch'],
  tab: ['tablet'],
  pc: ['laptop', 'monitor'],
  charger: ['adapter', 'power'],
};

export function normalizeQuery(q: string): string {
  return q.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function scoreProductMatch(
  product: Product,
  skus: PublicSKU[],
  brand: Brand | undefined,
  category: Category | undefined,
  rawQuery: string
): number {
  const q = normalizeQuery(rawQuery);
  if (!q) return 1;

  const title = product.title.toLowerCase();
  const slug = product.slug.toLowerCase();
  const brandName = brand?.name.toLowerCase() ?? '';
  const catName = category?.name.toLowerCase() ?? '';
  const skuCodes = skus.map((s) => s.code.toLowerCase());

  // 1. Exact SKU code or title match
  if (skuCodes.includes(q) || title === q || slug === q) return 1000;
  // 2. Prefix match on title, SKU, or brand
  if (title.startsWith(q) || skuCodes.some((c) => c.startsWith(q))) return 700;
  if (brandName === q || catName === q) return 600;
  if (title.includes(q)) return 450;

  // 3. Token match + alias expansion
  const tokens = q.split(' ').filter(Boolean);
  const haystack = `${title} ${brandName} ${catName} ${Object.values(product.specs).join(' ').toLowerCase()} ${skuCodes.join(' ')}`;

  let matchedTokens = 0;
  for (const t of tokens) {
    const expanded = [t, ...(SEARCH_ALIASES[t] ?? [])];
    if (expanded.some((word) => haystack.includes(word))) {
      matchedTokens++;
    }
  }
  if (matchedTokens === tokens.length) return 300 + matchedTokens * 20;
  if (matchedTokens > 0) return 100 + matchedTokens * 15;
  return 0;
}

export interface ProductWithSummary {
  product: Product;
  skus: PublicSKU[];
  brand?: Brand;
  category?: Category;
  minOffer: number;
  minRegular: number;
  discountPercent: number;
  availability: 'available' | 'out_of_stock' | 'preorder' | 'unavailable';
  searchScore: number;
}

/**
 * Filter products using AND across facet groups and OR within a group.
 * SKU-level option facets (color, storage, ram, etc.) must match the SAME sellable/published SKU tuple!
 */
export function filterAndSortProducts(
  products: Product[],
  skusByProduct: Map<string, PublicSKU[]>,
  brandsById: Map<string, Brand>,
  categoriesById: Map<string, Category>,
  filters: CatalogFilterState
): { items: ProductWithSummary[]; total: number } {
  const minPaisa = filters.minPrice !== undefined ? Math.round(filters.minPrice * 100) : undefined;
  const maxPaisa = filters.maxPrice !== undefined ? Math.round(filters.maxPrice * 100) : undefined;

  // Guard invalid min > max
  if (minPaisa !== undefined && maxPaisa !== undefined && minPaisa > maxPaisa) {
    return { items: [], total: 0 };
  }

  const results: ProductWithSummary[] = [];

  for (const product of products) {
    if (!product.published) continue;
    const skus = (skusByProduct.get(product.id) ?? []).filter((s) => s.availability !== 'unavailable');
    if (skus.length === 0) continue;

    const brand = brandsById.get(product.brandId);
    const primaryCat = categoriesById.get(product.primaryCategoryId);

    // Category filter
    if (filters.categorySlug) {
      const catSlugs = product.categoryIds
        .map((cid) => categoriesById.get(cid)?.slug)
        .filter(Boolean);
      if (!catSlugs.includes(filters.categorySlug)) continue;
    }

    if (filters.subcategorySlug) {
      const subCat = product.subcategoryId ? categoriesById.get(product.subcategoryId) : undefined;
      if (subCat?.slug !== filters.subcategorySlug) continue;
    }

    // Brand filter (OR within brandSlugs)
    if (filters.brandSlugs.length > 0) {
      if (!brand || !filters.brandSlugs.includes(brand.slug)) continue;
    }

    // Search query
    let searchScore = 1;
    if (filters.query && filters.query.trim()) {
      searchScore = scoreProductMatch(product, skus, brand, primaryCat, filters.query);
      if (searchScore <= 0) continue;
    }

    // SKU-level tuple matching for option facets + price + availability
    const activeFacetEntries = Object.entries(filters.facets).filter(([, vals]) => vals.length > 0);
    const matchingSkus = skus.filter((sku) => {
      if (minPaisa !== undefined && sku.offer < minPaisa) return false;
      if (maxPaisa !== undefined && sku.offer > maxPaisa) return false;
      if (filters.availability.length > 0) {
        if (!filters.availability.includes(sku.availability as 'available' | 'preorder' | 'out_of_stock')) {
          return false;
        }
      }

      for (const [facetKey, wantedLabels] of activeFacetEntries) {
        const optGroup = product.options.find((g) => g.key === facetKey);
        if (optGroup) {
          const valId = sku.values[optGroup.id];
          const valObj = optGroup.values.find((v) => v.id === valId);
          if (!valObj || !wantedLabels.includes(valObj.label)) {
            return false;
          }
        } else {
          // Spec-level facet fallback
          const specVal = product.specs[facetKey];
          if (!specVal || !wantedLabels.some((w) => specVal.toLowerCase().includes(w.toLowerCase()))) {
            return false;
          }
        }
      }
      return true;
    });

    if (matchingSkus.length === 0) continue;

    const summary = summarizeProductSkus(product, matchingSkus);
    const discountPercent =
      summary.minRegular > summary.minOffer && summary.minRegular > 0
        ? Math.round(((summary.minRegular - summary.minOffer) * 100) / summary.minRegular)
        : 0;

    results.push({
      product,
      skus: matchingSkus,
      brand,
      category: primaryCat,
      minOffer: summary.minOffer,
      minRegular: summary.minRegular,
      discountPercent,
      availability: summary.availability,
      searchScore,
    });
  }

  // Deterministic sort
  results.sort((a, b) => {
    if (filters.query && filters.query.trim() && a.searchScore !== b.searchScore) {
      return b.searchScore - a.searchScore;
    }
    switch (filters.sort) {
      case 'price_asc':
        return a.minOffer - b.minOffer || a.product.id.localeCompare(b.product.id);
      case 'price_desc':
        return b.minOffer - a.minOffer || a.product.id.localeCompare(b.product.id);
      case 'newest':
        return b.product.createdAt.localeCompare(a.product.createdAt) || a.product.id.localeCompare(b.product.id);
      case 'popular':
        return b.product.popularity - a.product.popularity || a.product.id.localeCompare(b.product.id);
      case 'discount':
        return b.discountPercent - a.discountPercent || b.product.popularity - a.product.popularity;
      case 'featured':
      default: {
        const aSell = a.skus.some(isSellable) ? 1 : 0;
        const bSell = b.skus.some(isSellable) ? 1 : 0;
        return bSell - aSell || b.product.popularity - a.product.popularity || a.product.id.localeCompare(b.product.id);
      }
    }
  });

  return { items: results, total: results.length };
}

export function parseFiltersFromSearchParams(params: URLSearchParams): CatalogFilterState {
  const brandSlugs = params.getAll('brand').flatMap((v) => v.split(',')).filter(Boolean);
  const availability = params
    .getAll('stock')
    .flatMap((v) => v.split(','))
    .filter((v): v is 'available' | 'preorder' | 'out_of_stock' =>
      v === 'available' || v === 'preorder' || v === 'out_of_stock'
    );
  const minRaw = params.get('min');
  const maxRaw = params.get('max');
  const minPrice = minRaw && !Number.isNaN(Number(minRaw)) ? Number(minRaw) : undefined;
  const maxPrice = maxRaw && !Number.isNaN(Number(maxRaw)) ? Number(maxRaw) : undefined;

  const sortRaw = params.get('sort') as SortKey | null;
  const validSorts: SortKey[] = ['featured', 'newest', 'popular', 'price_asc', 'price_desc', 'discount'];
  const sort: SortKey = sortRaw && validSorts.includes(sortRaw) ? sortRaw : 'featured';

  const pageRaw = Number(params.get('page') ?? '1');
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

  const facets: Record<string, string[]> = {};
  for (const [k, v] of params.entries()) {
    if (k.startsWith('f_')) {
      const facetKey = k.slice(2);
      facets[facetKey] = [...new Set([...(facets[facetKey] ?? []), ...v.split(',').filter(Boolean)])];
    }
  }

  return {
    query: params.get('search') ?? undefined,
    brandSlugs: [...new Set(brandSlugs)].sort(),
    minPrice,
    maxPrice,
    availability: [...new Set(availability)].sort(),
    facets,
    sort,
    page,
    pageSize: 16,
  };
}

export function serializeFiltersToSearchParams(state: CatalogFilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.query?.trim()) params.set('search', state.query.trim());
  if (state.brandSlugs.length > 0) params.set('brand', [...state.brandSlugs].sort().join(','));
  if (state.minPrice !== undefined) params.set('min', String(state.minPrice));
  if (state.maxPrice !== undefined) params.set('max', String(state.maxPrice));
  if (state.availability.length > 0) params.set('stock', [...state.availability].sort().join(','));
  for (const key of Object.keys(state.facets).sort()) {
    const vals = [...new Set(state.facets[key])].sort();
    if (vals.length > 0) params.set(`f_${key}`, vals.join(','));
  }
  if (state.sort !== 'featured') params.set('sort', state.sort);
  if (state.page > 1) params.set('page', String(state.page));
  return params;
}
