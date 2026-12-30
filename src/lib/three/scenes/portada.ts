import {
	Box3,
	BufferGeometry,
	CatmullRomCurve3,
	Float32BufferAttribute,
	LineBasicMaterial,
	LineSegments,
	Plane,
	TubeGeometry,
	Vector3
} from 'three';
import { Cradle } from '../../cradle';
import type { Make } from './types';

const R = 0.46;
const LENGTH = 2.7;
const TOP = 3.7;
const DEPTH = 1.25;
const HALF = 2.5;
const BEND = 0.5;

/** Péndulo de Newton de la portada. Se puede jalar cualquier bola. */
export const portada: Make = (kit) => {
	const cradle = new Cradle(5, LENGTH / 2.2);
	cradle.pull(0, -0.75);
	cradle.release();

	const slab = kit.slab(6.4, 3.8);
	const frames = [-DEPTH, DEPTH].map((z) => {
		// Dos patas y un travesaño, unidos por cuartos de círculo.
		const corner = (x: number, from: number) =>
			Array.from({ length: 9 }, (_, i) => {
				const a = from - (i / 8) * (Math.PI / 2);
				return new Vector3(x + BEND * Math.cos(a), TOP - BEND + BEND * Math.sin(a), z);
			});
		const straight = (x0: number, y0: number, x1: number, y1: number) =>
			Array.from(
				{ length: 11 },
				(_, i) =>
					new Vector3(x0 + ((x1 - x0) * (i + 0.5)) / 11, y0 + ((y1 - y0) * (i + 0.5)) / 11, z)
			);
		const curve = new CatmullRomCurve3([
			new Vector3(-HALF, 0, z),
			...straight(-HALF, 0, -HALF, TOP - BEND),
			...corner(-HALF + BEND, Math.PI),
			...straight(-HALF + BEND, TOP, HALF - BEND, TOP),
			...corner(HALF - BEND, Math.PI / 2),
			...straight(HALF, TOP - BEND, HALF, 0),
			new Vector3(HALF, 0, z)
		]);
		return kit.mesh(new TubeGeometry(curve, 260, 0.08, 20), kit.chrome);
	});
	const balls = cradle.angles.map((_, i) => kit.ball(R, i === 0 ? kit.coral : kit.chrome));
	const strings = new LineSegments(
		new BufferGeometry().setAttribute(
			'position',
			new Float32BufferAttribute(new Float32Array(cradle.count * 12), 3)
		),
		new LineBasicMaterial({ color: '#8fa3d6' })
	);
	strings.frustumCulled = false;
	const home = (i: number) => (i - (cradle.count - 1) / 2) * R * 2.004;

	const pose = () => {
		const line = strings.geometry.getAttribute('position');
		cradle.angles.forEach((angle, i) => {
			const x = home(i) + LENGTH * Math.sin(angle);
			const y = TOP - LENGTH * Math.cos(angle);
			balls[i].position.set(x, y, 0);
			[-DEPTH, DEPTH].forEach((z, j) => {
				line.setXYZ(i * 4 + j * 2, home(i), TOP, z);
				line.setXYZ(i * 4 + j * 2 + 1, x, y + R * 0.9, 0);
			});
		});
		line.needsUpdate = true;
	};
	pose();

	return {
		objects: [slab, ...frames, ...balls, strings],
		box: new Box3(new Vector3(-3.2, -0.3, -1.6), new Vector3(3.2, 3.8, 1.6)),
		view: new Vector3(-0.5, 0.2, 1),
		plane: new Plane(new Vector3(0, 0, 1), 0),
		handles: balls.map((object, i) => ({
			object,
			move(point: Vector3) {
				const angle = Math.atan2(point.x - home(i), Math.max(TOP - point.y, 0.3));
				cradle.pull(i, Math.max(-1.1, Math.min(1.1, angle)));
			},
			drop: () => cradle.release()
		})),
		tick(seconds) {
			cradle.step(seconds);
			pose();
		},
		update: () => undefined
	};
};
