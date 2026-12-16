// Turns the PNG masters in ./png into the WebP files the site serves (assets/shots).
// Each screen gets a full-size file and a half-width one for small screens and cards.
// One-off setup:  npm install sharp
// Run:            node optimise.js                 (every screen)
//                 node optimise.js kpi-return      (only these, named without extension)
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const SRC = path.join(__dirname, 'png');
const OUT = path.join(__dirname, '..');
const QUALITY = 84;

const only = process.argv.slice(2);
const names = fs.readdirSync(SRC).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4));
const unknown = only.filter((n) => !names.includes(n));
if (unknown.length) {
  console.error(`Unknown screen(s): ${unknown.join(', ')}`);
  process.exit(1);
}

(async () => {
  for (const name of only.length ? only : names) {
    const input = path.join(SRC, `${name}.png`);
    const { width } = await sharp(input).metadata();
    const half = Math.round(width / 2);
    const full = await sharp(input).webp({ quality: QUALITY, effort: 6 }).toFile(path.join(OUT, `${name}.webp`));
    const small = await sharp(input).resize({ width: half }).webp({ quality: QUALITY, effort: 6 }).toFile(path.join(OUT, `${name}-${half}.webp`));
    console.log(`${name.padEnd(22)} ${width}w ${(full.size / 1024).toFixed(0)} KB   ${half}w ${(small.size / 1024).toFixed(0)} KB`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
