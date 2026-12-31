import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { Address, CartLine, Order, Quote, ServiceInquiry } from '@/data/schemas/types';
import { buildCartLineKey, calculateCartQuote } from '@/domain/pricing/quote';
import { catalogRepo } from '@/services/mock/repository';

const STORAGE_KEY = 'nova-circuit-store';
const STORE_VERSION = 1;

/**
 * Safe storage wrapper that gracefully handles storage denial (e.g. private browsing)
 * and corrupted JSON payloads without crashing the app.
 */
const memoryFallback = new Map<string, string>();
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      const val = window.localStorage.getItem(name);
      if (val !== null) {
        JSON.parse(val); // verify parseable
        return val;
      }
      return memoryFallback.get(name) ?? null;
    } catch {
      try {
        window.localStorage.removeItem(name);
      } catch {
        // ignore
      }
      return memoryFallback.get(name) ?? null;
    }
  },
  setItem: (name, value) => {
    memoryFallback.set(name, value);
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // storage denied or quota exceeded — keep working in memory
    }
  },
  removeItem: (name) => {
    memoryFallback.delete(name);
    try {
      window.localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

export interface StoreState {
  cart: CartLine[];
  couponCode: string;
  giftCode: string;
  deliveryZoneId: string;
  deliveryMethod: 'standard' | 'express' | 'pickup';
  wishlist: string[];
  compare: string[];
  recentSearches: string[];
  sessionCustomerId: string | null;
  customAddresses: Record<string, Address[]>;
  localOrders: Order[];
  localInquiries: ServiceInquiry[];
  newsletterEmail: string | null;
  demoClockIso: string;

  // Cart mutations
  addToCart: (skuId: string, quantity?: number, carePlanIds?: string[], bundleIds?: string[]) => { ok: boolean; message: string };
  updateCartQty: (lineKey: string, quantity: number) => void;
  removeCartLine: (lineKey: string) => void;
  clearCart: () => void;
  setCouponCode: (code: string) => void;
  setGiftCode: (code: string) => void;
  setDeliveryZone: (zoneId: string) => void;
  setDeliveryMethod: (method: 'standard' | 'express' | 'pickup') => void;
  getQuote: () => Quote;

  // Discovery mutations
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => { ok: boolean; message?: string };
  clearCompare: () => void;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;

  // Demo Auth & Account
  loginDemoCustomer: (customerId: string) => void;
  logoutDemoCustomer: () => void;
  addCustomerAddress: (address: Omit<Address, 'id'>) => void;

  // Checkout & Services
  placeDemoOrder: (params: {
    idempotencyKey: string;
    shippingAddress: Address;
    deliveryMethod: 'standard' | 'express' | 'pickup';
    paymentMethod: 'cod' | 'demo_card' | 'demo_mfs';
    simulateFailure?: boolean;
  }) => { ok: boolean; order?: Order; error?: string };
  submitInquiry: (
    type: ServiceInquiry['type'],
    payload: Record<string, string | number | boolean | undefined>
  ) => ServiceInquiry;
  subscribeNewsletter: (email: string) => void;
  unsubscribeNewsletter: () => void;

  // Demo utilities
  setDemoClock: (iso: string) => void;
  resetDemoState: () => void;
}

const initialState = {
  cart: [] as CartLine[],
  couponCode: '',
  giftCode: '',
  deliveryZoneId: 'zone-dhaka-metro',
  deliveryMethod: 'standard' as const,
  wishlist: ['prod-001', 'prod-046'],
  compare: [] as string[],
  recentSearches: ['Aster Pro', 'Helio Forge', 'AmpNest 30W'],
  sessionCustomerId: null as string | null,
  customAddresses: {} as Record<string, Address[]>,
  localOrders: [] as Order[],
  localInquiries: [] as ServiceInquiry[],
  newsletterEmail: null as string | null,
  demoClockIso: catalogRepo.meta.fixtureClock,
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...initialState,

      addToCart: (skuId, quantity = 1, carePlanIds = [], bundleIds = []) => {
        const sku = catalogRepo.getInternalSkusMap().get(skuId);
        if (!sku || !sku.published) {
          return { ok: false, message: 'Selected SKU is unavailable.' };
        }
        const maxQty = sku.stock > 0 ? Math.min(sku.stock, 5) : sku.preorder ? 2 : 0;
        if (maxQty <= 0) {
          return { ok: false, message: 'Selected SKU is currently out of stock.' };
        }

        const validCare = carePlanIds.filter((id) => sku.carePlanIds.includes(id)).sort();
        const validBundles = bundleIds
          .filter((id) => catalogRepo.getBundlesMap().get(id)?.parentSkuId === sku.id)
          .sort();
        const lineKey = buildCartLineKey(sku.id, validCare, validBundles);

        const current = get().cart;
        const existing = current.find((l) => l.lineKey === lineKey);
        if (existing) {
          const nextQty = Math.min(maxQty, existing.quantity + Math.max(1, quantity));
          set({
            cart: current.map((l) => (l.lineKey === lineKey ? { ...l, quantity: nextQty } : l)),
          });
          return { ok: true, message: 'Updated quantity in cart.' };
        }

        const clampedQty = Math.max(1, Math.min(maxQty, quantity));
        set({
          cart: [
            ...current,
            {
              lineKey,
              skuId: sku.id,
              productId: sku.productId,
              quantity: clampedQty,
              carePlanIds: validCare,
              bundleIds: validBundles,
            },
          ],
        });
        return { ok: true, message: 'Added to cart.' };
      },

      updateCartQty: (lineKey, quantity) => {
        if (quantity <= 0) {
          set({ cart: get().cart.filter((l) => l.lineKey !== lineKey) });
          return;
        }
        set({
          cart: get().cart.map((l) => {
            if (l.lineKey !== lineKey) return l;
            const sku = catalogRepo.getInternalSkusMap().get(l.skuId);
            const maxQty = sku ? (sku.stock > 0 ? Math.min(sku.stock, 5) : sku.preorder ? 2 : 1) : 1;
            return { ...l, quantity: Math.max(1, Math.min(maxQty, quantity)) };
          }),
        });
      },

      removeCartLine: (lineKey) => {
        set({ cart: get().cart.filter((l) => l.lineKey !== lineKey) });
      },

      clearCart: () => set({ cart: [], couponCode: '', giftCode: '' }),
      setCouponCode: (code) => set({ couponCode: code.trim().toUpperCase() }),
      setGiftCode: (code) => set({ giftCode: code.trim().toUpperCase() }),
      setDeliveryZone: (zoneId) => set({ deliveryZoneId: zoneId }),
      setDeliveryMethod: (deliveryMethod) => set({ deliveryMethod }),

      getQuote: () => {
        const s = get();
        const coupon = s.couponCode ? catalogRepo.findCoupon(s.couponCode) ?? null : null;
        const giftCredit = s.giftCode ? catalogRepo.findGiftCredit(s.giftCode) ?? null : null;
        const deliveryZone = catalogRepo.getDeliveryZoneById(s.deliveryZoneId) ?? catalogRepo.getDeliveryZones()[0];
        return calculateCartQuote({
          lines: s.cart,
          products: catalogRepo.getProductsMap(),
          skus: catalogRepo.getInternalSkusMap(),
          carePlans: catalogRepo.getCarePlansMap(),
          bundles: catalogRepo.getBundlesMap(),
          campaigns: catalogRepo.getCampaigns(),
          coupon,
          couponCodeInput: s.couponCode || undefined,
          giftCredit,
          giftCodeInput: s.giftCode || undefined,
          deliveryZone,
          deliveryMethod: s.deliveryMethod,
          nowIso: s.demoClockIso,
        });
      },

      toggleWishlist: (productId) => {
        const list = get().wishlist;
        set({
          wishlist: list.includes(productId)
            ? list.filter((id) => id !== productId)
            : [...list, productId],
        });
      },

      toggleCompare: (productId) => {
        const list = get().compare;
        if (list.includes(productId)) {
          set({ compare: list.filter((id) => id !== productId) });
          return { ok: true };
        }
        if (list.length >= 4) {
          return { ok: false, message: 'Compare up to 4 products at a time.' };
        }
        set({ compare: [...list, productId] });
        return { ok: true };
      },

      clearCompare: () => set({ compare: [] }),

      addRecentSearch: (q) => {
        const trimmed = q.trim();
        if (!trimmed) return;
        const next = [trimmed, ...get().recentSearches.filter((x) => x.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8);
        set({ recentSearches: next });
      },

      clearRecentSearches: () => set({ recentSearches: [] }),

      loginDemoCustomer: (customerId) => set({ sessionCustomerId: customerId }),
      logoutDemoCustomer: () => set({ sessionCustomerId: null }),

      addCustomerAddress: (address) => {
        const cid = get().sessionCustomerId ?? 'guest';
        const existing = get().customAddresses[cid] ?? [];
        const nextAddr: Address = { ...address, id: `addr-local-${Date.now()}` };
        set({
          customAddresses: {
            ...get().customAddresses,
            [cid]: [...existing, nextAddr],
          },
        });
      },

      placeDemoOrder: ({ idempotencyKey, shippingAddress, deliveryMethod, paymentMethod, simulateFailure }) => {
        const s = get();
        // Idempotency check
        const existing = s.localOrders.find((o) => o.idempotencyKey === idempotencyKey);
        if (existing) {
          return { ok: true, order: existing };
        }
        if (s.cart.length === 0) {
          return { ok: false, error: 'Cannot place an order with an empty cart.' };
        }
        if (simulateFailure) {
          return {
            ok: false,
            error: 'Simulated demo payment decline. Your cart is preserved — please retry or choose another demo method.',
          };
        }

        const quote = get().getQuote();
        if (quote.lines.length === 0) {
          return { ok: false, error: 'No sellable items remain in your cart.' };
        }

        const orderNum = 2001 + s.localOrders.length;
        const ref = `NC-2026-${orderNum}`;
        const createdAt = s.demoClockIso;
        const newOrder: Order = {
          id: `ord-local-${orderNum}`,
          reference: ref,
          customerId: s.sessionCustomerId ?? 'guest-demo',
          customerName: shippingAddress.recipient,
          customerPhone: shippingAddress.phone,
          createdAt,
          lines: [...s.cart],
          quote,
          shippingAddress,
          deliveryMethod,
          paymentMethod,
          shippingStatus: 'confirmed',
          paymentStatus: paymentMethod === 'cod' ? 'cod_pending' : 'paid_demo',
          idempotencyKey,
          timeline: [
            {
              timestamp: createdAt,
              status: 'Order Confirmed (Local Demo)',
              location: 'NOVA Circuit Online Simulation',
              note: `Payment mode: ${paymentMethod.toUpperCase()}. No real charge made.`,
            },
          ],
          demo: true,
        };

        set({
          localOrders: [newOrder, ...s.localOrders],
          cart: [],
          couponCode: '',
          giftCode: '',
        });
        return { ok: true, order: newOrder };
      },

      submitInquiry: (type, payload) => {
        const s = get();
        const inq: ServiceInquiry = {
          id: `INQ-LOCAL-${1001 + s.localInquiries.length}`,
          type,
          createdAt: s.demoClockIso,
          status: 'received_demo',
          payload,
        };
        set({ localInquiries: [inq, ...s.localInquiries] });
        return inq;
      },

      subscribeNewsletter: (email) => set({ newsletterEmail: email.trim().toLowerCase() }),
      unsubscribeNewsletter: () => set({ newsletterEmail: null }),
      setDemoClock: (iso) => set({ demoClockIso: iso }),
      resetDemoState: () => set({ ...initialState }),
    }),
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => safeStorage),
      migrate: (persistedState: unknown, version: number) => {
        if (!persistedState || typeof persistedState !== 'object' || version !== STORE_VERSION) {
          return { ...initialState };
        }
        return { ...initialState, ...(persistedState as Partial<StoreState>) };
      },
    }
  )
);
