// Hand-drawn 2D cartoon figures and props, painted on canvas and used as billboards in the 3D sets.
// Every figure has the same bean head, stick-plus-tube limbs and a plum ink outline.

export type Fig = {
  skin?: string;
  hair?: string;
  top?: string;
  bottom?: string;
  face?: 'grin' | 'sneaky' | 'shock' | 'neutral' | 'smug' | 'calm' | 'stern' | 'happy';
  gap?: boolean;        // gap-toothed grin
  sauce?: boolean;      // pizza sauce on the face
  sunglasses?: boolean;
  suit?: boolean;       // black suit with white shirt
  coat?: boolean;       // white lab coat
  helmet?: boolean;     // astronaut helmet
  crown?: boolean;      // gold crown (paper or real)
  dino?: boolean;       // dinosaur pyjamas: spikes along the back
  card?: boolean;       // holding Mom's credit card
  net?: boolean;        // scientist's butterfly net
  dress?: string;       // long dress colour (queen)
  pose?: 'stand' | 'reach' | 'panic' | 'typing' | 'throne' | 'sit' | 'apron' | 'point';
  look?: number;        // pupil direction -1..1
};

export const INK = '#1a1220';
const W = 512;
const H = 768;

function canvas(w = W, h = H) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function shade(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // soft two-tone shading: darker lower-right band, a highlight at top-left
  const grd = g.createLinearGradient(x, y, x + w, y + h);
  grd.addColorStop(0, 'rgba(255,255,255,0.16)');
  grd.addColorStop(0.55, 'rgba(0,0,0,0)');
  grd.addColorStop(1, 'rgba(20,8,30,0.35)');
  g.fillStyle = grd;
  g.fill();
}

