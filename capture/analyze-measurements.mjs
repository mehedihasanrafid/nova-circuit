import fs from 'node:fs';
import path from 'node:path';

const measurements = JSON.parse(fs.readFileSync('docs/reference/measurements.json', 'utf8'));

const summary = {};
for (const m of measurements) {
  const key = `${m.routeKey}@${m.viewportName}`;
  const header = m.items.find((i) => i.name === 'header');
  const footer = m.items.find((i) => i.name === 'footer');
  const body = m.items.find((i) => i.name === 'body');
  const main = m.items.find((i) => i.name === 'main');
  const h1 = m.items.find((i) => i.name === 'h1');
  const h2 = m.items.find((i) => i.name === 'h2');
  const search = m.items.find((i) => i.name === 'search');
  const fixed = m.items.filter((i) => i.name === 'fixedOrSticky');

  summary[key] = {
    url: m.url,
    title: m.title,
    viewport: m.viewport,
    bodyBg: body?.style.backgroundColor,
    bodyColor: body?.style.color,
    bodyFont: body?.style.fontFamily,
    bodyFontSize: body?.style.fontSize,
    headerRect: header?.rect,
    headerBg: header?.style.backgroundColor,
    headerPosition: header?.style.position,
    searchRect: search?.rect,
    searchRadius: search?.style.borderTopLeftRadius,
    mainRect: main?.rect,
    footerRect: footer?.rect,
    footerBg: footer?.style.backgroundColor,
    footerColor: footer?.style.color,
    h1Font: h1 ? `${h1.style.fontSize} / ${h1.style.fontWeight} / ${h1.style.lineHeight}` : null,
    h2Font: h2 ? `${h2.style.fontSize} / ${h2.style.fontWeight} / ${h2.style.lineHeight}` : null,
    fixedCount: fixed.length,
    fixedSummary: fixed.slice(0, 6).map((f) => ({
      tag: f.tag,
      pos: f.style.position,
      rect: f.rect,
      bg: f.style.backgroundColor,
      text: f.text.slice(0, 40),
    })),
  };
}

const homeDesktop = measurements.find((m) => m.routeKey === 'home' && m.viewportName === '1440x900');
const tokens = {
  extractedAt: new Date().toISOString(),
  source: 'https://dazzle.com.bd/ @ 1440x900',
  loadedFonts: homeDesktop?.loadedFonts ?? [],
  topBackgrounds: homeDesktop?.palette.backgrounds.slice(0, 15) ?? [],
  topTextColors: homeDesktop?.palette.textColors.slice(0, 15) ?? [],
  topBorderColors: homeDesktop?.palette.borderColors.slice(0, 12) ?? [],
  topRadii: homeDesktop?.palette.radii.slice(0, 12) ?? [],
  topTypography: homeDesktop?.palette.typography.slice(0, 15) ?? [],
  routeSummaries: summary,
};

fs.writeFileSync('docs/reference/summary.json', JSON.stringify(tokens, null, 2));
console.log('Wrote docs/reference/summary.json');
console.log('--- TOP BACKGROUNDS (home@1440) ---');
console.log(tokens.topBackgrounds.slice(0, 12));
console.log('--- TOP TEXT COLORS (home@1440) ---');
console.log(tokens.topTextColors.slice(0, 12));
console.log('--- TOP BORDER COLORS (home@1440) ---');
console.log(tokens.topBorderColors.slice(0, 8));
console.log('--- TOP RADII (home@1440) ---');
console.log(tokens.topRadii.slice(0, 10));
console.log('--- LOADED FONTS ---');
console.log(Array.from(new Set(tokens.loadedFonts.map((f) => `${f.family} (${f.weight}, ${f.status})`))).slice(0, 15));
console.log('--- HOME DESKTOP SUMMARY ---');
console.log(JSON.stringify(summary['home@1440x900'], null, 2));
console.log('--- HOME MOBILE SUMMARY ---');
console.log(JSON.stringify(summary['home@390x844'], null, 2));
