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

function change(r: Random): Problem {
	const v0 = r.pick(2, 14);
	const v = v0 + r.pick(4, 16);
	const t = r.pick(3, 8);
	const a = (v - v0) / t;
	const d = ((v0 + v) / 2) * t;
	return {
		statement: `Un auto pasa de ${v0} m/s a ${v} m/s en ${t} s con aceleración constante. ¿Cuál es su aceleración y qué distancia recorre en ese tiempo?`,
		questions: [
			{
				label: 'Aceleración a',
				unit: 'm/s²',
				value: a,
				traps: [
					{
						value: v / t,
						why: 'Usaste solo la velocidad final. La aceleración sale del cambio: v − v₀.'
					}
				]
			},
			{
				label: 'Distancia d',
				unit: 'm',
				value: d,
				traps: [
					{
						value: v * t,
						why: 'Usaste la velocidad final todo el tiempo. Usa la media: (v₀ + v)/2.'
					},
					{ value: 0.5 * a * t * t, why: 'Te faltó el término v₀t: el auto ya venía moviéndose.' }
				]
			}
		],
		steps: [
			{
				text: 'La aceleración es el cambio de velocidad entre el tiempo.',
				tex: `a = \\frac{v - v_0}{t} = \\frac{${v} - ${v0}}{${t}} = ${tex(a)}\\ \\text{m/s}^2`
			},
			{
				text: 'Con aceleración constante, la velocidad media es el promedio de las dos.',
				tex: `d = \\frac{v_0 + v}{2}\\,t = \\frac{${v0} + ${v}}{2}\\cdot ${t} = ${tex(d)}\\ \\text{m}`
			}
		],
		setup: { v0, a }
	};
}

function timeless(r: Random): Problem {
	const v0 = r.pick(4, 12);
	const a = r.pick(1, 4, 0.5);
	const t = r.pick(3, 7);
	const d = position(v0, a, t);
	const v = velocity(v0, a, t);
	return {
		statement: `Un tren entra a un tramo recto a ${v0} m/s y acelera a ${num(a)} m/s² durante ${num(d, 5)} m. ¿Con qué velocidad sale del tramo y cuánto tarda en recorrerlo?`,
		questions: [
			{
				label: 'Velocidad v',
				unit: 'm/s',
				value: v,
				traps: [
					{ value: Math.sqrt(2 * a * d), why: 'Olvidaste v₀². El tren ya venía moviéndose.' },
					{ value: v * v, why: 'Ese valor es v². Falta la raíz.' }
				]
			},
			{
				label: 'Tiempo t',
				unit: 's',
				value: t,
				traps: [{ value: d / v0, why: 'Usaste t = d/v₀, como si no acelerara.' }]
			}
		],
		steps: [
			{
				text: 'No te dan el tiempo: usa la ecuación que no lo tiene.',
				tex: `v^2 = v_0^2 + 2ad = ${v0}^2 + 2(${tex(a)})(${tex(d, 5)}) = ${tex(v * v, 5)}`
			},
			{ text: 'Saca la raíz.', tex: `v = ${tex(v)}\\ \\text{m/s}` },
			{
				text: 'Ahora sí, despeja el tiempo.',
				tex: `t = \\frac{v - v_0}{a} = \\frac{${tex(v)} - ${v0}}{${tex(a)}} = ${tex(t)}\\ \\text{s}`
			}
		],
		setup: { v0, a }
	};
}

