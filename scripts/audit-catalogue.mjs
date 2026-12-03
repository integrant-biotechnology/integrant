// Catalogue behaviour gate against the built site (astro preview).
// Guards the /products interaction layer and the product detail pages:
//   1. ?region= allowlist — hostile/unknown values fall back to the full
//      catalogue, never error, never reach the DOM
//   2. cold-loaded filters and live chip filtering, with motion on and off —
//      every visible card ends fully opaque (no reveal stuck at opacity 0)
//   3. index rows land their card below the nav + sticky bar, at every width
//   4. a dimmed (filtered-out) index row clears the filter and still lands
//   5. plate captions never repeat the card's category
//   6. plate inspection only on fine pointers with motion on
//   7. detail pages: copy-reference buttons work with and without the
//      Clipboard API; the section bar lands every section clear of the nav
//      and bar and marks it current; three related systems on every page;
//      the hero loupe only on fine pointers with motion on
//   8. zero console/page errors on every built route
//
// Usage: npx astro preview --port 4322 & node scripts/audit-catalogue.mjs [baseUrl]
import { chromium } from 'playwright';
import { ROUTES } from './routes.mjs';

const BASE = process.argv[2] ?? 'http://localhost:4322';
const problems = [];
const fail = (msg) => problems.push(msg);
const browser = await chromium.launch();

