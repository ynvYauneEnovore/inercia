import { describe, expect, it } from 'vitest';
import {
	add,
	collision,
	direction,
	fall,
	G,
	incline,
	meeting,
	norm,
	polar,
	projectile,
	rad,
	ramp,
	spin
} from './physics';

/** Integra paso a paso, sin usar las fórmulas que se quieren comprobar. */
function fly(v0: number, angle: number, h: number) {
	const dt = 1e-5;
	let x = 0;
	let y = h;
	let vy = v0 * Math.sin(rad(angle));
	const vx = v0 * Math.cos(rad(angle));
	let t = 0;
	let top = h;
	do {
		vy -= G * dt;
		x += vx * dt;
		y += vy * dt;
		t += dt;
		top = Math.max(top, y);
	} while (y > 0);
	return { x, t, top };
}

describe('física', () => {
	it('suma vectores y ubica el cuadrante', () => {
		expect(norm(add(polar(3, 0), polar(4, 90)))).toBeCloseTo(5);
		expect(direction({ x: -1, y: 1 })).toBeCloseTo(135);
		expect(direction({ x: 0, y: -1 })).toBeCloseTo(270);
	});

	it.each([
		[20, 45, 0],
		[24, 52, 6],
		[15, 0, 40]
	])('tiro a %d m/s, %d°, desde %d m coincide con la integración', (v0, angle, h) => {
		const s = projectile(v0, angle, h);
		const n = fly(v0, angle, h);
		expect(s.range).toBeCloseTo(n.x, 2);
		expect(s.flight).toBeCloseTo(n.t, 2);
		expect(s.top).toBeCloseTo(n.top, 2);
	});

	it('el bloque aguanta hasta tan θ = μs', () => {
		expect(incline(5, 26, 0.5, 0.3)).toMatchObject({ slides: false, a: 0 });
		const s = incline(5, 27, 0.5, 0.3);
		expect(s.slides).toBe(true);
		expect(s.a).toBeCloseTo(G * (Math.sin(rad(27)) - 0.3 * Math.cos(rad(27))));
	});

	it('la energía total no cambia y el bloque frena en h/μ', () => {
		const s = ramp(4, 3, 0.4);
		for (let i = 0; i <= 20; i++) {
			const now = s.at((s.duration * i) / 20);
			expect(now.potential + now.kinetic + now.heat).toBeCloseTo(4 * G * 3);
			expect(now.potential).toBeCloseTo(4 * G * now.y);
		}
		const end = s.at(s.duration);
		expect(end.v).toBeCloseTo(0);
		expect(end.x - s.base).toBeCloseTo(7.5);
	});

	it.each([0, 0.5, 1])('choque con e = %d: conserva el momento y cumple la restitución', (e) => {
		const s = collision(6, 3, 4, -2, e);
		expect(6 * s.u1 + 3 * s.u2).toBeCloseTo(s.momentum);
		expect(s.u2 - s.u1).toBeCloseTo(e * 6);
		expect(s.lost).toBeCloseTo(0.5 * (18 / 9) * (1 - e * e) * 36);
	});

	it('los autos coinciden en el encuentro', () => {
		const { t, x } = meeting(20, -12, 200);
		expect(t).toBeCloseTo(6.25);
		expect(200 - 12 * t).toBeCloseTo(x);
		expect(meeting(10, 10, 50).meets).toBe(false);
	});

	it.each([
		[0, 45, G],
		[12, 40, G],
		[-8, 30, 1.62]
	])('caída con v₀ = %d desde %d m y g = %d coincide con la integración', (v0, h, g) => {
		const s = fall(v0, h, g);
		const dt = 1e-5;
		let [y, v, t, top] = [h, v0, 0, h];
		while (y > 0) {
			v -= g * dt;
			y += v * dt;
			t += dt;
			top = Math.max(top, y);
		}
		expect(s.flight).toBeCloseTo(t, 2);
		expect(s.impact).toBeCloseTo(-v, 2);
		expect(s.top).toBeCloseTo(top, 2);
	});

	it('un giro que frena termina en reposo y con la mitad del ángulo', () => {
		const s = spin(6, -1.5, 2);
		expect(s.duration).toBeCloseTo(4);
		expect(s.at(4).w).toBeCloseTo(0);
		expect(s.at(4).angle).toBeCloseTo(12);
		expect(s.at(0).ac).toBeCloseTo(72);
	});
});
