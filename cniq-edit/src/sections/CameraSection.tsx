import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {CamState, Shot3D, lerp, lerp3, Vec3} from '../scene/Shot3D';
import {PARKED_CAR} from '../scene/World';
import {CameraHud, ChapterChip, LowerThird} from '../ui/Overlays';

export const SHOT_LEN = 120;
export const SHOT_FADE = 10;

const smooth = Easing.bezier(0.45, 0, 0.2, 1);
const DEG = 180 / Math.PI;

type HeroCar = {x: number; z: number; rotationY?: number; distance: number};
type ShotDef = {
	title: string;
	note: string;
	camera: (t: number) => CamState;
	hero?: (t: number) => HeroCar;
};

const carTarget: Vec3 = [PARKED_CAR[0], 0.9, PARKED_CAR[2]];

// Follow shot: hero car drives the near lane at ~45 km/h.
const followCar = (t: number): HeroCar => {
	const x = lerp(-70, -8, t);
	return {x, z: 1.9, distance: x + 70};
};

// Dolly zoom: keep the subject the same size while distance grows.
const DZ_NEAR = 5.5;
const DZ_FOV0 = 70;
const DZ_HALF_H = DZ_NEAR * Math.tan(DZ_FOV0 / 2 / DEG);

export const SHOTS: ShotDef[] = [
	{
		title: 'Dolly in',
		note: 'camera.position.lerp(hub, t)',
		camera: (t) => {
			const e = smooth(t);
			return {pos: lerp3([10.5, 3.2, 17], [8.5, 2.2, 0.5], e), target: [8.5, 1.4, -15], fov: 40};
		},
	},
	{
		title: 'Orbit',
		note: 'pos = target + r·(sin θ, h, cos θ)',
		camera: (t) => {
			const a = lerp(-1.65, 1.55, smooth(t));
			const r = 7.6;
			return {pos: [carTarget[0] + Math.sin(a) * r, 2.5, carTarget[2] + Math.cos(a) * r], target: carTarget, fov: 45};
		},
	},
	{
		title: 'Crane up',
		note: 'camera.lookAt(target) while rising',
		camera: (t) => {
			const e = smooth(t);
			return {pos: lerp3([-26, 1.3, 6.5], [-30, 58, 16], e), target: lerp3([-12, 1.2, 0], [8, 0, -12], e), fov: lerp(52, 42, e)};
		},
	},
	{
		title: 'Follow cam',
		note: 'pos = car + offset · smooth sway',
		hero: followCar,
		camera: (t) => {
			const c = followCar(t);
			const sway = Math.sin(t * Math.PI * 1.5) * 0.9;
			return {pos: [c.x - 7.6, 2.7 + Math.sin(t * Math.PI * 4) * 0.05, c.z + 1.4 + sway], target: [c.x + 5, 0.9, c.z], fov: 50};
		},
	},
	{
		title: 'Dolly zoom',
		note: 'fov = 2·atan(h / 2d) — subject locked',
		camera: (t) => {
			const d = lerp(DZ_NEAR, 23, smooth(t));
			const fov = 2 * Math.atan(DZ_HALF_H / d) * DEG;
			return {pos: [carTarget[0], 1.7, carTarget[2] + d], target: [carTarget[0], 1.1, carTarget[2]], fov};
		},
	},
];

export const CAMERA_SECTION_LEN = SHOTS.length * SHOT_LEN - (SHOTS.length - 1) * SHOT_FADE;

const Shot: React.FC<{def: ShotDef; index: number; globalOffset: number}> = ({def, index, globalOffset}) => {
	const frame = useCurrentFrame();
	const t = Math.min(1, frame / (SHOT_LEN - 1));
	const cam = def.camera(t);
	const hero = def.hero?.(t);
	return (
		<AbsoluteFill style={{background: '#cfe2ee'}}>
			<Shot3D cam={cam} frame={globalOffset + frame} heroCar={hero} />
			<CameraHud cam={cam} shot={index + 1} total={SHOTS.length} />
			<LowerThird crumb="CNIQ  /  CAMERA  /  3D CONCEPT" title={def.title} note={def.note} />
			<ChapterChip label="CNIQ Camera" />
		</AbsoluteFill>
	);
};

export const CameraSection: React.FC = () => (
	<TransitionSeries>
		{SHOTS.map((def, i) => (
			<React.Fragment key={def.title}>
				{i > 0 && <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: SHOT_FADE})} />}
				<TransitionSeries.Sequence durationInFrames={SHOT_LEN}>
					<Shot def={def} index={i} globalOffset={i * (SHOT_LEN - SHOT_FADE)} />
				</TransitionSeries.Sequence>
			</React.Fragment>
		))}
	</TransitionSeries>
);
