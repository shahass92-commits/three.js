import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {INTER, MINT, MONO} from './fonts';
import type {CamState} from '../scene/Shot3D';

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

// Chapter chip, matching the "CNIQ Mobility / Power / Logistics" chips in the footage.
export const ChapterChip: React.FC<{label: string}> = ({label}) => (
	<div
		style={{
			position: 'absolute',
			top: 22,
			left: 22,
			padding: '7px 14px',
			background: 'rgba(20,22,26,0.62)',
			borderRadius: 6,
			color: 'white',
			fontFamily: INTER,
			fontWeight: 700,
			fontSize: 26,
		}}
	>
		{label}
	</div>
);

// Lower third in the same style as the footage's "CNIQ / LOGISTICS / 3D CONCEPT" titles.
export const LowerThird: React.FC<{crumb: string; title: string; note: string; delay?: number}> = ({crumb, title, note, delay = 6}) => {
	const f = useCurrentFrame() - delay;
	const p = interpolate(f, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});
	const p2 = interpolate(f, [6, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 32%)'}} />
			<div style={{position: 'absolute', left: 80, bottom: 70, fontFamily: INTER}}>
				<div style={{color: MINT, fontSize: 20, fontWeight: 700, letterSpacing: '0.14em', opacity: p, transform: `translateY(${(1 - p) * 14}px)`}}>
					{crumb}
				</div>
				<div style={{color: 'white', fontSize: 64, fontWeight: 700, letterSpacing: '-0.01em', marginTop: 6, opacity: p, transform: `translateY(${(1 - p) * 22}px)`}}>
					{title}
				</div>
				<div style={{color: 'rgba(255,255,255,0.78)', fontFamily: MONO, fontSize: 24, marginTop: 10, opacity: p2}}>{note}</div>
			</div>
		</AbsoluteFill>
	);
};

const fmt = (n: number) => (n >= 0 ? ' ' : '') + n.toFixed(1);

// Viewfinder HUD with the live three.js camera values for this frame.
export const CameraHud: React.FC<{cam: CamState; shot: number; total: number}> = ({cam, shot, total}) => {
	const frame = useCurrentFrame();
	const appear = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
	const recOn = Math.floor(frame / 12) % 2 === 0;
	const bracket = (style: React.CSSProperties) => (
		<div style={{position: 'absolute', width: 54, height: 54, borderColor: 'rgba(255,255,255,0.7)', borderStyle: 'solid', borderWidth: 0, ...style}} />
	);
	return (
		<AbsoluteFill style={{opacity: appear, pointerEvents: 'none'}}>
			{bracket({top: 90, left: 60, borderTopWidth: 3, borderLeftWidth: 3})}
			{bracket({top: 90, right: 60, borderTopWidth: 3, borderRightWidth: 3})}
			{bracket({bottom: 50, left: 60, borderBottomWidth: 3, borderLeftWidth: 3})}
			{bracket({bottom: 50, right: 60, borderBottomWidth: 3, borderRightWidth: 3})}
			<div
				style={{
					position: 'absolute',
					top: 108,
					right: 80,
					textAlign: 'right',
					fontFamily: MONO,
					fontSize: 21,
					lineHeight: 1.55,
					color: 'rgba(255,255,255,0.94)',
					background: 'rgba(12,16,20,0.5)',
					padding: '10px 16px',
					borderRadius: 6,
					whiteSpace: 'pre',
				}}
			>
				<div style={{fontWeight: 500}}>
					<span style={{color: recOn ? '#ff4b4b' : 'transparent'}}>●</span> SHOT {String(shot).padStart(2, '0')}/{String(total).padStart(2, '0')}
				</div>
				<div style={{color: MINT}}>THREE.PerspectiveCamera</div>
				<div>fov {cam.fov.toFixed(1)}°</div>
				<div>pos {fmt(cam.pos[0])} {fmt(cam.pos[1])} {fmt(cam.pos[2])}</div>
				<div>look {fmt(cam.target[0])} {fmt(cam.target[1])} {fmt(cam.target[2])}</div>
			</div>
		</AbsoluteFill>
	);
};
