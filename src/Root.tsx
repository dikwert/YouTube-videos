import React from 'react';
import {Composition} from 'remotion';
import {PizzaShort} from './videos/pizza/PizzaShort';
import {Cover} from './videos/pizza/cover';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="PizzaShort"
      component={PizzaShort}
      durationInFrames={1770}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition id="PizzaCover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
