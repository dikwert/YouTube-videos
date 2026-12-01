/**
 * The 3D world: real geometry (streets, houses with depth, the car, crystals, the museum) with
 * painted canvas textures, lambert/basic materials, black ink edges on every solid, sky domes,
 * fog-friendly horizons and cardboard character cards (billboards) placed inside the scene.
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {drawChar, CharState} from './chars';
import {drawAlien, drawAstronaut, drawGlorp} from './aliens';

export const INK_COLOR = '#0b0a0c';

const TEX = new Map<string, THREE.Texture>();
function cached(key: string, paint: () => HTMLCanvasElement, repeat?: [number, number]): THREE.Texture {
  const hit = TEX.get(key);
  if (hit) return hit;
  const t = new THREE.CanvasTexture(paint());
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.anisotropy = 8;
  TEX.set(key, t);
  return t;
}

function canvas(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d')!);
  return c;
}

const rnd = (seed: number) => {
  let s = seed | 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ---------- painted textures ----------

/** Vertical sky gradient for a dome: stops given as [offset, colour]. */
export const skyTex = (name: string, stops: [number, string][]) =>
  cached(`sky_${name}`, () =>
    canvas(16, 512, (g) => {
      const grd = g.createLinearGradient(0, 0, 0, 512);
      for (const [o, c] of stops) grd.addColorStop(o, c);
      g.fillStyle = grd;
      g.fillRect(0, 0, 16, 512);
    }),
  );

/** Night sky with stars (for the street and the car windscreen). */
export const starTex = () =>
  cached('stars', () =>
    canvas(512, 512, (g) => {
      const grd = g.createLinearGradient(0, 0, 0, 512);
      grd.addColorStop(0, '#0a1234');
      grd.addColorStop(0.7, '#2a2c5c');
      grd.addColorStop(1, '#b8586c');
      g.fillStyle = grd;
      g.fillRect(0, 0, 512, 512);
      const r = rnd(4);
      for (let i = 0; i < 160; i++) {
        g.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`;
        g.beginPath(); g.arc(r() * 512, r() * 300, 0.8 + r() * 2, 0, Math.PI * 2); g.fill();
      }
    }),
  );

/** Brick house front with lit windows; repeat 1x1 per face. */
export const brickTex = (colour: string, seed: number) =>
  cached(`brick_${colour}_${seed}`, () =>
    canvas(512, 512, (g) => {
      g.fillStyle = colour;
      g.fillRect(0, 0, 512, 512);
      const r = rnd(seed);
      for (let y = 0; y < 512; y += 22) for (let x = (y / 22) % 2 ? -30 : 0; x < 512; x += 60) {
        const k = 0.9 + r() * 0.18;
        g.fillStyle = `rgba(${Math.round(120 * k)},${Math.round(60 * k)},${Math.round(50 * k)},0.18)`;
        g.fillRect(x + 2, y + 2, 56, 18);
      }
      g.strokeStyle = 'rgba(60,30,25,0.55)';
      g.lineWidth = 2;
      for (let y = 0; y < 512; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    }),
  );

/** Facade with a grid of lit windows (warm), some dark. */
export const windowTex = (wall: string, seed: number) =>
  cached(`win_${wall}_${seed}`, () =>
    canvas(512, 512, (g) => {
      g.fillStyle = wall;
      g.fillRect(0, 0, 512, 512);
      const r = rnd(seed);
      for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
        const lit = r() > 0.35;
        const x = 60 + col * 150;
        const y = 70 + row * 150;
        g.fillStyle = '#2a2430';
        g.fillRect(x - 8, y - 8, 96, 116);
        g.fillStyle = lit ? (r() > 0.5 ? '#ffd27a' : '#ffb86b') : '#1e2a40';
        g.fillRect(x, y, 80, 100);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.fillRect(x + 38, y, 4, 100);
      }
      g.fillStyle = '#3a2d26';
      g.fillRect(200, 430, 110, 82);
      g.fillStyle = '#ffd27a';
      g.fillRect(214, 446, 82, 66);
    }),
  );

export const asphaltTex = () =>
  cached('asphalt', () =>
    canvas(512, 512, (g) => {
      g.fillStyle = '#2b2d36';
      g.fillRect(0, 0, 512, 512);
      const r = rnd(9);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.06})`;
        g.fillRect(r() * 512, r() * 512, 2, 2);
      }
      g.fillStyle = 'rgba(255,210,90,0.6)';
      g.fillRect(0, 250, 512, 12);
    }),
  [6, 6]);

