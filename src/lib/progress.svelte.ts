import { recall, remember } from './storage';

const KEY = 'inercia-progress';
/** Problemas resueltos sin ver la solución para dar un tema por dominado. */
export const GOAL = 5;

class Progress {
	solved = $state<Record<string, number>>({});
	last = $state<string | null>(null);

	#loaded = false;

	/**
	 * Se llama al montar: el HTML prerenderizado no conoce el avance. Una página se monta antes
	 * que su layout, así que también se llama antes de guardar para no pisar lo guardado.
	 */
	load() {
		if (this.#loaded) return;
		this.#loaded = true;
		const saved = recall<{ solved?: Record<string, number>; last?: string }>(KEY, {});
		this.solved = saved.solved ?? {};
		this.last = saved.last ?? null;
	}

	of(slug: string) {
		return Math.min(this.solved[slug] ?? 0, GOAL);
	}

	win(slug: string) {
		this.load();
		this.solved[slug] = (this.solved[slug] ?? 0) + 1;
		this.#save();
	}

	visit(slug: string) {
		this.load();
		this.last = slug;
		this.#save();
	}

	#save() {
		remember(KEY, { solved: this.solved, last: this.last });
	}
}

export const progress = new Progress();
