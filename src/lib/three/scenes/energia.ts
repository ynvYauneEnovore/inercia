import { Box3, BufferGeometry, CylinderGeometry, Group, Vector3 } from 'three';
import { num, ticks } from '../../numbers';
import { rad, ramp, RAMP_ANGLE } from '../../physics';
import { mark, prism, remake, Ruler } from '../kit';
import type { Make } from './types';

const W = 12;
const X0 = -4.6;
const SIZE = 0.62;
const TUBE = 2.7;

export const energia: Make = (kit) => {
	const slab = kit.slab(W, 4.6);
	const hill = kit.mesh(new BufferGeometry(), kit.sky);
	hill.position.z = 0.7;
	const reshape = remake(hill, (base, high) =>
		prism(
			[
				[-W / 2 + 0.25, 0],
				[X0 + base, 0],
				[X0, high],
				[-W / 2 + 0.25, high]
			],
			1.5
		)
	);
	const rough = kit.box(1, 0.05, 1.3, kit.slate, 0.02);
	const ruler = new Ruler(kit, 1.65);
	const block = kit.box(SIZE, SIZE, SIZE, kit.coral, 0.07);
	const v = kit.arrow(kit.cobalt, 'v');
	const stop = mark('value');

	// Tres tubos que se vacían y se llenan: lo que baja en uno sube en otro.
	const tubes = [
		{ name: 'U', x: 1.7, fill: kit.ink },
		{ name: 'K', x: 3.1, fill: kit.cobalt },
		{ name: 'Q', x: 4.5, fill: kit.coral }
	].map(({ name, x, fill }) => {
		const group = new Group();
		const glass = kit.mesh(new CylinderGeometry(0.42, 0.42, TUBE, 48), kit.glass, false);
		glass.position.y = TUBE / 2 + 0.1;
		const liquid = kit.mesh(new CylinderGeometry(0.34, 0.34, 1, 48).translate(0, 0.5, 0), fill);
		liquid.position.y = 0.12;
		const foot = kit.cylinder(0.5, 0.12, kit.chrome);
		foot.position.y = 0.06;
		const lid = kit.cylinder(0.46, 0.08, kit.chrome);
		lid.position.y = TUBE + 0.14;
		const label = mark('value', name);
		label.position.y = TUBE + 0.5;
		group.add(liquid, glass, foot, lid, label);
		group.position.set(x, 0, -1.45);
		return { group, liquid };
	});

	return {
		objects: [slab, hill, rough, ruler, block, v, stop, ...tubes.map((tube) => tube.group)],
		box: new Box3(new Vector3(-W / 2, -0.3, -2.3), new Vector3(W / 2, 4, 2.3)),
		view: new Vector3(-0.22, 0.36, 1),
		update(p, t) {
			const s = ramp(p.m, p.h, p.mu);
			const now = s.at(t);
			const k = Math.min((W / 2 - 0.9 - X0) / (s.base + s.stop), 3 / p.h);
			const foot = X0 + s.base * k;
			reshape(s.base * k, p.h * k);
			const end = W / 2 - 0.25;
			rough.scale.x = end - foot;
			rough.position.set((end + foot) / 2, 0.01, 0.7);
			ruler.put(
				ticks(0, (end - foot) / k, 6).map((m) => ({ x: foot + m * k, text: `${num(m)} m` }))
			);
			const tilt = now.onRamp ? rad(RAMP_ANGLE) : 0;
			const out = new Vector3(Math.sin(tilt), Math.cos(tilt), 0);
			block.position.set(X0 + now.x * k, now.y * k + (now.onRamp ? 0 : 0.035), 0.7);
			block.position.addScaledVector(out, SIZE / 2);
			block.rotation.z = -tilt;
			const speed = now.v * 0.17;
			v.set(
				block.position.clone().setZ(1.3),
				new Vector3(speed * Math.cos(tilt), -speed * Math.sin(tilt), 0)
			);
			stop.position.set(X0 + (s.base + s.stop) * k, 0.95, 0.7);
			stop.write(`Para a ${num(s.stop)} m`);
			[now.potential, now.kinetic, now.heat].forEach((value, i) => {
				const level = value / s.energy;
				tubes[i].liquid.visible = level > 0.004;
				tubes[i].liquid.scale.y = Math.max(level * (TUBE - 0.12), 0.001);
			});
		}
	};
};
