import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {createEngine} from './engine';
import {shotAt} from './timeline';
import {toOld} from './warp';
import {Spots, Subtitles} from './Subtitles';

export const Pepperville: React.FC<{forceTime?: number; cover?: boolean}> = ({forceTime, cover}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tNew = forceTime ?? frame / fps;
  const t = toOld(tNew);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof createEngine> | null>(null);

  useLayoutEffect(() => {
    if (!canvasRef.current) return;
    if (!engine.current) engine.current = createEngine(canvasRef.current);
    engine.current.render(t, !!cover);
  });

  const shot = shotAt(t);
  return (
    <AbsoluteFill style={{background: '#f6e0b4', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: shot.era === 'old' ? 'sepia(0.9) contrast(1.06) brightness(1.02)' : undefined}}>
        <canvas ref={canvasRef} width={1080} height={1920} style={{width: 1080, height: 1920, display: 'block'}} />
      </AbsoluteFill>
      {shot.spots && <Spots t={t} />}
      <Subtitles t={tNew} />
      {!cover && <Audio src={staticFile('audio/mix.wav')} />}
    </AbsoluteFill>
  );
};
