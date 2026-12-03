// Shot-by-shot choreography. Local frame f runs from 0 to the shot's duration.
import React from 'react';
import {Figure, INK, pose, Pose, Track, poseAt, Who} from './rig';
import {PropKind, PropView} from './props';
import {Aerial, Interior, PhotoWall, Street} from './backgrounds';

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

// ---------- helpers ----------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

export type MV = [number, number, number, number?][]; // [frame, x, y, rot?]
export function mvAt(track: MV, f: number) {
  if (f <= track[0][0]) return {x: track[0][1], y: track[0][2], rot: track[0][3] ?? 0};
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i];
    const b = track[i + 1];
    if (f <= b[0]) {
      const t = ease((f - a[0]) / (b[0] - a[0]));
      return {x: lerp(a[1], b[1], t), y: lerp(a[2], b[2], t), rot: lerp(a[3] ?? 0, b[3] ?? 0, t)};
    }
  }
  const l = track[track.length - 1];
  return {x: l[1], y: l[2], rot: l[3] ?? 0};
}

// Figure placed by its sole centre (sx, sy) and width w, in screen coords.
function Act({who, sx, sy, w, p, seed = 0, flip = false, extra, silhouette = false}: {
  who: Who; sx: number; sy: number; w: number; p: Pose; seed?: number; flip?: boolean; extra?: React.ReactNode; silhouette?: boolean;
}) {
  const s = w / 600;
  return (
    <g style={silhouette ? {filter: 'brightness(0)'} : undefined}>
      <g transform={`translate(${sx - w / 2} ${sy - 975 * s}) scale(${s})`}>
        <Figure who={who} pose={p} seed={seed} flipX={flip} extra={extra} />
      </g>
    </g>
  );
}

// Prop placed on screen with optional motion track.
function Pr({k, x, y, s = 1, rot = 0, mv, z}: {k: PropKind; x: number; y: number; s?: number; rot?: number; mv?: MV; f?: number; z?: number}) {
  const m = mv ? mvAt(mv, (z as number) ?? 0) : {x, y, rot};
  return (
    <g transform={`translate(${m.x} ${m.y}) rotate(${m.rot}) scale(${s})`}>
      <PropView k={k} />
    </g>
  );
}

// Crowd facing the counter, seeded so no two look alike.
function Crowd({xs, sy, w, flip = false, poseFor}: {xs: number[]; sy: number; w: number; flip?: boolean; poseFor?: (i: number) => Pose}) {
  return (
    <>
      {xs.map((x, i) => (
        <Act key={i} who="crowd" seed={i + 1} sx={x} sy={sy + (i % 3) * 14} w={w} flip={flip} p={poseFor ? poseFor(i) : pose({lUA: -14 + (i % 4) * 3, rUA: 14 - (i % 3) * 4, eyes: i % 4 === 0 ? 'wide' : 'open', mouth: i % 5 === 0 ? 'O' : 'smile'})} />
      ))}
    </>
  );
}

// Walk cycle for legs and arms.
function walkPose(f: number, speed = 0.3, amp = 26, extra: Partial<Pose> = {}): Pose {
  const s = Math.sin(f * speed);
  return pose({
    lUL: s * amp, rUL: -s * amp, lLL: Math.max(0, -s) * 12, rLL: Math.max(0, s) * 12,
    lUA: -s * 14 - 8, rUA: s * 14 + 8, lFA: -10, rFA: 10, lean: 2, ...extra,
  });
}

const walkBob = (f: number) => 0.985 + 0.015 * Math.abs(Math.sin(f * 0.3));