async function open(width, query, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${String(e).slice(0, 140)}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text().slice(0, 140)}`));
  await page.goto(`${BASE}/products${query}`, { waitUntil: 'networkidle' });
  // Motion boots asynchronously (fonts, GSAP chunks); let it settle
  await page.waitForTimeout(query.includes('forcevisible') ? 1800 : 200);
  return { ctx, page, errors };
}

const state = (page) =>
  page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-catalogue-item]')];
    return {
      total: cards.length,
      shown: cards.filter((c) => !c.hidden).length,
      status: document.querySelector('[data-filter-status]')?.textContent?.trim() ?? '',
      pressed: document.querySelector('[data-region-chip][aria-pressed="true"]')?.dataset.regionChip ?? null,
      injected: document.querySelectorAll('img[src="x"], [onerror]').length,
    };
  });

// Scroll every visible card into view (through Lenis when it runs) and report
// any that are still not fully opaque after their reveal had time to play.
const invisibleCards = (page) =>
  page.evaluate(async () => {
    const lenis = window.__lenis;
    const go = async (y) => {
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 450));
    };
    const stuck = [];
    for (const card of document.querySelectorAll('[data-catalogue-item]:not([hidden])')) {
      await go(card.getBoundingClientRect().top + window.scrollY - 200);
      await new Promise((r) => setTimeout(r, 900));
      const o = Number(getComputedStyle(card).opacity);
      if (o < 0.99) stuck.push(`${card.id} opacity ${o.toFixed(2)}`);
    }
    await go(0);
    return stuck;
  });

// --- 1. hostile / unknown ?region= values --------------------------------
for (const value of ['__proto__', 'constructor', 'toString', '%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', 'FOOT-ANKLE', '']) {
  for (const motion of ['?motion=off&', '?forcevisible&']) {
    const { ctx, page, errors } = await open(1280, `${motion}region=${value}`);
    const s = await state(page);
    if (s.shown !== s.total) fail(`region=${value} ${motion}: ${s.shown}/${s.total} shown, expected all`);
    if (s.pressed !== '') fail(`region=${value} ${motion}: "${s.pressed}" chip pressed, expected All`);
    if (s.injected) fail(`region=${value}: markup injected into the DOM`);
    errors.forEach((e) => fail(`region=${value} ${motion}: ${e}`));
    await ctx.close();
  }
}
console.log('1. hostile params done');

// --- 2. filters: cold load + live chips, motion on and off ---------------
for (const motion of ['?forcevisible', '?motion=off']) {
  {
    const { ctx, page, errors } = await open(1440, `${motion}&region=hand-wrist`);
    const s = await state(page);
    if (s.shown !== 2) fail(`cold hand-wrist ${motion}: ${s.shown} shown, expected 2`);
    if (!/2 of/.test(s.status)) fail(`cold hand-wrist ${motion}: status "${s.status}"`);
    (await invisibleCards(page)).forEach((c) => fail(`cold hand-wrist ${motion}: ${c}`));
    errors.forEach((e) => fail(`cold hand-wrist ${motion}: ${e}`));
    await ctx.close();
  }
  {
    const { ctx, page, errors } = await open(1440, motion);
    const chips = await page.$$eval('[data-region-chip]', (els) => els.map((e) => e.dataset.regionChip));
    for (const chip of [...chips, '']) {
      await page.click(`[data-region-chip="${chip}"]`);
      await page.waitForTimeout(250);
      const s = await state(page);
      if (s.pressed !== chip) fail(`chip ${chip || 'All'} ${motion}: pressed state "${s.pressed}"`);
      if (s.shown < 1) fail(`chip ${chip || 'All'} ${motion}: empty result`);
      const url = new URL(page.url());
      if ((url.searchParams.get('region') ?? '') !== chip) fail(`chip ${chip || 'All'} ${motion}: URL ${url.search}`);
      if (chip && s.shown === s.total) fail(`chip ${chip} ${motion}: filter had no effect`);
    }
    // Filter while scrolled deep, then walk the result: nothing stuck hidden
    await page.click('[data-region-chip="shoulder"]');
    await page.waitForTimeout(300);
    (await invisibleCards(page)).forEach((c) => fail(`live shoulder ${motion}: ${c}`));
    await page.click('[data-region-chip=""]');
    await page.waitForTimeout(300);
    (await invisibleCards(page)).forEach((c) => fail(`live All ${motion}: ${c}`));
    errors.forEach((e) => fail(`live chips ${motion}: ${e}`));
    await ctx.close();
  }
}
console.log('2. filters done');

// --- 3/4. index rows land below the nav + sticky bar ---------------------
for (const width of [390, 768, 1024, 1280, 1440]) {
  for (const motion of ['?forcevisible', '?motion=off']) {
    const { ctx, page, errors } = await open(width, motion);
    const slugs = await page.$$eval('[data-index-row][href^="#sys-"]', (els) => els.map((e) => e.getAttribute('href')));
    for (const href of slugs) {
      await page.evaluate(() => (window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0)));
      await page.waitForTimeout(150);
      await page.click(`[data-index-row][href="${href}"]`);
      await page.waitForTimeout(1600);
      const r = await page.evaluate((sel) => {
        const t = document.querySelector(sel).getBoundingClientRect();
        const bar = document.querySelector('.catalogue-bar').getBoundingClientRect();
        const sticky = getComputedStyle(document.querySelector('[data-catalogue-bar]')).position === 'sticky';
        const shell = document.querySelector('.nav-shell').getBoundingClientRect();
        const navShown = document.querySelector('.site-nav').dataset.hidden !== 'true';
        return { top: t.top, barBottom: sticky ? bar.bottom : 0, navBottom: navShown ? shell.bottom : 0, vh: innerHeight };
      }, href);
      const cover = Math.max(r.barBottom, r.navBottom);
      if (r.top < cover - 2) fail(`anchor ${href} @${width}${motion}: top ${Math.round(r.top)} under chrome ${Math.round(cover)}`);
      if (r.top > r.vh * 0.6) fail(`anchor ${href} @${width}${motion}: landed low at ${Math.round(r.top)}`);
    }
    // Dimmed row: filter to shoulder, click a system outside it
    if (width === 1280) {
      await page.evaluate(() => (window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0)));
      await page.click('[data-region-chip="shoulder"]');
      await page.waitForTimeout(200);
      await page.click('[data-index-row][href="#sys-archit"]');
      await page.waitForTimeout(1600);
      const s = await state(page);
      if (s.shown !== s.total) fail(`dimmed row @${motion}: filter not cleared (${s.shown}/${s.total})`);
      const top = await page.evaluate(() => document.querySelector('#sys-archit').getBoundingClientRect().top);
      if (top < 0 || top > 600) fail(`dimmed row @${motion}: archit at ${Math.round(top)}`);
      // Division header whose section the filter hid
      await page.evaluate(() => (window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0)));
      await page.click('[data-region-chip="shoulder"]');
      await page.waitForTimeout(200);
      await page.click('[data-index-head][href="#bio-tech"]');
      await page.waitForTimeout(1600);
      const after = await state(page);
      if (after.shown !== after.total) fail(`hidden division head @${motion}: filter not cleared`);
      const headTop = await page.evaluate(() => document.querySelector('#bio-tech').getBoundingClientRect().top);
      if (headTop < -5 || headTop > 600) fail(`hidden division head @${motion}: #bio-tech at ${Math.round(headTop)}`);
    }
    errors.forEach((e) => fail(`anchors @${width}${motion}: ${e}`));
    await ctx.close();
  }
}
console.log('3/4. anchors done');

