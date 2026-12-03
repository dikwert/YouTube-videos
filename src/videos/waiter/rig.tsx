// Bean-head cartoon rig: stick limbs, plum ink outline, keyframed poses.
// Local design space 600 x 1000, soles at y = 975.
import React from 'react';

export const INK = '#241726';
export const SKIN = '#f4c49c';

export type Pose = {
  lean: number; // deg, rotates upper body about the hips
  hx: number; hy: number; tilt: number; // head offset and tilt
  lUA: number; lFA: number; rUA: number; rFA: number; // arms, deg from straight down (+ = screen right)
  lUL: number; lLL: number; rUL: number; rLL: number; // legs
  eyes: Eyes;
  mouth: Mouth;
  brow: number; // deg, brow tilt (+ = angry/worried depending on eyes)
  sy: number; // vertical squash of the whole figure (1 = normal)
};

export type Eyes = 'open' | 'wide' | 'closed' | 'happy' | 'squint' | 'dizzy' | 'sad' | 'shut';
export type Mouth = 'smile' | 'grin' | 'open' | 'O' | 'flat' | 'wail' | 'sneeze' | 'tiny';

export const REST: Pose = {
  lean: 0, hx: 0, hy: 0, tilt: 0,
  lUA: -12, lFA: -18, rUA: 12, rFA: 18,
  lUL: -3, lLL: 0, rUL: 3, rLL: 0,
  eyes: 'open', mouth: 'smile', brow: 0, sy: 1,
};

export const pose = (p: Partial<Pose>): Pose => ({...REST, ...p});

export type Track = [number, Partial<Pose>][];

const NUM: (keyof Pose)[] = ['lean', 'hx', 'hy', 'tilt', 'lUA', 'lFA', 'rUA', 'rFA', 'lUL', 'lLL', 'rUL', 'rLL', 'brow', 'sy'];

const smooth = (t: number) => t * t * (3 - 2 * t);

// Pose at local frame f: numbers ease between keys, eyes/mouth switch at each key.
export function poseAt(track: Track, f: number): Pose {
  let prev: [number, Partial<Pose>] = [0, {}];
  let next: [number, Partial<Pose>] | null = null;
  const merged: Partial<Pose> = {};
  // Resolve discrete fields: last key <= f that sets them.
  for (const [kf, p] of track) {
    if (kf <= f) {
      if (p.eyes !== undefined) merged.eyes = p.eyes;
      if (p.mouth !== undefined) merged.mouth = p.mouth;
    }
  }
  for (let i = 0; i < track.length; i++) {
    if (track[i][0] <= f) prev = track[i];
    else { next = track[i]; break; }
  }
  const base = {...REST};
  // Continuous fields: interpolate prev -> next with ease; before the first key use REST.
  const out: Pose = {...base, ...merged} as Pose;
  for (const k of NUM) {
    const pv = (prev[1] as any)[k];
    const hasPrev = pv !== undefined;
    if (!next) {
      if (hasPrev) (out as any)[k] = pv;
      continue;
    }
    const nv = (next[1] as any)[k];
    if (nv === undefined) {
      if (hasPrev) (out as any)[k] = pv;
      continue;
    }
    const a = hasPrev ? pv : (out as any)[k];
    const span = next[0] - prev[0];
    const t = span > 0 ? smooth(Math.min(1, Math.max(0, (f - prev[0]) / span))) : 1;
    (out as any)[k] = a + (nv - a) * t;
  }
  return out;
}

const rad = (d: number) => (d * Math.PI) / 180;
const seg = (x: number, y: number, a: number, L: number): [number, number] => [
  x + Math.sin(rad(a)) * L,
  y + Math.cos(rad(a)) * L,
];

export type Who = 'gus' | 'barry' | 'rosie' | 'mayor' | 'crowd';

type Look = {
  skin: string;
  shirt: string;
  sleeve: string;
  trousers: string;
  shoe: string;
  hair: string;
};

const LOOKS: Record<Who, Look> = {
  gus: {skin: '#f2c49a', shirt: '#fbf8f1', sleeve: '#fbf8f1', trousers: '#222a3a', shoe: '#17141c', hair: '#a7adb8'},
  barry: {skin: '#f3b98a', shirt: '#ffb13b', sleeve: '#ffb13b', trousers: '#c8a26c', shoe: '#6d4a2a', hair: '#d9642b'},
  rosie: {skin: '#f2c49a', shirt: '#ff7fb8', sleeve: '#ff7fb8', trousers: '#ff7fb8', shoe: '#2b1a1a', hair: '#c2412d'},
  mayor: {skin: '#f0bf96', shirt: '#2d3163', sleeve: '#2d3163', trousers: '#262a52', shoe: '#101014', hair: '#c9c9c9'},
  crowd: {skin: '#f0bf96', shirt: '#6aa3d9', sleeve: '#6aa3d9', trousers: '#3b3f5c', shoe: '#222', hair: '#5a3b2a'},
};

