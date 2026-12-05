// Layered cartoon character rig, drawn on a 600x1000 design canvas.
// Feet sit at y = 975. Every part is drawn in order: back limbs, torso, neck, head, face, front limbs.
// Two-tone cel shading (lit + shade), rim light on the outer edge, plum ink outlines.

export const INK = '#241726';
export const DW = 600;
export const DH = 1000;
const FEET = 975;

export type Pose = {
  // shoulder/elbow angles in radians (0 = down, positive = forward/out); hand: 'open' | 'fist' | 'point' | 'hold' | 'type' | 'wave' | 'grab'
  armL?: [number, number, string];
  armR?: [number, number, string];
  legL?: [number, number];        // hip, knee angle
  legR?: [number, number];
  head?: number;                  // tilt in radians
  sit?: boolean;
  lean?: number;                  // torso lean in radians
};

export type Look = {
  eye?: 'open' | 'closed' | 'sneaky' | 'wide' | 'happy';
  brow?: 'flat' | 'sneaky' | 'up' | 'angry' | 'worried';
  mouth?: 'smirk' | 'smile' | 'grin' | 'open' | 'shout' | 'flat' | 'o' | 'talk';
  talk?: number;                  // 0..1 mouth opening for lip-sync
  gap?: boolean;                  // gap between front teeth
  sauce?: boolean;
  blink?: number;                 // 0..1 (1 = fully closed)
  breath?: number;                // 0..1 subtle chest rise
};

export type Outfit = {
  skin: string;
  hair: string;
  top: string;
  topShade: string;
  bottom: string;
  bottomShade: string;
  shoe?: string;
  hairStyle?: 'messy' | 'bowl' | 'short' | 'bun' | 'bald' | 'spiky' | 'long' | 'dinoHood';
  hood?: boolean;                 // drawstring hood (Tyler)
  dino?: boolean;                 // dinosaur pyjamas: back spikes + tail
  suit?: boolean;
  coat?: boolean;
  helmet?: boolean;
  crown?: 'gold' | 'paper';
  sunglasses?: boolean;
  earpiece?: boolean;
  goggles?: boolean;
  flower?: boolean;
  dress?: string;
  apron?: boolean;
  heightScale?: number;           // 1 = adult-ish, Max ~0.68
};

const hexShadow = (hex: string, k = 0.7) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
};

function limb(g: CanvasRenderingContext2D, pts: [number, number][], w: number, col: string) {
  g.strokeStyle = INK; g.lineWidth = w + 9;
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.stroke();
  g.strokeStyle = col; g.lineWidth = w;
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.stroke();
}