export const pavementTex = () =>
  cached('pavement', () =>
    canvas(256, 256, (g) => {
      g.fillStyle = '#8a8393';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(40,30,50,0.45)';
      g.lineWidth = 3;
      for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
    }),
  [4, 4]);

export const grassTex = () =>
  cached('grass', () =>
    canvas(256, 256, (g) => {
      g.fillStyle = '#5a7f3a';
      g.fillRect(0, 0, 256, 256);
      const r = rnd(12);
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = `rgba(${r() > 0.5 ? '120,170,70' : '40,80,30'},0.5)`;
        g.fillRect(r() * 256, r() * 256, 3, 6);
      }
    }),
  [8, 8]);

/** Neon sign (unlit, toneMapped off so the colours stay bright). */
export const neonTex = (text: string, colour: string) =>
  cached(`neon_${text}_${colour}`, () =>
    canvas(512, 160, (g) => {
      g.fillStyle = '#1a0d14';
      g.fillRect(0, 0, 512, 160);
      g.shadowColor = colour;
      g.shadowBlur = 22;
      g.strokeStyle = colour;
      g.lineWidth = 12;
      g.strokeRect(14, 14, 484, 132);
      g.fillStyle = colour;
      g.font = 'bold 96px Arial Black, Arial';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, 256, 84);
    }),
  );

/** Phone / GPS screen with rows of text (unlit). */
export const screenTex = (title: string, lines: string[], accent = '#ffd60a', bg = '#f7f4ec') =>
  cached(`screen_${title}_${lines.join('|')}`, () =>
    canvas(512, 896, (g) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, 512, 896);
      g.fillStyle = accent;
      g.fillRect(0, 0, 512, 150);
      g.fillStyle = '#241726';
      g.font = 'bold 54px Arial, sans-serif';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(title, 36, 78);
      g.font = 'bold 44px Arial, sans-serif';
      lines.forEach((l, i) => {
        g.fillStyle = i === 0 ? '#241726' : '#55506a';
        g.fillText(l, 36, 250 + i * 86);
      });
    }),
  );

/** Round alien door with rivets. */
export const doorTex = () =>
  cached('door', () =>
    canvas(512, 512, (g) => {
      const grd = g.createRadialGradient(256, 256, 40, 256, 256, 256);
      grd.addColorStop(0, '#8c4fb8');
      grd.addColorStop(1, '#4b1d6e');
      g.fillStyle = grd;
      g.fillRect(0, 0, 512, 512);
      g.fillStyle = '#c9a0ff';
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        g.beginPath(); g.arc(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200, 9, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = '#2a0f44'; g.lineWidth = 14;
      g.beginPath(); g.arc(256, 256, 120, 0, Math.PI * 2); g.stroke();
    }),
  );

/** Moon with craters. */
export const moonTex = () =>
  cached('moon', () =>
    canvas(512, 256, (g) => {
      g.fillStyle = '#c9c6d6';
      g.fillRect(0, 0, 512, 256);
      const r = rnd(21);
      for (let i = 0; i < 60; i++) {
        const x = r() * 512, y = r() * 256, rad = 4 + r() * 22;
        g.fillStyle = 'rgba(90,85,110,0.45)';
        g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.beginPath(); g.arc(x + rad * 0.2, y - rad * 0.2, rad * 0.8, 0, Math.PI * 2); g.fill();
      }
    }),
  );

export const earthTex = () =>
  cached('earth', () =>
    canvas(512, 256, (g) => {
      g.fillStyle = '#2e8fd6';
      g.fillRect(0, 0, 512, 256);
      const r = rnd(33);
      g.fillStyle = '#3fae5a';
      for (let i = 0; i < 26; i++) {
        g.beginPath(); g.ellipse(r() * 512, r() * 256, 20 + r() * 50, 10 + r() * 30, r() * 3, 0, Math.PI * 2); g.fill();
      }
    }),
  );

/** Purple planet ground: painted moss and crystal dust. */
export const planetTex = () =>
  cached('planet_ground', () =>
    canvas(512, 512, (g) => {
      g.fillStyle = '#5c2e8a';
      g.fillRect(0, 0, 512, 512);
      const r = rnd(41);
      for (let i = 0; i < 2200; i++) {
        g.fillStyle = `rgba(${r() > 0.5 ? '200,140,255' : '30,10,60'},${0.08 + r() * 0.18})`;
        g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 4, 0, Math.PI * 2); g.fill();
      }
    }),
  [10, 10]);

