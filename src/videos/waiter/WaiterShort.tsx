// The Waiter Who Never Dropped a Plate, 1080x1920 @ 30 fps.
import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {Body, FPS, SHOTS, ShotSpec, sec} from './shots';
import words from './audio/words.json';

const W = 1080;
const H = 1920;
const smooth = (t: number) => t * t * (3 - 2 * t);
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

type Cam = {s: number; x: number; y: number; r: number};

// Camera for a shot at local frame f, dur frames: smootherstep glide, creeping push-in, impact flip-kicks.
function camAt(spec: ShotSpec, f: number, dur: number): Cam {
  const [s0, x0, y0, r0, s1, x1, y1, r1] = spec.cam;
  const t = smoother(Math.min(1, f / Math.max(1, dur - 1)));
  let s = s0 + (s1 - s0) * t + 0.0015 * f;
  let x = x0 + (x1 - x0) * t;
  let y = y0 + (y1 - y0) * t;
  let r = r0 + (r1 - r0) * t;
  for (const k of spec.kicks ?? []) {
    const d = f - k;
    if (d >= 0 && d < 7) {
      const amp = 3.5 * (1 - d / 7);
      r += d % 2 === 0 ? amp : -amp;
      x += (d % 2 === 0 ? 1 : -1) * 6 * (1 - d / 7);
    }
  }
  return {s, x, y, r};
}

function ShotLayer({spec}: {spec: ShotSpec}) {
  const f = useCurrentFrame();
  const dur = Math.round((spec.to - spec.from) * FPS);
  const cam = camAt(spec, f, dur);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '540px 960px',
          transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s}) rotate(${cam.r}deg)`,
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <Body id={spec.id} f={f} />
        </svg>
      </div>
    </AbsoluteFill>
  );
}

// ---------- subtitles from words.json ----------
type Word = {w: string; s: number; e: number};
type Phrase = {text: string; words: Word[]; from: number; to: number};
const RED = new Set(['clumsiest', 'flew', 'slap', 'four', 'minutes']);

export function buildPhrases(ws: Word[]): Phrase[] {
  const out: Phrase[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    const from = Math.round(cur[0].s * FPS) - 1;
    const to = Math.round(cur[cur.length - 1].e * FPS) + 6;
    out.push({text: cur.map((c) => c.w).join(' '), words: cur, from, to});
    cur = [];
  };
  ws.forEach((w, i) => {
    const prev = cur[cur.length - 1];
    if (prev && w.s - prev.e > 0.45) flush();
    cur.push(w);
    const punct = /[.,!?]$/.test(w.w);
    if (cur.length >= 4 || punct) flush();
    void i;
  });
  flush();
  // Phrases must not overlap: cut each one at the next start.
  for (let i = 0; i < out.length - 1; i++) out[i].to = Math.min(out[i].to, out[i + 1].from);
  return out;
}

const PHRASES = buildPhrases(words as Word[]);

function Subtitle({p}: {p: Phrase}) {
  const f = useCurrentFrame();
  const abs = f + p.from;
  const local = f;
  const dur = p.to - p.from;
  const op = interpolate(local, [0, 3, dur - 3, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  void abs;
  return (
    <div
      style={{
        position: 'absolute',
        top: H * 0.68,
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '85%',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '0 22px',
        opacity: op,
        textAlign: 'center',
        fontFamily: 'Montserrat, "Arial Black", Arial, sans-serif',
        fontWeight: 800,
        fontSize: 72,
        lineHeight: 1.12,
        textTransform: 'none',
        filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.55))',
      }}
    >
      {p.words.map((w, i) => {
        const key = w.w.toLowerCase().replace(/[^a-z]/g, '');
        const red = RED.has(key);
        return (
          <span
            key={i}
            style={{
              color: red ? '#FF2B2B' : '#FFD60A',
              WebkitTextStroke: '10px #000',
              paintOrder: 'stroke fill',
            }}
          >
            {w.w.replace(/[.,!?]$/, '')}
          </span>
        );
      })}
    </div>
  );
}

function Subtitles() {
  const f = useCurrentFrame();
  const active = PHRASES.filter((p) => f >= p.from && f < p.to);
  return (
    <AbsoluteFill>
      {active.map((p) => (
        <Sequence key={p.from} from={p.from} durationInFrames={p.to - p.from}>
          <Subtitle p={p} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

// White flash after the hook (2.55 s), 6 frames.
function Flash() {
  const f = useCurrentFrame();
  const op = interpolate(f, [sec(2.55), sec(2.55) + 2, sec(2.55) + 8], [0, 0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff', opacity: op}} />;
}

export const WAITER_FRAMES = sec(66.0);

export const WaiterShort: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.map((spec) => (
        <Sequence key={spec.id} from={sec(spec.from)} durationInFrames={sec(spec.to) - sec(spec.from)}>
          <ShotLayer spec={spec} />
        </Sequence>
      ))}
      <Flash />
      <Subtitles />
    </AbsoluteFill>
  );
};
