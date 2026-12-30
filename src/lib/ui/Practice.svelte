<script lang="ts">
	import { onMount } from 'svelte';
	import { grade, type Verdict } from '../grade';
	import { num } from '../numbers';
	import { GOAL, progress } from '../progress.svelte';
	import { recall, remember } from '../storage';
	import { makeProblem } from '../topics';
	import type { Params, Topic } from '../topics/types';
	import Tex from './Tex.svelte';

	let { topic, onload }: { topic: Topic; onload: (setup: Params) => void } = $props();

	interface Attempt {
		seed: number;
		answers: string[];
		/** Pasos de la solución ya vistos. */
		shown: number;
		tried: boolean;
		done: boolean;
	}
	const blank = (seed: number): Attempt => ({
		seed,
		answers: ['', ''],
		shown: 0,
		tried: false,
		done: false
	});

	// El HTML prerenderizado muestra siempre el mismo; al montar se retoma el que quedó abierto.
	let now = $state<Attempt>(blank(1));
	let verdicts = $state<Verdict[]>([]);
	const key = $derived(`inercia-problem-${topic.slug}`);
	const problem = $derived(makeProblem(topic, now.seed));
	const finished = $derived(now.shown >= problem.steps.length);

	const fresh = () => blank(Math.floor(Math.random() * 2 ** 31));
	const save = () => remember(key, now);

	onMount(() => {
		now = { ...fresh(), ...recall<Partial<Attempt>>(key, {}) };
	});

	function check(event: SubmitEvent) {
		event.preventDefault();
		verdicts = problem.questions.map((q, i) => grade(q, now.answers[i]));
		if (verdicts.some((v) => v.kind === 'right' || v.kind === 'wrong')) now.tried = true;
		if (!now.done && verdicts.every((v) => v.kind === 'right')) {
			now.done = true;
			if (now.shown === 0) progress.win(topic.slug);
		}
		save();
	}

	function reveal() {
		now.shown++;
		save();
	}

	function another() {
		now = fresh();
		verdicts = [];
		save();
	}
</script>

<section>
	<div
		class="score"
		role="img"
		aria-label="{progress.of(topic.slug)} de {GOAL} resueltos sin ayuda"
	>
		{#each { length: GOAL }, i (i)}
			<i class={{ on: i < progress.of(topic.slug) }}></i>
		{/each}
		<span>{progress.of(topic.slug)} de {GOAL} sin ayuda</span>
	</div>
	<p class="statement">{problem.statement}</p>

	<form onsubmit={check}>
		{#each problem.questions as q, i (q.label)}
			{const v = $derived(verdicts[i])}
			<div class="answer">
				<label for="answer-{i}">{q.label}</label>
				<div class={['field', v?.kind]}>
					<input
						id="answer-{i}"
						type="text"
						inputmode="text"
						autocomplete="off"
						aria-describedby="verdict-{i}"
						bind:value={now.answers[i]}
						oninput={() => {
							verdicts = [];
							save();
						}}
					/>
					<span>{q.unit}</span>
				</div>
				<p id="verdict-{i}" aria-live="polite" class={v?.kind}>
					{#if v?.kind === 'right'}Correcto.
					{:else if v?.kind === 'wrong'}{v.why}
					{:else if v?.kind === 'empty'}Escribe tu resultado.
					{:else if v?.kind === 'unreadable'}Escribe solo el número, por ejemplo 12,5.
					{/if}
				</p>
			</div>
		{/each}
		<div class="actions">
			{#if now.done}
				<button type="button" class="main" onclick={another}>Otro problema</button>
			{:else}
				<button class="main">Comprobar</button>
			{/if}
			{#if !finished}
				<button type="button" onclick={reveal}>
					{now.shown === 0 ? 'Ver primer paso' : 'Ver siguiente paso'}
				</button>
			{/if}
			{#if now.tried || finished}
				<button type="button" onclick={() => onload(problem.setup)}>Ver en la escena</button>
			{/if}
			{#if !now.done}<button type="button" onclick={another}>Cambiar problema</button>{/if}
		</div>
	</form>

	{#if now.done}
		<p class="result" role="status">
			{now.shown === 0
				? 'Resuelto sin ayuda.'
				: 'Resuelto con ayuda: no suma al avance. Prueba otro sin mirar los pasos.'}
		</p>
	{/if}

	{#if now.shown > 0}
		<ol>
			{#each problem.steps.slice(0, now.shown) as step (step.text)}
				<li>
					{step.text}
					<Tex tex={step.tex} block />
				</li>
			{/each}
		</ol>
	{/if}
	{#if finished}
		<p class="result">
			Respuesta: {problem.questions
				.map((q) => `${q.label} = ${num(q.value)} ${q.unit}`)
				.join('; ')}.
		</p>
	{/if}
</section>

<style>
	.score {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	i {
		flex: 1;
		height: 6px;
		border-radius: 9px;
		background: var(--line);
	}
	i.on {
		background: var(--right);
	}
	.score span {
		margin-left: 8px;
		color: var(--soft);
		font-size: 14px;
	}
	.statement {
		margin-top: 16px;
		font-size: 17px;
	}
	form {
		display: grid;
		gap: 14px;
		margin-top: 18px;
	}
	label {
		font-size: 15px;
		font-weight: 600;
	}
	.field {
		display: flex;
		align-items: center;
		margin-top: 5px;
		border: 1.5px solid var(--line);
		border-radius: 14px;
		background: var(--solid);
	}
	.field:focus-within {
		border-color: var(--accent);
	}
	.field input {
		flex: 1;
		width: 100%;
		height: 48px;
		padding: 0 14px;
		border: 0;
		border-radius: 14px;
		background: transparent;
		color: inherit;
		font: 600 18px var(--font);
	}
	.field span {
		padding-inline: 14px;
		color: var(--soft);
	}
	.field.right {
		border-color: var(--right);
	}
	.field.wrong {
		border-color: var(--coral);
	}
	.answer p {
		margin-top: 6px;
		font-size: 15px;
		line-height: 1.4;
	}
	.answer p.right {
		color: var(--right);
		font-weight: 600;
	}
	.answer p:not(.right) {
		color: var(--coral);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.result {
		margin-top: 16px;
		font-weight: 600;
	}
	ol {
		display: grid;
		gap: 14px;
		margin-top: 20px;
		padding: 18px 0 0 22px;
		border-top: 1px solid var(--line);
	}
	li::marker {
		font-weight: 700;
	}
</style>
