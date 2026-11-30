// Renders public/icon.svg to the PNG sizes phones use for home-screen icons.
// Run after editing the icon: node tools/make-icons.mjs  (needs Playwright + Chromium)
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pub = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const svg = readFileSync(join(pub, 'icon.svg'), 'utf8');
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const page = await browser.newPage();
// [file, size, scale of the artwork] — maskable icons keep the art inside the 80% safe zone
const out = [['apple-touch-icon.png', 180, 1], ['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['icon-maskable-512.png', 512, 0.8]];
for (const [file, size, scale] of out) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;background:#120d24}svg{display:block;width:${size}px;height:${size}px}
    .art{transform:scale(${scale});transform-origin:center}</style>
    <div style="width:${size}px;height:${size}px;background:#120d24;display:grid;place-items:center"><div class="art">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</div></div>`);
  await page.screenshot({ path: join(pub, file), omitBackground: false });
  console.log('wrote public/' + file);
}
await browser.close();