function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// Hand with thumb + four fingers. Fingers are separate short capsules, so it never reads as a ball.
function hand(g: CanvasRenderingContext2D, x: number, y: number, a: number, kind: string, skin: string) {
  g.save();
  g.translate(x, y); g.rotate(a);
  g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 4;
  const fingers = kind === 'fist' ? [] : kind === 'point' ? [[-7, -20, 4, 18], [6, -6, 4, 6], [10, -4, 4, 4], [15, -3, 4, 3]] : [[-10, -18, 4.5, 16], [-3, -22, 4.5, 20], [4, -21, 4.5, 19], [11, -17, 4.5, 15]];
  for (const [fx, fy, fw, fh] of fingers as number[][]) {
    rrect(g, fx - fw / 2, fy, fw, fh, fw / 2); g.fill(); g.stroke();
  }
  g.beginPath(); g.ellipse(0, 0, 13, 15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // thumb
  g.beginPath(); g.ellipse(-12, 2, 5, 9, -0.6, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
}

export function drawCharacter(g: CanvasRenderingContext2D, o: Outfit, pose: Pose = {}, look: Look = {}) {
  const sc = o.heightScale ?? 1;
  const headY = (sit: boolean) => (sit ? 320 : 250);
  g.save();
  // Scale the whole figure from its feet so smaller kids stay on the ground.
  g.translate(300, FEET); g.scale(sc, sc); g.translate(-300, -FEET);
  g.lineJoin = 'round'; g.lineCap = 'round';

  const skin = o.skin, shade = hexShadow(skin, 0.78);
  const br = (look.breath ?? 0.5) * 3 - 1.5;
  const sit = !!pose.sit;
  const lean = pose.lean ?? 0;
  const hipY = sit ? 690 : 640;
  const shX = 300 + lean * 60, shY = 430 + br;

  // back legs
  const legs = (side: number, angles?: [number, number]) => {
    const hip = angles ? angles[0] : 0, knee = angles ? angles[1] : 0;
    const hx = 300 + side * 44, hy = hipY;
    const kx = hx + Math.sin(hip) * 130, ky = hy + Math.cos(hip) * 130;
    const ax = kx + Math.sin(hip + knee) * 130, ay = ky + Math.cos(hip + knee) * 130;
    const shoeCol = o.shoe ?? '#f2f2f0';
    if (sit) {
      limb(g, [[hx, hy], [hx + side * 70, hy + 20], [hx + side * 70, hy + 150]], 52, o.bottom);
      g.fillStyle = shoeCol; g.strokeStyle = INK; g.lineWidth = 6;
      rrect(g, hx + side * 70 - 26, FEET - 60, 62, 40, 16); g.fill(); g.stroke();
      return;
    }
    limb(g, [[hx, hy], [kx, ky], [ax, Math.min(ay, FEET - 40)]], 50, o.bottom);
    g.fillStyle = shoeCol; g.strokeStyle = INK; g.lineWidth = 6;
    rrect(g, ax - 24, FEET - 40, 74, 36, 16); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.fillRect(ax - 22, FEET - 30, 60, 4);
  };
  legs(-1, pose.legL);

  // dinosaur tail
  if (o.dino) {
    g.fillStyle = '#4fae52'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(shX - 70, shY + 220); g.quadraticCurveTo(shX - 170, shY + 230, shX - 150, shY + 330); g.quadraticCurveTo(shX - 120, shY + 290, shX - 66, shY + 260); g.closePath(); g.fill(); g.stroke();
  }

  legs(1, pose.legR);

  // torso: hoodie or pyjama top with folds
  const tw = 170, th = sit ? 200 : 260;
  g.fillStyle = o.top; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath();
  g.moveTo(shX - tw / 2 + 10, shY); g.quadraticCurveTo(shX, shY - 20, shX + tw / 2 - 10, shY);
  g.quadraticCurveTo(shX + tw / 2 + 6, shY + th / 2, shX + tw / 2 - 6, shY + th);
  g.quadraticCurveTo(shX, shY + th + 8, shX - tw / 2 + 6, shY + th);
  g.quadraticCurveTo(shX - tw / 2 - 6, shY + th / 2, shX - tw / 2 + 10, shY);
  g.fill(); g.stroke();
  // two-tone cel shade on the right side + fold lines
  g.save(); g.clip();
  g.fillStyle = o.topShade; g.fillRect(shX + 20, shY - 10, 200, th + 30);
  g.restore();
  g.strokeStyle = hexShadow(o.top, 0.6); g.lineWidth = 4;
  for (const dx of [-30, 0, 26]) { g.beginPath(); g.moveTo(shX + dx, shY + 60); g.quadraticCurveTo(shX + dx * 1.1, shY + 120, shX + dx * 0.8, shY + 180); g.stroke(); }
  if (o.hood) {
    g.fillStyle = o.top; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.ellipse(shX, shY - 12, tw / 2 - 4, 26, 0, Math.PI, 0); g.fill(); g.stroke();
    g.strokeStyle = '#f1e7d2'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(shX - 14, shY + 6); g.lineTo(shX - 20, shY + 62); g.moveTo(shX + 14, shY + 6); g.lineTo(shX + 20, shY + 62); g.stroke();
    g.fillStyle = '#f1e7d2'; g.beginPath(); g.arc(shX - 20, shY + 64, 5, 0, 7); g.fill(); g.beginPath(); g.arc(shX + 20, shY + 64, 5, 0, 7); g.fill();
  }
  if (o.dino) {
    g.fillStyle = '#2f8a3e'; g.strokeStyle = INK; g.lineWidth = 5;
    for (let i = 0; i < 5; i++) { const x = shX - 60 + i * 30; g.beginPath(); g.moveTo(x, shY - 4); g.lineTo(x + 12, shY - 26); g.lineTo(x + 24, shY - 4); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#f2e7a8'; rrect(g, shX - 40, shY + 60, 80, 70, 22); g.fill(); g.stroke();
  }
  if (o.apron) {
    g.fillStyle = '#e7eef7'; g.strokeStyle = INK; g.lineWidth = 6;
    rrect(g, shX - 70, shY + 90, 140, 150, 18); g.fill(); g.stroke();
    g.strokeStyle = '#8fa3c4'; g.lineWidth = 4; g.beginPath(); g.moveTo(shX - 60, shY + 90); g.lineTo(shX, shY + 40); g.lineTo(shX + 60, shY + 90); g.stroke();
  }
  if (o.suit) {
    g.fillStyle = '#f5f5f2'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(shX - 24, shY); g.lineTo(shX + 24, shY); g.lineTo(shX, shY + 110); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#9d1b2c'; g.beginPath(); g.moveTo(shX - 8, shY + 10); g.lineTo(shX + 8, shY + 10); g.lineTo(shX + 12, shY + 120); g.lineTo(shX, shY + 136); g.lineTo(shX - 12, shY + 120); g.closePath(); g.fill(); g.stroke();
  }
  if (o.coat) {
    g.strokeStyle = '#c8c8be'; g.lineWidth = 4; g.beginPath(); g.moveTo(shX, shY + 10); g.lineTo(shX, shY + th); g.stroke();
  }
  if (o.dress) {
    g.fillStyle = o.dress; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(shX - 90, hipY - 20); g.lineTo(shX + 90, hipY - 20); g.lineTo(shX + 140, FEET - 10); g.lineTo(shX - 140, FEET - 10); g.closePath(); g.fill(); g.stroke();
  }

  // arms with elbows and posable hands
  const arm = (side: number, a: [number, number, string] | undefined) => {
    const sx = shX + side * (tw / 2 - 18), sy = shY + 26;
    const sh = a ? a[0] : 0.1, el = a ? a[1] : 0.3, kind = a ? a[2] : 'open';
    const ex = sx + side * Math.sin(sh) * 150 + side * 0, ey = sy + Math.cos(sh) * 150;
    const hx2 = ex + side * Math.sin(sh + el) * 140, hy2 = ey + Math.cos(sh + el) * 140;
    limb(g, [[sx, sy], [ex, ey]], 46, o.top);
    limb(g, [[ex, ey], [hx2, hy2]], 40, o.top);
    hand(g, hx2, hy2, sh + el + (side > 0 ? 0 : 0), kind, skin);
  };
  arm(-1, pose.armL);
  arm(1, pose.armR);

  // neck
  g.fillStyle = shade; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(shX - 34, shY - 6); g.lineTo(shX - 36, shY - 60); g.lineTo(shX + 36, shY - 60); g.lineTo(shX + 34, shY - 6); g.closePath(); g.fill(); g.stroke();

  // head group (tilt around the neck)
  const hy = headY(sit) + br * 0.4;
  g.save();
  g.translate(shX, hy + 40); g.rotate(pose.head ?? 0); g.translate(-shX, -(hy + 40));

  // ears
  g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 6;
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(shX + s * 118, hy + 10, 18, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }

  // head: bean shape with a narrower chin
  g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath();
  g.moveTo(shX - 112, hy - 10);
  g.bezierCurveTo(shX - 118, hy - 110, shX + 118, hy - 110, shX + 112, hy - 10);
  g.bezierCurveTo(shX + 110, hy + 80, shX + 52, hy + 136, shX, hy + 140);
  g.bezierCurveTo(shX - 52, hy + 136, shX - 110, hy + 80, shX - 112, hy - 10);
  g.closePath(); g.fill(); g.stroke();
  // cel shade on the right cheek + rim light on the left edge
  g.save(); g.clip();
  g.fillStyle = shade; g.beginPath(); g.ellipse(shX + 90, hy + 60, 60, 110, 0.2, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,240,220,0.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(shX - 110, hy + 10); g.quadraticCurveTo(shX - 104, hy + 90, shX - 40, hy + 132); g.stroke();
  g.restore();

  // hair
  const hs = o.hairStyle ?? 'messy';
  g.fillStyle = o.hair; g.strokeStyle = INK; g.lineWidth = 7;
  if (hs === 'bald') { /* nothing */ }
  else if (hs === 'dinoHood') { g.fillStyle = '#4fae52'; g.beginPath(); g.ellipse(shX, hy - 50, 112, 74, 0, Math.PI, 0); g.fill(); g.stroke(); }
  else if (hs === 'bowl') { g.beginPath(); g.moveTo(shX - 118, hy + 6); g.bezierCurveTo(shX - 130, hy - 130, shX + 130, hy - 130, shX + 118, hy + 6); g.bezierCurveTo(shX + 90, hy - 40, shX - 90, hy - 40, shX - 118, hy + 6); g.fill(); g.stroke(); }
  else if (hs === 'bun') { g.beginPath(); g.arc(shX, hy - 118, 40, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(shX - 118, hy + 2); g.bezierCurveTo(shX - 116, hy - 110, shX + 116, hy - 110, shX + 118, hy + 2); g.bezierCurveTo(shX + 84, hy - 52, shX - 84, hy - 52, shX - 118, hy + 2); g.fill(); g.stroke(); }
  else if (hs === 'spiky') { g.beginPath(); for (let i = 0; i < 7; i++) { const a0 = Math.PI + i * (Math.PI / 6); g.lineTo(shX + Math.cos(a0) * 120, hy - 10 + Math.sin(a0) * 128); g.lineTo(shX + Math.cos(a0 + 0.26) * 82, hy - 10 + Math.sin(a0 + 0.26) * 96); } g.closePath(); g.fill(); g.stroke(); }
  else if (hs === 'long') { g.beginPath(); g.moveTo(shX - 120, hy + 110); g.bezierCurveTo(shX - 140, hy - 120, shX + 140, hy - 120, shX + 120, hy + 110); g.lineTo(shX + 90, hy + 110); g.bezierCurveTo(shX + 80, hy - 40, shX - 80, hy - 40, shX - 90, hy + 110); g.closePath(); g.fill(); g.stroke(); }
  else { // messy brown hair: tufts over the forehead
    g.beginPath(); g.moveTo(shX - 118, hy + 8); g.bezierCurveTo(shX - 128, hy - 124, shX + 128, hy - 124, shX + 118, hy + 8);
    g.lineTo(shX + 96, hy - 34); g.lineTo(shX + 74, hy - 58); g.lineTo(shX + 40, hy - 44); g.lineTo(shX + 14, hy - 76); g.lineTo(shX - 20, hy - 46); g.lineTo(shX - 52, hy - 70); g.lineTo(shX - 78, hy - 40); g.lineTo(shX - 96, hy - 42); g.closePath(); g.fill(); g.stroke();
  }
  if (o.crown) {
    g.fillStyle = o.crown === 'gold' ? '#f7c236' : '#ffe9a6'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(shX - 80, hy - 100); g.lineTo(shX - 92, hy - 170); g.lineTo(shX - 40, hy - 128); g.lineTo(shX, hy - 186); g.lineTo(shX + 40, hy - 128); g.lineTo(shX + 92, hy - 170); g.lineTo(shX + 80, hy - 100); g.closePath(); g.fill(); g.stroke();
  }
  if (o.helmet) {
    g.fillStyle = '#f1f5fa'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.arc(shX, hy - 4, 150, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#2a4c86'; rrect(g, shX - 104, hy - 36, 208, 104, 44); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(shX - 40, hy - 14, 22, 12, -0.4, 0, Math.PI * 2); g.fill();
  }
  if (o.flower) {
    g.fillStyle = '#ff8fb1'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(shX - 40 + i * 16, hy + 170, 10, 0, 7); g.fill(); g.stroke(); }
  }

  // face
  const eyeY = hy + 24, ex = 46, bl = look.blink ?? 0;
  const eyeMode = look.eye ?? 'open';
  for (const s of [-1, 1]) {
    const cx = shX + s * ex;
    if (eyeMode === 'closed' || bl > 0.5) {
      g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 20, eyeY); g.quadraticCurveTo(cx, eyeY + 8, cx + 20, eyeY); g.stroke();
    } else if (eyeMode === 'happy') {
      g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(cx, eyeY + 6, 20, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    } else {
      const eh = eyeMode === 'wide' ? 30 : eyeMode === 'sneaky' ? 14 : 22;
      const lidTop = eyeMode === 'sneaky' ? eyeY - 12 : eyeY - eh * (1 - bl);
      g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 6;
      g.beginPath(); g.ellipse(cx, eyeY, 22, eh, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.save(); g.beginPath(); g.ellipse(cx, eyeY, 22, eh, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = '#4a2f1d'; g.beginPath(); g.arc(cx + s * 2, eyeY + 2, 12, 0, 7); g.fill();
      g.fillStyle = '#16101a'; g.beginPath(); g.arc(cx + s * 2, eyeY + 2, 6, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + s * 2 - 4, eyeY - 4, 3.2, 0, 7); g.fill();
      g.fillStyle = skin; g.fillRect(cx - 30, lidTop - 30, 60, 30 + 0); // heavy upper lid
      g.restore();
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, eyeY, 22, eh, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    }
    // brows
    const bm = look.brow ?? 'flat';
    g.strokeStyle = INK; g.lineWidth = 7; g.beginPath();
    if (bm === 'sneaky') g.moveTo(cx - 22, eyeY - 44 + (s > 0 ? 8 : 0)), g.lineTo(cx + 22, eyeY - 36 - (s > 0 ? 8 : 0));
    else if (bm === 'up') g.moveTo(cx - 22, eyeY - 52), g.quadraticCurveTo(cx, eyeY - 68, cx + 22, eyeY - 52);
    else if (bm === 'angry') g.moveTo(cx - 22, eyeY - 40 + (s > 0 ? -8 : 0)), g.lineTo(cx + 22, eyeY - 40 + (s > 0 ? 0 : -8));
    else if (bm === 'worried') g.moveTo(cx - 22, eyeY - 40 + (s > 0 ? 0 : -8)), g.lineTo(cx + 22, eyeY - 44 + (s > 0 ? -8 : 0));
    else g.moveTo(cx - 22, eyeY - 44), g.lineTo(cx + 22, eyeY - 44);
    g.stroke();
  }
  // nose
  g.strokeStyle = hexShadow(skin, 0.55); g.lineWidth = 5; g.beginPath(); g.moveTo(shX - 2, eyeY + 20); g.quadraticCurveTo(shX + 6, eyeY + 42, shX - 2, eyeY + 46); g.stroke();

  // mouth
  const my = hy + 92, mo = look.mouth ?? 'smile', talk = look.talk ?? 0;
  g.strokeStyle = INK; g.lineWidth = 6;
  if (mo === 'o') {
    g.fillStyle = '#3b0f22'; g.beginPath(); g.ellipse(shX, my + 6, 16, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (mo === 'shout' || (mo === 'talk' && talk > 0.15)) {
    const oh = mo === 'talk' ? 6 + talk * 24 : 30;
    g.fillStyle = '#3b0f22'; g.beginPath(); g.ellipse(shX, my + 4, 34, oh, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.rect(shX - 28, my - 6, 56, Math.min(12, oh * 0.5)); g.fill();
    g.fillStyle = '#c94f6b'; g.beginPath(); g.ellipse(shX, my + oh * 0.7, 16, 6, 0, 0, Math.PI * 2); g.fill();
  } else if (mo === 'grin' || mo === 'open') {
    g.fillStyle = '#3b0f22'; g.beginPath(); g.moveTo(shX - 52, my - 4); g.quadraticCurveTo(shX, my + 52, shX + 52, my - 4); g.closePath(); g.fill(); g.stroke();
    // a neat white row of upper teeth only, clipped inside the mouth
    g.save(); g.beginPath(); g.moveTo(shX - 52, my - 4); g.quadraticCurveTo(shX, my + 52, shX + 52, my - 4); g.closePath(); g.clip();
    g.fillStyle = '#ffffff'; g.fillRect(shX - 46, my - 2, 92, 16);
    g.strokeStyle = 'rgba(40,20,30,0.5)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(shX + i * 13, my - 2); g.lineTo(shX + i * 13, my + 14); g.stroke(); }
    if (look.gap) { g.fillStyle = '#3b0f22'; g.fillRect(shX - 3, my - 2, 7, 16); }
    g.restore();
  } else if (mo === 'smirk') {
    g.beginPath(); g.moveTo(shX - 34, my + 4); g.quadraticCurveTo(shX + 6, my + 14, shX + 40, my - 14); g.stroke();
  } else if (mo === 'flat') {
    g.beginPath(); g.moveTo(shX - 30, my + 4); g.lineTo(shX + 30, my + 4); g.stroke();
  } else {
    g.beginPath(); g.moveTo(shX - 40, my); g.quadraticCurveTo(shX, my + 26, shX + 40, my); g.stroke();
  }
  if (look.sauce) {
    g.fillStyle = '#b3201c';
    for (const [sx, sy, r] of [[shX - 84, my - 16, 9], [shX + 80, my - 22, 11], [shX + 60, my + 40, 7], [shX - 40, my + 56, 8]]) { g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill(); }
  }
  g.restore(); // head tilt

  g.restore(); // scale
}

// Quick helper: draw one character onto a fresh canvas sized for a billboard
export function characterCanvas(o: Outfit, pose?: Pose, look?: Look): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = DW; c.height = DH;
  const g = c.getContext('2d')!;
  drawCharacter(g, o, pose, look);
  return c;
}
