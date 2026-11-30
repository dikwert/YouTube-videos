// Canvas-drawn 2D characters with ink outlines. Each person is a billboard
// texture (512x1024) that the 3D scene places in the town.
import type {Face, Pose} from './timeline';

export const INK = '#120a12';
const LW = 9;

export type Build = 'thin' | 'normal' | 'fat';
export type HairStyle = 'messy' | 'bun' | 'bald' | 'cap' | 'chef' | 'tricorn' | 'tophat' | 'bowl' | 'none' | 'curly';

export type PersonSpec = {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  top: string;
  bottom: string;
  shoe: string;
  build: Build;
  scarf?: string;
  sash?: boolean;
  apron?: boolean;
  glasses?: boolean;
  moustache?: boolean;
  bigNose?: boolean;
  cravat?: boolean;
  satchel?: boolean;
  sideburns?: boolean;
  face: Face;
  prop: Pose['prop'];
  a: [number, number, number, number];
  tilt: number;
  blink: boolean;
  sneeze: number; // 0..1
  breath: number; // 0..1 phase
  sign?: string[];
  signColor?: string;
};

const R = Math.PI / 180;

function key(spec: PersonSpec): string {
  return JSON.stringify(spec);
}

function limb(ctx: CanvasRenderingContext2D, pts: [number, number][], w: number, color: string) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.strokeStyle = INK;
  ctx.lineWidth = w + LW * 1.7;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.stroke();
}

