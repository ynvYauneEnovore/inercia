<script lang="ts">
	import '@fontsource-variable/archivo';
	import 'katex/dist/katex.min.css';
	import '../app.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount, type Snippet } from 'svelte';
	import { GOAL, progress } from '#lib/progress.svelte.ts';
	import { topics } from '#lib/topics/index.ts';

	let { children }: { children: Snippet } = $props();

	let nav = $state<HTMLElement>();

	onMount(() => progress.load());

	// En el teléfono la lista no entra completa: deja a la vista el tema abierto.
	$effect(() => {
		const slug = page.params.tema;
		const link = slug && nav?.querySelector<HTMLElement>('[aria-current]');
		if (nav && link) nav.scrollLeft = link.offsetLeft - nav.offsetLeft - 24;
	});
</script>

<header>
	<div class="wrap">
		<a class="name" href={resolve('/')}>Inercia</a>
		<nav aria-label="Temas" bind:this={nav}>
			{#each topics as topic (topic.slug)}
				<a
					href={resolve('/[tema]', { tema: topic.slug })}
					aria-current={page.params.tema === topic.slug ? 'page' : undefined}
				>
					{topic.title}{progress.of(topic.slug) >= GOAL ? ' ✓' : ''}
				</a>
			{/each}
		</nav>
	</div>
</header>
<main>{@render children()}</main>

<style>
	header .wrap {
		display: flex;
		align-items: center;
		gap: 24px;
	}
	.name {
		flex: none;
		padding-block: 14px;
		font-size: 20px;
		font-weight: 850;
		letter-spacing: -0.02em;
		text-decoration: none;
	}
	nav {
		display: flex;
		gap: 20px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	nav a {
		flex: none;
		padding: 14px 0 10px;
		border-bottom: 4px solid transparent;
		font-size: 15px;
		font-weight: 550;
		text-decoration: none;
	}
	nav a:hover {
		border-color: var(--line);
	}
	nav a[aria-current] {
		border-color: var(--ink);
		font-weight: 700;
	}
	nav a:focus-visible {
		outline-offset: -3px;
	}
	main {
		padding-bottom: 64px;
	}
</style>
