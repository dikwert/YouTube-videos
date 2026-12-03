import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import {figure, prop, Fig, INK} from './art';
import subs from './subs.json';

const {fontFamily} = loadFont('normal', {weights: ['800'], subsets: ['latin']});
const FPS = 30;
const YELLOW = '#FFD60A';
const RED = '#FF2B2B';

// ---------- helpers ----------
const ease = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10); // smootherstep
};
const mix3 = (a: number[], b: number[], t: number): [number, number, number] =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function canvasTex(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- 2D billboard sprites inside the 3D set ----------
function Sprite({c, h, x = 0, y = 0, z = 0, ry = 0, sx = 1, f = 0, bob = 0.03, sway = 0, keyId}:
  {c: HTMLCanvasElement; h: number; x?: number; y?: number; z?: number; ry?: number; sx?: number; f?: number; bob?: number; sway?: number; keyId: string}) {
  const tex = useMemo(() => canvasTex(c), [keyId]);
  const w = h * (c.width / c.height);
  const yy = y + bob * Math.sin(f * 0.14);
  return (
    <mesh position={[x + sway * Math.sin(f * 0.06), yy + h / 2, z]} rotation={[0, ry, 0]} scale={[sx, 1, 1]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.04} toneMapped={false} />
    </mesh>
  );
}
function Fig3({fig, f, ...rest}: {fig: Fig; f: number; x?: number; y?: number; z?: number; h?: number; ry?: number; sx?: number; bob?: number; sway?: number}) {
  const key = JSON.stringify(fig);
  const c = useMemo(() => figure(fig), [key]);
  return <Sprite c={c} keyId={key} f={f} h={rest.h ?? 2.8} {...rest} />;
}
function Prop3({kind, f, ...rest}: {kind: 'van' | 'car' | 'yacht' | 'pizza'; f: number; x?: number; y?: number; z?: number; h?: number; ry?: number; bob?: number}) {
  const c = useMemo(() => prop(kind), [kind]);
  return <Sprite c={c} keyId={'p' + kind} f={f} h={rest.h ?? 2.2} {...rest} />;
}

// ---------- 3D sets ----------
function wallpaperTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#c9b48f'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(120,70,40,0.35)'; g.fillRect(x, 0, 12, 256); }
  for (let y = 0; y < 256; y += 64) for (let x = 16; x < 256; x += 64) { g.fillStyle = 'rgba(255,240,200,0.25)'; g.beginPath(); g.arc(x, y + 32, 6, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function woodTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#8a5a33' : '#94613a'; g.fillRect(0, i * 32, 256, 32);
    g.strokeStyle = 'rgba(40,20,10,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function windowTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#7d6a88'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
    const lit = (x * 7 + y * 3) % 5 < 2;
    g.fillStyle = lit ? '#ffd77a' : '#25243a';
    g.fillRect(24 + x * 76, 24 + y * 60, 50, 42);
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(24 + x * 76, 24 + y * 60, 50, 42);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function StreetSet({f}: {f: number}) {
  const win = useMemo(windowTex, []);
  const sparkles = useMemo(() => {
    const a = new Float32Array(360 * 3);
    for (let i = 0; i < 360; i++) { a[i * 3] = (Math.random() - 0.5) * 30; a[i * 3 + 1] = Math.random() * 12; a[i * 3 + 2] = Math.random() * -18 + 4; }
    return a;
  }, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]}><planeGeometry args={[90, 90]} /><meshStandardMaterial color="#2b2f42" roughness={0.95} /></mesh>
      <mesh position={[0, 0.12, 4]}><boxGeometry args={[60, 0.24, 3]} /><meshStandardMaterial color="#6b6f80" roughness={0.9} /></mesh>
      {[-8, -1, 6].map((x, i) => (
        <group key={i} position={[x, 0, -12]}>
          <mesh position={[0, 3.2, 0]}><boxGeometry args={[5.2, 6.4, 5]} /><meshStandardMaterial map={win} roughness={0.9} /></mesh>
          <mesh position={[0, 7.4, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[4.2, 2.6, 4]} /><meshStandardMaterial color={['#7a3b2e', '#8b4a3a', '#6d3a30'][i]} roughness={0.9} /></mesh>
        </group>
      ))}
      <mesh position={[3.6, 2.5, 2]}><cylinderGeometry args={[0.08, 0.08, 5, 8]} /><meshStandardMaterial color="#2b2b33" /></mesh>
      <mesh position={[3.6, 5.1, 2]}><sphereGeometry args={[0.36, 16, 12]} /><meshBasicMaterial color="#ffe3a0" toneMapped={false} /></mesh>
      <pointLight position={[3.6, 4.6, 2]} intensity={60} color="#ffcf7a" distance={18} />
      <mesh position={[-10, 13, -32]}><sphereGeometry args={[1.4, 24, 16]} /><meshBasicMaterial color="#fff6d5" toneMapped={false} /></mesh>
      <points key={f % 2 ? 'a' : 'b'} position={[0, (f * 0.03) % 4, 0]}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[sparkles, 3]} count={360} /></bufferGeometry>
        <pointsMaterial size={0.07} color="#ffe9b0" transparent opacity={0.8} />
      </points>
    </>
  );
}

function BedSet() {
  const wall = useMemo(wallpaperTex, []);
  const floor = useMemo(woodTex, []);
  return (
    <>
      <mesh position={[0, 5, -4.2]}><planeGeometry args={[24, 10]} /><meshStandardMaterial map={wall} roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}><planeGeometry args={[24, 20]} /><meshStandardMaterial map={floor} roughness={0.8} /></mesh>
      <mesh position={[-3.2, 3.2, -4.1]}><planeGeometry args={[2.6, 2.6]} /><meshBasicMaterial color="#c7dcff" toneMapped={false} /></mesh>
      <mesh position={[0, 0.5, -2.5]}><boxGeometry args={[4.9, 0.9, 2.6]} /><meshStandardMaterial color="#5b8fd4" roughness={0.9} /></mesh>
      <mesh position={[0, 1.2, -3.85]}><boxGeometry args={[4.9, 2.0, 0.22]} /><meshStandardMaterial color="#8b5a2b" roughness={0.8} /></mesh>
      <mesh position={[-1.4, 1.02, -3.2]}><boxGeometry args={[1.3, 0.3, 0.8]} /><meshStandardMaterial color="#f5f1e8" /></mesh>
      <pointLight position={[2.8, 2.6, -1.2]} intensity={40} color="#ffd9a0" distance={12} />
    </>
  );
}

