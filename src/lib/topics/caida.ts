import { num, tex } from '../numbers';
import { fall, G } from '../physics';
import type { Problem, Random, Topic } from './types';

function drop(r: Random): Problem {
	const h = r.pick(10, 100, 5);
	const s = fall(0, h, G);
	return {
		statement: `Se suelta una piedra desde un puente de ${h} m de altura. ¿Cuánto tarda en llegar al agua y con qué rapidez llega?`,
		questions: [
			{
				label: 'Tiempo t',
				unit: 's',
				value: s.flight,
				traps: [
					{ value: Math.sqrt(h / G), why: 'Te faltó el 2: de h = ½gt² sale t = √(2h/g).' },
					{ value: (2 * h) / G, why: 'Ese valor es t². Falta la raíz.' }
				]
			},
			{
				label: 'Rapidez v',
				unit: 'm/s',
				value: s.impact,
				traps: [
					{ value: h / s.flight, why: 'Esa es la velocidad media. Al llegar lleva el doble.' }
				]
			}
		],
		steps: [
			{ text: 'La suelta: su velocidad inicial es cero.', tex: `h = \\tfrac12 gt^2` },
			{
				text: 'Despeja el tiempo.',
				tex: `t = \\sqrt{\\frac{2(${h})}{9{,}81}} = ${tex(s.flight)}\\ \\text{s}`
			},
			{
				text: 'La velocidad crece 9,81 m/s en cada segundo.',
				tex: `v = gt = ${tex(s.impact)}\\ \\text{m/s}`
			}
		],
		setup: { h, v0: 0, g: G }
	};
}

function up(r: Random): Problem {
	const v0 = r.pick(8, 30);
	const s = fall(v0, 0, G);
	return {
		statement: `Desde el suelo se lanza una pelota verticalmente hacia arriba a ${v0} m/s. ¿Qué altura máxima alcanza y cuánto tarda en volver al suelo?`,
		questions: [
			{
				label: 'Altura máxima H',
				unit: 'm',
				value: s.top,
				traps: [{ value: v0 ** 2 / G, why: 'Te faltó el 2 del denominador: H = v₀²/(2g).' }]
			},
			{
				label: 'Tiempo total',
				unit: 's',
				value: s.flight,
				traps: [
					{
						value: v0 / G,
						why: 'Ese es solo el tiempo de subida. Falta la bajada, que dura lo mismo.'
					}
				]
			}
		],
		steps: [
			{
				text: 'Toma positivo hacia arriba: la aceleración es −g. Arriba del todo la velocidad es cero.',
				tex: `0 = v_0^2 - 2gH \\;\\Rightarrow\\; H = \\frac{${v0}^2}{2(9{,}81)} = ${tex(s.top)}\\ \\text{m}`
			},
			{ text: 'Tiempo de subida.', tex: `t_s = \\frac{v_0}{g} = ${tex(v0 / G)}\\ \\text{s}` },
			{
				text: 'Baja en el mismo tiempo en que subió.',
				tex: `t = 2t_s = ${tex(s.flight)}\\ \\text{s}`
			}
		],
		setup: { h: 0, v0, g: G }
	};
}

function down(r: Random): Problem {
	const h = r.pick(20, 100, 5);
	const v = r.pick(4, 18);
	const s = fall(-v, h, G);
	return {
		statement: `Desde una azotea de ${h} m se lanza una pelota verticalmente hacia abajo a ${v} m/s. ¿Con qué rapidez llega al suelo y cuánto tarda?`,
		questions: [
			{
				label: 'Rapidez v',
				unit: 'm/s',
				value: s.impact,
				traps: [
					{
						value: Math.sqrt(2 * G * h),
						why: 'Esa es la rapidez si la soltaran. Falta la velocidad inicial.'
					},
					{
						value: v + Math.sqrt(2 * G * h),
						why: 'Las velocidades no se suman así: se suman sus cuadrados, v² = v₀² + 2gh.'
					}
				]
			},
			{
				label: 'Tiempo t',
				unit: 's',
				value: s.flight,
				traps: [{ value: s.impact / G, why: 'Ya partió con velocidad: t = (v − v₀)/g.' }]
			}
		],
		steps: [
			{
				text: 'Todo va hacia abajo: toma ese sentido como positivo.',
				tex: `v^2 = v_0^2 + 2gh = ${v}^2 + 2(9{,}81)(${h})`
			},
			{ text: 'Saca la raíz.', tex: `v = ${tex(s.impact)}\\ \\text{m/s}` },
			{
				text: 'Despeja el tiempo.',
				tex: `t = \\frac{v - v_0}{g} = \\frac{${tex(s.impact, 4)} - ${v}}{9{,}81} = ${tex(s.flight)}\\ \\text{s}`
			}
		],
		setup: { h, v0: -v, g: G }
	};
}

