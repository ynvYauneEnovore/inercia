import type { Component } from 'svelte';
import Choques from './Choques.svelte';
import Energia from './Energia.svelte';
import Mrua from './Mrua.svelte';
import Plano from './Plano.svelte';
import Tiro from './Tiro.svelte';
import type { SimProps } from './types';
import Vectores from './Vectores.svelte';

/** El dibujo de cada tema y su alto según el ancho disponible. */
export const sims: Record<string, { view: Component<SimProps>; height: (w: number) => number }> = {
	vectores: { view: Vectores, height: (w) => (w < 620 ? 340 : 440) },
	mrua: { view: Mrua, height: (w) => (w < 620 ? 570 : 440) },
	'tiro-parabolico': { view: Tiro, height: (w) => (w < 620 ? 340 : 440) },
	'plano-inclinado': { view: Plano, height: (w) => (w < 620 ? 360 : 440) },
	energia: { view: Energia, height: (w) => (w < 620 ? 340 : 420) },
	choques: { view: Choques, height: (w) => (w < 620 ? 350 : 380) }
};
