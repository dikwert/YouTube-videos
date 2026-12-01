import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, interpolate, useCurrentFrame} from 'remotion';
import {Subtitles} from './subtitles';
import {
  SceneHook, SceneStreet, ScenePhone, SceneGPS, SceneFloat, SceneBeam, SceneBuckle,
  SceneSpace, SceneLanding, SceneDoor, SceneReveal, SceneHungry, SceneMuseum, SceneRock, SceneEarth,
} from './scenes';

const FPS = 30;
// [startSec, endSec, Component]
const SHOTS: [number, number, React.FC][] = [
  [0, 4.1, SceneHook],
  [4.1, 9.1, SceneStreet],
  [9.1, 11.1, ScenePhone],
  [11.1, 14.2, SceneGPS],
  [14.2, 17.4, SceneFloat],
  [17.4, 19.1, SceneBeam],
  [19.1, 21.0, SceneBuckle],
  [21.0, 26.0, SceneSpace],
  [26.0, 29.5, SceneLanding],
  [29.5, 33.3, SceneDoor],
  [33.3, 37.0, SceneReveal],
  [37.0, 43.0, SceneHungry],
  [43.0, 44.9, SceneMuseum],
  [44.9, 50.9, SceneRock],
  [50.9, 59.0, SceneEarth],
];

// White flash right after the hook
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const o = interpolate(t, [4.0, 4.1, 4.4], [0, 0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};

export const PizzaShort: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map(([s, e, C], i) => {
      const from = Math.round(s * FPS);
      const dur = Math.round((e - s) * FPS);
      return (
        <Sequence key={i} from={from} durationInFrames={dur}>
          <AbsoluteFill>
            <C />
          </AbsoluteFill>
        </Sequence>
      );
    })}
    <Flash />
    <Subtitles />
    <Audio src={staticFile('voice.wav')} />
  </AbsoluteFill>
);
