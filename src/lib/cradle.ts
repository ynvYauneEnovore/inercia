import { G } from './physics';

/**
 * Péndulo de Newton: bolas iguales que chocan sin perder velocidad. Dos masas iguales en un choque
 * elástico intercambian velocidades, y de esa sola regla sale que la última bola salte.
 */
export class Cradle {
	angles: number[];
	speeds: number[];
	/** Bola que alguien sostiene; arrastra a las que tiene del lado de afuera. */
	held: number | null = null;

	constructor(
		readonly count = 5,
		readonly length = 1,
		/** Fracción de velocidad que se pierde por segundo. */
		readonly drag = 0.012
	) {
		this.angles = Array.from({ length: count }, () => 0);
		this.speeds = Array.from({ length: count }, () => 0);
	}

	pull(index: number, angle: number) {
		this.held = index;
		for (let i = 0; i < this.count; i++) {
			const outside = angle < 0 ? i <= index : i >= index;
			this.angles[i] = outside ? angle : 0;
			this.speeds[i] = 0;
		}
	}

	release() {
		this.held = null;
	}

	step(seconds: number) {
		if (this.held !== null) return;
		const n = Math.max(1, Math.ceil(seconds / 0.001));
		const dt = seconds / n;
		const keep = Math.exp(-this.drag * dt);
		for (let s = 0; s < n; s++) {
			for (let i = 0; i < this.count; i++) {
				this.speeds[i] =
					(this.speeds[i] - (G / this.length) * Math.sin(this.angles[i]) * dt) * keep;
				this.angles[i] += this.speeds[i] * dt;
			}
			// El impulso cruza toda la fila en un instante: hace falta una pasada por bola.
			for (let pass = 1; pass < this.count; pass++)
				for (let i = 0; i + 1 < this.count; i++) {
					if (this.angles[i] < this.angles[i + 1]) continue;
					if (this.speeds[i] > this.speeds[i + 1])
						[this.speeds[i], this.speeds[i + 1]] = [this.speeds[i + 1], this.speeds[i]];
					const middle = (this.angles[i] + this.angles[i + 1]) / 2;
					this.angles[i] = this.angles[i + 1] = middle;
				}
		}
	}

	/** Energía por unidad de masa. */
	get energy() {
		return this.angles.reduce(
			(sum, angle, i) =>
				sum + 0.5 * (this.speeds[i] * this.length) ** 2 + G * this.length * (1 - Math.cos(angle)),
			0
		);
	}
}
