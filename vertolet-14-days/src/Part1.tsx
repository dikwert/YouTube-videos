import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import timeline from './timeline_p1.json';

export const W = 1080;
export const H = 1920;
export const GROUND = 1150; // линия земли — фигуры стоят здесь, субтитры ниже (центр ~68% высоты)
export const FONT = "'Bebas Neue','Oswald','Arial Black',Impact,'DejaVu Sans',sans-serif";

export const C = {
  far: '#9AAFA8',
  mid: '#5C7D6E',
  forest: '#3E6656',
  near: '#2F5245',
  ground: '#5E5A44',
  trunk: '#4a3d2c',
  red: '#D8342C',
  yellow: '#F3D27A',
  paper: '#E9E0C9',
  orange: '#FF8A1F',
  skin: '#F0C29B',
  olive: '#6B7040',
  oliveDark: '#55592F',
  jeans: '#2F4A7A',
  boot: '#2A2420',
  hair: '#2B2320',
  ink: '#2a2620',
};

export const ORANGE_WORDS = new Set(['ЧЕТЫРНАДЦАТЬ', 'ПЕРЕОХЛАЖДЕНИЕ', 'СПИЧЕК', 'ВЗЛЁТ', '9%', 'ОГОНЬ', 'КАК']);

/* ---------------- фон: небо + 3 плана елей с параллаксом ---------------- */

export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

const Spruce: React.FC<{x: number; y: number; s: number; c: string; snow?: boolean}> = ({x, y, s, c, snow = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <polygon points="0,-260 -70,-120 70,-120" fill={c} />
    <polygon points="0,-190 -95,-40 95,-40" fill={c} />
    <polygon points="0,-110 -120,40 120,40" fill={c} />
    <rect x="-10" y="40" width="20" height="40" fill={C.trunk} />
    {snow && (
      <>
        <polygon points="0,-260 -30,-200 30,-200" fill="#F4F7F4" opacity={0.75} />
        <polygon points="0,-190 -45,-140 45,-140" fill="#F4F7F4" opacity={0.55} />
      </>
    )}
  </g>
);

const ForestRow: React.FC<{y: number; s: number; c: string; gap: number; drift: number; snow?: boolean}> = ({
  y, s, c, gap, drift, snow,
}) => {
  const n = Math.ceil(W / gap) + 3;
  const shift = ((drift % gap) + gap) % gap;
  return (
    <>
      {Array.from({length: n}, (_, i) => (
        <Spruce
          key={i}
          x={i * gap - gap + shift}
          y={y + ((i * 37) % 13)}
          s={s * (0.9 + ((i * 53) % 10) / 50)}
          c={c}
          snow={snow}
        />
      ))}
    </>
  );
};

const Rain: React.FC<{amount?: number}> = ({amount = 60}) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: amount}, (_, i) => {
        const x = ((i * 131 + f * 7) % (W + 200)) - 100;
        const y = ((i * 277 + f * 30) % (H + 200)) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 26} stroke="#E4ECEC" strokeWidth={2} opacity={0.35} />;
      })}
    </svg>
  );
};

