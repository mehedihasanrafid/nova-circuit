import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
  { name: '360x800', width: 360, height: 800 },
];

test.describe('NOVA Circuit E2E & QA Matrix', () => {
  test('renders key routes cleanly with zero reference-site network requests', async ({ page }) => {
    const externalRefs: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('dazzle.com.bd')) externalRefs.push(req.url());
    });

    const routes = [
      '/',
      '/categories',
      '/categories/phones',
      '/brands',
      '/brands/nova-circuit',
      '/product/nova-circuit-aster-pro-5g',
      '/offer',
      '/offer/stock-clearance-offer',
      '/pre-order',
      '/cart',
      '/order-tracking',
      '/support',
      '/corporate',
      '/feedback',
      '/stores',
      '/blogs',
      '/about-us',
      '/career',
      '/faq',
      '/terms-conditions',
      '/emi-policy',
      '/dev/components',
      '/nonexistent-demo-404',
    ];

    for (const r of routes) {
      await page.goto(r, { waitUntil: 'networkidle' });
      const title = await page.title();
      expect(title.length).toBeGreaterThan(3);
      if (r === '/nonexistent-demo-404') {
        await expect(page.getByText('404')).toBeVisible();
      }
    }
    expect(externalRefs).toEqual([]);
  });

  test('has no horizontal overflow across all 6 required responsive viewports', async ({ page }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow at ${vp.name}`).toBeLessThanOrEqual(2);
    }
  });

  test('executes full commerce flow: PDP variant -> Care+ -> Cart coupon & gift -> Checkout failure recovery -> Order Tracking', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/product/nova-circuit-aster-pro-5g', { waitUntil: 'networkidle' });

    // Toggle Care+ option and add to cart
    await page.getByText('NOVA Care+ 1-Year Screen & Drop Shield').click();
    await page.getByTestId('pdp-add-to-cart').click();
    await expect(page.getByTestId('cart-badge')).toHaveText('1');

    // Reload to verify localStorage persistence
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByTestId('cart-badge')).toHaveText('1');

    // Open cart, apply coupon NOVA10 & gift credit GIFT2000
    await page.goto('/cart', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('cart-line')).toHaveCount(1);
    await page.getByLabel('Promo code').fill('NOVA10');
    await page.getByRole('button', { name: 'APPLY' }).first().click();
    await expect(page.getByText('Applied coupon: NOVA10')).toBeVisible();

    await page.getByLabel('Gift voucher').fill('GIFT2000');
    await page.getByRole('button', { name: 'APPLY' }).nth(1).click();
    await expect(page.getByText('Applied gift credit tender: GIFT2000')).toBeVisible();

    // Proceed to checkout
    await page.getByTestId('cart-checkout-btn').click();
    await expect(page).toHaveURL(/\/checkout/);

    // Simulate payment failure first — verify recovery
    await page.getByLabel(/Simulate payment failure/i).check();
    await page.getByTestId('place-demo-order-btn').click();
    await expect(page.getByText(/Simulated demo payment decline/i)).toBeVisible();

    // Uncheck failure and confirm demo order
    await page.getByLabel(/Simulate payment failure/i).uncheck();
    await page.getByTestId('place-demo-order-btn').click();
    const orderRef = await page.getByTestId('confirmed-order-ref').textContent();
    expect(orderRef).toMatch(/^NC-2026-/);

    // Track the newly placed order
    await page.goto('/order-tracking', { waitUntil: 'networkidle' });
    await page.getByLabel('Order reference').fill(orderRef!.trim());
    await page.getByLabel('Phone last 4 digits').fill('0999');
    await page.getByRole('button', { name: 'Track' }).click();
    await expect(page.getByText('Order Confirmed (Local Demo)')).toBeVisible();
  });

  test('URL search & filters persist on reload and auth/service forms work locally', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/categories/phones?sort=price_asc', { waitUntil: 'networkidle' });
    await expect(page.getByLabel('Sort products')).toHaveValue('price_asc');
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByLabel('Sort products')).toHaveValue('price_asc');

    // Demo login & trade-in access
    await page.goto('/trade-in', { waitUntil: 'networkidle' });
    await expect(page.getByText('Sign In Required for Demo Trade-In')).toBeVisible();
    await page.locator('main').getByRole('link', { name: 'Demo Sign In' }).click();
    await page.getByText('Nadia Rahman (Demo)').click();
    await expect(page).toHaveURL(/\/trade-in/);
    await expect(page.getByText('Demo Device Trade-In Estimator')).toBeVisible();
  });
});
