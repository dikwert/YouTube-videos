import React from 'react';
import {Composition} from 'remotion';
import {Main2} from './Main2';

export const RemotionRoot: React.FC = () => (
  <Composition id="SoldBrother" component={Main2} durationInFrames={1920} fps={30} width={1080} height={1920} />
);
