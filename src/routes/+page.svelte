<script lang="ts">
	import { resolve } from '$app/paths';
	import { GOAL, progress } from '#lib/progress.svelte.ts';
	import { topicBy, topics } from '#lib/topics/index.ts';
	import Scene from '#lib/ui/Scene.svelte';
	import Tex from '#lib/ui/Tex.svelte';

	const next = $derived(topicBy(progress.last ?? '') ?? topics[0]);
	// Fotos de cada escena con fondo transparente. Las genera scripts/fotos.mjs.
	const photos = import.meta.glob<string>('../lib/assets/temas/*.webp', {
		eager: true,
		import: 'default'
	});
	const photo = (slug: string) => photos[`../lib/assets/temas/${slug}.webp`];
</script>

<svelte:head><title>Inercia Física 1</title></svelte:head>

<section class="hero">
	<Scene
		name="portada"
		label="Péndulo de Newton: jala una bola y suéltala"
		inset={(wide) =>
			wide
				? { top: 70, right: 20, bottom: 40, left: Math.min(innerWidth * 0.42, 620) }
				: { top: 300, right: 4, bottom: 24, left: 4 }}
	/>
	<div class="intro">
		<h1>La física se entiende cuando la mueves</h1>
		<p>Experimentos en 3D y problemas de Física 1 que cambian cada vez. Jala una bola y empieza.</p>
		<a class="button main" href={resolve('/[tema]', { tema: next.slug })}>
			{progress.last ? 'Seguir con' : 'Empezar por'}
			{next.title.toLowerCase()}
		</a>
	</div>
</section>

<ol>
	{#each topics as topic (topic.slug)}
		<li>
			<a href={resolve('/[tema]', { tema: topic.slug })}>
				<img src={photo(topic.slug)} alt="" width="1000" height="640" loading="lazy" />
				<h2>{topic.title}</h2>
				<p>{topic.lead}</p>
				<div>
					<Tex tex={topic.key} />
					<span>{progress.of(topic.slug)} de {GOAL}</span>
				</div>
			</a>
		</li>
	{/each}
</ol>

<style>
	.hero {
		position: relative;
		height: 100svh;
		min-height: 620px;
		max-height: 1000px;
		overflow: hidden;
		background: linear-gradient(var(--sky-top), var(--sky-mid) 48%, var(--bg));
	}
	.intro {
		position: absolute;
		top: 50%;
		left: max(36px, calc(50vw - 640px));
		width: min(40vw, 560px);
		translate: 0 -50%;
		pointer-events: none;
	}
	.intro p {
		margin-block: 20px 28px;
		max-width: 40ch;
		font-size: 19px;
	}
	.intro a {
		min-height: 52px;
		padding-inline: 26px;
		font-size: 17px;
		pointer-events: auto;
	}
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
		gap: 20px;
		width: min(1280px, 100% - 32px);
		margin: 0 auto;
		padding: 24px 0 72px;
		list-style: none;
	}
	li a {
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 0 24px 22px;
		border-radius: 28px;
		background: linear-gradient(var(--sky-mid), var(--solid) 62%);
		box-shadow: var(--shade);
		text-decoration: none;
		transition: translate 0.25s;
	}
	img {
		display: block;
		width: calc(100% + 32px);
		height: auto;
		margin: 8px -16px 4px;
		transition: scale 0.35s;
	}
	li a:hover {
		translate: 0 -6px;
	}
	li a:hover img {
		scale: 1.05;
	}
	li p {
		margin: 6px 0 16px;
		color: var(--soft);
	}
	li div {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin-top: auto;
	}
	li span {
		color: var(--soft);
		font-size: 14px;
	}
	@media (max-width: 959px) {
		.hero {
			height: max(94svh, 640px);
		}
		.intro {
			top: 76px;
			left: 20px;
			width: calc(100% - 40px);
			translate: none;
		}
		.intro p {
			margin-block: 12px 18px;
			font-size: 17px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		li a,
		img {
			transition: none;
		}
	}
</style>
