import type { Component } from 'svelte';
import type { SimProps } from './types';
import Vectores from './Vectores.svelte';

/** El dibujo de cada tema y su alto según el ancho disponible. */
export const sims: Record<string, { view: Component<SimProps>; height: (w: number) => number }> = {
	vectores: { view: Vectores, height: (w) => (w < 620 ? 340 : 440) }
};
