import React from 'react';
import {Composition} from 'remotion';
import {PizzaShort} from './videos/pizza/PizzaShort';
import {TOTAL_FRAMES} from './videos/pizza/timing.generated';

export const RemotionRoot: React.FC = () => (
  <Composition id="PizzaShort" component={PizzaShort} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
);
