// Bundle once, then render still frames for the contact sheet.
// usage: node scripts/stills.mjs <frameList comma-separated> <outDir>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const frames = process.argv[2].split(',').map(Number);
const outDir = process.argv[3];
const entry = path.resolve('src/index.ts');
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const serveUrl = await bundle({entryPoint: entry, publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: 'SoldBrother', browserExecutable});
for (const f of frames) {
  const out = path.join(outDir, `f${String(f).padStart(4, '0')}.png`);
  await renderStill({composition, serveUrl, output: out, frame: f, imageFormat: 'png', browserExecutable, chromiumOptions: {gl: 'swiftshader'}});
  console.log('ok', f);
}
