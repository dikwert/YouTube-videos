import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Alien, Astronaut, Box, Glorp, Kevin} from './characters';

const INK = '#241726';
const W = 1080;
const H = 1920;
const ease = (t: number, a: number, b: number, from: number, to: number) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x * (3 - 2 * x)});

// local seconds inside a scene
const useSec = () => useCurrentFrame() / 30;

// camera: slow push-in on a pivot
const Cam: React.FC<{s0: number; s1: number; dur: number; cx?: number; cy?: number; children: React.ReactNode}> = ({
  s0, s1, dur, cx = W / 2, cy = H / 2, children,
}) => {
  const t = useSec();
  const s = s0 + (s1 - s0) * Math.min(1, t / dur);
  return <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>;
};

const Sky: React.FC<{top: string; bottom: string}> = ({top, bottom}) => (
  <>
    <defs>
      <linearGradient id={`g${top}${bottom}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#g${top}${bottom})`} />
  </>
);

const Stars: React.FC<{n: number; seed?: number}> = ({n, seed = 1}) => {
  const t = useSec();
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const x = ((i * 9301 + seed * 49297) % 1000) / 1000 * W;
        const y = ((i * 7919 + seed * 233) % 1000) / 1000 * (H * 0.6);
        const tw = 0.5 + 0.5 * Math.sin(t * 3 + i);
        return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.6 * tw} />;
      })}
    </>
  );
};

const Car: React.FC<{x: number; y: number; s?: number; wheelsSpin?: number; rot?: number}> = ({x, y, s = 1, wheelsSpin = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <rect x={-260} y={-170} width={520} height={130} rx={40} fill="#f2c230" stroke={INK} strokeWidth={8} />
    <path d="M -170 -170 Q -120 -270 40 -270 Q 120 -270 170 -170 Z" fill="#f7d96a" stroke={INK} strokeWidth={8} />
    <path d="M -140 -180 Q -100 -250 30 -250 L 30 -180 Z" fill="#9fd3f0" stroke={INK} strokeWidth={5} />
    <path d="M 50 -180 L 50 -250 Q 110 -250 140 -180 Z" fill="#9fd3f0" stroke={INK} strokeWidth={5} />
    {/* pizza sign on roof */}
    <path d="M -40 -270 L 0 -345 L 40 -270 Z" fill="#ffd60a" stroke={INK} strokeWidth={6} />
    <rect x={-240} y={-40} width={70} height={18} fill="#ffe27a" stroke={INK} strokeWidth={4} />
    <circle cx={-150} cy={-30} r={60} fill="#222" stroke={INK} strokeWidth={6} transform={`rotate(${wheelsSpin})`} />
    <circle cx={-150} cy={-30} r={22} fill="#999" />
    <circle cx={150} cy={-30} r={60} fill="#222" stroke={INK} strokeWidth={6} transform={`rotate(${wheelsSpin})`} />
    <circle cx={150} cy={-30} r={22} fill="#999" />
    <rect x={250} y={-120} width={14} height={30} fill="#ffe27a" stroke={INK} strokeWidth={3} />
  </g>
);

const Houses: React.FC<{y: number; color: string; n?: number}> = ({y, color, n = 7}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const hh = 180 + ((i * 53) % 120);
      return (
        <g key={i}>
          <rect x={i * 160 - 40} y={y - hh} width={150} height={hh} fill={color} stroke={INK} strokeWidth={6} />
          <path d={`M ${i * 160 - 50} ${y - hh} L ${i * 160 + 35} ${y - hh - 70} L ${i * 160 + 120} ${y - hh}`} fill="#7a3b2e" stroke={INK} strokeWidth={6} />
          {[0, 1].map((r) => [0, 1].map((c) => (
            <rect key={`${r}${c}`} x={i * 160 - 20 + c * 70} y={y - hh + 30 + r * 60} width={34} height={36} fill="#ffe7a0" stroke={INK} strokeWidth={3} />
          )))}
        </g>
      );
    })}
  </>
);