function shape(ctx: CanvasRenderingContext2D, fill: string | CanvasGradient, path: () => void, lw = LW) {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function ink(ctx: CanvasRenderingContext2D, w = LW * 0.8) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// Two-tone shading for a clipped area: light from the upper left.
function shadeClipped(ctx: CanvasRenderingContext2D, path: () => void, x0: number, x1: number) {
  ctx.save();
  ctx.beginPath();
  path();
  ctx.clip();
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.14)');
  g.addColorStop(0.55, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(20,8,30,0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(x0, 0, x1 - x0, 1024);
  ctx.restore();
}

function armPoint(sx: number, sy: number, side: -1 | 1, L1: number, L2: number, a: number, e: number): [[number, number], [number, number]] {
  const e1: [number, number] = [sx + side * L1 * Math.sin(a * R), sy + L1 * Math.cos(a * R)];
  const w: [number, number] = [e1[0] + side * L2 * Math.sin((a + e) * R), e1[1] + L2 * Math.cos((a + e) * R)];
  return [e1, w];
}

export function drawPerson(ctx: CanvasRenderingContext2D, p: PersonSpec, W = 512, H = 1024) {
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2;
  const feetY = 985;
  const breath = Math.sin(p.breath * Math.PI * 2) * 3;
  const tw = p.build === 'fat' ? 250 : p.build === 'thin' ? 116 : 150;
  const lw = p.build === 'fat' ? 84 : p.build === 'thin' ? 44 : 56;
  const hrx = p.build === 'fat' ? 94 : p.build === 'thin' ? 70 : 82;
  const hry = 98;
  const headY = 182 + breath * 0.4;
  const legOff = tw * 0.19;
  const shY = 318 + breath;
  const neck: [number, number] = [cx, 282];

  // ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(40,20,10,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, feetY + 6, tw * 0.9, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // legs
  const legPts = (side: -1 | 1): [number, number][] => [
    [cx + side * legOff, 630],
    [cx + side * (legOff + (side < 0 ? -4 : 4)), 800],
    [cx + side * (legOff + 2), 935],
  ];
  for (const s of [-1, 1] as const) limb(ctx, legPts(s), lw, p.bottom);
  // shoes
  for (const s of [-1, 1] as const) {
    shape(ctx, p.shoe, () => ctx.ellipse(cx + s * (legOff + 14), feetY - 14, 42, 22, 0, 0, Math.PI * 2));
  }

  // arms (behind torso for the far side is not needed in this front view; draw before torso)
  const L1 = p.build === 'thin' ? 158 : 150;
  const L2 = p.build === 'thin' ? 150 : 140;
  const armShoulders: [number, number][] = [[cx - tw / 2 + 8, shY + 12], [cx + tw / 2 - 8, shY + 12]];
  const hands: [number, number][] = [];
  const armSpecs: [-1 | 1, number, number][] = [[-1, p.a[0], p.a[1]], [1, p.a[2], p.a[3]]];
  armSpecs.forEach(([side, a, e], i) => {
    const [sx, sy] = armShoulders[i];
    const [el, wr] = armPoint(sx, sy, side, L1, L2, a, e);
    limb(ctx, [[sx, sy], el, wr], p.build === 'thin' ? 34 : 46, p.top);
    // hand
    shape(ctx, p.skin, () => ctx.arc(wr[0], wr[1], 24, 0, Math.PI * 2), LW * 0.9);
    hands.push(wr);
  });

  // torso
  const torsoPath = () => {
    ctx.moveTo(cx - tw * 0.42, shY - 14);
    ctx.lineTo(cx + tw * 0.42, shY - 14);
    ctx.quadraticCurveTo(cx + tw * 0.56, shY - 14, cx + tw / 2, shY + 12);
    ctx.lineTo(cx + tw * 0.46, 640);
    ctx.lineTo(cx - tw * 0.46, 640);
    ctx.lineTo(cx - tw / 2, shY + 12);
    ctx.quadraticCurveTo(cx - tw * 0.56, shY - 14, cx - tw * 0.42, shY - 14);
    ctx.closePath();
  };
  shape(ctx, p.top, torsoPath);
  shadeClipped(ctx, torsoPath, cx - tw / 2, cx + tw / 2);
  // cloth folds
  ctx.save();
  ctx.strokeStyle = 'rgba(20,10,20,0.45)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const f of [-0.3, 0.05, 0.36]) {
    ctx.beginPath();
    ctx.moveTo(cx + f * tw, shY + 60);
    ctx.quadraticCurveTo(cx + f * tw + 14, 470, cx + f * tw * 1.05, 600);
    ctx.stroke();
  }
  ctx.restore();

  if (p.sash) {
    shape(ctx, '#b3262e', () => {
      ctx.moveTo(cx - tw / 2 + 4, shY + 6);
      ctx.lineTo(cx - tw / 2 + 40, shY + 6);
      ctx.lineTo(cx + tw * 0.46, 620);
      ctx.lineTo(cx + tw * 0.28, 630);
      ctx.closePath();
    }, LW * 0.6);
    shape(ctx, '#e8b43a', () => {
      const sx = cx, sy = 470;
      for (let k = 0; k < 10; k++) {
        const ang = (k * Math.PI) / 5 - Math.PI / 2;
        const r = k % 2 ? 9 : 22;
        ctx.lineTo(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r);
      }
      ctx.closePath();
    }, 5);
  }
  if (p.apron) {
    shape(ctx, '#f4efe4', () => {
      ctx.moveTo(cx - tw * 0.38, 420);
      ctx.lineTo(cx + tw * 0.38, 420);
      ctx.lineTo(cx + tw * 0.42, 640);
      ctx.lineTo(cx - tw * 0.42, 640);
      ctx.closePath();
    }, LW * 0.7);
  }
  if (p.satchel) {
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.5, shY + 6);
    ctx.lineTo(cx + tw * 0.25, 600);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.strokeStyle = '#7b4a2a';
    ctx.lineWidth = 9;
    ctx.stroke();
  }
  if (p.cravat) {
    shape(ctx, '#e7d7b0', () => {
      ctx.moveTo(cx, neck[1] + 4);
      ctx.lineTo(cx - 22, neck[1] + 46);
      ctx.lineTo(cx, neck[1] + 60);
      ctx.lineTo(cx + 22, neck[1] + 46);
      ctx.closePath();
    }, 6);
  }

  // neck
  shape(ctx, p.skin, () => {
    ctx.rect(cx - 30, 250, 60, 50);
  }, LW * 0.6);

  // scarf (knitted, ribbed, with a tail)
  if (p.scarf) {
    shape(ctx, p.scarf, () => {
      ctx.moveTo(cx - tw * 0.36, shY - 14);
      ctx.quadraticCurveTo(cx, 300, cx + tw * 0.36, shY - 14);
      ctx.lineTo(cx + tw * 0.36 + 8, 298);
      ctx.lineTo(cx + tw * 0.36 - 6, 330);
      ctx.quadraticCurveTo(cx, 320, cx - tw * 0.36 + 6, 330);
      ctx.closePath();
    }, 8);
    ctx.save();
    ctx.strokeStyle = 'rgba(60,30,0,0.45)';
    ctx.lineWidth = 3;
    for (let y = 268; y < 320; y += 7) {
      ctx.beginPath();
      ctx.moveTo(cx - tw * 0.3, y);
      ctx.lineTo(cx + tw * 0.3, y + 2);
      ctx.stroke();
    }
    ctx.restore();
    shape(ctx, p.scarf, () => {
      ctx.moveTo(cx + 18, 300);
      ctx.quadraticCurveTo(cx + 40, 380, cx + 34, 430);
      ctx.lineTo(cx + 60, 432);
      ctx.quadraticCurveTo(cx + 66, 380, cx + 44, 296);
      ctx.closePath();
    }, 8);
  }

  // head (bean: wider at the cheeks, narrower chin, pointier crown)
  ctx.save();
  ctx.translate(neck[0], neck[1]);
  const tilt = (p.tilt + (p.sneeze > 0 ? -20 * p.sneeze : 0)) * R;
  ctx.rotate(tilt);
  ctx.translate(-neck[0], -neck[1]);
  const headPath = () => {
    const top = headY - hry;
    const chin = headY + hry;
    ctx.moveTo(cx, top);
    ctx.bezierCurveTo(cx + hrx * 0.95, top - 6, cx + hrx * 1.02, headY - hry * 0.2, cx + hrx * 0.92, headY + hry * 0.35);
    ctx.bezierCurveTo(cx + hrx * 0.7, chin - 4, cx + hrx * 0.18, chin + 6, cx, chin);
    ctx.bezierCurveTo(cx - hrx * 0.18, chin + 6, cx - hrx * 0.7, chin - 4, cx - hrx * 0.92, headY + hry * 0.35);
    ctx.bezierCurveTo(cx - hrx * 1.02, headY - hry * 0.2, cx - hrx * 0.95, top - 6, cx, top);
    ctx.closePath();
  };
  // back hair first (for bun / curly / messy)
  if (p.hairStyle === 'bun') shape(ctx, p.hair, () => ctx.arc(cx, headY - hry - 6, 36, 0, Math.PI * 2), LW * 0.8);
  if (p.hairStyle === 'curly') {
    for (let k = 0; k < 12; k++) {
      const ang = Math.PI + (k / 11) * Math.PI;
      shape(ctx, p.hair, () => ctx.arc(cx + Math.cos(ang) * (hrx + 6), headY + Math.sin(ang) * (hry + 4), 22, 0, Math.PI * 2), LW * 0.7);
    }
  }
  shape(ctx, p.skin, headPath);
  shadeClipped(ctx, headPath, cx - hrx, cx + hrx);

  // ears
  for (const s of [-1, 1] as const) {
    shape(ctx, p.skin, () => ctx.ellipse(cx + s * hrx * 0.98, headY + 12, 13, 19, 0, 0, Math.PI * 2), LW * 0.7);
  }

  drawHair(ctx, p, cx, headY, hrx, hry);
  drawFace(ctx, p, cx, headY, hrx, hry);
  ctx.restore();

  // props held in the hands
  drawProp(ctx, p, hands);

  if (p.sign) drawSign(ctx, p, hands);
}

