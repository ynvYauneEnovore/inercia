import { num, tex } from '../numbers';
import { add, direction, norm, polar } from '../physics';
import type { Params, Problem, Random, Topic } from './types';

const sum = (p: Params) => add(polar(p.a, p.alpha), polar(p.b, p.beta));

function forces(r: Random) {
	const p = {
		a: r.pick(3, 10),
		alpha: r.pick(0, 60, 5),
		b: r.pick(3, 10),
		beta: r.pick(80, 160, 5)
	};
	const s = sum(p);
	const components = [
		{
			text: 'Descompón cada fuerza y suma las componentes en x.',
			tex: `R_x = ${p.a}\\cos ${p.alpha}^\\circ + ${p.b}\\cos ${p.beta}^\\circ = ${tex(s.x, 4)}\\ \\text{N}`
		},
		{
			text: 'Haz lo mismo en y.',
			tex: `R_y = ${p.a}\\sin ${p.alpha}^\\circ + ${p.b}\\sin ${p.beta}^\\circ = ${tex(s.y, 4)}\\ \\text{N}`
		},
		{
			text: 'La magnitud sale de Pitágoras.',
			tex: `R = \\sqrt{R_x^2 + R_y^2} = ${tex(norm(s))}\\ \\text{N}`
		}
	];
	return { p, s, components };
}

function resultant(r: Random): Problem {
	const { p, s, components } = forces(r);
	return {
		statement: `Dos cuerdas jalan de una argolla. La primera ejerce ${p.a} N a ${p.alpha}° y la segunda ${p.b} N a ${p.beta}°, medidos desde el eje +x en sentido antihorario. Halla la fuerza resultante.`,
		questions: [
			{
				label: 'Magnitud R',
				unit: 'N',
				value: norm(s),
				traps: [
					{
						value: p.a + p.b,
						why: 'Sumaste las magnitudes. Eso solo vale si las dos fuerzas apuntan igual: suma por componentes.'
					}
				]
			},
			{
				label: 'Dirección θ',
				unit: '°',
				value: direction(s),
				angle: true,
				traps: [
					{
						value: 90 - direction(s),
						why: 'Mediste el ángulo desde el eje y. Desde +x es tan θ = Ry/Rx.'
					},
					{
						value: direction(s) + 180,
						why: 'Rx es negativa, así que la resultante está en el segundo cuadrante: suma 180° a lo que da la calculadora.'
					}
				]
			}
		],
		steps: [
			...components,
			{
				text:
					s.x < 0
						? 'Rx es negativa: la calculadora da un ángulo del cuarto cuadrante y hay que sumarle 180°.'
						: 'Las dos componentes son positivas: el ángulo está en el primer cuadrante.',
				tex: `\\theta = \\arctan\\frac{R_y}{R_x}${s.x < 0 ? ' + 180^\\circ' : ''} = ${tex(direction(s))}^\\circ`
			}
		],
		setup: p
	};
}

function balance(r: Random): Problem {
	const { p, s, components } = forces(r);
	const angle = (direction(s) + 180) % 360;
	return {
		statement: `Una argolla recibe ${p.a} N a ${p.alpha}° y ${p.b} N a ${p.beta}°, medidos desde +x en sentido antihorario. ¿Qué tercera fuerza la mantiene en equilibrio?`,
		questions: [
			{
				label: 'Magnitud F₃',
				unit: 'N',
				value: norm(s),
				traps: [{ value: p.a + p.b, why: 'Sumaste las magnitudes. Suma primero por componentes.' }]
			},
			{
				label: 'Dirección de F₃',
				unit: '°',
				value: angle,
				angle: true,
				traps: [
					{
						value: direction(s),
						why: 'Esa es la dirección de la resultante. La fuerza que equilibra apunta al lado contrario.'
					}
				]
			}
		],
		steps: [
			...components,
			{
				text: 'En equilibrio la suma es cero: F₃ mide lo mismo que R y apunta al lado contrario.',
				tex: `\\theta_3 = ${tex(direction(s))}^\\circ + 180^\\circ = ${tex(angle, 4)}^\\circ`
			}
		],
		setup: p
	};
}

export const vectores: Topic = {
	slug: 'vectores',
	title: 'Vectores',
	lead: 'Arrastra las puntas de A y B. La suma se arma sola.',
	key: '\\vec R = \\vec A + \\vec B',
	controls: [
		{ key: 'a', label: 'Magnitud de A', unit: 'N', min: 0, max: 10, step: 0.1, initial: 8 },
		{ key: 'alpha', label: 'Ángulo de A', unit: '°', min: 0, max: 360, step: 1, initial: 20 },
		{ key: 'b', label: 'Magnitud de B', unit: 'N', min: 0, max: 10, step: 0.1, initial: 6 },
		{ key: 'beta', label: 'Ángulo de B', unit: '°', min: 0, max: 360, step: 1, initial: 105 }
	],
	duration: () => 0,
	readouts(p) {
		const s = sum(p);
		return [
			{ label: 'Rx', value: s.x, unit: 'N' },
			{ label: 'Ry', value: s.y, unit: 'N' },
			{ label: 'Magnitud R', value: norm(s), unit: 'N' },
			{ label: 'Dirección', value: norm(s) < 1e-6 ? 0 : direction(s), unit: '°' }
		];
	},
	note(p) {
		const total = norm(sum(p));
		return `Las magnitudes suman ${num(p.a + p.b)} N, pero la resultante mide ${num(total)} N. Solo coinciden cuando A y B apuntan igual.`;
	},
	ideas: [
		{
			text: 'Todo vector del plano equivale a dos componentes perpendiculares.',
			tex: 'A_x = A\\cos\\theta \\qquad A_y = A\\sin\\theta',
			say: 'Un vector tiene magnitud y dirección. Siempre lo puedes cambiar por dos componentes perpendiculares. La componente en equis es A por el coseno de teta. La componente en ye es A por el seno de teta. Esto vale si el ángulo se mide desde el eje equis.'
		},
		{
			text: 'Los vectores se suman componente a componente.',
			tex: 'R_x = A_x + B_x \\qquad R_y = A_y + B_y',
			say: 'Para sumar vectores, suma sus componentes por separado. Las de equis con las de equis, y las de ye con las de ye. No sumes las magnitudes: solo funciona si los vectores apuntan en la misma dirección y sentido.'
		},
		{
			text: 'Con las componentes recuperas magnitud y dirección. Revisa el cuadrante: la calculadora solo da ángulos entre −90° y 90°.',
			tex: 'R = \\sqrt{R_x^2 + R_y^2} \\qquad \\tan\\theta = \\frac{R_y}{R_x}',
			say: 'Con las dos componentes recuperas el vector. La magnitud sale por Pitágoras: la raíz cuadrada de equis al cuadrado más ye al cuadrado. La tangente del ángulo es la componente ye dividida entre la componente equis. Cuidado con el cuadrante: la calculadora solo da ángulos entre menos noventa y noventa grados. Si la componente equis es negativa, suma ciento ochenta.'
		}
	],
	limits: 'Vectores en el plano, con ángulos desde +x en sentido antihorario.',
	templates: [
		{ name: 'Resultante', make: resultant },
		{ name: 'Equilibrio de tres fuerzas', make: balance }
	]
};
