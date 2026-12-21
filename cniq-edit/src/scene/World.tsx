import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Car} from './Car';

// Deterministic pseudo-random so every render of a frame is identical.
const hash = (n: number) => {
	const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};

const SKY = '#b4d4ea';
const BUILDING_COLORS = ['#ece9e2', '#dcd9d2', '#cdd1d6', '#bfc5cb', '#e4e0d6'];

export const HUB = {x: 10, z: -14};
export const PARKED_CAR: [number, number, number] = [8, 0, -15.6];

type Building = {x: number; z: number; w: number; d: number; h: number; c: string; tex: THREE.Texture};

const windowTexture = () => {
	const c = document.createElement('canvas');
	c.width = 64;
	c.height = 64;
	const ctx = c.getContext('2d')!;
	ctx.clearRect(0, 0, 64, 64);
	ctx.fillStyle = '#4d6378';
	ctx.fillRect(10, 14, 44, 34);
	ctx.fillStyle = 'rgba(255,255,255,0.18)';
	ctx.fillRect(10, 14, 44, 6);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	return t;
};

const useBuildings = () =>
	useMemo(() => {
		const base = windowTexture();
		const list: Building[] = [];
		let i = 0;
		for (const rowZ of [-40, -58, 26, 44]) {
			for (let x = -130; x <= 130; x += 15) {
				i++;
				const w = 8 + hash(i) * 4;
				const d = 7 + hash(i + 50) * 4;
				const tall = rowZ === -58 || rowZ === 44 ? 14 : 0;
				const h = 7 + hash(i + 99) * 16 + tall;
				const tex = base.clone();
				tex.repeat.set(Math.round(w / 2.6), Math.round((h - 1.6) / 3.2));
				tex.needsUpdate = true;
				list.push({x: x + (hash(i + 7) - 0.5) * 3, z: rowZ, w, d, h, c: BUILDING_COLORS[i % BUILDING_COLORS.length], tex});
			}
		}
		return list;
	}, []);

const useTrees = () =>
	useMemo(() => {
		const list: {x: number; z: number; s: number}[] = [];
		let i = 0;
		for (const z of [-7.6, 7.6]) {
			for (let x = -130; x <= 130; x += 9) {
				i++;
				if (z < 0 && x > -12 && x < 27) continue; // keep the hub frontage open
				if (z > 0 && x > 0 && x < 18) continue; // dolly-in / dolly-zoom camera path
				list.push({x: x + hash(i) * 2, z, s: 0.85 + hash(i + 3) * 0.4});
			}
		}
		return list;
	}, []);

const useSignTexture = () =>
	useMemo(() => {
		const canvas = document.createElement('canvas');
		canvas.width = 1024;
		canvas.height = 160;
		const ctx = canvas.getContext('2d')!;
		ctx.fillStyle = '#3a3f45';
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		ctx.fillStyle = '#ffffff';
		ctx.font = '700 84px Inter, Helvetica, Arial, sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('CNIQ MOBILITY HUB', 512, 84);
		const tex = new THREE.CanvasTexture(canvas);
		tex.colorSpace = THREE.SRGBColorSpace;
		tex.anisotropy = 8;
		return tex;
	}, []);

const Tree: React.FC<{x: number; z: number; s: number}> = ({x, z, s}) => (
	<group position={[x, 0, z]} scale={s}>
		<mesh position={[0, 1.3, 0]} castShadow>
			<cylinderGeometry args={[0.16, 0.22, 2.6, 6]} />
			<meshStandardMaterial color="#6b4a32" roughness={0.9} />
		</mesh>
		<mesh position={[0, 3.4, 0]} castShadow>
			<icosahedronGeometry args={[1.6, 0]} />
			<meshStandardMaterial color="#3f6b35" roughness={0.85} flatShading />
		</mesh>
	</group>
);

const Charger: React.FC<{x: number}> = ({x}) => (
	<group position={[x, 0, -19.2]}>
		<mesh position={[0, 0.95, 0]} castShadow>
			<boxGeometry args={[0.55, 1.9, 0.42]} />
			<meshStandardMaterial color="#f3f4f5" roughness={0.35} />
		</mesh>
		<mesh position={[0, 1.35, 0.215]}>
			<planeGeometry args={[0.38, 0.32]} />
			<meshStandardMaterial color="#0f1418" roughness={0.2} emissive="#0d2a22" />
		</mesh>
		<mesh position={[0, 0.75, 0.215]}>
			<planeGeometry args={[0.08, 0.7]} />
			<meshStandardMaterial color="#38e0a8" emissive="#2fe0a0" emissiveIntensity={2} />
		</mesh>
	</group>
);