// --- 5. plate captions never repeat the category -------------------------
{
  const { ctx, page } = await open(1280, '?motion=off');
  const dupes = await page.evaluate(() =>
    [...document.querySelectorAll('[data-catalogue-item]')].flatMap((card) => {
      const caption = card.querySelector('figcaption')?.textContent?.trim().toLowerCase() ?? '';
      if (!caption) return [`${card.id}: empty caption`];
      // The category appears in the card's readout; the caption must not be it
      const category = (card.querySelector('[data-category]')?.textContent ?? '').trim().toLowerCase();
      if (!category) return [`${card.id}: no [data-category] marker`];
      return caption === category ? [`${card.id}: caption repeats category "${caption}"`] : [];
    }),
  );
  dupes.forEach(fail);
  await ctx.close();
}
console.log('5. captions done');

// --- 6. copy-reference buttons on detail pages ---------------------------
for (const clipboard of [true, false]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  if (!clipboard) await ctx.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${BASE}/products/med-tech/archit?motion=off`, { waitUntil: 'networkidle' });
  const button = await page.$('[data-copy-ref]');
  if (!button) fail('copy ref: no [data-copy-ref] button on /products/med-tech/archit');
  else {
    const ref = await button.getAttribute('data-copy-ref');
    await button.click();
    await page.waitForTimeout(200);
    const status = (await page.textContent('[data-copy-status]'))?.trim() ?? '';
    if (!status.includes(ref)) fail(`copy ref (clipboard ${clipboard}): status "${status}"`);
    // Either it was copied (check glyph shown) or the reference is left
    // selected for the reader to copy — never neither
    const outcome = await button.evaluate((el) => ({
      copied: el.hasAttribute('data-copied'),
      selected: window.getSelection()?.toString().trim() ?? '',
    }));
    if (!outcome.copied && outcome.selected !== ref)
      fail(`copy ref (clipboard ${clipboard}): neither copied nor selected (selection "${outcome.selected}")`);
    if (clipboard) {
      const text = await page.evaluate(() => navigator.clipboard.readText());
      if (text !== ref) fail(`copy ref: clipboard holds "${text}", expected "${ref}"`);
    }
  }
  errors.forEach((e) => fail(`copy ref (clipboard ${clipboard}): ${e}`));
  await ctx.close();
}
console.log('6. copy reference done');

// --- 6b. plate inspection: fine pointer only, never on touch or motion off
{
  const cases = [
    { name: 'desktop', opts: { viewport: { width: 1280, height: 900 } }, q: '?forcevisible', expect: true },
    { name: 'touch', opts: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, q: '?forcevisible', expect: false },
    { name: 'motion off', opts: { viewport: { width: 1280, height: 900 } }, q: '?motion=off', expect: false },
  ];
  for (const c of cases) {
    const ctx = await browser.newContext(c.opts);
    const page = await ctx.newPage();
    await page.goto(`${BASE}/products${c.q}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    const plate = page.locator('#sys-archit .product-plate');
    await plate.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    if (c.opts.hasTouch) await plate.tap();
    else await plate.hover({ position: { x: 120, y: 90 } });
    await page.waitForTimeout(500);
    const on = await plate.evaluate((el) => el.hasAttribute('data-inspecting') || el.style.getPropertyValue('--mx') !== '');
    if (on !== c.expect) fail(`plate inspection (${c.name}): ${on ? 'active' : 'inactive'}, expected ${c.expect ? 'active' : 'inactive'}`);
    await ctx.close();
  }
}
console.log('6b. plate inspection done');

