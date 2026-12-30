<script lang="ts">
	import { num } from '../numbers';
	import { incline, rad } from '../physics';
	import { RUN } from '../topics/plano';
	import Arrow from '../ui/Arrow.svelte';
	import type { SimProps } from './types';

	let { p, t, w, h }: SimProps = $props();

	const s = $derived(incline(p.m, p.angle, p.muS, p.muK));
	const c = $derived(Math.cos(rad(p.angle)));
	const n = $derived(Math.sin(rad(p.angle)));
	const base = $derived(h - 46);
	const long = $derived(Math.min((w - 90) / c, (h - 150) / Math.max(n, 0.01), 620));
	const right = $derived(w / 2 + (long * c) / 2);
	const left = $derived(right - long * c);
	const top = $derived(base - long * n);
	const SIZE = 54;
	/** Centro de la caja: avanza por la rampa y se separa media caja de ella. */
	const along = $derived(SIZE * 0.8 + ((0.5 * s.a * t * t) / RUN) * (long - SIZE * 1.6));
	const cx = $derived(left + along * c + (SIZE / 2) * n);
	const cy = $derived(top + along * n - (SIZE / 2) * c);
	const f = $derived((w < 620 ? 100 : 130) / s.weight);
	const arc = 58;
</script>

<rect x={-w} y={base} width={w * 3} height={h - base} fill="var(--stage-ink)" />
<polygon points="{left},{base} {right},{base} {left},{top}" class="wedge" />
{#if p.angle > 0}
	<path
		d="M{right - arc},{base}A{arc},{arc} 0 0 1 {right - arc * c},{base - arc * n}"
		class="arc"
	/>
	<text x={right - arc - 10} y={base - 9} text-anchor="end">{num(p.angle)}°</text>
{/if}

<g transform="translate({cx} {cy}) rotate({p.angle})">
	<rect x={-SIZE / 2} y={-SIZE / 2} width={SIZE} height={SIZE} class="box" />
</g>
<Arrow x={cx} y={cy} dx={s.pull * f * c} dy={s.pull * f * n} color="var(--force)" thin />
<Arrow x={cx} y={cy} dx={-s.normal * f * n} dy={s.normal * f * c} color="var(--force)" thin />
<Arrow x={cx} y={cy} dx={0} dy={s.weight * f} color="var(--force)" label="mg" />
<Arrow x={cx} y={cy} dx={s.normal * f * n} dy={-s.normal * f * c} color="var(--force)" label="N" />
<Arrow
	x={cx - (SIZE / 2) * n}
	y={cy + (SIZE / 2) * c}
	dx={-s.friction * f * c}
	dy={-s.friction * f * n}
	color="var(--force)"
	label="f"
/>
<text x={w - 14} y="28" text-anchor="end">{s.slides ? 'Desliza' : 'En reposo'}</text>

<style>
	.wedge {
		fill: color-mix(in srgb, var(--stage-ink) 16%, var(--stage));
		stroke: var(--stage-ink);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.arc {
		fill: none;
		stroke: var(--stage-ink);
		stroke-width: 2;
	}
	.box {
		fill: var(--solid);
		stroke: var(--stage-ink);
		stroke-width: 4;
	}
</style>
