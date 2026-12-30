import { num, tex } from '../numbers';
import { meeting } from '../physics';
import type { Problem, Random, Topic } from './types';

function convert(r: Random): Problem {
	const v = r.pick(5, 35, 2.5);
	const minutes = r.pick(10, 60, 5);
	const km = (v * minutes * 60) / 1000;
	return {
		statement: `Un bus recorre ${num(km, 4)} km en ${minutes} minutos a velocidad constante. ¿Cuál es su velocidad en km/h y en m/s?`,
		questions: [
			{
				label: 'Velocidad en km/h',
				unit: 'km/h',
				value: v * 3.6,
				traps: [
					{
						value: km / minutes,
						why: 'Eso está en km por minuto. Pasa los minutos a horas: divide entre 60.'
					}
				]
			},
			{
				label: 'Velocidad en m/s',
				unit: 'm/s',
				value: v,
				traps: [{ value: v * 3.6 * 3.6, why: 'Multiplicaste por 3,6. De km/h a m/s se divide.' }]
			}
		],
		steps: [
			{
				text: 'Pasa el tiempo a horas.',
				tex: `t = \\frac{${minutes}}{60} = ${tex(minutes / 60)}\\ \\text{h}`
			},
			{
				text: 'Divide la distancia entre el tiempo.',
				tex: `v = \\frac{x}{t} = \\frac{${tex(km, 4)}}{${tex(minutes / 60)}} = ${tex(v * 3.6)}\\ \\text{km/h}`
			},
			{
				text: 'Un kilómetro tiene 1000 m y una hora 3600 s: divide entre 3,6.',
				tex: `v = \\frac{${tex(v * 3.6)}}{3{,}6} = ${tex(v)}\\ \\text{m/s}`
			}
		],
		setup: { va: v, vb: 0, d: 200 }
	};
}

function opposite(r: Random): Problem {
	const b = r.pick(8, 28);
	const near = r.pick(8, 28);
	// Distintas, para que cada auto recorra su propia distancia.
	const a = near === b ? near + 2 : near;
	const d = r.pick(150, 500, 10);
	const m = meeting(a, -b, d);
	return {
		statement: `Dos autos están separados ${d} m en una carretera recta y van uno hacia el otro. El primero va a ${a} m/s y el segundo a ${b} m/s. ¿En cuánto tiempo se encuentran y a qué distancia de donde estaba el primero?`,
		questions: [
			{
				label: 'Tiempo t',
				unit: 's',
				value: m.t,
				traps: [
					{
						value: d / Math.abs(a - b),
						why: 'Restaste las velocidades. Van en sentidos contrarios: la distancia entre ellos se cierra a la suma.'
					}
				]
			},
			{
				label: 'Distancia x',
				unit: 'm',
				value: m.x,
				traps: [{ value: d - m.x, why: 'Esa es la distancia que recorrió el segundo.' }]
			}
		],
		steps: [
			{
				text: 'Pon el origen en el primer auto. El segundo avanza hacia atrás: su velocidad es negativa.',
				tex: `x_1 = ${a}t \\qquad x_2 = ${d} - ${b}t`
			},
			{
				text: 'Se encuentran cuando están en la misma posición.',
				tex: `${a}t = ${d} - ${b}t \\;\\Rightarrow\\; t = \\frac{${d}}{${a} + ${b}} = ${tex(m.t)}\\ \\text{s}`
			},
			{
				text: 'Reemplaza en cualquiera de las dos.',
				tex: `x = ${a}\\cdot ${tex(m.t, 4)} = ${tex(m.x)}\\ \\text{m}`
			}
		],
		setup: { va: a, vb: -b, d }
	};
}

function chase(r: Random): Problem {
	const b = r.pick(8, 25);
	const a = b + r.pick(4, 14);
	const d = r.pick(40, 200, 10);
	const m = meeting(a, b, d);
	return {
		statement: `Una patrulla a ${a} m/s persigue a un auto que va a ${b} m/s en el mismo sentido y le lleva ${d} m de ventaja. Las dos velocidades son constantes. ¿En cuánto tiempo lo alcanza y qué distancia recorre la patrulla?`,
		questions: [
			{
				label: 'Tiempo t',
				unit: 's',
				value: m.t,
				traps: [
					{
						value: d / (a + b),
						why: 'Sumaste las velocidades. Van en el mismo sentido: la ventaja se cierra a la diferencia.'
					},
					{
						value: d / a,
						why: 'Ese es el tiempo si el auto estuviera quieto. Mientras tanto, él también avanza.'
					}
				]
			},
			{ label: 'Distancia x', unit: 'm', value: m.x }
		],
		steps: [
			{
				text: 'Pon el origen en la patrulla. El auto empieza adelantado.',
				tex: `x_1 = ${a}t \\qquad x_2 = ${d} + ${b}t`
			},
			{
				text: 'Lo alcanza cuando las posiciones son iguales.',
				tex: `${a}t = ${d} + ${b}t \\;\\Rightarrow\\; t = \\frac{${d}}{${a} - ${b}} = ${tex(m.t)}\\ \\text{s}`
			},
			{
				text: 'Calcula lo que recorrió la patrulla.',
				tex: `x = ${a}\\cdot ${tex(m.t, 4)} = ${tex(m.x)}\\ \\text{m}`
			}
		],
		setup: { va: a, vb: b, d }
	};
}

