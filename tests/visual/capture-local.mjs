import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('docs/visual-qa/local-screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const BASE_URL = 'http://127.0.0.1:4173';
const TARGETS = [
  { key: 'home', path: '/', viewports: [{ name: '1440x900', w: 1440, h: 900 }, { name: '390x844', w: 390, h: 844 }] },
  { key: 'cat-phones', path: '/categories/phones', viewports: [{ name: '1440x900', w: 1440, h: 900 }] },
  { key: 'pdp', path: '/product/nova-circuit-aster-pro-5g', viewports: [{ name: '1440x900', w: 1440, h: 900 }, { name: '390x844', w: 390, h: 844 }] },
  { key: 'offer', path: '/offer', viewports: [{ name: '1440x900', w: 1440, h: 900 }] },
  { key: 'brands', path: '/brands', viewports: [{ name: '1440x900', w: 1440, h: 900 }] },
  { key: 'cart', path: '/cart', viewports: [{ name: '1440x900', w: 1440, h: 900 }] },
];

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: '/home/mehedi/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const metrics = [];
  try {
    for (const t of TARGETS) {
      for (const vp of t.viewports) {
        const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
        const page = await ctx.newPage();
        await page.goto(`${BASE_URL}${t.path}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(400);
        const foldPath = path.join(OUT_DIR, `${t.key}_${vp.name}_fold.png`);
        await page.screenshot({ path: foldPath, fullPage: false });
        const m = await page.evaluate(() => {
          const header = document.querySelector('header')?.getBoundingClientRect();
          const search = document.querySelector('input[type="search"]')?.getBoundingClientRect();
          return {
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: document.documentElement.clientWidth,
            scrollHeight: document.documentElement.scrollHeight,
            headerHeight: header ? Math.round(header.height) : 0,
            searchHeight: search ? Math.round(search.height) : 0,
            brokenImages: Array.from(document.querySelectorAll('img')).filter((img) => img.complete && img.naturalWidth === 0).length,
          };
        });
        metrics.push({ key: t.key, viewport: vp.name, ...m, screenshot: path.relative('docs/visual-qa', foldPath) });
        console.log(`[LOCAL] ${t.key}@${vp.name}: header=${m.headerHeight}px, overflow=${m.scrollWidth - m.clientWidth}px, brokenImgs=${m.brokenImages}`);
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.resolve('docs/visual-qa/local-metrics.json'), JSON.stringify(metrics, null, 2));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
