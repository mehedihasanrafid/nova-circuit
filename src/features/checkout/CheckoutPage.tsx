import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { catalogRepo } from '@/services/mock/repository';
import { formatBDT } from '@/domain/pricing/money';
import type { Order } from '@/data/schemas/types';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { usePageMeta } from '@/app/providers/usePageMeta';

export function CheckoutPage() {
  usePageMeta({ title: 'Demo Checkout | NOVA Circuit' });

  const sessionCustomerId = useStore((s) => s.sessionCustomerId);
  const deliveryZoneId = useStore((s) => s.deliveryZoneId);
  const deliveryMethod = useStore((s) => s.deliveryMethod);
  const setDeliveryZone = useStore((s) => s.setDeliveryZone);
  const setDeliveryMethod = useStore((s) => s.setDeliveryMethod);
  const getQuote = useStore((s) => s.getQuote);
  const placeDemoOrder = useStore((s) => s.placeDemoOrder);

  const customer = sessionCustomerId ? catalogRepo.getCustomerById(sessionCustomerId) : undefined;
  const defaultAddr = customer?.addresses[0];

  const [recipient, setRecipient] = useState(defaultAddr?.recipient ?? 'Demo Shopper');
  const [phone, setPhone] = useState(defaultAddr?.phone ?? '+880 1711-000999');
  const [street, setStreet] = useState(defaultAddr?.street ?? 'House 10, Road 5, Demo Block, Dhaka');
  const [city, setCity] = useState(defaultAddr?.city ?? 'Dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'demo_card' | 'demo_mfs'>('cod');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const idempotencyKey = useMemo(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, []);

  const quote = getQuote();
  const zones = catalogRepo.getDeliveryZones();

  if (confirmedOrder) {
    return (
      <div className="nc-container py-10 max-w-2xl">
        <div className="rounded-[24px] bg-white border border-[var(--border-card)] shadow-[var(--shadow-card)] p-8 text-center space-y-4">
          <CheckCircle2 className="w-14 h-14 text-[var(--badge-stock-bg)] mx-auto" />
          <span className="inline-block rounded-full bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] text-[var(--accent-bronze)] text-xs font-bold px-3 py-1">
            LOCAL DEMO SIMULATION — NO REAL CHARGE
          </span>
          <h1 className="text-2xl font-extrabold">Demo Order Confirmed!</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Order Reference: <strong className="font-mono text-[#111111]" data-testid="confirmed-order-ref">{confirmedOrder.reference}</strong>
          </p>
          <div className="rounded-xl bg-[var(--bg-surface-muted)] p-4 text-left text-xs space-y-1.5 tabular-nums">
            <div className="flex justify-between">
              <span>Recipient</span>
              <strong>{confirmedOrder.shippingAddress.recipient}</strong>
            </div>
            <div className="flex justify-between">
              <span>Payment Mode</span>
              <strong className="uppercase">{confirmedOrder.paymentMethod.replace('_', ' ')}</strong>
            </div>
            <div className="flex justify-between">
              <span>Total Amount Due</span>
              <strong className="text-[var(--accent-price-gold)]">{formatBDT(confirmedOrder.quote.amountDue)}</strong>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/order-tracking"
              className="rounded-[10px] bg-[#111111] text-white text-sm font-bold px-5 py-2.5"
            >
              Track This Demo Order
            </Link>
            <Link
              to="/"
              className="rounded-[10px] bg-[var(--accent-sand)] text-[#111111] text-sm font-bold px-5 py-2.5"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (quote.lines.length === 0) {
    return (
      <div className="nc-container py-14 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Checkout Blocked — Empty Cart</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Add at least one sellable item to your cart before proceeding to simulated checkout.
        </p>
        <Link
          to="/categories/phones"
          className="inline-flex rounded-[10px] bg-[#111111] text-white text-sm font-bold px-6 py-3"
        >
          Shop Catalog
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!recipient.trim() || !phone.trim() || !street.trim()) {
      setErrorMsg('Please fill in all fictional recipient and delivery fields.');
      return;
    }
    const res = placeDemoOrder({
      idempotencyKey,
      shippingAddress: {
        id: 'addr-checkout',
        label: 'Checkout Address (Demo)',
        recipient: recipient.trim(),
        phone: phone.trim(),
        zoneId: deliveryZoneId,
        street: street.trim(),
        city: city.trim() || 'Dhaka',
      },
      deliveryMethod,
      paymentMethod,
      simulateFailure,
    });
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Order could not be placed.');
      return;
    }
    if (res.order) setConfirmedOrder(res.order);
  };

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout (Demo)' }]} />

      <div className="rounded-[14px] bg-[var(--bg-warm-tint)] border border-[var(--border-warm)] px-4 py-3 mb-6 flex items-center gap-3 text-xs sm:text-sm text-[var(--accent-bronze)]">
        <ShieldAlert className="w-5 h-5 shrink-0" />
        <span>
          <strong>Local Demo Checkout:</strong> Fictional inputs only. Never enter real credit cards, PINs, or OTPs.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 space-y-4">
            <h1 className="text-xl font-extrabold">1. Fictional Delivery Details</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 font-semibold">
                Recipient Name
                <input
                  type="text"
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3"
                />
              </label>
              <label className="space-y-1 font-semibold">
                Fictional Phone
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3"
                />
              </label>
              <label className="space-y-1 font-semibold">
                Delivery Zone
                <select
                  value={deliveryZoneId}
                  onChange={(e) => setDeliveryZone(e.target.value)}
                  className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3 bg-white"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 font-semibold">
                City
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3"
                />
              </label>
              <label className="sm:col-span-2 space-y-1 font-semibold">
                Fictional Street Address
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full h-10 rounded-[10px] border border-[var(--border-subtle)] px-3"
                />
              </label>
            </div>
          </div>

          <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 space-y-4">
            <h2 className="text-lg font-extrabold">2. Delivery &amp; Simulated Payment</h2>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {(
                [
                  ['standard', 'Standard'],
                  ['express', 'Express'],
                  ['pickup', 'Store Pickup'],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDeliveryMethod(m)}
                  className={`rounded-[10px] border-2 py-2.5 font-bold cursor-pointer ${
                    deliveryMethod === m
                      ? 'border-[var(--accent-gold)] bg-[var(--bg-warm-tint)]'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-2 text-xs">
              {(
                [
                  ['cod', 'Cash on Delivery (Demo)', 'Pay fictional cash upon simulated delivery'],
                  ['demo_card', 'Simulated Card Payment', 'Instant local approval — no card fields collected'],
                  ['demo_mfs', 'Simulated Mobile Financial Service (MFS)', 'Instant local approval — no OTP required'],
                ] as const
              ).map(([key, title, desc]) => (
                <label
                  key={key}
                  className={`flex items-start gap-3 rounded-[12px] border p-3 cursor-pointer ${
                    paymentMethod === key ? 'border-[var(--accent-gold)] bg-[var(--bg-warm-tint)]' : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === key}
                    onChange={() => setPaymentMethod(key)}
                    className="mt-0.5 accent-[var(--accent-bronze)]"
                  />
                  <div>
                    <div className="font-bold text-sm">{title}</div>
                    <div className="text-[var(--text-secondary)]">{desc}</div>
                  </div>
                </label>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="accent-[var(--accent-bronze)]"
              />
              <span>Simulate payment failure (tests error recovery without clearing cart)</span>
            </label>
          </div>
        </div>

        {/* Right: Review Summary */}
        <div className="lg:col-span-5 rounded-[20px] bg-white border border-[var(--border-card)] p-6 space-y-4">
          <h2 className="text-lg font-extrabold">Order Review</h2>
          <ul className="divide-y divide-[var(--border-subtle)] text-xs">
            {quote.lines.map((l) => (
              <li key={l.lineKey} className="py-2.5 flex justify-between gap-3">
                <div>
                  <div className="font-bold">{l.title} × {l.quantity}</div>
                  <div className="text-[var(--text-muted)]">{l.variantLabel}</div>
                </div>
                <span className="font-bold tabular-nums">
                  {formatBDT(l.lineSubtotal + l.careTotal + l.bundleTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-1.5 pt-3 border-t border-[var(--border-subtle)] text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Subtotal + Add-ons</dt>
              <dd className="font-semibold">{formatBDT(quote.subtotal + quote.care + quote.bundle)}</dd>
            </div>
            {quote.discount > 0 ? (
              <div className="flex justify-between text-[var(--badge-stock-bg)]">
                <dt>Discount</dt>
                <dd>-{formatBDT(quote.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Shipping</dt>
              <dd>{quote.shipping === 0 ? 'Free' : formatBDT(quote.shipping)}</dd>
            </div>
            {quote.giftCredit > 0 ? (
              <div className="flex justify-between text-[var(--accent-bronze)]">
                <dt>Gift Credit Tender</dt>
                <dd>-{formatBDT(quote.giftCredit)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between pt-2 border-t border-[var(--border-subtle)] text-base font-extrabold text-[var(--accent-price-gold)]">
              <dt>Amount Due</dt>
              <dd>{formatBDT(quote.amountDue)}</dd>
            </div>
          </dl>

          {errorMsg ? (
            <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-semibold">
              {errorMsg}
            </div>
          ) : null}

          <button
            type="submit"
            data-testid="place-demo-order-btn"
            className="w-full rounded-[12px] bg-[#111111] hover:bg-[#2a2a2a] text-white text-sm font-bold py-3.5 transition-colors cursor-pointer"
          >
            Confirm Local Demo Order
          </button>
        </div>
      </form>
    </div>
  );
}
