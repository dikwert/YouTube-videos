// 1950s roadside diner, golden-hour street, aerial and photo-wall backgrounds.
// All drawn in a 1080 x 1920 space.
import React from 'react';
import {INK, Figure, pose} from './rig';

const W = 1080;
const H = 1920;
const HORIZON = 1130;
const VX = W / 2;

// Floor tiles in true one-point perspective: screen x = VX + 160*X/z, screen y = HORIZON + 790/z.
function floorTiles() {
  const F = 160;
  const C = 790;
  const quads: React.ReactNode[] = [];
  let k = 0;
  for (let zi = 1; zi < 22; zi++) {
    const z0 = 1 + (zi - 1) * 0.6 + Math.pow(zi, 1.6) * 0.04;
    const z1 = 1 + zi * 0.6 + Math.pow(zi + 1, 1.6) * 0.04;
    const y0 = HORIZON + C / z0;
    const y1 = HORIZON + C / z1;
    if (y0 > H + 4) continue;
    for (let c = -10; c <= 10; c++) {
      const xa = VX + (F * c) / z0;
      const xb = VX + (F * (c + 1)) / z0;
      const xc = VX + (F * c) / z1;
      const xd = VX + (F * (c + 1)) / z1;
      if ((c + zi) % 2 !== 0) continue;
      quads.push(<polygon key={k++} points={`${xa},${y0} ${xb},${y0} ${xd},${y1} ${xc},${y1}`} fill="#c94a3a" />);
    }
  }
  return quads;
}
const FLOOR = floorTiles();

export function Interior({frame = 0, dim = 0}: {frame?: number; dim?: number}) {
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7e3bf" />
          <stop offset="1" stopColor="#e7c28f" />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc47c" />
          <stop offset="0.6" stopColor="#f29d7a" />
          <stop offset="1" stopColor="#8a6f8a" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff7fb8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff7fb8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={W} height={HORIZON} fill="url(#wall)" />
      {/* wainscot */}
      <rect x={0} y={960} width={W} height={HORIZON - 960} fill="#8c3b2e" />
      <rect x={0} y={958} width={W} height={6} fill={INK} />
      {/* windows showing the golden street */}
      {[[92, 250], [628, 250]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width={360} height={390} fill="url(#sky)" stroke={INK} strokeWidth={12} />
          <rect x={x + 20} y={y + 300} width={320} height={70} fill="#5b4a5c" />
          <rect x={x + 40} y={y + 170} width={70} height={130} fill="#6e5a70" />
          <rect x={x + 150} y={y + 140} width={90} height={160} fill="#5b4a5c" />
          <rect x={x + 250} y={y + 190} width={60} height={110} fill="#6e5a70" />
          <circle cx={x + 180} cy={y + 110} r={40} fill="#fff0b8" opacity={0.9} />
          <line x1={x + 180} y1={y} x2={x + 180} y2={y + 390} stroke={INK} strokeWidth={10} />
          <line x1={x} y1={y + 195} x2={x + 360} y2={y + 195} stroke={INK} strokeWidth={10} />
        </g>
      ))}
      {/* neon sign glow */}
      <circle cx={VX} cy={150} r={320} fill="url(#glow)" />
      {/* door on the left wall */}
      <rect x={34} y={600} width={200} height={470} fill="#6b3d2a" stroke={INK} strokeWidth={10} />
      <rect x={54} y={620} width={160} height={260} fill="#b7e0f0" stroke={INK} strokeWidth={8} />
      <rect x={60} y={900} width={150} height={150} fill="#4a2a1e" />
      <circle cx={210} cy={820} r={9} fill="#f5c542" />
      {/* jukebox on the right wall */}
      <rect x={880} y={700} width={150} height={240} rx={22} fill="#2fb7a8" stroke={INK} strokeWidth={8} />
      <rect x={896} y={722} width={118} height={80} rx={10} fill="#ffd9a0" stroke={INK} strokeWidth={6} />
      <circle cx={955} cy={850} r={22} fill="#ff4fa0" stroke={INK} strokeWidth={5} />
      {/* framed photos */}
      <rect x={420} y={420} width={170} height={130} fill="#f7f0de" stroke={INK} strokeWidth={8} />
            {/* checkered floor */}
      <rect x={0} y={HORIZON} width={W} height={H - HORIZON} fill="#f2e6d2" />
      <g>{FLOOR}</g>
      {/* chrome counter */}
      <rect x={0} y={1080} width={W} height={44} fill="#d9dde6" stroke={INK} strokeWidth={8} />
      <rect x={0} y={1124} width={W} height={60} fill="#c8453a" stroke={INK} strokeWidth={8} />
      {/* pie case */}
      <rect x={740} y={960} width={220} height={120} fill="#bfe7ff" opacity={0.55} stroke={INK} strokeWidth={8} />
      <ellipse cx={850} cy={1000} rx={60} ry={14} fill="#e0b070" stroke={INK} strokeWidth={6} />
      {/* ceiling fan hint */}
      <line x1={VX} y1={0} x2={VX} y2={60} stroke={INK} strokeWidth={8} />
      <ellipse cx={VX} cy={70} rx={180} ry={10} fill={INK} opacity={0.4} />
      {dim > 0 && <rect x={0} y={0} width={W} height={H} fill="#000" opacity={dim} />}
      {frame < 0 && null}
    </svg>
  );
}

