import { Box3, CatmullRomCurve3, Group, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { niceStep, num, ticks } from '../../numbers';
import { G, projectile } from '../../physics';
import { mark, remake, Ruler } from '../kit';
import type { Make } from './types';

const W = 12;
const X0 = -4.7;
const R = 0.24;

export const tiro: Make = (kit) => {
	const slab = kit.slab(W, 3);
	const tower = kit.box(1.2, 1, 1.5, kit.sky, 0.05);
	const ruler = new Ruler(kit, 1);

	const barrel = new Group();
	const tube = kit.cylinder(0.27, 1, kit.slate, 0.2);
	tube.position.y = -0.5;
	const breech = kit.ball(0.29, kit.slate);
	breech.position.y = -1;
	const mouth = kit.mesh(new TorusGeometry(0.2, 0.05, 16, 40), kit.chrome);
	mouth.rotation.x = Math.PI / 2;
	barrel.add(tube, breech, mouth);
	const cannon = new Group();
	cannon.add(barrel);
	cannon.scale.setScalar(1.15);

	const path = kit.mesh(new TubeGeometry(), kit.cobalt, false);
	const repath = remake(path, (v0, angle, h, k) => {
		const s = projectile(v0, angle, h);
		const points = Array.from({ length: 41 }, (_, i) => {
			const q = s.at((s.flight * i) / 40);
			return new Vector3(X0 + q.x * k, Math.max(q.y, 0) * k + R, 0);
		});
		return new TubeGeometry(new CatmullRomCurve3(points), 120, 0.02, 8);
	});
	const flashes = kit.dots(60, 0.11, kit.sky);
	const ball = kit.ball(R, kit.coral);
	const v = kit.arrow(kit.cobalt, 'v');
	const vx = kit.arrow(kit.ink, 'vx', 0.028);
	const vy = kit.arrow(kit.ink, 'vy', 0.028);
	const top = mark('value');
	const land = mark('value');

	return {
		objects: [slab, tower, ruler, cannon, path, flashes, ball, v, vx, vy, top, land],
		box: new Box3(new Vector3(-W / 2, -0.3, -1.5), new Vector3(W / 2, 5.2, 1.5)),
		view: new Vector3(-0.28, 0.2, 1),
		update(p, t) {
			const s = projectile(p.v0, p.angle, p.h);
			const k = Math.min((W / 2 - 0.9 - X0) / Math.max(s.range, 4), 4.3 / Math.max(s.top, 3));
			const high = p.h * k;
			tower.visible = high > 0.02;
			tower.scale.y = Math.max(high, 0.02);
			tower.position.set(X0 - 0.5, high / 2, 0);
			cannon.position.set(X0, high + R, 0);
			barrel.rotation.z = ((p.angle - 90) * Math.PI) / 180;
			repath(p.v0, p.angle, p.h, k);
			ruler.put(
				ticks(0, (W / 2 - 0.4 - X0) / k, 8).map((m) => ({ x: X0 + m * k, text: `${num(m)} m` }))
			);
			const gap = niceStep(Math.max(s.flight, 0.1), 16);
			flashes.put(
				Array.from({ length: Math.floor(t / gap + 1e-6) + 1 }, (_, i) => {
					const q = s.at(i * gap);
					return { x: X0 + q.x * k, y: q.y * k + R };
				})
			);
			const now = s.at(t);
			const here = new Vector3(X0 + now.x * k, Math.max(now.y, 0) * k + R, 0);
			ball.position.copy(here);
			const scale = 0.055;
			v.set(here, new Vector3(now.vx * scale, now.vy * scale, 0));
			vx.set(here, new Vector3(now.vx * scale, 0, 0));
			vy.set(here, new Vector3(0, now.vy * scale, 0));
			// Cede el lugar a las flechas cuando la pelota pasa por ahí.
			top.visible = s.vy > 1 && Math.abs(now.vx * t - (s.vx * s.vy) / G) * k > 1.7;
			top.position.set(X0 + ((s.vx * s.vy) / G) * k, s.top * k + R + 0.42, 0);
			top.write(`${num(s.top)} m de alto`);
			land.position.set(X0 + s.range * k, 0.62, 0);
			land.write(`${num(s.range)} m`);
		}
	};
};
