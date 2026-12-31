import fs from 'node:fs';
import path from 'node:path';
import type { SeedDataset } from '../src/data/schemas/types.ts';

const datasetPath = path.resolve('src/data/seed/dataset.json');
const data: SeedDataset = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));

const errors: string[] = [];
const assert = (cond: boolean, msg: string) => {
  if (!cond) errors.push(msg);
};

// Minimum coverage checks
const primaryCats = data.categories.filter((c) => !c.parentId);
const subCats = data.categories.filter((c) => Boolean(c.parentId));
assert(primaryCats.length === 10, `Expected 10 primary categories, got ${primaryCats.length}`);
assert(subCats.length >= 30, `Expected >=30 subcategories, got ${subCats.length}`);
assert(data.products.length >= 210, `Expected >=210 products, got ${data.products.length}`);
assert(data.skus.length >= 500, `Expected >=500 SKUs, got ${data.skus.length}`);
assert(data.brands.length >= 20, `Expected >=20 brands, got ${data.brands.length}`);
assert(data.campaigns.length >= 12, `Expected >=12 campaigns, got ${data.campaigns.length}`);
assert(data.reviews.length >= 30, `Expected >=30 reviews, got ${data.reviews.length}`);
assert(data.orders.length >= 20, `Expected >=20 orders, got ${data.orders.length}`);
assert(data.customers.length >= 4, `Expected >=4 customers, got ${data.customers.length}`);
assert(data.articles.length >= 15, `Expected >=15 articles, got ${data.articles.length}`);
assert(data.faqs.length >= 20, `Expected >=20 FAQs, got ${data.faqs.length}`);
assert(data.branches.length >= 6, `Expected >=6 branches, got ${data.branches.length}`);
assert(data.deliveryZones.length >= 6, `Expected >=6 delivery zones, got ${data.deliveryZones.length}`);
assert(data.coupons.length >= 8, `Expected >=8 coupons, got ${data.coupons.length}`);
assert(data.giftCredits.length >= 4, `Expected >=4 gift credits, got ${data.giftCredits.length}`);
assert(data.carePlans.length >= 8, `Expected >=8 care plans, got ${data.carePlans.length}`);
assert(data.bundles.length >= 30, `Expected >=30 bundles, got ${data.bundles.length}`);
assert(data.jobs.length >= 6, `Expected >=6 jobs, got ${data.jobs.length}`);
assert(data.announcements.length >= 8, `Expected >=8 announcements/press, got ${data.announcements.length}`);
assert(data.policies.length === 15, `Expected 15 policies, got ${data.policies.length}`);
assert(data.inquiries.length >= 5, `Expected >=5 sample inquiries, got ${data.inquiries.length}`);

// Referential integrity & invariants
const catIds = new Set(data.categories.map((c) => c.id));
const brandIds = new Set(data.brands.map((b) => b.id));
const mediaIds = new Set(data.media.map((m) => m.id));
const prodIds = new Set(data.products.map((p) => p.id));
const skuIds = new Set(data.skus.map((s) => s.id));
const careIds = new Set(data.carePlans.map((c) => c.id));
const branchIds = new Set(data.branches.map((b) => b.id));

// Check local media files exist
for (const m of data.media) {
  assert(m.src.startsWith('/assets/'), `Media ${m.id} must be local /assets/ path, got ${m.src}`);
  const diskPath = path.resolve('public', m.src.replace(/^\//, ''));
  assert(fs.existsSync(diskPath), `Missing local asset file for ${m.id}: ${diskPath}`);
}

// Unique product slugs
const seenSlugs = new Set<string>();
for (const p of data.products) {
  assert(!seenSlugs.has(p.slug), `Duplicate product slug: ${p.slug}`);
  seenSlugs.add(p.slug);
  assert(brandIds.has(p.brandId), `Product ${p.id} references unknown brand ${p.brandId}`);
  assert(catIds.has(p.primaryCategoryId), `Product ${p.id} references unknown category ${p.primaryCategoryId}`);
  for (const mid of p.mediaIds) {
    assert(mediaIds.has(mid), `Product ${p.id} references unknown media ${mid}`);
  }
}

// SKU invariants
const skuTupleSet = new Set<string>();
for (const s of data.skus) {
  assert(prodIds.has(s.productId), `SKU ${s.id} references unknown product ${s.productId}`);
  assert(Number.isInteger(s.regular) && s.regular >= 0, `SKU ${s.id} regular price invalid: ${s.regular}`);
  assert(Number.isInteger(s.offer) && s.offer >= 0, `SKU ${s.id} offer price invalid: ${s.offer}`);
  assert(s.offer <= s.regular, `SKU ${s.id} offer (${s.offer}) > regular (${s.regular})`);
  assert(s.booking <= s.offer, `SKU ${s.id} booking (${s.booking}) > offer (${s.offer})`);
  const tupleKey = `${s.productId}::${Object.entries(s.values).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join('|')}`;
  assert(!skuTupleSet.has(tupleKey), `Duplicate SKU option tuple: ${tupleKey}`);
  skuTupleSet.add(tupleKey);
  let branchSum = 0;
  for (const [bId, cnt] of Object.entries(s.branchStock)) {
    assert(branchIds.has(bId), `SKU ${s.id} unknown branch ${bId}`);
    branchSum += cnt;
  }
  assert(branchSum <= s.stock, `SKU ${s.id} branchStock sum (${branchSum}) > stock (${s.stock})`);
  for (const cpId of s.carePlanIds) {
    assert(careIds.has(cpId), `SKU ${s.id} unknown carePlan ${cpId}`);
  }
}

// Bundles
for (const b of data.bundles) {
  assert(skuIds.has(b.parentSkuId), `Bundle ${b.id} unknown parentSkuId ${b.parentSkuId}`);
  assert(skuIds.has(b.accessorySkuId), `Bundle ${b.id} unknown accessorySkuId ${b.accessorySkuId}`);
}

if (errors.length > 0) {
  console.error(`Seed validation FAILED with ${errors.length} error(s):`);
  errors.slice(0, 20).forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log(
  `[PASS] Seed validation succeeded: ${primaryCats.length} categories, ${subCats.length} subcategories, ${data.products.length} products, ${data.skus.length} SKUs, ${data.media.length} verified local assets.`
);
