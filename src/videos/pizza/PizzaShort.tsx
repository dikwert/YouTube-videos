import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Subtitles} from './Subtitles';
import {T} from './timing.generated';
import {PizzaScene} from './PizzaScene';

/** White flash right after the hook (the pause after "to another planet... and they still didn't tip"). */
const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g = frame / fps;
  const a = interpolate(g, [T.nodrop - 0.1, T.nodrop + 0.05, T.nodrop + 0.3], [0, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#ffffff', opacity: a}} />;
};

/** 1080x1920 base; the final export renders at 1440x2560 (scale 4/3). */
export const PizzaShort: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.05, far: 1000, position: [0, 1.2, 0]}}>
      <PizzaScene />
    </ThreeCanvas>
    <Flash />
    <Subtitles />
    <Audio src={staticFile('audio/pizza/mix.wav')} />
  </AbsoluteFill>
);
