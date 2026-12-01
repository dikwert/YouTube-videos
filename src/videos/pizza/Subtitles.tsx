import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARDS, Card} from './timing.generated';

/**
 * Subtitles: Montserrat ExtraBold, one size (72 px), yellow #FFD60A with a 5 px black outline and a soft
 * shadow. 2-4 words per phrase, centred at 68% of the height, width <= 85%. The whole phrase fades in
 * (100 ms). Red #FF2B2B only for the keywords PLANET, 400 MILLION and ZERO (no glow, no scale, no shake).
 */
export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const card: Card | undefined = CARDS.find((c) => t >= c.s - 0.05 && t < c.e + 0.2);
  if (!card) return null;
  const alpha = interpolate(t, [card.s - 0.05, card.s + 0.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const keys = card.keys ?? [];
  const words = card.text.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: '7.5%',
        width: '85%',
        top: '68%',
        transform: 'translateY(-50%)',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '6px 18px',
        textAlign: 'center',
        fontFamily: "Montserrat, 'Arial Black', Arial, sans-serif",
        fontWeight: 800,
        fontSize: 72,
        lineHeight: 1.1,
        opacity: alpha,
        pointerEvents: 'none',
      }}
    >
      {words.map((w, i) => {
        const bare = w.replace(/[^A-Z0-9]/g, '');
        const red = keys.some((k) => k.split(' ').includes(bare));
        return (
          <span
            key={i}
            style={{
              color: red ? '#FF2B2B' : '#FFD60A',
              WebkitTextStroke: '5px #000',
              paintOrder: 'stroke fill',
              textShadow: '0 4px 12px rgba(0,0,0,0.55)',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};