export function Street({frame = 0}: {frame?: number}) {
  // Golden-hour street with the diner front. Cars drift along the road.
  const cars = [0, 1, 2].map((i) => ({x: ((frame * (4 + i * 2) + i * 380) % 1400) - 200, y: 1500 + i * 80, c: ['#d7262e', '#2b8cd6', '#f5c542'][i]}));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc47c" />
          <stop offset="0.55" stopColor="#f29d7a" />
          <stop offset="1" stopColor="#8a6f8a" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#gsky)" />
      <circle cx={760} cy={520} r={150} fill="#ffe3a6" opacity={0.9} />
      {/* far town */}
      {[[0, 300, 170, 560], [150, 360, 140, 500], [300, 280, 190, 600], [520, 340, 150, 540], [760, 300, 160, 580], [900, 380, 200, 500]].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={i % 2 ? '#7d6585' : '#8c7392'} stroke={INK} strokeWidth={6} />
      ))}
      {/* the diner */}
      <rect x={250} y={820} width={580} height={470} fill="#f7e3bf" stroke={INK} strokeWidth={10} />
      <rect x={250} y={1200} width={580} height={90} fill="#c8453a" stroke={INK} strokeWidth={8} />
      <rect x={290} y={880} width={230} height={230} fill="#b7e0f0" stroke={INK} strokeWidth={8} />
      <rect x={560} y={880} width={230} height={230} fill="#b7e0f0" stroke={INK} strokeWidth={8} />
      <rect x={250} y={760} width={580} height={70} fill="#2b2f63" stroke={INK} strokeWidth={8} />
      <text x={540} y={815} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={60} fill="#ff4fa0" stroke="#fff3f8" strokeWidth={3} paintOrder="stroke">ROSIE'S</text>
      {/* road and sidewalk */}
      <rect x={0} y={1290} width={W} height={630} fill="#8f6a7a" />
      <rect x={0} y={1290} width={W} height={60} fill="#c9b5a8" stroke={INK} strokeWidth={6} />
      {cars.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={c.y} width={230} height={70} rx={20} fill={c.c} stroke={INK} strokeWidth={6} />
          <circle cx={c.x + 50} cy={c.y + 72} r={18} fill="#222" stroke={INK} strokeWidth={5} />
          <circle cx={c.x + 180} cy={c.y + 72} r={18} fill="#222" stroke={INK} strokeWidth={5} />
        </g>
      ))}
    </svg>
  );
}

export function Aerial({frame = 0}: {frame?: number}) {
  const blocks: React.ReactNode[] = [];
  const cols = ['#f0b85a', '#f08a7a', '#9ed3c4', '#c7a6e0', '#f5e0a0', '#8fb6ea'];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 4; c++) {
      if (r === 2 && c === 1) continue;
      blocks.push(<rect key={`${r}${c}`} x={40 + c * 260} y={60 + r * 300} width={220} height={250} fill={cols[(r * 4 + c) % cols.length]} stroke={INK} strokeWidth={8} />);
    }
  }
  const cars = [0, 1, 2, 3].map((i) => ({x: ((frame * (6 + i) + i * 260) % 1300) - 120, y: 780 + i * 32 * 0, c: ['#d7262e', '#2b8cd6', '#f5c542', '#fff'][i]}));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={0} width={W} height={H} fill="#a7845c" />
      {blocks}
      {/* streets */}
      <rect x={0} y={592} width={W} height={60} fill="#5a4a5c" />
      {/* diner roof with sign, in the middle of the frame */}
      <rect x={300} y={620} width={480} height={220} fill="#f7e3bf" stroke={INK} strokeWidth={10} />
      <rect x={300} y={600} width={480} height={36} fill="#c8453a" stroke={INK} strokeWidth={8} />
      <text x={540} y={738} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={64} fill="#ff4fa0" stroke="#fff3f8" strokeWidth={4} paintOrder="stroke">ROSIE'S</text>
      {cars.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={650 + i * 300 + 160} width={130} height={56} rx={14} fill={c.c} stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <rect x={0} y={1460} width={W} height={60} fill="#5a4a5c" />
    </svg>
  );
}

export function PhotoWall({frame = 0}: {frame?: number}) {
  // Six framed photos, Gus getting older going left to right by hair colour and posture.
  const pics = [
    {x: 90, y: 330, grey: '#f2f2f2', scale: 0.18, age: 'old'},
    {x: 390, y: 330, grey: '#c7ccd4', scale: 0.2, age: 'mid'},
    {x: 690, y: 330, grey: '#8a8f99', scale: 0.22, age: 'young'},
    {x: 90, y: 760, grey: '#6d7280', scale: 0.24, age: 'young2'},
    {x: 390, y: 760, grey: '#4a4f5c', scale: 0.26, age: 'youth'},
    {x: 690, y: 760, grey: '#2e3340', scale: 0.28, age: 'kid'},
  ];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={0} width={W} height={H} fill="#f0dab2" />
      <rect x={0} y={1040} width={W} height={880} fill="#8c3b2e" />
      {pics.map((p, i) => (
        <g key={i}>
          <rect x={p.x} y={p.y} width={300} height={360} fill="#f7f0de" stroke={INK} strokeWidth={12} />
          <rect x={p.x + 18} y={p.y + 18} width={264} height={324} fill="#ffe2a8" stroke={INK} strokeWidth={6} />
          <g transform={`translate(${p.x + 150} ${p.y + 40}) scale(${p.scale * 1.7})`}>
            <g transform="translate(-300 0)">
              <Figure who="gus" pose={pose({hy: 0, lUA: -20, rUA: 20, lFA: -30, rFA: 30, eyes: 'open', mouth: 'smile', lean: i % 2 ? -2 : 2})} />
            </g>
          </g>
        </g>
      ))}
      {frame < -1 && null}
    </svg>
  );
}