export const plankTex = () =>
  cached('planks', () =>
    canvas(256, 256, (g) => {
      g.fillStyle = '#b77a4a';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(60,30,15,0.7)';
      g.lineWidth = 3;
      for (let y = 0; y <= 256; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    }),
  [4, 4]);

// ---------- ink + primitives ----------

/** Black ink outline on every edge of a solid box (the 3D ink pass). */
const Ink: React.FC<{s: [number, number, number]}> = ({s}) => {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(s[0], s[1], s[2])), [s[0], s[1], s[2]]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color={INK_COLOR} />
    </lineSegments>
  );
};

export const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; r?: number; ink?: boolean; emissive?: string; opacity?: number}> = ({p, s, c, r = 0, ink = true, emissive, opacity}) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh>
      <boxGeometry args={s} />
      <meshLambertMaterial color={c} emissive={emissive ?? '#000000'} transparent={opacity !== undefined} opacity={opacity ?? 1} />
    </mesh>
    {ink && <Ink s={s} />}
  </group>
);

/** Textured box: a material per face (sides, top, front, back) so windows face the street. */
export const TexBox: React.FC<{p: [number, number, number]; s: [number, number, number]; side: THREE.Texture; front: THREE.Texture; top?: string; r?: number}> = ({p, s, side, front, top = '#6b5a66', r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh>
      <boxGeometry args={s} />
      <meshLambertMaterial attach="material-0" map={side} />
      <meshLambertMaterial attach="material-1" map={side} />
      <meshLambertMaterial attach="material-2" color={top} />
      <meshLambertMaterial attach="material-3" map={side} />
      <meshLambertMaterial attach="material-4" map={front} />
      <meshLambertMaterial attach="material-5" map={front} />
    </mesh>
    <Ink s={s} />
  </group>
);

export const Cyl: React.FC<{p: [number, number, number]; r: number; h: number; c: string; rot?: [number, number, number]; seg?: number; emissive?: string; opacity?: number}> = ({p, r, h, c, rot = [0, 0, 0], seg = 20, emissive, opacity}) => (
  <mesh position={p} rotation={rot}>
    <cylinderGeometry args={[r, r, h, seg]} />
    <meshLambertMaterial color={c} emissive={emissive ?? '#000000'} transparent={opacity !== undefined} opacity={opacity ?? 1} />
  </mesh>
);

export const Cone: React.FC<{p: [number, number, number]; r: number; h: number; c: string; rot?: [number, number, number]; emissive?: string; seg?: number}> = ({p, r, h, c, rot = [0, 0, 0], emissive, seg = 6}) => (
  <mesh position={p} rotation={rot}>
    <coneGeometry args={[r, h, seg]} />
    <meshLambertMaterial color={c} emissive={emissive ?? '#000000'} />
  </mesh>
);

export const Sphere: React.FC<{p: [number, number, number]; r: number; c: string; emissive?: string; opacity?: number; basic?: boolean}> = ({p, r, c, emissive, opacity, basic}) => (
  <mesh position={p}>
    <sphereGeometry args={[r, 24, 16]} />
    {basic ? (
      <meshBasicMaterial color={c} toneMapped={false} transparent={opacity !== undefined} opacity={opacity ?? 1} />
    ) : (
      <meshLambertMaterial color={c} emissive={emissive ?? '#000000'} transparent={opacity !== undefined} opacity={opacity ?? 1} />
    )}
  </mesh>
);

export const Rock: React.FC<{p: [number, number, number]; r: number; c: string; seed?: number}> = ({p, r, c, seed = 1}) => {
  const rot = seed * 1.3;
  return (
    <group position={p} rotation={[rot, rot * 0.7, 0]}>
      <mesh>
        <dodecahedronGeometry args={[r, 0]} />
        <meshLambertMaterial color={c} flatShading />
      </mesh>
      <Ink s={[r * 1.6, r * 1.6, r * 1.6]} />
    </group>
  );
};

/** A flat picture plane with a texture (unlit). */
export const Pic: React.FC<{p: [number, number, number]; s: [number, number]; tex: THREE.Texture; ry?: number; rx?: number}> = ({p, s, tex, ry = 0, rx = 0}) => (
  <mesh position={p} rotation={[rx, ry, 0]}>
    <planeGeometry args={s} />
    <meshBasicMaterial map={tex} toneMapped={false} />
  </mesh>
);

// ---------- sky ----------

export const SkyDome: React.FC<{tex: THREE.Texture}> = ({tex}) => (
  <mesh>
    <sphereGeometry args={[420, 32, 20]} />
    <meshBasicMaterial map={tex} side={THREE.BackSide} depthWrite={false} toneMapped={false} />
  </mesh>
);

export const SunDisc: React.FC<{p: [number, number, number]; r?: number; c?: string}> = ({p, r = 9, c = '#fff3c4'}) => (
  <mesh position={p}>
    <sphereGeometry args={[r, 24, 16]} />
    <meshBasicMaterial color={c} toneMapped={false} />
  </mesh>
);

/** Clouds as painted puffs in a band (3D billboards that drift). */
export const Clouds: React.FC<{seed: number; n: number; span: number; y: [number, number]; z?: number}> = ({seed, n, span, y, z = -60}) => {
  const r = rnd(seed);
  const items = Array.from({length: n}, () => ({
    x: (r() - 0.5) * span * 2,
    y: y[0] + r() * (y[1] - y[0]),
    z: z + (r() - 0.5) * 40,
    s: 6 + r() * 8,
  }));
  return (
    <>
      {items.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]}>
          <Sphere p={[0, 0, 0]} r={c.s} c="#ffffff" emissive="#dfe6f0" />
          <Sphere p={[c.s * 0.8, -c.s * 0.2, 0.5]} r={c.s * 0.7} c="#ffffff" emissive="#dfe6f0" />
          <Sphere p={[-c.s * 0.8, -c.s * 0.25, -0.5]} r={c.s * 0.65} c="#ffffff" emissive="#dfe6f0" />
        </group>
      ))}
    </>
  );
};

