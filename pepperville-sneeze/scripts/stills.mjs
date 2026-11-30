// Render a set of frames (or a list of times) from one bundle.
// usage: node scripts/stills.mjs <outDir> <comp> <everySec | t1,t2,...> [cover]
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const [outDir, comp, spec] = process.argv.slice(2);
const CH = process.env.CHROME_PATH || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const FPS = 30;
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable: CH});
const total = composition.durationInFrames;
let frames;
if (spec.includes(',')) frames = spec.split(',').map((s) => Math.round(parseFloat(s) * FPS));
else {
  const step = Math.round(parseFloat(spec) * FPS);
  frames = [];
  for (let f = 0; f < total; f += step) frames.push(f);
}
for (const f of frames) {
  const out = path.join(outDir, `f${String(f).padStart(4, '0')}_${(f / FPS).toFixed(2)}s.png`);
  await renderStill({composition, serveUrl, output: out, frame: Math.min(f, total - 1), imageFormat: 'png', browserExecutable: CH});
  process.stdout.write(`${f} `);
}
console.log(`\ndone ${frames.length} frames -> ${outDir}`);
