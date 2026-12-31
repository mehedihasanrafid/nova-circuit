import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { catalogRepo } from '@/services/mock/repository';
import {
  filterAndSortProducts,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
  type SortKey,
} from '@/domain/catalog/filter';
import { Breadcrumbs, type BreadcrumbItem } from '@/design/primitives/Breadcrumbs';
import { ProductCard } from '@/design/primitives/ProductCard';
import { SectionHeading } from '@/design/primitives/SectionHeading';
import { CampaignTimer } from '@/design/primitives/CampaignTimer';
import { usePageMeta } from '@/app/providers/usePageMeta';

export interface CatalogListingProps {
  mode: 'category' | 'brand' | 'search' | 'collection' | 'campaign';
  collectionKey?: string;
  collectionTitle?: string;
}

export function CatalogListingPage({ mode, collectionKey, collectionTitle }: CatalogListingProps) {
  const { slug, subslug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filters = useMemo(() => parseFiltersFromSearchParams(searchParams), [searchParams]);

  const category = mode === 'category' && slug ? catalogRepo.getCategoryBySlug(slug) : undefined;
  const subcategory = mode === 'category' && subslug ? catalogRepo.getCategoryBySlug(subslug) : undefined;
  const brand = mode === 'brand' && slug ? catalogRepo.getBrandBySlug(slug) : undefined;
  const campaign = mode === 'campaign' && slug ? catalogRepo.getCampaignBySlug(slug) : undefined;

  const pageTitle =
    mode === 'category'
      ? subcategory?.name ?? category?.name ?? 'Category Not Found'
      : mode === 'brand'
        ? brand?.name ?? 'Brand Not Found'
        : mode === 'campaign'
          ? campaign?.title ?? 'Campaign Not Found'
          : mode === 'search'
            ? filters.query
              ? `Search results for "${filters.query}"`
              : 'Search Catalog'
            : collectionTitle ?? 'Collection';

  usePageMeta({
    title: `${pageTitle} | NOVA Circuit`,
    description: `Browse ${pageTitle} in the NOVA Circuit fictional electronics catalog.`,
  });

  // Base product pool for this route
  const baseProducts = useMemo(() => {
    if (mode === 'campaign') {
      if (!campaign) return [];
      const set = new Set(campaign.productIds);
      return catalogRepo.getProducts().filter((p) => set.has(p.id));
    }
    if (mode === 'collection' && collectionKey) {
      return catalogRepo.getProductsByCollection(collectionKey);
    }
    return catalogRepo.getProducts();
  }, [mode, campaign, collectionKey]);

  const effectiveFilters = useMemo(
    () => ({
      ...filters,
      categorySlug: mode === 'category' ? slug : undefined,
      subcategorySlug: mode === 'category' ? subslug : undefined,
      brandSlugs: mode === 'brand' && slug ? [slug] : filters.brandSlugs,
    }),
    [filters, mode, slug, subslug]
  );

  const { items, total } = useMemo(
    () =>
      filterAndSortProducts(
        baseProducts,
        catalogRepo.getPublicSkusMap(),
        catalogRepo.getBrandsMap(),
        catalogRepo.getCategoriesMap(),
        effectiveFilters
      ),
    [baseProducts, effectiveFilters]
  );

  // Extract available facet values from base products of this context
  const availableFacets = useMemo(() => {
    const contextProducts = baseProducts.filter((p) => {
      if (mode === 'category' && slug) {
        const c = catalogRepo.getCategoryBySlug(slug);
        if (!c || !p.categoryIds.includes(c.id)) return false;
      }
      if (mode === 'brand' && brand && p.brandId !== brand.id) return false;
      return true;
    });

    const facetMap = new Map<string, { label: string; values: Set<string> }>();
    for (const p of contextProducts) {
      for (const opt of p.options) {
        if (!facetMap.has(opt.key)) {
          facetMap.set(opt.key, { label: opt.label, values: new Set() });
        }
        const entry = facetMap.get(opt.key)!;
        for (const v of opt.values) {
          if (v.visible) entry.values.add(v.label);
        }
      }
    }
    return Array.from(facetMap.entries()).map(([key, val]) => ({
      key,
      label: val.label,
      values: Array.from(val.values).sort(),
    }));
  }, [baseProducts, mode, slug, brand]);

  const updateFilters = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch, page: patch.page ?? 1 };
    setSearchParams(serializeFiltersToSearchParams(next), { replace: false });
  };

  const toggleBrandChip = (bSlug: string | null) => {
    if (!bSlug) {
      updateFilters({ brandSlugs: [] });
      return;
    }
    const exists = filters.brandSlugs.includes(bSlug);
    const next = exists ? filters.brandSlugs.filter((x) => x !== bSlug) : [...filters.brandSlugs, bSlug];
    updateFilters({ brandSlugs: next });
  };

  const toggleFacet = (key: string, val: string) => {
    const curr = filters.facets[key] ?? [];
    const nextVals = curr.includes(val) ? curr.filter((x) => x !== val) : [...curr, val];
    updateFilters({ facets: { ...filters.facets, [key]: nextVals } });
  };

  const toggleStock = (val: 'available' | 'preorder' | 'out_of_stock') => {
    const curr = filters.availability;
    const next = curr.includes(val) ? curr.filter((x) => x !== val) : [...curr, val];
    updateFilters({ availability: next });
  };

  const resetAll = () => {
    setSearchParams(filters.query ? new URLSearchParams({ search: filters.query }) : new URLSearchParams());
  };

  const hasActiveFilters =
    filters.brandSlugs.length > 0 ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.availability.length > 0 ||
    Object.values(filters.facets).some((arr) => arr.length > 0);

  const pageItems = items.slice((filters.page - 1) * filters.pageSize, filters.page * filters.pageSize);
  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));

  // Unknown route slug handling
  const isMissingEntity =
    (mode === 'category' && !category) ||
    (mode === 'brand' && !brand) ||
    (mode === 'campaign' && !campaign);

  if (isMissingEntity) {
    return (
      <div className="nc-container py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Page Not Found</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          The requested {mode} “{slug}” does not exist in the NOVA Circuit demo catalog.
        </p>
        <Link
          to="/categories"
          className="inline-flex items-center justify-center rounded-[10px] bg-[#111111] text-white px-5 py-2.5 text-sm font-semibold"
        >
          Browse All Categories
        </Link>
      </div>
    );
  }

  const crumbs: BreadcrumbItem[] =
    mode === 'category'
      ? [
          { label: 'Categories', to: '/categories' },
          ...(subcategory && category
            ? [{ label: category.name, to: `/categories/${category.slug}` }, { label: subcategory.name }]
            : [{ label: category!.name }]),
        ]
      : mode === 'brand'
        ? [{ label: 'Brands', to: '/brands' }, { label: brand!.name }]
        : mode === 'campaign'
          ? [{ label: 'Offer', to: '/offer' }, { label: campaign!.title }]
          : [{ label: pageTitle }];

  const allBrands = catalogRepo.getBrands();
  const subcategories = category ? catalogRepo.getSubcategories(category.id) : [];
  const invalidPriceRange =
    filters.minPrice !== undefined && filters.maxPrice !== undefined && filters.minPrice > filters.maxPrice;

  const renderFilterPanels = () => (
    <div className="space-y-4">
      {/* Budget Min / Max */}
      <div className="rounded-[14px] border border-[var(--border-card)] bg-white overflow-hidden">
        <div className="bg-[var(--bg-warm-tint)] px-4 py-2.5 flex items-center justify-between text-sm font-bold">
          <span>Budgets (BDT)</span>
          <ChevronDown className="w-4 h-4 text-[var(--accent-bronze)]" />
        </div>
        <div className="p-3.5 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px] text-[var(--text-muted)]">
              Minimum
              <input
                type="number"
                min={0}
                placeholder="0"
                value={filters.minPrice ?? ''}
                onChange={(e) =>
                  updateFilters({ minPrice: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })
                }
                className="mt-1 w-full rounded-[8px] border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[#111111]"
              />
            </label>
            <label className="text-[11px] text-[var(--text-muted)]">
              Maximum
              <input
                type="number"
                min={0}
                placeholder="250000"
                value={filters.maxPrice ?? ''}
                onChange={(e) =>
                  updateFilters({ maxPrice: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })
                }
                className="mt-1 w-full rounded-[8px] border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[#111111]"
              />
            </label>
          </div>
          {invalidPriceRange ? (
            <p className="text-[11px] font-semibold text-[var(--danger)]">
              Minimum price cannot exceed maximum price.
            </p>
          ) : null}
        </div>
      </div>

      {/* Stock Status */}
      <div className="rounded-[14px] border border-[var(--border-card)] bg-white overflow-hidden">
        <div className="bg-[var(--bg-warm-tint)] px-4 py-2.5 flex items-center justify-between text-sm font-bold">
          <span>Stock Status</span>
          <ChevronDown className="w-4 h-4 text-[var(--accent-bronze)]" />
        </div>
        <div className="p-3.5 space-y-2 text-xs">
          {(
            [
              ['available', 'In Stock'],
              ['preorder', 'Pre-Order'],
              ['out_of_stock', 'Out of Stock'],
            ] as const
          ).map(([val, label]) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.availability.includes(val)}
                onChange={() => toggleStock(val)}
                className="rounded accent-[var(--accent-bronze)]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Dynamic Category/SKU Facets */}
      {availableFacets.map((facet) => (
        <div key={facet.key} className="rounded-[14px] border border-[var(--border-card)] bg-white overflow-hidden">
          <div className="bg-[var(--bg-warm-tint)] px-4 py-2.5 flex items-center justify-between text-sm font-bold">
            <span>{facet.label}</span>
            <ChevronDown className="w-4 h-4 text-[var(--accent-bronze)]" />
          </div>
          <div className="p-3.5 grid grid-cols-1 gap-2 text-xs max-h-48 overflow-y-auto">
            {facet.values.map((val) => (
              <label key={val} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={(filters.facets[facet.key] ?? []).includes(val)}
                  onChange={() => toggleFacet(facet.key, val)}
                  className="rounded accent-[var(--accent-bronze)]"
                />
                <span>{val}</span>
              </label>
            ))}
          </div>
        </div>
      ))}

      {hasActiveFilters ? (
        <button
          type="button"
          onClick={resetAll}
          className="w-full rounded-[10px] border border-[var(--border-warm)] bg-[var(--bg-warm-tint)] hover:bg-[var(--accent-sand)] text-xs font-bold py-2.5 cursor-pointer"
        >
          Reset All Filters
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="nc-container pb-10">
      <Breadcrumbs items={crumbs} />

      {/* Campaign Header Banner */}
      {mode === 'campaign' && campaign ? (
        <div className="rounded-[20px] bg-[#14110f] text-white p-6 sm:p-8 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
              NOVA CIRCUIT CAMPAIGN
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{campaign.title}</h1>
            <p className="text-sm text-neutral-300">{campaign.description}</p>
          </div>
          <CampaignTimer startsAt={campaign.startsAt} endsAt={campaign.endsAt} />
        </div>
      ) : (
        <div className="mb-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">{pageTitle}</h1>
          {category?.description ? (
            <p className="text-sm text-[var(--text-secondary)] mt-1">{category.description}</p>
          ) : null}
        </div>
      )}

      {/* Horizontal Brand / Subcategory Chips (reference-matched #6D3F0E active pill) */}
      {mode === 'category' ? (
        <div className="space-y-3 mb-6">
          {subcategories.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/categories/${category!.slug}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                  !subslug
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
                }`}
              >
                All {category!.name}
              </Link>
              {subcategories.map((sub) => (
                <Link
                  key={sub.id}
                  to={`/categories/${category!.slug}/${sub.slug}`}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                    subslug === sub.slug
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
                  }`}
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBrandChip(null)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                filters.brandSlugs.length === 0
                  ? 'bg-[var(--accent-bronze)] text-white border-[var(--accent-bronze)]'
                  : 'bg-white text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
              }`}
            >
              All
            </button>
            {allBrands.slice(0, 14).map((b) => {
              const active = filters.brandSlugs.includes(b.slug);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => toggleBrandChip(b.slug)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-bronze)] text-white border-[var(--accent-bronze)]'
                      : 'bg-white text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-gold)]'
                  }`}
                >
                  {b.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Main 2-column Desktop Split: 270px Sticky Sidebar + Listing Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 items-start">
        <aside className="hidden lg:block sticky top-6" aria-label="Product filters">
          {renderFilterPanels()}
        </aside>

        <div className="min-w-0 space-y-6">
          {/* Curated Top Selling Row on unfiltered category landing (matches reference /categories/phones) */}
          {mode === 'category' && !hasActiveFilters && items.length >= 4 ? (
            <div className="rounded-[20px] bg-[var(--bg-surface-muted)] p-4 sm:p-5">
              <SectionHeading primary="Top" accent="Selling" as="h2" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {items.slice(0, 4).map((entry) => (
                  <ProductCard key={`top-${entry.product.id}`} product={entry.product} skus={entry.skus} />
                ))}
              </div>
            </div>
          ) : null}

          {/* Toolbar: Count + Mobile Filter Trigger + Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-white border border-[var(--border-card)] px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
              </button>
              <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                {total} {total === 1 ? 'Product' : 'Products'}
              </span>
            </div>

            <label className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="text-[var(--text-secondary)]">Sort by:</span>
              <select
                aria-label="Sort products"
                value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value as SortKey })}
                className="rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="popular">Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount">Highest Discount</option>
              </select>
            </label>
          </div>

          {/* Product Grid or Empty Recovery */}
          {pageItems.length === 0 ? (
            <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-10 text-center space-y-3">
              <h2 className="text-lg font-bold">No matching products found</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Try clearing one or more filters or broadening your BDT budget range.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center justify-center rounded-[10px] bg-[#111111] text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {pageItems.map((entry) => (
                <ProductCard key={entry.product.id} product={entry.product} skus={entry.skus} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 ? (
            <nav aria-label="Pagination" className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() => updateFilters({ page: filters.page - 1 })}
                className="rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs font-semibold px-3 tabular-nums">
                Page {filters.page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={filters.page >= totalPages}
                onClick={() => updateFilters({ page: filters.page + 1 })}
                className="rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </nav>
          ) : null}
        </div>
      </div>

      {/* Mobile Filter Slide-Over Drawer */}
      {mobileFilterOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative z-10 w-[88%] max-w-sm bg-white h-full overflow-y-auto p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--border-subtle)]">
              <h2 className="font-bold text-base">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-2 rounded-lg hover:bg-[var(--bg-surface-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFilterPanels()}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-5 w-full rounded-[10px] bg-[#111111] text-white py-2.5 text-sm font-bold cursor-pointer"
            >
              Show {total} Products
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
