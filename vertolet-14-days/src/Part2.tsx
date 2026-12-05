import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import timeline from './timeline_p2.json';
import {Movie} from './Movie';
import {Background, Badge, C, Cam, Denis, GROUND, H, Paper, Svg, VAd, W, YellowTag, FONT, Seg} from './Part1';

// кисть-рука (бежевая, простые ногти)
export const Hand: React.FC<{x: number; y: number; s?: number; rot?: number; tint?: string}> = ({x, y, s = 1, rot = 0, tint}) => {
  const skin = tint ?? '#E8C9A6';
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        <rect x={-64} y={-20} width={128} height={120} rx={50} fill={skin} />
        {[-50, -18, 14, 44].map((fx, i) => (
          <g key={i}>
            <rect x={fx - 14} y={-150 + (i === 0 || i === 3 ? 26 : 0)} width={28} height={150} rx={14} fill={skin} />
            <rect x={fx - 10} y={-150 + (i === 0 || i === 3 ? 26 : 0)} width={20} height={14} rx={6} fill="#F5E2C8" />
          </g>
        ))}
        <rect x={-100} y={60} width={70} height={50} rx={25} fill={skin} />
      </g>
    </Svg>
  );
};

const Gauge: React.FC<{label: string; value: number; color: string}> = ({label, value, color}) => (
  <div style={{margin: '18px 0'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.ink}}>{label}</div>
    <div style={{height: 46, borderRadius: 23, background: '#d3cbb3', overflow: 'hidden', border: `4px solid ${C.ink}`}}>
      <div style={{height: '100%', width: `${value}%`, background: color}} />
    </div>
  </div>
);

// r2 / r3 — напоминание: короткий кадр Дениса
const VRecap: React.FC<{badge: string}> = ({badge}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 8], [0.4, 1], {extrapolateRight: 'clamp'});
  return (
    <Cam zoom={0.0015}>
      <Background tone="dusk" />
      <div style={{opacity: op}}>
        <Denis x={540} y={GROUND} s={1.1} armL={6} armR={-6} />
      </div>
      <Badge text={badge} bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// k1 — крупно дрожащие красные пальцы
const VColdHands: React.FC = () => {
  const f = useCurrentFrame();
  const sx = Math.sin(f * 1.9) * 6;
  return (
    <Cam zoom={0.0003}>
      <Background tone="night" rain={false} />
      <Hand x={540 + sx} y={820} s={1.9} rot={-6} tint="#D98A7E" />
      <Badge text="ДЕНЬ 2 / 14" bg={C.yellow} fg={C.ink} />
      <Badge text="-5°C" bg={C.red} y={240} />
    </Cam>
  );
};

// k2 — трение: стрелки по кругу
const VFriction: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cam>
      <Background tone="dusk" />
      <Paper top={380} height={600}>
        <svg width="100%" height="520" viewBox="0 0 860 520">
          <g transform={`rotate(${f * 6} 430 260)`}>
            <path d="M430,60 A200,200 0 0 1 630,260" stroke={C.red} strokeWidth={22} fill="none" strokeLinecap="round" />
            <polygon points="630,260 600,300 660,305" fill={C.red} />
            <path d="M430,460 A200,200 0 0 1 230,260" stroke={C.red} strokeWidth={22} fill="none" strokeLinecap="round" />
          </g>
          <rect x={380} y={210} width={100} height={100} rx={20} fill="#6b4a2b" />
        </svg>
        <div style={{fontSize: 80, fontWeight: 900, textAlign: 'center', color: C.ink}}>ТРЕНИЕМ</div>
      </Paper>
    </Cam>
  );
};

// d1 — три вещи
const VThree: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={420} height={560}>
      <div style={{fontSize: 240, fontWeight: 900, color: C.red, textAlign: 'center', lineHeight: 1, marginTop: 40}}>3</div>
      <div style={{fontSize: 80, fontWeight: 900, textAlign: 'center'}}>ВЕЩИ</div>
    </Paper>
  </Cam>
);

