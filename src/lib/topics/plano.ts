import { num, tex } from '../numbers';
import { deg, G, incline, rad } from '../physics';
import type { Problem, Random, Topic } from './types';

function sliding(r: Random): Problem {
	const m = r.pick(2, 20);
	const angle = r.pick(30, 55, 5);
	const mu = r.pick(0.1, 0.4, 0.05);
	const s = incline(m, angle, mu, mu);
	return {
		statement: `Una caja de ${m} kg baja deslizándose por una rampa inclinada ${angle}°. El coeficiente de roce cinético es ${num(mu)}. Halla la fuerza normal y la aceleración de la caja.`,
		questions: [
			{
				label: 'Normal N',
				unit: 'N',
				value: s.normal,
				traps: [
					{
						value: s.weight,
						why: 'Pusiste N = mg. En una rampa la normal solo equilibra la parte del peso perpendicular al plano.'
					},
					{
						value: s.pull,
						why: 'Cambiaste seno por coseno. La componente perpendicular es mg cos θ.'
					}
				]
			},
			{
				label: 'Aceleración a',
				unit: 'm/s²',
				value: s.a,
				traps: [
					{
						value: G * Math.sin(rad(angle)),
						why: 'Olvidaste el roce: esa es la aceleración en una rampa lisa.'
					},
					{
						value: (s.pull + s.friction) / m,
						why: 'Sumaste el roce. Se opone al movimiento, así que se resta.'
					}
				]
			}
		],
		steps: [
			{
				text: 'Gira los ejes: x a lo largo de la rampa, hacia abajo, y y perpendicular a ella. Perpendicular a la rampa no hay aceleración.',
				tex: `N = mg\\cos\\theta = ${m}(9{,}81)\\cos ${angle}^\\circ = ${tex(s.normal)}\\ \\text{N}`
			},
			{
				text: 'Calcula el roce cinético, que apunta rampa arriba.',
				tex: `f_k = \\mu_k N = ${tex(mu)}\\cdot ${tex(s.normal, 4)} = ${tex(s.friction)}\\ \\text{N}`
			},
			{
				text: 'Aplica la segunda ley a lo largo de la rampa.',
				tex: `mg\\sin\\theta - f_k = ma`
			},
			{
				text: 'Al despejar, la masa se cancela.',
				tex: `a = g(\\sin\\theta - \\mu_k\\cos\\theta) = ${tex(s.a)}\\ \\text{m/s}^2`
			}
		],
		setup: { m, angle, muS: mu, muK: mu }
	};
}

function limit(r: Random): Problem {
	const m = r.pick(2, 20);
	const mu = r.pick(0.2, 0.9, 0.05);
	const angle = deg(Math.atan(mu));
	const friction = m * G * Math.sin(rad(angle));
	return {
		statement: `Un libro de ${m} kg descansa sobre una tabla que se va inclinando despacio. El coeficiente de roce estático es ${num(mu)}. ¿A qué ángulo empieza a deslizar y cuánto vale el roce justo antes?`,
		questions: [
			{
				label: 'Ángulo θ',
				unit: '°',
				value: angle,
				traps: [
					{
						value: deg(Math.asin(mu)),
						why: 'Usaste el seno. Al dividir las dos ecuaciones queda la tangente.'
					},
					{ value: Math.atan(mu), why: 'Tu calculadora está en radianes.' }
				]
			},
			{
				label: 'Roce f',
				unit: 'N',
				value: friction,
				traps: [{ value: mu * m * G, why: 'Usaste N = mg. La tabla está inclinada: N = mg cos θ.' }]
			}
		],
		steps: [
			{
				text: 'Justo antes de deslizar sigue en equilibrio y el roce está en su máximo.',
				tex: 'mg\\sin\\theta = f \\qquad N = mg\\cos\\theta \\qquad f = \\mu_s N'
			},
			{
				text: 'Divide las ecuaciones: la masa y g se cancelan.',
				tex: `\\tan\\theta = \\mu_s \\;\\Rightarrow\\; \\theta = \\arctan ${tex(mu)} = ${tex(angle)}^\\circ`
			},
			{
				text: 'Con el ángulo, calcula el roce.',
				tex: `f = mg\\sin\\theta = ${m}(9{,}81)\\sin ${tex(angle)}^\\circ = ${tex(friction)}\\ \\text{N}`
			}
		],
		setup: {
			m,
			angle: Math.round(angle * 10) / 10,
			muS: mu,
			muK: Math.round((mu - 0.1) * 100) / 100
		}
	};
}

