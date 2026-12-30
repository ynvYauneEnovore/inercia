<script lang="ts">
	import { brief } from '../numbers';
	import type { Player } from '../player.svelte';
	import type { Readout } from '../topics/types';
	import Range from './Range.svelte';

	interface Props {
		player: Player;
		duration: number;
		t: number;
		readouts: Readout[];
		/** Los vectores no tienen reloj. */
		timed: boolean;
	}
	let { player, duration, t, readouts, timed }: Props = $props();
</script>

<div class="glass dock">
	<dl>
		{#each readouts as item (item.label)}
			<div>
				<dt>{item.label}</dt>
				<dd>{brief(item.value)}<small>{item.unit}</small></dd>
			</div>
		{/each}
	</dl>
	{#if timed}
		<div class="time">
			<button
				class="main play"
				disabled={duration <= 0}
				aria-label={player.playing ? 'Pausar' : 'Reproducir'}
				onclick={() => player.toggle()}
			>
				<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
					<path d={player.playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 4.5v15l12-7.5z'} />
				</svg>
			</button>
			<Range
				label="Instante"
				value={t}
				min={0}
				max={duration || 1}
				step="any"
				disabled={duration <= 0}
				oninput={(value: number) => player.seek(value)}
			/>
			<button aria-pressed={player.slow} onclick={() => (player.slow = !player.slow)}>Lento</button>
		</div>
	{/if}
</div>

<style>
	.dock {
		padding: 16px 20px;
	}
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
		gap: 10px 16px;
		margin: 0;
	}
	dt {
		color: var(--soft);
		font-size: 13px;
		white-space: nowrap;
	}
	dd {
		margin: 0;
		font-size: 25px;
		font-weight: 650;
		line-height: 1.2;
		letter-spacing: -0.02em;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	small {
		margin-left: 4px;
		color: var(--soft);
		font-size: 14px;
		font-weight: 550;
		letter-spacing: 0;
	}
	.time {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-top: 12px;
	}
	.play {
		flex: none;
		width: 48px;
		height: 48px;
		padding: 0;
	}
	.play path {
		fill: currentColor;
	}
	[aria-pressed='true'] {
		background: var(--ink);
		color: var(--bg);
	}
</style>
