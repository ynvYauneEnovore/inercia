import { Group, type Material } from 'three';
import type { Kit } from '../kit';

export const WHEEL = 0.2;

export function car(kit: Kit, paint: Material) {
	const group = new Group();
	const body = kit.box(1.7, 0.34, 0.82, paint, 0.14);
	body.position.y = 0.38;
	const nose = kit.box(0.7, 0.16, 0.74, paint, 0.07);
	nose.position.set(0.42, 0.55, 0);
	const cabin = kit.box(0.86, 0.36, 0.68, kit.slate, 0.13);
	cabin.position.set(-0.16, 0.66, 0);
	const roof = kit.box(0.66, 0.08, 0.62, paint, 0.035);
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