// ---------- characters (cardboard cards) ----------

/** Generic cardboard card: canvas painted once per key, placed upright on the ground at `feet`. */
export const Sprite: React.FC<{k: string; make: () => HTMLCanvasElement; feet: [number, number, number]; height: number; ry?: number}> = ({k, make, feet, height, ry = 0}) => {
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(make());
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  const w = height * (300 / 400);
  return (
    <mesh position={[feet[0], feet[1] + height / 2, feet[2]]} rotation={[0, ry, 0]}>
      <planeGeometry args={[w, height]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.35} toneMapped={false} />
    </mesh>
  );
};

/** Kevin, or any bean-head character from chars.ts. */
export const Person: React.FC<{st: CharState; feet: [number, number, number]; height: number; ry?: number}> = ({st, feet, height, ry = 0}) => {
  const m = Math.round((st.mouth ?? 0) * 4) / 4;
  const key = [st.kind, st.pose, st.expr, m, st.variant ?? 0, st.blink ? 1 : 0].join('|');
  return <Sprite k={key} make={() => drawChar(st)} feet={feet} height={height} ry={ry} />;
};

export const Alien: React.FC<{seed: number; feet: [number, number, number]; height: number; mouth?: number; ry?: number}> = ({seed, feet, height, mouth = 0, ry = 0}) => {
  const m = Math.round(mouth * 4) / 4;
  return <Sprite k={`alien_${seed}_${m}`} make={() => drawAlien(seed, m)} feet={feet} height={height} ry={ry} />;
};

