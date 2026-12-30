import { num, tex } from '../numbers';
import { collision } from '../physics';
import type { Params, Problem, Random, Topic } from './types';

const solve = (p: Params) => collision(p.m1, p.m2, p.v1, p.v2, p.e);
const signed = (v: number) => (v < 0 ? `(${tex(v)})` : tex(v));

function stick(r: Random): Problem {
	const p = { m1: r.pick(1, 8), m2: r.pick(1, 8), v1: r.pick(2, 8), v2: 0, e: 0 };
	const s = solve(p);
	return {
		statement: `Un carrito de ${p.m1} kg avanza a ${p.v1} m/s y choca con otro de ${p.m2} kg en reposo. Quedan enganchados. ¿Con qué velocidad siguen y cuánta energía cinética se pierde?`,
		questions: [
			{
				label: 'Velocidad final v',
				unit: 'm/s',
				value: s.u1,
				traps: [
					{
						value: (p.m1 * p.v1) / p.m2,
						why: 'Dividiste solo entre la segunda masa. Después del choque se mueven las dos juntas.'
					},
					{
						value: Math.sqrt((p.m1 * p.v1 ** 2) / (p.m1 + p.m2)),
						why: 'Conservaste la energía cinética. Si quedan unidos se pierde energía: lo que se conserva es el momento.'
					}
				]
			},
			{
				label: 'Energía perdida',
				unit: 'J',
				value: s.lost,
				traps: [
					{
						value: -s.lost,
						why: 'El cambio de energía es negativo, pero la energía perdida se da en positivo.'
					},
					{ value: s.after, why: 'Esa es la energía que queda. Réstala de la inicial.' }
				]
			}
		],
		steps: [
			{
				text: 'No hay fuerzas externas en la dirección del movimiento: el momento se conserva.',
				tex: 'm_1v_1 + m_2v_2 = (m_1 + m_2)v'
			},
			{
				text: 'Despeja la velocidad común.',
				tex: `v = \\frac{${p.m1}\\cdot ${p.v1} + 0}{${p.m1} + ${p.m2}} = ${tex(s.u1)}\\ \\text{m/s}`
			},
			{
				text: 'Compara la energía cinética antes y después.',
				tex: `K_1 = ${tex(s.before, 4)}\\ \\text{J} \\qquad K_2 = ${tex(s.after, 4)}\\ \\text{J}`
			},
			{
				text: 'La diferencia se perdió en el choque.',
				tex: `K_1 - K_2 = ${tex(s.lost)}\\ \\text{J}`
			}
		],
		setup: p
	};
}

function elastic(r: Random): Problem {
	const m1 = r.pick(1, 8);
	const other = r.pick(1, 7);
	const m2 = other >= m1 ? other + 1 : other;
	const p = { m1, m2, v1: r.pick(2, 8), v2: -r.pick(1, 6), e: 1 };
	const s = solve(p);
	return {
		statement: `Dos carritos chocan de frente sin perder energía. El primero, de ${m1} kg, va a la derecha a ${p.v1} m/s. El segundo, de ${m2} kg, va a la izquierda a ${-p.v2} m/s. Halla sus velocidades después del choque, con la derecha como positiva.`,
		questions: [
			{
				label: 'Velocidad v₁′',
				unit: 'm/s',
				value: s.u1,
				traps: [
					{ value: -s.u1, why: 'El número está bien, pero el signo no. La derecha es positiva.' },
					{
						value: p.v2,
						why: 'Intercambiaste las velocidades. Eso solo pasa si las masas son iguales.'
					},
					{
						value: collision(m1, m2, p.v1, -p.v2, 1).u1,
						why: 'Tomaste v₂ como positiva. Va hacia la izquierda: lleva signo menos.'
					}
				]
			},
			{
				label: 'Velocidad v₂′',
				unit: 'm/s',
				value: s.u2,
				traps: [
					{ value: -s.u2, why: 'El número está bien, pero el signo no. La derecha es positiva.' }
				]
			}
		],
		steps: [
			{
				text: 'El momento se conserva. Cuida el signo de v₂.',
				tex: `${m1}(${p.v1}) + ${m2}(${p.v2}) = ${m1}v_1' + ${m2}v_2' = ${tex(s.momentum)}`
			},
			{
				text: 'En un choque elástico frontal, se alejan con la misma rapidez relativa con que se acercaban.',
				tex: `v_2' - v_1' = v_1 - v_2 = ${p.v1 - p.v2}\\ \\text{m/s}`
			},
			{
				text: 'Sustituye v₂′ en la primera ecuación y despeja v₁′.',
				tex: `v_1' = \\frac{${signed(s.momentum)} - ${m2}\\cdot ${p.v1 - p.v2}}{${m1} + ${m2}} = ${tex(s.u1)}\\ \\text{m/s}`
			},
			{
				text: 'Vuelve a la segunda ecuación.',
				tex: `v_2' = v_1' + ${p.v1 - p.v2} = ${tex(s.u2)}\\ \\text{m/s}`
			}
		],
		setup: p
	};
}