// d2 — лук
const VBow: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={320} height={760}>
      <svg width="100%" height="520" viewBox="0 0 860 520">
        <path d="M120,460 Q40,260 180,60" stroke="#6b4a2b" strokeWidth={26} fill="none" strokeLinecap="round" />
        <line x1={120} y1={460} x2={180} y2={60} stroke={C.ink} strokeWidth={5} strokeDasharray="10 8" />
        <line x1={340} y1={300} x2={780} y2={300} stroke="#8a5a2b" strokeWidth={5} />
      </svg>
      <YellowTag text="ЛУК" x={600} y={40} />
      <YellowTag text="ШНУРОК" x={90} y={60} />
    </Paper>
  </Cam>
);

// d3 — сверло
const VDrill: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={320} height={760}>
      <svg width="100%" height="520" viewBox="0 0 860 520">
        <rect x={400} y={60} width={50} height={400} rx={25} fill="#8a5a2b" />
        <circle cx={425} cy={60} r={30} fill="#6b4a2b" />
      </svg>
      <YellowTag text="СВЕРЛО" x={560} y={120} />
    </Paper>
  </Cam>
);

// d4 — дощечка с вырезом
const VBoard: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={320} height={760}>
      <svg width="100%" height="520" viewBox="0 0 860 520">
        <rect x={150} y={130} width={560} height={200} rx={16} fill="#8a6a3f" />
        <polygon points="330,330 430,330 380,250" fill={C.paper} />
        <circle cx={380} cy={300} r={36} fill="#4a3d2c" />
      </svg>
      <YellowTag text="ДОЩЕЧКА ИЗ ЕЛИ" x={90} y={40} />
    </Paper>
  </Cam>
);

