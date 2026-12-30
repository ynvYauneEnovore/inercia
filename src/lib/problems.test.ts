import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { grade, matches } from './grade';
import { brief, num, parse } from './numbers';
import { makeProblem, topics } from './topics';

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 1);

describe.each(topics)('problemas de $slug', (topic) => {
	const problems = SEEDS.map((seed, i) => makeProblem(topic, seed, i % topic.templates.length));

	it('aceptan la respuesta redondeada a tres cifras', () => {
		for (const { questions } of problems)
			for (const q of questions) {
				expect(Number.isFinite(q.value)).toBe(true);
				expect(grade(q, num(q.value))).toEqual({ kind: 'right' });
			}
	});

	it('distinguen cada error típico y cada pregunta', () => {
		for (const { questions, statement, steps } of problems) {
			// Las listas de la pantalla usan estos textos como clave.
			expect(new Set(questions.map((q) => q.label)).size, statement).toBe(questions.length);
			expect(new Set(steps.map((s) => s.text)).size, statement).toBe(steps.length);
			for (const q of questions)
				for (const trap of q.traps ?? []) expect(Number.isFinite(trap.value), statement).toBe(true);
		}
	});

	it('caben en los controles del simulador', () => {
		for (const { setup } of problems)
			for (const c of setup ? topic.controls : []) {
				expect(setup?.[c.key], c.key).toBeGreaterThanOrEqual(c.min);
				expect(setup?.[c.key], c.key).toBeLessThanOrEqual(c.max);
			}
	});

	it('dan lecturas y notas completas en el simulador', () => {
		for (const { setup } of problems) {
			if (!setup) continue;
			const end = topic.duration(setup);
			for (const r of [...topic.readouts(setup, 0), ...topic.readouts(setup, end)])
				expect(Number.isFinite(r.value), r.label).toBe(true);
			expect(topic.note(setup)).not.toMatch(/NaN|undefined|Infinity/);
		}
	});

	it('escriben LaTeX válido y enunciados completos', () => {
		for (const p of problems) {
			expect(p.statement).not.toMatch(/NaN|undefined|Infinity/);
			for (const s of [...p.steps, ...topic.ideas])
				expect(() =>
					katex.renderToString(s.tex, { throwOnError: true, strict: 'error' })
				).not.toThrow();
		}
	});
});

describe('calificación', () => {
	const q = {
		label: 'd',
		unit: 'm',
		value: 40,
		traps: [{ value: 80, why: 'Falta el ½.' }]
	};

	it('explica el error conocido', () => {
		expect(grade(q, '80')).toEqual({ kind: 'wrong', why: 'Falta el ½.' });
	});

	it('distingue vacío, ilegible y equivocado', () => {
		expect(grade(q, ' ').kind).toBe('empty');
		expect(grade(q, '40 m').kind).toBe('unreadable');
		expect(grade(q, '12').kind).toBe('wrong');
	});

	it('acepta coma, punto y signo tipográfico', () => {
		expect(parse('3,5')).toBe(3.5);
		expect(parse('3.5')).toBe(3.5);
		expect(parse('−2')).toBe(-2);
	});

	it('las lecturas no pasan de dos decimales', () => {
		expect(brief(0.000703)).toBe('0');
		expect(brief(-0.001)).toBe('0');
		expect(brief(7.6549)).toBe('7,65');
		expect(brief(118.4)).toBe('118');
	});

	it('compara direcciones módulo 360°', () => {
		expect(matches(-10, 350, true)).toBe(true);
		expect(matches(359.8, 0.2, true)).toBe(true);
	});
});
