<script lang="ts">
	import { num, ticks } from '../numbers';

	interface Props {
		x: number;
		y: number;
		w: number;
		h: number;
		f: (t: number) => number;
		end: number;
		t: number;
		label: string;
		/** Segunda curva, para comparar. */
		other?: (t: number) => number;
		/** Pinta el área entre la curva y el eje hasta t. */
		area?: boolean;
		/** Pendiente en t, para dibujar la tangente. */
		slope?: number;
	}
	let { x, y, w, h, f, end, t, label, other, area = false, slope }: Props = $props();

	const N = 60;
	const samples = $derived(Array.from({ length: N + 1 }, (_, i) => f((end * i) / N)));
	const others = $derived(
		other ? Array.from({ length: N + 1 }, (_, i) => other((end * i) / N)) : []
	);
	const low = $derived(Math.min(0, ...samples, ...others));
	const high = $derived(Math.max(0, ...samples, ...others, low + 1));
	const X = $derived((time: number) => x + (time / end) * w);
	const Y = $derived((value: number) => y + h - ((value - low) / (high - low)) * h);
	const line = (values: number[]) => values.map((v, i) => `${X((end * i) / N)},${Y(v)}`).join(' ');
	const shaded = $derived.by(() => {
		const points = Array.from({ length: N + 1 }, (_, i) => (t * i) / N);
		return `${X(0)},${Y(0)} ${points.map((s) => `${X(s)},${Y(f(s))}`).join(' ')} ${X(t)},${Y(0)}`;
	});
	const reach = $derived(end * 0.13);
</script>

{#each ticks(low, high, 4) as v (v)}
	<line class="grid" x1={x} x2={x + w} y1={Y(v)} y2={Y(v)} />
	<text class="tick" x={x - 7} y={Y(v) + 4} text-anchor="end">{num(v)}</text>
{/each}
{#if area}<polygon points={shaded} class="area" />{/if}
<line class="axis" x1={x} x2={x + w} y1={Y(0)} y2={Y(0)} />
<line class="axis" x1={x} x2={x} y1={y} y2={y + h} />
{#if other}
	<polyline points={line(others)} class="curve second" />
	<circle cx={X(t)} cy={Y(other(t))} r="6" class="now second" />
{/if}
<polyline points={line(samples)} class={['curve', { first: other }]} />
{#if slope !== undefined}
	<line
		class="tangent"
		x1={X(t - reach)}
		y1={Y(f(t) - slope * reach)}
		x2={X(t + reach)}
		y2={Y(f(t) + slope * reach)}
	/>
{/if}
<circle cx={X(t)} cy={Y(f(t))} r="6" class={['now', { first: other }]} />
<text {x} y={y - 12}>{label}</text>
<text class="tick" x={x + w} y={y + h + 18} text-anchor="end">{num(end)} s</text>

<style>
	text {
		font-size: 14px;
		font-weight: 600;
		fill: var(--ink);
	}
	.grid {
		stroke: var(--soft);
		opacity: 0.25;
	}
	.axis {
		stroke: var(--ink);
		stroke-width: 2;
	}
	.curve {
		fill: none;
		stroke: var(--ink);
		stroke-width: 3;
	}
	.area {
		fill: var(--accent);
		opacity: 0.28;
	}
	.tangent {
		stroke: var(--accent);
		stroke-width: 3;
	}
	.now {
		fill: var(--accent);
		stroke: var(--solid);
		stroke-width: 2;
	}
	.curve.first {
		stroke: var(--coral);
	}
	.curve.second {
		stroke: var(--accent);
	}
	.now.first {
		fill: var(--coral);
	}
	.tick {
		font-size: 13px;
		font-weight: 500;
	}
</style>
