import React from 'react';
import {Composition} from 'remotion';
import {Part1} from './Part1';
import {Part2} from './Part2';
import {Part3} from './Part3';
import {Cover1, Cover2, Cover3} from './Covers';
import t1 from './timeline_p1.json';
import t2 from './timeline_p2.json';
import t3 from './timeline_p3.json';

const FPS = 30;
const dur = (t: {duration: number}) => Math.ceil(t.duration * FPS);

export const Root: React.FC = () => (
  <>
    <Composition id="Part1" component={Part1} durationInFrames={dur(t1)} fps={FPS} width={1080} height={1920} />
    <Composition id="Part2" component={Part2} durationInFrames={dur(t2)} fps={FPS} width={1080} height={1920} />
    <Composition id="Part3" component={Part3} durationInFrames={dur(t3)} fps={FPS} width={1080} height={1920} />
    <Composition id="Cover1" component={Cover1} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Cover2" component={Cover2} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Cover3" component={Cover3} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
