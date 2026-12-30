/** Reloj de un simulador: avanza en segundos reales, o a un cuarto en cámara lenta. */
export class Player {
	t = $state(0);
	playing = $state(false);
	slow = $state(false);
	#frame = 0;
	#duration: () => number;

	constructor(duration: () => number) {
		this.#duration = duration;
		// Sin animación automática abre a medio recorrido, con el movimiento a la vista.
		this.t = duration() * 0.35;
	}

	/** Reproduce desde el principio. */
	restart() {
		this.pause();
		this.t = 0;
		this.toggle();
	}

	toggle() {
		if (this.playing) return this.pause();
		if (this.#duration() <= 0) return;
		if (this.t >= this.#duration() - 0.001) this.t = 0;
		this.playing = true;
		let last = performance.now();
		const tick = (now: number) => {
			this.t = Math.min(this.t + ((now - last) / 1000) * (this.slow ? 0.25 : 1), this.#duration());
			last = now;
			if (this.t >= this.#duration()) this.playing = false;
			else this.#frame = requestAnimationFrame(tick);
		};
		this.#frame = requestAnimationFrame(tick);
	}

	pause() {
		cancelAnimationFrame(this.#frame);
		this.playing = false;
	}

	seek(t: number) {
		this.pause();
		this.t = t;
	}
}
