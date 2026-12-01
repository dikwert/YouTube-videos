/**
 * Cardboard cutout characters for the planet: each alien is a flat bean card with a plum ink outline,
 * built from a seed so no two are alike (hue, body shape, eye count, antenna, mouth).
 * Glorp (leader) and the astronaut are also cards, drawn with the same ink.
 */
const INK = '#241726';

function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return (s % 100000) / 100000;
  };
}

/** One alien card, 300x400 canvas, feet at the bottom edge. */
export function drawAlien(seed: number, mouth = 0): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 300;
  c.height = 400;
  const g = c.getContext('2d')!;
  const r = rng(seed);
  const hue = Math.floor(r() * 360);
  const body = `hsl(${hue} ${55 + r() * 35}% ${45 + r() * 20}%)`;
  const eyes = 1 + Math.floor(r() * 4); // 1..4 eyes
  const shape = Math.floor(r() * 3);
  const w = 120 + r() * 60;
  const h = 150 + r() * 80;
  const cx = 150;
  const cy = 230;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  // legs (stubby)
  g.strokeStyle = INK;
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(cx - 34, cy + h / 2 - 10); g.lineTo(cx - 38, 384);
  g.moveTo(cx + 34, cy + h / 2 - 10); g.lineTo(cx + 38, 384);
  g.stroke();
  g.strokeStyle = body;
  g.lineWidth = 7;
  g.stroke();
  // antenna
  if (r() < 0.5) {
    g.strokeStyle = INK; g.lineWidth = 9;
    g.beginPath(); g.moveTo(cx, cy - h / 2); g.lineTo(cx + 18, cy - h / 2 - 50); g.stroke();
    g.fillStyle = `hsl(${(hue + 180) % 360} 90% 60%)`;
    g.beginPath(); g.arc(cx + 18, cy - h / 2 - 56, 11, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  }
  // body with ink outline
  g.beginPath();
  if (shape === 0) g.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (shape === 1) g.ellipse(cx, cy, w / 2 * 0.85, h / 2, 0, 0, Math.PI * 2);
  else {
    g.moveTo(cx, cy - h / 2);
    g.quadraticCurveTo(cx + w / 2, cy - h / 2, cx + w / 2, cy + 10);
    g.quadraticCurveTo(cx + w / 2, cy + h / 2, cx, cy + h / 2);
    g.quadraticCurveTo(cx - w / 2, cy + h / 2, cx - w / 2, cy + 10);
    g.quadraticCurveTo(cx - w / 2, cy - h / 2, cx, cy - h / 2);
  }
  g.fillStyle = body;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 11;
  g.stroke();
  // belly shade
  g.fillStyle = 'rgba(40,20,60,0.22)';
  g.beginPath(); g.ellipse(cx + 18, cy + h / 4, w / 4, h / 5, 0, 0, Math.PI * 2); g.fill();
  // eyes
  const span = eyes === 1 ? 0 : 36;
  for (let i = 0; i < eyes; i++) {
    const ex = cx + (eyes === 1 ? 0 : -span / 2 * (eyes - 1) + i * span);
    const ey = cy - h / 8;
    const er = eyes === 1 ? 26 : 19;
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(ex, ey, er, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.fillStyle = INK;
    g.beginPath(); g.arc(ex + 3, ey + 3, er * 0.42, 0, Math.PI * 2); g.fill();
  }
  // mouth: closed line, or open with lip-sync
  g.strokeStyle = INK;
  g.lineWidth = 7;
  if (mouth > 0.1) {
    g.fillStyle = '#5a1830';
    g.beginPath();
    g.ellipse(cx, cy + h / 5, 16 + mouth * 8, 6 + mouth * 14, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
  } else {
    g.beginPath(); g.moveTo(cx - 20, cy + h / 5); g.quadraticCurveTo(cx, cy + h / 5 + 8, cx + 20, cy + h / 5); g.stroke();
  }
  return c;
}

/** Glorp: round green blob, three eyes, tiny antenna, tinfoil cape, very serious. 300x400. */
export function drawGlorp(mouth = 0): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 300;
  c.height = 400;
  const g = c.getContext('2d')!;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  // tinfoil cape
  g.fillStyle = '#c9d4df';
  g.strokeStyle = INK;
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(70, 250); g.quadraticCurveTo(150, 215, 230, 250);
  g.lineTo(255, 392); g.quadraticCurveTo(150, 372, 45, 392); g.closePath();
  g.fill(); g.stroke();
  g.strokeStyle = '#8fa0b4'; g.lineWidth = 3;
  for (let x = 80; x < 240; x += 26) { g.beginPath(); g.moveTo(x, 262); g.lineTo(x - 10, 380); g.stroke(); }
  // antenna
  g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.moveTo(150, 100); g.lineTo(140, 52); g.stroke();
  g.fillStyle = '#ff4fa6';
  g.beginPath(); g.arc(140, 46, 11, 0, Math.PI * 2); g.fill(); g.lineWidth = 4; g.stroke();
  // blob
  g.fillStyle = '#5ccf5a';
  g.lineWidth = 11;
  g.beginPath(); g.ellipse(150, 180, 110, 100, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,80,0,0.18)';
  g.beginPath(); g.ellipse(170, 230, 70, 30, 0, 0, Math.PI * 2); g.fill();
  // three eyes
  for (const ex of [100, 150, 200]) {
    const ey = ex === 150 ? 150 : 160;
    const er = ex === 150 ? 22 : 24;
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.arc(ex, ey, er, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(ex, ey + 2, er * 0.42, 0, Math.PI * 2); g.fill();
  }
  // serious mouth: flat line, opens with lip-sync
  g.strokeStyle = INK; g.lineWidth = 7;
  if (mouth > 0.1) {
    g.fillStyle = '#3a0f22';
    g.beginPath(); g.ellipse(150, 218, 22, 6 + mouth * 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else {
    g.beginPath(); g.moveTo(118, 220); g.lineTo(182, 220); g.stroke();
  }
  return c;
}

/** Astronaut: white suit, gold visor, waving arm. 300x400. */
export function drawAstronaut(waveAngle = 0): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 300;
  c.height = 400;
  const g = c.getContext('2d')!;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = INK;
  // legs and body
  g.fillStyle = '#eef2f6'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(100, 240, 40, 140, 16); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(160, 240, 40, 140, 16); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(88, 170, 124, 110, 26); g.fill(); g.stroke();
  // waving arm
  g.lineWidth = 26; g.strokeStyle = '#eef2f6';
  g.beginPath(); g.moveTo(90, 190); g.lineTo(40 + Math.cos(waveAngle) * 20, 120 + Math.sin(waveAngle) * 20); g.stroke();
  g.lineWidth = 34; g.strokeStyle = INK; g.beginPath(); g.moveTo(90, 190); g.lineTo(40 + Math.cos(waveAngle) * 20, 120 + Math.sin(waveAngle) * 20); g.stroke();
  g.lineWidth = 22; g.strokeStyle = '#eef2f6'; g.beginPath(); g.moveTo(90, 190); g.lineTo(40 + Math.cos(waveAngle) * 20, 120 + Math.sin(waveAngle) * 20); g.stroke();
  // helmet
  g.fillStyle = '#eef2f6'; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.ellipse(150, 120, 62, 66, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // gold visor
  g.fillStyle = '#f5b84a'; g.lineWidth = 7;
  g.beginPath(); g.ellipse(150, 124, 40, 30, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.beginPath(); g.ellipse(138, 112, 12, 7, -0.4, 0, Math.PI * 2); g.fill();
  return c;
}
