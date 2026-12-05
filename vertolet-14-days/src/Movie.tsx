import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {AdTag, Subtitle, Seg} from './Part1';

// Общая сборка части: сегменты по таймкодам, визуал по id фразы, субтитры, голос
export const Movie: React.FC<{segs: Seg[]; duration: number; visuals: Record<string, React.FC>; audio: string}> = ({
  segs, duration, visuals, audio,
}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {segs.map((s, i) => {
        const from = Math.round(s.start * fps);
        const next = segs[i + 1] ? segs[i + 1].start : duration;
        const dur = Math.max(1, Math.round((next - s.start) * fps));
        const Visual = visuals[s.id];
        return (
          <Sequence key={s.id} from={from} durationInFrames={dur}>
            <AbsoluteFill>{Visual ? <Visual /> : null}</AbsoluteFill>
            {s.group === 'ad' && <AdTag />}
            <Subtitle text={s.sub} isAd={s.group === 'ad'} />
          </Sequence>
        );
      })}
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};
