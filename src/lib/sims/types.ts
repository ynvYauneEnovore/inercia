import type { Params } from '../topics/types';

export interface SimProps {
	p: Params;
	t: number;
	/** Tamaño del dibujo en píxeles. */
	w: number;
	h: number;
	set: (key: string, value: number) => void;
}
