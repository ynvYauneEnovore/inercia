import { Box3, Vector3 } from 'three';
import { num, ticks } from '../../numbers';
import { meeting } from '../../physics';
import { mru as topic } from '../../topics/mru';
import { mark, Ruler } from '../kit';
import { car, WHEEL } from './auto';
import type { Make } from './types';

const W = 12;
/** Un carril para cada uno, así se cruzan sin chocar. */
const LANE = { a: 0.2, b: -0.9 };

export const mru: Make = (kit) => {
	const slab = kit.slab(W, 4);
	const road = kit.box(W - 0.5, 0.04, 2.3, kit.slate, 0.02);
	road.position.set(0, 0.01, -0.35);
	const dashes = Array.from({ length: 14 }, (_, i) => {
		const dash = kit.box(0.42, 0.02, 0.06, kit.porcelain, 0.01);
		dash.position.set((i - 6.5) * 0.82, 0.035, -0.35);
		return dash;
	});
	const ruler = new Ruler(kit, 1.25);
	const a = car(kit, kit.coral);
	const b = car(kit, kit.sky);
	const va = kit.arrow(kit.cobalt, 'A');
	const vb = kit.arrow(kit.cobalt, 'B');
	const line = kit.box(0.08, 0.03, 2.3, kit.cobalt, 0.01);
	const place = mark('value');

	return {
		objects: [slab, road, ...dashes, ruler, a.group, b.group, va, vb, line, place],
		box: new Box3(new Vector3(-W / 2, -0.3, -2), new Vector3(W / 2, 2.2, 2)),
		view: new Vector3(-0.3, 0.5, 1),
		update(p, t) {
			const end = topic.duration(p);
			const m = meeting(p.va, p.vb, p.d);
			const reach = [0, p.d, p.va * end, p.d + p.vb * end];
			const from = Math.min(...reach);
			const to = Math.max(...reach, from + 10);
			const k = (W - 2.6) / (to - from);
			const X = (x: number) => (x - from) * k - (W - 2.6) / 2;
			ruler.put(ticks(from, to, 8).map((x) => ({ x: X(x), text: `${num(x)} m` })));

			const xa = X(p.va * t);
			const xb = X(p.d + p.vb * t);
			a.group.position.set(xa, 0.03, LANE.a);
			b.group.position.set(xb, 0.03, LANE.b);
			b.group.rotation.y = p.vb < 0 ? Math.PI : 0;
			for (const wheel of a.wheels) wheel.rotation.y = -xa / WHEEL;
			for (const wheel of b.wheels) wheel.rotation.y = (p.vb < 0 ? xb : -xb) / WHEEL;
			va.set(new Vector3(xa, 1.2, LANE.a), new Vector3(p.va * 0.05, 0, 0));
			vb.set(new Vector3(xb, 1.2, LANE.b), new Vector3(p.vb * 0.05, 0, 0));

			line.visible = place.visible = m.meets && m.t <= end;
			if (!line.visible) return;
			line.position.set(X(m.x), 0.035, -0.35);
			place.position.set(X(m.x), 0.1, -1.75);
			place.write(`${num(m.x)} m`);
		}
	};
};
