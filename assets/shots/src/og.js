// Renders the 1200x630 link preview images (assets/og) that LinkedIn and other
// sites show when a page is shared. One per page, built from og.html.
// One-off setup:  npm install playwright-core sharp
// Run:            node og.js
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const path = require('path');
const { pathToFileURL } = require('url');

const OUT = path.join(__dirname, '..', '..', 'og');

const cards = [
  { out: 'home',              title: 'The apps behind 180,000 patrols a year.', tags: 'Power Platform Developer · UK public sector', img: 'field-tablet' },
  { out: 'field-enforcement', title: 'Field Enforcement App',                   tags: 'Case study · Canvas app · Power BI',         img: 'field-tablet' },
  { out: 'fpn',               title: 'FPN Digital Transformation',              tags: 'Case study · Power Apps · Dataverse',        img: 'fpn-issue' },
  { out: 'kpi',               title: 'KPI & Performance Management App',        tags: 'Case study · Dataverse · Teams',             img: 'kpi-return' },
  { out: 'capital',           title: 'Capital Programme Management App',        tags: 'Case study · Dataverse · Canvas app',        img: 'capital-projects' },
  { out: 'housing',           title: 'Housing Maintenance Management App',      tags: 'Case study · Model-driven app',              img: 'housing-work-order' },
  { out: 'dealer-platform',   title: 'Used-Car Dealer Platform',                tags: 'Case study · Next.js · PostgreSQL',          img: 'dealer-listing' },
  { out: 'ios-safety-app',    title: 'iOS Safety App',                          tags: 'Case study · Swift · SwiftUI',               img: 'safety-screens' },
];

(async () => {
  const browser = await chromium.launch({ channel: process.env.OG_CHANNEL || (process.platform === 'win32' ? 'msedge' : 'chrome'), headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })).newPage();
  for (const c of cards) {
    const url = pathToFileURL(path.join(__dirname, 'og.html'));
    url.search = new URLSearchParams({ title: c.title, tags: c.tags, img: c.img }).toString();
    await page.goto(url.href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: 'png' });
    const info = await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, `${c.out}.jpg`));
    console.log(`${c.out.padEnd(18)} ${(info.size / 1024).toFixed(0)} KB`);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
