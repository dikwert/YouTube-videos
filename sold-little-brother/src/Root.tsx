import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';

export const RemotionRoot: React.FC = () => (
  <Composition id="SoldBrother" component={Main} durationInFrames={1920} fps={30} width={1080} height={1920} />
);
