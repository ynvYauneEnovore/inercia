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
	<header>
		<h2>Practica</h2>
		<p>{progress.of(topic.slug)} de {GOAL} sin ayuda</p>
	</header>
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
				<button type="button" onclick={() => onload(problem.setup)}>Ver en el simulador</button>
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
	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
	}
	header p {
		color: var(--soft);
	}
	.statement {
		margin-top: 12px;
		max-width: 66ch;
		font-size: 18px;
	}
	form {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
		gap: 16px 24px;
		margin-top: 20px;
	}
	label {
		font-weight: 650;
	}
	.field {
		display: flex;
		align-items: center;
		margin-top: 4px;
		border: 2px solid var(--ink);
		border-radius: 6px;
	}
	.field input {
		flex: 1;
		width: 100%;
		height: 46px;
		padding: 0 12px;
		border: 0;
		border-radius: 4px;
		background: transparent;
		color: inherit;
		font: 600 18px var(--font);
	}
	.field span {
		padding-inline: 12px;
		color: var(--soft);
	}
	.field.right {
		border-color: var(--right);
	}
	.field.wrong {
		border-color: var(--force);
	}
	.answer p {
		margin-top: 6px;
		font-size: 15px;
		line-height: 1.4;
	}
	.answer p.right {
		color: var(--right);
		font-weight: 650;
	}
	.answer p:not(.right) {
		color: var(--force);
	}
	.actions {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.result {
		margin-top: 18px;
		font-weight: 650;
	}
	ol {
		display: grid;
		gap: 16px;
		margin-top: 24px;
		padding: 20px 0 0 22px;
		border-top: 1px solid var(--line);
	}
	li::marker {
		font-weight: 750;
	}
</style>