// h1 — руки пилят сверлом
const VSaw: React.FC = () => {
  const f = useCurrentFrame();
  const x = Math.sin(f / 3) * 90;
  return (
    <Cam zoom={0.0003}>
      <Background tone="dusk" rain={false} />
      <Svg>
        <rect x={250} y={520} width={580} height={44} rx={22} fill="#8a5a2b" transform={`translate(${x * 0.4} 0)`} />
      </Svg>
      <Hand x={540 + x} y={600} s={1.4} rot={-10} />
      <Hand x={540 + x * 0.6 + 120} y={720} s={1.2} rot={20} />
      <Badge text="ДЕНЬ 2 / 14" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// c1..c3 — счётчик попыток
const Counter: React.FC<{n: number; label: string}> = ({n, label}) => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [0, 8], [0.6, 1], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background tone="dusk" />
      <div style={{position: 'absolute', left: 340, top: 520, width: 400, height: 400, borderRadius: '50%', background: C.red, transform: `scale(${pop})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 260, color: '#fff', boxShadow: '0 12px 0 rgba(0,0,0,.25)'}}>
        {n}
      </div>
      <Badge text={label} bg={C.paper} fg={C.ink} y={300} />
    </Cam>
  );
};
const C1 = () => <Counter n={1} label="ПЕРВАЯ ПОПЫТКА" />;
const C3 = () => <Counter n={3} label="СЛОМАЛОСЬ СВЕРЛО" />;
const C6 = () => <Counter n={6} label="ПОРВАЛСЯ ШНУРОК" />;

// c4 — дым
const VSmoke: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cam>
      <Background tone="night" />
      <Svg>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={540 + Math.sin((f + i * 17) / 12) * 40} cy={900 - ((f * 3 + i * 90) % 600)} r={60 + i * 14} fill="#c9c9c4" opacity={0.25} />
        ))}
      </Svg>
      <div style={{position: 'absolute', left: 300, top: 900, width: 480, height: 240, background: '#3a332a', borderRadius: 30, transform: 'rotate(-4deg)'}} />
      <Badge text="ДЫМ" bg={C.paper} fg={C.ink} y={300} />
    </Cam>
  );
};

// c5 — уголёк
const VEmber: React.FC = () => {
  const f = useCurrentFrame();
  const g = 1 + Math.sin(f / 4) * 0.06;
  return (
    <Cam>
      <Background tone="night" />
      <div style={{position: 'absolute', left: 340, top: 600, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, #FF8A1F 0%, #7a3a10 60%, transparent 70%)', transform: `scale(${g})`, opacity: 0.9}} />
      <Svg>
        <polygon points="420,800 660,800 620,860 460,860" fill="#1a1612" />
      </Svg>
      <Badge text="УГОЛЁК" bg={C.yellow} fg={C.ink} y={300} />
    </Cam>
  );
};

// c6 — огонь
const VFire: React.FC = () => {
  const f = useCurrentFrame();
  const flick = 1 + Math.sin(f / 2) * 0.08;
  return (
    <Cam>
      <Background tone="night" />
      <div style={{position: 'absolute', left: 140, top: 480, width: 800, height: 800, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,160,60,.55) 0%, rgba(255,120,30,.15) 50%, transparent 70%)'}} />
      <Svg>
        <polygon points={`540,${880 - 90 * flick} 480,1000 600,1000`} fill="#FF8A1F" />
        <polygon points={`530,${940 - 60 * flick} 500,1010 570,1010`} fill="#FFD27A" />
        <rect x={420} y={1000} width={240} height={26} rx={13} fill="#6b4a2b" />
      </Svg>
      <Denis x={540} y={GROUND} s={1.0} armL={10} armR={-10} talk />
      <Badge text="ОГОНЬ!" bg={C.red} y={240} />
    </Cam>
  );
};

// c7 — ручей с мутной водой и микробы
const VStream: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cam>
      <Background tone="dusk" />
      <div style={{position: 'absolute', left: 90, right: 90, top: 380, height: 640, background: '#7a6e4e', borderRadius: 40, overflow: 'hidden', boxShadow: '0 12px 30px rgba(0,0,0,.3)'}}>
        <div style={{position: 'absolute', inset: 0, background: '#8c8259', opacity: 0.8}} />
        <Svg>
          {Array.from({length: 9}, (_, i) => (
            <g key={i} transform={`translate(${120 + (i % 3) * 300 + Math.sin((f + i * 9) / 8) * 12} ${500 - (i % 4) * 90})`}>
              <ellipse cx={0} cy={0} rx={18} ry={11} fill="#5F8A3B" />
              <line x1={-18} y1={0} x2={-30} y2={-6} stroke="#5F8A3B" strokeWidth={4} />
              <line x1={18} y1={0} x2={30} y2={6} stroke="#5F8A3B" strokeWidth={4} />
            </g>
          ))}
        </Svg>
      </div>
      <YellowTag text="МИКРОБЫ" x={380} y={1040} />
    </Cam>
  );
};

// c8 — пить сырую нельзя
const VNoRaw: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={420} height={560}>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 60}}>
        <svg width={260} height={300} viewBox="0 0 260 300">
          <path d="M40,40 L60,280 L200,280 L220,40 Z" fill="#8c8259" stroke={C.ink} strokeWidth={8} />
          <line x1={20} y1={20} x2={240} y2={290} stroke={C.red} strokeWidth={28} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{fontSize: 70, fontWeight: 900, textAlign: 'center', marginTop: 20}}>СЫРУЮ — НЕЛЬЗЯ</div>
    </Paper>
  </Cam>
);

const VISUAL: Record<string, React.FC> = {
  r2: () => <VRecap badge="ДЕНЬ 1 / 14" />,
  k1: VColdHands,
  k2: VFriction,
  d1: VThree,
  d2: VBow,
  d3: VDrill,
  d4: VBoard,
  h1: VSaw,
  a1: VAd,
  a2: VAd,
  a3: VAd,
  c1: C1,
  c2: C3,
  c3: C6,
  c4: VSmoke,
  c5: VEmber,
  c6: VFire,
  c7: VStream,
  c8: VNoRaw,
};

export const Part2: React.FC = () => (
  <Movie segs={timeline.segments as Seg[]} duration={timeline.duration} visuals={VISUAL} audio="audio/p2_voice.wav" />
);
export {Gauge, W, H};
