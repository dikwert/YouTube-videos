import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Oswald';

const FONT = (() => {
  try {
    return loadFont('normal', {weights: ['700'], subsets: ['cyrillic', 'latin']}).fontFamily;
  } catch {
    return 'Impact, "Arial Narrow", sans-serif';
  }
})();

const FPS = 30;
const TARGET_SEC = 50;
const W = 1080;
const H = 1920;

const C = {
  jacket: '#5E6B3A', jacketDark: '#4A5530', jeans: '#2F4A6B', boot: '#2B2622',
  skin: '#F2C7A5', hair: '#2A2420', pink: '#E88C8C', paper: '#E9E0C9', paperEdge: '#CBBE9C',
  red: '#D8342C', yellow: '#F3D27A', orange: '#FF8A1F', fir1: '#2F5245', fir2: '#3E6656',
  fir3: '#9FAFB0', ground: '#5E5A44',
};

type Kind =
  | 'heli-leave' | 'flashback' | 'landing' | 'forest' | 'storm' | 'takeoff'
  | 'inventory' | 'nofood' | 'ad' | 'cold' | 'shelter' | 'night' | 'face';

type Phrase = {text: string; kw?: string[]};
type Badge = {text: string; color: 'red' | 'yellow'};
type Shot = {kind: Kind; phrases: Phrase[]; badges?: Badge[]};

// Сценарий части 1 (строки = фразы субтитров; kw = ключевые слова оранжевым)
const SHOTS: Shot[] = [
  {kind: 'heli-leave', badges: [{text: 'ДЕНЬ 1 / 14', color: 'yellow'}], phrases: [
    {text: 'Вертолёт улетел.'},
    {text: 'Без него.'},
    {text: 'Следующий рейс — через ЧЕТЫРНАДЦАТЬ дней.', kw: ['ЧЕТЫРНАДЦАТЬ']},
  ]},
  {kind: 'flashback', badges: [{text: 'ДЕНЬ 1 / 14', color: 'yellow'}], phrases: [
    {text: 'Денис, двадцать три года.'},
    {text: 'Напросился на борт к вахтовикам,'},
    {text: 'чтобы снять контент.'},
  ]},
  {kind: 'landing', phrases: [{text: 'Вертолёт сел у заброшенной метеостанции.', kw: ['МЕТЕОСТАНЦИИ']}]},
  {kind: 'forest', phrases: [{text: 'Денис отошёл снять видео в лесу.'}]},
  {kind: 'storm', phrases: [{text: 'А пилоту пришло штормовое предупреждение.', kw: ['ШТОРМОВОЕ']}]},
  {kind: 'takeoff', phrases: [
    {text: 'Взлёт за минуту.'},
    {text: 'Пассажиров никто не пересчитал.', kw: ['НИКТО']},
  ]},
  {kind: 'inventory', badges: [{text: 'СВЯЗИ НЕТ', color: 'red'}, {text: '9%', color: 'yellow'}], phrases: [
    {text: 'Что у него есть?'},
    {text: 'Куртка. Шнурки.', kw: ['ШНУРКИ']},
    {text: 'Бутылка. Брелок-нож.', kw: ['БРЕЛОК-НОЖ']},
    {text: 'Телефон на девяти процентах.'},
  ]},
  {kind: 'nofood', badges: [{text: 'СВЯЗИ НЕТ', color: 'red'}], phrases: [
    {text: 'Еды и спичек — НЕТ.', kw: ['НЕТ']},
  ]},
  {kind: 'ad', phrases: [
    {text: 'Кстати, до вылета'},
    {text: 'Денис поставил Буба VPN —'},
    {text: 'чтобы ТикТок и нейросети работали без тормозов.'},
    {text: 'Ссылка в профиле.'},
  ]},
  {kind: 'cold', badges: [{text: '-5°C', color: 'yellow'}], phrases: [
    {text: 'До темноты три часа.', kw: ['ТРИ']},
    {text: 'Ночью минус пять.'},
    {text: 'Без укрытия —'},
    {text: 'ПЕРЕОХЛАЖДЕНИЕ к утру.', kw: ['ПЕРЕОХЛАЖДЕНИЕ']},
  ]},
  {kind: 'shelter', badges: [{text: '-5°C', color: 'yellow'}], phrases: [
    {text: 'Жерди к поваленной сосне.', kw: ['ЖЕРДИ']},
    {text: 'Лапник — в три слоя.', kw: ['ЛАПНИК']},
  ]},
  {kind: 'night', badges: [{text: '-5°C', color: 'yellow'}], phrases: [
    {text: 'Шалаш готов.'},
    {text: 'Но Дениса трясёт.'},
    {text: 'Без огня он не греет.'},
    {text: 'А СПИЧЕК нет.', kw: ['СПИЧЕК']},
  ]},
  {kind: 'face', phrases: [
    {text: 'Как добыть огонь?', kw: ['ОГОНЬ']},
    {text: 'Пиши в комментах.'},
  ]},
];