function roof(r: Random): Problem {
	const h = r.pick(10, 80, 5);
	const v0 = r.pick(6, 25);
	const s = fall(v0, h, G);
	return {
		statement: `Desde el borde de un edificio de ${h} m se lanza una moneda hacia arriba a ${v0} m/s. Al bajar pasa junto al edificio y cae a la calle. ¿Cuánto tiempo está en el aire y a qué altura máxima sobre la calle llega?`,
		questions: [
			{
				label: 'Tiempo t',
				unit: 's',
				value: s.flight,
				traps: [
					{
						value: (2 * v0) / G,
						why: 'Ese es el tiempo hasta volver a la azotea. Falta que baje el edificio.'
					},
					{
						value: fall(-v0, h, G).flight,
						why: 'Pusiste la velocidad inicial hacia abajo. Va hacia arriba: con y positiva hacia arriba, v₀ es positiva y g resta.'
					}
				]
			},
			{
				label: 'Altura máxima',
				unit: 'm',
				value: s.top,
				traps: [
					{
						value: s.top - h,
						why: 'Eso es lo que sube desde la azotea. Suma la altura del edificio.'
					}
				]
			}
		],
		steps: [
			{
				text: 'Pon el origen en la calle y positivo hacia arriba. No hace falta partir el viaje en dos.',
				tex: `y = ${h} + ${v0}t - 4{,}905t^2 = 0`
			},
			{
				text: 'Usa la raíz positiva de la cuadrática.',
				tex: `t = \\frac{v_0 + \\sqrt{v_0^2 + 2gh}}{g} = ${tex(s.flight)}\\ \\text{s}`
			},
			{
				text: 'A la altura del edificio súmale lo que sube.',
				tex: `H = ${h} + \\frac{${v0}^2}{2(9{,}81)} = ${tex(s.top)}\\ \\text{m}`
			}
		],
		setup: { h, v0, g: G }
	};
}

export const caida: Topic = {
	slug: 'caida-libre',
	title: 'Caída libre',
	lead: 'Suelta la pelota, lánzala o llévala a la Luna.',
	key: 'v^2 = v_0^2 - 2g\\,\\Delta y',
	controls: [
		{ key: 'h', label: 'Altura inicial', unit: 'm', min: 0, max: 100, step: 1, initial: 40 },
		{
			key: 'v0',
			label: 'Velocidad inicial (+ arriba)',
			unit: 'm/s',
			min: -20,
			max: 30,
			step: 0.5,
			initial: 12
		},
		{ key: 'g', label: 'Gravedad', unit: 'm/s²', min: 1.62, max: 25, step: 0.01, initial: G }
	],
	duration: (p) => fall(p.v0, p.h, p.g).flight,
	readouts(p, t) {
		const s = fall(p.v0, p.h, p.g);
		return [
			{ label: 'Tiempo', value: t, unit: 's' },
			{ label: 'Altura y', value: Math.max(0, s.at(t).y), unit: 'm' },
			{ label: 'Velocidad v', value: s.at(t).v, unit: 'm/s' },
			{ label: 'Altura máxima', value: s.top, unit: 'm' }
		];
	},
	note(p) {
		const s = fall(p.v0, p.h, p.g);
		if (s.flight < 0.01) return 'Dale altura o velocidad hacia arriba para que la pelota se mueva.';
		const place =
			Math.abs(p.g - 1.62) < 0.1
				? ' Así caería en la Luna.'
				: Math.abs(p.g - 24.8) < 0.3
					? ' Así caería en Júpiter.'
					: '';
		return `Llega al suelo a los ${num(s.flight)} s, a ${num(s.impact)} m/s.${place} La masa no aparece en ninguna fórmula: todo cae igual.`;
	},
	ideas: [
		{
			text: 'Es un MRUV vertical. Con y positiva hacia arriba, la aceleración es −g todo el tiempo: al subir, arriba y al bajar.',
			tex: 'v = v_0 - gt \\qquad y = y_0 + v_0t - \\tfrac12 gt^2',
			say: 'La caída libre es un movimiento uniformemente variado, pero vertical. Si tomas hacia arriba como positivo, la aceleración es menos ge todo el tiempo: al subir, en el punto más alto y al bajar. La velocidad es la inicial menos ge por el tiempo. La altura es la inicial, más la velocidad inicial por el tiempo, menos un medio de ge por el tiempo al cuadrado.'
		},
		{
			text: 'En el punto más alto la velocidad es cero, pero la aceleración no.',
			tex: 'H = y_0 + \\frac{v_0^2}{2g}',
			say: 'En el punto más alto la velocidad es cero, pero la aceleración no. Si también fuera cero, la pelota se quedaría flotando. Si la lanzas hacia arriba, la altura máxima es la altura inicial, más la velocidad inicial al cuadrado dividida entre dos ge.'
		},
		{
			text: 'A la misma altura, sube y baja con la misma rapidez.',
			tex: 'v_{\\text{sube}} = -\\,v_{\\text{baja}}',
			say: 'Al pasar por una misma altura, la rapidez de subida y la de bajada son iguales. Solo cambia el sentido, y por eso cambia el signo de la velocidad.'
		}
	],
	limits: 'Sin resistencia del aire. En los problemas, g = 9,81 m/s².',
	templates: [
		{ name: 'Se suelta', make: drop },
		{ name: 'Hacia arriba', make: up },
		{ name: 'Hacia abajo', make: down },
		{ name: 'Desde un edificio', make: roof }
	]
};
