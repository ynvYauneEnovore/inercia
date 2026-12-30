import { Box3, Group, type Material, Vector3 } from 'three';
import { num } from '../../numbers';
import { collision } from '../../physics';
import { IMPACT } from '../../topics/choques';
import { type Kit, mark } from '../kit';
import type { Make } from './types';

const W = 12;
const BUMPER = 0.22;

/** `side` es hacia dónde está el parachoques: 1 a la derecha, −1 a la izquierda. */
function cart(kit: Kit, paint: Material, side: number, name: string) {
	const group = new Group();
	const body = kit.box(1, 1, 1, paint, 0.08);
	const bumper = kit.cylinder(0.13, BUMPER, kit.chrome);
	bumper.rotation.z = Math.PI / 2;
	const wheels = [-1, 1].flatMap((x) =>
		[-0.5, 0.5].map((z) => {
			const wheel = kit.cylinder(0.17, 0.14, kit.slate);
			wheel.rotation.x = Math.PI / 2;
			wheel.position.set(x, 0.17, z);
			return wheel;
		})
	);
	const mass = mark('value');
	const v = kit.arrow(kit.cobalt, name);
	group.add(body, bumper, ...wheels, mass);
	return {
		objects: [group, v],
		/** `face` es la cara de contacto, donde termina el parachoques. */
		put(face: number, m: number, speed: number) {
			const w = 0.85 + m * 0.1;
			const h = 0.5 + m * 0.07;
			body.scale.set(w, h, 1);
			body.position.y = 0.24 + h / 2;
			bumper.position.set(side * (w / 2 + BUMPER / 2 - 0.02), 0.45, 0);
			wheels.forEach((wheel, i) => (wheel.position.x = (i < 2 ? -1 : 1) * (w / 2 - 0.26)));
			mass.position.set(0, 0.24 + h / 2, 0.56);
			mass.write(`${num(m)} kg`);
			group.position.set(face - side * (w / 2 + BUMPER - 0.02), 0.1, 0);
			v.set(group.position.clone().setY(h + 0.75), new Vector3(speed * 0.24, 0, 0));
			return w + BUMPER;
		}
	};
}

export const choques: Make = (kit) => {
	const slab = kit.slab(W, 3);
	const rails = [-0.5, 0.5].map((z) => {
		const rail = kit.box(W - 0.5, 0.1, 0.12, kit.chrome, 0.04);
		rail.position.set(0, 0.05, z);
		return rail;
	});
	const ties = Array.from({ length: 19 }, (_, i) => {
		const tie = kit.box(0.2, 0.05, 1.5, kit.slate, 0.02);
		tie.position.set((i - 9) * 0.6, 0.01, 0);
		return tie;
	});
	const one = cart(kit, kit.coral, 1, 'v₁');
	const two = cart(kit, kit.porcelain, -1, 'v₂');

	return {
		objects: [slab, ...rails, ...ties, ...one.objects, ...two.objects],
		box: new Box3(new Vector3(-W / 2, -0.3, -1.5), new Vector3(W / 2, 2.4, 1.5)),
		view: new Vector3(0.32, 0.36, 1),
		update(p, t) {
			const s = collision(p.m1, p.m2, p.v1, p.v2, p.e);
			const after = s.collides && t >= IMPACT;
			const at = (v: number, u: number, time: number) => (time < IMPACT ? v : u) * (time - IMPACT);
			const ends = [0, 2 * IMPACT].flatMap((time) => [at(p.v1, s.u1, time), at(p.v2, s.u2, time)]);
			const from = s.collides ? Math.min(...ends) : -5;
			const to = s.collides ? Math.max(...ends, from + 0.1) : 5;
			const w1 = 0.85 + p.m1 * 0.1 + BUMPER;
			const w2 = 0.85 + p.m2 * 0.1 + BUMPER;
			const room = W - 0.6 - w1 - w2;
			const X = (m: number) => -W / 2 + 0.3 + w1 + ((m - from) / (to - from)) * room;
			one.put(X(s.collides ? at(p.v1, s.u1, t) : -3), p.m1, after ? s.u1 : p.v1);
			two.put(X(s.collides ? at(p.v2, s.u2, t) : 3), p.m2, after ? s.u2 : p.v2);
		}
	};
};