export const choques: Topic = {
	slug: 'choques',
	title: 'Momento y choques',
	lead: 'El momento de cada carrito cambia, pero la suma no.',
	key: "m_1v_1 + m_2v_2 = m_1v_1' + m_2v_2'",
	controls: [
		{ key: 'm1', label: 'Masa 1', unit: 'kg', min: 0.5, max: 10, step: 0.5, initial: 6 },
		{ key: 'v1', label: 'Velocidad 1', unit: 'm/s', min: -8, max: 8, step: 0.5, initial: 4 },
		{ key: 'm2', label: 'Masa 2', unit: 'kg', min: 0.5, max: 10, step: 0.5, initial: 3 },
		{ key: 'v2', label: 'Velocidad 2', unit: 'm/s', min: -8, max: 8, step: 0.5, initial: -2 },
		{ key: 'e', label: 'Restitución e', unit: '', min: 0, max: 1, step: 0.05, initial: 0.8 }
	],
	duration: (p) => (p.v1 > p.v2 ? 2 * IMPACT : 0),
	readouts(p, t) {
		const s = solve(p);
		const after = s.collides && t >= IMPACT;
		return [
			{ label: 'v₁', value: after ? s.u1 : p.v1, unit: 'm/s' },
			{ label: 'v₂', value: after ? s.u2 : p.v2, unit: 'm/s' },
			{ label: 'Momento total', value: s.momentum, unit: 'kg·m/s' },
			{ label: 'Energía cinética', value: after ? s.after : s.before, unit: 'J' }
		];
	},
	note(p) {
		const s = solve(p);
		if (!s.collides)
			return 'Así no chocan: el carrito 1 tiene que ir más rápido que el 2 para alcanzarlo.';
		if (p.e === 1) return 'Choque elástico: se conservan el momento y la energía cinética.';
		const share = `En el choque se pierden ${num(s.lost)} J de ${num(s.before)} J.`;
		return p.e === 0 ? `Quedan unidos. ${share}` : `${share} El momento total no cambia.`;
	},
	ideas: [
		{
			text: 'Si la fuerza externa neta es cero, el momento total se conserva en cualquier choque.',
			tex: '\\vec p = m\\vec v \\qquad \\textstyle\\sum\\vec p = \\text{constante}',
			say: 'El momento es la masa por la velocidad, y es un vector: tiene dirección. Si la fuerza externa neta es cero, el momento total es el mismo antes y después del choque. Esto vale para cualquier choque.'
		},
		{
			text: 'La restitución compara la rapidez con que se alejan y con que se acercaban.',
			tex: "e = \\frac{v_2' - v_1'}{v_1 - v_2}",
			say: 'El coeficiente de restitución compara la rapidez con que se alejan los carritos y la rapidez con que se acercaban. Vale uno en un choque elástico y cero si quedan unidos.'
		},
		{
			text: 'La energía cinética solo se conserva si e = 1. Si e = 0 quedan unidos y se pierde lo máximo posible.',
			tex: '\\Delta K = -\\tfrac12\\,\\frac{m_1m_2}{m_1+m_2}\\,(1-e^2)(v_1-v_2)^2',
			say: 'La energía cinética solo se conserva si la restitución vale uno. Si vale cero, los carritos quedan unidos y se pierde la mayor cantidad posible. No confundas las dos ideas: el momento se conserva siempre que no haya fuerza externa neta, pero la energía cinética no.'
		}
	],
	limits: 'Choque frontal e instantáneo, en una pista recta sin roce. La derecha es positiva.',
	templates: [
		{ name: 'Quedan unidos', make: stick },
		{ name: 'Choque elástico', make: elastic }
	]
};

/** Segundos que pasan hasta el choque. */
export const IMPACT = 2;
