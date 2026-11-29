// Снимок каждого SVG-кадра в PNG 1080x1920 (deviceScaleFactor 1, для проверки).
// Usage: node last-flight/style/shot.js <папка с svg> <папка для png>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const [, , srcDir, outDir] = process.argv;
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.svg')).sort();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const f of files) {
    await page.goto('file://' + path.resolve(srcDir, f));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(outDir, f.replace(/\.svg$/, '.png')) });
    console.log('png', f);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
