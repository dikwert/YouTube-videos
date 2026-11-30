import React from 'react';
import {Composition, Still} from 'remotion';
import {Pepperville} from './Pepperville';
import {Cover} from './Cover';
import {DURATION, FPS} from './timeline';
import './font';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Pepperville"
      component={Pepperville}
      durationInFrames={Math.ceil(DURATION * FPS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
