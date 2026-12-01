import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import words from './words.json';

type W = {w: string; s: number; e: number};
type Phrase = {text: string[]; s: number; e: number};

// Group words into phrases of max 4 words, break on punctuation.
const phrases: Phrase[] = (() => {
  const out: Phrase[] = [];
  let cur: W[] = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({
      text: cur.map((x) => x.w),
      s: cur[0].s,
      e: cur[cur.length - 1].e,
    });
    cur = [];
  };
  (words as W[]).forEach((x) => {
    cur.push(x);
    if (/[.,!?:"]$/.test(x.w) || cur.length >= 4) flush();
  });
  flush();
  return out;
})();

const RED = new Set(['planet.', 'million', 'zero.', 'planet']);

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const active = phrases.find((p) => t >= p.s - 0.05 && t < p.e + 0.25);
  if (!active) return null;
  const op = interpolate(t, [active.s - 0.05, active.s + 0.1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: '68%',
          left: '7.5%',
          width: '85%',
          transform: 'translateY(-50%)',
          textAlign: 'center',
          opacity: op,
          fontFamily: "Montserrat, 'DejaVu Sans', Arial, sans-serif",
          fontWeight: 900,
          fontSize: 72,
          lineHeight: 1.15,
          color: '#FFD60A',
          textShadow: '0 6px 14px rgba(0,0,0,0.55)',
          WebkitTextStroke: '5px #000',
          paintOrder: 'stroke fill',
        }}
      >
        {active.text.map((w, i) => {
          const red = RED.has(w.toLowerCase().replace(/[^a-z.]/g, ''));
          return (
            <span key={i} style={{color: red ? '#FF2B2B' : '#FFD60A'}}>
              {w}
              {i < active.text.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
