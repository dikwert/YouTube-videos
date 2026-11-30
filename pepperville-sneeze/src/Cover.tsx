import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT_FAMILY} from './font';
import './font';
import {Pepperville} from './Pepperville';
import {toNew} from './warp';

const fontFamily = FONT_FAMILY;

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Pepperville forceTime={toNew(52.75)} cover />
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 760,
        textAlign: 'center',
        fontFamily,
        fontWeight: 800,
        fontSize: 150,
        lineHeight: 0.98,
        color: '#FFD60A',
        WebkitTextStroke: '12px #000',
        paintOrder: 'stroke fill',
        textShadow: '0 10px 24px rgba(0,0,0,0.45)',
      }}
    >
      HE CAN'T
      <br />
      SNEEZE
    </div>
  </AbsoluteFill>
);
