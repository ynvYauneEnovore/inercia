<script lang="ts">
	import { num } from '../numbers';
	import { Player } from '../player.svelte';
	import { sims } from '../sims';
	import type { Params, Topic } from '../topics/types';

	let { topic, params = $bindable() }: { topic: Topic; params: Params } = $props();

	const duration = $derived(topic.duration(params));
	const player = new Player(() => duration);
	const t = $derived(Math.min(player.t, duration));
	const sim = $derived(sims[topic.slug]);
	let width = $state(1100);
	/** Antes de medirse vale 0, y ningún dibujo cabe en 0. */
	const w = $derived(Math.max(width, 280));
	const h = $derived(sim.height(w));

	function set(key: string, value: number) {
		params[key] = value;
	}

	$effect(() => () => player.pause());
</script>

<section class="stage" aria-label="Simulador">
	<div class="wrap">
		<div bind:clientWidth={width}>
			<svg viewBox="0 0 {w} {h}" width="100%" height={h} role="img" aria-label={topic.lead}>
				<sim.view p={params} {t} {w} {h} {set} />
			</svg>
		</div>
		{#if topic.slug !== 'vectores'}
			<div class="time">
				<button class="main" disabled={duration <= 0} onclick={() => player.toggle()}>
					{player.playing ? 'Pausar' : 'Reproducir'}
				</button>
				<input
					type="range"
					aria-label="Instante"
					min="0"
					max={duration || 1}
					step="any"
					value={t}
					disabled={duration <= 0}
					oninput={(e) => player.seek(e.currentTarget.valueAsNumber)}
				/>
				<label class="slow"><input type="checkbox" bind:checked={player.slow} /> Lento</label>
			</div>
		{/if}
		<dl>
			{#each topic.readouts(params, t) as item (item.label)}
				<div>
					<dt>{item.label}</dt>
					<dd>{num(item.value)} <small>{item.unit}</small></dd>
				</div>
			{/each}
		</dl>
	</div>
</section>

<div class="wrap under">
	<div class="controls">
		{#each topic.controls as c (c.key)}
			<label>
				<span>{c.label} <b>{num(params[c.key], 4)} {c.unit}</b></span>
				<input
					type="range"
					id="control-{c.key}"
					min={c.min}
					max={c.max}
					step={c.step}
					value={params[c.key]}
					oninput={(e) => set(c.key, e.currentTarget.valueAsNumber)}
				/>
			</label>
		{/each}
	</div>
	<p>{topic.note(params)}</p>
</div>

<style>
	.stage {
		--ink: var(--stage-ink);
		background: var(--stage);
		color: var(--stage-ink);
		padding-bottom: 20px;
		overflow: clip;
	}
	.stage .main {
		color: var(--stage);
		min-width: 128px;
	}
	.stage .main:disabled {
		opacity: 0.45;
		cursor: default;
	}
	svg {
		display: block;
		overflow: visible;
		/* El gesto lateral mueve los vectores; el vertical sigue desplazando la página. */
		touch-action: pan-y;
	}
	.time {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-top: 16px;
	}
	.time input[type='range'] {
		flex: 1;
	}
	.slow {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		font-weight: 600;
	}
	.slow input {
		width: 20px;
		height: 20px;
		accent-color: var(--stage-ink);
	}
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
		gap: 12px 24px;
		margin: 16px 0 0;
	}
	dt {
		font-size: 14px;
	}
	dd {
		margin: 0;
		font-size: 26px;
		font-weight: 750;
		line-height: 1.15;
		font-variant-numeric: tabular-nums;
	}
	small {
		font-size: 15px;
		font-weight: 550;
	}
	.under {
		padding-block: 20px 8px;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr));
		gap: 10px 32px;
	}
	.controls span {
		display: flex;
		justify-content: space-between;
		gap: 8px;
	}
	.under p {
		margin-top: 14px;
		max-width: 68ch;
		color: var(--soft);
	}
</style>
