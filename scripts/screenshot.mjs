// Full-page screenshot of a URL, for comparing the WordPress site with the Astro build.
//   node scripts/screenshot.mjs <url> <out.png> [width=1280]
// Animations are paused and lazy images loaded first, so repeated shots are comparable.
import { chromium } from 'playwright';

const [url, out, width = '1280'] = process.argv.slice(2);
if (!url || !out) { console.log('Usage: node scripts/screenshot.mjs <url> <out.png> [width]'); process.exit(1); }

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: 900 }, reducedMotion: 'reduce' });
await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
// Scroll through the page so lazy-loaded images load.
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(500);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`${out} (${width}px wide)`);
