import React, {useMemo} from 'react';
import * as THREE from 'three';

// Sleek white crossover (side profile extruded) with the red rear light bar and
// black panoramic roof seen in the CNIQ footage. Faces +X.
// `distance` drives wheel spin so motion stays deterministic per frame.

const profile = (pts: [number, number][]) => {
	const s = new THREE.Shape();
	s.moveTo(...pts[0]);
	for (const p of pts.slice(1)) s.lineTo(...p);
	s.closePath();
	return s;
};

const useGeometries = () =>
	useMemo(() => {
		const body = new THREE.ExtrudeGeometry(
			profile([
				[-2.3, 0.34],
				[2.22, 0.34],
				[2.36, 0.52],
				[2.32, 0.78],
				[1.05, 0.98],
				[-2.08, 1.04],
				[-2.32, 0.96],
			]),
			{depth: 1.76, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 3, curveSegments: 4},
		);
		body.translate(0, 0, -0.88);
		const glass = new THREE.ExtrudeGeometry(
			profile([
				[1.0, 0.96],
				[0.22, 1.47],
				[-1.2, 1.53],
				[-2.04, 1.12],
				[-2.12, 0.96],
			]),
			{depth: 1.58, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2},
		);
		glass.translate(0, 0, -0.79);
		return {body, glass};
	}, []);

export const Car: React.FC<{
	position: [number, number, number];
	rotationY?: number;
	distance?: number;
	color?: string;
}> = ({position, rotationY = 0, distance = 0, color = '#f5f6f7'}) => {
	const {body, glass} = useGeometries();
	const wheelSpin = -distance / 0.38;
	const wheels: [number, number][] = [
		[1.42, 0.83],
		[1.42, -0.83],
		[-1.38, 0.83],
		[-1.38, -0.83],
	];
	return (
		<group position={position} rotation={[0, rotationY, 0]}>
			<mesh geometry={body} castShadow receiveShadow>
				<meshStandardMaterial color={color} roughness={0.22} metalness={0.12} />
			</mesh>
			<mesh geometry={glass} castShadow>
				<meshStandardMaterial color="#0d1014" roughness={0.06} metalness={0.7} />
			</mesh>
			{/* rear light bar, wraps the tail */}
			<mesh position={[-2.37, 0.86, 0]}>
				<boxGeometry args={[0.04, 0.06, 1.8]} />
				<meshStandardMaterial color="#ff1010" emissive="#ff0000" emissiveIntensity={1.6} toneMapped={false} />
			</mesh>
			{/* headlight strips */}
			{[0.6, -0.6].map((z) => (
				<mesh key={z} position={[2.38, 0.68, z]}>
					<boxGeometry args={[0.04, 0.05, 0.48]} />
					<meshStandardMaterial color="#ffffff" emissive="#eaf6ff" emissiveIntensity={1.4} toneMapped={false} />
				</mesh>
			))}
			{/* dark lower trim */}
			<mesh position={[0, 0.4, 0]}>
				<boxGeometry args={[4.5, 0.12, 1.92]} />
				<meshStandardMaterial color="#202326" roughness={0.6} />
			</mesh>
			{wheels.map(([x, z]) => (
				<group key={`${x}${z}`} position={[x, 0.38, z]} rotation={[Math.PI / 2, 0, 0]}>
					<mesh rotation={[0, wheelSpin, 0]} castShadow>
						<cylinderGeometry args={[0.38, 0.38, 0.26, 20]} />
						<meshStandardMaterial color="#17181a" roughness={0.85} />
					</mesh>
					<mesh position={[0, z > 0 ? 0.135 : -0.135, 0]} rotation={[0, wheelSpin, 0]}>
						<cylinderGeometry args={[0.25, 0.25, 0.02, 5]} />
						<meshStandardMaterial color="#c3c7cc" metalness={0.85} roughness={0.25} />
					</mesh>
				</group>
			))}
		</group>
	);
};
