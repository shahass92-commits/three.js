import React from 'react';
import {Composition} from 'remotion';
import {FPS, Main, TOTAL_LEN} from './Main';
import {CAMERA_SECTION_LEN, CameraSection} from './sections/CameraSection';
import {INTRO_LEN, Intro, OUTRO_LEN, Outro} from './sections/Bookends';

export const Root: React.FC = () => (
	<>
		<Composition id="CNIQEdit" component={Main} durationInFrames={TOTAL_LEN} fps={FPS} width={1920} height={1080} />
		<Composition id="CameraSection" component={CameraSection} durationInFrames={CAMERA_SECTION_LEN} fps={FPS} width={1920} height={1080} />
		<Composition id="Intro" component={Intro} durationInFrames={INTRO_LEN} fps={FPS} width={1920} height={1080} />
		<Composition id="Outro" component={Outro} durationInFrames={OUTRO_LEN} fps={FPS} width={1920} height={1080} />
	</>
);