// ---------- timing: фразы получают длительность по числу слов, сумма подгоняется под 50 с
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const rawDur = SHOTS.flatMap((s) => s.phrases.map((p) => 0.3 + 0.33 * words(p.text)));
const scale = TARGET_SEC / rawDur.reduce((a, b) => a + b, 0);

type Timed = {text: string; kw: string[]; shot: number; phrase: number; from: number; to: number};
const TIMED: Timed[] = [];
const SHOT_RANGE: {from: number; to: number}[] = [];
{
  let f = 0;
  let k = 0;
  SHOTS.forEach((shot, si) => {
    const sf = f;
    shot.phrases.forEach((p, pi) => {
      const len = Math.round(rawDur[k] * scale * FPS);
      TIMED.push({text: p.text, kw: (p.kw ?? []), shot: si, phrase: pi, from: f, to: f + len});
      f += len;
      k++;
    });
    SHOT_RANGE.push({from: sf, to: f});
  });
}
export const PART1_FRAMES = TIMED[TIMED.length - 1].to;

// ---------- helpers
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// ---------- Денис: риг из частей
type Pose = 'stand' | 'walk' | 'wave' | 'hands' | 'shiver' | 'look' | 'head';

const Leg: React.FC<{hx: number; a: number; b: number}> = ({hx, a, b}) => (
  <g transform={`translate(${hx} -330) rotate(${a})`}>
    <rect x={-24} y={0} width={48} height={160} rx={20} fill={C.jeans} />
    <g transform="translate(0 160)">
      <g transform={`rotate(${b})`}>
        <rect x={-22} y={0} width={44} height={150} rx={18} fill={C.jeans} />
        <path d="M-30 128 L30 128 L38 170 L-38 170 Z" fill={C.boot} />
      </g>
    </g>
  </g>
);

const Arm: React.FC<{sx: number; a: number; f: number}> = ({sx, a, f}) => (
  <g transform={`translate(${sx} -540) rotate(${a})`}>
    <rect x={-28} y={0} width={56} height={130} rx={26} fill={C.jacket} />
    <g transform="translate(0 130)">
      <g transform={`rotate(${f})`}>
        <rect x={-24} y={0} width={48} height={120} rx={22} fill={C.jacketDark} />
        <circle cx={0} cy={126} r={24} fill={C.skin} />
      </g>
    </g>
  </g>
);

