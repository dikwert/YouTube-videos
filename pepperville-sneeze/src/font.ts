import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Montserrat ExtraBold, bundled locally (Google Fonts is not reachable from the render browser).
export const FONT_FAMILY = 'Montserrat';
loadFont({
  family: FONT_FAMILY,
  url: staticFile('fonts/Montserrat-800.woff2'),
  weight: '800',
  style: 'normal',
});
