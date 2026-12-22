import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Shot3D, lerp, lerp3} from '../scene/Shot3D';
import {INTER, MINT} from '../ui/fonts';

const smooth = Easing.bezier(0.45, 0, 0.2, 1);
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const INTRO_LEN = 108;
export const OUTRO_LEN = 132;

const Title: React.FC<{frame: number; small?: string}> = ({frame, small}) => {
	const p = interpolate(frame, [8, 40], [0, 1], {...clamp, easing: easeOut});
	const p2 = interpolate(frame, [24, 52], [0, 1], {...clamp, easing: easeOut});
	const p3 = interpolate(frame, [40, 66], [0, 1], {...clamp, easing: easeOut});
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: INTER}}>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(8,12,18,0.55) 0%, rgba(8,12,18,0.15) 70%)'}} />
			<div
				style={{
					position: 'relative',
					color: 'white',
					fontWeight: 800,
					fontSize: 190,
					letterSpacing: `${lerp(0.45, 0.14, p)}em`,
					marginRight: `-${lerp(0.45, 0.14, p)}em`,
					opacity: p,
					textShadow: '0 6px 40px rgba(0,0,0,0.35)',
				}}
			>
				CNIQ
			</div>
			<div style={{position: 'relative', width: lerp(0, 520, p2), height: 3, background: MINT, margin: '10px 0 26px'}} />
			<div style={{position: 'relative', color: 'white', fontWeight: 600, fontSize: 40, letterSpacing: '0.22em', opacity: p2, transform: `translateY(${(1 - p2) * 18}px)`}}>
				MOBILITY · POWER · LOGISTICS
			</div>
			{small && <div style={{position: 'relative', color: MINT, fontWeight: 600, fontSize: 24, letterSpacing: '0.16em', marginTop: 26, opacity: p3}}>{small}</div>}
		</AbsoluteFill>
	);
};

export const Intro: React.FC = () => {
	const frame = useCurrentFrame();
	const e = smooth(frame / (INTRO_LEN - 1));
	const cam = {pos: lerp3([-85, 34, 9], [-34, 17, 7], e), target: lerp3([-20, 0, -8], [9, 1, -14], e), fov: 42};
	const fadeIn = interpolate(frame, [0, 14], [1, 0], clamp);
	return (
		<AbsoluteFill>
			<Shot3D cam={cam} frame={frame} />
			<Title frame={frame} />
			<AbsoluteFill style={{background: 'black', opacity: fadeIn}} />
		</AbsoluteFill>
	);
};

export const Outro: React.FC = () => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const a = lerp(0.6, 1.5, smooth(frame / (OUTRO_LEN - 1)));
	const cam = {pos: [10 + Math.sin(a) * 46, 30, -14 + Math.cos(a) * 46] as [number, number, number], target: [10, 0, -14] as [number, number, number], fov: 40};
	const toBlack = interpolate(frame, [OUTRO_LEN - 22, OUTRO_LEN - 2], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Shot3D cam={cam} frame={durationInFrames + frame} />
			<Title frame={frame} small="3D CAMERA SECTION · BUILT WITH THREE.JS" />
			<AbsoluteFill style={{background: 'black', opacity: toBlack}} />
		</AbsoluteFill>
	);
};