// ---------- the 27 shot bodies ----------
export function Body({id, f}: {id: number; f: number}): React.ReactNode {
  const t = Math.min(1, f / 30);
  switch (id) {
    case 1: {
      // HOOK: Gus balances a tower of eight plates, slow-mo close-up, steady hand.
      const stack: React.ReactNode[] = [];
      for (let i = 0; i < 8; i++) stack.push(<g key={i} transform={`translate(408 ${96 - i * 13})`}><PropView k="plate" /></g>);
      const hold = pose({lean: 0, rUA: 150, rFA: 178, lUA: -18, lFA: -14, eyes: 'squint', mouth: 'flat', brow: 0});
      return (
        <>
          <Interior />
          <Act who="gus" sx={540} sy={1560} w={820} p={hold} extra={<g>{stack}</g>} />
        </>
      );
    }
    case 2: {
      // DOORBELL: Barry as a silhouette in the doorway, the crowd turns to look.
      const barry = pose({lUA: -30, rUA: 30, lFA: -36, rFA: 40, eyes: 'open', mouth: 'grin', tilt: f > 14 ? 4 : 0});
      return (
        <>
          <Interior />
          <Crowd xs={[330, 470, 600, 740, 860, 990]} sy={1220} w={330} flip poseFor={(i) => pose({eyes: 'wide', mouth: 'O', lean: 8})} />
          <Act who="barry" sx={132} sy={1140} w={340} p={barry} silhouette />
        </>
      );
    }
    case 3: {
      // AERIAL: golden-hour diner from above with the traffic moving.
      return <Aerial frame={f} />;
    }
    case 4: {
      // INTERIOR WIDE: crowd, cake on the counter, the banner, Gus bowing.
      const bow: Track = [[0, {lean: 0}], [18, {lean: 22}], [42, {lean: 22}], [70, {lean: 0}]];
      return (
        <>
          <Interior />
          <Pr k="banner" x={540} y={720} />
          <Pr k="cake" x={420} y={1050} s={0.9} />
          <Pr k="pie" x={860} y={1035} s={0.7} />
          <Crowd xs={[120, 250, 380, 700, 820, 960]} sy={1300} w={300} poseFor={(i) => pose({eyes: 'open', mouth: 'smile', lUA: -20, rUA: 20})} />
          <Act who="gus" sx={540} sy={1330} w={430} p={poseAt(bow, f)} />
        </>
      );
    }
    case 5: {
      // PHOTO WALL: Gus at every age in the photos.
      return (
        <>
          <PhotoWall frame={f} />
        </>
      );
    }
    case 6: {
      // DOOR: Barry walks in, the untied lace is the CU at the end.
      const bx = lerpFrames(f, [[0, 120], [40, 330], [60, 330]]);
      const walk = walkPose(f, 0.36, 28, {lean: 4});
      return (
        <>
          <Interior />
          <Act who="barry" sx={bx} sy={1190 + Math.sin(f * 0.72) * 6 * walkBob(f)} w={420} p={walk} />
        </>
      );
    }
    case 7: {
      // FLASHBACK: Barry talks on the phone, trips on the cord, the phone flies.
      const trip: Track = [[0, {lean: 0, lUL: -10, rUL: 10}], [30, {lean: 2}], [40, {lean: 30, lUL: 60, rUL: -20, lUA: 40, rUA: -90, eyes: 'wide', mouth: 'O'}], [58, {lean: 58, lUL: 70, rUL: -10, eyes: 'wide', mouth: 'O'}]];
      const phoneMV: MV = [[0, 470, 1120, 0], [36, 540, 1100, 40], [44, 600, 900, 140], [58, 690, 720, 260]];
      return (
        <>
          <Interior />
          <Act who="barry" sx={540} sy={1220} w={480} p={poseAt(trip, f)} />
          <Pr k="phone" x={0} y={0} mv={phoneMV} z={f} s={1.4} />
          <Pr k="cord" x={600} y={1210} s={1.1} />
        </>
      );
    }
    case 8: {
      // BOOTH: Barry squeezes into booth five, table rattles.
      const bob = Math.sin(f * 1.4) * 7 * (f < 20 ? 1 : 0.3);
      return (
        <>
          <Interior />
          <rect x={560} y={1060} width={460} height={360} rx={20} fill="#c8453a" stroke={INK} strokeWidth={8} />
          <rect x={600} y={1190} width={380} height={24} fill="#8f6a44" stroke={INK} strokeWidth={6} />
          <g transform={`translate(0 ${bob})`}>
            <Act who="barry" sx={760} sy={1340} w={380} p={pose({lean: 0, lUA: 70, lFA: 100, rUA: 30, rFA: 60, lUL: 90, lLL: 0, rUL: 90, rLL: 0, eyes: 'open', mouth: 'grin'})} />
          </g>
        </>
      );
    }
    case 9: {
      // SNEEZE: comic build-up face close-up.
      const build: Track = [[0, {eyes: 'open', mouth: 'smile', hy: 0}], [8, {eyes: 'wide', mouth: 'O'}], [14, {eyes: 'shut', mouth: 'sneeze', hy: -10, tilt: -6}], [20, {eyes: 'shut', mouth: 'sneeze', hy: -12, tilt: -6}]];
      return (
        <>
          <Interior />
          <Act who="barry" sx={540} sy={1960} w={1200} p={poseAt(build, f)} />
        </>
      );
    }
    case 10: {
      // SOUP FLIES: slow-motion arc.
      const arc: MV = [[0, 540, 980, 0], [20, 650, 820, 120], [40, 760, 860, 240], [60, 880, 960, 360]];
      return (
        <>
          <Interior />
          <Act who="barry" sx={300} sy={1400} w={460} p={pose({eyes: 'shut', mouth: 'sneeze', lUA: 80, lFA: 110})} />
          <Pr k="bowl" x={0} y={0} mv={arc} z={f} s={1.2} />
        </>
      );
    }
    case 11: {
      // GUS CATCHES: the bowl mid-air, not a drop, steam swirls.
      const catchPose = pose({rUA: 70, rFA: 40, lUA: -20, lFA: -18, eyes: 'squint', mouth: 'flat', lean: -4});
      return (
        <>
          <Interior />
          <Act who="gus" sx={700} sy={1500} w={640} p={catchPose} extra={<g transform="translate(420 110)"><PropView k="bowl" /></g>} />
        </>
      );
    }
    case 12: {
      // SALT: Barry reaches, the elbow lands on the tray.
      const reach: Track = [[0, {rUA: 20, rFA: 30, eyes: 'open', mouth: 'smile'}], [24, {rUA: 110, rFA: 90, eyes: 'wide', mouth: 'O'}]];
      return (
        <>
          <Interior />
          <Pr k="salt" x={690} y={1050} s={1.6} />
          <Act who="barry" sx={360} sy={1400} w={520} p={poseAt(reach, f)} />
        </>
      );
    }
    case 13: {
      // TRAY: six plates launch in a fan.
      const fan: MV[] = [0, 1, 2, 3, 4, 5].map((i) => [[0, 560, 1040, 0], [14, 560 + (i - 2.5) * 110, 820 - Math.abs(i - 2.5) * 40, (i - 2.5) * 40], [40, 560 + (i - 2.5) * 210, 1120 - (i % 2) * 20, (i - 2.5) * 180]]);
      return (
        <>
          <Interior />
          <Pr k="tray" x={0} y={0} mv={[[0, 560, 1040, 0], [14, 560, 980, -8], [34, 560, 1040, 0]]} z={f} />
          {fan.map((m, i) => (
            <Pr key={i} k="plate" x={0} y={0} mv={m} z={f} s={1.1} />
          ))}
          <Act who="barry" sx={420} sy={1420} w={520} p={pose({rUA: 90, rFA: 60, lUA: -30, eyes: 'wide', mouth: 'O'})} />
        </>
      );
    }
    case 14: {
      // GUS CATCHES SIX: low angle hero shot, plates land behind his back.
      const spin: MV[] = [0, 1, 2, 3, 4, 5].map((i) => [[0, 150 + i * 120, 500 - i * 40, 0], [20, 380 + (i - 2.5) * 30, 900, 0], [30, 470, 1110 - i * 22, 0]]);
      return (
        <>
          <Interior />
          {spin.map((m, i) => (
            <Pr key={i} k="plate" x={0} y={0} mv={m} z={f} s={1.2} />
          ))}
          <Act who="gus" sx={540} sy={1800} w={760} p={pose({lean: 4, rUA: -100, rFA: -150, lUA: -10, lFA: -10, eyes: 'happy', mouth: 'grin'})} />
        </>
      );
    }
    case 15: {
      // CLAP: Barry stands up, the chair slides back.
      const stand: Track = [[0, {lean: 0, eyes: 'open', mouth: 'smile', lUA: 70, lFA: 80, rUA: -70, rFA: -80}], [10, {lean: -6, lUA: 110, lFA: 150, rUA: -110, rFA: -150, eyes: 'happy', mouth: 'grin'}], [22, {lean: -4, lUA: 130, lFA: 170, rUA: -130, rFA: -170, eyes: 'happy', mouth: 'grin'}]];
      return (
        <>
          <Interior />
          <Pr k="chair" x={0} y={0} mv={[[0, 620, 1250, 0], [18, 760, 1260, 0], [28, 800, 1260, 0]]} z={f} />
          <Act who="barry" sx={540} sy={1260} w={460} p={poseAt(stand, f)} />
        </>
      );
    }
    case 16: {
      // CHAIR HITS CART: the cart rolls, the cake slides.
      const hit = [[0, 900, 1120, 0], [14, 880, 1120, 0], [24, 920, 1120, 0]] as MV;
      return (
        <>
          <Interior />
          <Pr k="cart" x={0} y={0} mv={hit} z={f} />
          <Pr k="cake" x={0} y={0} mv={[[0, 900, 1000, 0], [14, 880, 1000, 0], [24, 930, 1000, 6]]} z={f} s={0.85} />
          <Pr k="chair" x={0} y={0} mv={[[0, 760, 1260, 0], [10, 800, 1260, 0], [18, 860, 1190, 60]]} z={f} />
          <Act who="barry" sx={560} sy={1260} w={460} p={pose({lUA: 130, lFA: 170, rUA: -130, rFA: -170, eyes: 'wide', mouth: 'O', lean: -4})} />
        </>
      );
    }
    case 17: {
      // CAKE ROLLS TOWARD THE WINDOW.
      const roll: MV = [[0, 930, 1000, 0], [30, 1040, 980, 720]];
      return (
        <>
          <Interior />
          <Pr k="cake" x={0} y={0} mv={roll} z={f} s={0.95} />
          <Act who="gus" sx={180} sy={1560} w={420} p={pose({rUA: 60, rFA: 90, eyes: 'wide', mouth: 'O'})} />
        </>
      );
    }
    case 18: {
      // GUS SLIDES across the checkered floor, the camera tracks low.
      const gx = lerpFrames(f, [[0, 160], [40, 680]]);
      const slide = pose({lean: -62, lUL: 75, lLL: 0, rUL: 60, rLL: 0, lUA: 120, lFA: 100, rUA: 110, rFA: 90, eyes: 'squint', mouth: 'flat', sy: 1});
      return (
        <>
          <Interior />
          <Act who="gus" sx={gx} sy={1640} w={460} p={slide} />
        </>
      );
    }
    case 19: {
      // ONE FINGER: the cake stops at the glass, the cherry wobbles.
      const cherryWob = Math.sin(f * 0.8) * 10 * Math.exp(-f / 22);
      return (
        <>
          <Interior />
          <Pr k="cake" x={900} y={1000} s={0.9} />
          <g transform={`translate(${900} ${1000 - 125 * 0.9}) rotate(${cherryWob})`}>
            <circle r={0} />
          </g>
          <Act who="gus" sx={520} sy={1600} w={700} p={pose({rUA: 100, rFA: 110, lUA: -20, lFA: -20, eyes: 'squint', mouth: 'flat', lean: 3})} />
        </>
      );
    }
    case 20: {
      // SILENCE then EXPLOSION: crowd freezes, then cheers and confetti.
      const boom = f > 6;
      const conf = Array.from({length: 40}).map((_, i) => {
        const x = (i * 137) % 1080;
        const y = ((i * 91 + f * 22) % 1920);
        return <rect key={i} x={x} y={y} width={18} height={10} fill={['#ffd60a', '#ff4fa0', '#2fb7a8', '#7bc67e'][i % 4]} transform={`rotate(${i * 30 + f * 6} ${x} ${y})`} />;
      });
      const pr = boom ? pose({eyes: 'happy', mouth: 'grin', lUA: -150, rUA: 150, lFA: -160, rFA: 160}) : pose({eyes: 'wide', mouth: 'flat'});
      return (
        <>
          <Interior />
          <Crowd xs={[120, 250, 380, 700, 820, 960]} sy={1300} w={300} poseFor={() => (boom ? pose({eyes: 'happy', mouth: 'grin', lUA: -150, rUA: 150, lFA: -160, rFA: 160}) : pose({eyes: 'wide', mouth: 'flat'}))} />
          <Act who="gus" sx={540} sy={1330} w={430} p={pr} />
          {boom && conf}
        </>
      );
    }
    case 21: {
      // MAYOR: the golden record plate on velvet.
      return (
        <>
          <Interior />
          <rect x={470} y={1080} width={180} height={40} fill="#7a1e2c" stroke={INK} strokeWidth={6} />
          <g transform="translate(560 1080)"><PropView k="golden" /></g>
          <Act who="mayor" sx={540} sy={1400} w={460} p={pose({lUA: 80, lFA: 105, rUA: -40, rFA: -20, eyes: 'open', mouth: 'grin', lean: -4})} />
          <Act who="gus" sx={260} sy={1450} w={440} p={pose({eyes: 'open', mouth: 'flat'})} />
          <Crowd xs={[860, 960]} sy={1300} w={300} flip poseFor={() => pose({eyes: 'wide', mouth: 'O'})} />
        </>
      );
    }
    case 22: {
      // BARRY TAKES THE PLATE: the mayor lets Barry hand it over.
      const give: MV = [[0, 620, 1120, 0], [30, 780, 1220, 60]];
      return (
        <>
          <Interior />
          <Act who="mayor" sx={460} sy={1400} w={460} p={pose({lUA: 60, lFA: 90, rUA: -40, rFA: -20, eyes: 'open', mouth: 'smile', lean: 2})} />
          <Act who="barry" sx={860} sy={1420} w={460} p={pose({lUA: -120, lFA: -110, rUA: -70, rFA: -60, eyes: 'happy', mouth: 'grin', lean: 0})} />
          <Pr k="golden" x={0} y={0} mv={give} z={f} />
        </>
      );
    }
    case 23: {
      // TRIP AND DIVE: the shoelace snags, the plate spins, Gus dives.
      const trip: Track = [[0, {lean: 0, eyes: 'happy', mouth: 'grin'}], [8, {lean: 10, lUL: -40, lUA: -120, eyes: 'wide', mouth: 'O'}], [18, {lean: 60, lUL: 80, lUA: -150, eyes: 'wide', mouth: 'O'}]];
      const plate: MV = [[0, 780, 1200, 0], [10, 800, 1140, 180], [24, 720, 980, 540], [34, 560, 1180, 900]];
      const dive: Track = [[0, {lean: 0, lUA: -40, rUA: 40, eyes: 'squint', mouth: 'flat'}], [22, {lean: 0, lUA: -40, rUA: 40}], [36, {lean: -70, lUA: -120, rUA: 130, rFA: 140, eyes: 'wide', mouth: 'O'}]];
      return (
        <>
          <Interior />
          <Act who="barry" sx={860} sy={1420} w={460} p={poseAt(trip, f)} />
          <Act who="gus" sx={420 + f * 2} sy={1560} w={460} p={poseAt(dive, f)} />
          <Pr k="golden" x={0} y={0} mv={plate} z={f} s={1.1} />
        </>
      );
    }
    case 24: {
      // CATCH: Gus with the golden plate, a relieved face.
      return (
        <>
          <Interior />
          <Act who="gus" sx={540} sy={1560} w={740} p={pose({rUA: 60, rFA: 100, lUA: -40, lFA: -30, eyes: 'happy', mouth: 'grin'})} extra={<g transform="translate(430 150) scale(1.2)"><PropView k="golden" /></g>} />
        </>
      );
    }
    case 25: {
      // HUG AND BACK SLAP: the plate pops out of Gus's hands.
      const hugSlap: Track = [[0, {lean: 0, lUA: -40, rUA: 40, eyes: 'happy', mouth: 'grin'}], [20, {lean: 0, lUA: 40, rUA: -40}], [48, {lean: -3, lUA: 20, rUA: -20, eyes: 'open', mouth: 'O'}], [60, {lean: -18, eyes: 'wide', mouth: 'O'}]];
      const pop: MV = [[0, 540, 1000, 0], [60, 540, 1000, 0], [72, 470, 760, 200], [92, 400, 1200, 520]];
      return (
        <>
          <Interior />
          <Act who="barry" sx={450} sy={1420} w={500} p={poseAt(hugSlap, f)} />
          <Act who="gus" sx={640} sy={1420} w={500} p={pose({lean: -2, lUA: 50, rUA: -60, lFA: 70, rFA: 40, eyes: 'happy', mouth: 'grin'})} />
          <Pr k="golden" x={0} y={0} mv={pop} z={f} />
        </>
      );
    }
    case 26: {
      // CRASH: the golden plate shatters on the checkered floor.
      const shards = Array.from({length: 14}).map((_, i) => {
        const a = i * 0.9;
        const r = 40 + (f * 12);
        return <polygon key={i} points="0,-14 12,6 -6,8" fill="#f5c542" stroke={INK} strokeWidth={4} transform={`translate(${540 + Math.cos(a) * r} ${1560 - Math.sin(a) * r * 0.4 + f * f * 0.3}) rotate(${f * 20 + i * 40})`} />;
      });
      return (
        <>
          <Interior />
          <Act who="gus" sx={300} sy={1560} w={460} p={pose({eyes: 'wide', mouth: 'O', lUA: -20, rUA: 40, lean: -6})} />
          <Act who="barry" sx={800} sy={1420} w={460} p={pose({eyes: 'wide', mouth: 'wail', lUA: -40, rUA: 90})} />
          {f >= 2 && shards}
          {f >= 0 && f < 6 && <text x={540} y={1100} textAnchor="middle" fontFamily="Arial Black, Impact, sans-serif" fontSize={150} fill="#ff2b2b" stroke={INK} strokeWidth={10} paintOrder="stroke">CRASH</text>}
        </>
      );
    }
    case 27: {
      // END: smash cut to the corrected banner, deadpan Gus, sheepish Barry.
      return (
        <>
          <Interior />
          <rect x={160} y={680} width={760} height={120} rx={12} fill="#2b2f63" stroke={INK} strokeWidth={8} />
          <text x={540} y={765} textAnchor="middle" fontFamily="Arial Black, Impact, sans-serif" fontSize={70} fill="#ffd60a">30 YEARS - 4 MIN</text>
          <Act who="gus" sx={330} sy={1560} w={520} p={pose({eyes: 'open', mouth: 'flat', lUA: -16, rUA: 16})} />
          <Act who="barry" sx={770} sy={1560} w={520} p={pose({eyes: 'open', mouth: 'grin', tilt: -6, lUA: -20, rUA: 40})} />
        </>
      );
    }
  }
  return null;
}

