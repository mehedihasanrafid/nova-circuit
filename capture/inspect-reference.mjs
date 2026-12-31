import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('docs/reference');
const SHOT_DIR = path.join(OUT_DIR, 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const BASE_URL = 'https://dazzle.com.bd';
const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
  { name: '360x800', width: 360, height: 800 },
];

const KEY_ROUTES = [
  { key: 'home', path: '/', viewports: VIEWPORTS },
  { key: 'categories', path: '/categories', viewports: [VIEWPORTS[0], VIEWPORTS[4]] },
  { key: 'cat-phones', path: '/categories/phones', viewports: [VIEWPORTS[0], VIEWPORTS[2], VIEWPORTS[4]] },
  { key: 'cat-tablet', path: '/categories/tablet', viewports: [VIEWPORTS[0]] },
  { key: 'brands', path: '/brands', viewports: [VIEWPORTS[0], VIEWPORTS[4]] },
  { key: 'brand-apple', path: '/brands/apple', viewports: [VIEWPORTS[0]] },
  { key: 'offer', path: '/offer', viewports: [VIEWPORTS[0], VIEWPORTS[4]] },
  { key: 'offer-detail', path: '/offer/stock-clearance-offer', viewports: [VIEWPORTS[0]] },
  { key: 'pre-order', path: '/pre-order', viewports: [VIEWPORTS[0], VIEWPORTS[4]] },
  { key: 'cart', path: '/cart', viewports: [VIEWPORTS[0], VIEWPORTS[4]] },
  { key: 'support', path: '/support', viewports: [VIEWPORTS[0]] },
  { key: 'corporate', path: '/corporate', viewports: [VIEWPORTS[0]] },
  { key: 'feedback', path: '/feedback', viewports: [VIEWPORTS[0]] },
  { key: 'about-us', path: '/about-us', viewports: [VIEWPORTS[0]] },
  { key: 'blogs', path: '/blogs', viewports: [VIEWPORTS[0]] },
  { key: 'career', path: '/career', viewports: [VIEWPORTS[0]] },
  { key: 'terms', path: '/terms-conditions', viewports: [VIEWPORTS[0]] },
  { key: 'faq', path: '/faq', viewports: [VIEWPORTS[0]] },
];

const STYLE_PROPS = [
  'display', 'position', 'top', 'right', 'bottom', 'left', 'zIndex',
  'width', 'height', 'maxWidth', 'minWidth', 'boxSizing',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'gap', 'rowGap', 'columnGap', 'gridTemplateColumns', 'gridTemplateRows',
  'flexDirection', 'flexWrap', 'alignItems', 'justifyContent',
  'overflowX', 'overflowY', 'backgroundColor', 'backgroundImage', 'color',
  'borderTopColor', 'borderTopWidth', 'borderTopStyle',
  'borderBottomColor', 'borderBottomWidth', 'borderBottomStyle',
  'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius',
  'boxShadow', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight',
  'letterSpacing', 'textAlign', 'textTransform', 'objectFit', 'objectPosition',
  'opacity', 'transitionDuration'
];

