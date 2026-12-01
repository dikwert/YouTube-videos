// Render still frames of PizzaShort with one bundle: node scripts/stills.mjs out/pizza/stills 10,50,89 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const outDir = process.argv[2];
const frames = process.argv.slice(3).join(',').split(',').map(Number).filter((n) => !Number.isNaN(n));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.CHROME_PATH || '/opt/pw-browsers/chromium';
const composition = await selectComposition({serveUrl, id: 'PizzaShort', browserExecutable, chromiumOptions: {gl: 'angle'}});
for (const frame of frames) {
  await renderStill({composition, serveUrl, output: path.join(outDir, `f${String(frame).padStart(4, '0')}.png`), frame, imageFormat: 'png', scale: 1, browserExecutable, chromiumOptions: {gl: 'angle'}});
  console.log('frame', frame);
}
