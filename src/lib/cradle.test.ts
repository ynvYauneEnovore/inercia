import { describe, expect, it } from 'vitest';
import { Cradle } from './cradle';

/** Deja correr hasta que el lado derecho llega a su punto más alto. */
function swing(pulled: number) {
	const cradle = new Cradle(5, 1, 0);
	cradle.pull(pulled - 1, -0.6);
	cradle.release();
	const start = cradle.energy;
	let best = [...cradle.angles];
	for (let t = 0; t < 1.3; t += 0.01) {
		cradle.step(0.01);
		if (cradle.angles[4] > best[4]) best = [...cradle.angles];
	}
	return { best, start, end: cradle.energy };
}

describe('péndulo de Newton', () => {
	it.each([1, 2])('si entran %d, salen las mismas del otro lado', (pulled) => {
		const { best } = swing(pulled);
		best.forEach((angle, i) => {
			if (i >= 5 - pulled) expect(angle).toBeCloseTo(0.6, 1);
			else expect(Math.abs(angle)).toBeLessThan(0.06);
		});
	});

	it('sin roce conserva la energía', () => {
		const { start, end } = swing(1);
		expect(Math.abs(end - start) / start).toBeLessThan(0.02);
	});
});
