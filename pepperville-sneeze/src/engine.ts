// Per-frame renderer: camera shots, characters, clock, tornado, cat and the rest.
import * as THREE from 'three';
import {shotAt, Shot, Pose, Vec3} from './timeline';
import {buildTown, rng} from './town';
import {drawPerson, drawCat, drawCow, drawDogs, drawHat, drawBoard, PersonSpec} from './people';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoother = (x: number) => {
  const u = clamp01(x);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

type Name = 'gary' | 'mayor' | 'granny' | 'baker' | 'mailman' | 'founder';

const BASE: Record<Name, Partial<PersonSpec>> = {
  gary: {skin: '#ebbf98', hair: '#6e4b2c', hairStyle: 'messy', top: '#8fc3dc', bottom: '#5c4a3c', shoe: '#3a2a20', build: 'thin', scarf: '#e4b23a', bigNose: true},
  mayor: {skin: '#e9b48a', hair: '#dcd6ca', hairStyle: 'tophat', top: '#2f4d7e', bottom: '#2a2d3c', shoe: '#1b1410', build: 'fat', moustache: true, sash: true},
  granny: {skin: '#e8bb94', hair: '#c7c7d0', hairStyle: 'bun', top: '#b48cc7', bottom: '#7b5f8e', shoe: '#2d2030', build: 'normal', apron: true, glasses: true},
  baker: {skin: '#e0a77e', hair: '#5a3a22', hairStyle: 'chef', top: '#f1ede3', bottom: '#4b4b58', shoe: '#2a1d18', build: 'normal', apron: true},
  mailman: {skin: '#d9a174', hair: '#3a2a1d', hairStyle: 'cap', top: '#2f5aa6', bottom: '#23375c', shoe: '#1a1412', build: 'normal', satchel: true},
  founder: {skin: '#f0c7a0', hair: '#e8e2d4', hairStyle: 'tricorn', top: '#6b4a2e', bottom: '#3f3224', shoe: '#1e1812', build: 'normal', cravat: true, sideburns: true},
};

const SEED: Record<Name, number> = {gary: 1, mayor: 2, granny: 3, baker: 4, mailman: 5, founder: 6};

type Actor = {
  mesh: THREE.Mesh;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
  last: string;
};

function canvasEl(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function makeTexturedPlane(scene: THREE.Scene, w: number, h: number, pw: number, ph: number, transparent = true) {
  const c = canvasEl(w, h);
  const ctx = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(pw, ph),
    new THREE.MeshBasicMaterial({map: tex, transparent, alphaTest: 0.15, depthWrite: true}),
  );
  scene.add(mesh);
  return {mesh, ctx, tex, last: ''};
}

function makeActor(scene: THREE.Scene): Actor {
  return makeTexturedPlane(scene, 512, 1024, 1.0, 2.0) as Actor;
}

function updateActor(a: Actor, spec: PersonSpec) {
  const k = JSON.stringify(spec);
  if (k !== a.last) {
    drawPerson(a.ctx, spec);
    a.tex.needsUpdate = true;
    a.last = k;
  }
}

function sneezeAmount(at: number | undefined, t: number, len = 0.8) {
  if (at === undefined) return 0;
  const u = (t - at) / len;
  return u >= 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
}

// Clock: continuous minutes on the 12-hour face (720 = 12:00).
// At 51.9 s to 54.2 s the hands spin one full turn backwards and stop one minute behind.
export function clockMinute(t: number) {
  if (t < 25.15) return 719;
  if (t < 30.0) return 715;
  if (t < 34.3) return 717;
  if (t < 39.25) return 718;
  if (t < 47.9) return 719;
  if (t < 51.9) return 720;
  if (t < 54.2) return 720 - 721 * smoother((t - 51.9) / 2.3);
  return 719;
}

const CROWD_BASE: Partial<PersonSpec>[] = (() => {
  const r = rng(77);
  const skins = ['#f0c7a0', '#d9a174', '#e6b48e', '#b87d55', '#f5d6b8'];
  const hairs = ['#3a2a1d', '#8c5a2e', '#d8d2c6', '#1f1a1a', '#c9873a'];
  const styles = ['messy', 'bowl', 'curly', 'bald', 'cap', 'none', 'bun'] as const;
  const tops = ['#d9644d', '#5b8f5e', '#e0b13a', '#7d5aa6', '#3f7fb3', '#c9a27a', '#e27aa0', '#4d8f8a'];
  const bottoms = ['#3d3a48', '#5a4632', '#2c3e5c', '#6e5a3e'];
  return Array.from({length: 12}, () => ({
    skin: skins[Math.floor(r() * skins.length)],
    hair: hairs[Math.floor(r() * hairs.length)],
    hairStyle: styles[Math.floor(r() * styles.length)],
    top: tops[Math.floor(r() * tops.length)],
    bottom: bottoms[Math.floor(r() * bottoms.length)],
    shoe: '#2a1d18',
    build: (['thin', 'normal', 'normal', 'fat'] as const)[Math.floor(r() * 4)],
    glasses: r() < 0.2,
    moustache: r() < 0.15,
    apron: r() < 0.2,
  }));
})();

const FACE_NORMAL = {eyes: 'open', mouth: 'grin'} as const;
const FACE_WIDE = {eyes: 'wide', mouth: 'o'} as const;

export function createEngine(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.setClearColor(0xf6e0b4, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 900);
  const town = buildTown(scene);

  const actors = {} as Record<Name, Actor>;
  for (const n of Object.keys(BASE) as Name[]) actors[n] = makeActor(scene);

  const crowd = CROWD_BASE.map(() => makeActor(scene));
  const crowdPos = CROWD_BASE.map((_, i) => {
    const ang = -2.7 + (i * 5.4) / 11;
    return [Math.sin(ang) * (5.2 + (i % 3) * 0.6), Math.cos(ang) * (5.6 + (i % 2) * 0.7)] as [number, number];
  });

  const cat = makeTexturedPlane(scene, 512, 320, 2.6, 1.6);
  const dogs = makeTexturedPlane(scene, 512, 300, 2.4, 1.4);
  const cow = makeTexturedPlane(scene, 640, 420, 4.4, 2.9);
  drawCow(cow.ctx);
  cow.tex.needsUpdate = true;
  drawDogs(dogs.ctx);
  dogs.tex.needsUpdate = true;
  cow.mesh.position.set(9, 1.45, -4);
  dogs.mesh.position.set(-2.1, 0.7, 3.4);

  const hats = (['top', 'bowler', 'cap'] as const).map((k) => {
    const h = makeTexturedPlane(scene, 200, 200, 0.9, 0.9);
    drawHat(h.ctx, k);
    h.tex.needsUpdate = true;
    return h;
  });

  // tornado: stacked tapering cones
  const tornado = new THREE.Group();
  scene.add(tornado);
  for (let i = 0; i < 10; i++) {
    const rTop = 0.6 + i * 0.12, rBot = 0.9 + (i + 1) * 0.18;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, 1.1, 14, 1, true),
      new THREE.MeshToonMaterial({color: i % 2 ? '#8f8577' : '#6f6659', side: THREE.DoubleSide}),
    );
    seg.position.y = 0.5 + i * 1.0;
    tornado.add(seg);
  }

  // signs
  const signNew = makeTexturedPlane(scene, 1024, 512, 2.2, 1.1);
  drawBoard(signNew.ctx, ['NEW CITIZEN', '— FIRST NOON'], 1024, 512, '#f6ecd2');
  signNew.tex.needsUpdate = true;
  signNew.mesh.material = new THREE.MeshBasicMaterial({map: signNew.tex});
  signNew.mesh.position.set(0, 1.05, 0.9);
  const signPep = makeTexturedPlane(scene, 1024, 512, 3.4, 1.7);
  drawBoard(signPep.ctx, ['PEPPERVILLE', 'WE SNEEZE TWICE A DAY'], 1024, 512, '#fbe7b3');
  signPep.tex.needsUpdate = true;
  signPep.mesh.material = new THREE.MeshBasicMaterial({map: signPep.tex});
  signPep.mesh.position.set(0, 2.85, -1.1);
  for (const x of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.08), new THREE.MeshToonMaterial({color: '#4a3424'}));
    post.position.set(x, 1.0, -1.1);
    scene.add(post);
  }

  function render(t: number, cover = false) {
    const shot: Shot = cover ? shotAt(52.75) : shotAt(t);
    const u = clamp01((t - shot.a) / (shot.b - shot.a));
    const e = smoother(u);
    let p = lerp3(shot.cam[0].p, shot.cam[1].p, e);
    let l = lerp3(shot.cam[0].l, shot.cam[1].l, e);
    let f = lerp(shot.cam[0].f, shot.cam[1].f, e);
    if (cover) {
      p = [0.5, 2.1, 7.6];
      l = [0, 3.9, -14];
      f = 40;
    }
    // gentle breathing sway while the camera glides
    p = [p[0] + Math.sin(t * 1.3) * 0.03, p[1] + Math.sin(t * 1.7) * 0.02, p[2]];
    // impact shakes flip sign every frame and decay over ~0.3 s
    let roll = 0;
    let sx = 0, sy = 0;
    for (const k of shot.kicks ?? []) {
      const dt = t - k;
      if (dt >= 0 && dt < 0.3) {
        const amp = Math.exp(-dt * 14);
        sx += Math.sin(dt * 90) * 0.22 * amp;
        sy += Math.cos(dt * 75) * 0.16 * amp;
        roll += Math.sin(dt * 60) * 0.04 * amp;
      }
    }
    camera.fov = f;
    camera.updateProjectionMatrix();
    camera.position.set(p[0] + sx, p[1] + sy, p[2]);
    camera.lookAt(l[0], l[1], l[2]);
    camera.rotateZ(roll);

    // era: history shots hide the modern clock tower
    town.tower.visible = shot.era === 'new' && !!shot.tower;
    town.fields[0].visible = town.fields[1].visible = shot.era === 'new';

    // clock hands
    const m = clockMinute(t);
    town.hourPivot.rotation.z = -((((m % 720) + 720) % 720) / 720) * Math.PI * 2;
    town.minPivot.rotation.z = -((((m % 60) + 60) % 60) / 60) * Math.PI * 2;

    // characters
    const names = Object.keys(BASE) as Name[];
    for (const n of names) {
      const pose: Pose | undefined = shot[n];
      const a = actors[n];
      if (!pose) {
        a.mesh.visible = false;
        continue;
      }
      a.mesh.visible = true;
      const sn = sneezeAmount(pose.sneezeAt, t);
      const blink = ((t * 1000 + SEED[n] * 997) % 2600) < 110 && !['spiral', 'squint'].includes(pose.face.eyes);
      const spec = {
        ...BASE[n],
        a: pose.a.map((v, i) => v + Math.sin(t * 1.9 + i * 1.3 + SEED[n]) * 1.6) as PersonSpec['a'],
        face: sn > 0.05 ? {eyes: 'shut', mouth: 'sneeze', brow: pose.face.brow} : pose.face,
        prop: pose.prop ?? 'none',
        tilt: (pose.tilt ?? 0) + (n === 'gary' ? Math.sin(t * 4.1) * 1.2 : 0),
        blink,
        sneeze: sn,
        breath: (t * 0.35 + SEED[n] * 0.17) % 1,
      } as unknown as PersonSpec;
      updateActor(a, spec);
      const jolt = sn > 0 ? Math.sin(t * 60) * 0.03 * sn : 0;
      a.mesh.position.set(pose.x + jolt, 1.0, pose.z);
      a.mesh.quaternion.copy(camera.quaternion);
      if (n === 'gary' && shot.id === 'new-citizen-sign') a.mesh.position.z = -0.05;
    }

    // crowd
    const crowdState = shot.crowd ?? 'hidden';
    crowd.forEach((a, i) => {
      if (crowdState === 'hidden') {
        a.mesh.visible = false;
        return;
      }
      a.mesh.visible = true;
      let sn = 0;
      for (const st of shot.crowdSneezes ?? []) sn = Math.max(sn, sneezeAmount(st + (i % 5) * 0.06, t, 0.7));
      const face = sn > 0.05 ? {eyes: 'shut', mouth: 'sneeze'} : crowdState === 'frozen' ? FACE_WIDE : FACE_NORMAL;
      const spec = {
        ...CROWD_BASE[i],
        a: [6 + i, 10, -6 - i, -10] as PersonSpec['a'],
        face,
        prop: 'none',
        tilt: sn > 0 ? -18 * sn : (i % 3) - 1,
        blink: ((t * 1000 + i * 411) % 2400) < 110,
        sneeze: sn,
        breath: (t * 0.3 + i * 0.11) % 1,
      } as unknown as PersonSpec;
      updateActor(a, spec);
      a.mesh.position.set(crowdPos[i][0], 1.0, crowdPos[i][1]);
      a.mesh.quaternion.copy(camera.quaternion);
    });

    // animals
    cat.mesh.visible = !!shot.cat;
    if (shot.cat) {
      const cu = clamp01((t - 43.3) / 3.4);
      cat.mesh.position.set(lerp(-4.5, 4.5, cu), 0.8, 2.8);
      cat.mesh.quaternion.copy(camera.quaternion);
      drawCat(cat.ctx, t * 2.2);
      cat.tex.needsUpdate = true;
    }
    dogs.mesh.visible = !!shot.dogs;
    if (shot.dogs) dogs.mesh.quaternion.copy(camera.quaternion);
    cow.mesh.visible = !!shot.cow;
    if (shot.cow) cow.mesh.quaternion.copy(camera.quaternion);

    // tornado runs away from the founder
    tornado.visible = !!shot.tornado;
    if (shot.tornado) {
      const tu = clamp01((t - 9.0) / 2.6);
      tornado.position.set(lerp(-6, -30, tu), 0, lerp(-12, -38, tu));
      tornado.rotation.y = t * 9;
      tornado.children.forEach((c, i) => (c.position.x = Math.sin(t * 6 + i) * 0.25));
    }

    // hats fly off at the big sneeze
    hats.forEach((h, i) => {
      const t0 = 52.6;
      const dt = t - t0;
      const on = shot.hats && dt >= 0 && dt < 4.2;
      h.mesh.visible = on;
      if (on) {
        const vx = [-3.2, 2.9, 0.8][i];
        const vy = [6.2, 5.6, 7.1][i];
        const x = [-1.2, 1.1, 0][i] + vx * dt;
        const y = 2.1 + vy * dt - 4.9 * dt * dt;
        h.mesh.position.set(x, Math.max(0.2, y), 1.2 - dt * 0.8);
        h.mesh.rotation.z = dt * 7 * (i % 2 ? 1 : -1);
        h.mesh.quaternion.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), dt * 7 * (i % 2 ? 1 : -1)));
      }
    });

    // signs
    signNew.mesh.visible = shot.sign === 'newcitizen';
    signPep.mesh.visible = shot.sign === 'pepperville';

    // sun glow in the sky, placed in front of the camera
    town.sun.visible = !!shot.sun;
    if (shot.sun) {
      const dir = new THREE.Vector3(l[0] - p[0], l[1] - p[1], l[2] - p[2]).normalize();
      dir.y += 0.22;
      dir.x += 0.12;
      town.sun.position.copy(camera.position).add(dir.normalize().multiplyScalar(80));
    }

    // clouds drift, pollen floats
    town.clouds.forEach((c, i) => {
      c.position.x = -160 + i * 40 + Math.sin(t * 0.05 + i) * 6;
    });
    const pos = town.pos;
    for (let i = 0; i < pos.length / 3; i++) {
      const sd = town.pollenSeeds[i];
      pos[i * 3] = town.pollenBase[i * 3] + Math.sin(t * 0.4 + sd) * 1.1;
      pos[i * 3 + 1] = town.pollenBase[i * 3 + 1] + Math.sin(t * 0.7 + sd * 2) * 0.6;
      pos[i * 3 + 2] = town.pollenBase[i * 3 + 2] + Math.cos(t * 0.35 + sd) * 1.1;
    }
    town.pollenGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  return {render};
}
