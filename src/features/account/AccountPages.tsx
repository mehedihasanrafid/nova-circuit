import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { LogOut, RotateCcw, Search } from 'lucide-react';
import { catalogRepo } from '@/services/mock/repository';
import { useStore } from '@/store/useStore';
import { formatBDT } from '@/domain/pricing/money';
import { summarizeProductSkus } from '@/domain/sku/resolver';
import { Breadcrumbs } from '@/design/primitives/Breadcrumbs';
import { ProductCard } from '@/design/primitives/ProductCard';
import { usePageMeta } from '@/app/providers/usePageMeta';

function AccountNav() {
  const logout = useStore((s) => s.logoutDemoCustomer);
  const resetDemoState = useStore((s) => s.resetDemoState);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[var(--bg-warm-tint)] border border-[#eedcc5] p-3 mb-6">
      <div className="flex flex-wrap gap-2 text-xs font-bold">
        <Link to="/account" className="rounded-lg bg-white px-3 py-1.5 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]">Overview</Link>
        <Link to="/account/orders" className="rounded-lg bg-white px-3 py-1.5 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]">Orders</Link>
        <Link to="/account/addresses" className="rounded-lg bg-white px-3 py-1.5 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]">Addresses</Link>
        <Link to="/account/wishlist" className="rounded-lg bg-white px-3 py-1.5 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]">Wishlist</Link>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={resetDemoState}
          className="inline-flex items-center gap-1 rounded-lg bg-white border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold hover:bg-neutral-50 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Demo State
        </button>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1 rounded-lg bg-[#111111] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );
}

export function AccountOverviewPage() {
  usePageMeta({ title: 'Demo Account | NOVA Circuit' });
  const sessionCustomerId = useStore((s) => s.sessionCustomerId);
  const localOrders = useStore((s) => s.localOrders);
  const wishlist = useStore((s) => s.wishlist);

  if (!sessionCustomerId) return <Navigate to="/auth/login?redirect=/account" replace />;
  const customer = catalogRepo.getCustomerById(sessionCustomerId)!;
  const seedOrders = catalogRepo.getSeedOrders().filter((o) => o.customerId === customer.id);
  const myOrders = [...localOrders.filter((o) => o.customerId === customer.id), ...seedOrders];

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Account' }]} />
      <AccountNav />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="rounded-[18px] bg-white border border-[var(--border-card)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Active Fixture Profile</div>
          <div className="text-lg font-extrabold mt-1">{customer.name}</div>
          <div className="text-xs text-[var(--text-secondary)]">{customer.email}</div>
        </div>
        <div className="rounded-[18px] bg-white border border-[var(--border-card)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Membership Tier &amp; Demo Points</div>
          <div className="text-lg font-extrabold text-[var(--accent-price-gold)] mt-1">
            {customer.tier} • {customer.points} pts
          </div>
        </div>
        <div className="rounded-[18px] bg-white border border-[var(--border-card)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Demo Orders / Wishlist</div>
          <div className="text-lg font-extrabold mt-1">
            {myOrders.length} Orders • {wishlist.length} Saved
          </div>
        </div>
      </div>
    </div>
  );
}

export function AccountOrdersPage() {
  usePageMeta({ title: 'Demo Orders | NOVA Circuit' });
  const sessionCustomerId = useStore((s) => s.sessionCustomerId);
  const localOrders = useStore((s) => s.localOrders);

  if (!sessionCustomerId) return <Navigate to="/auth/login?redirect=/account/orders" replace />;
  const orders = [
    ...localOrders.filter((o) => o.customerId === sessionCustomerId),
    ...catalogRepo.getSeedOrders().filter((o) => o.customerId === sessionCustomerId),
  ];

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Account', to: '/account' }, { label: 'Orders' }]} />
      <AccountNav />
      <h1 className="text-2xl font-extrabold mb-4">Your Demo Orders</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <Link
            key={o.id}
            to={`/account/orders/${o.id}`}
            className="block rounded-[16px] bg-white border border-[var(--border-card)] hover:border-[var(--border-warm)] p-4 transition-colors"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono font-bold text-sm">{o.reference}</div>
                <div className="text-xs text-[var(--text-muted)]">Placed {o.createdAt.slice(0, 10)} • {o.lines.length} line(s)</div>
              </div>
              <div className="text-right tabular-nums">
                <div className="font-extrabold text-[var(--accent-price-gold)]">{formatBDT(o.quote.amountDue)}</div>
                <span className="inline-block rounded-full bg-[var(--bg-warm-tint)] text-[var(--accent-bronze)] text-[11px] font-bold px-2.5 py-0.5 capitalize">
                  {o.shippingStatus.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function AccountOrderDetailPage() {
  const { id } = useParams();
  const sessionCustomerId = useStore((s) => s.sessionCustomerId);
  const localOrders = useStore((s) => s.localOrders);

  if (!sessionCustomerId) return <Navigate to={`/auth/login?redirect=/account/orders/${id}`} replace />;
  const allMine = [
    ...localOrders.filter((o) => o.customerId === sessionCustomerId),
    ...catalogRepo.getSeedOrders().filter((o) => o.customerId === sessionCustomerId),
  ];
  const order = allMine.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="nc-container py-12 text-center space-y-3">
        <h1 className="text-xl font-bold">Order Not Accessible</h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Fixture isolation: this order does not belong to the active demo profile.
        </p>
        <Link to="/account/orders" className="inline-flex rounded-lg bg-[#111111] text-white px-4 py-2 text-xs font-bold">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="nc-container pb-12 max-w-3xl">
      <Breadcrumbs items={[{ label: 'Account', to: '/account' }, { label: 'Orders', to: '/account/orders' }, { label: order.reference }]} />
      <AccountNav />
      <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 space-y-5">
        <div className="flex flex-wrap justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-extrabold font-mono">{order.reference}</h1>
            <p className="text-xs text-[var(--text-muted)]">Demo Order • {order.createdAt.slice(0, 10)}</p>
          </div>
          <span className="rounded-full bg-[var(--bg-warm-tint)] text-[var(--accent-bronze)] text-xs font-bold px-3 py-1 h-fit capitalize">
            {order.shippingStatus.replace(/_/g, ' ')}
          </span>
        </div>

        <ol className="space-y-3 border-l-2 border-[var(--accent-gold)] pl-4">
          {order.timeline.map((ev, i) => (
            <li key={i} className="text-xs">
              <div className="font-bold text-sm">{ev.status}</div>
              <div className="text-[var(--text-muted)]">{ev.location} • {ev.timestamp.slice(0, 10)}</div>
              <p className="text-[var(--text-secondary)]">{ev.note}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function AccountAddressesPage() {
  usePageMeta({ title: 'Demo Addresses | NOVA Circuit' });
  const sessionCustomerId = useStore((s) => s.sessionCustomerId);
  const customAddresses = useStore((s) => s.customAddresses);
  const addCustomerAddress = useStore((s) => s.addCustomerAddress);
  const [label, setLabel] = useState('');
  const [street, setStreet] = useState('');

  if (!sessionCustomerId) return <Navigate to="/auth/login?redirect=/account/addresses" replace />;
  const customer = catalogRepo.getCustomerById(sessionCustomerId)!;
  const addresses = [...customer.addresses, ...(customAddresses[sessionCustomerId] ?? [])];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !street.trim()) return;
    addCustomerAddress({
      label: label.trim(),
      recipient: customer.name,
      phone: customer.phone,
      zoneId: 'zone-dhaka-metro',
      street: street.trim(),
      city: 'Dhaka',
    });
    setLabel('');
    setStreet('');
  };

  return (
    <div className="nc-container pb-12 max-w-3xl">
      <Breadcrumbs items={[{ label: 'Account', to: '/account' }, { label: 'Addresses' }]} />
      <AccountNav />
      <h1 className="text-2xl font-extrabold mb-4">Saved Fictional Addresses</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {addresses.map((a) => (
          <div key={a.id} className="rounded-[16px] bg-white border border-[var(--border-card)] p-4 text-xs space-y-1">
            <div className="font-bold text-sm">{a.label}</div>
            <div>{a.recipient} • {a.phone}</div>
            <div className="text-[var(--text-secondary)]">{a.street}, {a.city}</div>
          </div>
        ))}
      </div>
      <form onSubmit={handleAdd} className="rounded-[16px] bg-white border border-[var(--border-card)] p-5 space-y-3">
        <h2 className="text-sm font-bold">Add Local Demo Address</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            placeholder="Label (e.g. Lab)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="h-10 rounded-[10px] border border-[var(--border-subtle)] px-3 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Fictional street address"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            className="h-10 rounded-[10px] border border-[var(--border-subtle)] px-3 text-xs"
          />
        </div>
        <button type="submit" className="rounded-[10px] bg-[#111111] text-white text-xs font-bold px-4 py-2 cursor-pointer">
          Save Address Locally
        </button>
      </form>
    </div>
  );
}

export function WishlistPage() {
  usePageMeta({ title: 'Wishlist | NOVA Circuit' });
  const wishlist = useStore((s) => s.wishlist);
  const products = wishlist
    .map((id) => catalogRepo.getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Account', to: '/account' }, { label: 'Wishlist' }]} />
      <h1 className="text-2xl font-extrabold mb-6">Saved Wishlist ({products.length})</h1>
      {products.length === 0 ? (
        <div className="rounded-[18px] bg-white border border-[var(--border-card)] p-10 text-center text-sm text-[var(--text-secondary)]">
          No saved products yet. Click the heart icon on any product card to save it locally.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ComparePage() {
  usePageMeta({ title: 'Compare Products | NOVA Circuit' });
  const compare = useStore((s) => s.compare);
  const toggleCompare = useStore((s) => s.toggleCompare);
  const clearCompare = useStore((s) => s.clearCompare);

  const products = compare
    .map((id) => catalogRepo.getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const specKeys = Array.from(new Set(products.flatMap((p) => Object.keys(p.specs))));

  return (
    <div className="nc-container pb-12">
      <Breadcrumbs items={[{ label: 'Compare' }]} />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold">Compare Products ({products.length}/4)</h1>
        {products.length > 0 ? (
          <button type="button" onClick={clearCompare} className="text-xs font-bold text-[var(--accent-bronze)] hover:underline cursor-pointer">
            Clear All
          </button>
        ) : null}
      </div>

      {products.length === 0 ? (
        <div className="rounded-[18px] bg-white border border-[var(--border-card)] p-10 text-center space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">Select up to 4 products using the compare icon on any card or PDP.</p>
          <Link to="/categories/phones" className="inline-flex rounded-[10px] bg-[#111111] text-white text-xs font-bold px-5 py-2.5">
            Browse Phones
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[18px] border border-[var(--border-card)] bg-white">
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                <th className="p-4 w-40 bg-[var(--bg-warm-tint)] font-bold">Attribute</th>
                {products.map((p) => {
                  const sum = summarizeProductSkus(p, catalogRepo.getPublicSkusForProduct(p.id));
                  return (
                    <th key={p.id} className="p-4 align-top">
                      <img src={catalogRepo.getMediaSrc(p.mediaIds[0])} alt="" className="w-20 h-20 object-contain mb-2" />
                      <Link to={`/product/${p.slug}`} className="font-bold hover:text-[var(--accent-bronze)] block">
                        {p.title}
                      </Link>
                      <div className="text-[var(--accent-price-gold)] font-extrabold mt-1 tabular-nums">
                        {formatBDT(sum.minOffer)}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCompare(p.id)}
                        className="mt-2 text-[11px] text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {specKeys.map((k) => (
                <tr key={k}>
                  <td className="p-3.5 font-semibold bg-[var(--bg-surface-muted)]">{k}</td>
                  {products.map((p) => (
                    <td key={`${p.id}-${k}`} className="p-3.5 text-[var(--text-secondary)]">
                      {p.specs[k] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function OrderTrackingPage() {
  usePageMeta({ title: 'Order Tracking | NOVA Circuit' });
  const localOrders = useStore((s) => s.localOrders);
  const [refInput, setRefInput] = useState('NC-2026-1001');
  const [phoneSuffix, setPhoneSuffix] = useState('0101');
  const [searched, setSearched] = useState(false);

  const allOrders = [...localOrders, ...catalogRepo.getSeedOrders()];
  const match = searched
    ? allOrders.find(
        (o) =>
          o.reference.toUpperCase() === refInput.trim().toUpperCase() &&
          o.customerPhone.replace(/\D/g, '').endsWith(phoneSuffix.replace(/\D/g, ''))
      )
    : undefined;

  return (
    <div className="nc-container pb-12 max-w-2xl">
      <Breadcrumbs items={[{ label: 'Order Tracking' }]} />
      <div className="rounded-[20px] bg-white border border-[var(--border-card)] p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold">Track Your Demo Order</h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Try fixture reference <code className="font-mono font-bold">NC-2026-1001</code> with last 4 digits{' '}
            <code className="font-mono font-bold">0101</code>, or any order you just placed locally.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearched(true);
          }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            type="text"
            required
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            placeholder="Order Ref (NC-2026-1001)"
            aria-label="Order reference"
            className="h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm"
          />
          <input
            type="text"
            required
            value={phoneSuffix}
            onChange={(e) => setPhoneSuffix(e.target.value)}
            placeholder="Last 4 digits of phone"
            aria-label="Phone last 4 digits"
            className="h-11 rounded-[10px] border border-[var(--border-subtle)] px-3.5 text-sm"
          />
          <button
            type="submit"
            className="h-11 rounded-[10px] bg-[#111111] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" /> Track
          </button>
        </form>

        {searched ? (
          match ? (
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-base">{match.reference}</span>
                <span className="rounded-full bg-[var(--bg-warm-tint)] text-[var(--accent-bronze)] text-xs font-bold px-3 py-1 capitalize">
                  {match.shippingStatus.replace(/_/g, ' ')}
                </span>
              </div>
              <ol className="space-y-3 border-l-2 border-[var(--accent-gold)] pl-4">
                {match.timeline.map((ev, idx) => (
                  <li key={idx} className="text-xs">
                    <div className="font-bold text-sm">{ev.status}</div>
                    <div className="text-[var(--text-muted)]">{ev.location} • {ev.timestamp.slice(0, 10)}</div>
                    <p className="text-[var(--text-secondary)]">{ev.note}</p>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="rounded-xl bg-[var(--bg-surface-muted)] p-4 text-xs text-[var(--text-secondary)]">
              No matching demo order was found for that reference and phone verification.
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}
