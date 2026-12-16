// Renders each mock screen in this folder to a PNG master in ./png.
// These are illustrations of the apps, not screenshots: edit the HTML, re-render,
// then run optimise.js to produce the WebP files the site serves.
// One-off setup:  npm install playwright-core   (drives Google Chrome on the Mac, Edge on Windows)
// Run:            node render.js                         (every screen)
//                 node render.js kpi.html fpn-issue.png  (only these, named by source or output)
// Fonts:          the ui.css screens need Segoe UI (Windows) and the other screens the Apple system
//                 font (Mac), so a full run on one machine redraws some screens in a fallback font.
//                 Name only the screens you changed.
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const SRC = __dirname;
const OUT = path.join(__dirname, 'png');

const screens = [
  { file: 'dashboard.html',           out: 'oversight-dashboard.png', w: 1440, h: 900,  dpr: 1 },
  { file: 'phone-cases.html',         out: 'field-cases-phone.png',   w: 390,  h: 844,  dpr: 2 },
  { file: 'phone-case.html',          out: 'field-case-phone.png',    w: 390,  h: 844,  dpr: 2 },
  { file: 'tablet.html',              out: 'field-tablet.png',        w: 1600, h: 1000, dpr: 1 },
  { file: 'fpn.html',                 out: 'fpn-issue.png',           w: 1600, h: 1000, dpr: 1 },
  { file: 'kpi.html',                 out: 'kpi-return.png',          w: 1600, h: 1000, dpr: 1 },
  { file: 'capital.html',             out: 'capital-projects.png',    w: 1600, h: 1000, dpr: 1 },
  { file: 'housing.html',             out: 'housing-work-order.png',  w: 1600, h: 1000, dpr: 1 },
  { file: 'dealer-listing.html',      out: 'dealer-listing.png',      w: 1600, h: 1000, dpr: 1 },
  { file: 'dealer-car.html',          out: 'dealer-car.png',          w: 1440, h: 900,  dpr: 1 },
  { file: 'dealer-search-phone.html', out: 'dealer-search-phone.png', w: 390,  h: 844,  dpr: 2 },
  { file: 'safety-alert-phone.html',  out: 'safety-alert-phone.png',  w: 390,  h: 844,  dpr: 2 },
  { file: 'safety-help-phone.html',   out: 'safety-help-phone.png',   w: 390,  h: 844,  dpr: 2 },
  { file: 'safety-nearby-phone.html', out: 'safety-nearby-phone.png', w: 390,  h: 844,  dpr: 2 },
  { file: 'safety-screens.html',      out: 'safety-screens.png',      w: 1600, h: 1000, dpr: 1 },  // after the three phones it shows
];

// Optional arguments name the screens to render (source or output file name); none means all.
const only = process.argv.slice(2);
const unknown = only.filter((n) => !screens.some((s) => s.file === n || s.out === n));
if (unknown.length) {
  console.error(`Unknown screen(s): ${unknown.join(', ')}`);
  process.exit(1);
}
const todo = only.length ? screens.filter((s) => only.includes(s.file) || only.includes(s.out)) : screens;

(async () => {
  const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : 'chrome', headless: true });
  for (const s of todo) {
    const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr });
    const page = await ctx.newPage();
    await page.goto(require('url').pathToFileURL(path.join(SRC, s.file)).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, s.out), type: 'png' });
    const size = fs.statSync(path.join(OUT, s.out)).size;
    console.log(`${s.out.padEnd(28)} ${s.w}x${s.h}@${s.dpr}  ${(size / 1024).toFixed(0)} KB`);
    await ctx.close();
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
