<script lang="ts">
	import { add, direction, norm, polar, type Vec } from '../physics';
	import Arrow from '../ui/Arrow.svelte';
	import type { SimProps } from './types';

	let { p, w, h, set }: SimProps = $props();

	const a = $derived(polar(p.a, p.alpha));
	const b = $derived(polar(p.b, p.beta));
	const s = $derived(add(a, b));
	const LIMIT = 10;
	const view = $derived.by(() => {
		const xs = [0, a.x, b.x, s.x];
		const ys = [0, a.y, b.y, s.y];
		return {
			left: Math.min(-3, ...xs),
			right: Math.max(3, ...xs),
			low: Math.min(-2, ...ys),
			high: Math.max(3, ...ys)
		};
	});
	// Mientras se arrastra, la escala queda quieta para que la punta siga al dedo.
	let held = $state<typeof view | null>(null);
	const box = $derived(held ?? view);
	const k = $derived(
		Math.min((w - 90) / (box.right - box.left), (h - 80) / (box.high - box.low), 34)
	);
	const ox = $derived(w / 2 - ((box.left + box.right) / 2) * k);
	const oy = $derived(h / 2 + ((box.low + box.high) / 2) * k);
	const X = $derived((v: Vec) => ox + v.x * k);
	const Y = $derived((v: Vec) => oy - v.y * k);

	const grid = $derived({
		x: Array.from({ length: Math.ceil((2 * w) / k) }, (_, i) => i - Math.floor((ox + w / 2) / k)),
		y: Array.from({ length: Math.ceil(h / k) + 1 }, (_, i) => i - Math.floor((h - oy) / k))
	});

	let svg = $state<SVGGElement>();
	let dragging = $state<'a' | 'b' | null>(null);

	function grab(event: PointerEvent, which: 'a' | 'b') {
		held = view;
		dragging = which;
		(event.currentTarget as Element).setPointerCapture(event.pointerId);
	}

	function move(event: PointerEvent) {
		const root = svg?.ownerSVGElement;
		if (!dragging || !root) return;
		const rect = root.getBoundingClientRect();
		const v = {
			x: ((event.clientX - rect.left) * (w / rect.width) - ox) / k,
			y: (oy - (event.clientY - rect.top) * (h / rect.height)) / k
		};
		set(dragging, Math.min(LIMIT, Math.round(norm(v) * 10) / 10));
		set(dragging === 'a' ? 'alpha' : 'beta', Math.round(direction(v)) % 360);
	}

	function drop() {
		dragging = null;
		held = null;
	}
</script>

<g bind:this={svg}>
	{#each grid.x as i (i)}
		<line class={['grid', { axis: i === 0 }]} x1={ox + i * k} x2={ox + i * k} y1="0" y2={h} />
	{/each}
	{#each grid.y as i (i)}
		<line class={['grid', { axis: i === 0 }]} x1={-w} x2={w * 2} y1={oy - i * k} y2={oy - i * k} />
	{/each}
	<text x={w - 12} y={oy - 8} text-anchor="end">x</text>
	<text x={ox + 8} y="18">y</text>

	<line class="copy" x1={X(a)} y1={Y(a)} x2={X(s)} y2={Y(s)} />
	<line class="copy" x1={X(b)} y1={Y(b)} x2={X(s)} y2={Y(s)} />
	<Arrow x={ox} y={oy} dx={a.x * k} dy={-a.y * k} />
	<Arrow x={ox} y={oy} dx={b.x * k} dy={-b.y * k} />
	<Arrow x={ox} y={oy} dx={s.x * k} dy={-s.y * k} color="var(--force)" label="R" />

	{#each [{ id: 'a' as const, v: a, name: 'A' }, { id: 'b' as const, v: b, name: 'B' }] as item (item.id)}
		<!-- Con teclado se mueven los deslizadores de abajo. -->
		<g
			class="handle"
			role="presentation"
			onpointerdown={(e) => grab(e, item.id)}
			onpointermove={move}
			onpointerup={drop}
			onpointercancel={drop}
		>
			<circle cx={X(item.v)} cy={Y(item.v)} r="26" fill="transparent" />
			<circle class="knob" cx={X(item.v)} cy={Y(item.v)} r="14" />
			<text x={X(item.v)} y={Y(item.v) + 5} text-anchor="middle">{item.name}</text>
		</g>
	{/each}
</g>

<style>
	.grid {
		stroke: var(--stage-line);
		stroke-width: 1;
		opacity: 0.35;
	}
	.axis {
		stroke: var(--stage-ink);
		stroke-width: 2;
		opacity: 1;
	}
	.copy {
		stroke: var(--stage-ink);
		stroke-width: 2;
		stroke-dasharray: 6 5;
	}
	.handle {
		cursor: grab;
		touch-action: none;
	}
	.handle:active {
		cursor: grabbing;
	}
	.knob {
		fill: var(--solid);
		stroke: var(--stage-ink);
		stroke-width: 3;
	}
	.handle text {
		fill: var(--ink);
		user-select: none;
	}
</style>
