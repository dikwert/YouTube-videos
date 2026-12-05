import React from 'react';
import {Composition} from 'remotion';
import {Part1} from './Part1';
import timeline from './timeline_p1.json';

const FPS = 30;
const DURATION = Math.ceil(timeline.duration * FPS);

export const Root: React.FC = () => (
  <>
    <Composition id="Part1" component={Part1} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
  </>
);
