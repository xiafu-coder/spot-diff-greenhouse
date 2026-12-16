import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
page.on('console', m => console.log('[console]', m.type(), m.text()));
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto('http://127.0.0.1:8081/?shot=start&seed=1', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const info = await page.evaluate(() => {
  const c = document.getElementById('game');
  const out = { hasCanvas: !!c, canvasSize: c ? `${c.width}x${c.height}` : null };
  try {
    if (c) {
      const ctx = c.getContext('2d');
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let non = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] !== 240 || d[i+1] !== 248 || d[i+2] !== 240) non++;
      }
      out.nonBackgroundPixels = non;
    }
  } catch (e) { out.err = String(e); }
  out.globals = Object.keys(window).filter(k => /game|state|shot|world/i.test(k)).slice(0, 10);
  return out;
});
console.log('PAGE STATE:', JSON.stringify(info));
await browser.close();