function SeaSet() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -6]}><planeGeometry args={[80, 60]} /><meshStandardMaterial color="#2d6d9e" roughness={0.6} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}><planeGeometry args={[80, 10]} /><meshStandardMaterial color="#8a7f6a" roughness={0.9} /></mesh>
      <mesh position={[9, 3, -22]}><sphereGeometry args={[1.6, 24, 16]} /><meshBasicMaterial color="#fff1c2" toneMapped={false} /></mesh>
    </>
  );
}

// ---------- one shot = one 3D set with a camera move ----------
type CamKeys = {p0: number[]; p1: number[]; l0: number[]; l1: number[]; fov?: number};
function ShotScene({dur, set, cam, children, dom, bg = '#0f1430'}: {
  dur: number; set: 'street' | 'bed' | 'sea'; cam: CamKeys; children?: (f: number) => React.ReactNode; dom?: React.ReactNode; bg?: string;
}) {
  const f = useCurrentFrame();
  const e = ease(f / Math.max(1, dur));
  const p = mix3(cam.p0, cam.p1, e);
  const l = mix3(cam.l0, cam.l1, e);
  return (
    <AbsoluteFill style={{backgroundColor: bg}}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920}>
          <color attach="background" args={[bg]} />
          <fog attach="fog" args={[bg, 18, 70]} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[6, 10, 6]} intensity={0.9} />
          <perspectiveCamera {...({makeDefault: true} as any)} position={p} fov={cam.fov ?? 36} onUpdate={(c: THREE.PerspectiveCamera) => c.lookAt(l[0], l[1], l[2])} />
          {set === 'street' && <StreetSet f={f} />}
          {set === 'bed' && <BedSet />}
          {set === 'sea' && <SeaSet />}
          {children?.(f)}
        </ThreeCanvas>
      </AbsoluteFill>
      {dom}
    </AbsoluteFill>
  );
}