// Linear keyed interpolation for scalars (frame, value).
function lerpFrames(f: number, keys: [number, number][]) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i];
    const [b, vb] = keys[i + 1];
    if (f <= b) return lerp(va, vb, ease((f - a) / (b - a)));
  }
  return keys[keys.length - 1][1];
}

// ---------- shot table ----------
// Times in seconds from the narration timings (lines.json).
export type ShotSpec = {id: number; from: number; to: number; cam: [number, number, number, number, number, number, number, number]; kicks?: number[]};
export const SHOTS: ShotSpec[] = [
  {id: 1, from: 0.0, to: 2.7, cam: [1.0, 0, 0, 0, 1.12, 0, -30, 0], kicks: []},
  {id: 2, from: 2.7, to: 6.2, cam: [1.0, 0, 0, 0, 1.05, -20, 0, 0]},
  {id: 3, from: 6.2, to: 8.6, cam: [1.1, 0, 60, 0, 1.0, 0, 0, 0]},
  {id: 4, from: 8.6, to: 11.6, cam: [1.0, 0, 0, 0, 1.08, 0, -40, 0]},
  {id: 5, from: 11.6, to: 14.2, cam: [0.95, 0, 0, 0, 1.12, 40, -30, 0]},
  {id: 6, from: 14.2, to: 16.8, cam: [1.0, 0, 0, 0, 1.06, -40, 0, 0]},
  {id: 7, from: 16.8, to: 19.0, cam: [1.0, 0, 0, 0, 1.1, 0, 0, -2], kicks: [40]},
  {id: 8, from: 19.0, to: 20.0, cam: [1.02, 0, 0, 0, 1.08, 0, -20, 0]},
  {id: 9, from: 20.0, to: 21.4, cam: [1.4, 0, 0, 0, 1.5, 0, 0, 0], kicks: [14]},
  {id: 10, from: 21.4, to: 22.6, cam: [1.0, 0, 0, 0, 1.05, -30, 0, 0]},
  {id: 11, from: 22.6, to: 25.8, cam: [1.0, 0, 0, 0, 1.1, -40, 0, 0]},
  {id: 12, from: 25.8, to: 27.8, cam: [1.5, 0, 40, 0, 1.6, 0, 40, 0]},
  {id: 13, from: 27.8, to: 29.9, cam: [1.0, 0, 0, 0, 1.08, 0, 0, 0], kicks: [6]},
  {id: 14, from: 29.9, to: 34.1, cam: [1.0, 0, 0, 0, 1.12, 0, -40, 0]},
  {id: 15, from: 34.1, to: 36.4, cam: [1.0, 0, 0, 0, 1.08, 0, -20, 0]},
  {id: 16, from: 36.4, to: 37.8, cam: [1.0, 0, 0, 0, 1.06, 0, 0, 0], kicks: [12]},
  {id: 17, from: 37.8, to: 40.2, cam: [1.0, 0, 0, 0, 1.08, -40, 0, 0]},
  {id: 18, from: 40.2, to: 42.0, cam: [1.1, -80, 0, 0, 1.14, 0, -20, 0]},
  {id: 19, from: 42.0, to: 43.6, cam: [1.6, 0, 0, 0, 1.7, 0, 0, 0]},
  {id: 20, from: 43.6, to: 46.8, cam: [1.0, 0, 0, 0, 1.1, 0, -40, 0], kicks: [6]},
  {id: 21, from: 46.8, to: 49.8, cam: [1.0, 0, 0, 0, 1.08, 0, -30, 0]},
  {id: 22, from: 49.8, to: 52.3, cam: [1.0, 0, 0, 0, 1.06, 0, 0, 0]},
  {id: 23, from: 52.3, to: 54.6, cam: [1.0, 0, 0, 0, 1.1, 0, 0, 0], kicks: [20]},
  {id: 24, from: 54.6, to: 56.9, cam: [1.3, 0, 0, 0, 1.36, 0, 0, 0]},
  {id: 25, from: 56.9, to: 61.9, cam: [1.0, 0, 0, 0, 1.06, 0, -20, 0], kicks: [60]},
  {id: 26, from: 61.9, to: 63.8, cam: [1.0, 0, 0, 0, 1.05, 0, 0, 0], kicks: [0]},
  {id: 27, from: 63.8, to: 66.0, cam: [1.0, 0, 0, 0, 1.04, 0, 0, 0]},
];
