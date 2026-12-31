import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Building2,
  Calculator,
  Check,
  GitCompareArrows,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { catalogRepo } from '@/services/mock/repository';
import { getInitialSelection, resolveSkuState, selectOptionValue } from '@/domain/sku/resolver';
import {
  calcDiscountPercent,
  calculateDemoEmiPlans,
  calculateDemoReplacementEstimate,
  formatBDT,
} from '@/domain/pricing/money';
import { useStore } from '@/store/useStore';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { ProductCard } from '@/design/primitives/ProductCard';
import { usePageMeta } from '@/app/providers/usePageMeta';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const product = slug ? catalogRepo.getProductBySlug(slug) : undefined;
  const skus = useMemo(
    () => (product ? catalogRepo.getPublicSkusForProduct(product.id) : []),
    [product]
  );

  const [selection, setSelection] = useState<Record<string, string>>(() =>
    product ? getInitialSelection(product, skus) : {}
  );
  const [clearedNotice, setClearedNotice] = useState<string[]>([]);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [selectedCareIds, setSelectedCareIds] = useState<string[]>([]);
  const [selectedBundleIds, setSelectedBundleIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'specs' | 'description' | 'reviews'>('specs');
  const [toolDialog, setToolDialog] = useState<'branch' | 'emi' | 'replacement' | null>(null);
  const [repMonths, setRepMonths] = useState(12);
  const [repCondition, setRepCondition] = useState<'mint' | 'good' | 'fair'>('good');
  const [cartToast, setCartToast] = useState('');

  const addToCart = useStore((s) => s.addToCart);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const compare = useStore((s) => s.compare);
  const toggleCompare = useStore((s) => s.toggleCompare);
  const deliveryZoneId = useStore((s) => s.deliveryZoneId);
  const setDeliveryZone = useStore((s) => s.setDeliveryZone);

  useEffect(() => {
    if (product) {
      setSelection(getInitialSelection(product, skus));
      setClearedNotice([]);
      setActiveImgIdx(0);
      setQty(1);
      setSelectedCareIds([]);
      setSelectedBundleIds([]);
    }
  }, [product, skus]);

  usePageMeta({
    title: product ? `${product.title} | NOVA Circuit` : 'Product Not Found | NOVA Circuit',
    description: product?.description,
  });

  if (!product) {
    return (
      <div className="nc-container py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Product Not Found</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          We could not find a product matching “{slug}”.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-[10px] bg-[#111111] text-white px-5 py-2.5 text-sm font-semibold"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const brand = catalogRepo.getBrandById(product.brandId);
  const category = catalogRepo.getCategoryById(product.primaryCategoryId);
  const resolution = resolveSkuState(product, skus, selection, clearedNotice);
  const resolvedSku = resolution.resolvedSku;

  // Gallery follows resolved SKU media, falling back to product media
  const galleryIds = Array.from(
    new Set([...(resolvedSku?.mediaIds ?? []), ...product.mediaIds])
  );
  const safeIdx = Math.min(activeImgIdx, Math.max(0, galleryIds.length - 1));
  const mainMedia = catalogRepo.getMedia(galleryIds[safeIdx]);

  const handleOptionSelect = (groupId: string, valueId: string) => {
    const { nextSelection, clearedGroups } = selectOptionValue(
      product,
      skus,
      selection,
      groupId,
      valueId
    );
    setSelection(nextSelection);
    setClearedNotice(clearedGroups);
    setActiveImgIdx(0);
    setQty(1);
  };

  const eligibleCarePlans = (resolvedSku?.carePlanIds ?? [])
    .map((id) => catalogRepo.getCarePlansMap().get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const toggleCarePlan = (planId: string) => {
    const plan = catalogRepo.getCarePlansMap().get(planId);
    if (!plan) return;
    setSelectedCareIds((prev) => {
      if (prev.includes(planId)) return prev.filter((id) => id !== planId);
      // Enforce mutually exclusive group
      const withoutGroup = plan.exclusiveGroup
        ? prev.filter((id) => catalogRepo.getCarePlansMap().get(id)?.exclusiveGroup !== plan.exclusiveGroup)
        : prev;
      return [...withoutGroup, planId];
    });
  };

  const compatibleBundles = resolvedSku ? catalogRepo.getBundlesForSku(resolvedSku.id) : [];

  const toggleBundle = (bundleId: string) => {
    setSelectedBundleIds((prev) =>
      prev.includes(bundleId) ? prev.filter((id) => id !== bundleId) : [...prev, bundleId]
    );
  };

  const canPurchase =
    resolvedSku !== null &&
    (resolution.status === 'resolved_available' || resolution.status === 'resolved_preorder');

  const maxQty = resolvedSku?.maxOrderQty ?? 1;

  const handleAddToCart = (buyNow = false) => {
    if (!canPurchase || !resolvedSku) return;
    const validCare = selectedCareIds.filter((id) => resolvedSku.carePlanIds.includes(id));
    const validBundles = selectedBundleIds.filter((id) =>
      compatibleBundles.some((b) => b.id === id)
    );
    const res = addToCart(resolvedSku.id, qty, validCare, validBundles);
    if (res.ok) {
      if (buyNow) {
        navigate('/checkout');
      } else {
        setCartToast('Added to cart! View Cart or continue browsing.');
        window.setTimeout(() => setCartToast(''), 3000);
      }
    }
  };

  const displayOffer = resolvedSku ? resolvedSku.offer : resolution.priceRange.minOffer;
  const displayRegular = resolvedSku ? resolvedSku.regular : resolution.priceRange.minRegular;
  const discountPct = calcDiscountPercent(displayRegular, displayOffer);
  const emiPlans = calculateDemoEmiPlans(displayRegular);
  const emi12 = emiPlans.find((p) => p.months === 12) ?? emiPlans[0];
  const repEstimate = calculateDemoReplacementEstimate(displayRegular, repMonths, repCondition);

  const deliveryZones = catalogRepo.getDeliveryZones();
  const activeZone = catalogRepo.getDeliveryZoneById(deliveryZoneId) ?? deliveryZones[0];
  const branches = catalogRepo.getBranches();
  const reviews = catalogRepo.getReviewsForProduct(product.id);
  const relatedProducts = catalogRepo
    .getProducts()
    .filter((p) => p.id !== product.id && p.primaryCategoryId === product.primaryCategoryId)
    .slice(0, 4);

  const isWished = wishlist.includes(product.id);
  const isCompared = compare.includes(product.id);

  return (
    <div className="nc-container pb-16">
      <Breadcrumbs
        items={[
          { label: 'Categories', to: '/categories' },
          ...(category ? [{ label: category.name, to: `/categories/${category.slug}` }] : []),
          { label: product.title },
        ]}
      />

      {/* TOP 2-COLUMN SPLIT (matches reference PDP layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* LEFT: Studio Gallery */}
        <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-6">
          <div className="relative rounded-[20px] bg-white border border-[var(--border-card)] p-6 sm:p-8 aspect-square flex items-center justify-center overflow-hidden">
            {discountPct > 0 ? (
              <span className="absolute top-4 left-4 z-10 rounded-full bg-[var(--badge-discount-bg)] text-white text-xs font-bold px-3 py-1 tabular-nums">
                -{discountPct}%
              </span>
            ) : null}
            <img
              src={mainMedia?.src ?? '/assets/ai/prod-phone-obsidian.jpg'}
              alt={mainMedia?.alt ?? product.title}
              className="w-full h-full object-contain"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom product image"
              className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white/95 border border-[var(--border-subtle)] flex items-center justify-center hover:border-[var(--accent-gold)] shadow-sm cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {/* Thumbnails */}
          {galleryIds.length > 1 ? (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {galleryIds.map((mid, idx) => (
                <button
                  key={mid}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-[12px] bg-white border-2 p-1.5 shrink-0 transition-colors cursor-pointer ${
                    idx === safeIdx ? 'border-[var(--accent-gold)]' : 'border-[var(--border-card)] hover:border-neutral-300'
                  }`}
                >
                  <img src={catalogRepo.getMediaSrc(mid)} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* RIGHT: Product Info, Sparse Variants, Care Plans, Service Tools, Add-ons */}
        <div className="lg:col-span-7 space-y-5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-tight">
                {product.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm">
                {brand ? (
                  <span className="text-[var(--text-secondary)]">
                    By:{' '}
                    <Link to={`/brands/${brand.slug}`} className="font-bold text-[var(--accent-price-gold)] hover:underline">
                      {brand.name}
                    </Link>
                  </span>
                ) : null}
                {resolvedSku ? (
                  <span className="text-xs text-[var(--text-muted)] font-mono">SKU: {resolvedSku.code}</span>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                aria-pressed={isWished}
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isWished
                    ? 'bg-[var(--accent-bronze)] border-[var(--accent-bronze)] text-white'
                    : 'bg-white border-[var(--border-subtle)] text-[var(--accent-price-gold)] hover:border-[var(--accent-gold)]'
                }`}
              >
                <Heart className="w-4 h-4" fill={isWished ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product.id)}
                aria-label="Toggle compare"
                aria-pressed={isCompared}
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isCompared
                    ? 'bg-[#111111] border-[#111111] text-[var(--accent-gold)]'
                    : 'bg-white border-[var(--border-subtle)] text-[var(--accent-price-gold)] hover:border-[var(--accent-gold)]'
                }`}
              >
                <GitCompareArrows className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Honest Status Pill (replaces fake viewer count) */}
          <div className="flex flex-wrap items-center gap-2">
            {resolution.status === 'resolved_available' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-warm-tint)] border border-[#eedcc5] text-xs font-semibold px-3 py-1 text-[var(--badge-stock-bg)]">
                <Check className="w-3.5 h-3.5" /> In Stock (Demo) • {product.warrantySummary}
              </span>
            ) : resolution.status === 'resolved_preorder' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] text-xs font-semibold px-3 py-1 text-[var(--accent-bronze)]">
                Available for Demo Pre-Order
              </span>
            ) : resolution.status === 'resolved_out_of_stock' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 text-xs font-semibold px-3 py-1 text-red-700">
                Selected Variant Temporarily Out of Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold px-3 py-1 text-amber-800">
                {resolution.status === 'incomplete'
                  ? 'Select all required options to resolve exact SKU price'
                  : 'This option combination is not offered'}
              </span>
            )}
          </div>

          {/* Price + Quantity + Key Specs Card (matches reference bordered summary box) */}
          <div className="rounded-[16px] border border-[var(--border-card)] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[var(--border-subtle)]">
              <div className="tabular-nums">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[var(--accent-price-gold)]" data-testid="pdp-offer-price">
                    {resolvedSku
                      ? `BDT ${formatBDT(displayOffer, { symbol: '' })}`
                      : resolution.priceRange.minOffer === resolution.priceRange.maxOffer
                        ? `BDT ${formatBDT(resolution.priceRange.minOffer, { symbol: '' })}`
                        : `BDT ${formatBDT(resolution.priceRange.minOffer, { symbol: '' })} – ${formatBDT(resolution.priceRange.maxOffer, { symbol: '' })}`}
                  </span>
                  {discountPct > 0 ? (
                    <span className="text-sm font-semibold text-[#e06666] line-through">
                      BDT {formatBDT(displayRegular, { symbol: '' })}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Cash / Card / MFS Offer Price • Regular / EMI Principal: {formatBDT(displayRegular)}
                </p>
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-[var(--text-primary)]">Quantity:</span>
                <div className="inline-flex items-center rounded-[10px] border border-[var(--border-subtle)] p-1 gap-2">
                  <button
                    type="button"
                    disabled={!canPurchase || qty <= 1}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 rounded-[7px] bg-[var(--bg-surface-muted)] hover:bg-neutral-200 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold tabular-nums" data-testid="pdp-qty">
                    {qty}
                  </span>
                  <button
                    type="button"
                    disabled={!canPurchase || qty >= maxQty}
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    aria-label="Increase quantity"
                    className="w-7 h-7 rounded-[7px] bg-[#111111] text-white hover:bg-neutral-800 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Compact Key Specifications */}
            <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
              {product.keySpecs.map((line) => (
                <li key={line} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ul>
          </div>

          {/* Sparse Option Groups */}
          {resolution.optionGroups.length > 0 ? (
            <div className="rounded-[16px] border border-[var(--border-card)] bg-white p-5 space-y-4">
              {clearedNotice.length > 0 ? (
                <div
                  role="status"
                  className="rounded-lg bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] px-3 py-2 text-xs text-[var(--accent-bronze)] font-medium"
                >
                  Adjusted incompatible selection ({clearedNotice.join(', ')}). Please pick an available option below.
                </div>
              ) : null}

              {resolution.optionGroups.map((group) => {
                const activeVal = group.values.find((v) => v.selected);
                return (
                  <div key={group.id} className="space-y-2">
                    <div className="text-xs sm:text-sm">
                      <span className="font-bold text-[var(--text-primary)]">{group.label}: </span>
                      <span className="text-[var(--text-secondary)]">{activeVal?.label ?? 'Select an option'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.values.map((val) => (
                        <button
                          key={val.id}
                          type="button"
                          disabled={!val.selectable}
                          onClick={() => handleOptionSelect(group.id, val.id)}
                          aria-pressed={val.selected}
                          title={val.reason}
                          className={`inline-flex items-center gap-2 rounded-[10px] border-2 px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                            val.selected
                              ? 'border-[var(--accent-gold)] bg-[var(--bg-warm-tint)] text-[#111111]'
                              : 'border-[var(--border-subtle)] bg-white hover:border-neutral-400 text-[var(--text-primary)]'
                          } ${!val.inStock && val.selectable ? 'opacity-70 line-through' : ''}`}
                        >
                          {val.swatch ? (
                            <span
                              className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                              style={{ backgroundColor: val.swatch }}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span>{val.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {/* NOVA Care+ Protection Plans */}
          {eligibleCarePlans.length > 0 ? (
            <div className="rounded-[16px] border border-[var(--border-card)] bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-bronze)]" />
                <span>NOVA Care+ Protection (Optional Demo Add-On)</span>
              </div>
              <div className="space-y-2">
                {eligibleCarePlans.map((plan) => {
                  const checked = selectedCareIds.includes(plan.id);
                  return (
                    <label
                      key={plan.id}
                      className={`flex items-start justify-between gap-3 rounded-[12px] border p-3 cursor-pointer transition-colors ${
                        checked
                          ? 'border-[var(--accent-gold)] bg-[var(--bg-warm-tint)]'
                          : 'border-[var(--border-subtle)] hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCarePlan(plan.id)}
                          className="mt-1 accent-[var(--accent-bronze)]"
                        />
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">{plan.label}</div>
                          <div className="text-[11px] text-[var(--text-secondary)]">{plan.coverageSummary}</div>
                        </div>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[var(--accent-price-gold)] whitespace-nowrap tabular-nums">
                        +{formatBDT(plan.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Service Tools Grid (Branch Availability, EMI Calculator, Trade-In, Replacement Estimator) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => setToolDialog('branch')}
              className="rounded-[12px] border border-[var(--border-card)] bg-white hover:border-[var(--border-warm)] p-3 text-left space-y-1 transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-[var(--accent-bronze)]" />
              <div className="text-xs font-bold">Branch Stock</div>
              <div className="text-[11px] text-[var(--text-muted)]">6 Demo Hubs</div>
            </button>
            <button
              type="button"
              onClick={() => setToolDialog('emi')}
              className="rounded-[12px] border border-[var(--border-card)] bg-white hover:border-[var(--border-warm)] p-3 text-left space-y-1 transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-[var(--accent-bronze)]" />
              <div className="text-xs font-bold">EMI Plans</div>
              <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                From {formatBDT(emi12.monthlyInstallment)}/mo
              </div>
            </button>
            <Link
              to="/trade-in"
              className="rounded-[12px] border border-[var(--border-card)] bg-white hover:border-[var(--border-warm)] p-3 text-left space-y-1 transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-[var(--accent-bronze)]" />
              <div className="text-xs font-bold">Exchange</div>
              <div className="text-[11px] text-[var(--text-muted)]">Demo Trade-In</div>
            </Link>
            <button
              type="button"
              onClick={() => setToolDialog('replacement')}
              className="rounded-[12px] border border-[var(--border-card)] bg-white hover:border-[var(--border-warm)] p-3 text-left space-y-1 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[var(--accent-bronze)]" />
              <div className="text-xs font-bold">Buyback Est.</div>
              <div className="text-[11px] text-[var(--text-muted)]">Upgrade Value</div>
            </button>
          </div>

          {/* Compatible Accessory Add-on Bundles */}
          {compatibleBundles.length > 0 ? (
            <div className="rounded-[16px] border border-[var(--border-card)] bg-white p-5 space-y-3">
              <h2 className="text-sm font-bold">Compatible Bundle Add-Ons (Save 15%)</h2>
              <div className="space-y-2">
                {compatibleBundles.map((b) => {
                  const accSku = catalogRepo.getInternalSkusMap().get(b.accessorySkuId);
                  const accProd = accSku ? catalogRepo.getProductById(accSku.productId) : undefined;
                  if (!accSku || !accProd) return null;
                  const checked = selectedBundleIds.includes(b.id);
                  return (
                    <label
                      key={b.id}
                      className={`flex items-center justify-between gap-3 rounded-[12px] border p-2.5 cursor-pointer ${
                        checked ? 'border-[var(--accent-gold)] bg-[var(--bg-warm-tint)]' : 'border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleBundle(b.id)}
                          className="accent-[var(--accent-bronze)]"
                        />
                        <img
                          src={catalogRepo.getMediaSrc(accProd.mediaIds[0])}
                          alt=""
                          className="w-10 h-10 object-contain rounded bg-[#fafafa] p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{accProd.title}</div>
                          <div className="text-[11px] text-[var(--text-muted)]">Bundle price when paired</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[var(--accent-price-gold)] whitespace-nowrap tabular-nums">
                        +{formatBDT(b.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Delivery, Loyalty Points & Minimum Booking Deposit Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-[14px] bg-[var(--bg-warm-tint)] border border-[#eedcc5] p-3.5 text-xs space-y-1">
              <div className="font-bold flex items-center justify-between">
                <span>Delivery Zone</span>
                <select
                  aria-label="Select delivery zone"
                  value={activeZone.id}
                  onChange={(e) => setDeliveryZone(e.target.value)}
                  className="bg-white border border-[var(--border-subtle)] rounded px-1.5 py-0.5 text-[11px]"
                >
                  {deliveryZones.map((z) => (
                    <option key={z.id} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </div>
              <div className="text-[var(--text-secondary)]">Standard: {activeZone.standardDays}</div>
              <div className="text-[var(--accent-bronze)] font-semibold">Express: {activeZone.expressDays}</div>
            </div>

            <div className="rounded-[14px] bg-[var(--bg-surface-muted)] p-3.5 text-xs space-y-1">
              <div className="font-bold">Demo Loyalty Points</div>
              <div className="text-base font-extrabold text-[var(--accent-price-gold)] tabular-nums">
                +{resolvedSku ? resolvedSku.points * qty : 0} pts
              </div>
              <Link to="/loyalty-program-policy" className="text-[11px] underline text-[var(--text-secondary)]">
                View Demo Policy
              </Link>
            </div>

            <div className="rounded-[14px] bg-[var(--bg-surface-muted)] p-3.5 text-xs space-y-1">
              <div className="font-bold">Min. Demo Deposit</div>
              <div className="text-base font-extrabold text-[var(--text-primary)] tabular-nums">
                {resolvedSku ? formatBDT(resolvedSku.booking * qty) : '—'}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">Never exceeds item total</div>
            </div>
          </div>

          {cartToast ? (
            <div
              role="status"
              className="rounded-[12px] bg-[var(--badge-stock-bg)] text-white px-4 py-3 text-sm font-semibold flex items-center justify-between"
            >
              <span>{cartToast}</span>
              <Link to="/cart" className="underline font-bold">
                View Cart
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      {/* LOWER TABS: Specifications / Description / Demo Reviews */}
      <section className="mt-10 rounded-[20px] border border-[var(--border-card)] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4 mb-5" role="tablist">
          {(
            [
              ['specs', 'Full Specifications'],
              ['description', 'Description'],
              ['reviews', `Demo Reviews (${reviews.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => setActiveTab(key)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === key
                  ? 'bg-[#111111] text-white'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:bg-[var(--bg-warm-tint)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'specs' ? (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2 border-b border-[var(--border-subtle)]">
                <dt className="font-semibold text-[var(--text-secondary)]">{k}</dt>
                <dd className="text-right font-medium text-[var(--text-primary)]">{v}</dd>
              </div>
            ))}
          </dl>
        ) : activeTab === 'description' ? (
          <div className="max-w-3xl space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
            <p>{product.description}</p>
            <p className="text-xs text-[var(--text-muted)]">
              Disclaimer: All specifications, pricing, and warranty terms belong to the fictional NOVA Circuit demo dataset.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">No demo reviews recorded for this model yet.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="rounded-[14px] bg-[var(--bg-surface-muted)] p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">{r.authorName}</span>
                    <span className="text-[var(--text-muted)]">{r.createdAt.slice(0, 10)}</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-[var(--accent-price-gold)]">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <div className="text-sm font-bold">{r.title}</div>
                  <p className="text-xs text-[var(--text-secondary)]">{r.body}</p>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-xl sm:text-2xl font-extrabold mb-4">Related Products</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      {/* STICKY BOTTOM PURCHASE BAR (matches reference desktop & mobile bottom bar!) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[var(--border-subtle)] shadow-[0_-6px_24px_rgba(0,0,0,0.08)]">
        <div className="nc-container py-3 flex items-center justify-between gap-3">
          {/* Desktop Pickup + Delivery summary */}
          <div className="hidden lg:flex items-center gap-6 text-xs">
            <button
              type="button"
              onClick={() => setToolDialog('branch')}
              className="flex items-center gap-2 text-left hover:text-[var(--accent-bronze)] cursor-pointer"
            >
              <Store className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-bold text-[var(--text-primary)]">Store Pickup</div>
                <div className="text-[var(--accent-bronze)]">View branch availability</div>
              </div>
            </button>
            <div className="h-8 w-px bg-[var(--border-subtle)]" />
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-bold text-[var(--text-primary)]">Home Delivery</div>
                <div className="text-[var(--accent-price-gold)] font-semibold">{activeZone.expressDays} — {activeZone.name}</div>
              </div>
            </div>
          </div>

          {/* Price + EMI Teaser */}
          <div className="tabular-nums">
            <div className="text-base sm:text-xl font-extrabold text-[var(--text-primary)]">
              {formatBDT(displayOffer * qty)}
            </div>
            <button
              type="button"
              onClick={() => setToolDialog('emi')}
              className="text-[11px] text-[var(--accent-bronze)] font-semibold hover:underline cursor-pointer"
            >
              {formatBDT(emi12.monthlyInstallment)}/mo for 12 mo (Demo)
            </button>
          </div>

          {/* Actions: Sand Add to cart + Dark Buy Now */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              disabled={!canPurchase}
              onClick={() => handleAddToCart(false)}
              data-testid="pdp-add-to-cart"
              className="rounded-full bg-[var(--accent-sand)] hover:bg-[var(--accent-sand-hover)] text-[#111111] text-xs sm:text-sm font-bold px-4 sm:px-6 py-2.5 sm:py-3 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Add to cart
            </button>
            <button
              type="button"
              disabled={!canPurchase}
              onClick={() => handleAddToCart(true)}
              data-testid="pdp-buy-now"
              className="rounded-full bg-[#111111] hover:bg-[#2a2a2a] text-white text-xs sm:text-sm font-bold px-4 sm:px-7 py-2.5 sm:py-3 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* IMAGE ZOOM LIGHTBOX DIALOG */}
      <Dialog.Root open={zoomOpen} onOpenChange={setZoomOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-2xl rounded-[20px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <Dialog.Title className="text-sm font-bold">{product.title}</Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" aria-label="Close zoom" className="p-1.5 rounded-lg hover:bg-neutral-100 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>
            <img
              src={mainMedia?.src ?? '/assets/ai/prod-phone-obsidian.jpg'}
              alt={mainMedia?.alt ?? product.title}
              className="w-full max-h-[70vh] object-contain"
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* SERVICE TOOL DIALOG (Branch Availability / EMI / Replacement Estimator) */}
      <Dialog.Root open={toolDialog !== null} onOpenChange={(open) => !open && setToolDialog(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-lg rounded-[20px] bg-white p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--border-subtle)]">
              <Dialog.Title className="text-base font-extrabold">
                {toolDialog === 'branch'
                  ? 'Branch Availability (Demo Status Only)'
                  : toolDialog === 'emi'
                    ? 'Transparent Demo EMI Calculator'
                    : 'Demo Buyback & Replacement Estimator'}
              </Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" aria-label="Close modal" className="p-1.5 rounded-lg hover:bg-neutral-100 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>

            {toolDialog === 'branch' ? (
              <div className="space-y-2.5 text-xs">
                <p className="text-[var(--text-secondary)]">
                  Status for SKU <span className="font-mono font-bold">{resolvedSku?.code ?? 'Select variant'}</span> (raw stock counts are private):
                </p>
                {branches.map((br) => {
                  const st = resolvedSku?.branchAvailability[br.id] ?? 'out_of_stock';
                  return (
                    <div key={br.id} className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3">
                      <div>
                        <div className="font-bold text-sm">{br.name}</div>
                        <div className="text-[var(--text-muted)]">{br.hours}</div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          st === 'in_stock'
                            ? 'bg-emerald-100 text-emerald-800'
                            : st === 'limited'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {st === 'in_stock' ? 'In Stock' : st === 'limited' ? 'Limited' : 'Out of Stock'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : toolDialog === 'emi' ? (
              <div className="space-y-3 text-xs">
                <p className="text-[var(--text-secondary)]">
                  Calculated on Regular Principal <strong className="tabular-nums">{formatBDT(displayRegular)}</strong> using fictional demo fee rates (not a real bank offer).
                </p>
                <table className="w-full text-left border-collapse tabular-nums">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-2">Tenure</th>
                      <th className="py-2">Demo Fee</th>
                      <th className="py-2">Monthly</th>
                      <th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {emiPlans.map((plan) => (
                      <tr key={plan.months}>
                        <td className="py-2 font-bold">{plan.months} Months</td>
                        <td className="py-2">{plan.feePercent}% ({formatBDT(plan.feeAmount)})</td>
                        <td className="py-2 font-bold text-[var(--accent-price-gold)]">{formatBDT(plan.monthlyInstallment)}</td>
                        <td className="py-2 text-right">{formatBDT(plan.totalRepayment)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <p className="text-[var(--text-secondary)]">
                  Simulated upgrade value estimate using an explicit fictional depreciation model.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 font-semibold">
                    Months Used ({repMonths} mo)
                    <input
                      type="range"
                      min={3}
                      max={24}
                      step={3}
                      value={repMonths}
                      onChange={(e) => setRepMonths(Number(e.target.value))}
                      className="w-full accent-[var(--accent-bronze)]"
                    />
                  </label>
                  <label className="space-y-1 font-semibold">
                    Condition
                    <select
                      value={repCondition}
                      onChange={(e) => setRepCondition(e.target.value as 'mint' | 'good' | 'fair')}
                      className="w-full rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5"
                    >
                      <option value="mint">Mint</option>
                      <option value="good">Good</option>
                      <option value="fair">Fair</option>
                    </select>
                  </label>
                </div>
                <div className="rounded-xl bg-[var(--bg-warm-tint)] border border-[#eedcc5] p-4 space-y-1 tabular-nums">
                  <div className="flex justify-between">
                    <span>Estimated Demo Buyback ({repEstimate.retentionPercent}%)</span>
                    <strong className="text-[var(--accent-bronze)]">{formatBDT(repEstimate.estimatedBuyback)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Net Upgrade Cost</span>
                    <strong>{formatBDT(repEstimate.netUpgradeCost)}</strong>
                  </div>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
