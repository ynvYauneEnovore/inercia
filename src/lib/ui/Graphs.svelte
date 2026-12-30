<script lang="ts">
	import { position, velocity } from '../physics';
	import { DURATION } from '../topics/mrua';
	import type { Params } from '../topics/types';
	import Graph from './Graph.svelte';

	let { p, t }: { p: Params; t: number } = $props();
	const x = $derived((s: number) => position(p.v0, p.a, s));
	const v = $derived((s: number) => velocity(p.v0, p.a, s));
</script>

<svg viewBox="0 0 360 330" width="100%" role="img" aria-label="Gráficas de posición y velocidad">
	<Graph
		x={42}
		y={26}
		w={310}
		h={110}
		f={x}
		end={DURATION}
		{t}
		label="Posición x (m)"
		slope={v(t)}
	/>
	<Graph x={42} y={194} w={310} h={110} f={v} end={DURATION} {t} label="Velocidad v (m/s)" area />
</svg>

<style>
	svg {
		display: block;
		overflow: visible;
	}
</style>
