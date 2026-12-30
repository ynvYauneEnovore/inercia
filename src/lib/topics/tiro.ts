import { num, tex } from '../numbers';
import { G, polar, projectile } from '../physics';
import type { Problem, Random, Topic } from './types';

function level(r: Random): Problem {
	const v0 = r.pick(12, 38);
	const angle = r.pick(25, 70, 5);
	const s = projectile(v0, angle, 0);
	return {
		statement: `Un futbolista patea la pelota desde el suelo a ${v0} m/s con un ángulo de ${angle}° sobre la horizontal. La cancha es plana y no hay resistencia del aire. ¿Qué altura máxima alcanza y a qué distancia cae?`,
		questions: [
			{
				label: 'Altura máxima H',
				unit: 'm',
				value: s.top,
				traps: [
					{
						value: s.vx ** 2 / (2 * G),
						why: 'Usaste el coseno. La altura depende de la componente vertical: v₀ sen θ.'
					},
					{
						value: v0 ** 2 / (2 * G),
						why: 'Usaste toda la velocidad. Solo la componente vertical hace subir la pelota.'
					}
				]
			},
			{
				label: 'Alcance R',
				unit: 'm',
				value: s.range,
				traps: [
					{
						value: s.range / 2,
						why: 'Usaste el tiempo de subida. La pelota también tarda en bajar: el vuelo dura el doble.'
					}
				]
			}
		],
		steps: [
			{
				text: 'Separa la velocidad inicial en sus componentes.',
				tex: `v_{0x} = ${v0}\\cos ${angle}^\\circ = ${tex(s.vx, 4)} \\qquad v_{0y} = ${v0}\\sin ${angle}^\\circ = ${tex(s.vy, 4)}\\ \\text{m/s}`
			},
			{
				text: 'En el punto más alto la velocidad vertical es cero.',
				tex: `H = \\frac{v_{0y}^2}{2g} = \\frac{(${tex(s.vy, 4)})^2}{2(9{,}81)} = ${tex(s.top)}\\ \\text{m}`
			},
			{
				text: 'Sube y baja en el mismo tiempo, porque sale y cae a la misma altura.',
				tex: `t = \\frac{2v_{0y}}{g} = ${tex(s.flight)}\\ \\text{s}`
			},
			{
				text: 'En horizontal la velocidad no cambia.',
				tex: `R = v_{0x}\\,t = ${tex(s.range)}\\ \\text{m}`
			}
		],
		setup: { v0, angle, h: 0 }
	};
}

function horizontal(r: Random): Problem {
	const v0 = r.pick(6, 25);
	const h = r.pick(10, 60, 2);
	const s = projectile(v0, 0, h);
	return {
		statement: `Una piedra sale horizontalmente a ${v0} m/s desde el borde de un barranco de ${h} m de altura. ¿Cuánto tarda en llegar al suelo y a qué distancia de la base cae?`,
		questions: [
			{
				label: 'Tiempo t',
				unit: 's',
				value: s.flight,
				traps: [
					{
						value: h / v0,
						why: 'Dividiste la altura entre la velocidad horizontal. La caída es vertical y solo depende de g.'
					},
					{ value: Math.sqrt(h / G), why: 'Te faltó el 2: de h = ½gt² sale t = √(2h/g).' }
				]
			},
			{ label: 'Distancia x', unit: 'm', value: s.range }
		],
		steps: [
			{
				text: 'Sale horizontal: su velocidad vertical inicial es cero y cae como si la soltaran.',
				tex: `h = \\tfrac12 gt^2`
			},
			{
				text: 'Despeja el tiempo.',
				tex: `t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{2(${h})}{9{,}81}} = ${tex(s.flight)}\\ \\text{s}`
			},
			{
				text: 'Mientras cae, avanza a velocidad constante.',
				tex: `x = v_0t = ${v0}\\cdot ${tex(s.flight, 4)} = ${tex(s.range)}\\ \\text{m}`
			}
		],
		setup: { v0, angle: 0, h }
	};
}