export const Glorp: React.FC<{feet: [number, number, number]; height: number; mouth?: number; ry?: number}> = ({feet, height, mouth = 0, ry = 0}) => {
  const m = Math.round(mouth * 4) / 4;
  return <Sprite k={`glorp_${m}`} make={() => drawGlorp(m)} feet={feet} height={height} ry={ry} />;
};

export const Astronaut: React.FC<{feet: [number, number, number]; height: number; wave?: number}> = ({feet, height, wave = 0}) => {
  const a = Math.round(wave * 4) / 4;
  return <Sprite k={`astro_${a}`} make={() => drawAstronaut(a)} feet={feet} height={height} />;
};

// ---------- scenery pieces ----------

/** A brick house with a sloped roof, windows on the front and a chimney. */
export const House: React.FC<{p: [number, number, number]; s: [number, number, number]; colour: string; seed: number; r?: number}> = ({p, s, colour, seed, r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    <TexBox p={[0, s[1] / 2, 0]} s={s} side={brickTex(colour, seed)} front={windowTex(colour, seed + 3)} r={0} />
    <mesh position={[0, s[1] + 1.1, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[s[0] * 0.78, 2.2, 4]} />
      <meshLambertMaterial color="#7a3b2e" />
    </mesh>
    <Box p={[s[0] * 0.28, s[1] + 1.4, -s[2] * 0.2]} s={[0.9, 2.2, 0.9]} c="#5a4a52" />
  </group>
);

/** Lamp post with a warm glowing head and a light. */
export const Lamp: React.FC<{p: [number, number, number]}> = ({p}) => (
  <group position={p}>
    <Cyl p={[0, 2.6, 0]} r={0.09} h={5.2} c="#2b2d36" />
    <Box p={[0, 5.2, 0]} s={[0.6, 0.2, 0.6]} c="#2b2d36" />
    <Sphere p={[0, 5.0, 0]} r={0.35} c="#ffe08a" emissive="#ffc64a" basic />
    <pointLight position={[0, 4.8, 0.5]} intensity={6} distance={14} color="#ffc66b" />
  </group>
);

/** The yellow hatchback: body, cabin, glass, wheels (rotating), headlights, pizza sign on the roof. */
export const Car: React.FC<{p: [number, number, number]; ry?: number; spin?: number; sign?: boolean}> = ({p, ry = 0, spin = 0, sign = true}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.7, 0]} s={[1.9, 0.75, 4.1]} c="#f2c230" />
    <Box p={[0, 1.36, -0.25]} s={[1.7, 0.62, 2.1]} c="#f7d96a" />
    <Box p={[0, 1.36, -0.27]} s={[1.74, 0.42, 2.02]} c="#9fd3f0" ink={false} />
    <Box p={[0, 1.7, 0.1]} s={[0.1, 0.05, 0.05]} c="#222" ink={false} />
    {sign && (
      <group position={[0, 1.7, -0.3]}>
        <Box p={[0, 0, 0]} s={[0.8, 0.12, 0.8]} c="#2b2d36" />
        <Cone p={[0, 0.5, 0]} r={0.55} h={0.9} c="#ffd60a" emissive="#806000" seg={4} />
      </group>
    )}
    {[[-0.98, 0.33, -1.25], [0.98, 0.33, -1.25], [-0.98, 0.33, 1.25], [0.98, 0.33, 1.25]].map((w, i) => (
      <group key={i} position={[w[0], w[1], w[2]]} rotation={[0, 0, Math.PI / 2]}>
        <mesh rotation={[0, 0, spin]}>
          <cylinderGeometry args={[0.36, 0.36, 0.28, 16]} />
          <meshLambertMaterial color="#1d1d22" />
        </mesh>
        <mesh rotation={[0, 0, spin]}>
          <cylinderGeometry args={[0.16, 0.16, 0.3, 10]} />
          <meshLambertMaterial color="#9aa0aa" />
        </mesh>
      </group>
    ))}
    <Sphere p={[-0.6, 0.85, 2.02]} r={0.14} c="#fff6cc" emissive="#ffe9a0" basic />
    <Sphere p={[0.6, 0.85, 2.02]} r={0.14} c="#fff6cc" emissive="#ffe9a0" basic />
  </group>
);

