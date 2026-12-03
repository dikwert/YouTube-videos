// Diner props drawn in plum-ink cartoon style. Each prop is centred on (0,0).
import React from 'react';
import {INK} from './rig';

export type PropKind =
  | 'plate' | 'tray' | 'bowl' | 'cake' | 'cart' | 'chair' | 'phone' | 'golden'
  | 'cherry' | 'salt' | 'pie' | 'cord' | 'sign' | 'banner' | 'shoe' | 'stool';

export const PROP_SIZE: Record<PropKind, number> = {
  plate: 150, tray: 300, bowl: 150, cake: 210, cart: 260, chair: 200, phone: 90, golden: 170,
  cherry: 34, salt: 50, pie: 230, cord: 200, sign: 560, banner: 720, shoe: 90, stool: 140,
};

export function PropView({k, cam = 1}: {k: PropKind; cam?: number}) {
  const st = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const};
  switch (k) {
    case 'plate':
      return (
        <g>
          <ellipse cx={0} cy={0} rx={70} ry={20} fill="#fffdf6" {...st} />
          <ellipse cx={0} cy={-2} rx={44} ry={12} fill="none" stroke="#c9d6e6" strokeWidth={4} />
        </g>
      );
    case 'tray':
      return (
        <g>
          <rect x={-130} y={-30} width={260} height={50} rx={18} fill="#8f6a44" {...st} />
          <path d="M-100,-30 Q0,-44 100,-30" fill="none" stroke="#c9a06a" strokeWidth={6} />
        </g>
      );
    case 'bowl':
      return (
        <g>
          <path d="M-62,-10 Q0,50 62,-10 Z" fill="#ffffff" {...st} />
          <ellipse cx={0} cy={-10} rx={62} ry={14} fill="#e8a05a" {...st} />
          <path d="M-30,-40 q-10,-18 0,-30 q10,-14 0,-28" fill="none" stroke="#d9d4cc" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
          <path d="M14,-44 q-10,-16 0,-28 q10,-12 0,-24" fill="none" stroke="#d9d4cc" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
        </g>
      );
    case 'cake':
      return (
        <g>
          <rect x={-70} y={-40} width={140} height={34} fill="#f7d7e0" {...st} />
          <rect x={-58} y={-74} width={116} height={34} fill="#fbe9ef" {...st} />
          <rect x={-46} y={-108} width={92} height={34} fill="#f7d7e0" {...st} />
          <path d="M-46,-108 q10,20 18,0 q10,20 18,0 q10,20 18,0 q10,20 18,0 q10,-20 0,0 Z" fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-126} r={14} fill="#d7262e" {...st} />
        </g>
      );
    case 'cart':
      return (
        <g>
          <rect x={-130} y={-60} width={260} height={24} fill="#d9dbe3" {...st} />
          <rect x={-120} y={-36} width={240} height={70} fill="#c4c9d6" {...st} />
          <circle cx={-100} cy={44} r={20} fill="#2a2a33" {...st} />
          <circle cx={100} cy={44} r={20} fill="#2a2a33" {...st} />
        </g>
      );
    case 'chair':
      return (
        <g>
          <rect x={-60} y={-120} width={120} height={100} rx={12} fill="#d7262e" {...st} />
          <rect x={-70} y={-20} width={140} height={28} rx={10} fill="#d7262e" {...st} />
          <rect x={-58} y={8} width={12} height={80} fill="#c4c9d6" {...st} />
          <rect x={46} y={8} width={12} height={80} fill="#c4c9d6" {...st} />
        </g>
      );
    case 'phone':
      return (
        <g>
          <rect x={-40} y={-28} width={80} height={56} rx={10} fill="#1e1e26" {...st} />
          <circle cx={0} cy={0} r={12} fill="#2c2c36" />
        </g>
      );
    case 'golden':
      return (
        <g>
          <circle cx={0} cy={0} r={78} fill="#f5c542" {...st} />
          <circle cx={0} cy={0} r={54} fill="none" stroke="#c8961e" strokeWidth={5} />
          <circle cx={0} cy={0} r={30} fill="#fff1a8" stroke="#c8961e" strokeWidth={4} />
          <circle cx={0} cy={0} r={8} fill="#c8961e" />
        </g>
      );
    case 'cherry':
      return <circle cx={0} cy={0} r={17} fill="#d7262e" {...st} />;
    case 'salt':
      return (
        <g>
          <rect x={-18} y={-34} width={36} height={68} rx={8} fill="#ffffff" {...st} />
          <rect x={-18} y={-34} width={36} height={18} rx={6} fill="#4fb8b0" {...st} />
        </g>
      );
    case 'pie':
      return (
        <g>
          <ellipse cx={0} cy={0} rx={100} ry={28} fill="#e0b070" {...st} />
          <path d="M-100,0 L0,-40 L100,0" fill="#f6d7a0" stroke="none" />
          <circle cx={0} cy={-6} r={20} fill="#c2412d" {...st} />
        </g>
      );
    case 'cord':
      return <path d="M-100,0 Q-40,60 -10,20 T60,40 T100,-10" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case 'shoe':
      return <ellipse cx={0} cy={0} rx={40} ry={18} fill="#6d4a2a" {...st} />;
    case 'stool':
      return (
        <g>
          <ellipse cx={0} cy={-70} rx={60} ry={16} fill="#d7262e" {...st} />
          <rect x={-8} y={-54} width={16} height={100} fill="#c4c9d6" {...st} />
          <ellipse cx={0} cy={50} rx={40} ry={10} fill="#c4c9d6" {...st} />
        </g>
      );
    case 'sign':
      return (
        <g>
          <text x={0} y={22} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={96} fill="#ff4fa0" stroke="#fff3f8" strokeWidth={4} paintOrder="stroke">
            ROSIE'S
          </text>
        </g>
      );
    case 'banner':
      return (
        <g>
          <rect x={-340} y={-40} width={680} height={80} rx={10} fill="#2b2f63" {...st} />
          <text x={0} y={18} textAnchor="middle" fontFamily="Arial Black, Impact, sans-serif" fontWeight={900} fontSize={52} fill="#ffd60a">
            30 YEARS - 0 DROPS
          </text>
        </g>
      );
  }
  return null;
}
