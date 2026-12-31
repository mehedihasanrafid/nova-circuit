import { chromium } from 'playwright';
import fs from 'node:fs';

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/home/mehedi/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('https://dazzle.com.bd/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(3000);

  // Scroll through page so lazy sections render
  for (let y = 0; y <= 9500; y += 900) {
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(200);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  const report = await page.evaluate(() => {
    const sections = [];
    const main = document.querySelector('main');
    if (main) {
      Array.from(main.children).forEach((el, idx) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const heading = el.querySelector('h1, h2, h3');
        const hs = heading ? getComputedStyle(heading) : null;
        sections.push({
          idx,
          tag: el.tagName,
          height: Math.round(r.height),
          bg: s.backgroundColor,
          bgImg: s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 140) : 'none',
          color: s.color,
          radius: s.borderTopLeftRadius,
          headingText: heading ? heading.innerText.trim().slice(0, 50) : '',
          headingBgImg: hs && hs.backgroundImage !== 'none' ? hs.backgroundImage.slice(0, 120) : 'none',
          headingColor: hs ? hs.color : '',
        });
      });
    }

    // Check animations & transitions on visible elements
    const animated = [];
    for (const el of Array.from(document.querySelectorAll('*')).slice(0, 2000)) {
      const s = getComputedStyle(el);
      if (s.animationName && s.animationName !== 'none') {
        animated.push({
          tag: el.tagName,
          animationName: s.animationName,
          duration: s.animationDuration,
          timing: s.animationTimingFunction,
          text: (el.innerText || '').trim().slice(0, 40),
        });
      }
    }

    // Check footer exact styling
    const footer = document.querySelector('footer');
    const footerInner = footer ? footer.querySelector('div') : null;
    const fs = footer ? getComputedStyle(footer) : null;
    const fis = footerInner ? getComputedStyle(footerInner) : null;

    // Check Flash Sale / dark sections specifically
    const darkBlocks = Array.from(document.querySelectorAll('section, div'))
      .filter((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return r.width > 900 && r.height > 200 && (s.backgroundImage.includes('gradient') || s.backgroundColor === 'rgb(17, 17, 17)' || s.backgroundColor === 'rgb(0, 0, 0)');
      })
      .slice(0, 10)
      .map((el) => {
        const s = getComputedStyle(el);
        return {
          text: (el.innerText || '').trim().slice(0, 60),
          bg: s.backgroundColor,
          bgImg: s.backgroundImage.slice(0, 180),
          radius: s.borderTopLeftRadius,
          height: Math.round(el.getBoundingClientRect().height),
        };
      });

    return {
      sections,
      animated: animated.slice(0, 15),
      darkBlocks,
      footer: fs ? { bg: fs.backgroundColor, bgImg: fs.backgroundImage.slice(0, 150), innerBg: fis?.backgroundColor, innerBgImg: fis?.backgroundImage.slice(0, 150) } : null,
    };
  });

  // Also take cropped screenshots of key mid-page sections (Flash Sale, Brands, Footer)
  await page.evaluate(() => window.scrollTo(0, 1050));
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'docs/reference/screenshots/home_mid_flashsale.png' });

  await page.evaluate(() => window.scrollTo(0, 9200));
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'docs/reference/screenshots/home_footer.png' });

  console.log(JSON.stringify(report, null, 2));
  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
