import {
	Box3,
	BufferGeometry,
	Float32BufferAttribute,
	LineBasicMaterial,
	LineDashedMaterial,
	LineSegments,
	Plane,
	TorusGeometry,
	Vector3
} from 'three';
import { add, direction, norm, polar, type Vec } from '../../physics';
import { remake } from '../kit';
import type { Make } from './types';

const W = 11;
const D = 7.6;
const Y = 0.3;

export const vectores: Make = (kit, set) => {
	const slab = kit.slab(W, D);
	const ring = kit.mesh(new TorusGeometry(0.3, 0.085, 24, 64), kit.chrome);
	ring.rotation.x = Math.PI / 2;
	ring.position.y = Y;
	const a = kit.arrow(kit.coral, 'A', 0.1, 0.55);
	const b = kit.arrow(kit.cobalt, 'B', 0.1, 0.55);
	const r = kit.arrow(kit.ink, 'R', 0.1);
	const grabA = kit.ball(0.27, kit.coral);
	const grabB = kit.ball(0.27, kit.cobalt);

	const faint = new LineBasicMaterial({ color: '#7f9ce0', transparent: true, opacity: 0.45 });
	const grid = new LineSegments(new BufferGeometry(), faint);
	const axes = new LineSegments(
		new BufferGeometry().setAttribute(
			'position',
			new Float32BufferAttribute([-W / 2, 0, 0, W / 2, 0, 0, 0, 0, -D / 2, 0, 0, D / 2], 3)
		),
		new LineBasicMaterial({ color: '#7f9ce0' })
	);
	grid.position.y = axes.position.y = 0.012;
	const regrid = remake(grid as never, (k) => {
		const points: number[] = [];
		for (let i = -Math.floor(W / 2 / k); i <= W / 2 / k; i++)
			points.push(i * k, 0, -D / 2, i * k, 0, D / 2);
		for (let i = -Math.floor(D / 2 / k); i <= D / 2 / k; i++)
			points.push(-W / 2, 0, i * k, W / 2, 0, i * k);
		return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3));
	});
	const copies = new LineSegments(
		new BufferGeometry(),
		new LineDashedMaterial({ color: '#5d78c4', dashSize: 0.16, gapSize: 0.11 })
	);

	let k = 0.4;
	let held = false;
	const at = (v: Vec) => new Vector3(v.x * k, Y, -v.y * k);
	const origin = new Vector3(0, Y, 0);

	const drag = (size: string, angle: string) => (point: Vector3) => {
		held = true;
		const v = { x: point.x / k, y: -point.z / k };
		set(size, Math.min(10, Math.round(norm(v) * 10) / 10));
		set(angle, Math.round(direction(v)) % 360);
	};
	const drop = () => {
		held = false;
	};

	return {
		objects: [slab, grid, axes, copies, ring, a, b, r, grabA, grabB],
		box: new Box3(new Vector3(-W / 2, -0.3, -D / 2), new Vector3(W / 2, 0.5, D / 2)),
		view: new Vector3(0, 1, 0.72),
		plane: new Plane(new Vector3(0, 1, 0), -Y),
		handles: [
			{ object: grabA, move: drag('a', 'alpha'), drop },
			{ object: grabB, move: drag('b', 'beta'), drop }
		],
		update(p) {
			const va = polar(p.a, p.alpha);
			const vb = polar(p.b, p.beta);
			const vr = add(va, vb);
			// La escala queda quieta mientras se arrastra, para que la punta siga al dedo.
			if (!held) {
				const x = Math.max(...[va, vb, vr].map((v) => Math.abs(v.x)), 1);
				const y = Math.max(...[va, vb, vr].map((v) => Math.abs(v.y)), 1);
				k = Math.min((W / 2 - 0.7) / x, (D / 2 - 0.7) / y, 0.55);
			}
			regrid(k);
			grabA.position.copy(at(va));
			grabB.position.copy(at(vb));
			a.set(origin, at(va).sub(origin));
			b.set(origin, at(vb).sub(origin));
			r.set(origin, at(vr).sub(origin));
			copies.geometry.setFromPoints([at(va), at(vr), at(vb), at(vr)]);
			copies.computeLineDistances();
		}
	};
};
