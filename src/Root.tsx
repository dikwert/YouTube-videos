import React from 'react';
import {Composition} from 'remotion';
import {Part1, PART1_FRAMES} from './Part1';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Part1"
    component={Part1}
    durationInFrames={PART1_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);
