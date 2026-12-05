import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import timeline from './timeline_p3.json';
import {Movie} from './Movie';
import {Background, Badge, C, Cam, Denis, GROUND, Paper, Svg, VAd, YellowTag, FONT, Seg} from './Part1';

const Gauge: React.FC<{label: string; value: number; color: string}> = ({label, value, color}) => (
  <div style={{margin: '18px 0'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.ink}}>{label}</div>
    <div style={{height: 46, borderRadius: 23, background: '#d3cbb3', overflow: 'hidden', border: `4px solid ${C.ink}`}}>
      <div style={{height: '100%', width: `${value}%`, background: color}} />
    </div>
  </div>
);

const VRecap: React.FC = () => (
  <Cam zoom={0.0015}>
    <Background tone="dusk" />
    <Denis x={540} y={GROUND} s={1.1} armL={6} armR={-6} />
    <Badge text="ДЕНЬ 2 / 14" bg={C.yellow} fg={C.ink} />
  </Cam>
);

// w1/w2 — губы потрескались, шкала воды почти пустая
const VLips: React.FC<{water: number}> = ({water}) => {
  const f = useCurrentFrame();
  const shake = Math.sin(f / 5) * 2;
  return (
    <Cam zoom={0.0003}>
      <Background tone="night" rain={false} />
      <Svg>
        <g transform={`translate(${540 + shake} 760)`}>
          <path d="M-190,0 Q-100,-90 0,-40 Q100,-90 190,0 Q100,80 0,50 Q-100,80 -190,0Z" fill="#B9605A" />
          <path d="M-120,10 L-80,22 M-20,20 L20,8 M60,14 L100,26" stroke="#5E2B28" strokeWidth={6} strokeLinecap="round" />
          <path d="M-160,-8 L-140,-18 M120,-2 L150,-10" stroke="#5E2B28" strokeWidth={4} strokeLinecap="round" />
        </g>
      </Svg>
      <div style={{position: 'absolute', left: 240, top: 1000, width: 600}}>
        <Gauge label="ВОДА" value={water} color="#4FA3C7" />
      </div>
      <Badge text="ДЕНЬ 3 / 14" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// w3 — капля под лупой, микробы
const VLoupe: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cam>
      <Background tone="dusk" />
      <Paper top={320} height={760}>
        <svg width="100%" height="600" viewBox="0 0 860 600">
          <circle cx={430} cy={300} r={210} fill="#BFE3EE" stroke={C.ink} strokeWidth={10} />
          {Array.from({length: 6}, (_, i) => (
            <g key={i} transform={`translate(${330 + (i % 3) * 100 + Math.sin((f + i * 11) / 9) * 10} ${230 + Math.floor(i / 3) * 110})`}>
              <ellipse cx={0} cy={0} rx={16} ry={10} fill="#5F8A3B" />
              <line x1={-16} y1={0} x2={-28} y2={-6} stroke="#5F8A3B" strokeWidth={4} />
            </g>
          ))}
          <line x1={600} y1={470} x2={740} y2={590} stroke="#6b4a2b" strokeWidth={36} strokeLinecap="round" />
        </svg>
        <YellowTag text="ПАРАЗИТЫ" x={90} y={40} />
      </Paper>
    </Cam>
  );
};

// w4 — кастрюли нет
const VNoPot: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={420} height={560}>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 40, position: 'relative'}}>
        <svg width={320} height={280} viewBox="0 0 320 280">
          <rect x={40} y={70} width={240} height={170} rx={30} fill="#5d5d5d" />
          <rect x={10} y={100} width={30} height={20} rx={8} fill="#5d5d5d" />
          <rect x={280} y={100} width={30} height={20} rx={8} fill="#5d5d5d" />
          <line x1={20} y1={20} x2={300} y2={260} stroke={C.red} strokeWidth={28} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{fontSize: 80, fontWeight: 900, textAlign: 'center', marginTop: 10}}>КАСТРЮЛИ НЕТ</div>
    </Paper>
  </Cam>
);

// w5 — бутылка над огнём
const VBottle: React.FC = () => {
  const f = useCurrentFrame();
  const flick = 1 + Math.sin(f / 2) * 0.08;
  return (
    <Cam>
      <Background tone="dusk" />
      <Svg>
        <rect x={470} y={560} width={140} height={330} rx={30} fill="#9FD0E0" opacity={0.85} />
        <rect x={500} y={520} width={80} height={50} rx={10} fill="#5a7b86" />
        <polygon points={`540,${1030 - 60 * flick} 500,1080 580,1080`} fill="#FF8A1F" />
        <rect x={420} y={1080} width={240} height={26} rx={13} fill="#6b4a2b" />
      </Svg>
      <Badge text="ПОПЛАВИТСЯ" bg={C.red} y={300} />
    </Cam>
  );
};

// w6 — берёста со стволом
const VBark: React.FC = () => {
  const f = useCurrentFrame();
  const unroll = interpolate(f, [0, 50], [40, 0], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background tone="dusk" />
      <Svg>
        <rect x={380} y={300} width={320} height={800} rx={20} fill="#ECE7DD" />
        {Array.from({length: 12}, (_, i) => (
          <rect key={i} x={390 + (i % 4) * 75} y={320 + i * 60} width={30 + (i % 2) * 20} height={18} rx={9} fill="#3a332a" />
        ))}
        <rect x={380 + unroll} y={300} width={60} height={800} rx={20} fill="#D9D3C5" opacity={0.6} />
      </Svg>
      <YellowTag text="БЕРЁСТА" x={130} y={520} />
    </Cam>
  );
};