export function lookFor(who: Who, seed = 0): Look {
  if (who !== 'crowd') return LOOKS[who];
  const shirts = ['#6aa3d9', '#7bc67e', '#e0586c', '#f5c542', '#9a7bd6', '#4fb8b0', '#f08a4b', '#8fd3f4', '#c97ec0', '#a8d86b', '#e5e0c8'];
  const hairs = ['#5a3b2a', '#1f1a1a', '#e0b060', '#9b5a2c', '#3b2d4a', '#b0b5bd', '#c65a2c'];
  const skins = ['#f2c49a', '#e0a878', '#c98a5e', '#f7d6b5', '#8f5e3e'];
  const trousers = ['#3b3f5c', '#55613f', '#6b4a3a', '#2f4a6b', '#5f3f63'];
  return {
    skin: skins[seed % skins.length],
    shirt: shirts[seed % shirts.length],
    sleeve: shirts[seed % shirts.length],
    trousers: trousers[(seed * 3) % trousers.length],
    shoe: '#222',
    hair: hairs[(seed * 5) % hairs.length],
  };
}

function Face({p, x0 = 300, y0 = 226}: {p: Pose; x0?: number; y0?: number}) {
  const ex = 40;
  const eyeY = y0 + 2;
  const e = p.eyes;
  const eye = (cx: number, side: number) => {
    switch (e) {
      case 'wide':
        return (<g key={cx}><ellipse cx={cx} cy={eyeY} rx={17} ry={22} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={cx} cy={eyeY + 3} r={8} fill={INK} /></g>);
      case 'closed':
        return <path key={cx} d={`M${cx - 15},${eyeY} Q${cx},${eyeY + 10} ${cx + 15},${eyeY}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
      case 'shut':
        return <path key={cx} d={`M${cx - 14},${eyeY - 2} L${cx + 14},${eyeY - 2}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      case 'happy':
        return <path key={cx} d={`M${cx - 15},${eyeY + 6} Q${cx},${eyeY - 12} ${cx + 15},${eyeY + 6}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
      case 'squint':
        return <path key={cx} d={`M${cx - 14},${eyeY} L${cx + 14},${eyeY + 4}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      case 'dizzy':
        return <g key={cx}><circle cx={cx} cy={eyeY} r={13} fill="#fff" stroke={INK} strokeWidth={5} /><path d={`M${cx},${eyeY} m-6,0 a6,6 0 1,1 12,0 a9,9 0 1,1 -18,0`} stroke={INK} strokeWidth={3} fill="none" /></g>;
      case 'sad':
        return <g key={cx}><ellipse cx={cx} cy={eyeY} rx={12} ry={15} fill={INK} /><circle cx={cx + 3 * side} cy={eyeY - 5} r={3} fill="#fff" /></g>;
      default:
        return <circle key={cx} cx={cx} cy={eyeY} r={12} fill={INK} />;
    }
  };
  const bt = p.brow * side0(p);
  const brow = (cx: number, side: number) => (
    <line key={'b' + cx} x1={cx - 22} y1={eyeY - 40 - bt * side} x2={cx + 22} y2={eyeY - 40 + bt * side} stroke={INK} strokeWidth={8} strokeLinecap="round" />
  );
  const m = p.mouth;
  let mouth: React.ReactNode;
  switch (m) {
    case 'grin':
      mouth = <path d={`M${x0 - 46},${y0 + 52} Q${x0},${y0 + 110} ${x0 + 46},${y0 + 52} Z`} fill="#7a1e2c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      break;
    case 'open':
      mouth = <ellipse cx={x0} cy={y0 + 60} rx={20} ry={24} fill="#7a1e2c" stroke={INK} strokeWidth={6} />;
      break;
    case 'O':
      mouth = <ellipse cx={x0} cy={y0 + 62} rx={28} ry={34} fill="#7a1e2c" stroke={INK} strokeWidth={6} />;
      break;
    case 'flat':
      mouth = <path d={`M${x0 - 30},${y0 + 60} L${x0 + 30},${y0 + 60}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      break;
    case 'wail':
      mouth = <path d={`M${x0 - 30},${y0 + 74} Q${x0},${y0 + 40} ${x0 + 30},${y0 + 74}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
      break;
    case 'sneeze':
      mouth = <ellipse cx={x0} cy={y0 + 58} rx={30} ry={36} fill="#7a1e2c" stroke={INK} strokeWidth={6} />;
      break;
    case 'tiny':
      mouth = <path d={`M${x0 - 14},${y0 + 58} Q${x0},${y0 + 68} ${x0 + 14},${y0 + 58}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
      break;
    default:
      mouth = <path d={`M${x0 - 36},${y0 + 52} Q${x0},${y0 + 84} ${x0 + 36},${y0 + 52}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  }
  return (
    <g>
      {eye(x0 - ex, -1)}
      {eye(x0 + ex, 1)}
      {brow(x0 - ex, -1)}
      {brow(x0 + ex, 1)}
      <circle cx={x0 - 64} cy={y0 + 44} r={0} fill="none" />
      {mouth}
    </g>
  );
}
const side0 = (p: Pose) => (p.eyes === 'sad' ? -1 : 1);

// A stroked limb with plum outline.
function Limb({a, b, w, color}: {a: [number, number]; b: [number, number]; w: number; color: string}) {
  const d = `M${a[0]},${a[1]} L${b[0]},${b[1]}`;
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={w + 12} strokeLinecap="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />
    </g>
  );
}

export function Figure({who, pose: p, seed = 0, flipX = false, extra}: {who: Who; pose: Pose; seed?: number; flipX?: boolean; extra?: React.ReactNode}) {
  const L = lookFor(who, seed);
  const sy = p.sy;
  // Joints
  const shL: [number, number] = [248, 352];
  const shR: [number, number] = [352, 352];
  const hipL: [number, number] = [276, 566];
  const hipR: [number, number] = [324, 566];
  const elL = seg(shL[0], shL[1], p.lUA, 132);
  const hdL = seg(elL[0], elL[1], p.lFA, 124);
  const elR = seg(shR[0], shR[1], p.rUA, 132);
  const hdR = seg(elR[0], elR[1], p.rFA, 124);
  const knL = seg(hipL[0], hipL[1], p.lUL, 214);
  const ftL = seg(knL[0], knL[1], p.lLL, 200);
  const knR = seg(hipR[0], hipR[1], p.rUL, 214);
  const ftR = seg(knR[0], knR[1], p.rLL, 200);

  const isBarry = who === 'barry';
  const isGus = who === 'gus';
  const isMayor = who === 'mayor';
  const isRosie = who === 'rosie';
  const bulk = isBarry ? 1.12 : 1;
  const torso = isBarry
    ? 'M212,350 Q300,318 388,350 Q400,470 382,566 L218,566 Q200,470 212,350 Z'
    : 'M236,346 Q300,330 364,346 L354,566 L246,566 Z';

  return (
    <g transform={`${flipX ? 'translate(600 0) scale(-1 1) ' : ''}translate(0 ${(975 * (1 - sy))}) scale(1 ${sy})`}>
      {/* legs */}
      <Limb a={hipL} b={knL} w={isBarry ? 60 : 46} color={isBarry ? L.trousers : L.trousers} />
      <Limb a={knL} b={ftL} w={isBarry ? 42 : 40} color={isBarry ? L.skin : L.trousers} />
      <Limb a={hipR} b={knR} w={isBarry ? 60 : 46} color={isBarry ? L.trousers : L.trousers} />
      <Limb a={knR} b={ftR} w={isBarry ? 42 : 40} color={isBarry ? L.skin : L.trousers} />
      {/* shoes */}
      <g>
        <ellipse cx={ftL[0] + 12} cy={ftL[1] + 8} rx={isMayor ? 34 : 36} ry={18} fill={L.shoe} stroke={INK} strokeWidth={6} />
        <ellipse cx={ftR[0] + 12} cy={ftR[1] + 8} rx={isMayor ? 34 : 36} ry={18} fill={L.shoe} stroke={INK} strokeWidth={6} />
        {isBarry && (
          // Barry's untied shoelace trailing on the floor
          <path d={`M${ftL[0] + 20},${ftL[1] + 16} q 12,10 2,22 q -8,8 -14,2`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        )}
      </g>
      {/* upper body, leaning */}
      <g transform={`rotate(${p.lean} 300 566)`}>
        {/* far arm behind torso */}
        <Limb a={shR} b={elR} w={isBarry ? 42 : 34} color={L.sleeve} />
        <Limb a={elR} b={hdR} w={isBarry ? 36 : 30} color={L.sleeve} />
        <circle cx={hdR[0]} cy={hdR[1]} r={isBarry ? 22 : 18} fill={L.skin} stroke={INK} strokeWidth={6} />
        {/* torso */}
        <path d={torso} fill={L.shirt} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {isGus && (
          <g>
            <path d="M246,384 L268,572 L300,508 L332,572 L354,384 L300,414 Z" fill="#1d1d24" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M300,374 L278,358 L278,392 Z M300,374 L322,358 L322,392 Z" fill="#b3202a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M262,476 L338,476 L352,684 L248,684 Z" fill="#fbfaf6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>
        )}
        {isBarry && (
          <g>
            <circle cx={250} cy={400} r={20} fill="#2fb7a8" stroke={INK} strokeWidth={5} />
            <circle cx={320} cy={440} r={18} fill="#ff5f7a" stroke={INK} strokeWidth={5} />
            <circle cx={278} cy={500} r={22} fill="#2fb7a8" stroke={INK} strokeWidth={5} />
            <circle cx={346} cy={512} r={16} fill="#ff5f7a" stroke={INK} strokeWidth={5} />
            <circle cx={300} cy={380} r={16} fill="#ff5f7a" stroke={INK} strokeWidth={5} />
          </g>
        )}
        {isRosie && (
          <path d="M252,392 L300,420 L348,392 L352,566 L248,566 Z" fill="#ffffff" stroke={INK} strokeWidth={4} opacity={0.0} />
        )}
        {isMayor && (
          <g>
            <path d="M290,352 L330,352 L352,566 L248,566 Z" fill={L.shirt} stroke={INK} strokeWidth={4} opacity={0} />
            <path d="M270,356 L346,548" stroke="#2f7bd6" strokeWidth={22} />
            <path d="M270,356 L346,548" stroke="#f5c542" strokeWidth={6} />
          </g>
        )}
        {/* near arm in front */}
        <Limb a={shL} b={elL} w={isBarry ? 42 : 34} color={L.sleeve} />
        <Limb a={elL} b={hdL} w={isBarry ? 36 : 30} color={L.sleeve} />
        <circle cx={hdL[0]} cy={hdL[1]} r={isBarry ? 22 : 18} fill={L.skin} stroke={INK} strokeWidth={6} />
        {/* head */}
        <g transform={`translate(${p.hx} ${p.hy}) rotate(${p.tilt} 300 330)`}>
          {isRosie && (
            <g>
              {[[222, 170], [262, 130], [312, 118], [360, 132], [390, 176], [208, 230], [392, 236]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={34} fill={L.hair} stroke={INK} strokeWidth={6} />
              ))}
            </g>
          )}
          <path
            d="M300,118 C362,118 392,168 392,226 C392,284 360,334 300,336 C240,334 208,284 208,226 C208,168 238,118 300,118 Z"
            fill={L.skin}
            stroke={INK}
            strokeWidth={9}
          />
          {isGus && (
            <g>
              <path d="M210,214 Q212,118 300,116 Q388,118 390,214 Q368,164 300,156 Q238,164 210,214 Z" fill={L.hair} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              <path d="M268,262 Q284,250 300,262 Q316,250 332,262 Q316,272 300,266 Q284,272 268,262 Z" fill="#6d7280" stroke={INK} strokeWidth={5} />
            </g>
          )}
          {isBarry && (
            <g fill={L.hair} stroke={INK} strokeWidth={7} strokeLinejoin="round">
              <path d="M212,196 L196,150 L228,162 L226,122 L256,140 L272,104 L296,124 L326,100 L332,132 L362,118 L360,150 L394,160 L380,196 Q300,160 212,196 Z" />
            </g>
          )}
          {isMayor && (
            <g>
              <rect x={226} y={70} width={148} height={86} fill="#111" stroke={INK} strokeWidth={7} rx={8} />
              <rect x={198} y={148} width={204} height={22} fill="#111" stroke={INK} strokeWidth={7} rx={10} />
              <rect x={226} y={128} width={148} height={12} fill="#c43a2f" />
            </g>
          )}
          {!isGus && !isMayor && !isRosie && !isBarry && (
            <path d="M212,200 Q214,126 300,124 Q386,126 388,200 Q360,160 300,156 Q240,160 212,200 Z" fill={L.hair} stroke={INK} strokeWidth={6} />
          )}
          <Face p={p} />
        </g>
      </g>
      {extra}
    </g>
  );
}
