<script lang="ts">
	import { niceStep, num, ticks } from '../numbers';
	import { projectile } from '../physics';
	import Arrow from '../ui/Arrow.svelte';
	import type { SimProps } from './types';

	let { p, t, w, h }: SimProps = $props();

	const s = $derived(projectile(p.v0, p.angle, p.h));
	const left = 56;
	const ground = $derived(h - 40);
	const k = $derived(
		Math.min((w - left - 60) / Math.max(s.range, 4), (ground - 50) / Math.max(s.top, 3))
	);
	const X = $derived((m: number) => left + m * k);
	const Y = $derived((m: number) => ground - m * k);
	/** Como una foto con destellos: posiciones separadas por tiempos iguales. */
	const gap = $derived(niceStep(Math.max(s.flight, 0.1), 16));
	const flashes = $derived(
		Array.from({ length: Math.floor(s.flight / gap) + 1 }, (_, i) => ({ i, ...s.at(i * gap) }))
	);
	const path = $derived(
		Array.from({ length: 61 }, (_, i) => {
			const q = s.at((s.flight * i) / 60);
			return `${X(q.x)},${Y(q.y)}`;
		}).join(' ')
	);
	const now = $derived(s.at(t));
	const V = $derived(w < 620 ? 2.6 : 4.5);
</script>

<rect x={-w} y={ground} width={w * 3} height={h - ground} fill="var(--stage-ink)" />
{#if p.h > 0}<rect
		x={-w}
		y={Y(p.h)}
		width={w + left}
		height={p.h * k}
		fill="var(--stage-ink)"
	/>{/if}
{#each ticks(0, (w - left - 20) / k, w < 620 ? 5 : 10) as m (m)}
	<text class="tick" x={X(m)} y={ground + 24} text-anchor="middle">{num(m)}{m ? '' : ' m'}</text>
{/each}

<polyline points={path} class="path" />
{#each flashes as q (q.i)}
	<circle cx={X(q.x)} cy={Y(q.y)} r="7" class={['flash', { past: q.i * gap <= t }]} />
{/each}
{#if s.top > p.h + 0.5}
	{const xTop = $derived(X((s.vx * s.vy) / 9.81))}
	<line x1={xTop} x2={xTop} y1={Y(s.top) + 10} y2={ground} class="top" />
	<text x={xTop + 8} y={(Y(s.top) + ground) / 2}>{num(s.top)} m</text>
{/if}

<Arrow x={X(now.x)} y={Y(now.y)} dx={now.vx * V} dy={0} color="var(--motion)" thin label="vx" />
<Arrow x={X(now.x)} y={Y(now.y)} dx={0} dy={-now.vy * V} color="var(--motion)" thin label="vy" />
<Arrow x={X(now.x)} y={Y(now.y)} dx={now.vx * V} dy={-now.vy * V} color="var(--motion)" />
<circle cx={X(now.x)} cy={Y(now.y)} r="11" class="ball" />
<text x={w - 14} y="26" text-anchor="end">Un destello cada {num(gap)} s</text>

<style>
	.tick {
		fill: var(--stage);
	}
	.path {
		fill: none;
		stroke: var(--stage-line);
		stroke-width: 1.5;
	}
	.flash {
		fill: none;
		stroke: var(--stage-ink);
		stroke-width: 2;
		opacity: 0.55;
	}
	.past {
		fill: var(--stage-ink);
		opacity: 1;
	}
	.top {
		stroke: var(--stage-ink);
		stroke-width: 1.5;
		stroke-dasharray: 4 5;
	}
	.ball {
		fill: var(--solid);
		stroke: var(--stage-ink);
		stroke-width: 4;
	}
</style>
