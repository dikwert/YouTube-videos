// Render stills of a composition from one bundle.
// usage: node scripts/stills.mjs <CompId> <outDir> <frame,frame,...> [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [compId, outDir, framesArg, scaleArg] = process.argv.slice(2);
const CH = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
fs.mkdirSync(outDir, {recursive: true});
const entry = path.resolve('src/index.ts');
const serveUrl = await bundle({entryPoint: entry, onProgress: () => {}});
const comp = await selectComposition({serveUrl, id: compId, browserExecutable: CH});
for (const f of framesArg.split(',').map(Number)) {
  const out = path.join(outDir, `f_${String(f).padStart(4, '0')}.png`);
  await renderStill({
    composition: comp, serveUrl, output: out, frame: f, imageFormat: 'png',
    browserExecutable: CH, scale: scaleArg ? Number(scaleArg) : 1,
  });
  console.log('ok', f);
}
