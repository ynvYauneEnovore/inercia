<script lang="ts">
	import '@fontsource-variable/onest';
	import 'katex/dist/katex.min.css';
	import '../app.css';
	import logo from '#lib/assets/logo.svg';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount, type Snippet } from 'svelte';
	import { GOAL, progress } from '#lib/progress.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';
	import { unitOf, units } from '#lib/topics/index.ts';

	let { children }: { children: Snippet } = $props();

	const unit = $derived(unitOf(page.params.tema ?? ''));
	let nav = $state<HTMLElement>();

	onMount(() => {
		progress.load();
		return theme.watch();
	});

	// En el teléfono la lista no entra completa: deja a la vista el tema abierto.
	$effect(() => {
		const slug = page.params.tema;
		const link = slug && nav?.querySelector<HTMLElement>('[aria-current]');
		if (nav && link) nav.scrollLeft = link.offsetLeft - nav.offsetLeft - 24;
	});
</script>

<header>
	<a class="name" href={resolve('/')}>
		<img src={logo} alt="" width="34" height="34" />Inercia
	</a>
	<nav class="glass" aria-label={unit?.title ?? 'Unidades'} bind:this={nav}>
		{#if !unit}
			{#each units as { slug, title } (slug)}
				<a href="{resolve('/')}#{slug}">{title}</a>
			{/each}
		{/if}
		{#each unit?.topics ?? [] as topic (topic.slug)}
			<a
				href={resolve('/[tema]', { tema: topic.slug })}
				aria-current={page.params.tema === topic.slug ? 'page' : undefined}
			>
				{topic.title}{progress.of(topic.slug) >= GOAL ? ' ✓' : ''}
			</a>
		{/each}
	</nav>
	<button
		class="glass"
		aria-label={theme.dark ? 'Pasar a modo día' : 'Pasar a modo noche'}
		onclick={() => theme.toggle()}
	>
		<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
			<path
				d={theme.dark
					? 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1'
					: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z'}
			/>
		</svg>
	</button>
</header>
<main>{@render children()}</main>

<style>
	header {
		position: absolute;
		z-index: 2;
		top: 16px;
		right: 20px;
		left: 28px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	.name {
		display: flex;
		flex: none;
		align-items: center;
		gap: 10px;
		font-size: 20px;
		font-weight: 700;
		letter-spacing: -0.03em;
		text-decoration: none;
	}
	nav {
		display: flex;
		gap: 2px;
		overflow-x: auto;
		padding: 4px;
		border-radius: 99px;
		scrollbar-width: none;
	}
	nav a {
		flex: none;
		padding: 9px 15px;
		border-radius: 99px;
		font-size: 14px;
		font-weight: 550;
		text-decoration: none;
	}
	nav a:hover {
		background: var(--line);
	}
	nav a[aria-current] {
		background: var(--ink);
		color: var(--bg);
	}
	nav a:focus-visible {
		outline-offset: -3px;
	}
	button {
		flex: none;
		width: 46px;
		height: 46px;
		padding: 0;
		border-radius: 50%;
	}
	path {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	@media (max-width: 959px) {
		header {
			top: 10px;
			right: 12px;
			left: 14px;
			gap: 10px;
		}
		.name {
			font-size: 0;
			gap: 0;
		}
	}
</style>