// ---------- DOM overlays (on-screen graphics) ----------
const card: React.CSSProperties = {background: '#fff', color: '#111', borderRadius: 28, boxShadow: '0 20px 60px rgba(0,0,0,0.55)', border: `6px solid ${INK}`};
const bigNum: React.CSSProperties = {fontFamily, color: YELLOW, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 10px 24px rgba(0,0,0,0.6)', textAlign: 'center', position: 'absolute', left: 0, right: 0, top: '38%', transform: 'translateY(-50%)'};

function Listing({quoteAt, showMax = true}: {quoteAt?: number; showMax?: boolean}) {
  const f = useCurrentFrame();
  const titleChars = Math.floor(interpolate(f, [4, 40], [0, 27], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const quoteStr = 'Sticky. Loud. Bites sometimes.';
  const q = quoteAt === undefined ? 0 : Math.floor(interpolate(f, [quoteAt, quoteAt + 50], [0, quoteStr.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const photo = useMemo(() => figure({face: 'neutral', dino: true, top: '#5fbf5a', pose: 'stand', sauce: true, gap: true}).toDataURL(), []);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 330, ...card, padding: 36, fontFamily: 'Arial, sans-serif'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', color: '#1d4ed8', fontWeight: 800, fontSize: 36}}><span>BidBay</span><span style={{color: '#333'}}>Live auction</span></div>
      <div style={{display: 'flex', gap: 28, marginTop: 24, alignItems: 'center'}}>
        {showMax && <img src={photo} style={{width: 260, height: 390, objectFit: 'cover', borderRadius: 16, background: '#e9e4d8'}} />}
        <div style={{fontSize: 46, fontWeight: 800, lineHeight: 1.2, flex: 1}}>
          <div>{'ITEM: 1 LITTLE BROTHER'.slice(0, titleChars)}</div>
          <div style={{fontWeight: 400, fontSize: 36, marginTop: 14, color: '#444'}}>Slightly used.</div>
          <div style={{fontSize: 44, marginTop: 14, color: '#0a7a33'}}>Starting bid: $1</div>
          {quoteAt !== undefined && <div style={{marginTop: 26, fontSize: 40, fontStyle: 'italic', minHeight: 100}}>"{quoteStr.slice(0, q)}"</div>}
        </div>
      </div>
    </div>
  );
}

function Bids({values, step}: {values: string[]; step: number}) {
  const f = useCurrentFrame();
  const i = Math.min(values.length - 1, Math.floor(f / step));
  const local = f - i * step;
  const s = interpolate(local, [0, 10], [0.45, 1], {extrapolateRight: 'clamp'});
  return <div style={{...bigNum, fontSize: 240, transform: `translateY(-50%) scale(${s})`}}>{values[i]}</div>;
}

function Clock({h0, h1}: {h0: number; h1: number}) {
  // hours on a 12h dial, sweeping from h0 to h1 across the shot
  const f = useCurrentFrame();
  const dur = Math.max(1, useVideoConfig().durationInFrames);
  const h = h0 + (h1 - h0) * Math.min(1, f / dur);
  const hr = ((h % 12) / 12) * 360;
  const mn = ((h * 60) % 60) / 60 * 360;
  return (
    <div style={{position: 'absolute', left: '50%', top: '40%', width: 520, height: 520, marginLeft: -260, marginTop: -260, borderRadius: '50%', background: '#fff', border: `14px solid ${INK}`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', left: '50%', top: '50%', width: 16, height: 150, background: INK, transform: `translate(-50%, -100%) rotate(${hr}deg)`, transformOrigin: '50% 100%', borderRadius: 8}} />
      <div style={{position: 'absolute', left: '50%', top: '50%', width: 12, height: 210, background: '#d33', transform: `translate(-50%, -100%) rotate(${mn}deg)`, transformOrigin: '50% 100%', borderRadius: 6}} />
    </div>
  );
}

function Notification() {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, 10], [-160, 0], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 260, transform: `translateY(${y}px)`, background: '#fff', borderRadius: 30, padding: '34px 40px', border: `6px solid ${INK}`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', fontFamily: 'Arial, sans-serif', fontSize: 52, fontWeight: 700, color: '#111'}}>
      <span style={{color: '#666', fontSize: 34}}>Messages · now</span>
      <div style={{marginTop: 10}}>Mom: home in 10 min 🙂</div>
    </div>
  );
}

function Stamp() {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 6], [2.4, 1], {extrapolateRight: 'clamp'});
  const o = interpolate(f, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
  return <div style={{...bigNum, top: '36%', color: RED, fontSize: 250, opacity: o, transform: `translateY(-50%) rotate(-8deg) scale(${s})`, WebkitTextStroke: `10px ${INK}`}}>SOLD!</div>;
}

function NameBadge({delay = 0}: {delay?: number}) {
  const f = useCurrentFrame() - delay;
  const o = interpolate(f, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: '28%', opacity: o, ...card, padding: '40px 30px', textAlign: 'center', fontFamily: 'Arial, sans-serif'}}>
      <div style={{fontSize: 40, color: '#666', fontWeight: 700}}>To user…</div>
      <div style={{fontSize: 84, fontWeight: 900, marginTop: 12, color: '#111'}}>MaxIsTheBest_7</div>
    </div>
  );
}

function Flash({at}: {at: number}) {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + 4], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff', opacity: o}} />;
}

function Countdown() {
  const f = useCurrentFrame();
  // 3 at 0, 2 at 1.4s, 1 at 2.2s (frames of this 4 s shot)
  const digit = f < 42 ? '3' : f < 66 ? '2' : '1';
  const local = f < 42 ? f : f < 66 ? f - 42 : f - 66;
  const s = interpolate(local, [0, 8], [1.6, 1], {extrapolateRight: 'clamp'});
  return <div style={{...bigNum, fontSize: 420, transform: `translateY(-50%) scale(${s})`}}>{digit}</div>;
}

// ---------- subtitles ----------
function Subtitles({frame}: {frame: number}) {
  const t = frame / FPS;
  const active = (subs as {words: {w: string; red: boolean}[]; s: number; e: number}[]).find((p) => t >= p.s - 0.02 && t <= p.e + 0.12);
  if (!active) return null;
  const start = active.s;
  const op = interpolate(t, [start - 0.02, start + 0.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: '7.5%', right: '7.5%', top: '68%', transform: 'translateY(-50%)', textAlign: 'center', opacity: op, pointerEvents: 'none'}}>
      <div style={{fontFamily, fontSize: 72, lineHeight: 1.15, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.22em 0.28em'}}>
        {active.words.map((w, i) => (
          <span key={i} style={{color: w.red ? RED : YELLOW, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 6px 14px rgba(0,0,0,0.6)'}}>{w.w}</span>
        ))}
      </div>
    </div>
  );
}

// ---------- the timeline ----------
type Shot = {a: number; b: number; node: React.ReactNode};
const sec = (x: number) => Math.round(x * FPS);

export function Main() {
  const {durationInFrames} = useVideoConfig();
  const frame = useCurrentFrame();

  const shots: Shot[] = [
    // 1 hook: BidBay listing, slow push
    {a: 0.0, b: 3.9, node: <ShotScene dur={sec(3.9)} set="street" cam={{p0: [0, 1.6, 9], p1: [0, 1.6, 8.2], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<Listing showMax />} />},
    // 2 Tyler's grin, pulls back
    {a: 3.9, b: 6.2, node: <ShotScene dur={sec(2.3)} set="bed" cam={{p0: [0, 1.5, 3.2], p1: [0, 1.5, 6.5], l0: [0, 1.5, 0], l1: [0, 1.5, 0], fov: 40}}>{(f) => <Fig3 f={f} fig={{face: 'sneaky', hair: '#4b2d1b', top: '#f2862a', look: 1}} x={-0.4} y={0.1} h={3.4} />}</ShotScene>},
    // 3 intro: Tyler & Max with name tags
    {a: 6.2, b: 9.4, node: <ShotScene dur={sec(3.2)} set="bed" cam={{p0: [0, 1.3, 9], p1: [0, 1.3, 8.2], l0: [0, 1.3, 0], l1: [0, 1.3, 0]}}>{(f) => (<><Fig3 f={f} fig={{face: 'sneaky', top: '#f2862a', hair: '#4b2d1b'}} x={-1.4} h={3.0} /><Fig3 f={f} fig={{face: 'grin', gap: true, dino: true, top: '#5fbf5a', hair: '#e5b55a'}} x={1.2} h={2.4} /></>)}</ShotScene>},
    // 4 Max steals the last slice, slow-mo
    {a: 9.4, b: 11.0, node: <ShotScene dur={sec(1.6)} set="bed" cam={{p0: [0, 1.3, 6.4], p1: [0.4, 1.3, 6.0], l0: [0, 1.3, 0], l1: [0.4, 1.3, 0], fov: 38}}>{(f) => (<><Fig3 f={f} fig={{face: 'happy', gap: true, dino: true, top: '#5fbf5a', hair: '#e5b55a', pose: 'reach'}} x={0.2} h={3.0} /><Prop3 f={f} kind="pizza" x={1.9} y={2.3} h={0.9} /></>)}</ShotScene>},
    // 5 pizza sauce close-up
    {a: 11.0, b: 13.4, node: <ShotScene dur={sec(2.4)} set="bed" cam={{p0: [0, 2.0, 4.2], p1: [0, 2.0, 3.6], l0: [0, 2.0, 0], l1: [0, 2.0, 0], fov: 40}}>{(f) => <Fig3 f={f} fig={{face: 'happy', gap: true, sauce: true, dino: true, top: '#5fbf5a', hair: '#e5b55a'}} h={3.6} />}</ShotScene>},
    // 6 photo flash
    {a: 13.4, b: 14.45, node: <ShotScene dur={sec(1.05)} set="bed" cam={{p0: [0, 1.4, 6.2], p1: [0, 1.4, 6.0], l0: [0, 1.4, 0], l1: [0, 1.4, 0]}} dom={<Flash at={sec(0.12)} />}>{(f) => (<><Fig3 f={f} fig={{face: 'sneaky', top: '#f2862a', hair: '#4b2d1b', pose: 'point'}} x={-1.1} h={3.0} /><Fig3 f={f} fig={{face: 'shock', dino: true, top: '#5fbf5a', hair: '#e5b55a'}} x={1.4} h={2.4} /></>)}</ShotScene>},
    // 7 typing the listing, quote appears
    {a: 14.45, b: 17.8, node: <ShotScene dur={sec(3.35)} set="bed" cam={{p0: [0, 1.6, 7], p1: [0, 1.6, 6.6], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<Listing quoteAt={sec(1.3)} showMax={false} />} /> },
    // 8 "Ten minutes later" clock ticks
    {a: 17.8, b: 20.3, node: <ShotScene dur={sec(2.5)} set="bed" cam={{p0: [0, 1.5, 7], p1: [0, 1.5, 6.5], l0: [0, 1.5, 0], l1: [0, 1.5, 0]}} dom={<Clock h0={9.83} h1={10.0} />} /> },
    // 9 $5 -> $50
    {a: 20.3, b: 23.0, node: <ShotScene dur={sec(2.7)} set="street" cam={{p0: [0, 1.6, 8], p1: [0, 1.6, 7.6], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<Bids values={['$5', '$50']} step={sec(1.1)} />} /> },
    // 10 $5,000
    {a: 23.0, b: 25.55, node: <ShotScene dur={sec(2.55)} set="street" cam={{p0: [0, 1.6, 7.6], p1: [0, 1.6, 7.2], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<Bids values={['$5,000']} step={999} />} /> },
    // 11 clock to midnight
    {a: 25.55, b: 27.35, node: <ShotScene dur={sec(1.8)} set="bed" cam={{p0: [0, 1.5, 7], p1: [0, 1.5, 6.6], l0: [0, 1.5, 0], l1: [0, 1.5, 0]}} dom={<Clock h0={11.9} h1={12.0} />} /> },
    // 12 one million explodes
    {a: 27.35, b: 29.3, node: <ShotScene dur={sec(1.95)} set="street" cam={{p0: [0, 1.6, 7], p1: [0, 1.6, 6.2], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<div style={{...bigNum, fontSize: 178, top: '38%'}}>$1,000,000</div>} /> },
    // 13 news vans and helicopter spotlight
    {a: 29.3, b: 32.4, node: <ShotScene dur={sec(3.1)} set="street" cam={{p0: [-2, 2, 12], p1: [1, 2.5, 11], l0: [0, 2, 0], l1: [0, 2.5, -3], fov: 42}}>{(f) => (<><Prop3 f={f} kind="van" x={-5} h={2.6} /><Prop3 f={f} kind="van" x={4.5} h={2.6} ry={-0.2} /><pointLight position={[0, 14, 2]} intensity={140} color="#dfeaff" distance={30} /></>)}</ShotScene>},
    // 14 scientists with nets at the window
    {a: 32.4, b: 34.2, node: <ShotScene dur={sec(1.8)} set="bed" cam={{p0: [0, 1.5, 7.5], p1: [-0.6, 1.5, 6.8], l0: [0, 1.5, 0], l1: [-1, 1.5, 0]}}>{(f) => (<><Fig3 f={f} fig={{face: 'stern', coat: true, net: true, hair: '#dfe0e6', top: '#f5f5f0'}} x={-2.6} y={0.2} z={0.5} h={3.2} /><Fig3 f={f} fig={{face: 'shock', coat: true, net: true, hair: '#6a4a2a'}} x={0.9} y={0.2} z={0.8} h={3.2} /></>)}</ShotScene>},
    // 15 astronaut knocking on the door
    {a: 34.2, b: 36.4, node: <ShotScene dur={sec(2.2)} set="street" cam={{p0: [0, 1.6, 9], p1: [0, 1.6, 8], l0: [0, 1.6, -10], l1: [0, 1.6, -10], fov: 36}}>{(f) => <Fig3 f={f} fig={{helmet: true, pose: 'reach', top: '#eef2f7', face: 'neutral'}} x={0} z={-7} h={3.2} />}</ShotScene>},
    // 16 island queen on a tiny yacht
    {a: 36.4, b: 38.1, node: <ShotScene dur={sec(1.7)} set="sea" cam={{p0: [0, 2, 10], p1: [0, 2, 9.4], l0: [0, 1.4, 0], l1: [0, 1.4, 0]}}>{(f) => (<><Prop3 f={f} kind="yacht" x={-2.5} y={0.1} z={-2} h={2.2} /><Fig3 f={f} fig={{crown: true, dress: '#e4224f', face: 'smug', sunglasses: true, top: '#e4224f', hair: '#1c1c28', pose: 'sit'}} x={-1.9} y={0.7} z={-2} h={2.1} /></>)}</ShotScene>},
    // 17 suit man in the dark car typing
    {a: 38.1, b: 40.9, node: <ShotScene dur={sec(2.8)} set="street" cam={{p0: [0, 1.5, 6], p1: [0, 1.5, 5.4], l0: [0, 1.3, 0], l1: [0, 1.3, 0], fov: 38}}>{(f) => (<><Fig3 f={f} fig={{suit: true, face: 'smug', sunglasses: true, hair: '#1b1b1b', pose: 'typing'}} x={-0.5} y={0.1} z={0.2} h={3.0} /><Prop3 f={f} kind="car" x={-1.9} y={0} z={0.6} h={2.6} /></>)}</ShotScene>},
    // 18 Tyler panics
    {a: 40.9, b: 42.9, node: <ShotScene dur={sec(2)} set="bed" cam={{p0: [0, 1.5, 4.8], p1: [0, 1.5, 4.2], l0: [0, 1.5, 0], l1: [0, 1.5, 0], fov: 40}}>{(f) => <Fig3 f={f} fig={{face: 'shock', top: '#f2862a', hair: '#4b2d1b', pose: 'panic'}} h={3.6} />}</ShotScene>},
    // 19 phone notification: Mom
    {a: 42.9, b: 44.5, node: <ShotScene dur={sec(1.6)} set="bed" cam={{p0: [0, 1.5, 7], p1: [0, 1.5, 7], l0: [0, 1.5, 0], l1: [0, 1.5, 0]}} dom={<Notification />} /> },
    // 20 countdown 3-2-1
    {a: 44.5, b: 48.3, node: <ShotScene dur={sec(3.8)} set="street" cam={{p0: [0, 1.6, 8], p1: [0, 1.6, 7], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<Countdown />} /> },
    // 21 SOLD stamp, buyer name
    {a: 48.3, b: 50.8, node: <ShotScene dur={sec(2.5)} set="street" cam={{p0: [0, 1.6, 8], p1: [0, 1.6, 7.6], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<><Stamp /><NameBadge delay={sec(0.8)} /></>} /> },
    // 22 Tyler turns slowly
    {a: 50.8, b: 53.9, node: <ShotScene dur={sec(3.1)} set="bed" cam={{p0: [0, 1.5, 6], p1: [0, 1.5, 5.6], l0: [0, 1.5, 0], l1: [0, 1.5, 0]}}>{(f) => <Fig3 f={f} fig={{face: 'sneaky', top: '#f2862a', hair: '#4b2d1b'}} h={3.2} sx={Math.max(0.12, Math.abs(Math.cos(Math.min(1, f / (sec(3.1))) * Math.PI)))} />}</ShotScene>},
    // 23 Max on the bed in a gold crown holding Mom's card
    {a: 53.9, b: 56.6, node: <ShotScene dur={sec(2.7)} set="bed" cam={{p0: [0, 1.6, 7.2], p1: [0, 1.6, 6.8], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}}>{(f) => <Fig3 f={f} fig={{face: 'happy', gap: true, dino: true, top: '#5fbf5a', hair: '#e5b55a', crown: true, card: true, pose: 'sit'}} x={0} y={1.02} z={-2.6} h={3.0} />}</ShotScene>},
    // 24 "I bought myself"
    {a: 56.6, b: 59.0, node: <ShotScene dur={sec(2.4)} set="bed" cam={{p0: [0, 1.9, 4.6], p1: [0, 1.9, 4.2], l0: [0, 1.9, 0], l1: [0, 1.9, 0], fov: 40}}>{(f) => <Fig3 f={f} fig={{face: 'smug', gap: true, dino: true, top: '#5fbf5a', hair: '#e5b55a', crown: true, card: true}} h={3.6} />}</ShotScene>},
    // 25 "Now you're MY servant"
    {a: 59.0, b: 61.2, node: <ShotScene dur={sec(2.2)} set="bed" cam={{p0: [0, 1.9, 4.4], p1: [0.2, 1.9, 4.0], l0: [0, 1.9, 0], l1: [0, 1.9, 0], fov: 40}}>{(f) => <Fig3 f={f} fig={{face: 'smug', gap: true, dino: true, top: '#5fbf5a', hair: '#e5b55a', crown: true, pose: 'throne'}} h={3.6} />}</ShotScene>},
    // 26 ending: Tyler scrubs, Max on a pillow throne with pizza. Hold to the end.
    {a: 61.2, b: 64.0, node: <ShotScene dur={sec(2.8)} set="bed" cam={{p0: [0, 1.7, 8.5], p1: [0, 1.7, 8.2], l0: [0, 1.5, 0], l1: [0, 1.5, 0]}}>{(f) => (<><Fig3 f={f} fig={{face: 'stern', top: '#f2862a', hair: '#4b2d1b', pose: 'apron'}} x={-1.5} h={3.0} /><Fig3 f={f} fig={{face: 'happy', gap: true, sauce: true, dino: true, top: '#5fbf5a', hair: '#e5b55a', crown: true, pose: 'throne'}} x={1.6} y={0} h={2.8} /><Prop3 f={f} kind="pizza" x={2.8} y={1.6} h={0.9} /></>)}</ShotScene>},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {shots.map((s, i) => {
        const from = sec(s.a);
        const dur = sec(s.b) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <AbsoluteFill>{s.node}</AbsoluteFill>
          </Sequence>
        );
      })}
      {/* lens-blur style vignette and a soft grade over everything */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)', pointerEvents: 'none'}} />
      <Subtitles frame={frame} />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
}
