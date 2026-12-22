import React, {useLayoutEffect} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {World} from './World';

export type Vec3 = [number, number, number];
export type CamState = {pos: Vec3; target: Vec3; fov: number};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// Drives the three.js PerspectiveCamera from Remotion's frame clock.
const CameraRig: React.FC<{cam: CamState}> = ({cam}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	useLayoutEffect(() => {
		camera.position.set(...cam.pos);
		camera.fov = cam.fov;
		camera.near = 0.1;
		camera.far = 600;
		camera.updateProjectionMatrix();
		camera.lookAt(...cam.target);
	}, [camera, cam]);
	return null;
};

export const Shot3D: React.FC<{
	cam: CamState;
	frame: number;
	heroCar?: {x: number; z: number; rotationY?: number; distance: number};
	showParked?: boolean;
}> = ({cam, frame, heroCar, showParked}) => {
	const {width, height} = useVideoConfig();
	return (
		<ThreeCanvas
			width={width}
			height={height}
			shadows="percentage"
			gl={{antialias: true}}
			camera={{fov: cam.fov, position: cam.pos, near: 0.1, far: 600}}
		>
			<CameraRig cam={cam} />
			<World frame={frame} heroCar={heroCar} showParked={showParked} />
		</ThreeCanvas>
	);
};