// --- 6c. system pages: section bar, related systems, hero loupe ----------
{
  const systemRoutes = ROUTES.filter((r) => /^\/products\/[^/]+\/[^/]+$/.test(r));
  if (systemRoutes.length < 11) fail(`system pages: only ${systemRoutes.length} routes found`);

  // Related: always three, never the page's own system
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    for (const route of systemRoutes) {
      await page.goto(`${BASE}${route}?motion=off`, { waitUntil: 'networkidle' });
      const hrefs = await page.$$eval('[data-related] a', (as) => as.map((a) => a.getAttribute('href')));
      if (hrefs.length !== 3) fail(`${route}: ${hrefs.length} related systems, expected 3`);
      if (hrefs.includes(route)) fail(`${route}: related systems include the page itself`);
      if (new Set(hrefs).size !== hrefs.length) fail(`${route}: duplicate related systems`);
      const pager = await page.$$eval('nav[aria-label="Catalogue walk-through"] a', (as) => as.map((a) => a.getAttribute('href')));
      if (hrefs.some((h) => pager.includes(h))) fail(`${route}: a related system repeats the pager below it`);
    }
    await ctx.close();
  }

  // Section bar: every link lands its section's eyebrow below the bar and
  // nav, and the link becomes current. Phones: no bar at all.
  for (const width of [768, 1024, 1440]) {
    for (const q of ['?forcevisible', '?motion=off']) {
      for (const route of ['/products/med-tech/archit', '/products/bio-tech/frameit']) {
        const ctx = await browser.newContext({ viewport: { width, height: 900 } });
        const page = await ctx.newPage();
        await page.goto(`${BASE}${route}${q}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(q.includes('forcevisible') ? 1800 : 200);
        const ids = await page.$$eval('[data-section-link]', (as) => as.map((a) => a.dataset.sectionLink));
        for (const id of ids) {
          await page.click(`[data-section-link="${id}"]`);
          await page.waitForTimeout(q.includes('forcevisible') ? 1600 : 400);
          const m = await page.evaluate((id) => {
            const bar = document.querySelector('[data-section-bar] .local-bar').getBoundingClientRect();
            const nav = document.querySelector('.site-nav');
            const navBottom = nav.dataset.hidden === 'true' ? 0 : nav.querySelector('.nav-shell').getBoundingClientRect().bottom;
            const section = document.getElementById(id);
            const head = section.querySelector('.eyebrow, [data-reveal]') ?? section;
            const current = document.querySelector('[data-section-link][aria-current]')?.dataset.sectionLink ?? null;
            return { top: head.getBoundingClientRect().top, clear: Math.max(bar.bottom, navBottom), vh: innerHeight, current };
          }, id);
          if (m.top < m.clear || m.top > m.vh * 0.6)
            fail(`${route} ${width}${q} section "${id}": heading at ${Math.round(m.top)}px (clear ${Math.round(m.clear)}, viewport ${m.vh})`);
          // The last section can sit too low to reach the tracking band
          if (m.current !== id && id !== 'enquire') fail(`${route} ${width}${q} section "${id}": current is "${m.current}"`);
        }
        await ctx.close();
      }
    }
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/products/med-tech/archit?forcevisible`, { waitUntil: 'networkidle' });
    const shown = await page.$eval('[data-section-bar]', (el) => getComputedStyle(el).display !== 'none');
    if (shown) fail('section bar: shown on a phone');
    await ctx.close();
  }

  // Loupe: on for a desktop mouse with motion on; never on touch or motion off
  const cases = [
    { name: 'desktop', opts: { viewport: { width: 1280, height: 900 } }, q: '?forcevisible', expect: true },
    { name: 'touch', opts: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, q: '?forcevisible', expect: false },
    { name: 'motion off', opts: { viewport: { width: 1280, height: 900 } }, q: '?motion=off', expect: false },
  ];
  for (const c of cases) {
    const ctx = await browser.newContext(c.opts);
    const page = await ctx.newPage();
    await page.goto(`${BASE}/products/med-tech/archit${c.q}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    const field = page.locator('.product-plate[data-mode="hero"] .plate-field');
    if (c.opts.hasTouch) await field.tap();
    else await field.hover({ position: { x: 140, y: 140 } });
    await page.waitForTimeout(600);
    const on = await page.$eval('[data-plate-loupe]', (el) => Boolean(el.querySelector('svg')) && getComputedStyle(el).opacity === '1');
    if (on !== c.expect) fail(`hero loupe (${c.name}): ${on ? 'shown' : 'hidden'}, expected ${c.expect ? 'shown' : 'hidden'}`);
    // The clone must stay out of the accessibility tree
    if (on) {
      const hidden = await page.$eval('[data-plate-loupe]', (el) => el.getAttribute('aria-hidden') === 'true' && el.hasAttribute('inert'));
      if (!hidden) fail('hero loupe: not aria-hidden + inert');
    }
    await ctx.close();
  }
}
console.log('6c. system pages done');

// --- 7. console-clean on every route, motion on ---------------------------
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  let current = '';
  page.on('pageerror', (e) => fail(`${current}: pageerror ${String(e).slice(0, 140)}`));
  page.on('console', (m) => m.type() === 'error' && !current.startsWith('/404') && fail(`${current}: console ${m.text().slice(0, 140)}`));
  for (const route of ROUTES) {
    current = route;
    await page.goto(`${BASE}${route}?forcevisible`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
  }
  await ctx.close();
}
console.log('7. console sweep done');

await browser.close();
if (problems.length) {
  console.error(`\n✗ catalogue audit: ${problems.length} problem(s)`);
  problems.forEach((p) => console.error('  ' + p));
  process.exit(1);
}
console.log('\n✓ catalogue audit: filter, anchors, reveals, captions, copy-ref, system pages and console all clean');
