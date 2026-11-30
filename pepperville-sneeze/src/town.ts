// The painted 3D town: sky dome, grass, cobbled square, houses with ink edges,
// the clock tower with real hands, a bakery, pepper fields, pollen and clouds.
import * as THREE from 'three';
import {drawBoard} from './people';

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(c: HTMLCanvasElement | OffscreenCanvas, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c as HTMLCanvasElement);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

function cobbleTexture() {
  const c = canvas(512, 512);
  const g = c.getContext('2d')!;
  const r = rng(11);
  g.fillStyle = '#8f7e68';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 520; i++) {
    const x = r() * 512, y = r() * 512, rx = 14 + r() * 12, ry = 10 + r() * 8;
    const v = 120 + r() * 60;
    g.beginPath();
    g.ellipse(x, y, rx, ry, r() * 3, 0, Math.PI * 2);
    g.fillStyle = `rgb(${v + 14},${v + 2},${v - 22})`;
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(35,25,18,0.85)';
    g.stroke();
    g.beginPath();
    g.ellipse(x - rx * 0.3, y - ry * 0.3, rx * 0.4, ry * 0.3, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,240,210,0.16)';
    g.fill();
  }
  return tex(c, [18, 18]);
}

function grassTexture() {
  const c = canvas(256, 256);
  const g = c.getContext('2d')!;
  const r = rng(5);
  g.fillStyle = '#7aa64a';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = r() * 256, y = r() * 256;
    g.strokeStyle = r() < 0.5 ? 'rgba(60,110,40,0.55)' : 'rgba(170,205,100,0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 6);
    g.stroke();
  }
  return tex(c, [70, 70]);
}

