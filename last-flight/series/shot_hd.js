// Снимок SVG-кадров в PNG 1440x2560 (viewport 1080x1920 при deviceScaleFactor 4/3).
// Манифест: JSON-массив {svg, png, transparent}. Usage: node last-flight/series/shot_hd.js manifest.json
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const manifest = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 4 / 3 });
  for (const item of manifest) {
    await page.goto('file://' + item.svg);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(60);
    await page.screenshot({ path: item.png, omitBackground: !!item.transparent });
  }
  await browser.close();
  console.log('кадров', manifest.length);
})().catch((e) => { console.error(e); process.exit(1); });
