import React from 'react';
import {Composition} from 'remotion';
import {DURATION, Film} from './Film';
import {FPS, H, W} from './lib';

export const Root: React.FC = () => <Composition id="Film" component={Film} durationInFrames={DURATION} fps={FPS} width={W} height={H} />;
