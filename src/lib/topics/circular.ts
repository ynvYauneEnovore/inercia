import { num, tex } from '../numbers';
import { spin } from '../physics';
import type { Problem, Random, Topic } from './types';

const TURN = 2 * Math.PI;
const fromRpm = (rpm: number) => (rpm * TURN) / 60;

function uniform(r: Random): Problem {
	const rpm = r.pick(30, 110, 5);
	const R = r.pick(0.2, 1.5, 0.1);
	const w = fromRpm(rpm);
	return {
		statement: `Un disco de ${num(R)} m de radio gira a ${rpm} rpm constantes. ¿Cuál es su velocidad angular y qué rapidez tiene un punto del borde?`,
		questions: [
			{
				label: 'Velocidad angular ω',
				unit: 'rad/s',
				value: w,
				traps: [
					{ value: rpm / 60, why: 'Eso son vueltas por segundo. Cada vuelta tiene 2π radianes.' },
					{ value: rpm * TURN, why: 'Eso son radianes por minuto. Divide entre 60.' }
				]
			},
			{
				label: 'Rapidez v',
				unit: 'm/s',
				value: w * R,
				traps: [{ value: rpm * R, why: 'Usaste las rpm. En v = ωR, ω va en rad/s.' }]
			}
		],
		steps: [
			{
				text: 'Pasa de vueltas por minuto a radianes por segundo.',
				tex: `\\omega = ${rpm}\\cdot\\frac{2\\pi}{60} = ${tex(w)}\\ \\text{rad/s}`
			},
			{
				text: 'La rapidez del borde es ω por el radio.',
				tex: `v = \\omega R = ${tex(w, 4)}\\cdot ${tex(R)} = ${tex(w * R)}\\ \\text{m/s}`
			}
		],
		setup: { R, w0: w, alpha: 0 }
	};
}

function centripetal(r: Random): Problem {
	const R = r.pick(0.4, 2, 0.1);
	const w = r.pick(2, 11, 0.5);
	const v = w * R;
	return {
		statement: `Una piedra atada a una cuerda de ${num(R)} m gira en un círculo horizontal con rapidez constante de ${num(v)} m/s. Halla su aceleración centrípeta y el tiempo que tarda en dar una vuelta.`,
		questions: [
			{
				label: 'Aceleración',
				unit: 'm/s²',
				value: (v * v) / R,
				traps: [
					{
						value: 0,
						why: 'La rapidez es constante, pero la dirección cambia: sí hay aceleración, hacia el centro.'
					},
					{ value: v / R, why: 'Esa es la velocidad angular. La aceleración es v²/R.' }
				]
			},
			{
				label: 'Período T',
				unit: 's',
				value: TURN / w,
				traps: [
					{
						value: w / TURN,
						why: 'Esa es la frecuencia, en vueltas por segundo. El período es su inverso.'
					}
				]
			}
		],
		steps: [
			{
				text: 'La aceleración apunta al centro.',
				tex: `a_c = \\frac{v^2}{R} = \\frac{(${tex(v)})^2}{${tex(R)}} = ${tex((v * v) / R)}\\ \\text{m/s}^2`
			},
			{
				text: 'En una vuelta recorre la circunferencia.',
				tex: `T = \\frac{2\\pi R}{v} = ${tex(TURN / w)}\\ \\text{s}`
			}
		],
		setup: { R, w0: w, alpha: 0 }
	};
}

function speeding(r: Random): Problem {
	const alpha = r.pick(0.5, 3, 0.25);
	const t = r.pick(3, 8);
	const s = spin(0, alpha, 1);
	return {
		statement: `Una rueda parte del reposo con aceleración angular constante de ${num(alpha)} rad/s². ¿Qué velocidad angular tiene a los ${t} s y cuántas vueltas ha dado?`,
		questions: [
			{ label: 'Velocidad angular ω', unit: 'rad/s', value: s.at(t).w },
			{
				label: 'Vueltas dadas',
				unit: 'vueltas',
				value: s.at(t).angle / TURN,
				traps: [
					{ value: s.at(t).angle, why: 'Eso está en radianes. Divide entre 2π.' },
					{ value: (2 * s.at(t).angle) / TURN, why: 'Te faltó el ½ de θ = ½αt².' }
				]
			}
		],
		steps: [
			{
				text: 'Es como el MRUV, con ángulos.',
				tex: `\\omega = \\alpha t = ${tex(alpha)}\\cdot ${t} = ${tex(alpha * t)}\\ \\text{rad/s}`
			},
			{
				text: 'Calcula el ángulo girado.',
				tex: `\\theta = \\tfrac12\\alpha t^2 = ${tex(s.at(t).angle)}\\ \\text{rad}`
			},
			{
				text: 'Pásalo a vueltas.',
				tex: `\\frac{${tex(s.at(t).angle, 4)}}{2\\pi} = ${tex(s.at(t).angle / TURN)}`
			}
		],
		setup: { R: 1, w0: 0, alpha }
	};
}

