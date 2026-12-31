import type {
  Bundle,
  Campaign,
  CarePlan,
  CartLine,
  Coupon,
  DeliveryZone,
  GiftCredit,
  Money,
  Product,
  Quote,
  QuoteLineDetail,
  SKU,
} from '@/data/schemas/types';

/**
 * Canonical cart line identity = SKU + sorted carePlanIds + sorted bundleIds.
 */
export function buildCartLineKey(skuId: string, carePlanIds: string[], bundleIds: string[]): string {
  const care = [...new Set(carePlanIds)].sort().join(',');
  const bundles = [...new Set(bundleIds)].sort().join(',');
  return `${skuId}::care[${care}]::bundle[${bundles}]`;
}

export interface QuoteInput {
  lines: CartLine[];
  products: Map<string, Product>;
  skus: Map<string, SKU>;
  carePlans: Map<string, CarePlan>;
  bundles: Map<string, Bundle>;
  campaigns: Campaign[];
  coupon?: Coupon | null;
  couponCodeInput?: string;
  giftCredit?: GiftCredit | null;
  giftCodeInput?: string;
  deliveryZone?: DeliveryZone | null;
  deliveryMethod: 'standard' | 'express' | 'pickup';
  nowIso: string;
}

function getVariantLabel(product: Product, sku: SKU): string {
  const parts: string[] = [];
  for (const group of product.options) {
    const valId = sku.values[group.id];
    const val = group.values.find((v) => v.id === valId);
    if (val) parts.push(val.label);
  }
  return parts.join(' / ') || 'Standard';
}

