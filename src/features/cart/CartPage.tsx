import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { catalogRepo } from '@/services/mock/repository';
import { formatBDT } from '@/domain/pricing/money';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { usePageMeta } from '@/app/providers/usePageMeta';

export function CartPage() {
  usePageMeta({ title: 'Shopping Cart | NOVA Circuit' });
  const navigate = useNavigate();

  const cart = useStore((s) => s.cart);
  const couponCode = useStore((s) => s.couponCode);
  const giftCode = useStore((s) => s.giftCode);
  const deliveryZoneId = useStore((s) => s.deliveryZoneId);
  const deliveryMethod = useStore((s) => s.deliveryMethod);
  const updateCartQty = useStore((s) => s.updateCartQty);
  const removeCartLine = useStore((s) => s.removeCartLine);
  const setCouponCode = useStore((s) => s.setCouponCode);
  const setGiftCode = useStore((s) => s.setGiftCode);
  const setDeliveryZone = useStore((s) => s.setDeliveryZone);
  const setDeliveryMethod = useStore((s) => s.setDeliveryMethod);
  const getQuote = useStore((s) => s.getQuote);

  const [couponInput, setCouponInput] = useState(couponCode);
  const [giftInput, setGiftInput] = useState(giftCode);

  const quote = getQuote();
  const totalCount = cart.reduce((acc, l) => acc + l.quantity, 0);
  const zones = catalogRepo.getDeliveryZones();

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Cart' }]} />
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">
        Shopping Cart <span className="text-[var(--accent-price-gold)]">({totalCount})</span>
      </h1>

      {/* Warnings (expired coupon, qty cap, non-stackable campaign) */}
      {quote.warnings.length > 0 ? (
        <div
          role="alert"
          className="mb-5 rounded-[14px] bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900 space-y-1"
        >
          {quote.warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      ) : null}

      {/* Main Cart Container (matches reference rounded card) */}
      <div className="rounded-[20px] bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] p-6 sm:p-8 mb-6">
        {quote.lines.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--bg-surface-muted)] flex items-center justify-center text-[var(--text-muted)]">
              <ShoppingCart className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-secondary)]">Your cart is empty</h2>
            <p className="text-xs text-[var(--text-muted)]">Add some products to get started</p>
            <div className="pt-2">
              <Link
                to="/categories/phones"
                className="inline-flex items-center justify-center rounded-[10px] bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-sm font-bold px-6 py-2.5 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {quote.lines.map((line) => {
              const prod = catalogRepo.getProductById(line.productId);
              const imgSrc = prod ? catalogRepo.getMediaSrc(prod.mediaIds[0]) : '/assets/ai/prod-phone-obsidian.jpg';
              return (
                <div
                  key={line.lineKey}
                  data-testid="cart-line"
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={imgSrc}
                      alt={line.title}
                      className="w-20 h-20 rounded-[12px] bg-[#fafafa] border border-[var(--border-subtle)] object-contain p-2 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <Link
                        to={`/product/${prod?.slug ?? ''}`}
                        className="text-sm sm:text-base font-bold hover:text-[var(--accent-bronze)] block"
                      >
                        {line.title}
                      </Link>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {line.variantLabel} • <span className="font-mono">{line.skuCode}</span>
                      </div>
                      {line.careLabels.length > 0 ? (
                        <div className="text-xs text-[var(--accent-bronze)] font-medium">
                          Care+: {line.careLabels.join(', ')} (+{formatBDT(line.careTotal)})
                        </div>
                      ) : null}
                      {line.bundleLabels.length > 0 ? (
                        <div className="text-xs text-[var(--badge-stock-bg)] font-medium">
                          Bundle: {line.bundleLabels.join(', ')} (+{formatBDT(line.bundleTotal)})
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                    <div className="inline-flex items-center rounded-[10px] border border-[var(--border-subtle)] p-1 gap-2">
                      <button
                        type="button"
                        onClick={() => updateCartQty(line.lineKey, line.quantity - 1)}
                        aria-label={`Decrease quantity for ${line.title}`}
                        className="w-7 h-7 rounded-[7px] bg-[var(--bg-surface-muted)] flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">{line.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(line.lineKey, line.quantity + 1)}
                        aria-label={`Increase quantity for ${line.title}`}
                        className="w-7 h-7 rounded-[7px] bg-[#111111] text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right tabular-nums min-w-[100px]">
                      <div className="text-sm sm:text-base font-extrabold text-[var(--accent-price-gold)]">
                        {formatBDT(line.lineSubtotal + line.careTotal + line.bundleTotal)}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {formatBDT(line.unitOffer)} each
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeCartLine(line.lineKey)}
                      aria-label={`Remove ${line.title}`}
                      className="p-2 rounded-lg text-[var(--text-muted)] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom 2-Column Row (matches reference: Left Promo + Gift Voucher, Right Summary + Actions) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Coupon, Gift Voucher & Delivery Estimator */}
        <div className="rounded-[20px] bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] p-6 space-y-4">
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Apply promo code (try NOVA10 or SAVE1500)"
                aria-label="Promo code"
                className="flex-1 h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setCouponCode(couponInput)}
                className="h-11 px-5 rounded-[10px] bg-[var(--bg-surface-muted)] hover:bg-[var(--accent-sand)] text-xs font-extrabold uppercase tracking-wide cursor-pointer"
              >
                APPLY
              </button>
            </div>
            {quote.appliedCouponCode ? (
              <div className="flex items-center justify-between text-xs text-[var(--badge-stock-bg)] font-semibold">
                <span>Applied coupon: {quote.appliedCouponCode}</span>
                <button type="button" onClick={() => { setCouponCode(''); setCouponInput(''); }} className="underline cursor-pointer">
                  Remove
                </button>
              </div>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={giftInput}
                onChange={(e) => setGiftInput(e.target.value)}
                placeholder="Gift Voucher (try GIFT2000)"
                aria-label="Gift voucher"
                className="flex-1 h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setGiftCode(giftInput)}
                className="h-11 px-5 rounded-[10px] bg-[var(--bg-surface-muted)] hover:bg-[var(--accent-sand)] text-xs font-extrabold uppercase tracking-wide cursor-pointer"
              >
                APPLY
              </button>
            </div>
            {quote.appliedGiftCode ? (
              <div className="flex items-center justify-between text-xs text-[var(--accent-bronze)] font-semibold">
                <span>Applied gift credit tender: {quote.appliedGiftCode}</span>
                <button type="button" onClick={() => { setGiftCode(''); setGiftInput(''); }} className="underline cursor-pointer">
                  Remove
                </button>
              </div>
            ) : null}
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1 font-semibold">
              Delivery Zone
              <select
                value={deliveryZoneId}
                onChange={(e) => setDeliveryZone(e.target.value)}
                className="w-full h-10 rounded-[8px] border border-[var(--border-subtle)] px-2.5 bg-white"
              >
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 font-semibold">
              Delivery Speed
              <select
                value={deliveryMethod}
                onChange={(e) => setDeliveryMethod(e.target.value as 'standard' | 'express' | 'pickup')}
                className="w-full h-10 rounded-[8px] border border-[var(--border-subtle)] px-2.5 bg-white"
              >
                <option value="standard">Standard Delivery</option>
                <option value="express">Express Delivery</option>
                <option value="pickup">Store Pickup (Free)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Right: Order Totals & Actions */}
        <div className="rounded-[20px] bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] p-6 space-y-4">
          <dl className="space-y-2.5 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Subtotal</dt>
              <dd className="font-bold">{formatBDT(quote.subtotal)}</dd>
            </div>
            {quote.care > 0 ? (
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">NOVA Care+ Protection</dt>
                <dd className="font-semibold">{formatBDT(quote.care)}</dd>
              </div>
            ) : null}
            {quote.bundle > 0 ? (
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Bundle Add-Ons</dt>
                <dd className="font-semibold">{formatBDT(quote.bundle)}</dd>
              </div>
            ) : null}
            {quote.discount > 0 ? (
              <div className="flex justify-between text-[var(--badge-stock-bg)]">
                <dt>Promo Discount</dt>
                <dd className="font-bold">-{formatBDT(quote.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Estimated Shipping</dt>
              <dd className="font-semibold">{quote.shipping === 0 ? 'Free' : formatBDT(quote.shipping)}</dd>
            </div>
            <div className="flex justify-between pt-2 border-t border-dashed border-[var(--border-subtle)] text-base font-extrabold">
              <dt>Total</dt>
              <dd>{formatBDT(quote.total)}</dd>
            </div>
            {quote.giftCredit > 0 ? (
              <div className="flex justify-between text-[var(--accent-bronze)]">
                <dt>Gift Credit Tender</dt>
                <dd className="font-bold">-{formatBDT(quote.giftCredit)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between text-base font-extrabold text-[var(--accent-price-gold)]">
              <dt>Amount Due</dt>
              <dd data-testid="cart-amount-due">{formatBDT(quote.amountDue)}</dd>
            </div>
          </dl>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link
              to="/categories/phones"
              className="inline-flex items-center justify-center rounded-[10px] bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-white text-sm font-bold py-3 transition-colors"
            >
              Continue Shopping
            </Link>
            <button
              type="button"
              disabled={quote.lines.length === 0}
              onClick={() => navigate('/checkout')}
              data-testid="cart-checkout-btn"
              className="inline-flex items-center justify-center rounded-[10px] bg-[#111111] hover:bg-[#2a2a2a] text-white text-sm font-bold py-3 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
