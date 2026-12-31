import type { Availability, Money, OptionGroup, Product, PublicSKU, SKU } from '@/data/schemas/types';

/**
 * Project an internal SKU to a PublicSKU DTO, stripping exact stock counts.
 */
export function toPublicSKU(sku: SKU): PublicSKU {
  let availability: Availability = 'unavailable';
  if (!sku.published) {
    availability = 'unavailable';
  } else if (sku.stock > 0) {
    availability = 'available';
  } else if (sku.preorder) {
    availability = 'preorder';
  } else {
    availability = 'out_of_stock';
  }

  const branchAvailability: Record<string, 'in_stock' | 'limited' | 'out_of_stock'> = {};
  for (const [branchId, count] of Object.entries(sku.branchStock)) {
    if (count >= 4) branchAvailability[branchId] = 'in_stock';
    else if (count > 0) branchAvailability[branchId] = 'limited';
    else branchAvailability[branchId] = 'out_of_stock';
  }

  return {
    id: sku.id,
    productId: sku.productId,
    code: sku.code,
    values: { ...sku.values },
    availability,
    maxOrderQty: sku.stock > 0 ? Math.min(sku.stock, 5) : sku.preorder ? 2 : 0,
    regular: sku.regular,
    offer: sku.offer,
    mediaIds: [...sku.mediaIds],
    branchAvailability,
    carePlanIds: [...sku.carePlanIds],
    preorder: sku.preorder,
    booking: Math.min(sku.booking, sku.offer),
    points: sku.points,
  };
}

export function isSellable(sku: PublicSKU): boolean {
  return sku.availability === 'available' || sku.availability === 'preorder';
}

export interface ProductAvailabilitySummary {
  availability: Availability;
  minOffer: Money;
  maxOffer: Money;
  minRegular: Money;
  maxRegular: Money;
  hasOptions: boolean;
  defaultSku: PublicSKU | null;
}

export function summarizeProductSkus(product: Product, skus: PublicSKU[]): ProductAvailabilitySummary {
  const validSkus = skus.filter((s) => s.availability !== 'unavailable');
  const sellableSkus = validSkus.filter(isSellable);
  const pricePool = sellableSkus.length > 0 ? sellableSkus : validSkus;

  if (pricePool.length === 0) {
    return {
      availability: 'unavailable',
      minOffer: 0,
      maxOffer: 0,
      minRegular: 0,
      maxRegular: 0,
      hasOptions: product.options.length > 0,
      defaultSku: null,
    };
  }

  const offers = pricePool.map((s) => s.offer);
  const regulars = pricePool.map((s) => s.regular);
  const defaultSku =
    sellableSkus.find((s) => s.availability === 'available') ??
    sellableSkus[0] ??
    validSkus[0] ??
    null;

  let availability: Availability = 'out_of_stock';
  if (sellableSkus.some((s) => s.availability === 'available')) {
    availability = 'available';
  } else if (sellableSkus.some((s) => s.availability === 'preorder')) {
    availability = 'preorder';
  }

  return {
    availability,
    minOffer: Math.min(...offers),
    maxOffer: Math.max(...offers),
    minRegular: Math.min(...regulars),
    maxRegular: Math.max(...regulars),
    hasOptions: product.options.length > 0,
    defaultSku,
  };
}

export interface ResolvedOptionValueState {
  id: string;
  label: string;
  swatch?: string;
  visible: boolean;
  selectable: boolean;
  selected: boolean;
  inStock: boolean;
  reason?: string;
}

export interface ResolvedOptionGroupState {
  id: string;
  key: string;
  label: string;
  required: boolean;
  values: ResolvedOptionValueState[];
}

export interface SkuResolutionResult {
  selection: Record<string, string>;
  resolvedSku: PublicSKU | null;
  status: 'resolved_available' | 'resolved_preorder' | 'resolved_out_of_stock' | 'incomplete' | 'nonexistent';
  optionGroups: ResolvedOptionGroupState[];
  priceRange: { minOffer: Money; maxOffer: Money; minRegular: Money; maxRegular: Money };
  clearedGroups: string[];
}

/**
 * Return initial deterministic selection from first published sellable SKU.
 */
export function getInitialSelection(_product: Product, skus: PublicSKU[]): Record<string, string> {
  const published = skus.filter((s) => s.availability !== 'unavailable');
  const first =
    published.find((s) => s.availability === 'available') ??
    published.find((s) => s.availability === 'preorder') ??
    published[0];
  if (!first) return {};
  return { ...first.values };
}

/**
 * Update selection when user picks `valueId` for `groupId`.
 * Preserves compatible axes and clears incompatible axes, returning cleared group labels.
 */