export const plano: Topic = {
	slug: 'plano-inclinado',
	title: 'Plano inclinado',
	lead: 'Sube el ángulo hasta que el roce ya no aguante.',
	key: '\\textstyle\\sum \\vec F = m\\vec a',
	controls: [
		{ key: 'm', label: 'Masa', unit: 'kg', min: 1, max: 20, step: 0.5, initial: 5 },
		{ key: 'angle', label: 'Ángulo', unit: '°', min: 0, max: 60, step: 0.5, initial: 32 },
		{ key: 'muS', label: 'Roce estático μs', unit: '', min: 0, max: 1, step: 0.01, initial: 0.4 },
		{ key: 'muK', label: 'Roce cinético μk', unit: '', min: 0, max: 1, step: 0.01, initial: 0.25 }
	],
	duration(p) {
		const s = incline(p.m, p.angle, p.muS, p.muK);
		return s.a > 0.01 ? Math.sqrt((2 * RUN) / s.a) : 0;
	},
	readouts(p, t) {
		const s = incline(p.m, p.angle, p.muS, p.muK);
		return [
			{ label: 'Normal', value: s.normal, unit: 'N' },
			{ label: 'Peso a lo largo', value: s.pull, unit: 'N' },
			{ label: 'Roce', value: s.friction, unit: 'N' },
			{ label: 'Aceleración', value: s.a, unit: 'm/s²' },
			{ label: 'Velocidad', value: s.a * t, unit: 'm/s' }
		];
	},
	note(p) {
		const s = incline(p.m, p.angle, p.muS, p.muK);
		const limitAngle = num(deg(Math.atan(p.muS)));
		if (!s.slides)
			return `No desliza: el roce estático puede llegar a ${num(s.holdMax)} N y solo hacen falta ${num(s.pull)} N. Cede al pasar de ${limitAngle}°.`;
		const start = `Desliza, porque pasó de ${limitAngle}°. Cambia la masa: la aceleración no se mueve.`;
		return p.muK > p.muS
			? `${start} El roce cinético no supera al estático, así que se usa μk = ${num(p.muS)}.`
			: start;
	},
	ideas: [
		{
			text: 'Gira los ejes para que sigan la rampa. Así solo hay que descomponer el peso: Fx a lo largo y Fy perpendicular.',
			tex: 'F_x = mg\\sin\\theta \\qquad F_y = mg\\cos\\theta',
			say: 'En un plano inclinado conviene girar los ejes para que sigan la rampa. Así solo descompones el peso. La parte que va a lo largo de la rampa es eme ge por el seno del ángulo. La parte perpendicular es eme ge por el coseno del ángulo.'
		},
		{
			text: 'El roce estático se ajusta a lo que haga falta, hasta un máximo.',
			tex: 'f_s \\le \\mu_s N',
			say: 'El roce estático no tiene un valor fijo. Se ajusta a lo que haga falta para que la caja no se mueva, hasta un máximo. Ese máximo es el coeficiente estático por la normal.'
		},
		{
			text: 'Cuando ya desliza, el roce cinético es constante.',
			tex: 'f_k = \\mu_k N \\qquad a = g(\\sin\\theta - \\mu_k\\cos\\theta)',
			say: 'Cuando la caja ya desliza, el roce cinético es constante: el coeficiente cinético por la normal. La aceleración es ge, por el seno del ángulo menos el coeficiente cinético por el coseno del ángulo. La masa se cancela: una caja pesada y una liviana bajan igual.'
		}
	],
	limits:
		'La caja se suelta en reposo, no vuelca y no hay resistencia del aire. La rampa dibujada mide 4 m.',
	templates: [
		{ name: 'Aceleración con roce', make: sliding },
		{ name: 'Ángulo límite', make: limit }
	]
};

/** Largo de la rampa que se recorre, en metros. */
export const RUN = 4;
