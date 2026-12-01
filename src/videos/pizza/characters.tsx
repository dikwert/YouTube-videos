import React from 'react';

const INK = '#241726';
const SKIN = '#f2c9a0';

// Kevin: lanky delivery guy, red cap, red polo, tired eyes. Origin = feet at (0,0).
export const Kevin: React.FC<{
  x: number; y: number; s?: number; mouth?: 'closed' | 'open' | 'wide';
  brow?: 'flat' | 'up' | 'angry'; eyes?: 'open' | 'tired' | 'blink'; arms?: 'down' | 'box' | 'wave' | 'wheel' | 'hold';
  lean?: number;
}> = ({x, y, s = 1, mouth = 'closed', brow = 'flat', eyes = 'open', arms = 'down', lean = 0}) => {
  const mouthPath = mouth === 'wide'
    ? 'M -18 -248 Q 0 -222 18 -248 Q 0 -212 -18 -248 Z'
    : mouth === 'open'
    ? 'M -14 -246 Q 0 -232 14 -246 Q 0 -226 -14 -246 Z'
    : 'M -12 -242 Q 0 -236 12 -242';
  const browY = brow === 'up' ? -292 : brow === 'angry' ? -282 : -288;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`}>
      {/* legs */}
      <rect x={-46} y={-150} width={36} height={150} rx={12} fill="#2b3a67" stroke={INK} strokeWidth={5} />
      <rect x={10} y={-150} width={36} height={150} rx={12} fill="#2b3a67" stroke={INK} strokeWidth={5} />
      <rect x={-54} y={-22} width={52} height={22} rx={10} fill="#1d1d1d" />
      <rect x={4} y={-22} width={52} height={22} rx={10} fill="#1d1d1d" />
      {/* torso: red polo */}
      <path d="M -62 -330 Q 0 -350 62 -330 L 58 -150 Q 0 -140 -58 -150 Z" fill="#d7282f" stroke={INK} strokeWidth={6} />
      <path d="M -22 -340 L 0 -318 L 22 -340" fill="none" stroke="#9e1b22" strokeWidth={6} />
      {/* pizza-slice badge */}
      <path d="M 24 -300 L 44 -256 L 6 -256 Z" fill="#ffd60a" stroke={INK} strokeWidth={4} />
      {/* arms */}
      {arms === 'down' && (
        <>
          <path d="M -58 -320 Q -90 -250 -70 -180" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M 58 -320 Q 90 -250 70 -180" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
          <circle cx={-70} cy={-170} r={15} fill={SKIN} stroke={INK} strokeWidth={4} />
          <circle cx={70} cy={-170} r={15} fill={SKIN} stroke={INK} strokeWidth={4} />
        </>
      )}
      {arms === 'box' && (
        <>
          <path d="M -58 -320 Q -100 -270 -60 -228" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M 58 -320 Q 100 -270 60 -228" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
          <Box x={0} y={-236} />
        </>
      )}
      {arms === 'wave' && (
        <>
          <path d="M -58 -320 Q -100 -250 -70 -180" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M 58 -320 Q 120 -330 118 -400" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
          <circle cx={118} cy={-412} r={16} fill={SKIN} stroke={INK} strokeWidth={4} />
        </>
      )}
      {arms === 'wheel' && (
        <>
          <path d="M -58 -320 Q -70 -250 -40 -220" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M 58 -320 Q 70 -250 40 -220" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
        </>
      )}
      {arms === 'hold' && (
        <>
          <path d="M -58 -320 Q -100 -270 -70 -220" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M 58 -320 Q 100 -270 70 -220" stroke="#d7282f" strokeWidth={26} strokeLinecap="round" fill="none" />
        </>
      )}
      {/* neck + head (bean) */}
      <rect x={-14} y={-360} width={28} height={30} fill={SKIN} stroke={INK} strokeWidth={4} />
      <path d="M -58 -420 Q -62 -500 0 -512 Q 62 -500 58 -420 Q 54 -340 0 -332 Q -54 -340 -58 -420 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
      {/* hair */}
      <path d="M -60 -430 Q -70 -505 0 -512 Q 70 -505 60 -430 Q 40 -456 0 -450 Q -40 -456 -60 -430 Z" fill="#5a3418" stroke={INK} strokeWidth={5} />
      {/* cap */}
      <path d="M -66 -478 Q -60 -560 0 -566 Q 60 -560 66 -478 Z" fill="#d7282f" stroke={INK} strokeWidth={6} />
      <path d="M -10 -478 L 80 -470 Q 90 -462 74 -456 L -10 -462 Z" fill="#b01d24" stroke={INK} strokeWidth={5} />
      {/* eyes */}
      {eyes === 'blink' ? (
        <>
          <path d="M -36 -410 Q -24 -402 -12 -410" stroke={INK} strokeWidth={5} fill="none" />
          <path d="M 12 -410 Q 24 -402 36 -410" stroke={INK} strokeWidth={5} fill="none" />
        </>
      ) : (
        <>
          <ellipse cx={-24} cy={-410} rx={9} ry={eyes === 'tired' ? 5 : 10} fill={INK} />
          <ellipse cx={24} cy={-410} rx={9} ry={eyes === 'tired' ? 5 : 10} fill={INK} />
          <path d="M -40 -428 L -10 -420" stroke={INK} strokeWidth={eyes === 'tired' ? 6 : 3} />
          <path d="M 40 -428 L 10 -420" stroke={INK} strokeWidth={eyes === 'tired' ? 6 : 3} />
        </>
      )}
      <path d={brow === 'up' ? 'M -36 -292 L -14 -300' : 'M -34 -290 L -14 -290'} stroke={INK} strokeWidth={0} />
      <path d={`M -38 ${browY + 4} Q -24 ${browY - 8} -10 ${browY + 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M 38 ${browY + 4} Q 24 ${browY - 8} 10 ${browY + 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={mouthPath} stroke={INK} strokeWidth={5} fill={mouth === 'closed' ? 'none' : '#6b1d2a'} strokeLinejoin="round" />
    </g>
  );
};

export const Box: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-120} y={-30} width={240} height={60} rx={6} fill="#e8b36a" stroke={INK} strokeWidth={6} />
    <rect x={-120} y={-30} width={240} height={18} fill="#d7282f" stroke={INK} strokeWidth={5} />
    <circle cx={-30} cy={6} r={14} fill="#a84f23" />
    <circle cx={34} cy={-2} r={12} fill="#a84f23" />
  </g>
);