export function figure(f: Fig): HTMLCanvasElement {
  const cv = canvas();
  const g = cv.getContext('2d')!;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = INK;

  const skin = f.skin ?? '#f0bf93';
  const hair = f.hair ?? '#4a2c1a';
  const topCol = f.suit ? '#17171f' : f.coat ? '#f5f5f0' : f.dino ? '#5fbf5a' : f.top ?? '#f2862a';
  const bottom = f.bottom ?? '#2e3b6b';
  const sitting = f.pose === 'sit' || f.pose === 'throne';
  const cx = 256;
  const lookX = (f.look ?? 0) * 7;

  // legs (or a seated pose: a short base)
  if (!sitting) {
    g.fillStyle = bottom;
    g.lineWidth = 9;
    rr(g, 192, 486, 60, 250, 24); g.fill(); g.stroke();
    rr(g, 260, 486, 60, 250, 24); g.fill(); g.stroke();
    g.fillStyle = '#1e1a22';
    rr(g, 178, 712, 84, 36, 16); g.fill(); g.stroke();
    rr(g, 252, 712, 84, 36, 16); g.fill(); g.stroke();
  }

  // dress (queen) overlays the legs
  if (f.dress) {
    g.fillStyle = f.dress;
    g.beginPath();
    g.moveTo(170, 470); g.lineTo(342, 470); g.lineTo(390, 735); g.lineTo(122, 735); g.closePath();
    g.fill(); g.stroke();
    shade(g, 122, 470, 268, 265);
  }

  // torso
  g.lineWidth = 9;
  g.fillStyle = topCol;
  if (f.pose === 'throne') {
    rr(g, 150, 330, 212, 170, 60); g.fill(); g.stroke();
  } else {
    rr(g, 148, 300, 216, 205, 70); g.fill(); g.stroke();
  }
  shade(g, 148, 300, 216, 205);

  if (f.suit) {
    // white shirt + black tie
    g.fillStyle = '#f7f7f2';
    g.beginPath(); g.moveTo(228, 300); g.lineTo(284, 300); g.lineTo(256, 400); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#a3142b';
    g.beginPath(); g.moveTo(250, 318); g.lineTo(262, 318); g.lineTo(272, 410); g.lineTo(256, 432); g.lineTo(240, 410); g.closePath(); g.fill(); g.stroke();
  }
  if (f.coat) {
    g.strokeStyle = '#b9b9b0';
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(256, 310); g.lineTo(256, 490); g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 9;
  }
  if (f.dino) {
    // back spikes along the top of the pyjamas
    g.fillStyle = '#2f8a3e';
    for (let i = 0; i < 6; i++) {
      const x = 170 + i * 34;
      g.beginPath(); g.moveTo(x, 300); g.lineTo(x + 17, 262); g.lineTo(x + 34, 300); g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = '#f2e7a8';
    rr(g, 218, 360, 76, 60, 18); g.fill(); g.stroke(); // belly plate
  }

  // arms (ink tube under a coloured tube)
  const arm = (x1: number, y1: number, x2: number, y2: number) => {
    g.strokeStyle = INK; g.lineWidth = 44;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = topCol; g.lineWidth = 30;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = INK;
  };
  const p = f.pose ?? 'stand';
  if (p === 'stand' || p === 'sit' || p === 'throne' || p === 'apron') {
    arm(170, 330, 128, 470);
    arm(342, 330, 384, 470);
  } else if (p === 'reach') {
    arm(170, 330, 108, 470);
    arm(342, 330, 430, 250);
  } else if (p === 'panic') {
    arm(170, 330, 96, 230);
    arm(342, 330, 416, 230);
  } else if (p === 'typing') {
    arm(170, 330, 186, 450);
    arm(342, 330, 300, 440);
  } else if (p === 'point') {
    arm(170, 330, 110, 470);
    arm(342, 330, 440, 330);
  }
  // hands
  g.fillStyle = skin;
  const hands: [number, number][] =
    p === 'stand' || p === 'sit' || p === 'throne' || p === 'apron' ? [[128, 480], [384, 480]] :
    p === 'reach' ? [[108, 480], [430, 240]] :
    p === 'panic' ? [[96, 236], [416, 236]] :
    p === 'typing' ? [[186, 458], [300, 448]] : [[110, 480], [440, 330]];
  for (const [hx, hy] of hands) { g.beginPath(); g.arc(hx, hy, 22, 0, Math.PI * 2); g.fill(); g.stroke(); }

  if (f.card) {
    // Mom's credit card held up in the right hand
    g.save();
    g.translate(402, 226); g.rotate(-0.25);
    g.fillStyle = '#2f6fd6'; rr(g, -60, -38, 120, 76, 10); g.fill(); g.stroke();
    g.fillStyle = '#f5d76e'; g.fillRect(-46, -12, 24, 18);
    g.restore();
  }
  if (f.net) {
    g.strokeStyle = '#c9b48a'; g.lineWidth = 4;
    g.beginPath(); g.arc(440, 250, 64, Math.PI * 0.9, Math.PI * 2.1); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 9;
    g.beginPath(); g.moveTo(372, 330); g.lineTo(424, 262); g.stroke();
  }

  // head: bean shape
  g.fillStyle = skin;
  g.lineWidth = 9;
  g.beginPath();
  g.ellipse(cx, 205, 116, 126, 0, 0, Math.PI * 2);
  g.fill(); g.stroke();
  shade(g, 140, 80, 240, 250);

  // hair
  g.fillStyle = hair;
  if (!f.helmet && !f.crown) {
    g.beginPath();
    g.ellipse(cx, 150, 124, 90, 0, Math.PI, Math.PI * 2);
    g.lineTo(cx + 124, 170);
    g.quadraticCurveTo(cx + 110, 130, cx + 40, 118);
    g.quadraticCurveTo(cx, 100, cx - 40, 118);
    g.quadraticCurveTo(cx - 110, 130, cx - 124, 170);
    g.closePath(); g.fill(); g.stroke();
  }

  // crown (gold, with three points)
  if (f.crown) {
    g.fillStyle = '#f8c93a';
    g.beginPath();
    g.moveTo(160, 120); g.lineTo(172, 52); g.lineTo(212, 98); g.lineTo(256, 40);
    g.lineTo(300, 98); g.lineTo(340, 52); g.lineTo(352, 120); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = '#e4224f';
    g.beginPath(); g.arc(256, 84, 8, 0, Math.PI * 2); g.fill();
  }

  // astronaut helmet
  if (f.helmet) {
    g.fillStyle = '#eef2f7';
    g.beginPath(); g.ellipse(cx, 205, 150, 158, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#2d4f8a';
    rr(g, 150, 180, 212, 96, 40); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath(); g.ellipse(200, 210, 22, 14, -0.3, 0, Math.PI * 2); g.fill();
  }

  // face
  const ey = 215;
  const eyes: [number, number][] = [[cx - 46, ey], [cx + 46, ey]];
  if (!f.helmet) {
    for (const [ex, eyy] of eyes) {
      if (f.face === 'shock') {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, eyy, 26, 32, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(ex + lookX * 0.4, eyy + 2, 9, 0, Math.PI * 2); g.fill();
      } else if (f.face === 'sneaky' || f.face === 'smug' || f.face === 'stern') {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, eyy, 24, 19, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(ex + lookX, eyy + 2, 10, 0, Math.PI * 2); g.fill();
        // heavy lid
        g.fillStyle = skin; g.beginPath(); g.ellipse(ex, eyy - 12, 26, 14, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(ex - 26, eyy - 10); g.lineTo(ex + 26, eyy - 16); g.stroke();
        g.lineWidth = 9;
      } else if (f.face === 'calm' || f.face === 'happy') {
        g.strokeStyle = INK; g.lineWidth = 9;
        g.beginPath(); g.arc(ex, eyy + 4, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      } else {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, eyy, 24, 28, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(ex + lookX, eyy + 3, 10, 0, Math.PI * 2); g.fill();
      }
    }
  }
  if (f.sunglasses) {
    g.fillStyle = '#0c0c10';
    rr(g, cx - 84, ey - 26, 74, 46, 16); g.fill(); g.stroke();
    rr(g, cx + 10, ey - 26, 74, 46, 16); g.fill(); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(cx - 10, ey - 6); g.lineTo(cx + 10, ey - 6); g.stroke();
    g.lineWidth = 9;
  }

  // brows
  g.strokeStyle = INK; g.lineWidth = 9;
  if (f.face === 'sneaky') {
    g.beginPath(); g.moveTo(cx - 70, ey - 52); g.lineTo(cx - 24, ey - 38); g.stroke();
    g.beginPath(); g.moveTo(cx + 70, ey - 40); g.lineTo(cx + 24, ey - 34); g.stroke();
  } else if (f.face === 'shock') {
    g.beginPath(); g.arc(cx - 46, ey - 60, 26, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
    g.beginPath(); g.arc(cx + 46, ey - 60, 26, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
  }

  // mouth
  const my = 270;
  if (f.face === 'shock') {
    g.fillStyle = '#4a1024';
    g.beginPath(); g.ellipse(cx, my + 8, 26, 32, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (f.face === 'grin' || f.face === 'sneaky' || f.face === 'smug' || f.face === 'happy') {
    g.fillStyle = '#3d0f22';
    g.beginPath(); g.moveTo(cx - 58, my - 6); g.quadraticCurveTo(cx, my + 56, cx + 58, my - 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(cx - 48, my + 2); g.lineTo(cx + 48, my + 2); g.lineTo(cx + 36, my + 24); g.quadraticCurveTo(cx, my + 30, cx - 36, my + 24); g.closePath(); g.fill();
    if (f.gap) {
      g.fillStyle = '#3d0f22';
      g.fillRect(cx + 4, my + 0, 10, 26);   // the gap between the front teeth
    }
  } else if (f.face === 'stern') {
    g.beginPath(); g.moveTo(cx - 36, my + 14); g.lineTo(cx + 36, my + 14); g.stroke();
  } else {
    g.beginPath(); g.moveTo(cx - 30, my + 10); g.quadraticCurveTo(cx, my + 22, cx + 30, my + 10); g.stroke();
  }

  // pizza sauce spots
  if (f.sauce) {
    g.fillStyle = '#b3201c';
    for (const [sx, sy, r] of [[cx - 70, 262, 10], [cx + 74, 248, 12], [cx + 40, 298, 8], [cx - 30, 312, 9], [cx + 6, 190, 6]]) {
      g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#e44a2a';
    g.beginPath(); g.arc(cx + 74, 244, 4, 0, Math.PI * 2); g.fill();
  }

  // cheek blush is intentionally absent (style rule): plain faces

  // throne pillow for seated figures
  if (f.pose === 'throne') {
    g.fillStyle = '#b5234a';
    rr(g, 114, 520, 284, 120, 60); g.fill(); g.stroke();
    shade(g, 114, 520, 284, 120);
  }
  // apron for the dishwashing figure
  if (f.pose === 'apron') {
    g.fillStyle = '#e6eef8';
    rr(g, 190, 380, 132, 120, 14); g.fill(); g.stroke();
    g.strokeStyle = '#7c8fb0'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(206, 380); g.lineTo(256, 340); g.lineTo(306, 380); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 9;
  }
  return cv;
}

// Props drawn as flat 2D art (van, car, yacht, clock, pizza slice)
export function prop(kind: 'van' | 'car' | 'yacht' | 'pizza' | 'tiny' | 'bidbay' | 'sign'): HTMLCanvasElement {
  const w = kind === 'pizza' ? 512 : 640;
  const h = kind === 'pizza' ? 512 : 420;
  const cv = canvas(w, h);
  const g = cv.getContext('2d')!;
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 10;
  if (kind === 'van') {
    g.fillStyle = '#eef0f4'; rr(g, 40, 90, 540, 260, 36); g.fill(); g.stroke();
    g.fillStyle = '#7fb6e8'; rr(g, 410, 120, 150, 110, 18); g.fill(); g.stroke();
    g.fillStyle = '#c9ccd3'; rr(g, 40, 330, 540, 30, 12); g.fill(); g.stroke();
    g.fillStyle = '#d8dbe2'; g.beginPath(); g.ellipse(200, 206, 170, 16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e52d2d'; g.beginPath(); g.arc(160, 360, 42, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#e52d2d'; g.beginPath(); g.arc(470, 360, 42, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#222'; g.beginPath(); g.arc(160, 360, 14, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(470, 360, 14, 0, Math.PI * 2); g.fill();
    // mast with dish
    g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.moveTo(180, 90); g.lineTo(180, 20); g.stroke();
    g.beginPath(); g.ellipse(180, 22, 58, 22, -0.3, Math.PI, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(560, 150, 12, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (kind === 'car') {
    g.fillStyle = '#17171d';
    g.beginPath(); g.moveTo(40, 300); g.lineTo(40, 220); g.quadraticCurveTo(60, 190, 150, 180);
    g.lineTo(230, 120); g.lineTo(440, 120); g.lineTo(520, 180); g.lineTo(600, 210); g.lineTo(600, 300); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = '#6fa6d8';
    g.beginPath(); g.moveTo(250, 170); g.lineTo(300, 135); g.lineTo(420, 135); g.lineTo(480, 170); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#0b0b0d';
    g.beginPath(); g.arc(160, 310, 48, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(480, 310, 48, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(598, 240, 14, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (kind === 'yacht') {
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(40, 230); g.lineTo(600, 230); g.lineTo(540, 330); g.lineTo(100, 330); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e8483a'; g.fillRect(60, 280, 500, 26);
    g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.moveTo(320, 230); g.lineTo(320, 30); g.stroke();
    g.fillStyle = '#fbf8ef';
    g.beginPath(); g.moveTo(330, 40); g.lineTo(520, 190); g.lineTo(330, 190); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#4fb4d8'; g.fillRect(0, 330, w, h - 330);
  } else if (kind === 'pizza') {
    g.fillStyle = '#f5c35a';
    g.beginPath(); g.moveTo(256, 470); g.lineTo(40, 70); g.quadraticCurveTo(256, 10, 472, 70); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c4362a';
    for (const [x, y] of [[200, 130], [280, 170], [240, 240], [330, 110], [180, 200]]) { g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.fill(); g.stroke(); }
  } else if (kind === 'sign') {
    g.fillStyle = '#f7f1e3'; rr(g, 30, 30, 580, 360, 20); g.fill(); g.stroke();
  } else {
    // tiny glowing bidbay style label card
    g.fillStyle = '#fff'; rr(g, 20, 20, 600, 380, 26); g.fill(); g.stroke();
  }
  return cv;
}
