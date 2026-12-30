import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Narrator, rank, sentences } from './narrator.svelte';
import { topics } from './topics';

class Speech {
	onstart?: () => void;
	onend?: () => void;
	onerror?: () => void;
	constructor(public text: string) {}
}

describe('voz', () => {
	let spoken: Speech[] = [];
	const cancel = vi.fn();

	beforeEach(() => {
		spoken = [];
		cancel.mockClear();
		vi.useFakeTimers();
		vi.stubGlobal('SpeechSynthesisUtterance', Speech);
		vi.stubGlobal('speechSynthesis', { speak: (s: Speech) => spoken.push(s), cancel });
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it.each(topics)('la explicación de $slug no tiene símbolos que la voz lea mal', ({ ideas }) => {
		for (const { say } of ideas) {
			expect(say).not.toMatch(/[^\p{L}\s.,:?¿]/u);
			for (const line of sentences(say)) expect(line.length, line).toBeLessThan(240);
		}
	});

	it('lee frase por frase y termina', () => {
		const n = new Narrator();
		n.play(['Uno. Dos.', 'Tres.']);
		expect([n.part, n.caption]).toEqual([0, 'Uno.']);
		spoken[0].onend?.();
		spoken[1].onend?.();
		expect([n.part, n.caption]).toEqual([1, 'Tres.']);
		spoken[2].onend?.();
		expect([n.state, n.part]).toEqual(['idle', -1]);
	});

	it('al detener ignora los avisos de la lectura anterior', () => {
		const n = new Narrator();
		n.play(['Uno. Dos.']);
		n.stop();
		spoken[0].onerror?.();
		spoken[0].onend?.();
		expect(cancel).toHaveBeenCalledOnce();
		expect([spoken.length, n.state]).toEqual([1, 'idle']);
	});

	it('avisa si la voz nunca arranca', () => {
		const n = new Narrator();
		n.play(['Uno.']);
		vi.advanceTimersByTime(6000);
		expect(n.state).toBe('silent');
	});

	it('prefiere voces naturales y latinas', () => {
		const names = [
			{ name: 'Mónica', lang: 'es-ES' },
			{ name: 'Paulina', lang: 'es-MX' },
			{ name: 'Google español', lang: 'es-ES' }
		];
		expect(names.sort((a, b) => rank(b) - rank(a)).map((v) => v.name)).toEqual([
			'Google español',
			'Paulina',
			'Mónica'
		]);
	});
});