// ---------- 1. HOOK 0-4.1s: purple doorstep, push-in on Kevin ----------
export const SceneHook: React.FC = () => {
  const t = useSec();
  const s = ease(t, 0, 4.1, 1.1, 2.1);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#6a2fb0" bottom="#c46bd6" />
        <Stars n={40} seed={3} />
        {/* 400 eyes staring from the dark */}
        {Array.from({length: 40}).map((_, i) => (
          <Alien key={i} x={(i * 97) % W} y={120 + ((i * 53) % 260)} s={0.7 + (i % 4) * 0.12} seed={i + 1} />
        ))}
        <Cam s0={s} s1={s} dur={1} cx={540} cy={1000}>
          <rect x={-200} y={1480} width={W + 400} height={500} fill="#4b1d6e" stroke={INK} strokeWidth={6} />
          <Kevin x={540} y={1500} s={1.15} mouth="closed" eyes="tired" arms="box" />
        </Cam>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 2. Night street, neon pizza shop ----------
export const SceneStreet: React.FC = () => {
  const t = useSec();
  const x = ease(t, 0, 4, 900, 520);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#1b1f4a" bottom="#e0834a" />
        <Stars n={30} seed={5} />
        <Houses y={1300} color="#c98b5a" n={7} />
        <rect x={-200} y={1300} width={W + 400} height={700} fill="#4a3f55" stroke={INK} strokeWidth={6} />
        {/* pizza shop with neon */}
        <rect x={60} y={900} width={380} height={400} fill="#8c3b3b" stroke={INK} strokeWidth={8} />
        <rect x={100} y={960} width={300} height={90} rx={12} fill="#ff2e63" stroke={INK} strokeWidth={5} />
        <circle cx={250} cy={1005} r={26} fill="#ffd60a" stroke={INK} strokeWidth={4} />
        <path d="M 250 990 L 268 1020 L 232 1020 Z" fill="#fff" />
        <rect x={130} y={1080} width={240} height={150} fill="#ffe7a0" stroke={INK} strokeWidth={6} />
        <Kevin x={x} y={1500} s={1.1} mouth="closed" eyes="open" arms="box" />
        <Cam s0={1} s1={1.08} dur={5}>
          <rect x={560} y={1420} width={260} height={30} fill="#3a3044" />
        </Cam>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 3. Phone order 9.1-11.1 ; GPS 11.1-14.2 ----------
const Phone: React.FC = () => (
  <g>
    <rect x={240} y={560} width={600} height={1000} rx={60} fill="#1a1a22" stroke={INK} strokeWidth={10} />
    <rect x={280} y={640} width={520} height={840} rx={20} fill="#f7f4ec" />
    <rect x={300} y={680} width={480} height={120} rx={16} fill="#d7282f" />
    <text x={330} y={760} fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={48} fill="#fff">New Order</text>
    <rect x={300} y={840} width={480} height={190} rx={16} fill="#fff" stroke="#c9c2b5" strokeWidth={4} />
    <text x={330} y={915} fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={44} fill="#241726">1 Large Pepperoni</text>
    <text x={330} y={980} fontFamily="DejaVu Sans, sans-serif" fontSize={40} fill="#555">Address: ZORB-7</text>
    <circle cx={540} cy={1140} r={60} fill="#5ccf5a" stroke={INK} strokeWidth={6} />
  </g>
);

export const ScenePhone: React.FC = () => {
  const t = useSec();
  const z = ease(t, 0, 2, 0.6, 1);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#2b2d5e" bottom="#c9739a" />
        <Houses y={1000} color="#e0b07a" n={6} />
        <Cam s0={z} s1={z * 1.05} dur={2} cx={540} cy={1060}>
          <g transform="translate(0 40)"><Phone /></g>
        </Cam>
      </svg>
    </AbsoluteFill>
  );
};

export const SceneGPS: React.FC = () => {
  const t = useSec();
  const laugh = Math.sin(t * 30) * 4 * (t > 2.5 ? 1 : 0);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#2b2d5e" bottom="#c9739a" />
        <rect x={-200} y={1300} width={W + 400} height={700} fill="#4a3f55" stroke={INK} strokeWidth={6} />
        <Car x={540} y={1450} s={1.05} />
        <g transform={`translate(540 1100)`}>
          <rect x={-260} y={-160} width={520} height={260} rx={30} fill="#1d2233" stroke={INK} strokeWidth={8} />
          <rect x={-220} y={-120} width={440} height={180} rx={14} fill="#0f2f3f" />
          <text x={0} y={-60} textAnchor="middle" fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={38} fill="#7ff3ff">Continue straight</text>
          <text x={0} y={-10} textAnchor="middle" fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={40} fill="#ff2b2b">400,000,000 mi</text>
          <path d="M -40 40 L 0 20 L 40 40" stroke="#7ff3ff" strokeWidth={8} fill="none" />
        </g>
        <Kevin x={540} y={1470 + laugh} s={0} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 4. Car floats 14.2-17.4 ----------
export const SceneFloat: React.FC = () => {
  const t = useSec();
  const lift = ease(t, 1.2, 3.2, 0, -420);
  const wob = Math.sin(t * 9) * 4;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#3a7bd5" bottom="#ffc47c" />
        <Houses y={1400} color="#d9a06a" n={6} />
        <rect x={-200} y={1400} width={W + 400} height={600} fill="#55627a" stroke={INK} strokeWidth={6} />
        <Cam s0={1} s1={1.06} dur={3.2} cx={540} cy={1000}>
          <g transform={`translate(0 ${lift})`}>
            <Car x={540} y={1450} s={1.1} wheelsSpin={t * 720} rot={wob} />
          </g>
        </Cam>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 5. Beam pulls car up 17.4-19.1 ; interior buckle 19.1-21 ----------
export const SceneBeam: React.FC = () => {
  const t = useSec();
  const y = ease(t, 0, 1.7, 0, -1100);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#1d4a7a" bottom="#f2c98a" />
        <path d={`M 540 260 L 260 1900 L 820 1900 Z`} fill="#6dff8f" opacity={0.45} />
        <path d={`M 540 260 L 330 1900 L 750 1900 Z`} fill="#b8ffc8" opacity={0.5} />
        <ellipse cx={540} cy={220} rx={260} ry={60} fill="#9aa3b8" stroke={INK} strokeWidth={8} />
        <ellipse cx={540} cy={200} rx={120} ry={40} fill="#cfd6e4" stroke={INK} strokeWidth={5} />
        <Houses y={1850} color="#c98b5a" n={7} />
        {/* townspeople looking up */}
        {[[120, 1800], [300, 1820], [760, 1810], [930, 1790]].map(([x, yy], i) => (
          <g key={i}>
            <circle cx={x} cy={yy - 120} r={26} fill="#f2c9a0" stroke={INK} strokeWidth={4} />
            <rect x={x - 30} y={yy - 92} width={60} height={92} rx={18} fill={['#5d7cff', '#ff8a3d', '#4fbf7d', '#c04fd1'][i]} stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <Cam s0={1} s1={1.05} dur={3}>
          <g transform={`translate(0 ${y})`}>
            <Car x={540} y={1450} s={0.95} />
          </g>
        </Cam>
      </svg>
    </AbsoluteFill>
  );
};

export const SceneBuckle: React.FC = () => {
  const t = useSec();
  const buckleP = ease(t, 0.3, 1.4, 0, 1);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#1b1a2e" />
        <rect x={-200} y={-200} width={W + 400} height={H * 0.6} fill="#2e2c52" opacity={0.7} />
        <Stars n={30} seed={8} />
        <Cam s0={1} s1={1.07} dur={2}>
          {/* dashboard + window */}
          <rect x={80} y={300} width={920} height={720} rx={40} fill="#0d1a33" stroke={INK} strokeWidth={10} />
          <rect x={160} y={360} width={760} height={560} fill="#1f3d6b" />
          <Stars n={20} seed={9} />
          <rect x={0} y={1100} width={W} height={820} fill="#f2c230" stroke={INK} strokeWidth={8} />
          <path d="M -20 1100 Q 540 1040 1100 1100" fill="#ffe27a" stroke={INK} strokeWidth={6} />
          {/* pizza box on seat with belt */}
          <rect x={300} y={1040} width={480} height={110} rx={10} fill="#e8b36a" stroke={INK} strokeWidth={6} />
          <rect x={300} y={1040} width={480} height={26} fill="#d7282f" stroke={INK} strokeWidth={5} />
          <path d={`M 540 1040 L ${540 + 300 * buckleP} 1060`} stroke="#222" strokeWidth={20} />
          <Kevin x={540} y={1800} s={1.5} mouth="closed" eyes="open" arms="wheel" lean={0} />
        </Cam>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 6. Space 21-26 ----------
export const SceneSpace: React.FC = () => {
  const t = useSec();
  const carX = ease(t, 0, 5, -300, 1300);
  const honk = t > 3.4 && t < 4.6;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#05061a" bottom="#2a1a4a" />
        <Stars n={120} seed={11} />
        {/* Moon */}
        <circle cx={300} cy={900} r={260} fill="#c9c6d6" stroke={INK} strokeWidth={8} />
        {[[220, 820, 50], [360, 960, 70], [260, 1000, 35], [390, 840, 28]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#a8a5b8" stroke={INK} strokeWidth={4} />
        ))}
        {/* Earth glow */}
        <circle cx={1000} cy={1700} r={380} fill="#2e8fd6" opacity={0.6} />
        {/* satellite + astronaut */}
        <g transform="translate(780 520)">
          <rect x={-60} y={-30} width={120} height={60} fill="#9aa6b8" stroke={INK} strokeWidth={6} />
          <rect x={-200} y={-20} width={120} height={40} fill="#2a4fa3" stroke={INK} strokeWidth={5} />
          <rect x={80} y={-20} width={120} height={40} fill="#2a4fa3" stroke={INK} strokeWidth={5} />
        </g>
        <Astronaut x={820} y={650} s={1.2} />
        {/* car drifting past */}
        <Cam s0={1} s1={1.05} dur={5}>
          <g transform={`translate(${carX} 0)`}>
            <Car x={540} y={1400} s={0.8} rot={-4} />
          </g>
        </Cam>
        {honk && (
          <g>
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={760 + i * 36} cy={1220 - i * 20} r={22 + i * 6} fill="#fff" opacity={0.75} stroke={INK} strokeWidth={4} />
            ))}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 7. Landing on purple planet 26-29.5 ----------
export const SceneLanding: React.FC = () => {
  const t = useSec();
  const drop = ease(t, 0, 0.9, -500, 0);
  const shake = t > 0.9 && t < 1.2 ? Math.sin(t * 60) * 10 : 0;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#ff7ab6" bottom="#7a3bd1" />
        <circle cx={260} cy={460} r={150} fill="#ffd27a" stroke={INK} strokeWidth={6} />
        <circle cx={820} cy={380} r={100} fill="#ffb347" stroke={INK} strokeWidth={6} />
        {/* crystal trees */}
        {[[120, 1450], [300, 1420], [820, 1430], [960, 1470]].map(([x, y], i) => (
          <g key={i}>
            <path d={`M ${x} ${y} L ${x - 60} ${y - 260} L ${x} ${y - 340} L ${x + 60} ${y - 260} Z`} fill={['#7ff3ff', '#b58bff', '#ff9ad5', '#9bffd4'][i]} stroke={INK} strokeWidth={5} />
          </g>
        ))}
        {/* floating rocks */}
        <ellipse cx={680} cy={700} rx={60} ry={40} fill="#8e7aa8" stroke={INK} strokeWidth={5} />
        <ellipse cx={230} cy={820} rx={80} ry={50} fill="#8e7aa8" stroke={INK} strokeWidth={5} />
        <rect x={-200} y={1400} width={W + 400} height={600} fill="#5c2e8a" stroke={INK} strokeWidth={6} />
        <g transform={`translate(${shake} 0)`}>
          <Cam s0={1.1} s1={1.0} dur={3.5}>
            <g transform={`translate(0 ${drop})`}>
              <Car x={540} y={1500} s={0.9} />
            </g>
          </Cam>
        </g>
        <Stars n={20} seed={12} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 8. Giant door + bell 29.5-33.3 ----------
export const SceneDoor: React.FC = () => {
  const t = useSec();
  const walk = ease(t, 0, 3, 780, 520);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#ff7ab6" bottom="#7a3bd1" />
        <circle cx={260} cy={460} r={150} fill="#ffd27a" stroke={INK} strokeWidth={6} />
        <circle cx={540} cy={860} r={460} fill="#7b3f9e" stroke={INK} strokeWidth={10} />
        <circle cx={540} cy={860} r={380} fill="#4b1d6e" stroke={INK} strokeWidth={8} />
        <circle cx={540} cy={860} r={240} fill="#2c0f44" stroke={INK} strokeWidth={6} />
        <circle cx={800} cy={840} r={22} fill="#ffd60a" stroke={INK} strokeWidth={4} />
        <rect x={-200} y={1400} width={W + 400} height={600} fill="#5c2e8a" stroke={INK} strokeWidth={6} />
        <Cam s0={1} s1={1.1} dur={4} cx={540} cy={1100}>
          <Kevin x={walk} y={1500} s={1.1} mouth="closed" eyes="open" arms="box" />
        </Cam>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 9. Door opens, aliens 33.3-37 ----------
export const SceneReveal: React.FC = () => {
  const t = useSec();
  const pan = ease(t, 0, 3.7, 0, -200);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#ff7ab6" bottom="#7a3bd1" />
        <rect x={-200} y={1400} width={W + 400} height={600} fill="#5c2e8a" stroke={INK} strokeWidth={6} />
        <Cam s0={1} s1={1.08} dur={3.7}>
          <g transform={`translate(${pan} 0)`}>
            {Array.from({length: 18}).map((_, i) => (
              <Alien key={i} x={60 + i * 60} y={1250 + ((i * 37) % 120)} s={0.9 + (i % 3) * 0.15} seed={i + 40} open={i % 4 === 0} />
            ))}
          </g>
          <Glorp x={540} y={1010} s={1.3} />
          <Kevin x={200} y={1800} s={1.1} mouth="open" eyes="open" arms="down" />
        </Cam>
        {/* door panels */}
        <rect x={-100} y={300} width={300} height={1600} fill="#4b1d6e" stroke={INK} strokeWidth={8} transform={`translate(${-ease(t, 2, 3.3, 0, 260)} 0)`} />
        <rect x={880} y={300} width={300} height={1600} fill="#4b1d6e" stroke={INK} strokeWidth={8} transform={`translate(${ease(t, 2, 3.3, 0, 260)} 0)`} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 10. Pizza box, 8 slices, hungry faces 37-43 ----------
export const SceneHungry: React.FC = () => {
  const t = useSec();
  const steam = t > 1.2;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#7a3bd1" bottom="#c46bd6" />
        <rect x={-200} y={1300} width={W + 400} height={700} fill="#5c2e8a" stroke={INK} strokeWidth={6} />
        <g transform="translate(540 900)">
          <rect x={-300} y={-120} width={600} height={260} rx={10} fill="#e8b36a" stroke={INK} strokeWidth={8} />
          <rect x={-300} y={-120} width={600} height={50} fill="#d7282f" stroke={INK} strokeWidth={6} />
          {Array.from({length: 8}).map((_, i) => {
            const x = -270 + (i % 4) * 150;
            const y = i < 4 ? -60 : 30;
            return <path key={i} d={`M ${x} ${y} L ${x + 120} ${y} L ${x + 60} ${y + 110} Z`} fill="#ffd060" stroke={INK} strokeWidth={5} />;
          })}
          {steam && [0, 1, 2].map((i) => (
            <path key={i} d={`M ${-120 + i * 120} -140 q 20 -40 0 -80 q -20 -40 0 -80`} fill="none" stroke="#fff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
          ))}
        </g>
        {/* hungry faces */}
        {Array.from({length: 14}).map((_, i) => (
          <Alien key={i} x={60 + (i % 7) * 150} y={1600 + Math.floor(i / 7) * 180} s={1.2} seed={i + 90} open />
        ))}
        <Kevin x={880} y={1500} s={0.9} mouth="wide" eyes="tired" arms="down" brow="angry" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 11. Museum 43-47 ----------
export const SceneMuseum: React.FC = () => {
  const t = useSec();
  const spot = 0.5 + 0.5 * Math.sin(t * 4);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#1a1433" />
        <polygon points="540,0 240,1400 840,1400" fill="#ffe9a0" opacity={0.18 + 0.05 * spot} />
        <polygon points="200,0 0,1300 300,1300" fill="#ffe9a0" opacity={0.12} />
        <rect x={340} y={900} width={400} height={520} fill="#c9e8ff" opacity={0.35} stroke={INK} strokeWidth={8} />
        <rect x={300} y={1400} width={480} height={40} fill="#5a4a7a" stroke={INK} strokeWidth={6} />
        <g transform="translate(540 1100)">
          <rect x={-160} y={-40} width={320} height={60} fill="#e8b36a" stroke={INK} strokeWidth={6} />
          <rect x={-160} y={-40} width={320} height={16} fill="#d7282f" stroke={INK} strokeWidth={4} />
          <text x={0} y={-150} textAnchor="middle" fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={36} fill="#ffe9a0">Exhibit A</text>
        </g>
        {[[150, 1500], [920, 1520], [280, 1700], [800, 1720]].map(([x, y], i) => (
          <g key={i}>
            <Alien x={x} y={y} s={1.2} seed={i + 140} open />
            <rect x={x + 30} y={y - 40} width={36} height={26} rx={4} fill="#222" stroke={INK} strokeWidth={3} />
            <circle cx={x + 48} cy={y - 27} r={8} fill="#8fd3ff" />
          </g>
        ))}
        <Glorp x={540} y={1800} s={0.8} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 12. Glowing rock + 1 star phone 44.9-50.9 ----------
export const SceneRock: React.FC = () => {
  const t = useSec();
  const glow = 0.6 + 0.4 * Math.sin(t * 5);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#1a1433" bottom="#4a2a6a" />
        <Stars n={30} seed={21} />
        <Cam s0={1} s1={1.1} dur={6} cx={540} cy={1000}>
          <circle cx={540} cy={1100} r={180} fill="#00e5ff" opacity={0.35 * glow} />
          <path d="M 460 1140 L 500 1040 L 580 1040 L 620 1140 L 540 1200 Z" fill="#7ff3ff" stroke={INK} strokeWidth={8} />
          <Glorp x={260} y={1260} s={0.9} />
          <Kevin x={820} y={1600} s={1.1} mouth="closed" eyes="open" arms="hold" brow="up" />
        </Cam>
        {t > 2.2 && (
          <g transform="translate(0 0)">
            <rect x={200} y={180} width={680} height={320} rx={30} fill="#1a1a22" stroke={INK} strokeWidth={8} />
            <text x={240} y={270} fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={38} fill="#ffd60a">★ 1 star</text>
            <text x={240} y={340} fontFamily="DejaVu Sans, sans-serif" fontSize={34} fill="#fff">Delivery took 29 min</text>
            <text x={240} y={400} fontFamily="DejaVu Sans, sans-serif" fontSize={34} fill="#fff">Expected: 28</text>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- 13. Back on Earth 50.9-58.5 ----------
export const SceneEarth: React.FC = () => {
  const t = useSec();
  const push = ease(t, 0, 7.6, 1, 1.12);
  const ding = t > 1.5;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#1b1f4a" bottom="#e0834a" />
        <Stars n={30} seed={31} />
        <rect x={60} y={900} width={380} height={400} fill="#8c3b3b" stroke={INK} strokeWidth={8} />
        <rect x={100} y={960} width={300} height={90} rx={12} fill="#ff2e63" stroke={INK} strokeWidth={5} />
        <rect x={-200} y={1300} width={W + 400} height={700} fill="#4a3f55" stroke={INK} strokeWidth={6} />
        <Cam s0={push} s1={push} dur={1} cx={540} cy={1100}>
          <Car x={540} y={1450} s={0.9} />
          <Kevin x={420} y={1380} s={0.6} mouth="closed" eyes="tired" arms="wheel" />
        </Cam>
        {ding && (
          <g>
            <rect x={140} y={1020} width={0} height={0} />
            <rect x={180} y={160} width={720} height={260} rx={30} fill="#1a1a22" stroke={INK} strokeWidth={8} />
            <text x={220} y={250} fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={36} fill="#ffd60a">New order: ZORB-7</text>
            <text x={220} y={320} fontFamily="DejaVu Sans, sans-serif" fontSize={34} fill="#fff">4,000 pizzas</text>
            <text x={220} y={380} fontFamily="DejaVu Sans, sans-serif" fontSize={34} fill="#fff">Tip: $0</text>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
