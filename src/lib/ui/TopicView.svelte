<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { progress } from '../progress.svelte';
	import { initialParams } from '../topics';
	import type { Params, Topic } from '../topics/types';
	import Lab from './Lab.svelte';
	import Practice from './Practice.svelte';
	import Tex from './Tex.svelte';

	let { topic }: { topic: Topic } = $props();

	let params = $state<Params>(untrack(() => initialParams(topic)));
	let top = $state<HTMLElement>();

	onMount(() => progress.visit(topic.slug));

	function show(setup: Params) {
		params = { ...setup };
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		top?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
	}
</script>

<header class="wrap" bind:this={top}>
	<h1>{topic.title}</h1>
	<p>{topic.lead}</p>
</header>
<Lab {topic} bind:params />
<div class="wrap columns">
	<Practice {topic} onload={show} />
	<section>
		<h2>Lo esencial</h2>
		{#each topic.ideas as idea (idea.text)}
			<div class="idea">
				<p>{idea.text}</p>
				<Tex tex={idea.tex} block />
			</div>
		{/each}
		<p class="limits">{topic.limits}</p>
	</section>
</div>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 20px;
		padding-block: 20px;
	}
	header p {
		font-size: 18px;
		color: var(--soft);
	}
	.columns {
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		gap: 40px 64px;
		margin-top: 32px;
		padding-top: 32px;
		border-top: 1px solid var(--line);
	}
	.idea {
		margin-top: 16px;
	}
	.limits {
		margin-top: 20px;
		font-size: 15px;
		color: var(--soft);
	}
	@media (max-width: 900px) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