export function selectOptionValue(
  product: Product,
  skus: PublicSKU[],
  currentSelection: Record<string, string>,
  groupId: string,
  valueId: string
): { nextSelection: Record<string, string>; clearedGroups: string[] } {
  const published = skus.filter((s) => s.availability !== 'unavailable');
  const next: Record<string, string> = { ...currentSelection, [groupId]: valueId };
  const clearedGroups: string[] = [];

  // Check if full combination exists
  const exactExists = published.some((sku) =>
    Object.entries(next).every(([gId, vId]) => sku.values[gId] === vId)
  );
  if (exactExists) {
    return { nextSelection: next, clearedGroups };
  }

  // Otherwise keep the newly selected groupId=valueId, preserve compatible axes in order,
  // and clear incompatible ones.
  const compatiblePool = published.filter((sku) => sku.values[groupId] === valueId);
  if (compatiblePool.length === 0) {
    return { nextSelection: next, clearedGroups };
  }

  const rebuilt: Record<string, string> = { [groupId]: valueId };
  let activePool = compatiblePool;

  for (const group of product.options) {
    if (group.id === groupId) continue;
    const prevVal = currentSelection[group.id];
    if (!prevVal) continue;
    const narrowed = activePool.filter((sku) => sku.values[group.id] === prevVal);
    if (narrowed.length > 0) {
      rebuilt[group.id] = prevVal;
      activePool = narrowed;
    } else {
      clearedGroups.push(group.label);
    }
  }

  return { nextSelection: rebuilt, clearedGroups };
}

/**
 * Evaluate option group states and resolve exact sparse SKU tuple.
 */
export function resolveSkuState(
  product: Product,
  skus: PublicSKU[],
  selection: Record<string, string>,
  clearedGroups: string[] = []
): SkuResolutionResult {
  const published = skus.filter((s) => s.availability !== 'unavailable');

  // Zero-option product
  if (product.options.length === 0) {
    const only = published[0] ?? null;
    if (!only) {
      return {
        selection: {},
        resolvedSku: null,
        status: 'nonexistent',
        optionGroups: [],
        priceRange: { minOffer: 0, maxOffer: 0, minRegular: 0, maxRegular: 0 },
        clearedGroups,
      };
    }
    const status =
      only.availability === 'available'
        ? 'resolved_available'
        : only.availability === 'preorder'
          ? 'resolved_preorder'
          : 'resolved_out_of_stock';
    return {
      selection: {},
      resolvedSku: only,
      status,
      optionGroups: [],
      priceRange: {
        minOffer: only.offer,
        maxOffer: only.offer,
        minRegular: only.regular,
        maxRegular: only.regular,
      },
      clearedGroups,
    };
  }

  const optionGroups: ResolvedOptionGroupState[] = product.options.map((group: OptionGroup) => {
    const visibleValues = group.values.filter((v) => v.visible);
    return {
      id: group.id,
      key: group.key,
      label: group.label,
      required: group.required,
      values: visibleValues.map((val) => {
        // Check if ANY published SKU has this value
        const anyWithVal = published.filter((sku) => sku.values[group.id] === val.id);
        // Check if a published SKU matches this value + all OTHER currently selected groups
        const matchingWithOthers = anyWithVal.filter((sku) =>
          Object.entries(selection).every(([otherGId, otherVId]) =>
            otherGId === group.id ? true : sku.values[otherGId] === otherVId
          )
        );

        const selectable = anyWithVal.length > 0;
        const compatibleWithCurrent = matchingWithOthers.length > 0;
        const inStock = (compatibleWithCurrent ? matchingWithOthers : anyWithVal).some(isSellable);

        let reason: string | undefined;
        if (!selectable) {
          reason = 'Not offered for this model';
        } else if (!compatibleWithCurrent) {
          reason = 'Will adjust incompatible options';
        } else if (!inStock) {
          reason = 'Currently out of stock';
        }

        return {
          id: val.id,
          label: val.label,
          swatch: val.swatch,
          visible: val.visible,
          selectable,
          selected: selection[group.id] === val.id,
          inStock,
          reason,
        };
      }),
    };
  });

  const requiredGroups = product.options.filter((g) => g.required);
  const allRequiredChosen = requiredGroups.every((g) => Boolean(selection[g.id]));

  const matchingPool = published.filter((sku) =>
    Object.entries(selection).every(([gId, vId]) => sku.values[gId] === vId)
  );

  const rangePool = matchingPool.length > 0 ? matchingPool : published;
  const priceRange =
    rangePool.length > 0
      ? {
          minOffer: Math.min(...rangePool.map((s) => s.offer)),
          maxOffer: Math.max(...rangePool.map((s) => s.offer)),
          minRegular: Math.min(...rangePool.map((s) => s.regular)),
          maxRegular: Math.max(...rangePool.map((s) => s.regular)),
        }
      : { minOffer: 0, maxOffer: 0, minRegular: 0, maxRegular: 0 };

  if (!allRequiredChosen) {
    return {
      selection,
      resolvedSku: null,
      status: 'incomplete',
      optionGroups,
      priceRange,
      clearedGroups,
    };
  }

  const exactSku = matchingPool[0] ?? null;
  if (!exactSku) {
    return {
      selection,
      resolvedSku: null,
      status: 'nonexistent',
      optionGroups,
      priceRange,
      clearedGroups,
    };
  }

  const status =
    exactSku.availability === 'available'
      ? 'resolved_available'
      : exactSku.availability === 'preorder'
        ? 'resolved_preorder'
        : 'resolved_out_of_stock';

  return {
    selection,
    resolvedSku: exactSku,
    status,
    optionGroups,
    priceRange: {
      minOffer: exactSku.offer,
      maxOffer: exactSku.offer,
      minRegular: exactSku.regular,
      maxRegular: exactSku.regular,
    },
    clearedGroups,
  };
}
