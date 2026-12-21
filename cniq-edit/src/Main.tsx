import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {CAMERA_SECTION_LEN, CameraSection} from './sections/CameraSection';
import {INTRO_LEN, Intro, OUTRO_LEN, Outro} from './sections/Bookends';

export const FPS = 24;
// Source footage 0 → 83.25 s. The "River transport" scene (83.25 s → end) is cut.
export const FOOTAGE_LEN = 1998;
const FADE_INTRO = 12;
const FADE_CAMERA = 18;
const FADE_OUTRO = 18;

const FOOTAGE_START = INTRO_LEN - FADE_INTRO;
const CAMERA_START = FOOTAGE_START + FOOTAGE_LEN - FADE_CAMERA;
export const TOTAL_LEN = INTRO_LEN + FOOTAGE_LEN + CAMERA_SECTION_LEN + OUTRO_LEN - FADE_INTRO - FADE_CAMERA - FADE_OUTRO;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Footage: React.FC = () => (
	<AbsoluteFill style={{background: 'black'}}>
		<OffthreadVideo
			src={staticFile('cniq.mp4')}
			volume={(f) => interpolate(f, [0, 8, FOOTAGE_LEN - FADE_CAMERA - 10, FOOTAGE_LEN - 2], [0, 1, 1, 0], clamp)}
		/>
	</AbsoluteFill>
);

export const Main: React.FC = () => {
	const padLen = TOTAL_LEN - CAMERA_START;
	return (
		<AbsoluteFill style={{background: 'black'}}>
			<TransitionSeries>
				<TransitionSeries.Sequence durationInFrames={INTRO_LEN}>
					<Intro />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: FADE_INTRO})} />
				<TransitionSeries.Sequence durationInFrames={FOOTAGE_LEN}>
					<Footage />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: FADE_CAMERA})} />
				<TransitionSeries.Sequence durationInFrames={CAMERA_SECTION_LEN}>
					<CameraSection />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: FADE_OUTRO})} />
				<TransitionSeries.Sequence durationInFrames={OUTRO_LEN}>
					<Outro />
				</TransitionSeries.Sequence>
			</TransitionSeries>

			{/* ambient pad under the 3D intro */}
			<Sequence durationInFrames={INTRO_LEN}>
				<Audio src={staticFile('pad.wav')} volume={(f) => interpolate(f, [0, 16, INTRO_LEN - 20, INTRO_LEN], [0, 0.55, 0.55, 0], clamp)} />
			</Sequence>
			{/* ambient pad under the camera section + outro */}
			<Sequence from={CAMERA_START} durationInFrames={padLen}>
				<Audio
					src={staticFile('pad.wav')}
					trimBefore={FPS * 2}
					volume={(f) => interpolate(f, [0, 24, padLen - 30, padLen - 2], [0, 0.6, 0.6, 0], clamp)}
				/>
			</Sequence>
		</AbsoluteFill>
	);
};