const Hub: React.FC = () => {
	const sign = useSignTexture();
	const bayLines = [2, 6, 10, 14, 18];
	return (
		<group>
			{/* lot surface */}
			<mesh position={[HUB.x, 0.02, HUB.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[26, 13]} />
				<meshStandardMaterial color="#2f3236" roughness={0.95} />
			</mesh>
			{/* teal bay markings, as in the CNIQ Power scenes */}
			{bayLines.map((x) => (
				<mesh key={x} position={[x, 0.03, -15.6]} rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[0.12, 6]} />
					<meshStandardMaterial color="#3fd6b0" emissive="#1d8a70" />
				</mesh>
			))}
			{/* zebra crossing into the lot */}
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<mesh key={i} position={[22.5, 0.03, -9 - i * 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[2.4, 0.45]} />
					<meshStandardMaterial color="#f2f2f2" />
				</mesh>
			))}
			{/* canopy + solar roof */}
			{[0, 20].map((dx) =>
				[-12.5, -19.5].map((z) => (
					<mesh key={`${dx}${z}`} position={[0 + dx, 2.2, z]} castShadow>
						<boxGeometry args={[0.3, 4.4, 0.3]} />
						<meshStandardMaterial color="#e8e9ea" roughness={0.4} />
					</mesh>
				)),
			)}
			<mesh position={[HUB.x, 4.45, -16]} castShadow receiveShadow>
				<boxGeometry args={[21.5, 0.25, 8]} />
				<meshStandardMaterial color="#eef0f1" roughness={0.4} />
			</mesh>
			{[-8, -4, 0, 4, 8].map((dx) => (
				<mesh key={dx} position={[HUB.x + dx, 4.72, -16]} rotation={[-0.22, 0, 0]} castShadow>
					<boxGeometry args={[3.6, 0.08, 7.2]} />
					<meshStandardMaterial color="#1c2a44" roughness={0.15} metalness={0.7} />
				</mesh>
			))}
			{[4, 8, 12, 16].map((x) => (
				<Charger key={x} x={x} />
			))}
			{/* sign wall */}
			<group position={[-3.6, 0.8, -12.5]} rotation={[0, Math.PI / 2 - 0.45, 0]}>
				<mesh castShadow>
					<boxGeometry args={[9, 1.6, 0.4]} />
					<meshStandardMaterial color="#3a3f45" roughness={0.7} />
				</mesh>
				<mesh position={[0, 0, 0.21]}>
					<planeGeometry args={[8.6, 1.4]} />
					<meshStandardMaterial map={sign} roughness={0.6} />
				</mesh>
			</group>
		</group>
	);
};

const Road: React.FC = () => {
	const dashes = useMemo(() => {
		const xs: number[] = [];
		for (let x = -200; x <= 200; x += 6) xs.push(x);
		return xs;
	}, []);
	return (
		<group>
			<mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[420, 8]} />
				<meshStandardMaterial color="#383b40" roughness={0.9} />
			</mesh>
			{dashes.map((x) => (
				<mesh key={x} position={[x, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[3, 0.15]} />
					<meshStandardMaterial color="#f1f1f1" />
				</mesh>
			))}
			{[3.75, -3.75].map((z) => (
				<mesh key={z} position={[0, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[420, 0.14]} />
					<meshStandardMaterial color="#f1f1f1" />
				</mesh>
			))}
			{[5.2, -5.2].map((z) => (
				<mesh key={z} position={[0, 0.08, z]} receiveShadow>
					<boxGeometry args={[420, 0.16, 2.6]} />
					<meshStandardMaterial color="#c3c6ca" roughness={0.85} />
				</mesh>
			))}
		</group>
	);
};

// Traffic loops along the road; wrap point sits deep in the fog.
const loop = (v: number, span: number) => ((v % span) + span) % span - span / 2;

export const World: React.FC<{
	frame: number;
	heroCar?: {x: number; z: number; rotationY?: number; distance: number};
	showParked?: boolean;
}> = ({frame, heroCar, showParked = true}) => {
	const buildings = useBuildings();
	const trees = useTrees();
	const ax = loop(-40 + frame * 0.42, 300);
	const bx = loop(60 - frame * 0.36, 300);
	const cx = loop(-110 - frame * 0.36, 300);
	return (
		<>
			<color attach="background" args={[SKY]} />
			<fog attach="fog" args={[SKY, 70, 210]} />
			<hemisphereLight args={['#dceeff', '#3d5a30', 0.75]} />
			<directionalLight
				position={[45, 70, 30]}
				intensity={3.4}
				castShadow
				shadow-mapSize-width={2048}
				shadow-mapSize-height={2048}
				shadow-camera-left={-75}
				shadow-camera-right={75}
				shadow-camera-top={75}
				shadow-camera-bottom={-75}
				shadow-camera-far={220}
				shadow-bias={-0.0004}
			/>
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[700, 700]} />
				<meshStandardMaterial color="#4f7a3d" roughness={1} />
			</mesh>
			<Road />
			<Hub />
			{buildings.map((b, i) => (
				<group key={i} position={[b.x, 0, b.z]}>
					<mesh position={[0, b.h / 2, 0]} castShadow receiveShadow>
						<boxGeometry args={[b.w, b.h, b.d]} />
						<meshStandardMaterial color={b.c} roughness={0.8} />
					</mesh>
					{/* window grid facing the road */}
					<mesh position={[0, b.h / 2 + 0.4, b.z < 0 ? b.d / 2 + 0.02 : -b.d / 2 - 0.02]} rotation={[0, b.z < 0 ? 0 : Math.PI, 0]}>
						<planeGeometry args={[b.w * 0.88, b.h - 1.6]} />
						<meshStandardMaterial map={b.tex} transparent roughness={0.25} metalness={0.3} />
					</mesh>
				</group>
			))}
			{trees.map((t, i) => (
				<Tree key={i} {...t} />
			))}
			{showParked && <Car position={PARKED_CAR} rotationY={Math.PI / 2} />}
			{!heroCar && <Car position={[ax, 0, 1.9]} distance={frame * 0.42} />}
			<Car position={[bx, 0, -1.9]} rotationY={Math.PI} distance={frame * 0.36} color="#9aa3ad" />
			<Car position={[cx, 0, -1.9]} rotationY={Math.PI} distance={frame * 0.36} color="#2d3036" />
			{heroCar && <Car position={[heroCar.x, 0, heroCar.z]} rotationY={heroCar.rotationY ?? 0} distance={heroCar.distance} />}
		</>
	);
};
