import { recall, remember } from './storage';

const KEY = 'inercia-voice';
export const RATES = [
	{ value: 0.85, name: 'Lenta' },
	{ value: 1, name: 'Normal' },
	{ value: 1.2, name: 'Rápida' }
];

/** Frase por frase: Chrome corta los textos largos, y así cada una sirve de subtítulo. */
export const sentences = (text: string) => text.split(/(?<=[.?!]) /);

/** Primero las voces naturales y las de América Latina. */
export function rank({ name, lang }: { name: string; lang: string }) {
	const natural = /natural|neural|premium|enhanced|mejorada|google|siri/i.test(name) ? 2 : 0;
	return natural + (/^es[-_](?!es)/i.test(lang) ? 1 : 0);
}

/** Lee en voz alta con las voces del navegador. No envía nada a un servidor propio. */
export class Narrator {
	voices = $state.raw<SpeechSynthesisVoice[]>([]);
	/** `silent`: no hay voz en español o no arrancó. */
	state = $state<'idle' | 'speaking' | 'silent'>('idle');
	part = $state(-1);
	caption = $state('');
	chosen = $state('');
	rate = $state(1);

	/** Cambia al detener: los avisos de una lectura anterior ya no cuentan. */
	#turn = 0;
	#timer: ReturnType<typeof setTimeout> | undefined;
	// Safari descarta la frase en curso si nadie guarda una referencia.
	#current: SpeechSynthesisUtterance | null = null;

	load() {
		if (!('speechSynthesis' in globalThis)) {
			this.state = 'silent';
			return () => {};
		}
		const saved = recall<{ chosen?: string; rate?: number }>(KEY, {});
		this.chosen = saved.chosen ?? '';
		this.rate = RATES.find((r) => r.value === saved.rate)?.value ?? 1;
		const read = () => {
			const all = speechSynthesis.getVoices();
			this.voices = all.filter((v) => /^es/i.test(v.lang)).sort((a, b) => rank(b) - rank(a));
			// La lista llega tarde en algunos navegadores: vacía no significa que no haya.
			if (all.length && !this.voices.length) this.state = 'silent';
			else if (this.state === 'silent') this.state = 'idle';
		};
		read();
		speechSynthesis.addEventListener('voiceschanged', read);
		return () => {
			speechSynthesis.removeEventListener('voiceschanged', read);
			this.stop();
		};
	}

	/** Lee desde `from`. Con `only`, se detiene al terminar esa parte. */
	play(parts: string[], from = 0, only = false) {
		this.stop();
		const turn = this.#turn;
		const last = only ? from + 1 : parts.length;
		const queue = parts
			.slice(from, last)
			.flatMap((text, i) => sentences(text).map((line) => ({ line, part: from + i })));
		this.state = 'speaking';

		const next = () => {
			if (turn !== this.#turn) return;
			const item = queue.shift();
			if (!item) return this.stop();
			this.part = item.part;
			this.caption = item.line;
			const speech = new SpeechSynthesisUtterance(item.line);
			const voice = this.voices.find((v) => v.voiceURI === this.chosen) ?? this.voices[0];
			if (voice) speech.voice = voice;
			speech.lang = voice?.lang ?? 'es-MX';
			speech.rate = this.rate;
			const fail = () => {
				if (turn !== this.#turn) return;
				this.stop();
				this.state = 'silent';
			};
			speech.onstart = () => clearTimeout(this.#timer);
			speech.onend = next;
			speech.onerror = fail;
			this.#current = speech;
			clearTimeout(this.#timer);
			this.#timer = setTimeout(fail, 6000);
			speechSynthesis.speak(speech);
		};
		next();
	}

	stop() {
		this.#turn++;
		clearTimeout(this.#timer);
		if (this.#current) speechSynthesis.cancel();
		this.#current = null;
		this.part = -1;
		this.caption = '';
		if (this.state === 'speaking') this.state = 'idle';
	}

	/** Vale desde la siguiente frase. */
	save() {
		remember(KEY, { chosen: this.chosen, rate: this.rate });
	}
}