// Glorp: round green blob, three eyes, tinfoil cape, tiny antenna.
export const Glorp: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -120 -230 L 0 -170 L 120 -230 L 130 40 L -130 40 Z" fill="#c9d4df" stroke={INK} strokeWidth={6} />
    <path d="M -90 -190 L 0 -150 L 90 -190" fill="none" stroke="#8fa0b4" strokeWidth={5} />
    <line x1={0} y1={-300} x2={-10} y2={-372} stroke={INK} strokeWidth={6} />
    <circle cx={-10} cy={-382} r={12} fill="#ff4fa6" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-220} rx={150} ry={140} fill="#5ccf5a" stroke={INK} strokeWidth={8} />
    <ellipse cx={-50} cy={-260} rx={34} ry={40} fill="#fff" stroke={INK} strokeWidth={5} />
    <ellipse cx={50} cy={-260} rx={34} ry={40} fill="#fff" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={-170} rx={30} ry={28} fill="#fff" stroke={INK} strokeWidth={5} />
    <circle cx={-50} cy={-256} r={14} fill={INK} />
    <circle cx={50} cy={-256} r={14} fill={INK} />
    <circle cx={0} cy={-170} r={12} fill={INK} />
    <path d="M -60 -120 Q 0 -110 60 -120" stroke={INK} strokeWidth={6} fill="none" />
  </g>
);

// Small alien: colour/eye count/shape from a seed.
export const Alien: React.FC<{x: number; y: number; s?: number; seed: number; open?: boolean}> = ({x, y, s = 1, seed, open = false}) => {
  const hue = (seed * 137.5) % 360;
  const eyes = 1 + (seed % 3);
  const w = 46 + (seed % 5) * 8;
  const h = 56 + ((seed * 7) % 6) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={w / 2} ry={h / 2} fill={`hsl(${hue} 70% 55%)`} stroke={INK} strokeWidth={4} />
      {Array.from({length: eyes}).map((_, i) => {
        const ex = (i - (eyes - 1) / 2) * 16;
        return (
          <g key={i}>
            <circle cx={ex} cy={-6} r={6} fill="#fff" stroke={INK} strokeWidth={2} />
            <circle cx={ex} cy={-5} r={2.5} fill={INK} />
          </g>
        );
      })}
      <path d={open ? 'M -8 14 Q 0 26 8 14 Z' : 'M -8 14 Q 0 18 8 14'} fill={open ? '#5a1830' : 'none'} stroke={INK} strokeWidth={3} />
    </g>
  );
};

// Astronaut: white suit, gold visor, waving.
export const Astronaut: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -30 0 L -34 60 L 34 60 L 30 0 Z" fill="#eef2f6" stroke={INK} strokeWidth={4} />
    <rect x={-22} y={60} width={18} height={40} fill="#eef2f6" stroke={INK} strokeWidth={4} />
    <rect x={4} y={60} width={18} height={40} fill="#eef2f6" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-30} r={34} fill="#eef2f6" stroke={INK} strokeWidth={5} />
    <path d="M -22 -42 Q 0 -60 22 -42 Q 22 -18 0 -16 Q -22 -18 -22 -42 Z" fill="#f5b84a" stroke={INK} strokeWidth={3} />
    <path d="M -40 -20 Q -70 -70 -40 -100" stroke="#eef2f6" strokeWidth={14} strokeLinecap="round" fill="none" />
    <path d="M 36 -10 L 56 -40" stroke="#eef2f6" strokeWidth={12} strokeLinecap="round" />
  </g>
);
