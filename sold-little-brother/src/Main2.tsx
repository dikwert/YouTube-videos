import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {loadFont} from '@remotion/google-fonts/Montserrat';
import {characterCanvas, Outfit, Pose, Look, INK, drawCharacter, DW, DH} from './rig';
import {prop} from './art';
import cards from './cards.json';

const {fontFamily} = loadFont('normal', {weights: ['800'], subsets: ['latin']});
const FPS = 30;
const YELLOW = '#FFD60A';
const RED = '#FF2B2B';
const sec = (x: number) => Math.round(x * FPS);

// ---------- easing + camera ----------
const smoother = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const mix3 = (a: number[], b: number[], t: number): [number, number, number] =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------- character outfits (shared across all shots) ----------
const TYLER: Outfit = {skin: '#f0bf93', hair: '#4b2d1b', top: '#f2862a', topShade: '#c4621a', bottom: '#2e3b6b', bottomShade: '#1e2650', hood: true, hairStyle: 'messy', shoe: '#f2f2f0'};
const MAX: Outfit = {skin: '#f2c49b', hair: '#e5b55a', top: '#5fbf5a', topShade: '#2f8a3e', bottom: '#5fbf5a', bottomShade: '#2f8a3e', dino: true, hairStyle: 'bowl', heightScale: 0.68};
const SUIT: Outfit = {skin: '#ecb48c', hair: '#1c1c28', top: '#17171f', topShade: '#0c0c12', bottom: '#17171f', bottomShade: '#0c0c12', suit: true, hairStyle: 'short'};
const SCI: Outfit = {skin: '#f0bf93', hair: '#8a6a4a', top: '#f5f5f0', topShade: '#c9c9bf', bottom: '#38405a', bottomShade: '#222', coat: true, hairStyle: 'short'};
const ASTRO: Outfit = {skin: '#f0bf93', hair: '#000', top: '#f1f5fa', topShade: '#c9d3e0', bottom: '#eef2f7', bottomShade: '#c9d3e0', helmet: true, hairStyle: 'bald'};
const QUEEN: Outfit = {skin: '#e7b08a', hair: '#1c1c28', top: '#e4224f', topShade: '#a8143a', bottom: '#e4224f', bottomShade: '#a8143a', dress: '#e4224f', crown: 'gold', sunglasses: true, flower: true, hairStyle: 'long'};

// ---------- rig billboards ----------
// Each character is drawn to a canvas. Blink = a second texture with closed eyes swapped in for 4 frames.
function useRigTex(o: Outfit, pose: Pose, look: Look, keyPrefix: string) {
  const key = keyPrefix + JSON.stringify([pose, look]);
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = DW; c.height = DH;
    drawCharacter(c.getContext('2d')!, o, pose, look);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [key]);
}

function blinkOn(f: number, seed: number) {
  // blink every 3-5 s, lasting 4 frames (~130 ms)
  const period = Math.round((3 + (seed % 2)) * FPS) + (seed % 7) * 7;
  return (f + seed * 11) % period < 4;
}

