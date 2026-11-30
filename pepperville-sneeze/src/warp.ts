// The picture was timed to the old voice (line starts below). The voice was
// regenerated, so picture time (old) and voice time (new) are mapped piecewise
// linearly through the line starts. Visuals use old time; subtitles and sound use new.
import {TIMING} from './timeline';

const OLD = [0, 1.74, 4.52, 6.79, 11.66, 14.59, 17.88, 22.18, 25.2, 30.03, 34.34, 39.27, 43.38, 47.23, 47.94, 51.99, 56.74, 59.55, 64.09];
const NEW = [...TIMING.lines.map((l) => l.s), TIMING.duration];

function map(x: number, from: number[], to: number[]) {
  if (x <= from[0]) return to[0] + (x - from[0]);
  for (let i = 0; i < from.length - 1; i++) {
    if (x < from[i + 1]) {
      const k = (x - from[i]) / (from[i + 1] - from[i]);
      return to[i] + k * (to[i + 1] - to[i]);
    }
  }
  return to[to.length - 1] + (x - from[from.length - 1]);
}

export const toOld = (tNew: number) => map(tNew, NEW, OLD);
export const toNew = (tOld: number) => map(tOld, OLD, NEW);
