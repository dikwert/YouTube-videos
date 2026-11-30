import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {FONT_FAMILY} from './font';
import {TIMING} from './timeline';

const fontFamily = FONT_FAMILY;

const KEY_WORDS = new Set(['banished', 'never', 'achoooooo', 'again']);
const isKey = (w: string) => KEY_WORDS.has(w.replace(/[^a-zA-Z]/g, '').toLowerCase());

type Word = {w: string; s: number; e: number};
type Phrase = {words: Word[]; s: number; e: number};

// 2-4 words per phrase, split after punctuation, timed by the voice's word times.
export const PHRASES: Phrase[] = (() => {
  const out: Phrase[] = [];
  for (const line of TIMING.lines) {
    let cur: Word[] = [];
    const flush = () => {
      if (cur.length) out.push({words: cur, s: cur[0].s, e: cur[cur.length - 1].e});
      cur = [];
    };
    for (const w of line.words) {
      cur.push(w);
      const endsPhrase = /[,.!?…]$|\.\.\.$/.test(w.w);
      const chars = cur.map((x) => x.w).join(' ').length;
      if (cur.length >= 4 || chars > 20 || endsPhrase) flush();
    }
    flush();
  }
  return out;
})();

export const Subtitles: React.FC<{t: number}> = ({t}) => {
  const p = PHRASES.find((x) => t >= x.s - 0.05 && t <= x.e + 0.12);
  if (!p) return null;
  const fadeIn = interpolate(t, [p.s - 0.1, p.s], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = interpolate(t, [p.e, p.e + 0.1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1306,
        transform: 'translateY(-50%)',
        display: 'flex',
        justifyContent: 'center',
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      <div
        style={{
          width: '85%',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 16,
          textAlign: 'center',
          fontFamily,
          fontWeight: 800,
          fontSize: 72,
          lineHeight: 1.12,
          color: '#FFD60A',
          WebkitTextStroke: '5px #000',
          paintOrder: 'stroke fill',
          textShadow: '0 6px 14px rgba(0,0,0,0.45)',
        }}
      >
        {p.words.map((w, i) => (
          <span key={i} style={{color: isKey(w.w) ? '#FF2B2B' : '#FFD60A'}}>
            {w.w}
          </span>
        ))}
      </div>
    </div>
  );
};

// Dark dots that flicker across the screen: "he just sees spots"
export const Spots: React.FC<{t: number}> = ({t}) => {
  const dots = Array.from({length: 16}, (_, i) => ({
    x: ((i * 397) % 1000) / 1000 * 980 + 50,
    y: ((i * 613) % 1000) / 1000 * 1700 + 110,
    r: 26 + ((i * 29) % 40),
  }));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {dots.map((d, i) => {
        const on = Math.sin(t * 7 + i * 1.7) > -0.1 ? 0.8 : 0.0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: d.x,
              top: d.y,
              width: d.r * 2,
              height: d.r * 2,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(70,40,30,0.95) 0%, rgba(70,40,30,0.7) 55%, rgba(70,40,30,0) 100%)',
              opacity: on,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