function Figure({o, f, h = 2.6, x = 0, y = 0, z = 0, ry = 0, sx = 1, pose = {}, look = {}, seed = 1, keyId}:
  {o: Outfit; f: number; h?: number; x?: number; y?: number; z?: number; ry?: number; sx?: number; pose?: Pose; look?: Look; seed?: number; keyId: string}) {
  const openTex = useRigTex(o, pose, {...look, blink: 0}, keyId + 'o');
  const closedTex = useRigTex(o, pose, {...look, blink: 1}, keyId + 'c');
  const blink = blinkOn(f, seed);
  const breathe = 1 + 0.006 * Math.sin((f / FPS) * Math.PI * 2 * 0.25 + seed);
  const bob = 0.012 * Math.sin((f / FPS) * Math.PI * 2 * 0.35 + seed);
  const w = h * (DW / DH);
  return (
    <mesh position={[x, y + h * breathe / 2 + bob, z]} rotation={[0, ry, Math.sin(f * 0.02 + seed) * (look.breath ? 0 : 0.004)]} scale={[sx, breathe, 1]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={blink ? closedTex : openTex} transparent alphaTest={0.03} toneMapped={false} />
    </mesh>
  );
}

// Image billboards: props, and drawn scenery layers
function Plate({kind, h, x = 0, y = 0, z = 0, ry = 0}: {kind: 'van' | 'car' | 'yacht' | 'pizza'; h: number; x?: number; y?: number; z?: number; ry?: number}) {
  const tex = useMemo(() => {
    const c = prop(kind); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [kind]);
  const aspect = kind === 'pizza' ? 1 : 640 / 420;
  return (
    <mesh position={[x, y + h / 2, z]} rotation={[0, ry, 0]}>
      <planeGeometry args={[h * aspect, h]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.03} toneMapped={false} />
    </mesh>
  );
}

// ---------- full-bleed 3D sets ----------
function canvasTex(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 512, repeat?: [number, number]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
const wallpaper = () => canvasTex((g, w, h) => {
  g.fillStyle = '#c9b48f'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(120,70,40,0.32)'; g.fillRect(x, 0, 14, h); }
  for (let y = 40; y < h; y += 128) for (let x = 32; x < w; x += 128) { g.fillStyle = 'rgba(255,240,200,0.35)'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
}, 512, 512, [4, 3]);
const woodfloor = () => canvasTex((g, w, h) => {
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#8a5a33' : '#94613a'; g.fillRect(0, i * (h / 12), w, h / 12); g.strokeStyle = 'rgba(40,20,10,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * (h / 12)); g.lineTo(w, i * (h / 12)); g.stroke(); }
}, 512, 512, [6, 6]);
const asphalt = () => canvasTex((g, w, h) => { g.fillStyle = '#2b2f40'; g.fillRect(0, 0, w, h); for (let i = 0; i < 800; i++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '0,0,0'},0.04)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, 512, 512, [10, 10]);
const grass = () => canvasTex((g, w, h) => { g.fillStyle = '#2f5a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(120,190,110,0.35)' : 'rgba(10,30,20,0.35)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 6 + Math.random() * 6); } }, 512, 512, [8, 8]);
const siding = (base: string) => canvasTex((g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 3; for (let y = 0; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, 256, 256, [2, 2]);
const windowsTex = (lit: number) => canvasTex((g, w, h) => {
  g.fillStyle = '#4a4260'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) {
    const on = ((x * 5 + y * 3 + lit) % 4) < 2;
    g.fillStyle = on ? '#ffd77a' : '#222033'; g.fillRect(28 + x * 110, 24 + y * 80, 76, 56);
    g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(28 + x * 110, 24 + y * 80, 76, 56);
    g.beginPath(); g.moveTo(66 + x * 110, 24 + y * 80); g.lineTo(66 + x * 110, 80 + y * 80); g.stroke();
  }
}, 256, 256);

function Particles({f, n = 260, spread = [30, 12, 14]}: {f: number; n?: number; spread?: number[]}) {
  const arr = useMemo(() => {
    const a = new Float32Array(n * 3); let s = 9;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { a[i * 3] = (rnd() - 0.5) * spread[0]; a[i * 3 + 1] = rnd() * spread[1]; a[i * 3 + 2] = (rnd() - 0.2) * spread[2]; }
    return a;
  }, []);
  return (
    <points position={[0, (f * 0.012) % 1.2, 0]}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} count={n} /></bufferGeometry>
      <pointsMaterial size={0.06} color="#ffe9b0" transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

// Bedroom: wallpaper, wood floor, bed, desk, poster, toy shelf, window with moon
function BedroomSet({f}: {f: number}) {
  const wp = useMemo(wallpaper, []);
  const wf = useMemo(woodfloor, []);
  const poster = useMemo(() => canvasTex((g, w, h) => { g.fillStyle = '#f4d98a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e4604a'; g.beginPath(); g.arc(256, 260, 150, 0, 7); g.fill(); g.fillStyle = '#2d5fa6'; g.fillRect(0, 380, w, 132); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }, 512, 512), []);
  return (
    <>
      <color attach="background" args={['#1d1b33']} />
      <fog attach="fog" args={['#1d1b33', 14, 40]} />
      <ambientLight intensity={0.55} color="#cfd7ff" />
      <pointLight position={[2.8, 4.2, -1.2]} intensity={40} color="#ffd9a0" distance={14} />
      <mesh position={[0, 5, -4.2]}><planeGeometry args={[30, 12]} /><meshStandardMaterial map={wp} roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[30, 30]} /><meshStandardMaterial map={wf} roughness={0.8} /></mesh>
      <mesh position={[-3.4, 3.2, -4.1]}><planeGeometry args={[2.6, 2.6]} /><meshBasicMaterial color="#c7dcff" toneMapped={false} /></mesh>
      <mesh position={[-3.4, 3.2, -4.08]}><planeGeometry args={[0.1, 2.6]} /><meshBasicMaterial color="#222" /></mesh>
      <mesh position={[-1.2, 0.9, -4.1]}><planeGeometry args={[1.1, 1.4]} /><meshStandardMaterial map={poster} /></mesh>
      <mesh position={[0, 0.55, -2.6]}><boxGeometry args={[4.9, 1.1, 2.6]} /><meshStandardMaterial color="#5b8fd4" roughness={0.9} /></mesh>
      <mesh position={[0, 1.5, -3.9]}><boxGeometry args={[4.9, 2.5, 0.22]} /><meshStandardMaterial color="#8b5a2b" roughness={0.8} /></mesh>
      <mesh position={[-1.4, 1.2, -3.2]}><boxGeometry args={[1.3, 0.32, 0.8]} /><meshStandardMaterial color="#f5f1e8" /></mesh>
      <mesh position={[3.6, 1.1, -3.2]}><boxGeometry args={[2.2, 2.2, 1.8]} /><meshStandardMaterial color="#8a6b4a" roughness={0.9} /></mesh>
      <mesh position={[3.6, 2.45, -3.2]}><boxGeometry args={[2.4, 0.12, 2.0]} /><meshStandardMaterial color="#6e5236" /></mesh>
      <mesh position={[3.6, 2.7, -3.2]}><sphereGeometry args={[0.22, 12, 10]} /><meshStandardMaterial color="#ffb347" emissive="#ff9a2a" emissiveIntensity={0.6} /></mesh>
      <Particles f={f} n={180} spread={[10, 6, 8]} />
    </>
  );
}

// Kitchen: cabinets, counter, sink window, table with a pizza box
function KitchenSet({f}: {f: number}) {
  const wp = useMemo(() => canvasTex((g, w, h) => { g.fillStyle = '#e8e0cf'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(190,60,50,0.28)'; g.fillRect(x + 6, y + 6, 52, 52); } }, 512, 512, [3, 3]), []);
  const tile = useMemo(() => canvasTex((g, w, h) => { g.fillStyle = '#f1ece0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,80,80,0.4)'; g.lineWidth = 3; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, 512, 512, [6, 6]), []);
  const wood = useMemo(woodfloor, []);
  const win = useMemo(() => windowsTex(3), []);
  return (
    <>
      <color attach="background" args={['#2a2233']} />
      <fog attach="fog" args={['#2a2233', 12, 40]} />
      <ambientLight intensity={0.6} color="#fff1d6" />
      <pointLight position={[0, 4.6, 0.5]} intensity={50} color="#ffe2b0" distance={12} />
      <mesh position={[0, 5, -4.2]}><planeGeometry args={[30, 12]} /><meshStandardMaterial map={wp} roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshStandardMaterial map={wood} roughness={0.7} /></mesh>
      <mesh position={[-1.8, 1.0, -4.1]}><boxGeometry args={[1.6, 1.4, 0.1]} /><meshStandardMaterial map={win} emissive="#ffd77a" emissiveIntensity={0.25} /></mesh>
      <mesh position={[0, 0.9, -3.8]}><boxGeometry args={[5.2, 1.8, 1.2]} /><meshStandardMaterial color="#c9573f" roughness={0.6} /></mesh>
      <mesh position={[0, 1.9, -3.8]}><boxGeometry args={[5.4, 0.16, 1.4]} /><meshStandardMaterial map={tile} roughness={0.4} /></mesh>
      <mesh position={[2.4, 1.6, -3.8]}><boxGeometry args={[1.4, 2.4, 1.2]} /><meshStandardMaterial color="#e9edf2" roughness={0.3} /></mesh>
      <mesh position={[-2.9, 2.6, -3.9]}><boxGeometry args={[1.4, 1.1, 0.5]} /><meshStandardMaterial color="#b98b5a" /></mesh>
      <mesh position={[0, 0.25, -1.2]}><boxGeometry args={[4.4, 0.5, 2.4]} /><meshStandardMaterial color="#ddd4c2" roughness={0.9} /></mesh>
      <mesh position={[-0.8, 0.55, -1.0]}><boxGeometry args={[1.8, 0.14, 1.4]} /><meshStandardMaterial color="#e7d5a8" /></mesh>
      <Particles f={f} n={120} spread={[8, 5, 6]} />
    </>
  );
}

// Street at night: lawn, houses with porches, lamp posts, road, trees, moon
function StreetSet({f, midnight = false}: {f: number; midnight?: boolean}) {
  const road = useMemo(asphalt, []);
  const lawn = useMemo(grass, []);
  const sky = midnight ? '#0b0c24' : '#171a36';
  const w1 = useMemo(() => windowsTex(1), []);
  const w2 = useMemo(() => windowsTex(4), []);
  const sd = useMemo(() => siding('#d7c9a7'), []);
  const sd2 = useMemo(() => siding('#b7715a'), []);
  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 16, 60]} />
      <ambientLight intensity={0.5} color="#b7c4ff" />
      <directionalLight position={[-6, 8, 4]} intensity={0.5} color="#c6d6ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -2]}><planeGeometry args={[60, 60]} /><meshStandardMaterial map={lawn} roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 3.5]} position={[0, 0.01, 6]}><planeGeometry args={[60, 5]} /><meshStandardMaterial map={road} roughness={0.9} /></mesh>
      {/* houses with porches, left and right */}
      {[[-7.5, -11, sd, w1], [0.5, -13, sd2, w2], [8, -10.5, sd, w2]].map(([x, z, t, win], i) => (
        <group key={i} position={[x as number, 0, z as number]}>
          <mesh position={[0, 3.2, 0]}><boxGeometry args={[6, 6.4, 5]} /><meshStandardMaterial map={t as THREE.Texture} roughness={0.9} /></mesh>
          <mesh position={[0, 3.6, 2.52]}><planeGeometry args={[4.4, 4.2]} /><meshStandardMaterial map={win as THREE.Texture} emissive="#ffd77a" emissiveIntensity={0.15} /></mesh>
          <mesh position={[0, 7.4, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[4.9, 2.8, 4]} /><meshStandardMaterial color="#6a3b2c" roughness={0.9} /></mesh>
          <mesh position={[0, 0.5, 3.6]}><boxGeometry args={[6.4, 1.0, 2.6]} /><meshStandardMaterial color="#c2b193" /></mesh>
        </group>
      ))}
      {/* trees */}
      {[[-4.5, -6], [5.5, -6.5], [-11, -4]].map(([x, z], i) => (
        <group key={'t' + i} position={[x, 0, z]}>
          <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.25, 0.32, 2.4, 8]} /><meshStandardMaterial color="#4a3420" /></mesh>
          <mesh position={[0, 3.6, 0]}><sphereGeometry args={[2.1, 14, 10]} /><meshStandardMaterial color={['#2c5a3a', '#345f3c', '#24493a'][i]} roughness={1} /></mesh>
        </group>
      ))}
      {/* lamp posts */}
      {[[-3.2, 0.5], [3.4, 0.5]].map(([x, z], i) => (
        <group key={'l' + i} position={[x, 0, z]}>
          <mesh position={[0, 2.6, 0]}><cylinderGeometry args={[0.08, 0.1, 5.2, 8]} /><meshStandardMaterial color="#2b2b33" /></mesh>
          <mesh position={[0, 5.3, 0]}><sphereGeometry args={[0.34, 14, 10]} /><meshBasicMaterial color="#ffe3a0" toneMapped={false} /></mesh>
          <pointLight position={[0, 4.8, 0.2]} intensity={40} color="#ffd08a" distance={14} />
        </group>
      ))}
      <mesh position={[-9, 12, -26]}><sphereGeometry args={[1.5, 24, 16]} /><meshBasicMaterial color="#fff6d5" toneMapped={false} /></mesh>
      <Particles f={f} n={300} spread={[40, 12, 20]} />
    </>
  );
}

function SetFor({set, f, midnight}: {set: 'bed' | 'kitchen' | 'street'; f: number; midnight?: boolean}) {
  if (set === 'bed') return <BedroomSet f={f} />;
  if (set === 'kitchen') return <KitchenSet f={f} />;
  return <StreetSet f={f} midnight={midnight} />;
}

// ---------- shot container ----------
type Cam = {p0: number[]; p1: number[]; l0: number[]; l1: number[]; fov?: number};
function Shot({dur, set, cam, midnight, children, dom, bgFill}: {
  dur: number; set?: 'bed' | 'kitchen' | 'street' | 'none'; cam: Cam; midnight?: boolean; children?: (f: number) => React.ReactNode; dom?: React.ReactNode; bgFill?: string;
}) {
  const f = useCurrentFrame();
  const e = smoother(f / Math.max(1, dur));
  const p = mix3(cam.p0, cam.p1, e);
  const l = mix3(cam.l0, cam.l1, e);
  const bg = bgFill ?? '#1d1b33';
  return (
    <AbsoluteFill style={{backgroundColor: bg}}>
      {set && set !== 'none' && (
        <AbsoluteFill>
          <ThreeCanvas width={1080} height={1920}>
            <perspectiveCamera {...({makeDefault: true} as any)} position={p} fov={cam.fov ?? 40} onUpdate={(c: THREE.PerspectiveCamera) => c.lookAt(l[0], l[1], l[2])} />
            <SetFor set={set} f={f} midnight={midnight} />
            {children?.(f)}
          </ThreeCanvas>
        </AbsoluteFill>
      )}
      {dom}
    </AbsoluteFill>
  );
}

// ---------- DOM graphics ----------
const card: React.CSSProperties = {background: '#fff', color: '#111', borderRadius: 26, boxShadow: '0 18px 50px rgba(0,0,0,0.55)', border: `6px solid ${INK}`};
const bigNum: React.CSSProperties = {fontFamily, color: YELLOW, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 10px 24px rgba(0,0,0,0.6)', textAlign: 'center', position: 'absolute', left: 0, right: 0, top: '38%', transform: 'translateY(-50%)'};

function LaptopScreen({children, tilt = 0}: {children: React.ReactNode; tilt?: number}) {
  // A laptop lid filling the top half, screen glow on the bottom.
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#2b2f47,#171a2c)'}}>
      <div style={{position: 'absolute', left: 60, right: 60, top: 300, height: 760, borderRadius: 36, background: '#0d1020', border: '18px solid #3a3f5c', boxShadow: '0 0 120px rgba(90,140,255,0.25)', transform: `perspective(1200px) rotateX(${tilt}deg)`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, background: '#f7f7f4', padding: 36, fontFamily: 'Arial, sans-serif'}}>{children}</div>
      </div>
    </AbsoluteFill>
  );
}

function Listing({quoteAt, showPhoto = true}: {quoteAt?: number; showPhoto?: boolean}) {
  const f = useCurrentFrame();
  const title = 'ITEM: 1 LITTLE BROTHER';
  const tc = Math.floor(interpolate(f, [4, 40], [0, title.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const quote = 'Sticky. Loud. Bites sometimes.';
  const qc = quoteAt === undefined ? 0 : Math.floor(interpolate(f, [quoteAt, quoteAt + 60], [0, quote.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <>
      <div style={{color: '#1d4ed8', fontWeight: 800, fontSize: 34, display: 'flex', justifyContent: 'space-between'}}><span>BidBay</span><span style={{color: '#333'}}>Live auction</span></div>
      <div style={{display: 'flex', gap: 24, marginTop: 22}}>
        {showPhoto && <div style={{width: 230, height: 300, borderRadius: 14, background: 'linear-gradient(#f2d9b8,#c9a77c)', border: `4px solid ${INK}`, flexShrink: 0}} />}
        <div style={{flex: 1, minWidth: 0}}>
          <div style={{fontSize: 40, fontWeight: 800, lineHeight: 1.2}}>{title.slice(0, tc)}</div>
          <div style={{fontSize: 32, marginTop: 10, color: '#444'}}>Slightly used.</div>
          <div style={{fontSize: 36, marginTop: 10, color: '#0a7a33', fontWeight: 700}}>Starting bid: $1</div>
          {quoteAt !== undefined && <div style={{marginTop: 22, fontSize: 36, fontStyle: 'italic', minHeight: 90}}>"{quote.slice(0, qc)}"</div>}
        </div>
      </div>
    </>
  );
}

function Bids({values, step}: {values: string[]; step: number}) {
  const f = useCurrentFrame();
  const i = Math.min(values.length - 1, Math.floor(f / step));
  const local = f - i * step;
  const s = interpolate(local, [0, 10], [0.45, 1], {extrapolateRight: 'clamp'});
  return <div style={{...bigNum, fontSize: 230, transform: `translateY(-50%) scale(${s})`}}>{values[i]}</div>;
}

function ClockFace({h0, h1, dur}: {h0: number; h1: number; dur: number}) {
  const f = useCurrentFrame();
  const h = h0 + (h1 - h0) * Math.min(1, f / Math.max(1, dur));
  const hr = ((h % 12) / 12) * 360;
  const mn = ((h * 60) % 60) / 60 * 360;
  return (
    <div style={{position: 'absolute', left: '50%', top: '36%', width: 540, height: 540, marginLeft: -270, marginTop: -270, borderRadius: '50%', background: '#fff', border: `14px solid ${INK}`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', left: '50%', top: '50%', width: 16, height: 150, background: INK, transform: `translate(-50%, -100%) rotate(${hr}deg)`, transformOrigin: '50% 100%', borderRadius: 8}} />
      <div style={{position: 'absolute', left: '50%', top: '50%', width: 12, height: 220, background: '#d33', transform: `translate(-50%, -100%) rotate(${mn}deg)`, transformOrigin: '50% 100%', borderRadius: 6}} />
    </div>
  );
}

function Notification() {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, 10], [-160, 0], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 240, transform: `translateY(${y}px)`, background: '#fff', borderRadius: 30, padding: '34px 40px', border: `6px solid ${INK}`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', fontFamily: 'Arial, sans-serif', fontSize: 54, fontWeight: 700, color: '#111'}}>
      <span style={{color: '#666', fontSize: 32}}>Messages · now</span>
      <div style={{marginTop: 10}}>Mom: home in 10 min 🙂</div>
    </div>
  );
}

function Countdown() {
  const f = useCurrentFrame();
  const digit = f < 42 ? '3' : f < 66 ? '2' : '1';
  const local = f < 42 ? f : f < 66 ? f - 42 : f - 66;
  const s = interpolate(local, [0, 8], [1.6, 1], {extrapolateRight: 'clamp'});
  return <div style={{...bigNum, fontSize: 440, transform: `translateY(-50%) scale(${s})`}}>{digit}</div>;
}

function Stamp() {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 6], [2.4, 1], {extrapolateRight: 'clamp'});
  const o = interpolate(f, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
  return <div style={{...bigNum, top: '34%', color: RED, fontSize: 250, opacity: o, transform: `translateY(-50%) rotate(-8deg) scale(${s})`, WebkitTextStroke: `10px ${INK}`}}>SOLD!</div>;
}

function NameBadge({delay = 0}: {delay?: number}) {
  const f = useCurrentFrame() - delay;
  const o = interpolate(f, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: '22%', opacity: o, ...card, padding: '40px 30px', textAlign: 'center', fontFamily: 'Arial, sans-serif'}}>
      <div style={{fontSize: 40, color: '#666', fontWeight: 700}}>To user…</div>
      <div style={{fontSize: 80, fontWeight: 900, marginTop: 12, color: '#111'}}>MaxIsTheBest_7</div>
    </div>
  );
}

function Flash({at}: {at: number}) {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + 4], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff', opacity: o}} />;
}

function MillionBurst() {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 8], [0.3, 1], {extrapolateRight: 'clamp'});
  return <div style={{...bigNum, fontSize: 170, top: '34%', transform: `translateY(-50%) scale(${s})`}}>$1,000,000</div>;
}

// Subtitle card: one sentence at a time, fully visible after a 100 ms fade-in, no fade-out flicker
function Subtitles({frame}: {frame: number}) {
  const t = frame / FPS;
  const list = cards as {s: number; e: number; words: {w: string; red: boolean}[]}[];
  const active = list.find((c, i) => {
    const next = list[i + 1];
    return t >= c.s - 0.02 && (next ? t < next.s - 0.02 : t <= c.e + 0.2);
  });
  if (!active) return null;
  const op = interpolate(t, [active.s - 0.02, active.s + 0.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: '7.5%', right: '7.5%', top: '68%', transform: 'translateY(-50%)', textAlign: 'center', opacity: op, pointerEvents: 'none'}}>
      <div style={{fontFamily, fontSize: 72, lineHeight: 1.15, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.2em 0.28em'}}>
        {active.words.map((w, i) => (
          <span key={i} style={{color: w.red ? RED : YELLOW, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 6px 14px rgba(0,0,0,0.65)'}}>{w.w}</span>
        ))}
      </div>
    </div>
  );
}

// ---------- timeline: 24 shots (+1 split of the long Max scene), each starts on its first word ----------
export function Main2() {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const blue = '#22304f';
  const shots: {a: number; b: number; node: React.ReactNode}[] = [
    // 1 macro on the laptop: BidBay listing, Max's photo
    {a: 0.0, b: 1.57, node: <Shot dur={sec(1.57)} set="bed" cam={{p0: [0, 1.6, 6.2], p1: [0, 1.6, 6.0], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<LaptopScreen tilt={2}><Listing showPhoto /></LaptopScreen>} />},
    // 2 pulls back from the laptop to Tyler's lit face (smirk)
    {a: 1.57, b: 4.43, node: <Shot dur={sec(2.86)} set="bed" cam={{p0: [0, 1.6, 4.2], p1: [0, 1.6, 7.2], l0: [0, 1.6, 0], l1: [0, 1.6, 0], fov: 40}}>{(f) => <Figure o={TYLER} f={f} h={3.3} keyId="tyler-grin" seed={3} pose={{head: -0.05}} look={{eye: 'sneaky', brow: 'sneaky', mouth: 'smirk'}} />}</Shot>},
    // 3 Tyler at the desk, name tag
    {a: 4.43, b: 6.72, node: <Shot dur={sec(2.29)} set="bed" cam={{p0: [-1.5, 2.2, 8], p1: [-1.3, 2.2, 7.4], l0: [-1, 1.6, 0], l1: [-1, 1.6, 0], fov: 38}}>{(f) => <Figure o={TYLER} f={f} h={2.9} x={-1} keyId="tyler-desk" seed={5} pose={{armR: [0.2, 1.1, 'type'], sit: true, legL: [1.4, 0], legR: [1.4, 0]}} look={{eye: 'open', mouth: 'smirk', brow: 'sneaky'}} />}</Shot>},
    // 4 Max on the floor with a dinosaur toy, name tag
    {a: 6.72, b: 8.8, node: <Shot dur={sec(2.08)} set="bed" cam={{p0: [0, 0.6, 5.4], p1: [0.2, 0.6, 5.1], l0: [0, 0.9, 0], l1: [0, 0.9, 0], fov: 42}}>{(f) => <Figure o={MAX} f={f} h={2.4} x={0.4} keyId="max-floor" seed={7} pose={{armL: [0.8, 0.6, 'open'], armR: [0.5, 0.7, 'open'], sit: true, legL: [1.5, 0], legR: [1.5, 0]}} look={{eye: 'happy', mouth: 'grin', gap: true}} />}</Shot>},
    // 5 kitchen: the last slice, Max grabs it in slow motion
    {a: 8.8, b: 11.22, node: <Shot dur={sec(2.42)} set="kitchen" cam={{p0: [0, 1.9, 6.6], p1: [0.3, 1.9, 6.0], l0: [0, 1.4, -1], l1: [0.4, 1.4, -1.2], fov: 40}}>{(f) => (<><Figure o={MAX} f={f} h={2.3} x={1.2} z={0.4} keyId="max-grab" seed={9} pose={{armR: [0.2, 0.2, 'grab'], armL: [0.9, 0.4, 'open'], sit: true, legL: [1.5, 0], legR: [1.5, 0]}} look={{eye: 'wide', mouth: 'grin', gap: true, sauce: true}} /><Plate kind="pizza" h={0.9} x={-0.6} y={0.9} z={-0.6} /></>)}</Shot>},
    // 6 eye twitch close-up of Tyler, then a glint
    {a: 11.22, b: 12.94, node: <Shot dur={sec(1.72)} set="kitchen" cam={{p0: [0, 2.6, 3.0], p1: [0, 2.6, 2.8], l0: [0, 2.6, 0], l1: [0, 2.6, 0], fov: 34}}>{(f) => <Figure o={TYLER} f={f} h={4.4} keyId="tyler-twitch" seed={11} look={{eye: f % 9 < 4 ? 'sneaky' : 'open', brow: 'sneaky', mouth: 'smirk'}} />}</Shot>},
    // 7 phone POV: Max picking his nose, camera flash
    {a: 12.94, b: 14.49, node: <Shot dur={sec(1.55)} set="bed" cam={{p0: [0, 1.3, 3.8], p1: [0, 1.3, 3.4], l0: [0, 1.3, 0], l1: [0, 1.3, 0], fov: 40}} dom={<Flash at={sec(0.3)} />}>{(f) => <Figure o={MAX} f={f} h={2.7} keyId="max-nose" seed={13} pose={{armR: [1.0, 1.2, 'point'], sit: true, legL: [1.4, 0], legR: [1.4, 0]}} look={{eye: 'sneaky', brow: 'sneaky', mouth: 'smirk'}} />}</Shot>},
    // 8 the listing form being filled over Tyler's shoulder
    {a: 14.49, b: 16.06, node: <Shot dur={sec(1.57)} set="bed" cam={{p0: [0, 1.6, 6.5], p1: [0, 1.6, 6.1], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<LaptopScreen tilt={4}><Listing showPhoto={false} /></LaptopScreen>} />},
    // 9 the quote typed letter by letter, with a Max cut-in
    {a: 16.06, b: 19.12, node: <Shot dur={sec(3.06)} set="bed" cam={{p0: [0, 1.6, 6.4], p1: [0, 1.6, 6.2], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<LaptopScreen tilt={2}><Listing showPhoto quoteAt={sec(0.6)} /></LaptopScreen>} />},
    // 10 ten minutes later: the wall clock sweeps forward
    {a: 19.12, b: 21.4, node: <Shot dur={sec(2.28)} set="bed" cam={{p0: [0, 1.5, 6.6], p1: [0, 1.5, 6.2], l0: [0, 1.5, 0], l1: [0, 1.5, 0]}} dom={<ClockFace h0={9.8} h1={10.0} dur={sec(2.28)} />} />},
    // 11 bid counter $5 -> $50 -> $5,000 with dings
    {a: 21.4, b: 25.58, node: <Shot dur={sec(4.18)} set="bed" cam={{p0: [0, 1.6, 8], p1: [0, 1.6, 7.6], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<Bids values={['$5', '$50', '$5,000']} step={sec(1.35)} />}>{(f) => <Figure o={TYLER} f={f} h={2.6} x={-2.2} z={1.8} keyId="tyler-bids" seed={17} look={{eye: 'wide', mouth: 'o', brow: 'up'}} />}</Shot>},
    // 12 midnight, the house lit, $1,000,000 explodes on the screen
    {a: 25.58, b: 28.61, node: <Shot dur={sec(3.03)} set="street" midnight cam={{p0: [0, 1.6, 9], p1: [0, 1.6, 8.2], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<MillionBurst />} />},
    // 13 news vans and a helicopter spotlight
    {a: 28.61, b: 30.65, node: <Shot dur={sec(2.04)} set="street" midnight cam={{p0: [-2, 2.2, 12], p1: [1, 2.6, 11], l0: [0, 2, 0], l1: [0, 2.5, -3], fov: 42}}>{(f) => (<><Plate kind="car" h={2.2} x={-5} y={0} z={3} /><Plate kind="car" h={2.2} x={4.8} y={0} z={2.2} ry={-0.2} /></>)}</Shot>},
    // 14 scientists at the window with nets
    {a: 30.65, b: 32.66, node: <Shot dur={sec(2.01)} set="street" cam={{p0: [0, 1.7, 6.2], p1: [-0.6, 1.7, 5.7], l0: [-1, 1.7, -10], l1: [-1, 1.7, -10], fov: 40}}>{(f) => (<><Figure o={SCI} f={f} h={3.1} x={-2.2} z={-8.4} keyId="sci-a" seed={19} pose={{armR: [0.9, 1.0, 'point']}} look={{eye: 'wide', mouth: 'shout', brow: 'up'}} /><Figure o={SCI} f={f} h={3.1} x={0.7} z={-8.4} keyId="sci-b" seed={23} pose={{armL: [1.2, 0.4, 'open']}} look={{eye: 'wide', mouth: 'o', brow: 'worried'}} /></>)}</Shot>},
    // 15 an astronaut knocks at the porch door
    {a: 32.66, b: 34.25, node: <Shot dur={sec(1.59)} set="street" cam={{p0: [0, 2.0, 8.8], p1: [0, 2.0, 8.2], l0: [0, 1.8, -10], l1: [0, 1.8, -10], fov: 38}}>{(f) => <Figure o={ASTRO} f={f} h={3.2} z={-8.2} keyId="astro" seed={29} pose={{armR: [0.6, 1.3, 'fist']}} look={{eye: 'open', mouth: 'flat'}} />}</Shot>},
    // 16 the queen waves from a tiny yacht on the lawn puddle
    {a: 34.25, b: 36.48, node: <Shot dur={sec(2.23)} set="street" cam={{p0: [0, 2.6, 13], p1: [0, 2.6, 12.4], l0: [0, 1.6, 0], l1: [0, 1.6, 0], fov: 44}}>{(f) => (<><Plate kind="yacht" h={1.8} x={-1.6} y={0.1} z={1.5} /><Figure o={QUEEN} f={f} h={2.4} x={-1.5} y={0.8} z={1.5} keyId="queen" seed={31} pose={{armR: [1.8, 0.8, 'wave']}} look={{eye: 'happy', mouth: 'grin'}} /></>)}</Shot>},
    // 17 the suit in the car at the curb, lit by a laptop
    {a: 36.48, b: 38.65, node: <Shot dur={sec(2.17)} set="street" midnight cam={{p0: [0, 1.5, 7], p1: [0, 1.5, 6.4], l0: [0, 1.3, 0], l1: [0, 1.3, 0], fov: 38}}>{(f) => (<><Plate kind="car" h={2.6} x={-1.6} z={0.6} /><Figure o={SUIT} f={f} h={3.0} x={-0.9} y={0.4} z={0.4} keyId="suit" seed={37} pose={{armL: [0.6, 1.0, 'type'], armR: [0.4, 0.9, 'type'], sit: true}} look={{eye: 'open', mouth: 'smirk', brow: 'flat'}} /></>)}</Shot>},
    // 18 his screen: "Name your price."
    {a: 38.65, b: 40.9, node: <Shot dur={sec(2.25)} set="street" midnight cam={{p0: [0, 1.6, 6.6], p1: [0, 1.6, 6.2], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<div style={{position: 'absolute', left: 80, right: 80, top: '38%', ...card, padding: 46, fontFamily: 'Arial, sans-serif', fontSize: 56, fontWeight: 700, color: '#111'}}>From: Black Suit<br /><span style={{fontWeight: 400, color: '#444'}}>Name your price.</span></div>} />},
    // 19 Tyler panics, close-up
    {a: 40.9, b: 41.35, node: <Shot dur={sec(0.45)} set="bed" cam={{p0: [0, 1.5, 5.2], p1: [0, 1.5, 4.8], l0: [0, 1.5, 0], l1: [0, 1.5, 0], fov: 40}}>{(f) => <Figure o={TYLER} f={f} h={3.6} keyId="tyler-panic" seed={41} pose={{armL: [2.4, 0.2, 'open'], armR: [2.6, 0.2, 'open']}} look={{eye: 'wide', brow: 'worried', mouth: 'shout'}} />}</Shot>},
    // 20 phone notification
    {a: 41.35, b: 42.96, node: <Shot dur={sec(1.61)} set="bed" cam={{p0: [0, 1.5, 7], p1: [0, 1.5, 6.6], l0: [0, 1.5, 0], l1: [0, 1.5, 0]}} dom={<Notification />}>{(f) => <Figure o={TYLER} f={f} h={3.0} x={-0.2} keyId="tyler-phone" seed={44} look={{eye: "wide", brow: "worried", mouth: "o"}} />}</Shot>},
    // 21 the giant 3 / 2 countdown
    {a: 42.96, b: 46.73, node: <Shot dur={sec(3.77)} set="bed" cam={{p0: [0, 1.6, 8], p1: [0, 1.6, 7], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<Countdown />}>{(f) => <Figure o={TYLER} f={f} h={2.4} x={-0.9} z={1.6} keyId="tyler-count" seed={43} look={{eye: 'wide', mouth: 'flat', brow: 'worried'}} />}</Shot>},
    // 22 SOLD slam, buyer name, Tyler freezes
    {a: 46.73, b: 51.72, node: <Shot dur={sec(4.99)} set="street" cam={{p0: [0, 1.6, 8], p1: [0, 1.6, 7.6], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}} dom={<><Stamp /><NameBadge delay={sec(0.8)} /></>} />},
    // 23 Tyler turns slowly around (the bedroom)
    {a: 51.72, b: 55.84, node: <Shot dur={sec(4.12)} set="bed" cam={{p0: [0, 1.5, 6.4], p1: [0, 1.5, 5.8], l0: [0, 1.5, 0], l1: [0, 1.5, 0]}}>{(f) => {
      const turn = smoother(f / sec(4.12));
      return <Figure o={TYLER} f={f} h={3.2} sx={Math.max(0.1, Math.abs(Math.cos(turn * Math.PI)))} keyId="tyler-turn" seed={47} look={{eye: 'sneaky', mouth: 'flat', brow: 'worried'}} />;
    }}</Shot>},
    // 24 Max on the bed in a paper crown, Mom's card, lip-sync on his lines
    {a: 55.84, b: 61.13, node: <Shot dur={sec(5.29)} set="bed" cam={{p0: [0, 1.7, 7.4], p1: [0, 1.7, 6.6], l0: [0, 1.6, 0], l1: [0, 1.6, 0]}}>{(f) => {
      const talkOn = (f > sec(1.45) && f < sec(3.15)) || f > sec(3.5);
      const talk = talkOn ? 0.5 + 0.5 * Math.sin(f * 1.6) : 0;
      return <Figure o={MAX} f={f} h={2.6} y={1.0} z={-2.6} keyId="max-bed" seed={53} pose={{armR: [1.6, 0.9, 'hold'], sit: true, legL: [1.5, 0], legR: [1.5, 0]}} look={{eye: 'happy', mouth: talkOn ? 'talk' : 'grin', talk, gap: true}} />;
    }}</Shot>},
    // 25 chores: Tyler scrubs at the sink, Max on a pillow throne eating pizza (hold to the end)
    {a: 61.13, b: 64.0, node: <Shot dur={sec(2.87)} set="kitchen" cam={{p0: [0, 1.7, 9], p1: [0, 1.7, 8.4], l0: [0, 1.4, 0], l1: [0, 1.4, 0]}}>{(f) => (<><Figure o={{...TYLER, apron: true}} f={f} h={3.1} x={-1.5} keyId="tyler-apron" seed={59} pose={{armL: [0.8, 0.6, 'open'], armR: [1.2, 0.9, 'open']}} look={{eye: 'open', mouth: 'flat', brow: 'flat'}} /><Figure o={MAX} f={f} h={2.2} x={1.9} z={-0.3} keyId="max-throne" seed={61} pose={{armR: [0.4, 1.2, 'open'], sit: true, legL: [1.5, 0], legR: [1.5, 0]}} look={{eye: 'happy', mouth: 'grin', gap: true, sauce: true}} /></>)}</Shot>},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {shots.map((s, i) => {
        const from = sec(s.a);
        const dur = Math.max(1, sec(s.b) - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <AbsoluteFill>{s.node}</AbsoluteFill>
          </Sequence>
        );
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none'}} />
      <Subtitles frame={frame} />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
}
