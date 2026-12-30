<script lang="ts">
	import { resolve } from '$app/paths';
	import { projectile } from '#lib/physics.ts';
	import { GOAL, progress } from '#lib/progress.svelte.ts';
	import { topicBy, topics } from '#lib/topics/index.ts';
	import Arrow from '#lib/ui/Arrow.svelte';
	import Tex from '#lib/ui/Tex.svelte';

	const next = $derived(topicBy(progress.last ?? '') ?? topics[0]);

	// Una foto con destellos de un tiro real: 21 m/s a 62°, un destello cada 0,25 s.
	const shot = projectile(21, 62, 0);
	const K = 19;
	const flashes = Array.from({ length: Math.floor(shot.flight / 0.25) + 1 }, (_, i) => {
		const q = shot.at(i * 0.25);
		return { i, x: 40 + q.x * K, y: 372 - q.y * K, vx: q.vx, vy: q.vy };
	});
</script>

<svelte:head><title>Inercia Física 1</title></svelte:head>

<section class="hero">
	<div class="wrap">
		<div class="intro">
			<h1>Física 1 para mover y resolver</h1>
			<p>
				Cambia los datos, mira qué pasa y practica con problemas que nunca se repiten igual. Si te
				equivocas, te dice en qué.
			</p>
			<a class="button main" href={resolve('/[tema]', { tema: next.slug })}>
				{progress.last ? 'Seguir con' : 'Empezar por'}
				{next.title.toLowerCase()}
			</a>
		</div>
		<svg viewBox="0 0 820 400" role="img" aria-label="Trayectoria de una pelota con su velocidad">
			<rect x="-3000" y="386" width="6820" height="14" fill="var(--stage-ink)" />
			{#each flashes as q (q.i)}
				{#if q.i % 3 === 1}
					<Arrow x={q.x} y={q.y} dx={q.vx * 4.2} dy={-q.vy * 4.2} color="var(--motion)" />
				{/if}
				<circle cx={q.x} cy={q.y} r="13" fill="var(--stage-ink)" />
			{/each}
		</svg>
	</div>
</section>

<div class="wrap">
	<ol>
		{#each topics as topic (topic.slug)}
			<li>
				<a href={resolve('/[tema]', { tema: topic.slug })}>
					<h2>{topic.title}</h2>
					<p>{topic.lead}</p>
					<span class="key"><Tex tex={topic.key} /></span>
					<span class="done">{progress.of(topic.slug)} de {GOAL}</span>
				</a>
			</li>
		{/each}
	</ol>
</div>

<style>
	.hero {
		background: var(--stage);
		color: var(--stage-ink);
		overflow: clip;
	}
	.hero .wrap {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
		align-items: end;
		gap: 32px;
	}
	.intro {
		padding-block: 48px;
		align-self: center;
	}
	.intro p {
		margin-block: 16px 24px;
		font-size: 18px;
	}
	.intro .button {
		border-color: var(--stage-ink);
		background: var(--stage-ink);
		color: var(--stage);
	}
	svg {
		display: block;
		width: 100%;
		padding-top: 24px;
		overflow: visible;
	}
	ol {
		padding: 0;
		list-style: none;
	}
	li {
		border-bottom: 1px solid var(--line);
	}
	li a {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(0, 4fr) minmax(0, 4fr) auto;
		align-items: center;
		gap: 6px 24px;
		padding-block: 20px;
		text-decoration: none;
	}
	li a:hover h2 {
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 5px;
	}
	li p,
	.done {
		color: var(--soft);
	}
	.done {
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 800px) {
		.hero .wrap {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
		}
		.intro {
			padding-block: 32px 0;
		}
		li a {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		li p,
		.key {
			grid-column: 1 / -1;
		}
		.done {
			grid-area: 1 / 2;
		}
	}
</style>
