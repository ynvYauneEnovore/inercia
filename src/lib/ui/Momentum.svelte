<script lang="ts">
	import { num } from '../numbers';
	import { collision } from '../physics';
	import { IMPACT } from '../topics/choques';
	import type { Params } from '../topics/types';

	let { p, t }: { p: Params; t: number } = $props();

	const s = $derived(collision(p.m1, p.m2, p.v1, p.v2, p.e));
	const after = $derived(s.collides && t >= IMPACT);
	const p1 = $derived(p.m1 * (after ? s.u1 : p.v1));
	// Los extremos salen del antes y el después, para que la escala no salte en el choque.
	const ends = $derived([0, p.m1 * p.v1, p.m1 * s.u1, s.momentum]);
	const low = $derived(Math.min(...ends));
	const span = $derived(Math.max(...ends, low + 1) - low);
	// Punta con cola: p₂ empieza donde termina p₁, y juntos llegan al total.
	const rows = $derived([
		{ name: 'p₁', from: 0, to: p1, color: 'var(--coral)' },
		{ name: 'p₂', from: p1, to: s.momentum, color: 'var(--soft)' },
		{ name: 'Total', from: 0, to: s.momentum, color: 'var(--accent)' }
	]);
	const X = $derived((value: number) => ((value - low) / span) * 100);
</script>

<h3>Momento {after ? 'después' : 'antes'} del choque</h3>
{#each rows as row (row.name)}
	{const back = $derived(row.to < row.from)}
	<div class="row">
		<span>{row.name}</span>
		<div class="track">
			<i
				class={{ back }}
				style:left="{X(Math.min(row.from, row.to))}%"
				style:width="{X(Math.max(row.from, row.to)) - X(Math.min(row.from, row.to))}%"
				style:background={row.color}
			></i>
		</div>
		<b>{num(row.to - row.from)}</b>
	</div>
{/each}

<style>
	h3 {
		margin-bottom: 10px;
		font-size: 15px;
		font-weight: 650;
	}
	.row {
		display: grid;
		grid-template-columns: 42px 1fr 48px;
		align-items: center;
		gap: 10px;
		min-height: 30px;
		font-size: 15px;
	}
	.track {
		position: relative;
		height: 16px;
	}
	i {
		position: absolute;
		inset-block: 0;
		clip-path: polygon(
			0 25%,
			calc(100% - 12px) 25%,
			calc(100% - 12px) 0,
			100% 50%,
			calc(100% - 12px) 100%,
			calc(100% - 12px) 75%,
			0 75%
		);
	}
	i.back {
		scale: -1 1;
	}
	b {
		font-weight: 650;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}
</style>
