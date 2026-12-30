<script lang="ts">
	import { num, ticks } from '../numbers';
	import { position, velocity } from '../physics';
	import { DURATION } from '../topics/mrua';
	import Arrow from '../ui/Arrow.svelte';
	import Graph from './Graph.svelte';
	import type { SimProps } from './types';

	let { p, t, w, h }: SimProps = $props();

	const x = $derived((s: number) => position(p.v0, p.a, s));
	const v = $derived((s: number) => velocity(p.v0, p.a, s));
	const turn = $derived(p.a ? -p.v0 / p.a : -1);
	const reach = $derived([0, x(DURATION), turn > 0 && turn < DURATION ? x(turn) : 0]);
	const from = $derived(Math.min(...reach));
	const to = $derived(Math.max(...reach, from + 10));
	const X = $derived((m: number) => 60 + ((m - from) / (to - from)) * (w - 120));
	const road = 104;
	const car = $derived(X(x(t)));
	const stacked = $derived(w < 620);
	const gw = $derived(stacked ? w - 76 : (w - 150) / 2);
	const gh = $derived(stacked ? (h - 310) / 2 : h - 230);
</script>

<rect x={-w} y={road} width={w * 3} height="4" fill="var(--stage-ink)" />
{#each ticks(from, to, w < 620 ? 5 : 10) as m (m)}
	<line x1={X(m)} x2={X(m)} y1={road} y2={road + 12} stroke="var(--stage-ink)" stroke-width="2" />
	<text x={X(m)} y={road + 29} text-anchor="middle">{num(m)}{m === 0 ? ' m' : ''}</text>
{/each}

<g transform="translate({car} {road})">
	<path d="M-34-10V-24L-20-27-10-42H12L23-27 34-24V-10Z" fill="var(--stage-ink)" />
	<path d="M-13-28-6-38H0V-28ZM4-28V-38H10L17-28Z" fill="var(--stage)" />
	<circle cx="-19" cy="-9" r="9" class="wheel" />
	<circle cx="19" cy="-9" r="9" class="wheel" />
</g>
<Arrow x={car} y={road - 58} dx={v(t) * 5} dy={0} color="var(--motion)" label="v" />
<Arrow x={car} y={road - 82} dx={p.a * 14} dy={0} color="var(--force)" label="a" />

<Graph x={56} y={184} w={gw} h={gh} f={x} end={DURATION} {t} label="Posición x (m)" slope={v(t)} />
<Graph
	x={stacked ? 56 : 56 + gw + 74}
	y={stacked ? 184 + gh + 72 : 184}
	w={gw}
	h={gh}
	f={v}
	end={DURATION}
	{t}
	label="Velocidad v (m/s)"
	area
/>

<style>
	.wheel {
		fill: var(--stage-ink);
		stroke: var(--stage);
		stroke-width: 3;
	}
</style>
