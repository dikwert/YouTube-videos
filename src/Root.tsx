import React from 'react';
import {Composition, Still} from 'remotion';
import {WaiterShort, WAITER_FRAMES} from './videos/waiter/WaiterShort';
import {WaiterCover} from './videos/waiter/Cover';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="WaiterShort" component={WaiterShort} durationInFrames={WAITER_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="WaiterCover" component={WaiterCover} width={1080} height={1920} />
  </>
);