export function calculateCartQuote(input: QuoteInput): Quote {
  const nowMs = Date.parse(input.nowIso);
  const warnings: string[] = [];
  const lineDetails: QuoteLineDetail[] = [];

  let subtotal: Money = 0;
  let careTotalAll: Money = 0;
  let bundleTotalAll: Money = 0;
  let bookingMinimum: Money = 0;
  let earnedPoints = 0;
  let hasNonStackableCampaignItem = false;

  const activeCampaigns = input.campaigns.filter((c) => {
    const start = Date.parse(c.startsAt);
    const end = Date.parse(c.endsAt);
    return nowMs >= start && nowMs <= end;
  });

  for (const line of input.lines) {
    const sku = input.skus.get(line.skuId);
    const product = sku ? input.products.get(sku.productId) : undefined;
    if (!sku || !product || !sku.published) {
      warnings.push(`An item in your cart (${line.skuId}) is no longer available and was excluded.`);
      continue;
    }

    const maxQty = sku.stock > 0 ? Math.min(sku.stock, 5) : sku.preorder ? 2 : 0;
    if (maxQty <= 0) {
      warnings.push(`${product.title} (${sku.code}) is currently out of stock.`);
      continue;
    }
    const qty = Math.max(1, Math.min(line.quantity, maxQty));
    if (qty < line.quantity) {
      warnings.push(`Quantity for ${product.title} was adjusted to available demo limit (${qty}).`);
    }

    const lineSubtotal = sku.offer * qty;
    subtotal += lineSubtotal;

    // Care plans
    let lineCare = 0;
    const careLabels: string[] = [];
    for (const cpId of line.carePlanIds) {
      if (!sku.carePlanIds.includes(cpId)) continue;
      const cp = input.carePlans.get(cpId);
      if (cp) {
        lineCare += cp.price * qty;
        careLabels.push(cp.label);
      }
    }
    careTotalAll += lineCare;

    // Bundles (only valid if tied to this parent SKU)
    let lineBundle = 0;
    const bundleLabels: string[] = [];
    for (const bId of line.bundleIds) {
      const b = input.bundles.get(bId);
      if (!b || b.parentSkuId !== sku.id) continue;
      const accSku = input.skus.get(b.accessorySkuId);
      const accProd = accSku ? input.products.get(accSku.productId) : undefined;
      if (accSku && accProd) {
        lineBundle += b.price * qty;
        bundleLabels.push(accProd.title);
      }
    }
    bundleTotalAll += lineBundle;

    const skuBooking = Math.min(sku.booking, sku.offer) * qty;
    bookingMinimum += skuBooking;
    earnedPoints += sku.points * qty;

    const inNonStackableCampaign = activeCampaigns.some(
      (c) => !c.stackable && c.productIds.includes(product.id)
    );
    if (inNonStackableCampaign) {
      hasNonStackableCampaignItem = true;
    }

    lineDetails.push({
      lineKey: line.lineKey,
      skuId: sku.id,
      productId: product.id,
      title: product.title,
      skuCode: sku.code,
      variantLabel: getVariantLabel(product, sku),
      quantity: qty,
      unitRegular: sku.regular,
      unitOffer: sku.offer,
      lineSubtotal,
      careTotal: lineCare,
      bundleTotal: lineBundle,
      careLabels,
      bundleLabels,
    });
  }

  // Coupon discount calculation (integer math, deterministic rounding)
  let discount: Money = 0;
  let appliedCouponCode: string | undefined;

  if (input.couponCodeInput && !input.coupon) {
    warnings.push(`Coupon "${input.couponCodeInput}" is not valid.`);
  } else if (input.coupon && lineDetails.length > 0) {
    const c = input.coupon;
    const starts = Date.parse(c.startsAt);
    const ends = Date.parse(c.endsAt);
    if (nowMs < starts) {
      warnings.push(`Coupon "${c.code}" is not active yet.`);
    } else if (nowMs > ends) {
      warnings.push(`Coupon "${c.code}" has expired.`);
    } else if (hasNonStackableCampaignItem && !c.stackableWithCampaign) {
      warnings.push(`Coupon "${c.code}" cannot be stacked with an active non-stackable campaign item.`);
    } else {
      // Eligible subtotal
      let eligibleSubtotal = 0;
      for (const ld of lineDetails) {
        const prod = input.products.get(ld.productId);
        const catOk =
          !c.eligibleCategoryIds ||
          c.eligibleCategoryIds.length === 0 ||
          (prod ? prod.categoryIds.some((cid) => c.eligibleCategoryIds!.includes(cid)) : false);
        const skuOk =
          !c.eligibleSkuIds || c.eligibleSkuIds.length === 0 || c.eligibleSkuIds.includes(ld.skuId);
        if (catOk && skuOk) {
          eligibleSubtotal += ld.lineSubtotal;
        }
      }

      if (eligibleSubtotal === 0) {
        warnings.push(`Coupon "${c.code}" does not apply to the items in your cart.`);
      } else if (eligibleSubtotal < c.minBasket) {
        warnings.push(
          `Coupon "${c.code}" requires a minimum eligible subtotal of ৳${Math.round(c.minBasket / 100)}.`
        );
      } else {
        let rawDiscount =
          c.type === 'percent' ? Math.round((eligibleSubtotal * c.value) / 100) : c.value;
        if (c.maxDiscount !== undefined) {
          rawDiscount = Math.min(rawDiscount, c.maxDiscount);
        }
        discount = Math.min(rawDiscount, eligibleSubtotal);
        appliedCouponCode = c.code;
      }
    }
  }

  // Shipping fee
  let shipping: Money = 0;
  const merchTotal = subtotal + careTotalAll + bundleTotalAll - discount;
  if (lineDetails.length > 0 && input.deliveryMethod !== 'pickup' && input.deliveryZone) {
    if (input.deliveryMethod === 'express') {
      shipping = input.deliveryZone.expressFee;
    } else {
      shipping =
        merchTotal >= input.deliveryZone.freeThreshold ? 0 : input.deliveryZone.standardFee;
    }
  }

  const total: Money = Math.max(0, subtotal + careTotalAll + bundleTotalAll - discount + shipping);

  // Gift credit is tender (applied after total), capped at total and balance
  let giftCredit: Money = 0;
  let appliedGiftCode: string | undefined;
  if (input.giftCodeInput && !input.giftCredit) {
    warnings.push(`Gift credit code "${input.giftCodeInput}" was not found.`);
  } else if (input.giftCredit && total > 0) {
    if (nowMs > Date.parse(input.giftCredit.expiresAt)) {
      warnings.push(`Gift credit "${input.giftCredit.code}" has expired.`);
    } else if (input.giftCredit.balance <= 0) {
      warnings.push(`Gift credit "${input.giftCredit.code}" has zero remaining balance.`);
    } else {
      giftCredit = Math.min(input.giftCredit.balance, total);
      appliedGiftCode = input.giftCredit.code;
    }
  }

  const amountDue: Money = Math.max(0, total - giftCredit);
  const cappedBooking = Math.min(bookingMinimum, amountDue);

  return {
    lines: lineDetails,
    subtotal,
    care: careTotalAll,
    bundle: bundleTotalAll,
    discount,
    shipping,
    giftCredit,
    total,
    amountDue,
    bookingMinimum: cappedBooking,
    earnedPoints,
    appliedCouponCode,
    appliedGiftCode,
    warnings,
  };
}
