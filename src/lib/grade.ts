import { parse } from './numbers';
import type { Question } from './topics/types';

export type Verdict =
	{ kind: 'right' } | { kind: 'empty' } | { kind: 'unreadable' } | { kind: 'wrong'; why: string };

function gap(a: number, b: number, angle?: boolean) {
	if (!angle) return Math.abs(a - b);
	const turn = (((a - b) % 360) + 360) % 360;
	return Math.min(turn, 360 - turn);
}

/** 2 % de margen: alcanza para redondear a tres cifras o usar g = 9,8. */
export function matches(answer: number, value: number, angle?: boolean) {
	const margin = angle ? 1 : Math.max(Math.abs(value) * 0.02, 0.01);
	return gap(answer, value, angle) <= margin;
}

export function grade(question: Question, input: string): Verdict {
	if (input.trim() === '') return { kind: 'empty' };
	const answer = parse(input);
	if (answer === null) return { kind: 'unreadable' };
	if (matches(answer, question.value, question.angle)) return { kind: 'right' };
	const trap = question.traps?.find((t) => matches(answer, t.value, question.angle));
	if (trap) return { kind: 'wrong', why: trap.why };
	if (gap(answer, question.value, question.angle) <= Math.abs(question.value) * 0.08)
		return { kind: 'wrong', why: 'Muy cerca. Redondea solo al final y revisa las cuentas.' };
	return { kind: 'wrong', why: 'No es ese valor. Revisa el planteo o mira el primer paso.' };
}
