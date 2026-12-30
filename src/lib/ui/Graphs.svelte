<script lang="ts">
	import { fall, position, velocity } from '../physics';
	import type { Params } from '../topics/types';
	import Graph from './Graph.svelte';

	interface Curve {
		label: string;
		f: (t: number) => number;
		other?: (t: number) => number;
		area?: boolean;
		slope?: (t: number) => number;
	}
	let { slug, p, t, end }: { slug: string; p: Params; t: number; end: number } = $props();

	const curves = $derived.by((): Curve[] => {
		if (slug === 'mru')
			return [
				{
					label: 'Posición x (m): A rojo, B azul',
					f: (s) => p.va * s,
					other: (s) => p.d + p.vb * s
				}
			];
		if (slug === 'mrua') {
			const v = (s: number) => velocity(p.v0, p.a, s);
			return [
				{ label: 'Posición x (m)', f: (s) => position(p.v0, p.a, s), slope: v },
				{ label: 'Velocidad v (m/s)', f: v, area: true }
			];
		}
		if (slug === 'caida-libre' && end > 0.01) {
			const { at } = fall(p.v0, p.h, p.g);
			return [
				{ label: 'Altura y (m)', f: (s) => at(s).y, slope: (s) => at(s).v },
				{ label: 'Velocidad v (m/s)', f: (s) => at(s).v, area: true }
			];
		}
		return [];
	});
</script>

{#if curves.length}
	<svg viewBox="0 0 360 {curves.length * 168 - 6}" width="100%" role="img" aria-label="Gráficas">
		{#each curves as { label, f, other, area, slope }, i (label)}
			<Graph
				x={42}
				y={26 + i * 168}
				w={310}
				h={110}
				{f}
				{other}
				{end}
				{t}
				{label}
				{area}
				slope={slope?.(t)}
			/>
		{/each}
	</svg>
{/if}

<style>
	svg {
		display: block;
		overflow: visible;
	}
</style>
