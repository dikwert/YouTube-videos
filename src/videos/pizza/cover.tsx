import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Alien, Box, Kevin} from './characters';

const INK = '#241726';
const W = 1080;
const H = 1920;

// Cover 1080x1920: Kevin holding the box, aliens behind, UFO beam, title in the central safe area.
export const Cover: React.FC = () => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <linearGradient id="cs" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a2fb0" />
          <stop offset="1" stopColor="#c46bd6" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#cs)" />
      {/* UFO beam */}
      <ellipse cx={540} cy={560} rx={260} ry={60} fill="#9aa3b8" stroke={INK} strokeWidth={8} />
      <path d="M 540 600 L 220 1260 L 860 1260 Z" fill="#6dff8f" opacity={0.42} />
      {/* crowd */}
      {Array.from({length: 26}).map((_, i) => (
        <Alien key={i} x={(i * 83) % W} y={1280 + ((i * 41) % 160)} s={1.1} seed={i + 300} open={i % 3 === 0} />
      ))}
      <rect x={-200} y={1420} width={W + 400} height={500} fill="#4b1d6e" stroke={INK} strokeWidth={6} />
      <Kevin x={540} y={1900} s={1.65} mouth="closed" eyes="open" arms="box" />
    </svg>
    <div
      style={{
        position: 'absolute',
        top: 150,
        left: '12%',
        width: '76%',
        textAlign: 'center',
        fontFamily: "Montserrat, 'DejaVu Sans', Arial, sans-serif",
        fontWeight: 900,
        fontSize: 104,
        lineHeight: 1.08,
        color: '#FFD60A',
        WebkitTextStroke: '10px #000',
        paintOrder: 'stroke fill',
        textTransform: 'uppercase',
      }}
    >
      The Pizza Guy Who Delivered to the Wrong Planet
    </div>
  </AbsoluteFill>
);