function cliff(r: Random): Problem {
	const v0 = r.pick(10, 30);
	const angle = r.pick(20, 60, 5);
	const h = r.pick(10, 50, 5);
	const s = projectile(v0, angle, h);
	return {
		statement: `Desde la azotea de un edificio de ${h} m se lanza una pelota a ${v0} m/s, ${angle}° por encima de la horizontal. ¿Cuánto dura el vuelo y a qué distancia del edificio toca el suelo?`,
		questions: [
			{
				label: 'Tiempo t',
				unit: 's',
				value: s.flight,
				traps: [
					{
						value: (2 * s.vy) / G,
						why: 'Ese es el tiempo hasta volver a la altura de la azotea. Falta que baje el edificio.'
					}
				]
			},
			{ label: 'Distancia x', unit: 'm', value: s.range }
		],
		steps: [
			{
				text: 'Componentes de la velocidad inicial.',
				tex: `v_{0x} = ${tex(s.vx, 4)} \\qquad v_{0y} = ${tex(s.vy, 4)}\\ \\text{m/s}`
			},
			{
				text: 'Pon el origen en el suelo. La pelota llega cuando y = 0.',
				tex: `0 = ${h} + ${tex(s.vy, 4)}\\,t - 4{,}905\\,t^2`
			},
			{
				text: 'Resuelve la cuadrática y quédate con la raíz positiva.',
				tex: `t = \\frac{v_{0y} + \\sqrt{v_{0y}^2 + 2gh}}{g} = ${tex(s.flight)}\\ \\text{s}`
			},
			{
				text: 'Avance horizontal en ese tiempo.',
				tex: `x = v_{0x}\\,t = ${tex(s.range)}\\ \\text{m}`
			}
		],
		setup: { v0, angle, h }
	};
}

export const tiro: Topic = {
	slug: 'tiro-parabolico',
	title: 'Tiro parabólico',
	lead: 'Dos movimientos a la vez: avanza parejo y cae acelerando.',
	key: 'y = v_{0y}t - \\tfrac12 gt^2',
	controls: [
		{ key: 'v0', label: 'Velocidad inicial', unit: 'm/s', min: 5, max: 40, step: 0.5, initial: 24 },
		{ key: 'angle', label: 'Ángulo', unit: '°', min: 0, max: 85, step: 1, initial: 52 },
		{ key: 'h', label: 'Altura inicial', unit: 'm', min: 0, max: 60, step: 1, initial: 6 }
	],
	duration: (p) => projectile(p.v0, p.angle, p.h).flight,
	readouts(p, t) {
		const s = projectile(p.v0, p.angle, p.h);
		const now = s.at(t);
		return [
			{ label: 'Tiempo', value: t, unit: 's' },
			{ label: 'vx', value: now.vx, unit: 'm/s' },
			{ label: 'vy', value: now.vy, unit: 'm/s' },
			{ label: 'Altura máxima', value: s.top, unit: 'm' },
			{ label: 'Alcance', value: s.range, unit: 'm' }
		];
	},
	note(p) {
		if (p.h > 0)
			return 'Con altura inicial, el mejor ángulo para llegar lejos es menor que 45°. Pruébalo.';
		if (p.angle === 45) return 'Desde el suelo, 45° da el mayor alcance.';
		if (p.angle < 5) return 'Con h = 0 y casi sin ángulo, la pelota apenas despega.';
		const v = polar(p.v0, p.angle);
		return `Desde el suelo, ${num(90 - p.angle)}° da el mismo alcance que ${num(p.angle)}°, ${v.x > v.y ? 'pero con más altura' : 'pero con menos altura'}.`;
	},
	ideas: [
		{
			text: 'En horizontal no hay fuerza: la velocidad no cambia.',
			tex: 'x = v_0\\cos\\theta\\;t',
			say: 'El tiro parabólico son dos movimientos a la vez. En horizontal no hay fuerza, así que la velocidad no cambia: es un movimiento uniforme. La distancia es la velocidad inicial, por el coseno del ángulo, por el tiempo.'
		},
		{
			text: 'En vertical actúa el peso: es una caída libre con velocidad inicial.',
			tex: 'v_y = v_0\\sin\\theta - gt',
			say: 'En vertical actúa el peso. Es una caída libre con velocidad inicial. La velocidad vertical es la velocidad inicial por el seno del ángulo, menos ge por el tiempo.'
		},
		{
			text: 'Lo que une las dos partes es el tiempo. Casi siempre conviene hallarlo primero.',
			tex: 'y = h + v_0\\sin\\theta\\;t - \\tfrac12 gt^2',
			say: 'Lo que une las dos partes es el tiempo, porque es el mismo para ambas. La altura es la inicial, más la velocidad inicial por el seno del ángulo por el tiempo, menos un medio de ge por el tiempo al cuadrado. Casi siempre conviene hallar primero el tiempo en la vertical y después usarlo en la horizontal.'
		}
	],
	limits: 'Sin resistencia del aire, con g = 9,81 m/s² constante y suelo plano.',
	templates: [
		{ name: 'Suelo plano', make: level },
		{ name: 'Lanzamiento horizontal', make: horizontal },
		{ name: 'Desde un edificio', make: cliff }
	]
};