const Denis: React.FC<{x: number; y: number; s: number; pose: Pose; t: number; mirror?: boolean; blink?: boolean}> = ({
  x, y, s, pose, t, mirror,
}) => {
  const ph = t * 2 * Math.PI * 1.5;
  let rA = -8, lA = 8, rF = 10, lF = -10, legR = 0, legL = 0, jitter = 0;
  if (pose === 'walk') {
    rA = Math.sin(ph) * 26; lA = -rA; rF = 15 + Math.abs(Math.sin(ph)) * 10; lF = -rF;
    legR = Math.sin(ph) * 24; legL = -legR;
  }
  if (pose === 'wave') { rA = -165 + Math.sin(t * 9) * 16; rF = 25 + Math.sin(t * 9) * 12; lA = 8; lF = -12; }
  if (pose === 'hands') { rA = -30 + Math.sin(t * 5) * 5; rF = 95; lA = 30; lF = -95; }
  if (pose === 'shiver') { rA = -25; rF = 95; lA = 25; lF = -95; jitter = Math.sin(t * 38) * 3; }
  if (pose === 'look') { rA = -10; lA = 10; rF = 12; lF = -12; }
  const breath = 1 + Math.sin(t * 2 * Math.PI * 0.4) * 0.012;
  const blink = t % 3.4 > 3.25 ? 0.12 : 1;
  const isHead = pose === 'head';
  const mouthOpen = pose === 'shiver' || pose === 'head';
  const sx = mirror ? -1 : 1;
  return (
    <g transform={`translate(${x + jitter} ${y}) scale(${sx * s} ${s})`}>
      {!isHead && (
        <>
          <Leg hx={-45} a={legR} b={Math.max(0, -legR) * 0.6} />
          <Leg hx={45} a={legL} b={Math.max(0, -legL) * 0.6} />
          <rect x={-30} y={-600} width={60} height={50} fill={C.skin} />
          <g transform={`translate(0 -320) scale(1 ${breath}) translate(0 320)`}>
            <rect x={-105} y={-570} width={210} height={260} rx={60} fill={C.jacket} />
            <rect x={-105} y={-330} width={210} height={22} rx={8} fill={C.jacketDark} />
            <line x1={0} y1={-556} x2={0} y2={-330} stroke="#2A2A20" strokeWidth={5} />
            <path d="M-70 -480 Q-40 -460 -20 -490" fill="none" stroke={C.jacketDark} strokeWidth={5} strokeLinecap="round" />
            <path d="M40 -400 Q70 -380 80 -410" fill="none" stroke={C.jacketDark} strokeWidth={5} strokeLinecap="round" />
          </g>
          <Arm sx={-95} a={lA} f={lF} />
          <Arm sx={95} a={rA} f={rF} />
        </>
      )}
      <g transform="translate(0 -660)">
        <circle cx={-92} cy={6} r={16} fill={C.skin} />
        <circle cx={92} cy={6} r={16} fill={C.skin} />
        <circle r={92} fill={C.skin} />
        <path d="M-94 -6 Q-104 -100 -18 -100 Q44 -116 94 -22 Q88 -62 40 -66 Q2 -86 -40 -58 Q-82 -44 -94 -6 Z" fill={C.hair} />
        <ellipse cx={-32} cy={-2} rx={7} ry={7 * blink} fill="#1D1A17" />
        <ellipse cx={32} cy={-2} rx={7} ry={7 * blink} fill="#1D1A17" />
        <ellipse cx={0} cy={24} rx={9} ry={7} fill={C.pink} />
        <circle cx={-52} cy={28} r={14} fill={C.pink} opacity={0.55} />
        <circle cx={52} cy={28} r={14} fill={C.pink} opacity={0.55} />
        {mouthOpen ? (
          <ellipse cx={0} cy={56} rx={12} ry={8} fill="#6B2F2F" />
        ) : (
          <path d="M-18 50 Q0 62 18 50" fill="none" stroke="#6B3A2F" strokeWidth={4} strokeLinecap="round" />
        )}
        {[-60, -40, -20, 0, 20, 40, 60].map((dx, i) => (
          <circle key={i} cx={dx} cy={70 + (i % 2) * 6} r={1.8} fill="#6B5D52" opacity={0.45} />
        ))}
      </g>
    </g>
  );
};

// ---------- вертолёт
const Heli: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`translate(0 -170) rotate(${(t * 1500) % 360})`}>
      <rect x={-300} y={-6} width={600} height={12} rx={6} fill="#1E2624" />
    </g>
    <ellipse cx={0} cy={-170} rx={300} ry={22} fill="#FFFFFF" opacity={0.08} />
    <line x1={0} y1={-150} x2={0} y2={-110} stroke="#2A3430" strokeWidth={8} />
    <ellipse cx={0} cy={0} rx={170} ry={110} fill="#4A5A3A" />
    <path d="M-170 -10 Q-170 -90 -60 -95 L-60 -10 Z" fill="#9FC3CF" opacity={0.85} />
    <rect x={-170} y={20} width={340} height={22} fill={C.red} opacity={0.9} />
    <path d="M150 -20 L380 -60 L380 -30 L160 40 Z" fill="#4A5A3A" />
    <circle cx={385} cy={-45} r={26} fill="none" stroke="#2A3430" strokeWidth={6} />
    <rect x={-200} y={120} width={400} height={14} rx={7} fill="#2A2622" />
    <rect x={-120} y={92} width={12} height={36} fill="#2A2622" />
    <rect x={108} y={92} width={12} height={36} fill="#2A2622" />
  </g>
);

