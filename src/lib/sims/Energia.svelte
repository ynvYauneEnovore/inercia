<script lang="ts">
	import { num, ticks } from '../numbers';
	import { rad, ramp, RAMP_ANGLE } from '../physics';
	import Arrow from '../ui/Arrow.svelte';
	import type { SimProps } from './types';

	let { p, t, w, h }: SimProps = $props();

	const s = $derived(ramp(p.m, p.h, p.mu));
	const now = $derived(s.at(t));
	const ground = $derived(h - 42);
	const left = 60;
	const k = $derived(Math.min((w - left - 50) / (s.base + s.stop), (ground - 150) / p.h));
	const X = $derived((m: number) => left + m * k);
	const Y = $derived((m: number) => ground - m * k);
	const SIZE = 32;
	const tilt = $derived(now.onRamp ? RAMP_ANGLE : 0);
	const bar = $derived(w);
	const parts = $derived([
		{ name: 'Potencial', value: now.potential, fill: 'var(--stage-ink)', ink: 'var(--stage)' },
		{ name: 'Cinética', value: now.kinetic, fill: 'var(--motion)', ink: 'var(--solid)' },
		{ name: 'Disipada', value: now.heat, fill: 'var(--force)', ink: 'var(--solid)' }
	]);
	const starts = $derived(
		parts.map((_, i) => parts.slice(0, i).reduce((sum, part) => sum + part.value, 0) / s.energy)
	);
</script>

<text x="0" y="26">Energía total: {num(s.energy)} J</text>
{#each parts as part, i (part.name)}
	{const size = $derived((part.value / s.energy) * bar)}
	<rect x={starts[i] * bar} y="38" width={Math.max(0, size)} height="40" fill={part.fill} />
	{#if size > 84}
		<text x={starts[i] * bar + 12} y="63" style:fill={part.ink}>{part.name}</text>
	{/if}
{/each}

<rect x={-w} y={ground} width={w * 3} height={h - ground} fill="var(--stage-ink)" />
<polygon points="{-w},{ground} {-w},{Y(p.h)} {left},{Y(p.h)} {X(s.base)},{ground}" class="hill" />
<text x="0" y={(Y(p.h) + ground) / 2 + 5}>{num(p.h)} m</text>
{#each Array.from({ length: Math.floor((w - X(s.base)) / 12) }, (_, i) => i) as i (i)}
	<line
		x1={X(s.base) + i * 12}
		x2={X(s.base) + i * 12 + 7}
		y1={ground}
		y2={ground - 5}
		class="rough"
	/>
{/each}
{#each ticks(0, (w - X(s.base) - 24) / k, w < 620 ? 4 : 8) as m (m)}
	<text class="tick" x={X(s.base + m)} y={ground + 25} text-anchor="middle">
		{num(m)}{m ? '' : ' m'}
	</text>
{/each}
<line x1={X(s.base + s.stop)} x2={X(s.base + s.stop)} y1={ground} y2={ground - 58} class="stop" />
<text x={X(s.base + s.stop)} y={ground - 66} text-anchor="middle">Se detiene</text>

<g transform="translate({X(now.x)} {Y(now.y)}) rotate({tilt})">
	<rect x={-SIZE / 2} y={-SIZE} width={SIZE} height={SIZE} class="box" />
</g>
<Arrow
	x={X(now.x) + (SIZE / 2) * Math.sin(rad(tilt))}
	y={Y(now.y) - (SIZE / 2) * Math.cos(rad(tilt))}
	dx={now.v * (w < 620 ? 5 : 9) * Math.cos(rad(tilt))}
	dy={now.v * (w < 620 ? 5 : 9) * Math.sin(rad(tilt))}
	color="var(--motion)"
	label="v"
/>

<style>
	.hill {
		fill: color-mix(in srgb, var(--stage-ink) 16%, var(--stage));
		stroke: var(--stage-ink);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.rough {
		stroke: var(--force);
		stroke-width: 2;
	}
	.tick {
		fill: var(--stage);
	}
	.stop {
		stroke: var(--stage-ink);
		stroke-width: 2;
		stroke-dasharray: 4 5;
	}
	.box {
		fill: var(--solid);
		stroke: var(--stage-ink);
		stroke-width: 4;
	}
</style>