function average(r: Random): Problem {
	const go = r.pick(40, 100, 10);
	const back = go + r.pick(20, 50, 10) * (go > 70 ? -1 : 1);
	const d = r.pick(60, 240, 20);
	const mean = (2 * go * back) / (go + back);
	const time = d / go + d / back;
	return {
		statement: `Un camión va a una ciudad que está a ${d} km a ${go} km/h y regresa por el mismo camino a ${back} km/h. ¿Cuánto dura el viaje completo y cuál es su rapidez media?`,
		questions: [
			{ label: 'Tiempo total', unit: 'h', value: time },
			{
				label: 'Rapidez media',
				unit: 'km/h',
				value: mean,
				traps: [
					{
						value: (go + back) / 2,
						why: 'Promediaste las dos rapideces. Pasa más tiempo en el tramo lento, así que ese pesa más.'
					},
					{
						value: d / time,
						why: 'Contaste solo la ida. El camión recorre la distancia dos veces.'
					}
				]
			}
		],
		steps: [
			{
				text: 'Calcula el tiempo de cada tramo.',
				tex: `t_1 = \\frac{${d}}{${go}} = ${tex(d / go)}\\ \\text{h} \\qquad t_2 = \\frac{${d}}{${back}} = ${tex(d / back)}\\ \\text{h}`
			},
			{ text: 'Súmalos.', tex: `t = ${tex(time)}\\ \\text{h}` },
			{
				text: 'La rapidez media es toda la distancia entre todo el tiempo. La velocidad media sería cero: volvió al punto de partida.',
				tex: `\\bar v = \\frac{2(${d})}{${tex(time, 4)}} = ${tex(mean)}\\ \\text{km/h}`
			}
		]
	};
}

export const mru: Topic = {
	slug: 'mru',
	title: 'MRU',
	lead: 'Dos autos a velocidad constante. Haz que se encuentren.',
	key: 'x = x_0 + vt',
	controls: [
		{
			key: 'va',
			label: 'Velocidad del auto A',
			unit: 'm/s',
			min: 0,
			max: 40,
			step: 0.5,
			initial: 20
		},
		{
			key: 'vb',
			label: 'Velocidad del auto B',
			unit: 'm/s',
			min: -40,
			max: 40,
			step: 0.5,
			initial: -12
		},
		{ key: 'd', label: 'Separación inicial', unit: 'm', min: 0, max: 500, step: 10, initial: 200 }
	],
	duration(p) {
		const m = meeting(p.va, p.vb, p.d);
		return m.meets && m.t > 0 ? Math.min(m.t * 1.3, 60) : 10;
	},
	readouts: (p, t) => [
		{ label: 'Tiempo', value: t, unit: 's' },
		{ label: 'Posición de A', value: p.va * t, unit: 'm' },
		{ label: 'Posición de B', value: p.d + p.vb * t, unit: 'm' },
		{ label: 'Separación', value: Math.abs(p.d + (p.vb - p.va) * t), unit: 'm' }
	],
	note(p) {
		const m = meeting(p.va, p.vb, p.d);
		if (!m.meets) return 'No se encuentran: A tiene que ir más rápido que B para alcanzarlo.';
		return `Se encuentran a los ${num(m.t)} s, a ${num(m.x)} m de la salida de A. En la gráfica es donde se cruzan las rectas.`;
	},
	ideas: [
		{
			text: 'A velocidad constante, recorre lo mismo en cada segundo.',
			tex: 'v = \\frac{\\Delta x}{\\Delta t} \\qquad x = x_0 + vt',
			say: 'En el movimiento rectilíneo uniforme la velocidad no cambia. Por eso recorre la misma distancia en cada segundo. La velocidad es el desplazamiento dividido entre el tiempo. La posición es la posición inicial más la velocidad por el tiempo.'
		},
		{
			text: 'Para un encuentro, escribe la posición de cada uno desde el mismo origen e iguálalas.',
			tex: 'x_A = x_B \\;\\Rightarrow\\; t = \\frac{d}{v_A - v_B}',
			say: 'En un problema de encuentro, elige un solo origen y escribe la posición de cada auto. Se encuentran cuando las dos posiciones son iguales. Al despejar, el tiempo es la separación dividida entre la velocidad de A menos la velocidad de B. Si van uno contra el otro, la velocidad de B es negativa, y por eso las rapideces terminan sumándose.'
		},
		{
			text: 'La rapidez media usa la distancia total y el tiempo total. No es el promedio de las rapideces.',
			tex: '\\bar v = \\frac{\\text{distancia total}}{\\text{tiempo total}}',
			say: 'La rapidez media es la distancia total dividida entre el tiempo total. No es el promedio de las rapideces. Si vas lento y vuelves rápido, pasas más tiempo en el tramo lento, y ese tramo pesa más.'
		},
		{
			text: 'Para cambiar de unidades, divide o multiplica por 3,6.',
			tex: '1\\ \\text{m/s} = 3{,}6\\ \\text{km/h}',
			say: 'Un metro por segundo equivale a tres coma seis kilómetros por hora. De kilómetros por hora a metros por segundo, divide entre tres coma seis. Al revés, multiplica.'
		}
	],
	limits: 'Movimiento en línea recta con velocidad constante. A sale de x = 0.',
	templates: [
		{ name: 'Velocidad y unidades', make: convert },
		{ name: 'Encuentro de frente', make: opposite },
		{ name: 'Persecución', make: chase },
		{ name: 'Rapidez media', make: average }
	]
};