function extractDomScript() {
  const props = [
    'display', 'position', 'top', 'right', 'bottom', 'left', 'zIndex',
    'width', 'height', 'maxWidth', 'minWidth', 'boxSizing',
    'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
    'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'gap', 'rowGap', 'columnGap', 'gridTemplateColumns', 'gridTemplateRows',
    'flexDirection', 'flexWrap', 'alignItems', 'justifyContent',
    'overflowX', 'overflowY', 'backgroundColor', 'backgroundImage', 'color',
    'borderTopColor', 'borderTopWidth', 'borderTopStyle',
    'borderBottomColor', 'borderBottomWidth', 'borderBottomStyle',
    'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius',
    'boxShadow', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight',
    'letterSpacing', 'textAlign', 'textTransform', 'objectFit', 'objectPosition',
    'opacity', 'transitionDuration'
  ];

  const pickStyle = (el) => {
    const s = getComputedStyle(el);
    return Object.fromEntries(props.map((p) => [p, s[p]]));
  };

  const pickRect = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: Math.round(r.x * 10) / 10,
      y: Math.round(r.y * 10) / 10,
      pageX: Math.round((r.x + scrollX) * 10) / 10,
      pageY: Math.round((r.y + scrollY) * 10) / 10,
      width: Math.round(r.width * 10) / 10,
      height: Math.round(r.height * 10) / 10,
    };
  };

  const isVisible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
  };

  const targets = {
    body: 'body',
    header: 'header',
    nav: 'nav',
    main: 'main',
    footer: 'footer',
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    search: 'input[type="search"], input[placeholder*="Search" i], input[placeholder*="search" i]',
    button: 'button',
    article: 'article',
    section: 'section',
    aside: 'aside',
    fixedElements: '*',
  };

  const items = [];
  for (const [name, selector] of Object.entries(targets)) {
    if (name === 'fixedElements') {
      const fixed = Array.from(document.querySelectorAll('*'))
        .filter((el) => {
          const s = getComputedStyle(el);
          return (s.position === 'fixed' || s.position === 'sticky') && isVisible(el);
        })
        .slice(0, 15)
        .map((el, i) => ({
          name: 'fixedOrSticky',
          index: i,
          tag: el.tagName,
          role: el.getAttribute('role') || '',
          text: (el.innerText || '').trim().slice(0, 80),
          rect: pickRect(el),
          style: pickStyle(el),
        }));
      items.push(...fixed);
      continue;
    }
    const els = Array.from(document.querySelectorAll(selector)).filter(isVisible).slice(0, 12);
    els.forEach((el, i) => {
      items.push({
        name,
        index: i,
        tag: el.tagName,
        role: el.getAttribute('role') || '',
        text: (el.innerText || '').trim().slice(0, 100),
        rect: pickRect(el),
        style: pickStyle(el),
      });
    });
  }

  // Collect palette frequencies from visible elements
  const bgCounts = new Map();
  const colorCounts = new Map();
  const borderCounts = new Map();
  const fontCounts = new Map();
  const radiusCounts = new Map();

  for (const el of Array.from(document.querySelectorAll('*')).slice(0, 1500)) {
    if (!isVisible(el)) continue;
    const s = getComputedStyle(el);
    if (s.backgroundColor && s.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      bgCounts.set(s.backgroundColor, (bgCounts.get(s.backgroundColor) || 0) + 1);
    }
    if (s.color) {
      colorCounts.set(s.color, (colorCounts.get(s.color) || 0) + 1);
    }
    if (s.borderTopWidth !== '0px' && s.borderTopColor) {
      borderCounts.set(s.borderTopColor, (borderCounts.get(s.borderTopColor) || 0) + 1);
    }
    const fontKey = `${s.fontFamily} | ${s.fontSize} | ${s.fontWeight} | ${s.lineHeight}`;
    fontCounts.set(fontKey, (fontCounts.get(fontKey) || 0) + 1);
    if (s.borderTopLeftRadius && s.borderTopLeftRadius !== '0px') {
      radiusCounts.set(s.borderTopLeftRadius, (radiusCounts.get(s.borderTopLeftRadius) || 0) + 1);
    }
  }

  const topEntries = (m, n = 20) =>
    Array.from(m.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([value, count]) => ({ value, count }));

  // Collect internal links
  const links = Array.from(document.querySelectorAll('a[href]'))
    .map((a) => ({ href: a.getAttribute('href'), text: (a.innerText || '').trim().slice(0, 60) }))
    .filter((l) => l.href && (l.href.startsWith('/') || l.href.startsWith(location.origin)))
    .slice(0, 200);

  // Fonts loaded
  const loadedFonts = Array.from(document.fonts || []).map((f) => ({
    family: f.family,
    weight: f.weight,
    style: f.style,
    status: f.status,
  }));

  return {
    url: location.href,
    title: document.title,
    at: new Date().toISOString(),
    viewport: {
      width: innerWidth,
      height: innerHeight,
      dpr: devicePixelRatio,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
    },
    items,
    palette: {
      backgrounds: topEntries(bgCounts, 25),
      textColors: topEntries(colorCounts, 25),
      borderColors: topEntries(borderCounts, 20),
      radii: topEntries(radiusCounts, 15),
      typography: topEntries(fontCounts, 25),
    },
    loadedFonts: loadedFonts.slice(0, 30),
    sampleLinks: links,
  };
}

