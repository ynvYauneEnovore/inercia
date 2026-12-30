<script lang="ts">
	interface Props {
		x: number;
		y: number;
		/** Desplazamiento en píxeles, con y hacia abajo. */
		dx: number;
		dy: number;
		color?: string;
		label?: string;
		thin?: boolean;
	}
	let { x, y, dx, dy, color = 'var(--stage-ink)', label = '', thin = false }: Props = $props();

	const length = $derived(Math.hypot(dx, dy));
	const ux = $derived(length ? dx / length : 0);
	const uy = $derived(length ? dy / length : 0);
	const head = $derived(Math.min(thin ? 9 : 13, length));
	const tipX = $derived(x + dx);
	const tipY = $derived(y + dy);
</script>

{#if length > 2}
	<g style:color>
		<line
			x1={x}
			y1={y}
			x2={tipX - ux * head * 0.8}
			y2={tipY - uy * head * 0.8}
			stroke="currentColor"
			stroke-width={thin ? 2 : 4}
			stroke-dasharray={thin ? '5 4' : undefined}
		/>
		<polygon
			points="{tipX},{tipY} {tipX - ux * head - uy * head * 0.5},{tipY -
				uy * head +
				ux * head * 0.5} {tipX - ux * head + uy * head * 0.5},{tipY - uy * head - ux * head * 0.5}"
			fill="currentColor"
		/>
		{#if label}
			<text
				x={tipX + ux * 12}
				y={tipY + uy * 14 + 5}
				text-anchor={ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle'}
			>
				{label}
			</text>
		{/if}
	</g>
{/if}

<style>
	text {
		fill: currentColor;
		font-weight: 750;
		paint-order: stroke;
		stroke: var(--stage);
		stroke-width: 4px;
		stroke-linejoin: round;
	}
</style>