// w7 — короб из берёсты
const VBox: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Svg>
      <polygon points="340,700 740,700 740,1000 340,1000" fill="#ECE7DD" stroke={C.ink} strokeWidth={6} />
      <polygon points="340,700 400,640 800,640 740,700" fill="#D9D3C5" stroke={C.ink} strokeWidth={6} />
      <polygon points="740,700 800,640 800,940 740,1000" fill="#C7C0B0" stroke={C.ink} strokeWidth={6} />
      {[0, 1, 2].map((i) => <line key={i} x1={400 + i * 120} y1={700} x2={400 + i * 120} y2={1000} stroke="#8a7d6a" strokeWidth={6} />)}
    </Svg>
    <YellowTag text="КОРОБ" x={230} y={400} />
    <YellowTag text="ЩЕПКИ" x={600} y={420} />
  </Cam>
);

// x1 — камни в костре
const VStones: React.FC = () => {
  const f = useCurrentFrame();
  const flick = 1 + Math.sin(f / 2) * 0.08;
  return (
    <Cam>
      <Background tone="night" />
      <Svg>
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={380 + i * 100} cy={1010} rx={46} ry={32} fill="#8d8d88" />
        ))}
        <polygon points={`540,${800 - 80 * flick} 470,1000 610,1000`} fill="#FF8A1F" />
      </Svg>
      <Badge text="ДЕНЬ 3 / 14" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// x2 — мокрый камень трескается
const VCrack: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={420} height={560}>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 40}}>
        <svg width={320} height={260} viewBox="0 0 320 260">
          <ellipse cx={160} cy={150} rx={130} ry={90} fill="#8d8d88" />
          <path d="M140,80 L165,150 L150,200" stroke={C.red} strokeWidth={10} fill="none" />
        </svg>
      </div>
      <div style={{fontSize: 80, fontWeight: 900, textAlign: 'center', color: C.red}}>ТРЕСНЕТ</div>
    </Paper>
  </Cam>
);

// x3–x4 — камень в воду, пар, пузыри
const VBoil: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cam>
      <Background tone="night" />
      <div style={{position: 'absolute', left: 150, top: 900, width: 780, height: 260, background: '#3F6F88', borderRadius: 40}} />
      <Svg>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={300 + i * 120} cy={1040 - ((f * 4 + i * 50) % 160)} r={10 + i * 3} fill="#fff" opacity={0.6} />
        ))}
        {[0, 1, 2].map((i) => (
          <circle key={`s${i}`} cx={420 + i * 120 + Math.sin((f + i * 20) / 10) * 12} cy={820 - ((f * 2 + i * 70) % 220)} r={26} fill="#fff" opacity={0.22} />
        ))}
      </Svg>
      <Badge text="ШИПИТ" bg={C.red} y={300} />
    </Cam>
  );
};

// x5 — пьёт, шкала воды растёт
const VDrink: React.FC = () => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 60], [20, 90], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background tone="dusk" />
      <Denis x={540} y={GROUND} s={1.2} armR={-95} armL={5} talk={f % 20 < 10} />
      <div style={{position: 'absolute', left: 240, top: 380, width: 600}}>
        <Gauge label="ВОДА" value={w} color="#4FA3C7" />
      </div>
    </Cam>
  );
};

// x6 — огонь есть, вода есть
const VHaveBoth: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={380} height={600}>
      <div style={{marginTop: 30}}>
        <Gauge label="ОГОНЬ" value={100} color="#FF8A1F" />
        <Gauge label="ВОДА" value={100} color="#4FA3C7" />
        <Gauge label="ЕДА" value={0} color={C.red} />
      </div>
    </Paper>
  </Cam>
);

// x7–x8 — третий день без еды, живот
const VHunger: React.FC = () => {
  const f = useCurrentFrame();
  const press = Math.sin(f / 6) * 8;
  return (
    <Cam>
      <Background tone="night" />
      <Denis x={540} y={GROUND} s={1.1} armL={70 + press} armR={-70 - press} talk={false} shiver={2} />
      <Paper top={320} height={300}>
        <div style={{marginTop: 20}}>
          <Gauge label="ЕДА" value={0} color={C.red} />
        </div>
      </Paper>
      <Badge text="ДЕНЬ 3 / 14" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

const VISUAL: Record<string, React.FC> = {
  r3: VRecap,
  w1: () => <VLips water={10} />,
  w2: () => <VLips water={12} />,
  w3: VLoupe,
  w4: VNoPot,
  w5: VBottle,
  w6: VBark,
  w7: VBox,
  a1: VAd,
  a2: VAd,
  a3: VAd,
  x1: VStones,
  x2: VCrack,
  x3: VBoil,
  x4: VBoil,
  x5: VDrink,
  x6: VHaveBoth,
  x7: VHunger,
  x8: VHunger,
};

export const Part3: React.FC = () => (
  <Movie segs={timeline.segments as Seg[]} duration={timeline.duration} visuals={VISUAL} audio="audio/p3_voice.wav" />
);