async function run() {
  const candidates = [
    '/home/mehedi/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
  ];
  const executablePath = candidates.find((p) => fs.existsSync(p));

  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const measurements = [];
  const routeRecords = [];
  let discoveredProductPaths = [];

  try {
    for (const route of KEY_ROUTES) {
      for (const vp of route.viewports) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: 1,
          userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        });
        const page = await context.newPage();
        const url = `${BASE_URL}${route.path}`;
        let status = 'ERROR';
        let httpStatus = 0;
        try {
          const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          httpStatus = resp ? resp.status() : 0;
          await page.waitForTimeout(2500);
          await page.evaluate(() => document.fonts && document.fonts.ready);
          status = httpStatus >= 200 && httpStatus < 400 ? 'MEASURED' : `HTTP_${httpStatus}`;

          const shotBase = `${route.key}_${vp.name}`;
          const foldShot = path.join(SHOT_DIR, `${shotBase}_fold.png`);
          await page.screenshot({ path: foldShot, fullPage: false });

          let fullShot = null;
          if (vp.name === '1440x900' || vp.name === '390x844') {
            fullShot = path.join(SHOT_DIR, `${shotBase}_full.png`);
            await page.screenshot({ path: fullShot, fullPage: true });
          }

          const data = await page.evaluate(extractDomScript);
          data.routeKey = route.key;
          data.viewportName = vp.name;
          data.httpStatus = httpStatus;
          data.screenshots = {
            fold: path.relative(OUT_DIR, foldShot),
            full: fullShot ? path.relative(OUT_DIR, fullShot) : null,
          };
          measurements.push(data);

          if (route.key === 'home' && vp.name === '1440x900') {
            discoveredProductPaths = Array.from(
              new Set(
                data.sampleLinks
                  .map((l) => l.href)
                  .filter((h) => h && h.startsWith('/product/'))
              )
            ).slice(0, 3);
          }

          if (vp.name === route.viewports[0].name) {
            routeRecords.push({
              url,
              routeKey: route.key,
              httpStatus,
              status,
              title: data.title,
              scrollHeight: data.viewport.scrollHeight,
              capturedAt: data.at,
            });
          }
          console.log(`[OK] ${route.key} @ ${vp.name} -> HTTP ${httpStatus}, title="${data.title.slice(0, 50)}"`);
        } catch (err) {
          console.error(`[FAIL] ${route.key} @ ${vp.name}: ${err.message}`);
          routeRecords.push({
            url,
            routeKey: route.key,
            httpStatus,
            status: 'UNVERIFIED',
            title: '',
            scrollHeight: 0,
            capturedAt: new Date().toISOString(),
            error: err.message,
          });
        } finally {
          await context.close();
        }
      }
    }

    // Also inspect up to 2 discovered live product detail pages (desktop + mobile)
    const pdpPaths = discoveredProductPaths.length > 0
      ? discoveredProductPaths.slice(0, 2)
      : ['/product/iphone-18-pro-max-price-in-bangladesh'];

    for (let idx = 0; idx < pdpPaths.length; idx++) {
      const pdpPath = pdpPaths[idx];
      for (const vp of [VIEWPORTS[0], VIEWPORTS[4]]) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: 1,
        });
        const page = await context.newPage();
        const url = `${BASE_URL}${pdpPath}`;
        const key = `pdp-${idx + 1}`;
        try {
          const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          const httpStatus = resp ? resp.status() : 0;
          await page.waitForTimeout(2500);
          await page.evaluate(() => document.fonts && document.fonts.ready);

          const foldShot = path.join(SHOT_DIR, `${key}_${vp.name}_fold.png`);
          const fullShot = path.join(SHOT_DIR, `${key}_${vp.name}_full.png`);
          await page.screenshot({ path: foldShot, fullPage: false });
          await page.screenshot({ path: fullShot, fullPage: true });

          const data = await page.evaluate(extractDomScript);
          data.routeKey = key;
          data.viewportName = vp.name;
          data.httpStatus = httpStatus;
          data.screenshots = {
            fold: path.relative(OUT_DIR, foldShot),
            full: path.relative(OUT_DIR, fullShot),
          };
          measurements.push(data);
          if (vp.name === '1440x900') {
            routeRecords.push({
              url,
              routeKey: key,
              httpStatus,
              status: httpStatus < 400 ? 'MEASURED' : `HTTP_${httpStatus}`,
              title: data.title,
              scrollHeight: data.viewport.scrollHeight,
              capturedAt: data.at,
            });
          }
          console.log(`[OK] ${key} (${pdpPath}) @ ${vp.name} -> HTTP ${httpStatus}`);
        } catch (err) {
          console.error(`[FAIL] ${key} @ ${vp.name}: ${err.message}`);
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(OUT_DIR, 'measurements.json'), JSON.stringify(measurements, null, 2));
  const csvHeader = 'url,routeKey,httpStatus,status,title,scrollHeight,capturedAt\n';
  const csvRows = routeRecords.map((r) =>
    [r.url, r.routeKey, r.httpStatus, r.status, `"${(r.title || '').replace(/"/g, '""')}"`, r.scrollHeight, r.capturedAt].join(',')
  );
  fs.writeFileSync(path.join(OUT_DIR, 'routes.csv'), csvHeader + csvRows.join('\n') + '\n');
  console.log(`Saved ${measurements.length} measurement snapshots to ${OUT_DIR}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
