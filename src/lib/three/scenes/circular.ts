import { Box3, Group, TorusGeometry, Vector3 } from 'three';
import { spin } from '../../physics';
import type { Make } from './types';

const DISC = 2.4;
const TOP = 0.6;
const TRAIL = 9;

export const circular: Make = (kit) => {
	const slab = kit.cylinder(3.1, 0.3, kit.porcelain);
	slab.position.y = -0.15;
	const disc = new Group();
	const plate = kit.cylinder(DISC, 0.22, kit.sky);
	const rim = kit.mesh(new TorusGeometry(DISC, 0.07, 20, 120), kit.chrome);
	rim.rotation.x = Math.PI / 2;
	const spokes = [0, 1, 2].map((i) => {
		const spoke = kit.box(DISC * 2 - 0.3, 0.03, 0.09, kit.porcelain, 0.01);
		spoke.position.y = 0.115;
		spoke.rotation.y = (i * Math.PI) / 3;
		return spoke;
	});
	disc.add(plate, rim, ...spokes);
	disc.position.y = TOP - 0.11;
	const axis = kit.cylinder(0.16, 0.9, kit.chrome);
	axis.position.y = 0.42;
	const trail = kit.dots(TRAIL, 0.13, kit.cobalt);
	const ball = kit.ball(0.25, kit.coral);
	const v = kit.arrow(kit.cobalt, 'v', 0.06);
	const ac = kit.arrow(kit.ink, 'ac', 0.06);
	const at = kit.arrow(kit.ink, 'at', 0.042);

	return {
		objects: [slab, disc, axis, trail, ball, v, ac, at],
		box: new Box3(new Vector3(-3.4, -0.3, -3.1), new Vector3(3.4, 1.2, 3.1)),
		view: new Vector3(-0.15, 0.85, 1),
		update(p, t) {
			const s = spin(p.w0, p.alpha, p.R);
			const now = s.at(t);
			// El radio crece menos que en la realidad, para que el disco chico se siga viendo.
			const r = 1.3 + p.R * 0.55;
			disc.scale.set(r / DISC, 1, r / DISC);
			disc.rotation.y = now.angle;
			const Y = TOP + 0.25;
			const place = (angle: number) => new Vector3(r * Math.cos(angle), Y, -r * Math.sin(angle));
			const here = place(now.angle);
			ball.position.copy(here);
			trail.put(
				Array.from({ length: TRAIL }, (_, i) => t - (i + 1) * 0.08)
					.filter((past) => past >= 0)
					.map((past, i) => {
						const q = place(s.at(past).angle);
						return { x: q.x, y: q.y, z: q.z, size: 1 - i / (TRAIL + 1) };
					})
			);

			const ends = [s.at(0), s.at(s.duration)];
			const fastest = Math.max(...ends.map((e) => e.v), 1e-6);
			const strongest = Math.max(...ends.flatMap((e) => [e.ac, Math.abs(e.at)]), 1e-6);
			const inward = new Vector3(-Math.cos(now.angle), 0, Math.sin(now.angle));
			const ahead = new Vector3(-Math.sin(now.angle), 0, -Math.cos(now.angle));
			v.set(here, ahead.clone().multiplyScalar((now.v / fastest) * 1.7));
			ac.set(here, inward.multiplyScalar((now.ac / strongest) * 1.5));
			// Un poco más arriba que v: las dos van por la tangente.
			at.set(here.clone().setY(Y + 0.35), ahead.multiplyScalar((now.at / strongest) * 1.5));
		}
	};
};
