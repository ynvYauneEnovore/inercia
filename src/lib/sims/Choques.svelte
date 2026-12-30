<script lang="ts">
	import { num } from '../numbers';
	import { collision } from '../physics';
	import { IMPACT } from '../topics/choques';
	import Arrow from '../ui/Arrow.svelte';
	import type { SimProps } from './types';

	let { p, t, w, h }: SimProps = $props();

	const s = $derived(collision(p.m1, p.m2, p.v1, p.v2, p.e));
	const size = $derived((m: number) => 44 + m * (w < 620 ? 3.5 : 9));
	/** Posición de la cara de contacto de cada carrito, con x = 0 donde chocan. */
	const place = $derived(
		(v: number, u: number, time: number) => (time < IMPACT ? v : u) * (time - IMPACT)
	);
	const w1 = $derived(size(p.m1));
	const w2 = $derived(size(p.m2));
	const idle = $derived(!s.collides);
	const ends = $derived(
		[0, 2 * IMPACT].flatMap((time) => [place(p.v1, s.u1, time), place(p.v2, s.u2, time)])
	);
	const from = $derived(idle ? -5 : Math.min(...ends));
	const to = $derived(idle ? 5 : Math.max(...ends, from + 0.1));
	const k = $derived((w - w1 - w2 - 40) / (to - from));
	const X = $derived((m: number) => 20 + w1 + (m - from) * k);
	const x1 = $derived(X(idle ? -3 : place(p.v1, s.u1, t)));
	const x2 = $derived(X(idle ? 3 : place(p.v2, s.u2, t)));
	const after = $derived(s.collides && t >= IMPACT);
	const v1 = $derived(after ? s.u1 : p.v1);
	const v2 = $derived(after ? s.u2 : p.v2);
	const road = $derived(Math.round(h * 0.5));

	// Las flechas de momento van punta con cola: donde termina p₂ está el total.
	const p1 = $derived(p.m1 * v1);
	const p2 = $derived(p.m2 * v2);
	const points = $derived([0, p.m1 * p.v1, s.momentum, p.m1 * s.u1]);
	const low = $derived(Math.min(...points));
	const high = $derived(Math.max(...points, low + 1));
	const q = $derived((w - 70) / (high - low));
	const P = $derived((value: number) => 4 + (value - low) * q);
	const row = $derived(road + 66);
</script>

<rect x={-w} y={road} width={w * 3} height="6" fill="var(--stage-ink)" />
{#each [{ x: x1 - w1 / 2, w: w1, m: p.m1, v: v1, n: '₁' }, { x: x2 + w2 / 2, w: w2, m: p.m2, v: v2, n: '₂' }] as cart (cart.n)}
	{const tall = $derived(30 + cart.m * (w < 620 ? 3 : 5))}
	<g transform="translate({cart.x} {road})">
		<rect
			x={-cart.w / 2}
			y={-tall - 10}
			width={cart.w}
			height={tall}
			class={['cart', { second: cart.n === '₂' }]}
		/>
		<circle cx={-cart.w / 4} cy="-7" r="7" class="wheel" />
		<circle cx={cart.w / 4} cy="-7" r="7" class="wheel" />
		<text y={-tall / 2 - 5} text-anchor="middle" class={{ light: cart.n === '₁' }}>
			{num(cart.m)} kg
		</text>
		<Arrow
			x={0}
			y={-tall - 28}
			dx={cart.v * (w < 620 ? 6 : 16)}
			dy={0}
			color="var(--motion)"
			label="v{cart.n}"
		/>
	</g>
{/each}

<text x="0" y={row - 14}>{after ? 'Momento después del choque' : 'Momento antes del choque'}</text>
<line x1={P(0)} x2={P(0)} y1={row} y2={row + 92} class="zero" />
<line x1={P(s.momentum)} x2={P(s.momentum)} y1={row} y2={row + 92} class="zero" />
<Arrow x={P(0)} y={row + 14} dx={p1 * q} dy={0} label="p₁" />
<Arrow x={P(p1)} y={row + 42} dx={p2 * q} dy={0} label="p₂" />
<Arrow x={P(0)} y={row + 74} dx={s.momentum * q} dy={0} color="var(--force)" label="Total" />

<style>
	.cart {
		fill: var(--stage-ink);
		stroke: var(--stage-ink);
		stroke-width: 4;
	}
	.second {
		fill: var(--solid);
	}
	.light {
		fill: var(--stage);
	}
	.wheel {
		fill: var(--stage-ink);
		stroke: var(--stage);
		stroke-width: 2;
	}
	.zero {
		stroke: var(--stage-ink);
		stroke-width: 1.5;
		stroke-dasharray: 4 5;
	}
	text {
		pointer-events: none;
	}
</style>