function braking(r: Random): Problem {
	const rpm = r.pick(40, 110, 5);
	const t = r.pick(3, 8);
	const w = fromRpm(rpm);
	const turns = (w * t) / 2 / TURN;
	return {
		statement: `Un ventilador gira a ${rpm} rpm. Al apagarlo se detiene en ${t} s con desaceleración constante. ¿Cuál es su aceleración angular y cuántas vueltas da antes de parar?`,
		questions: [
			{
				label: 'Aceleración α',
				unit: 'rad/s²',
				value: -w / t,
				traps: [
					{
						value: w / t,
						why: 'El número está bien, pero frena: la aceleración angular es negativa.'
					},
					{ value: -rpm / t, why: 'Usaste las rpm. Pásalas primero a rad/s.' }
				]
			},
			{
				label: 'Vueltas dadas',
				unit: 'vueltas',
				value: turns,
				traps: [
					{
						value: turns * 2,
						why: 'Usaste θ = ωt, como si no frenara. En promedio gira a la mitad.'
					},
					{ value: turns * TURN, why: 'Eso está en radianes. Divide entre 2π.' }
				]
			}
		],
		steps: [
			{
				text: 'Pasa a rad/s.',
				tex: `\\omega_0 = ${rpm}\\cdot\\frac{2\\pi}{60} = ${tex(w)}\\ \\text{rad/s}`
			},
			{
				text: 'Termina en reposo.',
				tex: `\\alpha = \\frac{0 - \\omega_0}{t} = \\frac{-${tex(w, 4)}}{${t}} = ${tex(-w / t)}\\ \\text{rad/s}^2`
			},
			{
				text: 'Con la velocidad angular media halla el ángulo.',
				tex: `\\theta = \\frac{\\omega_0 + 0}{2}\\,t = ${tex((w * t) / 2)}\\ \\text{rad}`
			},
			{ text: 'Pásalo a vueltas.', tex: `\\frac{\\theta}{2\\pi} = ${tex(turns)}` }
		],
		setup: { R: 1, w0: w, alpha: -w / t }
	};
}

export const circular: Topic = {
	slug: 'movimiento-circular',
	title: 'Circular: MCU y MCUV',
	lead: 'Gira parejo o acelera. La flecha hacia el centro siempre está.',
	key: 'a_c = \\frac{v^2}{R} = \\omega^2R',
	controls: [
		{ key: 'R', label: 'Radio', unit: 'm', min: 0.2, max: 2, step: 0.1, initial: 1.2 },
		{
			key: 'w0',
			label: 'Velocidad angular inicial',
			unit: 'rad/s',
			min: 0,
			max: 12,
			step: 0.1,
			initial: 2.5
		},
		{
			key: 'alpha',
			label: 'Aceleración angular',
			unit: 'rad/s²',
			min: -5,
			max: 5,
			step: 0.05,
			initial: 0
		}
	],
	duration: (p) => spin(p.w0, p.alpha, p.R).duration,
	readouts(p, t) {
		const now = spin(p.w0, p.alpha, p.R).at(t);
		return [
			{ label: 'Vueltas', value: now.angle / TURN, unit: '' },
			{ label: 'ω', value: now.w, unit: 'rad/s' },
			{ label: 'Rapidez v', value: now.v, unit: 'm/s' },
			{ label: 'Centrípeta', value: now.ac, unit: 'm/s²' },
			{ label: 'Tangencial', value: now.at, unit: 'm/s²' }
		];
	},
	note(p) {
		if (p.w0 === 0 && p.alpha <= 0) return 'Está en reposo. Dale velocidad o aceleración positiva.';
		if (p.alpha === 0)
			return `Es un MCU: da una vuelta cada ${num(TURN / p.w0)} s. La rapidez no cambia, pero la dirección sí, y por eso hay aceleración. Mueve la aceleración angular y será un MCUV.`;
		if (p.alpha < 0) return `Frena hasta parar a los ${num(-p.w0 / p.alpha)} s.`;
		return 'Es un MCUV: además de la centrípeta aparece una aceleración tangencial, que cambia la rapidez.';
	},
	ideas: [
		{
			text: 'Cada vuelta son 2π radianes.',
			tex: '\\omega = \\frac{\\Delta\\theta}{\\Delta t} \\qquad v = \\omega R \\qquad T = \\frac{2\\pi}{\\omega}',
			say: 'Una vuelta completa son dos pi radianes. La velocidad angular, omega, es el ángulo girado dividido entre el tiempo. La rapidez es omega por el radio: a la misma omega, un punto más lejos del centro va más rápido. El período es lo que tarda una vuelta: dos pi dividido entre omega.'
		},
		{
			text: 'Para girar hace falta una aceleración hacia el centro, aunque la rapidez no cambie.',
			tex: 'a_c = \\frac{v^2}{R} = \\omega^2R',
			say: 'Aunque la rapidez no cambie, la dirección sí cambia. Por eso hay una aceleración, y apunta hacia el centro: se llama centrípeta. Es la rapidez al cuadrado dividida entre el radio. También es omega al cuadrado por el radio.'
		},
		{
			text: 'El MCUV usa las ecuaciones del MRUV con ángulos.',
			tex: '\\omega = \\omega_0 + \\alpha t \\qquad \\theta = \\omega_0t + \\tfrac12\\alpha t^2',
			say: 'Si el giro acelera de manera constante, usa las mismas ecuaciones del movimiento variado, pero con ángulos. Omega final es omega inicial más alfa por el tiempo. El ángulo es omega inicial por el tiempo, más un medio de alfa por el tiempo al cuadrado.'
		},
		{
			text: 'La aceleración total combina la centrípeta y la tangencial, que son perpendiculares.',
			tex: 'a_t = \\alpha R \\qquad a = \\sqrt{a_c^2 + a_t^2}',
			say: 'Cuando la rapidez cambia aparece otra aceleración, la tangencial, que es alfa por el radio. La centrípeta cambia la dirección y la tangencial cambia la rapidez. Como son perpendiculares, la total sale por Pitágoras.'
		}
	],
	limits:
		'Eje fijo. Las flechas comparan cada magnitud con su valor máximo; el tamaño del disco no está a escala.',
	templates: [
		{ name: 'MCU: de rpm a m/s', make: uniform },
		{ name: 'MCU: centrípeta', make: centripetal },
		{ name: 'MCUV: arranque', make: speeding },
		{ name: 'MCUV: frenado', make: braking }
	]
};
