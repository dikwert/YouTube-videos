// 1080x1920 cover. Gus mid-dive catching the golden plate, Barry behind him mid-trip.
// Title sits in the central safe zone (middle ~50% of height).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Body} from './shots';
import {Interior} from './backgrounds';

export const WaiterCover: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <Interior />
        <g transform="translate(0 0)">
          <Body id={23} f={44} />
        </g>
      </svg>
    </AbsoluteFill>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 1920 * 0.27,
        height: 1920 * 0.2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontFamily: 'Montserrat, "Arial Black", Arial, sans-serif',
        fontWeight: 800,
      }}
    >
      <div style={{color: '#FFD60A', fontSize: 110, lineHeight: 1.02, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill'}}>
        HE NEVER DROPPED
      </div>
      <div style={{color: '#FFD60A', fontSize: 110, lineHeight: 1.02, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill'}}>
        A PLATE...
      </div>
    </div>
  </AbsoluteFill>
);
