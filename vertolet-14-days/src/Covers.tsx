import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Background, Denis, C, FONT} from './Part1';

// Обложка части: «14 ДНЕЙ В ТАЙГЕ» сверху, «ЧАСТЬ X» ниже, Денис у костра внизу
const Cover: React.FC<{part: number}> = ({part}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background tone="dusk" rain={false} drift={0} />
      <div style={{position: 'absolute', left: '10%', right: '10%', top: 380, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', fontSize: 150, lineHeight: 1}}>
        14 ДНЕЙ
        <br />
        В ТАЙГЕ
      </div>
      <div style={{position: 'absolute', left: '10%', right: '10%', top: 760, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: C.yellow, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', fontSize: 200, lineHeight: 1}}>
        ЧАСТЬ {part}
      </div>
      <div style={{position: 'absolute', left: 540, top: 1400, transform: 'translateX(-50%)'}}>
        <svg width={1} height={1} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={540} cy={1500} rx={170} ry={60} fill="#FF8A1F" opacity={0.3 + Math.sin(f) * 0.0} />
      </svg>
      <Denis x={540} y={1560} s={1.25} armL={8} armR={-8} />
    </AbsoluteFill>
  );
};

export const Cover1: React.FC = () => <Cover part={1} />;
export const Cover2: React.FC = () => <Cover part={2} />;
export const Cover3: React.FC = () => <Cover part={3} />;
