import React from 'react';
import {Composition} from 'remotion';
import {PizzaShort} from './videos/pizza/PizzaShort';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="PizzaShort"
    component={PizzaShort}
    durationInFrames={1770}
    fps={30}
    width={1080}
    height={1920}
  />
);
