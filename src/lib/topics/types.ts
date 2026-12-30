export type Params = Record<string, number>;

export interface Control {
	key: string;
	label: string;
	unit: string;
	min: number;
	max: number;
	step: number;
	initial: number;
}

export interface Readout {
	label: string;
	value: number;
	unit: string;
}

/** Un resultado equivocado que delata un error conocido. */
export interface Trap {
	value: number;
	why: string;
}

export interface Question {
	label: string;
	unit: string;
	value: number;
	/** Las direcciones se comparan módulo 360°. */
	angle?: boolean;
	traps?: Trap[];
}

export interface Step {
	text: string;
	tex: string;
}

export interface Problem {
	statement: string;
	questions: Question[];
	steps: Step[];
	/** Los mismos datos, para verlos en la escena. Falta si la escena no los puede mostrar. */
	setup?: Params;
}

export interface Idea extends Step {
	/** La explicación hablada: sin símbolos, con las fórmulas como se dicen. */
	say: string;
}

export interface Topic {
	slug: string;
	title: string;
	lead: string;
	/** La fórmula que resume el tema. */
	key: string;
	controls: Control[];
	/** Segundos de animación; 0 si no hay movimiento que mostrar. */
	duration: (p: Params) => number;
	readouts: (p: Params, t: number) => Readout[];
	/** Lo que hay que notar con estos valores. */
	note: (p: Params) => string;
	ideas: Idea[];
	/** Qué deja fuera el modelo. */
	limits: string;
	templates: { name: string; make: (r: Random) => Problem }[];
}

/** Azar con semilla: la misma semilla da el mismo problema. */
export class Random {
	#state: number;

	constructor(seed: number) {
		this.#state = seed >>> 0;
	}

	next(): number {
		this.#state = (this.#state + 0x6d2b79f5) >>> 0;
		let z = this.#state;
		z = Math.imul(z ^ (z >>> 15), z | 1);
		z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
		return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
	}

	/** Un valor entre min y max, ambos incluidos, de `step` en `step`. */
	pick(min: number, max: number, step = 1): number {
		const count = Math.round((max - min) / step) + 1;
		return Number((min + Math.floor(this.next() * count) * step).toFixed(6));
	}
}
