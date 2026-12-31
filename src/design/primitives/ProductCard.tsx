import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { Check, Eye, GitCompareArrows, Heart, ShoppingBag, X } from 'lucide-react';
import type { Product, PublicSKU } from '@/data/schemas/types';
import { calcDiscountPercent, formatBDT } from '@/domain/pricing/money';
import { summarizeProductSkus } from '@/domain/sku/resolver';
import { catalogRepo } from '@/services/mock/repository';
import { useStore } from '@/store/useStore';

interface ProductCardProps {
  product: Product;
  skus?: PublicSKU[];
}

export function ProductCard({ product, skus }: ProductCardProps) {
  const navigate = useNavigate();
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const addToCart = useStore((s) => s.addToCart);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const compare = useStore((s) => s.compare);
  const toggleCompare = useStore((s) => s.toggleCompare);

  const productSkus = skus ?? catalogRepo.getPublicSkusForProduct(product.id);
  const summary = summarizeProductSkus(product, productSkus);
  const discount = calcDiscountPercent(summary.minRegular, summary.minOffer);
  const primaryMedia = catalogRepo.getMedia(product.mediaIds[0]);
  const topBadge = product.badgeIds.length > 0 ? catalogRepo.getBadge(product.badgeIds[0]) : undefined;
  const isWished = wishlist.includes(product.id);
  const isCompared = compare.includes(product.id);

  const handleQuickAction = () => {
    if (!summary.defaultSku || summary.availability === 'out_of_stock' || summary.availability === 'unavailable') {
      navigate(`/product/${product.slug}`);
      return;
    }
    if (!summary.hasOptions || productSkus.length === 1) {
      const res = addToCart(summary.defaultSku.id, 1);
      if (res.ok) {
        setAddedFeedback(true);
        window.setTimeout(() => setAddedFeedback(false), 1400);
      }
    } else {
      navigate(`/product/${product.slug}`);
    }
  };

  const statusPillText =
    discount >= 25
      ? 'Offer Running'
      : summary.availability === 'preorder'
        ? 'Pre-Order'
        : summary.availability === 'available'
          ? 'Today Drop'
          : 'Out of Stock';

  return (
    <>
      <article
        className="group relative flex flex-col justify-between bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[18px] border border-[var(--border-card)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1 transition-all duration-300 p-3 sm:p-3.5 h-full"
        data-testid="product-card"
      >
        <div>
          <div className="relative aspect-square w-full rounded-[14px] bg-white overflow-hidden mb-3">
            {/* Top-left coral discount pill */}
            {discount > 0 ? (
              <span className="absolute top-2 left-2 z-10 inline-flex items-center rounded-full bg-[var(--badge-discount-bg)] text-white text-[11px] font-bold px-2.5 py-0.5 tabular-nums shadow-xs">
                {discount}%
              </span>
            ) : null}

            {/* Top-right dark bronze merchandising badge */}
            {topBadge ? (
              <span className="absolute top-2 right-2 z-10 inline-flex items-center rounded-full bg-[var(--badge-merch-bg)] text-white text-[10px] sm:text-[11px] font-semibold px-2.5 py-0.5 max-w-[65%] truncate">
                {topBadge.label}
              </span>
            ) : null}

            <Link
              to={`/product/${product.slug}`}
              className="block w-full h-full p-4 focus-visible:outline-offset-[-2px]"
              aria-label={product.title}
            >
              <img
                src={primaryMedia?.src ?? '/assets/ai/prod-phone-obsidian.jpg'}
                alt={primaryMedia?.alt ?? product.title}
                width={primaryMedia?.width ?? 400}
                height={primaryMedia?.height ?? 400}
                loading="lazy"
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </Link>

            {/* Bottom-left green status pill */}
            <div className="absolute bottom-2 left-2 z-10">
              <span
                className={`inline-flex items-center rounded-full text-white text-[10px] font-semibold px-2.5 py-0.5 ${
                  summary.availability === 'available'
                    ? 'bg-[var(--badge-stock-bg)]'
                    : summary.availability === 'preorder'
                      ? 'bg-[var(--accent-bronze)]'
                      : 'bg-neutral-700'
                }`}
              >
                {statusPillText}
              </span>
            </div>

            {/* Bottom-right isolated wishlist & compare buttons */}
            <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isWished ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
                aria-pressed={isWished}
                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isWished
                    ? 'bg-[var(--accent-bronze)] border-[var(--accent-bronze)] text-white'
                    : 'bg-white/95 border-[var(--border-subtle)] text-[#111111] hover:border-[var(--accent-gold)]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" fill={isWished ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product.id)}
                aria-label={isCompared ? `Remove ${product.title} from compare` : `Compare ${product.title}`}
                aria-pressed={isCompared}
                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isCompared
                    ? 'bg-[#111111] border-[#111111] text-[var(--accent-gold)]'
                    : 'bg-white/95 border-[var(--border-subtle)] text-[#111111] hover:border-[var(--accent-gold)]'
                }`}
              >
                <GitCompareArrows className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Title + inline green In Stock label (matches reference card anatomy) */}
          <h3 className="text-[13px] sm:text-sm font-semibold text-[var(--text-primary)] leading-snug line-clamp-2 min-h-[2.4rem] mb-2">
            <Link to={`/product/${product.slug}`} className="hover:text-[var(--accent-bronze)] transition-colors">
              {product.title}
            </Link>{' '}
            {summary.availability === 'available' ? (
              <span className="text-[11px] font-bold text-[var(--badge-stock-inline)] whitespace-nowrap">
                In Stock
              </span>
            ) : null}
          </h3>
        </div>

        {/* Price + Gold-bordered Add to Cart + Quick View Eye button (exact reference layout) */}
        <div className="mt-auto pt-1">
          <div className="flex flex-wrap items-baseline gap-2 mb-3 tabular-nums">
            <span className="text-base font-extrabold text-[var(--text-primary)]">
              {formatBDT(summary.minOffer)}
            </span>
            {discount > 0 ? (
              <span className="text-xs text-[var(--text-muted)] line-through">
                {formatBDT(summary.minRegular)}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleQuickAction}
              disabled={summary.availability === 'unavailable'}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-[10px] py-2 px-2.5 text-xs font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                addedFeedback
                  ? 'bg-[var(--badge-stock-bg)] text-white border border-[var(--badge-stock-bg)]'
                  : 'bg-[var(--bg-surface)] hover:bg-[#111111] text-[var(--text-primary)] hover:text-white border border-[#dfc39d] hover:border-[#111111]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Added
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{!summary.hasOptions || productSkus.length === 1 ? 'Add to Cart' : 'Add to Cart'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              aria-label={`Quick view ${product.title}`}
              className="w-9 h-9 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-bronze)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>

      {/* Quick View Modal */}
      <Dialog.Root open={quickViewOpen} onOpenChange={setQuickViewOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-xl rounded-[20px] bg-[var(--bg-surface)] text-[var(--text-primary)] p-6 shadow-2xl nc-animate-fade-up">
            <div className="flex items-start justify-between gap-3 mb-4">
              <Dialog.Title className="text-lg font-extrabold">{product.title}</Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" aria-label="Close quick view" className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-muted)] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
              <div className="rounded-[14px] bg-white p-4 aspect-square flex items-center justify-center border border-[var(--border-card)]">
                <img
                  src={primaryMedia?.src ?? '/assets/ai/prod-phone-obsidian.jpg'}
                  alt={product.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="text-xl font-extrabold text-[var(--accent-price-gold)]">
                    {formatBDT(summary.minOffer)}
                  </span>
                  {discount > 0 ? (
                    <span className="text-xs text-[var(--text-muted)] line-through">
                      {formatBDT(summary.minRegular)}
                    </span>
                  ) : null}
                </div>
                <ul className="space-y-1 text-[var(--text-secondary)]">
                  {product.keySpecs.slice(0, 3).map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
                <div className="flex gap-2 pt-2">
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={() => setQuickViewOpen(false)}
                    className="flex-1 text-center rounded-[10px] bg-[#111111] text-white font-bold py-2.5"
                  >
                    Full Details &amp; Variants
                  </Link>
                </div>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