function reaction(r: Random): Problem {
	const v0 = r.pick(12, 30, 2);
	const tr = r.pick(0.5, 1.2, 0.1);
	const a = r.pick(4, 8, 0.5);
	const blind = v0 * tr;
	const brake = (v0 * v0) / (2 * a);
	return {
		statement: `Un conductor va a ${v0} m/s, ve un obstáculo y tarda ${num(tr)} s en pisar el freno. Luego frena a ${num(a)} m/s². ¿Qué distancia recorre antes de frenar y cuál es la distancia total hasta detenerse?`,
		questions: [
			{ label: 'Antes de frenar', unit: 'm', value: blind },
			{
				label: 'Distancia total',
				unit: 'm',
				value: blind + brake,
				traps: [
					{
						value: brake,
						why: 'Esa es solo la distancia de frenado. Suma lo que avanzó mientras reaccionaba.'
					}
				]
			}
		],
		steps: [
			{
				text: 'Mientras reacciona, el auto sigue a velocidad constante: es un MRU.',
				tex: `d_1 = v_0t_r = ${v0}\\cdot ${tex(tr)} = ${tex(blind)}\\ \\text{m}`
			},
			{
				text: 'Después frena hasta parar: es un MRUV.',
				tex: `d_2 = \\frac{v_0^2}{2a} = \\frac{${v0}^2}{2(${tex(a)})} = ${tex(brake)}\\ \\text{m}`
			},
			{ text: 'Suma los dos tramos.', tex: `d = ${tex(blind + brake)}\\ \\text{m}` }
		]
	};
}

function catching(r: Random): Problem {
	const v = r.pick(8, 24, 2);
	const a = r.pick(1, 4, 0.5);
	const t = (2 * v) / a;
	return {
		statement: `Un auto arranca del semáforo con aceleración constante de ${num(a)} m/s². En ese instante lo pasa un camión que va a ${v} m/s constantes. ¿En cuánto tiempo alcanza el auto al camión y qué velocidad lleva entonces?`,
		questions: [
			{
				label: 'Tiempo t',
				unit: 's',
				value: t,
				traps: [
					{
						value: v / a,
						why: 'En ese instante tienen la misma velocidad, pero el camión sigue adelante. Iguala las posiciones.'
					}
				]
			},
			{ label: 'Velocidad del auto', unit: 'm/s', value: 2 * v }
		],
		steps: [
			{
				text: 'Escribe la posición de cada uno desde el semáforo.',
				tex: `x_a = \\tfrac12(${tex(a)})t^2 \\qquad x_c = ${v}t`
			},
			{
				text: 'Iguálalas y descarta t = 0, que es la salida.',
				tex: `t = \\frac{2v}{a} = \\frac{2(${v})}{${tex(a)}} = ${tex(t)}\\ \\text{s}`
			},
			{
				text: 'Al alcanzarlo va al doble de velocidad que el camión.',
				tex: `v_a = at = ${tex(2 * v)}\\ \\text{m/s}`
			}
		]
	};
}

export const DURATION = 8;

export const mrua: Topic = {
	slug: 'mrua',
	title: 'MRUV',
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
			tex: 'v = v_0 + at',
			say: 'En el movimiento uniformemente variado, la velocidad cambia lo mismo en cada segundo. La velocidad final es la inicial más la aceleración por el tiempo. En la gráfica de velocidad contra tiempo sale una recta, y su pendiente es la aceleración.'
		},
		{
			text: 'El desplazamiento es el área bajo v(t): un rectángulo más un triángulo.',
			tex: 'x = v_0t + \\tfrac12 at^2',
			say: 'El desplazamiento es el área bajo la gráfica de velocidad. Esa área es un rectángulo más un triángulo. El rectángulo es la velocidad inicial por el tiempo. El triángulo es un medio de la aceleración por el tiempo al cuadrado.'
		},
		{
			text: 'Si no conoces el tiempo ni te lo piden, elimínalo.',
			tex: 'v^2 = v_0^2 + 2ax',
			say: 'Si el problema no te da el tiempo ni te lo pide, usa la ecuación que no lo tiene. La velocidad final al cuadrado es la inicial al cuadrado, más dos por la aceleración por el desplazamiento. Si el auto frena, la aceleración lleva signo negativo.'
		}
	],
	limits: 'Movimiento en línea recta con aceleración constante. Parte de x = 0.',
	templates: [
		{ name: 'Frenado', make: braking },
		{ name: 'Desde el reposo', make: start },
		{ name: 'Cambio de velocidad', make: change },
		{ name: 'Sin el tiempo', make: timeless },
		{ name: 'Tiempo de reacción', make: reaction },
		{ name: 'Alcance', make: catching }
	]
};