export const Background: React.FC<{tone?: 'day' | 'dusk' | 'night'; rain?: boolean; drift?: number}> = ({
  tone = 'day', rain = true, drift,
}) => {
  const f = useCurrentFrame();
  const d = drift ?? f * 1.2;
  const sky =
    tone === 'day'
      ? ['#9FAFB0', '#C9D1CC']
      : tone === 'dusk'
      ? ['#5B6670', '#9AA5A6']
      : ['#1C2226', '#3A4246'];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(${sky[0]}, ${sky[1]})`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <ForestRow y={860} s={0.9} c={C.far} gap={150} drift={d * 0.3} />
        <ForestRow y={930} s={1.15} c={C.mid} gap={200} drift={d * 0.6} snow={false} />
        <ForestRow y={1010} s={1.45} c={C.forest} gap={260} drift={d * 1.0} />
        <rect x={0} y={GROUND - 10} width={W} height={H - GROUND + 10} fill={C.ground} />
        <ForestRow y={GROUND - 120} s={1.9} c={C.near} gap={420} drift={d * 1.6} />
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={C.ground} />
        <rect x={0} y={GROUND - 6} width={W} height={10} fill="#6F6A50" />
      </svg>
      {rain && <Rain />}
    </AbsoluteFill>
  );
};

/* ---------------- Денис: плоская заливка, без жёсткой обводки ---------------- */

export const Denis: React.FC<{
  x: number; y: number; s?: number; armL?: number; armR?: number; talk?: boolean; shiver?: number; flip?: boolean;
}> = ({x, y, s = 1, armL = 0, armR = 0, talk = false, shiver = 0, flip = false}) => {
  const f = useCurrentFrame();
  const blink = f % 110 > 104;
  const breathe = Math.sin(f / 9) * 2;
  const jx = shiver ? Math.sin(f * 1.9) * shiver : 0;
  const mouthOpen = talk && f % 12 < 6;
  return (
    <Svg><g transform={`translate(${x + jx} ${y + breathe}) scale(${flip ? -s : s} ${s})`}>
      {/* ноги, ботинки */}
      <rect x={-48} y={-150} width={44} height={150} rx={16} fill={C.jeans} />
      <rect x={4} y={-150} width={44} height={150} rx={16} fill={C.jeans} />
      <ellipse cx={-28} cy={2} rx={30} ry={14} fill={C.boot} />
      <ellipse cx={28} cy={2} rx={30} ry={14} fill={C.boot} />
      {/* куртка-ветровка */}
      <rect x={-70} y={-300} width={140} height={170} rx={36} fill={C.olive} />
      <rect x={-4} y={-300} width={8} height={170} fill={C.oliveDark} />
      {/* руки: плечо - точка вращения */}
      <g transform={`rotate(${armL} -58 -270)`}>
        <rect x={-75} y={-270} width={34} height={140} rx={17} fill={C.olive} />
        <circle cx={-58} cy={-124} r={20} fill={C.skin} />
      </g>
      <g transform={`rotate(${armR} 58 -270)`}>
        <rect x={41} y={-270} width={34} height={140} rx={17} fill={C.olive} />
        <circle cx={58} cy={-124} r={20} fill={C.skin} />
      </g>
      {/* шея, голова */}
      <rect x={-18} y={-330} width={36} height={40} fill={C.skin} />
      <circle cx={0} cy={-380} r={66} fill={C.skin} />
      <path
        d="M-68,-390 Q-60,-460 0,-456 Q62,-460 68,-392 Q40,-420 0,-424 Q-40,-420 -68,-390Z"
        fill={C.hair}
      />
      {/* глаза-точки (моргают) */}
      {!blink ? (
        <>
          <circle cx={-24} cy={-378} r={6} fill="#1d1a17" />
          <circle cx={24} cy={-378} r={6} fill="#1d1a17" />
        </>
      ) : (
        <>
          <rect x={-30} y={-380} width={12} height={3} fill="#1d1a17" />
          <rect x={18} y={-380} width={12} height={3} fill="#1d1a17" />
        </>
      )}
      {/* румяные щёки, розовый нос */}
      <circle cx={-40} cy={-355} r={11} fill="#F08A8A" opacity={0.75} />
      <circle cx={40} cy={-355} r={11} fill="#F08A8A" opacity={0.75} />
      <ellipse cx={0} cy={-360} rx={9} ry={7} fill="#E8858A" />
      {/* лёгкая щетина */}
      <path d="M-44,-340 Q0,-298 44,-340" stroke="#5B4A40" strokeWidth={6} fill="none" strokeDasharray="2 6" opacity={0.55} />
      {/* рот */}
      {mouthOpen ? (
        <ellipse cx={0} cy={-334} rx={11} ry={8} fill="#7a2e2e" />
      ) : (
        <path d="M-12,-336 Q0,-326 12,-336" stroke="#7a2e2e" strokeWidth={4} fill="none" strokeLinecap="round" />
      )}
    </g></Svg>
  );
};

/* ---------------- вертолёт ---------------- */

export const Heli: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip = false}) => {
  const f = useCurrentFrame();
  const spin = Math.abs(Math.sin(f * 1.3));
  return (
    <Svg><g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <polygon points="-110,-10 -260,-32 -260,-12 -110,18" fill="#5D6B5F" />
      <ellipse cx={-258} cy={-22} rx={14} ry={30} fill="#4B5850" />
      <ellipse cx={0} cy={0} rx={120} ry={62} fill="#7D8C7F" />
      <ellipse cx={50} cy={-10} rx={62} ry={38} fill="#BFD9E0" opacity={0.9} />
      <rect x={-90} y={78} width={180} height={10} rx={5} fill="#2b2b2b" />
      <line x1={-50} y1={60} x2={-60} y2={78} stroke="#2b2b2b" strokeWidth={8} />
      <line x1={40} y1={60} x2={50} y2={78} stroke="#2b2b2b" strokeWidth={8} />
      <rect x={-6} y={-78} width={12} height={22} fill="#2b2b2b" />
      <ellipse cx={0} cy={-84} rx={200 * (0.35 + 0.65 * spin)} ry={8} fill="#2b2b2b" opacity={0.75} />
    </g></Svg>
  );
};

/* ---------------- общие элементы интерфейса ---------------- */

export const Badge: React.FC<{text: string; bg: string; fg?: string; y?: number}> = ({text, bg, fg = '#fff', y = 130}) => (
  <div
    style={{
      position: 'absolute',
      left: W / 2,
      top: y,
      transform: 'translate(-50%,-50%)',
      background: bg,
      color: fg,
      padding: '14px 36px',
      borderRadius: 18,
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 58,
      letterSpacing: 1,
      boxShadow: '0 6px 0 rgba(0,0,0,.25)',
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);

export const Paper: React.FC<{children: React.ReactNode; top?: number; height?: number}> = ({children, top = 300, height = 700}) => (
  <div
    style={{
      position: 'absolute',
      left: 90,
      right: 90,
      top,
      height,
      background: C.paper,
      borderRadius: 28,
      boxShadow: '0 12px 30px rgba(0,0,0,.25)',
      backgroundImage: 'radial-gradient(rgba(120,100,60,.08) 1.2px, transparent 1.6px)',
      backgroundSize: '9px 9px',
      padding: 40,
      color: C.ink,
      fontFamily: FONT,
    }}
  >
    {children}
  </div>
);

export const Chip: React.FC<{label: string; cross?: boolean}> = ({label, cross = false}) => (
  <div style={{width: 200, textAlign: 'center', position: 'relative'}}>
    <div
      style={{
        width: 150,
        height: 150,
        borderRadius: '50%',
        background: '#D9D2BC',
        margin: '0 auto',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {cross && (
        <>
          <div style={{position: 'absolute', left: 10, top: 67, width: 130, height: 14, background: C.red, transform: 'rotate(45deg)', borderRadius: 7}} />
          <div style={{position: 'absolute', left: 10, top: 67, width: 130, height: 14, background: C.red, transform: 'rotate(-45deg)', borderRadius: 7}} />
        </>
      )}
    </div>
    <div style={{fontWeight: 700, fontSize: 40, marginTop: 14}}>{label}</div>
  </div>
);

export const YellowTag: React.FC<{text: string; x: number; y: number}> = ({text, x, y}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      background: C.yellow,
      color: C.ink,
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 38,
      padding: '8px 22px',
      borderRadius: 10,
      transform: 'rotate(-3deg)',
      boxShadow: '0 4px 0 rgba(0,0,0,.2)',
    }}
  >
    {text}
  </div>
);

/* ---------------- сцены (кадр меняется каждые 2–3 сек) ---------------- */

// камера: медленный наезд + лёгкое покачивание
export const Cam: React.FC<{children: React.ReactNode; zoom?: number}> = ({children, zoom = 0.0009}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const z = 1 + f * zoom;
  const sway = Math.sin(f / 22) * 4;
  return (
    <AbsoluteFill style={{transform: `translateX(${sway}px) scale(${z})`, transformOrigin: '50% 60%'}}>
      {children}
    </AbsoluteFill>
  );
};

// h1: вертолёт уходит в облака, Денис бежит
const VHookRun: React.FC = () => {
  const f = useCurrentFrame();
  const run = Math.sin(f / 3);
  const hy = interpolate(f, [0, 80], [640, 380], {extrapolateRight: 'clamp'});
  const hs = interpolate(f, [0, 80], [1, 0.45], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background tone="dusk" />
      <Heli x={640} y={hy} s={hs} />
      <Denis x={300 + f * 2} y={GROUND} armL={run * 45} armR={-run * 45} talk={false} />
      <Badge text="ДЕНЬ 1 / 14" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// h2: крупно — машет рукой
const VHookWave: React.FC = () => {
  const f = useCurrentFrame();
  const wave = -140 + Math.sin(f / 4) * 25;
  return (
    <Cam zoom={0.0004}>
      <Background tone="dusk" />
      <Denis x={540} y={GROUND} s={1.9} armR={wave} talk={f % 30 < 15} />
    </Cam>
  );
};

// h3: 14 дней — сетка календаря
const VHookDays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cam>
      <Background tone="dusk" />
      <Paper top={320} height={600}>
        <div style={{fontSize: 150, fontWeight: 900, color: C.red, textAlign: 'center', lineHeight: 1}}>14</div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 14, marginTop: 30}}>
          {Array.from({length: 14}, (_, i) => (
            <div
              key={i}
              style={{
                height: 80,
                borderRadius: 14,
                background: i === 0 ? C.red : i < 1 + Math.floor(f / 10) ? '#bdb59b' : '#d3cbb3',
                color: i === 0 ? '#fff' : C.ink,
                fontWeight: 900,
                fontSize: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </Paper>
      <Badge text="ДЕНЬ 1 / 14" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// f1: Денис в лесу
const VPortrait: React.FC = () => (
  <Cam>
    <Background />
    <Denis x={540} y={GROUND} s={1.35} armL={8} armR={-8} talk />
    <Badge text="СВЯЗИ НЕТ" bg={C.red} />
  </Cam>
);

// f2: вертолёт садится, бочки
const VLanding: React.FC = () => {
  const f = useCurrentFrame();
  const hy = interpolate(f, [0, 60], [380, 960], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background />
      <Heli x={560} y={hy} s={0.95} />
      <Svg>
        <rect x={180} y={GROUND - 170} width={110} height={170} rx={14} fill="#6b4a2b" />
        <rect x={300} y={GROUND - 150} width={110} height={150} rx={14} fill="#7a5532" />
        <rect x={180} y={GROUND - 170} width={110} height={12} fill="#8e6b43" />
      </Svg>
      <Badge text="СВЯЗИ НЕТ" bg={C.red} />
    </Cam>
  );
};

// f3: заброшенная метеостанция
const VStation: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Svg><g transform="translate(540 930)">
      <rect x={-170} y={-40} width={340} height={230} fill="#6d6a5c" />
      <polygon points="-190,-40 0,-150 190,-40" fill="#55513f" />
      <polygon points="-190,-40 -120,-40 -150,-10" fill="#3d3a2e" opacity={0.0} />
      <rect x={-60} y={40} width={60} height={70} fill="#2d2b24" />
      <rect x={60} y={-10} width={70} height={60} fill="#2d2b24" />
      <line x1={230} y1={-220} x2={230} y2={190} stroke="#4d4d48" strokeWidth={12} />
      <line x1={200} y1={-150} x2={260} y2={-150} stroke="#4d4d48" strokeWidth={8} />
    </g></Svg>
    <Badge text="СВЯЗИ НЕТ" bg={C.red} />
  </Cam>
);

// f4: Денис уходит в лес
const VWalk: React.FC = () => {
  const f = useCurrentFrame();
  const walk = Math.sin(f / 4);
  const x = interpolate(f, [0, 60], [260, 620], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background />
      <Denis x={x} y={GROUND} s={0.9} armL={walk * 28} armR={-walk * 28} />
      <Badge text="СВЯЗИ НЕТ" bg={C.red} />
    </Cam>
  );
};

// f5: штормовое предупреждение
const VWarning: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 5) * 0.04;
  return (
    <Cam>
      <Background tone="dusk" />
      <Paper top={420} height={640}>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 20, transform: `scale(${pulse})`}}>
          <svg width={300} height={270} viewBox="0 0 300 270">
            <polygon points="150,10 290,260 10,260" fill={C.yellow} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
            <rect x={138} y={90} width={24} height={110} rx={10} fill={C.ink} />
            <circle cx={150} cy={225} r={14} fill={C.ink} />
          </svg>
        </div>
        <div style={{fontSize: 80, fontWeight: 900, textAlign: 'center', marginTop: 30}}>ШТОРМ</div>
      </Paper>
    </Cam>
  );
};

// f6: взлёт — вертолёт уходит, пыль
const VTakeoff: React.FC = () => {
  const f = useCurrentFrame();
  const hy = interpolate(f, [0, 70], [960, 300], {extrapolateRight: 'clamp'});
  const hs = interpolate(f, [0, 70], [0.95, 0.5], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background />
      <Heli x={560} y={hy} s={hs} />
      <Svg>
        {Array.from({length: 14}, (_, i) => {
          const p = (f * 6 + i * 40) % 300;
          return <circle key={i} cx={300 + i * 35 + (p % 60)} cy={GROUND - 20 - (p / 4)} r={18 + (i % 3) * 6} fill="#cfc7ad" opacity={Math.max(0, 0.7 - p / 400)} />;
        })}
      </Svg>
      <Badge text="ВЗЛЁТ" bg={C.red} />
    </Cam>
  );
};

// i1: заголовок инвентаря
const VInvTitle: React.FC = () => (
  <Cam>
    <Background />
    <Paper top={420} height={560}>
      <div style={{fontSize: 96, fontWeight: 900, textAlign: 'center', marginTop: 150, color: C.ink}}>ЧТО У НЕГО ЕСТЬ?</div>
    </Paper>
  </Cam>
);

// i2: куртка, шнурки, бутылка, нож
const VInvItems: React.FC = () => (
  <Cam>
    <Background />
    <Paper top={360} height={640}>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 40, marginTop: 60, justifyItems: 'center'}}>
        <Chip label="КУРТКА" />
        <Chip label="ШНУРКИ" />
        <Chip label="БУТЫЛКА" />
        <Chip label="НОЖ" />
      </div>
    </Paper>
  </Cam>
);

// i3: телефон 9%
const VPhone9: React.FC = () => (
  <Cam>
    <Background />
    <div style={{position: 'absolute', left: 340, top: 360, width: 400, height: 640, background: '#1d1f22', borderRadius: 56, padding: 22, boxShadow: '0 20px 40px rgba(0,0,0,.35)'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 40, background: '#2c3136', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <div style={{width: 200, height: 90, borderRadius: 14, border: `8px solid ${C.yellow}`, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 8, top: 8, bottom: 8, width: '9%', background: C.red, borderRadius: 6}} />
        </div>
        <div style={{color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 90, marginTop: 40}}>9%</div>
      </div>
    </div>
    <Badge text="СВЯЗИ НЕТ" bg={C.red} />
  </Cam>
);

// i4: еды и спичек нет
const VNoFood: React.FC = () => (
  <Cam>
    <Background />
    <Paper top={380} height={600}>
      <div style={{display: 'flex', justifyContent: 'space-around', marginTop: 90}}>
        <Chip label="ЕДЫ" cross />
        <Chip label="СПИЧЕК" cross />
      </div>
    </Paper>
  </Cam>
);

// a1–a3: вставка «Буба VPN» — телефон сверху, Денис у вертолёта снизу
export const VAd: React.FC = () => {
  const f = useCurrentFrame();
  const tog = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background tone="day" />
      <div style={{position: 'absolute', left: 470, top: 260, width: 440, height: 580, background: '#1d1f22', borderRadius: 56, padding: 22, boxShadow: '0 20px 40px rgba(0,0,0,.35)'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 40, background: '#f2f4f5', padding: 40, fontFamily: FONT, color: C.ink}}>
          <div style={{width: 110, height: 110, borderRadius: 28, background: '#3E6656', margin: '0 auto 24px'}} />
          <div style={{textAlign: 'center', fontWeight: 900, fontSize: 60}}>БУБА VPN</div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 50, fontSize: 40, fontWeight: 700}}>
            <span>Защита</span>
            <div style={{width: 110, height: 60, borderRadius: 30, background: tog > 0.5 ? '#3FA37A' : '#b8bcbd', position: 'relative'}}>
              <div style={{position: 'absolute', top: 6, left: tog > 0.5 ? 56 : 6, width: 48, height: 48, borderRadius: 24, background: '#fff'}} />
            </div>
          </div>
          <div style={{marginTop: 40, fontSize: 36, color: '#4a4f52'}}>Подключено</div>
        </div>
      </div>
      <Heli x={790} y={1000} s={0.55} />
      <Denis x={260} y={GROUND} s={0.95} talk armR={-20} />
      <Badge text="ДО ВЫЛЕТА" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// t1: солнце садится, -5, таймер
const VSunset: React.FC = () => {
  const f = useCurrentFrame();
  const sy = interpolate(f, [0, 90], [560, 840], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background tone="dusk" />
      <Svg><circle cx={760} cy={sy} r={70} fill="#E8C878" opacity={0.85} /></Svg>
      <Paper top={320} height={640}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginTop: 60}}>
          <svg width={120} height={380} viewBox="0 0 120 380">
            <rect x={48} y={20} width={24} height={300} rx={12} fill="#fff" stroke={C.ink} strokeWidth={6} />
            <circle cx={60} cy={335} r={36} fill={C.red} stroke={C.ink} strokeWidth={6} />
            <rect x={56} y={160} width={8} height={170} fill={C.red} />
            <line x1={84} y1={60} x2={100} y2={60} stroke={C.ink} strokeWidth={5} />
            <line x1={84} y1={160} x2={100} y2={160} stroke={C.ink} strokeWidth={5} />
          </svg>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: 120, fontWeight: 900, color: C.red}}>-5°C</div>
            <div style={{fontSize: 60, fontWeight: 900, marginTop: 20}}>3 ЧАСА</div>
            <div style={{fontSize: 40, fontWeight: 700}}>ДО ТЕМНОТЫ</div>
          </div>
        </div>
      </Paper>
      <Badge text="-5°C" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// t2: переохлаждение
const VCold: React.FC = () => (
  <Cam>
    <Background tone="night" />
    <Paper top={420} height={600}>
      <div style={{fontSize: 96, fontWeight: 900, color: C.red, textAlign: 'center', marginTop: 60}}>ПЕРЕОХЛАЖДЕНИЕ</div>
      <div style={{fontSize: 70, fontWeight: 700, textAlign: 'center', marginTop: 40}}>К УТРУ</div>
    </Paper>
  </Cam>
);

// t3: лапник в три слоя, жерди
const VLapnik: React.FC = () => (
  <Cam>
    <Background tone="dusk" />
    <Paper top={320} height={760}>
      <svg width="100%" height="560" viewBox="0 0 860 560">
        <line x1={60} y1={500} x2={800} y2={220} stroke="#6b4a2b" strokeWidth={22} strokeLinecap="round" />
        <line x1={120} y1={420} x2={420} y2={180} stroke="#6b4a2b" strokeWidth={14} strokeLinecap="round" />
        <line x1={420} y1={180} x2={600} y2={450} stroke="#6b4a2b" strokeWidth={14} strokeLinecap="round" />
        <path d="M140,420 L300,300 L420,250" stroke="#3E6656" strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d="M200,470 L360,350 L500,300" stroke="#2F5245" strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d="M330,500 L470,400 L600,380" stroke="#3E6656" strokeWidth={34} fill="none" strokeLinecap="round" />
      </svg>
      <YellowTag text="ЖЕРДИ" x={90} y={40} />
      <YellowTag text="ЛАПНИК ×3" x={560} y={40} />
    </Paper>
  </Cam>
);

// t4: шалаш ночью, пар изо рта
const VShelter: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cam>
      <Background tone="night" />
      <Svg>
        <polygon points="540,640 300,1150 780,1150" fill="#2F5245" />
        <polygon points="540,640 300,1150 780,1150" fill="none" stroke="#1c2d26" strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={620 + Math.sin((f + i * 20) / 10) * 10} cy={800 - ((f * 2 + i * 60) % 200)} r={14 + i * 4} fill="#fff" opacity={0.25} />
        ))}
      </Svg>
      <Denis x={540} y={GROUND} s={0.9} shiver={3} talk />
      <Badge text="-5°C" bg={C.yellow} fg={C.ink} />
    </Cam>
  );
};

// t5: огня нет
const VNoFire: React.FC = () => (
  <Cam>
    <Background tone="night" />
    <Paper top={420} height={560}>
      <div style={{fontSize: 120, fontWeight: 900, textAlign: 'center', marginTop: 80, color: C.ink}}>ОГОНЬ</div>
      <div style={{fontSize: 90, fontWeight: 900, textAlign: 'center', color: C.red}}>НЕ ГРЕЕТ</div>
    </Paper>
  </Cam>
);

// t6: вопрос + призыв в комментах
const VQuestion: React.FC = () => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [0, 12], [0.6, 1], {extrapolateRight: 'clamp'});
  return (
    <Cam>
      <Background tone="dusk" />
      <div style={{position: 'absolute', left: 170, top: 420, width: 740, height: 340, background: '#fff', borderRadius: 40, transform: `scale(${pop})`, boxShadow: '0 12px 30px rgba(0,0,0,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 110, color: C.ink}}>
        ? ? ?
      </div>
      <div style={{position: 'absolute', left: 300, top: 790, width: 300, height: 120, background: '#fff', borderRadius: 30, opacity: 0.9}} />
      <Badge text="ПИШИ В КОММЕНТАХ" bg={C.red} y={160} />
    </Cam>
  );
};

const VISUAL: Record<string, React.FC> = {
  h1: VHookRun,
  h2: VHookWave,
  h3: VHookDays,
  f1: VPortrait,
  f2: VLanding,
  f3: VStation,
  f4: VWalk,
  f5: VWarning,
  f6: VTakeoff,
  i1: VInvTitle,
  i2: VInvItems,
  i3: VPhone9,
  i4: VNoFood,
  a1: VAd,
  a2: VAd,
  a3: VAd,
  t1: VSunset,
  t2: VCold,
  t3: VLapnik,
  t4: VShelter,
  t5: VNoFire,
  t6: VQuestion,
};

/* ---------------- субтитры: белые капсом, чёрная обводка, ключевые — оранжевым ---------------- */

export const Subtitle: React.FC<{text: string; isAd?: boolean}> = ({text, isAd}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
  const words = text.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: '7.5%',
        right: '7.5%',
        top: Math.round(H * 0.68),
        transform: 'translateY(-50%)',
        textAlign: 'center',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: text.length > 22 ? 74 : 92,
        lineHeight: 1.05,
        opacity: op,
        color: '#FFFFFF',
        WebkitTextStroke: '4px #000',
        paintOrder: 'stroke fill',
        textShadow: '0 6px 14px rgba(0,0,0,.55)',
        textTransform: 'uppercase',
      }}
    >
      {words.map((w, i) => {
        const clean = w.replace(/[—,.?!]/g, '');
        const isKey = ORANGE_WORDS.has(clean);
        return (
          <span key={i} style={{color: isKey ? C.orange : '#FFFFFF'}}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
      {isAd && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: -H * 0.68 + 90 + 1,
            display: 'none',
          }}
        />
      )}
    </div>
  );
};

export const AdTag: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      right: 60,
      top: 60,
      background: 'rgba(0,0,0,.45)',
      color: '#fff',
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 34,
      padding: '6px 18px',
      borderRadius: 10,
    }}
  >
    РЕКЛАМА
  </div>
);

export type Seg = {id: string; start: number; dur: number; sub: string; group: string; voice: string};

export const Part1: React.FC = () => {
  const {fps} = useVideoConfig();
  const segs = timeline.segments as Seg[];
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {segs.map((s, i) => {
        const from = Math.round(s.start * fps);
        const next = segs[i + 1] ? segs[i + 1].start : timeline.duration;
        const dur = Math.max(1, Math.round((next - s.start) * fps));
        const Visual = VISUAL[s.id];
        const isAd = s.group === 'ad';
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur}>
            <AbsoluteFill>{Visual ? <Visual /> : null}</AbsoluteFill>
            {isAd && <AdTag />}
            <Subtitle text={s.sub} isAd={isAd} />
          </Sequence>
        );
      })}
      <Audio src={staticFile('audio/p1_voice.wav')} />
    </AbsoluteFill>
  );
};
