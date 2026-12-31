import { chromium } from 'playwright';

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/home/mehedi/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('https://dazzle.com.bd/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2500);

  // 1. Inspect hero swiper structure & motion over 4 seconds
  const heroInfo = await page.evaluate(() => {
    const swiper = document.querySelector('.swiper, [class*="swiper"]');
    const wrapper = swiper?.querySelector('.swiper-wrapper');
    const slides = swiper ? Array.from(swiper.querySelectorAll('.swiper-slide')) : [];
    return {
      hasSwiper: Boolean(swiper),
      swiperClass: swiper?.className ?? '',
      wrapperTransform1: wrapper ? getComputedStyle(wrapper).transform : null,
      wrapperTransition: wrapper ? getComputedStyle(wrapper).transition : null,
      slideCount: slides.length,
      slideWidths: slides.slice(0, 4).map((s) => Math.round(s.getBoundingClientRect().width)),
    };
  });

  await page.waitForTimeout(4000);
  const transform2 = await page.evaluate(() => {
    const wrapper = document.querySelector('.swiper-wrapper');
    return wrapper ? getComputedStyle(wrapper).transform : null;
  });

  // 2. Hover "Phones" in header to see dropdown menu
  const phonesLink = page.locator('header').getByText('Phones', { exact: true }).first();
  if (await phonesLink.count()) {
    await phonesLink.hover();
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'docs/reference/screenshots/header_phones_hover.png' });
  }

  console.log(JSON.stringify({ heroInfo, transform2 }, null, 2));
  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
