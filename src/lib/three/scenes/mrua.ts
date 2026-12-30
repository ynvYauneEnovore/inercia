import { Box3, Group, Vector3 } from 'three';
import { num, ticks } from '../../numbers';
import { position, velocity } from '../../physics';
import { DURATION } from '../../topics/mrua';
import { type Kit, Ruler } from '../kit';
import type { Make } from './types';

const W = 12;
const WHEEL = 0.2;

function car(kit: Kit) {
	const group = new Group();
	const body = kit.box(1.7, 0.34, 0.82, kit.coral, 0.14);
	body.position.y = 0.38;
	const nose = kit.box(0.7, 0.16, 0.74, kit.coral, 0.07);
	nose.position.set(0.42, 0.55, 0);
	const cabin = kit.box(0.86, 0.36, 0.68, kit.slate, 0.13);
	cabin.position.set(-0.16, 0.66, 0);
	const roof = kit.box(0.66, 0.08, 0.62, kit.coral, 0.035);
	roof.position.set(-0.16, 0.85, 0);
	const wheels = [-0.52, 0.52].flatMap((x) =>
		[-0.38, 0.38].map((z) => {
			const wheel = new Group();
			const tire = kit.cylinder(WHEEL, 0.17, kit.slate);
			const hub = kit.box(0.26, 0.19, 0.07, kit.chrome, 0.03);
			wheel.add(tire, hub);
			wheel.rotation.x = Math.PI / 2;
			wheel.position.set(x, WHEEL, z);
			return wheel;
		})
	);
	const lamps = [-0.26, 0.26].map((z) => {
		const lamp = kit.ball(0.07, kit.chrome);
		lamp.position.set(0.83, 0.44, z);
		return lamp;
	});
	group.add(body, nose, cabin, roof, ...wheels, ...lamps);
	return { group, wheels };
}

export const mrua: Make = (kit) => {
	const slab = kit.slab(W, 3.6);
	const road = kit.box(W - 0.5, 0.04, 1.7, kit.slate, 0.02);
	road.position.set(0, 0.01, -0.3);
	const dashes = Array.from({ length: 14 }, (_, i) => {
		const dash = kit.box(0.42, 0.02, 0.06, kit.porcelain, 0.01);
		dash.position.set((i - 6.5) * 0.82, 0.035, -1);
		return dash;
	});
	const ruler = new Ruler(kit, 1.05);
	const seconds = kit.dots(DURATION + 1, 0.075, kit.cobalt);
	const { group, wheels } = car(kit);
	const v = kit.arrow(kit.cobalt, 'v');
	const a = kit.arrow(kit.ink, 'a');

	return {
		objects: [slab, road, ...dashes, ruler, seconds, group, v, a],
		box: new Box3(new Vector3(-W / 2, -0.3, -1.8), new Vector3(W / 2, 2.2, 1.8)),
		view: new Vector3(-0.35, 0.42, 1),
		update(p, t) {
			const x = (s: number) => position(p.v0, p.a, s);
			const turn = p.a ? -p.v0 / p.a : -1;
			const reach = [0, x(DURATION), turn > 0 && turn < DURATION ? x(turn) : 0];
			const from = Math.min(...reach);
			const to = Math.max(...reach, from + 10);
			const k = (W - 2.6) / (to - from);
			const X = (m: number) => (m - from) * k - (W - 2.6) / 2;
			ruler.put(ticks(from, to, 8).map((m) => ({ x: X(m), text: `${num(m)} m` })));
			// Dónde estaba en cada segundo: la separación delata la aceleración.
			seconds.put(
				Array.from({ length: Math.floor(t + 1e-6) + 1 }, (_, i) => ({
					x: X(x(i)),
					y: 0.09,
					z: 0.78
				}))
			);
			const now = X(x(t));
			group.position.set(now, 0.03, -0.3);
			for (const wheel of wheels) wheel.rotation.y = -now / WHEEL;
			v.set(new Vector3(now, 1.25, -0.3), new Vector3(velocity(p.v0, p.a, t) * 0.08, 0, 0));
			a.set(new Vector3(now, 1.75, -0.3), new Vector3(p.a * 0.26, 0, 0));
		}
	};
};