function drawHair(ctx: CanvasRenderingContext2D, p: PersonSpec, cx: number, headY: number, rx: number, ry: number) {
  const top = headY - ry;
  switch (p.hairStyle) {
    case 'messy':
      shape(ctx, p.hair, () => {
        ctx.moveTo(cx - rx * 1.02, headY - 10);
        for (let k = 0; k <= 8; k++) {
          const x = cx - rx * 1.02 + (k * rx * 2.04) / 8;
          const y = top - 14 - (k % 2 ? 0 : 20) + (k === 4 ? 0 : 8);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(cx + rx * 1.02, headY - 10);
        ctx.quadraticCurveTo(cx, headY - 40, cx - rx * 1.02, headY - 10);
        ctx.closePath();
      }, LW * 0.8);
      break;
    case 'bun':
      shape(ctx, p.hair, () => {
        ctx.ellipse(cx, top + 22, rx * 1.05, 42, 0, Math.PI, 0);
        ctx.closePath();
      }, LW * 0.8);
      break;
    case 'bald':
      shape(ctx, p.hair, () => {
        ctx.ellipse(cx - rx * 0.92, headY - 10, 22, 56, 0, 0, Math.PI * 2);
      }, LW * 0.6);
      shape(ctx, p.hair, () => {
        ctx.ellipse(cx + rx * 0.92, headY - 10, 22, 56, 0, 0, Math.PI * 2);
      }, LW * 0.6);
      break;
    case 'bowl':
      shape(ctx, p.hair, () => {
        ctx.ellipse(cx, headY - 20, rx * 1.05, ry * 0.85, 0, Math.PI, 0);
        ctx.lineTo(cx + rx * 1.04, headY - 22);
        ctx.quadraticCurveTo(cx, headY - 34, cx - rx * 1.04, headY - 22);
        ctx.closePath();
      }, LW * 0.8);
      break;
    case 'cap':
      shape(ctx, p.hair, () => {
        ctx.ellipse(cx, top + 30, rx * 1.02, 58, 0, Math.PI, 0);
        ctx.closePath();
      }, LW * 0.8);
      shape(ctx, p.hair, () => {
        ctx.moveTo(cx - rx * 1.05, top + 42);
        ctx.quadraticCurveTo(cx + rx * 0.2, top + 16, cx + rx * 1.4, top + 46);
        ctx.quadraticCurveTo(cx + rx * 0.2, top + 60, cx - rx * 1.05, top + 42);
        ctx.closePath();
      }, LW * 0.8);
      break;
    case 'chef':
      shape(ctx, '#fbfaf5', () => {
        ctx.rect(cx - rx * 0.78, top - 110, rx * 1.56, 96);
      }, LW * 0.8);
      shape(ctx, '#fbfaf5', () => ctx.ellipse(cx, top - 118, rx * 0.95, 38, 0, 0, Math.PI * 2), LW * 0.8);
      break;
    case 'tricorn':
      shape(ctx, '#2a2024', () => {
        ctx.moveTo(cx - rx * 1.6, top + 22);
        ctx.quadraticCurveTo(cx - rx * 0.6, top - 20, cx, top - 36);
        ctx.quadraticCurveTo(cx + rx * 0.6, top - 20, cx + rx * 1.6, top + 22);
        ctx.quadraticCurveTo(cx, top + 12, cx - rx * 1.6, top + 22);
        ctx.closePath();
      }, LW * 0.9);
      break;
    case 'tophat':
      shape(ctx, '#1d1a22', () => ctx.rect(cx - rx * 0.78, top - 118, rx * 1.56, 130), LW * 0.8);
      shape(ctx, '#1d1a22', () => ctx.ellipse(cx, top + 14, rx * 1.36, 18, 0, 0, Math.PI * 2), LW * 0.8);
      break;
    default:
      break;
  }
  // sideburns
  if (p.sideburns) {
    for (const s of [-1, 1] as const) {
      shape(ctx, p.hair, () => {
        ctx.moveTo(cx + s * rx * 0.92, headY - 40);
        ctx.lineTo(cx + s * rx * 1.02, headY + 56);
        ctx.lineTo(cx + s * rx * 0.72, headY + 50);
        ctx.closePath();
      }, LW * 0.6);
    }
  }
}

function drawFace(ctx: CanvasRenderingContext2D, p: PersonSpec, cx: number, headY: number, rx: number, ry: number) {
  const f = p.face;
  const ey = headY - 12;
  const ex = rx * 0.4;
  const closed = f.eyes === 'shut' || p.blink;
  // eyes
  for (const s of [-1, 1] as const) {
    const x = cx + s * ex;
    if (closed) {
      ctx.beginPath();
      ctx.moveTo(x - 16, ey);
      ctx.quadraticCurveTo(x, ey + 10, x + 16, ey);
      ink(ctx, 7);
      continue;
    }
    if (f.eyes === 'squint') {
      shape(ctx, '#fbf7ef', () => ctx.ellipse(x, ey, 16, 7, 0, 0, Math.PI * 2), 6);
      ctx.beginPath();
      ctx.arc(x, ey, 4, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      continue;
    }
    if (f.eyes === 'spiral') {
      ctx.beginPath();
      for (let k = 0; k < 40; k++) {
        const ang = k * 0.45;
        const r = 2 + k * 0.45;
        ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(ang) * r, ey + Math.sin(ang) * r);
      }
      ink(ctx, 5);
      continue;
    }
    const rxE = f.eyes === 'wide' ? 17 : 14;
    const ryE = f.eyes === 'wide' ? 22 : 17;
    shape(ctx, '#fbf7ef', () => ctx.ellipse(x, ey, rxE, ryE, 0, 0, Math.PI * 2), 6);
    ctx.beginPath();
    ctx.arc(x + 1, ey + 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    if (f.eyes === 'water' || f.eyes === 'sad') {
      ctx.beginPath();
      ctx.ellipse(x + (s > 0 ? 4 : -4), ey + ryE + 16, 4.5, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7fc4f0';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }
  // brows
  for (const s of [-1, 1] as const) {
    const x = cx + s * ex;
    const by = ey - 30;
    ctx.beginPath();
    if (f.brow === 'worried' || f.brow === 'sad') {
      ctx.moveTo(x - 16, by + (s < 0 ? -10 : 2));
      ctx.lineTo(x + 16, by + (s < 0 ? 2 : -10));
    } else if (f.brow === 'angry') {
      ctx.moveTo(x - 16, by + (s < 0 ? 8 : -4));
      ctx.lineTo(x + 16, by + (s < 0 ? -4 : 8));
    } else if (f.brow === 'raised') {
      ctx.moveTo(x - 17, by - 8);
      ctx.quadraticCurveTo(x, by - 18, x + 17, by - 8);
    } else {
      ctx.moveTo(x - 16, by);
      ctx.lineTo(x + 16, by);
    }
    ink(ctx, 7);
  }
  // nose
  if (p.bigNose) {
    shape(ctx, p.skin, () => ctx.ellipse(cx, headY + 16, 28, 40, 0, 0, Math.PI * 2), LW * 0.9);
    shadeClipped(ctx, () => ctx.ellipse(cx, headY + 16, 28, 40, 0, 0, Math.PI * 2), cx - 28, cx + 28);
  } else {
    ctx.beginPath();
    ctx.moveTo(cx, headY + 6);
    ctx.quadraticCurveTo(cx + 12, headY + 22, cx + 4, headY + 26);
    ink(ctx, 5);
  }
  // moustache
  if (p.moustache) {
    shape(ctx, '#2b1d16', () => {
      ctx.moveTo(cx, headY + 36);
      ctx.quadraticCurveTo(cx - 40, headY + 22, cx - 62, headY + 40);
      ctx.quadraticCurveTo(cx - 40, headY + 46, cx, headY + 46);
      ctx.quadraticCurveTo(cx + 40, headY + 46, cx + 62, headY + 40);
      ctx.quadraticCurveTo(cx + 40, headY + 22, cx, headY + 36);
      ctx.closePath();
    }, 6);
  }
  // glasses
  if (p.glasses) {
    for (const s of [-1, 1] as const) {
      ctx.beginPath();
      ctx.arc(cx + s * ex, ey, 22, 0, Math.PI * 2);
      ink(ctx, 6);
    }
    ctx.beginPath();
    ctx.moveTo(cx - ex + 22, ey);
    ctx.lineTo(cx + ex - 22, ey);
    ink(ctx, 6);
  }
  // cheeks shading
  for (const s of [-1, 1] as const) {
    ctx.beginPath();
    ctx.ellipse(cx + s * rx * 0.55, headY + 22, 16, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(190,80,70,0.18)';
    ctx.fill();
  }
  // mouth
  const my = headY + ry * 0.5;
  ctx.beginPath();
  switch (f.mouth) {
    case 'o':
      shape(ctx, '#4a1a22', () => ctx.ellipse(cx, my, 11, 14, 0, 0, Math.PI * 2), 6);
      break;
    case 'ah':
      shape(ctx, '#4a1a22', () => ctx.ellipse(cx, my + 2, 17, 22, 0, 0, Math.PI * 2), 6);
      break;
    case 'sneeze':
      shape(ctx, '#3a1520', () => ctx.ellipse(cx, my + 4, 30, 30, 0, 0, Math.PI * 2), 7);
      shape(ctx, '#e88b8b', () => ctx.ellipse(cx, my + 16, 16, 10, 0, 0, Math.PI * 2), 3);
      break;
    case 'grin':
      ctx.moveTo(cx - 30, my - 4);
      ctx.quadraticCurveTo(cx, my + 30, cx + 30, my - 4);
      ink(ctx, 7);
      break;
    case 'frown':
      ctx.moveTo(cx - 24, my + 8);
      ctx.quadraticCurveTo(cx, my - 8, cx + 24, my + 8);
      ink(ctx, 7);
      break;
    case 'smirk':
      ctx.moveTo(cx - 20, my);
      ctx.quadraticCurveTo(cx + 4, my + 12, cx + 26, my - 8);
      ink(ctx, 7);
      break;
    case 'wobbly':
      ctx.moveTo(cx - 26, my);
      for (let k = 1; k <= 6; k++) ctx.lineTo(cx - 26 + k * 8.7, my + (k % 2 ? -5 : 5));
      ink(ctx, 6);
      break;
    case 'sigh':
      shape(ctx, '#4a1a22', () => ctx.ellipse(cx, my, 8, 11, 0, 0, Math.PI * 2), 5);
      break;
    default:
      ctx.moveTo(cx - 24, my);
      ctx.lineTo(cx + 24, my);
      ink(ctx, 7);
  }
  // cheek lines for old people
}

function drawProp(ctx: CanvasRenderingContext2D, p: PersonSpec, hands: [number, number][]) {
  const prop = p.prop;
  if (!prop || prop === 'none') return;
  const [lh, rh] = hands;
  if (prop === 'jar') {
    const [x, y] = rh;
    shape(ctx, 'rgba(210,235,255,0.85)', () => ctx.rect(x - 34, y - 52, 68, 86), 7);
    shape(ctx, '#c9301e', () => {
      for (let k = 0; k < 14; k++) ctx.ellipse(x - 22 + (k % 7) * 7.2, y - 30 + Math.floor(k / 7) * 18, 6, 6, 0, 0, Math.PI * 2);
    }, 2);
    shape(ctx, '#e8d7b0', () => ctx.rect(x - 34, y - 62, 68, 14), 6);
  }
  if (prop === 'feather') {
    const [x, y] = rh;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.6);
    shape(ctx, '#f7f1e8', () => ctx.ellipse(0, -90, 22, 96, 0, 0, Math.PI * 2), 6);
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, -180);
    ink(ctx, 4);
    ctx.restore();
  }
  if (prop === 'duster') {
    const [x, y] = rh;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.4);
    shape(ctx, '#d9b25c', () => ctx.ellipse(0, -70, 36, 86, 0, 0, Math.PI * 2), 6);
    ctx.restore();
  }
  if (prop === 'dough') {
    const [x, y] = [(lh[0] + rh[0]) / 2, (lh[1] + rh[1]) / 2];
    shape(ctx, '#f1dfb3', () => ctx.ellipse(x, y, 70, 40, 0, 0, Math.PI * 2), 7);
    shape(ctx, '#d6b777', () => ctx.ellipse(x - 14, y - 4, 22, 9, 0.2, 0, Math.PI * 2), 3);
  }
  if (prop === 'bell') {
    const [x, y] = [(lh[0] + rh[0]) / 2, Math.min(lh[1], rh[1]) - 40];
    const g = ctx.createLinearGradient(x - 60, y, x + 60, y);
    g.addColorStop(0, '#f2c95e');
    g.addColorStop(0.5, '#c8952b');
    g.addColorStop(1, '#8a5d16');
    shape(ctx, g, () => {
      ctx.moveTo(x - 58, y + 48);
      ctx.quadraticCurveTo(x - 62, y - 30, x, y - 58);
      ctx.quadraticCurveTo(x + 62, y - 30, x + 58, y + 48);
      ctx.quadraticCurveTo(x, y + 60, x - 58, y + 48);
      ctx.closePath();
    }, 7);
    shape(ctx, '#7a4f12', () => ctx.arc(x, y + 66, 12, 0, Math.PI * 2), 4);
    shape(ctx, '#5b3a0d', () => ctx.rect(x - 4, y - 74, 8, 18), 4);
  }
  if (prop === 'mailbag') {
    const [x, y] = [lh[0], lh[1]];
    shape(ctx, '#6d4a2b', () => ctx.ellipse(x, y - 10, 42, 26, 0, 0, Math.PI * 2), 6);
  }
}

function drawSign(ctx: CanvasRenderingContext2D, p: PersonSpec, hands: [number, number][]) {
  void p;
  void hands;
}

// Animal and object sprites
export function drawCat(ctx: CanvasRenderingContext2D, phase: number, W = 512, H = 320) {
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2, base = H - 22;
  const step = Math.sin(phase * Math.PI * 2) * 6;
  // legs
  for (const [x, s] of [[cx - 110, -1], [cx - 60, 1], [cx + 60, -1], [cx + 110, 1]] as const) {
    limb(ctx, [[x, base - 60], [x + s * step, base]], 26, '#d9832a');
  }
  // body
  shape(ctx, '#e8924a', () => ctx.ellipse(cx, base - 100, 140, 60, 0, 0, Math.PI * 2), 8);
  // stripes
  ctx.save();
  ctx.strokeStyle = '#9a4f1a';
  ctx.lineWidth = 9;
  for (let k = -3; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(cx + k * 30, base - 150);
    ctx.lineTo(cx + k * 30 - 8, base - 118);
    ctx.stroke();
  }
  ctx.restore();
  // tail
  ctx.beginPath();
  ctx.moveTo(cx - 130, base - 100);
  ctx.bezierCurveTo(cx - 200, base - 120, cx - 200, base - 200, cx - 170, base - 210);
  ink(ctx, 22);
  ctx.strokeStyle = '#e8924a';
  ctx.lineWidth = 14;
  ctx.stroke();
  // head
  shape(ctx, '#f0a056', () => ctx.ellipse(cx + 130, base - 150, 58, 52, 0, 0, Math.PI * 2), 8);
  shape(ctx, '#f0a056', () => {
    ctx.moveTo(cx + 96, base - 185); ctx.lineTo(cx + 104, base - 225); ctx.lineTo(cx + 124, base - 196); ctx.closePath();
  }, 7);
  shape(ctx, '#f0a056', () => {
    ctx.moveTo(cx + 150, base - 196); ctx.lineTo(cx + 170, base - 226); ctx.lineTo(cx + 182, base - 188); ctx.closePath();
  }, 7);
  // squint eyes, nose, whiskers
  ctx.beginPath(); ctx.arc(cx + 112, base - 156, 6, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 146, base - 156, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 124, base - 134); ctx.lineTo(cx + 136, base - 134); ink(ctx, 6);
  ctx.beginPath();
  ctx.moveTo(cx + 150, base - 120); ctx.quadraticCurveTo(cx + 170, base - 100, cx + 190, base - 118);
  ink(ctx, 4);
}

export function drawCow(ctx: CanvasRenderingContext2D, W = 640, H = 420) {
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2, base = H - 30;
  for (const x of [cx - 180, cx - 100, cx + 100, cx + 180]) limb(ctx, [[x, base - 130], [x, base]], 36, '#f4f1ea');
  shape(ctx, '#f7f4ee', () => ctx.ellipse(cx, base - 190, 230, 120, 0, 0, Math.PI * 2), 10);
  shape(ctx, '#1d1a1a', () => ctx.ellipse(cx - 110, base - 220, 60, 46, 0.4, 0, Math.PI * 2), 4);
  shape(ctx, '#1d1a1a', () => ctx.ellipse(cx + 80, base - 170, 46, 38, -0.2, 0, Math.PI * 2), 4);
  shape(ctx, '#f7f4ee', () => ctx.ellipse(cx + 260, base - 230, 88, 72, 0, 0, Math.PI * 2), 10);
  shape(ctx, '#f5b2b2', () => ctx.ellipse(cx + 300, base - 200, 36, 26, 0, 0, Math.PI * 2), 5);
  shape(ctx, '#f7f4ee', () => {
    ctx.moveTo(cx + 210, base - 280); ctx.lineTo(cx + 196, base - 330); ctx.lineTo(cx + 236, base - 296); ctx.closePath();
  }, 6);
  shape(ctx, '#f7f4ee', () => {
    ctx.moveTo(cx + 300, base - 290); ctx.lineTo(cx + 320, base - 330); ctx.lineTo(cx + 328, base - 288); ctx.closePath();
  }, 6);
  ctx.beginPath(); ctx.arc(cx + 276, base - 246, 7, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 230, base - 230); ctx.quadraticCurveTo(cx - 280, base - 170, cx - 250, base - 100); ink(ctx, 8);
}

export function drawDogs(ctx: CanvasRenderingContext2D, W = 512, H = 300) {
  ctx.clearRect(0, 0, W, H);
  const dog = (x: number, col: string, spot: string) => {
    const base = H - 16;
    shape(ctx, col, () => ctx.ellipse(x, base - 80, 58, 70, 0, 0, Math.PI * 2), 7);
    shape(ctx, col, () => ctx.ellipse(x, base - 186, 46, 42, 0, 0, Math.PI * 2), 7);
    shape(ctx, spot, () => ctx.ellipse(x - 30, base - 194, 20, 20, 0, 0, Math.PI * 2), 3);
    shape(ctx, col, () => {
      ctx.moveTo(x - 42, base - 214); ctx.quadraticCurveTo(x - 66, base - 190, x - 52, base - 160); ctx.lineTo(x - 30, base - 180); ctx.closePath();
    }, 6);
    shape(ctx, col, () => {
      ctx.moveTo(x + 40, base - 214); ctx.quadraticCurveTo(x + 66, base - 190, x + 52, base - 160); ctx.lineTo(x + 30, base - 180); ctx.closePath();
    }, 6);
    ctx.beginPath(); ctx.arc(x - 16, base - 194, 5, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 16, base - 194, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, base - 170, 9, 0, Math.PI * 2); ctx.fill();
  };
  dog(W * 0.32, '#c98e55', '#6b3f1f');
  dog(W * 0.72, '#f0e2c6', '#2e2118');
}

export function drawHat(ctx: CanvasRenderingContext2D, kind: 'top' | 'bowler' | 'cap', W = 200, H = 200) {
  ctx.clearRect(0, 0, W, H);
  if (kind === 'top') {
    shape(ctx, '#1d1a22', () => ctx.rect(40, 30, 120, 110), 7);
    shape(ctx, '#1d1a22', () => ctx.ellipse(100, 140, 84, 20, 0, 0, Math.PI * 2), 7);
  } else if (kind === 'bowler') {
    shape(ctx, '#3a2a1e', () => ctx.ellipse(100, 110, 70, 60, 0, Math.PI, 0), 7);
    shape(ctx, '#3a2a1e', () => ctx.ellipse(100, 118, 90, 18, 0, 0, Math.PI * 2), 7);
  } else {
    shape(ctx, '#4f7fb4', () => ctx.ellipse(100, 120, 66, 52, 0, Math.PI, 0), 7);
    shape(ctx, '#4f7fb4', () => { ctx.moveTo(40, 120); ctx.lineTo(150, 120); ctx.lineTo(180, 136); ctx.lineTo(60, 140); ctx.closePath(); }, 6);
  }
}

// Tall sign board (text is part of the scene: "NEW CITIZEN", "PEPPERVILLE")
export function drawBoard(ctx: CanvasRenderingContext2D, lines: string[], W = 1024, H = 512, bg = '#f6ecd2') {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, W - 26, H - 26);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const maxW = W * 0.84;
  const gap = H / (lines.length + 1);
  lines.forEach((l, i) => {
    let size = i === 0 ? 118 : 84;
    ctx.font = `900 ${size}px Arial, Helvetica, sans-serif`;
    const w = ctx.measureText(l).width;
    if (w > maxW) size = Math.floor(size * (maxW / w));
    ctx.font = `900 ${size}px Arial, Helvetica, sans-serif`;
    ctx.fillText(l, W / 2, gap * (i + 1));
  });
}

export const personKey = key;
