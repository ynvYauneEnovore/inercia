<script lang="ts">
	import { onMount } from 'svelte';
	import { Narrator, RATES } from '../narrator.svelte';
	import type { Topic } from '../topics/types';
	import Tex from './Tex.svelte';

	let { topic }: { topic: Topic } = $props();

	const narrator = new Narrator();
	const script = $derived(topic.ideas.map((idea) => idea.say));
	let items = $state<HTMLElement[]>([]);

	onMount(() => narrator.load());

	// Lleva a la vista la idea que se está explicando.
	$effect(() => {
		items[narrator.part]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	});
</script>

{#if narrator.state === 'silent'}
	<p class="silent">
		No encontré una voz en español en este navegador. Prueba con Chrome, Edge o Safari, o instala
		una en los ajustes de voz de tu equipo.
	</p>
{:else}
	<div class="voice">
		{#if narrator.state === 'speaking'}
			<button class="main" onclick={() => narrator.stop()}>Detener</button>
		{:else}
			<button class="main" onclick={() => narrator.play(script)}>Escuchar todo</button>
		{/if}
		<select
			aria-label="Velocidad de la voz"
			bind:value={narrator.rate}
			onchange={() => narrator.save()}
		>
			{#each RATES as { value, name } (value)}<option {value}>{name}</option>{/each}
		</select>
		{#if narrator.voices.length > 1}
			<select
				class="who"
				aria-label="Voz"
				bind:value={
					() => narrator.chosen || narrator.voices[0].voiceURI, (uri) => (narrator.chosen = uri)
				}
				onchange={() => narrator.save()}
			>
				{#each narrator.voices as v (v.voiceURI)}
					<option value={v.voiceURI}>{v.name} ({v.lang})</option>
				{/each}
			</select>
		{/if}
	</div>
{/if}

{#each topic.ideas as idea, i (idea.text)}
	{const on = $derived(narrator.part === i)}
	<div class={['idea', { on }]} bind:this={items[i]}>
		<Tex tex={idea.tex} block />
		<p>{idea.text}</p>
		{#if on}
			<p class="caption">{narrator.caption}</p>
		{:else if narrator.state !== 'silent'}
			<button aria-label="Escuchar la idea {i + 1}" onclick={() => narrator.play(script, i, true)}>
				Escuchar
			</button>
		{/if}
	</div>
{/each}
<p class="limits">{topic.limits}</p>

<style>
	.voice {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 14px;
	}
	select {
		height: 44px;
		padding: 0 10px;
		border: 1px solid var(--line);
		border-radius: 14px;
		background: var(--solid);
		color: inherit;
		font: 550 15px var(--font);
	}
	.who {
		flex: 1 1 100%;
		min-width: 0;
	}
	.silent {
		margin-bottom: 14px;
		color: var(--soft);
		font-size: 15px;
	}
	.idea {
		margin-inline: -12px;
		padding: 16px 12px;
		border-top: 1px solid var(--line);
		border-radius: 0;
		transition: background 0.2s;
	}
	.idea.on {
		border-radius: 16px;
		background: color-mix(in srgb, var(--accent) 12%, transparent);
	}
	.idea p {
		margin-top: 6px;
	}
	.idea button {
		min-height: 36px;
		margin-top: 10px;
		padding: 0 14px;
		font-size: 14px;
	}
	.idea .caption {
		margin-top: 12px;
		font-size: 17px;
		font-weight: 600;
	}
	.limits {
		margin-top: 12px;
		color: var(--soft);
		font-size: 14px;
	}
</style>