/** UFO with a glowing cyan dome and a green tractor beam (open cone, additive feel). */
export const UFO: React.FC<{p: [number, number, number]; beamLen: number; beamOpacity?: number}> = ({p, beamLen, beamOpacity = 0.4}) => (
  <group position={p}>
    <Cyl p={[0, 0, 0]} r={6} h={0.9} c="#9aa3b8" seg={32} />
    <Cyl p={[0, 0.7, 0]} r={3.2} h={0.9} c="#cfd6e4" seg={32} />
    <Sphere p={[0, 1.1, 0]} r={2} c="#7ff3ff" emissive="#1fb0c8" opacity={0.85} />
    <mesh position={[0, -beamLen / 2 - 0.5, 0]}>
      <cylinderGeometry args={[1.2, 6.5, beamLen, 36, 1, true]} />
      <meshBasicMaterial color="#6dff8f" transparent opacity={beamOpacity} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

/** Satellite: a box body and two solar panels. */
export const Satellite: React.FC<{p: [number, number, number]; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0, 0]} s={[1.6, 1.6, 1.6]} c="#c9d2de" />
    <Box p={[-3.2, 0, 0]} s={[3.2, 0.12, 1.6]} c="#2a4fa3" />
    <Box p={[3.2, 0, 0]} s={[3.2, 0.12, 1.6]} c="#2a4fa3" />
    <Cyl p={[0, 1.2, 0]} r={0.08} h={1.2} c="#eee" />
  </group>
);

/** Round alien house with a giant round door facing the camera. */
export const RoundDoor: React.FC<{p: [number, number, number]; r?: number; open?: number}> = ({p, r = 4, open = 0}) => (
  <group position={p}>
    <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[r + 1.1, r + 1.1, 1.0, 40]} />
      <meshLambertMaterial color="#6a2f9a" />
    </mesh>
    <mesh position={[open * r * 0.8, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[r, r, 0.6, 40]} />
      <meshBasicMaterial map={doorTex()} toneMapped={false} />
    </mesh>
    <Sphere p={[r - 0.8, -0.3, 0.7]} r={0.28} c="#ffd60a" emissive="#ffb300" basic />
  </group>
);

/** Glass museum case with spotlights, a pizza box and a pedestal. */
export const GlassCase: React.FC<{p: [number, number, number]}> = ({p}) => (
  <group position={p}>
    <Box p={[0, 0.5, 0]} s={[2.8, 1.0, 2.2]} c="#3a3150" />
    <Box p={[0, 1.6, 0]} s={[2.4, 1.8, 1.9]} c="#c9e8ff" opacity={0.28} />
    <Box p={[0, 1.0, 0]} s={[1.2, 0.18, 0.9]} c="#e8b36a" />
    <Box p={[0, 1.12, 0]} s={[1.0, 0.04, 0.7]} c="#ffd060" />
    <spotLight position={[0, 6, 2]} angle={0.5} penumbra={0.6} intensity={60} color="#ffe9a0" />
    <pointLight position={[0, 2.5, 2]} intensity={5} distance={9} color="#ffe9a0" />
  </group>
);

/** Floating crystals: tall octahedrons on stems, emissive pink/cyan. */
export const Crystal: React.FC<{p: [number, number, number]; h: number; c: string; ry?: number}> = ({p, h, c, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, h * 0.2, 0]} r={0.12} h={h * 0.4} c="#3a1f55" />
    <mesh position={[0, h * 0.7, 0]} rotation={[0, ry, 0]}>
      <octahedronGeometry args={[h * 0.3, 0]} />
      <meshLambertMaterial color={c} emissive={c} emissiveIntensity={0.35} flatShading />
    </mesh>
    <Ink s={[h * 0.5, h * 0.9, h * 0.5]} />
  </group>
);

/** Round scene floor, purple, with painted ground. */
export const PlanetGround: React.FC<{y?: number; size?: number}> = ({y = 0, size = 260}) => (
  <mesh position={[0, y, -40]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[size, size]} />
    <meshLambertMaterial map={planetTex()} />
  </mesh>
);
