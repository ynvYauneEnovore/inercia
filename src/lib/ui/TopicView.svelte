<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { num } from '../numbers';
	import { Player } from '../player.svelte';
	import { progress } from '../progress.svelte';
	import { initialParams } from '../topics';
	import type { Params, Topic } from '../topics/types';
	import Dock from './Dock.svelte';
	import Graphs from './Graphs.svelte';
	import Momentum from './Momentum.svelte';
	import Practice from './Practice.svelte';
	import Range from './Range.svelte';
	import Scene from './Scene.svelte';
	import Tex from './Tex.svelte';

	let { topic }: { topic: Topic } = $props();

	const tabs = ['Explorar', 'Practicar', 'Teoría'] as const;
	let tab = $state<(typeof tabs)[number]>('Explorar');
	let params = $state<Params>(untrack(() => initialParams(topic)));
	const duration = $derived(topic.duration(params));
	const player = new Player(() => duration);
	const t = $derived(Math.min(player.t, duration));

	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	onMount(() => {
		progress.visit(topic.slug);
		// Espera a que la cámara termine de acercarse.
		const start = setTimeout(() => !calm() && player.restart(), 1100);
		return () => {
			clearTimeout(start);
			player.pause();
		};
	});

	function set(key: string, value: number) {
		params[key] = value;
	}

	function show(setup: Params) {
		params = { ...setup };
		scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
		if (!calm()) player.restart();
	}
</script>

<div class="lab">
	<div class="view">
		<Scene
			name={topic.slug}
			label={topic.lead}
			{params}
			{t}
			{set}
			inset={(wide) =>
				wide
					? { top: 150, right: 440, bottom: 170, left: 20 }
					: { top: 108, right: 10, bottom: 14, left: 10 }}
		/>
		<header>
			<h1>{topic.title}</h1>
			<p>{topic.lead}</p>
		</header>
	</div>

	<div class="dock">
		<Dock
			{player}
			{duration}
			{t}
			readouts={topic.readouts(params, t)}
			timed={topic.slug !== 'vectores'}
		/>
	</div>

	<section class="glass panel" aria-label="Panel del tema">
		<div class="tabs">
			{#each tabs as name (name)}
				<button aria-pressed={tab === name} onclick={() => (tab = name)}>{name}</button>
			{/each}
		</div>
		<div class="body">
			{#if tab === 'Explorar'}
				{#each topic.controls as c (c.key)}
					<div class="control">
						<label for="control-{c.key}">{c.label}</label>
						<b>{num(params[c.key], 4)} {c.unit}</b>
						<Range
							id="control-{c.key}"
							value={params[c.key]}
							min={c.min}
							max={c.max}
							step={c.step}
							oninput={(value: number) => set(c.key, value)}
						/>
					</div>
				{/each}
				<p class="note">{topic.note(params)}</p>
				<Graphs slug={topic.slug} p={params} {t} end={duration} />
				{#if topic.slug === 'choques'}<Momentum p={params} {t} />{/if}
			{:else if tab === 'Practicar'}
				<Practice {topic} onload={show} />
			{:else}
				{#each topic.ideas as idea (idea.text)}
					<div class="idea">
						<Tex tex={idea.tex} block />
						<p>{idea.text}</p>
					</div>
				{/each}
				<p class="limits">{topic.limits}</p>
			{/if}
		</div>
	</section>
</div>

<style>
	.lab {
		position: relative;
		height: 100svh;
		min-height: 660px;
		overflow: hidden;
		background: var(--sky);
	}
	.view {
		position: absolute;
		inset: 0;
	}
	header {
		position: absolute;
		top: 92px;
		left: 36px;
		max-width: calc(100% - 520px);
		pointer-events: none;
	}
	header p {
		margin-top: 10px;
		font-size: 18px;
	}
	.dock {
		position: absolute;
		right: 456px;
		bottom: 20px;
		left: 20px;
		max-width: 860px;
		margin-inline: auto;
	}
	.panel {
		position: absolute;
		top: 84px;
		right: 20px;
		display: flex;
		max-height: calc(100% - 104px);
		flex-direction: column;
		width: 416px;
	}
	.tabs {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 4px;
		margin: 14px 14px 0;
		padding: 4px;
		border-radius: 99px;
		background: var(--line);
	}
	.tabs button {
		min-height: 40px;
		padding: 0 8px;
		border: 0;
		background: transparent;
	}
	.tabs [aria-pressed='true'] {
		background: var(--solid);
		box-shadow: 0 2px 10px -3px #0b163866;
	}
	.body {
		flex: 1;
		overflow-y: auto;
		padding: 20px 22px 24px;
		scrollbar-width: thin;
	}
	.control {
		display: grid;
		grid-template-columns: 1fr auto;
		margin-bottom: 12px;
	}
	.control :global(input) {
		grid-column: 1 / -1;
	}
	b {
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}
	.note {
		margin-block: 8px 20px;
		padding-top: 16px;
		border-top: 1px solid var(--line);
	}
	.idea + .idea {
		margin-top: 18px;
		padding-top: 18px;
		border-top: 1px solid var(--line);
	}
	.idea p {
		margin-top: 6px;
	}
	.limits {
		margin-top: 24px;
		color: var(--soft);
		font-size: 14px;
	}

	@media (max-width: 959px) {
		.lab {
			height: auto;
			min-height: 0;
			overflow: visible;
			padding-bottom: 24px;
		}
		.view {
			position: relative;
			height: max(46svh, 350px);
		}
		header {
			top: 70px;
			left: 16px;
			max-width: calc(100% - 32px);
		}
		header h1 {
			font-size: 30px;
		}
		header p {
			margin-top: 4px;
			font-size: 15px;
			line-height: 1.35;
		}
		.dock,
		.panel {
			position: relative;
			inset: auto;
			width: auto;
			margin: 0 12px 12px;
		}
		.dock {
			max-width: none;
		}
		.body {
			overflow: visible;
		}
	}
</style>
