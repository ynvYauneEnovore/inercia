import { Box3, BufferGeometry, Group, Vector3 } from 'three';
import { num } from '../../numbers';
import { incline, rad } from '../../physics';
import { RUN } from '../../topics/plano';
import { mark, prism, remake } from '../kit';
import type { Make } from './types';

const W = 10;
const SIZE = 1.05;
const FRONT = 1.35;

export const plano: Make = (kit) => {
	const slab = kit.slab(W, 3.8);
	const wedge = kit.mesh(new BufferGeometry(), kit.sky);
	const reshape = remake(wedge, (base, high) =>
		prism(
			[
				[-base / 2, 0],
				[base / 2, 0],
				[-base / 2, Math.max(high, 0.02)]
			],
			2.2
		)
	);
	const crate = new Group();
	const core = kit.box(SIZE, SIZE, SIZE, kit.coral, 0.09);
	const bands = [-0.28, 0.28].map((x) => {
		const band = kit.box(0.12, SIZE + 0.03, SIZE + 0.03, kit.slate, 0.02);
		band.position.x = x;
		return band;
	});
	crate.add(core, ...bands);
	const weight = kit.arrow(kit.ink, 'mg');
	const normal = kit.arrow(kit.ink, 'N');
	const friction = kit.arrow(kit.ink, 'f');
	const along = kit.arrow(kit.ink, 'mg sen θ', 0.025);
	const across = kit.arrow(kit.ink, 'mg cos θ', 0.025);
	const angle = mark('value');

	return {
		objects: [slab, wedge, crate, weight, normal, friction, along, across, angle],
		box: new Box3(new Vector3(-W / 2, -0.3, -1.9), new Vector3(W / 2, 5.4, 1.9)),
		view: new Vector3(0.38, 0.26, 1),
		update(p, t) {
			const s = incline(p.m, p.angle, p.muS, p.muK);
			const c = Math.cos(rad(p.angle));
			const n = Math.sin(rad(p.angle));
			const long = Math.min((W - 1.4) / c, 4.1 / Math.max(n, 0.01), 7.4);
			const base = long * c;
			const high = long * n;
			reshape(base, high);
			const down = new Vector3(c, -n, 0);
			const out = new Vector3(n, c, 0);
			const gone = SIZE * 0.75 + ((0.5 * s.a * t * t) / RUN) * (long - SIZE * 1.5);
			const foot = new Vector3(-base / 2, high, 0).addScaledVector(down, gone);
			const center = foot.clone().addScaledVector(out, SIZE / 2);
			crate.position.copy(center);
			crate.rotation.z = -rad(p.angle);

			// Las fuerzas van delante de la caja para que nada las tape.
			const from = center.clone().setZ(FRONT);
			const f = 1.9 / s.weight;
			weight.set(from, new Vector3(0, -s.weight * f, 0));
			normal.set(from, out.clone().multiplyScalar(s.normal * f));
			friction.set(foot.clone().setZ(FRONT), down.clone().multiplyScalar(-s.friction * f));
			along.set(from, down.clone().multiplyScalar(s.pull * f));
			across.set(from, out.clone().multiplyScalar(-s.normal * f));
			angle.visible = p.angle > 0;
			angle.position.set(base / 2 - 1.15, 0.22, 1.12);
			angle.write(`${num(p.angle)}°`);
		}
	};
};