// ---------- ель: ярусы-треугольники со снегом
const Spruce: React.FC<{x: number; y: number; h: number; w: number; c: string; sway?: number}> = ({x, y, h, w, c, sway = 0}) => {
  const tiers = [0, 1, 2, 3];
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`}>
      <rect x={-w * 0.04} y={-h * 0.12} width={w * 0.08} height={h * 0.14} fill="#3A2E24" />
      {tiers.map((i) => {
        const peak = -h + i * h * 0.19;
        const base = peak + h * 0.46;
        const hw = (w / 2) * (0.42 + 0.2 * i);
        return (
          <g key={i}>
            <polygon points={`0,${peak} ${hw},${base} ${-hw},${base}`} fill={c} />
            <ellipse cx={0} cy={peak + h * 0.05} rx={w * 0.05} ry={h * 0.02} fill="#FFFFFF" opacity={0.55} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- фон: небо, туман, три слоя елей с параллаксом, земля, моросящий дождь
const Forest: React.FC<{t: number; dark: number; blue: number; camX: number}> = ({t, dark, blue, camX}) => {
  const far = Array.from({length: 12}, (_, i) => i);
  const mid = Array.from({length: 8}, (_, i) => i);
  const near = Array.from({length: 6}, (_, i) => i);
  const rain = Array.from({length: 70}, (_, i) => i);
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9FAFB0" />
          <stop offset="1" stopColor="#C9D1CC" />
        </linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6A6650" />
          <stop offset="1" stopColor="#5E5A44" />
        </linearGradient>
        <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#E4EAE6" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <rect x={-200} y={0} width={W + 400} height={H} fill="url(#sky)" />
      <g transform={`translate(${camX * 0.2} 0)`}>
        {far.map((i) => (
          <Spruce key={`f${i}`} x={i * 110 - 20} y={1500} h={620 + (i % 3) * 60} w={200} c="#9FAFB0" sway={Math.sin(t * 0.6 + i) * 0.6} />
        ))}
      </g>
      <rect x={-200} y={1200} width={W + 400} height={330} fill="url(#fog)" />
      <rect x={-200} y={1480} width={W + 400} height={440} fill="url(#ground)" />
      <g transform={`translate(${camX * 0.5} 0)`}>
        {mid.map((i) => (
          <Spruce key={`m${i}`} x={i * 160 + 40} y={1620} h={880 + (i % 2) * 120} w={320} c={C.fir2} sway={Math.sin(t * 0.9 + i * 2) * 0.8} />
        ))}
      </g>
      <g transform={`translate(${camX} 0)`}>
        {near.map((i) => (
          <Spruce key={`n${i}`} x={i * 250 - 60} y={1840} h={1250} w={460} c={C.fir1} sway={Math.sin(t * 0.7 + i * 1.3) * 1.2} />
        ))}
      </g>
      <g opacity={0.8}>
        {rain.map((i) => {
          const x = (i * 137) % W;
          const y = ((i * 263 + t * 900) % (H + 200)) - 100;
          return <line key={`r${i}`} x1={x} y1={y} x2={x - 6} y2={y + 30} stroke="#E8EEF0" strokeWidth={2} opacity={0.35} />;
        })}
      </g>
      <rect x={-200} y={0} width={W + 400} height={H} fill="#0A1A33" opacity={dark * 0.55} />
      <rect x={-200} y={0} width={W + 400} height={H} fill="#14284A" opacity={blue * 0.5} />
      <path d="M-20 1930 Q200 1800 420 1930 Z" fill="#3E4A34" />
      <path d="M700 1930 Q900 1820 1100 1930 Z" fill="#354230" />
    </g>
  );
};

// ---------- карточки: бежевая бумага, предметы выпрыгивают по одному
const Card: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g>
    <rect x={70} y={330} width={940} height={800} rx={22} fill={C.paper} stroke={C.paperEdge} strokeWidth={6} />
    {Array.from({length: 40}, (_, i) => (
      <circle key={i} cx={100 + ((i * 97) % 880)} cy={360 + ((i * 53) % 740)} r={2} fill="#B9AB88" opacity={0.25} />
    ))}
    {children}
  </g>
);

const Pop: React.FC<{delay: number; x: number; y: number; children: React.ReactNode; label?: string; labelW?: number}> = ({
  delay, x, y, children, label, labelW = 260,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - delay, fps, config: {damping: 9, stiffness: 180}});
  const op = clamp((frame - delay) / 4, 0, 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={op}>
      {children}
      {label && (
        <g transform="translate(0 150)">
          <rect x={-labelW / 2} y={-28} width={labelW} height={56} rx={10} fill={C.yellow} stroke="#B89A4A" strokeWidth={3} />
          <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#2A2620">{label}</text>
        </g>
      )}
    </g>
  );
};

const Cross: React.FC<{x: number; y: number; r: number; delay: number}> = ({x, y, r, delay}) => {
  const frame = useCurrentFrame();
  const p = clamp((frame - delay) / 14, 0, 1);
  const len = 2 * r * Math.SQRT2 * 0.5 * 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#F6F0E0" stroke="#8C7F62" strokeWidth={6} />
      <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke={C.red} strokeWidth={22} strokeLinecap="round"
        strokeDasharray={len * 1.4} strokeDashoffset={len * 1.4 * (1 - p)} />
      <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} stroke={C.red} strokeWidth={22} strokeLinecap="round"
        strokeDasharray={len * 1.4} strokeDashoffset={len * 1.4 * (1 - clamp(p * 1.4 - 0.4, 0, 1))} />
    </g>
  );
};

// ---------- кадры по типам
const Items: React.FC = () => {
  const f = (s: number) => Math.round(s * FPS);
  return (
    <Card>
      <Pop delay={f(0.2)} x={250} y={560} label="ТЕПЛО">
        <path d="M-70 -60 L-30 -80 L30 -80 L70 -60 L90 40 L60 50 L56 -10 L56 90 L-56 90 L-56 -10 L-60 50 L-90 40 Z" fill={C.jacket} />
        <line x1={0} y1={-78} x2={0} y2={90} stroke={C.jacketDark} strokeWidth={4} />
      </Pop>
      <Pop delay={f(0.6)} x={540} y={560} label="ДЛЯ ЛУКА">
        <path d="M-70 40 C-30 -40 10 60 50 -20" fill="none" stroke="#7A5A3A" strokeWidth={12} strokeLinecap="round" />
        <path d="M-70 40 C-30 -40 10 60 50 -20" fill="none" stroke="#F4F0E6" strokeWidth={4} strokeDasharray="8 10" />
      </Pop>
      <Pop delay={f(1.0)} x={830} y={560} label="ЕМКОСТЬ">
        <rect x={-40} y={-90} width={80} height={170} rx={18} fill="#8FB8D0" opacity={0.9} />
        <rect x={-18} y={-120} width={36} height={34} rx={6} fill="#8FB8D0" />
        <path d="M-30 -30 L-10 10 L-30 40" fill="none" stroke="#5F8BA6" strokeWidth={4} />
      </Pop>
      <Pop delay={f(1.4)} x={330} y={860} label="ИНСТРУМЕНТ">
        <rect x={-30} y={-50} width={60} height={100} rx={8} fill="#7A7F86" />
        <circle cx={0} cy={-72} r={22} fill="none" stroke="#B8BEC4" strokeWidth={8} />
      </Pop>
      <Pop delay={f(1.8)} x={720} y={860} label="ЗАРЯД 9%">
        <rect x={-50} y={-90} width={100} height={180} rx={16} fill="#222" />
        <rect x={-40} y={-74} width={80} height={144} rx={8} fill="#3B5566" />
        <path d="M-10 -60 L8 -10 L-6 20 L10 60" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.85} />
      </Pop>
    </Card>
  );
};

const NoFood: React.FC = () => {
  const f = (s: number) => Math.round(s * FPS);
  return (
    <Card>
      <Pop delay={f(0.2)} x={340} y={640} label="ПИТАНИЕ">
        <circle r={130} fill="#F6F0E0" stroke="#8C7F62" strokeWidth={6} />
        <ellipse cx={0} cy={0} rx={60} ry={40} fill="#C98B4A" />
        <Cross x={0} y={0} r={130} delay={f(0.9)} />
      </Pop>
      <Pop delay={f(1.4)} x={740} y={640} label="ОГОНЬ">
        <circle r={130} fill="#F6F0E0" stroke="#8C7F62" strokeWidth={6} />
        <rect x={-14} y={-60} width={28} height={110} rx={6} fill="#F2E4C0" stroke="#9C8B66" strokeWidth={3} />
        <rect x={-14} y={-72} width={28} height={22} rx={8} fill={C.red} />
        <Cross x={0} y={0} r={130} delay={f(1.9)} />
      </Pop>
    </Card>
  );
};

const Cold: React.FC = () => {
  const frame = useCurrentFrame();
  const p = clamp((frame - 6) / 60, 0, 1);
  const level = 0.8 - 0.5 * p;
  const arc = 2 * Math.PI * 130 * clamp((frame - 6) / 75, 0, 1) * 0.5;
  return (
    <Card>
      <g transform="translate(280 620)">
        <rect x={-22} y={-200} width={44} height={330} rx={22} fill="#F6F0E0" stroke="#8C7F62" strokeWidth={6} />
        <circle cx={0} cy={150} r={44} fill={C.red} />
        <rect x={-10} y={-200 + 330 * (1 - level) - 80} width={20} height={330 * level + 40} fill={C.red} />
        <text x={70} y={-40} fontFamily={FONT} fontSize={96} fill="#2A2620">-5°C</text>
      </g>
      <g transform="translate(760 620)">
        <circle r={130} fill="#F6F0E0" stroke="#8C7F62" strokeWidth={6} />
        <circle r={100} fill="none" stroke="#E8DEC4" strokeWidth={22} />
        <circle r={100} fill="none" stroke={C.orange} strokeWidth={22}
          strokeDasharray={2 * Math.PI * 100} strokeDashoffset={2 * Math.PI * 100 - arc * 2} transform="rotate(-90)" />
        <text y={20} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#2A2620">3 ЧАСА</text>
      </g>
    </Card>
  );
};

const Shelter: React.FC = () => {
  const frame = useCurrentFrame();
  const p = clamp(frame / 40, 0, 1);
  return (
    <Card>
      <line x1={140} y1={1040} x2={940} y2={1040} stroke="#5E5A44" strokeWidth={10} />
      <line x1={300} y1={1040} x2={540} y2={600} stroke="#7A5A3A" strokeWidth={22} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - p)} />
      <line x1={780} y1={1040} x2={540} y2={600} stroke="#7A5A3A" strokeWidth={22} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - p)} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={320 + i * 20} y1={900 - i * 80} x2={760 - i * 20} y2={900 - i * 80} stroke="#2F5245" strokeWidth={34} strokeLinecap="round" opacity={clamp((p * 3 - i) , 0, 1)} />
      ))}
      <Pop delay={10} x={400} y={520} label="ЖЕРДИ" labelW={200}><g /></Pop>
      <Pop delay={30} x={700} y={520} label="ЛАПНИК" labelW={220}><g /></Pop>
    </Card>
  );
};

const Storm: React.FC<{t: number}> = ({t}) => (
  <g transform={`translate(540 760) scale(${1 + Math.sin(t * 6) * 0.03})`}>
    <circle r={230} fill={C.red} opacity={0.9} />
    <polygon points="0,-150 140,110 -140,110" fill="#FFFFFF" />
    <rect x={-14} y={-60} width={28} height={110} rx={12} fill={C.red} />
    <circle cy={80} r={16} fill={C.red} />
  </g>
);

const Hut: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-120} y={-160} width={240} height={160} fill="#6A5A48" />
    <polygon points="-150,-160 0,-270 150,-160" fill="#3A3228" />
    <rect x={-30} y={-90} width={60} height={90} fill="#2A2220" />
  </g>
);

const Steam: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => {
      const k = (t * 0.9 + i * 0.2) % 1;
      return <circle key={i} cx={x + Math.sin(i + t) * 14} cy={y - k * 260} r={18 + k * 26} fill="#FFFFFF" opacity={(1 - k) * 0.5} />;
    })}
  </g>
);

// ---------- субтитры: фраза целиком, Bebas Neue 110px, белый с чёрной обводкой, ключевые — оранжевым
const Caption: React.FC<{text: string; kw: string[]; pt: number}> = ({text, kw, pt}) => {
  const op = clamp(pt / 0.1, 0, 1);
  const set = new Set(kw);
  return (
    <div
      style={{
        position: 'absolute', left: '7%', width: '86%', top: H * 0.66, transform: 'translateY(-50%)',
        textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 104, lineHeight: 1.06, opacity: op,
      }}
    >
      {text.toUpperCase().split(' ').map((w, i) => {
        const clean = w.replace(/[.,!?]/g, '');
        const isKw = set.has(clean);
        return (
          <span
            key={i}
            style={{
              color: isKw ? C.orange : '#FFFFFF',
              WebkitTextStroke: '7px #000000',
              paintOrder: 'stroke fill',
              textShadow: '0 6px 14px rgba(0,0,0,0.55)',
              marginRight: 18,
              display: 'inline-block',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Badges: React.FC<{badges: Badge[]; day: string}> = ({badges}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const all: Badge[] = [{text: 'ДЕНЬ 1 / 14', color: 'yellow'}, ...badges.filter((b) => b.text !== 'ДЕНЬ 1 / 14')];
  return (
    <div style={{position: 'absolute', top: 110, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 16}}>
      {all.map((b, i) => {
        const p = spring({frame: frame - i * 4, fps, config: {damping: 12}});
        return (
          <div
            key={b.text}
            style={{
              transform: `scale(${p})`, padding: '14px 26px', borderRadius: 16,
              background: b.color === 'red' ? C.red : C.yellow,
              color: b.color === 'red' ? '#FFFFFF' : '#2A2620',
              fontFamily: FONT, fontSize: 56, boxShadow: '0 6px 14px rgba(0,0,0,0.3)',
            }}
          >
            {b.text}
          </div>
        );
      })}
    </div>
  );
};

const AdSlot: React.FC<{st: number}> = ({st}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const slide = spring({frame, fps, config: {damping: 20, stiffness: 240}});
  const zoom = interpolate(st, [0, 6], [1.0, 1.04], {extrapolateRight: 'clamp'});
  return (
    <g transform={`translate(${(1 - slide) * 1100} 0) translate(540 760) scale(${zoom}) translate(-540 -760)`}>
      {/* Место под баннер Буба VPN (public/ads/). Файл в контейнере не найден — рисуется заглушка. */}
      <rect x={90} y={520} width={900} height={480} rx={28} fill="#1F2A24" stroke={C.yellow} strokeWidth={8} strokeDasharray="30 18" />
      <text x={540} y={740} textAnchor="middle" fontFamily={FONT} fontSize={96} fill={C.yellow}>БАННЕР БУБА VPN</text>
      <text x={540} y={830} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#FFFFFF" opacity={0.8}>вставить public/ads/</text>
    </g>
  );
};

// ---------- сцены мира
const World: React.FC<{kind: Kind; st: number; t: number; pt: number; gt: number}> = ({kind, st, t, pt, gt}) => {
  const dark = kind === 'cold' ? 0.1 + 0.15 * pt : kind === 'shelter' ? 0.3 : kind === 'night' ? 0.55 : kind === 'face' ? 0.5 : 0;
  const blue = kind === 'night' || kind === 'face' ? 0.8 : 0;
  const camX = kind === 'forest' ? -80 * pt : 0;
  const heliFlyY = interpolate(st, [0, 6], [900, -300], {extrapolateRight: 'clamp'});
  const heliFlyX = interpolate(st, [0, 6], [540, 540], {extrapolateRight: 'clamp'});
  const walkX = interpolate(st, [0, 6], [430, 650], {extrapolateRight: 'clamp'});
  const world = (() => {
    switch (kind) {
      case 'heli-leave':
        return (
          <>
            <Heli x={heliFlyX} y={heliFlyY} s={interpolate(st, [0, 6], [1.0, 0.45], {extrapolateRight: 'clamp'})} t={t} />
            <Denis x={540} y={1800} s={1.5} pose="wave" t={t} />
          </>
        );
      case 'flashback':
        return (
          <>
            <Heli x={interpolate(st, [0, 6], [-200, 1000])} y={520} s={0.6} t={t} />
            <Denis x={540} y={1800} s={1.5} pose="stand" t={t} />
          </>
        );
      case 'landing':
        return (
          <>
            <Hut x={830} y={1760} />
            <Heli x={300} y={1640} s={1.0} t={t} />
            <Denis x={walkX} y={1800} s={1.5} pose="walk" t={t} />
          </>
        );
      case 'forest':
        return <Denis x={540} y={1800} s={1.6} pose="walk" t={t} />;
      case 'storm':
        return (
          <>
            <Storm t={t} />
            <Denis x={800} y={1800} s={1.3} pose="look" t={t} mirror />
          </>
        );
      case 'takeoff':
        return (
          <>
            <Heli x={interpolate(st, [0, 6], [540, 700], {extrapolateRight: 'clamp'})} y={interpolate(st, [0, 6], [1500, -200], {extrapolateRight: 'clamp'})} s={1.0} t={t} />
            <ellipse cx={540} cy={1800} rx={400 + pt * 80} ry={60} fill="#C9C0A8" opacity={0.6} />
          </>
        );
      case 'inventory':
        return <Items />;
      case 'nofood':
        return <NoFood />;
      case 'ad':
        return <AdSlot st={st} />;
      case 'cold':
        return (
          <>
            <circle cx={interpolate(st, [0, 6], [820, 220])} cy={interpolate(st, [0, 6], [640, 1520])} r={110} fill="#E8B06A" opacity={0.45} />
            <Cold />
          </>
        );
      case 'shelter':
        return (
          <>
            <Shelter />
            <g opacity={0.9}>
              <Denis x={540} y={1960} s={2.6} pose="hands" t={t} />
            </g>
          </>
        );
      case 'night':
        return (
          <>
            <defs>
              <radialGradient id="fire" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#FFB347" stopOpacity="0.95" />
                <stop offset="1" stopColor="#FFB347" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx={180} cy={1800} r={420} fill="url(#fire)" />
            <Denis x={540} y={1960} s={2.2} pose="shiver" t={t} />
            <Steam x={560} y={1140} t={t} />
          </>
        );
      case 'face':
        return (
          <>
            {Array.from({length: 16}, (_, i) => (
              <line key={i} x1={540} y1={900} x2={540 + Math.cos(i * 0.39 + t * 0.2) * 1400} y2={900 + Math.sin(i * 0.39 + t * 0.2) * 1400} stroke="#FFFFFF" strokeWidth={60} opacity={0.05} />
            ))}
            <Denis x={540} y={1500} s={2.6} pose="head" t={t} />
            <text x={820} y={560} fontFamily={FONT} fontSize={300} fill={C.orange} opacity={0.9}>?</text>
          </>
        );
    }
  })();
  const camS = 1 + 0.05 * pt;
  return (
    <g transform={`translate(540 960) scale(${camS}) translate(-540 -960) translate(${camX + (kind === 'takeoff' ? 0 : 0)} 0)`}>
      <Forest t={gt} dark={dark} blue={blue} camX={camX} />
      {world}
    </g>
  );
};

export const Part1: React.FC = () => {
  const frame = useCurrentFrame();
  const si = SHOT_RANGE.findIndex((r) => frame >= r.from && frame < r.to);
  const shotIdx = si < 0 ? SHOT_RANGE.length - 1 : si;
  const shot = SHOTS[shotIdx];
  const range = SHOT_RANGE[shotIdx];
  const st = (frame - range.from) / FPS;
  const cur = TIMED.find((x) => frame >= x.from && frame < x.to) ?? TIMED[TIMED.length - 1];
  const pt = (frame - cur.from) / FPS;
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{background: '#9FAFB0', overflow: 'hidden'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <World kind={shot.kind} st={st} t={t} pt={pt} gt={t} />
      </svg>
      <Badges badges={shot.badges ?? []} day="1" />
      <Caption text={cur.text} kw={cur.kw} pt={pt} />
    </AbsoluteFill>
  );
};