function wallTexture(base: string, cols: number, rows: number, seed: number, door = true, windows = true) {
  const c = canvas(512, 512);
  const g = c.getContext('2d')!;
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  // painted plaster mottling and courses
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '60,40,30'},${0.03 + r() * 0.05})`;
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, 8 + r() * 24, 6 + r() * 16, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = 'rgba(70,50,40,0.12)';
  g.lineWidth = 2;
  for (let y = 40; y < 512; y += 40) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y + (r() - 0.5) * 3);
    g.stroke();
  }
  if (windows) {
    const cw = 512 / cols, rh = 512 / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = (col + 0.5) * cw;
        const cy = (row + 0.6) * rh;
        const isDoor = door && row === 0 && col === Math.floor(cols / 2);
        if (isDoor) {
          g.fillStyle = '#5b3b26';
          g.fillRect(cx - 26, cy - 40, 52, 86);
          g.fillStyle = '#e8c35a';
          g.beginPath();
          g.arc(cx + 14, cy + 6, 4, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = 'rgba(0,0,0,0.25)';
          g.fillRect(cx - 26, cy + 42, 52, 6);
          continue;
        }
        g.fillStyle = '#f4ecd8';
        g.fillRect(cx - 24, cy - 30, 48, 56);
        const glass = g.createLinearGradient(cx - 20, cy - 26, cx + 20, cy + 22);
        glass.addColorStop(0, '#bfe6fb');
        glass.addColorStop(1, '#3f6f96');
        g.fillStyle = glass;
        g.fillRect(cx - 19, cy - 25, 38, 46);
        g.fillStyle = 'rgba(255,255,255,0.55)';
        g.fillRect(cx - 14, cy - 20, 6, 30);
        g.fillStyle = '#f4ecd8';
        g.fillRect(cx - 1.5, cy - 25, 3, 46);
        g.fillRect(cx - 19, cy - 2, 38, 3);
        // shutters
        const sh = r() < 0.5 ? '#3f7a6d' : '#a53d33';
        g.fillStyle = sh;
        g.fillRect(cx - 32, cy - 28, 10, 54);
        g.fillRect(cx + 22, cy - 28, 10, 54);
        // flower box
        g.fillStyle = '#7a4a2a';
        g.fillRect(cx - 28, cy + 30, 56, 10);
        for (let k = 0; k < 9; k++) {
          const pal = ['#e0457b', '#f2c94c', '#f08a4b', '#ffffff', '#c34fa8'];
          g.fillStyle = pal[Math.floor(r() * pal.length)];
          g.beginPath();
          g.arc(cx - 24 + k * 6 + r() * 3, cy + 26 + r() * 4, 4 + r() * 2, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#3c7a3c';
        g.fillRect(cx - 26, cy + 34, 52, 4);
      }
    }
  }
  // grime at the base
  const gg = g.createLinearGradient(0, 430, 0, 512);
  gg.addColorStop(0, 'rgba(40,30,20,0)');
  gg.addColorStop(1, 'rgba(40,30,20,0.35)');
  g.fillStyle = gg;
  g.fillRect(0, 430, 512, 82);
  return tex(c);
}

function roofTexture(base: string) {
  const c = canvas(256, 256);
  const g = c.getContext('2d')!;
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    g.strokeStyle = 'rgba(60,20,10,0.45)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y);
    g.stroke();
    for (let x = (y / 16) % 2 ? 0 : 16; x < 256; x += 32) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 16);
      g.stroke();
    }
  }
  return tex(c, [3, 2]);
}

function clockFaceTexture() {
  const c = canvas(512, 512);
  const g = c.getContext('2d')!;
  g.fillStyle = '#fbf6e6';
  g.beginPath();
  g.arc(256, 256, 250, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#1b1416';
  g.lineWidth = 16;
  g.stroke();
  g.fillStyle = '#1b1416';
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    g.beginPath();
    g.arc(256 + Math.cos(a) * 198, 256 + Math.sin(a) * 198, h % 3 === 0 ? 18 : 11, 0, Math.PI * 2);
    g.fill();
  }
  g.font = '900 64px Arial, Helvetica, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    g.fillText(String(h), 256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150);
  }
  return tex(c);
}

function cloudTexture(seed: number) {
  const c = canvas(512, 256);
  const g = c.getContext('2d')!;
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const x = 120 + r() * 280, y = 130 + (r() - 0.5) * 50, rad = 50 + r() * 50;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fillStyle = '#fff7ea';
    g.fill();
    g.beginPath();
    g.arc(x + rad * 0.2, y + rad * 0.3, rad * 0.8, 0, Math.PI * 2);
    g.fillStyle = 'rgba(232,206,176,0.55)';
    g.fill();
  }
  return tex(c);
}

function glowTexture() {
  const c = canvas(256, 256);
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,250,220,1)');
  gr.addColorStop(0.25, 'rgba(255,230,160,0.9)');
  gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return tex(c);
}

function boardTexture(lines: string[], bg: string) {
  const c = canvas(1024, 512);
  const g = c.getContext('2d')!;
  drawBoard(g as unknown as CanvasRenderingContext2D, lines, 1024, 512, bg);
  return tex(c);
}

function edges(mesh: THREE.Mesh, threshold = 24) {
  const e = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry, threshold),
    new THREE.LineBasicMaterial({color: 0x0b080c}),
  );
  mesh.add(e);
  return e;
}

export type Town = ReturnType<typeof buildTown>;

export function buildTown(scene: THREE.Scene) {
  const r = rng(2026);
  const toon = (color: string | number, map?: THREE.Texture) =>
    new THREE.MeshToonMaterial({color, map: map ?? null});
  const group = new THREE.Group();
  scene.add(group);

  // grass and cobbled square
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), toon('#ffffff', grassTexture()));
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(12.5, 64), toon('#ffffff', cobbleTexture()));
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.03;
  group.add(plaza);
  const rim = new THREE.Mesh(new THREE.RingGeometry(12.2, 12.7, 64), new THREE.MeshBasicMaterial({color: 0x2a1e18}));
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.035;
  group.add(rim);
  // a stone well-stone fountain plinth in the middle of the square
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.6, 24), toon('#d9cfbb', wallTexture('#d9cfbb', 2, 1, 3, false, false)));
  plinth.position.set(0, 0.3, -2.8);
  group.add(plinth);
  edges(plinth);

  // houses in two rows, facing the square
  const houseDefs: {x: number; z: number; w: number; h: number; d: number; wall: string; roof: string; rot: number}[] = [];
  const walls = ['#e7b46e', '#d98c6b', '#cdd9a4', '#b9d3d9', '#e9d7b8', '#d6a6a1', '#c9b48a', '#a9c3a1'];
  const roofs = ['#a24a30', '#8f3f2a', '#6a3f2e', '#9c5b38'];
  for (const side of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const z = -40 + k * 10.5 + (r() - 0.5) * 2;
      houseDefs.push({
        x: side * (19 + r() * 4), z, w: 6.4 + r() * 1.6, h: 7 + r() * 3, d: 7.2,
        wall: walls[Math.floor(r() * walls.length)], roof: roofs[Math.floor(r() * roofs.length)],
        rot: side < 0 ? Math.PI / 2 : -Math.PI / 2,
      });
    }
  }
  for (let k = 0; k < 2; k++) {
    houseDefs.push({x: -28 + k * 5, z: -48, w: 7, h: 9, d: 7, wall: walls[k], roof: roofs[k], rot: 0});
    houseDefs.push({x: 26 - k * 4, z: -46, w: 7, h: 8.4, d: 7, wall: walls[k + 3], roof: roofs[k + 2], rot: 0});
  }
  const houses: THREE.Object3D[] = [];
  for (const hd of houseDefs) {
    const cols = Math.max(2, Math.round(hd.w / 2.2));
    const rows = Math.max(2, Math.round(hd.h / 3.1));
    const wall = new THREE.Mesh(new THREE.BoxGeometry(hd.w, hd.h, hd.d), toon('#ffffff', wallTexture(hd.wall, cols, rows, Math.floor(r() * 1e6))));
    wall.position.set(hd.x, hd.h / 2, hd.z);
    wall.rotation.y = hd.rot;
    edges(wall);
    group.add(wall);
    // pitched roof: extruded triangle along the house depth
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-hd.w / 2 - 0.5, 0);
    roofShape.lineTo(hd.w / 2 + 0.5, 0);
    roofShape.lineTo(0, 3.2);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {depth: hd.d + 0.9, bevelEnabled: false});
    roofGeo.translate(0, 0, -(hd.d + 0.9) / 2);
    const roof = new THREE.Mesh(roofGeo, toon('#ffffff', roofTexture(hd.roof)));
    roof.position.set(hd.x, hd.h, hd.z);
    roof.rotation.y = hd.rot;
    edges(roof, 30);
    group.add(roof);
    houses.push(wall);
  }

  // bakery (left of the square) with striped awning and sign
  const bakeryWall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 6, 6), toon('#ffffff', wallTexture('#f1d7a5', 2, 2, 77)));
  bakeryWall.position.set(-13.3, 3, -6.5);
  bakeryWall.rotation.y = Math.PI / 2 - 0.12;
  edges(bakeryWall);
  group.add(bakeryWall);
  const awningC = canvas(256, 64);
  const ag = awningC.getContext('2d')!;
  for (let k = 0; k < 8; k++) {
    ag.fillStyle = k % 2 ? '#f5efe0' : '#c4382f';
    ag.fillRect(k * 32, 0, 32, 64);
  }
  const awning = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.2, 2.2), toon('#ffffff', tex(awningC)));
  awning.position.set(-11.9, 3.9, -6.4);
  awning.rotation.y = Math.PI / 2 - 0.12;
  group.add(awning);
  const bakerySign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.5), new THREE.MeshBasicMaterial({map: boardTexture(['BAKERY'], '#fbe6b3')}));
  bakerySign.position.set(-10.2, 5.4, -6.5);
  bakerySign.rotation.y = Math.PI / 2 - 0.12;
  group.add(bakerySign);

  // clock tower in the back of the square
  const towerX = 0, towerZ = -62;
  const tower = new THREE.Group();
  tower.position.set(towerX, 0, towerZ);
  tower.scale.setScalar(1.7);
  group.add(tower);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(7, 26, 7), toon('#ffffff', wallTexture('#e9dcc0', 2, 6, 91, false, false)));
  shaft.position.y = 13;
  tower.add(shaft);
  edges(shaft);
  const belfry = new THREE.Mesh(new THREE.BoxGeometry(5.4, 4.2, 5.4), toon('#d8c29a'));
  belfry.position.y = 28.1;
  tower.add(belfry);
  edges(belfry);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(4.2, 7, 4), toon('#6d3b2a', roofTexture('#8e4a33')));
  spire.position.y = 33.5;
  spire.rotation.y = Math.PI / 4;
  tower.add(spire);
  edges(spire, 30);
  const faceZ = 3.56;
  const face = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), new THREE.MeshBasicMaterial({map: clockFaceTexture()}));
  face.position.set(0, 18, faceZ);
  tower.add(face);
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.14, 8, 64), new THREE.MeshBasicMaterial({color: 0x1b1416}));
  rimRing.position.set(0, 18, faceZ + 0.02);
  tower.add(rimRing);
  const hourPivot = new THREE.Group();
  hourPivot.position.set(0, 18, faceZ + 0.06);
  tower.add(hourPivot);
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.3, 0.08), new THREE.MeshBasicMaterial({color: 0x1b1416}));
  hourHand.position.y = 0.6;
  hourPivot.add(hourHand);
  const minPivot = new THREE.Group();
  minPivot.position.set(0, 18, faceZ + 0.08);
  tower.add(minPivot);
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.95, 0.08), new THREE.MeshBasicMaterial({color: 0xb3262e}));
  minHand.position.y = 0.95;
  minPivot.add(minHand);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({color: 0x1b1416}));
  hub.position.set(0, 18, faceZ + 0.1);
  tower.add(hub);

  // bench next to where Gary sits
  const bench = new THREE.Group();
  bench.position.set(-4.5, 0, 3.5);
  group.add(bench);
  const wood = toon('#8a5a34');
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.56), wood);
  seat.position.y = 0.5;
  bench.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.62, 0.1), wood);
  back.position.set(0, 0.9, -0.26);
  bench.add(back);
  for (const x of [-0.85, 0.85]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.5), toon('#4a3020'));
    leg.position.set(x, 0.25, 0);
    bench.add(leg);
  }
  edges(seat);
  edges(back);

  // trees and lamp posts around the square
  const trees: THREE.Group[] = [];
  for (let k = 0; k < 14; k++) {
    const t = new THREE.Group();
    const side = k % 2 ? 1 : -1;
    t.position.set(side * (9 + r() * 22), 0, -26 + r() * 52);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.4, 8), toon('#6b4a2e'));
    trunk.position.y = 1.2;
    t.add(trunk);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1 + r() * 0.7, 1), toon(['#5f9a3e', '#7fb24a', '#3f7d3a'][k % 3]));
    crown.position.y = 3.4;
    t.add(crown);
    group.add(t);
    trees.push(t);
  }
  for (const x of [5, -5]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.2, 8), toon('#2b2a33'));
    post.position.set(x, 1.6, 5.4);
    group.add(post);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), new THREE.MeshBasicMaterial({color: 0xfff1c2}));
    lamp.position.set(x, 3.4, 5.4);
    group.add(lamp);
  }

  // pepper fields on the far sides of the town
  const bush = new THREE.IcosahedronGeometry(0.95, 1);
  const pepperGeo = new THREE.SphereGeometry(0.16, 8, 6);
  const N = 1100;
  const bushes = new THREE.InstancedMesh(bush, toon('#5d9a3c'), N);
  const peppers = new THREE.InstancedMesh(pepperGeo, toon('#d6242f'), N * 3);
  const m = new THREE.Matrix4();
  let pi = 0;
  for (let i = 0; i < N; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (26 + r() * 70), z = -62 - r() * 70, s = 0.8 + r() * 0.6;
    m.makeScale(s, s * 0.8, s).setPosition(x, 0.7 * s, z);
    bushes.setMatrixAt(i, m);
    for (let p = 0; p < 3; p++) {
      const px = x + (r() - 0.5) * 1.6, py = 0.9 + r() * 0.9, pz = z + (r() - 0.5) * 1.6;
      m.makeTranslation(px, py, pz);
      peppers.setMatrixAt(pi++, m);
    }
  }
  bushes.instanceMatrix.needsUpdate = true;
  peppers.instanceMatrix.needsUpdate = true;
  group.add(bushes, peppers);
  const fields = [bushes, peppers];

  // sky: gradient dome with a sun glow
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: {value: new THREE.Color('#3f86d6')},
      horizon: {value: new THREE.Color('#ffe2a8')},
      sunDir: {value: new THREE.Vector3(0.25, 0.4, -0.6).normalize()},
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; varying vec3 vDir;
      void main(){ float h = clamp(vDir.y*1.6, 0.0, 1.0); vec3 c = mix(horizon, top, pow(h, 0.7));
        float s = max(dot(normalize(vDir), sunDir), 0.0); c += vec3(1.0,0.9,0.6) * pow(s, 24.0) * 0.45;
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), skyMat);
  scene.add(sky);

  const clouds: THREE.Sprite[] = [];
  for (let k = 0; k < 9; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({map: cloudTexture(100 + k), fog: false, transparent: true, depthWrite: false}));
    s.scale.set(70 + (k % 3) * 20, 34 + (k % 3) * 8, 1);
    s.position.set(-160 + k * 40, 52 + (k % 4) * 4, -210 - (k % 3) * 20);
    scene.add(s);
    clouds.push(s);
  }

  const sun = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTexture(), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}));
  sun.scale.set(22, 22, 1);
  sun.visible = false;
  scene.add(sun);

  // pollen and dust
  const P = 260;
  const base = new Float32Array(P * 3);
  const seeds = new Float32Array(P);
  for (let i = 0; i < P; i++) {
    base[i * 3] = (r() - 0.5) * 34;
    base[i * 3 + 1] = 0.6 + r() * 9;
    base[i * 3 + 2] = -10 + r() * 30;
    seeds[i] = r() * 10;
  }
  const pollenGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(P * 3);
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pollen = new THREE.Points(pollenGeo, new THREE.PointsMaterial({color: 0xfff3c9, size: 0.12, transparent: true, opacity: 0.85, depthWrite: false, fog: false}));
  scene.add(pollen);

  // lights
  scene.add(new THREE.HemisphereLight(0xdcefff, 0x8c7158, 1.25));
  const sunLight = new THREE.DirectionalLight(0xffe2b0, 1.6);
  sunLight.position.set(12, 22, 18);
  scene.add(sunLight);
  scene.add(sunLight.target);
  scene.fog = new THREE.Fog(0xf6e0b4, 60, 260);

  return {
    group, tower, hourPivot, minPivot, trees, clouds, sun, pollen, pollenBase: base, pollenSeeds: seeds, pos, pollenGeo,
    fields, sky, skyMat, bench, houses, towerX, towerZ,
  };
}
