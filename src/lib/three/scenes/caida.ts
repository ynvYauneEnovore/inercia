import { Box3, Vector3 } from 'three';
import { niceStep, num, ticks } from '../../numbers';
import { fall } from '../../physics';
import { mark } from '../kit';
import type { Make } from './types';

const R = 0.22;
const BALL = 0.3;
const POST = 2.35;
const TALL = 4.6;

export const caida: Make = (kit) => {
	const slab = kit.slab(6.4, 3);
	const tower = kit.box(1.7, 1, 1.7, kit.sky, 0.05);
	const post = kit.cylinder(0.035, 1, kit.chrome);
	const levels = Array.from({ length: 12 }, () => {
		const bar = kit.box(0.24, 0.025, 0.05, kit.ink, 0.01);
		const text = mark('tick');
		text.position.set(0.42, 0, 0);
		bar.add(text);
		return { bar, text };
	});
	const flashes = kit.dots(40, 0.1, kit.sky);
	const ball = kit.ball(R, kit.coral);
	const v = kit.arrow(kit.cobalt, 'v');
	const g = kit.arrow(kit.ink, 'g', 0.045);
	const top = mark('value');

	return {
		objects: [slab, tower, post, ...levels.map((l) => l.bar), flashes, ball, v, g, top],
		box: new Box3(new Vector3(-3.2, -0.3, -1.5), new Vector3(3.2, TALL + 0.9, 1.5)),
		view: new Vector3(-0.32, 0.2, 1),
		update(p, t) {
			const s = fall(p.v0, p.h, p.g);
			const k = TALL / Math.max(s.top, 5);
			const Y = (y: number) => Math.max(y, 0) * k + R;
			tower.visible = p.h * k > 0.02;
			tower.scale.y = Math.max(p.h * k, 0.02);
			tower.position.set(-0.95, (p.h * k) / 2, 0);

			post.scale.y = TALL + R + 0.2;
			post.position.set(POST, post.scale.y / 2, 0);
			const heights = ticks(0, TALL / k, 7);
			levels.forEach(({ bar, text }, i) => {
				bar.visible = text.visible = i < heights.length;
				if (!bar.visible) return;
				bar.position.set(POST, Y(heights[i]), 0);
				text.write(`${num(heights[i])} m`);
			});

			// Fotos a intervalos iguales, en otra columna para que no las tape la pelota:
			// las de subida a la izquierda y las de bajada a la derecha.
			const gap = niceStep(Math.max(s.flight, 0.1), 14);
			flashes.put(
				Array.from({ length: Math.floor(t / gap + 1e-6) + 1 }, (_, i) => {
					const q = s.at(i * gap);
					return { x: q.v > 0 ? 1.35 : 1.75, y: Y(q.y) };
				})
			);
			const now = s.at(t);
			const here = new Vector3(BALL, Y(now.y), 0);
			ball.position.copy(here);
			v.set(here, new Vector3(0, now.v * 0.045, 0));
			g.set(new Vector3(BALL + 0.55, here.y, 0), new Vector3(0, -Math.max(p.g * 0.07, 0.3), 0));
			top.visible = p.v0 > 1;
			top.position.set(BALL, Y(s.top) + 0.5, 0);
			top.write(`${num(s.top)} m`);
		}
	};
};
