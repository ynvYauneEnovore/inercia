import { num, tex } from '../numbers';
import { G, ramp } from '../physics';
import type { Problem, Random, Topic } from './types';

function slide(r: Random): Problem {
	const m = r.pick(1, 8);
	const h = r.pick(1, 5, 0.2);
	const mu = r.pick(0.2, 0.6, 0.05);
	const s = ramp(m, h, mu);
	return {
		statement: `Un bloque de ${m} kg se suelta desde ${num(h)} m de altura en una rampa sin roce. Abajo sigue por un piso horizontal con μk = ${num(mu)}. ¿Con qué velocidad llega al pie de la rampa y qué distancia avanza por el piso?`,
		questions: [
			{
				label: 'Velocidad v',
				unit: 'm/s',
				value: s.speed,
				traps: [
					{ value: Math.sqrt(G * h), why: 'Te faltó el 2: de mgh = ½mv² sale v = √(2gh).' },
					{ value: 2 * G * h, why: 'Ese valor es v². Falta la raíz.' }
				]
			},
			{
				label: 'Distancia d',
				unit: 'm',
				value: s.stop,
				traps: [{ value: h * mu, why: 'La relación está al revés: con más roce avanza menos.' }]
			}
		],
		steps: [
			{
				text: 'En la rampa no hay roce: la energía potencial se vuelve cinética. La masa se cancela.',
				tex: `mgh = \\tfrac12 mv^2`
			},
			{
				text: 'Despeja la velocidad.',
				tex: `v = \\sqrt{2gh} = \\sqrt{2(9{,}81)(${tex(h)})} = ${tex(s.speed)}\\ \\text{m/s}`
			},
			{
				text: 'En el piso, el roce quita toda esa energía.',
				tex: `\\tfrac12 mv^2 = \\mu_k mg\\,d`
			},
			{
				text: 'Como ½mv² = mgh, la distancia sale directa.',
				tex: `d = \\frac{h}{\\mu_k} = \\frac{${tex(h)}}{${tex(mu)}} = ${tex(s.stop)}\\ \\text{m}`
			}
		],
		setup: { m, h, mu }
	};
}

function height(r: Random): Problem {
	const m = r.pick(1, 10);
	const d = r.pick(4, 10);
	const mu = r.pick(0.2, 0.5, 0.05);
	const h = mu * d;
	const heat = m * G * h;
	return {
		statement: `Se quiere que un paquete de ${m} kg baje por una rampa sin roce y se detenga justo a ${d} m del pie, sobre un piso con μk = ${num(mu)}. ¿Desde qué altura hay que soltarlo y cuánta energía disipa el roce?`,
		questions: [
			{
				label: 'Altura h',
				unit: 'm',
				value: h,
				traps: [{ value: d / mu, why: 'La relación está al revés: h = μk·d.' }]
			},
			{
				label: 'Energía disipada',
				unit: 'J',
				value: heat,
				traps: [
					{
						value: -heat,
						why: 'El trabajo del roce es negativo, pero la energía disipada se da en positivo.'
					},
					{ value: m * h, why: 'Te faltó multiplicar por g.' }
				]
			}
		],
		steps: [
			{
				text: 'Compara el inicio con el final. En ambos está en reposo, así que toda la energía potencial la quitó el roce.',
				tex: `mgh = \\mu_k mg\\,d`
			},
			{
				text: 'La masa y g se cancelan.',
				tex: `h = \\mu_k d = ${tex(mu)}\\cdot ${d} = ${tex(h)}\\ \\text{m}`
			},
			{
				text: 'La energía disipada es la que tenía al principio.',
				tex: `Q = mgh = ${m}(9{,}81)(${tex(h)}) = ${tex(heat)}\\ \\text{J}`
			}
		],
		setup: { m, h: Number(h.toFixed(4)), mu }
	};
}

export const energia: Topic = {
	slug: 'energia',
	title: 'Trabajo y energía',
	lead: 'Lo que baja en un tubo sube en otro: la energía cambia de forma.',
	key: 'mgh = \\tfrac12 mv^2 + Q',
	controls: [
		{ key: 'm', label: 'Masa', unit: 'kg', min: 0.5, max: 10, step: 0.5, initial: 4 },
		{ key: 'h', label: 'Altura', unit: 'm', min: 0.5, max: 5, step: 0.1, initial: 3 },
		{ key: 'mu', label: 'Roce del piso μk', unit: '', min: 0.2, max: 1, step: 0.01, initial: 0.4 }
	],
	duration: (p) => ramp(p.m, p.h, p.mu).duration,
	readouts(p, t) {
		const now = ramp(p.m, p.h, p.mu).at(t);
		return [
			{ label: 'Potencial U', value: now.potential, unit: 'J' },
			{ label: 'Cinética K', value: now.kinetic, unit: 'J' },
			{ label: 'Disipada Q', value: now.heat, unit: 'J' },
			{ label: 'Velocidad', value: now.v, unit: 'm/s' }
		];
	},
	note(p) {
		const s = ramp(p.m, p.h, p.mu);
		return `Se detiene a ${num(s.stop)} m del pie de la rampa. Cambia la masa: hay más energía, pero la distancia es la misma.`;
	},
	ideas: [
		{
			text: 'El trabajo de la fuerza neta es el cambio de energía cinética.',
			tex: 'W_{\\text{neto}} = \\tfrac12 mv^2 - \\tfrac12 mv_0^2',
			say: 'El trabajo de la fuerza neta es igual al cambio de energía cinética. Es decir, un medio de la masa por la velocidad final al cuadrado, menos un medio de la masa por la velocidad inicial al cuadrado.'
		},
		{
			text: 'Sin roce, la energía mecánica se conserva. Solo importa la altura, no la forma de la rampa.',
			tex: 'mgh_1 + \\tfrac12 mv_1^2 = mgh_2 + \\tfrac12 mv_2^2',
			say: 'Si no hay roce, la energía mecánica se conserva. La potencial más la cinética del principio es igual a la potencial más la cinética del final. La potencial es masa por ge por altura. Solo importa la altura, no la forma de la rampa.'
		},
		{
			text: 'Con roce, lo que falta es la energía disipada.',
			tex: 'Q = f_k\\,d = \\mu_k N d',
			say: 'Si hay roce, parte de la energía mecánica se convierte sobre todo en calor. En el piso, esa energía disipada es la fuerza de roce por la distancia. Y la fuerza de roce es el coeficiente cinético por la normal.'
		}
	],
	limits: 'Rampa sin roce, a 35°, y paso al piso sin golpe. No hay resistencia del aire.',
	templates: [
		{ name: 'Velocidad y frenado', make: slide },
		{ name: 'Altura necesaria', make: height }
	]
};
