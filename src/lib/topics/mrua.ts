import { num, tex } from '../numbers';
import { position, velocity } from '../physics';
import type { Problem, Random, Topic } from './types';

function braking(r: Random): Problem {
	const v0 = r.pick(10, 24, 2);
	const a = r.pick(3, 6, 0.5);
	const t = v0 / a;
	const d = (v0 * v0) / (2 * a);
	return {
		statement: `Un auto va a ${v0} m/s cuando el conductor pisa el freno. Los frenos le dan una desaceleración constante de ${num(a)} m/s². ¿Cuánto tarda en detenerse y qué distancia recorre frenando?`,
		questions: [
			{ label: 'Tiempo t', unit: 's', value: t },
			{
				label: 'Distancia d',
				unit: 'm',
				value: d,
				traps: [
					{
						value: v0 * t,
						why: 'Usaste d = v₀t, como si la velocidad no cambiara. Al frenar, la velocidad media es la mitad de v₀.'
					},
					{
						value: v0 * t + 0.5 * a * t * t,
						why: 'Tomaste la aceleración como positiva. El auto frena: a es negativa.'
					}
				]
			}
		],
		steps: [
			{
				text: 'Toma positivo el sentido del movimiento. El auto frena, así que la aceleración es negativa.',
				tex: `v_0 = ${v0}\\ \\text{m/s} \\qquad a = -${tex(a)}\\ \\text{m/s}^2 \\qquad v = 0`
			},
			{
				text: 'Despeja el tiempo de la ecuación de velocidad.',
				tex: `0 = v_0 + at \\;\\Rightarrow\\; t = \\frac{${v0}}{${tex(a)}} = ${tex(t)}\\ \\text{s}`
			},
			{
				text: 'Para la distancia usa la ecuación que no necesita el tiempo. Así no arrastras redondeos.',
				tex: `d = \\frac{v^2 - v_0^2}{2a} = \\frac{0 - ${v0}^2}{2(-${tex(a)})} = ${tex(d)}\\ \\text{m}`
			}
		],
		setup: { v0, a: -a }
	};
}

function start(r: Random): Problem {
	const a = r.pick(1, 5, 0.5);
	const t = r.pick(3, 8);
	const d = position(0, a, t);
	const v = a * t;
	return {
		statement: `Una moto parte del reposo con aceleración constante y recorre ${num(d, 5)} m en los primeros ${t} s. ¿Cuál es su aceleración y qué velocidad lleva en ese instante?`,
		questions: [
			{
				label: 'Aceleración a',
				unit: 'm/s²',
				value: a,
				traps: [{ value: d / (t * t), why: 'Te faltó el ½ de x = ½at².' }]
			},
			{
				label: 'Velocidad v',
				unit: 'm/s',
				value: v,
				traps: [
					{
						value: d / t,
						why: 'Esa es la velocidad media. Como parte del reposo, la final es el doble.'
					}
				]
			}
		],
		steps: [
			{
				text: 'Parte del reposo, así que el término con v₀ desaparece.',
				tex: `x = v_0t + \\tfrac12 at^2 \\;\\Rightarrow\\; x = \\tfrac12 at^2`
			},
			{
				text: 'Despeja la aceleración.',
				tex: `a = \\frac{2x}{t^2} = \\frac{2(${tex(d, 5)})}{${t}^2} = ${tex(a)}\\ \\text{m/s}^2`
			},
			{
				text: 'Calcula la velocidad final.',
				tex: `v = at = ${tex(a)}\\cdot ${t} = ${tex(v)}\\ \\text{m/s}`
			}
		],
		setup: { v0: 0, a }
	};
}

export const DURATION = 8;

export const mrua: Topic = {
	slug: 'mrua',
	title: 'Movimiento acelerado',
	lead: 'El auto y sus dos gráficas avanzan a la vez.',
	key: 'x = v_0t + \\tfrac12 at^2',
	controls: [
		{
			key: 'v0',
			label: 'Velocidad inicial',
			unit: 'm/s',
			min: -20,
			max: 30,
			step: 0.5,
			initial: 16
		},
		{ key: 'a', label: 'Aceleración', unit: 'm/s²', min: -6, max: 6, step: 0.1, initial: -3 }
	],
	duration: () => DURATION,
	readouts: (p, t) => [
		{ label: 'Tiempo', value: t, unit: 's' },
		{ label: 'Posición x', value: position(p.v0, p.a, t), unit: 'm' },
		{ label: 'Velocidad v', value: velocity(p.v0, p.a, t), unit: 'm/s' }
	],
	note(p) {
		if (p.a === 0) return 'Sin aceleración, v es constante y la gráfica de x es una recta.';
		const turn = -p.v0 / p.a;
		if (turn > 0 && turn < DURATION)
			return `En t = ${num(turn)} s la velocidad pasa por cero y el auto da la vuelta. Ahí la gráfica de x tiene su vértice.`;
		return 'La pendiente de x(t) es la velocidad, y el área bajo v(t) es el desplazamiento.';
	},
	ideas: [
		{
			text: 'La velocidad cambia lo mismo en cada segundo. En la gráfica v(t), a es la pendiente.',
			tex: 'v = v_0 + at'
		},
		{
			text: 'El desplazamiento es el área bajo v(t): un rectángulo más un triángulo.',
			tex: 'x = v_0t + \\tfrac12 at^2'
		},
		{
			text: 'Si no conoces el tiempo ni te lo piden, elimínalo.',
			tex: 'v^2 = v_0^2 + 2ax'
		}
	],
	limits: 'Movimiento en línea recta con aceleración constante. Parte de x = 0.',
	templates: [braking, start]
};
